/**
 * Ebene 2: `src/blade.js` gegen den ns-Mock — die Entscheidung, nicht die Formel.
 *
 * ===========================================================================
 * WARUM DAS DIE LETZTE GROSSE LÜCKE WAR
 * ===========================================================================
 *
 * `blade.js` ist das Trägergewerk für **30 der 40 Läufe** der Restroute: auf
 * dem V2-Weg hängt der Fortschritt am Bladeburner-Rang, und der entsteht hier.
 * Bis zum 04.09.2026 hatte es keine einzige Ebene-2-Probe — der
 * Bladeburner-Namensraum des Mocks warf schlicht „nicht gebaut".
 *
 * Gemessen wurde es trotzdem: `tools/test-formeln.js` eicht die Formeln gegen
 * den Spielquelltext, `tools/ratencheck.js` die Raten gegen 406 echte
 * Abschnitte. Was fehlte, war die Stufe dazwischen — **welche Aktion wählt das
 * Gewerk in welcher Lage**.
 *
 * ===========================================================================
 * WAS HIER GEPRÜFT WIRD, UND WAS NICHT
 * ===========================================================================
 *
 * Geprüft wird die **Entscheidung**: ruht es bei leerer Ausdauer? Räumt es
 * Chaos auf, wenn die Stadt über der Schwelle liegt? Greift es eine Black Op
 * an, deren Erfolgschance unter der Sicherheitsmarke liegt? Tritt es bei
 * 4 × 100 bei?
 *
 * NICHT geprüft wird die Mechanik des Spiels. Der Mock rechnet keine
 * Erfolgschance aus Kampfwerten — er gibt zurück, was der Test hineinschreibt.
 * Das ist Absicht: eine nachgebaute Spielformel im Prüfstand ist eine zweite
 * Wahrheit, die auseinanderläuft. Die Formeln haben ihren eigenen, gegen den
 * Quelltext geeichten Test.
 *
 * Aufruf: node tools/test-blade-ebene2.js
 */

import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { neuerMock } from "./mock/ns.js";
import { ladeAusBeiden } from "./mock/lader.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HIER, "..");

let gruen = 0;
let rot = 0;
const fehler = [];

function pruefe(was, bedingung, zusatz = "") {
  if (bedingung) {
    gruen++;
    console.log("  ok    " + was + (zusatz ? "  (" + zusatz + ")" : ""));
  } else {
    rot++;
    fehler.push(was + (zusatz ? " - " + zusatz : ""));
    console.log("  ROT   " + was + (zusatz ? " - " + zusatz : ""));
  }
}

const W0 = 1_700_000_000_000;
const STAEDTE = ["Sector-12", "Aevum", "Volhaven", "Chongqing",
  "New Tokyo", "Ishima"];

/** Alle Städte gleich, damit die Stadtwahl kein Rauschen erzeugt. */
function staedte(o = {}) {
  const raus = {};
  for (const s of STAEDTE) {
    raus[s] = { chaos: o.chaos ?? 10, comms: o.comms ?? 60, pop: o.pop ?? 1.2e9 };
  }
  if (o.je) Object.assign(raus, o.je);
  return raus;
}

/** Alle Aktionen mit Vorrat und Chance — der Test verschiebt einzelne. */
function aktionen(o = {}) {
  const raus = {};
  const setze = (typ, namen, vorgabe) => {
    for (const n of namen) {
      raus[typ + "/" + n] = { vorrat: 100, stufe: 1, maxStufe: 15,
        dauer: 30000, ...vorgabe };
    }
  };
  setze("Contracts", ["Tracking", "Bounty Hunter", "Retirement"],
    { chance: o.vertragChance ?? 0.9 });
  setze("Operations", ["Investigation", "Undercover Operation", "Sting Operation",
    "Raid", "Stealth Retirement Operation", "Assassination"],
    { chance: o.opChance ?? 0.95 });
  setze("General", ["Training", "Field Analysis", "Recruitment",
    "Diplomacy", "Hyperbolic Regeneration Chamber", "Incite Violence"],
    { chance: 1, vorrat: Infinity });
  if (o.je) {
    for (const [k, v] of Object.entries(o.je)) {
      raus[k] = { ...(raus[k] || { vorrat: 100, stufe: 1, maxStufe: 15, dauer: 30000 }), ...v };
    }
  }
  return raus;
}

async function fahre(o = {}) {
  const m = neuerMock({
    host: "home",
    knoten: 10,
    wall: W0,
    playtime: 100 * 3600000,
    nodeReset: W0 - 24 * 3600000,
    augReset: W0 - 24 * 3600000,
    geld: o.geld ?? 1e12,
    server: { home: { ram: 512, used: 0, root: true, geld: 1e9, cores: 1, ports: 0, hackLevel: 1 } },
    dateien: { home: {
      "data/verfahren.txt": "V2 10 2",
      // DIE FIGUR MUSS VERGEBEN SEIN (04.09.2026).
      //
      // `blade.js` fragt vor JEDEM `startAction` den Vergabepunkt: eine
      // Bladeburner-Aktion beendet jede laufende Arbeit der Figur, auch einen
      // Graft fuer 14,63 Mrd. Ohne Vergabe wartet es - und ein Test ohne
      // diese Datei wuerde messen, dass die Figurwache funktioniert, statt
      // die Aktionswahl.
      //
      // Der Fall "Figur NICHT vergeben" hat einen eigenen Abschnitt weiter
      // unten; er ist ein Gegenstand fuer sich.
      // DER KNOTENSTEMPEL. `lib/figurns.js` liest ihn aus `data/bn4net.json`
      // (nicht aus `ns.getResetInfo` - das kostet 1 GB). Fehlt die Datei, gilt
      // 0, und JEDE Vergabe faellt als "aus einem anderen Lauf" durch. Ein
      // Test ohne diese Datei misst genau das - nicht die Aktionswahl.
      "data/bn4net.json": JSON.stringify({
        wall: W0, nodeReset: W0 - 24 * 3600000, motorTimeMs: 3600000,
        okRound: 100, errStreak: 0, round: 100, phase: "normal",
      }),
      "data/figure.txt": JSON.stringify({
        owner: o.figurBesitzer ?? "blade.js",
        action: "bladeburner",
        detail: "Rangaufbau",
        seq: 1,
        nodeReset: W0 - 24 * 3600000,
        leaseBis: W0 + 24 * 3600000,
      }),
      ...(o.dateien || {}),
    } },
    arbeit: o.arbeit || null,
    maxSchlaf: o.runden ?? 3,
    beiSchlaf: (ms, z, vorRuecken) => {
      // Erfahrung, die von AUSSEN kommt (wie die geteilte Sleeve-Erfahrung).
      if (o.expVonAussen && z.spieler && z.spieler.exp) z.spieler.exp.strength += o.expVonAussen;
      vorRuecken(o.schrittMs ?? 1000);
    },
    blade: {
      drin: o.drin !== false,
      rang: o.rang ?? 1000,
      punkte: o.punkte ?? 0,
      ausdauer: o.ausdauer ?? [100, 100],
      stadt: o.stadt ?? "Sector-12",
      truppe: o.truppe ?? 6,
      staedte: staedte(o.stadtLage || {}),
      aktionen: aktionen(o.aktionLage || {}),
      fertigkeiten: o.fertigkeiten || {},
      blackOps: o.blackOps || [{ name: "Operation Typhoon", rank: 2500 }],
    },
  });
  // Knotenfaktoren: der Mock kennt getBitNodeMultipliers nicht, blade.js
  // faellt dann auf Faktor 1 zurueck. Wer einen anderen Knoten braucht,
  // nennt ihn hier.
  if (o.bnMult) m.ns.getBitNodeMultipliers = () => ({ ...o.bnMult });
  if (o.skills) Object.assign(m.zustand.spieler.skills, o.skills);
  if (o.exp) m.zustand.spieler.exp = { ...(m.zustand.spieler.exp || {}), ...o.exp };
  if (o.hp) m.zustand.spieler.hp = o.hp;
  if (o.mults) m.zustand.spieler.mults = { ...(m.zustand.spieler.mults || {}), ...o.mults };

  const { modul } = await ladeAusBeiden(ROOT, "blade.js");
  const zurueck = m.uhrStellen();
  try { await modul.main(m.ns); }
  catch (e) { if (!e.mockAbbruch) throw e; }
  finally { zurueck(); }
  return m;
}

