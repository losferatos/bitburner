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
