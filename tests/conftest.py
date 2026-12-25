"""Shared test set-up."""

import pytest
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wasserwaechter import water

DOMAIN = "wasserwaechter"


@pytest.fixture(autouse=True)
def _custom(recorder_mock, enable_custom_integrations, monkeypatch):
    """Allow the integration to load, and let minutes pass quickly."""
    monkeypatch.setattr(water, "MINUTE", 0.02)
    monkeypatch.setattr(water, "PUMP_LEAD", 0.01)
    monkeypatch.setattr(water, "LOOK_EVERY", 0.02)
    monkeypatch.setattr(water, "CONFIRM", 0.05)


@pytest.fixture
async def entry(hass, tmp_path):
    """A garden with a valve and a pump, and a pot with a button."""
    hass.config.config_dir = str(tmp_path)
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(
        hass, "input_boolean", {"input_boolean": {"valve": None, "pump": None, "valve2": None}}
    )
    assert await async_setup_component(hass, "input_button", {"input_button": {"drip": None}})
    hass.states.async_set("sensor.bed", "30")
    hass.states.async_set("sensor.pot", "40")
    item = MockConfigEntry(domain=DOMAIN, options={"admin_only": False})
    item.add_to_hass(hass)
    assert await hass.config_entries.async_setup(item.entry_id)
    await hass.async_block_till_done()
    guard = hass.data[DOMAIN]
    guard.save_zone(
        None,
        {
            "name": "Bed",
            "kind": "garden",
            "outlet": "input_boolean.valve",
            "pump": "input_boolean.pump",
            "moisture": "sensor.bed",
            "start": 35,
            "stop": 60,
            "minutes": 5,
            "longest": 20,
            "flow": 12,
        },
    )
    guard.save_zone(
        None,
        {
            "name": "Pot",
            "outlet": "input_button.drip",
            "moisture": "sensor.pot",
            "start": 45,
            "stop": 60,
            "max_run": 4,
            "max_day": 5,
            "flow": 0.05,
        },
    )
    await hass.async_block_till_done()
    return item
