"""Watering by hand, with every safety check before and during the run."""

from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import Any

from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from .guard import GONE, Guard, WaterError, is_open
from .zones import presses

_LOGGER = logging.getLogger(__name__)
MINUTE = 60.0
PUMP_LEAD = 3.0
LOOK_EVERY = 5.0
CONFIRM = 10.0


class Run:
    """One watering that Wasserwächter does itself."""

    def __init__(self, guard: Guard, key: str, amount: float, pump: bool) -> None:
        """Remember what was asked for. amount 0 with a button: up to the target."""
        self.guard, self.key, self.amount = guard, key, amount
        self.zone = guard.zones[key]
        self.pump = self.zone["pump"] if pump else ""
        self.stop = asyncio.Event()
        self.started: datetime = dt_util.utcnow()
        self.note = ""
        self.done = 0
        self.holds: set[str] = set()
        self.task: asyncio.Task[None] | None = None

    def as_dict(self) -> dict[str, Any]:
        """For the page."""
        return {
            "started": self.started.isoformat(),
            "amount": self.amount,
            "done": self.done,
            "stopping": self.stop.is_set(),
        }

    async def wait(self, seconds: float) -> bool:
        """Wait. True when someone pressed stop."""
        try:
            await asyncio.wait_for(self.stop.wait(), seconds)
        except TimeoutError:
            return False
        return True

    async def go(self) -> None:
        """Water, and always tidy up."""
        guard = self.guard
        try:
            if presses(self.zone):
                await self._press()
            else:
                await self._open()
        except (HomeAssistantError, ValueError) as err:
            _LOGGER.warning("Watering %s stopped: %s", self.zone["name"], err)
            self.note = "device_error"
        finally:
            guard.runs.pop(self.key, None)
            row = guard.last_row(self.key)
            if row and row["by"] == "manual" and self.note and self.done:
                row["note"] = self.note
            guard.check()
            guard.save()
            guard.tell(True)

    def _trouble(self) -> bool:
        hard, _ = self.guard.blockers(self.key, running=True)
        if hard:
            self.note = hard[0]
        return bool(hard)

    async def _press(self) -> None:
        zone, guard = self.zone, self.guard
        rounds = int(self.amount) or zone["max_run"]
        before = guard.count_today(self.key)
        for turn in range(rounds):
            if turn:
                if await self.wait(zone["pause"] * MINUTE):
                    self.note = "stopped"
                    return
                value = guard.moisture(zone)
                if zone["moisture"] and value is None:
                    # One missing reading is common. Wait once more, never guess.
                    if await self.wait(zone["pause"] * MINUTE):
                        self.note = "stopped"
                        return
                    value = guard.moisture(zone)
                if value is not None and zone["stop"] and value >= zone["stop"]:
                    return
            if self.stop.is_set():
                self.note = "stopped"
                return
            if self._trouble():
                return
            if guard.count_today(self.key) > before + self.done:
                self.note = "other_watering"
                return
            domain = zone["outlet"].partition(".")[0]
            await guard.hass.services.async_call(
                domain, "press", {"entity_id": zone["outlet"]}, blocking=True
            )
            self.done += 1
            guard.tell()
        if not self.amount:
            self.note = "max_run"

    async def _switch_on(self, entity_id: str) -> None:
        """Write down that we opened it before we open it."""
        guard = self.guard
        self.holds.add(entity_id)
        if entity_id not in guard.opened:
            guard.opened.append(entity_id)
        await guard.async_flush()
        await guard.async_switch(entity_id, True)

    async def _switch_off(self, entity_id: str) -> None:
        """Close it and look whether it really closed. Try three times."""
        guard = self.guard
        for _ in range(3):
            try:
                await guard.async_switch(entity_id, False)
            except (HomeAssistantError, ValueError) as err:
                _LOGGER.warning("Could not close %s: %s", entity_id, err)
            for _ in range(20):
                state = guard.hass.states.get(entity_id)
                if state and state.state not in GONE and not is_open(state):
                    if entity_id in guard.opened:
                        guard.opened.remove(entity_id)
                    self.holds.discard(entity_id)
                    guard.save()
                    return
                await asyncio.sleep(CONFIRM / 20)
        # It stays in `opened`: the page warns and every half minute we try again.
        self.holds.discard(entity_id)
        self.note = "not_closed"
        _LOGGER.error("%s does not close. Please close the water by hand", entity_id)

    async def _open(self) -> None:
        zone, guard = self.zone, self.guard
        outlet, get = zone["outlet"], guard.hass.states.get
        minutes = min(self.amount, zone["longest"])
        own_pump = bool(self.pump) and not is_open(get(self.pump))
        try:
            if own_pump:
                await self._switch_on(self.pump)
                if await self.wait(PUMP_LEAD):
                    self.note = "stopped"
                    return
            await self._switch_on(outlet)
            self.done = 1
            opened, end = False, minutes * MINUTE
            clock = guard.hass.loop.time
            begin = clock()
            while (left := end - (clock() - begin)) > 0:
                if await self.wait(min(LOOK_EVERY, left)):
                    self.note = "stopped"
                    return
                if self._trouble():
                    return
                now_open = is_open(get(outlet))
                if opened and not now_open:
                    self.note = "closed_elsewhere"
                    return
                opened = opened or now_open
                if not opened and clock() - begin > 6 * LOOK_EVERY:
                    self.note = "not_opened"
                    return
        finally:
            if outlet in self.holds:
                await self._switch_off(outlet)
            if own_pump:
                if not self.stop.is_set():
                    await asyncio.sleep(PUMP_LEAD)
                await self._switch_off(self.pump)


