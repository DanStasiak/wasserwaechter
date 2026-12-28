# Alte Dashboard-Karten durch unsere ersetzen

[English](PANELS.md)

Viele Dashboards wachsen über Jahre: hier ein Schalter, dort ein Diagramm, dazu ein Sensor, den es nicht mehr gibt. So schaust du dir eine solche Seite an und entscheidest, was unsere Karten übernehmen. Dieselben Schritte stehen in der Hilfe aller Wächter.

## Schritt für Schritt

1. Geh die Seite Karte für Karte durch und frag dich: Lese ich hier einen Wert, drücke ich einen Knopf oder ändere ich eine Einstellung? Was niemand nutzt, kann weg.
2. Schau, wer es schon kann: Pflanzen gehören zu Blattwächter, Gießen zu Wasserwächter, Luft zu Luftwächter, der Whirlpool zu Spawächter, Solaranlage, Batterie und Nachtverbrauch zu Stromwächter. Kameras oder Heizung bleiben, wie sie sind.
3. Gib jeder Karte eine von vier Marken. Ersetzen: Unsere zeigt dasselbe und kann dasselbe. Einziehen: ein einzelner Sensor, der bei einer Zone oder Pflanzung unter weitere Sensoren passt. Entfernen: Er ist tot oder steht schon auf einer anderen Seite. Behalten: alles andere.
4. Ein Panel für jedes Ding, um das du dich kümmerst. Eine Pflanze bekommt die Karte von Blattwächter mit den Reitern Pflanze, Wasser und Luft. Ein Garten mit mehreren Zonen bekommt das Panel von Wasserwächter, ein Raum die Karte von Luftwächter, ein Whirlpool die Karte von Spawächter.
5. Prüfe die Knöpfe, bevor du etwas ersetzt. Kann die alte Karte etwas, das unsere nicht kann, dann behalte sie.
6. Schau hinter die Knöpfe. Öffne die Automation und sieh nach, welchen Sensor sie liest. Manchmal misst eine in einem Beet und gießt ein anderes.
7. Mach eine Kopie: Dashboard öffnen, auf den Stift tippen, dann auf die drei Punkte und den Raw-Konfigurationseditor, und den Text speichern.
8. Leg unsere Karte neben die alte und nutze ein paar Tage beide. Blende die alte dann in ihren Einstellungen unter Sichtbarkeit aus, und lösche sie erst, wenn sie niemand vermisst.

## Welches Panel wofür

| Du kümmerst dich um | Panel | Was es zeigt |
|---|---|---|
| Eine Pflanze | Karte von [Blattwächter](https://github.com/DanStasiak/blattwaechter) | Pflanze, Wasser und Luft als Reiter, soweit installiert |
| Einen Garten mit mehreren Zonen | Karte von Wasserwächter mit `water: true` | Eine Zeile je Zone, Alles gießen, Stopp, Regen und Winter |
| Einen Topf oder ein Beet | Karte von Wasserwächter mit einer Zone | Bodenfeuchte, Kurve, letztes Gießen, Knopf zum Gießen |
| Einen Raum | Karte von [Luftwächter](https://github.com/DanStasiak/luftwaechter-ha) | Rat, Messwerte, Grenzen und Verlauf |
| Einen Whirlpool | Karte von [Spawächter](https://github.com/DanStasiak/spawaechter) | Frostwächter, Kosten, Temperatur und Heizmodus |
| Solaranlage, Batterie, Gefrierschränke | Karte von [Stromwächter](https://github.com/DanStasiak/stromwaechter) | Leistung jetzt, was arbeitet und was nicht, Verbrauch in der Nacht |

## Beispiel: eine Gartenseite

<p align="center"><img src="https://raw.githubusercontent.com/DanStasiak/wasserwaechter/main/docs/garden-de.webp" width="420" alt="Gartenpanel mit drei Zonen"></p>

| Karte auf der alten Seite | Marke | Warum |
|---|---|---|
| Bewässerung mit 20 Zeilen: Relais, Zeiten, letzte Läufe, Pumpe | Ersetzen | Das Gartenpanel zeigt dieselben drei Zonen, gießt und stoppt sie. |
| Fühler im Hochbeet | Einziehen | Es ist ein einzelner Sensor. Er kommt bei einer Zone unter *Weitere Sensoren*. |
| Zwei Feuchtekurven einer alten Pflanzung | Entfernen | Ein Sensor ist tot, der andere hat seinen Platz auf einer anderen Seite. |
| Whirlpool mit sechs Schaltern und Werten | Ersetzen | Die Karte von Spawächter zeigt und schaltet dasselbe und warnt vor Frost. |
| Kameras, Solar | Behalten | Darum kümmert sich kein Wächter. |

**Was hinter den Knöpfen auffiel:** Die automatische Bewässerung der Hecke maß die Erde im Hochbeet. Sie bleibt aus, bis die Hecke einen eigenen Fühler hat.

**Was vorerst blieb:** die eigene Gießseite, bis im Frühling jede Zone einmal über das neue Panel gelaufen ist.

```yaml
type: custom:wasserwaechter-card
title: Garten
zones: [Rasen, Hochbeet, Hecke]
water: true
```

## Zurück
Zeige die alte Karte unter *Sichtbarkeit* wieder an, oder füge deinen gespeicherten Text in den Raw-Konfigurationseditor ein.
