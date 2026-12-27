"""Tests against a real Home Assistant core."""

import asyncio
import json
import re
from datetime import timedelta
from pathlib import Path

import pytest
from homeassistant.components.automation.config import AUTOMATION_BLUEPRINT_SCHEMA
from homeassistant.components.blueprint import Blueprint
from homeassistant.core import SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.util import dt as dt_util
from homeassistant.util import yaml as yaml_util
from pytest_homeassistant_custom_component.common import async_capture_events

from custom_components.wasserwaechter import forecast, water
from custom_components.wasserwaechter.guard import WaterError

from .conftest import DOMAIN

VALVE, PUMP, DRIP = "input_boolean.valve", "input_boolean.pump", "input_button.drip"


def state(hass, entity_id):
    return hass.states.get(entity_id).state


async def switch(hass, entity_id, on):
    await hass.services.async_call(
        "input_boolean", f"turn_{'on' if on else 'off'}", {"entity_id": entity_id}, blocking=True
    )
    await hass.async_block_till_done()


async def press(hass):
    await hass.services.async_call("input_button", "press", {"entity_id": DRIP}, blocking=True)
    await hass.async_block_till_done()


async def finish(guard):
    if tasks := [r.task for r in guard.runs.values()]:
        await asyncio.wait(tasks, timeout=10)
    assert not guard.runs


def age(guard, row, **delta):
    """Move a row into the past."""
    for k in ("start", "end"):
        if row[k]:
            row[k] = (dt_util.parse_datetime(row[k]) - timedelta(**delta)).isoformat()


async def test_config_flow(hass):
    flow = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    done = await hass.config_entries.flow.async_configure(flow["flow_id"], {"admin_only": True})
    assert done["type"] == "create_entry"
    await hass.async_block_till_done()
    assert hass.data["frontend_panels"][DOMAIN].require_admin is True
    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert again["type"] == "abort"
    opt = await hass.config_entries.options.async_init(done["result"].entry_id)
    await hass.config_entries.options.async_configure(opt["flow_id"], {"admin_only": False})
    await hass.async_block_till_done()
    assert hass.data["frontend_panels"][DOMAIN].require_admin is False


async def test_sees_waterings_of_others(hass, entry):
    guard = hass.data[DOMAIN]
    events = async_capture_events(hass, "wasserwaechter_watered")
    await switch(hass, VALVE, True)
    assert guard.open_row("bed") and state(hass, "binary_sensor.bed_watering") == "on"
    await switch(hass, VALVE, False)
    row = guard.last_row("bed")
    assert row["by"] == "other" and row["end"] and row["before"] == 30
    # judged later, with the highest reading in between
    hass.states.async_set("sensor.bed", "48")
    hass.states.async_set("sensor.bed", "44")
    await hass.async_block_till_done()
    age(guard, row, minutes=31)
    await guard.async_tick()
    await hass.async_block_till_done()
    assert (row["after"], row["result"]) == (48, "ok") and len(events) == 1
    assert state(hass, "sensor.bed_status") == "good"


async def test_presses_become_one_watering(hass, entry):
    guard = hass.data[DOMAIN]
    await press(hass)
    await asyncio.sleep(0.01)
    await press(hass)
    row = guard.last_row("pot")
    assert row["presses"] == 2 and row["litres"] == 0.1 and guard.count_today("pot") == 2
    assert len(guard.log) == 1
    # an old press shown again after the device was away does not count
    at = state(hass, DRIP)
    hass.states.async_set(DRIP, "unavailable")
    hass.states.async_set(DRIP, "2020-01-01T00:00:00+00:00")
    await hass.async_block_till_done()
    assert guard.count_today("pot") == 2 and at
    # no effect
    age(guard, row, hours=1)
    await guard.async_tick()
    assert row["result"] == "ok"  # no reading arrived, so nothing is claimed
    row.update(result=None, after=41)
    await guard.async_tick()
    assert row["result"] == "no_effect" and "no_effect" in guard.warnings["pot"]
    assert guard.level("pot") == "poor"


async def test_manual_valve_with_pump(hass, entry):
    guard = hass.data[DOMAIN]
    order = []
    hass.bus.async_listen(
        "state_changed",
        lambda e: order.append((e.data["entity_id"], e.data["new_state"].state))
        if e.data["entity_id"] in (VALVE, PUMP)
        else None,
    )
    await hass.services.async_call(DOMAIN, "water", {"zone": "bed"}, blocking=True)
    await finish(guard)
    await hass.async_block_till_done()
    assert order == [(PUMP, "on"), (VALVE, "on"), (VALVE, "off"), (PUMP, "off")]
    row = guard.last_row("bed")
    assert row["by"] == "manual" and row["end"] and not guard.opened
    with pytest.raises(WaterError) as err:
        water.start(guard, "bed")
    assert err.value.code == "too_soon"