/** Kampfwerte samt passender Erfahrung bei Multiplikator m. */
function combat(level, m = 1.5) {
  const names = ["strength", "defense", "dexterity", "agility"];
  const exp = Math.exp((level / m + 200) / 32) - 534.6;
  return { skills: Object.fromEntries(names.map((n) => [n, level])),
    exp: Object.fromEntries(names.map((n) => [n, exp])) };
}

/** Welche Aktionen hat das Gewerk gestartet? */
function gestartet(m) {
  return m.zustand.blade.gestartet.map((g) => g.typ + "/" + g.name);
}

function lage(m) {
  const roh = m.lies("home", "data/blade.json");
  if (!roh) return null;
  try { return JSON.parse(roh); } catch { return null; }
}

console.log("");
console.log("=== blade.js gegen den ns-Mock ===");

// ---------------------------------------------------------------------------
console.log("");
console.log("-- der Normalfall: es arbeitet --");
let normal = null;
{
  const m = await fahre({});
  normal = gestartet(m);
  pruefe("es startet ueberhaupt eine Aktion", normal.length > 0,
    normal.join(", ") || "(nichts)");
  pruefe("und schreibt seine Lage", !!lage(m), "data/blade.json fehlt");
  pruefe("die Lage nennt Rang und Aktion",
    !!lage(m) && Number.isFinite(lage(m).rang) && !!lage(m).aktion,
    JSON.stringify(lage(m) && { rang: lage(m).rang, aktion: lage(m).aktion }));
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
console.log("");
console.log("-- Reaper und Evasive System stehen in der Lagedatei (Torrunde, P1 / AUG-4) --");
{
  const m = await fahre({ fertigkeiten: { "Reaper": 12, "Evasive System": 13 } });
  const l = lage(m);
  pruefe("blade.json traegt skillLevels { reaper: 12, evasive: 13 } und keinen Fehler",
    !!l && !!l.skillLevels && l.skillLevels.reaper === 12 && l.skillLevels.evasive === 13 && l.skillLevelsError === null,
    JSON.stringify(l && { s: l.skillLevels, e: l.skillLevelsError }));
  const m0 = await fahre({});
  const l0 = lage(m0);
  pruefe("ohne Fertigkeiten: Stufen 0 / 0 (bn4rep.js rechnet dann Faktor 1)",
    !!l0 && !!l0.skillLevels && l0.skillLevels.reaper === 0 && l0.skillLevels.evasive === 0,
    JSON.stringify(l0 && l0.skillLevels));
}

console.log("");
console.log("-- leere Ausdauer: in die Kammer, nicht in den Einsatz --");
{
  // AUSDAUER_RUHE = 0,51. Unter der Marke faellt die Erfolgschance
  // (`Bladeburner.ts:167-169`), und ein Einsatz mit halber Chance verliert
  // Rang statt welchen zu bringen (`Bladeburner.ts:1055-1059`).
  const m = await fahre({ ausdauer: [20, 100] });
  const g = gestartet(m);
  pruefe("es geht in die Regenerationskammer",
    g.some((x) => /Hyperbolic Regeneration Chamber/.test(x)),
    g.join(", ") || "(nichts)");
  pruefe("und faehrt KEINEN Vertrag und KEINE Operation",
    !g.some((x) => x.startsWith("Contracts/") || x.startsWith("Operations/")),
    g.join(", "));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- die Gegenprobe: volle Ausdauer, keine Kammer --");
{
  // OHNE DIESE PROBE waere die vorige auch dann gruen, wenn das Gewerk IMMER
  // in die Kammer ginge.
  const m = await fahre({ ausdauer: [100, 100] });
  const g = gestartet(m);
  pruefe("bei voller Ausdauer keine Kammer",
    !g.some((x) => /Hyperbolic Regeneration Chamber/.test(x)),
    g.join(", ") || "(nichts)");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Chaos ueber der Schwelle: aufraeumen --");
{
  // CHAOS_EIN = 50. Chaos senkt die Erfolgschancen aller Aktionen in der
  // Stadt; ab der Schwelle lohnt Diplomatie mehr als der naechste Vertrag.
  const m = await fahre({ stadtLage: { chaos: 80 } });
  const g = gestartet(m);
  const l = lage(m);
  pruefe("es merkt sich das Chaos", !!l && l.chaos >= 79,
    l ? "chaos=" + l.chaos : "keine Lage");
  pruefe("und meldet den Aufraeummodus", !!l && l.aufraeumen === true,
    l ? String(l.aufraeumen) : "?");
  // NICHT DIPLOMACY (das war meine erste Erwartung, und sie war falsch).
  //
  // Beide senken das Chaos prozentual, aber nur eines gibt dabei Rang. Im
  // Spiel gemessen (27.08.2026, Charisma 287, Chaos 50,8): Raid + 1,5 Stealth
  // Retirements ergeben 49,3 Rang/min, Raid + 1,9 Diplomacy-Laeufe 34,0 -
  // plus 45 Prozent. Diplomacy ist strikt dominiert, solange die SR-Chance
  // hoch ist.
  pruefe("gefahren wird Stealth Retirement, nicht Diplomacy",
    g.some((x) => /Stealth Retirement/.test(x)) && !g.some((x) => /Diplomacy/.test(x)),
    g.join(", ") || "(nichts)");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Chaos hoch UND kein Vertrag ueber der Schwelle: Diplomacy, nicht Gym --");
{
  // DER FALL VOM 11.09.2026 (BitNode 4 Lauf 2, aus der Sicherung 05:15):
  // Chaos 52-75 in allen sechs Staedten, jede Vertragschance unter
  // SICHER_VERTRAG (0,45), Kampfwerte 140, Ausdauer voll. Die Probe oben
  // faehrt Chaos 80 mit Vertragschance 0,9 - dort sagt `lohntSich` noch ja,
  // und `waehle()` wird erreicht. HIER sagt es nein, und bis zum 11.09. ging
  // die Figur dann ins Gym: Rang 36 je Stunde ueber 10,4 h, Chaos stand.
  //
  // Erwartet: die Figur raeumt auf. Stealth Retirement scheidet mit Chance
  // 0,40 aus (SR_CHANCE_MIN 0,70), also Diplomacy - und KEIN Gym.
  const m = await fahre({
    stadtLage: { chaos: 56 },
    aktionLage: { vertragChance: 0.40, opChance: 0.40 },
    skills: { strength: 140, defense: 140, dexterity: 144, agility: 140 },
  });
  const g = gestartet(m);
  const l = lage(m);
  pruefe("kein Gym - das Chaos ist der Grund zu arbeiten",
    !(m.zustand.arbeit && m.zustand.arbeit.type === "CLASS")
      && !(l && /^Gym\//.test(String(l.aktion))),
    l ? "aktion=" + l.aktion + " grund=" + l.grund : "keine Lage");
  pruefe("Diplomacy wird gefahren",
    g.some((x) => /Diplomacy/.test(x)), g.join(", ") || "(nichts)");
  pruefe("und der Aufraeummodus ist gemeldet", !!l && l.aufraeumen === true,
    l ? String(l.aufraeumen) : "?");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Gegenprobe: Chaos unter der Schwelle, nichts fahrbar -> Gym ist richtig --");
{
  // Ohne Chaos ist "nichts ueber Schwelle" ein echter Grund fuers Gym: es
  // gibt nichts aufzuraeumen und nichts zu verdienen. Der neue Fall darf
  // hier NICHT greifen.
  const m = await fahre({
    stadtLage: { chaos: 20 },
    aktionLage: { vertragChance: 0.40, opChance: 0.40 },
    skills: { strength: 140, defense: 140, dexterity: 144, agility: 140 },
  });
  const g = gestartet(m);
  pruefe("bei Chaos 20 keine Diplomacy",
    !g.some((x) => /Diplomacy/.test(x)), g.join(", ") || "(nichts)");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- ...aber bei duenner Bevoelkerung doch Diplomacy --");
{
  // DIE GRENZE IST DIE BEVOELKERUNG, nicht die Chance. Stealth Retirement
  // senkt sie um 0,5 Prozent je Erfolg (`Bladeburner.ts:848`), und sie wirkt
  // ueber `(pop/1e9)^0,7` auf die Erfolgschance JEDER Operation. Unter 0,8e9
  // faellt Raid unter seine Schwelle - dann ist Diplomacy richtig, weil sie
  // nichts verbraucht.
  const m = await fahre({ stadtLage: { chaos: 80, pop: 0.5e9 } });
  const g = gestartet(m);
  pruefe("unter 0,8 Mrd Einwohnern wird Diplomacy gefahren",
    g.some((x) => /Diplomacy/.test(x)),
    g.join(", ") || "(nichts)");
  pruefe("und kein Stealth Retirement mehr",
    !g.some((x) => /Stealth Retirement/.test(x)), g.join(", "));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- die Gegenprobe: wenig Chaos, kein Aufraeumen --");
{
  const m = await fahre({ stadtLage: { chaos: 5 } });
  const l = lage(m);
  pruefe("bei Chaos 5 kein Aufraeummodus", !!l && l.aufraeumen !== true,
    l ? String(l.aufraeumen) : "keine Lage");
  pruefe("und keine Diplomatie",
    !gestartet(m).some((x) => /Diplomacy/.test(x)),
    gestartet(m).join(", "));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- eine Black Op mit zu kleiner Chance wird NICHT angegangen --");
{
  // SICHER_BLACKOP = 0,35. Eine misslungene Black Op ist unwiederbringlich:
  // sie kostet Rang, und der Vorrat ist endlich - jede Operation gibt es
  // genau einmal.
  const m = await fahre({
    rang: 5000,                       // Rang reicht fuer die Operation
    blackOps: [{ name: "Operation Typhoon", rank: 2500 }],
    aktionLage: { je: { "Black Operations/Operation Typhoon":
      { chance: 0.05, spanne: 0.01, vorrat: 1 } } },
  });
  const g = gestartet(m);
  pruefe("die Black Op bleibt liegen",
    !g.some((x) => x.startsWith("Black Operations/")),
    g.join(", ") || "(nichts)");
  pruefe("stattdessen wird weitergearbeitet", g.length > 0, g.join(", "));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- vor dem Endspiel feuert erst 0,90, im Endspiel schon 0,35 (11.09.2026) --");
{
  // Der Mock rechnet keine Chance aus Kampfwerten (Intelligenz fehlt, die
  // Formel liefert NaN), also gilt die Spanne aus aktionLage. Die Liste
  // enthaelt Daedalus, damit die Schranke lesbar ist.
  const liste = [
    { name: "Operation Typhoon", rank: 2500 },
    { name: "Operation Daedalus", rank: 400000 },
  ];
  const lage = (chance) => ({ je: { "Black Operations/Operation Typhoon":
    { chance, spanne: 0, vorrat: 1 } } });
  const m1 = await fahre({ rang: 9000, blackOps: liste, aktionLage: lage(0.60) });
  pruefe("Rang 9.000, Chance 0,60: die Black Op bleibt liegen (Boden 0,90)",
    !gestartet(m1).some((x) => x.startsWith("Black Operations/")),
    gestartet(m1).join(", ") || "(nichts)");
  const m2 = await fahre({ rang: 9000, blackOps: liste, aktionLage: lage(0.95) });
  pruefe("Rang 9.000, Chance 0,95: die Black Op wird gefahren",
    gestartet(m2).some((x) => x.startsWith("Black Operations/")),
    gestartet(m2).join(", ") || "(nichts)");
  const m3 = await fahre({ rang: 400000, blackOps: liste, aktionLage: lage(0.60) });
  pruefe("Rang 400.000 (Endspiel), Chance 0,60: die Black Op wird gefahren (Boden 0,35)",
    gestartet(m3).some((x) => x.startsWith("Black Operations/")),
    gestartet(m3).join(", ") || "(nichts)");
  const m4 = await fahre({ rang: 9000, blackOps: [liste[0]], aktionLage: lage(0.60) });
  pruefe("ohne lesbare Daedalus-Schranke gilt 'frueh': bleibt liegen",
    !gestartet(m4).some((x) => x.startsWith("Black Operations/")),
    gestartet(m4).join(", ") || "(nichts)");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- ohne Rang gar keine Black Op --");
{
  const m = await fahre({
    rang: 100,
    blackOps: [{ name: "Operation Typhoon", rank: 2500 }],
    aktionLage: { je: { "Black Operations/Operation Typhoon":
      { chance: 0.99, spanne: 0, vorrat: 1 } } },
  });
  pruefe("trotz hoher Chance keine Black Op bei Rang 100",
    !gestartet(m).some((x) => x.startsWith("Black Operations/")),
    gestartet(m).join(", ") || "(nichts)");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- das Tor 4 x 100: der Beitritt liegt in bbtrain.js --");
{
  // NICHT IN blade.js. Das war meine erste Erwartung, und sie war falsch:
  // `blade.js` faehrt den Motor NACH dem Beitritt, `bbtrain.js` trainiert
  // davor und tritt bei. Der Test prueft deshalb bbtrain.js - dieselbe
  // Mock-Division, ein anderes Gewerk.
  const bau = async (werte) => {
    const m = neuerMock({
      host: "home", knoten: 10, wall: W0, playtime: 100 * 3600000,
      nodeReset: W0 - 24 * 3600000, augReset: W0 - 24 * 3600000,
      server: { home: { ram: 512, used: 0, root: true, geld: 1e9, cores: 1, ports: 0, hackLevel: 1 } },
      dateien: { home: { "data/verfahren.txt": "V2 10 2" } },
      maxSchlaf: 3,
      beiSchlaf: (ms, z, vorRuecken) => vorRuecken(1000),
      blade: { drin: false, staedte: staedte(), aktionen: aktionen() },
    });
    Object.assign(m.zustand.spieler.skills, werte);
    const { modul } = await ladeAusBeiden(ROOT, "bbtrain.js");
    const zurueck = m.uhrStellen();
    try { await modul.main(m.ns); }
    catch (e) { if (!e.mockAbbruch) throw e; }
    finally { zurueck(); }
    return m;
  };

  const zu = await bau({ strength: 90, defense: 90, dexterity: 90, agility: 90 });
  pruefe("mit 90 in allen Werten kein Beitritt", zu.zustand.blade.drin === false,
    "sonst waere die Probe unten nur ein Zaehler");

  const auf = await bau({ strength: 100, defense: 100, dexterity: 100, agility: 100 });
  pruefe("mit 100 tritt es bei", auf.zustand.blade.drin === true,
    "das Tor aus dem Auftrag: 4 x 100, Beitritt sofort");
  pruefe("und der Zeitpunkt wird festgehalten",
    !!auf.lies("home", "data/bbjoin.txt"),
    "an ihm haengt der Zwei-Stunden-Kontrollpunkt aus nodes/ROUTE.md");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Fertigkeitspunkte werden ausgegeben, nicht gehortet --");
{
  const m = await fahre({ punkte: 500 });
  pruefe("es kauft Fertigkeiten", m.zustand.blade.gekauft.length > 0,
    m.zustand.blade.gekauft.length + "x, zuerst "
    + m.zustand.blade.gekauft.slice(0, 3).map((k) => k.name).join(", "));
  pruefe("und gibt dabei Punkte aus", m.zustand.blade.punkte < 500,
    "noch " + m.zustand.blade.punkte + " von 500");

  const leer = await fahre({ punkte: 0 });
  pruefe("ohne Punkte kauft es nichts", leer.zustand.blade.gekauft.length === 0,
    "sonst waere die Probe oben nur ein Zaehler");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Skeptiker-Audit 26.09.2026 Fund 3: relNutzen fuer Reaper/Evasive multiplikativ --");
{
  // Szenario aus dem Audit (audit-2026-09-26/4-bladeburner.md#3, dieselben
  // Zahlen wie in tools/test-formeln.js geeicht): Stand BN6 28.08. 16:08
  // (ERLEDIGT.md:3843) - Digital Observer 104, Blade's Intuition 99, Evasive
  // 93, Reaper 90, Kampfwerte str/def 387, dex/agi 450/420.
  //
  // Alle UEBRIGEN dynamischen Faehigkeiten werden robust neutralisiert, nicht
  // nur klein gehalten: Overclock steht am Deckel (90, sortiert sich per
  // `stufe >= deckel` selbst aus); Hyperdrive/Short-Circuit/Cloak/Tracer/
  // Datamancer stehen auf Stufe 1000 - abnehmender Grenznutzen UND ein Preis
  // von ueber 3000 (der Mock rechnet `(Stufe+1)*3`), zwei Groessenordnungen
  // ueber Blade's Intuition/Digital Observer/Reaper/Evasive (270-320). Selbst
  // im ungeeichten Extremfall (Short-Circuit/Cloak-Abdeckung 1,0 statt 0 -
  // die Restarbeit an den Black Ops haengt an Code aus einem parallelen
  // Bauauftrag) bleibt ihr Wert je Punkt um Faktor ~80 zu klein, um zu
  // gewinnen. Cyber's Edge steht auf volle Ausdauer (`ausdauerLuft()=1`,
  // Faktor `1-1=0`) - unabhaengig von seiner Stufe exakt null.
  //
  // Damit entscheidet nur noch der Vierervergleich, um den es in Fund 3 geht.
  // Gerechnet (Mock-Preis `(Stufe+1)*3`, `tools/test-formeln.js` fuer die
  // relNutzen-Werte):
  //   VORHER (additiv):  BI 0,7557/300=2,52e-3  DO 0,7752/315=2,46e-3
  //                      Reaper 0,3484/273=1,28e-3  Evasive 0,3352/282=1,19e-3
  //                      -> erste Wahl Blade's Intuition
  //   NACHHER (multipl.+Zeit): Reaper 0,7913/273=2,90e-3  Evasive 0,7995/282=2,84e-3
  //                      BI 2,52e-3  DO 2,46e-3
  //                      -> erste Wahl Reaper (Evasive dicht dahinter)
  const m = await fahre({
    punkte: 1000,
    rang: 50000,
    ausdauer: [100, 100],
    skills: { strength: 387, defense: 387, dexterity: 450, agility: 420, hacking: 300, intelligence: 150 },
    fertigkeiten: {
      "Blade's Intuition": 99, "Digital Observer": 104, "Reaper": 90, "Evasive System": 93,
      "Overclock": 90, "Hyperdrive": 1000, "Short-Circuit": 1000, "Cloak": 1000,
      "Tracer": 1000, "Datamancer": 1000, "Cyber's Edge": 0,
    },
  });
  const gekauft = m.zustand.blade.gekauft.map((k) => k.name);
  pruefe(
    "erste gekaufte Faehigkeit ist Reaper oder Evasive System, NICHT mehr Blade's Intuition",
    gekauft.length > 0 && (gekauft[0] === "Reaper" || gekauft[0] === "Evasive System"),
    "gekauft: " + (gekauft.slice(0, 4).join(", ") || "(nichts)"),
  );
  const indexVon = (n) => { const i = gekauft.indexOf(n); return i < 0 ? Infinity : i; };
  pruefe(
    "Evasive System wird VOR Blade's Intuition UND Digital Observer gekauft (Reaper liegt hauchduenn davor)",
    indexVon("Evasive System") < indexVon("Blade's Intuition")
      && indexVon("Evasive System") < indexVon("Digital Observer"),
    "gekauft: " + (gekauft.slice(0, 6).join(", ") || "(nichts)"),
  );
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Datamancer nur, wenn wirklich geschaetzt wird (02.01.2027) --");
{
  // Die rohen Spannen standen am 02.01. fuer fast alles auf 0 bis 1, der Motor
  // entschied laengst mit der aufgeloesten Chance - und kaufte trotzdem
  // Datamancer bis Stufe 46 (22 % aller Punkte). Alle anderen Faehigkeiten
  // stehen hier auf 1000 (Preis ueber 3000): gekauft werden kann mit 60
  // Punkten nur Datamancer, sobald er irgendeinen Wert hat.
  const voll = { "Hyperdrive": 1000, "Short-Circuit": 1000, "Digital Observer": 1000, "Cloak": 1000,
    "Reaper": 1000, "Evasive System": 1000, "Cyber's Edge": 1000, "Tracer": 1000, "Blade's Intuition": 1000,
    "Overclock": 90, "Datamancer": 0 };
  const je = {};
  for (const n of ["Contracts/Tracking", "Contracts/Bounty Hunter", "Contracts/Retirement"]) je[n] = { chance: 0.5, spanne: 0.5 };
  const gekauft = (m) => m.zustand.blade.gekauft.filter((k) => k.name === "Datamancer").length;
  const ohne = await fahre({ punkte: 60, rang: 5000, fertigkeiten: { ...voll }, runden: 30, schrittMs: 60000, aktionLage: { je } });
  const feld = (m) => m.zustand.blade.gestartet.filter((g) => g.name === "Field Analysis").length;
  pruefe("rohe Spanne 0 bis 1, aber keine Field Analysis: kein Datamancer",
    feld(ohne) === 0 && gekauft(ohne) === 0, "Field Analysis " + feld(ohne) + ", Datamancer " + gekauft(ohne));

  // Gegenrichtung: ohne Black Op ist nichts aufloesbar, der Motor sitzt in
  // Field Analysis - dann muss Datamancer von selbst Gewicht bekommen.
  const blind = {};
  for (const n of ["Contracts/Tracking", "Contracts/Bounty Hunter", "Contracts/Retirement", "Operations/Investigation",
    "Operations/Undercover Operation", "Operations/Sting Operation", "Operations/Raid",
    "Operations/Stealth Retirement Operation", "Operations/Assassination"]) blind[n] = { chance: 0.5, spanne: 0.5 };
  const mit = await fahre({ punkte: 60, rang: 5000, fertigkeiten: { ...voll }, runden: 30, schrittMs: 60000,
    aktionLage: { je: blind }, blackOps: [] });
  pruefe("Motor sitzt in Field Analysis: Datamancer wird gekauft",
    feld(mit) > 0 && gekauft(mit) > 0, "Field Analysis " + feld(mit) + ", Datamancer " + gekauft(mit));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Raid in der Luecke [0, 1]: der echte Stand vom 02.01.2027, 11:31 --");
{
  // pop 174 Mio gegen popEst 824 Mio (r = 0,211), Raid Stufe 22 echt rund 0,45,
  // Assassination Stufe 11 echt 0,64. Raid meldet [0, 1]; der alte Stand rechnete
  // mit 0 und fuhr Assassination. Spannen wie Action.ts:144-167.
  const r = 0.211, ops = ["Investigation", "Undercover Operation", "Sting Operation", "Stealth Retirement Operation"];
  const ausSpanne = (min, max) => ({ chance: (min + max) / 2, spanne: (max - min) / 2 });
  const je = { "Operations/Raid": { ...ausSpanne(0, 1), stufe: 22, maxStufe: 22, dauer: 93000 },
    "Operations/Assassination": { ...ausSpanne((2 * 0.64 - 1) * r, 1), stufe: 12, maxStufe: 12, dauer: 127000 } };
  for (const n of ops) je["Operations/" + n] = { vorrat: 0 };
  for (const n of ["Tracking", "Bounty Hunter", "Retirement"]) je["Contracts/" + n] = { vorrat: 0 };
  // Operation Titan rechnet der Motor selbst; die Untergrenze muss r mal diese Zahl sein.
  const lauf = async (titan) => fahre({ punkte: 0, rang: 31978, ausdauer: [425, 425], runden: 3,
    skills: { hacking: 215, strength: 578, defense: 636, dexterity: 696, agility: 571, charisma: 156, intelligence: 152 },
    mults: { bladeburner_success_chance: 1.4490969564398755 }, truppe: 0,
    fertigkeiten: { "Hyperdrive": 10, "Digital Observer": 28, "Short-Circuit": 21, "Cyber's Edge": 5, "Blade's Intuition": 25,
      "Tracer": 10, "Evasive System": 21, "Datamancer": 46, "Reaper": 20, "Cloak": 13, "Overclock": 32 },
    stadtLage: { chaos: 30, pop: 0.824e9 }, blackOps: [{ name: "Operation Titan", rank: 10000 }],
    aktionLage: { je: { ...je, "Black Operations/Operation Titan": ausSpanne(titan * r, titan) } } });
  // Erst die vom Motor gerechnete Titan-Chance holen, dann damit die Anzeige des Spiels bauen.
  const titan = ((lage(await lauf(0.7)) || {}).boChancen || {})["Operation Titan"];
  const m = await lauf(titan);
  const gestartet = m.zustand.blade.gestartet.map((g) => g.name);
  pruefe("der Motor sieht Raid und faehrt ihn statt Assassination",
    titan > 0.5 && titan < 0.9 && gestartet.length > 0 && gestartet.every((n) => n === "Raid"),
    "Titan " + titan + ", gestartet: " + (gestartet.join(", ") || "(nichts)"));
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Anlaufphase: weichtTraining steht in JEDER Ausweichrunde (22.09.2026) --");
{
  // DER WAECHTER LIEST DIESE FLAGGE, um in der Anlaufphase den Kampfwert-
  // Tiefstand statt des Rangs als Traeger zu nehmen (bn4net.js). Sie stand
  // zuerst nur in der ERSTEN Ausweichrunde auf true; ab der zweiten setzte
  // der Rundenkopf sie zurueck, und niemand setzte sie wieder. Im Spiel stand
  // "weicht bbtrain, Kampfwerte 81" neben `weichtTraining: false`.
  //
  // Eine Runde haette das nicht gezeigt. Deshalb vier: das Weichen schlaeft
  // 30 s je Runde, die Probe laeuft also sicher ueber mehrere Rundenkoepfe.
  const niedrig = { strength: 80, defense: 85, dexterity: 90, agility: 81 };
  const m = await fahre({ skills: niedrig, runden: 4, schrittMs: 30000 });
  const l = lage(m);
  pruefe("es weicht (Grund nennt bbtrain)", !!l && /weicht bbtrain/.test(String(l.grund)),
    l ? "grund=" + l.grund : "keine Lage");
  pruefe("und meldet weichtTraining: true auch nach mehreren Runden",
    !!l && l.weichtTraining === true, l ? String(l.weichtTraining) : "keine Lage");
  pruefe("der Tiefstand steht daneben (der Waechter braucht ihn als Traeger)",
    !!l && l.tiefstand === 80, l ? "tiefstand=" + l.tiefstand : "?");

  // GEGENPROBE: ohne sie waere die Probe oben auch gruen, wenn die Flagge
  // immer true waere - und dann waere der Rang als Traeger nie zurueck.
  const hoch = await fahre({ runden: 4, schrittMs: 30000 });
  const lh = lage(hoch);
  pruefe("bei Kampfwerten >= 100 steht sie auf false",
    !!lh && lh.weichtTraining === false, lh ? String(lh.weichtTraining) : "keine Lage");
  // SKEPTIKER B3: unter 5 Mio haelt bbtrain.js still. Dann faehrt der Motor
  // selbst Bladeburner-Training, statt zu weichen und niemanden arbeiten zu
  // lassen.
  const arm = await fahre({ skills: niedrig, runden: 4, schrittMs: 30000, geld: 1e6 });
  const la = lage(arm);
  pruefe("ohne Geld fuers Gym: der Motor faehrt Bladeburner-Training",
    gestartet(arm).includes("General/Training"), gestartet(arm).join(", ") || "(nichts)");
  pruefe("und meldet das statt 'weicht bbtrain'",
    !!la && la.aktion === "General/Training", la ? "aktion=" + la.aktion + " grund=" + la.grund : "?");
  pruefe("die Flagge bleibt true - der Kampfwert ist weiter der Traeger",
    !!la && la.weichtTraining === true, la ? String(la.weichtTraining) : "?");
  // Gegenprobe: MIT Geld startet der Motor NICHTS - sonst naehme er dem
  // 2,5-mal schnelleren Gym ueber die Figur-Prioritaet dauerhaft den Platz.
  pruefe("mit Geld startet der Motor im Anlauf keine eigene Aktion",
    gestartet(m).length === 0, gestartet(m).join(", "));

  // SKEPTIKER B4: Graft ohne Simulacrum - der Motor haelt still, der
  // Graft-Fortschritt wird gemeldet (bn4net.js nimmt ihn als Traeger).
  const graft = await fahre({ runden: 3, arbeit: { type: "GRAFTING",
    augmentation: "Aug A", cyclesWorked: 1234 } });
  const lg = lage(graft);
  pruefe("im Graft ohne Simulacrum wird der Fortschritt gemeldet",
    !!lg && lg.graftFortschritt === 1234 && lg.graftAug === "Aug A",
    lg ? "graftFortschritt=" + lg.graftFortschritt + " graftAug=" + lg.graftAug : "keine Lage");
  pruefe("und der Motor startet dabei nichts", gestartet(graft).length === 0,
    gestartet(graft).join(", "));
  const mitSim = await fahre({ runden: 3, arbeit: { type: "GRAFTING",
    augmentation: "Aug A", cyclesWorked: 1234 },
    dateien: { "data/simulacrum.txt": "ja" } });
  const ls = lage(mitSim);
  pruefe("MIT Simulacrum kein Graft-Traeger (der Motor arbeitet ja)",
    !!ls && ls.graftFortschritt === null, ls ? String(ls.graftFortschritt) : "?");

  // VOR DEM BEITRITT (BAUSTELLEN Zeile 756): der Warte-Herzschlag traegt
  // Tiefstand und Knotenstempel, damit der Kern den Kampfwert als Traeger
  // nehmen kann statt des Hacking-Levels.
  // SKEPTIKER B2: die stetige Kampf-Erfahrung geht mit, im Anlauf und davor.
  const mitExp = await fahre({ skills: niedrig, exp: { strength: 5000, defense: 6000, dexterity: 7000, agility: 8000 }, runden: 3, schrittMs: 30000 });
  const le = lage(mitExp);
  pruefe("die Lage traegt die Summe der Kampf-Erfahrung",
    !!le && le.kampfExp === 26000, le ? "kampfExp=" + le.kampfExp : "keine Lage");
  // SKEPTIKER RUNDE 2, H1: Erfahrung von aussen zaehlt nicht, solange die
  // Figur nicht selbst trainiert - sonst waere S2 blind fuer einen haengenden
  // Anlauf, weil die Sleeves die Summe weiter heben.
  const fremd = await fahre({ skills: niedrig, exp: {strength:5000,defense:6000,dexterity:7000,agility:8000}, runden: 4, schrittMs: 30000, expVonAussen: 1000 });
  const lf = lage(fremd);
  pruefe("Erfahrung von aussen hebt den gemeldeten Stand NICHT (Figur weicht, trainiert nicht)",
    !!lf && lf.kampfExp === 26000, lf ? "kampfExp=" + lf.kampfExp : "keine Lage");
  const selbst = await fahre({ skills: niedrig, exp: {strength:5000,defense:6000,dexterity:7000,agility:8000}, runden: 4, schrittMs: 30000, expVonAussen: 1000, geld: 1e6 });
  const ls2 = lage(selbst);
  pruefe("im eigenen Bladeburner-Training waechst er",
    !!ls2 && ls2.kampfExp > 26000, ls2 ? "kampfExp=" + ls2.kampfExp + " aktion=" + ls2.aktion : "keine Lage");
  // SKEPTIKER RUNDE 3, Befund 1: nach einem Neustart gilt der ZULETZT
  // gemeldete Stand, nicht die rohe Summe (die enthaelt die Sleeve-Anteile).
  const neustart = await fahre({ skills: niedrig, exp: { strength: 5000, defense: 6000, dexterity: 7000, agility: 8000 },
    runden: 3, schrittMs: 30000,
    dateien: { "data/blade.json": JSON.stringify({ zeit: W0 - 1000, nodeReset: W0 - 24 * 3600000, kampfExp: 20000 }) } });
  const ln = lage(neustart);
  pruefe("nach dem Neustart wird der letzte gemeldete Stand uebernommen",
    !!ln && ln.kampfExp === 20000, ln ? "kampfExp=" + ln.kampfExp : "keine Lage");
  const fremdKnoten = await fahre({ skills: niedrig, exp: { strength: 5000, defense: 6000, dexterity: 7000, agility: 8000 },
    runden: 3, schrittMs: 30000,
    dateien: { "data/blade.json": JSON.stringify({ zeit: W0 - 1000, nodeReset: 123, kampfExp: 20000 }) } });
  const lk = lage(fremdKnoten);
  pruefe("...aber nicht aus einem anderen Knoten",
    !!lk && lk.kampfExp === 26000, lk ? "kampfExp=" + lk.kampfExp : "keine Lage");
  // SKEPTIKER RUNDE 3, Befund 2: Graft MIT Simulacrum im Anlauf traegt ebenfalls.
  const simGraft = await fahre({ skills: niedrig, runden: 3,
    arbeit: { type: "GRAFTING", augmentation: "Aug S", cyclesWorked: 555 },
    dateien: { "data/simulacrum.txt": "ja" } });
  const lsg = lage(simGraft);
  pruefe("Graft mit Simulacrum im Anlauf: der Graft-Fortschritt wird gemeldet",
    !!lsg && lsg.graftFortschritt === 555, lsg ? "graftFortschritt=" + lsg.graftFortschritt : "keine Lage");
  const draussenExp = await fahre({ drin: false, skills: niedrig, exp: { strength: 5000, defense: 6000, dexterity: 7000, agility: 8000 }, runden: 2 });
  const lde = lage(draussenExp);
  pruefe("auch der Warte-Herzschlag traegt sie",
    !!lde && lde.kampfExp === 26000, lde ? JSON.stringify(lde) : "keine Lage");
  // SKEPTIKER B1: ein Graft VOR dem Beitritt steht im Warte-Herzschlag.
  const draussenGraft = await fahre({ drin: false, skills: niedrig, runden: 2,
    arbeit: { type: "GRAFTING", augmentation: "Aug W", cyclesWorked: 77 } });
  const ldg = lage(draussenGraft);
  pruefe("vor dem Beitritt: ein laufender Graft wird gemeldet",
    !!ldg && ldg.graftFortschritt === 77 && ldg.graftAug === "Aug W",
    ldg ? JSON.stringify(ldg) : "keine Lage");
  // BAUSTELLEN 495: im Gym (nichts ueber Schwelle, Kampfwerte >= 100)
  // steht der Rang planmaessig - die Flagge geht hoch.
  const gym = await fahre({ runden: 3, schrittMs: 30000,
    aktionLage: { vertragChance: 0.10, opChance: 0.10 },
    skills: { strength: 140, defense: 140, dexterity: 144, agility: 140 } });
  const lgy = lage(gym);
  pruefe("im Gym-Zweig steht weichtTraining auf true",
    !!lgy && /^Gym\//.test(String(lgy.aktion)) && lgy.weichtTraining === true,
    lgy ? "aktion=" + lgy.aktion + " weicht=" + lgy.weichtTraining : "keine Lage");

  const draussen = await fahre({ drin: false, skills: niedrig, runden: 2 });
  const ld = lage(draussen);
  pruefe("vor dem Beitritt: Herzschlag mit Tiefstand und Knotenstempel",
    !!ld && ld.wartend === true && ld.tiefstand === 80 && Number.isFinite(ld.nodeReset),
    ld ? JSON.stringify(ld) : "keine Lage");
  pruefe("vor dem Beitritt: der Herzschlag traegt skillLevels 0 / 0 (keine Faehigkeiten, kein Fehlalarm in bn4rep.js)",
    !!ld && !!ld.skillLevels && ld.skillLevels.reaper === 0 && ld.skillLevels.evasive === 0 && ld.skillLevelsError === null,
    ld ? JSON.stringify(ld.skillLevels) : "keine Lage");
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Operation gegen Vertrag: der hoehere Ertrag gewinnt (22.09.2026) --");
{
  // BAUSTELLEN "Operationen freigeben", Fehler C: eine Operation ueber der
  // Schwelle wurde UNBEDINGT genommen. Hier dauert jede Operation 50 Minuten:
  // Raid (55 Rang) bringt dann ~1,1 Rang/min, Bounty Hunter (0,9 in 30 s)
  // ~1,7 - der Vertrag bringt mehr. (Bei nur zehnfacher Dauer gewinnt Raid
  // mit ~11 Rang/min zu Recht - so stand die Probe im ersten Entwurf, falsch.)
  const langeOps = { vertragChance: 0.95, opChance: 0.97, je: {} };
  for (const n of ["Investigation", "Undercover Operation", "Sting Operation", "Raid",
    "Stealth Retirement Operation", "Assassination"]) {
    langeOps.je["Operations/" + n] = { vorrat: 100, stufe: 1, maxStufe: 15, chance: 0.97, dauer: 3000000 };
  }
  const m = await fahre({ aktionLage: langeOps });
  const g = gestartet(m);
  pruefe("bei 50 min Operationsdauer faehrt der Motor einen Vertrag",
    g.some((x) => x.startsWith("Contracts/")) && !g.some((x) => x.startsWith("Operations/")),
    g.join(", ") || "(nichts)");
  // Gegenprobe: gleich lang - dann darf die Operation (mehr Rang je Lauf) gewinnen.
  const gleich = { vertragChance: 0.95, opChance: 0.97, je: {} };
  for (const n of ["Investigation", "Undercover Operation", "Sting Operation", "Raid",
    "Stealth Retirement Operation", "Assassination"]) {
    gleich.je["Operations/" + n] = { vorrat: 100, stufe: 1, maxStufe: 15, chance: 0.97, dauer: 30000 };
  }
  const m2 = await fahre({ aktionLage: gleich });
  const g2 = gestartet(m2);
  pruefe("bei gleicher Dauer darf eine Operation gewinnen",
    g2.some((x) => x.startsWith("Operations/")), g2.join(", ") || "(nichts)");
}

console.log("");
console.log("-- Operation gegen Vertrag: der Rangverlust zaehlt mit (22.09.2026) --");
{
  // Nur Assassination ist offen (p 0,86), Knotenfaktor BladeburnerRank 0,2
  // (BN15, der kleinste echte). Ohne Verlust: 44 x 0,86 = 37,8 Rang je
  // Versuch, mit Verlust 37,8 - 4/0,2 x 0,14 = 35,0 (-7,4 %). Die Dauer
  // (21,7 min, empirisch: neu kippt bei 20,8, alt erst bei 22,5) legt den
  // Vertrag (Bounty Hunter, 0,95) genau dazwischen. Schmales Fenster, aber
  // der Mock ist deterministisch. In der Praxis verschiebt der Abzug bei
  // SICHER_OPERATION 0,85 den Ertrag nur um 1-8 % (Skeptiker, 22.09.).
  const lage = { vertragChance: 0.95, opChance: 0.86, je: {} };
  for (const n of ["Investigation", "Undercover Operation", "Sting Operation", "Raid",
    "Stealth Retirement Operation"]) {
    lage.je["Operations/" + n] = { vorrat: 0 };
  }
  lage.je["Operations/Assassination"] = { vorrat: 100, stufe: 1, maxStufe: 15,
    chance: 0.86, dauer: 1300000 };
  const m = await fahre({ aktionLage: lage, bnMult: { BladeburnerRank: 0.2 } });
  const g = gestartet(m);
  pruefe("mit Verlustabzug gewinnt der Vertrag",
    g.some((x) => x.startsWith("Contracts/")) && !g.some((x) => x.startsWith("Operations/")),
    g.join(", ") || "(nichts)");
  // Gegenprobe: bei Faktor 1 ist der Verlust klein, die Operation gewinnt.
  const m2 = await fahre({ aktionLage: lage });
  const g2 = gestartet(m2);
  pruefe("bei Faktor 1 gewinnt dieselbe Operation",
    g2.some((x) => x.startsWith("Operations/")), g2.join(", ") || "(nichts)");
}

console.log("");
console.log("-- keine .mock-Datei bleibt liegen --");
{
  for (const ordner of [path.join(ROOT, "src"),
    path.resolve(ROOT, "..", "bitburner-bau", "src")]) {
    if (!fs.existsSync(ordner)) continue;
    const reste = [];
    const suche = (o, tiefe = 0) => {
      if (tiefe > 3) return;
      for (const e of fs.readdirSync(o, { withFileTypes: true })) {
        if (e.isDirectory()) suche(path.join(o, e.name), tiefe + 1);
        else if (e.name.startsWith(".mock-")) reste.push(e.name);
      }
    };
    suche(ordner);
    pruefe("keine Reste in " + path.basename(path.dirname(ordner)) + "/src",
      reste.length === 0, reste.join(", "));
  }
}

// ---------------------------------------------------------------------------
console.log("");
console.log("-- Stadtwahl: aus der ausgebrannten Stadt wird gewechselt --");
{
  const wechsel = (m) => JSON.stringify([m.zustand.log, m.zustand.ausgabe])
    .match(/Stadtwechsel nach [A-Za-z-]+[^"]*Bevoelkerung je Chaos-Faktor/g) || [];
  const leer = await fahre({ stadtLage: { pop: 1.2e9, chaos: 10,
    je: { "Sector-12": { chaos: 10, comms: 60, pop: 0 } } } });
  pruefe("popEst 0 hier - jede bewohnte Stadt gewinnt", wechsel(leer).length >= 1,
    "gereist: " + JSON.stringify(leer.zustand.blade.gereist));
}

// ---------------------------------------------------------------------------
// AUFBAU BEI KLEINEM RANG (30.12.2026): in Knoten mit gekuerztem Rang erst auf
// 180 ins Gym, bevor Raids mit 7-11 % Chance die Bevoelkerung aufbrauchen.
// ---------------------------------------------------------------------------
console.log("");
console.log("-- Kampfwert-Aufbau bei kleinem Rang --");
{
  const inGym = (m) => !!(m.zustand.arbeit && m.zustand.arbeit.type === "CLASS");
  const low = { rang: 500, bnMult: { BladeburnerRank: 0.6 }, ...combat(120) };
  pruefe("BN7, Rang 500, Werte 120: Gym statt Raid", inGym(await fahre(low)));
  // Ein Raid laeuft bei Rang 5.000, dann faellt der Rang: der Abschnitt endet
  // mit dem Wechsel ins Gym und laeuft nicht darueber hinweg.
  {
    const old = { von: W0 - 600000, aktion: "Operations/Raid", grund: "Operation", rang: 480, ausdauer: 90, bis: W0 - 1000, rangBis: 500 };
    const m = await fahre({ ...low, runden: 8, dateien: { "data/bladeoffen.txt": JSON.stringify(old) } });
    const log = String(m.zustand.dateien.home["data/aktionen.txt"] || "");
    const rows = log.split("\n").filter(Boolean).map((l) => JSON.parse(l));
    pruefe("  kein Raid-Abschnitt laeuft ueber das Gym", rows.every((r) => r.aktion !== "Operations/Raid" || r.bis <= W0),
      rows.length + " Abschnitt(e)");
  }
  pruefe("  Rang 5.000: kein Aufbau", !inGym(await fahre({ ...low, rang: 5000 })));
  pruefe("  Werte 185: kein Aufbau", !inGym(await fahre({ ...low, ...combat(185) })));
  pruefe("  normaler Knoten (Rangfaktor 1): kein Aufbau", !inGym(await fahre({ ...low, bnMult: { BladeburnerRank: 1 } })));
  pruefe("  halber Multiplikator (180 kostet Tage): kein Aufbau", !inGym(await fahre({ ...low, ...combat(120, 0.75) })));
  pruefe("  mit Simulacrum: kein Aufbau", !inGym(await fahre({ ...low, dateien: { "data/simulacrum.txt": "1" } })));
  const poor = await fahre({ ...low, geld: 1e6 });
  pruefe("  Konto leer: kein Gym, aber es wird gearbeitet (niemand steht still)",
    !inGym(poor) && gestartet(poor).length > 0, gestartet(poor).slice(0, 2).join(", "));
  const F = await import("../src/lib/figur.js").catch(() => null);
  if (F && F.needsBuildUp) {
    pruefe("  kaputte Eingaben: nie Aufbau", F.needsBuildUp(null, 10, 0.6) === false
      && F.needsBuildUp({ skills: {}, exp: {} }, 10, 0.6) === false
      && F.needsBuildUp(combat(120), NaN, 0.6) === false && F.needsBuildUp(combat(120), 10, NaN) === false);
  }
}

console.log("");
console.log("=== " + gruen + " gruen, " + rot + " rot ===");
if (rot) {
  console.log("");
  for (const f of fehler) console.log("  ROT: " + f);
}
console.log("");
process.exit(rot ? 1 : 0);
