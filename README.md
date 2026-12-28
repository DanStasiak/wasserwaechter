<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/custom_components/wasserwaechter/brand/icon@2x.png" width="130" alt="Wasserwächter"></p>
<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/mascot-faces.png" width="360" alt="The guardian in five moods"></p>

# Wasserwächter for Home Assistant

[![Validate](https://github.com/DanStasiak/wasserwaechter/actions/workflows/validate.yml/badge.svg)](https://github.com/DanStasiak/wasserwaechter/actions/workflows/validate.yml)
[![Release](https://img.shields.io/github/v/release/DanStasiak/wasserwaechter)](https://github.com/DanStasiak/wasserwaechter/releases)
![Home Assistant 2026.10+](https://img.shields.io/badge/Home%20Assistant-2026.10%2B-41BDF5.svg)
[![License: MIT](https://img.shields.io/github/license/DanStasiak/wasserwaechter)](LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/dstasiak) [![Support via PayPal](https://img.shields.io/badge/PayPal-Support-0070BA?logo=paypal&logoColor=white)](https://paypal.biz/DanStasiak)

🇩🇪 [Deutsche Version](README.de.md)

**The watering guardian for Home Assistant.** He watches your pots and your garden, writes down every watering, and tells you when something is wrong: soil too dry, tank empty, a valve left open, or water that never reached the plant.

Your own automations keep watering as before. **Wasserwächter never waters on its own.**

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/overview.webp" width="720" alt="Overview with four zones"></p>

[![Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=DanStasiak&repository=wasserwaechter&category=integration)

## Install
1. In Home Assistant open the Marketplace, add `https://github.com/DanStasiak/wasserwaechter` from its link (type: integration) and install **Wasserwächter**.
2. Restart Home Assistant.
3. Settings → Devices & services → Add integration → **Wasserwächter**.
4. Open Wasserwächter in the sidebar and tap **Add a zone**.

Without the Marketplace: copy `custom_components/wasserwaechter` into your `config/custom_components` folder and restart.

## What you need
Any valve, switch or button in Home Assistant that waters something. A moisture probe makes it much better, but is not required. It works with any brand.

| Kind of outlet | How it is counted |
|---|---|
| Valve or switch | minutes it is open |
| Button (drip device with fixed portions) | portions; presses close together count as one watering |

## What it does
- **Log:** every watering with amount and moisture before and after, no matter if an automation, a wall switch or a person started it.
- **Do now:** plain words about what is wrong and what helps.
- **Charts:** soil moisture over 48 hours or 14 days, with every watering marked.
- **Forecast:** learns how fast each soil dries and says when it will need water.
- **Rain:** a rain sensor or your weather integration. Garden zones then advise against watering.
- **Water by hand:** minutes, portions, or until the soil is wet enough, with a cistern pump if you have one.
- **Water everything:** all garden zones one after the other, with a pause in between.
- **Pump only:** for a hose or a can. It switches off by itself.
- **Stop all water:** one button closes every valve and pump.
- **Frost and winter:** a note when frost comes, and a winter mode for the garden.
- **AI advice:** if you have set up an AI in Home Assistant, it reads the log and names one next step.
- **Family:** linked to a planting in [Blattwächter](https://github.com/DanStasiak/blattwaechter), the warnings appear at the plant, dry soil is reported only once, each watering goes into its care log, and after the harvest the zone goes quiet ([how it works](docs/FAMILY.md)). For the air there is [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha), for the hot tub [Spawächter](https://github.com/DanStasiak/spawaechter), for the electricity [Stromwächter](https://github.com/DanStasiak/stromwaechter).
- English and German, light and dark, phone and desktop, its own window.

| A zone | Phone, dark, German |
|---|---|
| <img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/zone.webp" width="520" alt="One zone with chart, readings and limits"> | <img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/phone-dark-de.webp" width="190" alt="Phone"> |

> **What do you think?** One app above all guardians, with one “Do now” list for the whole house: so far only an idea. Look at the preview and tell me with one click if you would use it: [stasiak.net](https://www.stasiak.net/#hauswaechter). It would cost a small amount; the guardians stay free.

## On your dashboards
Wasserwächter has its own page, and it also fits into any page of your Home Assistant. Edit a dashboard, add a card, pick **Wasserwächter** and choose a zone. The card shows the plant in its pot, the advice, warnings, last watering, the curve and your extra sensors. You can water and stop right there, with the same safety checks as in the app. Without a zone it lists all zones in short, or shows them as one garden panel.

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/cards.webp" width="820" alt="The cards of Blattwächter, Wasserwächter and Luftwächter on a dashboard"></p>

```yaml
type: custom:wasserwaechter-card
zone: Tomatoes      # leave out for the short list
# zones: [Lawn, Hedge]   title: Garden      (several zones)
# water: true         # several zones as a panel with watering
# chart: false   readings: false   controls: false   language: de
```

**A panel for the garden.** With `water: true` every zone gets one line with its last watering and a Water button. Water everything, Pump only and Stop are below, rain, outside temperature and winter mode above. Each watering can use the pump or the mains.

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/garden.webp" width="420" alt="Garden panel with three zones"></p>

**Do you already have a page full of cards?** [How to replace old cards with ours](docs/PANELS.md) shows step by step what to replace, what to keep and how nothing gets lost.

**Three guardians, one card.** The card of [Blattwächter](https://github.com/DanStasiak/blattwaechter) can show plant, water and air as three tabs. If the zone is linked to a planting, the pot shows the plant in its growth stage.

Does your automation keep its limits in helpers? Choose them in the zone settings under *Values from your automation*. Automation, app and card then share one set of values. Watering needs an administrator; the other values follow the rights of Home Assistant.

## With the other guardians
<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/family.webp" width="720" alt="The guardians side by side"></p>

**One bar for all.** If more than one guardian is installed, the bar at the top takes you from one to the next. The small faces show how things stand there, and an orange or red dot means: have a look. The language you pick there counts for all of them in this browser.

[Blattwächter](https://github.com/DanStasiak/blattwaechter) looks after plants, [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha) after the air. Each works alone.

## Warnings
| Warning | When |
|---|---|
| `dry` | below your start value for hours, and nobody watered |
| `no_effect` | watered, but the probe did not rise |
| `open_long` | a valve is open longer than your limit |
| `stuck_open` | something Wasserwächter opened does not close |
| `pump_idle` | the pump is on but draws no power |
| `pump_alone` | the pump runs very long while all its valves are closed |
| `tank_empty` | the tank is empty |
| `fault` | a fault sensor of your device is on |
| `too_many` | watered more often today than you allow |
| `probe_gone` | the probe gives no real reading (0 and 100 count as none) |
| `outlet_gone` | the valve or button does not answer |
| `not_watered` | no water for more days than you set |

## Safety
- Watering starts only when you tap, or when an automation you built calls `wasserwaechter.water`.
- Fault, empty tank, lost probe on a drip device, pause and daily limit cannot be overruled. Rain, wet soil, dark and late hours can, after a clear yes.
- A valve closes by time, never later than your hard limit. The closing is checked and repeated.
- What Wasserwächter opened is written down first. After a crash or restart it is closed again.
- If Home Assistant itself is off, no software can close a valve. Set an automatic off time in the device too, if it has one.

Use it at your own risk, and stay near when you try new hardware.

## For automations
Each zone is a device with: **status** (good, fair, poor), **attention** (attribute `reasons`), **watering**, **last watering**, **needs water about**, **waterings today**, **waterings in 7 days** and **water today**. For the whole house: a button **Stop all water**, a switch **Winter mode** and a **season reminder**.

Actions: `wasserwaechter.water`, `wasserwaechter.water_all`, `wasserwaechter.run_pump`, `wasserwaechter.stop`, `wasserwaechter.ask_ai`. Events: `wasserwaechter_warning`, `wasserwaechter_watered`.

Blueprints: [water soon](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fdry_soon.yaml) · [a zone needs attention](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fattention.yaml) · [a zone was watered](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fwatered.yaml) · [ask me before watering](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fsuggest_watering.yaml) · [watering report](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fdaily_report.yaml)

## Privacy
Everything stays in your Home Assistant. Nothing is loaded from outside. Only when you tap **Ask the AI** do the readings and the last waterings of that zone go to the AI you chose. The diagnostics file holds limits and states, no names.

## Move to another Home Assistant
Settings → **Save as file**, then **Load a file** on the other one. Zones, limits and the log come along.

## Next
Automatic watering by Wasserwächter itself is planned, once watching has proven itself.

[Changelog](CHANGELOG.md) · [Help](SUPPORT.md) · [MIT license](LICENSE) · [Buy me a coffee](https://buymeacoffee.com/dstasiak) · [PayPal](https://paypal.biz/DanStasiak)

<p align="center"><a href="https://www.stasiak.net"><img src="https://www.stasiak.net/brand/banner-github.png?v=5" width="640" alt="Dan Stasiak: Home Assistant tools, 3D prints, smart caravan"></a></p>
