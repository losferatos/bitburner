/**
 * Aktionswahl mit Ausdauer als Engpass (11.12.2026).
 *
 * BEFUND BN10.3: Der Bot fuhr stundenlang Tracking statt Raid, Grund im
 * Protokoll "Vertrag (Ertrag 2,99 vor Operation Raid 2,70)". `beste()` rechnete
 * Rang je AKTIONSMINUTE. Tracking verbraucht aber 4,4 Ausdauer je Minute,
 * Raid 1,8, bei einer Regeneration von 1,39 - gemessen in data/aktionen.txt
 * lief Tracking 57 s und danach 102 s Kammer (Arbeitsanteil 36 %), Raid rund
 * 80 %. Rang je ZYKLUSMINUTE (Arbeit plus noetige Ruhe) dreht die Wahl.
 *
 * Geprueft:
 *  1. Lage BN10.3 (Chaos 48,7, Ausdauer bindet, Regeneration gemessen):
 *     gewaehlt wird Raid, nicht Tracking.
 *  2. Ohne Kammerphasen im Protokoll (Regeneration unbekannt, Ausdauer
 *     bindet nicht): altes Verhalten, Tracking bleibt vorn.
 *  3. Kammerphasen aelter als zwei Stunden zaehlen nicht (veraltete Werte).
 *  4. HP-Kammerphasen und Phasen an maxStamina zaehlen nicht (Skeptiker
 *     11.12., Befund 2) - sie messen keine Regeneration.
 *  Nicht hier geprueft: dass ein Messwert ueber zwei Stunden ohne neue
 *  Kammer stehen bleibt (Befund 1) - der Mock muesste dafuer 7.200 Runden
 *  fahren. Die Logik ist eine Zeile in kostenAktualisieren().
 *
 * Aufruf: node tools/test-blade-ausdauer.js
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neuerMock } from "./mock/ns.js";
import { ladeAusBeiden } from "./mock/lader.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HIER, "..");
const W0 = 1_700_000_000_000;
const STAEDTE = ["Sector-12", "Aevum", "Volhaven", "Chongqing", "New Tokyo", "Ishima"];

let fehler = 0;
function pruefe(was, ok, zusatz = "") {
  console.log((ok ? "  ok    " : "  FEHLT ") + was + (ok || !zusatz ? "" : "  (" + zusatz + ")"));
  if (!ok) fehler++;
}

/** Kammerphasen wie live gemessen: 102 s, +2,875 Ausdauer (R ~ 1,37/min). */
function kammerProtokoll(ende, anzahl, grund = "Ausdauer", bis = 30) {
  const z = [];
  let t = ende - anzahl * 160000;
  for (let i = 0; i < anzahl; i++) {
    z.push(JSON.stringify({ von: t, bis: t + 57000, aktion: "Contracts/Tracking",
      grund: "Vertrag", rangVon: 1500, rangBis: 1504, ausdauerVon: 30, ausdauerBis: 27.125 }));
    z.push(JSON.stringify({ von: t + 57000, bis: t + 159000,
      aktion: "General/Hyperbolic Regeneration Chamber", grund,
      rangVon: 1504, rangBis: 1504, ausdauerVon: bis - 2.875, ausdauerBis: bis }));
    t += 160000;
  }
  return z.join("\n") + "\n";
}

