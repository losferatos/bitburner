/**
 * Die Luecke in der Rueckrechnung der wahren Chance (02.01.2027).
 *
 * Bei r = pop/popEst < 1 meldet das Spiel fuer manche Aktionen genau [0, 1]:
 * die Schaetzchance klemmt bei 1, die Untergrenze bei 0. chanceAusR gibt dann
 * null, und der Motor rechnete mit s.min = 0 - BitNode 7.1, 02.01., 11:31:
 * Raid echt 0,45 und trotzdem unsichtbar.
 *
 * Geprueft wird `wahreChance` aus src/blade.js gegen die Spielformel, wie sie
 * tools/audit/bn7-sim/static.mjs unabhaengig nachbaut (eigene Tabelle). Gegen
 * den alten Stand ROT: dort bleiben die Lueckenfaelle null.
 *
 * Aufruf: node tools/test-chance-luecke.js [pfad/zu/blade.js]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ACT, mults, chance } from "./audit/bn7-sim/static.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(process.argv[2] ? path.resolve(process.argv[2])
  : path.join(ROOT, "src", "blade.js"), "utf8");

let gruen = 0, rot = 0;
const pruefe = (name, ok, info = "") => {
  if (ok) gruen++; else rot++;
  console.log((ok ? "  ok    " : "  ROT   ") + name + (info ? "  (" + info + ")" : ""));
};

function extract(text, name) {
  const start = text.indexOf("  const " + name + " = ");
  if (start < 0) return "";
  const end = text.indexOf("\n  };\n", start);
  const oneLine = text.slice(start, text.indexOf("\n\n", start));
  return name === "gapPlausible" ? text.slice(start, text.indexOf(";\n", start) + 1)
    : end < 0 ? oneLine : text.slice(start, end + 5);
}
const NAMES = ["BLACKOP_DATEN", "SKILL_WIRKUNG", "competenceOf", "blackOpChance", "rAusBlackOp",
  "chanceAusR", "ACTION_DATA", "computedChance", "gapPlausible", "wahreChance"];

const build = (text, ns) => {
  const body = NAMES.map((n) => extract(text, n)).join("\n");
  return new Function("ns", "B", "V", "O", `
    const spanne = (typ, name) => { const r = ns.bladeburner.getActionEstimatedSuccessChance(typ, name); return { min: r[0], max: r[1] }; };
    ${body}
    return wahreChance;`)(ns, "Black Operations", "Contracts", "Operations");
};

// --- Eine Spielwelt je Fall, Zufall mit festem Samen --------------------------
let seed = 20270102;
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const between = (a, b) => a + rnd() * (b - a);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const TYPHOON = { t: "o", d: 2000, df: 1, w: { hack: .1, str: .2, def: .2, dex: .2, agi: .2, int: .1 },
  e: { hack: .6, str: .8, def: .8, dex: .8, agi: .8, int: .75 }, st: 0, k: 1 };

function world() {
  const S = { hack: between(50, 400), str: between(80, 700), def: between(80, 700), dex: between(80, 700),
    agi: between(80, 700), cha: between(1, 300), int: between(1, 300) };
  const int = (a, b) => Math.floor(between(a, b + 1));
  const sk = { "Blade's Intuition": int(0, 30), "Digital Observer": int(0, 30), "Short-Circuit": int(0, 30),
    "Cloak": int(0, 30), "Tracer": int(0, 20), "Reaper": int(0, 25), "Evasive System": int(0, 25) };
  const r = between(0.1, 0.99), popEst = between(0.3e9, 2e9);
  const w = { S, sk, r, popEst, pop: popEst * r, chaos: between(0, 120), stam: [between(10, 100), 100],
    bsm: between(1, 1.6), teams: {}, levels: {} };
  for (const n in ACT) { w.levels[n] = int(1, 25); w.teams[n] = ACT[n].t === "o" && rnd() < .3 ? int(1, 6) : 0; }
  return w;
}
const real = (w, a, lv, pop, chaos, team) => {
  const M = mults(w.sk);
  // static.mjs klemmt schon bei 1; der Truppbonus steht dort nicht, deshalb auf die Ausdauerstrafe gelegt.
  const pen = Math.min(1, w.stam[0] / (.5 * w.stam[1])) * Math.pow(team + 1, .05);
  return chance(a, lv, w.S, M, pop, chaos, pen, w.bsm);
};
const game = (w) => ({
  getPlayer: () => ({ skills: { hacking: w.S.hack, strength: w.S.str, defense: w.S.def, dexterity: w.S.dex,
    agility: w.S.agi, charisma: w.S.cha, intelligence: w.S.int }, mults: { bladeburner_success_chance: w.bsm } }),
  bladeburner: {
    getSkillLevel: (n) => w.sk[n] ?? 0, getStamina: () => w.stam, getCity: () => "Aevum",
    getCityChaos: () => w.chaos, getCityEstimatedPopulation: () => w.popEst, getCityCommunities: () => 40,
    getActionCurrentLevel: (t, n) => w.levels[n], getTeamSize: (t, n) => w.teams[n] ?? 0,
    getNextBlackOp: () => ({ name: "Operation Typhoon", rank: 2500 }),
    getActionEstimatedSuccessChance: (typ, n) => {        // Action.ts:144-167
      if (typ === "Black Operations") { const c = real(w, TYPHOON, 1, 1e9, 0, 0); return [clamp01(c * w.r), c]; }
      const c = real(w, ACT[n], w.levels[n], w.pop, w.chaos, w.teams[n]);
      const est = real(w, ACT[n], w.levels[n], w.popEst, w.chaos, w.teams[n]);
      const d = Math.abs(c - est);
      return [clamp01((c - d) * w.r), clamp01(c + d)];
    },
  },
});

function run(text, cases) {
  const out = { gap: 0, gapNull: 0, wrong: 0, other: 0, otherWrong: 0, perAction: {} };
  for (let i = 0; i < cases; i++) {
    const w = world(), ns = game(w), f = build(text, ns);
    for (const n in ACT) {
      const typ = ACT[n].t === "c" ? "Contracts" : "Operations";
      const s = ns.bladeburner.getActionEstimatedSuccessChance(typ, n);
      const truth = real(w, ACT[n], w.levels[n], w.pop, w.chaos, w.teams[n]);
      const isGap = s[0] === 0 && s[1] === 1;
      const c = f(typ, n);
      if (isGap) {
        out.gap++; out.perAction[n] = (out.perAction[n] || 0) + 1;
        if (c === null) out.gapNull++; else if (Math.abs(c - truth) > 1e-9) out.wrong++;
      } else { out.other++; if (c === null || Math.abs(c - truth) > 1e-9) out.otherWrong++; }
    }
  }
  return out;
}

console.log("\n=== Chance in der Luecke [0, 1] ===\n");
const saved = seed;
const n = run(source, 1500);
pruefe("Lueckenfaelle fuer alle neun Aktionen gewuerfelt", Object.keys(n.perAction).length === 9 && n.gap > 200,
  n.gap + " Faelle: " + Object.entries(n.perAction).map(([k, v]) => k.split(" ")[0] + " " + v).join(", "));
pruefe("kein Lueckenfall bleibt unbekannt", n.gapNull === 0, n.gapNull + " von " + n.gap);
pruefe("jeder Lueckenfall exakt (1e-9)", n.wrong === 0, n.wrong + " falsch");
pruefe("ausserhalb der Luecke unveraendert exakt", n.otherWrong === 0, n.otherWrong + " von " + n.other);

if (extract(source, "computedChance")) {
  console.log("\n-- Mutanten: jede fehlende Zutat muss auffallen --");
  const mutants = [
    ["Chaos vergessen", "(chaos > 50 ? Math.sqrt(1 + chaos - 50) : 1)", "1"],
    ["Stufe um eins verschoben", "level - 1)", "level)"],
    ["Trupp vergessen", "competenceOf(a, team) * Math.pow(pop", "competenceOf(a, 0) * Math.pow(pop"],
    ["popEst statt echter Bevoelkerung", "getCityEstimatedPopulation(city) * r", "getCityEstimatedPopulation(city)"],
    ["Tracer fehlt", '"Tracer": { SuccessChanceContract: 4 },', ""],
    ["Vertraege mit Digital Observer", 'a.isContract ? "SuccessChanceContract" : "SuccessChanceOperation"', '"SuccessChanceOperation"'],
  ];
  for (const [name, from, to] of mutants) {
    if (!source.includes(from)) { pruefe("Mutant " + name, false, "Anker fehlt"); continue; }
    seed = saved;
    const m = run(source.replace(from, to), 250);
    pruefe("Mutant faellt auf: " + name, m.gapNull + m.wrong > 0, m.gapNull + " unbekannt, " + m.wrong + " falsch von " + m.gap);
  }
  // Die Schranke: eine unplausible Rechnung darf nie durchkommen, dann bleibt es beim alten "unbekannt".
  seed = saved;
  const broken = run(source.replace("/ difficulty);\n    return Number.isFinite(wert) ? wert : null;\n  };\n  // Was",
    "/ difficulty * 5);\n    return Number.isFinite(wert) ? wert : null;\n  };\n  // Was"), 250);
  pruefe("grob falsche Formel wird verworfen statt benutzt", broken.wrong === 0 && broken.gapNull === broken.gap,
    broken.gapNull + " verworfen, " + broken.wrong + " benutzt von " + broken.gap);
}

console.log("\n=== " + gruen + " gruen, " + rot + " rot ===\n");
process.exit(rot ? 1 : 0);
