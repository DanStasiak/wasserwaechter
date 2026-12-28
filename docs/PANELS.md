# Replace old dashboard cards with ours

[Deutsch](PANELS.de.md)

Many dashboards grow over the years: a switch here, a chart there, a sensor that no longer exists. This is how to look at such a page and decide what our cards can take over. The same steps are in the help of all guardians.

## Step by step

1. Go through the page card by card and ask: do I read a value here, press a button, or change a setting? A card nobody uses can go.
2. See who knows it already: plants belong to Blattwächter, watering to Wasserwächter, air to Luftwächter, the hot tub to Spawächter, solar system, battery and use at night to Stromwächter. Cameras or heating stay as they are.
3. Give each card one of four marks. Replace: ours shows the same and does the same. Move in: a single sensor that can join a zone or a planting under more sensors. Remove: it is dead or stands on another page too. Keep: everything else.
4. One panel for each thing you look after. A plant gets the card of Blattwächter with the tabs Plant, Water and Air. A garden with several zones gets the panel of Wasserwächter, a room the card of Luftwächter, a hot tub the card of Spawächter.
5. Check the buttons before you replace anything. If the old card can do something that ours cannot, keep it.
6. Look behind the buttons. Open the automation and see which sensor it reads. Now and then one measures one bed and waters another.
7. Make a copy: open the dashboard, tap the pencil, then the three dots and the raw configuration editor, and save the text.
8. Put our card next to the old one and use both for a few days. Then hide the old card under Visibility in its settings, and delete it only when nobody misses it.

## Which panel for what

| You look after | Panel | What it shows |
|---|---|---|
| A plant | [Blattwächter](https://github.com/DanStasiak/blattwaechter) card | Plant, Water and Air as tabs, as far as they are installed |
| A garden with several zones | Wasserwächter card with `water: true` | One line for each zone, Water everything, Stop, rain and winter |
| One pot or bed | Wasserwächter card with a zone | Soil moisture, curve, last watering, Water button |
| A room | [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha) card | Advice, readings, limits and history |
| A hot tub | [Spawächter](https://github.com/DanStasiak/spawaechter) card | Frost guard, costs, temperature and heating mode |
| Solar system, battery, freezers | [Stromwächter](https://github.com/DanStasiak/stromwaechter) card | Power now, what works and what does not, use at night |

## Example: a garden page

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/garden.webp" width="420" alt="Garden panel with three zones"></p>

| Card on the old page | Mark | Why |
|---|---|---|
| Watering with 20 lines: relays, timers, last runs, pump | Replace | The garden panel shows the same three zones, waters them and stops them. |
| Probe in the raised bed | Move in | It is one sensor. It joins a zone under *More sensors*. |
| Two moisture charts of an old grow | Remove | One sensor is dead, the other has its place on another page. |
| Hot tub with six switches and values | Replace | The card of Spawächter shows and switches the same, and warns of frost. |
| Cameras, solar | Keep | No guardian looks after them. |

**What came up behind the buttons:** the automatic watering of the hedge measured the soil of the raised bed. It stays off until the hedge has a probe of its own.

**What stayed for now:** the separate watering page, until every zone has run once from the new panel in spring.

```yaml
type: custom:wasserwaechter-card
title: Garden
zones: [Lawn, Raised beds, Hedge]
water: true
```

## Going back
Show the old card again under *Visibility*, or paste your saved text into the raw configuration editor.
