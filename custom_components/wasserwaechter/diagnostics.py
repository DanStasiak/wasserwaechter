"""Diagnostics for bug reports: limits and states, no names and no entity ids."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from . import ai
from .const import DOMAIN, FOLLOW, VERSION

_LINKS = (
    "outlet",
    "pump",
    "pump_power",
    "moisture",
    "moisture2",
    "tank",
    "light",
    "auto",
)
_FROM = tuple(f"{k}_from" for k in FOLLOW)
_PRIVATE = {"name", "planting", "created", "faults", "extras", *_LINKS, *_FROM}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: ConfigEntry
) -> dict[str, Any]:
    """Describe the zones without their names."""
    guard = hass.data[DOMAIN]

    def link(entity_id: str) -> str:
        state = hass.states.get(entity_id)
        kind = entity_id.partition(".")[0]
        if state is None:
            return f"{kind}: missing"
        gone = state.state in ("unknown", "unavailable")
        return f"{kind}: {state.state if gone else 'ok'}"

    return {
        "version": VERSION,
        "options": dict(entry.options),
        "ai_task": ai.available(hass),
        "rain_sensor": bool(guard.settings["rain"]),
        "weather": bool(guard.settings["weather"]),
        "rain_mm": guard.rain_mm,
        "log_rows": len(guard.log),
        "left_open": len(guard.opened),
        "zones": [
            {
                "limits": {k: v for k, v in zone.items() if k not in _PRIVATE},
                "linked": {k: link(zone[k]) for k in _LINKS if zone[k]},
                "follows": [k for k in FOLLOW if zone[f"{k}_from"]],
                "faults": len(zone["faults"]),
                "warnings": guard.warnings.get(key, []),
                "blockers": guard.blockers(key),
                "today": guard.count_today(key),
            }
            for key, zone in guard.zones.items()
        ],
    }
