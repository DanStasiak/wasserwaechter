"""The guardian: follows every outlet, writes the log and warns.

It never waters by itself. Watering only starts in `water.py`, when a person
or a person's automation asks for it.
"""

from __future__ import annotations

import asyncio
import logging
import secrets
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import TYPE_CHECKING, Any

import voluptuous as vol
from homeassistant.components.recorder import get_instance, history
from homeassistant.core import Event, HomeAssistant, State, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import forecast
from .const import (
    AFTER_HARVEST,
    DOMAIN,
    EVENT_WARNING,
    EVENT_WATERED,
    FAIR,
    FOLLOW,
    GOOD,
    HOSE,
    LOG_DAYS,
    MAX_LOG,
    MAX_ZONES,
    NOTICES,
    PAGES,
    POOR,
    STORAGE_VERSION,
    UNKNOWN,
    WARNINGS,
    WINTER_DAYS,
)
from .zones import SETTINGS, ZONE_CHECKED, presses, settings_checked, slug

if TYPE_CHECKING:
    from .water import Program, Run

_LOGGER = logging.getLogger(__name__)
TICK = timedelta(seconds=30)
SAVE_DELAY = 5
RAIN_HOURS = 12
LEARN_DAYS = 14
PLANTINGS = "blattwaechter"
GONE = ("unknown", "unavailable", "")
OPEN = ("on", "open", "opening")
RAINY = ("rainy", "pouring", "lightning-rainy", "snowy-rainy")


class WaterError(ServiceValidationError):
    """A request that is refused. `code` goes to the page."""

    def __init__(self, code: str, message: str | None = None) -> None:
        """Keep the code next to the text."""
        super().__init__(message or code)
        self.code = code


def number(state: State | None) -> float | None:
    """Return the state as a number, or None."""
    if state is None or state.state in GONE:
        return None
    try:
        value = float(state.state)
    except ValueError:
        return None
    return value if value == value and abs(value) != float("inf") else None


def is_open(state: State | None) -> bool:
    """Water can flow, or the pump runs."""
    return state is not None and state.state in OPEN


def when(text: str | None) -> datetime | None:
    """Read a stored time."""
    return dt_util.parse_datetime(text) if text else None


