/**
 * Der Bladeburner-Motor.
 *
 * WOZU
 *
 * In BitNode 6 und 7 fuehrt der Weg zu w0r1d_d43m0n nicht ueber das
 * Hackniveau, sondern ueber 21 Black Operations: `destroyW0r1dD43m0n`
 * akzeptiert beides (Singularity.ts:1124-1176). Der Hacking-Weg ist hier
 * versperrt - WorldDaemonDifficulty 2 hebt das Ziel auf Level 6.000, waehrend
 * HackExpGain 0,25 jede Erfahrung viertelt.
 *
 * Vorbedingung ist der Beitritt zur Division, und der verlangt alle vier
 * Kampfwerte auf 100 (NetscriptFunctions/Bladeburner.ts:356). Darum kuemmert
 * sich bbtrain.js; dieses Skript wartet, bis es soweit ist.
 *
 * DIE ENTSCHEIDUNGSREGEL
 *
 * Bladeburner ist ein Spiel gegen die Ausfallwahrscheinlichkeit. Jede Aktion
 * hat eine geschaetzte Erfolgsspanne, und der Bot bekommt sie als Paar
 * [min, max] geliefert (getSuccessRange, Bladeburner.ts:142). Zwei Dinge
 * folgen daraus:
 *
 *   - Gerechnet wird mit dem MINIMUM, nie mit dem Mittelwert. Die Spanne ist
 *     Ausdruck der Unkenntnis ueber die Synthoid-Population; wer mit ihrer
 *     Mitte plant, plant mit einer Zahl, die das Spiel nie zugesagt hat.
 *   - Ist die Spanne breit, ist nicht die Aktion schlecht, sondern die
 *     Schaetzung. Dann hilft Field Analysis, nicht ein Versuch auf gut Glueck.
 *
 * Ein misslungener Vertrag kostet Rang und Zeit, eine misslungene Black Op
 * kostet zusaetzlich den Versuch selbst - deshalb steigt die geforderte
 * Sicherheit mit dem Einsatz: 0,80 fuer Vertraege, 0,85 fuer Operationen,
 * 0,99 fuer Black Ops.
 *
 * WARUM KEIN SCHLAF, SONDERN nextUpdate
 *
 * ns.bladeburner.nextUpdate() kostet 0 GB (RamCostGenerator.ts:378,
 * CycleTiming) und weckt genau dann, wenn die Division ihren Zustand
 * fortgeschrieben hat. Ein fester Schlaf waere entweder zu langsam (verpasste
 * Ticks) oder zu schnell (Leerlaufaufrufe, die je 4 GB kosten).
 *
 * @param {NS} ns
 */

import { haengeAnHome, liesVonHome, nachHome } from "lib/hostdatei.js";


// --- Die Figur-Wache (Position C.11) ---------------------------------------
//
// Es gibt genau EINE Spielfigur, und sechs Gewerke wollen sie. Ohne diesen
// Riegel gewinnt, wer zuletzt schreibt: `commitCrime` bricht einen laufenden
// Graft wortlos ab, `gymWorkout` beendet die Faktionsarbeit, und
// `startAction` raeumt beides weg. Der Kern ist der Schiedsrichter (Abschnitt
// 9a in bn4net.js); hier wird nur beantragt und nachgesehen.
import { beantrage as figBeantrage, darf as figDarf } from "lib/figurns.js";
import { PRIO as FIG_PRIO, KAMPFZIEL_STANDARD, BUILD_UP_TARGET, needsBuildUp,
  staminaRegenPerMin } from "lib/figur.js";

export async function main(ns) {
  ns.disableLog("ALL");

  const V = "Contracts", O = "Operations", B = "Black Operations", G = "General";

  // Schwellen. Siehe Kopf - je teurer der Fehlschlag, desto hoeher.
  // GEMESSEN, NICHT GERATEN (25.08.2026, 16:45, Rang 0,7 nach 15 Minuten).
  //
  // Hier stand 0,80. Das hat den Motor in eine Sackgasse gefuehrt, die von
  // aussen wie Arbeit aussah: Die Schaetzungen waren laengst scharf (Spanne
  // 0,076 bei Tracking), also griff die Field-Analysis-Regel nicht mehr -
  // aber kein einziger Vertrag kam ueber 0,80, also fiel der Motor auf
  // "Training" durch und blieb dort. Training gibt KEINEN Rang. Nach einer
  // Viertelstunde in der Division stand der Rang bei 0,7 von 3.500.
  //
  // Die gemessenen Erfolgschancen beim Eintritt:
  //   Tracking       0,628 - 0,703
  //   Retirement     0,397 - 0,445
  //   Bounty Hunter  0,318 - 0,356
  //
  // 0,80 ist fuer Vertraege die falsche Groesse. Ein misslungener Vertrag
  // kostet etwas Rang und etwas Chaos - er wirft nicht den Lauf weg wie eine
  // misslungene Black Op. Was zaehlt, ist der Erwartungswert, und der ist ab
  // etwa der Haelfte klar positiv. Dazu kommt: Vertraege geben Kampferfahrung
  // UND Rang UND Geld, Training nur Erfahrung. Ein spielbarer Vertrag schlaegt
  // Training immer.
  //
  // Fuer Operationen und Black Ops bleibt es bei den hohen Schwellen: Dort ist
  // der Fehlschlag teuer, und dort wartet man zu Recht.
  // NACHGESCHAERFT AM 25.08. UM 18:12, nachdem der Motor erneut in Training fiel.
  //
  // Gemessen in diesem Moment:
  //   Tracking       min 0,678  offen 0,4   Stufe 10  <- leergespielt
  //   Retirement     min 0,493  offen 116,6 Stufe 1
  //   Bounty Hunter  min 0,398  offen 171,8 Stufe 1
  //   Chaos 0, Overclock bereits auf Stufe 2
  //
  // Der Vorrat an Tracking war aufgebraucht (Vertraege haben endliche Zahlen und
  // wachsen nur langsam nach, Bladeburner.ts:1387-1390). Damit blieb nur
  // Retirement mit 0,493 - sieben Tausendstel unter der Schwelle. Der Motor
  // wartete also auf nichts und fuhr stattdessen Training, das keinen Rang gibt.
  //
  // 0,45 statt 0,50: Ein misslungener Vertrag kostet Zeit und ein wenig Chaos,
  // aber keinen Rang. Verglichen wird nicht mit einem besseren Vertrag, sondern
  // mit Training - und das liefert garantiert null. Bei knapp der Haelfte
  // Erfolgswahrscheinlichkeit und dem doppelten Rangertrag von Tracking
  // (rankGain 0,6 gegen 0,3) ist die Rechnung eindeutig.
  const SICHER_VERTRAG = 0.45;
  // Chaos-Aufraeumen. Die Grenze 50 ist `ChaosThreshold` aus dem Spiel
  // (`data/Constants.ts`), nicht gewaehlt; 47 ist der Ausschaltpunkt.
  const CHAOS_EIN = 50;
  const CHAOS_AUS = 47;
  // AB WANN IST CHAOS FOLGENLOS? (30.08.2026, 17:44, korrigiert 18:45)
  //
  // Chaos hat im ganzen Spiel genau eine Wirkung, und sie ist eine
  // Stufenfunktion: `getChaosSuccessFactor` gibt bei `chaos <= 50` **exakt
  // 1** zurueck und erst darueber `sqrt(1 + chaos - 50)`
  // (`Actions/Action.ts:94-103`). Unterhalb von 50 ist Chaos also
  // beweisbar folgenlos - unabhaengig von Kampfwerten, Stadt und
  // Schaetzfehler. Die Schwelle IST die Entscheidung; es braucht keine
  // zweite Messung daneben.
  //
  // Warum das hier so ausdruecklich steht: Bis 17:42 pruefte die
  // Entscheidung ueber `etwasFahrbarJetzt()` gegen SICHER_VERTRAG (0,45)
  // und fragte damit "kann ich noch irgendetwas fahren?" statt "kostet das
  // Chaos etwas?". Ergebnis, mit `bbspann.js` in derselben Stadt gemessen,
  // Chaos 46,62 -> 51,24 (Faktor 1,496 auf die Schwierigkeit):
  //
  //   Tracking       0,985-1,000 -> 0,654-0,695   Rang/min 3,242 -> 2,128
  //   Retirement     0,721-0,766 -> 0,486-0,516   Rang/min 2,959 -> 1,995
  //   Bounty Hunter  0,598-0,635 -> 0,404-0,429   Rang/min 2,810 -> 1,897
  //
  // Ein Drittel der Rangrate, und `aufraeumen` stand die ganze Zeit auf
  // `false`. Der erste Versuch um 17:44 hob die Schwelle auf 0,99 - auch
  // das war falsch, nur anders: `getSuccessRange` zieht von `min` den
  // Bevoelkerungs-Schaetzfehler ab (`Action.ts:144-166`), und der lag bei
  // 2,5 %. Tracking konnte damit hoechstens 0,9766 erreichen, die Bedingung
  // war nie erfuellbar und die ganze Schleife toter Code. Ein
  // Skeptiker-Lauf hat das um 18:35 im laufenden Spiel nachgewiesen:
  // `chaos 46,70` bei Faktor 1 - und trotzdem `fahrbar: false`.
  //
  // `etwasFahrbarJetzt()` bleibt, aber nur noch als Telemetrie mit seiner
  // urspruenglichen Bedeutung. Entschieden wird allein am Chaosstand.
  // Untergrenze der Stadtbevoelkerung, ab der Stealth Retirement als
  // Chaos-Senker abgeschaltet wird. 0,8e9 laesst `(pop/1e9)^0,7` auf 0,86
  // fallen - Raid stuende dann bei rund 0,77 statt 0,90 und bliebe fahrbar.
  const SR_POP_MIN = 0.8e9;
  // 0,70 und nicht 0,95: Die Chaos-Senkung von Stealth Retirement steht im
  // Quellcode **ausserhalb** der Erfolgspruefung (`Bladeburner.ts:846-854` -
  // nur `changePopulationByPercentage` haengt an `if (success)`,
  // `changeChaosByPercentage` nicht). Ein Fehlschlag senkt das Chaos also
  // genauso und kostet nur `rankLoss` 2 x 1,11^4 = 3,0 Rang. Der
  // Break-even gegen Diplomacy liegt damit bei p > 0,083 - alles darueber
  // ist ein Gewinn. 0,70 ist die Grenze fuer den HP-Verlust, nicht fuer den
  // Rang: Fehlschlaege kosten Leben und damit Kammerzeit.
  //
  // Gemessen 20:44 nach dem Stadtwechsel: In Chongqing steht die Spanne bei
  // 0,909 bis 1,000 - die alte 0,95er Grenze auf die UNTERgrenze hat die
  // Regel dort stillgelegt, obwohl der Erwartungswert bei 0,95 lag.
  const SR_CHANCE_MIN = 0.70;
  const SPIEL_CHAOS_AN = true;
  // RAID IST WIEDER AN (27.08.2026, 19:54) - die Ablehnung von 26.08. stand
  // auf einer Groesse, die Raid gar nicht beruehrt.
  //
  // Damals verworfen mit: "Bei Charisma 27 liegt die effektive Zyklusrate bei
  // 1,02 gegen 1,34 fuer Tracking, Gleichstand erst bei Charisma 440." Zwei
  // Dinge daran stimmen heute nicht mehr:
  //
  //  1. **Charisma ist 264, nicht 27** (Spielstand, 27.08. 19:50). Die alte
  //     Rechnung ging von einem Stand aus, der einen Monat zurueckliegt.
  //  2. **Charisma wirkt auf Raid ueberhaupt nicht.** `data/Operations.ts:120`
  //     sagt woertlich "Unaffected by Charisma", und in den `weights` steht
  //     kein charisma. Der Zusammenhang lief nur ueber die Truppkosten: Raid
  //     verbraucht Mitglieder, und Rekrutierung haengt an Charisma. Bei 264
  //     kostet ein Mann 206 Sekunden bei Erfolgschance 1,00 - das ist kein
  //     Argument mehr.
  //
  // Gemessen am 27.08. um 19:52 (`data/bbspann.json`, Sector-12):
  //
  //     Raid            80,01 Rang/min   Chance 0,919   794 Laeufe offen
  //     Bounty Hunter    8,90            Arbeitsanteil 1,00
  //     laufende Rate   18 bis 32 Rang/min ueber 45 Minuten
  //
  // Also **Faktor 2,5 bis 4,4 auf die Leitgroesse**. Der Arbeitsanteil von 1
  // heisst: 2,2 Ausdauer je Minute gegen 3,07 Regeneration - Raid laesst sich
  // durchgehend fahren, ohne Kammerpausen.
  //
  // DER PREIS, DER IN DER RECHNUNG BLEIBEN MUSS: Raid senkt die
  // Synthoid-Bevoelkerung und hebt das Chaos, beides prozentual
  // (`data/Operations.ts:119`). Die Bevoelkerung steckt in
  // `getPopulationSuccessFactor = (pop/1e9)^0,7` (`Actions/Action.ts:88-92`)
  // und wirkt damit auf JEDE Aktion ausser Black Ops - Sector-12 steht bei
  // popEst 1,109e9, also Faktor 1,075. Faellt die Bevoelkerung unter 1e9,
  // dreht der Hebel ins Minus.
  //
  // KEINE RAID-RIEGEL MEHR (22.09.2026, BAUSTELLEN "Tote Parameter"). Hier
  // standen RAID_GELD_MIN, RAID_CHAOS_MAX, RAID_CHANCE_MIN und
  // RAID_CHARISMA_MIN - gelesen hat sie seit dem Umbau auf Ertragsvergleich
  // niemand, und der Kommentar "RAID_CHAOS_MAX bleibt scharf" behauptete
  // eine Sperre, die es nicht gab. Der Preis steckt stattdessen im Ertrag:
  // CHAOS_JE_LAUF und der Bevoelkerungszuschlag (popErwartet) verlaengern
  // die bewertete Dauer, und ueber CHAOS_EIN uebernimmt das Aufraeumen.
  const RAID_AN = true;
  const RAID_VORRAT_MIN = 3;
  // Ab wieviel Gemeinden sich ein Stadtwechsel lohnt. Zehn sind rund 970 Rang
  // bei Raid-Stufe 7 - genug, um die Diplomacy-Phase zu bezahlen, die der
  // Wechsel nach sich zieht.
  // DIE SCHWELLE ZAEHLTE NUR DEN GEWINN (28.08.2026, 10:42).
  //
  // Zehn Gemeinden galten als "rund 970 Rang" und damit als genug, um einen
  // Wechsel zu bezahlen. Die Rechnung nennt aber nur die Einnahmen. Ein
  // Stadtwechsel bringt eine **ungepflegte Bevoelkerungsschaetzung** mit, und
  // die ist je Stadt gespeichert - der Motor entscheidet an `s.min`, und das
  // ist nach einem Wechsel null, unabhaengig von allem anderen.
  //
  // Was das gekostet hat, gemessen am 28.08.: Die Division stand in
  // Chongqing, alle sechs Operationen bei [0,000 - 1,000], und von 07:52
  // (erste Field Analysis) bis 09:42 (erste wieder fahrbare Aktion) vergingen
  // **110 Minuten**. Konservativ gerechnet - ohne die Zeit, die eigene Fehler
  // gekostet haben - bleiben **45 Minuten** Field Analysis. Bei der
  // Reisegeschwindigkeit von 226 Rang je Minute sind das **10.170 Rang**.
  //
  // Der Gewinn je Gemeinde: Raid hat `rankGain` 55 und `rewardFac` 1,1
  // (`data/Operations.ts:113-125`), auf Stufe 14 also 55 x 1,1^13 = **190
  // Rang**. Damit lohnt ein Wechsel erst ab **54 Gemeinden**, nicht ab zehn.
  //
  // 55 statt 10. Das schaltet die Rundreise in der Praxis fast ab - und das
  // ist die ehrliche Folgerung: Bei den zuletzt gemessenen Bestaenden (Aevum
  // 49, Ishima 42, Volhaven 17) war sie schon immer defizitaer, nur hat es
  // niemand ausgerechnet.
  const RUNDREISE_MIN_COMMS = 55;
  const STAEDTE = ["Sector-12", "Aevum", "Volhaven", "Chongqing",
    "New Tokyo", "Ishima"];
  let chaosAufraeumen = false;
  let roundTripSkip = null;   // zuletzt gemeldeter Verzicht der Rundreise, "hier>ziel"
  // UMZUG MIT AUFRAEUMEN (17.10.2026) - Begruendung bei umzugWahl.
  //
  // Uhr: SPIELZEIT aus nextUpdate (Summe der gemeldeten ms), keine Wanduhr -
  // waehle() laeuft je Spielsekunde, nicht je Aktion (Skeptiker 17.10.,
  // Befund 1: ein Zaehler je Wahl haette nach fuenf Minuten abgebrochen).
  // Der Umzug steht in data/umzug.txt, damit ein Neustart mitten im
  // Aufraeumen nicht von der groben Regel zurueckgezogen wird (Befund 3).
  let spielMs = 0;
  let umzugZiel = null;
  let umzugBisMs = 0;
  const umzugGesperrt = new Map();   // Stadt -> gesperrt bis spielMs
  const UMZUG_VORSPRUNG = 2;
  const UMZUG_MAX_AKTIONEN = 150;
  const UMZUG_SPERRE_MS = 6 * 3600e3;
  // Nur wenn die Raid-Chance hier noch Luft hat: bei 0,9 bringt der Faktor
  // 2,3 wegen der Klemme auf 1 hoechstens 11 % (Befund 2).
  const UMZUG_CHANCE_MAX = 0.6;
  // MINDESTGEMEINDEN DES UMZUGS (02.01.2027, BN7.1 im zweiten Lauf).
  //
  // Der Umzug erbte RUNDREISE_MIN_COMMS = 55, wie bis zum 28.10.2026 auch die
  // Feinwahl (FEIN_MIN_COMMS). Spielstand 31.12. 21:30: Ishima 1,38 Mrd echte
  // Bevoelkerung bei Chaos 162 mit 31 Gemeinden, der Motor sass in Volhaven
  // mit 0,21 Mrd. Raid Stufe 14 (Action.ts:169-196): dort aufgeraeumt 0,344,
  // hier 0,091 - netto 33,5 gegen 2,6 Rang je Raid, fuer rund 50 min
  // Diplomacy. Feinwahl und grobe Regel sehen Ishima nur bei wenig Chaos, der
  // Umzug wegen der 55 gar nicht. Am 02.01. stand es bei Chaos 514, 169 Laeufe
  // und damit ueber UMZUG_MAX_AKTIONEN: wer zu spaet kommt, kommt nicht mehr
  // hin. Die 150 NICHT anheben - 250 kostet im Modell bis zu 15 %.
  //
  // 20 = LOW_COMMS_HERE_MAX: ab dort traegt Raid. Darunter gilt weiter die
  // strenge Regel (LOW_COMMS_UMZUG_Q). Im Modell (tools/audit/bn7-sim/city.mjs)
  // sind 12, 20 und 30 gleich gut; in BN6, 10, 13 und 14 gibt es fast keine
  // Umzuege. Die Richtung ist belegt, die Groesse nicht: je Abschnitt liegt
  // das Modell weit neben dem echten Rang, nur in der Summe trifft es.
  //
  // UMZUG_CLEAN_LEAD: Ziele zwischen 20 und 55 Gemeinden muessen auch OHNE
  // das hiesige Chaos 1,5-fach besser sein. Springt es hier durch Unruhen auf
  // 53, saehe sonst eine gleich grosse Stadt doppelt so gut aus (Skeptiker
  // 02.01.: 150 Laeufe fuer nichts). Im Modell sind 0, 1,2, 1,5 und 2 gleich.
  const UMZUG_MIN_COMMS = 20;
  const UMZUG_CLEAN_LEAD = 1.5;
  const UMZUG_DATEI = "data/umzug.txt";
  try {
    const u = JSON.parse(liesVonHome(ns, UMZUG_DATEI) || "null");
    if (u && typeof u.ziel === "string" && u.restMs > 0) { umzugZiel = u.ziel; umzugBisMs = u.restMs; }
  } catch { /* kein Umzug offen */ }
  const umzugSchreiben = () => {
    try {
      nachHome(ns, UMZUG_DATEI, umzugZiel
        ? JSON.stringify({ ziel: umzugZiel, restMs: Math.max(0, umzugBisMs - spielMs) }) : "");
    } catch { /* nur Neustartschutz */ }
  };
  // WEICHT DER MOTOR GERADE DEM KAMPFWERTTRAINING? (22.09.2026)
  //
  // In der Anlaufphase eines V2-Knotens ueberlaesst blade.js die Figur
  // bbtrain.js, solange der Kampfwert-Tiefstand unter BBTRAIN_ZIEL
  // liegt (Zeile 3548 ff.). Dann laeuft KEINE Bladeburner-Aktion, und
  // der Rang kann nicht wachsen - er ist in dieser Zeit kein Traeger.
  //
  // Der Waechter misst ihn trotzdem und hielt den planmaessigen
  // Stillstand fuer einen Haenger: am 22.09. um 17:52 beendete Sprosse
  // 4.5 blade.js mit der Begruendung 'Traeger rang seit 90 min
  // Motorzeit nicht gewachsen', waehrend blade.json daneben
  // 'weicht bbtrain, Kampfwerte 73' meldete. Das wiederholt sich alle
  // 90 Minuten, den ganzen Anlauf lang, in jedem V2-Knoten.
  //
  // Steht die Flagge, nimmt bn4net.js statt des Rangs die Kampf-Erfahrung
  // als Traeger (name "kampfexp", Rueckfall "kampfwerte" = Tiefstand) - S2
  // misst dann weiter, nur die richtige Groesse. Sie ruht NICHT; ein Anlauf, der wirklich haengt,
  // faellt weiterhin auf.
  //
  // HIER OBEN deklariert und nicht unten bei `gewichen` (Zeile 3232):
  // meldeLage ist eine Closure ab Zeile 1382 und wird frueher gerufen,
  // als `gewichen` deklariert ist. Ein Zugriff von dort waere ein
  // ReferenceError aus der temporalen Totzone.
  let weichtTraining = false;
  // Blade WILL ins Gym (Tiefstand >= Ziel, nichts ueber Schwelle), auch wenn
  // `gymGreifen()` es gerade nicht bekommt. bn4rep laesst Faktionsarbeit neben
  // Bladeburner (Simulacrum) nur zu, solange das false ist (data/blade.json).
  let gymWunsch = false;
  // DER GRAFT ALS TRAEGER (22.09.2026, Skeptiker B4).
  //
  // Laeuft ein Graft ohne The Blade's Simulacrum, haelt der Motor still
  // (Graft-Riegel am Schleifenanfang), und bbtrain.js wartet ebenfalls.
  // Rang und Kampfwerte stehen - planmaessig. Der Waechter hielt das fuer
  // einen Haenger und beendete blade.js nach 90 min, mehrfach je Graft.
  //
  // Der Fortschritt in dieser Zeit IST das Graft: `cyclesWorked` aus
  // getCurrentWork() waechst monoton, solange es laeuft, und bleibt stehen,
  // wenn es haengt. bn4net.js nimmt es dann als Traeger (name "graft").
  // Faellt je Runde auf null und wird nur im Riegel-Zweig gesetzt - kein
  // Latch, dieselbe Regel wie bei `weichtTraining`.
  let graftFortschritt = null;
  // Welche Augmentierung gerade gegraftet wird. Gehoert zum Traegernamen:
  // folgen zwei Grafts direkt aufeinander, faellt cyclesWorked auf 0, und
  // ohne neuen Namen hielte der Waechter die 0 gegen den alten Stand.
  let graftAug = null;
  // DIE ERFAHRUNG ZAEHLT NUR, WAEHREND DIE FIGUR SELBST TRAINIERT (22.09.2026,
  // Skeptiker Runde 2, H1). Sleeves geben ihre Erfahrung an den Spieler
  // weiter (Sleeve/Work/Work.ts:17-24) - bei jedem Vertrag, jedem Verbrechen.
  // Die rohe Summe waechst deshalb auch dann, wenn bbtrain.js haengt oder
  // niemand die Figur trainiert, und S2 bliebe gruen. Gemeldet wird darum ein
  // Stand, der nur fortgeschrieben wird, solange die Figur im Gym (CLASS)
  // oder im Bladeburner-Training steht. Sonst bleibt er stehen - und S2
  // schlaegt nach 45 min an, wie es soll. Der erste Wert nach dem Start ist
  // ein Ausgangspunkt, damit der Traegername nicht zwischen kampfexp und
  // kampfwerte springt.
  let kampfExpGemeldet = null;
  // Seit wann der Motor im Gym-Zweig steht (Skeptiker Runde 2, M1). Der Rang
  // steht dort planmaessig, S2 misst die Erfahrung - ein stundenlanges
  // Gym-Fenster soll aber in /bb sichtbar sein (tools/checkin.js).
  let gymSeit = null;
  // Schwelle mit Abstand fuer den Ohne-Geld-Zweig (Skeptiker Runde 2): wer
  // unter 5 Mio selbst trainiert, gibt erst ab 10 Mio wieder frei - sonst
  // pendelt die Figur im Minutentakt zwischen blade.js und bbtrain.js.
  let armZuletzt = false;
  const kampfExpFortschreiben = (summe) => {
    if (!Number.isFinite(summe)) return kampfExpGemeldet;
    let trainiert = false;
    try { const w = ns.singularity.getCurrentWork(); trainiert = !!w && w.type === "CLASS"; }
    catch { trainiert = false; }
    if (!trainiert) {
      try {
        const a = ns.bladeburner.getCurrentAction();
        trainiert = !!a && a.type === "General" && a.name === "Training";
      } catch { /* nicht in der Division */ }
    }
    if (kampfExpGemeldet === null || trainiert) kampfExpGemeldet = Math.round(summe);
    return kampfExpGemeldet;
  };
  let chaosStand = null;
  let fahrbarStand = null;
  // Hoechster Chaosstand, der je gemessen wurde, WAEHREND etwas fahrbar war
  // und nicht aufgeraeumt wurde. Siehe den Block bei "chaosMessen" unten.
  let chaosMaxFahrbar = null;
  const chaosLage = () => {
    try { return ns.bladeburner.getCityChaos(ns.bladeburner.getCity()); }
    catch { return 0; }
  };
  // DIE MESSUNG DARF NICHT AN DER AKTIONSWAHL HAENGEN (28.08.2026, 15:45).
  //
  // `chaosStand` und `fahrbarStand` wurden bisher erst tief in `waehle()`
  // gesetzt, im Block hinter `if (SPIEL_CHAOS_AN)`. Faellt die Wahl vorher auf
  // eine Black Op, kehrt `waehle()` zurueck, bevor der Block laeuft - und die
  // beiden Felder in `data/blade.json` bleiben **null**.
  //
  // Gemessen 15:38, waehrend Operation Annihilus lief:
  // `chaos null, fahrbar null, aufraeumen false`. Seit dem Neustart um 15:25
  // war der Block kein einziges Mal erreicht worden.
  //
  // Das macht genau den Nachweis unmoeglich, auf den der offene Punkt vom
  // 13:33 wartet: "`chaos > 50` bei `fahrbar: true` und
  // `aufraeumen: false`". Je besser der Motor laeuft, desto mehr Zeit
  // verbringt er in Black Ops - und desto weniger ist zu sehen.
  //
  // Deshalb wird jetzt bei JEDEM Aufruf gemessen, vor jeder Verzweigung, und
  // zusaetzlich eine Hochwassermarke gefuehrt. Damit muss niemand mehr den
  // richtigen Augenblick treffen: Steht `chaosMax` ueber 50, ist der Fall
  // eingetreten und die Regel hat ihn richtig behandelt.
  const etwasFahrbarJetzt = () => {
    try {
      for (const n of OPERATIONEN) {
        if (offen(O, n) < 1) continue;
        // D2: exakt statt s.min, wenn eine Black Op offen ist (siehe
        // spanneGenau weiter unten) - sonst unveraendert die alte Spanne.
        if (spanneGenau(O, n).min >= SICHER_OPERATION) return true;
      }
      for (const n of VERTRAEGE) {
        if (offen(V, n) < 1) continue;
        if (spanneGenau(V, n).min >= SICHER_VERTRAG) return true;
      }
      return false;
    } catch {
      // Ohne Messung lieber die alte Regel: ein Aufraeumen zuviel ist
      // billiger als eine Stadt, in der nichts mehr geht.
      return false;
    }
  };
  const chaosMessen = () => {
    chaosStand = chaosLage();
    fahrbarStand = etwasFahrbarJetzt();
    if (!chaosAufraeumen && Number.isFinite(chaosStand)) {
      if (chaosMaxFahrbar === null || chaosStand > chaosMaxFahrbar) {
        chaosMaxFahrbar = chaosStand;
      }
    }
    return fahrbarStand;
  };
  const SICHER_OPERATION = 0.85;
  // Stufenaufbau von Assassination - siehe den Block bei "2c." weiter unten.
  const ASSASSIN_AUFBAU = true;
  const ASSASSIN_ZIEL_STUFE = 12;
  // SCHWELLE FUER BLACK OPS: 0,80 STATT 0,99 (27.08.2026, 06:56).
  //
  // 0,99 war nie gerechnet, sondern vorsichtig gesetzt. Bei 21 Black Ops mit
  // steigender Schwierigkeit heisst das aber unter Umstaenden: nie.
  //
  // Die Rechnung fuer Operation Typhoon (`data/BlackOperations.ts:10-14`:
  // baseDifficulty 2000, rankGain 50, rankLoss 10, hpLoss 100):
  //
  //   statFac  = 0,5 * (agi^0,04 + dex^0,035 + agi/1e4 + dex/1e4) = 1,234
  //              bei agi 161, dex 209 (`Actions/Action.ts:105-120`)
  //   Dauer    = 2000/10 * 0,86 (Overclock 14) / 1,234 * 1,5 = **209 s**
  //              (`getActionTimePenalty` gibt fuer Black Ops 1,5)
  //   Ertrag/min = (chance*50 - (1-chance)*10) / 3,49
  //
  // Gegen die derzeit beste Alternative - Bounty Hunter mit Zyklusrate rund
  // 2,0 - liegt der Gleichstand bei **chance 0,283**. Alles darueber ist
  // besser als weiterzufahren wie bisher.
  //
  // Trotzdem nicht 0,283, sondern 0,80. Der Grund ist der HP-Verlust: 100
  // gegen eine Hoechstgrenze um 23 heisst Krankenhaus bei JEDEM Fehlschlag,
  // und das kostet `min(Geld * 0,1, ...)` (`Hospital.ts:4-10`) - bei 3,6
  // Milliarden also 360 Millionen je Versuch. Bei 0,80 ist jeder fuenfte
  // Versuch ein Fehlschlag statt jeder dritte, der Ertrag liegt bei
  // (48-2)/3,49 = **13,2 Rang je Minute** gegen 2,0.
  //
  // Wer die Schwelle spaeter weiter senken will, hat mit 0,283 die harte
  // Untergrenze und mit dem Guthaben den Grund - nicht mit dem Bauchgefuehl.
  // Von 0,80 auf 0,40 am 27.08. um 12:49: die alte Begruendung uebersah den
  // zweiten Term der Krankenhauskosten. Rechnung in nodes/HEBEL.md.
  // BLACK OPS ERST BEI HOHER CHANCE FAHREN (27.08.2026, 21:55).
  //
  // Die Schwelle stand auf 0,40, und das war aus einer falschen Frage
  // abgeleitet: "ab wann ist ein Versuch nicht mehr verschwenderisch?"
  // Richtig ist "wann ist es billiger als die Alternative?" - und die
  // Alternative ist Raid.
  //
  // GEMESSEN 21:52 (`src/bodauer.js`), Rang 13.209:
  //
  //     Operation Ares         469 s   Chance 0,405 - 0,637
  //     Operation Archangel    703 s          0,289 - 0,455
  //     Operation Juggernaut   938 s          0,202 - 0,318
  //     Operation Red Dragon  1172 s          0,154 - 0,242
  //     Raid                    72 s   118 Rang  =  98,3 Rang/min
  //
  // Eine Black Op kostet erwartet `Dauer / p` Sekunden. Fuer Ares bei
  // p = 0,52 sind das 902 s = 15,0 Minuten fuer `rankGain` 125
  // (`data/BlackOperations.ts:152`). In derselben Zeit brachte Raid 1.475
  // Rang. **Nettokosten: 1.350 Rang.** Bei p = 0,95 waeren es 494 s und
  // damit nur 681 - **669 Rang gespart, allein bei dieser einen.**
  //
  // Fuer Red Dragon ist der Unterschied dramatisch: 5.860 s bei p = 0,20
  // gegen 1.234 s bei p = 0,95 - **7.577 Rang.**
  //
  // WARUM WARTEN NICHTS KOSTET: Der Engpass ist der Rang (400.000 fuer
  // Daedalus), nicht die Zahl der abgehakten Black Ops. Ihre 2.231,5 Rang
  // zaehlen zum selben Ziel, egal wann sie anfallen.
  //
  // ZWEIMAL KORRIGIERT. Am 04.09.2026 (Befund E.2) wurde aus 73.660 die
  // 2.231,5 - das war der Fehler, nicht die Korrektur. Am 11.09.2026 mit
  // ausfuehrbarem Code ueber BlackOperations.ts summiert (21 Eintraege):
  // **113.660 fuer alle 21, 73.660 ohne Daedalus**, rankLoss zusammen
  // 42.075. Die Black Ops sind also rund 18 % des Wegs zu 400.000, kein
  // Rundungsposten. Am Gedanken aendert das nichts: Der Rang kommt so oder
  // so, nur der Zeitpunkt haengt an der Schwelle. Und p steigt von allein:
  // `skillPoints = floor(maxRank/3)` (`Bladeburner.ts`) bei linear
  // steigenden Faehigkeitskosten (`Skill.ts:37-41`) - wer Rang sammelt,
  // sammelt Chance mit.
  //
  // Die Gesamtzeit ist `(400.000 - 73.660 x Knotenfaktor)/Raidrate
  // + Summe(Dauer_i / p_i)`.
  // Der erste Term haengt nicht davon ab, WANN die Black Ops fallen; der
  // zweite wird kleiner, je hoeher p ist. Also: so spaet wie moeglich.
  //
  // 0,90 statt 0,99, weil die letzten Prozentpunkte lange brauchen und der
  // Gewinn dort flach wird (bei p = 0,90 gegen 0,95 sind es fuer Ares 60
  // Rang).
  //
  // OFFENE FLANKE, als Baustelle eingetragen: Geht der Raid-Vorrat in allen
  // sechs Staedten zur Neige (384 Gemeinden, rund 45.000 Rang), ist Raid
  // nicht mehr die Alternative - dann gehoert die Schwelle zurueck auf 0,40.
  // Solange Raid die Alternative ist, wird gewartet (0,90). Ist der Vorrat
  // aufgebraucht, ist Warten sinnlos - dann faellt die Schwelle zurueck auf
  // die alte 0,40. Siehe `blackOpSchwelle()` weiter unten.
  // 0,90 -> 0,35 (28.08.2026, 16:00). DAS ZIEL IST NICHT MEHR RANG JE MINUTE.
  //
  // Alle bisherigen Herleitungen dieser Schwelle - 0,99, dann 0,80, dann 0,40,
  // dann 0,90 - haben denselben Ertrag maximiert: **Rang je Minute**. Das war
  // richtig, solange 12 Black Ops offen waren und jede den naechsten Rang
  // finanzierte. Offen sind noch **drei**, und hinter Daedalus ist der Knoten
  // zu Ende. Rang, der nach dem letzten Schuss anfaellt, ist wertlos. Die
  // richtige Groesse ist die **erwartete Zeit bis zum Fall der Aktion**.
  //
  // Der Fehlschlag ist dabei viel billiger als gedacht. `changeRank` vergibt
  // Skillpunkte gegen `maxRank` (`Bladeburner.ts:1283-1291`), und
  // `maxRank = Math.max(rank, maxRank)` (`:1273`) faellt **nie**. Ein
  // verlorener Rang kostet also **keinen einzigen Skillpunkt** - er verzoegert
  // nur die `reqdRank`-Freigabe fuer den naechsten Versuch. Bei 1.846 Rang je
  // Minute sind Daedalus' 10.000 rankLoss genau 5,4 Minuten.
  //
  // Die Dauer steht ebenfalls fest (`Action.ts:105-121`, mit Reaper 90,
  // Evasive 93, Overclock 90): Centurion 484 s, Vindictus 518 s, Daedalus
  // 553 s - also gut **neun Minuten**, nicht die zwei Stunden der rohen
  // Tabelle.
  //
  // Gerechnet 15:57 ueber die Chancenbahn (Daedalus 0,2296 um 15:51, gieriger
  // Ausbau von Blade's Intuition, Digital Observer, Reaper, Evasive System bei
  // 615 Skillpunkten je Minute), erwartete Zeit bis Daedalus faellt:
  //
  //     Feuern ab 0,25   57 min        Feuern ab 0,75   101 min
  //     Feuern ab 0,35   57 min        Feuern ab 0,85   113 min
  //     Feuern ab 0,45   64 min        Feuern ab 0,90   119 min   <- bisher
  //     Feuern ab 0,55   77 min        Feuern ab 1,00   130 min
  //
  // Die Kurve ist unter 0,45 flach, darueber steil. 0,35 liegt auf dem flachen
  // Stueck und laesst `einsatzSchwelle()` die Fuehrung - die rechnet je
  // Aktion `rankLoss / (rankGain + rankLoss) + 0,25` und ergibt Centurion
  // 0,50, Vindictus 0,75, Daedalus 0,45. Damit bleibt die alte, begruendete
  // Regel in Kraft; nur der pauschale Boden faellt weg.
  //
  // Gegenposten Krankenhaus: `min(Geld * 0,1, ...)` (`Hospital.ts:4-10`),
  // bei 6,4 Milliarden also 640 Millionen je Fehlschlag. Bei zwei bis drei
  // erwarteten Fehlschlaegen rund ein Viertel des Guthabens - in BitNode 6
  // (`ScriptHackMoney` 0,75) verschmerzbar und kein Traeger des Ausgangs.
  // DIE 0,35 GILT NUR IM ENDSPIEL (11.09.2026, 19:45 - Befund Operation
  // Typhoon bei 0,393 in BitNode 4, Rang 6.700 von 400.000).
  //
  // Die Herleitung von 0,35 oben rechnet mit DREI offenen Black Ops und
  // einem Knoten, der eine Stunde spaeter zu Ende ist: "Rang nach dem
  // letzten Schuss ist wertlos", die Groesse ist die Zeit bis zum Fall der
  // Aktion. Das stimmt genau dann, wenn der Rang nicht mehr der Engpass ist -
  // also wenn er die Schranke von Operation Daedalus (reqdRank 400.000,
  // eine rohe Konstante ohne Knotenfaktor - `Actions/BlackOperation.ts:40`;
  // der Faktor wirkt nur auf rankGain, `Formulas.ts:22`) schon
  // ueberschritten hat. Davor gilt die
  // Herleitung vom 27.08., 21:55 unveraendert: der Engpass ist der Rang, die
  // 2.231,5 Rang aller Black Ops zaehlen zum selben Ziel, egal wann sie
  // fallen, und p steigt mit jedem Rang von allein - **warten kostet
  // nichts, ein Fehlschlag kostet Zeit und Geld.**
  //
  // Was ein Versuch wirklich kostet (Skeptiker 11.09., gerechnet mit
  // `Actions/Action.ts:104-120`, `Bladeburner.ts:1059-1063`,
  // `Hospital.ts:4-10`, Werte vom 11.09.: agi 258, dex 339, 2.300 Rang/h,
  // 21,3 Mrd Guthaben):
  //
  //   Dauer Typhoon      204-237 s  (Overclock 14 bzw. 0)
  //   entgangener Rang   130-151    aus Operationen in derselben Zeit
  //   erwarteter Ertrag  p=0,39: 13 Rang    p=0,90: 44 Rang
  //   Schaden            hpLoss 100 x difficultyMultiplier 11,48 = 1.148 HP
  //   Krankenhaus        min(Geld*0,1, 1.148*100.000) = 115 Mio je Fehlschlag
  //                      (der Geldterm greift erst unter 1,15 Mrd Guthaben)
  //
  // Ein Black-Op-Versuch ist bei JEDER Schwelle rang-negativ - Black Ops
  // sind Tore, keine Rangquelle. Die Schwelle entscheidet nur, wie teuer das
  // Durchschreiten ist: bei 0,90 rund 30 Rang und 59 Mio je Versuch weniger
  // als bei 0,39. Das Geld ist dabei Beiwerk (0,3 % des Guthabens), der
  // Kern ist: Warten kostet nichts, weil die Chance aus Skillpunkten kommt,
  // die Skillpunkte aus maxRank (`Bladeburner.ts:1265-1290`, faellt nie),
  // und jeder Rang ohnehin Richtung 400.000 zaehlt. Fruehes Feuern kauft
  // nichts, was spaeter nicht billiger zu haben waere.
  //
  // Deshalb zwei Boeden: SICHER_BLACKOP_FRUEH = 0,90 (die Zahl vom 27.08.,
  // dort mit Ares und Red Dragon durchgerechnet: 669 und 7.577 Rang
  // gespart), solange der Rang unter der Daedalus-Schranke liegt;
  // SICHER_BLACKOP = 0,35 danach. `einsatzSchwelle()` liegt in beiden
  // Faellen darueber, wenn der Vorsprung den Verlust nicht traegt. Der
  // Raid-Vorrats-Zweig (SICHER_BLACKOP_OHNE_RAID 0,40) ist vor dem Endspiel
  // ohne Wirkung - 0,90 liegt ohnehin darueber -, er zaehlt erst danach.
  // Ist die Schranke nicht lesbar (API-Fehler, Name unbekannt), gilt
  // "frueh" - lieber warten als teuer feuern; das wird einmal gemeldet.
  //
  // Fussnote fuer andere Knoten: rankGain traegt den BladeburnerRank-Faktor,
  // rankLoss nicht (`Formulas.ts:22-25` gegen `:29-42`). In BN7/8/9 (0,6 /
  // 0,45 / 0,2) ist ein Fehlschlag relativ teurer - 0,90 ist dort eher zu
  // niedrig als zu hoch.
  const SICHER_BLACKOP = 0.35;
  const SICHER_BLACKOP_FRUEH = 0.90;
  const SICHER_BLACKOP_OHNE_RAID = 0.40;
  const DAEDALUS = "Operation Daedalus";
  // Ab wieviel Gemeinden ueber ALLE Staedte sich das Warten noch lohnt. 20
  // sind bei Stufe 9 rund 2.360 Rang - genug, um die Wartezeit auf eine
  // bessere Black-Op-Chance zu ueberbruecken.
  const RAID_VORRAT_GESAMT_MIN = 20;
  // Zielgroesse des Trupps. Sechs, weil der Bonus mit Exponent 0,05 waechst
  // und der Grenznutzen danach um Faktor drei einbricht - Rechnung im Block
  // "2b. Den Trupp auffuellen" weiter unten. 0 schaltet die Regel ab.
  //
  // SEIT 03.10.2026 ZUGLEICH DIE OBERGRENZE DER TRUPPANFRAGE: angefragt
  // werden hoechstens so viele Maenner (Bonus 7^0,05 = +10,2 %; zehn Mann
  // braechten erst +12,7 %, kosten einen Sleeve mit Charisma 1 aber rund
  // 105 statt 51 min, tools/trupp-rechnung.js).
  const TRUPP_ZIEL = 6;
  // Ab welchem Anteil des Rang-Tors die Anfrage schon gilt. 0,9: Der Trupp
  // soll stehen, wenn das Tor aufgeht. Gemessen BN2L1 03.10.: 593 Rang/h
  // (667 -> 1.260 in einer Stunde); 10 % von Typhoons 2.500 sind 250 Rang =
  // 25 min - so lange braucht ein Sleeve mit Charisma 1 fuer drei Mann
  // (Monte Carlo 20 min). Spaetere Tore sind absolut weiter, aber die Rate
  // waechst mit. Bisher (BN9L3) stand der Rang ohnehin weit ueber dem Tor,
  // als die Chance reichte (Typhoon: Rang 24.184 bei Chance 0,45) - die Grenze
  // greift also selten, schadet aber nicht.
  const TRUPP_NAHE = 0.9;
  // Ab welcher Luecke die Anfrage oeffnet: Chance ohne Trupp mal 1,2 >=
  // Schwelle (Begruendung beim Black-Op-Block, "VORLAUF").
  const TRUPP_VORLAUF = 1.2;
  // Wie viele Maenner braucht die Chance c0 OHNE Trupp, um die Schwelle s zu
  // tragen? (n+1)^0,05 >= s/c0 (Actions/Operation.ts:96-98). Reine Funktion,
  // gleichlautend in tools/trupp-rechnung.js (maennerNoetig) und dort geprueft.
  //
  // DIESE FUNKTION HAT AM 03.10.2026 DEN TAB EINGEFROREN. Die geschlossene
  // Form (s/c0)^20 - 1 ist bei Typhoon (c0 0,102, s 0,90) 8,2e18. Oberhalb
  // 2^53 aendern n-- und n++ den Wert nicht mehr (Gleitkomma), die alte
  // while-Schleife lief ohne ns-Aufruf ewig und blockierte den Hauptthread -
  // ausgeloest, sobald der Rang 90 % des Black-Op-Tors erreichte (08:33 und
  // nach jedem Neuladen binnen einer Minute; das Spiel speicherte deshalb
  // nie mehr). Jetzt: ueber MAENNER_MAX gilt "unerreichbar" (Infinity, die
  // Aufrufer klemmen ohnehin auf TRUPP_ZIEL bzw. den Pool), und beide
  // Korrekturschleifen sind auf 64 Schritte begrenzt - die geschlossene Form
  // liegt hoechstens wenige Schritte daneben.
  const maennerNoetig = (c0, s) => {
    const MAENNER_MAX = 1e6;
    if (!(c0 > 0) || !(s > 0)) return Infinity;
    if (c0 >= s) return 0;
    const roh = Math.pow(s / c0, 20) - 1;
    if (!(roh <= MAENNER_MAX)) return Infinity;
    let n = Math.max(1, Math.ceil(roh - 1e-9));
    for (let i = 0; i < 64 && n > 1 && c0 * Math.pow(n, 0.05) >= s; i++) n--;
    for (let i = 0; i < 64 && c0 * Math.pow(n + 1, 0.05) < s; i++) n++;
    return n;
  };
  // Ab dieser Spannenbreite ist die Schaetzung das Problem, nicht die Aktion.
  const SPANNE_ZU_BREIT = 0.10;
  // Ausdauer. Die Strafe ist min(1, stamina/(0,5*max)) (Bladeburner.ts:167-169)
  // und wirkt an genau einer Stelle: competence *= staminaPenalty
  // (Action.ts:176). OBERHALB VON 50 PROZENT IST SIE EXAKT 1 - jede Ausdauer
  // darueber ist wertlos.
  //
  // Bis zum 25.08.2026 stand hier 55 / 90 Prozent. Der Bot ruhte damit ab
  // einem Punkt, an dem er noch volle Leistung hatte, und ruhte dann bis zu
  // einem Wert, der ihm nichts brachte. Gemessen zwischen 19:40 und 19:59:
  // neunzehn Minuten Regenerationskammer bei unveraendertem Rang 73, waehrend
  // die Ausdauer bei 29 von 53 stand - 54,7 Prozent, Strafe 1,0, also keine.
  //
  // Jetzt: ruhen erst unter 52 Prozent, weiterarbeiten ab 60. Der schmale
  // Streifen ist Absicht - er haelt den Bot dicht ueber der Strafgrenze,
  // statt ihn eine Reserve aufbauen zu lassen, die keine Wirkung hat.
  // Ausdauer regeneriert ohnehin passiv weiter, auch waehrend der Arbeit
  // (Bladeburner.ts:1382), die Kammer verdoppelt das nur.
  // DIE RUHESPANNE WAR DOPPELT SO BREIT WIE NOETIG (26.08.2026, 07:46).
  //
  // Nach dem Krankenhaus-Hebel von 06:55 ist die Ausdauer der letzte Grund,
  // aus dem der Motor noch ruht - gemessen 33,5 Prozent der Zeit. Die Spanne
  // von 52 auf 60 Prozent sind acht Prozent der Hoechstausdauer, bei 64 also
  // gut fuenf Punkte. Die Regeneration betraegt rund 1,2 je Minute
  // (Bladeburner.ts:1317-1325), macht vier Minuten Ruhe je Zyklus.
  //
  // Die Haelfte davon ist geschenkt: Die Strafe beginnt erst UNTER 50 Prozent
  // (`min(1, stamina/(0,5*max))`, Bladeburner.ts:167-169). Alles zwischen 50
  // und 100 Prozent ist gleich gut. Eine Spanne von 51 auf 56 haelt denselben
  // Sicherheitsabstand zur Strafgrenze und halbiert die Ruhezeit.
  //
  // Erwartung: Der Kammeranteil faellt von 33,5 auf unter 25 Prozent, die
  // Rangrate steigt entsprechend um rund ein Zehntel.
  const AUSDAUER_RUHE = 0.51;
  const AUSDAUER_WEITER = 0.56;
  // Trefferpunkte. Die Kammer heilt nebenbei 2 HP je Durchlauf
  // (Bladeburner.ts:1198). Solange lange geruht wurde, geschah das von selbst;
  // bei der kurzen Ruhe oben nicht mehr. Ohne eigene Schwelle liefe der Bot
  // sonst mit sinkenden HP weiter, bis ihn ein Einsatz ins Krankenhaus bringt.
  const HP_RUHE = 0.50;
  // 0,95 WAR EINE FALLE (25.08.2026, 20:47).
  //
  // Die erste Fassung ruhte, bis die Trefferpunkte fast voll waren. Gemessen
  // um 20:46: 14 von 22, also 64 Prozent. Da jeder Vertrag neuen Schaden
  // macht, ist die 95-Prozent-Marke im laufenden Betrieb kaum je erreichbar -
  // einmal in der Ruhe, blieb der Motor dort haengen, und zwar unsichtbar,
  // weil dieser Zweig keine Telemetrie schrieb.
  //
  // 0,75 ist erreichbar (die Kammer heilt 2 HP je Durchlauf) und laesst
  // trotzdem Puffer: Unter 50 Prozent wird geruht, ab 75 wieder gearbeitet.
  const HP_WEITER = 0.75;

  // Reihenfolge der Faehigkeiten.
  //
  // OVERCLOCK STAND HIER AUF PLATZ 1 UND IST DORT WERTLOS (26.08.2026, 12:20).
  //
  // Die alte Begruendung lautete: Overclock senkt die Dauer JEDER Aktion und
  // wirkt damit auf alles andere. Das stimmt, solange die ZEIT der Engpass
  // ist. Sie ist es nicht: Der Motor steht rund die Haelfte der Zeit in der
  // Regenerationskammer und wartet auf Ausdauer.
  //
  // Der Ausdauerverlust faellt JE AKTION an, nicht je Zeit
  // (`Bladeburner.ts:921`: `stamina -= BaseStaminaLoss * difficultyMultiplier`,
  // BaseStaminaLoss 0,285). Eine um ein Prozent kuerzere Aktion heisst also ein
  // Prozent mehr Aktionen je Minute UND ein Prozent mehr Verbrauch je Minute.
  // Nachgerechnet mit Verbrauch V = 2,7 und Regeneration R = 1,2 je Minute:
  //
  //     ohne Overclock   Arbeit S/1,5000   Ruhe S/1,2   Rate 0,4444 * g/T
  //     mit  Overclock   Arbeit S/1,5273   Ruhe S/1,2   Rate 0,4445 * g/T
  //
  // Der Gewinn ist ein Zehntausendstel. Overclock zahlt sich erst aus, wenn
  // die Ausdauer nicht mehr klemmt - deshalb steht es jetzt hinter dem, was
  // genau diesen Engpass hebt, und behaelt seinen Deckel bei Stufe 90.
  //
  // CYBER'S EDGE steht dafuer auf Platz 1. Es hebt `getSkillMult(Stamina)` um
  // 2 Prozent je Stufe, und der Multiplikator steckt in BEIDEN Formeln:
  // `calculateMaxStamina` (`Bladeburner.ts:1327-1343`) und
  // `calculateStaminaGainPerSecond` (`:1317-1325`). Die Ruhezeit S/R bleibt
  // damit gleich, die Arbeitszeit S/(V-R) waechst ueberproportional, weil V
  // fest bleibt und nur R steigt. Fuenf Stufen (+10 Prozent) bringen rund
  // zehn Prozent Rangrate.
  //
  // Der Deckel 5 ist Absicht: Die Kosten sind `1 + 3 * Stufe` und damit
  // quadratisch kumulativ (5 Stufen = 35 Punkte, 8 Stufen = 92), der Nutzen
  // dagegen linear. Ohne Deckel fraesse die Faehigkeit jeden weiteren Punkt.
  //
  // NACHTRAG 12:52 - OVERCLOCK GEHOERT ANS ENDE, NICHT AUF PLATZ 2.
  //
  // Gemessen ueber `data/bbspann.json`: Overclock stand auf **Stufe 14**,
  // Blade's Intuition auf **Stufe 0**. Die vierzehn Stufen haben kumulativ
  // rund 169 Punkte gekostet (`Summe(3 + 1,4*i)`, i = 0..13) - in eine
  // Faehigkeit, deren Wirkung im Ausdauer-Engpass oben mit 0,4444 gegen
  // 0,4445 beziffert ist. Auf Platz 2 haette sie sich das sofort wiedergeholt,
  // sobald Cyber's Edge am Deckel steht.
  //
  // Entscheidend ist eine andere Zahl: **Operation Typhoon, die naechste
  // Black Operation, hat eine Erfolgschance von 0,025.** Der Rang 2.500 ist
  // nur die Eintrittskarte - danach sind 21 Black Ops zu bestehen, und bei
  // zweieinhalb Prozent ist das aussichtslos. Die Erfolgschance ist die
  // eigentliche Ausgangsbedingung dieses Knotens, nicht der Rang.
  //
  // Die Chancen-Faehigkeiten wirken laut `Actions/Action.ts:184-187` auf
  // Contracts, Operations UND Black Ops. Blade's Intuition kostet in der
  // ersten Stufe **3 Punkte** und hebt die Chance jeder Aktion um 3 Prozent;
  // Overclock kostet in Stufe 15 **23 Punkte** und bewegt nichts. Damit
  // steht die Reihenfolge fest.
  // REIHENFOLGE NACH NUTZEN JE PUNKT (26.08.2026, 18:50).
  //
  // Die Kosten sind LINEAR, nicht exponentiell:
  // `(baseCost + level * costInc) * mult` (`Bladeburner/Skill.ts:37-41`). Das
  // aendert alles - eine Faehigkeit wird mit jeder Stufe nur langsam teurer,
  // und die billigen Stufe-0-Kaeufe sind konkurrenzlos.
  //
  // Gemessen 18:45 aus `data/bbspann.json`, Nutzen je Punkt bei der jeweils
  // aktuellen Stufe:
  //
  //   Faehigkeit          Stufe  Preis  Wirkung           je Punkt
  //   Short-Circuit           0      2  +5,5% Retirement     2,75
  //   Tracer                  0      2  +4%   Contracts      2,00
  //   Evasive System          0      2  +4%   dex/agi        2,00
  //   Reaper                  0      2  +2%   Kampfwerte     1,00
  //   Digital Observer        1      4  +4%   Operations     0,98
  //   Blade's Intuition      10     24  +3%   alles          0,125  <- gekauft
  //
  // Der alte Plan hatte Blade's Intuition auf Platz 2 mit `Infinity`. Es
  // frass damit jeden Punkt, waehrend sechs Faehigkeiten auf Stufe 0 standen,
  // die je Punkt das **Sechzehn- bis Zweiundzwanzigfache** liefern. Am 26.08.
  // um 18:37 lagen deshalb 21 Punkte eine Stunde lang ungenutzt herum - der
  // Motor sparte auf die teuerste Stufe im Feld.
  //
  // Die Deckel sind der Gleichstandspunkt, nicht geraten: Blade's Intuition
  // liefert bei Stufe n `3/(3+2,1n)`, Tracer bei Stufe m `4/(2+2,1m)`. Gleich
  // sind sie bei `m = (6 + 8,4n)/6,3`, fuer n=10 also **m = 14,3**. Tracer
  // gehoert damit auf Stufe 14, bevor Blade's Intuition seine elfte kauft.
  //
  // Der Aktionsmix entscheidet die Reihenfolge innerhalb der billigen: Der
  // Motor faehrt derzeit fast nur Vertraege (Tracking, Bounty Hunter,
  // Retirement), deshalb Tracer vor Short-Circuit vor den Kampfwerten.
  // Digital Observer und Cloak stehen hinten, weil Operationen und
  // Stealth-Vertraege kaum vorkommen.
  // DECKEL NUR NOCH FUER DAS, WAS NICHT SORTIERT WIRD (27.08.2026, 20:33).
  //
  // Bis hierher hatten sechs Faehigkeiten feste Deckel, obwohl vier davon in
  // `DYNAMISCH` stehen und damit ohnehin nach Nutzen je Punkt geordnet werden.
  // Ein Deckel neben einer Sortierung ist kein zweites Sicherheitsnetz - er
  // hebelt sie aus. Gemessen um 20:33 (`src/skillcheck.js`):
  //
  //     Faehigkeit         Stufe  Preis  Nutzen   Wert je Punkt
  //     Hyperdrive             7     19   0,738   0,0388  <- gedeckelt
  //     Digital Observer      15     34   1,100   0,0324     wird gekauft
  //     Evasive System        17     38   1,035   0,0272  <- gedeckelt
  //     Reaper                16     36   0,944   0,0262  <- gedeckelt
  //     Blade's Intuition     30     66   1,579   0,0239     wird gekauft
  //     Short-Circuit         30     65   1,142   0,0176  <- gedeckelt
  //
  // **Hyperdrive haette den besten Wert von allen** und stand still. Das ist
  // an einem Tag der fuenfte Fall derselben Art: 12:52 Hyperdrive, 13:19
  // Short-Circuit, 15:53 Reaper und Evasive System, 18:55 Digital Observer -
  // jedes Mal lag die bessere Option gedeckelt daneben, und jedes Mal wurde
  // der Deckel einzeln hochgesetzt. Das Muster ist der Fehler, nicht die
  // einzelne Zahl.
  //
  // Deshalb: Wer in `DYNAMISCH` steht, bekommt `Infinity`. Die Sortierung
  // entscheidet, und sie rechnet den Grenznutzen bei der aktuellen Stufe -
  // genau das, was ein Deckel grob nachbilden sollte. Deckel bleiben nur, wo
  // nicht sortiert wird:
  //
  //   Cyber's Edge  5  - wirkt ueber die Ausdauer auf den Arbeitsanteil, und
  //                      der ist bei 1,00 angekommen. Mehr bringt dort nichts.
  //   Tracer       14  - SuccessChanceContract, und Vertraege stehen bei 0,92
  //                      bis 1,00. Die Chance klemmt, der Nutzen ist null.
  //   Overclock    90  - das Maximum des Spiels; die Zahl ist keine Wahl.
  const SKILL_PLAN = [
    // Die sechs dynamischen zuerst - ihre Reihenfolge hier ist ohne Belang,
    // `faehigkeitenKaufen()` sortiert sie bei jedem Kauf neu.
    ["Hyperdrive", Infinity],
    ["Short-Circuit", Infinity],
    ["Digital Observer", Infinity],
    ["Cloak", Infinity],
    ["Reaper", Infinity],
    ["Evasive System", Infinity],
    // Ab hier statisch, mit begruendetem Deckel.
    ["Cyber's Edge", Infinity],
    ["Tracer", Infinity],   // seit 29.08. 22:20 in DYNAMISCH, dort gilt Infinity
    ["Blade's Intuition", Infinity],
    // Datamancer kam am 28.08. um 09:55 in `DYNAMISCH`, aber nicht hierher -
    // und was nicht im Plan steht, wird nie gekauft. Sein `relNutzen` haengt
    // an `fieldShare` und ist null, solange keine Field Analysis laeuft; er
    // sortiert sich also von selbst nach hinten.
    ["Datamancer", Infinity],
    ["Overclock", 90],
  ];

  const sag = (t) => ns.print(t);
  // Knotenfaktoren (02.09.2026, Zahlen-Skeptiker): BladeburnerRank skaliert
  // den Rang je Aktion (Formulas.ts:22-25), die Levelmultiplikatoren die
  // Kampfwerte. Beides ging bisher als 1 in die Rechnungen ein - in BitNode
  // 10 (0,8 / 0,4) war die Einsatzschwelle zu forsch und der Hyperdrive-
  // Nutzen um Faktor 2 zu hoch. Einmal beim Start, 4 GB.
  // Der Knoten, in dem dieses Skript laeuft - kommt in jede blade.json, damit
  // der Kern eine Datei aus dem vorigen Knoten erkennt (11.09.2026). Einmal
  // beim Start; blade.js ueberlebt keinen Knotenwechsel (exit.js killt alles).
  let knotenStempel = null;
  try { knotenStempel = ns.getResetInfo().lastNodeReset; } catch { /* egal */ }
  // DER GEMELDETE ERFAHRUNGSSTAND UEBERLEBT DEN NEUSTART (22.09.2026,
  // Skeptiker Runde 3, Befund 1). Ohne das waere nach jedem Neustart die
  // rohe Summe der neue Ausgangspunkt - samt allem, was die Sleeves in der
  // Zwischenzeit beigetragen haben. Fuer den Waechter ein Sprung nach oben
  // unter demselben Traegernamen, also Wachstum: die Sprosse, die blade.js
  // neu startet, haette S2 damit selbst wieder gruen gemacht, alle 45 min.
  // Uebernommen wird nur ein Wert aus DIESEM Knoten und von NACH dem letzten
  // Einbau (ein Einbau setzt die Erfahrung auf 0).
  try {
    if (ns.getHostname() !== "home") ns.scp("data/blade.json", ns.getHostname(), "home");
    const alt = JSON.parse(ns.read("data/blade.json") || "null");
    const ar = ns.getResetInfo().lastAugReset;
    if (alt && Number.isFinite(alt.kampfExp) && alt.nodeReset === knotenStempel
        && Number.isFinite(alt.zeit) && alt.zeit > ar) {
      kampfExpGemeldet = alt.kampfExp;
    }
  } catch { /* dann eben ein neuer Ausgangspunkt */ }
  let BN_MULT = {};
  try { BN_MULT = ns.getBitNodeMultipliers(); } catch { BN_MULT = {}; }
  const BB_RANK_MULT = Number(BN_MULT.BladeburnerRank) || 1;
  // Damit die Sparmeldung nicht bei jedem Bladeburner-Tick erneut im Log steht.
  let letzterSparziel = "";

  // --- Warten, bis der Beitritt steht --------------------------------------
  while (!ns.bladeburner.inBladeburner()) {
    sag("Noch nicht in der Division - warte (bbtrain.js trainiert).");
    // Herzschlag (02.09.2026): bn4net beendet ein Werkzeug, dessen
    // data/blade.json zu alt ist. Vor dem Beitritt schreibt meldeLage nicht -
    // deshalb hier eine Minimalfassung, damit das Warten nicht wie ein
    // Stillstand aussieht.
    try {
      // TIEFSTAND UND KNOTEN AUCH VOR DEM BEITRITT (22.09.2026, BAUSTELLEN
      // Zeile 756). Ohne `rang` fiel der Kern bisher auf das Hacking-Level
      // als Traeger zurueck - vor dem Beitritt waechst aber der Kampfwert
      // (bbtrain.js), und das Hacking-Level steht, sobald das Netz gerootet
      // ist. Mit Tiefstand und Knotenstempel nimmt bn4net.js den Kampfwert.
      let tiefWartend = null, expWartend = null;
      try {
        const pw = ns.getPlayer();
        const s = pw.skills;
        tiefWartend = Math.min(s.strength, s.defense, s.dexterity, s.agility);
        const x = pw.exp || {};
        const summe = Number(x.strength) + Number(x.defense) + Number(x.dexterity) + Number(x.agility);
        expWartend = kampfExpFortschreiben(summe);
      } catch { tiefWartend = null; }
      // AUCH VOR DEM BEITRITT KANN EIN GRAFT LAUFEN (Skeptiker B1): dann
      // haelt bbtrain.js still, und die Erfahrung steht planmaessig. Der
      // Graft-Fortschritt geht deshalb auch hier mit.
      let graftWartend = null, graftAugWartend = null;
      try {
        const w = ns.singularity.getCurrentWork();
        if (w && w.type === "GRAFTING" && Number.isFinite(w.cyclesWorked)) {
          graftWartend = w.cyclesWorked;
          graftAugWartend = typeof w.augmentation === "string" ? w.augmentation : null;
        }
      } catch { /* egal */ }
      ns.write("data/blade.json", JSON.stringify({ zeit: Date.now(), wartend: true,
        host: ns.getHostname(), tiefstand: tiefWartend, kampfExp: expWartend,
        graftFortschritt: graftWartend, graftAug: graftAugWartend,
        // Vor dem Beitritt gibt es keine Faehigkeiten: 0 und 0 ist die Wahrheit,
        // kein Ersatzwert. Ohne die Felder meldete bn4rep.js (Torrunde) "keine
        // Faehigkeitsstufen" - ein Fehlalarm in der Phase, in der eine Gang schon
        // stehen kann, die Division aber noch nicht.
        skillLevels: { reaper: 0, evasive: 0 }, skillLevelsError: null,
        nodeReset: knotenStempel }), "w");
      if (ns.getHostname() !== "home") ns.scp("data/blade.json", "home", ns.getHostname());
    } catch { /* egal */ }
    await ns.sleep(30000);
  }
  sag("In der Division. Motor laeuft.");

  const VERTRAEGE = ns.bladeburner.getContractNames();
  const OPERATIONEN = ns.bladeburner.getOperationNames();
  const SKILLS = new Set(ns.bladeburner.getSkillNames());

  // Erfolgsspanne einer Aktion als {min, max}. Das Spiel liefert ein Paar;
  // aeltere Fassungen lieferten eine einzelne Zahl - beides wird angenommen,
  // damit ein Versionswechsel den Motor nicht stillegt.
  const spanne = (typ, name) => {
    try {
      const r = ns.bladeburner.getActionEstimatedSuccessChance(typ, name);
      if (Array.isArray(r)) return { min: r[0], max: r[1] };
      return { min: r, max: r };
    } catch { return { min: 0, max: 0 }; }
  };

  const offen = (typ, name) => {
    try { return ns.bladeburner.getActionCountRemaining(typ, name); }
    catch { return 0; }
  };

  // --- Faehigkeiten kaufen -------------------------------------------------
  // Punkte liegen zu lassen ist immer falsch: Sie verfallen nicht, aber jede
  // Runde ohne den Bonus ist verloren. Gekauft wird strikt nach Plan, nicht
  // nach Preis - der billigste Kauf ist selten der wirksamste.
  // DREI FAEHIGKEITEN WERDEN DYNAMISCH SORTIERT (27.08.2026, 13:49).
  //
  // Ein fester Rang veraltet zwangslaeufig: Die Kosten steigen linear mit der
  // Stufe (`Bladeburner/Skill.ts:37-41`), der Nutzen je Stufe bleibt gleich -
  // also faellt der Nutzen je Punkt monoton, und die beste Faehigkeit wandert.
  // Am 27.08. lag deswegen zweimal eine viel bessere Option gedeckelt daneben
  // (Hyperdrive 1,451 und Short-Circuit 0,122 gegen Blade's Intuition 0,031).
  //
  // Sortiert werden NUR diese drei - die einzigen, deren Wirkung auf die
  // Black-Op-Chance gerechnet ist. Digital Observer trifft nur Operations,
  // Cloak nur Stealth, Hands of Midas nur Geld; ein blinder Vergleich ueber
  // alle zwoelf kaufte Unsinn. Der Rest des Plans behaelt seine feste Folge.
  //
  // Verglichen wird der RELATIVE Zuwachs: Die Multiplikatoren verrechnen sich
  // multiplikativ, ein Prozentpunkt auf 1,66 ist mehr wert als auf 2,65.
  // DIE ABDECKUNG GEHOERT IN DIE RECHNUNG (27.08.2026, 18:55).
  //
  // Bis hierher verglich `relNutzen` nur die Multiplikatoren. Das
  // benachteiligt Digital Observer schwer: Er stand nach einem ganzen Tag auf
  // **Stufe 1**, weil er zwar im Plan steht, aber hinter
  // `["Blade's Intuition", Infinity]` - und ein Infinity-Deckel wird nie
  // erreicht. Er kam also nie an die Reihe.
  //
  // Dabei ist er die mit Abstand billigste Chance-Faehigkeit, die auf Black
  // Ops wirkt: `BlackOperation.getActionTypeSkillSuccessBonus =
  // operationSkillSuccessBonus` (`Actions/BlackOperation.ts:69`), und das ist
  // `getSkillMult(SuccessChanceOperation)` (`Actions/Operation.ts:92-94`).
  // Er trifft damit **21 von 21** Black Ops, waehrend Short-Circuit (isKill)
  // 15 davon trifft und Cloak (isStealth) drei.
  //
  // Gerechnet auf den Stand von 18:53, Preise nach
  // `(baseCost + stufe*costInc)` (`Bladeburner/Skill.ts:37-41`):
  //
  //     Digital Observer   St. 1  Preis  4  0,962 % je Punkt  x 0,44 = 0,423
  //     Blade's Intuition  St.25  Preis 56  0,031 % je Punkt  x 1,00 = 0,031
  //     Short-Circuit      St.28  Preis 61  0,036 % je Punkt  x 0,55 = 0,020
  //
  // Faktor **13,8** gegen Blade's Intuition, **21,7** gegen Short-Circuit -
  // und das mit der vorsichtigen Abdeckung.
  //
  // Die Abdeckung ist der Anteil der Zeit, in dem die Faehigkeit ueberhaupt
  // wirkt, gemessen an der Aktionsmischung von 16:06 bis 17:17
  // (`data/aktionen.txt`, 70,6 Minuten): Operationen 43,9 Prozent, Kill-
  // Aktionen rund 55, alle Aktionen 100. Black Ops sind darin nicht enthalten -
  // sie kommen bei Digital Observer und Short-Circuit noch obendrauf, also
  // sind beide Werte eher zu niedrig als zu hoch.
  // DIE ABDECKUNG ZAEHLT JETZT BLACK OPS, NICHT MEHR DIE AKTIONSMISCHUNG
  // (28.08.2026, 14:45).
  //
  // Die alten Werte (Digital Observer 0,44, Short-Circuit 0,55, Cloak 0,2)
  // stammen aus der Aktionsmischung vom 27.08., 16:06 bis 17:17: Operationen
  // 43,9 Prozent, Kill-Aktionen rund 55. Beide Bezugsgroessen sind heute
  // falsch:
  //
  //   1. Der Motor faehrt seit 12:51 fast nur noch Assassination - eine
  //      Operation UND eine Kill-Aktion. Gemessen 13:05 bis 13:19:
  //      71,3 Prozent Assassination, Rest Diplomacy. Stealth kommt gar nicht
  //      mehr vor.
  //   2. Wichtiger: Der Engpass ist nicht mehr die Operationsrate, sondern die
  //      Black-Op-Chance (Sofort-Punkt 14:33). Rang 248.930 von 400.000 bei
  //      1.656/min - der Rang ist in unter einer Stunde da, gefallen sind aber
  //      erst 9 von 21 Black Ops.
  //
  // Fuer die zwoelf noch offenen Black Ops (Deckard bis Daedalus) steht die
  // Abdeckung in `data/BlackOperations.ts`:
  //
  //     Blade's Intuition  SuccessChanceAll         12 von 12   = 1,00
  //     Digital Observer   SuccessChanceOperation   12 von 12   = 1,00
  //     Short-Circuit      isKill                    7 von 12   = 0,58
  //     Cloak              isStealth                 2 von 12   = 0,17
  //
  // Digital Observer trifft **alle** Black Ops, weil
  // `BlackOperation.getActionTypeSkillSuccessBonus = operationSkillSuccessBonus`
  // (`Actions/BlackOperation.ts:69`) und das
  // `getSkillMult(SuccessChanceOperation)` ist (`Actions/Operation.ts:92-94`).
  // Die 0,44 waren also schon immer zu niedrig; jetzt sind sie es doppelt.
  //
  // Was die Aenderung bewirkt, mit den Preisen von 14:38:
  //
  //     Digital Observer  St.43  Preis  92   1,471 % -> **0,01599** je Punkt
  //     Short-Circuit     St.51  Preis 109   1,446 % ->   0,00773
  //     Blade's Intuition St.65  Preis 140   1,017 % ->   0,00726
  //     Cloak             St.41  Preis  47   1,690 % ->   0,00600
  //
  // Mit den alten Werten lagen alle vier zwischen 0,00703 und 0,00729 - also
  // praktisch gleichauf, und die Reihenfolge war Zufall. Jetzt fuehrt Digital
  // Observer mit **Faktor 2,1**.
  //
  // Anmerkung zur Vorsicht bei Short-Circuit und Cloak: Die drei SCHWERSTEN
  // Black Ops - Centurion, Vindictus, Daedalus - sind weder `isKill` noch
  // `isStealth`. Da der Ausgang an der schwersten haengt, waere ihre Abdeckung
  // fuer den eigentlichen Engpass sogar null. Die Zaehlung ueber alle zwoelf
  // ist die vorsichtigere Wahl und bleibt stehen.
  //
  // NACHTRAG 28.08.2026, 15:25 - DIE ZAEHLUNG UEBER ALLE OFFENEN IST FALSCH.
  //
  // Die Vorsichtsanmerkung oben ("waere fuer den eigentlichen Engpass sogar
  // null") war richtig und wurde trotzdem verworfen. Von den neun noch
  // offenen Black Ops sind die drei schwersten - Centurion 70.000,
  // Vindictus 75.000, Daedalus 80.000 (`data/BlackOperations.ts`) - weder
  // `isKill` noch `isStealth`. Short-Circuit und Cloak sind dort per
  // Konstruktion **exakt null** wert, und genau diese drei entscheiden ueber
  // den Ausgang des Knotens: `destroyW0r1dD43m0n` verlangt alle 21.
  //
  // Eine Abdeckung von 0,58 (7 von 12) beziehungsweise 0,17 (2 von 12)
  // leitet also Punkte in Faehigkeiten, die auf der Mauer nichts bewirken,
  // waehrend die vier, die dort wirken - Blade's Intuition, Digital
  // Observer, Reaper, Evasive System - warten muessen.
  //
  // Deshalb wiegt die Abdeckung jetzt nach ARBEIT, nicht nach Anzahl: je
  // offener Black Op `ln(Schwelle / Chance)` - der multiplikative Rest bis
  // zur Feuerschwelle -, und null fuer alles, was schon feuern koennte. Eine
  // Faehigkeit bekommt den Anteil der Arbeit, den sie ueberhaupt beruehrt.
  // Sobald die vorderen Black Ops bei 1,00 klemmen, faellt ihr Gewicht von
  // selbst weg und die drei schweren bestimmen das Bild - dann gehen Cloak
  // und Short-Circuit gegen null, ohne dass jemand eine Zahl nachpflegen
  // muss.
  //
  // WICHTIG - die Chance kommt aus `blackOpChance()`, nicht aus
  // `getActionEstimatedSuccessChance`. Der gemeldete Bereich ist fuer Black
  // Ops unbrauchbar: `getSuccessRange` setzt bei ihnen `est === real`, also
  // `low = high = real`, und verzerrt danach **eine** der beiden Grenzen mit
  // `r = pop / popEst` (`Actions/Action.ts:144-167`) - bei `r < 1` die
  // untere, sonst die obere. Von aussen ist nicht zu sehen, welche. Am
  // 28.08. um 15:03 meldete Shoulder of Orion "0,678 bis 1,000"; die untere
  // Grenze sah nach der wahren Zahl aus und war das Artefakt - die Aktion
  // fiel zwoelf Minuten spaeter mit gerechneter Chance 1,000.
  //
  // Die statischen Werte unten bleiben als Rueckfallebene stehen: Sie gelten,
  // solange `blackOpArbeit` noch nichts gerechnet hat (erster Durchlauf) oder
  // wenn keine offene Black Op mehr Arbeit uebrig hat.
  let blackOpArbeit = null;   // { "Short-Circuit": 0.13, "Cloak": 0.02, ... }
  // Zuletzt in `waehle()` gerechnete Black-Op-Schwelle und Endspiel-Lage -
  // fuer blade.json, damit ein Warten unter der Schwelle von aussen nicht
  // wie ein stiller Stillstand aussieht (Skeptiker 11.09.2026).
  let boSchwelleZuletzt = null;
  let boEndspielZuletzt = false;
  // Die aus erster Hand gerechneten Chancen aller noch offenen Black Ops,
  // damit sie in `data/blade.json` sichtbar werden. Warum das noetig ist,
  // steht bei "Der gemeldete Bereich ist fuer Black Ops unbrauchbar" weiter
  // unten in `blackOpChance`.
  let boChancen = null;
  // D1 (Audit 4#1, 26.09.2026): meldet nur noch, OB ein Trupp fehlen wuerde -
  // der Spieler rekrutiert selbst nicht mehr (siehe TRUPP_ZIEL-Block weiter
  // unten). Seit 03.10.2026 liest sleeve.js das Feld und setzt GENAU EINEN
  // Sleeve auf Recruitment (Sleeve.ts:505-511). Gesetzt in `waehle()` beim
  // Black-Op-Block ("TRUPPBEDARF"), dazu wie viele Maenner fehlen und wie
  // gross der Pool ist - sleeve.js rechnet damit, ob der naechste Mann lohnt.
  let truppAnfrage = false;
  let truppFehlt = 0;
  let truppPool = null;
  let truppZeit = null;
  const CHANCE_SKILLS = {
    "Blade's Intuition": { proz: 3, abdeckung: 1.0 },     // SuccessChanceAll, 12/12
    "Short-Circuit": { proz: 5.5, abdeckung: 0.58 },      // isKill, 7/12
    "Digital Observer": { proz: 4, abdeckung: 1.0 },      // SuccessChanceOperation, 12/12
    "Cloak": { proz: 5.5, abdeckung: 0.17 },              // isStealth, 2/12
    // TRACER KAM DAZU (29.08.2026, 22:20). Er stand als einziger
    // Chance-Skill nur im SKILL_PLAN mit Deckel 14, also HINTER allen
    // sortierten - und wurde deshalb nie gekauft. Die Abdeckung 1,0 ist
    // fuer diese Phase belegt: Der Sleeve kann ausschliesslich Kontrakte
    // fahren (`Bladeburner/Enums.ts:17-21`), und er liefert derzeit den
    // GESAMTEN Rang - 14,4/h ueber 2,16 h gemessen, waehrend der Spieler
    // nach dem Einbau im Gym steht. Die Skill-Multiplikatoren gelten
    // dabei auch fuer ihn: `Actions/Action.ts:170-182` zieht sie ueber
    // `inst`, die Bladeburner-Instanz des SPIELERS, nicht ueber `person`.
    "Tracer": { proz: 4, abdeckung: 1.0 },                // SuccessChanceContract
  };
  // TRACER NACH DEM, WAS DER MOTOR WIRKLICH FAEHRT (16.10.2026).
  //
  // Tracer wirkt NUR auf Vertraege (SuccessChanceContract, data/Skills.ts:
  // 38-43) - nicht auf Operationen, nicht auf Black Ops. Seine Abdeckung
  // stand fest auf 1,0, und weil er genauso viel kostet wie Digital Observer
  // (2 + 2,1n) und genauso viel verspricht (+4 %), kaufte der Motor beide
  // im Gleichschritt. BitNode 7.1, 16.10. 13:00: Tracer 14 (433 Punkte) wie
  // Digital Observer 14 (433) - waehrend die Vertragsvorraete leer waren
  // (Tracking 14, Bounty Hunter 5, Retirement 8) und der Rang fast ganz aus
  // Raid kam. Dieselben 433 Punkte haetten Digital Observer auf 20 gehoben,
  // +15 % auf jede Operation und Black Op.
  //
  // Jetzt: der zeitliche Anteil der Vertraege an der rangbringenden Arbeit
  // des Motors (Vertraege, Operationen, Black Ops - General zaehlt nicht),
  // gleitend mit 10 min Zeitkonstante in WANDZEIT (Date.now): ein Zaehlen
  // je Durchlauf waere im verdeckten Tab (ein Wecken je Minute) sechzigmal
  // traeger als im offenen. Frueh im Knoten, wenn nur Vertraege tragen,
  // geht der Anteil gegen 1 und Tracer bleibt voll gewichtet.
  //
  // Skeptiker 16.10.: (1) die Zeit wird bei JEDER Wahl nachgezogen, auch bei
  // General (Diplomacy, Kammer) - sonst ginge eine 50-min-Diplomacy als ein
  // Schritt an die naechste Aktion; dazu dt hoechstens 2 min (Schlaf,
  // Drosselung). (2) Nach einem Neustart (nicht gespeichert) beginnt der
  // Anteil bei 0,5 statt bei der ersten Stichprobe - ein einzelner Raid
  // setzt Tracer nicht sofort auf null, ein einzelner Vertrag nicht auf voll.
  // Die Sleeve-Vertraege zaehlen bewusst nicht: ein Erfolg bringt dort um
  // 1 Rang (Retirement Stufe 23 in BN7), ein Raid des Spielers 114.
  let vertragsAnteil = 0.5;
  let vertragsAnteilZeit = 0;
  const VERTRAGSANTEIL_DT_MAX_MS = 2 * 60000;
  const VERTRAGSANTEIL_TAU_MS = 10 * 60000;
  // DATAMANCER NACH DER ZEIT, DIE WIRKLICH INS SCHAETZEN GEHT (02.01.2027).
  //
  // Datamancer beschleunigt nur die Bevoelkerungsschaetzung (Bladeburner.ts
  // :806, :815, :875, :1140). Sein Gewicht hing an der breitesten ROHEN Spanne
  // - und die steht bei popEst weit ueber pop fast immer auf 0 bis 1, obwohl
  // der Motor seit D2 mit der aufgeloesten Chance entscheidet. Folge, aus den
  // Sicherungen gezaehlt: 17 bis 30 % aller Faehigkeitspunkte in der zaehen
  // Phase fast jedes Knotens (BN7.1 am 02.01.: Stufe 46, 2.346 Punkte), bei
  // 2 von rund 4.000 Fuenf-Minuten-Proben mit Field Analysis.
  //
  // Jetzt zaehlt der Zeitanteil von Field Analysis: +5 % Schaetztempo sparen
  // genau 5 % dieser Zeit. Sitzt der Motor wirklich in Field Analysis fest,
  // steigt das Gewicht von selbst; sonst ist es null. Zwei Stunden
  // Zeitkonstante, damit ein paar Minuten nach einem Einbau nicht reichen.
  // Start bei 0 statt 0,5: Faehigkeiten lassen sich nicht zurueckgeben.
  let fieldShare = 0;
  const FIELD_SHARE_TAU_MS = 2 * 3600 * 1000;
  const anteilFortschreiben = (alt, istVertrag, dtMs, tauMs, dtMaxMs) => {
    const x = istVertrag ? 1 : 0;
    const basis = Number.isFinite(alt) ? alt : 0.5;
    const a = 1 - Math.exp(-Math.max(0, Math.min(dtMs, dtMaxMs)) / tauMs);
    return basis * (1 - a) + x * a;
  };
  const relNutzen = (name) => {
    const stufe = ns.bladeburner.getSkillLevel(name);
    if (name === "Hyperdrive") {
      // +10 Prozent Erfahrung je Stufe geben ueber die Erfahrungskurve
      // `lvl = mult * (32*ln(exp+534,6) - 200)` einen festen Levelzuwachs,
      // und der wirkt mit Exponent 0,9 auf die competence.
      const a = 1 + stufe * 0.1;
      // Mit dem Levelmultiplikator des Knotens (BN10: 0,4) und des Spielers -
      // ohne ihn war der Zuwachs in BN10 mehr als doppelt so hoch angesetzt.
      let lvlMult = Number(BN_MULT.DefenseLevelMultiplier) || 1;
      try { lvlMult *= Number(ns.getPlayer().mults.defense) || 1; } catch { /* egal */ }
      const lvlPlus = lvlMult * 32 * Math.log((a + 0.1) / a);
      let basis = 1;
      try { basis = Math.max(1, ns.getPlayer().skills.defense); } catch { /* egal */ }
      return 100 * (Math.pow((basis + lvlPlus) / basis, 0.9) - 1);
    }
    if (name === "Reaper" || name === "Evasive System") {
      // SKEPTIKER-AUDIT 26.09.2026, FUND 3 (audit-2026-09-26/4-bladeburner.md#3):
      // zwei Fehler, beide hier gefixt.
      //
      // FEHLER 1 - ADDITIV STATT MULTIPLIKATIV. Diese beiden heben nicht die
      // Chance, sondern den EFFEKTIVEN Kampfwert (`data/Skills.ts:54-72`:
      // Reaper 2 % auf EffStr/EffDef/EffDex/EffAgi, Evasive System 4 % zusaetzlich
      // auf EffDex/EffAgi). Das Spiel baut daraus PRO ZIEL einen Multiplikator,
      // indem jede Faehigkeit ihren eigenen Faktor DRAUFMULTIPLIZIERT
      // (`Bladeburner.ts:774-784 updateSkillMultipliers`:
      // `skillMultipliers[name] = getSkillMult(name) * (1+basis*stufe/100)`).
      // Hier stand `b = 1 + 0,02*R + 0,04*E` (Summe). Bei R 90 / E 93 ist der
      // wahre EffDex-Faktor (1+0,02*90)*(1+0,04*93) = 2,80 x 4,72 = 13,22 gegen
      // 6,52 additiv - Faktor 2 daneben, und die Luecke waechst mit jeder Stufe.
      //
      // FEHLER 2 - DIE DAUERWIRKUNG FEHLTE GANZ. `getActionTime` teilt die
      // Basisdauer durch `statFac(effAgi, effDex)` (`Action.ts:105-122`) -
      // DIESELBE Rechenposition, ueber die Overclock per `skillFac` wirkt
      // (Zeile 119: `baseTime*skillFac/statFac`). Jede Stufe Reaper/Evasive
      // macht Aktionen also nicht nur wahrscheinlicher, sondern auch KUERZER,
      // bei Vertraegen, Operationen UND Black Ops gleichermassen.
      //
      // FIX: `comp()` baut EffStr/EffDef/EffDex/EffAgi jetzt multiplikativ ueber
      // `effFaktor()`, mit denselben Gewichten/Decays wie Operation Daedalus in
      // `BLACKOP_DATEN` (die letzte von 21 Black Ops, immer vorhanden - ein
      // fester Bezugspunkt, der nicht mit `getNextBlackOp()` hin- und
      // herspringt; hier als eigene Konstante, `BLACKOP_DATEN` selbst steckt in
      // `waehle()` und ist von hier aus nicht erreichbar). Intelligenzbonus,
      // Ausdauerstrafe, Truppbonus und die
      // Chance-Skill-/Aug-Multiplikatoren (`Action.ts:175-190`) fehlen absichtlich:
      // sie sind fuer R/E-Stufen konstant und kuerzen sich im Verhaeltnis
      // danach/jetzt exakt heraus (gegen `skillwert.js` geeicht - voller und
      // verkuerzter Bruch liefern dieselbe Ratio). NICHT ueber `blackOpChance()`
      // selbst gerechnet: die liest nur den JETZT-Stand, und dieser Fund lief
      // parallel zum Bauauftrag an der Erfolgschance.
      //
      // Der Nutzen ist die Summe aus Chance- und Zeitanteil, log-additiv wie von
      // Overclock verlangt (`ln` statt `ratio-1`, weil beides unabhaengige
      // multiplikative Faktoren derselben Rangrate sind). Die Zeitwirkung wird
      // wie bei Overclock ueber `ausdauerLuft()` gedaempft: Reaper/Evasive kuerzen
      // die Dauer ueber DIESELBE Stelle wie Overclock - bindet die Ausdauer,
      // bringt eine kuerzere Aktion keinen Rang mehr, nur schnelleren Verbrauch.
      //
      // Eichung: `tools/lib/formeln.js` (`reaperEvasiveChanceProzent`,
      // `reaperEvasiveZeitProzent`), kalibriert in `tools/test-formeln.js` gegen
      // `skillwert.js`/`zeitfaktor.js` (Stand BN6 28.08. 16:08, ERLEDIGT.md:3843):
      // Reaper 0,5630 %/Zeit 0,228 %, Evasive 0,5287 %/Zeit 0,270 % je Stufe -
      // Evasive liegt damit VOR Blade's Intuition (0,7557 %), nicht dahinter.
      const sk = ns.getPlayer().skills;
      const r = ns.bladeburner.getSkillLevel("Reaper");
      const e = ns.bladeburner.getSkillLevel("Evasive System");
      const rNeu = name === "Reaper" ? r + 1 : r;
      const eNeu = name === "Evasive System" ? e + 1 : e;
      // Baut EffStr/EffDef/EffDex/EffAgi wie `updateSkillMultipliers`: jede
      // Faehigkeit, die auf `stat` wirkt, multipliziert ihren eigenen Faktor
      // drauf (Start bei 1) - PRODUKT, nicht Summe.
      const effFaktor = (rr, ee, stat) => {
        let m = 1;
        if (stat === "strength" || stat === "defense" || stat === "dexterity" || stat === "agility") {
          m *= 1 + 0.02 * rr;
        }
        if (stat === "dexterity" || stat === "agility") m *= 1 + 0.04 * ee;
        return m;
      };
      // Operation Daedalus' Gewichte/Decays direkt hier, NICHT aus
      // `BLACKOP_DATEN` (die Tabelle steckt in `waehle()`, einer anderen
      // Funktion - `relNutzen` kommt nicht an sie heran, geprueft ueber einen
      // Mock-Lauf: "BLACKOP_DATEN is not defined"). Dieselben sieben Zahlen
      // wie dort, gegen `reference/bitburner-src/.../BlackOperations.ts`
      // erzeugt (15 von 21 Black Ops teilen dieses Muster).
      const daten = {
        weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
        decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
      };
      const comp = (rr, ee) => {
        const eff = {
          hacking: sk.hacking,
          strength: sk.strength * effFaktor(rr, ee, "strength"),
          defense: sk.defense * effFaktor(rr, ee, "defense"),
          dexterity: sk.dexterity * effFaktor(rr, ee, "dexterity"),
          agility: sk.agility * effFaktor(rr, ee, "agility"),
          intelligence: sk.intelligence,
        };
        let c = 0;
        for (const stat of Object.keys(daten.weights)) {
          if (!daten.weights[stat]) continue;
          c += daten.weights[stat] * Math.pow(Math.max(0, eff[stat] ?? 0), daten.decays[stat]);
        }
        return c;
      };
      const jetzt = comp(r, e);
      if (!(jetzt > 0)) return 0;
      const chanceProzent = 100 * (comp(rNeu, eNeu) / jetzt - 1);

      // Zeitwirkung ueber denselben statFac wie `Action.ts:112-117` (Konstanten
      // dort 0,04 / 0,035 / 1e4 / 1e4 - BitNode-unabhaengig, keine BN_MULT noetig).
      const statFac = (agi, dex) => 0.5 * (Math.pow(agi, 0.04) + Math.pow(dex, 0.035)
        + agi / 1e4 + dex / 1e4);
      const facAlt = statFac(sk.agility * effFaktor(r, e, "agility"), sk.dexterity * effFaktor(r, e, "dexterity"));
      const facNeu = statFac(sk.agility * effFaktor(rNeu, eNeu, "agility"), sk.dexterity * effFaktor(rNeu, eNeu, "dexterity"));
      const zeitProzent = facAlt > 0 ? 100 * Math.log(facNeu / facAlt) * ausdauerLuft() : 0;

      return chanceProzent + zeitProzent;
    }
    if (name === "Datamancer") {
      // DIE FAEHIGKEIT, DIE HEUTE 87 MINUTEN GEKOSTET HAT (28.08.2026, 09:55).
      //
      // `Datamancer` stand in `blade.js` NIRGENDS - weder im Plan noch in
      // `DYNAMISCH`. Sie ist damit seit dem ersten Tag auf Stufe 0, und sie
      // ist die einzige Faehigkeit, die auf die Bevoelkerungsschaetzung
      // wirkt: `mults: { SuccessChanceEstimate: 5 }`, also fuenf Prozent je
      // Stufe (`data/Skills.ts:73-83`).
      //
      // Der Multiplikator greift an VIER Stellen (`Bladeburner.ts`):
      //     :806   Investigation gelungen      +0,4 % Schaetzung
      //     :815   Undercover gelungen         +0,8 %
      //     :875   Tracking (Vertrag)          +100 bis 1.000 Zaehlwerte
      //     :1140  Field Analysis              + eff Prozent
      //
      // Warum das der Engpass ist, gemessen am 28.08. um 09:40
      // (`src/bbspann.js`): Nach dem Stadtwechsel der Division standen ALLE
      // SECHS Operationen bei [0,000 - 1,000]. Der Motor entscheidet an
      // `s.min`, und `s.min` war null - er hat 87 Minuten lang nichts
      // verdient, weil die Schaetzung unbrauchbar war und nicht, weil die
      // Kampfwerte zu niedrig waren.
      //
      // Und sie ist billig: `baseCost 3, costInc 1` heisst, Stufe n kostet
      // `3 + n` Punkte (`Skill.ts:37-41`). Stufe 13 kostet zusammen 117 -
      // bei 121 verfuegbaren Punkten. Zum Vergleich: Blade's Intuition steht
      // auf Stufe 65 und kostet die naechste Stufe 140.
      //
      // Der Nutzen ist SITUATIV, wie bei Overclock und Cyber's Edge. Bis
      // 02.01.2027 hing er an der breitesten rohen Spanne, jetzt am Zeitanteil
      // der Field Analysis - Begruendung bei `fieldShare`.
      return (100 * 5 / (100 + 5 * stufe)) * fieldShare;
    }
    if (name === "Cyber's Edge") {
      // DAS GEGENSTUECK ZU OVERCLOCK (28.08.2026, 05:40).
      //
      // `mults: { Stamina: 2 }` - zwei Prozent mehr maximale Ausdauer je
      // Stufe (`data/Skills.ts:84-90`). Der Multiplikator wirkt **doppelt**:
      // `calculateMaxStamina` nimmt ihn, und `calculateStaminaGainPerSecond`
      // nimmt ihn ein zweites Mal (`Bladeburner.ts:1322`) - dort steht
      // ausserdem `maxStamina / 70000` im Summanden, den er gerade gehoben
      // hat.
      //
      // **Wert hat das nur, wenn die Ausdauer bindet.** Steht sie voll, ist
      // mehr Vorrat und mehr Nachschub gleich viel wert wie nichts - dieselbe
      // Logik wie bei den Chance-Faehigkeiten, deren Chance bei 1,00 klemmt.
      // Deshalb ist der Nutzen hier **umgekehrt** an die Ausdauer gekoppelt
      // wie bei Overclock: Was den einen daempft, weckt den anderen.
      //
      // Der relative Zuwachs des Multiplikators ist `2 / (100 + 2*stufe)` -
      // bei Stufe 5 also 1,82 Prozent fuer 16 Punkte = 0,114 je Punkt. Zum
      // Vergleich, gemessen 04:37: Blade's Intuition auf Stufe 45 kommt mit
      // dem Klemmfaktor auf 0,0066 je Punkt. **Faktor 17** - aber eben erst,
      // wenn die Ausdauer wirklich knapp wird.
      //
      // Damit regelt sich das Paar selbst: Overclock treibt die Aktionen
      // schneller, bis die Ausdauer knapp wird; dann faellt sein Nutzen und
      // der von Cyber's Edge steigt, bis wieder Luft da ist.
      return (100 * 2 / (100 + 2 * stufe)) * (1 - ausdauerLuft());
    }
    if (name === "Overclock") {
      // OVERCLOCK IST KEINE CHANCE-, SONDERN EINE ZEITFAEHIGKEIT
      // (28.08.2026, 00:58).
      //
      // `mults: { ActionTime: -1 }` (`data/Skills.ts:44-53`), und
      // `getSkillMult` bildet daraus `1 - stufe/100`. Die Dauer jeder
      // Aktion wird damit direkt multipliziert (`Action.ts:108,119`:
      // `baseTime * skillFac`, im Quellcode als "Always < 1" kommentiert).
      //
      // Der Ertrag je Aktion bleibt gleich, die Dauer sinkt - die Rangrate
      // steigt also um `1/(99 - stufe)` je Stufe, und das gilt fuer
      // **Vertraege, Operationen UND Black Ops** gleichermassen. Keine andere
      // Faehigkeit wirkt so breit.
      //
      // Bei Stufe 14 sind das 1,18 Prozent fuer 23 Punkte = **0,0511 je
      // Punkt**. Zum Vergleich, gemessen 00:53 auf demselben Stand:
      //
      //     Blade's Intuition  Stufe 44   Nutzen 1,293   Preis 95  ->  0,0136
      //     Hyperdrive         Stufe 13          0,452         34  ->  0,0133
      //     Overclock          Stufe 14          1,176         23  ->  0,0511
      //
      // **Faktor 3,8 gegenueber dem bisher Besten** - und es stand
      // ausserhalb von `DYNAMISCH`, wurde also nie mit den anderen
      // verglichen. Derselbe Fehler wie bei den Deckeln am 27.08. um 20:33,
      // nur andersherum: Damals hing eine gute Faehigkeit an einem Deckel,
      // hier hing sie ganz ausserhalb der Sortierung.
      //
      // DER ZWEITE GRUND, WARUM ES JETZT GILT: Die Chance-Faehigkeiten sind
      // heute weitgehend wertlos, weil die Operationschancen bei **1,00**
      // klemmen (Raid 1,0 bis 1,0 gemessen 21:40, Assassination 1,000).
      // `relNutzen` rechnet ihren competence-Zuwachs trotzdem voll an. Das
      // ist ein eigener Befund und steht als Baustelle - hier zaehlt nur,
      // dass Overclock davon unberuehrt ist: Zeit wirkt immer.
      //
      // ABER NUR, SOLANGE DIE AUSDAUER NICHT BINDET (28.08.2026, 04:11).
      //
      // Der Ausdauerverlust faellt je **Aktion** an, die Regeneration je
      // **Sekunde**:
      //
      //     stamina -= BaseStaminaLoss * difficultyMultiplier   (:921, :1019)
      //     stamina += calculateStaminaGainPerSecond() * seconds (:1382)
      //
      // Overclock halbiert die Dauer und verdoppelt damit den Verbrauch je
      // Minute, waehrend der Gewinn gleich bleibt. **Rang je Ausdauerpunkt
      // ist konstant** - beides haengt an der Aktion, nicht an der Zeit.
      // Sobald die Ausdauer der Engpass ist, kuerzt Overclock sich also
      // vollstaendig heraus: Die Rangrate ist dann
      // `(Rang je Aktion / Verlust je Aktion) x Regeneration`, und darin
      // kommt die Dauer nicht mehr vor.
      //
      // Gerechnet fuer Assassination auf Stufe 13 um 04:08
      // (`difficulty` = 1500 x 1,06^12 = 3.018,
      // `diffMult = difficulty^0,28 + difficulty/650` = 9,42 + 4,64 = 14,06,
      // `Constants.ts:5,15,16`):
      //
      //     Verlust je Aktion          0,285 x 14,06  =  4,01
      //     Dauer bei Overclock 69     57 s           ->  4,22 je Minute
      //     Dauer bei Overclock 90     18,4 s         -> 13,1 je Minute
      //
      // Die Regeneration lag zur selben Zeit bei rund 4,4 je Minute
      // (`(0,0085 + maxStamina/70000) x effAgility^0,17` mal Faehigkeits-
      // und Augmentierungsmultiplikator, `:1317-1325`). **Der Bot faehrt
      // also genau am Gleichgewicht** - Ausdauer 237 von 247, Kammeranteil
      // null in der letzten Stunde. Jede weitere Stufe kippt ihn darueber.
      //
      // Deshalb der Daempfer: Faellt der Fuellstand unter 90 Prozent, sinkt
      // der ausgewiesene Nutzen linear gegen null. Er misst damit genau die
      // Groesse, die kippt, statt eine Stufe zu raten - und er gibt den
      // Nutzen von allein zurueck, wenn spaetere Augmentierungen die
      // Regeneration heben.
      const stufe2 = Math.min(stufe, 98);
      return (100 / (99 - stufe2)) * ausdauerLuft();
    }
    const c = CHANCE_SKILLS[name];
    if (!c) return 0;
    const a = 1 + stufe * c.proz / 100;
    const abd = (name === "Tracer" && Number.isFinite(vertragsAnteil))
      ? vertragsAnteil
      : (blackOpArbeit && Number.isFinite(blackOpArbeit[name]))
        ? blackOpArbeit[name] : c.abdeckung;
    return 100 * ((a + c.proz / 100) / a - 1) * abd * klemmFaktor();
  };

  // WAS NICHT MEHR STEIGEN KANN, IST NICHTS MEHR WERT (28.08.2026, 01:10).
  //
  // `getSuccessChance` klemmt bei 1,00 (`Actions/Action.ts`). Steht eine
  // Aktion dort, verpufft jeder weitere competence-Zuwachs - und mit ihm der
  // Nutzen jeder Chance-Faehigkeit, die auf sie wirkt. `relNutzen` hat das
  // bis hierher nicht gewusst: Es rechnete den prozentualen Zuwachs, ohne zu
  // pruefen, ob er ankommt.
  //
  // Gemessen 00:53, und deshalb steht diese Funktion hier: Raid 1,0 bis 1,0
  // (21:40), Assassination 1,000 - und trotzdem wurde Blade's Intuition fuer
  // **95 Punkte** auf Stufe 45 gekauft, mit einem ausgewiesenen Nutzen von
  // 1,293 Prozent. Der wahre Nutzen war null.
  //
  // ABER NICHT IMMER NULL: Bei Black Ops klemmt es nicht. Operation Ares
  // stand um 00:53 bei 0,758 bis 1,000, und dort wirkt jede dieser
  // Faehigkeiten voll. Ein pauschales Abschalten waere also falsch - es
  // wuerde genau die Faehigkeiten verhungern lassen, die den Knotenausgang
  // tragen.
  //
  // Deshalb wird GEMESSEN statt geraten: zwei Sonden, die zusammen abdecken,
  // wo die Chance-Faehigkeiten ueberhaupt wirken koennen - die naechste
  // Black Op und die beste laufende Operation. Der Faktor ist der Anteil der
  // Sonden, die noch Luft haben. Bei Ares offen und Assassination geklemmt
  // sind das 0,5.
  //
  // Die 0,999 statt 1,0 als Grenze: Die geschaetzte Chance schwankt im
  // letzten Promille mit der Bevoelkerungsschaetzung der Stadt, und ein
  // Nutzen, der an dieser Stelle kippt, waere Rauschen.
  // Wieviel Luft hat die Ausdauer? 1 = voll, 0 = am Anschlag. Zwei
  // Faehigkeiten haengen daran, und zwar gegenlaeufig: Overclock verliert
  // seinen Wert, wenn die Luft ausgeht, Cyber's Edge gewinnt ihn dann.
  const ausdauerLuft = () => {
    try {
      const [jetzt, max] = ns.bladeburner.getStamina();
      if (max > 0) return Math.max(0, Math.min(1, (jetzt / max - 0.5) / 0.4));
    } catch { /* ohne Messung: volle Luft annehmen */ }
    return 1;
  };

  // DAS GYM ALS ERSATZ, NICHT ALS PARALLELBETRIEB (28.08.2026, 08:40).
  //
  // Vorgeschichte in zwei Schritten, beide gemessen:
  //
  //  07:00  Gym-Hebel eingebaut mit der Begruendung, der Arbeitskanal laufe
  //         parallel zur Bladeburner-Aktion. **Falsch - OHNE Simulacrum.**
  //         (Mit `The Blade's Simulacrum` laeuft Arbeit neben der Aktion; dann
  //         nimmt bn4rep Faktionsarbeit parallel auf, solange blade nicht ins
  //         Gym will, und `gymGreifen` loest sie ab, wenn es will - B5, 07.10.2026.)
  //         `Bladeburner.ts:178-180` ruft in `startAction()` ein
  //         `Player.finishWork(true)`, und `process()` bricht umgekehrt die
  //         Bladeburner-Aktion ab, sobald `currentWork` gesetzt ist
  //         (`:1353-1360`) - beides nur ohne `The Blade's Simulacrum`.
  //         Zurueckgenommen um 07:34, kein Messwert hatte sich bewegt.
  //
  //  08:33  Nachgemessen im Zustand nach dem Einbau: `blade.js` faehrt
  //         `General/Training` ("zu schwach"), die Rangrate steht bei
  //         **0,1 je Minute** ueber 44 Minuten. Bladeburner-Training gibt 30
  //         Erfahrung je 30 Sekunden auf alle vier Werte
  //         (`Bladeburner.ts:1091-1105`), Ortsmultiplikator **1**; das
  //         Powerhouse Gym in Sector-12 hat **10**
  //         (`LocationsMetadata.ts`).
  //
  // Damit dreht sich die Rechnung: Solange nichts ueber seiner Schwelle
  // liegt, ist die Bladeburner-Aktion 0,1 Rang je Minute wert. Dafuer den
  // zehnfachen Erfahrungssatz aufzugeben, waere teuer - andersherum ist es
  // billig. Das Gym ist hier kein Parallelbetrieb, sondern ein **Tausch**,
  // und der lohnt.
  //
  // NICHT ueber bbtrain: Das waere wieder eine Uebergabe zwischen zwei
  // Skripten, und genau daran ist es zweimal gescheitert - am 28.08. um 01:33
  // haben sich beide die Figur im Minutentakt weggenommen, um 07:49 hat
  // keines von beiden gearbeitet. Wer weicht, muss wissen, dass jemand
  // uebernimmt; am sichersten weiss man das, wenn man selbst uebernimmt.
  //
  // Drei Bedingungen, jede aus einem frueheren Schaden:
  //   - Konto ueber GYM_MIN_GELD. Das Powerhouse kostet 2.400 je Sekunde und
  //     prueft den Kontostand nicht (`Work/ClassWork.tsx`,
  //     `PlayerObjectGeneralMethods.ts` - `gainMoney` hat keinen Boden). Am
  //     27.08. stand das Konto deshalb bei -3 Millionen.
  //   - Fremde Arbeit hat Vorrang. Laeuft etwas anderes als unsere
  //     Gym-Einheit im Arbeitskanal - bn4rep laesst die Figur fuer Faktionen
  //     arbeiten -, wird nichts angefasst. Ruf ist die Waehrung fuer
  //     Augmentierungen.
  //   - Der niedrigste Wert wird trainiert. Die Schwellen haengen an allen
  //     vier, wer den hoechsten weitertreibt, kommt nicht naeher.
  // Fuer die Figur-Wache: die zuletzt gesehene Folgenummer der Vergabe (gegen
  // das Rennen zwischen Werkbank und home) und der zuletzt gemeldete Grund
  // (damit nicht jede Sekunde dieselbe Zeile im Log steht).
  //
  // SIE STEHEN HIER OBEN, NICHT BEI DER SCHLEIFE. `gymGreifen` benutzt sie
  // ebenfalls und ist weiter oben definiert; eine Deklaration weiter unten
  // waere in der zeitlichen Totzone gelandet - genau der Fehler, den am
  // 04.09. schon `sag` im Kern hatte ("Cannot access before initialization",
  // in der allerersten Runde).
  let figSeq = null;
  let figGrundLetzt = null;

  const GYM_STADT = "Sector-12";
  const GYM_NAME = "Powerhouse Gym";
  const GYM_MIN_GELD = 5e6;
  const GYM_WERTE = [["strength", "str"], ["defense", "def"],
    ["dexterity", "dex"], ["agility", "agi"]];
  const gymGreifen = () => {
    try {
      const p = ns.getPlayer();
      if (p.money < GYM_MIN_GELD) return null;
      let kurz = null, tief = Infinity;
      for (const [lang, k] of GYM_WERTE) {
        if (p.skills[lang] < tief) { tief = p.skills[lang]; kurz = k; }
      }
      const laeuft = ns.singularity.getCurrentWork();
      if (laeuft && laeuft.type === "CLASS"
          && laeuft.classType === kurz
          && (!laeuft.location || laeuft.location === GYM_NAME)) {
        return kurz;   // laeuft schon richtig, nicht neu starten
      }
      // Fremde Arbeit blockiert das Gym - AUSSER Faktions-/Firmenarbeit mit
      // Simulacrum: die hat bn4rep neben Bladeburner laufen lassen, solange
      // blade nicht ins Gym wollte. Will es jetzt, geht das Gym vor
      // (Faktor 10 gegen Bladeburner-Training); die Reputation bleibt erhalten.
      if (laeuft && laeuft.type !== "CLASS") {
        const parallel = (laeuft.type === "FACTION" || laeuft.type === "COMPANY")
          && ns.fileExists("data/simulacrum.txt", "home");
        if (!parallel) return null;   // fremde Arbeit
      }

      // DIE FIGUR-WACHE (Position C.11). Auch das Gymnasium beansprucht die
      // Figur: `gymWorkout` beendet jede laufende Arbeit, ein Graft
      // eingeschlossen. Der Antrag laeuft unter derselben Prioritaet wie das
      // Bladeburner-Geruest, denn er kommt aus demselben Gewerk und dient
      // demselben Zweck - der Ausdauer, ohne die die Aktionen ausfallen.
      figBeantrage(ns, "blade.js", FIG_PRIO.gym, "gym", kurz,
        "Kampfwert " + kurz + " ist der niedrigste");
      const figG = figDarf(ns, "blade.js", figSeq);
      if (figG.seq !== null) figSeq = figG.seq;
      if (!figG.darf) return null;

      if (p.city !== GYM_STADT && !ns.singularity.travelToCity(GYM_STADT)) return null;
      try { ns.bladeburner.stopBladeburnerAction(); } catch { /* nichts lief */ }
      return ns.singularity.gymWorkout(GYM_NAME, kurz, false) ? kurz : null;
    } catch { return null; }
  };

  const klemmFaktor = () => {
    const sonden = [];
    try {
      const bo = ns.bladeburner.getNextBlackOp();
      // D2: blackOpChance() ist fuer Black Ops die exakte Zahl (Bevoelkerungs-
      // faktor immer 1) - genauer als die geschaetzte Spanne, die diese Sonde
      // vorher las. blackOpChance() ist unten definiert, aber als const im
      // selben main()-Rumpf laengst initialisiert, sobald diese Funktion
      // (erst aus der Hauptschleife heraus) tatsaechlich aufgerufen wird.
      // KORREKTUR 03.10.2026: Das stimmte bis heute NICHT - blackOpChance und
      // spanneGenau lagen im Rumpf von `waehle()`, beide Sonden warfen einen
      // ReferenceError, und `klemmFaktor()` gab seit D2 immer 1 zurueck. Jetzt
      // stehen sie wirklich in main() (Block vor `waehle()`).
      if (bo) {
        const genau = blackOpChance(bo.name);
        sonden.push(Number.isFinite(genau)
          ? genau : ns.bladeburner.getActionEstimatedSuccessChance(B, bo.name)[0]);
      }
    } catch { /* keine Black Op mehr: dann zaehlt nur die Operation */ }
    for (const n of ["Assassination", "Raid", "Stealth Retirement Operation"]) {
      try {
        if (offen(O, n) < 1) continue;
        sonden.push(spanneGenau(O, n).min);
        break;
      } catch { /* naechste */ }
    }
    if (!sonden.length) return 1;
    const offenAnteil = sonden.filter((x) => x < 0.999).length / sonden.length;
    // Nie ganz auf null: Faellt eine schwere Black Op an, muessen die
    // Faehigkeiten wieder anziehen koennen, und dafuer brauchen sie einen
    // Rest an Gewicht in der Sortierung. Ein Zwanzigstel genuegt - es
    // verliert gegen Overclock, gewinnt aber gegen gar nichts.
    return Math.max(0.05, offenAnteil);
  };
  // Reaper und Evasive System kamen am 27.08. um 15:53 dazu. Gerechnet auf dem
  // damaligen Stand (str 172, def 143, dex 325, agi 168): Reaper Stufe 9 gab
  // 0,059 je Punkt und Evasive System Stufe 13 gab 0,047 - beide besser als
  // Blade's Intuition Stufe 26 mit 0,031, und beide standen gedeckelt.
  const DYNAMISCH = ["Hyperdrive", "Short-Circuit", "Blade's Intuition",
    "Reaper", "Evasive System", "Digital Observer", "Cloak", "Overclock", "Cyber's Edge", "Datamancer",
    "Tracer"];

  const faehigkeitenKaufen = () => {
    let punkte = ns.bladeburner.getSkillPoints();
    if (punkte <= 0) return;

    // Die drei dynamischen Eintraege an ihren Planplaetzen neu ordnen: Der
    // beste Nutzen je Punkt kommt auf den obersten der drei Plaetze. Alle
    // anderen Eintraege und alle Deckel bleiben unangetastet.
    const plaetze = [];
    for (let i = 0; i < SKILL_PLAN.length; i++) {
      if (DYNAMISCH.includes(SKILL_PLAN[i][0])) plaetze.push(i);
    }
    // DIE KOPPLUNG AN DIE LISTENLAENGE HAT DIE SORTIERUNG STILL ABGESCHALTET
    // (28.08.2026, 14:47).
    //
    // Die Bedingung lautete `plaetze.length === DYNAMISCH.length`. `plaetze`
    // sind die Plaetze im SKILL_PLAN, deren Name in `DYNAMISCH` steht - und
    // `Tracer` steht im Plan, aber nicht in `DYNAMISCH`. Solange beide Listen
    // dieselben Namen trugen, ging die Rechnung auf. Am 28.08. um 09:55 kam
    // `Datamancer` in `DYNAMISCH` dazu, aber nicht in den Plan: `plaetze`
    // blieb bei 9, `DYNAMISCH.length` sprang auf 10, und die Sortierung lief
    // **ab diesem Moment nie wieder**. Ohne Fehlermeldung, ohne Log.
    //
    // Gekauft wurde seither strikt in Planreihenfolge, also der erste Eintrag
    // ohne Deckel - `["Hyperdrive", Infinity]`. Gemessen: Hyperdrive stand um
    // 12:40 auf Stufe 73 und um 14:43 auf **219**, waehrend Digital Observer
    // die ganze Zeit auf 43 und Blade's Intuition auf 65 standen. Die Kosten
    // sind `1 + 2,5*stufe` (`Bladeburner/Skill.ts:37-41`), die 146 Stufen also
    // rund **53.000 Punkte** - und zwar in die mit Abstand schwaechste
    // Faehigkeit des Feldes:
    //
    //     Hyperdrive        St.219  Preis 549   0,0369 % -> 0,000067 je Punkt
    //     Digital Observer  St. 43  Preis  92   1,471 %  -> **0,01599**
    //
    // **Faktor 240.**
    //
    // Die Bedingung war nie noetig - sie sollte nur verhindern, dass eine
    // halb gefuellte Liste sortiert wird. Zwei Eintraege reichen dafuer, und
    // die Kopplung an eine zweite Liste ist genau die Art Bindung, die beim
    // naechsten Zusatz wieder still bricht.
    if (plaetze.length >= 2) {
      const eintraege = plaetze.map((i) => SKILL_PLAN[i]);
      eintraege.sort((a, b) => {
        const wert = (e) => {
          const stufe = ns.bladeburner.getSkillLevel(e[0]);
          if (stufe >= e[1]) return -1;                 // am Deckel: ganz nach hinten
          const preis = ns.bladeburner.getSkillUpgradeCost(e[0], 1);
          return preis > 0 ? relNutzen(e[0]) / preis : -1;
        };
        return wert(b) - wert(a);
      });
      plaetze.forEach((i, n) => { SKILL_PLAN[i] = eintraege[n]; });
    }
    // SPAREN STATT AUSWEICHEN (25.08.2026).
    //
    // Hier stand eine Schleife, die bei "zu teuer" mit `break` aus dem
    // aktuellen Skill aussteigt - und danach mit dem NAECHSTEN weitermacht.
    // Der Kommentar darueber versprach "strikt nach Plan, nicht nach Preis";
    // der Code tat genau das Gegenteil. Wer den teuersten Eintrag nicht
    // bezahlen kann, kauft eben den billigsten weiter unten.
    //
    // Gemessen um 17:15, eine Dreiviertelstunde nach dem Beitritt:
    //   Overclock          Stufe 0   (Plan-Platz 1, kostet 3)
    //   Blade's Intuition  Stufe 0   (Plan-Platz 2, kostet 3)
    //   Digital Observer   Stufe 1   (Plan-Platz 3)
    // Gekauft wurde also ausgerechnet der Eintrag, der zufaellig dran war, als
    // ein Punkt anfiel. Die beiden Faehigkeiten, die auf JEDE Aktion wirken -
    // Overclock senkt die Dauer, Blade's Intuition hebt die Erfolgschance -
    // standen weiter auf null, und der Rang wuchs mit 0,24 je Minute.
    //
    // Punkte fallen hier einzeln an. Eine Kaufregel, die nie wartet, kann
    // deshalb systematisch nur das Billigste kaufen. Richtig ist: beim ersten
    // Eintrag stehenbleiben, der noch nicht am Deckel ist, und sparen bis er
    // bezahlbar ist. Ein Punkt, der eine Runde liegen bleibt, ist billiger als
    // ein Punkt, der im falschen Skill steckt - Faehigkeiten lassen sich nicht
    // zurueckgeben.
    for (const [name, deckel] of SKILL_PLAN) {
      if (!SKILLS.has(name)) continue;
      const stufe = ns.bladeburner.getSkillLevel(name);
      // Am Deckel: weiterruecken, hier ist nichts mehr zu holen.
      if (stufe >= deckel) continue;
      const preis = ns.bladeburner.getSkillUpgradeCost(name, 1);
      if (!(preis > 0)) continue;
      if (preis > punkte) {
        // NICHT weitergehen. Das ist der ganze Punkt dieser Aenderung.
        if (name !== letzterSparziel) {
          sag("Spare auf " + name + " (" + preis + " Punkte, habe " + punkte + ").");
          letzterSparziel = name;
        }
        return;
      }
      if (!ns.bladeburner.upgradeSkill(name, 1)) return;
      punkte -= preis;
      letzterSparziel = "";
      sag("Faehigkeit " + name + " auf " + (stufe + 1) + " (" + preis + " Punkte).");
      // Nach einem Kauf wieder von vorn: Vielleicht reicht der Rest schon fuer
      // die naechste Stufe desselben Eintrags.
      return faehigkeitenKaufen();
    }
  };

  // EINE STELLE FUER DIE TELEMETRIE (25.08.2026, 22:15).
  //
  // Zweimal an einem Abend ist derselbe Fehler an verschiedenen Stellen
  // aufgetreten: Ein Zweig der Hauptschleife machte `continue`, ohne etwas zu
  // schreiben. Erst der Ruhe-Zweig - das kostete 23 Minuten Blindflug, weil
  // niemand einen Haenger von ruhigem Ruhen unterscheiden konnte. Dann der
  // Weichen-Zweig, der einen Fehlalarm ueber eine angeblich stehende
  // Spielengine ausloeste, waehrend sie nachweislich lief. Beide Male wurde
  // der Einzelfall geflickt.
  //
  // Die Ursache ist die Duplikation selbst. Diese Funktion holt sich alles,
  // was jeder Zustand gemeinsam hat, selbst - ein neuer Zweig kann damit
  // nichts mehr vergessen ausser dem Aufruf. Und der faellt beim Lesen auf.
  //
  // DER HOCHWASSERSTAND DES RANGS (06.09.2026, Vorfall 05:05 bis 11:45).
  //
  // Ein misslungener Black-Op-Versuch kostet Rang - Vindictus zweimal je
  // rund 15.000 - und ist bei Schwelle 0,35 GEWOLLT (ENTSCHIEDEN-Liste). Der
  // Waechter sah darin "Traeger seit 45 min nicht gewachsen" (S2), beendete
  // blade.js (Sprosse 4.5), der Kern startete es auf der Werkbank neu, und
  // dort griff ein zweiter Fehler (lib/figurns.js las die Kerndatei lokal):
  // 4,5 Stunden ohne Black Op. Zwei Bauteile derselben Sitzung, die nichts
  // voneinander wussten.
  //
  // Deshalb meldet blade.json neben `rang` den bisherigen Hoechststand des
  // Prozesslaufs (`rangHoch`). Der Kern gibt DEN als Traeger an den Waechter:
  // ein Fehlversuch senkt ihn nicht, echtes Wachstum hebt ihn - S2 misst
  // also, ob der Bot vorankommt, nicht, ob er gerade einen Wurf verloren
  // hat. Ein Rang, der ueber Stunden unter seinem Hoch bleibt, faellt
  // weiterhin auf: dann waechst das Hoch nicht, und S2 feuert zu Recht.
  // ZURUECKGENOMMEN AM SELBEN TAG: Drei Skeptiker fanden, dass der Hochstand
  // als Traeger S2 blind fuer echten Rueckschritt macht und bei jedem
  // Neustart von blade.js (also gerade durch Sprosse 4.5) auf null faellt.
  // `rangHoch` bleibt als Anzeigewert in blade.json; der Traeger ist wieder
  // `rang`, und der Fehlversuch geht als BUCHUNG hinaus (`fehlversuch`,
  // gesetzt in schliesseAbschnitt): der Waechter rechnet den Verlust auf
  // seinen Vergleichspunkt an.
  let rangHoch = null;
  let fehlversuch = null;
  const meldeLage = (aktion, grund, chance) => {
    let ausdauer = "?", hp = null, spielzeit = null, rang = null, punkte = null;
    try {
      const [a, amax] = ns.bladeburner.getStamina();
      ausdauer = Math.round(a) + "/" + Math.round(amax);
    } catch { /* nicht in der Division */ }
    let tiefstand = null;
    let kampfExp = null;
    try {
      const p = ns.getPlayer();
      spielzeit = p.totalPlaytime;
      if (p.hp && p.hp.max > 0) {
        hp = Math.round(p.hp.current) + "/" + Math.round(p.hp.max);
      }
      // DER KAMPFWERT-TIEFSTAND GEHOERT IN DIE TELEMETRIE (28.08.2026, 09:16).
      //
      // Seit 08:40 gibt blade.js die Figur ans Gym, wenn nichts ueber seiner
      // Schwelle liegt - der Rang steht dann absichtlich still. Der residente
      // Waechter hat das um 09:09 als Stillstand aufs Handy gepusht, weil ihm
      // die Zahl fehlte, an der man den Fortschritt in diesem Zustand ablesen
      // kann. Sie stand nur im Klartext des Grundes, und eine Meldekette ueber
      // eine Protokollzeichenkette bricht still.
      const k = p.skills;
      tiefstand = Math.min(k.strength, k.defense, k.dexterity, k.agility);
      // DIE SUMME DER KAMPF-ERFAHRUNG (22.09.2026, Skeptiker B2). Der
      // Tiefstand ist ganzzahlig und steigt beim Bladeburner-Training nur
      // alle ~110 min um eins - laenger als die 45 min, nach denen S2
      // anschlaegt. Die Erfahrung waechst stetig, bei jedem Training und bei
      // jeder Kampfhandlung. bn4net.js nimmt sie als Traeger "kampfexp".
      // Fortgeschrieben wird sie nur, solange die Figur selbst trainiert
      // (kampfExpFortschreiben oben, Skeptiker Runde 2 H1).
      const x = p.exp || {};
      const summe = Number(x.strength) + Number(x.defense) + Number(x.dexterity) + Number(x.agility);
      kampfExp = kampfExpFortschreiben(summe);
    } catch { /* egal */ }
    try { rang = Math.round(ns.bladeburner.getRank()); } catch { /* egal */ }
    try { punkte = ns.bladeburner.getSkillPoints(); } catch { /* egal */ }
    let bo = null;
    try { bo = ns.bladeburner.getNextBlackOp(); } catch { /* egal */ }
    // DAS AKTIONSLEVEL GEHOERT NACH DRAUSSEN (26.08.2026, 06:15).
    //
    // Der Strategiepruefer erwartete fuer Contracts/Tracking 0,35 Rang je
    // Minute, gemessen waren 1,994 - Faktor 6. Der Grund steht in
    // Formulas.ts:9-23: Der Ertrag ist nicht `rankGain`, sondern
    // `rankGain * rewardFac^(level-1) * BitNode-Multiplikator`. Jede Aktion
    // hat einen eigenen rewardFac (Tracking 1,041, Bounty Hunter 1,085,
    // Retirement 1,065), und die Stufe steigt mit jedem zehnten Erfolg.
    // Ohne sie unterschaetzt der Pruefer systematisch und meldet STAGNATION,
    // wo der Motor genau das Richtige tut.
    let stufe = null;
    // DIE AKTIONSDAUER GEHOERT DAZU (26.08.2026, 23:30).
    //
    // Der Pruefer rechnet fuer Vertraege pauschal `1,7 * chance * levelFaktor`
    // (`strategie-check.js:245`). Die 1,7 ist ein Rang-je-Minute-Schaetzwert
    // fuer ALLE Vertraege - aber weder der Ertrag noch die Dauer sind gleich:
    // rankGain ist 0,3 bei Tracking, 0,9 bei Bounty Hunter und 0,6 bei
    // Retirement (`data/Contracts.ts:19,53,86`), die Dauer 18, 32 und 26
    // Sekunden.
    //
    // Gegen die Messung aus 406 Abschnitten (`tools/ratencheck.js`, 23:18)
    // faellt das auf: Fuer Bounty Hunter trifft die Pauschale gut (2,50
    // erwartet gegen 2,279 gemessen), fuer Tracking liegt sie **59 Prozent zu
    // hoch** (5,45 gegen 3,438). Mit `rankGain / dauer` statt der Pauschale
    // kaeme 3,21 heraus - und das trifft.
    //
    // Die Dauer haengt an dex und agi (`Actions/Action.ts:104-120`) und
    // aendert sich mit jedem Trainingsfortschritt; sie gehoert deshalb
    // gemessen und nicht in eine Tabelle im Pruefer.
    let dauer = null;
    try {
      const teile = String(aktion).split("/");
      if (teile.length === 2 && teile[0] !== "General") {
        stufe = ns.bladeburner.getActionCurrentLevel(teile[0], teile[1]);
      }
      if (teile.length === 2) {
        dauer = Math.round(ns.bladeburner.getActionTime(teile[0], teile[1]));
      }
    } catch { /* General-Aktionen haben keine Stufe */ }
    // DIE ZWEI FAEHIGKEITSSTUFEN FUER DIE TORRUNDE (P1 / AUG-4, 03.10.2026).
    //
    // Reaper (+2 % je Stufe auf Staerke/Verteidigung/Geschicklichkeit/
    // Beweglichkeit) und Evasive System (+4 % auf die letzten beiden) wirken
    // IN die Potenz der Black-Op-Competence (Action.ts:173, Bladeburner.ts:
    // 759-774) und kuerzen sich deshalb nicht aus dem Verhaeltnis zweier
    // Augmentierungsrunden heraus. bn4rep.js plant die Gang-Runde am
    // Einbau-Tor mit effektiven Stufen und liest sie hier ab; getSkillLevel
    // kennt dieses Skript ohnehin, es kostet kein RAM.
    //
    // Ein Fehler wird NICHT verschluckt: er steht als skillLevelsError in der
    // Datei, bn4rep.js zaehlt ihn in torRunde.gangErrors und tools/checkin.js
    // meldet ihn. (Lehre vom 03.10.: vier tote Black-Op-Aufrufe, weil ein
    // catch sie verschluckte.)
    let skillLevels = null;
    let skillLevelsError = null;
    try {
      skillLevels = {
        reaper: ns.bladeburner.getSkillLevel("Reaper"),
        evasive: ns.bladeburner.getSkillLevel("Evasive System"),
      };
    } catch (e) {
      skillLevelsError = String(e && e.message ? e.message : e).slice(0, 120);
    }
    ns.write("data/blade.json", JSON.stringify({
      zeit: Date.now(),
      skillLevels, skillLevelsError,
      // DER KNOTENSTEMPEL (11.09.2026). Der Kern haelt diese Datei zehn
      // Minuten lang fuer frisch - auch ueber einen Knotenwechsel hinweg. Am
      // 10.09. reichte er so den Rang 444.908 aus BitNode 10 als Traeger in
      // BitNode 4 durch, und der Waechter nahm ihn als Vergleichspunkt: S2
      // stand seit dem Sprung durchgehend an. Mit dem Stempel kann der Kern
      // eine Datei aus dem alten Knoten erkennen, egal wie jung sie ist.
      nodeReset: knotenStempel,
      chance: Number.isFinite(chance) ? +chance.toFixed(3) : null,
      rang, punkte, ausdauer, hp, tiefstand, kampfExp,
      rangHoch: (rangHoch = Number.isFinite(rang)
        ? Math.max(rang, Number.isFinite(rangHoch) ? rangHoch : rang)
        : rangHoch),
      // Der letzte gewollte Black-Op-Fehlversuch mit seinem Rangverlust -
      // die Buchung fuer den Waechter (S2). Bleibt stehen, bis der naechste
      // Abschnitt mit Verlust endet; der Waechter entscheidet per `wall`, ob
      // er ihn schon angerechnet hat.
      fehlversuch,
      // Was die Figur WIRKLICH tut - gegen `aktion` (den Wunsch) gehalten.
      // 4,5 h lang stand hier "Vindictus", waehrend die Figur Recruitment
      // machte; der Unterschied war von aussen nicht sichtbar.
      istAktion: (() => { try { const c = ns.bladeburner.getCurrentAction(); return c ? c.type + "/" + c.name : null; } catch { return null; } })(),
      // Der Puls der Spielengine. Netscript und die Engine sind zwei
      // Schleifen; totalPlaytime waechst nur in updateGame. Steht die Zahl
      // zwischen zwei Messungen still, ist die Engine tot, und dann hilft
      // kein Neustart eines Werkzeugs, sondern nur ein Neuladen des Tabs.
      spielzeit,
      aktion, grund,
      stufe, dauer,
      // Erholung je Minute und woher sie kommt (measured/formula), 31.12.2026.
      staminaRegen: (() => { const r = regenNow(); return r.value === null ? null
        : { perMin: +r.value.toFixed(2), source: r.source }; })(),
      chaos: Number.isFinite(chaosStand) ? +chaosStand.toFixed(2) : null,
      // Chaos JETZT, unabhaengig davon, ob waehle() lief (12.10.2026).
      // `chaos` oben stammt aus chaosMessen() und bleibt in den Gym-, Graft-
      // und "weicht bbtrain"-Pfaden stehen bzw. null. Nach dem Einbau vom
      // 12.10. trainierte die Figur, die Sleeves fuhren weiter Retirement
      // und Bounty Hunter (+0,04/+0,02 Chaos je Erfolg in der Stadt der Figur,
      // Bladeburner.ts:877-885) - Ishima stieg ueber 50, und niemand sah es.
      // sleeve.js liest dieses Feld fuer seine Chaos-Bremse.
      // Eigene Messung statt chaosLage(): die liefert im Fehlerfall 0, und
      // eine 0 loeste in sleeve.js die Bremse (Skeptiker 12.10.).
      chaosHier: (() => { try { const c = ns.bladeburner.getCityChaos(ns.bladeburner.getCity()); return Number.isFinite(c) ? +c.toFixed(2) : null; } catch { return null; } })(),
      fahrbar: fahrbarStand,
      aufraeumen: chaosAufraeumen,
      // Anlaufphase: der Motor weicht bbtrain, der Rang steht planmaessig.
      weichtTraining,
      gymWunsch,
      gymSeit,
      // Graft ohne Simulacrum: dessen Fortschritt statt des Rangs.
      graftFortschritt,
      graftAug,
      chaosMax: Number.isFinite(chaosMaxFahrbar) ? +chaosMaxFahrbar.toFixed(2) : null,
      // Erste Hand statt Schaetzung: `getActionEstimatedSuccessChance` liefert
      // fuer Black Ops einen Bereich, dessen eine Grenze mit dem Verhaeltnis
      // `pop/popEst` verzerrt ist (`Actions/Action.ts:144-167`). Welche der
      // beiden Grenzen die wahre ist, haengt davon ab, ob das Verhaeltnis
      // ueber oder unter 1 liegt - von aussen nicht unterscheidbar. Diese
      // Zahlen hier sind aus den Gewichten gerechnet und brauchen die
      // Schaetzung nicht.
      boChancen,
      naechsteBlackOp: bo ? bo.name : null,
      blackOpRang: bo ? bo.rank : null,
      // Damit ein Warten unter der Schwelle von aussen sichtbar ist und nicht
      // wie ein stiller Stillstand aussieht (Skeptiker 11.09.).
      boSchwelle: boSchwelleZuletzt,
      boEndspiel: boEndspielZuletzt,
      // D1: Trupp faellt der naechsten Black Op OHNE Trupp bereits unter die
      // Schwelle? Der Spieler rekrutiert deswegen nicht mehr selbst - sleeve.js
      // liest die drei Felder (03.10.2026) und schickt einen Sleeve los.
      truppAnfrage,
      truppFehlt,
      truppPool,
      truppZeit,
    }), "w");
    if (ns.getHostname() !== "home") {
      try { ns.scp("data/blade.json", "home", ns.getHostname()); } catch { /* egal */ }
    }
  };

  // DER ABSCHNITTSSCHREIBER (26.08.2026, 02:45).
  //
  // Der Strategiepruefer rechnet seine Erwartungswerte aus dem Quellcode:
  // rankGain mal Erfolgschance durch Aktionsdauer. Ob das stimmt, liess sich
  // bisher nicht sagen - `tools/ratencheck.js` hat am 26.08. um 02:15 gezeigt,
  // warum: Der Messverlauf haelt alle zwanzig Minuten fest, welche Aktion
  // GERADE laeuft, und schreibt ihr den ganzen Zuwachs der Zwischenzeit zu.
  // In zwanzig Minuten wechselt der Motor aber mehrfach. Contracts/Retirement
  // kam so auf einen Median von null, waehrend der Rang nachweislich stieg.
  //
  // Hier entsteht die saubere Grundlage: Bei JEDEM Aktionswechsel wird der
  // abgeschlossene Abschnitt weggeschrieben - von wann bis wann, welche
  // Aktion, wie viel Rang dazwischen. Daraus laesst sich die Rate je Aktion
  // ohne Vermischung ableiten.
  //
  // Die Endung ist .txt und nicht .jsonl: Bitburner laesst nur eine kurze
  // Liste von Dateiendungen zu und weist alles andere mit "Invalid file
  // extension" ab. Der Inhalt ist trotzdem JSON, eine Zeile je Abschnitt.
  let abschnitt = null;
  const OFFEN = "data/bladeoffen.txt";
  // DER AUSDAUERVERBRAUCH IST DER LETZTE UNGEMESSENE POSTEN (26.08., 09:15).
  //
  // Nach dem Krankenhaus-Hebel bleibt die Ausdauer der einzige Grund zu ruhen,
  // und sie kostet weiter 58 Prozent der Zeit (gemessen 09:14 ueber 59
  // Minuten). Zwei Ansaetze dagegen sind schon widerlegt: die Hysteresespanne
  // (symmetrisch) und die Hoechstausdauer (Regeneration waechst mit).
  //
  // Uebrig bleibt der Verbrauch selbst: `BaseStaminaLoss * difficultyMultiplier`
  // (Bladeburner.ts:921), und die Schwierigkeit steigt mit dem AKTIONSLEVEL
  // (`difficultyFac^(level-1)`). Tracking steht auf Stufe 24 und ist damit
  // teuer geworden - moeglicherweise teurer, als sein Ertrag von 2,2 Rang je
  // Minute wert ist. Ohne den Verbrauch je Aktion laesst sich das nicht
  // entscheiden, also wird er ab jetzt mitgeschrieben.
  const holeAusdauer = () => {
    try { return +ns.bladeburner.getStamina()[0].toFixed(3); } catch { return null; }
  };
  /**
   * Das Aktionsprotokoll. KEIN blosses Protokoll: `kostenAktualisieren`
   * leitet daraus die Ausdauerkosten je Aktion ab, und die gehen in die
   * Aktionswahl ein (`proLauf` weiter unten).
   *
   * =========================================================================
   * WARUM DER DECKEL (04.09.2026, 19:20 - Skeptiker)
   * =========================================================================
   *
   * Es gibt rund 576 Abschnittswechsel am Tag, und die Datei wuchs um etwa
   * 115 KB je Tag. Sie liegt danach in JEDEM Autosave, jeder stuendlichen
   * Sicherung und jedem 662-KB-Export - und zwar je einmal pro Rechner, auf
   * dem blade.js jemals lief; aufgeraeumt wird sie nirgends.
   *
   * Gleichzeitig liest sie im Spiel NIEMAND ganz: `kostenAktualisieren`
   * nimmt `slice(-300)`, `bbspann.js` liest rueckwaerts bis 20 Minuten.
   * 900 Zeilen sind rund drei Tage und damit reichlich fuer beide.
   *
   * Die Langzeithistorie gehoert nicht in den Spielstand: sie liegt unter
   * `archiv/aktionen-2026-09-04/` und laesst sich ueber die Bruecke jederzeit
   * wegschreiben, ohne den Spielstand zu belasten.
   */
  const PROTOKOLL = "data/aktionen.txt";
  const PROTOKOLL_MAX_ZEILEN = 900;
  const haengeAnProtokoll = (zeile) =>
    haengeAnHome(ns, PROTOKOLL, zeile, PROTOKOLL_MAX_ZEILEN);

  const schliesseAbschnitt = (jetztRang) => {
    if (!abschnitt) return;
    const dauer = Date.now() - abschnitt.von;
    // DIE BUCHUNG DES FEHLVERSUCHS (06.09.2026, Skeptiker gegen die Ratsche).
    //
    // Endet ein Black-Op-Abschnitt mit weniger Rang als er begann, war das
    // ein gewollter Fehlversuch (Schwelle 0,35, ENTSCHIEDEN). Der Waechter
    // bekommt den Verlust als Gutschrift auf seinen Vergleichspunkt - so
    // bleibt `rang` der Traeger und echter Rueckschritt sichtbar, waehrend
    // der Fehlversuch entschuldbar ist. Eine erste Fassung fuehrte statt
    // dessen einen Hochwasserstand als Traeger; drei Skeptiker fanden, dass
    // der S2 blind fuer echten Rueckschritt machte und bei jedem Neustart
    // von blade.js (also gerade bei Sprosse 4.5) auf null fiel.
    if (Number.isFinite(jetztRang) && Number.isFinite(abschnitt.rang)
        && abschnitt.aktion.startsWith(B + "/") && jetztRang < abschnitt.rang) {
      fehlversuch = { wall: Date.now(), aktion: abschnitt.aktion,
        verlust: abschnitt.rang - jetztRang, rangVor: abschnitt.rang };
    }
    // Abschnitte unter zehn Sekunden sind Umschaltzucken, keine Arbeit.
    if (dauer >= 10_000) {
      const zeile = JSON.stringify({
        von: abschnitt.von, bis: Date.now(), aktion: abschnitt.aktion,
        grund: abschnitt.grund, rangVon: abschnitt.rang, rangBis: jetztRang,
        ausdauerVon: abschnitt.ausdauer, ausdauerBis: holeAusdauer(),
      }) + String.fromCharCode(10);
      try {
        haengeAnProtokoll(zeile);
      } catch (e) { /* Protokoll ist Beiwerk, nie ein Grund zum Abbruch */ }
    }
    abschnitt = null;
    try { nachHome(ns, OFFEN, ""); } catch { /* siehe oben */ }
  };

  // DER OFFENE ABSCHNITT UEBERLEBT JETZT EINEN NEUSTART (28.08., 23:45).
  //
  // Er lebte nur im Speicher und wurde erst beim Aktionswechsel geschrieben,
  // also warf jeder `WERKZEUG blade.js`-Neustart ihn weg. Am 28.08. riss das
  // eine Luecke von 43 Minuten in `data/aktionen.txt` - ausgerechnet um die
  // beiden Eingriffe herum, deren Wirkung man daran messen wollte.
  const merkeOffen = (jetztRang) => {
    if (!abschnitt) return;
    try {
      // AUCH DER OFFENE ABSCHNITT GEHOERT NACH home (04.09.2026, 19:45).
      //
      // Der Fix vom 28.08. sollte ihn einen Neustart ueberleben lassen. Er
      // ueberlebte einen Neustart auf DEMSELBEN Wirt - bei `hostRule:
      // "werkbank"` ist der Wirtswechsel aber der Normalfall, und dann war
      // er weg. Belegt am 04.09.: `bladeoffen.txt` lag auf home, waehrend
      // blade.js auf werk-0 lief. Die 43-Minuten-Luecke, die den Fix
      // ausgeloest hat, konnte so weiterhin entstehen.
      nachHome(ns, OFFEN, JSON.stringify({ ...abschnitt, bis: Date.now(),
        rangBis: jetztRang }));
    } catch { /* Protokoll ist Beiwerk */ }
  };
  // Wiederanlauf: nachtragen, was beim letzten Lauf offen war. Ende und
  // Endrang sind der zuletzt gemerkte Stand, nicht der jetzige - dazwischen
  // lag der Neustart. `abgebrochen: true` markiert die Zeile, damit eine
  // Auswertung sie von einem sauber geschlossenen Abschnitt unterscheiden kann.
  try {
    const rest = liesVonHome(ns, OFFEN);
    if (rest && rest.trim()) {
      const a = JSON.parse(rest);
      if (a.bis - a.von >= 10_000) {
        // UEBER DENSELBEN WEG WIE DER ABSCHNITTSWECHSEL (04.09.2026).
        //
        // Hier stand dieselbe Anhaengen-und-schieben-Folge ein zweites Mal -
        // und sie hat den Fix vom 04.09., 18:45 NICHT bekommen, weil nur die
        // andere Stelle angefasst wurde. Ein Skeptiker hat es gefunden: auf
        // einem Wirt ohne eigene Fassung haette dieser Zweig die Historie auf
        // home durch eine einzige Zeile ersetzt, und zwar ausgerechnet beim
        // WIEDERANLAUF - also genau dann, wenn blade.js gerade den Wirt
        // gewechselt haben kann.
        haengeAnProtokoll(JSON.stringify({
          von: a.von, bis: a.bis, aktion: a.aktion, grund: a.grund,
          rangVon: a.rang, rangBis: a.rangBis, ausdauerVon: a.ausdauer,
          ausdauerBis: null, abgebrochen: true,
        }) + String.fromCharCode(10));
      }
      nachHome(ns, OFFEN, "");
    }
  } catch { /* ein kaputter Rest darf den Start nicht kosten */ }

  // WAS EINE AKTION AN AUSDAUER KOSTET - AUS DEM EIGENEN PROTOKOLL
  // (26.08.2026, 09:52).
  //
  // Seit dem Krankenhaus-Hebel ist die Ausdauer der einzige Grund zu ruhen,
  // und sie kostet 55 Prozent der Zeit. Damit zaehlt nicht mehr Rang je
  // MINUTE, sondern Rang je AUSDAUERPUNKT - die Minuten sind reichlich da,
  // die Ausdauer ist knapp.
  //
  // Gemessen 09:45 ueber 295 Abschnitte (tools/ratencheck.js):
  //   Tracking        2,180 Rang/min   0,533 je Ausdauer   1,17 je Lauf
  //   Bounty Hunter   1,710 Rang/min   0,989 je Ausdauer   1,78 je Lauf
  // Die beiden Kennzahlen widersprechen sich, und ueber den vollen Zyklus aus
  // Arbeit und Ruhe gewinnt Bounty Hunter um Faktor 1,44.
  //
  // Die Kosten werden NICHT geschaetzt, sondern aus data/aktionen.txt
  // gerechnet - derselben Datei, die dieses Skript selbst fuellt. Damit
  // kalibriert sich die Auswahl mit jedem Aktionslevel neu, statt auf einer
  // Tabelle von heute stehen zu bleiben.
  let kostenStand = 0;
  let kosten = new Map();
  let kostenSchnitt = null;
  // Ausdauer-Regeneration je Minute waehrend der Arbeit, gemessen in
  // kostenAktualisieren(); null = unbekannt oder nicht bindend.
  let regenR = null;
  let regenMax = NaN;   // maxStamina zum Zeitpunkt der Messung
  // DIE SPIELFORMEL GILT, DIE MESSUNG IST NUR RUECKFALL (31.12.2026).
  // `regenR` lebt nur im Skript. Nach jedem Neustart fehlte es, bis wieder
  // 5 min Kammer im Protokoll standen, und beste() rechnete Vertraege mit
  // Arbeitsanteil 1.
  // Beleg BN7.1, 31.12.: Der Waechter beendete blade.js um 00:53 mitten in
  // einer Raid-Phase, danach "Vertrag (Ertrag 2,57 vor Operation Raid 2,18)"
  // und 22 min Vertraege und Kammer; Tracking verbraucht 5,1 je Minute bei
  // 1,7 Erholung, real also rund 1,2. Erst um 01:16 lief wieder Raid.
  // Die Messung hat keinen Vorrang (Skeptiker 31.12.): Nach dem Einbau um
  // 03:46 zaehlte sie Kammerphasen von davor (2,04 statt 1,58), und sie
  // teilt durch Wanduhr, das Spiel rechnet in Spielzeit - bei Bonuszeit
  // kaeme ein Vielfaches heraus.
  const regenNow = () => {
    try {
      const p = ns.getPlayer();
      const value = staminaRegenPerMin(p.skills.agility, ns.bladeburner.getStamina()[1], {
        evasive: ns.bladeburner.getSkillLevel("Evasive System"),
        reaper: ns.bladeburner.getSkillLevel("Reaper"),
        cybersEdge: ns.bladeburner.getSkillLevel("Cyber's Edge"),
      }, p.mults.bladeburner_stamina_gain);
      if (value !== null) return { value, source: "formula" };
    } catch { /* dann die Messung */ }
    if (Number.isFinite(regenR) && regenR > 0) return { value: regenR, source: "measured" };
    return { value: null, source: null };
  };
  const kostenAktualisieren = () => {
    // Alle fuenf Minuten reicht: Die Werte aendern sich mit dem Aktionslevel,
    // und das steigt mit jedem zehnten Erfolg.
    if (Date.now() - kostenStand < 5 * 60_000) return;
    kostenStand = Date.now();
    try {
      // Auch hier von home: der lokale Stand kann beim Start fehlen oder
      // veraltet sein, und daraus werden die Ausdauerkosten je Aktion
      // abgeleitet - eine Entscheidung, kein Bericht.
      const roh = liesVonHome(ns, "data/aktionen.txt");
      if (!roh) return;
      const zeilen = roh.split(String.fromCharCode(10)).filter((z) => z.trim());
      const neu = new Map();
      // Nur die juengsten dreihundert Abschnitte: Aeltere stammen aus einer
      // Zeit mit anderen Aktionsleveln und verfaelschen den Schnitt.
      for (const z of zeilen.slice(-300)) {
        let d;
        try { d = JSON.parse(z); } catch { continue; }
        if (!Number.isFinite(d.ausdauerVon) || !Number.isFinite(d.ausdauerBis)) continue;
        if (d.ausdauerBis >= d.ausdauerVon) continue;   // Ruhephase, kein Verbrauch
        const e = neu.get(d.aktion) || { aus: 0, n: 0 };
        e.aus += d.ausdauerVon - d.ausdauerBis;
        e.n++;
        neu.set(d.aktion, e);
      }
      const fertig = new Map();
      for (const [name, e] of neu) {
        // Unter fuenf Abschnitten ist der Schnitt Rauschen.
        if (e.n >= 5) fertig.set(name, e.aus / e.n);
      }
      kosten = fertig;
      const werte = [...fertig.values()];
      kostenSchnitt = werte.length
        ? werte.reduce((n, v) => n + v, 0) / werte.length : null;
      // REGENERATION AUS DEN KAMMERPHASEN (11.12.2026), fuer den
      // Arbeitsanteil in beste(). Rechnung wie src/bbspann.js (dort geeicht:
      // Formel und Kammerphasen stimmen auf 1,35 ueberein): juengste Phasen
      // zuerst, bis 20 Minuten, Phasen unter 0,5 min verworfen, je Abschluss
      // die Kammerzulage (1 % maxStamina) abgezogen. NUR Phasen der letzten
      // zwei Stunden - aeltere stammen aus einer Lage mit anderer Agilitaet
      // und wuerden den Ausdauerdruck falsch ansetzen. Ohne jede Messung
      // seit dem Skriptstart bleibt regenR null. Seit 31.12.2026 ist der
      // Wert nur noch Rueckfall hinter der Spielformel (regenNow).
      //
      // Nur Phasen mit Grund "Ausdauer", die nicht an maxStamina anstossen
      // (Skeptiker 11.12., Befund 2): Eine HP-Kammer laeuft lange weiter,
      // waehrend die Ausdauer schon voll ist - 30 min mit +15 haetten R auf
      // 0,2 statt 1,4 gedrueckt, und der Anteil haette sich zur verworfenen
      // Wahl "Rang je Ausdauerpunkt" verengt.
      let rZeit = 0, rGewinn = 0, rAbschl = 0;
      const rAb = Date.now() - 2 * 3600000;
      let maxJetzt = NaN;
      try { maxJetzt = ns.bladeburner.getStamina()[1]; } catch { maxJetzt = NaN; }
      for (let i = zeilen.length - 1; i >= 0 && rZeit < 20; i--) {
        let d;
        try { d = JSON.parse(zeilen[i]); } catch { continue; }
        if (!(d.bis >= rAb)) break;
        if (d.aktion !== "General/Hyperbolic Regeneration Chamber") continue;
        if (!String(d.grund || "").includes("Ausdauer")) continue;
        if (!Number.isFinite(d.ausdauerVon) || !Number.isFinite(d.ausdauerBis)) continue;
        if (!(maxJetzt > 0) || d.ausdauerBis >= 0.9 * maxJetzt) continue;
        const dt = (d.bis - d.von) / 60000;
        if (!(dt >= 0.5)) continue;
        rZeit += dt; rGewinn += d.ausdauerBis - d.ausdauerVon;
        rAbschl += Math.floor(dt + 0.001);
      }
      const zulage = maxJetzt > 0 ? maxJetzt * 0.01 : 0;
      const rNeu = rZeit >= 5 ? (rGewinn - rAbschl * zulage) / rZeit : null;
      // DIE MESSUNG BLEIBT STEHEN (Skeptiker 11.12., Befund 1). Faehrt der
      // Bot nach der Umstellung Raid mit Diplomacy-Pausen, braucht er die
      // Kammer kaum noch - ohne neue Phase fiele R nach zwei Stunden weg,
      // der Anteil wieder auf 1, und Tracking gewaenne erneut: ein Pendel
      // mit 2-h-Periode. Also gilt der letzte Messwert weiter, bis eine
      // neue Messung ihn ersetzt. Verworfen wird er nur, wenn maxStamina
      // unter 80 % des Messstands faellt (Augmentierungs-Einbau setzt die
      // Agilitaet zurueck); ein Knotenwechsel startet das Skript ohnehin neu.
      if (Number.isFinite(rNeu) && rNeu > 0) {
        regenR = rNeu; regenMax = maxJetzt;
      } else if (regenR !== null && !(maxJetzt >= 0.8 * regenMax)) {
        regenR = null; regenMax = NaN;
      }
    } catch (e) { /* Protokoll fehlt: dann eben nach Zeit */ }
  };

  // --- Black-Op-Chance, Schwelle und Spannen-Aufloesung ----------------------
  //
  // KEIN TEIL VON `waehle()` MEHR (03.10.2026). Dieser ganze Block stand bis
  // heute im Rumpf von `waehle()` und wurde bei jedem Aufruf neu angelegt.
  // Vier Stellen AUSSERHALB riefen ihn trotzdem auf: `etwasFahrbarJetzt()` und
  // `klemmFaktor()` (spanneGenau, blackOpChance) sowie der Gym-Zweig der
  // Hauptschleife (blackOpChance, blackOpSchwelle). Dort sind die Namen nicht
  // definiert - ReferenceError, jedes Mal vom umgebenden try/catch still
  // geschluckt. Folgen: Eine faellige Black Op holte die Figur nie aus dem
  // Gym (tot seit dem Einbau am 28.08.), `fahrbar` stand seit D2 (27.09.)
  // immer auf false, und `klemmFaktor()` lieferte seit D2 immer 1. Gefunden
  // per acorn-Scope-Pruefung; tools/test-scope-tot.js prueft das jetzt fuer
  // alle src/*.js.
  //
  // Die Funktionen lesen nur Konstanten, ns und `spanne`, keinen Zustand aus
  // `waehle()` (acorn-Pruefung 03.10.) - innerhalb von `waehle()` rechnen sie
  // also genau wie vorher. Einzige Ausnahme: `endspielFehlerGemeldet` lebt
  // jetzt ueber die Runden; vorher wurde es bei jedem `waehle()` neu angelegt,
  // und die "nur einmal sagen"-Meldung kam bei kaputter Schranke jede Runde.

  // DIE BLACK-OP-CHANCE WIRD GERECHNET, NICHT GESCHAETZT (27.08.2026, 18:22).
  //
  // `getActionEstimatedSuccessChance` liefert ein Paar [min, max], und bis
  // heute entschied hier `min`. Bei Black Ops ist diese Spanne aber ein
  // ARTEFAKT: `Actions/BlackOperation.ts:55-61` gibt fuer
  // `getPopulationSuccessFactor()` und `getChaosSuccessFactor()` fest 1
  // zurueck, also ist in `getSuccessRange` (`Actions/Action.ts:144-167`)
  // `est === real` und `diff = 0` - und trotzdem wird danach `low *= r`
  // mit `r = city.pop/city.popEst` gerechnet. Die Bevoelkerungsschaetzung
  // wirkt auf Black Ops gar nicht, verzerrt aber die Anzeige.
  //
  // Verifiziert im Spiel um 18:19 (`src/chance.js`, `data/chance.json`):
  //     API-Paar   min 0,2955   max 0,3064
  //     gerechnet             0,3064   <- deckungsgleich mit max
  // Der Motor entschied auf 0,2955, wahr waren 0,3064. Heute sind das
  // 3,7 Prozent; um 17:41 waren es 11, und `popEst` kann bis zum
  // Anderthalbfachen danebenliegen (`City.ts:23`), also bis zu 33.
  //
  // Nachbau von `Action.getSuccessChance` (`Actions/Action.ts:169-196`).
  // Gibt `null` zurueck, wenn die Aktionsdaten fehlen - dann faellt die
  // Entscheidung wie bisher auf `min`, also auf die vorsichtige Seite.
  // ALLE 21 BLACK OPS, AUS DEM QUELLCODE ERZEUGT (27.08.2026, 19:52).
  //
  // Bis hierher stand nur Typhoon drin, und fuer alles andere fiel die
  // Entscheidung auf `s.min` zurueck - also auf die Zahl, die bei Black
  // Ops reines Bevoelkerungsrauschen ist. Typhoon fiel um 19:51, damit war
  // der Rueckfall ab sofort der Normalfall gewesen.
  //
  // Erzeugt aus `reference/bitburner-src/src/Bladeburner/data/
  // BlackOperations.ts`, nicht abgetippt: 21 Aktionen mit je sieben
  // Gewichten und sieben Decays sind 294 Zahlen, und eine falsche davon
  // faellt nie auf.
  //
  // Beim Extrahieren aufgefallen und sofort wichtig: **Operation Zero ist
  // `isStealth`, nicht `isKill`.** Short-Circuit (Stufe 30) wirkt darauf
  // GAR NICHT, Cloak dagegen schon - und Cloak stand auf Stufe 0. Von den
  // 21 Black Ops sind 15 isKill, 3 isStealth und 3 keins von beidem.
  const BLACKOP_DATEN = {
    "Operation Typhoon": {
      baseDifficulty: 2000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Zero": {
      baseDifficulty: 2500, isKill: false, isStealth: true,
      weights: { hacking: 0.2, strength: 0.15, defense: 0.15, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation X": {
      baseDifficulty: 3000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Titan": {
      baseDifficulty: 4000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Ares": {
      baseDifficulty: 5000, isKill: true, isStealth: false,
      weights: { strength: 0.25, defense: 0.25, dexterity: 0.25, agility: 0.25 },
      decays: { strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Archangel": {
      baseDifficulty: 7500, isKill: true, isStealth: false,
      weights: { strength: 0.2, defense: 0.2, dexterity: 0.3, agility: 0.3 },
      decays: { strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Juggernaut": {
      baseDifficulty: 10000, isKill: true, isStealth: false,
      weights: { strength: 0.25, defense: 0.25, dexterity: 0.25, agility: 0.25 },
      decays: { strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Red Dragon": {
      baseDifficulty: 12500, isKill: true, isStealth: false,
      weights: { hacking: 0.05, strength: 0.2, defense: 0.2, dexterity: 0.25, agility: 0.25, intelligence: 0.05 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation K": {
      baseDifficulty: 15000, isKill: true, isStealth: false,
      weights: { hacking: 0.05, strength: 0.2, defense: 0.2, dexterity: 0.25, agility: 0.25, intelligence: 0.05 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Deckard": {
      baseDifficulty: 20000, isKill: true, isStealth: false,
      weights: { strength: 0.24, defense: 0.24, dexterity: 0.24, agility: 0.24, intelligence: 0.04 },
      decays: { strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Tyrell": {
      baseDifficulty: 25000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Wallace": {
      baseDifficulty: 30000, isKill: true, isStealth: false,
      weights: { strength: 0.24, defense: 0.24, dexterity: 0.24, agility: 0.24, intelligence: 0.04 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Shoulder of Orion": {
      baseDifficulty: 35000, isKill: false, isStealth: true,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Hyron": {
      baseDifficulty: 40000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Morpheus": {
      baseDifficulty: 45000, isKill: false, isStealth: true,
      weights: { hacking: 0.05, strength: 0.15, defense: 0.15, dexterity: 0.3, agility: 0.3, intelligence: 0.05 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Ion Storm": {
      baseDifficulty: 50000, isKill: true, isStealth: false,
      weights: { strength: 0.24, defense: 0.24, dexterity: 0.24, agility: 0.24, intelligence: 0.04 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Annihilus": {
      baseDifficulty: 55000, isKill: true, isStealth: false,
      weights: { strength: 0.24, defense: 0.24, dexterity: 0.24, agility: 0.24, intelligence: 0.04 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Ultron": {
      baseDifficulty: 60000, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Centurion": {
      baseDifficulty: 70000, isKill: false, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Vindictus": {
      baseDifficulty: 75000, isKill: false, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
    "Operation Daedalus": {
      baseDifficulty: 80000, isKill: false, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, intelligence: 0.75 },
    },
  };

  // `mult = 1 + baseMult*stufe/100`, multiplikativ (`Bladeburner.ts:778-783`)
  const SKILL_WIRKUNG = {
    "Blade's Intuition": { SuccessChanceAll: 3 },
    "Short-Circuit": { SuccessChanceKill: 5.5 },
    "Cloak": { SuccessChanceStealth: 5.5 },
    "Digital Observer": { SuccessChanceOperation: 4 },
    "Reaper": { EffStr: 2, EffDef: 2, EffDex: 2, EffAgi: 2 },
    "Evasive System": { EffDex: 4, EffAgi: 4 },
    "Tracer": { SuccessChanceContract: 4 },
  };
    // DIE BLACK-OP-SCHWELLE HAENGT AM RAID-VORRAT (27.08.2026, 22:10).
  //
  // Die 0,90 von 21:55 ruhen auf einer Annahme: dass Raid mit 98,3 Rang je
  // Minute die bessere Verwendung der Zeit ist. Das gilt nur, solange es
  // Gemeinden gibt - `Operation.getSuccessChance` gibt **0** zurueck, sobald
  // `comms <= 0` (`Actions/Operation.ts:63-68`), und jeder Erfolg
  // verbraucht eine (`Bladeburner.ts:836`). Ueber alle sechs Staedte sind es
  // 384, also rund 45.000 Rang.
  //
  // Ohne diese Regel waere der Bot nach dem letzten Raid in eine Falle
  // gelaufen: Er haette auf eine Chance gewartet, die er sich ohne Raid nur
  // noch aus Vertraegen erarbeiten kann - bei 8,7 Rang je Minute statt 98.
  // Das ist kein hypothetischer Fall, sondern der sichere Endzustand dieses
  // Knotens.
  //
  // Gezaehlt wird ueber alle Staedte, nicht nur die aktuelle: Die
  // Rundreise-Regel in Block 2a wechselt selbsttaetig dorthin, wo noch etwas
  // liegt.
  // DIE SCHWELLE FOLGT DEM EINSATZ, NICHT NUR DEM RAID-VORRAT (28.08.2026, 07:52).
  //
  // Bis hierher gab es zwei feste Werte, und gewaehlt wurde zwischen ihnen
  // nach dem Raid-Vorrat: Ist genug da, wird vorsichtig gefeuert (0,90), ist
  // wenig da, lohnt das Risiko (0,40), weil die Alternative schwach ist.
  //
  // Das ist fuer die fruehen Operationen richtig und fuer die spaeten falsch,
  // denn `rankLoss` waechst schneller als `rankGain`
  // (`Bladeburner/data/BlackOperations.ts`):
  //
  //     Nr  Operation      rankGain   rankLoss   Break-even p*
  //      8  Red Dragon          500         50       0,091
  //     18  Ultron           10.000      2.000       0,167
  //     19  Centurion        15.000      5.000       0,250
  //     20  Vindictus        20.000     20.000       0,500   <- Verlust = Gewinn
  //     21  Daedalus         40.000     10.000       0,200
  //
  // **Bei Vindictus kostet ein Fehlschlag genau so viel Rang wie ein Erfolg
  // einbringt.** Mit Schwelle 0,40 waere der Rang-Erwartungswert dort negativ
  // (0,4 x 20.000 - 0,6 x 20.000 = -4.000 je Versuch), und der Bot wuerde sich
  // in einer Schleife selbst zurueckwerfen - bei der Rate von 226 Rang je
  // Minute sind 4.000 Rang rund achtzehn Minuten je Fehlversuch.
  //
  // Die untere Grenze ist deshalb `p* + Sicherheitsabstand`, mit
  // `p* = rankLoss / (rankGain + rankLoss)` - dem Punkt, an dem der
  // Erwartungswert null wird. Der Abstand von 0,25 ist nicht gegriffen: Er
  // deckt den zweiten Posten ab, den die reine Rangrechnung uebersieht - die
  // ZEIT. Ein Fehlversuch kostet die volle Aktionsdauer, und Black Ops haben
  // `getActionTimePenalty()` 1,5 (`Actions/BlackOperation.ts:51-53`).
  //
  // Die Tabelle ist aus `BlackOperations.ts` ERZEUGT, nicht abgetippt.
  const BLACKOP_EINSATZ = {
      "Operation Typhoon": { rankGain: 50, rankLoss: 10 }, // p* = 0.167
      "Operation Zero": { rankGain: 60, rankLoss: 15 }, // p* = 0.200
      "Operation X": { rankGain: 75, rankLoss: 15 },    // p* = 0.167
      "Operation Titan": { rankGain: 100, rankLoss: 20 }, // p* = 0.167
      "Operation Ares": { rankGain: 125, rankLoss: 20 }, // p* = 0.138
      "Operation Archangel": { rankGain: 200, rankLoss: 20 }, // p* = 0.091
      "Operation Juggernaut": { rankGain: 300, rankLoss: 40 }, // p* = 0.118
      "Operation Red Dragon": { rankGain: 500, rankLoss: 50 }, // p* = 0.091
      "Operation K": { rankGain: 750, rankLoss: 60 },   // p* = 0.074
      "Operation Deckard": { rankGain: 1000, rankLoss: 75 }, // p* = 0.070
      "Operation Tyrell": { rankGain: 1500, rankLoss: 100 }, // p* = 0.063
      "Operation Wallace": { rankGain: 2000, rankLoss: 150 }, // p* = 0.070
      "Operation Shoulder of Orion": { rankGain: 2500, rankLoss: 500 }, // p* = 0.167
      "Operation Hyron": { rankGain: 3000, rankLoss: 1000 }, // p* = 0.250
      "Operation Morpheus": { rankGain: 4000, rankLoss: 1000 }, // p* = 0.200
      "Operation Ion Storm": { rankGain: 5000, rankLoss: 1000 }, // p* = 0.167
      "Operation Annihilus": { rankGain: 7500, rankLoss: 1000 }, // p* = 0.118
      "Operation Ultron": { rankGain: 10000, rankLoss: 2000 }, // p* = 0.167
      "Operation Centurion": { rankGain: 15000, rankLoss: 5000 }, // p* = 0.250
      "Operation Vindictus": { rankGain: 20000, rankLoss: 20000 }, // p* = 0.500
      "Operation Daedalus": { rankGain: 40000, rankLoss: 10000 }, // p* = 0.200
  };
  const EINSATZ_ABSTAND = 0.25;
  // DER RANG-ERWARTUNGSWERT IST DIE FALSCHE GROESSE (28.08.2026, 16:12).
  //
  // Die Regel oben ruht auf einem Satz, der nicht stimmt: "Mit Schwelle 0,40
  // waere der Rang-Erwartungswert bei Vindictus negativ, und der Bot wuerde
  // sich in einer Schleife selbst zurueckwerfen."
  //
  // **Ein verlorener Rang kostet keinen einzigen Skillpunkt.** `changeRank`
  // vergibt sie gegen `maxRank` (`Bladeburner.ts:1283-1291`), und
  // `maxRank = Math.max(rank, maxRank)` faellt nie (`:1273`). Der Rang ist
  // in diesem Knoten kein Guthaben, sondern ein Durchlaufposten: Er zaehlt
  // ueber die Skillpunkte, die er einmal erzeugt hat, und ueber die
  // `reqdRank`-Schranke der naechsten Black Op. Sonst nichts.
  //
  // Damit ist der einzige echte Preis eines Fehlschlags **Zeit**: die
  // Aktionsdauer plus die Minuten, bis der Rang die Schranke wieder
  // ueberschreitet. Gerechnet 16:10 mit den gemessenen Zahlen (Chancenbahn aus
  // 15:51 und 16:08, Dauer aus `Action.ts:105-121`, Rate 1.846 Rang/min),
  // erwartete Zeit bis die Aktion faellt:
  //
  //     Schwelle          0,30   0,35   0,45   0,50   0,75   0,90
  //     Centurion          20     20     24     28     53     69
  //     Vindictus          29     29     34     38     62 <-  78
  //     Daedalus           27     27     36 <-  40     68     86
  //
  // Die Pfeile sind die Schwellen, die die alte Regel setzt. Sie kosten
  // zusammen rund **50 Minuten** - bei drei verbleibenden Aktionen und einem
  // Knoten, der sonst in einer Stunde zu Ende ist.
  //
  // Die Selbstzurueckwerf-Schleife kann es ausserdem gar nicht geben: Ein
  // Fehlschlagzyklus bei Vindictus dauert 8,6 min Aktion + 10,8 min
  // Wiederaufholen und bringt dabei 1.846 x 19,4 = **35.800 Rang** ein, gegen
  // 20.000 Verlust. Netto positiv.
  //
  // Die alte Regel bleibt trotzdem stehen - fuer den Fall, in dem sie
  // wirklich greift: Wenn der Rang die Schranke nur knapp ueberschreitet,
  // wirft ein Fehlschlag den Bot unter `reqdRank` zurueck, und dann kostet
  // er echte Wartezeit. Gemessen wird deshalb der **Ueberschuss**, nicht der
  // Erwartungswert.
  const einsatzSchwelle = (name) => {
    const e = BLACKOP_EINSATZ[name];
    // Unbekannter Name: auf die vorsichtige Seite, nicht auf die billige.
    if (!e) return SICHER_BLACKOP;
    try {
      const ueberschuss = ns.bladeburner.getRank() - ns.bladeburner.getBlackOpRank(name);
      // Traegt der Vorsprung den Verlust, kostet ein Fehlschlag nur die
      // Aktionsdauer - und dann ist frueh feuern schneller als warten.
      if (ueberschuss >= e.rankLoss) return SICHER_BLACKOP;
    } catch { /* API unbekannt: unten weiter, vorsichtig */ }
    // rankGain kommt mit dem Knotenfaktor an, rankLoss nicht (Formulas.ts:39-40).
    const stern = e.rankLoss / (e.rankGain * BB_RANK_MULT + e.rankLoss);
    return Math.min(0.95, stern + EINSATZ_ABSTAND);
  };

  // Endspiel = der Rang traegt schon die letzte Black Op. Erst dann ist
  // "Zeit bis zum Fall der Aktion" die richtige Groesse (Block bei
  // SICHER_BLACKOP_FRUEH).
  let endspielFehlerGemeldet = false;
  const imEndspiel = () => {
    try {
      const schranke = ns.bladeburner.getBlackOpRank(DAEDALUS);
      return Number.isFinite(schranke) && ns.bladeburner.getRank() >= schranke;
    } catch (e) {
      // Einmal sagen, sonst faehrt der Bot wochenlang still mit 0,90 auch
      // fuer die letzten Black Ops (Skeptiker 11.09.).
      if (!endspielFehlerGemeldet) {
        endspielFehlerGemeldet = true;
        sag("Daedalus-Schranke nicht lesbar (" + String(e).slice(0, 80)
          + ") - Black-Op-Schwelle bleibt bei " + SICHER_BLACKOP_FRUEH);
      }
      return false;
    }
  };

  const blackOpSchwelle = (name) => {
    if (!imEndspiel()) return Math.max(SICHER_BLACKOP_FRUEH, einsatzSchwelle(name));
    if (!RAID_AN) return Math.max(SICHER_BLACKOP_OHNE_RAID, einsatzSchwelle(name));
    let gesamt = 0;
    try {
      for (const stadt of STAEDTE) {
        try { gesamt += ns.bladeburner.getCityCommunities(stadt); } catch { /* Stadt unbekannt */ }
      }
    } catch { return SICHER_BLACKOP; }
    const vorrat = gesamt >= RAID_VORRAT_GESAMT_MIN
      ? SICHER_BLACKOP : SICHER_BLACKOP_OHNE_RAID;
    return Math.max(vorrat, einsatzSchwelle(name));
  };

  // Zaehler aus Action.getSuccessChance (Action.ts:169-196) ohne den
  // Bevoelkerungsfaktor - gemeinsam fuer Black Ops, Operationen, Vertraege.
  const competenceOf = (a, team) => {
      const mult = {};
      for (const [skill, wirkungen] of Object.entries(SKILL_WIRKUNG)) {
        const stufe = ns.bladeburner.getSkillLevel(skill);
        if (!stufe) continue;
        for (const [was, basis] of Object.entries(wirkungen)) {
          mult[was] = (mult[was] ?? 1) * (1 + (basis * stufe) / 100);
        }
      }
      const m = (was) => mult[was] ?? 1;
      const sp = ns.getPlayer();
      const sk = sp.skills;
      const [aus, ausMax] = ns.bladeburner.getStamina();
      const eff = {
        hacking: sk.hacking,
        strength: sk.strength * m("EffStr"),
        defense: sk.defense * m("EffDef"),
        dexterity: sk.dexterity * m("EffDex"),
        agility: sk.agility * m("EffAgi"),
        charisma: sk.charisma * m("EffCha"),
        intelligence: sk.intelligence,
      };
      let c = 0;
      for (const stat of Object.keys(a.weights)) {
        if (!a.weights[stat]) continue;
        c += a.weights[stat] * Math.pow(eff[stat], a.decays[stat]);
      }
      c *= 1 + (0.75 * Math.pow(sk.intelligence, 0.8)) / 600;   // Intelligenz
      c *= Math.min(1, aus / (0.5 * ausMax));                   // Ausdauerstrafe
      c *= Math.pow(team + 1, 0.05);                            // Truppbonus
      c *= m("SuccessChanceAll");
      // Black Ops zaehlen als Operation
      c *= m(a.isContract ? "SuccessChanceContract" : "SuccessChanceOperation");
      if (a.isStealth) c *= m("SuccessChanceStealth");
      if (a.isKill) c *= m("SuccessChanceKill");
      c *= sp.mults.bladeburner_success_chance ?? 1;
      return c;
  };
  const blackOpChance = (name) => {
    const a = BLACKOP_DATEN[name];
    if (!a) return null;
    try {
      let team = 0;
      try { team = ns.bladeburner.getTeamSize(B, name); } catch { /* kein Trupp */ }
      const wert = Math.min(1, competenceOf(a, team) / a.baseDifficulty);
      return Number.isFinite(wert) ? wert : null;
    } catch { return null; }
  };

  // D2: EXAKTE CHANCE STATT SPANNENMINIMUM, WENN EINE BLACK OP OFFEN IST
  // (Audit 4#2, 26.09.2026).
  //
  // getSuccessRange (Action.ts:144-167) ist deterministisch: aus
  // [est-d, est+d] wird GENAU eine Grenze mit r = pop/popEst verzerrt - bei
  // r<1 die untere (der schaedliche Fall, s.min faellt gegen 0), sonst die
  // obere (nach oben bei 1 geklemmt). Black Ops haben Bevoelkerungsfaktor
  // immer 1 (BlackOperation.ts:55-61), ihr Paar ist also [real*r, real]
  // bzw. [real, real*r] - und `real` kennt der Bot fuer sie schon exakt
  // (blackOpChance oben, gegen Action.ts:169-196 geprueft). Aus dem Paar
  // und `real` folgt r rueckwaerts, und mit r ist die wahre Chance jeder
  // anderen Aktion DERSELBEN STADT geschlossen bestimmbar (die
  // Bevoelkerungsschaetzung ist je Stadt gespeichert, nicht je Aktion).
  //
  // Geeicht in tools/test-d2-wahre-chance.js (Monte Carlo gegen einen
  // lokalen Nachbau von Action.ts, wie im Audit mit scratchpad/audit/
  // spanne2.js: 0 Fehler > 1e-9 unter den "sicheren" Faellen). Der
  // Bruchteil, der nicht bestimmbar ist (Black-Op-Obergrenze bei r>=1 auf 1
  // geklemmt - `sicher: false` unten), war dort 14 % und ist gerade der
  // Fall, in dem `s.min` ohnehin schon unverzerrt ist.
  // Reine Funktion, ohne ns-Zugriff - so extrahiert und geeicht in
  // tools/test-d2-wahre-chance.js (Monte Carlo, 100.000 Faelle).
  const rAusBlackOp = (bo, boReal) => {
    const EPS = 1e-12;
    if (bo.min < boReal - EPS) return { r: bo.min / boReal, sicher: true };
    if (bo.max > boReal + EPS && bo.max < 1) return { r: bo.max / boReal, sicher: true };
    if (bo.max >= 1 && boReal < 1) return { r: 1 / boReal, sicher: false };
    // SKEPTIKER-FUND 3 (27.09.2026): boReal selbst schon >= 1 (voller
    // Erfolg) UND die gemeldete Spanne ebenfalls auf 1 geklemmt
    // (bo.min >= boReal) - r ist hier UNSICHTBAR, weil jedes r>=1 nach der
    // eigenen Klemmung ebenfalls bo.min=bo.max=1 erzeugt haette. Ohne diese
    // Zeile fiel dieser Fall in den Fallback darunter (r:1, sicher:true)
    // und chanceAusR() ueberschaetzte andere Aktionen derselben Stadt
    // (Beleg im Audit: 0.705 statt tatsaechlich 0.6).
    if (boReal >= 1 - EPS && bo.min >= boReal - EPS) return { r: 1, sicher: false };
    return { r: 1, sicher: true };
  };
  // Rein: die echte Bevoelkerung einer Stadt aus popEst und dem dort
  // bestimmten r = pop/popEst (04.10.2026, Stadtwahl). Unsicheres oder
  // fehlendes r: popEst unveraendert - das Verhalten vor dem Probenwechsel.
  //
  // Unsicher mit r > 1 (Black-Op-Obergrenze bei 1 geklemmt, rAusBlackOp
  // liefert dann r = 1/boReal) heisst: die echte Bevoelkerung ist MINDESTENS
  // popEst * r. Diese Untergrenze nehmen, nicht popEst - sonst faellt eine
  // gut gefuellte Stadt beim Kippen von sicher auf unsicher (boReal steigt,
  // naechste Black Op) auf popEst zurueck und verliert gegen eine sicher
  // bestimmte Nachbarstadt, die in Wahrheit nicht besser ist (Skeptiker
  // 04.10., Befund 1).
  // STADTWAHL NACH WERT, NICHT NACH GEMEINDEN (23.10.2026). Rein, getestet
  // in tools/test-rundreise-wert.js.
  //
  // Befund BitNode 7.3 ab Spielstunde 43 (Sicherungen 22./23.10.,
  // nachgerechnet mit tools/bbrank/bbmodel.mjs): Volhaven hatte 2
  // Gemeinden, aber 1,75 Mrd echte Bevoelkerung bei Chaos um 45, und der
  // Bot wusste es (r = 1,36 aus der Black-Op-Spanne, Probe 23.10. 15:31).
  // Ishima hatte 5-18 Gemeinden bei echt 0,17-0,41 Mrd. Die grobe Regel
  // liess Staedte unter RAID_VORRAT_MIN nicht zu, und die Rundreise zog bei
  // unter RAID_VORRAT_MIN zur Stadt mit den meisten Gemeinden, egal wie
  // leer. Elf Stunden Ishima: gemessen 522 Rang/h, waehrend Assassination
  // in Volhaven bei 96 % Chance im Modell 1.280 Rang/h gegeben haette
  // (Modell geeicht: 53 Sicherungsfenster, beobachtet/gerechnet 1,00 +-
  // 0,05; Skeptiker Zahlen 23.10.) - Faktor 2,5, und mit der Stufe waechst
  // er.
  // Gemeinden braucht nur Raid; die Bevoelkerung wirkt auf jede Aktion
  // ausser Black Ops.
  //
  // Zwei Regeln, mit Hysterese (Skeptiker Alltag 23.10., Befund 1):
  //  - Die grobe Regel darf in eine Stadt unter RAID_VORRAT_MIN Gemeinden
  //    ziehen, wenn sie mehr als LOW_COMMS_LEAD-mal so viel wert ist.
  //  - Die Rundreise zieht nur in ein Ziel mit mindestens
  //    ROUND_TRIP_VALUE_MIN des hiesigen Werts.
  //  Zwischen 1/4 und 1/2 liegt das Band, in dem keine der beiden Regeln
  //  die andere zurueckdreht - mit 2 und 1/2 haette ein einziger Raid im
  //  Ziel (Bevoelkerung -0,75 %) den Bot zurueckgeworfen.
  //  WARUM 4 (Skeptiker Praemisse 23.10.): In BitNode 7.2 standen bei
  //  h20,2/23,9/46,4 Staedte ohne Gemeinden 2,84/2,96/2,03-fach ueber der
  //  eigenen Raid-Stadt, und dort waere der Zug im Modell ein Verlust
  //  gewesen (Raid trug den Rangsprung jener Stunden). 3 laege 1,2 % ueber
  //  2,96. In BitNode 7.3 ab h43 lagen die Faelle bei 4,0-15,9.
  // Beide urteilen nur mit belastbaren Werten (Skeptiker Alltag, Befund 5):
  // popEst allein liegt nach vielen gescheiterten Raids um ein Vielfaches
  // zu hoch (Bladeburner.ts:838, changeEstEqually false). Belastbar heisst
  // je Stadt "sure" (r exakt) oder "lower" (Untergrenze): Ist die
  // Black-Op-Obergrenze bei 1 geklemmt, liefert rAusBlackOp r >= 1/boReal
  // als unsicher - eine Untergrenze, und popEchtGeschaetzt macht daraus
  // eine Untergrenze der Bevoelkerung. Beleg 23.10. 15:59: Volhaven
  // [0,6271; 1] -> r >= 1,595, Bevoelkerung >= 2,06 Mrd; mit "nur sicher"
  // blieb der Bot in Ishima (0,24 Mrd), obwohl schon die Untergrenze das
  // 6-fache war. Deshalb:
  //  - in eine Stadt ohne Gemeinden: hier exakt, Ziel exakt oder Untergrenze
  //    (die Untergrenze ueber dem 4-fachen reicht, der wahre Wert liegt
  //    hoeher);
  //  - Verzicht der Rundreise: Ziel exakt, hier exakt oder Untergrenze.
  // Sonst gilt das Verhalten vor dem 23.10.
  const ROUND_TRIP_VALUE_MIN = 0.5;
  const LOW_COMMS_LEAD = 4;
  const LOW_COMMS_MAX_ACTIONS = 90;
  // Aufraeumfahrt in Staedte unter UMZUG_MIN_COMMS (umzugWahl; bis
  // 02.01.2027 RUNDREISE_MIN_COMMS): q, der
  // Chancefaktor nach dem Aufraeumen gegen hier, muss ueber
  // LOW_COMMS_UMZUG_Q liegen, und hier unter LOW_COMMS_HERE_MAX Gemeinden.
  // 3,4 statt 4^0,7 = 2,64 (Skeptiker Zahlen 23.10.): Die Rangrate waechst
  // nicht proportional zur Chance - das Ziel faehrt ohne Raid. BN7.3 h38/39
  // (q 2,6-3,0) waeren Verluste gewesen (Raid in Chongqing 625-1.017 Rang/h
  // gegen Volhaven 669-932, minus 48-61 Diplomacy-Laeufe); ab q 3,4 lohnte
  // es sich in allen Faellen der Gegenprobe.
  const LOW_COMMS_UMZUG_Q = 3.4;
  const LOW_COMMS_HERE_MAX = 20;
  const usableValue = (x) => !!(x && Number.isFinite(x.value) && x.value > 0);
  const roundTripAllowed = (here, target) => {
    // Ziel nur auf Endlichkeit: ein exakter Wert 0 (tote Stadt) muss den
    // Verzicht ausloesen, nicht ihn umgehen (Skeptiker Untergrenze, F1).
    if (!usableValue(here) || !target || !Number.isFinite(target.value)) return true;
    if (!(here.sure || here.lower)) return true;
    // Ziel ohne r (nur popEst): Verhalten vor dem 23.10. Ziel als
    // Untergrenze: muss die Haelfte schon mit der Untergrenze erreichen -
    // sonst zog die Rundreise direkt nach einer Aufraeumfahrt in eine
    // Stadt mit unsicherem r ab (Skeptiker Aufraeumfahrt 23.10., Befund 1).
    // Ist das Ziel in Wahrheit viel besser, holt die grobe Regel es ab.
    if (!target.sure && !target.lower) return true;
    return target.value >= here.value * ROUND_TRIP_VALUE_MIN;
  };
  const lowCommsTargetAllowed = (here, target) => {
    if (!usableValue(here) || !usableValue(target)) return false;
    if (!here.sure || !(target.sure || target.lower)) return false;
    return target.value > here.value * LOW_COMMS_LEAD;
  };
  const popEchtGeschaetzt = (popEst, rr) => {
    if (!rr || !Number.isFinite(rr.r) || rr.r < 0) return popEst;
    if (!rr.sicher) return rr.r > 1 ? popEst * rr.r : popEst;
    return popEst * rr.r;
  };
  // DIE FEINWAHL (16.10.2026). Rein, getestet in tools/test-stadtwahl-echtpop.js.
  //
  // Befund BitNode 7.1, 12:57: blade.js sass in Volhaven (echte
  // Bevoelkerung 0,43 Mrd, 9 Gemeinden, Chaos 26 und steigend), Sector-12
  // stand bei 0,55 Mrd, 101 Gemeinden, Chaos 22. Nachgerechnet aus dem
  // Spielstand (Formel Actions/Action.ts:169-196, geeicht gegen die
  // gemeldete Raid-Spanne): Raid Stufe 14 in Volhaven 0,169, in Sector-12
  // 0,205 - und JEDE Aktion dort um denselben Faktor besser, auch die
  // Vertraege der Sleeves (die arbeiten in der Stadt der Division).
  // Gemessen 12:57-13:05: ein Raid-Erfolg in sechs Versuchen, Rang netto
  // +86 in 8 min. Die grobe Regel (Bevoelkerung linear, Vorsprung 2) sah
  // 1,29 und blieb.
  //
  // Der Vorsprung 2 war die Antwort auf unsichere Bevoelkerung (popEst
  // veraltet in fremden Staedten, Kommentar 22.09. im Stadtblock). Ist r
  // in BEIDEN Staedten sicher, ist die Bevoelkerung ein Messwert, und
  // dann reicht ein kleiner Vorsprung in der CHANCE selbst:
  //     chance ~ (pop/1e9)^0,7 / sqrt(1 + chaos - 50)
  // Der alte Einwand (22.09.) bleibt gewahrt: mit ^0,7 zaehlte heilbares
  // Chaos staerker als unheilbare Bevoelkerung. Deshalb wechselt die
  // Feinwahl NUR in eine Stadt mit mindestens so viel echter Bevoelkerung -
  // nie Bevoelkerung gegen Chaos tauschen.
  //
  // Skeptiker 16.10.: (1) nur Ziele mit mindestens minComms Gemeinden
  // (RUNDREISE_MIN_COMMS) - sonst zoege die Feinwahl in eine Stadt mit 4
  // Gemeinden, die nach vier Raid-Erfolgen leer ist. (2) Der Aufrufer sperrt
  // sie waehrend des Chaos-Aufraeumens: eine laufende Diplomacy schliesst in
  // der NEUEN Stadt ab (Bladeburner.ts:801, getCurrentCity), die Arbeit an
  // der alten waere verloren.
  //
  // hier/liste: { stadt, pop, chaos, sicher, comms }. Rueckgabe: Zielstadt oder null.
  const FEIN_VORSPRUNG = 1.15;
  // MINDESTGEMEINDEN DER FEINWAHL (28.10.2026, BN13.1, Befund Rang 1.418 bei 11 h).
  //
  // Die Feinwahl erbte RUNDREISE_MIN_COMMS = 55 - eine Zahl, die fuer die
  // Rundreise gilt (wohin man zieht, wenn hier die Gemeinden ausgehen), nicht
  // fuer die Frage "wo ist die Chance besser". In BN13 stehen die Staedte bei
  // 21 bis 80 Gemeinden: nur New Tokyo (68) und Aevum (80) lagen ueber 55,
  // die Feinwahl sah Volhaven (21), Ishima (44), Sector-12 (23), Chongqing
  // (48) nie. Gemessen im Spielstand 06:15 (nodes/bau-2026-10-28-bn13rang/
  // modell.cjs, geeicht auf Typhoon 0,1361 gegen 0,136 und Raid-Zeit 86 s):
  // Raid Stufe 9 in New Tokyo 0,212 (Bev. 0,78 Mrd, Chaos 45), in Volhaven
  // 0,295 (1,25 Mrd, Chaos 4,7), in Ishima 0,272. Je Raid +4,9 Rang
  // (11,9 statt 7,05 Erwartungswert), und jeder Raid senkt die Bevoelkerung
  // der Stadt weiter (-0,75..-1 %). Gemeinden braucht nur Raid; 12 reichen
  // fuer rund zwei Stunden, danach greift die Rundreise.
  const FEIN_MIN_COMMS = 12;
  // UMZUG MIT AUFRAEUMEN (17.10.2026). BitNode 7.1, 13:55: Rang 20.448
  // nach 45 h, BN6.3 hatte nach 22 h 181.000. Die Feinwahl (16.10.) sieht
  // nur Staedte, deren Chance JETZT besser ist - und schliesst damit jede
  // Stadt ueber Chaos 50 aus, weil sqrt(1 + chaos - 50) sie drueckt. Das
  // Chaos klettert aber in jeder Stadt, in der niemand aufraeumt: Unruhen
  // (randomEvent, Bladeburner.ts:676-679, 20 % der Ereignisse) setzen +1
  // und dann +5..20 %, der Abbau sind 0,0001/s (:1395-1399). Gemessen 13:55:
  // Aevum 0,73 Mrd bei Chaos 163, Sector-12 0,22 Mrd bei 48 - der Motor sass
  // in Sector-12, weil Aevum "jetzt" ein Drittel wert war. Aufgeraeumt waere
  // Aevum (0,73/0,22)^0,7 = 2,3-fach besser, auf jede Aktion.
  //
  // Diplomacy senkt um charisma^0,045 + charisma/1000 Prozent je Lauf
  // (getDiplomacyPercentage, :735-743), Charisma 115 gibt 1,35 %: von 163
  // auf 47 sind das ln(163/47)/-ln(1-0,0135) = 91 Laeufe a 60 s. Der Umzug
  // lohnt also nach rund anderthalb Stunden Raid in der besseren Stadt.
  //
  // Simuliert (scratchpad sim/, 200 Laeufe, 72 h, kalibriert gegen sechs
  // Chancen aus dem Spielstand): Raid nur bei Chaos unter 50 plus
  // Aufraeumen 8,8e4 Rang, gieriges Raid ohne Aufraeumen 1,3e4.
  //
  // Rein: hier und liste wie bei feinWahl, diplProz in Prozent je Lauf.
  // Nur Ziele ueber Chaos 50 (die anderen sieht feinWahl), mit sicherem r,
  // genug Gemeinden und mindestens so viel Bevoelkerung. Vergleich:
  // Chancefaktor NACH dem Aufraeumen (Chaos-Faktor 1) gegen den jetzigen.
  // AUCH IN STAEDTE UNTER minComms (23.10.2026), mit lowCommsLead.
  //
  // Befund BitNode 7.3, Spielstunde 34-41 (Sicherungen, Gegenprobe in
  // scratchpad vergleich/umzugprobe.mjs): Volhaven hatte 1,7-2,3 Mrd echte
  // Bevoelkerung bei Chaos 88-110 und 5-6 Gemeinden, der Bot sass in Ishima
  // oder Chongqing (0,2-0,5 Mrd) und fuhr 357 Rang/h. Aufgeraeumt waere
  // Volhaven 2,6- bis 5,3-fach besser gewesen (Chancefaktor), fuer 42-61
  // Diplomacy-Laeufe; im Modell 669-932 Rang/h (Skeptiker Praemisse 23.10.).
  // minComms (damals RUNDREISE_MIN_COMMS) schloss es aus - Gemeinden braucht aber
  // nur Raid, die Bevoelkerung wirkt auf jede Aktion.
  //
  // Ziele unter minComms zaehlen jetzt, wenn ihr Chancefaktor nach dem
  // Aufraeumen mehr als lowCommsLead ueber dem hiesigen liegt (Aufrufer:
  // LOW_COMMS_UMZUG_Q) und hier weniger als LOW_COMMS_HERE_MAX Gemeinden
  // sind. Im Modell (geeicht) brachte BN7.3 h35-41 rund +135 Rang/h netto
  // nach Aufraeumkosten, nicht das Doppelte. Ohne lowCommsLead bleibt es beim alten
  // Ausschluss. Ziele duerfen ihre Bevoelkerung als Untergrenze kennen
  // (x.lower, Begruendung bei roundTripAllowed) - der wahre Vorsprung ist
  // dann groesser. Gegenprobe BN7.2: die Erweiterung greift dort nur in
  // einem laufenden Umzug (h45,4), wo die Stadtwahl ohnehin ruht.
  const umzugWahl = (hier, liste, minComms, diplProz, chaosAus, vorsprung, maxAktionen, gesperrt, lowCommsLead) => {
    if (!hier || !hier.sicher || !(hier.pop > 0) || !(diplProz > 0) || !(chaosAus > 0)) return null;
    // cHier MIT hiesigem Chaos, obwohl das Ziel aufgeraeumt zaehlt: Alle sieben
    // nachgestellten Umzuege des Laufs kamen nur dadurch zustande (02.01.2027, aufgeraeumt
    // verglichen 1,0- bis 1,8-fach). Geradegezogen verliert das Modell 1 bis
    // 2 %, ganz ohne Umzuege 23 % - der Vorsprung 2 waere dann zu streng.
    // Also nicht einzeln "reparieren".
    const cHier = Math.pow(hier.pop / 1e9, 0.7) / (hier.chaos > 50 ? Math.sqrt(1 + hier.chaos - 50) : 1);
    let beste = null, qBeste = 0;
    for (const x of liste) {
      if (!x || !(x.sicher || x.lower) || x.stadt === hier.stadt || !(x.chaos > 50)) continue;
      if (gesperrt && gesperrt.has(x.stadt)) continue;
      if (!(x.pop >= hier.pop)) continue;
      let need = vorsprung;
      if (Number.isFinite(minComms) && !(x.comms >= minComms)) {
        if (!Number.isFinite(lowCommsLead)) continue;
        // Nur wenn hier Raid kaum noch traegt (Skeptiker Zahlen 23.10.: BN7.1
        // h63,6 haette Aevum mit 56 Gemeinden und Raid 1.644 Rang/h fuer
        // Ishima mit 3 Gemeinden verlassen).
        if (!(hier.comms < LOW_COMMS_HERE_MAX)) continue;
        need = Math.max(vorsprung, lowCommsLead);
      }
      const aktionen = Math.log(x.chaos / chaosAus) / -Math.log(1 - Math.min(0.5, diplProz / 100));
      // Ziele unter minComms: hoechstens LOW_COMMS_MAX_ACTIONS Laeufe - dort
      // gibt es kaum Raid, und waehrend der Fahrt ruht die Rundreise
      // (Skeptiker Aufraeumfahrt 23.10.; BN7.3 h34-41 brauchte 42-61).
      if (!(aktionen <= (need > vorsprung ? Math.min(maxAktionen, LOW_COMMS_MAX_ACTIONS) : maxAktionen))) continue;
      // Begruendung bei UMZUG_CLEAN_LEAD.
      if (need === vorsprung && x.comms < RUNDREISE_MIN_COMMS
        && !(Math.pow(x.pop / hier.pop, 0.7) > UMZUG_CLEAN_LEAD)) continue;
      const q = Math.pow(x.pop / 1e9, 0.7) / cHier;
      if (q > need && q > qBeste) { qBeste = q; beste = { stadt: x.stadt, q, aktionen: Math.ceil(aktionen) }; }
    }
    return beste;
  };
  const feinWahl = (hier, liste, minComms) => {
    const chanceFaktor = (x) => Math.pow(Math.max(0, x.pop) / 1e9, 0.7)
      / (x.chaos > 50 ? Math.sqrt(1 + x.chaos - 50) : 1);
    if (!hier || !hier.sicher || !(hier.pop > 0)) return null;
    const cHier = chanceFaktor(hier);
    // Hier ausgeraeumt (Raid unmoeglich): jedes Ziel mit Gemeinden zaehlt, ohne Vorsprung.
    const hierLeer = Number.isFinite(hier.comms) && hier.comms < RAID_VORRAT_MIN;
    let beste = null, cBeste = hierLeer ? 0 : cHier * FEIN_VORSPRUNG;
    for (const x of liste) {
      if (!x || !x.sicher || x.stadt === hier.stadt) continue;
      if (!(x.pop >= hier.pop)) continue;
      if (Number.isFinite(minComms) && !(x.comms >= minComms)) continue;
      const c = chanceFaktor(x);
      if (c > cBeste) { cBeste = c; beste = x.stadt; }
    }
    return beste;
  };
  // Ebenfalls rein: aus r (und ob es sicher bestimmt ist) und der
  // gemeldeten Spanne einer Aktion die wahre Chance. null, wenn die
  // Rueckrechnung nicht eindeutig ist (r unsicher, oder r<1 mit s.min=0) -
  // der Aufrufer faellt dann auf spanne(typ, name).min zurueck.
  //
  // R<1 UEBER DIE OBERGRENZE (16.10.2026). Bei r<1 ist popEst > pop, die
  // Schaetzchance est also die groessere, und getSuccessRange
  // (Actions/Action.ts:144-167) gibt high = real + |real - est| = est
  // ungeklemmt zurueck. est und real unterscheiden sich NUR im
  // Bevoelkerungsfaktor (getPopulationSuccessFactor, :88-92):
  // est = min(1, real * r^-0,7). Liegt s.max unter 1, ist also
  // real = s.max * r^0,7 - exakt, auch wenn s.min auf 0 geklemmt ist.
  //
  // Befund BitNode 7.1, Sector-12, 13:22: r = 0,289 (pop 0,55 Mrd, popEst
  // 1,92), Raid Stufe 14 real 0,205 - die Untergrenze (2*real - est)*r war
  // negativ und auf 0 geklemmt, die alte Formel (s.min/r + s.max)/2 gab
  // null, beste() fiel auf s.min = 0 zurueck, und Raid - die ertragreichste
  // Aktion im Knoten - war unsichtbar: der Motor fuhr Bounty Hunter (7,1
  // Rang/min im eigenen Mass) statt Raid (~14). Die alte Formel bleibt fuer
  // s.max = 1 (est geklemmt), dort gilt sie mit est = 1 weiter.
  const chanceAusR = (r, sicher, s) => {
    if (!sicher) return null;
    if (r < 1) {
      if (s.max < 1) return s.max * Math.pow(Math.max(0, r), 0.7);
      return s.min > 0 ? (s.min / r + s.max) / 2 : null;
    }
    if (s.max < 1) return (s.max / r + s.min) / 2;
    // OBERGRENZE GEKLEMMT, r >= 1 (23.10.2026, Skeptiker Zahlen Befund 8).
    // Hier stand `return s.min` - "die beste bekannte Untergrenze". Sie
    // ist aber exakt aufloesbar: Bei r >= 1 ist popEst <= pop, also est <=
    // real, und getSuccessRange (Actions/Action.ts:144-167) gibt low = real -
    // |real - est| = est zurueck, ungeklemmt. est und real unterscheiden
    // sich nur im Bevoelkerungsfaktor (:88-92), real = min(1, est * r^0,7).
    // Bei r = 1,36 (Volhaven 23.10.) sah der Bot 0,565 statt 0,70 - gerade
    // die guten Staedte wurden um bis zu 20 % unterschaetzt.
    return Math.min(1, s.min * Math.pow(r, 0.7));
  };
  // DIE CHANCE DIREKT RECHNEN, WENN DIE SPANNE NICHTS HERGIBT (02.01.2027).
  //
  // Bei r < 1 und einer Spanne von genau 0 bis 1 gibt chanceAusR null zurueck:
  // die Schaetzchance klemmt bei 1, die Untergrenze bei 0. Der Motor rechnete
  // dann mit 0. BN7.1 am 02.01., 11:31: pop 174 Mio gegen popEst 824 Mio,
  // Raid echt 0,45 (3.874 Rang/h vor Zuschlaegen) - unsichtbar, es lief
  // Assassination mit 1.659. Nach Einbauten kaufte dieselbe Luecke Field
  // Analysis fuer Aktionen, deren echte Chance weit unter der Schwelle lag.
  //
  // r ist in diesem Fall bekannt, also auch die echte Bevoelkerung, und damit
  // steht die Spielformel vollstaendig da. Aus dem Quellcode ERZEUGT
  // (data/Contracts.ts, data/Operations.ts), nicht abgetippt; geeicht in
  // tools/test-chance-luecke.js.
  const ACTION_DATA = {
    "Tracking": {
      baseDifficulty: 125, difficultyFac: 1.02, isContract: true, isKill: false, isStealth: true,
      weights: { hacking: 0, strength: 0.05, defense: 0.05, dexterity: 0.35, agility: 0.35, charisma: 0.1, intelligence: 0.05 },
      decays: { hacking: 0, strength: 0.91, defense: 0.91, dexterity: 0.91, agility: 0.91, charisma: 0.9, intelligence: 1 },
    },
    "Bounty Hunter": {
      baseDifficulty: 250, difficultyFac: 1.04, isContract: true, isKill: true, isStealth: false,
      weights: { hacking: 0, strength: 0.15, defense: 0.15, dexterity: 0.25, agility: 0.25, charisma: 0.1, intelligence: 0.1 },
      decays: { hacking: 0, strength: 0.91, defense: 0.91, dexterity: 0.91, agility: 0.91, charisma: 0.8, intelligence: 0.9 },
    },
    "Retirement": {
      baseDifficulty: 200, difficultyFac: 1.03, isContract: true, isKill: true, isStealth: false,
      weights: { hacking: 0, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, charisma: 0.1, intelligence: 0.1 },
      decays: { hacking: 0, strength: 0.91, defense: 0.91, dexterity: 0.91, agility: 0.91, charisma: 0.8, intelligence: 0.9 },
    },
    "Investigation": {
      baseDifficulty: 400, difficultyFac: 1.03, isContract: false, isKill: false, isStealth: true,
      weights: { hacking: 0.25, strength: 0.05, defense: 0.05, dexterity: 0.2, agility: 0.1, charisma: 0.25, intelligence: 0.1 },
      decays: { hacking: 0.85, strength: 0.9, defense: 0.9, dexterity: 0.9, agility: 0.9, charisma: 0.7, intelligence: 0.9 },
    },
    "Undercover Operation": {
      baseDifficulty: 500, difficultyFac: 1.04, isContract: false, isKill: false, isStealth: true,
      weights: { hacking: 0.2, strength: 0.05, defense: 0.05, dexterity: 0.2, agility: 0.2, charisma: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.8, strength: 0.9, defense: 0.9, dexterity: 0.9, agility: 0.9, charisma: 0.7, intelligence: 0.9 },
    },
    "Sting Operation": {
      baseDifficulty: 650, difficultyFac: 1.04, isContract: false, isKill: false, isStealth: true,
      weights: { hacking: 0.25, strength: 0.05, defense: 0.05, dexterity: 0.25, agility: 0.1, charisma: 0.2, intelligence: 0.1 },
      decays: { hacking: 0.8, strength: 0.85, defense: 0.85, dexterity: 0.85, agility: 0.85, charisma: 0.7, intelligence: 0.9 },
    },
    "Raid": {
      baseDifficulty: 800, difficultyFac: 1.045, isContract: false, isKill: true, isStealth: false,
      weights: { hacking: 0.1, strength: 0.2, defense: 0.2, dexterity: 0.2, agility: 0.2, charisma: 0, intelligence: 0.1 },
      decays: { hacking: 0.7, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, charisma: 0, intelligence: 0.9 },
    },
    "Stealth Retirement Operation": {
      baseDifficulty: 1000, difficultyFac: 1.05, isContract: false, isKill: true, isStealth: true,
      weights: { hacking: 0.1, strength: 0.1, defense: 0.1, dexterity: 0.3, agility: 0.3, charisma: 0, intelligence: 0.1 },
      decays: { hacking: 0.7, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, charisma: 0, intelligence: 0.9 },
    },
    "Assassination": {
      baseDifficulty: 1500, difficultyFac: 1.06, isContract: false, isKill: true, isStealth: true,
      weights: { hacking: 0.1, strength: 0.1, defense: 0.1, dexterity: 0.3, agility: 0.3, charisma: 0, intelligence: 0.1 },
      decays: { hacking: 0.6, strength: 0.8, defense: 0.8, dexterity: 0.8, agility: 0.8, charisma: 0, intelligence: 0.8 },
    },
  };
  const computedChance = (typ, name, r) => {
    const a = ACTION_DATA[name];
    if (!a) return null;
    const city = ns.bladeburner.getCity();
    const pop = ns.bladeburner.getCityEstimatedPopulation(city) * r;
    const chaos = ns.bladeburner.getCityChaos(city);
    let team = 0;
    if (!a.isContract) { try { team = ns.bladeburner.getTeamSize(typ, name); } catch { /* kein Trupp */ } }
    const level = ns.bladeburner.getActionCurrentLevel(typ, name);
    const difficulty = a.baseDifficulty * Math.pow(a.difficultyFac, level - 1)
      * (chaos > 50 ? Math.sqrt(1 + chaos - 50) : 1);
    const wert = Math.min(1, competenceOf(a, team) * Math.pow(pop / 1e9, 0.7) / difficulty);
    return Number.isFinite(wert) ? wert : null;
  };
  // Was die Spanne 0 bis 1 bei r < 1 BEWEIST: est >= 1, also real >= r^0,7,
  // und 2*real - 1 <= 0, also real <= 0,5. Liegt die Rechnung ausserhalb, ist
  // sie falsch (Spielfassung geaendert) - dann lieber wie bisher unbekannt.
  const gapPlausible = (wert, r) => Number.isFinite(wert)
    && wert >= Math.pow(r, 0.7) - 1e-6 && wert <= 0.5 + 1e-6;
  const wahreChance = (typ, name) => {
    if (typ === B) {
      // Black Ops brauchen den Umweg ueber r gar nicht - ihre Chance ist
      // schon exakt (Bevoelkerungsfaktor immer 1, s.o.).
      const c = blackOpChance(name);
      return Number.isFinite(c) ? c : null;
    }
    try {
      const bo = ns.bladeburner.getNextBlackOp();
      if (!bo) return null;
      const boReal = blackOpChance(bo.name);
      if (!Number.isFinite(boReal) || boReal <= 0) return null;
      const rr = rAusBlackOp(spanne(B, bo.name), boReal);
      const c = chanceAusR(rr.r, rr.sicher, spanne(typ, name));
      if (c !== null || !rr.sicher || !(rr.r < 1)) return c;
      const wert = computedChance(typ, name, rr.r);
      return gapPlausible(wert, rr.r) ? wert : null;
    } catch { return null; }
  };
  // Wie spanne(), aber mit wahreChance() aufgeloest, wenn moeglich - sonst
  // unveraendert die gemeldete (vorsichtige) Spanne. Ueberall einsetzen, wo
  // bisher an spanne(...).min oder .max entschieden wurde.
  const spanneGenau = (typ, name) => {
    const exakt = wahreChance(typ, name);
    return exakt === null ? spanne(typ, name) : { min: exakt, max: exakt };
  };

  // DIE FEUERZAHL EINER BLACK OP AN EINER STELLE (03.10.2026).
  //
  // `waehle()` feuert eine Black Op, wenn ihre Chance MIT DEM GANZEN POOL die
  // Schwelle traegt (Block "TRUPPBEDARF UND TRUPPEINSATZ" dort). Der Gym-Zweig
  // der Hauptschleife muss dieselbe Frage stellen - "wuerde `waehle()` jetzt
  // die Black Op nehmen?" - sonst entscheiden zwei Stellen verschieden ueber
  // dieselbe Aktion. Mit `blackOpChance()` allein (Trupp, der DIESER Op
  // gerade zugeteilt ist) laege der Gym-Zweig daneben: zu tief, solange der
  // Op noch kein Trupp zugeteilt ist (dann haelt das Gym eine Op fest, die
  // `waehle()` feuern wuerde), zu hoch, wenn der Pool seit dem letzten
  // `setTeamSize` durch Verluste geschrumpft ist (dann verlaesst die Figur
  // das Gym fuer eine Op, die `waehle()` nicht nimmt).
  //
  // Bei 1 geklemmt UND schon ein Trupp zugeteilt: die wahre Chance ohne
  // Trupp ist unsichtbar, sicher ist nur 1/(opTrupp+1)^0,05 als Untergrenze.
  // Die Untergrenze nehmen - dann wird im Zweifel der Pool eingesetzt statt
  // mit zu wenig Chance gefeuert (Skeptiker 03.10.).
  const blackOpTruppLage = (bo) => {
    let pool = 0;
    try { pool = Math.max(0, Number(ns.bladeburner.getTeamSize()) || 0); } catch { pool = 0; }
    let opTrupp = 0;
    try { opTrupp = Math.max(0, Number(ns.bladeburner.getTeamSize(B, bo.name)) || 0); } catch { opTrupp = 0; }
    const roh = blackOpChance(bo.name);
    const ohne = Number.isFinite(roh) ? roh / Math.pow(opTrupp + 1, 0.05) : null;
    const mitPool = Number.isFinite(ohne) ? Math.min(1, ohne * Math.pow(pool + 1, 0.05)) : null;
    return { pool, ohne, mitPool };
  };

  // --- Die naechste Aktion waehlen -----------------------------------------
  // TRUPPBEDARF FUER sleeve.js - AUS `waehle()` HERAUSGEZOGEN (03.10.2026).
  //
  // Stand bis heute im Rumpf von `waehle()`. Im Gym-Zweig laeuft `waehle()`
  // aber nicht, also wurde `truppZeit` dort nie erneuert - sleeve.js verwirft
  // die Anfrage nach 5 min als veraltet (sleeve.js `waehleRekrutierer`), und
  // genau in der Lage "Op knapp unter der Schwelle, nur mehr Maenner fehlen"
  // rekrutierte niemand, waehrend die Figur im Gym stand (Skeptiker 03.10.).
  // Jetzt rufen `waehle()` UND der Gym-Zweig diese Funktion; Rechnung und
  // Begruendung unveraendert (siehe Block "TRUPPBEDARF UND TRUPPEINSATZ" in
  // `waehle()`).
  const truppLageSetzen = (bo) => {
    truppAnfrage = false;
    truppFehlt = 0;
    truppPool = null;
    // Eigener Stempel NUR fuer diese Rechnung (Skeptiker 03.10.): Ruhe-,
    // Gym-, Graft- und "weicht bbtrain"-Pfade schreiben blade.json mit neuem
    // `zeit`, ohne `waehle()` zu durchlaufen - der letzte `truppAnfrage`
    // waere dann eingefroren und saehe trotzdem frisch aus. sleeve.js prueft
    // die Frische an `truppZeit`.
    truppZeit = Date.now();
    let boOhneTrupp = null;
    let boPool = 0;
    let boMitPool = null;
    if (bo) {
      // Gerechnet in `blackOpTruppLage()` - dieselbe Zahl fragt der Gym-Zweig
      // der Hauptschleife ab (Begruendung dort).
      const lage = blackOpTruppLage(bo);
      boPool = lage.pool;
      truppPool = boPool;
      boOhneTrupp = lage.ohne;
      boMitPool = lage.mitPool;
      if (TRUPP_ZIEL > 0 && Number.isFinite(boOhneTrupp) && boOhneTrupp > 0) {
        let rangJetzt = 0;
        try { rangJetzt = ns.bladeburner.getRank(); } catch { rangJetzt = 0; }
        const schw = blackOpSchwelle(bo.name);
        if (rangJetzt >= TRUPP_NAHE * bo.rank && boOhneTrupp < schw) {
          // VORLAUF (Skeptiker 03.10.): Maenner verfallen nicht. Oeffnet die
          // Anfrage erst, wenn 6 Mann reichen (c0 >= s/1,102), bleiben bei
          // g = 0,115/h nur ln(1,102)/g = 51 min - ein Sleeve mit Charisma 1
          // braucht fuer 6 Mann etwa so lange (Monte Carlo 51 min), die Op
          // faellt also erst spaet. Ab c0 >= s/1,2 sind es 95 min Vorlauf; das
          // Ziel bleibt dabei hoechstens TRUPP_ZIEL Mann.
          const noetig = maennerNoetig(boOhneTrupp, schw);
          const ziel = Math.min(noetig, TRUPP_ZIEL);
          if (boOhneTrupp * TRUPP_VORLAUF >= schw && boPool < ziel) {
            truppAnfrage = true;
            truppFehlt = ziel - boPool;
          }
        }
      }
    }
    return { boOhneTrupp, boPool, boMitPool };
  };

  const waehle = () => {
    // 1. Ausdauer. Alles andere ist wertlos, wenn die Chance gedrueckt ist.
    const [jetzt, max] = ns.bladeburner.getStamina();
    if (max > 0 && jetzt < max * AUSDAUER_RUHE) {
      return { typ: G, name: "Hyperbolic Regeneration Chamber", grund: "Ausdauer" };
    }
    const hp = ns.getPlayer().hp;
    if (hp && hp.max > 0 && hp.current < hp.max * HP_RUHE) {
      return { typ: G, name: "Hyperbolic Regeneration Chamber", grund: "HP" };
    }

    // Messen, bevor irgendein Zweig zurueckkehrt (Begruendung bei
    // `chaosMessen`). Nur messen - entschieden wird weiter unten.
    if (SPIEL_CHAOS_AN) chaosMessen();

    // Abdeckung nach verbleibender Arbeit (Begruendung oben bei
    // `blackOpArbeit`). Laeuft bei jedem Aufruf von `beste()` mit; die
    // Rechnung ist eine Schleife ueber hoechstens 21 Eintraege.
    try {
      const erledigt = ns.bladeburner.getBlackOpNames().indexOf(
        (ns.bladeburner.getNextBlackOp() || {}).name);
      if (erledigt >= 0) {
        let summe = 0, kill = 0, stealth = 0;
        const gerechnet = {};
        for (const nm of ns.bladeburner.getBlackOpNames().slice(erledigt)) {
          const d = BLACKOP_DATEN[nm];
          if (!d) continue;
          const ch = blackOpChance(nm);
          if (!Number.isFinite(ch) || ch <= 0) continue;
          gerechnet[nm] = +ch.toFixed(4);
          // Gegen die Schwelle, die fuer DIESE Op wirklich gilt - sonst hat
          // die Op, auf die der Bot gerade wartet (0,39 gegen 0,90), das
          // Gewicht 0 und treibt den Skillkauf nicht (Skeptiker 11.09.).
          const w = Math.max(0, Math.log(blackOpSchwelle(nm) / ch));
          summe += w;
          if (d.isKill) kill += w;
          if (d.isStealth) stealth += w;
        }
        blackOpArbeit = summe > 0
          ? {
            "Blade's Intuition": 1,
            "Digital Observer": 1,
            "Short-Circuit": kill / summe,
            "Cloak": stealth / summe,
          }
          : null;
        boChancen = Object.keys(gerechnet).length ? gerechnet : null;
      } else {
        // Alle Black Ops erledigt (getNextBlackOp null -> indexOf -1): keine
        // Arbeit mehr, also auch keine Gewichte. Ohne diesen Zweig blieb der
        // letzte Wert stehen (BAUSTELLEN Zeile 1402).
        blackOpArbeit = null;
        boChancen = null;
      }
    } catch { blackOpArbeit = null; }

    // 2. Die naechste Black Op, wenn Rang und Sicherheit reichen. Sie sind
    //    der eigentliche Zweck: 21 Stueck, dann ist der Knoten offen.
    const bo = ns.bladeburner.getNextBlackOp();
    // TRUPPBEDARF UND TRUPPEINSATZ AN EINER STELLE (03.10.2026).
    //
    // Zwei Fehler, die zusammen dafuer sorgten, dass ein Trupp der Black Op
    // NIE etwas brachte:
    //
    // 1. Die Feuerentscheidung unten sah nur `blackOpChance()`, also den
    //    Trupp, der DIESER Op schon zugeteilt ist (`getTeamSize(B, name)`,
    //    vor dem ersten `setTeamSize` 0, Actions/Operation.ts:23). Lag die
    //    Chance ohne Trupp unter der Schwelle, wurde die Op gar nicht erst
    //    gewaehlt - und der Einsatz-Block vor `startAction` kam nie dran.
    // 2. Dieser Einsatz-Block rief `blackOpChance()` und `blackOpSchwelle()`
    //    AUSSERHALB von `waehle()`, wo beide nicht definiert sind (acorn-
    //    Pruefung 03.10.: beide stehen im Rumpf 1946-3635 von `waehle`). Der
    //    ReferenceError fiel in das `catch` - NACHDEM `setTeamSize(B, name, 0)`
    //    schon gelaufen war. Der Trupp wurde also bei jeder Black Op auf 0
    //    gesetzt und `truppAnfrage` dort nie gemeldet.
    //
    // Jetzt rechnet `waehle()` beides: die Chance ohne Trupp (aus der
    // gerechneten Chance durch den Bonus des schon zugeteilten Trupps
    // geteilt - exakt, solange sie unter 1 liegt) und die mit dem ganzen Pool.
    // Gefeuert wird, wenn die Chance MIT Pool die Schwelle traegt; eingesetzt
    // wird der Pool nur, wenn die Chance OHNE ihn nicht reicht (D1: jeder
    // Einsatz kostet mindestens einen Mann, TeamCasualties.ts:29-62). Die
    // Zahl reist als `wahl.trupp` zum `startAction`.
    //
    // `truppAnfrage` ist nur noch true, wenn ein Trupp WIRKLICH fehlt:
    //   - die Op ist faellig oder fast (Rang >= TRUPP_NAHE * Tor),
    //   - ihre Chance ohne Trupp liegt unter der Schwelle,
    //   - die Luecke ist hoechstens Faktor TRUPP_VORLAUF (1,2) gross (sonst
    //     muss erst die Chance selbst wachsen),
    //   - und der Pool hat weniger als min(noetig, TRUPP_ZIEL) Maenner.
    // Eingesetzt werden dann nur so viele, wie die Schwelle braucht.
    // Bis heute stand das Feld praktisch immer auf true (Pool < 6), auch bei
    // Chance 0,07 gegen Schwelle 0,90 - da bringen selbst 1.000 Mann nichts.
    const { boOhneTrupp, boPool, boMitPool } = truppLageSetzen(bo);
    if (bo) {
      if (ns.bladeburner.getRank() >= bo.rank) {
        const s = spanne(B, bo.name);
        // Mit dem GANZEN Pool gerechnet - eingesetzt wird er unten nur, wenn
        // es ohne ihn nicht reicht.
        const gerechnet = boMitPool;
        // Die gerechnete Zahl schlaegt die geschaetzte. Fehlen die Daten,
        // bleibt es bei `min` - lieber zu spaet feuern als zu frueh.
        const chance = gerechnet !== null ? gerechnet : s.min;
        const schwelle = blackOpSchwelle(bo.name);
        boSchwelleZuletzt = +schwelle.toFixed(2);
        boEndspielZuletzt = imEndspiel();
        if (chance >= schwelle) {
          // Ohne gerechnete Chance gilt die alte, vorsichtige Regel: Trupp
          // einsetzen, wenn einer da ist.
          // Nur so viele Maenner, wie die Schwelle braucht (Skeptiker 03.10.):
          // Verluste wachsen mit dem Einsatz (Erfolg 1..ceil(n/2)), bei Pool 6
          // und Bedarf 1 kostete der ganze Pool im Mittel einen Mann mehr.
          const trupp = Number.isFinite(boOhneTrupp)
            ? Math.min(boPool, maennerNoetig(boOhneTrupp, schwelle)) : boPool;
          return { typ: B, name: bo.name, trupp,
            grund: "Black Op (Chance " + chance.toFixed(3)
              + (gerechnet !== null ? " gerechnet" : " geschaetzt")
              + (trupp > 0 ? ", Trupp " + trupp : "")
              + ", Schwelle " + schwelle.toFixed(2) + ")" };
        }
        // WENN NUR DIE SCHAETZUNG IM WEG STEHT, IST SIE DAS ZIEL
        // (27.08.2026, 09:19).
        //
        // Gemessen um 09:11: Die Vertragsspanne war um 08:11 noch **0**
        // (Tracking 1,0/1,0) und stand eine Stunde spaeter bei **0,197**
        // (0,803/1,0); die Operationen bis 0,249, die Black Op 0,086/0,107.
        // Alle Aktionen gehen GLEICHZEITIG auf - das ist keine schwankende
        // Chance, das ist die verrottende Bevoelkerungsschaetzung der Stadt.
        //
        // Field Analysis dagegen einzustreuen lohnt im Normalbetrieb NICHT:
        // sie bringt 0,2 Rang je Minute gegen 8,7 bei Bounty Hunter, also
        // Faktor 43. Genau ein Fall rechtfertigt sie - wenn die Obergrenze
        // ueber der Schwelle liegt und nur die Unschaerfe den Versuch
        // verhindert. Dann kauft eine Minute Field Analysis den Knotenausgang
        // frueher, statt nur Rang zu kosten.
        //
        // Solange max unter der Schwelle liegt, ist die Regel wirkungslos -
        // sie kostet dann nichts und wartet auf ihren Moment.
        // ABGESCHALTET, SOBALD DIE CHANCE GERECHNET WIRD (27.08.2026, 18:22).
        //
        // Die Regel oben stammt von 09:19 und ruht auf derselben Fehlannahme:
        // dass die Spanne einer Black Op eine echte Unschaerfe ihrer Chance
        // sei, die Field Analysis schliessen kann. Fuer Vertraege und
        // Operationen stimmt das - fuer Black Ops nicht, dort wirkt die
        // Bevoelkerung gar nicht mit. Field Analysis kauft dann nur die
        // bessere ANZEIGE, zum Preis von 0,2 Rang je Minute gegen 8,7.
        // Wo gerechnet wird, ist sie ueberfluessig.
        if (gerechnet === null && s.max >= schwelle && s.min < schwelle) {
          return { typ: G, name: "Field Analysis",
            grund: "nur die Schaetzung fehlt zur Black Op" };
        }
        // Rang reicht, Sicherheit nicht: Das ist der Normalfall und kein
        // Grund zu warten - unten wird weiter Rang und Erfahrung gesammelt,
        // bis die Chance steht.
      }
    }

    // 2a. DIE RUNDREISE: comms SIND EIN ENDLICHER VORRAT JE STADT
    //     (27.08.2026, 20:40).
    //
    // Raid ist kein Dauerlaeufer. Jeder Erfolg senkt `city.comms` um eins
    // (`Bladeburner.ts:836`), und `Operation.getSuccessChance` gibt **0**
    // zurueck, sobald `comms <= 0` (`Actions/Operation.ts:63-68`). Der Bot hat
    // bis heute nie die Stadt gewechselt und deshalb nur die 15 Gemeinden von
    // Sector-12 gesehen - ueber alle sechs Staedte sind es 384.
    //
    // Gemessen am 27.08. um 20:29 (`node tools/staedte.js`), Raid Stufe 7 mit
    // 97 Rang je Lauf:
    //
    //     Stadt        comms  chaos  Diplomacy  Ertrag Rang  Rang/Diplo-Min
    //     Sector-12       15   48,8      keine        1.462          sofort
    //     Chongqing      138   66,5     20 min       13.446             672
    //     New Tokyo      123   73,8     27 min       11.985             444
    //     Aevum           49   86,4     37 min        4.774             129
    //     Ishima          42  109,3     51 min        4.092              80
    //     Volhaven        17  132,9     64 min        1.656              26
    //
    // Zusammen **37.415 Rang fuer 199 Minuten Diplomacy** - gut ein Zehntel
    // des Restwegs von 317.000. `switchCity` ist ein reines Feldsetzen und
    // kostet null Sekunden.
    //
    // WAS HIER NICHT PASSIERT: Das Chaos der Zielstadt wird NICHT hier
    // gesenkt. Dafuer gibt es die bestehende Hysterese weiter unten
    // (`CHAOS_EIN`/`CHAOS_AUS`) - sie sieht nach dem Wechsel einfach eine
    // Stadt mit zu hohem Chaos und faehrt Diplomacy, bis es passt. Zwei
    // Stellen, die dasselbe tun wollen, waeren ein Flatterrisiko.
    //
    // GEWECHSELT WIRD NUR NACH UNTEN-OBEN, NIE ZURUECK: Bedingung ist, dass
    // die aktuelle Stadt leer ist UND das Ziel deutlich mehr hat. Ohne die
    // zweite Haelfte koennte der Motor zwischen zwei fast leeren Staedten
    // pendeln und dabei jedes Mal die Chaos-Hysterese neu ausloesen.
    // 2a-0. DIE STADT MUSS UEBERHAUPT NOCH SYNTHOIDS HABEN (28.08.2026, 11:10).
    //
    // Gemessen 11:03 (`src/bbspann.js`), alle sechs Staedte:
    //
    //     Stadt        Chaos   Faktor   breiteste Spanne   popEst
    //     Chongqing    52,83     1,96              0,797       0     <- hier
    //     Sector-12    73,03     4,90              0,144    976 Mio
    //     New Tokyo   106,39     7,58              0,144  1.532 Mio
    //     Aevum        88,13     6,26              0,050    748 Mio
    //     Ishima      134,34     9,24              0,270    810 Mio
    //     Volhaven    205,69    12,52              0,797  1.577 Mio
    //
    // **Chongqings geschaetzte Bevoelkerung ist NULL.** Der Motor sass dort,
    // weil das Chaos am niedrigsten war - aber das Chaos ist niedrig, WEIL
    // nichts mehr los ist. Die Stadt ist ausgebrannt.
    //
    // Und sie ist nicht heilbar. `getSuccessRange` rechnet
    // `r = city.pop / city.popEst`; bei 0 wird daraus NaN, der Code setzt
    // `r = 0`, und `low *= r` macht `s.min` **immer null**
    // (`Actions/Action.ts`). Field Analysis kommt dagegen nicht an:
    // `improvePopulationEstimateByPercentage` rechnet
    // `popEst = (popEst + p) * (1 + p/100)` (`City.ts:46-58`) - bei
    // `p` = 1,25 waechst das aus der Null heraus um 1,27 je Durchlauf und
    // verdoppelt sich alle 56. Von dort auf eine Milliarde sind rund
    // **1.700 Durchlaeufe, also 14 Stunden**.
    //
    // Deshalb eine eigene Regel VOR der Rundreise, und sie sieht nicht auf
    // den Raid-Vorrat, sondern auf das, was eine Stadt ueberhaupt wert ist:
    // Bevoelkerung geteilt durch den Chaos-Faktor
    // `sqrt(1 + chaos - 50)` (`Actions/Action.ts:94-101`). Mit den Zahlen
    // oben: New Tokyo 202, Sector-12 199, Volhaven 126, Aevum 119, Ishima 88
    // - und Chongqing **0**.
    //
    // `getCityEstimatedPopulation` und `getCityChaos` gehen fuer FREMDE
    // Staedte - fuer popEst ohne Probewechsel. Die ECHTE Bevoelkerung
    // braucht ihn doch (04.10.2026, siehe unten).
    const STADT_VORSPRUNG = 2;
    // Wert (Bevoelkerung je Chaos-Faktor) und Sicherheit jeder Stadt aus
    // dieser Runde, fuer die Rundreise darunter (23.10.2026). null, wenn
    // die grobe Regel nicht gerechnet hat (laufender Umzug).
    let cityInfo = null;
    stadtwahl: try {
      const hier = ns.bladeburner.getCity();
      // Laufender Umzug: bis das Chaos unter CHAOS_AUS ist, keine Stadtwahl -
      // die grobe Regel saehe Aevum bei Chaos 163 als ein Drittel von
      // Sector-12 und zoege sofort zurueck. Budget in Spielzeit: doppelte
      // geschaetzte Diplomacy-Dauer plus 30 min; wer es verbraucht, wird
      // UMZUG_SPERRE_MS Spielzeit gesperrt. Nach einem Neustart zaehlt
      // spielMs ab 0, umzugBisMs ist dann das gespeicherte Restbudget.
      for (const [st, bis] of umzugGesperrt) if (spielMs >= bis) umzugGesperrt.delete(st);
      if (umzugZiel) {
        if (hier !== umzugZiel || !(chaosLage() >= CHAOS_AUS)) { umzugZiel = null; umzugSchreiben(); }
        else if (spielMs > umzugBisMs) {
          sag("Umzug nach " + umzugZiel + " abgebrochen: Budget verbraucht, Chaos noch "
            + chaosLage().toFixed(1) + ".");
          umzugGesperrt.set(umzugZiel, spielMs + UMZUG_SPERRE_MS);
          umzugZiel = null;
          umzugSchreiben();
        } else break stadtwahl;
      }
      // LINEAR, MIT ABSICHT (22.09.2026, Parameter-Audit Punkt 8 geprueft
      // und verworfen). Die Spielformel ist `(pop/1e9)^0,7`
      // (`Actions/Action.ts:88-92`), der Vorsprung 2 entspricht hier also
      // nur 1,62 in der Chance. Die "richtige" Formel wurde gebaut und vom
      // Skeptiker gekippt: `getCityEstimatedPopulation` liefert popEst, das
      // in fremden Staedten frei veraltet (nur pop wandert), `bbspann.js`
      // hat genau diese Guete am 26.08. als WIDERLEGT markiert, und mit ^0,7
      // haette das heilbare Chaos staerker gezaehlt als die unheilbare
      // Bevoelkerung - der Bot waere laenger in fast leeren Staedten
      // geblieben. Der richtige Weg ist Proben-Wechsel wie in bbspann.js
      // (BAUSTELLEN). Bis dahin bleibt die grobe, aber bewaehrte Regel.
      //
      // DER PROBENWECHSEL IST JETZT DA (04.10.2026). Gemessen 16:57 in
      // BitNode 2.2 (`src/probe-raid.js`, alle sechs Staedte): Sector-12
      // hatte popEst 765 Mio, real aber nur r = 0,46 davon - JEDER
      // gescheiterte Raid senkt `pop` um 0,5-1 Prozent, `popEst` nicht
      // (`Bladeburner.ts:837-842`, changeEstEqually: false). Die Regel sah
      // 765 Mio gegen Aevums 1.486 Mio (auch nur r = 0,29) und blieb. In
      // Wahrheit standen 0,35 Mrd gegen 2,0 Mrd in Chongqing (r = 2,25):
      // Raid real 7,5 Prozent gegen 25. Der Rang FIEL in der Stunde davor
      // von 812 auf 710, weil fast jeder Raid scheiterte und dabei die
      // Stadt weiter leerte.
      //
      // r ist je Stadt exakt bestimmbar: `rAusBlackOp` (D2, oben) aus dem
      // Spannenpaar der naechsten Black Op in DIESER Stadt und ihrer
      // stadtunabhaengigen echten Chance. Dafuer muss die Stadt kurz
      // gesetzt werden - `switchCity` ist ein reines Feldsetzen ohne
      // Zeitkosten und ohne Aktionsabbruch (`NetscriptFunctions/
      // Bladeburner.ts:314-319`). Zwischen Hin- und Rueckwechsel steht KEIN
      // await, das Spiel kann dazwischen also keine Aktion abschliessen;
      // `finally` stellt die Stadt auch bei einer Ausnahme zurueck.
      // Ist r nicht sicher bestimmbar (keine Black Op offen, Obergrenze bei
      // 1 geklemmt), bleibt es fuer diese Stadt bei popEst - das alte
      // Verhalten. Der Vorsprung 2 bleibt ebenfalls.
      const boJetzt = (() => { try { return ns.bladeburner.getNextBlackOp(); } catch { return null; } })();
      const boReal = boJetzt ? blackOpChance(boJetzt.name) : null;
      const rJetzt = (Number.isFinite(boReal) && boReal > 0)
        ? (() => {
          const sp = spanne(B, boJetzt.name);
          // spanne() liefert bei einer Ausnahme {0,0} - das waere r = 0
          // "sicher" und damit Wert 0 fuer die Stadt (Skeptiker, Befund 5).
          if (!(sp.max > 0)) return null;
          return rAusBlackOp(sp, boReal);
        })
        : null;
      const fein = [];
      let feinHier = null;
      cityInfo = new Map();
      const wert = (stadt) => {
        const popEst = ns.bladeburner.getCityEstimatedPopulation(stadt);
        const chaos = ns.bladeburner.getCityChaos(stadt);
        const faktor = chaos > 50 ? Math.sqrt(1 + chaos - 50) : 1;
        let rr = null;
        if (rJetzt) {
          ns.bladeburner.switchCity(stadt);
          rr = rJetzt();
        }
        const pop = popEchtGeschaetzt(popEst, rr);
        // Fuer die Feinwahl (16.10.2026): nur mit sicher bestimmtem r.
        const eintrag = { stadt, pop, chaos, comms: staedteGemeinden(stadt),
          sicher: !!(rr && rr.sicher && Number.isFinite(rr.r)),
          lower: !!(rr && !rr.sicher && Number.isFinite(rr.r)) };
        if (stadt === hier) feinHier = eintrag; else fein.push(eintrag);
        // lower: r nur als Untergrenze bekannt (Begruendung bei roundTripAllowed).
        cityInfo.set(stadt, { value: pop / faktor, sure: eintrag.sicher, lower: eintrag.lower });
        return pop / faktor;
      };
      const staedteGemeinden = (stadt) => {
        try { return ns.bladeburner.getCityCommunities(stadt); } catch { return 0; }
      };
      let wertHier = 0, beste = null, besterWert = 0;
      try {
        wertHier = wert(hier);
        besterWert = wertHier;
        for (const stadt of STAEDTE) {
          if (stadt === hier) continue;
          // Ziele unter RAID_VORRAT_MIN Gemeinden zaehlen nur mit mehr als
          // LOW_COMMS_LEAD-fachem Wert, hier exakt, dort exakt oder als
          // Untergrenze (23.10.2026,
          // Begruendung bei lowCommsTargetAllowed). Frueher fielen sie
          // immer heraus, damit die Rundreise nicht im selben Tick
          // zurueckzieht (Skeptiker, Befund 2) - das verhindert jetzt
          // roundTripAllowed: Ein Ziel unter der Haelfte des hiesigen Werts
          // laesst sie aus, und die Stadt, aus der diese Regel kommt, liegt
          // unter einem Viertel.
          let w = 0;
          try { w = wert(stadt); } catch { continue; }
          if (RAID_AN && staedteGemeinden(stadt) < RAID_VORRAT_MIN
            && !lowCommsTargetAllowed(cityInfo.get(hier), cityInfo.get(stadt))) continue;
          if (w > besterWert) { besterWert = w; beste = stadt; }
        }
      } finally {
        ns.bladeburner.switchCity(hier);
      }
      // Der Vorsprung muss deutlich sein, sonst pendelt der Motor - und jeder
      // Wechsel zieht eine Diplomacy-Phase nach sich.
      if (beste && besterWert > wertHier * STADT_VORSPRUNG) {
        if (ns.bladeburner.switchCity(beste)) {
          sag("Stadtwechsel nach " + beste + ": Wert " + Math.round(besterWert)
            + " gegen " + Math.round(wertHier) + " in " + hier
            + " (Bevoelkerung je Chaos-Faktor).");
        }
      } else if (!chaosAufraeumen && !(() => {
        try {
          const a = ns.bladeburner.getCurrentAction();
          return !!a && a.type === G && (a.name === "Diplomacy" || a.name === "Incite Violence");
        } catch { return true; }
      })()) {
        const cha = (() => { try { return ns.getPlayer().skills.charisma; } catch { return 0; } })();
        // OHNE DAS HIESIGE CHAOS (02.01.2027): Kippt es hier ueber 50, laeuft
        // dieser Zweig noch genau eine Runde, bevor chaosAufraeumen greift.
        // Bei 53 halbiert es die Chance, und aus 0,70 wurde 0,35 - die Sperre
        // war offen, obwohl drei Minuten Diplomacy es heilen. Strenger wird
        // sie also nur bei einer sauberen Chance ab 0,6. Im Modell nahm das
        // dem Umzug ab 20 Gemeinden den einzigen Verlust (BN7.1 vom 18.10. bei
        // Rang 50.000: -4 % nach 6 h, damit -1 %).
        const raidHier = (() => { try { return Math.min(1, spanneGenau(O, "Raid").min
          * (feinHier && feinHier.chaos > 50 ? Math.sqrt(1 + feinHier.chaos - 50) : 1)); } catch { return 1; } })();
        const umzug = !(raidHier < UMZUG_CHANCE_MAX) ? null : umzugWahl(feinHier, fein, UMZUG_MIN_COMMS,
          Math.pow(Math.max(0, cha), 0.045) + cha / 1000, CHAOS_AUS,
          UMZUG_VORSPRUNG, UMZUG_MAX_AKTIONEN, umzugGesperrt, LOW_COMMS_UMZUG_Q);
        const ziel = umzug ? null : feinWahl(feinHier, fein, FEIN_MIN_COMMS);
        if (umzug && ns.bladeburner.switchCity(umzug.stadt)) {
          umzugZiel = umzug.stadt;
          umzugBisMs = spielMs + 2 * umzug.aktionen * 60e3 + 30 * 60e3;
          umzugSchreiben();
          const z = fein.find((x) => x.stadt === umzug.stadt);
          sag("Umzug nach " + umzug.stadt + ": " + Math.round(z.pop / 1e6) + " Mio bei Chaos "
            + z.chaos.toFixed(1) + ", aufgeraeumt " + umzug.q.toFixed(2) + "-fach gegen " + hier
            + " (" + Math.round(feinHier.pop / 1e6) + " Mio, Chaos " + feinHier.chaos.toFixed(1)
            + "); rund " + umzug.aktionen + " Diplomacy-Laeufe.");
        } else if (ziel && ns.bladeburner.switchCity(ziel)) {
          const z = fein.find((x) => x.stadt === ziel);
          sag("Stadtwechsel nach " + ziel + ": " + Math.round(z.pop / 1e6) + " Mio, Chaos "
            + z.chaos.toFixed(1) + " gegen " + Math.round(feinHier.pop / 1e6) + " Mio, Chaos "
            + feinHier.chaos.toFixed(1) + " in " + hier + " (Feinwahl, r sicher).");
        }
      }
    } catch { /* alte API-Fassung: dann bleibt es bei einer Stadt */ }

    // Waehrend einer Aufraeumfahrt (umzugZiel) ruht die Rundreise
    // (23.10.2026): Seit umzugWahl auch Ziele unter RUNDREISE_MIN_COMMS
    // (heute UMZUG_MIN_COMMS) nimmt, kann das Ziel unter RAID_VORRAT_MIN Gemeinden haben, und ohne
    // Stadtwerte (break stadtwahl) zoege die Rundreise mitten im Aufraeumen ab.
    if (RAID_AN && !umzugZiel) {
      try {
        const hier = ns.bladeburner.getCity();
        const commsHier = ns.bladeburner.getCityCommunities(hier);
        if (commsHier >= RAID_VORRAT_MIN) roundTripSkip = null;
        if (commsHier < RAID_VORRAT_MIN) {
          // Unter allen Staedten ab RUNDREISE_MIN_COMMS das wertvollste
          // erlaubte Ziel (23.10.2026, Skeptiker Alltag Befund 4); ohne
          // Werte wie bisher das mit den meisten Gemeinden. Ein Ziel unter
          // der Haelfte des hiesigen Werts faellt heraus (roundTripAllowed).
          let beste = null, besteComms = 0, besteWert = -1, skipped = null;
          const infoHier = cityInfo ? cityInfo.get(hier) : null;
          for (const stadt of STAEDTE) {
            if (stadt === hier) continue;
            let c = 0;
            try { c = ns.bladeburner.getCityCommunities(stadt); } catch { continue; }
            if (!(c >= RUNDREISE_MIN_COMMS)) continue;
            const info = cityInfo ? cityInfo.get(stadt) : null;
            if (!roundTripAllowed(infoHier, info)) { if (!skipped) skipped = stadt; continue; }
            const w = info && info.sure && Number.isFinite(info.value) ? info.value : -1;
            if (beste === null || w > besteWert || (w === besteWert && c > besteComms)) {
              beste = stadt; besteComms = c; besteWert = w;
            }
          }
          if (!beste && skipped && roundTripSkip !== hier + ">" + skipped) {
            roundTripSkip = hier + ">" + skipped;
            const iz = cityInfo.get(skipped);
            sag("Rundreise verzichtet: " + hier + " hat nur " + commsHier + " Gemeinden, aber Wert "
              + (infoHier.sure ? "" : "mindestens ") + Math.round(infoHier.value / 1e6) + " gegen " + Math.round(iz.value / 1e6) + " in "
              + skipped + " - hier bleiben die Aktionen ohne Gemeinden.");
          }
          // Die Schwelle ist bewusst hoch: Ein Wechsel zieht eine
          // Diplomacy-Phase nach sich, und die lohnt erst ab einem Vorrat,
          // der sie bezahlt. Zehn Gemeinden sind rund 970 Rang.
          if (beste && besteComms >= RUNDREISE_MIN_COMMS) {
            if (ns.bladeburner.switchCity(beste)) {
              sag("Stadtwechsel nach " + beste + ": " + hier + " hat nur noch "
                + commsHier + " Gemeinden, dort sind es " + besteComms + ".");
            }
          }
        }
      } catch { /* alte API-Fassung: dann bleibt es bei einer Stadt */ }
    }

    // CHAOS UEBER 50 HALBIERT ALLE ERFOLGSCHANCEN (26.08.2026, 15:20).
    //
    // Gemessen um 14:49: Sector-12 stand bei Chaos 53,89, und die Chancen
    // waren gegenueber 13:22 auf die Haelfte gefallen - Tracking 0,778 auf
    // 0,357, Retirement 0,468 auf 0,219, Bounty Hunter 0,388 auf 0,182. Die
    // Rangrate fiel von 0,841 auf 0,625 je Minute.
    //
    // Der Grund steht in `Actions/Action.ts:94-101`: Ueber `ChaosThreshold`
    // (50) wird die SCHWIERIGKEIT mit `sqrt(1 + (chaos - 50))` multipliziert,
    // hier `sqrt(4,89) = 2,21`. Das deckt sich mit dem gemessenen Faktor 2,18.
    // Unter 50 ist der Faktor exakt 1 - der Schaden setzt schlagartig ein und
    // verschwindet ebenso schlagartig.
    //
    // Diplomacy senkt das Chaos PROZENTUAL um `charisma^0,045 + charisma/1000`
    // (`Bladeburner.ts:735-743`, `:1185-1187`), dauert 60 Sekunden und kostet
    // **keine Ausdauer** (`data/GeneralActions.ts:37-44`). Bei niedrigem
    // Charisma sind das gut ein Prozent je Durchlauf - von 53,89 auf unter 50
    // also rund sieben Minuten. Danach arbeitet jede Aktion wieder mit der
    // doppelten Chance, und zwar dauerhaft.
    //
    // Die Hysterese ist knapp gewaehlt (ein ab 50, aus bei 47), weil die
    // Senkung prozentual und damit langsam ist: Von 50 auf 40 waeren es
    // siebzehn Durchlaeufe. Drei Prozentpunkte Abstand halten die Schwelle
    // sicher unterschritten, ohne die Arbeit lange zu unterbrechen.
    //
    // WARUM VOR DER AKTIONSWAHL: Der Wert, den `beste()` vergleicht, ist
    // bereits durch das Chaos verdorben. Wer erst waehlt und dann aufraeumt,
    // waehlt auf Basis halbierter Zahlen.
    // AUFGERAEUMT WIRD ERST, WENN DAS CHAOS AUCH WEHTUT (28.08.2026, 13:40).
    //
    // Gemessen `data/aktionen.txt` ab 13:05, 14,7 protokollierte Minuten:
    //
    //     Operations/Assassination   10,5 min   71,3 %   12.626 Rang
    //     General/Diplomacy           4,2 min   28,7 %        0 Rang
    //
    // Raid kam nicht mehr vor - der Chaos-Zuschlag von 13:00 wirkt. Das Chaos
    // steigt jetzt **exogen**: `randomEvent` alle 240 bis 600 Sekunden, davon
    // 20 Prozent Synthoid-Riots mit `+1` Zaehlwert und `+5 bis +20 %`
    // (`Bladeburner.ts:679-684`), Stadt zufaellig aus sechs. Das trifft die
    // eigene Stadt rund alle 35 Minuten und kostet rund 7,3 Minuten
    // Aufraeumen - gerechnet mit Charisma 309 (Diplomacy -1,603 % je 60 s).
    // Die Senkung ist `charisma^0,045 + charisma/1000`
    // (`Bladeburner.ts:735-743`); bei Charisma 4 sind es 1,068 %, also rund
    // 11 Minuten. Charisma faellt bei jedem Einbau auf 1 zurueck.
    //
    // Nur: Dieses Aufraeumen kauft nichts. Chaos hat im ganzen Spiel **genau
    // eine** Wirkung - `difficulty *= sqrt(1 + chaos - 50)`
    // (`Actions/Action.ts:94-102` fuer Vertraege, `Actions/Operation.ts:52-61`
    // fuer Operationen; Black Ops sind immun, `BlackOperation.ts:59-61` gibt
    // fest 1 zurueck). Und die Erfolgschance ist
    // `Math.min(1, competence/difficulty)` (`Action.ts:196`) - sie **klemmt**.
    // Solange sie klemmt, ist der Aufschlag wirkungslos.
    //
    // Wie gross die Reserve ist, steht in `data/bbspann.json` von 12:40: In
    // Sector-12 stand das Chaos bei **101,67** - Faktor 7,26 auf die
    // Schwierigkeit - und Raid trotzdem bei **0,997**. In New Tokyo stehen bei
    // Chaos um 50 alle sechs Operationen und alle drei Vertraege auf 1,000.
    //
    // DIESER ABSATZ BESCHRIEB BIS ZUM 11.09.2026 EINE REGEL, DIE ES NICHT
    // GIBT. Er behauptete: "Solange irgendeine Operation oder ein Vertrag
    // ueber seiner Sicherheitsschwelle steht, wird nicht aufgeraeumt." Der
    // Code darunter entscheidet seit dem 30.08. allein am Chaosstand
    // (Hysterese CHAOS_EIN 50 / CHAOS_AUS 47); `fahrbarStand` wird nur noch
    // als Telemetrie geschrieben. Ein Skeptiker hat den Widerspruch am
    // 11.09. gefunden. Die Regel, wie sie im Code steht, ist die richtige:
    // ueber 50 kostet Chaos beweisbar, darunter beweisbar nicht - siehe den
    // Block bei CHAOS_EIN.
    //
    // WARUM DIESER BLOCK JETZT VOR RECRUITMENT UND ASSASSINATION-AUFBAU
    // STEHT (11.09.2026, nach dem Skeptiker-Lauf).
    //
    // Er stand hinter vier Zweigen, die frueher zurueckkehren: Black Op,
    // Field Analysis, Assassination-Aufbau, Recruitment. Drei davon sind
    // harmlos - Black Ops sind chaos-immun, der Aufbau verlangt Chance 0,85
    // und Field Analysis begrenzt sich selbst. Recruitment nicht: Es kehrt
    // bedingungslos zurueck, solange der Trupp unter TRUPP_ZIEL liegt, und
    // nach einem Einbau ist der Trupp immer weg. Mit Chaos ueber 50 haette
    // die Figur dann rekrutiert - null Rang, null Kampferfahrung, null
    // Chaossenkung, bei Charisma 1 ueber Stunden - statt aufzuraeumen.
    //
    // Der Chaos-Block gehoert deshalb VOR beide: Solange das Chaos jede
    // Aktion um sqrt(1 + chaos - 50) erschwert, ist Aufraeumen die einzige
    // Arbeit, die alles andere billiger macht. Die Black Op bleibt davor -
    // sie ist immun und der Zweck des Knotens.
    if (SPIEL_CHAOS_AN) {
      // EINE REGEL, DEREN GREIFEN NIEMAND SIEHT, IST NICHT NACHMESSBAR.
      // `chaosMessen()` schreibt `chaosStand`, `fahrbarStand` und die
      // Hochwassermarke; ohne sie liesse sich "es wird nicht aufgeraeumt"
      // nicht von "es gab nichts aufzuraeumen" unterscheiden - genau die
      // Verwechslung, die den Einbau-Riegel am 28.08. um 11:40 unpruefbar
      // gemacht hat.
      chaosMessen();
      if (chaosStand > CHAOS_EIN) chaosAufraeumen = true;
      if (chaosStand < CHAOS_AUS) chaosAufraeumen = false;
      if (chaosAufraeumen) {
        // STEALTH RETIREMENT STATT DIPLOMACY (27.08.2026, 20:42).
        //
        // Beide senken das Chaos **prozentual** - Diplomacy um
        // `charisma^0,045 + charisma/1000` (`Bladeburner.ts:1185-1187`),
        // Stealth Retirement um 1 bis 3 Prozent (`Bladeburner.ts:853`).
        // Nur eines von beiden gibt dabei Rang. Gemessen 20:41 im Spiel
        // (`src/sr.js`), Charisma 287, Chaos 50,8:
        //
        //     Raid       lvl 9  Chance 0,900  73 s  118 Rang  Chaos +3 %
        //     Stealth R. lvl 5  Chance 0,999  78 s   33 Rang  Chaos -2 %
        //     Diplomacy                       60 s    0 Rang  Chaos -1,58 %
        //
        // Ein Raid hebt bei Chaos 50 um 1,5 Punkte. Zum Ausgleich braucht es
        // 1,5 Stealth Retirements (je -1,0) oder 1,9 Diplomacy-Laeufe
        // (je -0,79):
        //
        //     Raid + 1,5 SR    190 s fuer 156 Rang  =  49,3 Rang/min
        //     Raid + 1,9 Dipl. 187 s fuer 106 Rang  =  34,0 Rang/min
        //
        // **Plus 45 Prozent.** Diplomacy ist strikt dominiert, solange die
        // SR-Chance hoch ist.
        //
        // DIE GRENZE IST DIE BEVOELKERUNG, nicht die Chance: SR senkt sie um
        // 0,5 Prozent je Erfolg (`Bladeburner.ts:848`), und sie wirkt ueber
        // `(pop/1e9)^0,7` auf die Erfolgschance jeder Operation
        // (`Action.ts`, `getPopulationSuccessFactor`). Unter 0,8e9 faellt
        // Raid unter seine Schwelle - dann wieder Diplomacy, die nichts
        // verbraucht.
        let srTauglich = false;
        try {
          const stadt = ns.bladeburner.getCity();
          const pop = ns.bladeburner.getCityEstimatedPopulation(stadt);
          // D2: exakt statt der geschaetzten Spanne, wenn moeglich.
          const ch = spanneGenau(O, "Stealth Retirement Operation");
          srTauglich = pop >= SR_POP_MIN && ch.min >= SR_CHANCE_MIN;
        } catch { srTauglich = false; }
        if (srTauglich) {
          return { typ: O, name: "Stealth Retirement Operation",
            grund: "Chaos " + chaosLage().toFixed(1) + " (senkt und gibt Rang)" };
        }
        return { typ: G, name: "Diplomacy",
          grund: "Chaos " + chaosLage().toFixed(1) };
      }
    }

    // 2c. ASSASSINATION AUF STUFE BRINGEN, SOLANGE RAID NOCH TRAEGT
    //     (27.08.2026, 23:42).
    //
    // Raid ist die beste Aktion, die dieser Knoten hat - aber sie ist
    // **endlich**: 361 Gemeinden ueber alle sechs Staedte, jeder Erfolg
    // verbraucht eine (`Bladeburner.ts:836`), und Nachschub gibt es nur
    // alle 140 Minuten (`randomEvent`, 5 Prozent von einem Ereignis alle
    // 240 bis 600 Sekunden). Bei einem Zyklus von 190 Sekunden ist der
    // Vorrat in **19 Stunden** aufgebraucht. Danach faellt der Motor auf
    // Stealth Retirement mit 25,4 Rang je Minute - und der Restweg von rund
    // 250.000 Rang dauert dann 163 Stunden.
    //
    // Assassination ist der einzige Ausweg, und der Grund steht in zwei
    // Konstanten (`data/Operations.ts`):
    //
    //     Aktion         rewardFac  difficultyFac  netto je Stufe
    //     Raid                1,10          1,045          1,0526
    //     Stealth Ret.        1,11          1,050          1,0571
    //     Assassination       1,14          1,060          1,0755
    //
    // **Warum netto:** Die Dauer ist LINEAR in der Schwierigkeit
    // (`Action.ts:105-121`, `baseTime = difficulty / DifficultyToTimeFactor`),
    // und die Schwierigkeit waechst mit `difficultyFac^(level-1)`. Der
    // Ertrag je Minute waechst also nur mit dem Quotienten. Assassination
    // gewinnt dort mit 7,55 Prozent je Stufe.
    //
    // KORREKTUR ZU MEINER EIGENEN RECHNUNG VON 23:12: Dort stand, Stufe 9
    // brachte "125 Rang je 96 Sekunden = 78,5 je Minute". Falsch - bei
    // Stufe 9 ist die Dauer auf 153 Sekunden gestiegen, macht **49,2**.
    // Das liegt UNTER dem Raid-Zyklus. Die Dauersteigerung war vergessen.
    //
    // Gerechnet mit der Basisrate 27,5 Rang/min (Stufe 1, gemessen 20:41:
    // 44 Rang, 96 s, Chance 0,999):
    //
    //     Stufe 11   27,5 x 1,0755^10 = 56,9   ->  schlaegt den Raid-Zyklus
    //     Stufe 12                      61,2
    //     Stufe 15                      76,4
    //     Stufe 20                     110,0   ->  und weiter, unbegrenzt
    //
    // Der Aufbau bis Stufe 12 kostet 96 Erfolge
    // (`ceil(0,5 x n x (2 x 2,5 + n - 1))`, `LevelableAction.ts:54-56`) bei
    // im Mittel rund 130 Sekunden - **3,5 Stunden**. Dabei entsteht selbst
    // Rang (im Mittel 42 je Minute gegen 53,4 des Raid-Zyklus), die
    // Nettokosten sind also nur rund **2.700 Rang**. Gegen 163 Stunden
    // Stealth Retirement ist das nichts.
    //
    // WARUM DER MOTOR ES NICHT VON ALLEIN TUT: `beste()` rechnet den Ertrag
    // bei der AKTUELLEN Stufe. Eine Aktion mit Aufbaukosten gewinnt in einer
    // Momentaufnahme nie - sie braucht eine Regel, die den Aufbau als
    // Investition behandelt.
    //
    // ABBRUCH: Faellt die geschaetzte Chance unter `SICHER_OPERATION`,
    // greift die Regel nicht mehr - dann uebernimmt die normale Auswahl.
    // Bei Stufe 12 ist die Schwierigkeit auf das 2,01fache gestiegen; wo die
    // Chance kippt, ist der Aufbau zu Ende.
    if (ASSASSIN_AUFBAU) {
      try {
        const stufe = ns.bladeburner.getActionMaxLevel(O, "Assassination");
        if (stufe < ASSASSIN_ZIEL_STUFE && offen(O, "Assassination") >= 1) {
          const s = spanneGenau(O, "Assassination");   // D2: exakt, wenn moeglich
          if (s.min >= SICHER_OPERATION) {
            return { typ: O, name: "Assassination",
              grund: "Stufenaufbau " + stufe + "/" + ASSASSIN_ZIEL_STUFE
                + " (Chance " + s.min.toFixed(3) + ")" };
          }
        }
      } catch { /* alte API-Fassung: dann bleibt es bei der normalen Auswahl */ }
    }

    // 2b. DEN TRUPP AUFFUELLEN, SOLANGE ER BILLIG IST (27.08.2026, 19:52).
    //
    // `operationTeamSuccessBonus = (teamCount + 1)^0,05`
    // (`Actions/Operation.ts:96-98`) gilt fuer Operationen UND Black Ops -
    // multiplikativ auf die competence, also auf die ganze Reststrecke. Der
    // Bot hat trotzdem nie einen Mann rekrutiert: `teamCount` stand am
    // 27.08. um 18:19 auf 0, und in `src/` gab es keinen einzigen Aufruf von
    // `Recruitment`.
    //
    // Warum genau SECHS und nicht zwanzig: Der Exponent 0,05 ist extrem
    // flach, und die Rekrutierungschance ist
    // `charisma^0,45/(teamSize - sleeveSize + 1)`
    // (`data/GeneralActions.ts:29-31`). Bei Charisma 264 ist
    // `charisma^0,45 = 12,29`, die Chance steht also **bis elf Mitglieder auf
    // 1,00** - jeder Versuch sitzt. Die Dauer betraegt
    // `max(10, 300 - (cha^0,81 + cha/90))` = **206 Sekunden**. Gerechnet:
    //
    //     bis  5 Mitglieder   0,29 h   Bonus  +9,4 %    32,8 %/h
    //     bis 11              0,63 h         +13,2 %    11,2 %/h
    //     bis 20              1,32 h         +16,4 %     3,7 %/h
    //     bis 30              2,46 h         +18,7 %     1,7 %/h
    //
    // Der Grenznutzen bricht nach fuenf um Faktor drei ein. Die ersten
    // siebzehn Minuten bringen 9,4 Prozent, die naechsten zwei Stunden
    // zusammen nur noch 9,3.
    //
    // Und es haelt sich selbst: `BlackOperation.getMinimumCasualties()` gibt
    // 1 zurueck (`Actions/BlackOperation.ts:63-65`), aber solange die Chance
    // auf 1,00 steht, kostet jeder Ersatz genau einen Lauf.
    //
    // D1 (Audit 4#1, 26.09.2026): DER SPIELER REKRUTIERT NICHT MEHR SELBST.
    //
    // `blackOpChance()` liest `getTeamSize(B, name)` - den Trupp DIESER Op,
    // nicht den Pool - und der steht vor dem ersten `setTeamSize`-Aufruf fuer
    // sie auf 0 (Actions/Operation.ts:23). Die Feuerentscheidung lief also
    // immer OHNE Trupp; das Auffuellen oben brachte ihr nichts. Gemessen ueber
    // das Aktionsprotokoll: 35-40 % der Spielerzeit in Op-Phase/Endspiel gingen
    // an Recruitment (General/Recruitment-Abschnitte in `fenster.js`), und bei
    // 6 von 7 der letzten Black Ops traegt die Chance OHNE Trupp die Schwelle
    // schon - dort kostete der Einsatz nur Maenner (mindestens 1 Toter je
    // Erfolg, TeamCasualties.ts:29-62), die dann wieder aufgefuellt wurden.
    //
    // Diese Zeile hier kehrt deshalb nie mehr mit Recruitment zurueck.
    //
    // 03.10.2026: Hier stand bis heute die Telemetrie `truppAnfrage = Pool <
    // TRUPP_ZIEL` - praktisch immer true und deshalb fuer einen Leser
    // wertlos. Bedarf und Einsatz stehen jetzt beim Black-Op-Block oben
    // ("TRUPPBEDARF UND TRUPPEINSATZ AN EINER STELLE").

    {
      {
      }
    }

    // 3. Operationen, danach Vertraege. Innerhalb einer Gruppe gewinnt die
    //    Aktion mit dem hoechsten RANGERTRAG JE MINUTE - nicht die mit der
    //    hoechsten Erfolgschance.
    //
    // DIE SICHERSTE AKTION IST NICHT DIE BESTE (25.08.2026, 21:57).
    //
    // Bis hierher gewann `s.min`, also die Erfolgswahrscheinlichkeit allein.
    // Das optimiert die falsche Zahl: Was zaehlt, ist Ertrag mal Chance
    // geteilt durch Dauer. Gemessen um 21:56 (`data/bbspann.json`):
    //
    //   Bounty Hunter   0,457 Chance · 0,9 Rang · 21 s  ->  1,176 Rang/min
    //   Retirement      0,449 Chance · 0,6 Rang · 21 s  ->  0,770 Rang/min
    //
    // Beide Vertraege sind gleich lang und praktisch gleich sicher, aber der
    // eine bringt die Haelfte mehr. Die alte Regel hat trotzdem Retirement
    // gewaehlt, sobald dessen Schaetzung einen Hauch hoeher lag.
    //
    // Die Sicherheitsschwelle bleibt als FILTER erhalten - sie entscheidet,
    // was ueberhaupt in Frage kommt. Nur die Rangfolge darunter aendert sich.
    //
    // rankGain-Werte aus reference/bitburner-src/src/Bladeburner/data/.
    const RANG_JE_ERFOLG = {
      "Tracking": 0.3, "Bounty Hunter": 0.9, "Retirement": 0.6,
      "Investigation": 2.2, "Undercover Operation": 4.4, "Sting Operation": 5.5,
      "Stealth Retirement Operation": 22, "Assassination": 44, "Raid": 55,
    };
    // DER VERLUST GEHOERT IN DEN ERTRAG (22.09.2026, Skeptiker zu Paket A).
    //
    // Operationen verlieren bei Fehlschlag `rankLoss * rewardFac^(stufe-1)`
    // Rang, OHNE den Knotenfaktor (`Formulas.ts:30-41`, Abzug in
    // `Bladeburner.ts:1053-1057`); Vertraege verlieren nichts (kein rankLoss
    // in `data/Contracts.ts`). Seit Paket A vergleicht waehle() Vertrag
    // gegen Operation nach Ertrag - ohne diesen Abzug war die Operation dort
    // ueberbewertet, in Knoten mit BladeburnerRank < 1 umso mehr. Die Werte
    // hier sind wie RANG_JE_ERFOLG ohne Knotenfaktor; der Verlust wird durch
    // BB_RANK_MULT geteilt, damit beide in derselben Einheit stehen.
    // rankLoss-Werte aus reference/bitburner-src/src/Bladeburner/data/Operations.ts.
    const RANG_JE_FEHLSCHLAG = {
      "Investigation": 0.2, "Undercover Operation": 0.4, "Sting Operation": 0.5,
      "Raid": 2.5, "Stealth Retirement Operation": 2, "Assassination": 4,
    };
    // D4 (Audit 4#4, 26.09.2026): `schwelle === null` heisst "keine feste
    // Chance-Schwelle - der Ertragsvergleich entscheidet allein" (siehe
    // `geldKnapp` weiter unten). Der fruehe Filter faellt dafuer weg; ob eine
    // Aktion zaehlt, wird erst NACH dem Ertrag entschieden (weiter unten).
    // `hoffnung` (optional, 05.11.2026): sammelt die Aktion mit dem besten
    // Ertrag an der OBERgrenze ihrer Spanne - Grundlage fuer die Regel
    // "FIELD ANALYSIS, WENN DIE UNSCHAERFE DIE WAHL KIPPEN KANN" in waehle().
    const beste = (liste, typ, schwelle, hoffnung = null) => {
      let treffer = null;
      // Laufende Aktion dieses Typs samt gelaufener Spielzeit (ms) - fuer
      // den Restertrag weiter unten. Ohne Messung: kein Bonus, alter Weg.
      const laufend = (() => {
        try {
          const l = ns.bladeburner.getCurrentAction();
          if (!l || l.type !== typ) return null;
          const e = ns.bladeburner.getActionCurrentTime();
          return e > 0 ? { name: l.name, e } : null;
        } catch { return null; }
      })();
      for (const name of liste) {
        if (offen(typ, name) < 1) continue;
        const s = spanneGenau(typ, name);   // D2: exakt, wenn eine Black Op offen ist
        // Unter der Schwelle zaehlt die Aktion nicht fuer die Wahl - fuer die
        // Hoffnung aber schon, solange ihre Obergrenze die Schwelle traegt.
        const unterSchwelle = schwelle !== null && s.min < schwelle;
        if (unterSchwelle && !(hoffnung && s.max >= schwelle)) continue;
        // DIE STUFE GEHOERT IN DEN ERTRAG (27.08.2026, 14:19).
        //
        // `RANG_JE_ERFOLG` sind die BASISwerte. Der tatsaechliche Gewinn
        // waechst mit der Aktionsstufe: `rankGain * rewardFac^(level-1)`
        // (`Bladeburner.ts:1029-1034` ueber `calculateActionRankGain`). Weil
        // die Basiswerte ungefaehr proportional zur Dauer sind, kommen ohne
        // diesen Faktor ALLE Vertraege auf denselben Ertrag je Minute - der
        // Vergleich entscheidet dann nach Rauschen.
        //
        // Gemessen 14:17 (`data/bbspann.json`, das rechnet es bereits richtig):
        //
        //     Tracking        Stufe 39   1,041^38 = 4,62   ->  4,63 je Minute
        //     Retirement      Stufe 30   1,065^29 = 6,08   ->  6,26
        //     Bounty Hunter   Stufe 28   1,085^27 = 8,90   ->  8,90
        //
        // Bounty Hunter ist fast doppelt so gut wie Tracking - und verbraucht
        // dabei 2,46 Ausdauer je Minute gegen 4,92. Bei einer Regeneration von
        // 3,113 je Minute heisst das: Mit Bounty Hunter braucht es fast keine
        // Kammer, mit Tracking laeuft die Ausdauer leer. Im Fenster
        // 13:40-14:10 lief Tracking 25,1 Prozent und die Kammer 31,1.
        const REWARD_FAC = {
          "Tracking": 1.041, "Bounty Hunter": 1.085, "Retirement": 1.065,
          "Investigation": 1.07, "Undercover Operation": 1.09,
          "Sting Operation": 1.095, "Raid": 1.1,
          "Stealth Retirement Operation": 1.11, "Assassination": 1.14,
        };
        let stufe = 1;
        try { stufe = ns.bladeburner.getActionCurrentLevel(typ, name); } catch { /* dann Basis */ }
        const fac = REWARD_FAC[name] || 1;
        const rang = RANG_JE_ERFOLG[name] * Math.pow(fac, Math.max(0, stufe - 1));
        let dauer = 0;
        try { dauer = ns.bladeburner.getActionTime(typ, name); } catch {}
        // Nackte Aktionsdauer, vor den Chaos-/Bevoelkerungszuschlaegen -
        // der Ausdauerverbrauch je Minute haengt nur an ihr.
        const dauerRoh = dauer;
        // DIE CHAOS-FOLGEKOSTEN GEHOEREN IN DIE DAUER (28.08.2026, 03:42).
        //
        // Drei Aktionen veraendern das Chaos ihrer Stadt
        // (`Bladeburner.ts:836-859`), und zwar prozentual:
        //
        //     Raid                        +1 bis +5 %   (Mittel +3)
        //     Stealth Retirement          -1 bis -3 %   (Mittel -2)
        //     Assassination               -5 bis +5 %   (Mittel  0)
        //
        // Ueber Chaos 50 schlaegt das mit `sqrt(1+chaos-50)` auf die
        // Schwierigkeit JEDER Aktion (`Action.ts:94-100`). Ein Raid dort
        // erzwingt also Diplomacy-Laeufe, die selbst nichts einbringen - und
        // `beste()` hat sie bis hierher nicht gesehen. Es verglich die
        // nackte Dauer und waehlte damit systematisch die Aktion, deren
        // Rechnung ausgelagert ist.
        //
        // GEMESSEN in der Nacht, zwei Fenster von je 40 bis 49 Minuten
        // (`data/verlauf-strategie.json`):
        //
        //     02:04 - 02:53   nur Assassination      **86,4 Rang/min**
        //     02:53 - 03:33   Raid und Diplomacy     **35,4**
        //
        // Der Wechsel kam, als Assassination Stufe 12 erreichte und die
        // Anlaufregel abschaltete: `beste()` rechnete Raid auf Stufe 12 mit
        // 157 Rang je 59 Sekunden = 159 je Minute, Assassination mit 186 je
        // 108 Sekunden = 103 - und waehlte Raid. Mit den zwei
        // Diplomacy-Laeufen, die jeder Raid nach sich zieht, sind es real
        // aber nur 52,6 gegen 103.
        //
        // Der Zuschlag rechnet genau das: Wieviele Diplomacy-Laeufe kostet
        // der Chaos-Anstieg dieser Aktion? Ein Lauf dauert fest 60 Sekunden
        // (`data/GeneralActions.ts:39`) und senkt um
        // `charisma^0,045 + charisma/1000` Prozent (`Bladeburner.ts:735-743`).
        //
        // Unterhalb von `CHAOS_AUS` ist der Zuschlag null - dort ist Platz
        // nach oben, und ein Raid kostet nichts.
        const CHAOS_JE_LAUF = { "Raid": 3, "Stealth Retirement Operation": -2, "Assassination": 0 };
        const chaosDelta = CHAOS_JE_LAUF[name] || 0;
        // DER ZUSCHLAG GILT IMMER, NICHT ERST UEBER `CHAOS_AUS`
        // (28.08.2026, 13:05).
        //
        // Die alte Bedingung `if (c > CHAOS_AUS)` hielt Chaos unterhalb von
        // 47 fuer gratis - "dort ist Platz nach oben, und ein Raid kostet
        // nichts". Das stimmt fuer die SCHWIERIGKEIT (der Faktor
        // `sqrt(1 + chaos - 50)` ist unter 50 exakt 1,
        // `Actions/Operation.ts:52-61`), aber nicht fuer die ZEIT.
        //
        // Denn der Motor kehrt immer zu 47 zurueck: `chaosAufraeumen` schaltet
        // bei 50 ein und erst unter 47 wieder aus. Jedes Prozent Chaos, das
        // eine Aktion erzeugt, wird also frueher oder spaeter mit Diplomacy
        // bezahlt - der Zeitpunkt verschiebt sich, der Preis nicht. Gratis ist
        // nur, was der passive Abbau wegnimmt, und der betraegt
        // `chaos -= 0,0001 * seconds` (`Bladeburner.ts:1397`), also 0,36
        // Punkte je Stunde.
        //
        // Was die alte Fassung erzeugt hat, durchgerechnet mit den Zahlen von
        // 12:56 (`data/bbspann.json`) - damals stand Charisma bei 309, also
        // Diplomacy -1,603 % je 60 s. ACHTUNG, DAS IST EINE MOMENTAUFNAHME:
        // Die Senkung ist `charisma^0,045 + charisma/1000` Prozent
        // (`Bladeburner.ts:735-743`), und Charisma faellt bei jedem
        // Augmentierungs-Einbau auf 1 zurueck. Am 31.08. um 00:10 stand es bei
        // 4, die Senkung also bei **1,068 %** - zwei Drittel des hier
        // gerechneten Werts. Wer mit diesen Zeiten weiterrechnet, rechnet zu
        // kurz. Die Formel gilt, die Zahl nicht.
        //
        //     Chaos 47 -> 50    +6,4 %   = 2,13 Raids a 11 s  =  23 s, 538 Rang
        //     Diplomacy zurueck  ln(50/47)/0,01616 = 3,83 Laeufe = 230 s, 0 Rang
        //     Zyklus            253 s fuer 538 Rang           = **128 Rang/min**
        //
        // Das ist genau die Rate, die den ganzen Vormittag gemessen wurde
        // (118,4/min ueber 61 min, 130,7 ueber 121). Der Motor sass nicht in
        // einer Stoerung, sondern in einem Grenzzyklus, den diese Bedingung
        // gebaut hat.
        //
        // Mit dem Zuschlag steht Raid bei 252,7 Rang je 123 s = 123/min gegen
        // Assassination 1.097/min (chaosneutral, `Bladeburner.ts:859`) - der
        // Zyklus entsteht gar nicht erst, und Diplomacy faellt weg.
        // DER ZUSCHLAG GILT ERST IN DER NAEHE DER SCHWELLE (29.08.2026, 16:50).
        //
        // Bis hierher wurde er **unbedingt** aufgeschlagen. Das ist falsch,
        // sobald das Chaos niedrig steht - und nach einem Knotenwechsel steht
        // es bei **null**:
        //
        //  - Chaos schadet ueberhaupt erst ueber 50. `getChaosSuccessFactor`
        //    (`Actions/Action.ts:94-103`) gibt darunter glatt 1 zurueck,
        //    `ChaosThreshold: 50` in `data/Constants.ts:31`.
        //  - Raid erhoeht Chaos **prozentual** (+1 bis +5 %,
        //    `Bladeburner.ts:844`). Von einem niedrigen Stand aus ist das
        //    absolut fast nichts; von null aus ist es exakt null.
        //  - Passiv faellt Chaos ausserdem um 0,0001 je Sekunde
        //    (`Bladeburner.ts:1397`), also 0,36 je Stunde.
        //
        // Was der unbedingte Zuschlag kostete, mit den Werten von 16:15
        // (charisma 1, also senkungProz 1,001 und damit 3 Diplomacy-Laeufe
        // = 180 s): Raid faellt von **0,0437 auf 0,0118 Rang je Sekunde** -
        // von dreimal Tracking auf darunter. Raid ist mit rankGain 55 die mit
        // Abstand ertragreichste Aktion des Knotens; der Zuschlag hat sie
        // ausgerechnet dort ausgeschaltet, wo sie nichts kostet.
        //
        // Der Grenzzyklus, gegen den der Zuschlag 28.08. eingebaut wurde, war
        // echt - aber er entstand bei Chaos um 38, nicht bei 0. Deshalb bleibt
        // er, verblasst aber linear: voll ab Schwelle, null bei 40 und darunter.
        const CHAOS_ZUSCHLAG_AB = 40;
        if (chaosDelta > 0 && dauer > 0) {
          try {
            const chaos = ns.bladeburner.getCityChaos(ns.bladeburner.getCity());
            const naehe = Math.max(0, Math.min(1,
              (chaos - CHAOS_ZUSCHLAG_AB) / (50 - CHAOS_ZUSCHLAG_AB)));
            if (naehe > 0) {
              const cha = ns.getPlayer().skills.charisma;
              const senkungProz = Math.pow(cha, 0.045) + cha / 1000;
              // Beide Richtungen sind prozentual, das Niveau kuerzt sich
              // heraus - das Verhaeltnis ist die Zahl der noetigen Laeufe.
              const laeufe = chaosDelta / senkungProz;
              dauer += laeufe * 60000 * naehe;
            }
          } catch { /* ohne Messung bleibt es bei der nackten Dauer */ }
        }
        // DIE BEVOELKERUNG IST DER ZWEITE AUSGELAGERTE POSTEN (29.08., 00:55).
        //
        // Drei Aktionen verbrauchen die Bevoelkerung PROZENTUAL
        // (`Bladeburner.ts:823-853`): Raid -1 %, Stealth Retirement -0,5 %,
        // Sting -0,1 %. Assassination und die Vertraege kosten dagegen genau
        // einen Kopf - bei 1e9 Einwohnern ein Zehnmillionstel davon.
        //
        // Die Bevoelkerung geht ueber `(pop/1e9)^0,7` in die Erfolgschance
        // JEDER Aktion ausser Black Ops ein (`Actions/Action.ts:88-92`,
        // `PopulationThreshold: 1e9`, `PopulationExponent: 0,7`). Abgeleitet:
        //
        //     dF/F = 0,7 * dp/p
        //
        // Ein Raid senkt also den Erfolgsfaktor aller kuenftigen Aktionen um
        // 0,7 Prozent - dauerhaft, denn Nachwuchs kommt nur ueber
        // `randomEvent` alle 240 bis 600 Sekunden mit 25 Prozent
        // (`Bladeburner.ts:601-694`). Gemessen wurde der Schaden am 28.08.:
        // New Tokyo fiel von 1.532 Mio (11:03) auf 223 Mio (12:40),
        // Chongqing stand bei 0 - beides Staedte mit langen Raid-Phasen.
        //
        // Als Zeitzuschlag: `0,7 * r * HORIZONT`. Der Horizont ist die
        // kuenftige Arbeitszeit, ueber die der Verlust wirkt.
        //
        // EINE STUNDE IST RICHTIG, NICHT NUR VORSICHTIG (29.08.2026, 08:20).
        // Hier stand, die Restlaufzeit des Knotens waere "rechnerisch" der
        // richtige Horizont und die Stunde ein Notbehelf. Das ist falsch, und
        // der Satz haette den naechsten Loop zum Anheben verfuehrt. Drei
        // Fundstellen zeigen, dass ein Verlust die kuenftige Produktion NICHT
        // proportional daempft:
        //
        //   1. Black Ops ignorieren die Bevoelkerung ganz - der Knotenausgang
        //      haengt gar nicht daran (`BlackOperation.ts:55-57`, gibt 1).
        //   2. Die Erfolgschance ist bei 1 gedeckelt (`Action.ts:195`). Wo sie
        //      gesaettigt ist, kostet ein Verlust nur Reserve.
        //   3. Die Bevoelkerungsereignisse sind rein prozentual und im
        //      Erwartungswert driftfrei (-0,0016 Log je Ereignis,
        //      `Bladeburner.ts:600-694`). Ein Verlust ist ein Niveausprung,
        //      keine wachsende Wunde.
        //
        // Mit der Restlaufzeit bekaeme schon Sting (0,1 %) vier Minuten
        // Zuschlag auf eine 30-Sekunden-Aktion - eine Sperre ohne Grundlage.
        // Steht als entschieden in `nodes/BAUSTELLEN.md`, Abschnitt
        // ENTSCHIEDEN: Aenderung nur mit neuer Messung oder neuer Fundstelle.
        // Dauer inklusive der Diplomacy-Zeit, die der Chaos-Zuschlag
        // anrechnet - in der wird keine Ausdauer verbraucht, die
        // Regeneration laeuft aber weiter. Gehoert deshalb in den Nenner
        // des Ausdauerverbrauchs je Minute (Skeptiker 11.12., Befund 4).
        // Der Bevoelkerungszuschlag darunter ist keine gelaufene Zeit.
        const dauerMitChaos = dauer;
        const POP_JE_ERFOLG = { "Raid": 0.01, "Stealth Retirement Operation": 0.005,
          "Sting Operation": 0.001 };
        const POP_HORIZONT_MS = 3600000;
        const popAnteil = POP_JE_ERFOLG[name] || 0;
        // DER VERBRAUCH HAENGT AM ERFOLG (30.08.2026, 01:20).
        //
        // Bis hierher wurde die volle Rate angesetzt, unabhaengig von der
        // Erfolgschance. Der Quellcode sagt etwas anderes
        // (`Bladeburner.ts:816-852`):
        //
        //   Sting und Stealth Retirement verbrauchen NUR bei Erfolg - beide
        //   Aufrufe stehen ausschliesslich im `if (success)`-Zweig.
        //   Raid verbraucht immer, aber unterschiedlich: bei Erfolg 1 %,
        //   bei Fehlschlag `getRandomIntInclusive(-10,-5)/10`, also 0,5 bis
        //   1,0 % - im Mittel 0,75 %.
        //
        // Erwartungswert also `p*rate` bzw. fuer Raid
        // `p*0,01 + (1-p)*0,0075`. Als p dient `s.min`, die untere Schranke
        // der Schaetzspanne - dieselbe Groesse, mit der die Datei sonst
        // rechnet (`ertrag` weiter unten).
        //
        // Wirkung, gerechnet: Bei p = 0,3 faellt der Zuschlag fuer Sting von
        // 2,52 s auf 0,76 s und fuer Raid von 25,2 s auf 20,8 s. Bei p = 1
        // aendert sich nichts. Die alte Fassung war die obere Schranke, also
        // konservativ - der Fehler sperrte, statt zu verteuern.
        const pErfolg = (s && Number.isFinite(s.min)) ? Math.max(0, Math.min(1, s.min)) : 1;
        // INVESTIGATION UND UNDERCOVER KOSTEN BEI FEHLSCHLAG (22.09.2026,
        // BAUSTELLEN "Operationen freigeben", Fehler B). Bei Erfolg
        // verbessern sie nur die Schaetzung; der else-Zweig ruft aber
        // triggerPotentialMigration(city, 0,10 bzw. 0,15)
        // (Bladeburner.ts:802-819). Eine Migration schiebt im Erwartungswert
        // 9,9 % der Bevoelkerung weg - aus triggerMigration (:564-587)
        // exakt nachgerechnet UND per Monte Carlo gegengeprueft (0,09900 /
        // 0,09904). Undercover ist damit die bevoelkerungsteuerste Aktion
        // des Knotens (~0,96 % je Versuch bei p = 0,355) - bisher stand sie
        // hier mit null Kosten.
        const MIGRATION_BEI_FEHLSCHLAG = { "Investigation": 0.10, "Undercover Operation": 0.15 };
        const MIGRATION_ANTEIL = 0.099;
        const popErwartet = (name === "Raid")
          ? pErfolg * 0.01 + (1 - pErfolg) * 0.0075
          : (name in MIGRATION_BEI_FEHLSCHLAG)
            ? (1 - pErfolg) * MIGRATION_BEI_FEHLSCHLAG[name] * MIGRATION_ANTEIL
          : pErfolg * popAnteil;
        if (popErwartet > 0 && dauer > 0) dauer += 0.7 * popErwartet * POP_HORIZONT_MS;
        // Fehlt eine der beiden Zahlen, faellt die Aktion auf die alte
        // Bewertung zurueck: besser eine grobe Rangfolge als gar keine.
        // Rang je AUSDAUERPUNKT, sobald ueberhaupt etwas gemessen ist.
        //
        // ZWEI EINHEITEN IM SELBEN VERGLEICH SIND KEIN VERGLEICH
        // (26.08.2026, 09:55). Der erste Entwurf liess Aktionen ohne Messung
        // auf "Rang je Minute" zurueckfallen - und die Zahlen liegen auf
        // voellig verschiedenen Skalen: 0,19 gegen 0,77. Der Rueckfall gewann
        // dadurch IMMER, und um 09:54 fuhr der Motor prompt Retirement, die
        // einzige Aktion ohne Messwert.
        //
        // Jetzt bekommt eine ungemessene Aktion den Durchschnitt der
        // gemessenen als Schaetzwert. Damit steht sie auf derselben Skala,
        // kommt trotzdem an die Reihe und liefert dabei ihre eigene Messung.
        // ZURUECKGEDREHT (26.08.2026, 10:15) - die Messung hat die Rechnung
        // widerlegt. Ausgewaehlt wird wieder nach Rang je MINUTE.
        //
        // Von 09:57 bis 10:14 lief die Auswahl nach Rang je Ausdauerpunkt:
        //   vorher (09:19-09:45)   55,5 % Kammer   0,926 Rang/min
        //   danach (09:57-10:14)   62,3 % Kammer   0,606 Rang/min
        // Erwartet waren mindestens 1,15. Selbst auf siebzehn Minuten
        // Messstrecke ist ein Drittel Verlust kein Rauschen.
        //
        // Die Zyklusrechnung von 09:46 hat etwas uebersehen - vermutlich, dass
        // Bounty Hunter mit 44 Prozent Erfolgschance unter der Sicherheits-
        // schwelle liegt und ueber den Notvertrag-Zweig laeuft: Jeder
        // Fehlschlag kostet volle Ausdauer und bringt null Rang, und das
        // trifft mehr als die Haelfte der Versuche.
        //
        // Die MESSUNG bleibt (kostenAktualisieren oben): Sie kostet nichts,
        // liefert weiter Daten, und die naechste Hypothese kann darauf
        // aufbauen, statt wieder bei null anzufangen.
        const proLauf = kosten.get(typ + "/" + name) ?? kostenSchnitt;
        // Netto je Versuch: Gewinn bei Erfolg minus Verlust bei Fehlschlag,
        // beide mit der vorsichtigen Untergrenze s.min gerechnet.
        const verlust = (RANG_JE_FEHLSCHLAG[name] || 0) * Math.pow(fac, Math.max(0, stufe - 1))
          / (BB_RANK_MULT > 0 ? BB_RANK_MULT : 1);
        const netto = rang ? rang * s.min - verlust * (1 - s.min) : 0;
        let ertrag = (rang && dauer) ? netto / (dauer / 60000) : s.min;
        // RESTERTRAG (05.11.2026, Begruendung beim Vergleich Vertrag gegen
        // Operation in waehle()): Laeuft genau diese Aktion schon, zaehlt
        // nur die Zeit, die ihr bis zum Abschluss noch fehlt - die gelaufene
        // ist versenkt, ein Neustart setzt sie auf null. `dauer` ist hier die
        // bewertete Dauer inkl. Chaos-/Bevoelkerungszuschlag; die Zuschlaege
        // fallen erst nach Abschluss an und gehoeren deshalb in den Rest.
        // Untergrenze 1 s: kurz vor Schluss wird fertig gefahren.
        if (laufend && laufend.name === name && rang && dauer) {
          ertrag = ertrag * dauer / Math.max(dauer - laufend.e, 1000);
        }
        // ARBEITSANTEIL, WENN DIE AUSDAUER BINDET (11.12.2026).
        //
        // Befund BN10.3: "Vertrag (Ertrag 2,99 vor Operation Raid 2,70)",
        // stundenlang. Tracking verbraucht 4,4 Ausdauer je Minute, Raid 1,8,
        // die Regeneration lag bei 1,39 - gemessen (data/aktionen.txt) lief
        // Tracking 57 s, dann 102 s Kammer: Arbeitsanteil 36 %, Raid ~80 %.
        // Rang je AKTIONSminute verschweigt die Ruhe, die eine Aktion nach
        // sich zieht. Gerechnet wird jetzt Rang je ZYKLUSminute:
        //   Anteil = min(1, (R + Z) / (V + Z))
        // V Verbrauch je Minute = 0,285 * (d^0,28 + d/650) je Lauf
        // (Bladeburner.ts:913-921, Constants 5/15/16), Z Kammerzulage
        // (1 % maxStamina je Abschluss), R gemessen (regenR). Formel wie
        // src/bbspann.js `arbeitsanteil`, dort gegen die Kammerphasen
        // geeicht.
        //
        // Das ist NICHT die am 26.08. zurueckgenommene Auswahl nach Rang je
        // Ausdauerpunkt: Bindet die Ausdauer nicht (V <= R), ist der Anteil
        // 1 und alles bleibt beim Rang je Minute. Und der Einwand bei der
        // Diplomacy-Messung weiter unten ("Ersatzregeneration 2,3/min,
        // zwanzigfach ueberschaetzt") trifft hier nicht: R kommt aus der
        // Spielformel, ersatzweise aus der Messung (regenNow).
        const DIFF_BASIS = {
          "Tracking": [125, 1.02], "Bounty Hunter": [250, 1.04],
          "Retirement": [200, 1.03], "Investigation": [400, 1.03],
          "Undercover Operation": [500, 1.04], "Sting Operation": [650, 1.04],
          "Raid": [800, 1.045], "Stealth Retirement Operation": [1000, 1.05],
          "Assassination": [1500, 1.06],
        };
        let anteil = 1;
        const db = DIFF_BASIS[name];
        const regen = db ? regenNow().value : null;
        if (db && regen > 0 && dauerRoh > 0) {
          const diff = db[0] * Math.pow(db[1], Math.max(0, stufe - 1));
          const zeitMin = Math.max(dauerRoh, dauerMitChaos || 0) / 60000;
          const ausJeMin = 0.285 * (Math.pow(diff, 0.28) + diff / 650) / zeitMin;
          let z = 0;
          try { z = ns.bladeburner.getStamina()[1] * 0.01; } catch { z = 0; }
          anteil = Math.min(1, (regen + z) / (ausJeMin + z));
        }
        if (ertrag > 0) ertrag *= anteil;
        // proMinute wird MITGEFUEHRT, auch wenn nach Ausdauer ausgewaehlt
        // wird: Der Vergleich mit General-Aktionen (Field Analysis, Training)
        // geht nur ueber die Zeit, denn die kosten gar keine Ausdauer. Ohne
        // diese zweite Zahl vergleicht man Aepfel mit Birnen - genau das ist
        // um 09:55 passiert, und der Motor landete prompt auf Field Analysis.
        const proMinute = (rang && dauer) ? netto / (dauer / 60000) : s.min;
        // D4: ohne feste Schwelle (schwelle === null) gilt eine Aktion nur,
        // wenn sie ueberhaupt Rang bringt - eine schwache Chance ist dann
        // kein Ausschlussgrund mehr, ein NEGATIVER Erwartungswert bleibt es.
        // Mit fester Schwelle (Vertraege, oder Operationen bei knapper Kasse)
        // ist das schon durch den fruehen Filter oben entschieden.
        // Hoffnung: derselbe Ertrag mit s.max statt s.min, nur bei breiter
        // Spanne (sonst gibt es nichts aufzuklaeren). Die Dauer bleibt die
        // mit s.min gerechnete - der Bevoelkerungszuschlag ist damit eher
        // zu klein, also die Hoffnung eher zu hoch; das kostet hoechstens
        // eine Field Analysis mehr, nie eine falsche Aktion.
        // Nur Aktionen, die schon an der Untergrenze Rang bringen: Die
        // Obergrenze ist bei r > 1 um bis zu r ueberhoeht (`Action.ts:
        // 159-165`), eine Aktion mit negativem Erwartungswert an s.min
        // (Assassination bei schwacher Chance) waere sonst eine falsche
        // Hoffnung (Skeptiker 05.11., Befund 2).
        if (hoffnung && rang && dauer && ertrag > 0 && s.max - s.min > SPANNE_ZU_BREIT) {
          const hoch = anteil * (rang * s.max - verlust * (1 - s.max)) / (dauer / 60000);
          if (hoch > hoffnung.ertrag) {
            hoffnung.ertrag = hoch; hoffnung.name = name; hoffnung.typ = typ;
            hoffnung.min = s.min; hoffnung.max = s.max;
          }
        }
        if (unterSchwelle) continue;
        const zulaessig = schwelle === null ? ertrag > 0 : true;
        if (zulaessig && (!treffer || ertrag > treffer.ertrag)) {
          treffer = { name, min: s.min, ertrag, proMinute, gerechnet: !!(rang && dauer) };
        }
      }
      return treffer;
    };

    // RAID - DIE EINZIGE OPERATION, DIE SICH RECHNET (26.08.2026, 16:20).
    //
    // `SICHER_OPERATION` steht auf 0,85 und schliesst damit die gesamte
    // Aktionsklasse aus: Alle sechs Operationen liegen zwischen 0,04 und 0,19.
    // Fuer fuenf von ihnen ist das richtig - Assassination hat bei diesen
    // Chancen einen NEGATIVEN Erwartungswert (-0,72 je Minute), Stealth
    // Retirement einen von null. Raid ist die Ausnahme, und zwar deutlich.
    //
    // Gemessen 16:14 ueber `data/bbspann.json`:
    //
    //     Raid       Chance 0,123   55 Rang   56 s   Zyklusrate 4,86
    //     Tracking   Chance 0,725    0,3      15 s   Zyklusrate 1,20
    //
    // Der Grund liegt nicht im Rangertrag allein, sondern in der DAUER: Der
    // Ausdauerverlust faellt je AKTION an (`Bladeburner.ts:921`), und Raid
    // verteilt seine 2,20 Punkte auf 56 Sekunden. Das sind 2,36 je Minute
    // gegen eine Regeneration von 2,31 - der Arbeitsanteil steigt von 44 auf
    // 99 Prozent. Tracking verbraucht 5,18 je Minute und muss mehr als die
    // Haelfte der Zeit ruhen.
    //
    // DREI BEDINGUNGEN, UND JEDE HAT EINE GEMESSENE ZAHL DAHINTER:
    //
    // *Guthaben.* Raids Schaden ist `50 * difficultyMultiplier` = 397
    // Trefferpunkte, das Maximum liegt bei 25 - also Krankenhaus bei jedem
    // Fehlschlag. Die Kosten sind `min(Geld * 0,1, (max - current) * 100.000)`
    // (`Hospital.ts:4-10`), hier 39,7 Millionen je Misserfolg, rund 37 je
    // Minute. Gemessen mit `geld.js` kommen 25,7 Millionen je Minute herein.
    // Das Defizit ist selbstbegrenzend - faellt das Guthaben, greift der
    // Deckel `Geld * 0,1` -, aber unterhalb von zwei Milliarden soll der Bot
    // wieder Vertraege fahren koennen, ohne dass ein Portprogramm oder eine
    // Serveraufruestung daran scheitert.
    //
    // *Chaos.* Ueber 50 wird die Schwierigkeit mit `sqrt(1 + chaos - 50)`
    // multipliziert (`Actions/Action.ts:94-101`). Bei halbierter Chance kippt
    // Raids Erwartungswert schnell - siehe die naechste Bedingung.
    //
    // *Erfolgschance.* Der Erwartungswert je Versuch ist
    // `p * 55 - (1 - p) * 2,5` und wird bei **p = 0,0435** negativ. Die
    // Grenze 0,08 haelt den doppelten Abstand dazu.
    //
    // ES WIRD BEWUSST NICHT MIT DEM BESTEN VERTRAG VERGLICHEN. `beste()`
    // rechnet einen BRUTTOertrag ohne Levelfaktor und ohne Rangverlust; ein
    // Vergleich auf dieser Grundlage haette Raid mit 7,25 gegen 0,87
    // bewertet statt mit 4,90 gegen 2,51 und damit aus dem falschen Grund
    // das richtige Ergebnis geliefert. Genau dieser Fehler hat am 26.08. um
    // 12:55 einen falschen Auftrag erzeugt. Solange `beste()` brutto rechnet,
    // entscheiden hier feste Grenzen - das ist ehrlicher.
    //
    // UEBERHOLT (22.09.2026): `beste()` rechnet inzwischen Levelfaktor
    // (27.08.), Chaos- und Bevoelkerungszuschlag (28.08.) und Rangverlust
    // (22.09., RANG_JE_FEHLSCHLAG) ein, und waehle() vergleicht Vertrag gegen
    // Operation nach Ertrag. Die festen RAID_*-Grenzen, von denen dieser
    // Absatz spricht, las schon laenger niemand; sie sind gestrichen. Der
    // Absatz bleibt als Herleitung stehen.
    // WARUM EINE CHARISMA-SCHWELLE (26.08.2026, 16:50)
    //
    // Raid erzeugt selbst das Chaos, das ihn ausbremst:
    // `city.changeChaosByPercentage(getRandomIntInclusive(1, 5))` je Durchlauf,
    // unabhaengig von Erfolg (`Bladeburner.ts:846`). Im Mittel 3 Prozent auf
    // 56 Sekunden Laufzeit, also **+3,21 Prozent je Minute**.
    //
    // Dagegen haelt nur Diplomacy: 60 Sekunden, keine Ausdauer, keine
    // Erfahrung, senkt das Chaos um `charisma^0,045 + charisma/1000` Prozent
    // (`Bladeburner.ts:737-745`, `:1188-1189`). Beide Groessen sind prozentual,
    // das Verhaeltnis ist damit chaos-unabhaengig, und der Raid-Anteil im
    // Gleichgewicht ist `D / (D + 3,21)` mit D = Diplomacy-Prozent je Minute.
    //
    // D haengt allein am Charisma, und der lineare Term regiert:
    //
    // GEMESSEN am 26.08. um 17:15 aus dem Spielstand: **Charisma 27**, 409
    // Erfahrung, `mults.charisma` 1,557. Damit sieht die Tabelle so aus, und
    // die Erfahrungsspalte ist die eigentliche Antwort
    // (`exp = e^((lvl/mult + 200)/32) - 534,6`, `formulas/skill.ts:17-19`):
    //
    //   Charisma   noetige Exp   D/min   Anteil   effektive Zyklusrate
    //         27      3,6 x 10^2   1,187    27,0%                  1,02  <- ist
    //        100      3,3 x 10^3   1,330    29,3%                  1,11
    //        300      2,1 x 10^5   1,593    33,2%                  1,26
    //        440      3,5 x 10^6   1,755    35,3%                  1,34  <- gleichstand
    //      1.200      1,5 x 10^13  2,576    44,5%                  1,69
    //
    // Tracking liefert 1,339 (`data/bbspann.json`, 15:46). Raid holt den
    // Gleichstand erst bei Charisma 440 ein - und dorthin fehlen dem Spieler
    // 3,5 Millionen Erfahrung, das rund 8.700-fache des vorhandenen Standes.
    // Bei geschaetzten 20 Erfahrung je Sekunde am Leadership-Kurs waeren das
    // rund 49 Stunden, in denen der Rang gar nicht waechst; dieselben 49
    // Stunden Tracking bringen rund 3.900 Rang - mehr als die 1.592, die bis
    // Operation Typhoon fehlen. Charisma-Training ist damit strikt schlechter,
    // und Raid ist in diesem Knoten kein Hebel. Die Schwelle 1.200 bleibt
    // stehen, weil sie in einem Knoten mit hohem Startcharisma greifen wuerde.
    //
    // Die alte Erwartung "Faktor 3,4" (BAUSTELLEN.md, 13:22) galt fuer einen
    // Raid-Anteil von 97 Prozent und hat die Chaos-Gegenkraft nicht gerechnet.
    // DER RAID-VORRANG IST GESTRICHEN (28.08.2026, 12:52).
    //
    // Dieser Zweig gab Raid zurueck, BEVOR `beste()` ueberhaupt gefragt wurde.
    // Damit umging er genau die Rechnung, die den Chaos-Zuschlag enthaelt -
    // und der ist bei Raid der groesste Posten ueberhaupt.
    //
    // GEMESSEN 12:38 aus `data/aktionen.txt`, 50 Abschnitte ueber 125
    // protokollierte Minuten (08:12 bis 12:35):
    //
    //     General/Diplomacy                    71,0 min   56,8 %      0 Rang
    //     Contracts/Bounty Hunter              13,1 min   10,4 %  2.061
    //     Contracts/Tracking                   12,3 min    9,8 %    618
    //     Operations/Stealth Retirement        11,3 min    9,0 %  4.209
    //     Operations/Raid                       7,9 min    6,3 % 10.124
    //     General/Hyperbolic Regeneration       2,8 min    2,3 %      0
    //     Black Operations/Operation K          2,4 min    1,9 %    746
    //     General/Field Analysis                2,3 min    1,9 %      0
    //     Black Operations/Red Dragon           2,0 min    1,6 %    469
    //
    // **Ueber die Haelfte der Zeit ging an Diplomacy, die null Rang bringt.**
    // Die Ausdauerkammer war es NICHT (2,3 Prozent) - die Spalten
    // `arbeitsanteil` und `zyklusrate` in `data/bbspann.json` rechnen mit der
    // Ersatzregeneration 2,3/min und ueberschaetzen den Ausdauerdruck damit
    // um mehr als das Zwanzigfache. Sie taugen als Auswahlkriterium nicht.
    //
    // Die Rechnung, die dieser Zweig uebersprungen hat, mit den Zahlen aus
    // `data/bbspann.json` von 12:40 (alle Chancen stehen bei 1,000):
    //
    //     Raid           Stufe 17   252,7 Rang je Lauf,  11 s
    //                    Chaos +1 bis +5 % (`Bladeburner.ts:844`), im Mittel
    //                    3 %. Diplomacy senkt um
    //                    `charisma^0,045 + charisma/1000` Prozent je 60 s
    //                    (`:735-743`) - bei den damaligen 309 waren das
    //                    1,603 %, macht 1,87 Laeufe = 112 s. Bei Charisma 4
    //                    (Stand 31.08., 00:10) sind es 1,068 % und 2,81
    //                    Laeufe = 169 s.
    //                    -> 252,7 Rang je 180 s = **84,5 Rang/min** (bei
    //                    Charisma 309 waren es 123 s = 123/min; die alte
    //                    Zahl stand hier bis zum 02.09.)
    //     Assassination  Stufe 20   530,4 Rang je Lauf,  29 s
    //                    Chaos -5 bis +5 % (`:859`), im Mittel **null**.
    //                    -> **1.097 Rang/min**, Faktor 8,9
    //
    // Und der zweite Posten ist schlimmer als der erste: Raid nimmt der Stadt
    // je Erfolg **ein Prozent der Bevoelkerung** (`:831-834`), Assassination
    // genau **einen Kopf** (`:855-858`). Die Bevoelkerung geht ueber
    // `(pop/1e9)^0,7` in jede Erfolgschance ein - Raid frisst also die
    // Grundlage aller anderen Aktionen. Genau daran ist heute frueh Chongqing
    // gestorben (popEst 0, ERLEDIGT.md 11:10), und New Tokyo steht um 12:40
    // bei 223 Mio nach 1.532 Mio um 11:03.
    //
    // Der Zweig wird ersatzlos gestrichen statt umparametriert: Raid steht in
    // `OPERATIONEN` und wird von `beste()` mitbewertet - samt Chaos-Zuschlag.
    // Gewinnt Raid dort, kommt es weiterhin dran.

    // OPERATION UND VERTRAG WERDEN VERGLICHEN, NICHT GEREIHT (22.09.2026,
    // BAUSTELLEN "Operationen freigeben", Fehler C). Hier stand: gibt es
    // eine Operation ueber der Schwelle, wird sie genommen - unbedingt, auch
    // wenn das eigene Mass (`ertrag`, Rang je Minute inkl. Bevoelkerungs-
    // und Chaoszuschlag) die Vertraege klar vorne sieht. Jetzt gewinnt der
    // hoehere Ertrag. Nur wenn BEIDE aus Rang und Dauer gerechnet sind -
    // der Rueckfall `ertrag = s.min` steht auf einer anderen Skala, und zwei
    // Einheiten im selben Vergleich sind kein Vergleich (26.08.2026). Dann
    // bleibt es bei der alten Reihenfolge.
    // D4 (Audit 4#4, 26.09.2026): DIE FESTE 0,85 GILT NUR BEI KNAPPER KASSE.
    //
    // `ns.singularity.hospitalize()` (blade.js, Regenerationskammer-Block
    // weiter unten) heilt HP fuer `min(Guthaben*0,1, fehlendeHP*100.000)`
    // (`Hospital.ts:12`, `CONSTANTS.HospitalCostPerHp = 1e5`;
    // `PlayerObjectGeneralMethods.ts:281-290` ruft dieselbe Formel ueber
    // `getHospitalizationCost`). Die zweite Haelfte ist ein FESTER Betrag -
    // HP-Werte bleiben zweistellig/klein, also hoechstens ein paar Millionen -
    // und damit gegen ein Guthaben im Milliardenbereich trivial. Erst wenn
    // `Guthaben*0,1` UNTER diesen festen Betrag faellt, wird ein Fehlschlag zu
    // einem echten Kassenposten: genau 10 % des GEGENWAERTIGEN Guthabens, egal
    // wie klein es ist. Die alte, feste 0,85 war fuer GENAU diesen Fall
    // gedacht ("Jeder Fehlschlag bedeutet Krankenhaus", ERLEDIGT 28.08.
    // 06:47) - sie schloss aber auch die lange Vorphase aus, in der das
    // Krankenhaus nichts kostet (Guthaben im Milliardenbereich, Fund 4#4:
    // "fast nur Tracking/Retirement, 4,3 Rang/min, Operationen 0,2 %").
    //
    // Obergrenze statt Nachbau der Schadensformel (hpLoss*difficultyMultiplier,
    // Bladeburner.ts:981-988): der schlimmste denkbare Fall ist der GANZE
    // Ausdauerbalken, `hp.max*HOSPITAL_KOSTEN_JE_HP` - eine sichere
    // Obergrenze (echte Kosten sind nie hoeher), ohne eine zweite, hier nicht
    // geeichte Rechnung zu brauchen. "Keep it simple": Geld bleibt ein
    // Ja/Nein-Schalter fuer die alte Schwelle, wie ueberall sonst in dieser
    // Datei (GYM_MIN_GELD, `money > 10e6` bei der Kammer) - es wird NICHT in
    // die Rang-Ertragsrechnung umgerechnet, denn dafuer fehlt ein begruendeter
    // Wechselkurs Geld-gegen-Rang (das Geld ist bei Black Ops "Beiwerk", siehe
    // `einsatzSchwelle` oben - hier gilt dieselbe Haltung).
    const HOSPITAL_KOSTEN_JE_HP = 100000;
    const geldKnapp = (() => {
      try {
        const geld = ns.getPlayer().money;
        if (!(geld > 0)) return true;
        const hp = ns.getPlayer().hp;
        const hpMax = (hp && hp.max > 0) ? hp.max : 100;
        return geld * 0.1 < hpMax * HOSPITAL_KOSTEN_JE_HP;
      } catch { return true; }   // ohne Messung lieber die alte, vorsichtige Regel
    })();
    const hoffnung = { ertrag: -Infinity, name: null, typ: null, min: 0, max: 0 };
    const op = beste(OPERATIONEN, O, geldKnapp ? SICHER_OPERATION : null, hoffnung);
    const vt = beste(VERTRAEGE, V, SICHER_VERTRAG, hoffnung);
    // FIELD ANALYSIS, WENN DIE UNSCHAERFE DIE WAHL KIPPEN KANN (05.11.2026).
    //
    // Gemessen in BN15.1, Volhaven, 05.11. (`tools/ratencheck.js`,
    // `data/aktionen.txt`): Raid brachte 34,2 Rang/min (77 Abschnitte, 74 %
    // mit Zuwachs), Retirement 4,8. Der Motor waehlte trotzdem Retirement -
    // er bewertete Raid mit s.min = 0,337 (Spanne 0,337-1,0), Retirement
    // mit 0,797 (real ~0,96). Ursache: popEst 137 Mio, die echte
    // Bevoelkerung rund dreimal so gross (aus der gemessenen Raid-Quote
    // r^0,7 = 0,75/0,337). Die Black Op klemmt bei 1, r ist damit nur als
    // Untergrenze bekannt (`rAusBlackOp` -> sicher: false), `spanneGenau`
    // faellt auf s.min zurueck. Auch die beweisbare Untergrenze
    // s.min*(1/boReal)^0,7 haette nicht gereicht (Raid 29,4 gegen
    // Retirement 30,3 - nachgerechnet).
    //
    // Die Regel unter 4. holt Field Analysis nur, wenn NICHTS sicher genug
    // ist. Hier ist etwas sicher genug - nur das Falsche. Field Analysis
    // lohnt also genau dann, wenn eine andere Aktion schon an der
    // Obergrenze ihrer Spanne klar mehr bringen KOENNTE als der Sieger an
    // der Untergrenze. Sie zieht popEst um eff Prozent je Lauf an pop heran
    // (`City.ts:46-58`), die Spannen schrumpfen, und die Regel erlischt von
    // selbst: Entweder steigt die Untergrenze der Hoffnung ueber den Sieger
    // (dann gewinnt sie regulaer), oder ihre Obergrenze faellt darunter.
    //
    // Faktor 1,25: Rauschen in der Hoffnung soll keine Analyse kaufen.
    // Laeuft der Sieger schon, traegt sein Ertrag den Restertrag-Bonus
    // (Block RESTERTRAG in beste()) - gegen Ende eines Laufs greift die
    // Regel deshalb nicht, es wird erst fertig gefahren. Deckel und Sperre
    // teilt sie mit Regel 4 (FELDANALYSE_MAX_MS / _SPERRE_MS).
    {
      const kandidaten = [op, vt].filter((x) => x && x.gerechnet);
      const sieger = kandidaten.reduce((a, b) => (!a || b.ertrag > a.ertrag ? b : a), null);
      if (sieger && sieger.ertrag > 0 && hoffnung.name && hoffnung.name !== sieger.name
          && hoffnung.ertrag > sieger.ertrag * HOFFNUNG_FAKTOR) {
        // EIGENES BUDGET NACH KUMULIERTER ZEIT (Skeptiker 05.11., Befunde
        // 1, 3, 4). Der Deckel von Regel 4 misst eine zusammenhaengende
        // Strecke und faellt bei jeder anderen Wahl auf null - hier gibt es
        // immer einen Sieger, jedes Flackern (Kammer, Chaos, Bonus) haette
        // ihn ausgehebelt. Deshalb ein Eimer mit Abfluss: jede Wahl dieser
        // Regel fuellt ihn um die Zeit seit der letzten Wahl (hoechstens
        // 60 s, Offline-Nachholen zaehlt nicht), er leert sich mit
        // Zeitkonstante 2 h. Ueber 45 min ist die Regel aus. Dauerhaft
        // kann sie damit hoechstens 45/120 = 37,5 % der Zeit belegen - auch
        // wenn die Schaetzung nie zusammenlaeuft (Migration, Stadtwechsel).
        // Regel 4 behaelt ihren eigenen Deckel unberuehrt.
        const jetztMs = Date.now();
        const dt = hoffnungStand ? Math.max(0, jetztMs - hoffnungStand) : 0;
        hoffnungEimer *= Math.exp(-dt / HOFFNUNG_TAU_MS);
        hoffnungStand = jetztMs;
        if (hoffnungEimer < HOFFNUNG_BUDGET_MS) {
          if (hoffnungZuletzt) hoffnungEimer += Math.min(dt, 60000);
          hoffnungZuletzt = true;
          return { typ: G, name: "Field Analysis",
            grund: "Schaetzung verdeckt " + hoffnung.name + " ("
              + hoffnung.min.toFixed(2) + "-" + hoffnung.max.toFixed(2) + ", bis "
              + hoffnung.ertrag.toFixed(2) + " gegen " + sieger.name + " "
              + sieger.ertrag.toFixed(2) + ")" };
        }
      }
      hoffnungZuletzt = false;
    }
    // DIE LAUFENDE AKTION WIRD MIT IHRER RESTZEIT BEWERTET (05.11.2026).
    //
    // Gemessen in BN15.1, 05.11. 12:56-13:20 (`data/aktionen.txt`):
    // Retirement Stufe 70 dauert 93 s, Raid 98 s, und `ertrag` lag bei
    // 26,50 gegen 26,43 - ein Rauschen, das bei jedem Rundentakt kippte.
    // Der Motor brach Retirement nach 22 bzw. 82 s ab, um Raid zu starten;
    // zehn Retirement-Abschnitte, alle mit `rangVon == rangBis`, 482 von
    // 1.462 s = 33 % der Zeit verworfen. `startAction` setzt den
    // Fortschritt auf null (`Bladeburner.ts`, actionTimeCurrent = 0).
    //
    // Die bereits gelaufene Zeit ist versenkt. Die richtige Frage ist: was
    // bringt die laufende Aktion fuer die Zeit, die ihr NOCH fehlt? Ihr
    // Ertrag gilt fuer die volle (bewertete) Dauer `dauerEff`; bis zum
    // Abschluss fehlen `dauerEff - e`. Der Restertrag ist also
    // `ertrag * dauerEff / (dauerEff - e)`. Bei e = 0 ist das der alte
    // Vergleich - nichts aendert sich vor dem Start.
    //
    // Das ist NICHT die Zeit-Hysterese vom 26.08. (feste Viertel-Regel,
    // gemessen 10 % schlechter, zu Recht zurueckgenommen): Die hielt auch
    // dann fest, wenn die Alternative die versenkte Zeit klar ueberwog. Hier
    // wird nur gehalten, solange das Festhalten tatsaechlich mehr bringt -
    // bei einem Ertragsabstand von 51 % (Tracking/Bounty Hunter damals)
    // wird weiterhin gewechselt, sobald der Rest weniger als 2/3 traegt.
    //
    // Nur fuer den Vergleich Vertrag gegen Operation; Black Ops, Aufraeumen
    // und Ausdauer entscheiden vorher und unterbrechen wie bisher.
    //
    // Gerechnet wird in `beste()` (Block "RESTERTRAG"), nicht hier: Nach
    // dem Skeptiker-Lauf vom 05.11. haette ein Bonus nur an dieser Stelle
    // nicht gegriffen, wenn der laufende Vertrag innerhalb seiner Liste
    // knapp hinter einem anderen Vertrag liegt (Retirement laeuft, Bounty
    // Hunter im Rauschen vorn). `vt.ertrag`/`op.ertrag` tragen den
    // Restertrag also schon. Wechsel bei Verhaeltnis q = Alternative/
    // Laufende nur in den ersten (1 - 1/q) der Dauer: bei q = 1,51 bis
    // ~34 %, bei q = 2 bis 50 %; danach wird zu Ende gefahren.
    if (op && vt && op.gerechnet && vt.gerechnet && vt.ertrag > op.ertrag) {
      return { typ: V, name: vt.name, grund: "Vertrag (Ertrag " + vt.ertrag.toFixed(2)
        + " vor Operation " + op.name + " " + op.ertrag.toFixed(2) + ")" };
    }
    if (op) return { typ: O, name: op.name, grund: "Operation" };
    if (vt) return { typ: V, name: vt.name, grund: "Vertrag" };

    // EIN UNSICHERER VERTRAG SCHLAEGT FIELD ANALYSIS UM LAENGEN
    // (26.08.2026, 00:55).
    //
    // Faellt keine Aktion ueber ihre Sicherheitsschwelle, landete der Motor
    // bisher bei Field Analysis - und die bringt rankGain 0,1, also rund 0,2
    // Rang je Minute. Gemessen am 26.08. zwischen 22:43 und 00:51: 28 Rang in
    // 128 Minuten, 0,22 je Minute. Genau dieser Wert.
    //
    // Dabei lagen die Vertraege nur knapp darunter: Bounty Hunter 0,381 gegen
    // eine Schwelle von 0,45. Sein Ertrag betraegt trotzdem 0,98 Rang je
    // Minute - das FUENFFACHE von Field Analysis. Die Schwelle vergleicht die
    // Chance mit einer festen Zahl, statt den Ertrag mit der Alternative.
    //
    // Bei Vertraegen ist ein Misserfolg billig: etwas Ausdauer, etwas Chaos,
    // kein Rangverlust und kein Toter. Deshalb gilt hier der Ertragsvergleich.
    // Operationen (Teamverluste) und Black Ops (Tod) behalten ihre
    // Sicherheitsschwellen unangetastet.
    // OHNE KNOTENFAKTOR, UND DAS IST RICHTIG (22.09.2026, Parameter-Audit
    // Punkt 7). Das Spiel gibt 0,1 * BladeburnerRank (`Formulas.ts:13`) -
    // aber `proMinute` der Vertraege rechnet ebenfalls mit den Basiswerten
    // aus RANG_JE_ERFOLG, ohne den Faktor. Beide Seiten tragen ihn gleich
    // und er kuerzt sich heraus; ihn nur hier einzusetzen, verschoebe den
    // Vergleich. Anders bei `stern`: dort steht der Verlust OHNE Faktor
    // gegen den Gewinn MIT, deshalb gehoert er dort hinein.
    let feldErtrag = 0.2;
    try {
      const t = ns.bladeburner.getActionTime(G, "Field Analysis");
      if (t > 0) feldErtrag = 0.1 / (t / 60000);
    } catch { /* Schaetzwert bleibt */ }
    const notvertrag = beste(VERTRAEGE, V, 0);
    // Der Faktor 1,5 ist Absicht: Ein knapper Vorsprung waere die Unschaerfe
    // nicht wert, die Field Analysis ausraeumen wuerde.
    if (notvertrag && notvertrag.proMinute > feldErtrag * 1.5) {
      return { typ: V, name: notvertrag.name,
        grund: "Vertrag unter Schwelle, lohnt trotzdem" };
    }

    // 3b. SIND DIE VORRAETE LEER? DANN NACHFUELLEN (26.08.2026, 10:48).
    //
    // Gemessen 10:45: Tracking hat nur noch **1,0** offene Vertraege, und
    // seine Erfolgschance ist von 0,74 auf 0,525 gefallen. Bounty Hunter und
    // Retirement stehen bei 0,273 und 0,324 - beide unter der Schwelle. Der
    // Motor faellt deshalb auf schlechte Aktionen zurueck, und die Rangrate
    // ist von 0,926 auf 0,60 je Minute eingebrochen.
    //
    // `Incite Violence` fuellt ALLE Vertraege und Operationen auf einen
    // Schlag: Es rechnet 180 Wachstumsschritte auf einmal gut
    // (`Bladeburner.ts:1219-1225`, `60 * 3 * growthFunction()`). Es dauert
    // 60 Sekunden und kostet **keine Ausdauer**
    // (`data/GeneralActions.ts:52-58`) - genau richtig, wenn die Ausdauer
    // ohnehin der Engpass ist.
    //
    // Der Preis ist Chaos: +10 plus chaos/log10(chaos) in JEDER Stadt. Erst
    // ueber 50 macht Chaos die Aktionen schwerer
    // (`ChaosThreshold`, `Actions/Action.ts:94-101`), und aktuell steht
    // Sector-12 bei 13. Ein Durchlauf bringt es auf etwa 35, ein zweiter
    // darueber - deshalb die Grenze bei 25.
    const chaosJetzt = (() => {
      try { return ns.bladeburner.getCityChaos(ns.bladeburner.getCity()); }
      catch { return 999; }
    })();
    // `some`, nicht `every` (korrigiert 10:49): Leer sein muss nur EIN
    // Vertrag - und zwar der beste. Um 10:47 stand Tracking bei 1,0 offenen
    // Auftraegen, waehrend Bounty Hunter noch 487 hatte; mit `every` haette
    // der Block nie gegriffen, obwohl genau dieser Fall gemeint ist.
    //
    // Die Rechnung dahinter: Eine Minute Incite Violence kostet den Ertrag
    // des Notvertrags (Bounty Hunter, 0,567 Rang je Minute). Danach ist
    // Tracking wieder da und bringt 2,2 - der Verlust ist nach gut dreissig
    // Sekunden wieder eingespielt.
    // INCITE VIOLENCE IST EIN VORSCHLAGHAMMER (11.09.2026, aus der Sicherung
    // nachgerechnet). Es hebt das Chaos in ALLEN Staedten um 10 PLUS
    // `chaos / log10(chaos)` - sequenziell, der zweite Aufruf liest den schon
    // erhoehten Stand (Rechnung im Absatz darunter, 30.08.). Ein Lauf ist
    // gegen die Schwelle 50 abgesichert; ZWEI Laeufe kurz nacheinander waren
    // es nicht, und genau die gab es:
    //
    //     2,0  ->  25,1  ->  60,4      (gerechnet, sequenzielle Formel)
    //     2,0  ->    ?   ->  50-68     (Sicherungen 01:15 / 02:15, alle sechs)
    //
    // Der Riegel `< 19` sperrte den zweiten Lauf nicht, weil dazwischen ein
    // anderer Vertrag knapp wurde: `vorratLeer` stand auf `.some()`, eine
    // einzige Art unter 3 genuegte, und zwischen zwei Messungen lagen
    // Vertraege, die den Stand von 25 nicht sichtbar machten. Ab 60 war jede
    // Aktion in jeder Stadt um Faktor 2,6 bis 4 schwerer, und der Motor stand
    // zehn Stunden im Gym.
    //
    // Zwei Laeufe bleiben NIE unter 50 (nachgerechnet: dazu muesste der Start
    // unter 1,5 liegen, und das kommt im Betrieb nicht vor). Ein Riegel gegen
    // den Stand allein kann den zweiten Lauf also nicht verhindern - er muss
    // den ANLASS verriegeln. Deshalb zwei Aenderungen:
    //
    //   1. Die Grenze faellt von 19 auf 8. Ein einzelner Lauf endet dann bei
    //      rund 32 statt 49 - mit Luft fuer Riots und Abschluesse, bevor die
    //      Schwelle reisst. Von 19 aus lag der Rest bei 1,2 Punkten.
    //   2. "Vorrat leer" heisst ALLE drei Arten unter 3, nicht eine. Der
    //      zweite Lauf findet damit erst statt, wenn die Sleeves ueber
    //      Stunden nichts nachgefuellt haben - und nicht schon, weil EINE
    //      Art knapp wurde, waehrend die anderen beiden voll sind.
    //
    // Nicht eine Art, sondern alle:
    // solange eine Art Vorrat hat, faehrt der Motor die, statt fuer die leere
    // alle Staedte zu vergiften. Nachschub kommt von den Sleeves ueber
    // Infiltrate Synthoids - das kostet kein Chaos (`sleeve.js`).
    const INCITE_CHAOS_MAX = 8;
    const vorratLeer = VERTRAEGE.every((name) => offen(V, name) < 3);
    // DER RIEGEL STAND AUF 25 UND WAR ZU HOCH (30.08.2026, 15:15).
    //
    // Der Kommentar oben rechnet "Ein Durchlauf bringt es auf etwa 35, ein
    // zweiter darueber - deshalb die Grenze bei 25". Beide Zahlen stimmen
    // nicht. `Bladeburner.ts:1229-1233` ruft
    //
    //     city.changeChaosByCount(10);
    //     city.changeChaosByCount(city.chaos / Math.log10(city.chaos));
    //
    // und `City.ts:88-90` mutiert **sofort** - der zweite Aufruf liest also
    // das schon erhoehte Chaos. Die Formel ist damit
    // `(c+10) + (c+10)/log10(c+10)`, nicht `c + 10 + c/log10(c)`.
    //
    // Nachgerechnet gegen `ChaosThreshold = 50` (`data/Constants.ts:31`):
    //
    //     c = 18     -> 47,35   sicher
    //     c = 19     -> 48,83   sicher
    //     c = 19,78  -> 49,98   die stetige Loesung
    //     c = 20     -> 50,31   REISST
    //     c = 25     -> 57,67   REISST deutlich
    //
    // Der alte Riegel liess also genau den Lauf zu, der alle sechs Staedte
    // ueber die Schwelle hebt. Oberhalb von 50 multipliziert
    // `getChaosSuccessFactor` die Schwierigkeit mit `sqrt(1 + chaos - 50)`
    // (`Actions/Action.ts:94-101`); bei Chaos 60 faellt die Rangrate auf
    // rund 30 Prozent. Der Rueckweg ueber Diplomacy kostet bei Charisma 46
    // etwa 51 Minuten je Incite-Lauf, ohne jeden Rangertrag.
    //
    // 19 statt 19,78, weil ganzzahlig und weil die Chance-Schaetzung selbst
    // rauscht. Der Verlust gegenueber der stetigen Loesung ist eine
    // Vierzigstel-Einheit Chaos.
    if (vorratLeer && chaosJetzt < INCITE_CHAOS_MAX) {
      return { typ: G, name: "Incite Violence", grund: "Vertragsvorrat leer" };
    }

    // 4. Nichts sicher genug. Liegt das an der Schaetzung oder an uns?
    //
    // FIELD ANALYSIS NUR, WENN SIE ETWAS AUFSCHLIESST (28.08.2026, 08:09).
    //
    // Hier stand `s.max - s.min > SPANNE_ZU_BREIT` - eine breite Spanne
    // genuegte. Das ist zu wenig verlangt: Eine unscharfe Schaetzung ist nur
    // dann ein Problem, wenn das Schaerfen eine Aktion FREIGIBT. Liegt die
    // Obergrenze schon unter der Schwelle, aendert genaueres Wissen nichts
    // an der Entscheidung - die Aktion bleibt zu riskant, und Field Analysis
    // kauft dann nur die bessere Anzeige.
    //
    // Was das gekostet hat, gemessen am 28.08.: `data/blade.json` stand von
    // 07:52 bis 08:08 auf "General/Field Analysis", **16 Minuten**. Der Rang
    // bewegte sich dabei von 82.293 auf 82.297 - vier Punkte, 0,25 je Minute.
    // Die geglaettete 45-Minuten-Rate fiel auf 12,0/min, gegen 218,6 im
    // Vier-Stunden-Mittel. Field Analysis hat `rankGain` 0,1 und gibt
    // **keine** Kampferfahrung, half also gegen den Wiederaufbau doppelt
    // nicht.
    //
    // Genau dieselbe Einsicht steht seit dem 27.08., 09:19 im Black-Op-Zweig
    // ("Genau ein Fall rechtfertigt sie - wenn die Obergrenze ueber der
    // Schwelle liegt und nur die Unschaerfe den Versuch verhindert"). Sie war
    // dort richtig und ist hier nie angekommen.
    //
    // Der Test konvergiert in beide Richtungen: Field Analysis verengt die
    // Spanne, also steigt `s.min` ueber die Schwelle (dann laeuft die Aktion)
    // oder `s.max` faellt darunter (dann greift die Regel nicht mehr). Ein
    // Dauerzustand wie heute frueh ist damit ausgeschlossen.
    for (const name of [...OPERATIONEN, ...VERTRAEGE]) {
      const istOp = OPERATIONEN.includes(name);
      // D2: mit spanneGenau wird min=max=exakt, sobald eine Black Op offen
      // ist - die Bedingung unten ist dann nie erfuellt (nichts UNSCHARF
      // mehr zu schliessen), und Field Analysis faellt fuer diese Aktion von
      // selbst weg, wie im Audit-Fund 4#2 vorhergesagt ("fast tot").
      const s = spanneGenau(istOp ? O : V, name);
      const schwelle = istOp ? SICHER_OPERATION : SICHER_VERTRAG;
      if (s.max >= schwelle && s.min < schwelle) {
        const jetztMs = Date.now();
        if (jetztMs < feldanalyseGesperrtBis) break;   // gesperrt -> Training
        if (feldanalyseSeit && jetztMs - feldanalyseSeit >= FELDANALYSE_MAX_MS) {
          feldanalyseGesperrtBis = jetztMs + FELDANALYSE_SPERRE_MS;
          break;
        }
        return { typ: G, name: "Field Analysis",
          grund: "Schaetzung verdeckt " + name
            + " (" + s.min.toFixed(2) + "-" + s.max.toFixed(2)
            + " gegen " + schwelle.toFixed(2) + ")" };
      }
    }

    // 5. Die Schaetzung ist scharf und trotzdem zu niedrig: Dann sind wir zu
    //    schwach. Training hebt Kampfwerte UND Hoechstausdauer.
    return { typ: G, name: "Training", grund: "zu schwach" };
  };

  // --- Hauptschleife -------------------------------------------------------
  // HARTE GRENZE FUER FIELD ANALYSIS (28.08.2026, 08:14).
  //
  // Die Freigabe-Bedingung allein reicht nicht. Bei einer wirklich schlechten
  // Bevoelkerungsschaetzung liefert `getSuccessRange` fuer JEDE Aktion
  // [0,00 - 1,00] (`Actions/Action.ts`: `low = real - diff`, und `diff`
  // uebersteigt `real`, also klemmt `low` auf 0). Damit ist "die Obergrenze
  // liegt ueber der Schwelle, die Untergrenze darunter" immer wahr, und die
  // Regel bindet sich selbst nicht.
  //
  // Und sie schliesst langsam: `improvePopulationEstimateByPercentage` bekommt
  // `eff = 0,04*hacking^0,3 + 0,04*int^0,9 + 0,02*cha^0,3`
  // (`Bladeburner.ts:1122-1131`) - in BitNode 6 mit
  // `HackingLevelMultiplier` 0,35 ist der Hacking-Summand klein, es bleiben
  // ein bis zwei Prozent je Durchlauf. Gemessen am 28.08.: 17 Minuten Field
  // Analysis, vier Punkte Rang.
  //
  // Also ein Deckel NACH DER UHR, nicht nach Durchlaeufen: `waehle()` wird
  // je Aktualisierung gerufen, nicht je Aktionsdurchlauf - ein Zaehler wuerde
  // die Schleifenfrequenz messen und nicht die Zeit. Zehn Minuten am Stueck
  // reichen, um eine brauchbare Schaetzung zu holen; danach ist Training die
  // ehrlichere Antwort, denn es hebt die Kampfwerte, und die sind im
  // Wiederaufbau der eigentliche Engpass.
  //
  // Dazu eine Sperre von dreissig Minuten. Ohne sie pendelt der Motor: Der
  // Deckel greift, Training wird gewaehlt, damit faellt `feldanalyseSeit` auf
  // null - und im naechsten Durchlauf waere Field Analysis wieder frei.
  // DER DECKEL WAR ZU KNAPP (28.08.2026, 09:42).
  //
  // Zehn Minuten reichen, wenn die Schaetzung nur leicht verrutscht ist. Nach
  // einem Stadtwechsel der Division ist sie das nicht: Am 28.08. um 09:40
  // standen ALLE SECHS Operationen bei [0,000 - 1,000], und
  // `improvePopulationEstimateByPercentage` bringt mit
  // `eff = 0,04*hacking^0,3 + 0,04*int^0,9 + 0,02*cha^0,3`
  // (`Bladeburner.ts:1122-1131`) in BitNode 6 ein bis zwei Prozent je
  // Durchlauf. Eine Schaetzung, die um ein Vielfaches danebenliegt, braucht
  // damit deutlich mehr als zwanzig Durchlaeufe.
  //
  // 45 Minuten sind die Obergrenze dessen, was sich lohnt: Bei 226 Rang je
  // Minute Reisegeschwindigkeit kostet das gut 10.000 Rang - gegen einen
  // Zustand, in dem der Motor GAR NICHTS verdient. Die Sperre faellt auf 15
  // Minuten, damit ein zweiter Anlauf nicht eine halbe Stunde warten muss.
  const FELDANALYSE_MAX_MS = 45 * 60 * 1000;
  // Begruendung bei "FIELD ANALYSIS, WENN DIE UNSCHAERFE DIE WAHL KIPPEN KANN".
  const HOFFNUNG_FAKTOR = 1.25;
  const HOFFNUNG_BUDGET_MS = 45 * 60 * 1000;
  const HOFFNUNG_TAU_MS = 2 * 3600 * 1000;
  let hoffnungEimer = 0;
  let hoffnungStand = 0;
  let hoffnungZuletzt = false;
  const FELDANALYSE_SPERRE_MS = 15 * 60 * 1000;
  let feldanalyseSeit = 0;
  let feldanalyseGesperrtBis = 0;
  let letzte = "";
  let ruhend = false;
  let gewichen = false;
  // DER FIGUR-ANTRAG GILT 150 s, DIE LEASE 15 min (lib/figur.js,
  // ANTRAG_TTL_MS / LEASE_MS) - beide in Wanduhrzeit, `Date.now()`.
  //
  // Bis zum 08.10.2026 wurde der Antrag nur beim START einer Aktion
  // geschrieben. Lief dieselbe Aktion weiter (`gleich`) oder ruhte die
  // Figur in der Kammer, verfiel er nach 150 s, und der Kern liess die
  // Lease nach 15 min auslaufen ("Lease laeuft noch aus", vergibEinzel).
  // Der Raid-Abschnitt vor dem Haenger dauerte 1.117 s - danach gehoerte
  // die Figur niemandem, und jedes andere Gewerk haette sie nehmen koennen
  // (bbtrain prio 40, bn4life 50). Jetzt wird der Antrag in jeder Runde
  // erneuert, gedrosselt auf alle 20 s: im verdeckten Tab (1 Wake je 60-120 s)
  // plus Kernrunde bleibt der Antrag so unter 150 s (Skeptiker 08.10.: 30 s
  // liessen nur 30-50 s Reserve). Gleiche Uhr wie der Kern (Wanduhr), damit
  // Drosselung und TTL zusammenpassen. Springt die Uhr zurueck, wird sofort
  // erneuert statt bis zum Aufholen zu schweigen.
  const FIGUR_ERNEUERN_MS = 20000;
  let figErneuertMs = 0;
  const figurErneuern = (detail, grund) => {
    const t = Date.now();
    if (t >= figErneuertMs && t - figErneuertMs < FIGUR_ERNEUERN_MS) return;
    figBeantrage(ns, "blade.js", FIG_PRIO.bladeburner, "bladeburner", detail, grund);
    figErneuertMs = t;
  };
  for (;;) {
    // KEIN LATCH (Skeptiker, 22.09.2026).
    //
    // `weichtTraining` sagt dem Waechter, dass der Rang gerade planmaessig
    // steht, und schaltet damit S2 stumm. Eine Flagge mit dieser Wirkung
    // darf NICHT ueber Runden stehenbleiben.
    //
    // Der erste Entwurf zog sie im Gleichlauf mit `gewichen` hoch und
    // runter. Das reicht nicht: der Graft-Riegel weiter unten nimmt einen
    // `continue` am Schleifenanfang, VOR allen drei Zuweisungsstellen. Laeuft
    // ein Graft ohne Simulacrum, haette die Flagge auf ihrem letzten Wert
    // gestanden - und bbtrain.js haelt bei laufendem Graft ebenfalls still
    // (bbtrain.js:297-300). Niemand arbeitet, die Flagge behauptet
    // planmaessiges Weichen, und der Waechter waere blind. Genau dieser
    // Zustand steht als Vorfall vom 30.08.2026, 22:03 im Kommentar unten.
    //
    // Deshalb faellt sie zu Beginn JEDER Runde auf false und wird nur dort
    // gesetzt, wo wirklich zugunsten von bbtrain gewichen wird.
    weichtTraining = false;
    gymWunsch = false;
    graftFortschritt = null;
    // gymSeit lebt nur, solange der Gym-Zweig Runde fuer Runde genommen wird.
    const gymVorher = gymSeit;
    gymSeit = null;
    graftAug = null;
    try {
      // GRAFTING HAT VORFAHRT - DER MOTOR HAELT STILL (30.08.2026, 19:15).
      //
      // `Bladeburner.startAction` ruft `Player.finishWork(true)`
      // UNBEDINGT, solange `The Blade's Simulacrum` nicht installiert ist
      // (`Bladeburner.ts:177-180`), und zwar noch vor der
      // Verfuegbarkeitspruefung. Dieser Motor ruft `startAction` im
      // Sekundentakt. Ein Graft waere damit abgebrochen, bevor es eine
      // Minute laeuft - und `GraftingWork.finish(cancelled)` gibt das Geld
      // NICHT zurueck (`Work/GraftingWork.tsx:75-83`). Beim Simulacrum
      // selbst waeren das $450 Mrd je Versuch.
      //
      // Den Motor abzuschalten hilft nicht: `src/bn4net.js:253` startet
      // ihn jede Motorrunde nach. Der Riegel muss hier drin sitzen.
      //
      // WORAN ER ERKENNT, OB DAS SIMULACRUM DA IST - an einer Datei, nicht
      // am Verhalten (KORREKTUR 30.08.2026, 19:30, nach einem Skeptiker).
      //
      // Die erste Fassung prueste `!ns.bladeburner.getCurrentAction()` und
      // las das als "Simulacrum fehlt". Das ist ein SELBSTHALTENDER
      // Schalter: Greift der Riegel einmal, startet der Motor keine Aktion
      // mehr, also bleibt `getCurrentAction()` null, also greift der Riegel
      // weiter. Mit installiertem Simulacrum - dem Zustand, auf den die
      // ganze Aenderung zielt - reicht dafuer ein einziger Reset, und den
      // gibt es garantiert: nach jeder fertigen Black Op
      // (`Bladeburner.ts:1081` mit `1310-1312`), bei leerem Vorrat
      // (`:1299`), bei Ausdauer 0 (`:1370-1372`) und bei jedem Neustart
      // durch `bn4net.js:253`. Der Motor haette dann bis zum Ende des
      // Grafts stillgestanden - beim Simulacrum 17,6 Minuten, bei einer
      // Augmentierung mit Multiplikatorsumme 4 rund 88.
      //
      // Deshalb jetzt ein Marker: `data/simulacrum.txt` wird vom
      // Graftwerkzeug angelegt, sobald `The Blade's Simulacrum`
      // INSTALLIERT ist. Fehlt die Datei, riegelt der Motor bei jedem Graft
      // - lieber ein stillstehender Motor als $450 Mrd, die nicht
      // erstattet werden. Ist sie da, riegelt er nie, weil die
      // Bladeburner-Aktion dann ohnehin weiterlaeuft.
      //
      // `ns.fileExists` kostet 0,1 GB; `getOwnedAugmentations` waere mit
      // 5 GB x 16 (SF4 Stufe 1) = 80 GB die teure Antwort auf dieselbe
      // Frage.
      let graftRiegel = false;
      let graftZyklen = null;
      try {
        const arbeit = ns.singularity.getCurrentWork();
        if (arbeit && arbeit.type === "GRAFTING") {
          graftRiegel = !ns.fileExists("data/simulacrum.txt", "home");
          graftZyklen = arbeit.cyclesWorked;
          graftAug = typeof arbeit.augmentation === "string" ? arbeit.augmentation : null;
        }
      } catch { graftRiegel = false; }
      if (graftRiegel) {
        graftFortschritt = Number.isFinite(graftZyklen) ? graftZyklen : null;
        // Den offenen Abschnitt schliessen, BEVOR die Runde ausfaellt.
        // Sonst laeuft er durch den ganzen Graft und wird spaeter als ein
        // Abschnitt mit der falschen Aktion und ~0 Rang verbucht -
        // `tools/ratencheck.js:110-133` mittelt ihn in die gemessene Rate
        // ein, und genau diese Messung traegt die Strategieentscheidungen.
        try { schliesseAbschnitt(ns.bladeburner.getRank()); } catch { /* egal */ }
        abschnitt = null;
        // Faehigkeitspunkte werden auch waehrend eines Grafts ausgegeben.
        // Der Kauf fasst `Player.currentWork` nicht an, kann das Graft also
        // nicht toeten - und er wurde am 29.08. genau deshalb schon in den
        // Weichen-Zweig nachgezogen (`:3197`, "17 Punkte lagen brach"): Die
        // Erfolgschancen der Sleeves haengen an den Multiplikatoren des
        // SPIELERS (`Actions/Action.ts:170-182`), nicht an seiner Aktion.
        // Ein 88-Minuten-Graft ohne Kauf waere dieselbe Verschwendung.
        try { faehigkeitenKaufen(); } catch { /* egal */ }
        meldeLage("Grafting", "Graft laeuft ohne Simulacrum - Motor haelt still", null);
        spielMs += Number(await ns.bladeburner.nextUpdate()) || 0;
        continue;
      }

      // WER ZU SCHWACH IST, MACHT PLATZ (25.08.2026).
      //
      // Nach einem Augmentierungs-Einbau stehen alle Kampfwerte auf 1. In
      // diesem Zustand kommt keine Aktion ueber ihre Schwelle, und der Motor
      // faellt auf Bladeburner-Training durch - das baut die Werte auf, aber
      // ohne den Ortsmultiplikator des Powerhouse Gym (Faktor 10).
      //
      // bbtrain.js kann das zehnmal schneller, braucht dafuer aber die Figur:
      // gymWorkout ist eine normale Arbeit und wuerde jede laufende
      // Bladeburner-Aktion abbrechen. Zwei Skripte, die sich gegenseitig
      // unterbrechen, erzeugen genau die Dialogflut, die an diesem Nachmittag
      // zweimal aufgetreten ist.
      //
      // Also tritt der Motor zurueck, solange das Tor zu ist. Er verliert dabei
      // nichts: Ohne Kampfwerte gaebe es ohnehin keinen Rang.
      // DIE SCHWELLE 100 WAR ZU NIEDRIG (28.08.2026, 01:52).
      //
      // Sie stammt aus dem Fall "Kampfwerte auf 1" und trifft den heutigen
      // nicht mehr. Nach dem Einbau um 01:25 stand der Tiefstand binnen
      // Minuten wieder bei 101 - der Motor uebernahm also die Figur zurueck,
      // waehrend die Chancen noch am Boden lagen. Gemessen 01:39
      // (`src/astufe.js`):
      //
      //     Assassination  Stufe  9   Chance 0,354
      //     Raid           Stufe 12          0,230
      //     Stealth Ret.   Stufe 10          0,561
      //
      // Alle drei liegen unter `SICHER_OPERATION` = 0,85. Was blieb, war
      // **Diplomacy**: null Rang, null Erfahrung - und dabei blockierte es
      // das Gym, das mit `expMult` 10 (`bbtrain.js:50`) den Tiefstand
      // zehnmal schneller hebt als Bladeburner-Training (30 exp je 30 s auf
      // alle vier, `Bladeburner.ts:1092-1103`).
      //
      // Um 01:33 stand "Arbeit dex @ Powerhouse Gym", um 01:37 "Diplomacy",
      // um 01:41 wieder Diplomacy - die beiden Skripte haben sich die Figur
      // gegenseitig weggenommen. Genau die Dialogflut, gegen die diese Regel
      // urspruenglich gebaut wurde, nur eine Etage hoeher.
      //
      // Der richtige Test ist nicht der Kampfwert, sondern die Frage, ob es
      // ueberhaupt etwas zu verdienen gibt: Liegt **keine** Operation und
      // **kein** Vertrag ueber seiner Schwelle, ist Weichen strikt besser als
      // jede Aktion, die dann noch bliebe.
      const kw = ns.getPlayer().skills;
      const tiefstand = Math.min(kw.strength, kw.defense, kw.dexterity, kw.agility);
      let lohntSich = false;
      try {
        for (const n of OPERATIONEN) {
          if (offen(O, n) < 1) continue;
          if (ns.bladeburner.getActionEstimatedSuccessChance(O, n)[0] >= SICHER_OPERATION) {
            lohntSich = true; break;
          }
        }
        if (!lohntSich) {
          for (const n of VERTRAEGE) {
            if (offen(V, n) < 1) continue;
            if (ns.bladeburner.getActionEstimatedSuccessChance(V, n)[0] >= SICHER_VERTRAG) {
              lohntSich = true; break;
            }
          }
        }
        // DIE BLACK OP GEHOERT IN DIESE FRAGE (28.08.2026, 09:08).
        //
        // `lohntSich` entscheidet, ob der Motor ueberhaupt arbeitet oder die
        // Figur ans Gym abgibt - und es sah nur `OPERATIONEN` und
        // `VERTRAEGE` an. **Die Black Ops fehlten**, obwohl sie der Zweck des
        // ganzen Knotens sind: 21 Stueck, dann ist er offen.
        //
        // Der Black-Op-Zweig steht als Punkt 2 in `waehle()` - und
        // `waehle()` wird im Gym-Fall nie erreicht, weil der Gym-Zweig davor
        // steht. Sobald also die naechste Black Op fahrbar wird, waehrend
        // keine Operation und kein Vertrag ueber ihrer Schwelle liegt, bleibt
        // der Bot im Gym haengen.
        //
        // Gemessen 09:03, genau dieser Zustand:
        //     spann.js   Operation Red Dragon, Chance 0,905 - 1,000
        //     SICHER_BLACKOP                             0,90
        //     data/blade.json  "Gym/str", Grund "nichts ueber Schwelle"
        //     Rangrate   0,0/min ueber 30 Minuten
        //
        // Geprueft wird mit der GERECHNETEN Chance, nicht mit `s.min`: Die
        // Spanne ist bei Black Ops reines Bevoelkerungsrauschen, weil
        // `getPopulationSuccessFactor()` dort fest 1 zurueckgibt
        // (`Actions/BlackOperation.ts:55-61`). Dieselbe Zahl und dieselbe
        // Schwelle wie in `waehle()`, sonst entscheiden zwei Stellen
        // verschieden ueber dieselbe Aktion.
        // DAS GYM DARF FIELD ANALYSIS NICHT VERDRAENGEN (28.08.2026, 09:42).
        //
        // Gemessen 09:40 (`src/bbspann.js` ueber den Auftragskanal), Division
        // in Chongqing:
        //
        //     Investigation                 0,001 - 1,000
        //     Undercover Operation          0,001 - 1,000
        //     Sting Operation               0,000 - 1,000
        //     Raid                          0,000 - 1,000
        //     Stealth Retirement Operation  0,001 - 1,000
        //     Assassination                 0,000 - 1,000
        //
        // **Alle sechs Spannen sind maximal breit.** Der Motor entscheidet an
        // `s.min`, und `s.min` ist null - unabhaengig von den Kampfwerten.
        // Der Wiederaufbau im Gym kann daran also NICHTS aendern: Er haette
        // laufen koennen, bis die Werte bei tausend stehen, und `lohntSich`
        // waere falsch geblieben. Eine Sackgasse, und zwar eine selbstgebaute
        // (Gym-Zweig von 08:40).
        //
        // Die Ursache ist die Bevoelkerungsschaetzung: `getSuccessRange`
        // rechnet `low = real - diff`, und `diff` uebersteigt `real`, sobald
        // `popEst` weit von `pop` entfernt ist (`Actions/Action.ts`). Nach
        // einem Stadtwechsel der Division ist genau das der Fall.
        //
        // Dagegen hilft Field Analysis - und nur sie. Der Gym-Zweig darf
        // deshalb nicht greifen, solange das Schaerfen eine Aktion freigeben
        // KANN, also solange irgendwo die Obergrenze ueber und die
        // Untergrenze unter der Schwelle liegt. Dieselbe Bedingung wie in
        // Regel 4 von `waehle()`, die der Gym-Zweig sonst ueberspringt.
        if (!lohntSich) {
          try {
            for (const n of OPERATIONEN) {
              if (offen(O, n) < 1) continue;
              const s = spanne(O, n);
              if (s.max >= SICHER_OPERATION && s.min < SICHER_OPERATION) {
                lohntSich = true; break;
              }
            }
            if (!lohntSich) {
              for (const n of VERTRAEGE) {
                if (offen(V, n) < 1) continue;
                const s = spanne(V, n);
                if (s.max >= SICHER_VERTRAG && s.min < SICHER_VERTRAG) {
                  lohntSich = true; break;
                }
              }
            }
          } catch { /* ohne Spanne bleibt es beim Gym */ }
        }
        if (!lohntSich) {
          try {
            const bo = ns.bladeburner.getNextBlackOp();
            if (bo && ns.bladeburner.getRank() >= bo.rank) {
              // TOT VOM 28.08. BIS 03.10.2026: `blackOpChance` und
              // `blackOpSchwelle` lagen im Rumpf von `waehle()`, hier also
              // ReferenceError -> catch -> Gym. Eine faellige Black Op holte
              // die Figur deshalb nie aus dem Gym (Befund aus fe3b013). Jetzt
              // dieselbe Feuerzahl wie in `waehle()` (mit ganzem Pool,
              // `blackOpTruppLage()`), sonst verliesse die Figur das Gym fuer
              // eine Op, die `waehle()` dann nicht nimmt - oder bliebe drin,
              // obwohl `waehle()` sie nehmen wuerde.
              const gerechnet = blackOpTruppLage(bo).mitPool;
              const chance = gerechnet !== null ? gerechnet : spanne(B, bo.name).min;
              if (chance >= blackOpSchwelle(bo.name)) lohntSich = true;
            }
          } catch { /* keine Black Op lesbar: dann bleibt es beim Gym */ }
        }
        // CHAOS UEBER DER SCHWELLE IST SELBST EIN GRUND ZU ARBEITEN
        // (11.09.2026, 05:40 - dritte Luecke derselben Bauart).
        //
        // Der Gym-Zweig steht VOR `waehle()`, und nur `waehle()` kennt das
        // Aufraeumen (Regel bei CHAOS_EIN: Stealth Retirement oder Diplomacy,
        // bis das Chaos unter CHAOS_AUS faellt). Wer hier nicht `lohntSich`
        // bekommt, erreicht diese Regel nie. Am 28.08. wurden aus genau dem
        // Grund die Black Ops (09:08) und Field Analysis (09:42) nachgetragen -
        // das Chaos fehlte weiterhin.
        //
        // Das ist ein Teufelskreis: Chaos ueber 50 drueckt jede Chance mit
        // sqrt(1 + chaos - 50), damit faellt der letzte Vertrag unter
        // SICHER_VERTRAG, `lohntSich` wird falsch, die Figur geht ins Gym -
        // und das Chaos bleibt stehen, weil der passive Abbau 0,0001 je
        // Sekunde betraegt (`Bladeburner.ts:1397`). Einmal drin, nie wieder
        // raus.
        //
        // Gemessen 11.09., 05:15, BitNode 4 Lauf 2, aus der Sicherung:
        //     Chaos    Aevum 75  Sector-12 61  Volhaven 56  Rest 52-54
        //     Vertraege  Bounty Hunter  74 Erfolge /  768 Fehlschlaege
        //                Retirement    119 Erfolge /  746 Fehlschlaege
        //     blade.json "Gym/def", Grund "nichts ueber Schwelle", tiefstand 140
        //     Rangrate   36 je Stunde ueber 10,4 h - bei Ausdauer 59/59
        //
        // Diplomacy braucht KEINE Chance, sie gelingt immer und kostet nur
        // Zeit (`Bladeburner.ts:1185-1187`). Sie ist damit die eine Aktion,
        // die in dieser Lage garantiert etwas bewegt. Der Gym-Zweig darf sie
        // nicht verdraengen - also zaehlt Chaos ueber CHAOS_EIN hier als
        // "lohnt sich", und `waehle()` faellt dann von selbst in seine
        // Aufraeumregel.
        //
        // Die Hysterese bleibt bei `waehle()`: Hier reicht die Einschalt-
        // schwelle, denn sobald das Chaos unter CHAOS_AUS liegt, greift oben
        // wieder die normale Vertragsschwelle, und die ist dann erfuellbar.
        if (!lohntSich && SPIEL_CHAOS_AN && chaosLage() > CHAOS_EIN) {
          lohntSich = true;
        }
      } catch { lohntSich = true; }   // im Zweifel weiterarbeiten
      // GEWICHEN WIRD NUR, WENN JEMAND UEBERNIMMT (28.08.2026, 07:53).
      //
      // Hier stand `tiefstand < 100 || !lohntSich`, mit der Begruendung, der
      // richtige Test sei nicht der Kampfwert, sondern ob es ueberhaupt etwas
      // zu verdienen gibt. Der Gedanke stimmt - die Folgerung nicht, denn er
      // unterstellt, dass bbtrain dann uebernimmt. **Das tut es nicht.**
      //
      // `bbtrain.js` ist ein Beitrittstor: Es trainiert, bis der niedrigste
      // Kampfwert `ZIEL` erreicht (Vorgabe 100, `bbtrain.js:45`), und parkt
      // danach in seiner Warteschleife. Der Zweig `!lohntSich` hat also gar
      // keine Gegenstelle - er trifft genau dann zu, wenn der Wiederaufbau
      // nach einem Einbau laeuft und die Kampfwerte laengst ueber 100 stehen.
      //
      // Gemessen am 28.08. um 07:49, 1 h 56 min nach dem Einbau von 05:53:
      //     data/blade.json  "General/keine", Grund "weicht bbtrain,
      //                      Kampfwerte 223, nichts ueber Schwelle"
      //     bbtrain.js       parkt (Tiefstand 223 >= ZIEL 100)
      //     Rangrate         25/min gegen 226,5 im Vier-Stunden-Mittel
      // **Niemand hat gearbeitet.** Zwei Skripte, die einander die Figur
      // ueberlassen, und die Figur stand still.
      //
      // Gewichen wird deshalb nur noch, wenn bbtrain wirklich uebernimmt.
      // Faellt der `!lohntSich`-Fall weg, laeuft `waehle()` normal durch und
      // greift auf Bladeburner-Training zurueck - gratis
      // (`Bladeburner.ts:1091-1105`), hebt alle vier Kampfwerte und belegt
      // den Arbeitskanal NICHT, kann sich also mit nichts in die Quere kommen.
      const BBTRAIN_ZIEL = KAMPFZIEL_STANDARD;
      // Der `!lohntSich`-Zweig ist zurueck (28.08., 08:40) - aber jetzt mit
      // einem Uebernehmer: Nicht bbtrain bekommt die Figur, sondern blade.js
      // fuehrt das Gym selbst (`gymGreifen()` oben). Damit kann der Fall von
      // 07:49 nicht wiederkehren, in dem beide Skripte gewichen sind.
      // AUFBAU BEI KLEINEM RANG (30.12.2026, Zahlen an needsBuildUp): dieselbe
      // Bauart, dieser Motor fuehrt das Gym selbst. Geht es nicht (Konto leer,
      // fremde Arbeit), laeuft unten die normale Auswahl weiter - es weicht
      // niemand jemandem, der nicht uebernimmt. Mit Simulacrum laeuft das Gym
      // neben der Aktion, dann gibt es nichts zu verschieben.
      // Der Aufbau geht bewusst vor `lohntSich` (Chaos, Field Analysis, Black
      // Op): er dauert 1 bis 2 h, das Gym braucht kein ruhiges Chaos, und unter
      // Wert 180 liegt keine Black Op ueber ihrer Schwelle von 0,90.
      let buildUp = false;
      try {
        buildUp = tiefstand >= BBTRAIN_ZIEL && !ns.fileExists("data/simulacrum.txt", "home")
          && needsBuildUp(ns.getPlayer(), ns.bladeburner.getRank(), BB_RANK_MULT);
      } catch { buildUp = false; }
      if (tiefstand >= BBTRAIN_ZIEL && (!lohntSich || buildUp)) {
        gymWunsch = true;
        // IM GYM LAEUFT `waehle()` NICHT - ZWEI SEINER NEBENAUFGABEN DESHALB
        // AUCH HIER (Skeptiker 03.10.2026, seit dem Gym-Zweig vom 28.08. offen):
        // 1. Faehigkeiten kaufen. Der Kauf stand nur hinter diesem `continue`.
        //    Nach einer gelungenen Black Op (bis 40.000 Rang) lagen die
        //    frischen Punkte im Gym brach - genau die, die die naechste Op
        //    ueber die Schwelle heben, die oben in `lohntSich` geprueft wird.
        //    Der Kauf fasst die Figur nicht an (Begruendung beim Graft-Riegel).
        // 2. Den Truppbedarf fuer sleeve.js frisch melden (`truppZeit`), sonst
        //    verwirft sleeve.js die Anfrage nach 5 min und niemand rekrutiert,
        //    waehrend die Op nur an fehlenden Maennern haengt.
        try { faehigkeitenKaufen(); } catch { /* egal */ }
        try { truppLageSetzen(ns.bladeburner.getNextBlackOp()); } catch { /* egal */ }
        const wert = gymGreifen();
        if (wert) {
          gewichen = false;
          // IM GYM STEHT DER RANG PLANMAESSIG (22.09.2026, BAUSTELLEN 495):
          // nichts liegt ueber seiner Schwelle, der Motor baut Kampfwerte
          // auf. Fortschritt ist dann die Kampf-Erfahrung - dieselbe Flagge
          // wie im Anlauf, damit S2 nicht nach 45 min den Rang anmahnt.
          weichtTraining = true;
          gymSeit = gymVorher ?? Date.now();
          // Den offenen Abschnitt schliessen (30.12.2026), wie beim Graft-Riegel:
          // sonst liefe der letzte Raid im Protokoll ueber Stunden Gym weiter
          // und verfaelschte die gemessene Rate je Aktion (tools/ratencheck.js).
          try { schliesseAbschnitt(ns.bladeburner.getRank()); } catch { /* egal */ }
          abschnitt = null;
          meldeLage("Gym/" + wert, buildUp
            ? "Aufbau auf " + BUILD_UP_TARGET + " bei kleinem Rang (Tiefstand " + tiefstand + ")"
            : "nichts ueber Schwelle, Powerhouse statt"
            + " Bladeburner-Training (Tiefstand " + tiefstand + ")");
          await ns.sleep(30000);
          continue;
        }
        // Kein Gym moeglich (Konto leer, fremde Arbeit, Reise misslungen):
        // dann eben weiter im Bladeburner - `waehle()` faellt auf Training
        // zurueck. Besser langsam als gar nicht.
      }
      // WAEHREND EINES GRAFTS WEICHT NIEMAND (30.08.2026, 22:05, gemessen).
      //
      // Um 22:03 stand die Kette still: `blade.js` wich bbtrain
      // ("weicht bbtrain, Kampfwerte 99"), und `bbtrain.js` hielt still, weil
      // ein Graft laeuft (seit `1062631`). Niemand arbeitete - bei einem
      // Graft von 99,4 Minuten waeren das 99 Minuten ohne Rang.
      //
      // Der Grund fuers Weichen ist, dass bbtrain uebernehmen SOLL. Waehrend
      // eines Grafts kann es das nicht, und es soll es auch nicht: Gym-Arbeit
      // waere `startWork` und toetete das Graft. Also arbeitet der Motor
      // weiter - mit dem Simulacrum laeuft die Bladeburner-Aktion neben dem
      // Graft ohnehin (`Bladeburner.ts:1354`), und ohne das Simulacrum kommt
      // die Schleife hier gar nicht an: Dann hat der Riegel am
      // Schleifenanfang die Runde laengst uebersprungen.
      let graftLaeuftJetzt = false;
      let graftArbeit = null;
      try {
        const w = ns.singularity.getCurrentWork();
        graftLaeuftJetzt = !!w && w.type === "GRAFTING";
        if (graftLaeuftJetzt) graftArbeit = w;
      } catch { graftLaeuftJetzt = false; }
      // GRAFT MIT SIMULACRUM IM ANLAUF (Skeptiker Runde 3, Befund 2): der
      // Riegel am Schleifenanfang greift nicht (Simulacrum da), bbtrain.js
      // haelt waehrend des Grafts still, und die Figur gehoert dem Graft.
      // Niemand trainiert - planmaessig. Dann traegt der Graft-Fortschritt,
      // wie ohne Simulacrum.
      if (tiefstand < BBTRAIN_ZIEL && graftArbeit && Number.isFinite(graftArbeit.cyclesWorked)) {
        graftFortschritt = graftArbeit.cyclesWorked;
        graftAug = typeof graftArbeit.augmentation === "string" ? graftArbeit.augmentation : null;
      }
      if (tiefstand < BBTRAIN_ZIEL && !graftLaeuftJetzt) {
        // JEDE RUNDE, NICHT NUR BEIM ERSTEN WEICHEN (22.09.2026, gemessen).
        //
        // Die Flagge stand zuerst im `if (!gewichen)`-Block darunter. Der
        // laeuft nur in der ersten Ausweichrunde; ab der zweiten ist
        // `gewichen` schon true, der Rundenkopf hat die Flagge aber wieder
        // auf false gesetzt. Im Spiel stand danach "weicht bbtrain,
        // Kampfwerte 81" neben `weichtTraining: false` - der Waechter haette
        // weiter gestraft. Gefunden erst im Betrieb, weil kein Test mehr als
        // eine Runde fuhr; `tools/test-blade-ebene2.js` faehrt jetzt vier.
        weichtTraining = true;
        if (!gewichen) {
          sag("Kampfwerte bei " + tiefstand
            + (lohntSich ? "" : ", keine Aktion ueber ihrer Schwelle")
            + " - ueberlasse die Figur bbtrain.js.");
          gewichen = true;
          try { ns.bladeburner.stopBladeburnerAction(); } catch {}
        }
        // FAEHIGKEITEN WERDEN AUCH IM AUSWEICHZWEIG GEKAUFT (29.08.2026, 22:25).
        //
        // Der Aufruf stand nur unterhalb dieses `continue`. Solange der Motor
        // `bbtrain` weicht - also den ganzen Wiederaufbau nach einem
        // Augmentierungs-Einbau, aktuell 4,3 Stunden - wurde deshalb KEIN
        // Punkt ausgegeben. Gemessen um 22:19: **17 Punkte lagen brach**,
        // Tracer stand auf Stufe 0 und haette 2 gekostet.
        //
        // Das ist teuer, weil der Sleeve in genau dieser Zeit den GESAMTEN
        // Rang produziert (14,4/h) und seine Erfolgschance an denselben
        // Faehigkeiten haengt: `Actions/Action.ts:170-182` zieht die
        // Multiplikatoren ueber `inst`, die Bladeburner-Instanz des Spielers,
        // nicht ueber `person`. Ein Punkt, der hier liegen bleibt, kostet
        // Sleeve-Chance, nicht nur Spieler-Chance.
        //
        // Faehigkeiten kosten weder Ausdauer noch Aktionszeit - es gibt
        // keinen Grund, den Kauf an eine laufende Aktion zu binden.
        faehigkeitenKaufen();
        kostenAktualisieren();
        // OHNE GELD TRAINIERT BBTRAIN NICHT - DANN DER MOTOR (22.09.2026,
        // Skeptiker B3).
        //
        // Unter 5 Mio haelt bbtrain.js still (GYM_MIN_GELD dort, gleicher
        // Wert hier) und meldete "blade.js trainiert gratis weiter". Das war
        // falsch: dieser Zweig hat die eigene Aktion gerade gestoppt und
        // weicht weiter. Niemand trainierte - nach einem Einbau in BN9 mit
        // leerem Konto ein realistischer Zustand.
        //
        // Jetzt faehrt der Motor in genau diesem Fall Bladeburner-Training:
        // gratis, hebt alle vier Kampfwerte (`Bladeburner.ts:1091-1105`),
        // nur ohne den Ortsmultiplikator des Gyms.
        //
        // NUR BEI LEEREM KONTO, nicht bei "bbtrain arbeitet gerade nicht".
        // Der Figur-Antrag des Motors (prio 20) schlaegt den des Gyms
        // (prio 40, lib/figur.js). Wer hier bei jeder Luecke selbst
        // trainierte, bekaeme die Figur dauerhaft, und das 2,5-mal
        // schnellere Gym kaeme nie wieder dran. Ist das Konto wieder ueber
        // der Schwelle, stellt dieser Zweig seinen Antrag ein, die Lease
        // laeuft aus, und bbtrain.js uebernimmt.
        const BBTRAIN_GYM_MIN_GELD = 5e6;
        let arm = false;
        try {
          const geldJetzt = ns.getPlayer().money;
          arm = geldJetzt < BBTRAIN_GYM_MIN_GELD || (armZuletzt && geldJetzt < 2 * BBTRAIN_GYM_MIN_GELD);
        } catch { arm = false; }
        armZuletzt = arm;
        if (arm) {
          figBeantrage(ns, "blade.js", FIG_PRIO.bladeburner, "bladeburner",
            "General/Training", "Anlauf ohne Geld fuer das Gym");
          const figT = figDarf(ns, "blade.js", figSeq);
          if (figT.seq !== null) figSeq = figT.seq;
          if (figT.darf) {
            let laeuftT = null;
            try { laeuftT = ns.bladeburner.getCurrentAction(); } catch { laeuftT = null; }
            if (!laeuftT || laeuftT.type !== "General" || laeuftT.name !== "Training") {
              ns.bladeburner.startAction("General", "Training");
            }
            meldeLage("General/Training", "bbtrain ohne Geld fuer das Gym -"
              + " Bladeburner-Training, Kampfwerte " + tiefstand);
            await ns.sleep(30000);
            continue;
          }
          // Figur nicht frei (Graft, Geld-Deadlock): dann wie bisher weichen.
        }
        meldeLage("General/keine", "weicht bbtrain, Kampfwerte " + tiefstand
          + (lohntSich ? "" : ", nichts ueber Schwelle"));
        await ns.sleep(30000);
        continue;
      }
      gewichen = false;
      weichtTraining = false;

      faehigkeitenKaufen();
      kostenAktualisieren();

      const [jetzt, max] = ns.bladeburner.getStamina();
      let hp = ns.getPlayer().hp;

      // DAS KRANKENHAUS SCHLAEGT DIE KAMMER UM LAENGEN (26.08.2026, 06:55).
      //
      // Gemessen ueber 222 Minuten: Der Motor stand 161 davon - 72,5 Prozent -
      // in der Regenerationskammer, und der Grund waren fast immer die
      // Trefferpunkte, nicht die Ausdauer. Kein Wunder: Das Maximum ist
      // floor(10 + defense/10), also 23 (Person.ts:97), und die Kammer heilt
      // 2 je Durchlauf (Bladeburner.ts:1198). Von 11 auf 17 sind das drei
      // Durchlaeufe - Minuten, in denen kein Rang entsteht.
      //
      // `ns.singularity.hospitalize()` setzt hp.current in EINEM Aufruf auf
      // das Maximum (PlayerObjectGeneralMethods.ts:281-290). Es kostet Geld
      // und sonst nichts: keine Zeit, keine Aktionsunterbrechung. Auf das
      // Ereignis hoert nur die Infiltration (Infiltration.ts:83), und die
      // fahren wir nicht.
      //
      // Kosten: min(Guthaben * 0,1, fehlendeHP * 100.000). Bei zwoelf
      // fehlenden Punkten sind das 1,2 Millionen - gegen ein Guthaben von
      // siebeneinhalb Milliarden ist das nichts. Die Untergrenze von zehn
      // Millionen schuetzt den Wiederaufbau nach einem Einbau: Dort zaehlt
      // jeder Euro fuer Server und Programme, und die Kammer tut es auch.
      if (hp && hp.max > 0 && hp.current < hp.max * HP_WEITER) {
        try {
          if (ns.getPlayer().money > 10e6) {
            ns.singularity.hospitalize();
            hp = ns.getPlayer().hp;
          }
        } catch (e) { /* ohne Singularity bleibt die Kammer */ }
      }

      // Hysterese: Einmal in der Ruhe, wird bis zur Weiter-Schwelle geruht -
      // sonst pendelt der Bot bei jedem Aktionsschritt zwischen beidem.
      const ausdauerKnapp = max > 0 && jetzt < max * AUSDAUER_WEITER;
      const hpKnapp = hp && hp.max > 0 && hp.current < hp.max * HP_WEITER;
      // RUHEN NUR, WENN DIE KAMMER AUCH LAEUFT (08.10.2026, BN3.3).
      //
      // Hier stand bis heute ein blankes `continue`, sobald `ruhend` gesetzt
      // war - ohne nachzusehen, ob die Kammer ueberhaupt gestartet wurde. Sie
      // wurde es nicht: `figDarf` sagte in der Runde des Antrags nein (der
      // Kern vergibt erst in SEINER naechsten Runde, und die Lease war schon
      // weg, siehe FIGUR_ERNEUERN_MS), also kein `startAction`. Die naechste
      // Runde sah `ruhend` und ruhte - waehrend im Spiel der alte Raid
      // weiterlief, ohne Antrag und ohne dass `waehle()` je wieder drankam.
      // Raid kostet Ausdauer, die Weiter-Marke kam nie. Gemessen: von 23:48
      // bis 06:04 (Sicherung 08.10. 06:04) 6,3 h Raid in Ishima, Chaos
      // 14 -> 13.940, echte Chance zuletzt 0,0006, Rang 2.318 -> 1.636;
      // figwatch zaehlte 713 Konflikte "niemand hat die Figur, sie tut aber
      // bladeburner [Raid]". Test: tools/test-raid-stadt.js, Fall 1.
      //
      // Jetzt: Laeuft die Kammer, wird geruht (und der Antrag erneuert).
      // Laeuft sie NICHT, geht die Kammer durch den normalen Startpfad -
      // Antrag, Figur-Wache, startAction - bis sie laeuft. `waehle()` wird
      // dabei bewusst nicht gefragt: Zwischen 0,51 und 0,56 waehlte es etwas
      // anderes, und die Hysterese waere weg.
      let laeuftJetzt = null;
      try { laeuftJetzt = ns.bladeburner.getCurrentAction(); } catch { laeuftJetzt = null; }
      const kammerLaeuft = !!laeuftJetzt && laeuftJetzt.type === G
        && laeuftJetzt.name === "Hyperbolic Regeneration Chamber";
      let wahl = null;
      if (ruhend && (ausdauerKnapp || hpKnapp)) {
        if (kammerLaeuft) {
          figurErneuern("General/Hyperbolic Regeneration Chamber",
            ausdauerKnapp ? "Ausdauer" : "HP");
          // Telemetrie auch im Ruhen - gerade hier. Eine lange Ruhephase ist
          // der Zustand, in dem ein Haenger am laengsten unentdeckt bliebe.
          meldeLage("General/Hyperbolic Regeneration Chamber",
            ausdauerKnapp ? "ruht bis Ausdauer " + Math.round(max * AUSDAUER_WEITER)
              : "ruht bis HP " + Math.round(hp.max * HP_WEITER));
          spielMs += Number(await ns.bladeburner.nextUpdate()) || 0;
          continue;
        }
        wahl = { typ: G, name: "Hyperbolic Regeneration Chamber",
          grund: ausdauerKnapp ? "Ausdauer" : "HP" };
      } else {
        ruhend = false;
      }

      if (!wahl) wahl = waehle();
      {
        const jetztMs = Date.now();
        fieldShare = anteilFortschreiben(fieldShare, wahl.typ === G && wahl.name === "Field Analysis",
          vertragsAnteilZeit ? jetztMs - vertragsAnteilZeit : 0,
          FIELD_SHARE_TAU_MS, VERTRAGSANTEIL_DT_MAX_MS);
        if (wahl.typ === V || wahl.typ === O || wahl.typ === B) {
          vertragsAnteil = anteilFortschreiben(vertragsAnteil, wahl.typ === V,
            vertragsAnteilZeit ? jetztMs - vertragsAnteilZeit : 0,
            VERTRAGSANTEIL_TAU_MS, VERTRAGSANTEIL_DT_MAX_MS);
        }
        vertragsAnteilZeit = jetztMs;
      }
      // Der Deckel oben misst eine ZUSAMMENHAENGENDE Strecke: Der Zeitstempel
      // wird beim ersten Field-Analysis-Durchlauf gesetzt und faellt weg,
      // sobald etwas anderes gewaehlt wird.
      if (wahl.typ === G && wahl.name === "Field Analysis") {
        if (!feldanalyseSeit) feldanalyseSeit = Date.now();
      } else {
        feldanalyseSeit = 0;
      }
      if (wahl.grund === "Ausdauer" || wahl.grund === "HP") ruhend = true;

      const laeuft = ns.bladeburner.getCurrentAction();
      const gleich = laeuft && laeuft.type === wahl.typ && laeuft.name === wahl.name;

      // ZURUECKGENOMMEN am 26.08.2026, 23:50. Hier stand von 22:55 bis 23:50
      // eine Zeit-Hysterese: Ein Durchlauf, der zu mehr als einem Viertel
      // gelaufen war, wurde zu Ende gefahren, statt zu wechseln. Erwartet
      // waren gut 6 Prozent mehr Rangrate aus den 160 Sekunden, die die 43
      // Wechsel je Messstrecke verwerfen.
      //
      // Gemessen ueber 48 Minuten (`data/wache-zustand.json`): **1,58 gegen
      // 1,76 vorher** - zehn Prozent SCHLECHTER statt sechs besser.
      //
      // Der Denkfehler: Der Ertragsunterschied zwischen den Aktionen ist
      // groesser als die verworfene Zeit. Gemessen ueber 406 Abschnitte
      // bringt Tracking 3,438 Rang je Arbeitsminute, Bounty Hunter 2,279 -
      // ein Unterschied von 51 Prozent. Wer den Wechsel um bis zu drei
      // Viertel eines Durchlaufs aufschiebt, sitzt genau so lange auf der
      // schlechteren Aktion. Die 8 Prozent verworfene Zeit sind billiger als
      // das.
      //
      // Der Eintrag bleibt als Warnung stehen: Das Springen zwischen
      // Vertraegen ist kein Fehler, sondern die Antwort auf schwankende
      // Schaetzungen - und es ist billiger als jede Verzoegerung.
      // INCITE VIOLENCE WIRD NICHT ABGEBROCHEN (30.08.2026, 07:55).
      //
      // Gemessen 07:26 bis 07:47 (`data/aktionen.txt`, 18 Abschnitte): kein
      // einziger Incite-Durchlauf laenger als 46 Sekunden, alle mit
      // `rangVon == rangBis`. Die Aktion dauert aber fest 60 s
      // (`data/GeneralActions.ts:54`, `getActionTime: () => 60`), und ihr
      // ganzer Nutzen faellt erst beim Abschluss an: Der `case
      // InciteViolence` steht im completeAction-Zweig
      // (`Bladeburner.ts:1219-1225`) und schreibt dort 180
      // Wachstumsschritte auf alle Vertraege und Operationen gut. Ein
      // Abbruch verliert davon **alles**.
      //
      // Der Motor lief deshalb 21 Minuten in einem Zweiminutenzyklus:
      // Retirement -> Bounty Hunter -> Incite (38 s, abgebrochen) ->
      // Tracking -> Incite (17 s, abgebrochen) -> Retirement. Jeder Vertrag
      // kroch durch natuerliches Wachstum knapp ueber eine offene Aktion,
      // wurde sofort geleert, und der Vorrat fuellte sich nie auf.
      // Rangrate 59 statt 280 je Stunde.
      //
      // Das ist NICHT die Zeit-Hysterese vom 26.08., 22:55, die zehn Prozent
      // schlechter war und zu Recht zurueckgenommen wurde. Dort ging es um
      // den Wechsel zwischen Vertraegen, deren Fortschritt anteilig zaehlt -
      // und der Ertragsunterschied war groesser als die verworfene Zeit.
      // Incite Violence ist binaer: fertig oder wertlos. Ausdauer kostet es
      // keine (`GeneralActions.ts:57`), das Festhalten kann also nichts
      // leerlaufen lassen.
      //
      // Black Ops duerfen weiterhin unterbrechen - sie tragen den Ausgang.
      // KORREKTUR (30.08.2026, 12:52, nach einem Skeptiker-Lauf). Die erste
      // Fassung mass `Date.now() - abschnitt.von < 62000` - ECHTZEIT gegen
      // eine Aktion, die in SPIELZEIT laeuft. Das geht in beide Richtungen
      // schief:
      //
      //   Gedrosselter Tab: `Bladeburner.process` verarbeitet hoechstens 5
      //   Spielsekunden je Engine-Tick (`Bladeburner.ts:1376-1377`), bei
      //   einem Wake je Minute also 12x zu langsam. Der Riegel haelt zwei
      //   Durchlaeufe statt zwoelf - wirkungslos, ohne dass es auffaellt.
      //
      //   Nachholen nach Offline-Zeit: `engine.tsx:333` legt
      //   `numCyclesOffline` in `storedCycles`, abgebaut mit 25x. In 62
      //   Echtsekunden laufen dann bis zu 1550 Spielsekunden, also bis zu
      //   **25 Incite-Abschluesse**. Jeder hebt das Chaos in ALLEN sechs
      //   Staedten um `10 + chaos/log10(chaos)` (`Bladeburner.ts:1230-1233`).
      //   Ab der Torgrenze gerechnet: 25 -> 57,7 -> 104,7 -> ... -> 1029
      //   nach acht Abschluessen. `getChaosSuccessFactor` multipliziert die
      //   Schwierigkeit dann mit `sqrt(1+1029-50) = 31,3`
      //   (`Actions/Action.ts:94-101`), passiver Abbau 0,36 je Stunde. Das
      //   ist kein Effizienzverlust, das killt den Knoten.
      //
      // Der Fall ist real: Das Spiel war in der Nacht zum 30.08. zwischen
      // 01:30 und 06:12 offline (`data/aufsicht.log`, `data/wache.log`).
      //
      // `getActionCurrentTime()` liefert Spielzeit
      // (`NetscriptFunctions/Bladeburner.ts:131-137`), immun gegen
      // Drosselung UND Nachholen. Dazu der Chaos-Riegel: Waehrend des
      // Haltens wird `waehle()` verworfen und damit auch die
      // Aufraeum-Entscheidung bei `CHAOS_EIN` - die muss hier separat
      // durchkommen. Und `abschnitt.aktion` wird jetzt mitgeprueft: Wird
      // `startAction` abgelehnt (`sag("startAction abgelehnt")` weiter
      // unten), bleibt `abschnitt` auf der vorherigen Aktion stehen und der
      // Zeitstempel gehoert zu etwas anderem als dem, was laeuft.
      let festhalten = false;
      if (!gleich && wahl.typ !== B && abschnitt
          && abschnitt.aktion === G + "/Incite Violence"
          && laeuft && laeuft.type === G && laeuft.name === "Incite Violence") {
        try {
          const jetzt = ns.bladeburner.getActionCurrentTime();
          const voll = ns.bladeburner.getActionTime(G, "Incite Violence") * 1000;
          const chaosNun = ns.bladeburner.getCityChaos(ns.bladeburner.getCity());
          festhalten = jetzt < voll && chaosNun < CHAOS_EIN;
        } catch { festhalten = false; }   // alte Fassung: dann eben abbrechen
      }
      // Laeuft schon, was gewaehlt ist (oder wird Incite festgehalten), wird
      // nicht neu gestartet - der Antrag fuer die LAUFENDE Aktion muss aber
      // trotzdem stehen bleiben (FIGUR_ERNEUERN_MS).
      if (gleich) figurErneuern(wahl.typ + "/" + wahl.name, wahl.grund || "Rangaufbau");
      else if (festhalten) figurErneuern(G + "/Incite Violence", "festgehalten bis Abschluss");
      if (!gleich && !festhalten) {
        // Truppeinsatz NUR bei Black Ops (29.08.2026, 18:50). Der Bonus ist
        // `(teamCount+1)^0,05` (`Actions/Operation.ts:96-98`) und wirkt ueber
        // `competence *= getTeamSuccessBonus` (`Actions/Action.ts:178`) - bei
        // sechs Mann +10,1 Prozent. Er greift NUR nach `setTeamSize`;
        // `action.teamCount` steht sonst auf 0 (`Actions/Operation.ts:23`),
        // und genau das war bisher der Fall: Der Bot rekrutierte brav auf
        // TRUPP_ZIEL und setzte den Trupp nie ein - die Rekrutierungszeit
        // war vollstaendig verschenkt.
        //
        // Bei OPERATIONEN bleibt er ungenutzt, und das ist gerechnet:
        // Verluste sind 0..ceil(n/2) bei Erfolg, 0..n bei Fehlschlag
        // (`Actions/TeamCasualties.ts:36-38`), im Mittel rund 1,5 Mann je
        // Operation. Ersatz kostet 284 s Recruitment je Mann - mehr Rangzeit,
        // als die +10 Prozent an einer einzelnen Operation je einbringen.
        // Black Ops sind einmalig und tragen den Knotenausgang; dort zaehlt
        // die Chance, nicht der Truppbestand.
        if (wahl.typ === B) {
          try {
            // D1 (Audit 4#1) / 03.10.2026: Die Zahl hat `waehle()` gerechnet
            // (Block "TRUPPBEDARF UND TRUPPEINSATZ AN EINER STELLE") - 0, wenn
            // die Chance ohne Trupp die Schwelle traegt (der Normalfall, 6 von
            // 7 gemessen), sonst der ganze Pool. Hier stand bis heute eine
            // eigene Rechnung mit `blackOpChance()`/`blackOpSchwelle()`, die
            // ausserhalb von `waehle()` gar nicht definiert sind: Der Trupp
            // wurde auf 0 gesetzt, dann warf der ReferenceError ins `catch`.
            // Immer setzen, auch 0 - ein frueherer Tick kann dieser Op schon
            // eine Zahl hinterlassen haben.
            const soll = Number.isInteger(wahl.trupp) && wahl.trupp > 0 ? wahl.trupp : 0;
            ns.bladeburner.setTeamSize(B, wahl.name, soll);
          } catch { /* alte Fassung ohne setTeamSize */ }
        }
        // DIE FIGUR-WACHE. Eine Bladeburner-Aktion beendet jede laufende
        // Arbeit der Figur - auch einen Graft, der 14,63 Mrd gekostet hat und
        // erst mit dem letzten Prozent etwas wert ist. Der Antrag wird in
        // jeder Runde erneuert; ohne Vergabe wird nicht gestartet.
        figBeantrage(ns, "blade.js", FIG_PRIO.bladeburner, "bladeburner",
          wahl.typ + "/" + wahl.name, wahl.grund || "Rangaufbau");
        figErneuertMs = Date.now();
        const figW = figDarf(ns, "blade.js", figSeq);
        if (figW.seq !== null) figSeq = figW.seq;
        //
        // KEIN `continue` HIER. Die Stelle liegt tief in verschachtelten
        // Bloecken; ein `continue` waere von der Schleifenstruktur abhaengig
        // und damit von jeder kuenftigen Umstellung. Die if/else-Kette ist
        // gegen Umbauten unempfindlich.
        if (!figW.darf) {
          if (figGrundLetzt !== figW.grund) {
            sag("Figur nicht frei: " + figW.grund + " - warte.");
            figGrundLetzt = figW.grund;
          }
          await ns.sleep(5000);
        } else {
          figGrundLetzt = null;
          if (ns.bladeburner.startAction(wahl.typ, wahl.name)) {
            let r = null;
            try { r = ns.bladeburner.getRank(); } catch { /* egal */ }
            schliesseAbschnitt(r);
            abschnitt = { von: Date.now(), aktion: wahl.typ + "/" + wahl.name,
              grund: wahl.grund, rang: r, ausdauer: holeAusdauer() };
            const kennung = wahl.typ + "/" + wahl.name;
            if (kennung !== letzte) {
              sag(kennung + "  (" + wahl.grund + ")");
              letzte = kennung;
            }
          } else {
            sag("startAction abgelehnt: " + wahl.typ + "/" + wahl.name);
            await ns.sleep(5000);
          }
        }
      }

      // Telemetrie nach draussen. Rang ist die Zahl, an der dieser ganze
      // Knoten gemessen wird - der Kontrollpunkt aus nodes/ROUTE.md verlangt
      // nach zwei Stunden mindestens 3.500.
      const bo = ns.bladeburner.getNextBlackOp();
      // Die Erfolgschance der laufenden Aktion gehoert nach draussen.
      //
      // Ohne sie rechnet der Strategiepruefer mit dem Bruttoertrag aus dem
      // Quellcode und haelt jeden Motor fuer zu langsam, der einen Vertrag mit
      // maessiger Chance faehrt. Gemessen am 25.08. um 18:21: Retirement gibt
      // rankGain 0,6, gelingt aber nur in 49 Prozent der Faelle - effektiv
      // rund 0,3 je Durchlauf. Der Pruefer erwartete 1,7 und meldete
      // STAGNATION, obwohl blade.js genau das Richtige tat.
      const s = spanne(wahl.typ, wahl.name);
      // Die Erfolgschance der laufenden Aktion gehoert nach draussen: Ohne sie
      // rechnet der Strategiepruefer mit dem Bruttoertrag aus dem Quellcode
      // und haelt jeden Motor fuer zu langsam, der einen Vertrag mit maessiger
      // Chance faehrt. Gemessen am 25.08. um 18:21: Retirement gibt rankGain
      // 0,6, gelingt aber nur in 49 Prozent der Faelle - effektiv rund 0,3 je
      // Durchlauf. Der Pruefer erwartete 1,7 und meldete STAGNATION, obwohl
      // blade.js genau das Richtige tat.
      meldeLage(wahl.typ + "/" + wahl.name, wahl.grund, s.min);

      // Den offenen Abschnitt je Runde festhalten, damit ein Neustart
      // hoechstens einen Durchlauf kostet statt des ganzen Abschnitts.
      merkeOffen(ns.bladeburner.getRank());

      spielMs += Number(await ns.bladeburner.nextUpdate()) || 0;
    } catch (e) {
      sag("FEHLER: " + String(e && e.message ? e.message : e));
      await ns.sleep(10000);
    }
  }
}