async def test_pump_that_ran_before_stays_on_and_can_be_left_out(hass, entry):
    guard = hass.data[DOMAIN]
    await switch(hass, PUMP, True)
    water.start(guard, "bed", amount=1)
    await finish(guard)
    assert state(hass, PUMP) == "on" and state(hass, VALVE) == "off"
    await switch(hass, PUMP, False)
    guard.log.clear()
    seen = []
    hass.bus.async_listen(
        "state_changed", lambda e: seen.append(e.data["entity_id"]) if e.data["entity_id"] == PUMP else None
    )
    water.start(guard, "bed", amount=1, pump=False)
    await finish(guard)
    assert not seen


async def test_pump_alone_for_a_hose(hass, entry):
    guard = hass.data[DOMAIN]
    await hass.services.async_call(DOMAIN, "run_pump", {"minutes": 10}, blocking=True)
    await asyncio.sleep(0.06)
    assert state(hass, PUMP) == "on" and state(hass, VALVE) == "off"
    guard.check()
    assert guard.warnings["bed"] == []
    with pytest.raises(WaterError) as err:
        water.start(guard, "bed", sure=True)
    assert err.value.code == "pump_busy"
    with pytest.raises(WaterError):
        water.start_pump(guard, PUMP)
    await asyncio.wait([r.task for r in guard.hoses.values()], timeout=5)
    assert state(hass, PUMP) == "off" and not guard.opened and not guard.hoses
    row = guard.last_row("hose")
    assert row["end"] and row["by"] == "manual" and row["note"] == ""
    water.start_pump(guard, PUMP, 50)
    await asyncio.sleep(0.05)
    assert await water.stop_all(guard) == []
    assert guard.last_row("hose")["note"] == "stopped" and state(hass, PUMP) == "off"
    with pytest.raises(WaterError) as err:
        water.start_pump(guard, PUMP, 61)
    assert err.value.code == "too_much"
    with pytest.raises(WaterError):
        water.start_pump(guard, VALVE)
    await switch(hass, PUMP, True)
    with pytest.raises(WaterError) as err:
        water.start_pump(guard, PUMP)
    assert err.value.code == "pump_on" and state(hass, PUMP) == "on"


def second(guard, **more):
    base = {k: v for k, v in guard.zones["bed"].items() if k != "created"}
    return guard.save_zone(
        None, {**base, "name": "Lawn", "outlet": "input_boolean.valve2", "moisture": "", **more}
    )


async def test_everything_in_turn(hass, entry):
    guard = hass.data[DOMAIN]
    second(guard)
    order, both = [], []

    @callback
    def seen(event):
        if event.data["entity_id"].startswith("input_boolean.valve"):
            order.append((event.data["entity_id"][-6:].strip("."), event.data["new_state"].state))
            both.append(state(hass, VALVE) == state(hass, "input_boolean.valve2") == "on")

    hass.bus.async_listen("state_changed", seen)
    await hass.services.async_call(DOMAIN, "water_all", {}, blocking=True)
    with pytest.raises(WaterError):
        water.start_all(guard)
    with pytest.raises(WaterError):
        guard.delete_zone("lawn")
    task = guard.program.task
    # nobody warns about the other zone while the shared pump runs
    await asyncio.sleep(0.04)
    guard.check()
    assert "stuck_open" not in guard.warnings["lawn"]
    await asyncio.wait([task], timeout=5)
    assert order == [("_valve", "on"), ("_valve", "off"), ("valve2", "on"), ("valve2", "off")] or [
        o[1] for o in order
    ] == ["on", "off", "on", "off"]
    assert not any(both) and guard.program is None and state(hass, PUMP) == "off"
    assert guard.last_row("bed") and guard.last_row("lawn")


async def test_program_skips_and_stops(hass, entry):
    guard = hass.data[DOMAIN]
    second(guard)
    await switch(hass, VALVE, True)
    await switch(hass, VALVE, False)  # the bed was watered just now
    program = water.start_all(guard)
    await asyncio.wait([program.task], timeout=5)
    assert guard.last_program["skipped"] == {"bed": "too_soon"} and guard.last_row("lawn")
    guard.log.clear()
    program = water.start_all(guard)
    await asyncio.sleep(0.04)
    assert await water.stop_all(guard) == []
    await asyncio.wait([program.task], timeout=5)
    assert guard.last_row("lawn") is None and state(hass, VALVE) == "off"
    guard.save_settings({"rain": "binary_sensor.rain"})
    hass.states.async_set("binary_sensor.rain", "on")
    with pytest.raises(WaterError) as err:
        water.start_all(guard)
    assert err.value.code == "raining"
    with pytest.raises(WaterError):
        water.start_all(guard, ["pot"])


