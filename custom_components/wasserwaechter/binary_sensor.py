"""Attention and running water of each zone."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .entity import ZoneEntity, follow

PARALLEL_UPDATES = 0


class AttentionSensor(ZoneEntity, BinarySensorEntity):
    """On while there is a warning."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def read(self, zone: dict[str, Any]) -> None:
        """List the reasons."""
        reasons = self.guard.warnings.get(self.key, [])
        self._attr_is_on = bool(reasons)
        self._attr_extra_state_attributes = {"reasons": reasons, "zone": self.key}


class RunningSensor(ZoneEntity, BinarySensorEntity):
    """On while water runs."""

    _attr_device_class = BinarySensorDeviceClass.RUNNING

    def read(self, zone: dict[str, Any]) -> None:
        """An open outlet, or our own watering."""
        self._attr_is_on = self.key in self.guard.runs or bool(
            self.guard.open_row(self.key)
        )


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Two per zone."""
    follow(
        hass,
        entry,
        async_add_entities,
        lambda guard, key: [
            AttentionSensor(guard, key, "attention"),
            RunningSensor(guard, key, "running"),
        ],
    )
