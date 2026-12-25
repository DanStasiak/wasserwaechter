"""Websocket commands used by the page."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import async_call_later

from . import ai, water
from .const import DOMAIN, LOG_SENT, PAGES, VERSION
from .guard import Guard, WaterError

GATHER = 0.3
Handler = Callable[[HomeAssistant, Guard, Any, dict[str, Any]], Awaitable[Any]]


def _command(kind: str, extra: dict[Any, Any] | None = None, *, write: bool = True):
    """Shared checks and error answers."""

    def decorate(func: Handler):
        @websocket_api.websocket_command(
            {vol.Required("type"): f"{DOMAIN}/{kind}", **(extra or {})}
        )
        @websocket_api.async_response
        async def wrapper(
            hass: HomeAssistant,
            connection: websocket_api.ActiveConnection,
            msg: dict[str, Any],
        ) -> None:
            guard: Guard | None = hass.data.get(DOMAIN)
            if guard is None:
                connection.send_error(msg["id"], "not_ready", "Not set up")
                return
            admin = connection.user.is_admin
            if not admin and (write or guard.admin_only):
                connection.send_error(msg["id"], "unauthorized", "Not allowed")
                return
            try:
                result = await func(hass, guard, connection, msg)
            except WaterError as err:
                connection.send_error(msg["id"], err.code, str(err))
            except HomeAssistantError as err:
                connection.send_error(msg["id"], "device_error", str(err))
            else:
                connection.send_result(msg["id"], result)

        return wrapper

    return decorate


@_command("subscribe", write=False)
async def ws_subscribe(hass, guard, connection, msg):
    """Everything now, then every change. Quick changes are gathered."""
    waiting: dict[str, Any] = {"stop": None, "log": False}

    pages = hass.data.setdefault(PAGES, [])

    def message(guard: Guard, log: bool) -> dict[str, Any]:
        data = guard.snapshot()
        data.update(
            version=VERSION, can_write=connection.user.is_admin, ai=ai.available(hass)
        )
        if log:
            data["log"] = guard.log[-LOG_SENT:]
        return data

    @callback
    def send(_now: Any) -> None:
        waiting["stop"] = None
        # After a reload of the integration there is a new guardian.
        if (guard := hass.data.get(DOMAIN)) is None:
            return
        log, waiting["log"] = waiting["log"], False
        connection.send_event(msg["id"], message(guard, log))

    @callback
    def changed(log: bool) -> None:
        waiting["log"] |= log
        if waiting["stop"] is None:
            waiting["stop"] = async_call_later(hass, GATHER, send)

    pages.append(changed)

    @callback
    def end() -> None:
        if changed in pages:
            pages.remove(changed)
        if waiting["stop"]:
            waiting["stop"]()
            waiting["stop"] = None

    connection.subscriptions[msg["id"]] = end
    waiting["log"] = True
    waiting["stop"] = async_call_later(hass, 0, send)


@_command(
    "save_zone",
    {vol.Optional("zone"): vol.Any(str, None), vol.Required("data"): dict},
)
async def ws_save_zone(hass, guard, connection, msg):
    """Add or change a zone."""
    return {"zone": guard.save_zone(msg.get("zone"), msg["data"])}


@_command("delete_zone", {vol.Required("zone"): str})
async def ws_delete_zone(hass, guard, connection, msg):
    """Remove a zone."""
    guard.delete_zone(msg["zone"])


@_command("save_settings", {vol.Required("data"): dict})
async def ws_save_settings(hass, guard, connection, msg):
    """Rain and weather."""
    guard.save_settings(msg["data"])


@_command(
    "water",
    {
        vol.Required("zone"): str,
        vol.Optional("amount"): vol.All(vol.Coerce(float), vol.Range(min=0, max=240)),
        vol.Optional("pump", default=True): bool,
        vol.Optional("sure", default=False): bool,
    },
)
async def ws_water(hass, guard, connection, msg):
    """Water by hand."""
    water.start(
        guard,
        msg["zone"],
        amount=msg.get("amount"),
        pump=msg["pump"],
        sure=msg["sure"],
    )


@_command(
    "water_all",
    {
        vol.Required("zones"): [str],
        vol.Optional("pump", default=True): bool,
        vol.Optional("sure", default=False): bool,
    },
)
async def ws_water_all(hass, guard, connection, msg):
    """Several zones, one after the other."""
    water.start_all(guard, msg["zones"], pump=msg["pump"], sure=msg["sure"])


@_command(
    "pump",
    {
        vol.Required("pump"): str,
        vol.Optional("minutes"): vol.All(vol.Coerce(float), vol.Range(min=0, max=240)),
    },
)
async def ws_pump(hass, guard, connection, msg):
    """The pump alone, for a hose."""
    water.start_pump(guard, msg["pump"], msg.get("minutes"))


@_command("stop")
async def ws_stop(hass, guard, connection, msg):
    """Close everything."""
    return {"left": await water.stop_all(guard)}


@_command("ask_ai", {vol.Required("zone"): str})
async def ws_ask_ai(hass, guard, connection, msg):
    """Advice for one zone."""
    if msg["zone"] not in guard.zones:
        raise WaterError("not_found")
    return await ai.async_ask(hass, guard, msg["zone"])


@_command("export")
async def ws_export(hass, guard, connection, msg):
    """Zones, settings and log."""
    return guard.export()


@_command("import", {vol.Required("data"): dict})
async def ws_import(hass, guard, connection, msg):
    """Take over an export."""
    return guard.import_(msg["data"])


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register all commands."""
    for command in (
        ws_subscribe,
        ws_save_zone,
        ws_delete_zone,
        ws_save_settings,
        ws_water,
        ws_water_all,
        ws_pump,
        ws_stop,
        ws_ask_ai,
        ws_export,
        ws_import,
    ):
        websocket_api.async_register_command(hass, command)
