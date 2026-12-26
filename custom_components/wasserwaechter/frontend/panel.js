/* Wasserwächter: the sidebar panel. Vanilla web component, no build step, nothing is loaded from outside. */
const T = {
  sub_good: ["All zones have what they need.", "Alle Zonen haben, was sie brauchen."],
  sub_fair: ["One look is worth it.", "Ein Blick lohnt sich."],
  sub_poor: ["Something needs you now.", "Hier wirst du jetzt gebraucht."],
  sub_unknown: ["Nothing to judge yet.", "Noch nichts zu beurteilen."],
  good: ["Good", "Gut"], fair: ["Look at it", "Ansehen"], poor: ["Do something", "Handeln"], unknown: ["Unknown", "Unbekannt"],
  donow: ["Do now", "Jetzt tun"], nothing: ["Nothing to do.", "Nichts zu tun."],
  help: ["Help", "Hilfe"], settings: ["Settings", "Einstellungen"], stop: ["Stop all water", "Alles Wasser stoppen"], stopping: ["Stopping …", "Stoppe …"],
  allClosed: ["All closed.", "Alles ist zu."], left: ["This does not close: {a}. Please close the water by hand.", "Das geht nicht zu: {a}. Bitte das Wasser von Hand schließen."],
  stopnote: ["Your own automations may start again later.", "Deine eigenen Automationen können später wieder starten."],
  add: ["Add a zone", "Zone hinzufügen"], empty: ["No zones yet", "Noch keine Zonen"],
  emptyText: ["A zone is one pot, one bed or one lawn. Tell me what waters it and which probe sits in its soil. Your automations keep watering as before; I watch, write it down and warn you.", "Eine Zone ist ein Topf, ein Beet oder ein Rasen. Sag mir, was sie gießt und welcher Fühler in ihrer Erde steckt. Deine Automationen gießen weiter wie bisher; ich passe auf, schreibe mit und warne dich."],
  emptyRead: ["An administrator can add zones here.", "Ein Administrator kann hier Zonen anlegen."],
  water: ["Water", "Gießen"], waterNow: ["Water now", "Jetzt gießen"], waterDots: ["Water …", "Gießen …"], running: ["Water is running", "Wasser läuft"], back: ["Back", "Zurück"], close: ["Close", "Schließen"],
  save: ["Save", "Speichern"], cancel: ["Cancel", "Abbrechen"], del: ["Delete this zone", "Diese Zone löschen"], delSure: ["Really delete it, with its log?", "Wirklich löschen, samt Protokoll?"],
  moisture: ["Soil moisture", "Bodenfeuchte"], moisture2: ["Second probe", "Zweiter Fühler"], tank: ["Water tank", "Wassertank"], tankOk: ["has water", "hat Wasser"], tankEmpty: ["empty", "leer"], power: ["Pump power", "Pumpenleistung"],
  todayN: ["Today", "Heute"], litres: ["Water today", "Wasser heute"], of: ["of {a} allowed", "von {a} erlaubt"], last: ["Last", "Zuletzt"], never: ["No watering seen yet", "Noch kein Gießen gesehen"],
  now: ["just now", "gerade eben"], mAgo: ["{a} min ago", "vor {a} min"], hAgo: ["{a} h ago", "vor {a} h"], dAgo: ["{a} days ago", "vor {a} Tagen"],
  portions: ["{a} portions", "{a} Portionen"], portion1: ["1 portion", "1 Portion"], other: ["by another source", "durch andere Quelle"], manual: ["by hand here", "von Hand hier"], pending: ["effect not known yet", "Wirkung noch offen"], noeff: ["soil did not get wetter", "Erde wurde nicht feuchter"],
  log: ["Log", "Protokoll"], logEmpty: ["Every watering appears here by itself, no matter who starts it.", "Hier erscheint jedes Gießen von selbst, egal wer es startet."], more: ["Show more", "Mehr zeigen"],
  readings: ["Readings", "Messwerte"], chart: ["Soil moisture over time", "Bodenfeuchte im Verlauf"], h48: ["48 h", "48 h"], d14: ["14 days", "14 Tage"], nohist: ["No history for this time.", "Kein Verlauf für diese Zeit."], loading: ["Loading …", "Lade …"], drops: ["Blue lines: waterings. Green area: from your start to your stop value.", "Blaue Linien: Gießvorgänge. Grüner Bereich: von deinem Start- bis zu deinem Stoppwert."],
  noprobe: ["No probe", "Kein Fühler"], limits: ["Your limits", "Deine Grenzen"], start: ["Water below", "Gießen unter"], stopAt: ["Stop at", "Aufhören bei"], raining: ["It is raining", "Es regnet"], rainmm: ["{a} mm of rain expected in 12 h", "{a} mm Regen in 12 h erwartet"], waterings: ["{a} waterings today", "{a} Gießvorgänge heute"], wateringOne: ["1 watering today", "1 Gießvorgang heute"],
  leftMin: ["{a} min left", "noch {a} min"], turn: ["{a} given", "{a} gegeben"], upTo: ["up to {a} %", "bis {a} %"],
  askAi: ["Ask the AI", "KI fragen"], aiBusy: ["The AI is thinking …", "Die KI denkt nach …"], aiBy: ["Written by AI. It only advises and can be wrong.", "Von KI geschrieben. Sie rät nur und kann sich irren."], aiTip: ["Next step", "Nächster Schritt"],
  adv_rest: ["Harvested. I stay quiet until something new grows here.", "Geerntet. Ich bleibe still, bis hier etwas Neues wächst."], restT: ["Harvested", "Geerntet"], restP: ["The planting linked to this zone is harvested, so I no longer warn about dry soil, the probe or the tank. Running water, the pump and faults I still watch.", "Die verknüpfte Pflanzung ist geerntet. Darum warne ich nicht mehr vor trockener Erde, wegen des Fühlers oder des Tanks. Laufendes Wasser, die Pumpe und Störungen behalte ich weiter im Blick."], restN: ["Something new in this pot? Choose its planting in the settings, or none, and I wake up.", "Wächst hier etwas Neues? Wähle in den Einstellungen die neue Pflanzung oder keine, dann wache ich wieder auf."],
  dryIn: ["Needs water in about {a}.", "Braucht in etwa {a} Wasser."], hours: ["{a} h", "{a} h"], hour1: ["1 h", "1 h"], days: ["{a} days", "{a} Tagen"], lineTake: ["Take over {a} % from Blattwächter", "{a} % aus Blattwächter übernehmen"], lineDiff: ["Blattwächter has another limit for this plant: {a} %.", "Blattwächter hat für diese Pflanze eine andere Grenze: {a} %."],
  adv_ok: ["Fine for now.", "Passt gerade."], adv_soon: ["Below your start value.", "Unter deinem Startwert."], adv_rain: ["Below your start value, but rain is coming.", "Unter deinem Startwert, aber Regen kommt."], adv_none: ["Watching what waters it.", "Ich sehe, was hier gießt."], adv_wait: ["The probe gives no reading right now.", "Der Fühler liefert gerade keinen Wert."], adv_wet: ["Wet enough.", "Feucht genug."],
  amountMin: ["How many minutes?", "Wie viele Minuten?"], amountPort: ["How many portions?", "Wie viele Portionen?"], target: ["Until {a} % is reached (at most {b} portions)", "Bis {a} % erreicht sind (höchstens {b} Portionen)"], usePump: ["Use the pump (off: water from the mains)", "Pumpe benutzen (aus: Wasser aus der Leitung)"],
  sure: ["I know. Water anyway.", "Ich weiß. Trotzdem gießen."], cannot: ["Not possible right now", "Geht gerade nicht"], careful: ["Better wait", "Besser warten"],
  safeOpen: ["It closes by itself after this time, at the latest after {a} min. A fault or an empty tank ends it at once.", "Es schließt danach von selbst, spätestens nach {a} min. Eine Störung oder ein leerer Tank beendet es sofort."], safePress: ["Between two portions I wait {a} min and look at the probe again.", "Zwischen zwei Portionen warte ich {a} min und schaue wieder auf den Fühler."],
  upReady: ["Version {a} is ready.", "Version {a} ist da."], upNew: ["What is new?", "Was ist neu?"], upNow: ["Update now", "Jetzt aktualisieren"], upBusy: ["Updating …", "Aktualisiere …"], upFail: ["The update did not work. Try it under Settings, Updates.", "Das Update hat nicht geklappt. Versuche es unter Einstellungen, Updates."], upRestart: ["Version {a} is installed. Restart Home Assistant to use it.", "Version {a} ist installiert. Starte Home Assistant neu, um sie zu nutzen."], upDo: ["Restart", "Neu starten"], upSure: ["Really restart?", "Wirklich neu starten?"],
  lost: ["No connection. The page shows the last known state.", "Keine Verbindung. Die Seite zeigt den letzten bekannten Stand."], own: ["Open in its own window", "In eigenem Fenster öffnen"], menu: ["Menu", "Menü"],
  s_zone: ["Name and place", "Name und Ort"], s_water: ["What waters it", "Was hier gießt"], s_soil: ["Soil", "Erde"], s_limits: ["Safety limits", "Sicherheitsgrenzen"], s_more: ["More", "Mehr"],
  f_name: ["Name", "Name"], f_kind: ["Kind", "Art"], k_pot: ["Pot (indoors or covered)", "Topf (drinnen oder überdacht)"], k_garden: ["Garden (gets rain)", "Garten (bekommt Regen)"],
  f_outlet: ["Valve, switch or button", "Ventil, Schalter oder Taster"], h_outlet: ["A valve or switch stays open for minutes. A button gives one fixed portion per press.", "Ein Ventil oder Schalter bleibt minutenlang offen. Ein Taster gibt je Druck eine feste Portion."],
  f_pump: ["Pump switch", "Pumpenschalter"], h_pump: ["Only if a pump must run too. It starts first and stops last.", "Nur wenn auch eine Pumpe laufen muss. Sie startet zuerst und stoppt zuletzt."], f_pump_power: ["Power of the pump (W)", "Leistung der Pumpe (W)"], h_pump_power: ["Warns when the pump is on but does not work.", "Warnt, wenn die Pumpe an ist, aber nicht arbeitet."], f_pump_min_w: ["Working pump draws at least", "Laufende Pumpe braucht mindestens"],
  f_tank: ["Tank sensor", "Tanksensor"], h_tank: ["A level, or a sensor that turns on when the tank is empty.", "Ein Füllstand, oder ein Sensor, der bei leerem Tank an ist."], f_tank_min: ["Empty below (level sensors)", "Leer unter (bei Füllstand)"], f_faults: ["Fault sensors", "Störungssensoren"], h_faults: ["On means: something is wrong, for example a blocked outlet or a leak. Watering stops at once.", "An heißt: Etwas stimmt nicht, zum Beispiel verstopft oder undicht. Das Gießen endet sofort."],
  f_moisture: ["Moisture probe", "Feuchtefühler"], h_moisture: ["The probe that sits in this soil, not in the one next to it.", "Der Fühler, der in dieser Erde steckt, nicht in der daneben."], f_moisture2: ["Second probe", "Zweiter Fühler"], f_wet2: ["Second probe: wet from", "Zweiter Fühler: nass ab"], f_start: ["Water below", "Gießen unter"], h_start: ["Drier than this for hours gives a warning.", "Ist es stundenlang trockener, warne ich."], f_stop: ["Stop at", "Aufhören bei"], f_dry_hours: ["Warn after so many hours too dry", "Warnen nach so vielen Stunden zu trocken"], f_min_rise: ["Watering worked from this rise", "Gewirkt hat es ab diesem Anstieg"], h_min_rise: ["0 switches this check off.", "0 schaltet diese Prüfung ab."],
  f_minutes: ["Usual time", "Übliche Dauer"], f_longest: ["Never longer than", "Nie länger als"], h_longest: ["Hard limit. Also warns when anyone leaves the valve open longer.", "Harte Grenze. Warnt auch, wenn jemand anders das Ventil länger offen lässt."], f_pause: ["Pause between waterings", "Pause zwischen zwei Mal"], h_pause: ["Water needs at least 10 minutes to reach the probe.", "Wasser braucht mindestens 10 Minuten bis zum Fühler."], f_max_run: ["Portions in one go, at most", "Portionen am Stück, höchstens"], f_max_day: ["Per day, at most", "Am Tag höchstens"], f_max_days: ["Remind me after days without water", "Erinnern nach Tagen ohne Wasser"], h_max_days: ["0 means never.", "0 heißt nie."],
  f_light: ["Grow light", "Pflanzenlampe"], h_light: ["While it is off the plants sleep, and I advise against watering.", "Ist sie aus, schlafen die Pflanzen, und ich rate vom Gießen ab."], f_latest: ["Better not after", "Besser nicht nach"], f_flow_p: ["Litres per portion", "Liter je Portion"], f_flow_o: ["Litres per minute", "Liter je Minute"], h_flow: ["Measure it once with a jug. 0 means unknown.", "Einmal mit dem Messbecher messen. 0 heißt unbekannt."], f_planting: ["Planting in Blattwächter", "Pflanzung in Blattwächter"], h_planting: ["Then dry soil is reported once, by me, and Blattwächter shows my warnings at the plant. After the harvest this zone goes quiet. With the litres above, every watering goes into its care log.", "Trockene Erde melde dann nur noch ich, und Blattwächter zeigt meine Warnungen an der Pflanze. Nach der Ernte wird diese Zone still. Mit den Litern oben kommt jedes Gießen in ihr Pflegeprotokoll."], f_ai: ["Offer AI advice for this zone", "KI-Rat für diese Zone anbieten"], none: ["none", "keine"],
  cur: ["Now: {a}", "Jetzt: {a}"], notfound: ["Not found in Home Assistant", "In Home Assistant nicht gefunden"], addZoneT: ["New zone", "Neue Zone"], editZoneT: ["Zone settings", "Einstellungen der Zone"],
  f_rain: ["Rain sensor", "Regensensor"], h_rain: ["On, or more than 0, means rain. More exact than the weather.", "An, oder mehr als 0, heißt Regen. Genauer als das Wetter."], f_weather: ["Weather", "Wetter"], h_weather: ["For rain now and in the next 12 hours.", "Für Regen jetzt und in den nächsten 12 Stunden."], f_rain_mm: ["Enough rain from", "Genug Regen ab"], houseT: ["Rain and weather", "Regen und Wetter"], moveT: ["Move to another Home Assistant", "Umzug in ein anderes Home Assistant"], moveP: ["The file holds your zones, limits and the log. After loading it, pick your devices again where names differ.", "Die Datei enthält Zonen, Grenzen und Protokoll. Wähle nach dem Laden deine Geräte neu aus, wo Namen abweichen."], exp: ["Save as file", "Als Datei speichern"], imp: ["Load a file", "Datei laden"], impOk: ["Loaded: {a} zones, {b} waterings.", "Geladen: {a} Zonen, {b} Gießvorgänge."], saved: ["Saved.", "Gespeichert."],
  all: ["Water the garden …", "Garten gießen …"], allT: ["Water the garden", "Garten gießen"], allP: ["One zone after the other, each for its usual time, with {a} min pause in between.", "Eine Zone nach der anderen, jede für ihre übliche Dauer, mit {a} min Pause dazwischen."], allNone: ["Pick at least one zone.", "Wähle mindestens eine Zone."], progress: ["Watering in turn: {a} of {b}", "Gießen der Reihe nach: {a} von {b}"], skipped: ["Skipped", "Übersprungen"],
  pumpOnly: ["Pump only …", "Nur Pumpe …"], pumpT: ["Pump only", "Nur Pumpe"], pumpP: ["For watering with a hose or a can. All valves stay closed. The pump switches off by itself, at the latest after {a} min.", "Zum Gießen mit Schlauch oder Kanne. Alle Ventile bleiben zu. Die Pumpe schaltet von selbst ab, spätestens nach {a} min."], pumpGo: ["Start the pump", "Pumpe starten"], pumpRun: ["{a} is running, {b} min left", "{a} läuft, noch {b} min"],
  days7: ["7 days", "7 Tage"], days30: ["30 days", "30 Tage"], more_s: ["More sensors", "Weitere Sensoren"], outsideC: ["{a} °C outside", "{a} °C draußen"], winterC: ["Winter mode", "Winterpause"], rainedC: ["It rained not long ago", "Es hat vor Kurzem geregnet"],
  frost_soon: ["Frost is coming ({a} °C). Drain the pump and the lines, take in the hoses, close the outside tap.", "Frost kommt ({a} °C). Pumpe und Leitungen entleeren, Schläuche hereinholen, Außenhahn schließen."], frost_do: ["Done, start winter mode", "Erledigt, Winterpause starten"], spring: ["No more frost in sight. Put pump and hoses back, look for frost damage and try each zone once.", "Kein Frost mehr in Sicht. Pumpe und Schläuche wieder anschließen, nach Frostschäden sehen und jede Zone einmal testen."], spring_do: ["Done, start the season", "Erledigt, Saison starten"],
  f_dry_back: ["Let it dry for", "Trocknen lassen"], h_dry_back: ["Hours after a watering in which I advise against the next one. 0 means no.", "So viele Stunden nach dem Gießen rate ich vom nächsten ab. 0 heißt aus."], f_extras: ["More sensors", "Weitere Sensoren"], h_extras: ["Shown on the zone, for example soil temperature or conductivity.", "Werden bei der Zone gezeigt, zum Beispiel Bodentemperatur oder Leitwert."],
  f_rain_both: ["Count rain only when sensor and weather agree (dew can wet a sensor)", "Regen nur zählen, wenn Sensor und Wetter übereinstimmen (Tau macht Sensoren nass)"], f_rain_hold: ["No watering after rain for", "Nach Regen nicht gießen für"], f_outside: ["Outside temperature", "Außentemperatur"], h_outside: ["Empty: from the weather.", "Leer: vom Wetter."], f_frost: ["Frost warning from", "Frostwarnung ab"], f_winter: ["Winter mode: the garden sleeps, no reminders to water it", "Winterpause: Der Garten schläft, keine Erinnerung ans Gießen"], f_between: ["Pause between two zones", "Pause zwischen zwei Zonen"], f_pump_minutes: ["Pump only: usual time", "Nur Pumpe: übliche Dauer"], f_pump_longest: ["Pump only: never longer than", "Nur Pumpe: nie länger als"], runT: ["Pump and watering in turn", "Pumpe und Gießen der Reihe nach"], seasonT: ["Frost and winter", "Frost und Winter"],
  howT: ["How do I …", "Wie geht das …"], meanT: ["What do the readings mean?", "Was bedeuten die Werte?"], warnT: ["What do the warnings mean?", "Was bedeuten die Warnungen?"], causes: ["Possible causes", "Mögliche Ursachen"], todo: ["What helps", "Was hilft"], faceNote: ["The drop on his head shows how things stand: full is good, half full needs a look, almost empty needs you.", "Der Tropfen auf seinem Kopf zeigt, wie es steht: voll ist gut, halb voll braucht einen Blick, fast leer braucht dich."], safeT: ["How I keep it safe", "So bleibt es sicher"],
  safeL: [["I never water on my own. Only you, or an automation you build with my action, can start it.", "Every start checks fault, tank, probe, pause and daily limit. These cannot be overruled.", "A valve is closed by time, checked, and closed again if it did not listen. After a crash I close what I had opened.", "If Home Assistant itself is off, nobody can close a valve. Set an automatic off time in the device too, if it has one."], ["Ich gieße nie von selbst. Nur du, oder eine Automation, die du mit meiner Aktion baust, kann es starten.", "Jeder Start prüft Störung, Tank, Fühler, Pause und Tagesgrenze. Das lässt sich nicht übergehen.", "Ein Ventil schließt nach Zeit, wird geprüft und noch einmal geschlossen, falls es nicht hört. Nach einem Absturz schließe ich, was ich geöffnet hatte.", "Ist Home Assistant selbst aus, kann niemand ein Ventil schließen. Stelle auch im Gerät eine automatische Abschaltzeit ein, falls es eine hat."]],
  guide: ["Guide", "Anleitung"], news: ["What is new", "Was ist neu"], bug: ["Report a problem", "Problem melden"], coffee: ["Buy me a coffee", "Kaffee spendieren"], paypal: ["Support via PayPal", "Mit PayPal unterstützen"], keys: ["Keys: ← → switch zone, ? help, Esc close", "Tasten: ← → Zone wechseln, ? Hilfe, Esc schließen"],
};
/* text, what to do */
const WARN = {
  stuck_open: [["The valve or pump does not close", "Close the water by hand. I keep trying every half minute."], ["Ventil oder Pumpe geht nicht zu", "Schließe das Wasser von Hand. Ich versuche es jede halbe Minute weiter."]],
  open_long: [["Water runs longer than your limit", "Press Stop all water, then see what left it open."], ["Wasser läuft länger als deine Grenze", "Drücke Alles Wasser stoppen und sieh nach, was es offen ließ."]],
  pump_idle: [["The pump is on but draws no power", "Check plug, fuse and dry-run protection of the pump."], ["Die Pumpe ist an, braucht aber keinen Strom", "Prüfe Stecker, Sicherung und Trockenlaufschutz der Pumpe."]],
  tank_empty: [["The water tank is empty", "Refill it. Until then nothing is watered from here."], ["Der Wassertank ist leer", "Fülle ihn auf. Bis dahin wird von hier nichts gegossen."]],
  fault: [["The watering device reports a fault", "Look for a blocked hose, a leak or a locked device."], ["Das Gerät meldet eine Störung", "Suche nach verstopftem Schlauch, Leck oder gesperrtem Gerät."]],
  no_effect: [["Watered, but the soil did not get wetter", "See if water really arrives at the plant and if the probe sits deep enough."], ["Gegossen, aber die Erde wurde nicht feuchter", "Sieh nach, ob wirklich Wasser ankommt und ob der Fühler tief genug steckt."]],
  dry: [["Too dry for hours, and nobody watered", "Water now, and check why your automation did not."], ["Seit Stunden zu trocken, und niemand hat gegossen", "Gieße jetzt und prüfe, warum deine Automation es nicht tat."]],
  pump_alone: [["The pump runs while all valves here are closed", "Switch it off, unless it feeds a valve I do not know."], ["Die Pumpe läuft, obwohl alle Ventile hier zu sind", "Schalte sie aus, außer sie versorgt ein Ventil, das ich nicht kenne."]],
  too_many: [["Watered more often today than you allow", "Check the start value and the probe."], ["Heute öfter gegossen, als du erlaubst", "Prüfe Startwert und Fühler."]],
  probe_gone: [["The moisture probe gives no real reading", "Push it back into the soil, check cable and battery."], ["Der Feuchtefühler liefert keinen echten Wert", "Stecke ihn wieder in die Erde, prüfe Kabel und Batterie."]],
  outlet_gone: [["The valve or button does not answer", "Check its power and network."], ["Ventil oder Taster antwortet nicht", "Prüfe Strom und Netzwerk des Geräts."]],
  not_watered: [["No water for more days than you wanted", "Water it, or raise the number of days."], ["Länger kein Wasser, als du wolltest", "Gieße, oder erhöhe die Zahl der Tage."]],
};
const CODE = {
  busy: ["Water is already running here.", "Hier läuft schon Wasser."], pump_busy: ["The pump is busy with another zone.", "Die Pumpe ist mit einer anderen Zone beschäftigt."], too_soon: ["The last watering is too recent.", "Es wurde gerade erst gegossen."], day_max: ["The daily limit is reached.", "Die Tagesgrenze ist erreicht."], no_outlet: ["No valve or button is set.", "Kein Ventil oder Taster eingestellt."], outlet_gone: ["The valve or button does not answer.", "Ventil oder Taster antwortet nicht."], fault: ["The device reports a fault.", "Das Gerät meldet eine Störung."], tank_empty: ["The tank is empty.", "Der Tank ist leer."], probe_gone: ["The probe gives no real reading.", "Der Fühler liefert keinen echten Wert."],
  wet: ["The soil is wet enough.", "Die Erde ist feucht genug."], raining: ["It is raining.", "Es regnet."], rain_soon: ["Rain is expected soon.", "Bald wird Regen erwartet."], light_off: ["The light is off, the plants sleep.", "Das Licht ist aus, die Pflanzen schlafen."], late: ["It is late for watering.", "Es ist spät zum Gießen."],
  too_much: ["More than your limit allows.", "Mehr, als deine Grenze erlaubt."], no_target: ["This needs a probe and a stop value.", "Dafür braucht es Fühler und Stoppwert."], start_stop: ["The start value must be below the stop value.", "Der Startwert muss unter dem Stoppwert liegen."], minutes_longest: ["The usual time is longer than your limit.", "Die übliche Dauer ist länger als deine Grenze."], outlet_pump: ["Valve and pump must be different devices.", "Ventil und Pumpe müssen verschiedene Geräte sein."], outlet_used: ["Another zone already uses this valve or button.", "Eine andere Zone nutzt dieses Ventil oder diesen Taster schon."], too_many_zones: ["There are too many zones.", "Es sind zu viele Zonen."], invalid: ["Something does not fit: {a}", "Etwas passt nicht: {a}"], wrong_file: ["This is not a Wasserwächter file.", "Das ist keine Wasserwächter-Datei."], unauthorized: ["Only administrators may do this.", "Das dürfen nur Administratoren."], no_ai: ["No AI is set up in Home Assistant.", "In Home Assistant ist keine KI eingerichtet."], ai_failed: ["The AI gave no answer. Try again later.", "Die KI hat nicht geantwortet. Versuche es später."], device_error: ["The device did not react.", "Das Gerät hat nicht reagiert."],
  harvested: ["The planting here is harvested.", "Die Pflanzung hier ist geerntet."],
  dry_back: ["The soil should dry a little longer.", "Die Erde soll noch etwas trocknen."], frost: ["It is freezing or close to it.", "Es friert oder ist kurz davor."], winter: ["Winter mode is on. Is the pump connected again?", "Winterpause ist an. Ist die Pumpe wieder angeschlossen?"], rained: ["It rained not long ago.", "Es hat vor Kurzem geregnet."], pump_on: ["The pump is already on.", "Die Pumpe ist schon an."], pump_gone: ["The pump switch does not answer.", "Der Pumpenschalter antwortet nicht."], no_zones: ["There is no garden zone with a valve.", "Es gibt keine Gartenzone mit Ventil."], interrupted: ["interrupted by a restart", "durch Neustart unterbrochen"],
  stopped: ["stopped", "gestoppt"], closed_elsewhere: ["closed by someone else", "von anderer Stelle geschlossen"], not_opened: ["did not open", "ging nicht auf"], not_closed: ["did not close", "ging nicht zu"], max_run: ["limit reached before the target", "Grenze vor dem Ziel erreicht"], other_watering: ["ended: something else watered too", "beendet: etwas anderes goss auch"],
};
/* question, steps, where the button goes: "zone:section", "add", "house", or a Home Assistant path */
const HOW = [
  [["Add a pot or a bed", "Einen Topf oder ein Beet hinzufügen"], [["Tap Add a zone and give it a name.", "Under What waters it, pick the valve, switch or button. Start typing its name and choose from the list.", "Under Soil, pick the probe that sits in this soil and enter when to water and when to stop."], ["Tippe auf Zone hinzufügen und gib ihr einen Namen.", "Wähle unter Was hier gießt Ventil, Schalter oder Taster. Tippe den Anfang des Namens und wähle aus der Liste.", "Wähle unter Erde den Fühler, der in dieser Erde steckt, und trage ein, ab wann gegossen und wann aufgehört wird."]], "add", ["Add a zone", "Zone hinzufügen"]],
  [["Change which sensor or valve is used", "Einen anderen Sensor oder ein anderes Ventil nehmen"], [["Open the zone, then Settings.", "Clear the field and choose another one. Below each field you see what it reads right now."], ["Öffne die Zone, dann Einstellungen.", "Leere das Feld und wähle etwas anderes. Unter jedem Feld steht, was es gerade meldet."]], "zone:water", ["Open the settings", "Einstellungen öffnen"]],
  [["Set when it is too dry", "Einstellen, wann es zu trocken ist"], [["Open the zone, Settings, Soil.", "Water below is your start value, Stop at is wet enough. Watch the chart for a week and adjust."], ["Öffne die Zone, Einstellungen, Erde.", "Gießen unter ist dein Startwert, Aufhören bei heißt feucht genug. Schau eine Woche auf den Verlauf und passe an."]], "zone:soil", ["Open Soil", "Erde öffnen"]],
  [["Water by hand", "Von Hand gießen"], [["Open the zone and tap Water.", "Choose minutes or portions. Reasons against it are listed there.", "Stop all water ends everything at once."], ["Öffne die Zone und tippe auf Gießen.", "Wähle Minuten oder Portionen. Was dagegen spricht, steht dort.", "Alles Wasser stoppen beendet sofort alles."]], "", ""],
  [["Water all garden zones at once", "Alle Gartenzonen auf einmal gießen"], [["On the first page tap Water the garden and pick the zones.", "They run one after the other, each for its usual time. The pause between them is under Settings."], ["Tippe auf der ersten Seite auf Garten gießen und wähle die Zonen.", "Sie laufen nacheinander, jede für ihre übliche Dauer. Die Pause dazwischen steht in den Einstellungen."]], "all", ["Water the garden", "Garten gießen"]],
  [["Use only the pump, for a hose", "Nur die Pumpe nutzen, für den Schlauch"], [["On the first page tap Pump only and choose the minutes. It switches off by itself.", "The button appears once a zone has a pump."], ["Tippe auf der ersten Seite auf Nur Pumpe und wähle die Minuten. Sie schaltet von selbst ab.", "Der Knopf erscheint, sobald eine Zone eine Pumpe hat."]], "pump", ["Pump only", "Nur Pumpe"]],
  [["Prepare for winter", "Den Winter vorbereiten"], [["Pick your weather in Settings. When frost comes, a note on the first page tells you what to do.", "Tap Done and winter mode starts: no reminders for the garden until spring."], ["Wähle in den Einstellungen dein Wetter. Kommt Frost, sagt dir ein Hinweis auf der ersten Seite, was zu tun ist.", "Tippe auf Erledigt, und die Winterpause beginnt: keine Erinnerungen für den Garten bis zum Frühling."]], "house", ["Open settings", "Einstellungen öffnen"]],
  [["Connect a cistern pump", "Eine Zisternenpumpe anschließen"], [["Enter the pump switch in every zone it feeds.", "If the plug measures power, add that too. Then I notice a pump that does not work.", "When watering by hand you can leave the pump out and use mains water."], ["Trage den Pumpenschalter in jeder Zone ein, die sie versorgt.", "Misst die Steckdose die Leistung, trage auch das ein. Dann merke ich, wenn die Pumpe nicht arbeitet.", "Beim Gießen von Hand kannst du die Pumpe weglassen und Leitungswasser nehmen."]], "zone:water", ["Open What waters it", "Was hier gießt öffnen"]],
  [["Take rain into account", "Regen berücksichtigen"], [["Open Settings and pick your weather, and your rain sensor if you have one.", "Zones of the kind Garden then advise against watering when it rains or enough rain is coming."], ["Öffne Einstellungen und wähle dein Wetter und, falls vorhanden, deinen Regensensor.", "Zonen der Art Garten raten dann vom Gießen ab, wenn es regnet oder genug Regen kommt."]], "house", ["Open rain and weather", "Regen und Wetter öffnen"]],
  [["Get a message on my phone", "Eine Nachricht aufs Handy bekommen"], [["Import the blueprint Wasserwächter - a zone needs attention from the guide and make an automation from it.", "Pick the attention entities of your zones and your phone as the action."], ["Importiere aus der Anleitung den Blueprint „Wasserwächter - a zone needs attention“ und erstelle daraus eine Automation.", "Wähle die Entitäten Aufmerksamkeit deiner Zonen und als Aktion dein Handy."]], "/config/blueprint/dashboard", ["Open blueprints", "Blueprints öffnen"]],
  [["Be asked before watering", "Vor dem Gießen gefragt werden"], [["Import the blueprint Wasserwächter - ask me before watering from the guide.", "On dry days your phone asks once, and one tap waters. Rain, frost and an empty tank are respected."], ["Importiere aus der Anleitung den Blueprint „Wasserwächter - ask me before watering“.", "An trockenen Tagen fragt dein Handy einmal, und ein Tipp gießt. Regen, Frost und leerer Tank werden beachtet."]], "/config/blueprint/dashboard", ["Open blueprints", "Blueprints öffnen"]],
  [["Work together with Blattwächter", "Mit Blattwächter zusammenarbeiten"], [["Open the zone, Settings, More, and choose its planting.", "Dry soil is then reported once, by me. Blattwächter shows my warnings on the page of the plant.", "When you set the planting to Harvested, Drying or Storage, this zone goes quiet."], ["Öffne die Zone, Einstellungen, Mehr, und wähle ihre Pflanzung.", "Trockene Erde melde dann nur noch ich. Blattwächter zeigt meine Warnungen auf der Seite der Pflanze.", "Stellst du die Pflanzung auf Geerntet, Trocknung oder Lagerung, wird diese Zone still."]], "zone:more"],
  [["Count litres", "Liter zählen"], [["Let it run into a jug for one minute, or give one portion, and measure.", "Enter the number under More in the zone settings."], ["Lass es eine Minute in einen Messbecher laufen, oder gib eine Portion, und miss nach.", "Trage die Zahl in den Einstellungen der Zone unter Mehr ein."]], "zone:more", ["Open More", "Mehr öffnen"]],
  [["Ask the AI", "Die KI fragen"], [["Open a zone and tap Ask the AI. It reads the values and the last waterings and names one next step.", "No button? Then Home Assistant has no AI yet. Add one, for example OpenAI, Anthropic, Google or Ollama, and choose it under Settings, System, General, AI suggestions."], ["Öffne eine Zone und tippe auf KI fragen. Sie liest die Werte und die letzten Gießvorgänge und nennt einen nächsten Schritt.", "Kein Knopf da? Dann hat Home Assistant noch keine KI. Füge eine hinzu, zum Beispiel OpenAI, Anthropic, Google oder Ollama, und wähle sie unter Einstellungen, System, Allgemein, KI-Vorschläge."]], "/config/general", ["Open general settings", "Allgemeine Einstellungen öffnen"]],
];
const MEAN = [
  ["moisture", [["How much water the soil holds. The scale differs from probe to probe, so compare a probe only with itself.", "Falls slowly: normal use. Falls at once to 0: the probe came out of the soil.", "Note the value when the pot feels light, and use it as your start value."], ["Wie viel Wasser die Erde hält. Die Skala ist bei jedem Fühler anders, vergleiche ihn deshalb nur mit sich selbst.", "Sinkt langsam: normaler Verbrauch. Fällt plötzlich auf 0: Der Fühler ist aus der Erde gerutscht.", "Merke dir den Wert, wenn der Topf leicht wird, und nimm ihn als Startwert."]]],
  ["tank", [["What is left for watering.", "Empty faster than usual: a leak, or a warm week.", "Refill before the weekend, and look for wet spots if it empties overnight."], ["Was zum Gießen noch da ist.", "Schneller leer als sonst: ein Leck oder eine warme Woche.", "Fülle vor dem Wochenende auf und suche nasse Stellen, wenn er über Nacht leer wird."]]],
  ["power", [["Shows whether the pump really works.", "On but close to 0 W: unplugged, blocked, or its own protection has switched it off.", "Compare with the value of a normal watering."], ["Zeigt, ob die Pumpe wirklich arbeitet.", "An, aber fast 0 W: nicht eingesteckt, blockiert oder vom eigenen Schutz abgeschaltet.", "Vergleiche mit dem Wert beim normalen Gießen."]]],
  ["todayN", [["Portions, or waterings of a valve, since midnight, whoever started them.", "Many in one day: start value too high, too little per portion, or a probe in a dry spot.", "Water less often but more thoroughly."], ["Portionen, oder Gießvorgänge eines Ventils, seit Mitternacht, egal wer sie startete.", "Viele an einem Tag: Startwert zu hoch, Portion zu klein oder Fühler an trockener Stelle.", "Lieber seltener, dafür gründlich gießen."]]],
];
const GH = "https://github.com/DanStasiak/wasserwaechter";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const LEVELS = ["poor", "fair", "unknown", "good"];
const FAIRW = new Set(["pump_alone", "too_many", "probe_gone", "outlet_gone", "not_watered"]);
const FIELDS = {
  zone: ["name", "kind"],
  water: ["outlet", "pump", "pump_power", "pump_min_w", "tank", "tank_min", "faults"],
  soil: ["moisture", "start", "stop", "dry_hours", "min_rise", "moisture2", "wet2", "extras"],
  limits: ["minutes", "longest", "pause", "max_run", "max_day", "dry_back", "max_days"],
  more: ["flow", "light", "latest", "planting", "ai"],
};
const ENT = {
  outlet: [["button", "input_button", "switch", "valve", "input_boolean"]], pump: [["switch", "input_boolean"]], pump_power: [["sensor"], ["power"]], tank: [["sensor", "binary_sensor", "input_number"]], faults: [["binary_sensor"]],
  moisture: [["sensor", "input_number"], ["moisture", "humidity"]], moisture2: [["sensor", "input_number"], ["moisture", "humidity"]], light: [["light", "switch", "binary_sensor", "input_boolean"]], rain: [["binary_sensor", "sensor"]], weather: [["weather"]], outside: [["sensor", "input_number"], ["temperature"]], extras: [["sensor", "binary_sensor"], ["temperature", "conductivity", "illuminance", "humidity"]],
};
const UNIT = { start: "%", stop: "%", wet2: "%", min_rise: "%", minutes: "min", longest: "min", pause: "min", dry_hours: "h", max_days: "d", pump_min_w: "W", rain_mm: "mm", flow: "L", dry_back: "h", rain_hold: "h", frost: "°C", between: "min", pump_minutes: "min", pump_longest: "min" };
const RANGE = { start: [1, 99], stop: [1, 99], wet2: [1, 99], min_rise: [0, 50], minutes: [0.5, 240], longest: [1, 240], pause: [10, 1440], dry_hours: [1, 240], max_days: [0, 365], pump_min_w: [0, 5000], tank_min: [0, 100000], max_run: [1, 20], max_day: [1, 100], flow: [0, 1000], rain_mm: [0.1, 100], dry_back: [0, 240], rain_hold: [0, 240], frost: [-20, 15], between: [0, 120], pump_minutes: [1, 240], pump_longest: [1, 240] };
const DEF = { name: "", kind: "pot", outlet: "", pump: "", pump_power: "", pump_min_w: 5, moisture: "", moisture2: "", tank: "", tank_min: 10, faults: [], light: "", start: null, stop: null, wet2: null, pause: 15, max_run: 6, max_day: 8, minutes: 10, longest: 30, latest: "", dry_hours: 6, max_days: 0, min_rise: 3, flow: 0, planting: "", ai: true, dry_back: 0, extras: [] };
const HOUSE = new Set(["rain", "weather", "outside"]), LISTS = new Set(["faults", "extras"]), CHECKS = new Set(["ai", "rain_both", "winter"]);

