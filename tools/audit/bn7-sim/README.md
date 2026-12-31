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