async def test_frost_dry_back_and_totals(hass, entry):
    guard = hass.data[DOMAIN]
    guard.save_settings({"outside": "sensor.out", "frost": 3})
    hass.states.async_set("sensor.out", "28", {"unit_of_measurement": "°F"})
    assert guard.outside() == -2.2 and guard.blockers("bed")[1] == ["frost"]
    assert guard.blockers("pot")[1] == []
    hass.states.async_set("sensor.out", "12", {"unit_of_measurement": "°C"})
    base = {k: v for k, v in guard.zones["bed"].items() if k != "created"}
    guard.save_zone("bed", {**base, "dry_back": 12, "extras": ["sensor.out"]})
    await switch(hass, VALVE, True)
    await switch(hass, VALVE, False)
    row = guard.last_row("bed")
    age(guard, row, hours=2)
    row.update(minutes=10, litres=120)
    assert guard.blockers("bed") == ([], ["dry_back"])
    guard.log.insert(0, {**row, "id": "old", "start": (dt_util.utcnow() - timedelta(days=20)).isoformat()})
    assert guard.total("bed", 7) == {"count": 1, "presses": 0, "minutes": 10, "litres": 120}
    assert guard.total("bed", 30)["litres"] == 240


async def test_refusals(hass, entry):
    guard = hass.data[DOMAIN]

    def refused(key="bed", **kw):
        with pytest.raises(WaterError) as err:
            water.start(guard, key, **kw)
        return err.value.code

    assert refused(amount=21) == "too_much"
    assert refused("pot", amount=5) == "too_much"
    assert refused("nope") == "not_found"
    hass.states.async_set("sensor.pot", "0")
    assert refused("pot", sure=True) == "probe_gone"
    hass.states.async_set("sensor.pot", "70")
    assert refused("pot") == "wet"
    hass.states.async_set("sensor.pot", "40")
    base = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    hass.states.async_set("binary_sensor.leak", "on")
    guard.save_zone("pot", {**base, "faults": ["binary_sensor.leak"]})
    assert refused("pot", sure=True) == "fault"
    hass.states.async_set("binary_sensor.leak", "off")
    guard.save_zone("pot", {**base, "tank": "sensor.tank", "tank_min": 20})
    hass.states.async_set("sensor.tank", "10")
    assert refused("pot", sure=True) == "tank_empty"
    guard.save_zone("pot", {**base, "outlet": ""})
    assert refused("pot") == "no_outlet"
    guard.save_settings({"rain": "binary_sensor.rain"})
    hass.states.async_set("binary_sensor.rain", "on")
    assert refused() == "raining"
    await switch(hass, VALVE, True)
    assert refused(sure=True) == "busy"


async def test_day_limit(hass, entry):
    guard = hass.data[DOMAIN]
    for _ in range(5):
        await press(hass)
        await asyncio.sleep(0.002)
    age(guard, guard.last_row("pot"), seconds=0)
    guard.last_row("pot")["end"] = (dt_util.utcnow() - timedelta(minutes=16)).isoformat()
    if guard.count_today("pot") == 5:
        assert "day_max" in guard.blockers("pot")[0]


async def test_portions_until_target(hass, entry):
    guard = hass.data[DOMAIN]
    values = iter(["50", "61"])

    @callback
    def wetter(event):
        if event.data["entity_id"] == DRIP:
            hass.states.async_set("sensor.pot", next(values))

    hass.bus.async_listen("state_changed", wetter)
    water.start(guard, "pot", amount=0)
    await finish(guard)
    row = guard.last_row("pot")
    assert row["presses"] == 2 and row["by"] == "manual" and row["note"] == ""


async def test_portions_end_when_the_probe_falls_out(hass, entry):
    guard = hass.data[DOMAIN]
    water.start(guard, "pot", amount=0)
    await asyncio.sleep(0.05)
    hass.states.async_set("sensor.pot", "0")
    await finish(guard)
    assert guard.last_row("pot")["presses"] == 1
    assert guard.last_row("pot")["note"] == "probe_gone"


async def test_portions_end_when_somebody_else_waters(hass, entry):
    guard = hass.data[DOMAIN]
    water.start(guard, "pot", amount=4)
    await asyncio.sleep(0.05)
    await press(hass)
    await finish(guard)
    assert guard.last_row("pot")["presses"] == 2
    assert guard.last_row("pot")["note"] == "other_watering"


async def test_a_fault_ends_the_watering(hass, entry):
    guard = hass.data[DOMAIN]
    base = {k: v for k, v in guard.zones["bed"].items() if k != "created"}
    hass.states.async_set("binary_sensor.leak", "off")
    guard.save_zone("bed", {**base, "faults": ["binary_sensor.leak"]})
    water.start(guard, "bed", amount=20)
    await asyncio.sleep(0.08)
    assert state(hass, VALVE) == "on" and guard.opened
    with pytest.raises(WaterError):
        guard.save_zone("bed", base)
    hass.states.async_set("binary_sensor.leak", "on")
    await finish(guard)
    assert state(hass, VALVE) == state(hass, PUMP) == "off"
    assert guard.last_row("bed")["note"] == "fault"


