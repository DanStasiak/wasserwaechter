"""Winter mode for the garden."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .entity import ALL, device
from .guard import Guard


class WinterSwitch(SwitchEntity):
    """On: hoses inside, pump drained, no reminders to water the garden."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_translation_key = "winter"
    _attr_unique_id = "winter"

    def __init__(self, guard: Guard) -> None:
        """Belongs to the whole installation."""
        self.guard = guard
        self._attr_device_info = device(ALL, "Wasserwächter")

    @property
    def is_on(self) -> bool:
        """The setting of the page."""
        return self.guard.settings["winter"]

    async def async_turn_on(self, **kwargs: Any) -> None:
        """The garden goes to sleep."""
        self.guard.save_settings({**self.guard.settings, "winter": True})

    async def async_turn_off(self, **kwargs: Any) -> None:
        """The season begins."""
        self.guard.save_settings({**self.guard.settings, "winter": False})

    async def async_added_to_hass(self) -> None:
        """Follow the guardian."""

        @callback
        def changed(_log: bool) -> None:
            self.async_write_ha_state()

        self.async_on_remove(self.guard.listen(changed))


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """One for the house."""
    async_add_entities([WinterSwitch(hass.data[DOMAIN])])
