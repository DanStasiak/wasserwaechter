"""One button that closes everything."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import water
from .const import DOMAIN
from .entity import ALL, device
from .guard import Guard


class StopButton(ButtonEntity):
    """Close all valves and pumps of all zones."""

    _attr_has_entity_name = True
    _attr_translation_key = "stop_all"
    _attr_unique_id = "stop_all"

    def __init__(self, guard: Guard) -> None:
        """Belongs to the whole installation."""
        self.guard = guard
        self._attr_device_info = device(ALL, "Wasserwächter")

    async def async_press(self) -> None:
        """Close, and say so when something stays open."""
        if left := await water.stop_all(self.guard):
            raise HomeAssistantError(f"Still open: {', '.join(left)}")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """One for the house."""
    async_add_entities([StopButton(hass.data[DOMAIN])])
