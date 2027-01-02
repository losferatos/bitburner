# BN7-Simulation (30.12.2026)

Zufallslaeufe des Bladeburner-Anfangs (Raids, Vertraege, sechs Staedte, Einbau)
nach den Formeln aus `reference/v301/src/Bladeburner/`. Grundlage fuer
`needsBuildUp` in `src/lib/figur.js`.

- `node tools/audit/bn7-sim/cal.mjs` - Eichung bis h12,4 (echt 41/366 Raids, Stufe 8)
- `node tools/audit/bn7-sim/seg.mjs L1` - Abschnitte gegen die Spielstaende aus Lauf 1
- `node tools/audit/bn7-sim/tgt.mjs bn7 160 180 200` - Trainingsziele vergleichen

Gilt nur bis etwa h26 / Rang 4.000, danach liegt das Modell weit unter den echten
Laeufen. In `cal.mjs` steht `level: "opt"` fuer Raids auf niedrigerer Stufe: ueber
ganze Laeufe kein Gewinn (vom Stand h17,9 aus sogar +9,7 h bis Rang 2.500).

## Nachtrag 31.12.2026: Horizont des Bevoelkerungszuschlags

`mc.mjs` kennt jetzt den Bevoelkerungs- und Chaoszuschlag aus `beste()` (`hz`
Stunden, Vorgabe 1 wie im Bot) und Diplomacy ueber Chaos 50.

- `node tools/audit/bn7-sim/night.mjs 80` - Eichung an der Nacht zum 31.12.
- `node tools/audit/bn7-sim/real.mjs 100 L3 1 6 8 10` - ab echten Staenden
- `node tools/audit/bn7-sim/hz.mjs 200 bn72 1 6 8 10` - ab Knoteneintritt

**Die Eichung reicht fuer diese Frage NICHT.** Modell gegen echt bei `hz 1`:
20:30 bis 00:30 Rang 1.368/1.647/1.993 gegen 2.461; 20:30 bis 03:30
1.592/1.875/2.329 gegen 2.809. Raid-Trefferquote im Modell 10 %, echt 15 %
(25 von 170). Wer Raids unterschaetzt, rechnet jede Regel schoen, die weniger
Raids faehrt. Richtig trifft das Modell die Erfolgsformel (Operation Typhoon
0,1242 gegen 0,1246 im Spiel) und den Vertragsertrag (65 bis 75 je Stunde gegen
78 bis 81 inklusive Sleeves). Ob die 15 % Glueck waren (1,9 Sigma) oder ob dem
Modell etwas fehlt, ist offen.

## Nachtrag 31.12.2026 abends: Lebenspunkte und Geld nach dem Einbau

`mc.mjs` kennt jetzt `hpMode` ("kammer" = Bot heute, "krank" = unter 10 Mio
Krankenhaus ab 50 % HP, "nie") und `free` (Aufbau per Gratis-Training statt Gym).
Ohne diese Schalter rechnet es unveraendert (tgt.mjs bn7 180 zeichengleich).

- `node tools/audit/bn7-sim/hp.mjs <Sicherung nach dem Einbau> 400 <Konto>`

Noch NICHT geeicht: Stand h38,9 / Rang 4.662 liegt hinter dem Bereich, fuer den
das Modell gilt, und die Sleeves, die am selben Vertragsvorrat ziehen, fehlen.

## Nachtrag 01.01.2027: ueber einen Einbau hinweg geeicht

`inst.mjs cal` faehrt ab der pre-install-Sicherung mit den echten Multiplikatoren
von danach. Einbau 31.12. 17:06: nach 15,4 h Rang echt 6.597, Modell mit `supply` 3
6.594 (10-90 %: 5.566 bis 8.027). Der Einbruch nach dem Einbau stimmt ebenfalls.
Treffer 28 gegen echte 30, aber nur 167 Fehlschlaege gegen echte 263 und deshalb
zu viel Bevoelkerung (2,47 gegen 1,87 Mrd). Mit `supply` 12 und 40 zu hoch.

`inst.mjs when`: jetzt einbauen gegen 10,5 h spaeter macht nach 48 h -3 +- 7 %
(`supply` 3) und +6 +- 7 % (`supply` 12). Kein belegter Unterschied.

Die NeuroFlux-Stufen je Einbau folgen aus dem Konto: Preis x 1,14 x 1,767 je Stufe
(SF11.3) trifft beide gemessenen Einbauten genau (6 auf 14, 14 auf 19).

## Nachtrag 02.01.2027: Stadtwahl

`mc.mjs` kennt mit der Option `cp` die Stadtlogik aus `blade.js` (grobe Regel,
Umzug mit Aufraeumen, Feinwahl, Hysterese 50/47) und mit `slDip` den Sleeve, der
waehrend der Raids Diplomacy faehrt. Ohne beides rechnet es zeichengleich wie vorher.

- `node tools/audit/bn7-sim/city.mjs cal` - Eichung an drei Abschnitten
- `node tools/audit/bn7-sim/city.mjs cmp 200 2026-12-31T21-30` - Regeln vergleichen
- `node tools/audit/bn7-sim/city.mjs old 100 "_BN(7|13)L"` - dasselbe ab Lauf 1

Eichung: ueber drei Abschnitte zusammen 10.117 Rang gegen echte 9.845, einzeln
aber 1.315 gegen 359, 3.689 gegen 2.425 und 5.113 gegen 7.061. **Das Modell traegt
die Richtung, nicht die Groesse.**

- Umzugsziele ab 20 statt 55 Gemeinden: im laufenden BN7.1 nach 12 h 8 bis 24 %
  mehr Rang; frueher meist 0 bis +4 %. 12, 20 und 30 sind gleich gut.
- Die Raid-Sperre ohne hiesiges Chaos beseitigt den einzigen Verlust (BN7.1 vom
  18.10. bei Rang 50.000: -4 % nach 6 h, damit -1 +- 1 %).
- Mindestvorsprung ohne hiesiges Chaos fuer Ziele unter 55 Gemeinden: 0, 1,2, 1,5
  und 2 sind gleich gut; gebaut ist 1,5.
- Hiesiges Chaos auch im Vergleich herausrechnen: -1 bis -2 %. Ganz ohne Umzuege:
  -23 % nach 24 h. Obergrenze 250 statt 150 Diplomacy-Laeufe: bis -15 %.