class Guard:
    """All zones, their log and their warnings."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Prepare an empty guardian."""
        self.hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, DOMAIN, private=True
        )
        self.zones: dict[str, dict[str, Any]] = {}
        self.settings: dict[str, Any] = SETTINGS({})
        self.log: list[dict[str, Any]] = []
        # What Wasserwächter itself switched on and has not yet seen off again.
        self.opened: list[str] = []
        self._below: dict[str, str] = {}
        # Since when the soil is at or above the stop value
        self._wet: dict[str, str] = {}
        self.warnings: dict[str, list[str]] = {}
        # Zones whose planting is harvested, with its phase. A new planting ends it.
        self.rest: dict[str, str] = {}
        self.runs: dict[str, Run] = {}
        # A pump that runs alone, for watering with a hose, by entity
        self.hoses: dict[str, Run] = {}
        self.program: Program | None = None
        self.last_program: dict[str, Any] | None = None
        self.rain_mm: float | None = None
        # The coldest hour of the next day, and the coldest night in sight
        self.low_soon: float | None = None
        self.low_ahead: float | None = None
        self.last_rain: str | None = None
        self.winter_since: str | None = None
        self.notices: list[str] = []
        # When the soil will reach the start value, learned from how it dried before
        self._dry_at: dict[str, datetime] = {}
        self._learning: asyncio.Task[None] | None = None
        self.admin_only = False
        self._listeners: list[Callable[[bool], None]] = []
        self._stops: list[Callable[[], None]] = []
        self._unfollow: Callable[[], None] | None = None

    # ---- life cycle ----

    async def async_load(self) -> None:
        """Read zones and log from disk."""
        data = await self._store.async_load() or {}
        for key, zone in (data.get("zones") or {}).items():
            try:
                self.zones[key] = {
                    **ZONE_CHECKED({k: v for k, v in zone.items() if k != "created"}),
                    "created": zone.get("created"),
                }
            except vol.Invalid as err:
                _LOGGER.error("Zone %s could not be read: %s", key, err)
        try:
            self.settings = settings_checked(data.get("settings") or {})
        except vol.Invalid as err:
            _LOGGER.error("The settings could not be read: %s", err)
        self.log = [r for r in data.get("log") or [] if isinstance(r, dict)]
        self.opened = list(data.get("opened") or [])
        self._below = dict(data.get("below") or {})
        self.rest = dict(data.get("rest") or {})
        self._wet = dict(data.get("wet") or {})
        self.last_rain = data.get("last_rain")
        self.winter_since = data.get("winter_since")

    def _data(self) -> dict[str, Any]:
        return {
            "zones": self.zones,
            "settings": self.settings,
            "log": self.log,
            "opened": self.opened,
            "below": self._below,
            "rest": self.rest,
            "wet": self._wet,
            "last_rain": self.last_rain,
            "winter_since": self.winter_since,
        }

    @callback
    def save(self) -> None:
        """Write soon."""
        self._store.async_delay_save(self._data, SAVE_DELAY)

    async def async_flush(self) -> None:
        """Write now."""
        await self._store.async_save(self._data())

    async def async_start(self) -> None:
        """Begin to watch."""
        for key, zone in self.zones.items():
            self._take_limits(key, zone)
            self._catch_up(key, zone)
        for row in self.log:
            if row["zone"] == HOSE and row["end"] is None:
                row.update(end=row["start"], result="ok", note="interrupted")
        self._follow()
        self._stops = [
            async_track_time_interval(
                self.hass, self.async_tick, TICK, cancel_on_shutdown=True
            ),
            async_track_time_interval(
                self.hass,
                self.async_forecast,
                timedelta(hours=1),
                cancel_on_shutdown=True,
            ),
            async_call_later(self.hass, 20, self.async_forecast),
            async_track_time_interval(
                self.hass, self.learn, timedelta(hours=1), cancel_on_shutdown=True
            ),
            async_call_later(self.hass, 40, self.learn),
            self.hass.bus.async_listen(f"{PLANTINGS}_phase_changed", self._phase),
        ]
        await self.async_tick()
        self.tell(True)

    @callback
    def stop_watching(self) -> None:
        """Let go of all listeners."""
        for stop in self._stops:
            stop()
        self._stops = []
        if self._unfollow:
            self._unfollow()
            self._unfollow = None
        if self._learning:
            self._learning.cancel()
            self._learning = None

    def _catch_up(self, key: str, zone: dict[str, Any]) -> None:
        """After a restart: finish or continue rows that were still open."""
        state = self.hass.states.get(zone["outlet"]) if zone["outlet"] else None
        row = self.open_row(key)
        if row and not is_open(state) and state and state.state not in GONE:
            self._finish(key, row, state.last_changed)
        elif not row and not presses(zone) and is_open(state):
            self._begin(key, zone, state.last_changed, "other")

    @callback
    def listen(self, listener: Callable[[bool], None]) -> Callable[[], None]:
        """Call `listener(log_changed)` on every change."""
        self._listeners.append(listener)

        @callback
        def remove() -> None:
            if listener in self._listeners:
                self._listeners.remove(listener)

        return remove

    @callback
    def tell(self, log: bool = False) -> None:
        """Tell the page and the entities."""
        for listener in [*self._listeners, *self.hass.data.get(PAGES, ())]:
            listener(log)

    def busy(self) -> list[Run]:
        """Everything we are watering ourselves."""
        return [*self.runs.values(), *self.hoses.values()]

    def held(self) -> set[str]:
        """Devices that are on because of us, right now and on purpose."""
        return {e for run in self.busy() for e in run.holds}

    # ---- zones ----

    @callback
    def save_zone(self, key: str | None, data: dict[str, Any]) -> str:
        """Add or change a zone."""
        if key is not None and key not in self.zones:
            raise WaterError("not_found")
        if key is None and len(self.zones) >= MAX_ZONES:
            raise WaterError("too_many_zones")
        if key in self.runs or self.program or self.hoses:
            raise WaterError("busy")
        try:
            zone = ZONE_CHECKED(data)
        except vol.Invalid as err:
            text = str(err)
            code = next(
                (
                    c
                    for c in ("start_stop", "minutes_longest", "outlet_pump")
                    if c in text
                ),
                "invalid",
            )
            raise WaterError(code, text) from err
        if zone["outlet"] and any(
            z["outlet"] == zone["outlet"] for k, z in self.zones.items() if k != key
        ):
            raise WaterError("outlet_used")
        old = self.zones.get(key) if key else None
        key = key or slug(zone["name"], self.zones)
        zone["created"] = (old or {}).get("created") or dt_util.utcnow().isoformat()
        if old and old["outlet"] != zone["outlet"] and (row := self.open_row(key)):
            self._finish(key, row, dt_util.utcnow())
        if old and old["planting"] != zone["planting"]:
            self.rest.pop(key, None)
        self.zones[key] = zone
        self._take_limits(key, zone)
        self._below.pop(key, None)
        if old and (old["moisture"], old["stop"]) != (zone["moisture"], zone["stop"]):
            self._wet.pop(key, None)
        self._catch_up(key, zone)
        self._read_phases()
        self._follow()
        self._dry_at.pop(key, None)
        self.check()
        self.save()
        self.tell(True)
        self.learn()
        return key

    @callback
    def delete_zone(self, key: str) -> None:
        """Remove a zone and its log."""
        if key not in self.zones:
            raise WaterError("not_found")
        if key in self.runs or self.program or self.hoses:
            raise WaterError("busy")
        del self.zones[key]
        self._below.pop(key, None)
        self.warnings.pop(key, None)
        self.rest.pop(key, None)
        self._wet.pop(key, None)
        self.log = [r for r in self.log if r["zone"] != key]
        self._follow()
        self.save()
        self.tell(True)

    @callback
    def save_settings(self, data: dict[str, Any]) -> None:
        """Rain sensor and weather."""
        try:
            self.settings = settings_checked(data)
        except vol.Invalid as err:
            code = "minutes_longest" if "minutes_longest" in str(err) else "invalid"
            raise WaterError(code, str(err)) from err
        self._note_winter()
        self.rain_mm = None
        self._follow()
        self.check()
        self.save()
        self.tell()
        self.hass.async_create_task(self.async_forecast())

    def _note_winter(self) -> None:
        """Remember since when the garden sleeps."""
        if not self.settings["winter"]:
            self.winter_since = None
        elif self.winter_since is None:
            self.winter_since = dt_util.utcnow().isoformat()

    def export(self) -> dict[str, Any]:
        """Everything that is worth moving to another installation."""
        return {
            "app": DOMAIN,
            "format": 1,
            "zones": self.zones,
            "settings": self.settings,
            "log": self.log,
        }

    @callback
    def import_(self, data: dict[str, Any]) -> dict[str, int]:
        """Take over an export. Zones with the same id are replaced."""
        if data.get("app") != DOMAIN or data.get("format") != 1:
            raise WaterError("wrong_file")
        if self.busy():
            raise WaterError("busy")
        zones: dict[str, dict[str, Any]] = {}
        try:
            for key, zone in data["zones"].items():
                created = when(zone.get("created"))
                zones[slug(key, zones)] = {
                    **ZONE_CHECKED({k: v for k, v in zone.items() if k != "created"}),
                    "created": (created or dt_util.utcnow()).isoformat(),
                }
            settings = settings_checked(data.get("settings") or {})
            rows = [self._clean_row(r) for r in data.get("log") or []]
        except (vol.Invalid, KeyError, TypeError, ValueError, AttributeError) as err:
            raise WaterError("wrong_file", str(err)) from err
        together = {**self.zones, **zones}
        outlets = [z["outlet"] for z in together.values() if z["outlet"]]
        if len(together) > MAX_ZONES:
            raise WaterError("too_many_zones")
        if len(outlets) != len(set(outlets)):
            raise WaterError("outlet_used")
        self.zones, self.settings = together, settings
        for key, zone in together.items():
            self._take_limits(key, zone)
        self._note_winter()
        known = {r["id"] for r in self.log}
        new = [
            r
            for r in rows
            if (r["zone"] in together or r["zone"] == HOSE) and r["id"] not in known
        ]
        self.log = sorted(self.log + new, key=lambda r: r["start"])
        self._trim()
        for key in zones:
            self._below.pop(key, None)
            self.rest.pop(key, None)
            self._wet.pop(key, None)
            self._catch_up(key, self.zones[key])
        self._follow()
        self.check()
        self.save()
        self.tell(True)
        self.hass.async_create_task(self.async_forecast())
        return {"zones": len(zones), "log": len(new)}

    @staticmethod
    def _clean_row(row: dict[str, Any]) -> dict[str, Any]:
        start, end = when(str(row["start"])), when(str(row.get("end") or row["start"]))
        if start is None or end is None:
            raise ValueError("A row without a time")

        def num(name: str) -> float | None:
            return None if row.get(name) is None else float(row[name])

        return {
            "id": str(row["id"])[:32],
            "zone": str(row["zone"])[:40],
            "start": start.isoformat(),
            "end": end.isoformat(),
            "by": "manual" if row.get("by") == "manual" else "other",
            "presses": None if row.get("presses") is None else int(row["presses"]),
            "minutes": num("minutes"),
            "litres": num("litres"),
            "before": num("before"),
            "after": num("after"),
            "result": "no_effect" if row.get("result") == "no_effect" else "ok",
            "note": str(row.get("note") or "")[:40],
        }

    # ---- following the house ----

    def _follow(self) -> None:
        if self._unfollow:
            self._unfollow()
            self._unfollow = None
        watched = {self.settings[k] for k in ("rain", "weather", "outside")}
        for zone in self.zones.values():
            watched.update(
                zone[k]
                for k in (
                    "outlet",
                    "pump",
                    "pump_power",
                    "moisture",
                    "moisture2",
                    "tank",
                    "light",
                )
            )
            watched.update(zone[f"{k}_from"] for k in FOLLOW)
            watched.add(zone["auto"])
            watched.update(zone["faults"])
            watched.update(zone["extras"])
        watched.discard("")
        if watched:
            self._unfollow = async_track_state_change_event(
                self.hass, sorted(watched), self._changed
            )

    @callback
    def _changed(self, event: Event) -> None:
        entity_id, old, new = (
            event.data["entity_id"],
            event.data["old_state"],
            event.data["new_state"],
        )
        log = moved = False
        for key, zone in self.zones.items():
            if entity_id == zone["outlet"] and new is not None:
                by = "manual" if key in self.runs else "other"
                if presses(zone):
                    log |= self._maybe_press(key, zone, old, new, by)
                elif is_open(new) and not self.open_row(key):
                    self._begin(key, zone, new.last_changed, by)
                    log = True
                elif (
                    new.state not in GONE
                    and not is_open(new)
                    and (row := self.open_row(key))
                ):
                    self._finish(key, row, new.last_changed)
                    log = True
            if entity_id == zone["moisture"]:
                self._peak(key, self.moisture(zone))
            moved |= self._take_limits(key, zone)
        self.check()
        if log or moved:
            self.save()
        self.tell(log)

    def _take_limits(self, key: str, zone: dict[str, Any]) -> bool:
        """Read the limits that live in helpers. Tells whether one changed."""
        new = {}
        for name, (low, high) in FOLLOW.items():
            state = self.hass.states.get(zone[f"{name}_from"] or "x.x")
            if (value := number(state)) is not None:
                value = min(max(value, low), high)
                new[name] = int(value) if name.startswith("max_") else value
        start, stop = new.get("start", zone["start"]), new.get("stop", zone["stop"])
        if start and stop and start >= stop:
            # Someone is moving both. Keep the last pair that makes sense.
            new.pop("start", None)
            new.pop("stop", None)
        if all(zone[k] == v for k, v in new.items()):
            return False
        if new.get("stop", zone["stop"]) != zone["stop"]:
            self._wet.pop(key, None)
        if new.get("start", zone["start"]) != zone["start"]:
            self._below.pop(key, None)
            self._dry_at.pop(key, None)
        zone.update(new)
        return True

    def _maybe_press(
        self, key: str, zone: dict[str, Any], old: State | None, new: State, by: str
    ) -> bool:
        """A button's state is the time of its last press."""
        at = dt_util.parse_datetime(new.state) if new.state not in GONE else None
        if at is None or (old is not None and old.state == new.state):
            return False
        now = dt_util.utcnow()
        # Coming back from "unavailable" shows an old press again.
        if abs((now - at).total_seconds()) > 120:
            return False
        last = self.last_row(key)
        end = when(last["end"]) if last else None
        if (
            last
            and end
            and last["presses"]
            and last["by"] == by
            and at - end < timedelta(minutes=self.settle(zone))
        ):
            last["presses"] += 1
            last.update(end=at.isoformat(), after=None, result=None)
            last["minutes"] = round((at - when(last["start"])).total_seconds() / 60, 1)
        else:
            last = self._row(key, zone, at, by)
            last.update(presses=1, end=at.isoformat(), minutes=0.0)
        if zone["flow"]:
            last["litres"] = round(last["presses"] * zone["flow"], 3)
        return True

    def _row(
        self, key: str, zone: dict[str, Any], at: datetime, by: str
    ) -> dict[str, Any]:
        return self.add_row(key, at, by, self.moisture(zone))

    def add_row(
        self, key: str, at: datetime, by: str, before: float | None = None
    ) -> dict[str, Any]:
        """Begin a new line in the log."""
        row = {
            "id": secrets.token_hex(6),
            "zone": key,
            "start": at.isoformat(),
            "end": None,
            "by": by,
            "presses": None,
            "minutes": None,
            "litres": None,
            "before": before,
            "after": None,
            "result": None,
            "note": "",
        }
        self.log.append(row)
        self._trim()
        return row

    def _begin(self, key: str, zone: dict[str, Any], at: datetime, by: str) -> None:
        self._row(key, zone, at, by)

    def _finish(self, key: str, row: dict[str, Any], at: datetime) -> None:
        zone, start = self.zones[key], when(row["start"])
        at = max(at, start)
        minutes = (at - start).total_seconds() / 60
        row.update(end=at.isoformat(), minutes=round(minutes, 1))
        if zone["flow"]:
            row["litres"] = round(minutes * zone["flow"], 2)

    def _peak(self, key: str, value: float | None) -> None:
        """Remember the highest reading until the row is judged."""
        row = self.last_row(key)
        if row and value is not None and row["result"] is None:
            row["after"] = max(value, row["after"] or 0)

    def _trim(self) -> None:
        limit = (dt_util.utcnow() - timedelta(days=LOG_DAYS)).isoformat()
        self.log = [r for r in self.log if r["start"] >= limit][-MAX_LOG:]

    def last_row(self, key: str) -> dict[str, Any] | None:
        """The newest watering of a zone."""
        return next((r for r in reversed(self.log) if r["zone"] == key), None)

    def open_row(self, key: str) -> dict[str, Any] | None:
        """The watering that is still running."""
        row = self.last_row(key)
        return row if row and row["end"] is None else None

    # ---- reading ----

    def moisture(self, zone: dict[str, Any], which: str = "moisture") -> float | None:
        """A plausible reading. 0 and 100 mean: the probe is not in the soil."""
        value = number(self.hass.states.get(zone[which])) if zone[which] else None
        return value if value is not None and 0 < value < 100 else None

    def settle(self, zone: dict[str, Any]) -> float:
        """Minutes until water shows at the probe."""
        return max(zone["pause"], 30)

    def tank_empty(self, zone: dict[str, Any]) -> bool:
        """The tank sensor asks for water. Unknown counts as not empty."""
        state = self.hass.states.get(zone["tank"]) if zone["tank"] else None
        if state is None:
            return False
        if zone["tank"].startswith("binary_sensor."):
            return state.state == "on"
        value = number(state)
        return value is not None and value < zone["tank_min"]

    def faulty(self, zone: dict[str, Any], minutes: float = 0) -> list[str]:
        """Fault sensors that have been on for this long."""
        return [
            e
            for e in zone["faults"]
            if (s := self.hass.states.get(e))
            and s.state == "on"
            and self.age(s) >= minutes
        ]

    @staticmethod
    def age(state: State) -> float:
        """Minutes in this state."""
        return (dt_util.utcnow() - state.last_changed).total_seconds() / 60

    def raining(self) -> bool:
        """It rains now."""
        says: list[bool] = []
        if rain := self.settings["rain"]:
            state = self.hass.states.get(rain)
            if state and state.state not in GONE:
                value = number(state)
                says.append(value > 0 if value is not None else state.state == "on")
        weather = self.hass.states.get(self.settings["weather"] or "x.x")
        if weather and (not says or self.settings["rain_both"]):
            says.append(weather.state in RAINY)
        return bool(says) and all(says)

    def rained(self) -> bool:
        """The last rain is not long ago."""
        last = when(self.last_rain)
        hold = timedelta(hours=self.settings["rain_hold"])
        return last is not None and dt_util.utcnow() - last < hold

    def rain_soon(self) -> bool:
        """Enough rain is expected."""
        return self.rain_mm is not None and self.rain_mm >= self.settings["rain_mm"]

    def outside(self) -> float | None:
        """The temperature outside in °C."""
        if sensor := self.settings["outside"]:
            state = self.hass.states.get(sensor)
            value = number(state)
            unit = state.attributes.get("unit_of_measurement") if state else None
        else:
            state = self.hass.states.get(self.settings["weather"] or "x.x")
            value = state.attributes.get("temperature") if state else None
            unit = state.attributes.get("temperature_unit") if state else None
        if not isinstance(value, (int, float)):
            return None
        return round((value - 32) / 1.8, 1) if unit == "°F" else float(value)

    def frosty(self) -> bool:
        """Cold enough to burst a hose that is full of water."""
        value = self.outside()
        return value is not None and value <= self.settings["frost"]

    def light_off(self, zone: dict[str, Any]) -> bool:
        """The plants sleep."""
        state = self.hass.states.get(zone["light"]) if zone["light"] else None
        return state is not None and state.state == "off"

    def today(self, key: str) -> list[dict[str, Any]]:
        """Waterings since midnight."""
        start = dt_util.start_of_local_day()
        rows = []
        for row in reversed(self.log):
            if when(row["end"] or row["start"]) < start - timedelta(days=2):
                break
            if row["zone"] == key and when(row["start"]) >= start:
                rows.append(row)
        return rows

    def count_today(self, key: str) -> int:
        """Presses, or waterings of a valve."""
        return sum(row["presses"] or 1 for row in self.today(key))

    def total(self, key: str, days: int) -> dict[str, Any]:
        """Waterings of the last days, today included."""
        start = dt_util.start_of_local_day() - timedelta(days=days - 1)
        rows = [r for r in self.log if r["zone"] == key and when(r["start"]) >= start]
        return {
            "count": len(rows),
            "presses": sum(r["presses"] or 0 for r in rows),
            "minutes": round(
                sum(r["minutes"] or 0 for r in rows if not r["presses"]), 1
            ),
            "litres": round(sum(r["litres"] or 0 for r in rows), 2),
        }

    def pumps(self) -> list[dict[str, Any]]:
        """Every pump once, for watering with a hose."""
        found = []
        for entity_id in dict.fromkeys(
            z["pump"] for z in self.zones.values() if z["pump"]
        ):
            state = self.hass.states.get(entity_id)
            run = self.hoses.get(entity_id)
            found.append(
                {
                    "id": entity_id,
                    "name": state.name if state else entity_id,
                    "on": is_open(state),
                    "run": run.as_dict() if run else None,
                    "hard": self.pump_blockers(entity_id),
                }
            )
        return found

    def pump_blockers(self, entity_id: str) -> list[str]:
        """Why the pump may not run alone."""
        hard, state = [], self.hass.states.get(entity_id)
        zones = {k: z for k, z in self.zones.items() if z["pump"] == entity_id}
        if state is None or state.state == "unavailable":
            hard.append("pump_gone")
        if any(self.tank_empty(z) for z in zones.values()):
            hard.append("tank_empty")
        if entity_id not in self.hoses and is_open(state):
            hard.append("pump_on")
        elif any(k in self.runs for k in zones):
            hard.append("pump_busy")
        return hard

    # ---- judging ----

    async def async_tick(self, *_: Any) -> None:
        """Things that change with time alone."""
        changed = self._judge_rows()
        rest = self._read_phases()
        self.check()
        if changed or rest:
            self.save()
        if changed:
            self.learn()
        self.tell(changed)
        for entity_id in list(self.opened):
            if entity_id in self.held():
                continue
            state = self.hass.states.get(entity_id)
            if state is None or state.state in GONE:
                continue
            if is_open(state):
                _LOGGER.warning("%s was left on, closing it", entity_id)
                await self.async_switch(entity_id, False)
            else:
                self.opened.remove(entity_id)
                self.save()

    def _judge_rows(self) -> bool:
        """Did the soil get wetter?"""
        changed, now = False, dt_util.utcnow()
        for row in self.log[-200:]:
            zone = self.zones.get(row["zone"])
            if row["result"] or row["end"] is None or zone is None:
                continue
            if row["zone"] in self.runs:
                continue
            waited = now - when(row["end"]) >= timedelta(minutes=self.settle(zone))
            if (zone["moisture"] or row["presses"]) and not waited:
                continue
            real = (row["presses"] or 0) >= 2 or (
                not row["presses"] and (row["minutes"] or 0) >= 3
            )
            before, after = row["before"], row["after"]
            useless = (
                bool(zone["moisture"] and zone["min_rise"] and real)
                and before is not None
                and after is not None
                and before < (zone["stop"] or 80)
                and after - before < zone["min_rise"]
            )
            row["result"] = "no_effect" if useless else "ok"
            changed = True
            self.hass.bus.async_fire(
                EVENT_WATERED, {**row, "zone_name": zone["name"], "zone": row["zone"]}
            )
            self._tell_blattwaechter(zone, row)
        return changed

    def _tell_blattwaechter(self, zone: dict[str, Any], row: dict[str, Any]) -> None:
        """Write the watering into the plant journal, if the owner linked one."""
        if not (
            zone["planting"]
            and row["litres"]
            and self.hass.services.has_service("blattwaechter", "add_care")
        ):
            return

        async def write() -> None:
            try:
                await self.hass.services.async_call(
                    "blattwaechter",
                    "add_care",
                    {
                        "planting": zone["planting"],
                        "kind": "water",
                        "litres": row["litres"],
                        "date": dt_util.as_local(when(row["start"])).date().isoformat(),
                        "note": "Wasserwächter",
                    },
                    blocking=True,
                )
            except (HomeAssistantError, vol.Invalid) as err:
                _LOGGER.warning("Blattwächter did not take the watering: %s", err)

        self.hass.async_create_task(write())

    # ---- harvest ----

    @callback
    def _phase(self, event: Event) -> None:
        """Blattwächter says that a planting was harvested, or grows again."""
        if self._note_phase(event.data.get("planting"), event.data.get("to")):
            self.check()
            self.save()
            self.tell()

    def _note_phase(self, planting: Any, phase: Any) -> bool:
        """Let the zones of a harvested planting rest."""
        changed = False
        for key, zone in self.zones.items():
            if not planting or zone["planting"] != planting or not phase:
                continue
            new = None if phase == "growing" else str(phase)
            if self.rest.get(key) == new:
                continue
            changed = True
            if new:
                self.rest[key] = new
            else:
                self.rest.pop(key, None)
        return changed

    def _read_phases(self) -> bool:
        """The same from its entities: for the start, and for a new link."""
        if not any(zone["planting"] for zone in self.zones.values()):
            return False
        changed = False
        for state in self.hass.states.async_all("binary_sensor"):
            if state.attributes.get("guardian") == PLANTINGS:
                changed |= self._note_phase(
                    state.attributes.get("planting"), state.attributes.get("phase")
                )
        return changed

    def wet_hours(self, key: str) -> int:
        """Whole hours the soil has been at or above the stop value."""
        since = when(self._wet.get(key))
        return int((dt_util.utcnow() - since).total_seconds() // 3600) if since else 0

    def room(self, key: str) -> str | None:
        """The area a pot stands in: that of its probe, else of its outlet."""
        zone = self.zones[key]
        if zone["kind"] == "garden":
            return None
        for entity_id in (zone["moisture"], zone["outlet"]):
            entry = er.async_get(self.hass).async_get(entity_id) if entity_id else None
            if entry is None:
                continue
            if entry.area_id:
                return entry.area_id
            device = entry.device_id and dr.async_get(self.hass).async_get(
                entry.device_id
            )
            if device and device.area_id:
                return device.area_id
        return None

    def last_waterings(self, key: str, count: int = 5) -> list[dict[str, Any]]:
        """The newest finished waterings, oldest first, for the other guardians."""
        rows = [r for r in self.log[-300:] if r["zone"] == key and r["end"]][-count:]
        names = ("start", "minutes", "presses", "litres", "before", "after", "result")
        return [{name: row[name] for name in names} for row in rows]

    def dry_probe(self, key: str) -> str | None:
        """The probe this zone warns about when it is dry, for Blattwächter."""
        zone = self.zones[key]
        asleep = zone["kind"] == "garden" and self.settings["winter"]
        if key in self.rest or asleep or not zone["start"]:
            return None
        return zone["moisture"] or None

    def _check_zone(self, key: str, zone: dict[str, Any]) -> list[str]:
        found, now, get = [], dt_util.utcnow(), self.hass.states.get
        outlet = get(zone["outlet"]) if zone["outlet"] else None
        pump = get(zone["pump"]) if zone["pump"] else None
        flows = not presses(zone) and is_open(outlet)

        left = set(self.opened) - self.held()
        if any(e in left and is_open(get(e)) for e in (zone["outlet"], zone["pump"])):
            found.append("stuck_open")
        if flows and self.age(outlet) > zone["longest"]:
            found.append("open_long")
        if zone["pump_power"] and is_open(pump) and self.age(pump) >= 2:
            power = number(get(zone["pump_power"]))
            if power is not None and power < zone["pump_min_w"]:
                found.append("pump_idle")
        # With a hose the pump may well run alone for a while.
        if (
            is_open(pump)
            and zone["pump"] not in self.held()
            and self.age(pump) >= self.settings["pump_longest"]
        ):
            sharing = [k for k, z in self.zones.items() if z["pump"] == zone["pump"]]
            # Only the first zone of a shared pump speaks up.
            if sharing[0] == key and not any(
                is_open(get(self.zones[k]["outlet"]))
                for k in sharing
                if self.zones[k]["outlet"]
            ):
                found.append("pump_alone")
        if self.tank_empty(zone):
            found.append("tank_empty")
        if self.faulty(zone, 2):
            found.append("fault")

        row = self.last_row(key)
        if (
            row
            and row["result"] == "no_effect"
            and now - when(row["end"]) < timedelta(days=2)
        ):
            found.append("no_effect")

        asleep = zone["kind"] == "garden" and self.settings["winter"]
        value = self.moisture(zone)
        if zone["moisture"] and value is None and not asleep:
            state = get(zone["moisture"])
            if state is None or self.age(state) >= 30:
                found.append("probe_gone")
        if value is not None and zone["start"] and value < zone["start"]:
            since = when(self._below.setdefault(key, now.isoformat()))
            hours = (now - since).total_seconds() / 3600
            fresh = row and (
                row["end"] is None
                or now - when(row["end"]) < timedelta(minutes=self.settle(zone))
            )
            dark = self.light_off(zone) and hours < 24
            if hours >= zone["dry_hours"] and not (fresh or dark or asleep):
                found.append("dry")
        elif value is not None:
            self._below.pop(key, None)

        if value is not None:
            if zone["stop"] and value >= zone["stop"]:
                self._wet.setdefault(key, now.isoformat())
            else:
                self._wet.pop(key, None)

        if self.count_today(key) > zone["max_day"]:
            found.append("too_many")
        if zone["outlet"] and (
            outlet is None or (outlet.state == "unavailable" and self.age(outlet) >= 10)
        ):
            found.append("outlet_gone")
        if zone["max_days"] and not asleep:
            last = when((row or {}).get("start") or zone["created"])
            if last and now - last > timedelta(days=zone["max_days"]):
                found.append("not_watered")
        if key in self.rest:
            self._below.pop(key, None)
            found = [w for w in found if w not in AFTER_HARVEST]
        return found

    @callback
    def check(self) -> None:
        """Work out all warnings and announce new ones."""
        if self.raining():
            self.last_rain = dt_util.utcnow().isoformat()
        self._check_season()
        for key, zone in self.zones.items():
            old, new = self.warnings.get(key, []), self._check_zone(key, zone)
            self.warnings[key] = new
            for kind in new:
                if kind not in old:
                    self.hass.bus.async_fire(
                        EVENT_WARNING,
                        {
                            "zone": key,
                            "zone_name": zone["name"],
                            "warning": kind,
                            "level": WARNINGS[kind],
                        },
                    )

    def _check_season(self) -> None:
        """Frost is coming, or the winter is over."""
        found, frost = [], self.settings["frost"]
        garden = any(z["kind"] == "garden" and z["outlet"] for z in self.zones.values())
        if garden and not self.settings["winter"]:
            if self.low_soon is not None and self.low_soon <= frost:
                found.append("frost_soon")
        elif garden and self.low_ahead is not None and self.low_ahead > frost + 2:
            since = when(self.winter_since)
            if since and dt_util.utcnow() - since > timedelta(days=WINTER_DAYS):
                found.append("spring")
        for kind in found:
            if kind not in self.notices:
                self.hass.bus.async_fire(
                    EVENT_WARNING,
                    {
                        "zone": None,
                        "zone_name": "Wasserwächter",
                        "warning": kind,
                        "level": NOTICES[kind],
                    },
                )
        self.notices = found

    def advice(self, key: str) -> str:
        """water, wait or ok, from the moisture and everything that speaks against it."""
        zone = self.zones[key]
        value = self.moisture(zone)
        if key in self.rest:
            return "ok"
        if value is None or not zone["start"] or value >= zone["start"]:
            return "ok"
        hard, soft = self.blockers(key)
        return "wait" if hard or soft else "water"

    def level(self, key: str) -> str:
        """The face of the guardian for one zone."""
        levels = {WARNINGS[w] for w in self.warnings.get(key, [])}
        if POOR in levels:
            return POOR
        if FAIR in levels:
            return FAIR
        zone = self.zones[key]
        if self.moisture(zone) is None and not zone["outlet"]:
            return UNKNOWN
        return GOOD

    # ---- weather ----

    async def async_forecast(self, *_: Any) -> None:
        """Add up the rain of the next hours."""
        weather = self.settings["weather"]
        if not weather or self.hass.states.get(weather) is None:
            self.rain_mm = self.low_soon = self.low_ahead = None
            return
        unit = self.hass.states.get(weather).attributes.get("temperature_unit")

        def low(rows: list[dict[str, Any]], key: str, days: float) -> float | None:
            until = dt_util.utcnow() + timedelta(days=days)
            values = [
                float(r[key])
                for r in rows
                if r.get(key) is not None
                and (at := when(r.get("datetime")))
                and at <= until
            ]
            if not values:
                return None
            return round((min(values) - 32) / 1.8, 1) if unit == "°F" else min(values)

        lows: dict[str, float | None] = {}
        now, total = dt_util.utcnow(), None
        for kind in ("hourly", "daily"):
            try:
                answer = await self.hass.services.async_call(
                    "weather",
                    "get_forecasts",
                    {"entity_id": weather, "type": kind},
                    blocking=True,
                    return_response=True,
                )
            except (HomeAssistantError, vol.Invalid):
                continue
            rows = ((answer or {}).get(weather) or {}).get("forecast") or []
            if kind == "hourly":
                lows["soon"] = low(rows, "temperature", 1)
            else:
                lows["night"] = low(rows, "templow", 1)
                lows["ahead"] = low(rows, "templow", 10)
            if total is not None:
                continue
            hours = RAIN_HOURS if kind == "hourly" else 0
            amounts = [
                float(r.get("precipitation") or 0)
                for r in rows
                if (at := when(r.get("datetime")))
                and (
                    now - timedelta(hours=1) <= at <= now + timedelta(hours=hours)
                    if hours
                    else dt_util.as_local(at).date() == dt_util.now().date()
                )
            ]
            if amounts:
                total = round(sum(amounts), 1)
        self.rain_mm = total
        soon = [v for v in (lows.get("soon"), lows.get("night")) if v is not None]
        self.low_soon = min(soon) if soon else None
        self.low_ahead = lows.get("ahead")
        self.check()
        self.tell()

    @callback
    def learn(self, *_: Any) -> None:
        """Work out the forecast in the background, one at a time."""
        if self._learning:
            self._learning.cancel()
            self._learning = None
        if not self.hass.is_stopping:
            self._learning = self.hass.async_create_background_task(
                self.async_learn(), f"{DOMAIN} forecast"
            )

    async def async_learn(self, *_: Any) -> None:
        """Work out when each zone will need water, from the last two weeks."""
        now = dt_util.utcnow()
        found: dict[str, datetime] = {}
        for key, zone in list(self.zones.items()):
            limit, value = zone["start"], self.moisture(zone)
            if value is None or not limit or key in self.rest:
                continue
            states = await get_instance(self.hass).async_add_executor_job(
                self._history, zone["moisture"], now - timedelta(days=LEARN_DAYS)
            )
            points = [
                (state.last_updated.timestamp(), value)
                for state in states
                if (value := number(state)) is not None and 0 < value < 100
            ]
            hours = await self.hass.async_add_executor_job(
                self._hours, points, now.timestamp(), limit
            )
            if hours:
                at = now + timedelta(hours=hours, minutes=30)
                found[key] = at.replace(minute=0, second=0, microsecond=0)
        self._dry_at = found
        self.tell()

    def _history(self, entity_id: str, start: datetime) -> list[State]:
        rows = history.state_changes_during_period(
            self.hass, start, entity_id=entity_id, no_attributes=True
        )
        return rows.get(entity_id, [])

    @staticmethod
    def _hours(
        points: list[tuple[float, float]], now: float, limit: float
    ) -> float | None:
        curve = forecast.hourly(forecast.fill(points, now))
        return forecast.hours_until(curve, curve[-1][1], limit) if curve else None

    def dry_at(self, key: str) -> datetime | None:
        """When the zone will need water. Nothing while that cannot be said."""
        zone, row, at = self.zones[key], self.last_row(key), self._dry_at.get(key)
        # Right after a watering the old answer is wrong and the new one not yet known.
        if at is None or key in self.rest or (row and row["result"] is None):
            return None
        if zone["kind"] == "garden" and (
            self.settings["winter"] or self.raining() or self.rain_soon()
        ):
            return None
        value = self.moisture(zone)
        if value is None or not zone["start"] or value <= zone["start"]:
            return None
        return at if at > dt_util.utcnow() else None

    # ---- switching ----

    async def async_switch(self, entity_id: str, on: bool) -> None:
        """Open or close, whatever the outlet is."""
        domain = entity_id.partition(".")[0]
        if domain == "valve":
            service = "open_valve" if on else "close_valve"
        else:
            service = "turn_on" if on else "turn_off"
        await self.hass.services.async_call(
            domain, service, {"entity_id": entity_id}, blocking=True
        )

    # ---- for the page ----

    def snapshot(self) -> dict[str, Any]:
        """Everything the page shows, except the log."""
        zones = []
        for key, zone in self.zones.items():
            run, rows = self.runs.get(key), self.today(key)
            get = self.hass.states.get
            tank, power = get(zone["tank"] or "x.x"), get(zone["pump_power"] or "x.x")
            hard, soft = self.blockers(key)
            zones.append(
                {
                    "id": key,
                    "cfg": zone,
                    "level": self.level(key),
                    "warnings": self.warnings.get(key, []),
                    "press": presses(zone),
                    "moisture": self.moisture(zone),
                    "moisture2": self.moisture(zone, "moisture2"),
                    "tank": None if number(tank) is None else number(tank),
                    "tank_empty": self.tank_empty(zone) if zone["tank"] else None,
                    "faulty": self.faulty(zone),
                    "power": number(power),
                    "open": bool(self.open_row(key)),
                    "pump_on": is_open(get(zone["pump"] or "x.x")),
                    "light_off": self.light_off(zone),
                    "rest": self.rest.get(key),
                    "run": run.as_dict() if run else None,
                    "today": self.count_today(key),
                    "litres_today": round(sum(r["litres"] or 0 for r in rows), 2),
                    "hard": hard,
                    "soft": soft,
                    "advice": self.advice(key),
                    "dry_at": at.isoformat() if (at := self.dry_at(key)) else None,
                    "week": self.total(key, 7),
                    "month": self.total(key, 30),
                }
            )
        return {
            "zones": zones,
            "settings": self.settings,
            "raining": self.raining(),
            "rain_mm": self.rain_mm,
            "outside": self.outside(),
            "frosty": self.frosty(),
            "low_soon": self.low_soon,
            "rained": self.rained(),
            "notices": self.notices,
            "pumps": self.pumps(),
            "program": self.program.as_dict() if self.program else None,
            "last_program": self.last_program,
        }

    def blockers(self, key: str, running: bool = False) -> tuple[list[str], list[str]]:
        """Why watering is refused, and what a person may overrule."""
        zone, get = self.zones[key], self.hass.states.get
        hard, soft = [], []
        outlet = get(zone["outlet"]) if zone["outlet"] else None
        press = presses(zone)
        if not zone["outlet"]:
            hard.append("no_outlet")
        elif outlet is None or outlet.state == "unavailable":
            hard.append("outlet_gone")
        if self.faulty(zone):
            hard.append("fault")
        if self.tank_empty(zone):
            hard.append("tank_empty")
        if zone["moisture"] and self.moisture(zone) is None:
            (hard if press else soft).append("probe_gone")
        if self.count_today(key) >= zone["max_day"] and (press or not running):
            hard.append("day_max")
        if not running:
            if key in self.runs or (not press and is_open(outlet)):
                hard.append("busy")
            elif zone["pump"] and (
                zone["pump"] in self.hoses
                or any(self.zones[k]["pump"] == zone["pump"] for k in self.runs)
            ):
                hard.append("pump_busy")
            row = self.last_row(key)
            end = when(row["end"]) if row and row["end"] else None
            if end and dt_util.utcnow() - end < timedelta(minutes=zone["pause"]):
                hard.append("too_soon")
            value, second = self.moisture(zone), self.moisture(zone, "moisture2")
            if (value and zone["stop"] and value >= zone["stop"]) or (
                second and zone["wet2"] and second >= zone["wet2"]
            ):
                soft.append("wet")
            if end and dt_util.utcnow() - end < timedelta(hours=zone["dry_back"]):
                soft.append("dry_back")
            if zone["kind"] == "garden":
                if self.settings["winter"]:
                    soft.append("winter")
                if self.frosty():
                    soft.append("frost")
                if self.raining():
                    soft.append("raining")
                elif self.rain_soon():
                    soft.append("rain_soon")
                elif self.rained():
                    soft.append("rained")
            if key in self.rest:
                soft.append("harvested")
            if self.light_off(zone):
                soft.append("light_off")
            if zone["latest"] and dt_util.now().strftime("%H:%M") >= zone["latest"]:
                soft.append("late")
        return hard, soft
