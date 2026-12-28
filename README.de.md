<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/custom_components/wasserwaechter/brand/icon@2x.png" width="130" alt="Wasserwächter"></p>
<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/mascot-faces.png" width="360" alt="Der Wächter mit fünf Gesichtern"></p>

# Wasserwächter für Home Assistant

[![Validate](https://github.com/DanStasiak/wasserwaechter/actions/workflows/validate.yml/badge.svg)](https://github.com/DanStasiak/wasserwaechter/actions/workflows/validate.yml)
[![Release](https://img.shields.io/github/v/release/DanStasiak/wasserwaechter)](https://github.com/DanStasiak/wasserwaechter/releases)
![Home Assistant 2026.10+](https://img.shields.io/badge/Home%20Assistant-2026.10%2B-41BDF5.svg)
[![License: MIT](https://img.shields.io/github/license/DanStasiak/wasserwaechter)](LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-%E2%98%95-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/dstasiak) [![Unterstützen per PayPal](https://img.shields.io/badge/PayPal-Unterstützen-0070BA?logo=paypal&logoColor=white)](https://paypal.biz/DanStasiak)

🇬🇧 [English version](README.md)

**Der Gießwächter für Home Assistant.** Er passt auf Töpfe und Garten auf, schreibt jedes Gießen mit und sagt dir, wenn etwas nicht stimmt: Erde zu trocken, Tank leer, Ventil offen geblieben oder Wasser, das nie bei der Pflanze ankam.

Deine eigenen Automationen gießen weiter wie bisher. **Wasserwächter gießt nie von selbst.**

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/overview.webp" width="720" alt="Übersicht mit vier Zonen"></p>

[![Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=DanStasiak&repository=wasserwaechter&category=integration)

## Installieren
1. Öffne in Home Assistant den Marketplace, füge `https://github.com/DanStasiak/wasserwaechter` über den Link hinzu (Typ: Integration) und installiere **Wasserwächter**.
2. Starte Home Assistant neu.
3. Einstellungen → Geräte & Dienste → Integration hinzufügen → **Wasserwächter**.
4. Öffne Wasserwächter in der Seitenleiste und tippe auf **Zone hinzufügen**.

Ohne Marketplace: Kopiere `custom_components/wasserwaechter` in deinen Ordner `config/custom_components` und starte neu.

## Was du brauchst
Irgendein Ventil, einen Schalter oder Taster in Home Assistant, der etwas gießt. Ein Feuchtefühler macht es viel besser, ist aber nicht nötig. Die Marke ist egal.

| Art | So wird gezählt |
|---|---|
| Ventil oder Schalter | Minuten, die es offen ist |
| Taster (Tropfgerät mit festen Portionen) | Portionen; dicht aufeinander folgende zählen als ein Gießvorgang |

## Was es kann
- **Protokoll:** jedes Gießen mit Menge und Feuchte vorher und nachher, egal ob Automation, Wandschalter oder Mensch.
- **Jetzt tun:** in klaren Worten, was nicht stimmt und was hilft.
- **Verläufe:** Bodenfeuchte über 48 Stunden oder 14 Tage, mit jedem Gießvorgang.
- **Vorhersage:** lernt, wie schnell jede Erde trocknet, und sagt, wann sie Wasser braucht.
- **Regen:** ein Regensensor oder dein Wetter. Gartenzonen raten dann vom Gießen ab.
- **Von Hand gießen:** nach Minuten, Portionen oder bis die Erde feucht genug ist, auf Wunsch mit Zisternenpumpe.
- **Alles gießen:** alle Gartenzonen nacheinander, mit einer Pause dazwischen.
- **Nur Pumpe:** für Schlauch oder Kanne. Sie schaltet von selbst ab.
- **Alles Wasser stoppen:** Ein Knopf schließt alle Ventile und Pumpen.
- **Frost und Winter:** ein Hinweis, wenn Frost kommt, und eine Winterpause für den Garten.
- **KI-Rat:** Hast du in Home Assistant eine KI eingerichtet, liest sie das Protokoll und nennt einen nächsten Schritt.
- **Familie:** Mit einer Pflanzung in [Blattwächter](https://github.com/DanStasiak/blattwaechter) verknüpft, stehen die Warnungen an der Pflanze, trockene Erde wird nur einmal gemeldet, jedes Gießen kommt ins Pflegeprotokoll, und nach der Ernte wird die Zone still ([so geht es](docs/FAMILY.md)). Für die Luft gibt es [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha), für den Whirlpool [Spawächter](https://github.com/DanStasiak/spawaechter), für den Strom [Stromwächter](https://github.com/DanStasiak/stromwaechter).
- Deutsch und Englisch, hell und dunkel, Handy und Schreibtisch, eigenes Fenster.

| Eine Zone | Handy, dunkel |
|---|---|
| <img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/zone.webp" width="520" alt="Eine Zone mit Verlauf, Messwerten und Grenzen"> | <img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/phone-dark-de.webp" width="190" alt="Handy"> |

> **Was meinst du?** Eine App über allen Wächtern, mit einer Liste „Jetzt tun“ fürs ganze Haus: Bisher ist das nur eine Idee. Sieh dir die Vorschau an und sag mir mit einem Klick, ob du sie nutzen würdest: [stasiak.net](https://www.stasiak.net/de.html#hauswaechter). Sie würde einen kleinen Betrag kosten, die Wächter bleiben kostenlos.

## Auf deinen Dashboards
Wasserwächter hat seine eigene Seite und passt außerdem auf jede Seite deines Home Assistant. Bearbeite ein Dashboard, füge eine Karte hinzu, nimm **Wasserwächter** und wähle eine Zone. Die Karte zeigt die Pflanze im Topf, den Rat, Warnungen, das letzte Gießen, die Kurve und deine weiteren Sensoren. Gießen und Stoppen gehen gleich dort, mit denselben Prüfungen wie in der App. Ohne Zone zeigt sie alle Zonen in Kurzform.

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/cards-de.webp" width="820" alt="Die Karten von Blattwächter, Wasserwächter und Luftwächter auf einem Dashboard"></p>

```yaml
type: custom:wasserwaechter-card
zone: Tomaten       # weglassen für die Kurzform
# zones: [Rasen, Hecke]   title: Garten      (nur Kurzform)
# water: true         # mehrere Zonen als Panel mit Gießen
# chart: false   readings: false   controls: false   language: de
```

**Ein Panel für den Garten.** Mit `water: true` bekommt jede Zone eine Zeile mit dem letzten Gießen und einem Knopf zum Gießen. Alles gießen, Nur Pumpe und Stopp stehen darunter, Regen, Außentemperatur und Winterpause darüber. Jedes Gießen kann die Pumpe oder die Wasserleitung nutzen.

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/garden-de.webp" width="420" alt="Gartenpanel mit drei Zonen"></p>

**Hast du schon eine Seite voller Karten?** [So ersetzt du alte Karten durch unsere](docs/PANELS.de.md) zeigt Schritt für Schritt, was du ersetzt, was du behältst und wie nichts verloren geht.

**Drei Wächter, eine Karte.** Die Karte von [Blattwächter](https://github.com/DanStasiak/blattwaechter) kann Pflanze, Wasser und Luft als drei Reiter zeigen. Ist die Zone mit einer Pflanzung verbunden, zeigt der Topf die Pflanze in ihrer Wachstumsstufe.

Hat deine Automation ihre Grenzen in Helfern? Wähle sie in den Einstellungen der Zone unter *Werte aus deiner Automation*. Automation, App und Karte nutzen dann dieselben Werte. Zum Gießen braucht es einen Administrator, für die anderen Werte gelten die Rechte von Home Assistant.

## Mit den anderen Wächtern
<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/family.webp" width="720" alt="Die Wächter nebeneinander"></p>

**Eine Leiste für alle.** Ist mehr als ein Wächter installiert, bringt dich die Leiste oben von einem zum nächsten. Die kleinen Gesichter zeigen, wie es dort steht, und ein oranger oder roter Punkt heißt: Schau mal nach. Die Sprache, die du dort wählst, gilt für alle in diesem Browser.

[Blattwächter](https://github.com/DanStasiak/blattwaechter) kümmert sich um Pflanzen, [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha) um die Luft. Jeder läuft allein.

## Warnungen
| Warnung | Wann |
|---|---|
| `dry` | seit Stunden unter deinem Startwert, und niemand hat gegossen |
| `no_effect` | gegossen, aber der Fühler stieg nicht |
| `open_long` | ein Ventil ist länger offen als deine Grenze |
| `stuck_open` | etwas, das Wasserwächter geöffnet hat, geht nicht zu |
| `pump_idle` | die Pumpe ist an, braucht aber keinen Strom |
| `pump_alone` | die Pumpe läuft sehr lange, obwohl alle ihre Ventile zu sind |
| `tank_empty` | der Tank ist leer |
| `fault` | ein Störungssensor deines Geräts ist an |
| `too_many` | heute öfter gegossen, als du erlaubst |
| `probe_gone` | der Fühler liefert keinen echten Wert (0 und 100 zählen nicht) |
| `outlet_gone` | Ventil oder Taster antwortet nicht |
| `not_watered` | länger kein Wasser, als du eingestellt hast |

## Sicherheit
- Gegossen wird nur, wenn du tippst oder eine von dir gebaute Automation `wasserwaechter.water` aufruft.
- Störung, leerer Tank, fehlender Fühler am Tropfgerät, Pause und Tagesgrenze lassen sich nicht übergehen. Regen, feuchte Erde, Dunkelheit und späte Stunde schon, nach einem klaren Ja.
- Ein Ventil schließt nach Zeit, nie später als deine harte Grenze. Das Schließen wird geprüft und wiederholt.
- Was Wasserwächter öffnet, wird vorher notiert. Nach Absturz oder Neustart wird es wieder geschlossen.
- Ist Home Assistant selbst aus, kann keine Software ein Ventil schließen. Stelle auch im Gerät eine automatische Abschaltzeit ein, falls es eine hat.

Nutzung auf eigene Gefahr. Bleib in der Nähe, wenn du neue Geräte ausprobierst.

## Für Automationen
Jede Zone ist ein Gerät mit **Zustand** (gut, mittel, schlecht), **Aufmerksamkeit** (Attribut `reasons`), **Bewässerung**, **Zuletzt gegossen**, **Gießvorgänge heute**, **Gießvorgänge in 7 Tagen** und **Wasser heute**. Fürs ganze Haus: ein Knopf **Alles Wasser stoppen**, ein Schalter **Winterpause** und eine **Saison-Erinnerung**.

Aktionen: `wasserwaechter.water`, `wasserwaechter.water_all`, `wasserwaechter.run_pump`, `wasserwaechter.stop`, `wasserwaechter.ask_ai`. Ereignisse: `wasserwaechter_warning`, `wasserwaechter_watered`.

Blueprints: [Zone braucht Aufmerksamkeit](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fattention.yaml) · [Zone wurde gegossen](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fwatered.yaml) · [vor dem Gießen fragen](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fsuggest_watering.yaml) · [Gießbericht](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanStasiak%2Fwasserwaechter%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fwasserwaechter%2Fdaily_report.yaml)

## Datenschutz
Alles bleibt in deinem Home Assistant. Nichts wird von außen geladen. Nur wenn du auf **KI fragen** tippst, gehen Messwerte und letzte Gießvorgänge dieser Zone an die KI deiner Wahl. Die Diagnosedatei enthält Grenzen und Zustände, keine Namen.

## Umzug
Einstellungen → **Als Datei speichern**, dann auf dem anderen Home Assistant **Datei laden**. Zonen, Grenzen und Protokoll kommen mit.

## Als Nächstes
Automatisches Gießen durch Wasserwächter selbst ist geplant, sobald sich das Beobachten bewährt hat.

[Änderungen](CHANGELOG.md) · [Hilfe](SUPPORT.md) · [MIT-Lizenz](LICENSE) · [Kaffee spendieren](https://buymeacoffee.com/dstasiak) · [PayPal](https://paypal.biz/DanStasiak)

<p align="center"><a href="https://www.stasiak.net"><img src="https://www.stasiak.net/brand/banner-github.png?v=5" width="640" alt="Dan Stasiak: Home Assistant tools, 3D prints, smart caravan"></a></p>