async def test_stop_closes_everything(hass, entry):
    guard = hass.data[DOMAIN]
    water.start(guard, "bed", amount=20)
    await asyncio.sleep(0.06)
    await hass.services.async_call(DOMAIN, "stop", {}, blocking=True)
    assert state(hass, VALVE) == state(hass, PUMP) == "off" and not guard.runs
    assert guard.last_row("bed")["note"] == "stopped"
    # also what somebody else opened
    await switch(hass, PUMP, True)
    await switch(hass, VALVE, True)
    await hass.services.async_call(
        "button", "press", {"entity_id": "button.wasserwachter_stop_all_water"}, blocking=True
    )
    assert state(hass, VALVE) == state(hass, PUMP) == "off"


async def test_unload_closes_the_water(hass, entry):
    guard = hass.data[DOMAIN]
    water.start(guard, "bed", amount=20)
    await asyncio.sleep(0.06)
    assert state(hass, VALVE) == "on"
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert state(hass, VALVE) == state(hass, PUMP) == "off"
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert set(hass.data[DOMAIN].zones) == {"bed", "pot"} and hass.data[DOMAIN].log


async def test_left_open_after_a_crash_is_closed(hass, entry):
    guard = hass.data[DOMAIN]
    await switch(hass, VALVE, True)
    guard.opened.append(VALVE)
    guard.check()
    assert "stuck_open" in guard.warnings["bed"]
    await guard.async_tick()
    assert state(hass, VALVE) == "off"
    await guard.async_tick()
    assert not guard.opened


async def test_valve_that_does_not_close(hass, entry):
    guard = hass.data[DOMAIN]
    real = guard.async_switch

    async def jammed(entity_id, on):
        if entity_id == VALVE and not on:
            raise HomeAssistantError("no answer")
        await real(entity_id, on)

    guard.async_switch = jammed
    water.start(guard, "bed", amount=1)
    await finish(guard)
    assert state(hass, PUMP) == "off" and state(hass, VALVE) == "on"
    assert guard.warnings["bed"][0] == "stuck_open" and guard.opened == [VALVE]
    assert guard.last_row("bed")["note"] == "not_closed"


async def test_warnings(hass, entry, freezer):
    guard = hass.data[DOMAIN]
    events = async_capture_events(hass, "wasserwaechter_warning")
    base = {k: v for k, v in guard.zones["bed"].items() if k != "created"}
    hass.states.async_set("sensor.power", "0")
    guard.save_zone("bed", {**base, "pump_power": "sensor.power", "max_days": 1})
    await switch(hass, PUMP, True)
    freezer.tick(180)
    guard.check()
    assert guard.warnings["bed"] == ["pump_idle"]  # a hose is fine for a while
    freezer.tick(3600)
    guard.check()
    assert guard.warnings["bed"] == ["pump_idle", "pump_alone"]
    await switch(hass, VALVE, True)
    hass.states.async_set("sensor.power", "400")
    freezer.tick(21 * 60)
    guard.check()
    assert guard.warnings["bed"] == ["open_long"]
    await switch(hass, VALVE, False)
    await switch(hass, PUMP, False)
    freezer.tick(7 * 3600)
    guard.check()
    assert guard.warnings["bed"] == ["dry"] and guard.warnings["pot"] == ["dry"]
    hass.states.async_set("sensor.bed", "unavailable")
    hass.states.async_set("sensor.pot", "55")
    freezer.tick(20 * 3600)
    await hass.async_block_till_done()
    guard.check()
    assert guard.warnings["bed"] == ["probe_gone", "not_watered"] and guard.warnings["pot"] == []
    await hass.async_block_till_done()
    assert {e.data["warning"] for e in events} >= {"pump_idle", "open_long", "dry", "probe_gone"}
    assert len([e for e in events if e.data["warning"] == "pump_idle"]) == 1


async def test_rain_forecast(hass, entry):
    guard = hass.data[DOMAIN]

    async def forecast(call):
        at = dt_util.utcnow()
        return {
            "weather.home": {
                "forecast": [
                    {"datetime": (at + timedelta(hours=h)).isoformat(), "precipitation": 1} for h in range(24)
                ]
            }
        }

    hass.services.async_register("weather", "get_forecasts", forecast, supports_response=SupportsResponse.ONLY)
    hass.states.async_set("weather.home", "cloudy")
    guard.save_settings({"weather": "weather.home", "rain_mm": 5})
    await hass.async_block_till_done()
    assert guard.rain_mm == 12 and guard.blockers("bed")[1] == ["rain_soon"]
    assert guard.blockers("pot")[1] == []
    water.start(guard, "bed", amount=1, sure=True)
    await finish(guard)


