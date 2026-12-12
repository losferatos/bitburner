/**
 * Zeitgrenze der Startlage (12.12.2026, BN9 Lauf 2).
 *
 * Befund: In BitNode 9 (kein Park, home-Ausbau x5 teurer) blieb die Phase
 * 1,5 h auf "kaltstart"; bbtrain/blade/bn4life/bn4rep gelten nur in "normal",
 * also lief kein Kampftraining (Kampfwerte 1/1/1/1). Erwartung: spaetestens
 * 60 min nach dem Knotenwechsel ist die Phase "normal" - und damit steht
 * bbtrain.js in der Registry-Auswahl fuer BN9/V2.
 *
 * Aufruf: node tools/test-kaltstart-zeit.js [ROOT]
 * ROOT erlaubt die Gegenprobe gegen eine Kopie mit altem Code.
 */
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.argv[2] || path.resolve(HIER, ".."));

let ok = 0, fehl = 0;
const pruefe = (name, bed, info = "") => {
  if (bed) { ok++; console.log("  ok   " + name); }
  else { fehl++; console.log("  FEHL " + name + (info ? "  (" + info + ")" : "")); }
};

const reg = await import(pathToFileURL(path.join(ROOT, "src/lib/reg.js")).href);
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "src/registry.json"), "utf8"));
const bn4net = fs.readFileSync(path.join(ROOT, "src/bn4net.js"), "utf8");

const det = reg.determinePhase;
pruefe("determinePhase existiert", typeof det === "function");

if (typeof det === "function") {
  const R = 1_797_094_590_778; // lastNodeReset aus dem Live-Befund
  const min = 60000;
  // Der Live-Fall: 93 min nach dem Sprung, home 32 GB, kein Park.
  pruefe("BN9 nach 93 min: normal", det({ parkCount: 0, homeGb: 32, now: R + 93 * min, lastNodeReset: R }) === "normal");
  pruefe("frisch nach 10 min: kaltstart", det({ parkCount: 0, homeGb: 32, now: R + 10 * min, lastNodeReset: R }) === "kaltstart");
  pruefe("genau 60 min: noch kaltstart", det({ parkCount: 0, homeGb: 32, now: R + 60 * min, lastNodeReset: R }) === "kaltstart");
  pruefe("Park da: normal", det({ parkCount: 1, homeGb: 32, now: R + 1 * min, lastNodeReset: R }) === "normal");
  pruefe("home 128: normal", det({ parkCount: 0, homeGb: 128, now: R + 1 * min, lastNodeReset: R }) === "normal");
  pruefe("home 64: kaltstart (Grenze inklusive)", det({ parkCount: 0, homeGb: 64, now: R + 1 * min, lastNodeReset: R }) === "kaltstart");
  pruefe("Reset unbekannt: alte Regel", det({ parkCount: 0, homeGb: 32, now: R + 999 * min, lastNodeReset: NaN }) === "kaltstart");
  pruefe("Reset 0: alte Regel", det({ parkCount: 0, homeGb: 32, now: R + 999 * min, lastNodeReset: 0 }) === "kaltstart");
  pruefe("Uhr in der Zukunft (Reset > jetzt): kaltstart", det({ parkCount: 0, homeGb: 32, now: R - 5 * min, lastNodeReset: R }) === "kaltstart");
}

pruefe("bn4net.js ruft determinePhase", /determinePhase\(\{/.test(bn4net) && /lastNodeReset/.test(bn4net.slice(bn4net.indexOf("const phaseJetzt"), bn4net.indexOf("const phaseJetzt") + 1200)));

// Skeptiker 12.12.: Waechter-Rueckfall nutzt dieselbe Regel, homegrow ignoriert
// die Aug-Ruecklage bei kleinem home.
{
  const guard = fs.readFileSync(path.join(ROOT, "src/guard.js"), "utf8");
  pruefe("guard.js: Rueckfall ueber determinePhase", /kernPhaseFrisch\(kern, wall, ri\.lastNodeReset\)\s*\n?\s*\|\|\s*determinePhase\(/.test(guard.replace(/\r/g, "").replace(/\n\s*\/\/[^\n]*/g, "")));
  const hg = fs.readFileSync(path.join(ROOT, "src/homegrow.js"), "utf8");
  pruefe("homegrow.js: Ruecklage gilt erst ueber 64 GB", /kleinesHome \? 0 : ruecklage/.test(hg));
}

// Die Folge, um die es geht: mit der Phase aus dem Live-Fall steht bbtrain.js
// in der Auswahl fuer BN9/V2.
{
  const R = 1_797_094_590_778;
  const phase = typeof det === "function"
    ? det({ parkCount: 0, homeGb: 32, now: R + 93 * 60000, lastNodeReset: R })
    : "kaltstart";
  const features = reg.merkmaleAusReset({ currentNode: 9, ownedSF: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 10: 2 }, ownedAugs: new Map(), bitNodeOptions: {} });
  const lage = { node: 9, verfahren: "V2", phase, features, dateiDa: (d) => !/bn4-stop|keine-hacknet|cantwort|portknacker-komplett|keine-sleeves/.test(d) };
  const namen = reg.auswahl(registry, lage).map((e) => e.name);
  pruefe("BN9/V2 nach 93 min: bbtrain.js ausgewaehlt", namen.includes("bbtrain.js"), namen.join(","));
  pruefe("BN9/V2 nach 93 min: blade.js ausgewaehlt", namen.includes("blade.js"), namen.join(","));
}

console.log((fehl ? "ROT" : "GRUEN") + ": " + ok + " ok, " + fehl + " fehlgeschlagen");
process.exit(fehl ? 1 : 0);
