"""State, last watering and today's amount of each zone."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfVolume
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import FAIR, GOOD, POOR, UNKNOWN
from .entity import ZoneEntity, follow
from .guard import when

PARALLEL_UPDATES = 0


class StatusSensor(ZoneEntity, SensorEntity):
    """The face of the guardian."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = [GOOD, FAIR, POOR]

    def read(self, zone: dict[str, Any]) -> None:
        """Unknown when there is nothing to judge."""
        level = self.guard.level(self.key)
        self._attr_native_value = None if level == UNKNOWN else level
        self._attr_extra_state_attributes = {
            "warnings": self.guard.warnings.get(self.key, []),
            "advice": self.guard.advice(self.key),
            "zone": self.key,
        }


class LastSensor(ZoneEntity, SensorEntity):
    """When water last ran."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def read(self, zone: dict[str, Any]) -> None:
        """Take the newest row of the log."""
        row = self.guard.last_row(self.key)
        self._attr_native_value = when(row["end"] or row["start"]) if row else None
        self._attr_extra_state_attributes = {
            k: row[k] if row else None
            for k in ("by", "minutes", "presses", "litres", "before", "after", "result")
        }


class DrySensor(ZoneEntity, SensorEntity):
    """When the soil will need water again, at the usual pace."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def read(self, zone: dict[str, Any]) -> None:
        """Unknown until it has seen the soil dry."""
        self._attr_native_value = self.guard.dry_at(self.key)


class TodaySensor(ZoneEntity, SensorEntity):
    """How often water ran today."""

    _attr_state_class = SensorStateClass.TOTAL_INCREASING

    def read(self, zone: dict[str, Any]) -> None:
        """Count since midnight."""
        self._attr_native_value = self.guard.count_today(self.key)


class WeekSensor(ZoneEntity, SensorEntity):
    """Waterings of the last seven days."""

    _attr_state_class = SensorStateClass.MEASUREMENT

    def read(self, zone: dict[str, Any]) -> None:
        """Count, with minutes and litres as attributes."""
        week, month = self.guard.total(self.key, 7), self.guard.total(self.key, 30)
        self._attr_native_value = week["count"]
        self._attr_extra_state_attributes = {
            "minutes": week["minutes"],
            "portions": week["presses"],
            "litres": week["litres"],
            "in_30_days": month["count"],
        }


class LitresSensor(ZoneEntity, SensorEntity):
    """How much water today. Only known when the flow is set."""

    _attr_device_class = SensorDeviceClass.WATER
    _attr_state_class = SensorStateClass.TOTAL_INCREASING
    _attr_native_unit_of_measurement = UnitOfVolume.LITERS
    _attr_suggested_display_precision = 1

    def read(self, zone: dict[str, Any]) -> None:
        """Add up since midnight."""
        total = sum(r["litres"] or 0 for r in self.guard.today(self.key))
        self._attr_native_value = round(total, 2) if zone["flow"] else None


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Six per zone."""
    follow(
        hass,
        entry,
        async_add_entities,
        lambda guard, key: [
            StatusSensor(guard, key, "status"),
            LastSensor(guard, key, "last_watering"),
            DrySensor(guard, key, "needs_water"),
            TodaySensor(guard, key, "waterings_today"),
            WeekSensor(guard, key, "waterings_week"),
            LitresSensor(guard, key, "litres_today"),
        ],
    )