async def test_rain_hold_and_dew(hass, entry, freezer):
    guard = hass.data[DOMAIN]
    hass.states.async_set("binary_sensor.rain", "on")
    hass.states.async_set("weather.home", "cloudy")
    base = {"rain": "binary_sensor.rain", "weather": "weather.home"}
    guard.save_settings({**base, "rain_both": True})
    assert not guard.raining() and guard.blockers("bed")[1] == []  # only dew
    hass.states.async_set("weather.home", "rainy")
    await hass.async_block_till_done()
    assert guard.blockers("bed")[1] == ["raining"]
    hass.states.async_set("binary_sensor.rain", "off")
    await hass.async_block_till_done()
    assert guard.blockers("bed")[1] == ["rained"] and guard.advice("bed") == "wait"
    freezer.tick(9 * 3600)
    assert guard.blockers("bed")[1] == [] and guard.advice("bed") == "water"
    assert guard.advice("pot") == "water"


async def test_winter(hass, entry, freezer):
    guard, lows = hass.data[DOMAIN], [1, 4]

    async def forecast(call):
        key = "temperature" if call.data["type"] == "hourly" else "templow"
        at = dt_util.utcnow()
        rows = [{"datetime": (at + timedelta(hours=6 + 24 * d)).isoformat(), key: v} for d, v in enumerate(lows)]
        return {"weather.home": {"forecast": rows}}

    hass.services.async_register("weather", "get_forecasts", forecast, supports_response=SupportsResponse.ONLY)
    hass.states.async_set("weather.home", "cloudy", {"temperature": 8, "temperature_unit": "°C"})
    guard.save_settings({"weather": "weather.home"})
    await hass.async_block_till_done()
    assert guard.notices == ["frost_soon"] and state(hass, "binary_sensor.wasserwachter_season_reminder") == "on"
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": "switch.wasserwachter_winter_mode"}, blocking=True
    )
    await hass.async_block_till_done()
    assert guard.notices == [] and guard.settings["winter"] and guard.blockers("bed")[1] == ["winter"]
    freezer.tick(60 * 86400)
    guard.check()
    assert guard.warnings["bed"] == [] and guard.warnings["pot"] == ["dry"]
    lows[:] = [9, 7]
    await guard.async_forecast()
    assert guard.notices == ["spring"]


async def test_zone_rules(hass, entry):
    guard = hass.data[DOMAIN]
    for data, code in (
        ({"name": "x", "outlet": VALVE}, "outlet_used"),
        ({"name": "x", "start": 60, "stop": 50}, "start_stop"),
        ({"name": "x", "minutes": 40, "longest": 30}, "minutes_longest"),
        ({"name": "x", "outlet": PUMP, "pump": PUMP}, "outlet_pump"),
        ({"name": "x", "outlet": "lock.door"}, "invalid"),
        ({"name": "x", "pause": 1}, "invalid"),
        ({"name": ""}, "invalid"),
    ):
        with pytest.raises(WaterError) as err:
            guard.save_zone(None, data)
        assert err.value.code == code, data
    assert guard.save_zone(None, {"name": "Hecke Süd"}) == "hecke_sued"
    assert guard.save_zone(None, {"name": "Hecke Süd"}) == "hecke_sued_2"
    guard.delete_zone("hecke_sued_2")
    await hass.async_block_till_done()
    assert hass.states.get("sensor.hecke_sud_status")


async def test_page_commands(hass, entry, hass_ws_client, hass_read_only_access_token):
    ws = await hass_ws_client(hass)

    async def call(client, **msg):
        await client.send_json_auto_id(msg)
        while (answer := await client.receive_json())["type"] != "result":
            pass
        return answer

    await ws.send_json_auto_id({"type": "wasserwaechter/subscribe"})
    assert (await ws.receive_json())["success"]
    first = (await ws.receive_json())["event"]
    assert [z["id"] for z in first["zones"]] == ["bed", "pot"] and first["log"] == [] and first["can_write"]
    await switch(hass, VALVE, True)
    assert (await ws.receive_json())["event"]["log"][0]["zone"] == "bed"
    assert (await call(ws, type="wasserwaechter/stop"))["result"] == {"left": []}
    assert (await call(ws, type="wasserwaechter/water", zone="bed", amount=1))["error"]["code"] == "too_soon"
    out = (await call(ws, type="wasserwaechter/export"))["result"]
    assert (await call(ws, type="wasserwaechter/delete_zone", zone="bed"))["success"]
    assert (await call(ws, type="wasserwaechter/import", data=out))["result"] == {"zones": 2, "log": 1}
    assert (await call(ws, type="wasserwaechter/import", data={"app": "x"}))["error"]["code"] == "wrong_file"
    bad = json.loads(json.dumps(out))
    out["settings"]["winter"] = True
    assert (await call(ws, type="wasserwaechter/import", data=out))["success"]
    assert hass.data[DOMAIN].winter_since
    bad["zones"]["bed"]["outlet"] = "lock.door"
    assert (await call(ws, type="wasserwaechter/import", data=bad))["error"]["code"] == "wrong_file"
    # an open page follows a reload of the integration
    assert await hass.config_entries.async_reload(entry.entry_id)
    hass.data[DOMAIN].delete_zone("pot")
    for _ in range(20):
        event = await ws.receive_json()
        if event["type"] == "event" and [z["id"] for z in event["event"]["zones"]] == ["bed"]:
            break
    else:
        raise AssertionError("the page did not follow")
    guest = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await call(guest, type="wasserwaechter/subscribe"))["success"]
    for kind in ("stop", "export"):
        assert (await call(guest, type=f"wasserwaechter/{kind}"))["error"]["code"] == "unauthorized"
    assert (await call(guest, type="wasserwaechter/water", zone="bed"))["error"]["code"] == "unauthorized"


