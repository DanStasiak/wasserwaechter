"""What a zone is, and which values are allowed."""

from __future__ import annotations

import re
from typing import Any

import voluptuous as vol
from homeassistant.helpers import config_validation as cv

from .const import FOLLOW, OPEN_DOMAINS, PRESS_DOMAINS

RE_ID = re.compile(r"[a-z0-9][a-z0-9_-]{0,39}")


def _entity(*domains: str):
    """An entity of one of these domains, or nothing."""

    def check(value: Any) -> str:
        if value in (None, ""):
            return ""
        entity_id = cv.entity_id(value)
        if entity_id.partition(".")[0] not in domains:
            raise vol.Invalid(f"{entity_id} is not one of: {', '.join(domains)}")
        return entity_id

    return check


def _number(low: float, high: float):
    return vol.All(vol.Coerce(float), vol.Range(min=low, max=high))


def _percent(value: Any) -> float | None:
    return None if value in (None, "") else _number(1, 99)(value)


def _time(value: Any) -> str:
    if value in (None, ""):
        return ""
    if not isinstance(value, str) or not re.fullmatch(
        r"([01]\d|2[0-3]):[0-5]\d", value
    ):
        raise vol.Invalid("Use a time such as 16:30")
    return value


_SENSOR = ("sensor", "input_number", "number")

ZONE = vol.Schema(
    {
        vol.Required("name"): vol.All(str, str.strip, vol.Length(min=1, max=60)),
        vol.Optional("kind", default="pot"): vol.In(("pot", "garden")),
        vol.Optional("outlet", default=""): _entity(*PRESS_DOMAINS, *OPEN_DOMAINS),
        vol.Optional("pump", default=""): _entity("switch", "input_boolean"),
        vol.Optional("pump_power", default=""): _entity(*_SENSOR),
        vol.Optional("pump_min_w", default=5): _number(0, 5000),
        vol.Optional("moisture", default=""): _entity(*_SENSOR),
        vol.Optional("moisture2", default=""): _entity(*_SENSOR),
        vol.Optional("tank", default=""): _entity("binary_sensor", *_SENSOR),
        vol.Optional("tank_min", default=10): _number(0, 100000),
        vol.Optional("faults", default=list): vol.All(
            [_entity("binary_sensor")], vol.Length(max=10)
        ),
        vol.Optional("light", default=""): _entity(
            "light", "switch", "binary_sensor", "input_boolean"
        ),
        # Limits
        vol.Optional("start", default=None): _percent,
        vol.Optional("stop", default=None): _percent,
        vol.Optional("wet2", default=None): _percent,
        vol.Optional("pause", default=15): _number(10, 1440),
        vol.Optional("max_run", default=6): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=20)
        ),
        vol.Optional("max_day", default=8): vol.All(
            vol.Coerce(int), vol.Range(min=1, max=100)
        ),
        vol.Optional("minutes", default=10): _number(0.1, 240),
        vol.Optional("longest", default=30): _number(1, 240),
        vol.Optional("latest", default=""): _time,
        vol.Optional("dry_hours", default=6): _number(1, 240),
        vol.Optional("max_days", default=0): _number(0, 365),
        vol.Optional("min_rise", default=3): _number(0, 50),
        # Litres per press, or per minute while it is open
        vol.Optional("flow", default=0): _number(0, 1000),
        vol.Optional("planting", default=""): vol.All(str, vol.Length(max=120)),
        vol.Optional("ai", default=True): bool,
        # Hours the soil should dry before the next watering
        vol.Optional("dry_back", default=0): _number(0, 240),
        # More sensors to show, for example soil temperature or conductivity
        vol.Optional("extras", default=list): vol.All(
            [_entity(*_SENSOR, "binary_sensor", "light", "switch", "fan", "update")],
            vol.Length(max=20),
        ),
        # Helpers that hold a limit, for example the start value of an automation
        **{vol.Optional(f"{k}_from", default=""): _entity(*_SENSOR) for k in FOLLOW},
        # The automation that waters here, to switch it on and off
        vol.Optional("auto", default=""): _entity(
            "automation", "input_boolean", "switch"
        ),
    }
)


def _whole(zone: dict[str, Any]) -> dict[str, Any]:
    """Checks that need more than one field."""
    if zone["start"] and zone["stop"] and zone["start"] >= zone["stop"]:
        raise vol.Invalid("start_stop")
    if zone["minutes"] > zone["longest"]:
        raise vol.Invalid("minutes_longest")
    if zone["outlet"] and zone["outlet"] == zone["pump"]:
        raise vol.Invalid("outlet_pump")
    return zone


ZONE_CHECKED = vol.All(ZONE, _whole)

SETTINGS = vol.Schema(
    {
        vol.Optional("rain", default=""): _entity("binary_sensor", *_SENSOR),
        vol.Optional("weather", default=""): _entity("weather"),
        vol.Optional("rain_mm", default=3): _number(0.1, 100),
        vol.Optional("outside", default=""): _entity(*_SENSOR),
        # Rain counts only when the sensor and the weather agree (dew wets a sensor)
        vol.Optional("rain_both", default=False): bool,
        # Hours after the last rain in which the garden needs no water
        vol.Optional("rain_hold", default=8): _number(0, 240),
        # The garden sleeps: pump drained, hoses inside
        vol.Optional("winter", default=False): bool,
        vol.Optional("frost", default=3): _number(-20, 15),
        # Pause between two zones when everything is watered in turn
        vol.Optional("between", default=1): _number(0, 120),
        vol.Optional("pump_minutes", default=15): _number(1, 240),
        vol.Optional("pump_longest", default=60): _number(1, 240),
    }
)


def settings_checked(data: Any) -> dict[str, Any]:
    """Check the settings, also against each other."""
    values = SETTINGS(data)
    if values["pump_minutes"] > values["pump_longest"]:
        raise vol.Invalid("minutes_longest")
    return values


def presses(zone: dict[str, Any]) -> bool:
    """The outlet is a button: every press gives one fixed portion."""
    return zone["outlet"].partition(".")[0] in PRESS_DOMAINS


def slug(name: str, taken: Any) -> str:
    """Make an id from the name."""
    text = name.lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        text = text.replace(a, b)
    base = re.sub(r"[^a-z0-9]+", "_", text).strip("_")[:32] or "zone"
    new, n = base, 2
    while new in taken:
        new, n = f"{base}_{n}", n + 1
    return new
