"""Constants for Wasserwächter."""

from __future__ import annotations

DOMAIN = "wasserwaechter"
VERSION = "0.8.2"
STORAGE_VERSION = 1
CONF_ADMIN_ONLY = "admin_only"
URL_STATIC = "/wasserwaechter_static"

# Open pages. They outlive a reload of the integration.
PAGES = f"{DOMAIN}_pages"

EVENT_WATERED = f"{DOMAIN}_watered"
EVENT_WARNING = f"{DOMAIN}_warning"

GOOD, FAIR, POOR, UNKNOWN = "good", "fair", "poor", "unknown"

# How bad each warning is.
WARNINGS = {
    "stuck_open": POOR,
    "open_long": POOR,
    "pump_idle": POOR,
    "tank_empty": POOR,
    "fault": POOR,
    "no_effect": POOR,
    "dry": POOR,
    "pump_alone": FAIR,
    "too_many": FAIR,
    "probe_gone": FAIR,
    "outlet_gone": FAIR,
    "not_watered": FAIR,
}

# What a harvested plant no longer needs. Running water, pumps and faults still count.
AFTER_HARVEST = {
    "dry",
    "not_watered",
    "no_effect",
    "probe_gone",
    "outlet_gone",
    "tank_empty",
}

# For the whole house
NOTICES = {"frost_soon": FAIR, "spring": FAIR}
WINTER_DAYS = 45

# Limits that can follow a helper, so that an automation and the guardian share them.
FOLLOW = {
    "start": (1, 99),
    "stop": (1, 99),
    "pause": (10, 1440),
    "max_run": (1, 20),
    "max_day": (1, 100),
    "dry_back": (0, 240),
}

PRESS_DOMAINS = ("button", "input_button")
HOSE = "hose"
OPEN_DOMAINS = ("switch", "valve", "input_boolean")

MAX_ZONES = 60
MAX_LOG = 2000
LOG_DAYS = 400
LOG_SENT = 300