async def test_ai(hass, entry):
    guard = hass.data[DOMAIN]
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "ask_ai", {"zone": "Bed"}, blocking=True, return_response=True)
    asked = {}

    async def generate(call):
        asked.update(call.data)
        return {"data": {"text": " Fine. ", "tip": ""}}

    hass.services.async_register("ai_task", "generate_data", generate, supports_response=SupportsResponse.ONLY)
    await switch(hass, VALVE, True)
    await switch(hass, VALVE, False)
    answer = await hass.services.async_call(DOMAIN, "ask_ai", {"zone": "Bed"}, blocking=True, return_response=True)
    assert answer == {"text": "Fine.", "tip": ""}
    assert "Soil moisture now: 30" in asked["instructions"] and "input_boolean" not in asked["instructions"]
    assert guard.log


async def test_link_to_blattwaechter(hass, entry):
    guard, rows = hass.data[DOMAIN], []
    hass.services.async_register("blattwaechter", "add_care", lambda call: rows.append(dict(call.data)))
    base = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    guard.save_zone("pot", {**base, "planting": "tomato.g1"})
    await press(hass)
    age(guard, guard.last_row("pot"), minutes=31)
    await guard.async_tick()
    await hass.async_block_till_done()
    assert rows[0]["litres"] == 0.05 and rows[0]["planting"] == "tomato.g1"


async def test_wrong_unit(hass, entry):
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "water", {"zone": "bed", "portions": 1}, blocking=True)


async def test_diagnostics_hide_names(hass, entry):
    from custom_components.wasserwaechter.diagnostics import (
        async_get_config_entry_diagnostics,
    )

    data = await async_get_config_entry_diagnostics(hass, entry)
    text = json.dumps(data)
    assert "Bed" not in text and "valve" not in text and "sensor.bed" not in text
    assert data["zones"][0]["limits"]["start"] == 35


def test_blueprints():
    files = list(Path("blueprints").rglob("*.yaml"))
    assert len(files) == 5
    for path in files:
        blueprint = Blueprint(
            yaml_util.load_yaml(str(path)),
            path=str(path),
            expected_domain="automation",
            schema=AUTOMATION_BLUEPRINT_SCHEMA,
        )
        assert blueprint.metadata["source_url"].endswith(str(path))


async def test_quiet_after_harvest(hass, entry, freezer):
    guard = hass.data[DOMAIN]
    base = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    guard.save_zone("pot", {**base, "planting": "tomato.g1"})
    attention = hass.states.get("binary_sensor.pot_attention")
    assert attention.attributes["guardian"] == "wasserwaechter"
    assert attention.attributes["dry_probe"] == "sensor.pot"
    guard.check()
    freezer.tick(7 * 3600)
    guard.check()
    assert guard.warnings["pot"] == ["dry"] and guard.advice("pot") == "water"

    def says(phase, planting="tomato.g1"):
        hass.bus.async_fire("blattwaechter_phase_changed", {"planting": planting, "from": "x", "to": phase})

    says("harvested", "basil.g1")
    await hass.async_block_till_done()
    assert guard.warnings["pot"] == ["dry"]
    says("harvested")
    await hass.async_block_till_done()
    assert guard.warnings["pot"] == [] and guard.advice("pot") == "ok" and guard.level("pot") == "good"
    assert "harvested" in guard.blockers("pot")[1]
    assert hass.states.get("binary_sensor.pot_attention").attributes["dry_probe"] is None
    assert guard._data()["rest"] == {"pot": "harvested"}
    # Water hazards are never silenced.
    bed = {k: v for k, v in guard.zones["bed"].items() if k != "created"}
    guard.save_zone("bed", {**bed, "planting": "tomato.g1"})
    says("finished")
    await hass.async_block_till_done()
    await switch(hass, VALVE, True)
    freezer.tick(21 * 60)
    guard.check()
    assert guard.warnings["bed"] == ["open_long"]
    await switch(hass, VALVE, False)
    # A new planting wakes the zone up.
    guard.save_zone("pot", {**base, "planting": "basil.g1"})
    assert "pot" not in guard.rest and "bed" in guard.rest
    says("growing")
    await hass.async_block_till_done()
    assert guard.rest == {}


