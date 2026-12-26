"""Attention and running water of each zone."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .entity import ALL, ZoneEntity, device, follow
from .guard import Guard

PARALLEL_UPDATES = 0


class AttentionSensor(ZoneEntity, BinarySensorEntity):
    """On while there is a warning."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _unrecorded_attributes = frozenset({"last_waterings", "wet_hours", "dry_at"})

    def read(self, zone: dict[str, Any]) -> None:
        """List the reasons."""
        rows = self.guard.last_waterings(self.key)
        reasons = self.guard.warnings.get(self.key, [])
        self._attr_is_on = bool(reasons)
        self._attr_extra_state_attributes = {
            "reasons": reasons,
            "zone": self.key,
            "zone_name": zone["name"],
            "guardian": DOMAIN,
            "level": self.guard.level(self.key),
            "planting": zone["planting"] or None,
            "dry_probe": self.guard.dry_probe(self.key),
            "harvested": self.key in self.guard.rest,
            "room": self.guard.room(self.key),
            "start": zone["start"],
            "dry_at": at.isoformat() if (at := self.guard.dry_at(self.key)) else None,
            "wet_hours": self.guard.wet_hours(self.key),
            "last_watered": rows[-1]["start"] if rows else None,
            "last_waterings": rows,
        }


class RunningSensor(ZoneEntity, BinarySensorEntity):
    """On while water runs."""

    _attr_device_class = BinarySensorDeviceClass.RUNNING

    def read(self, zone: dict[str, Any]) -> None:
        """An open outlet, or our own watering."""
        self._attr_is_on = self.key in self.guard.runs or bool(
            self.guard.open_row(self.key)
        )


class SeasonSensor(BinarySensorEntity):
    """On when frost is coming, or when the winter is over."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_translation_key = "season"
    _attr_unique_id = "season"
    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, guard: Guard) -> None:
        """Belongs to the whole installation."""
        self.guard = guard
        self._attr_device_info = device(ALL, "Wasserwächter")
        self._read()

    def _read(self) -> None:
        self._attr_is_on = bool(self.guard.notices)
        self._attr_extra_state_attributes = {
            "reasons": self.guard.notices,
            "lowest_in_24_h": self.guard.low_soon,
        }

    async def async_added_to_hass(self) -> None:
        """Follow the guardian."""

        @callback
        def changed(_log: bool) -> None:
            self._read()
            self.async_write_ha_state()

        self.async_on_remove(self.guard.listen(changed))


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Two per zone, one for the house."""
    async_add_entities([SeasonSensor(hass.data[DOMAIN])])
    follow(
        hass,
        entry,
        async_add_entities,
        lambda guard, key: [
            AttentionSensor(guard, key, "attention"),
            RunningSensor(guard, key, "running"),
        ],
    )