async function fahre(protokoll) {
  const staedte = {};
  for (const s of STAEDTE) staedte[s] = { chaos: 48.7, comms: 60, pop: 1.47e9 };
  const aktionen = {};
  const setze = (typ, namen, v) => { for (const n of namen) aktionen[typ + "/" + n] = { vorrat: 100, stufe: 1, maxStufe: 50, dauer: 30000, ...v }; };
  // Nur Tracking und Raid kommen in Frage - der Rest hat keinen Vorrat.
  setze("Contracts", ["Bounty Hunter", "Retirement"], { vorrat: 0, chance: 0.3 });
  setze("Operations", ["Investigation", "Undercover Operation", "Sting Operation",
    "Stealth Retirement Operation", "Assassination"], { vorrat: 0, chance: 0.1 });
  setze("General", ["Training", "Field Analysis", "Recruitment", "Diplomacy",
    "Hyperbolic Regeneration Chamber", "Incite Violence"], { chance: 1, vorrat: Infinity });
  aktionen["Contracts/Tracking"] = { vorrat: 100, stufe: 30, maxStufe: 30, dauer: 19000, chance: 1 };
  aktionen["Operations/Raid"] = { vorrat: 100, stufe: 5, maxStufe: 5, dauer: 79000, chance: 0.155 };
  const m = neuerMock({
    host: "home", knoten: 10, wall: W0, playtime: 100 * 3600000,
    nodeReset: W0 - 24 * 3600000, augReset: W0 - 24 * 3600000, geld: 1e12,
    server: { home: { ram: 512, used: 0, root: true, geld: 1e9, cores: 1, ports: 0, hackLevel: 1 } },
    dateien: { home: {
      "data/verfahren.txt": "V2 10 3",
      "data/bn4net.json": JSON.stringify({ wall: W0, nodeReset: W0 - 24 * 3600000,
        motorTimeMs: 3600000, okRound: 100, errStreak: 0, round: 100, phase: "normal" }),
      "data/figure.txt": JSON.stringify({ owner: "blade.js", action: "bladeburner",
        detail: "Rangaufbau", seq: 1, nodeReset: W0 - 24 * 3600000, leaseBis: W0 + 24 * 3600000 }),
      ...(protokoll ? { "data/aktionen.txt": protokoll } : {}),
    } },
    maxSchlaf: 3,
    beiSchlaf: (ms, z, vorRuecken) => vorRuecken(1000),
    blade: { drin: true, rang: 1500, punkte: 0, ausdauer: [40, 54], stadt: "Volhaven",
      truppe: 0, staedte, aktionen, fertigkeiten: {},
      blackOps: [{ name: "Operation Typhoon", rank: 2500 }] },
  });
  m.zustand.spieler.skills.charisma = 10;
  const { modul } = await ladeAusBeiden(ROOT, "blade.js");
  const zurueck = m.uhrStellen();
  try { await modul.main(m.ns); } catch (e) { if (!e.mockAbbruch) throw e; } finally { zurueck(); }
  if (process.env.DBG) { const l = JSON.parse(m.lies("home", "data/blade.json") || "{}"); console.log("   grund:", l.grund, "chaos", l.chaos); }
  return m.zustand.blade.gestartet.map((g) => g.typ + "/" + g.name);
}

console.log("=== Aktionswahl mit Ausdauer als Engpass ===");
const a = await fahre(kammerProtokoll(W0 - 60000, 12));
pruefe("Ausdauer bindet, Regeneration gemessen: Raid statt Tracking",
  a[0] === "Operations/Raid", "gestartet: " + a.join(", "));
const b = await fahre(null);
pruefe("Regeneration unbekannt: Tracking wie bisher (Arbeitsanteil 1)",
  b[0] === "Contracts/Tracking", "gestartet: " + b.join(", "));
const c = await fahre(kammerProtokoll(W0 - 3 * 3600000, 12));
pruefe("Kammerphasen aelter als 2 h zaehlen nicht: Tracking wie bisher",
  c[0] === "Contracts/Tracking", "gestartet: " + c.join(", "));
const d = await fahre(kammerProtokoll(W0 - 60000, 12, "HP"));
pruefe("nur HP-Kammerphasen: keine Regeneration, Tracking wie bisher",
  d[0] === "Contracts/Tracking", "gestartet: " + d.join(", "));
const e = await fahre(kammerProtokoll(W0 - 60000, 12, "Ausdauer", 54));
pruefe("Kammerphasen an maxStamina: keine Regeneration, Tracking wie bisher",
  e[0] === "Contracts/Tracking", "gestartet: " + e.join(", "));
console.log(fehler ? "\n" + fehler + " Pruefung(en) FEHLGESCHLAGEN" : "\nalle gruen");
process.exit(fehler ? 1 : 0);