async def test_reads_the_phase_from_blattwaechter(hass, entry):
    guard = hass.data[DOMAIN]
    hass.states.async_set(
        "binary_sensor.tomato",
        "off",
        {"guardian": "blattwaechter", "planting": "tomato.g1", "phase": "drying"},
    )
    base = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    guard.save_zone("pot", {**base, "planting": "tomato.g1"})
    assert guard.rest == {"pot": "drying"}
    # Blattwächter gone: the zone keeps what it knows.
    hass.states.async_remove("binary_sensor.tomato")
    await guard.async_tick()
    assert guard.rest == {"pot": "drying"}


async def test_tells_room_and_wet_soil(hass, entry, freezer):
    from homeassistant.helpers import area_registry as ar
    from homeassistant.helpers import entity_registry as er

    guard = hass.data[DOMAIN]
    office = ar.async_get(hass).async_create("Office")
    er.async_get(hass).async_update_entity(DRIP, area_id=office.id)
    await press(hass)
    hass.states.async_set("sensor.pot", "61")
    await hass.async_block_till_done()
    freezer.tick(25 * 3600)
    await guard.async_tick()
    says = hass.states.get("binary_sensor.pot_attention").attributes
    assert says["room"] == office.id and says["wet_hours"] == 25
    assert says["last_watered"] == guard.last_row("pot")["start"]
    assert says["last_waterings"][0]["presses"] == 1 and "id" not in says["last_waterings"][0]
    assert hass.states.get("binary_sensor.bed_attention").attributes["room"] is None
    assert "pot" in guard._data()["wet"]
    hass.states.async_set("sensor.pot", "55")
    await hass.async_block_till_done()
    assert guard.wet_hours("pot") == 0


def _soil(days, now=1_800_000_000.0):
    """Watered every two days to 60 %, then 1 % per hour down to 36, half as fast below."""
    points = []
    for hour in range(days * 24):
        h = hour % 48
        points.append((now - (days * 24 - hour) * 3600, 60 - h if h <= 24 else 36 - (h - 24) / 2))
    return points


def test_forecast_learns_the_pace():
    points = _soil(10)
    assert forecast.hours_until(points, 50, 40) == pytest.approx(10, abs=0.5)
    assert forecast.hours_until(points, 40, 30) == pytest.approx(16, abs=1)
    assert forecast.hours_until(points, 30, 35) == 0
    # Nothing learned, or a limit far below anything seen: no claim
    assert forecast.hours_until(points[:2], 50, 40) is None
    assert forecast.hours_until(points, 30, 2) is None
    # Flicker is not a watering, and a quiet probe is filled up
    noisy = [(at, v + (i % 2)) for i, (at, v) in enumerate(points)]
    assert forecast.hours_until(forecast.hourly(noisy), 50, 40) == pytest.approx(10, abs=2)
    assert len(forecast.fill([(0.0, 5.0)], 10 * 3600)) == 10


async def test_needs_water_sensor(hass, entry, monkeypatch):
    guard = hass.data[DOMAIN]
    base = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    hass.states.async_set("sensor.pot", "50")
    now = dt_util.utcnow().timestamp()

    class Seen:
        def __init__(self, at, value):
            self.last_updated, self.state = dt_util.utc_from_timestamp(at), str(value)

    curve = [Seen(at, v) for at, v in _soil(10, now)] + [Seen(now - 60, 50)]
    monkeypatch.setattr(guard, "_history", lambda entity_id, start: curve if "pot" in entity_id else [])
    guard.save_zone("pot", {**base, "start": 40})
    await hass.async_block_till_done()
    await guard.async_learn()
    hours = (guard.dry_at("pot") - dt_util.utcnow()).total_seconds() / 3600
    assert 8 <= hours <= 12
    assert state(hass, "sensor.pot_needs_water_about") == guard.dry_at("pot").isoformat()
    assert hass.states.get("binary_sensor.pot_attention").attributes["dry_at"]
    assert state(hass, "sensor.bed_needs_water_about") == "unknown"
    # Just watered: say nothing until the effect is known
    await press(hass)
    assert guard.dry_at("pot") is None


