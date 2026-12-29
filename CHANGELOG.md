# Changelog

## 0.8.4
- Security: the dry limit that comes from another integration is used only if it really is a number between 0 and 100, and it is escaped before it goes into the page.
- DE: Sicherheit: Die Trockengrenze aus einer anderen Integration wird nur noch verwendet, wenn sie wirklich eine Zahl zwischen 0 und 100 ist, und sie wird für die Seite maskiert.

## 0.8.3
- **A fifth guardian:** [Stromwächter](https://github.com/DanStasiak/stromwaechter) notices when electricity is lost without anybody seeing it: battery, solar system, freezers and the use at night. If it is installed, the bar at the top takes you there. The help knows it too.
- DE: **Ein fünfter Wächter:** [Stromwächter](https://github.com/DanStasiak/stromwaechter) merkt, wenn unbemerkt Strom verloren geht: Batterie, Solaranlage, Gefrierschränke und der Verbrauch in der Nacht. Ist er installiert, bringt dich die Leiste oben zu ihm. Auch die Hilfe kennt ihn.

## 0.8.2
- **A fourth guardian:** [Spawächter](https://github.com/DanStasiak/spawaechter) looks after the hot tub. If it is installed, the bar at the top takes you there. The help knows it too.
- DE: **Ein vierter Wächter:** [Spawächter](https://github.com/DanStasiak/spawaechter) kümmert sich um den Whirlpool. Ist er installiert, bringt dich die Leiste oben zu ihm. Auch die Hilfe kennt ihn.

## 0.8.1
- All numbers can be typed with a comma or a point.
- The title of a form no longer hides behind the camera of the phone.
- DE: Alle Zahlen kannst du mit Komma oder Punkt eintippen.
- DE: Der Titel eines Formulars verschwindet nicht mehr hinter der Kamera des Handys.

## 0.8.0
- **New: a panel for your garden.** Leave the zone of the card empty and switch on *Panel with watering*. Each zone gets one line with its last watering and a Water button. Below are Water everything, Pump only and Stop, and above them rain, outside temperature and winter mode. Valves and pump are one tap away. All safety checks of the app count here too.
- The editor of the card can now pick which zones the list or the panel shows.
- The help explains how to replace old dashboard cards with ours, step by step: what to replace, what to keep and how to do it without losing anything.
- DE: **Neu: ein Panel für deinen Garten.** Lass die Zone der Karte leer und schalte *Panel mit Gießen* ein. Jede Zone bekommt eine Zeile mit dem letzten Gießen und einem Knopf zum Gießen. Darunter stehen Alles gießen, Nur Pumpe und Stopp, darüber Regen, Außentemperatur und Winterpause. Ventile und Pumpe sind einen Tipp entfernt. Alle Prüfungen der App gelten auch hier.
- DE: Im Editor der Karte wählst du jetzt aus, welche Zonen Liste oder Panel zeigen.
- DE: Die Hilfe erklärt Schritt für Schritt, wie du alte Dashboard-Karten durch unsere ersetzt: was du ersetzt, was du behältst und wie dabei nichts verloren geht.

## 0.7.1
- The pot on the card shows the plant in its growth stage, if the zone is linked to a planting in Blattwächter 0.11 or newer.
- The help explains how to put a card on a dashboard. The new card of Blattwächter can show this one as a tab.
- DE: Der Topf auf der Karte zeigt die Pflanze in ihrer Wachstumsstufe, wenn die Zone mit einer Pflanzung in Blattwächter ab 0.11 verbunden ist.
- DE: Die Hilfe erklärt, wie du eine Karte auf ein Dashboard legst. Die neue Karte von Blattwächter kann diese hier als Reiter zeigen.

## 0.7.0
- **New: a card for your dashboards.** Edit a dashboard, add a card, pick Wasserwächter and choose the zone. It shows the plant in its pot with your start and stop marks, the advice, warnings, last watering, the curve and your extra sensors. Water and Stop work right there, with the same safety checks as in the app. Without a zone the card lists all of them in short.
- **New: one set of limits.** If your automation keeps its limits in helpers, choose them in the zone settings under *Values from your automation*. The guardian then uses the same values, and you change them on the page of the zone or on the card. You can also switch the automation on and off there.
- A zone can now also show lights, switches, fans and updates under *More sensors*, up to 20 in all.
- DE: **Neu: eine Karte für deine Dashboards.** Bearbeite ein Dashboard, füge eine Karte hinzu, nimm Wasserwächter und wähle die Zone. Sie zeigt die Pflanze im Topf mit deinen Marken für Start und Stopp, den Rat, Warnungen, das letzte Gießen, die Kurve und deine weiteren Sensoren. Gießen und Stoppen gehen gleich dort, mit denselben Prüfungen wie in der App. Ohne Zone zeigt die Karte alle in Kurzform.
- DE: **Neu: gemeinsame Grenzen.** Hat deine Automation ihre Grenzen in Helfern, wähle sie in den Einstellungen der Zone unter *Werte aus deiner Automation*. Der Wächter nutzt dann dieselben Werte, und du änderst sie auf der Seite der Zone oder auf der Karte. Dort schaltest du die Automation auch ein und aus.
- DE: Eine Zone zeigt unter *Weitere Sensoren* jetzt auch Lampen, Schalter, Lüfter und Updates, bis zu 20 insgesamt.

## 0.6.1
- Fixed on the iPhone: the empty strip above the bar is gone.
- DE: Behoben auf dem iPhone: Der leere Streifen über der Leiste ist weg.

## 0.6.0
- **One family, one look.** Wasserwächter, Blattwächter and Luftwächter now look and work like one app: the same header, cards, buttons, windows, fonts and status words. Each keeps its own colour: green for plants, blue for water, violet for air.
- **A bar at the top** takes you from one guardian to the next. It shows only the ones you have installed. The small faces tell you how things stand there, and a dot means: have a look.
- **One language for all.** Choose EN or DE in the bar, and all guardians in this browser follow. Help is always at the right end of the bar.
- The header shows zones, waterings and litres of today. What you use most is in the header too.
- **Fixed:** the help did not open for administrators.
- **Fixed:** the page of a zone without a linked planting did not open.
- The page now has its own colours. It follows light and dark of Home Assistant, but no longer the colours of a theme.
- DE: **Eine Familie, ein Aussehen.** Wasserwächter, Blattwächter und Luftwächter sehen jetzt aus wie eine App und bedienen sich auch so: gleicher Kopf, gleiche Karten, Knöpfe, Fenster, Schriften und Worte für den Zustand. Jeder behält seine Farbe: Grün für Pflanzen, Blau für Wasser, Violett für Luft.
- DE: **Eine Leiste oben** bringt dich von einem Wächter zum nächsten. Sie zeigt nur die, die du installiert hast. Die kleinen Gesichter sagen, wie es dort steht, und ein Punkt heißt: Schau mal nach.
- DE: **Eine Sprache für alle.** Wähle EN oder DE in der Leiste, und alle Wächter in diesem Browser folgen. Die Hilfe steht immer rechts in der Leiste.
- DE: Der Kopf zeigt Zonen, Gießvorgänge und Liter von heute. Was du am häufigsten brauchst, steht auch dort.
- DE: **Behoben:** Die Hilfe öffnete sich bei Administratoren nicht.
- DE: **Behoben:** Die Seite einer Zone ohne verknüpfte Pflanzung öffnete sich nicht.
- DE: Die Seite hat jetzt eigene Farben. Sie folgt Hell und Dunkel von Home Assistant, aber nicht mehr den Farben eines Themes.

## 0.5.1
- Fixed: the new forecast could still be running while Home Assistant shut down or the integration was reloaded.
- DE: Behoben: Die neue Vorhersage konnte noch laufen, während Home Assistant herunterfuhr oder die Integration neu geladen wurde.

## 0.5.0
- **Forecast:** each zone with a probe and a start value now says when it will need water, for example "in about 14 h". It learns from the last 14 days how fast this soil dries, so it works right after the update if Home Assistant has kept the history of the probe. It is an estimate, best for the next one or two days.
- **New sensor** Needs water about, and a blueprint "water soon" that tells you a day ahead.
- **Set the limit once:** if the linked planting in Blattwächter 0.7 has a dry limit, one tap in the zone settings takes it over.
- DE: **Vorhersage:** Jede Zone mit Fühler und Startwert sagt jetzt, wann sie Wasser braucht, zum Beispiel „in etwa 14 h“. Sie lernt aus den letzten 14 Tagen, wie schnell diese Erde trocknet, und arbeitet sofort nach dem Update, wenn Home Assistant den Verlauf des Fühlers aufbewahrt hat. Es ist eine Schätzung, am besten für die nächsten ein bis zwei Tage.
- DE: **Neuer Sensor** Braucht Wasser etwa, und ein Blueprint „water soon“, der einen Tag vorher Bescheid sagt.
- DE: **Grenze nur einmal einstellen:** Hat die verknüpfte Pflanzung im Blattwächter 0.7 eine Trockengrenze, übernimmst du sie in den Einstellungen der Zone mit einem Tipp.

## 0.4.0
- **Helps the other guardians:** Blattwächter 0.6 learns how long the soil has been wet and what the last waterings did, and Luftwächter 0.29 learns in which room something was watered.
- For automations: the attention entity has the new attributes `room`, `wet_hours`, `last_watered` and `last_waterings`.
- DE: **Hilft den anderen Wächtern:** Blattwächter 0.6 erfährt, wie lange die Erde schon nass ist und was die letzten Gießvorgänge bewirkt haben, und Luftwächter 0.29, in welchem Raum gegossen wurde.
- DE: Für Automationen: Die Entität Aufmerksamkeit hat die neuen Attribute `room`, `wet_hours`, `last_watered` und `last_waterings`.

## 0.3.0
- **Works together with Blattwächter 0.5:** choose the planting in the zone settings under More. My warnings then appear at the plant, and dry soil is reported once, by me.
- **Quiet after the harvest:** when the planting is harvested, drying or stored, its zone no longer warns about dry soil, the probe or the tank. Running water, the pump and faults are still watched. A new planting wakes the zone up.
- For automations: `wasserwaechter.water` asks for a clear yes (`sure`) when the planting is harvested.
- DE: **Arbeitet mit Blattwächter 0.5 zusammen:** Wähle die Pflanzung in den Einstellungen der Zone unter Mehr. Meine Warnungen stehen dann an der Pflanze, und trockene Erde melde nur noch ich.
- DE: **Still nach der Ernte:** Ist die Pflanzung geerntet, in der Trocknung oder im Lager, warnt ihre Zone nicht mehr vor trockener Erde, wegen des Fühlers oder des Tanks. Laufendes Wasser, Pumpe und Störungen bleiben im Blick. Eine neue Pflanzung weckt die Zone auf.
- DE: Für Automationen: `wasserwaechter.water` verlangt ein klares Ja (`sure`), wenn die Pflanzung geerntet ist.

## 0.2.2
- The button Water everything is now called Water the garden, because pots with a drip device never belong to it. In winter mode it steps back.
- DE: Der Knopf Alles gießen heißt jetzt Garten gießen, weil Töpfe mit Tropfgerät nie dazugehören. In der Winterpause tritt er zurück.
- If you like the app, you can now also support it via PayPal, next to the coffee link.
- DE: Wenn dir die App gefällt, kannst du sie jetzt auch per PayPal unterstützen, neben dem Kaffee-Link.

## 0.2.1
- Fixed: tapping Save after loading a file put the old settings for rain, weather and winter back. The window now closes by itself after loading.
- Fixed: the weather was read only up to an hour after loading a file, and an open page did not follow a reload of the integration.
- DE: Behoben: Wer nach dem Laden einer Datei auf Speichern tippte, setzte die alten Einstellungen für Regen, Wetter und Winter zurück. Das Fenster schließt sich nach dem Laden jetzt von selbst.
- DE: Behoben: Nach dem Laden einer Datei wurde das Wetter erst bis zu eine Stunde später gelesen, und eine offene Seite folgte einem Neuladen der Integration nicht.

## 0.2.0
- **Water everything:** garden zones one after the other, with a pause in between.
- **Pump only,** for a hose or a can. It switches off by itself.
- **After rain** the garden is left alone for some hours. Rain can be counted only when sensor and weather agree.
- **Frost and winter:** a note when frost comes and when it is over, and a winter mode without reminders for the garden.
- **Totals** for 7 and 30 days, a time to let the soil dry, and more sensors per zone.
- Two new blueprints: ask me before watering, and a watering report.
- Fixed: with a shared pump, the other zone could warn that something does not close.
- DE: **Alles gießen:** Gartenzonen nacheinander, mit einer Pause dazwischen.
- DE: **Nur Pumpe,** für Schlauch oder Kanne. Sie schaltet von selbst ab.
- DE: **Nach Regen** bleibt der Garten einige Stunden in Ruhe. Regen kann auch erst zählen, wenn Sensor und Wetter übereinstimmen.
- DE: **Frost und Winter:** ein Hinweis, wenn Frost kommt und wenn er vorbei ist, und eine Winterpause ohne Erinnerungen für den Garten.
- DE: **Summen** für 7 und 30 Tage, eine Zeit zum Trocknen und weitere Sensoren je Zone.
- DE: Zwei neue Blueprints: vor dem Gießen fragen und ein Gießbericht.
- DE: Behoben: Bei gemeinsamer Pumpe konnte die andere Zone warnen, dass etwas nicht zugeht.

## 0.1.0
- First version: watches pots and garden zones, writes every watering into a log, whoever started it, and warns when something is wrong.
- Twelve warnings, for example soil too dry, tank empty, valve open too long, pump without power, watered without effect.
- Water by hand with fixed safety limits, and one button that stops all water.
- It never waters on its own.
- Charts, rain and weather, AI advice, entities, two blueprints, export and import, help on the page.
- DE: Erste Version: beobachtet Töpfe und Gartenzonen, schreibt jedes Gießen mit, egal wer es startet, und warnt, wenn etwas nicht stimmt.
- DE: Zwölf Warnungen, zum Beispiel Erde zu trocken, Tank leer, Ventil zu lange offen, Pumpe ohne Leistung, gegossen ohne Wirkung.
- DE: Von Hand gießen mit festen Sicherheitsgrenzen, und ein Knopf, der alles Wasser stoppt.
- DE: Es gießt nie von selbst.
- DE: Verläufe, Regen und Wetter, KI-Rat, Entitäten, zwei Blueprints, Export und Import, Hilfe auf der Seite.
