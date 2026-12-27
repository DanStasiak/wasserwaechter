"""Wasserwächter: watches every watering and warns before a plant suffers."""

from __future__ import annotations

from pathlib import Path

import voluptuous as vol
from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
)
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.typing import ConfigType

from . import ai, water
from .api import async_register
from .const import CONF_ADMIN_ONLY, DOMAIN, URL_STATIC, VERSION
from .guard import Guard, WaterError

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
PLATFORMS = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.SENSOR,
    Platform.SWITCH,
]

SCHEMA_WATER = vol.Schema(
    {
        vol.Required("zone"): cv.string,
        vol.Exclusive("minutes", "amount"): vol.All(
            vol.Coerce(float), vol.Range(min=0.1, max=240)
        ),
        vol.Exclusive("portions", "amount"): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=20)
        ),
        vol.Optional("use_pump", default=True): cv.boolean,
    }
)
SCHEMA_ALL = vol.Schema(
    {
        vol.Optional("zones"): vol.All(cv.ensure_list, [cv.string]),
        vol.Optional("use_pump", default=True): cv.boolean,
    }
)
SCHEMA_PUMP = vol.Schema(
    {
        vol.Optional("pump"): cv.entity_id,
        vol.Optional("minutes"): vol.All(
            vol.Coerce(float), vol.Range(min=0.1, max=240)
        ),
    }
)
SCHEMA_AI = vol.Schema({vol.Required("zone"): cv.string})


def find_zone(guard: Guard, text: str) -> str:
    """Accept the id or the name of a zone."""
    if text in guard.zones:
        return text
    found = [
        k for k, z in guard.zones.items() if z["name"].casefold() == text.casefold()
    ]
    if len(found) != 1:
        raise WaterError("not_found", f"No zone called {text}")
    return found[0]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the parts that stay for the whole run."""
    async_register(hass)
    await hass.http.async_register_static_paths(
        [StaticPathConfig(URL_STATIC, str(Path(__file__).parent / "frontend"), False)]
    )
    # The card for dashboards. It loads the page code only where a card is shown.
    frontend.add_extra_js_url(hass, f"{URL_STATIC}/card.js?v={VERSION}")

    def loaded() -> Guard:
        if (guard := hass.data.get(DOMAIN)) is None:
            raise ServiceValidationError("Wasserwächter is not set up")
        return guard

    async def do_water(call: ServiceCall) -> None:
        guard = loaded()
        key = find_zone(guard, call.data["zone"])
        press = water.presses(guard.zones[key])
        if ("minutes" if press else "portions") in call.data:
            raise ServiceValidationError(
                "This zone waters in portions"
                if press
                else "This zone waters in minutes"
            )
        water.start(
            guard,
            key,
            amount=call.data.get("portions" if press else "minutes"),
            pump=call.data["use_pump"],
        )

    async def do_all(call: ServiceCall) -> None:
        guard, names = loaded(), call.data.get("zones")
        order = None if names is None else [find_zone(guard, n) for n in names]
        water.start_all(guard, order, pump=call.data["use_pump"])

    async def do_pump(call: ServiceCall) -> None:
        guard = loaded()
        pumps = [p["id"] for p in guard.pumps()]
        pump = call.data.get("pump") or (pumps[0] if len(pumps) == 1 else None)
        if pump is None:
            raise ServiceValidationError("Say which pump")
        water.start_pump(guard, pump, call.data.get("minutes"))

    async def do_stop(_call: ServiceCall) -> None:
        if left := await water.stop_all(loaded()):
            raise HomeAssistantError(f"Still open: {', '.join(left)}")

    async def ask_ai(call: ServiceCall) -> ServiceResponse:
        guard = loaded()
        return await ai.async_ask(hass, guard, find_zone(guard, call.data["zone"]))

    async_register_admin_service(hass, DOMAIN, "water", do_water, SCHEMA_WATER)
    async_register_admin_service(hass, DOMAIN, "water_all", do_all, SCHEMA_ALL)
    async_register_admin_service(hass, DOMAIN, "run_pump", do_pump, SCHEMA_PUMP)
    async_register_admin_service(hass, DOMAIN, "stop", do_stop, vol.Schema({}))
    async_register_admin_service(
        hass,
        DOMAIN,
        "ask_ai",
        ask_ai,
        SCHEMA_AI,
        supports_response=SupportsResponse.ONLY,
    )
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Load the zones, begin to watch and show the panel."""
    guard = Guard(hass)
    await guard.async_load()
    guard.admin_only = entry.options.get(CONF_ADMIN_ONLY, False)
    hass.data[DOMAIN] = guard

    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=DOMAIN,
        webcomponent_name="wasserwaechter-panel",
        sidebar_title="Wasserwächter",
        sidebar_icon="mdi:watering-can",
        module_url=f"{URL_STATIC}/panel.js?v={VERSION}",
        embed_iframe=False,
        require_admin=guard.admin_only,
        config={"version": VERSION},
    )
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    async def begin(_hass: HomeAssistant) -> None:
        await guard.async_start()

    entry.async_on_unload(async_at_started(hass, begin))

    async def closing(_event: object) -> None:
        await water.stop_runs(guard)
        await guard.async_flush()

    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, closing))
    entry.async_on_unload(entry.add_update_listener(_options_changed))
    return True


async def _options_changed(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Close what we opened, then take the panel away. The log stays on disk."""
    guard: Guard = hass.data[DOMAIN]
    await water.stop_runs(guard)
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    guard.stop_watching()
    frontend.async_remove_panel(hass, DOMAIN)
    hass.data.pop(DOMAIN)
    await guard.async_flush()
    return True