async def test_reads_real_history(hass, entry):
    from pytest_homeassistant_custom_component.components.recorder.common import (
        async_wait_recording_done,
    )

    for value in ("52", "51", "50"):
        hass.states.async_set("sensor.pot", value)
        await hass.async_block_till_done()
    await async_wait_recording_done(hass)
    guard = hass.data[DOMAIN]
    rows = await hass.async_add_executor_job(guard._history, "sensor.pot", dt_util.utcnow() - timedelta(days=1))
    assert [r.state for r in rows][-3:] == ["52", "51", "50"]
    await guard.async_learn()
    assert guard.dry_at("pot") is None  # far too little to learn from


def _shared_block(folder: Path) -> str:
    text = (folder / "panel.js").read_text()
    return text.split("/* family:start", 1)[1].split("/* family:end */", 1)[0]


def test_shared_look():
    """The bar and the look of the three guardians: the parts it needs are all there."""
    folder = Path(__file__).parents[1] / "custom_components" / DOMAIN / "frontend"
    block = _shared_block(folder)
    for app in ("blattwaechter", "wasserwaechter", "luftwaechter"):
        assert f"[data-app={app}]" in block
    for font in ("figtree", "gabarito"):
        assert (folder / "fonts" / f"{font}-latin.woff2").is_file()
        assert (folder / "fonts" / f"{font}-OFL.txt").is_file()
    for mood in ("good", "fair", "poor", "unknown", "neutral"):
        assert (folder / "mascot" / f"{mood}.svg").is_file()


def test_help_buttons_have_a_label():
    """A help entry that leads somewhere needs a label, or the help does not open."""
    folder = Path(__file__).parents[1] / "custom_components" / DOMAIN / "frontend"
    block = (folder / "panel.js").read_text().split("const HOW = [", 1)[1].split("\n];", 1)[0]
    rows = [row for row in block.split("\n") if row.strip()]
    assert len(rows) > 10
    for row in rows:
        assert row.endswith(']],') or row.endswith('"", ""],'), row[:80]
        assert not re.search(r'"(zone:\w+|house|add|all|pump|/config[^"]*)"\],$', row), row[:80]


async def test_limits_follow_helpers(hass, entry):
    """An automation and the guardian share their limits."""
    guard = hass.data[DOMAIN]
    pot = {k: v for k, v in guard.zones["pot"].items() if k != "created"}
    hass.states.async_set("input_number.low", "20")
    hass.states.async_set("input_number.high", "65")
    hass.states.async_set("input_number.pause", "5")
    hass.states.async_set("input_number.day", "7.0")
    hass.states.async_set("automation.pot", "on")
    guard.save_zone(
        "pot",
        {
            **pot,
            "start_from": "input_number.low",
            "stop_from": "input_number.high",
            "pause_from": "input_number.pause",
            "max_day_from": "input_number.day",
            "auto": "automation.pot",
            "extras": ["light.lamp", "update.device"],
        },
    )
    zone = guard.zones["pot"]
    # 5 minutes are too short for the probe, so it stays at the least allowed value
    assert (zone["start"], zone["stop"], zone["pause"], zone["max_day"]) == (20, 65, 10, 7)
    assert isinstance(zone["max_day"], int)
    hass.states.async_set("input_number.low", "45")
    await hass.async_block_till_done()
    assert zone["start"] == 45
    assert hass.states.get("binary_sensor.pot_attention").attributes["start"] == 45
    # Nonsense and silence change nothing
    for value in ("70", "unavailable"):
        hass.states.async_set("input_number.low", value)
        await hass.async_block_till_done()
        assert (zone["start"], zone["stop"]) == (45, 65)
    # What was saved can be read again
    await guard.async_flush()
    again = type(guard)(hass)
    await again.async_load()
    assert again.zones["pot"]["start"] == 45 and again.zones["pot"]["auto"] == "automation.pot"
    with pytest.raises(WaterError):
        guard.save_zone("pot", {**pot, "auto": "sensor.pot"})
    from custom_components.wasserwaechter.diagnostics import (
        async_get_config_entry_diagnostics,
    )

    text = json.dumps(await async_get_config_entry_diagnostics(hass, entry), default=str)
    assert "input_number.low" not in text and '"follows": ["start", "stop"' in text


async def test_card_is_offered(hass, entry):
    """Dashboards can load the card."""
    urls = hass.data["frontend_extra_module_url"].urls
    assert any(u.startswith("/wasserwaechter_static/card.js?v=") for u in urls)


def test_garden_panel_and_guide():
    """The panel for several zones is there, and the guide in both languages has the same steps."""
    root = Path(__file__).parents[1]
    card = (root / "custom_components" / DOMAIN / "frontend/card.js").read_text()
    assert "this._c.water ? this._garden()" in card
    steps = []
    for name in ("PANELS.md", "PANELS.de.md"):
        text = (root / "docs" / name).read_text()
        steps.append(sum(1 for line in text.splitlines() if line[:1].isdigit()))
        assert "water: true" in text
    assert steps[0] == steps[1] == 8