def start(
    guard: Guard,
    key: str,
    *,
    amount: float | None = None,
    pump: bool = True,
    sure: bool = False,
) -> Run:
    """Check everything, then begin. Raises WaterError when it is refused."""
    if key not in guard.zones:
        raise WaterError("not_found", "This zone does not exist")
    zone = guard.zones[key]
    hard, soft = guard.blockers(key)
    if hard:
        raise WaterError(hard[0], f"Not watered: {', '.join(hard)}")
    if soft and not sure:
        raise WaterError(soft[0], f"Not watered: {', '.join(soft)}")
    if presses(zone):
        amount = 1 if amount is None else int(amount)
        if not 0 <= amount <= zone["max_run"]:
            raise WaterError("too_much", f"At most {zone['max_run']} portions")
        if amount == 0 and not (zone["stop"] and zone["moisture"]):
            raise WaterError(
                "no_target", "There is no moisture probe with a stop value"
            )
    else:
        amount = zone["minutes"] if amount is None else float(amount)
        if not 0 < amount <= zone["longest"]:
            raise WaterError("too_much", f"At most {zone['longest']:g} minutes")
    run = Run(guard, key, amount, pump)
    guard.runs[key] = run
    run.task = guard.hass.async_create_background_task(
        run.go(), f"wasserwaechter {key}"
    )
    guard.tell()
    return run


async def stop_runs(guard: Guard) -> None:
    """End our own waterings and wait until everything is closed."""
    runs = list(guard.runs.values())
    for run in runs:
        run.stop.set()
    if tasks := [run.task for run in runs if run.task]:
        await asyncio.wait(tasks, timeout=60)


async def stop_all(guard: Guard) -> list[str]:
    """Close everything that is open, whoever opened it. Return what still is."""
    for run in guard.runs.values():
        run.stop.set()
    pumps = {z["pump"] for z in guard.zones.values() if z["pump"]}
    valves = {
        z["outlet"] for z in guard.zones.values() if z["outlet"] and not presses(z)
    }

    async def close(entity_id: str) -> None:
        if not is_open(guard.hass.states.get(entity_id)):
            return
        try:
            await guard.async_switch(entity_id, False)
        except (HomeAssistantError, ValueError) as err:
            _LOGGER.error("Could not close %s: %s", entity_id, err)

    await asyncio.gather(*(close(e) for e in sorted(pumps)))
    await asyncio.gather(*(close(e) for e in sorted(valves)))
    await stop_runs(guard)
    for _ in range(10):
        left = [e for e in pumps | valves if is_open(guard.hass.states.get(e))]
        if not left:
            break
        await asyncio.sleep(CONFIRM / 10)
    guard.tell(True)
    return sorted(left)