const CSS = `:host{display:block;min-height:100%;background:var(--primary-background-color,#f3f6f8);color:var(--primary-text-color,#17232c);font:16px/1.45 var(--ha-font-family-body,system-ui,sans-serif);--good:#23875a;--fair:#c27a00;--poor:#cf3f22;--unk:#6b7884;--wat:#1f87c9;--line:var(--divider-color,#8883);--card:var(--card-background-color,#fff);--soft:var(--secondary-background-color,#e8edf0)}
:host(.own){position:fixed;inset:0;z-index:9;overflow:auto}
*{box-sizing:border-box}.wrap{max-width:1080px;margin:0 auto;padding:16px 16px 48px}
button,input,select{font:inherit;color:inherit}button{cursor:pointer}:focus-visible{outline:3px solid var(--primary-color,#03a9f4);outline-offset:2px}
h1{font-size:24px;line-height:1.15;margin:0}h2{font-size:17px;margin:0 0 10px}h3{font-size:15px;margin:14px 0 4px}p{margin:0 0 8px}.muted{opacity:.72}.sm{font-size:14px}
header{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px}header .face{width:62px;height:84px;flex:none}header .ti{flex:1;min-width:180px}header p{margin:3px 0 0;opacity:.8}
.acts{display:flex;gap:8px;flex-wrap:wrap}.btn{border:1px solid var(--line);background:none;border-radius:20px;min-height:40px;padding:6px 16px;white-space:nowrap}.btn:hover{background:var(--soft)}.btn[disabled]{opacity:.5;cursor:default}
.btn.go{background:#1a73ab;border-color:transparent;color:#fff;font-weight:600}.btn.go:hover{filter:brightness(1.1)}.btn.halt{background:#c23a1e;border-color:transparent;color:#fff;font-weight:600}.btn.icon{width:44px;padding:0;font-size:19px}.btn.menu{display:none}:host(.narrow:not(.own)) .btn.menu{display:block}
.card{background:var(--card);border-radius:16px;padding:16px;margin-top:12px}.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--card);border-left:5px solid var(--wat);border-radius:10px;padding:10px 14px;margin-bottom:12px}.bar.bad{border-color:var(--poor)}a{color:var(--primary-color,#0b7fc0)}
.todo{list-style:none;margin:0;padding:0;display:grid;gap:12px}.todo li{display:grid;grid-template-columns:14px 1fr;gap:12px}.pip{width:14px;height:14px;border-radius:50% 50% 50% 0;transform:rotate(135deg);margin-top:5px}.todo b{font-weight:600}.todo button{border:0;background:none;padding:0;text-align:left;font-weight:600;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.chip{background:var(--card);border-radius:16px;padding:5px 13px;font-size:14px}
.zones{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin-top:12px}.zone{background:var(--card);border-radius:16px;padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px;border:2px solid transparent}.zone.poor{border-color:var(--poor)}.zone.fair{border-color:var(--fair)}
.zh{display:flex;gap:10px;align-items:center}.zh button{border:0;background:none;padding:0;font-size:18px;font-weight:650;text-align:left;flex:1;min-width:0;overflow-wrap:anywhere}.badge{border-radius:12px;padding:2px 10px;font-size:13px;color:#fff;white-space:nowrap}.b-good{background:var(--good)}.b-fair{background:#a86a00}.b-poor{background:var(--poor)}.b-unknown{background:var(--unk)}
.big{font-size:30px;font-weight:700;line-height:1}.big small{font-size:15px;font-weight:400;opacity:.75;margin-left:6px}.meter{position:relative;height:12px;border-radius:6px;background:var(--soft);margin:4px 0 20px}.meter .fill{position:absolute;inset:0 auto 0 0;border-radius:6px;background:var(--wat)}.meter .mk{position:absolute;top:-3px;width:3px;height:18px;margin-left:-1px;background:var(--primary-text-color,#17232c);border-radius:2px}.meter .lb{position:absolute;top:16px;font-size:12px;opacity:.8;transform:translateX(-50%);white-space:nowrap}
.zone .foot{margin-top:auto;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.run{color:var(--wat);font-weight:600}
.cols{display:grid;gap:12px;margin-top:12px}.cols>.card{margin:0;min-width:0}@media(min-width:860px){.cols{grid-template-columns:1fr 1fr}.wide{grid-column:1/-1}}
.vals{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.val{border:0;text-align:left;border-radius:12px;padding:10px 12px;background:var(--soft);display:flex;flex-direction:column;justify-content:flex-start;width:100%}.val small{display:block;opacity:.78}.val b{font-size:21px}.val i{font-style:normal;font-size:13px;opacity:.78;display:block}button.val:hover{filter:brightness(1.06)}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:18px;overflow:hidden}.seg button{border:0;background:none;padding:6px 14px;min-height:36px}.seg [aria-pressed=true]{background:var(--soft);font-weight:600}.ch{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}.ch h2{margin:0}
svg.chart{display:block;width:100%;height:220px;touch-action:pan-y}svg.chart text{font-size:12px;fill:currentColor;opacity:.75}.tip{min-height:22px}
.log{list-style:none;margin:0;padding:0}.log .day{font-weight:600;font-size:14px;margin:12px 0 4px}.log .day:first-child{margin-top:0}.log .r{display:grid;grid-template-columns:52px 1fr auto;gap:10px;padding:7px 0;border-top:1px solid var(--line)}.log .r span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}.warnt{color:var(--poor)}
dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 14px}dd{margin:0;font-weight:600;text-align:right}
dialog{border:0;border-radius:18px;padding:0;width:min(640px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--card);color:inherit;overflow:hidden}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#000a}.dh{display:flex;align-items:center;gap:10px;padding:14px 16px 10px}.dh h2{flex:1;margin:0;font-size:19px}.db{padding:2px 16px 16px;overflow:auto}.df{display:flex;gap:8px;justify-content:flex-end;padding:12px 16px;border-top:1px solid var(--line);flex-wrap:wrap}.df .btn:first-child:not(:only-child).left{margin-right:auto}
details{border-top:1px solid var(--line)}summary{padding:12px 0;font-weight:600;cursor:pointer}details[open]{padding-bottom:12px}details ol{margin:0 0 10px;padding-left:22px}details li{margin-bottom:4px}
.fg{display:grid;gap:14px 12px;grid-template-columns:1fr 1fr}.fl{display:block;min-width:0}.fl.full{grid-column:1/-1}.fl>span{display:block;font-weight:600;font-size:14px;margin-bottom:4px}.fl small{display:block;opacity:.75;margin-top:4px}.fl small.rd{opacity:1;color:var(--wat)}.fl small.bad{opacity:1;color:var(--poor)}.in{width:100%;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--primary-background-color,#fff);padding:8px 10px}.fl>.un,.un{display:flex;align-items:center;gap:8px}.un .in{flex:1;min-width:0}.fl .in+.in{margin-top:6px}@media(max-width:480px){.fg{grid-template-columns:1fr}}
.cb[hidden]{display:none}.cb{display:flex;gap:10px;align-items:flex-start;padding:8px 0}.cb input{width:20px;height:20px;flex:none;margin:2px 0 0}.msg{color:var(--poor);font-weight:600;flex-basis:100%}.msg.ok{color:var(--good)}.why{border-radius:12px;padding:10px 14px;background:var(--soft);margin-bottom:12px}.why ul{margin:4px 0 0;padding-left:20px}.why.hard{border-left:5px solid var(--poor)}.why.soft{border-left:5px solid var(--fair)}
.faces{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;font-size:13px;margin:4px 0 10px}.faces img{height:76px;display:block;margin:0 auto 4px}.links{display:flex;gap:6px 18px;flex-wrap:wrap;margin-top:16px}.press .only-open,.open .only-press{display:none}
.emptyb{text-align:center;padding:34px 20px}.emptyb img{height:150px}.emptyb p{max-width:52ch;margin:10px auto 18px}@media(max-width:600px){.wrap{padding:12px 12px 40px}header{gap:10px}header .face{width:48px;height:66px}h1{font-size:21px}header .acts{width:100%}}
@media(prefers-reduced-motion:no-preference){.run::before{animation:dr 1.2s infinite}}.run::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50% 50% 50% 0;transform:rotate(135deg);background:currentColor;margin-right:8px}@keyframes dr{50%{opacity:.25}}`;

class WasserwaechterPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${CSS}</style><div class="wrap" role="main"><div id="up"></div><div id="m"></div></div><dialog id="d"></dialog>`;
    this._log = []; this._hist = {}; this._ai = {}; this._range = "48"; this._shown = 12;
    const r = this.shadowRoot;
    r.addEventListener("click", (e) => this._click(e));
    r.addEventListener("input", (e) => this._input(e));
    r.addEventListener("change", (e) => this._changed(e));
    r.addEventListener("submit", (e) => { e.preventDefault(); this._submit(e.target); });
    this._d = r.getElementById("d");
    this._d.addEventListener("close", () => { this._d.innerHTML = ""; });
    this._keys = (e) => this._key(e); this._pop = () => { this._readHash(); this._render(); };
  }
  $(id) { return this.shadowRoot.getElementById(id); }
  set hass(h) { const old = this._hass; this._hass = h; if (!this._sub && this.isConnected) this._connect(); const s = this._updSig(); if (s !== this._us || !old) { this._us = s; this._upd(); } if (old && old.connected !== h.connected) this._upd(); }
  set panel(p) { this._version = p?.config?.version; }
  set narrow(n) { this.classList.toggle("narrow", !!n); }
  connectedCallback() {
    this.classList.toggle("own", new URLSearchParams(location.search).has("window")); this._readHash();
    window.addEventListener("keydown", this._keys); window.addEventListener("hashchange", this._pop); window.addEventListener("popstate", this._pop);
    this._clock = setInterval(() => this._render(), 30000); if (this._hass) this._connect();
  }
  disconnectedCallback() {
    clearInterval(this._clock); window.removeEventListener("keydown", this._keys); window.removeEventListener("hashchange", this._pop); window.removeEventListener("popstate", this._pop);
    if (this._sub) this._sub.then((f) => f()).catch(() => {}); this._sub = null;
  }
  _connect() {
    this._sub = this._hass.connection.subscribeMessage((d) => { if (d.log) this._log = d.log; this._s = d; this._render(); }, { type: "wasserwaechter/subscribe" });
    this._sub.catch(() => { this._sub = null; });
  }
  _ws(kind, more) { return this._hass.callWS({ type: `wasserwaechter/${kind}`, ...more }); }
  get de() { return (this._hass?.language || "en").startsWith("de"); }
  t(k, a, b) { const v = (T[k] || CODE[k] || [k, k])[this.de ? 1 : 0]; return typeof v === "string" ? v.replace("{a}", a ?? "").replace("{b}", b ?? "") : v; }
  _err(e) { const c = e?.code; return CODE[c] ? this.t(c, String(e.message || "").slice(0, 120)) : this.t("device_error"); }
  n(v, d = 1) { return v == null ? "–" : Number(v).toLocaleString(this.de ? "de" : "en", { maximumFractionDigits: d }); }
  _readHash() { this._sel = decodeURIComponent(location.hash.slice(1)); }
  _open(id) { history.pushState(null, "", location.pathname + location.search + (id ? "#" + encodeURIComponent(id) : "")); this._sel = id; this._shown = 12; this._note = null; this._render(); this.scrollIntoView(); }
  _zone(id = this._sel) { return this._s?.zones.find((z) => z.id === id); }
  face(l) { return `<img class="face" src="/wasserwaechter_static/mascot/${l}.svg" alt="">`; }

  /* ---- update bar ---- */
  _newer(a, b) { const p = (v) => String(v || "").replace(/^v/, "").split(".").map(Number), q = p(a), w = p(b); for (let i = 0; i < 3; i++) if ((q[i] || 0) !== (w[i] || 0)) return (q[i] || 0) > (w[i] || 0); return false; }
  _updEnt() { return Object.values(this._hass?.states || {}).find((s) => s.entity_id.startsWith("update.") && /wasserw(ä|ae|a)chter/i.test(s.entity_id + " " + (s.attributes.title || ""))); }
  _updSig() { const s = this._updEnt(); return s ? [s.state, s.attributes.installed_version, s.attributes.latest_version, s.attributes.in_progress].join() : ""; }
  _upd() {
    let h = ""; const s = this._updEnt(), a = s?.attributes || {}, bar = (x) => `<div class="bar" role="status">${x}</div>`;
    if (this._hass?.connected === false) h = `<div class="bar bad" role="status">${esc(this.t("lost"))}</div>`;
    if (s && this._version && this._hass.user?.is_admin) {
      if (this._newer(a.installed_version, this._version)) h += bar(`<span>${esc(this.t("upRestart", a.installed_version))}</span><button class="btn" data-a="restart">${esc(this.t(this._sure ? "upSure" : "upDo"))}</button>`);
      else if (s.state === "on" && this._newer(a.latest_version, this._version)) h += this._upMsg === "fail" ? bar(esc(this.t("upFail"))) : this._upMsg || a.in_progress ? bar(esc(this.t("upBusy"))) : bar(`<span>${esc(this.t("upReady", String(a.latest_version).replace(/^v/, "")))}</span>${/^https:\/\/github\.com\//.test(a.release_url || "") ? `<a href="${esc(a.release_url)}" target="_blank" rel="noopener noreferrer">${esc(this.t("upNew"))}</a>` : ""}<button class="btn" data-a="update" data-id="${esc(s.entity_id)}">${esc(this.t("upNow"))}</button>`);
    }
    this.$("up").innerHTML = h;
  }

  /* ---- pages ---- */
  _render() {
    if (!this._s) return;
    const m = this.$("m"), act = this.shadowRoot.activeElement, key = act && m.contains(act) ? `[data-a="${act.dataset.a}"]${act.dataset.id ? `[data-id="${CSS_escape(act.dataset.id)}"]` : ""}` : "";
    const z = this._zone();
    m.innerHTML = z ? this._zonePage(z) : this._home();
    if (key) m.querySelector(key)?.focus({ preventScroll: true });
    if (z?.cfg.moisture) this._chart(z);
  }
  _worst() { const l = LEVELS.find((x) => this._s.zones.some((z) => z.level === x)) || "unknown"; return this._s.notices.length && l !== "poor" ? "fair" : l; }
  _flows() { return !!this._s.program || this._s.zones.some((z) => z.open || z.run || z.pump_on); }
  _valves() { return this._s.zones.filter((z) => !z.press && z.cfg.outlet); }
  _left(run) { return Math.max(0, Math.ceil(run.amount - (Date.now() - new Date(run.started)) / 60000)); }
  _bars() {
    const s = this._s, p = s.program, nm = (id) => this._zone(id)?.cfg.name || id, bar = (x) => `<div class="bar" role="status">${x}</div>`; let h = "";
    if (p) h += bar(`<span class="run">${esc(this.t("progress", p.at + 1, p.order.length))}: ${esc(nm(p.order[p.at]))}</span>`);
    const lp = s.last_program, sk = Object.entries((p || lp)?.skipped || {}); if (sk.length && (p || this._lpSeen !== JSON.stringify(lp))) h += bar(`<span>${esc(this.t("skipped"))}: ${sk.map(([k, c]) => `${esc(nm(k))} (${esc(this.t(c))})`).join(", ")}</span>${p ? "" : `<button class="btn" data-a="seen">${esc(this.t("close"))}</button>`}`);
    for (const x of s.pumps) if (x.run) h += bar(`<span class="run">${esc(this.t("pumpRun", x.name, this._left(x.run)))}</span>`);
    return h;
  }
  _notes() { return this._s.notices.map((n) => `<li><span class="pip b-fair"></span><div>${esc(this.t(n, this.n(this._s.low_soon)))}${this._s.can_write ? `<br><button class="btn" style="text-decoration:none;font-weight:400;border:1px solid var(--line);padding:6px 16px;margin-top:8px" data-a="winter" data-id="${n === "frost_soon" ? 1 : ""}">${esc(this.t(n === "frost_soon" ? "frost_do" : "spring_do"))}</button>` : ""}</div></li>`).join(""); }
  _head(level, title, sub, back) {
    return `<header><button class="btn icon menu" data-a="menu" aria-label="${esc(this.t("menu"))}">☰</button>${this.face(level)}<div class="ti"><h1>${esc(title)}</h1><p aria-live="polite">${esc(sub)}</p></div><div class="acts">${back ? `<button class="btn" data-a="home">← ${esc(this.t("back"))}</button>` : ""}${this._flows() && this._s.can_write ? `<button class="btn halt" data-a="stop" ${this._halting ? "disabled" : ""}>■ ${esc(this.t(this._halting ? "stopping" : "stop"))}</button>` : ""}${!back && this._s.can_write ? `<button class="btn" data-a="house">${esc(this.t("settings"))}</button>` : ""}<button class="btn" data-a="help">? ${esc(this.t("help"))}</button></div></header>${this._note ? `<div class="bar ${this._note[0] ? "bad" : ""}" role="status">${esc(this._note[1])}</div>` : ""}`;
  }
  _warns(zs, names) {
    const rows = zs.flatMap((z) => z.warnings.map((w) => [z, w])).sort((a, b) => FAIRW.has(a[1]) - FAIRW.has(b[1]));
    const notes = names ? this._notes() : "";
    if (!rows.length && !notes) return `<p class="muted" style="margin:0">${esc(this.t("nothing"))}</p>`;
    return `<ul class="todo">${notes}${rows.map(([z, w]) => { const [x, y] = WARN[w][this.de ? 1 : 0]; return `<li><span class="pip b-${FAIRW.has(w) ? "fair" : "poor"}"></span><div>${names ? `<button data-a="open" data-id="${esc(z.id)}">${esc(z.cfg.name)}</button>: ` : ""}<b>${esc(x)}.</b><br><span class="muted">${esc(y)}</span></div></li>`; }).join("")}</ul>`;
  }
  _home() {
    const s = this._s, lvl = this._worst();
    if (!s.zones.length) return this._head("neutral", "Wasserwächter", this.t("sub_unknown")) + `<div class="card emptyb"><img src="/wasserwaechter_static/mascot/good.svg" alt=""><h2>${esc(this.t("empty"))}</h2><p>${esc(this.t("emptyText"))}</p>${s.can_write ? `<button class="btn go" data-a="add">+ ${esc(this.t("add"))}</button>` : `<p class="muted">${esc(this.t("emptyRead"))}</p>`}</div>`;
    const start = new Date().setHours(0, 0, 0, 0), n = this._log.filter((r) => new Date(r.start) >= start).length, l = s.zones.reduce((a, z) => a + z.litres_today, 0), chips = [n === 1 ? this.t("wateringOne") : this.t("waterings", n)];
    if (l) chips.push(`${this.n(l)} L`); if (s.raining) chips.push(this.t("raining")); else { if (s.rained) chips.push(this.t("rainedC")); if (s.rain_mm) chips.push(this.t("rainmm", this.n(s.rain_mm))); }
    if (s.outside != null) chips.push(this.t("outsideC", this.n(s.outside))); if (s.settings.winter) chips.push(this.t("winterC"));
    const idle = s.can_write && !s.program && !s.pumps.some((x) => x.run), act = [idle && this._valves().length > 1 ? `<button class="btn ${s.settings.winter ? "" : "go"}" data-a="all">${esc(this.t("all"))}</button>` : "", idle && s.pumps.some((x) => !x.on) ? `<button class="btn" data-a="pump">${esc(this.t("pumpOnly"))}</button>` : ""].join("");
    return this._head(lvl === "good" ? "good" : lvl, "Wasserwächter", this.t("sub_" + lvl)) + this._bars() + (act ? `<div class="acts" style="margin-bottom:12px">${act}</div>` : "") + (lvl === "good" ? "" : `<section class="card"><h2>${esc(this.t("donow"))}</h2>${this._warns(s.zones, true)}</section>`) + `<div class="chips">${chips.map((c) => `<span class="chip">${esc(c)}</span>`).join("")}</div>
      <div class="zones">${s.zones.map((z) => this._card(z)).join("")}</div>${s.can_write ? `<p style="margin-top:14px"><button class="btn" data-a="add">+ ${esc(this.t("add"))}</button></p>` : ""}
      <section class="card"><h2>${esc(this.t("log"))}</h2>${this._logList(this._log, true)}</section>${this.classList.contains("own") ? "" : `<p style="margin-top:14px"><button class="btn" data-a="own">${esc(this.t("own"))}</button></p>`}`;
  }
  _badge(l) { return `<span class="badge b-${l}">${esc(this.t(l))}</span>`; }
  _meter(z) {
    const c = z.cfg, mk = (v) => (v ? `<span class="mk" style="left:${v}%"></span><span class="lb" style="left:${v}%">${this.n(v)}</span>` : "");
    return `<div class="meter" role="img" aria-label="${esc(this.t("moisture"))} ${this.n(z.moisture)} %"><span class="fill" style="width:${z.moisture ?? 0}%"></span>${mk(c.start)}${mk(c.stop)}</div>`;
  }
  _advice(z) {
    const c = z.cfg, v = z.moisture;
    if (z.warnings.length) return WARN[z.warnings[0]][this.de ? 1 : 0][0] + ".";
    if (z.rest) return this.t("adv_rest");
    if (v == null) return this.t(c.moisture ? "adv_wait" : "adv_none");
    if (c.start && v < c.start) return this.t(z.soft.includes("rain_soon") || z.soft.includes("raining") ? "adv_rain" : "adv_soon");
    const text = this.t(c.stop && v >= c.stop ? "adv_wet" : "adv_ok"); return z.dry_at ? `${text} ${this.t("dryIn", this._until(z.dry_at))}` : text;
  }
  _until(x) { const h = Math.max(1, Math.round((new Date(x) - Date.now()) / 3600000)); return h < 36 ? this.t("hours", h) : this.t("days", this.n(Math.round(h / 12) / 2)); }
  /* The dry limit of the linked planting, from the attention entity of Blattwächter (docs/FAMILY.md) */
  _line(planting) { const s = planting && Object.values(this._hass.states).find((x) => x.attributes.guardian === "blattwaechter" && x.attributes.planting === planting); return s?.attributes.water_line || null; }
  _runText(z) {
    const r = z.run; if (!r) return z.open ? this.t("running") : "";
    if (z.press) return `${this.t("running")} · ${this.t("turn", r.done)}${r.amount ? ` / ${r.amount}` : z.cfg.stop ? ` · ${this.t("upTo", this.n(z.cfg.stop))}` : ""}`;
    return `${this.t("running")} · ${this.t("leftMin", this._left(r))}`;
  }
  _amount(r) { const a = r.presses ? (r.presses === 1 ? this.t("portion1") : this.t("portions", r.presses)) : r.end ? (r.minutes < 1 ? `${Math.round((new Date(r.end) - new Date(r.start)) / 1000)} s` : `${this.n(r.minutes)} min`) : this.t("running"); return a + (r.litres ? ` · ${this.n(r.litres, 2)} L` : ""); }
  _ago(x) { const m = Math.round((Date.now() - new Date(x)) / 60000); return m < 2 ? this.t("now") : m < 90 ? this.t("mAgo", m) : m < 2880 ? this.t("hAgo", Math.round(m / 60)) : this.t("dAgo", Math.round(m / 1440)); }
  _last(z) { for (let i = this._log.length - 1; i >= 0; i--) if (this._log[i].zone === z.id) return this._log[i]; return null; }
  _card(z) {
    const run = this._runText(z), r = this._last(z);
    return `<article class="zone ${z.level}"><div class="zh"><button data-a="open" data-id="${esc(z.id)}">${esc(z.cfg.name)}</button>${this._badge(z.level)}</div>${z.cfg.moisture ? `<div class="big">${this.n(z.moisture, 0)}<small>% ${esc(this.t("moisture"))}</small></div>${this._meter(z)}` : ""}
      <div>${run ? `<span class="run">${esc(run)}</span>` : esc(this._advice(z))}</div><div class="foot"><span class="sm muted">${r ? `${esc(this.t("last"))}: ${esc(this._ago(r.end || r.start))}, ${esc(this._amount(r))}` : esc(this.t("never"))}</span>${this._s.can_write && z.cfg.outlet && !run ? `<button class="btn" data-a="water" data-id="${esc(z.id)}">${esc(this.t("waterDots"))}</button>` : ""}</div></article>`;
  }
  _logList(rows, names) {
    if (!rows.length) return `<p class="muted" style="margin:0">${esc(this.t("logEmpty"))}</p>`;
    const loc = this.de ? "de" : "en-GB", name = (id) => (id === "hose" ? this.t("pumpT") : this._zone(id)?.cfg.name || id); let day = "";
    const all = [...rows].reverse(), html = all.slice(0, this._shown).map((r) => {
      const d = new Date(r.start), k = d.toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "short" }), head = k !== day ? `<li class="day">${esc(k)}</li>` : ""; day = k;
      const bits = [this._amount(r), this.t(r.by === "manual" ? "manual" : "other")]; if (r.note) bits.push(this.t(r.note));
      const m = r.before != null && r.after != null ? `${this.n(r.before, 0)} → ${this.n(r.after, 0)} %` : "";
      return `${head}<li class="r"><span class="muted">${d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" })}</span><span>${names ? `<b>${esc(name(r.zone))}</b> · ` : ""}${esc(bits.join(" · "))}${r.result === "no_effect" ? ` · <span class="warnt">${esc(this.t("noeff"))}</span>` : !r.result && r.end && this._zone(r.zone)?.cfg.moisture ? ` · <span class="muted">${esc(this.t("pending"))}</span>` : ""}</span><span>${m}</span></li>`;
    }).join("");
    return `<ul class="log">${html}</ul>${all.length > this._shown ? `<button class="btn" style="margin-top:10px" data-a="more">${esc(this.t("more"))}</button>` : ""}`;
  }
  _zonePage(z) {
    const c = z.cfg, w = this._s.can_write, run = this._runText(z), ai = this._ai[z.id];
    const val = (e, l, v, x = "") => (e ? `<button class="val" data-a="info" data-id="${esc(e)}">` : `<div class="val">`) + `<small>${esc(l)}</small><b>${v}</b><i>${esc(x)}</i>` + (e ? "</button>" : "</div>");
    const vals = [];
    if (c.moisture) vals.push(val(c.moisture, this.t("moisture"), `${this.n(z.moisture, 0)} %`));
    if (c.moisture2) vals.push(val(c.moisture2, this.t("moisture2"), `${this.n(z.moisture2, 0)} %`));
    if (c.tank) vals.push(val(c.tank, this.t("tank"), z.tank != null ? this.n(z.tank) + esc(" " + (this._hass.states[c.tank]?.attributes.unit_of_measurement || "")) : esc(this.t(z.tank_empty ? "tankEmpty" : "tankOk")), z.tank != null && z.tank_empty ? this.t("tankEmpty") : ""));
    if (c.pump_power) vals.push(val(c.pump_power, this.t("power"), `${this.n(z.power, 0)} W`));
    vals.push(val("", this.t("todayN"), z.today + " ×", this.t("of", c.max_day))); if (c.flow) vals.push(val("", this.t("litres"), this.n(z.litres_today, 2) + " L"));
    for (const [k, d] of [["days7", z.week], ["days30", z.month]]) vals.push(val("", this.t(k), (z.press ? d.presses : d.count) + " ×", d.litres ? `${this.n(d.litres)} L` : d.minutes ? `${this.n(d.minutes, 0)} min` : ""));
    for (const e of c.extras) { const x = this._hass.states[e]; vals.push(val(e, x?.attributes.friendly_name || e, esc(x ? (this._hass.formatEntityState ? this._hass.formatEntityState(x) : x.state) : "–"))); }
    const lim = [c.start && [this.t("start"), `${this.n(c.start)} %`], c.stop && [this.t("stopAt"), `${this.n(c.stop)} %`], ...(z.press ? [[this.t("f_max_run"), c.max_run]] : [[this.t("f_minutes"), `${this.n(c.minutes)} min`], [this.t("f_longest"), `${this.n(c.longest)} min`]]), [this.t("f_max_day"), c.max_day], [this.t("f_pause"), `${this.n(c.pause)} min`], c.dry_back && [this.t("f_dry_back"), `${this.n(c.dry_back)} h`], c.latest && [this.t("f_latest"), c.latest]].filter(Boolean);
    return this._head(z.level, c.name, run || this._advice(z), true) + `<div class="acts" style="margin-bottom:4px">${w && c.outlet && !run ? `<button class="btn go" data-a="water" data-id="${esc(z.id)}">${esc(this.t("waterDots"))}</button>` : ""}${w ? `<button class="btn" data-a="edit" data-id="${esc(z.id)}">${esc(this.t("settings"))}</button>` : ""}${w && this._s.ai && c.ai ? `<button class="btn" data-a="ai" data-id="${esc(z.id)}" ${ai?.busy ? "disabled" : ""}>✨ ${esc(this.t(ai?.busy ? "aiBusy" : "askAi"))}</button>` : ""}</div>
      <div class="cols">${z.warnings.length ? `<section class="card wide"><h2>${esc(this.t("donow"))}</h2>${this._warns([z])}</section>` : ""}${z.rest ? `<section class="card wide"><h2>${esc(this.t("restT"))}</h2><p>${esc(this.t("restP"))}</p><p style="margin:0">${esc(this.t("restN"))}</p>${w ? `<p style="margin:10px 0 0"><button class="btn" data-a="edit" data-id="${esc(z.id)}">${esc(this.t("settings"))}</button></p>` : ""}</section>` : ""}${ai && !ai.busy ? `<section class="card wide" aria-live="polite"><h2>${esc(this.t("askAi"))}</h2>${ai.fail ? `<p>${esc(ai.fail)}</p>` : `<p>${esc(ai.text)}</p>${ai.tip ? `<p><b>${esc(this.t("aiTip"))}:</b> ${esc(ai.tip)}</p>` : ""}<p class="muted sm" style="margin:0">${esc(this.t("aiBy"))}</p>`}</section>` : ""}
      ${c.moisture ? `<section class="card wide"><div class="ch"><h2>${esc(this.t("chart"))}</h2><div class="seg">${["48", "14"].map((r) => `<button data-a="range" data-id="${r}" aria-pressed="${r === this._range}">${esc(this.t(r === "48" ? "h48" : "d14"))}</button>`).join("")}</div></div><div id="ch" style="min-height:220px"></div><p class="sm muted tip" id="tip" style="margin:6px 0 0">${esc(this.t("drops"))}</p></section>` : ""}
      <section class="card"><h2>${esc(this.t("readings"))}</h2><div class="vals">${vals.join("")}</div></section><section class="card"><h2>${esc(this.t("limits"))}</h2><dl>${lim.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>${this._line(c.planting) && this._line(c.planting) !== c.start ? `<p class="sm muted" style="margin:10px 0 0">${esc(this.t("lineDiff", this.n(this._line(c.planting))))}</p>` : ""}</section>
      <section class="card wide"><h2>${esc(this.t("log"))}</h2>${this._logList(this._log.filter((r) => r.zone === z.id))}</section></div>`;
  }

  /* ---- chart ---- */
  async _chart(z) {
    const id = z.cfg.moisture, key = id + this._range, h = this._hist[key];
    if (h) this._draw(z, h.pts); else this.$("ch").innerHTML = `<p class="muted">${esc(this.t("loading"))}</p>`;
    if (this._hbusy === key || (h && Date.now() - h.at < 120000)) return;
    this._hbusy = key; let pts = [];
    const start = new Date(Date.now() - (this._range === "48" ? 48 : 336) * 3600000).toISOString();
    try {
      if (this._range === "14") pts = ((await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: [id], period: "hour", types: ["mean"] }))[id] || []).map((r) => [r.start, r.mean]);
      if (!pts.length) pts = ((await this._hass.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false }))[id] || []).map((r) => [(r.lu ?? r.lc) * 1000, parseFloat(r.s)]);
    } catch (e) { pts = []; }
    this._hbusy = ""; this._hist[key] = { at: Date.now(), pts: pts.map((p) => (p[1] > 0 && p[1] < 100 ? p : [p[0], null])) };
    const now = this._zone(); if (now?.cfg.moisture === id) this._draw(now, this._hist[key].pts);
  }
  _draw(z, pts) {
    const el = this.$("ch"); if (!el) return; const c = z.cfg, vals = pts.map((p) => p[1]).filter((v) => v != null);
    if (!vals.length) { el.innerHTML = `<p class="muted">${esc(this.t("nohist"))}</p>`; return; }
    const W = Math.max(280, el.clientWidth), H = 220, L = 34, B = 22, now = Date.now(), t0 = now - (this._range === "48" ? 48 : 336) * 3600000;
    const lo = Math.max(0, Math.floor((Math.min(...vals, c.start || 100) - 5) / 10) * 10), hi = Math.min(100, Math.ceil((Math.max(...vals, c.stop || 0) + 5) / 10) * 10);
    const x = (t) => L + ((t - t0) / (now - t0)) * (W - L - 6), y = (v) => 8 + ((hi - v) / (hi - lo)) * (H - B - 8);
    let d = "", pen = false; for (const [t, v] of pts) { if (v == null) { pen = false; continue; } d += `${pen ? "L" : "M"}${x(Math.max(t, t0)).toFixed(1)} ${y(v).toFixed(1)}`; pen = true; } if (pen) d += `L${x(now).toFixed(1)} ${y(vals[vals.length - 1]).toFixed(1)}`;
    const step = hi - lo > 50 ? 20 : 10, loc = this.de ? "de" : "en-GB"; let g = ""; for (let v = lo; v <= hi; v += step) g += `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".13"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    const day = new Date(t0); day.setHours(24, 0, 0, 0); const every = this._range === "48" ? 1 : W < 520 ? 3 : 2; let i = 0;
    for (; day < now; day.setDate(day.getDate() + 1), i++) if (i % every === 0 && x(+day) < W - 40) g += `<line x1="${x(+day)}" x2="${x(+day)}" y1="8" y2="${H - B}" stroke="currentColor" opacity=".13"/><text x="${x(+day) + 4}" y="${H - 6}">${esc(day.toLocaleDateString(loc, { weekday: "short", day: "numeric" }))}</text>`;
    const rows = this._log.filter((r) => r.zone === z.id && new Date(r.start) >= t0);
    el.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(this.t("chart"))}">${c.start && c.stop ? `<rect x="${L}" width="${W - L - 6}" y="${y(c.stop)}" height="${y(c.start) - y(c.stop)}" fill="var(--good)" opacity=".14"/>` : ""}${g}${rows.map((r) => `<line x1="${x(+new Date(r.start))}" x2="${x(+new Date(r.start))}" y1="8" y2="${H - B}" stroke="var(--wat)" stroke-width="2" stroke-dasharray="3 3" opacity=".8"/>`).join("")}<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><line id="cur" y1="8" y2="${H - B}" stroke="currentColor" opacity="0"/></svg>`;
    const svg = el.firstChild; svg.onpointermove = (e) => {
      const b = svg.getBoundingClientRect(), t = t0 + ((((e.clientX - b.left) * W) / b.width - L) / (W - L - 6)) * (now - t0); let p = null; for (const q of pts) if (q[1] != null && q[0] <= t) p = q; if (!p) return;
      const r = rows.find((q) => Math.abs(new Date(q.start) - t) < (now - t0) / 60), cur = svg.querySelector("#cur"); cur.setAttribute("x1", x(t)); cur.setAttribute("x2", x(t)); cur.setAttribute("opacity", ".5");
      this.$("tip").textContent = `${new Date(t).toLocaleString(loc, { weekday: "short", hour: "2-digit", minute: "2-digit" })}: ${this.n(p[1])} %${r ? ` · ${this.t("water")}: ${this._amount(r)}` : ""}`;
    };
    svg.onpointerleave = () => { svg.querySelector("#cur").setAttribute("opacity", "0"); const q = this.$("tip"); if (q) q.textContent = this.t("drops"); };
  }

  /* ---- dialogs ---- */
  _dlg(title, body, foot, form) {
    const top = `<div class="dh"><h2 id="dt">${esc(title)}</h2><button type="button" class="btn icon" data-a="close" aria-label="${esc(this.t("close"))}">✕</button></div>`;
    const x = `${top}<div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ""}`;
    this._d.innerHTML = form ? `<form data-form="${form}" novalidate style="display:contents">${x}</form>` : x;
    this._d.setAttribute("aria-labelledby", "dt"); if (!this._d.open) this._d.showModal(); this._d.querySelector(".db").scrollTop = 0;
  }
  _say(text, ok) { const f = this._d.querySelector(".df"); if (!f) return; let m = f.querySelector(".msg"); if (!m) { m = document.createElement("div"); m.setAttribute("role", "alert"); f.prepend(m); } m.className = "msg" + (ok ? " ok" : ""); m.textContent = text; }
  _reading(id) { if (!id) return ""; const s = this._hass.states[id]; if (!s) return `<small class="bad">${esc(this.t("notfound"))}</small>`; const v = s.entity_id.includes("button.") ? s.attributes.friendly_name || id : (this._hass.formatEntityState ? this._hass.formatEntityState(s) : s.state); return `<small class="rd">${esc(this.t("cur", v))}</small>`; }
  _choices(k) {
    const [doms, cls] = ENT[k], all = Object.values(this._hass.states).filter((s) => doms.includes(s.entity_id.split(".")[0])), fit = (s) => !cls || cls.includes(s.attributes.device_class) || s.entity_id.startsWith("input_number.");
    return all.sort((a, b) => fit(b) - fit(a) || a.entity_id.localeCompare(b.entity_id)).slice(0, 1500).map((s) => `<option value="${esc(s.entity_id)}">${esc(s.attributes.friendly_name || "")}</option>`).join("");
  }
  _field(k, v, cls = "") {
    const help = T["h_" + k] ? `<small>${esc(this.t("h_" + k))}</small>` : "", lab = (l = this.t("f_" + k)) => `<span>${esc(l)}</span>`;
    if (k === "kind") return `<label class="fl">${lab()}<select class="in" name="kind">${["pot", "garden"].map((o) => `<option value="${o}" ${o === v ? "selected" : ""}>${esc(this.t("k_" + o))}</option>`).join("")}</select></label>`;
    if (CHECKS.has(k)) return `<label class="cb fl full"><input type="checkbox" name="${k}" ${v ? "checked" : ""}><span style="font-weight:400;margin:0">${esc(this.t("f_" + k))}</span></label>`;
    if (k === "name") return `<label class="fl">${lab()}<input class="in" name="name" maxlength="60" value="${esc(v)}" autocomplete="off"></label>`;
    if (k === "latest") return `<label class="fl">${lab()}<input class="in" type="time" name="latest" value="${esc(v)}"></label>`;
    if (k === "planting") {
      const all = Object.values(this._hass.states).filter((s) => s.attributes.planting && "judged_on" in s.attributes); if (!all.length && !v) return "";
      return `<label class="fl full">${lab()}<select class="in" name="planting"><option value="">${esc(this.t("none"))}</option>${[...new Map([...(v ? [[v, v]] : []), ...all.map((s) => [s.attributes.planting, s.attributes.friendly_name || s.attributes.planting])])].map(([a, b]) => `<option value="${esc(a)}" ${a === v ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>${help}</label>`;
    }
    if (LISTS.has(k)) return `<div class="fl full" role="group" aria-label="${esc(this.t("f_" + k))}">${lab()}${[...v, ""].map((x) => this._ent(k, x)).join("")}${help}</div>`;
    if (ENT[k]) return `<label class="fl full">${lab()}${this._ent(k, v)}<span class="now" style="margin:0">${this._reading(v)}</span>${help}</label>`;
    const [a, b] = RANGE[k];
    const flow = k === "flow" ? `<span class="only-press">${esc(this.t("f_flow_p"))}</span><span class="only-open">${esc(this.t("f_flow_o"))}</span>` : lab();
    return `<label class="fl ${cls}">${flow}<span class="un" style="font-weight:400;margin:0"><input class="in" type="number" inputmode="decimal" name="${k}" min="${a}" max="${b}" step="${k === "max_run" || k === "max_day" ? 1 : "any"}" value="${v ?? ""}">${UNIT[k] || ""}</span>${help}</label>${k === "start" ? `<div class="fl full" id="line" hidden></div>` : ""}`;
  }
  _lineHint() {
    const f = this._d.querySelector("form"), box = this._d.querySelector("#line"); if (!box) return;
    const l = this._line(f.planting?.value), on = l && Number(f.start.value) !== l; box.hidden = !on;
    box.innerHTML = on ? `<button type="button" class="btn" data-a="line" data-id="${l}">${esc(this.t("lineTake", this.n(l)))}</button>` : "";
  }
  _ent(k, v) { return `<input class="in" name="${k}" list="l-${k}" value="${esc(v)}" placeholder="${ENT[k][0][0]}. …" autocomplete="off" spellcheck="false" autocapitalize="off" ${LISTS.has(k) ? `aria-label="${esc(this.t("f_" + k))}"` : ""}>`; }
  _zoneForm(id, sec) {
    const c = { ...DEF, ...(id ? this._zone(id).cfg : {}) }, only = { minutes: "only-open", longest: "only-open", max_run: "only-press" }; this._edit = id; this._sure2 = false;
    const lists = Object.keys(ENT).filter((k) => !HOUSE.has(k)).map((k) => `<datalist id="l-${k}">${this._choices(k)}</datalist>`).join("");
    const body = Object.entries(FIELDS).map(([s, ks], i) => `<details data-s="${s}" ${(sec ? s === sec : id ? i < 1 : i < 3) ? "open" : ""}><summary>${esc(this.t("s_" + s))}</summary><div class="fg">${ks.map((k) => this._field(k, c[k], only[k])).join("")}</div></details>`).join("");
    this._dlg(this.t(id ? "editZoneT" : "addZoneT"), body + lists, `${id ? `<button type="button" class="btn left" data-a="del">${esc(this.t("del"))}</button>` : ""}<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("save"))}</button>`, "zone");
    this._press(); this._lineHint(); if (sec) this._d.querySelector(`[data-s="${sec}"]`)?.scrollIntoView({ block: "start" }); else if (!id) this._d.querySelector("[name=name]").focus();
  }
  _press() { const f = this._d.querySelector("form"), v = f?.outlet?.value || ""; if (!f?.outlet) return; const b = /^(input_)?button\./.test(v); f.classList.toggle("press", b); f.classList.toggle("open", !b); }
  _houseForm() {
    const c = this._s.settings;
    const part = (t, ks) => `<h2 style="margin-top:20px">${esc(this.t(t))}</h2><div class="fg">${ks.map((k) => this._field(k, c[k])).join("")}</div>`;
    this._dlg(this.t("settings"), `${part("houseT", ["rain", "weather", "rain_both", "rain_mm", "rain_hold"])}${part("runT", ["between", "pump_minutes", "pump_longest"])}${part("seasonT", ["outside", "frost", "winter"])}${[...HOUSE].map((k) => `<datalist id="l-${k}">${this._choices(k)}</datalist>`).join("")}<h2 style="margin-top:22px">${esc(this.t("moveT"))}</h2><p>${esc(this.t("moveP"))}</p><div class="acts"><button type="button" class="btn" data-a="export">${esc(this.t("exp"))}</button><button type="button" class="btn" data-a="import">${esc(this.t("imp"))}</button><input type="file" id="file" accept=".json,application/json" hidden></div>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("save"))}</button>`, "house");
  }
  _waterForm(id) {
    const z = this._zone(id), c = z.cfg; this._edit = id; const list = (k, cls, title) => (z[k].length ? `<div class="why ${cls}"><b>${esc(this.t(title))}</b><ul>${z[k].map((x) => `<li>${esc(this.t(x))}</li>`).join("")}</ul></div>` : "");
    const can = !z.hard.length, target = z.press && c.stop && c.moisture;
    const amount = z.press
      ? `<label class="fl"><span>${esc(this.t("amountPort"))}</span><select class="in" name="amount">${target ? `<option value="0">${esc(this.t("target", this.n(c.stop), c.max_run))}</option>` : ""}${Array.from({ length: c.max_run }, (_, i) => `<option value="${i + 1}" ${i ? "" : "selected"}>${i + 1}</option>`).join("")}</select></label><p class="sm muted" style="margin-top:10px">${esc(this.t("safePress", this.n(c.pause)))}</p>`
      : `<label class="fl"><span>${esc(this.t("amountMin"))}</span><span class="un" style="font-weight:400;margin:0"><input class="in" type="number" inputmode="decimal" name="amount" min="0.5" max="${c.longest}" step="any" value="${c.minutes}">min</span></label><p class="sm muted" style="margin-top:10px">${esc(this.t("safeOpen", this.n(c.longest)))}</p>`;
    this._dlg(`${c.name}: ${this.t("water")}`, list("hard", "hard", "cannot") + (can ? list("soft", "soft", "careful") + amount + (c.pump && !z.press ? `<label class="cb"><input type="checkbox" name="pump" checked><span>${esc(this.t("usePump"))}</span></label>` : "") + (z.soft.length ? `<label class="cb"><input type="checkbox" name="sure"><span>${esc(this.t("sure"))}</span></label>` : "") : ""), `<button type="button" class="btn" data-a="close">${esc(this.t(can ? "cancel" : "close"))}</button>${can ? `<button class="btn go" ${z.soft.length ? "disabled" : ""}>${esc(this.t("waterNow"))}</button>` : ""}`, "water");
  }
  _allForm() {
    const zs = this._valves(), garden = zs.filter((z) => z.cfg.kind === "garden"), pre = garden.length ? garden : zs, pump = zs.some((z) => z.cfg.pump);
    this._dlg(this.t("allT"), `<p>${esc(this.t("allP", this.n(this._s.settings.between)))}</p>${zs.map((z) => { const why = [...z.hard, ...z.soft]; return `<label class="cb"><input type="checkbox" name="zones" value="${esc(z.id)}" ${pre.includes(z) && !z.hard.length ? "checked" : ""}><span><b>${esc(z.cfg.name)}</b> · ${this.n(z.cfg.minutes)} min${why.length ? `<br><small class="${z.hard.length ? "warnt" : "muted"}">${why.map((x) => esc(this.t(x))).join(" ")}</small>` : ""}</span></label>`; }).join("")}${pump ? `<label class="cb" style="border-top:1px solid var(--line)"><input type="checkbox" name="pump" checked><span>${esc(this.t("usePump"))}</span></label>` : ""}<label class="cb" id="surebox"><input type="checkbox" name="sure"><span>${esc(this.t("sure"))}</span></label>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go">${esc(this.t("waterNow"))}</button>`, "all"); this._allCheck();
  }
  _allCheck() {
    const f = this._d.querySelector("form"), on = [...f.querySelectorAll("[name=zones]:checked")].map((i) => this._zone(i.value)), soft = on.some((z) => z.soft.length), sure = f.querySelector("[name=sure]"); f.querySelector("#surebox").hidden = !soft; f.querySelector("#surebox").style.display = soft ? "" : "none"; f.querySelector(".btn.go").disabled = !on.length || (soft && !sure.checked);
  }
  _pumpForm() {
    const c = this._s.settings, ps = this._s.pumps, one = ps[0], hard = ps.length === 1 ? one.hard : [];
    this._dlg(this.t("pumpT"), `${hard.length ? `<div class="why hard"><b>${esc(this.t("cannot"))}</b><ul>${hard.map((x) => `<li>${esc(this.t(x))}</li>`).join("")}</ul></div>` : ""}${ps.length > 1 ? `<label class="fl" style="margin-bottom:12px"><span>${esc(this.t("f_pump"))}</span><select class="in" name="which">${ps.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")}</select></label>` : `<p><b>${esc(one.name)}</b></p><input type="hidden" name="which" value="${esc(one.id)}">`}<label class="fl"><span>${esc(this.t("amountMin"))}</span><span class="un" style="font-weight:400;margin:0"><input class="in" type="number" inputmode="decimal" name="amount" min="0.5" max="${c.pump_longest}" step="any" value="${c.pump_minutes}">min</span></label><p class="sm muted" style="margin-top:10px">${esc(this.t("pumpP", this.n(c.pump_longest)))}</p>`, `<button type="button" class="btn" data-a="close">${esc(this.t("cancel"))}</button><button class="btn go" ${hard.length ? "disabled" : ""}>${esc(this.t("pumpGo"))}</button>`, "pump");
  }
  _help() {
    const L = this.de ? 1 : 0, w = this._s?.can_write, z = this._zone(), ln = (u, l) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(this.t(l))}</a>`, cur = { moisture: z?.moisture != null && `${this.n(z.moisture, 0)} %`, tank: z?.tank != null && this.n(z.tank), power: z?.power != null && `${this.n(z.power, 0)} W`, todayN: z && z.today + " ×" };
    this._dlg(this.t("help"), `<div class="faces">${["good", "fair", "poor", "unknown"].map((l) => `<span><img src="/wasserwaechter_static/mascot/${l}.svg" alt="">${esc(this.t(l))}</span>`).join("")}</div><p>${esc(this.t("faceNote"))}</p>
      <h2 style="margin-top:18px">${esc(this.t("howT"))}</h2>${HOW.map((q) => `<details><summary>${esc(q[0][L])}</summary><ol>${q[1][L].map((s) => `<li>${esc(s)}</li>`).join("")}</ol>${q[2] && w ? `<button type="button" class="btn" data-a="goto" data-id="${esc(q[2])}">${esc(q[3][L])}</button>` : ""}</details>`).join("")}
      <h2 style="margin-top:22px">${esc(this.t("safeT"))}</h2><ul style="padding-left:20px;margin:0">${this.t("safeL").map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <h2 style="margin-top:22px">${esc(this.t("meanT"))}</h2>${MEAN.map(([k, x]) => `<h3>${esc(this.t(k))}${cur[k] ? ` <span class="muted" style="font-weight:400">· ${esc(this.t("cur", cur[k]))}</span>` : ""}</h3><p>${esc(x[L][0])}</p><p><b>${esc(this.t("causes"))}:</b> ${esc(x[L][1])}</p><p><b>${esc(this.t("todo"))}:</b> ${esc(x[L][2])}</p>`).join("")}
      <h2 style="margin-top:22px">${esc(this.t("warnT"))}</h2>${Object.values(WARN).map((x) => `<h3>${esc(x[L][0])}</h3><p>${esc(x[L][1])}</p>`).join("")}
      <p class="sm muted" style="margin-top:16px">${esc(this.t("keys"))}</p><p class="links">${ln(L ? GH + "/blob/main/README.de.md" : GH, "guide")}${ln(GH + "/blob/main/CHANGELOG.md", "news")}${ln(GH + "/issues", "bug")}${ln("https://buymeacoffee.com/dstasiak", "coffee")}${ln("https://paypal.biz/DanStasiak", "paypal")}</p>`);
  }
  _goto(to) {
    if (to.startsWith("/")) { this._d.close(); history.pushState(null, "", to); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); return; }
    const [a, sec] = to.split(":"); if (a === "add") this._zoneForm(null); else if (a === "house") this._houseForm(); else if (a === "all") { if (this._valves().length) this._allForm(); else this._zoneForm(null, "water"); } else if (a === "pump") { if (this._s.pumps.length) this._pumpForm(); else this._zoneForm(this._s.zones[0]?.id || null, "water"); } else { const z = this._zone() || this._s.zones[0]; if (z) this._zoneForm(z.id, sec); else this._zoneForm(null, sec); }
  }

  /* ---- actions ---- */
  _flash(bad, text) { this._note = [bad, text]; this._render(); clearTimeout(this._nt); if (!bad) this._nt = setTimeout(() => { this._note = null; this._render(); }, 9000); }
  async _click(e) {
    const b = e.target.closest("[data-a]"); if (!b) { if (e.target === this._d) this._d.close(); return; }
    const id = b.dataset.id;
    switch (b.dataset.a) {
      case "menu": this.dispatchEvent(new Event("hass-toggle-menu", { bubbles: true, composed: true })); break;
      case "open": this._open(id); break;
      case "home": this._open(""); break;
      case "own": window.open(`${location.pathname}?window${location.hash}`, "wasserwaechter", "popup,width=1180,height=900"); break;
      case "more": this._shown += 40; this._render(); break;
      case "help": this._help(); break;
      case "goto": this._goto(id); break;
      case "close": this._d.close(); break;
      case "line": this._d.querySelector("[name=start]").value = id; this._lineHint(); break;
      case "add": this._zoneForm(null); break;
      case "edit": this._zoneForm(id); break;
      case "house": this._houseForm(); break;
      case "water": this._waterForm(id); break;
      case "all": this._allForm(); break;
      case "pump": this._pumpForm(); break;
      case "seen": this._lpSeen = JSON.stringify(this._s.last_program); this._render(); break;
      case "winter": try { await this._ws("save_settings", { data: { ...this._s.settings, winter: !!id } }); } catch (x) { this._flash(true, this._err(x)); } break;
      case "range": this._range = id; this._render(); break;
      case "info": this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: id } })); break;
      case "stop": this._halting = true; this._render(); try { const r = await this._ws("stop"); this._halting = false; this._flash(r.left.length > 0, r.left.length ? this.t("left", r.left.join(", ")) : `${this.t("allClosed")} ${this.t("stopnote")}`); } catch (x) { this._halting = false; this._flash(true, this._err(x)); } break;
      case "del": if (!this._sure2) { this._sure2 = true; b.textContent = this.t("delSure"); break; } try { await this._ws("delete_zone", { zone: this._edit }); this._d.close(); this._open(""); } catch (x) { this._say(this._err(x)); } break;
      case "ai": this._ai[id] = { busy: true }; this._render(); try { this._ai[id] = await this._ws("ask_ai", { zone: id }); } catch (x) { this._ai[id] = { fail: this._err(x) }; } this._render(); break;
      case "export": try { const u = URL.createObjectURL(new Blob([JSON.stringify(await this._ws("export"), null, 1)], { type: "application/json" })), a = document.createElement("a"); a.href = u; a.download = `wasserwaechter-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } catch (x) { this._say(this._err(x)); } break;
      case "import": this.$("file").click(); break;
      case "update": this._upMsg = "busy"; this._upd(); try { await this._hass.callService("update", "install", { entity_id: id }); this._upMsg = ""; } catch (x) { this._upMsg = "fail"; } this._upd(); break;
      case "restart": if (!this._sure) { this._sure = true; this._upd(); break; } this._sure = false; this._hass.callService("homeassistant", "restart", {}); this._upd(); break;
    }
  }
  _input(e) {
    const f = e.target;
    if (f.name === "outlet") this._press();
    if (f.name === "planting" || f.name === "start") this._lineHint();
    if (this._d.querySelector("[data-form=all]") && f.type === "checkbox") { this._allCheck(); return; }
    if (f.list && !LISTS.has(f.name)) { const n = f.parentNode.querySelector(".now"); if (n) n.innerHTML = this._hass.states[f.value] ? this._reading(f.value) : ""; }
    if (LISTS.has(f.name)) { const all = [...this._d.querySelectorAll(`[name=${f.name}]`)]; if (f.value && f === all[all.length - 1] && all.length < 10) f.insertAdjacentHTML("afterend", this._ent(f.name, "")); }
    if (f.name === "sure") this._d.querySelector(".btn.go").disabled = !f.checked;
  }
  async _changed(e) {
    if (e.target.id !== "file") return; const file = e.target.files[0]; e.target.value = ""; if (!file) return;
    try { let data; try { data = JSON.parse(await file.text()); } catch (x) { throw { code: "wrong_file" }; } const r = await this._ws("import", { data }); this._d.close(); this._flash(false, this.t("impOk", r.zones, r.log)); } catch (x) { this._say(this._err(x)); }
  }
  async _submit(f) {
    const go = f.querySelector(".btn.go"), kind = f.dataset.form, num = (v) => (v === "" ? null : Number(v)); if (go.disabled) return; const data = {};
    const bad = [...f.querySelectorAll("input[type=number]")].find((i) => i.offsetParent !== null && !i.checkValidity()) || (kind === "zone" && !f.querySelector("[name=name]").value.trim() ? f.querySelector("[name=name]") : null);
    if (bad) { bad.closest("details")?.setAttribute("open", ""); bad.focus(); bad.reportValidity(); if (bad.name === "name") this._say(this.t("invalid", this.t("f_name"))); return; }
    go.disabled = true; this._note = null;
    try {
      if (kind === "water") { await this._ws("water", { zone: this._edit, amount: Number(f.querySelector("[name=amount]").value), pump: f.querySelector("[name=pump]")?.checked ?? true, sure: f.querySelector("[name=sure]")?.checked ?? false }); this._d.close(); return; }
      if (kind === "pump") { await this._ws("pump", { pump: f.querySelector("[name=which]").value, minutes: Number(f.querySelector("[name=amount]").value) }); this._d.close(); return; }
      if (kind === "all") { await this._ws("water_all", { zones: [...f.querySelectorAll("[name=zones]:checked")].map((i) => i.value), pump: f.querySelector("[name=pump]")?.checked ?? true, sure: f.querySelector("[name=sure]").checked }); this._d.close(); return; }
      for (const i of f.querySelectorAll("[name]")) { if (LISTS.has(i.name)) continue; const v = i.type === "checkbox" ? i.checked : i.type === "number" ? num(i.value) : i.value.trim(); if (v === null && !["start", "stop", "wet2"].includes(i.name)) continue; data[i.name] = v; }
      if (kind === "house") { await this._ws("save_settings", { data: { ...this._s.settings, ...data } }); this._d.close(); return; }
      for (const k of LISTS) data[k] = [...f.querySelectorAll(`[name=${k}]`)].map((i) => i.value.trim()).filter(Boolean);
      const r = await this._ws("save_zone", { zone: this._edit || null, data }); this._d.close(); this._hist = {}; if (!this._edit) this._open(r.zone);
    } catch (x) { go.disabled = false; this._say(this._err(x)); }
  }
  _key(e) {
    if (this._d.open || e.ctrlKey || e.metaKey || e.altKey || !this._s) return; const p = e.composedPath()[0]; if (/^(INPUT|SELECT|TEXTAREA)$/.test(p?.tagName || "") || p?.isContentEditable) return;
    if (e.key === "?") { e.preventDefault(); this._help(); } else if (this._zone() && e.key === "Escape") this._open("");
    else if (this._zone() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { const all = this._s.zones, i = all.findIndex((z) => z.id === this._sel); this._open(all[(i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length].id); }
  }
}
const CSS_escape = (s) => String(s).replace(/["\\]/g, "\\$&");
customElements.define("wasserwaechter-panel", WasserwaechterPanel);
