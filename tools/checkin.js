/**
 * Der Check-in: die vier Fragen, die man alle paar Tage stellt.
 *
 * WARUM ES DIESES WERKZEUG GIBT
 *
 * Bis zum 31.08.2026 lief der Bot unter sechs Claude-Loops, die rund um die
 * Uhr prueften, optimierten und eingriffen. Das war teuer und setzte voraus,
 * dass eine Sitzung dauerhaft offen steht. Erics Umstellung an dem Tag:
 * Bitburner laeuft, wenn er am Rechner sitzt, und er kommt alle paar Tage mit
 * einer Frage vorbei - nicht mit einem Loop.
 *
 * Damit dieser Besuch billig bleibt, rechnet dieses Werkzeug, was sich
 * rechnen laesst, und ueberlaesst der KI nur das Urteil. Alles hier ist
 * deterministisch und kostet keine Token.
 *
 * DIE UHR IST DIE SPIELZEIT, NICHT DIE WANDUHR
 *
 * Das ist der Grund, warum dieses Werkzeug ueberhaupt eigenen Code braucht.
 * Steht der Rechner nachts aus, vergehen zwoelf Kalenderstunden, in denen der
 * Bot nichts tut. Eine Rate aus `Date.now()` waere dann um Faktor drei zu
 * niedrig und meldete "off track", wo in Wahrheit nur niemand gespielt hat.
 * `ns.getPlayer().totalPlaytime` (in `data/blade.json` als `spielzeit`) laeuft
 * nur, solange das Spiel laeuft - alle Raten hier haengen daran.
 *
 * Aufruf:  node tools/checkin.js            Bericht im Klartext
 *          node tools/checkin.js --json     dasselbe als JSON
 *          node tools/checkin.js --kein-stand   Verlauf nicht fortschreiben
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { restzeitAusKurve, naechsterMeilenstein, vergleichMitReferenz } from "./lib/rangkurve.js";
import { offlineFenster, onlineStunden, indexZeilen, laufGrenzen, levelAusSicherung, restzeitV1, baueKurve } from "./lib/v1kurve.js";
import { gateRoundStatus } from "./lib/gate-round-status.js";
import { gangZeile, gangBefunde, gangImKnoten } from "./lib/gangzeile.js";
import { penaltyLines } from "./lib/strafzeile.js";
import { kurveAuffrischen, effektiveSpielzeit } from "./lib/kurvepflege.js";
import { gunzipSync } from "node:zlib";
import { einbauLage, bn8Zeile } from "./lib/einbauzeile.js";
import { baueVergleich } from "./laufvergleich.js";

// BB_CHECKIN_BRIDGE nur fuer Tests (tools/test-checkin.js, Mock-Bruecke auf einem
// freien Port). Gilt NUR fuer Loopback und nie fuer die echten Ports 8795/12525 -
// ohne Variable bleibt alles wie bisher.
const BRIDGE = (() => {
  const v = process.env.BB_CHECKIN_BRIDGE;
  if (!v) return "http://localhost:8795";
  try {
    const u = new URL(v);
    const lokal = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
    if (lokal && !["8795", "12525"].includes(u.port)) return u.origin;
  } catch { /* unlesbar: Standard */ }
  return "http://localhost:8795";
})();
const HIER = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HIER, "..");

/**
 * Effektive Spielstunden seit Knotenstart, aus der juengsten Sicherung des
 * laufenden Laufs plus der seitdem gespielten Zeit. null, wenn nichts lesbar.
 */
function knotenStundenAusSicherung(knoten, lauf, spielzeitJetzt) {
  try {
    const zeilen = fs.readFileSync(path.join(ROOT, "backups", "INDEX.tsv"), "utf8").split(/\r?\n/);
    for (let i = zeilen.length - 1; i >= 0; i--) {
      const c = zeilen[i].split("\t");
      // Ohne bekannten Lauf keine Sicherung: direkt nach dem Sprung laege
      // sonst die des VORIGEN Laufs vorn - falsches ZAEH (Skeptiker 10.10.).
      if (lauf === null) return null;
      if (c.length < 10 || Number(c[4]) !== knoten || Number(c[5]) !== lauf) continue;
      const datei = [c[10], c[9]].find((d) => d && fs.existsSync(d.trim()));
      if (!datei) continue;
      let o = JSON.parse(gunzipSync(fs.readFileSync(datei.trim())).toString());
      if (o.data && o.data.PlayerSave) o = o.data;
      const ps = typeof o.PlayerSave === "string" ? JSON.parse(o.PlayerSave) : o.PlayerSave;
      const p = ps && ps.data;
      if (!p || p.bitNodeN !== knoten || !Number.isFinite(p.playtimeSinceLastBitnode) || !(p.totalPlaytime > 0)) return null;
      const bb = p.bladeburner && p.bladeburner.data;
      const ks = p.totalPlaytime - p.playtimeSinceLastBitnode;
      const nach = Number.isFinite(spielzeitJetzt) ? Math.max(0, spielzeitJetzt - p.totalPlaytime) : 0;
      const h = (effektiveSpielzeit(p.totalPlaytime, bb && bb.storedCycles) - ks + nach) / 3.6e6;
      return h > 0 ? h : null;
    }
  } catch { /* unlesbar: dann kein Vergleich */ }
  return null;
}
const STAND_DATEI = path.join(ROOT, "data", "checkin.json");

// Der Ausgang aus einem Kampfknoten: 21 Black Ops, die letzte ist Operation
// Daedalus mit reqdRank 400.000 (`Bladeburner/data/BlackOperations.ts:708`).
const BLACKOPS_GESAMT = 21;
const DAEDALUS_RANG = 400000;
/**
 * Was unterwegs aus den `rankGain`-Werten der Black Ops anfaellt und deshalb
 * nicht erarbeitet werden muss.
 *
 * ===========================================================================
 * BEFUND E.2, AUFGELOEST AM 04.09.2026 - ES WAREN NIE 73.660
 * ===========================================================================
 *
 * Hier stand `73660`, und daneben die Rechnung "Summe aller 21 = 113.660,
 * davon Daedalus selbst 40.000". Beide Zahlen sind falsch, und der Fehler ist
 * ein Lesefehler um Faktor 1000.
 *
 * Nachgerechnet aus `reference/v301/src/Bladeburner/data/BlackOperations.ts`,
 * Op fuer Op (die vollstaendige Tabelle steht in `src/lib/blackops.json`):
 *
 *     Typhoon 50 · Zero 60 · X 75 · Titan 100 · Ares 125 · Archangel 200 ·
 *     Juggernaut 300 · RedDragon 500 · K 750 · Deckard 1,0 · Tyrell 1,5 ·
 *     Wallace 2,0 · ShoulderOfOrion 2,5 · Hyron 3,0 · Morpheus 4,0 ·
 *     IonStorm 5,0 · Annihilus 7,5 · Ultron 10 · Centurion 15 ·
 *     Vindictus 20 · Daedalus 40
 *
 *     Summe aller 21          =  2.271,5
 *     Summe der ersten zwanzig =  2.231,5
 *
 * Die alte Zahl entsteht, wenn man die KLEINEN Werte ab Deckard als Tausender
 * liest: 1,0 -> 1000, 1,5 -> 1500 ... 20 -> 20000. Das ergibt 71.500, plus
 * 2.160 aus den ersten neun = **exakt 73.660**. Und "Daedalus 40.000" ist
 * `rankGain: 40`, ebenso mal tausend. Der Rechenweg der alten Zahl laesst
 * sich also lueckenlos nachvollziehen - er war nur falsch.
 *
 * WAS DAS AENDERT: Der Ausgang aus einem Kampfknoten braucht 400.000 Rang.
 * Die alte Zahl zog davon 73.660 ab, es sind aber 2.231,5 (mal dem
 * Knotenfaktor). In BN10 (Faktor 0,8) sind das 1.785 statt 58.928 - der Bot
 * muss also rund 71.900 Rang MEHR erarbeiten als die bisherige ETA annahm,
 * gut 22 % des Weges.
 *
 * Die Groesse selbst bleibt richtig gedacht: Rang aus Black Ops zaehlt zum
 * selben Ziel und muss nicht ueber Aktionen verdient werden. Sie ist nur
 * klein.
 *
 * Geprueft von `tools/test-blackops-summe.js` gegen den Quelltext - eine
 * Konstante, die schon einmal um Faktor 1000 danebenlag, bekommt keinen
 * zweiten Versuch.
 */
const RANG_UNTERWEGS = 2231.5;
// Der Rang je Aktion skaliert mit BladeburnerRank des Knotens
// (Bladeburner/Formulas.ts:22-25), die 400.000 von Daedalus NICHT. Die
// 73.660 aus den Black Ops kommen also nur mit diesem Faktor an
// (BitNode.tsx: BN7 0,6, BN8 0, BN9 0,9, BN10 0,8, BN13 0,45, BN14 0,6,
// BN15 0,2; alle anderen 1). Ohne den Faktor war die ETA in BN10 um
// 14.732 Rang zu optimistisch (Zahlen-Skeptiker 02.09.).
const BB_RANK_MULT = { 7: 0.6, 8: 0, 9: 0.9, 10: 0.8, 13: 0.45, 14: 0.6, 15: 0.2 };
// Aelter als das, und die Telemetrie beschreibt nicht die Gegenwart. Grosszuegig,
// weil ein gedrosselter Tab die Schreibtakte streckt.
const FRISCH_MS = 8 * 60000;
// Kuerzeste Spanne, aus der eine Rangrate gerechnet werden darf - in SPIELZEIT.
// Die Rangrate schwankt mit dem Ausdauerzyklus; ein kurzes Fenster misst dessen
// Phase, nicht die Rate. Ohne diese Schranke lieferte ein Testlauf am 31.08.
// aus 0 Minuten Abstand eine Rate von 3.287/h - plausibel aussehender Unsinn.
const MIN_FENSTER_MS = 45 * 60000;
// Ab diesem Fenster darf eine linear gesunkene Rate ZAEH ausloesen (Begruendung am Vergleich).
const ZAEH_FENSTER_MS = 3 * 3600000;

const args = process.argv.slice(2);
const alsJson = args.includes("--json");
const standSchreiben = !args.includes("--kein-stand");

async function hole(datei) {
  const url = new URL("/api/rpc", BRIDGE);
  url.searchParams.set("method", "getFile");
  url.searchParams.set("filename", datei);
  url.searchParams.set("server", "home");
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    const j = await r.json();
    if (typeof j.result !== "string" || j.result === "") return null;
    return j.result;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function holeJson(datei) {
  const roh = await hole(datei);
  if (!roh) return null;
  try { return JSON.parse(roh); } catch { return null; }
}

const std = (ms) => ms / 3600000;
const zahl = (n, k = 0) => Number(n).toLocaleString("de-DE", { maximumFractionDigits: k });
const dauer = (h) => {
  if (!Number.isFinite(h) || h < 0) return "?";
  if (h < 1) return Math.round(h * 60) + " min";
  if (h < 48) return h.toFixed(1) + " h";
  return (h / 24).toFixed(1) + " Tage";
};

function liesStand() {
  try { return JSON.parse(fs.readFileSync(STAND_DATEI, "utf8")); } catch { return { punkte: [] }; }
}

/**
 * DIE BRUECKENZEILE (30.12.2026 aus dem Rang-Zweig herausgezogen).
 *
 * Sie stand nur dort. Im ANLAUF und im HACKINGWEG kehrt main() vorher zurueck -
 * am 29.12. blieb deshalb unbemerkt, dass seit dem 26.12. keine
 * Stundensicherung mehr liegen blieb. Rueckgabe { line, state }; state ist
 * /api/state, null wenn die Bruecke nicht antwortet.
 */
async function bridgeLine() {
  try {
    const r = await fetch(new URL("/api/state", BRIDGE));
    const state = await r.json();
    const age = state.backupAgeMin;
    const parts = ["Instanz " + state.instance];
    if (Number.isFinite(age)) {
      parts.push("juengste Sicherung " + age.toFixed(0) + " min alt" + (age > 90 ? " - ZU ALT" : ""));
    } else {
      parts.push("Sicherungsalter unbekannt");
    }
    if (state.alarm) parts.push("ALARM: " + (state.alarm.titel || state.alarm));
    // Wiederkehrende Sicherungsausfaelle bleiben sichtbar, auch wenn der
    // Alarm mit der naechsten gruenen Sicherung erlischt (bridge.js alarm()).
    if (Array.isArray(state.sicherungAusfaelle) && state.sicherungAusfaelle.length) {
      parts.push("Sicherungsausfaelle 24 h: " + state.sicherungAusfaelle.length);
    }
    return { line: "Bruecke: " + parts.join(", "), state };
  } catch {
    return { line: "Bruecke: Zustand nicht lesbar, Sicherungsalter unbekannt", state: null };
  }
}

async function main() {
  const zeilen = [];
  const sag = (t) => zeilen.push(t);
  const bericht = { zeit: Date.now() };
  // VOR dem ersten moeglichen ausgeben()-Aufruf deklarieren (BLIND/SPIEL ZU kehren frueh
  // zurueck - eine spaetere Deklaration waere die temporale Totzone, siehe laufJetzt unten).
  let einbauDaten = null;

  // --- 1. Ist ueberhaupt etwas zu sehen? -----------------------------------
  const blade = await holeJson("data/blade.json");
  const lage = await holeJson("data/bblage.json");
  const netz = await holeJson("data/bn4net.json");
  const hilfe = await hole("data/hilfe.txt");
  // Seit dem 02.09.2026 entscheidet ausgang.js ueber den Sprung; seine
  // Telemetrie ist die erste Quelle fuer "wo stehen wir" und "ist der
  // Ausgang offen". data/verfahren.txt sagt, ob der Knoten ueber Bladeburner
  // (V2) oder Hacking (V1) laeuft - in V1-Knoten gibt es keinen Rang.
  const ausgang = await holeJson("data/ausgang.json");
  // Sleeves holen einen Rueckstand mit 15-facher Geschwindigkeit nach
  // (Sleeve.ts:263-275). Waehrenddessen ist jede gemessene Rate ein
  // Bestand, keine Rate - sleeve.js schreibt den Rueckstand je Sleeve.
  const sleeveDatei = await holeJson("data/sleeve.json");
  const sleeveRueckstandS = (() => {
    try {
      if (!sleeveDatei || Date.now() - Number(sleeveDatei.zeit || 0) > 10 * 60000) return 0;
      return Math.max(0, ...(sleeveDatei.sleeves || []).map((x) => Number(x.stored || 0) / 5));
    } catch { return 0; }
  })();
  const ausgangTxt = (await hole("data/ausgang.txt")) || "";
  const verfahrenTxt = ((await hole("data/verfahren.txt")) || "").trim().split(/\s+/);

  // KALTSTART (14.11.2026, Lauf 2): unter 32 GB home laeuft nur coldstart.js,
  // es schreibt data/coldstart.txt und sonst nichts. Ohne diesen Zweig hiess
  // ein gesunder Kaltstart "BLIND". Steht vor der Totzone von laufJetzt und
  // punkte - ausgeben() faesst beides fuer KALTSTART nicht an.
  const kalt = !blade && !lage && !netz && !ausgang ? await holeJson("data/coldstart.txt") : null;
  if (kalt && Date.now() - Number(kalt.t || 0) < 10 * 60000) {
    sag("Kaltstart (Lauf 2): home " + kalt.homeGb + " GB, Geld $" + zahl(kalt.geld || 0)
      + ", Hacking " + kalt.skill + ", " + kalt.gerootet + "/" + kalt.von + " gerootet, Ziel " + kalt.ziel
      + ", Mietrechner " + (kalt.mietGb || 0) + " GB.");
    sag("Naechster Schritt: " + kalt.schritt + ". Ab 32 GB home startet coldstart.js den Kern (boot.js).");
    sag("");
    sag("FERTIG VORAUSSICHTLICH: noch nicht schaetzbar - Kaltstart bis 32 GB home.");
    sag("URTEIL: KALTSTART");
    return ausgeben(zeilen, { ...bericht, urteil: "KALTSTART" });
  }
  if (!blade && !lage && !netz && !ausgang) {
    sag("Keine Telemetrie. Entweder laeuft die Bruecke nicht (node sync/bridge.js)");
    sag("oder das Spiel ist zu. Beides ist von hier aus nicht zu unterscheiden.");
    sag("URTEIL: BLIND");
    return ausgeben(zeilen, { ...bericht, urteil: "BLIND" });
  }

  // DIE FRISCHESTE QUELLE ENTSCHEIDET, NICHT DIE ERSTE (01.09.2026).
  //
  // Hier stand `blade || lage || netz`. Nach dem BitNode-Wechsel um 15:59
  // schrieb blade.js nicht mehr - `prestigeSourceFile` beendet jedes Skript -,
  // aber seine letzte Datei war vier Minuten alt und galt damit als frisch.
  // Der Bericht meldete Rang 4.561.258 und den alten Knoten, waehrend der
  // Motor drueben laengst bei Geld $1.262 und Runde 27 stand. Wer die alte
  // Datei liest, sieht den alten Knoten - und haelt einen geglueckten Wechsel
  // fuer einen gescheiterten.
  const alterVon = (d) => (d ? Date.now() - Number(d.zeit || 0) : Infinity);
  const quelle = [blade, lage, netz, ausgang].filter(Boolean)
    .sort((a, b) => alterVon(a) - alterVon(b))[0];
  const alter = alterVon(quelle);
  const knoten = Number((ausgang || netz || lage || {}).knoten) || null;

  // Einzelne Dateien koennen weit aelter sein als die frischeste. Sie dann
  // stillschweigend mitzulesen erzeugt genau den Mischbericht von oben:
  // Rang aus gestern, Geld von heute.
  const VERALTET_MS = 3 * 60000;
  const bladeFrisch = alterVon(blade) <= Math.max(VERALTET_MS, alter * 3);
  bericht.knoten = knoten;
  bericht.telemetrieAlterMin = +(alter / 60000).toFixed(1);

  if (alter > FRISCH_MS) {
    sag("Telemetrie ist " + dauer(std(alter)) + " alt (Knoten " + (knoten ?? "?") + ").");
    sag("Das Spiel lief zuletzt vor " + dauer(std(alter)) + " - vermutlich einfach zu.");
    sag("Zum Weiterspielen: Bitburner-Tab oeffnen, der Bot laeuft von selbst an.");
    sag("URTEIL: SPIEL ZU");
    return ausgeben(zeilen, { ...bericht, urteil: "SPIEL ZU" });
  }

  // --- 1a. Einbau-Lage (B07): nur Rohdaten holen, ausgeben() zeigt sie ------
  // Reine Anzeige. Fehlende Dateien sind kein Fehler (null).
  try {
    const [teleE, sperreRoh, repModusRoh, boerseE, casinoE] = await Promise.all([
      holeJson("data/bn4rep.json"), hole("data/install-sperre.txt"), hole("data/rep-modus.txt"),
      knoten === 8 ? holeJson("data/boerse.json") : null,
      knoten === 8 ? holeJson("data/casino.json") : null,
    ]);
    einbauDaten = { tele: teleE, sperreRoh, repModusRoh, boerse: boerseE, casino: casinoE };
  } catch { einbauDaten = null; }

  // --- 1b. Der Ausgang: laeuft ausgang.js, und was sagt es? ---------------
  const ausgangGut = ausgang && alterVon(ausgang) <= Math.max(VERALTET_MS, alter * 3) ? ausgang : null;
  // MUSS HIER STEHEN, NICHT ERST IN ABSCHNITT 4 (22.09.2026).
  // ausgeben() schreibt laufJetzt in den Stand und wird von JEDEM fruehen
  // Rueckgabepfad in Abschnitt 3 gerufen - BLOCKIERT, SPRINGT, GEWERK
  // FEHLT, AUSGANG OFFEN ohne Start, AUSGANG FEHLT. Stand die Deklaration
  // erst danach, warf jeder dieser Pfade einen ReferenceError aus der
  // temporalen Totzone: das Werkzeug war genau im Knotenwechsel blind,
  // fuer den es gebaut ist. Gefunden am 22.09.2026, als der Sprung nach
  // BN9 L3 klemmte und /bb die Lage per curl aus der Bruecke holen musste.
  const laufJetzt = ausgangGut && ausgangGut.lauf ? Number(ausgangGut.lauf.level) : null;
  const verfahren = (Number(verfahrenTxt[1]) === knoten && ["V1", "V1b", "V2"].includes(verfahrenTxt[0]))
    ? verfahrenTxt[0] : (ausgangGut ? ausgangGut.verfahren : null);
  const hackingweg = verfahren === "V1" || verfahren === "V1b";
  bericht.verfahren = verfahren;
  // Im Hackingweg laeuft blade.js nicht - die alte Datei stammt aus dem
  // letzten V2-Knoten und ist dort kein Befund, nur Rauschen (25.09.2026).
  if (blade && !bladeFrisch && !hackingweg) {
    sag("Hinweis: data/blade.json ist " + dauer(std(alterVon(blade)))
      + " alt und wird ignoriert (laeuft blade.js?). Rang und Black-Ops-Liste"
      + " stehen deshalb nicht zur Verfuegung.");
  }
  if (ausgangGut) {
    const l = ausgangGut.lauf, z = ausgangGut.ziel;
    sag("BitNode " + knoten + (l ? " Lauf " + l.level : "") + (verfahren ? " (" + verfahren + ")" : "")
      + (z ? ", Ziel danach BitNode " + z.node + " Stufe " + z.level : ", kein Ziel mehr in der Route") + ".");
    for (const u of ausgangGut.uebersprungen || []) {
      sag("Hinweis: BitNode " + u.node + " Stufe " + u.level + " wird uebersprungen - " + u.braucht + " fehlt auf home.");
    }
    bericht.ausgang = { offen: ausgangGut.offen, ziel: z, letzterStart: ausgangGut.letzterStart, status: ausgangGut.status };
  } else {
    sag("ACHTUNG: data/ausgang.json ist " + (ausgang ? dauer(std(alterVon(ausgang))) + " alt" : "nicht da")
      + " - ausgang.js laeuft nicht. Ohne dieses Skript springt am Ende des Knotens NIEMAND."
      + " Starten: node tools/task.js ausgang.js");
    bericht.ausgangFehlt = true;
  }

  // --- 2. Hat der Bot selbst um Hilfe gerufen? -----------------------------
  if (hilfe && hilfe.trim()) {
    sag("Der Bot hat data/hilfe.txt geschrieben:");
    for (const z of hilfe.trim().split("\n").slice(0, 6)) sag("  " + z);
    bericht.hilfe = hilfe.trim();
  }

  // --- 3. Steht der Ausgang offen? -----------------------------------------
  //
  // Im Kampfknoten fuehrt er ueber 21 Black Ops. `boChancen` listet die noch
  // OFFENEN - ist die Liste leer, sind alle durch und der Knoten ist fertig.
  // Beide werden schon vom Reset-Zweig weiter unten gebraucht (ueber
  // `ausgeben`), muessen also VOR ihm stehen - sonst greift die Funktion in
  // die temporale Todeszone und stuerzt genau im wichtigsten Fall ab.
  const bladeGut = bladeFrisch ? blade : null;
  const spielzeit = Number((bladeGut || {}).spielzeit);
  const stand = liesStand();
  const punkte = Array.isArray(stand.punkte) ? stand.punkte : [];

  const rang = Number((bladeGut || {}).rang ?? (alterVon(lage) <= VERALTET_MS ? lage.rang : NaN));
  // `naechsteBlackOp === null` ist das eigentliche Signal: `getNextBlackOp()`
  // gibt null zurueck, wenn keine offene mehr da ist. Die Liste `boChancen`
  // taugt dafuer NICHT - blade.js schreibt bei null offenen Ops ebenfalls
  // `null` statt eines leeren Objekts (`blade.js:1857`), also konnte
  // `offeneBo === 0` nie eintreten. Am 01.09. fing nur das Sicherheitsnetz
  // den fertigen Knoten ab; ohne das waere er unbemerkt geblieben.
  const offeneBo = bladeGut && bladeGut.boChancen
    ? Object.keys(bladeGut.boChancen).length : null;
  const alleBoDurch = bladeGut ? bladeGut.naechsteBlackOp === null : null;
  const inBb = alterVon(lage) <= VERALTET_MS ? lage.inBladeburner === true : null;
  bericht.rang = Number.isFinite(rang) ? rang : null;
  bericht.offeneBlackOps = offeneBo;

  let resetBereit = false;
  if (bladeGut && alleBoDurch && Number.isFinite(rang) && rang > 0) resetBereit = true;

  // SICHERHEITSNETZ (31.08.2026). `boChancen` ist auch dann null, wenn
  // `blade.js` gerade nicht laeuft - direkt nach einem Augmentierungs-Einbau
  // etwa, wo genau das beobachtet wurde. Ein fertiger Knoten saehe dann aus
  // wie ein unbekannter, und der teuerste Moment des Laufs ginge stillschweigend
  // vorbei. Der Rang laesst sich nicht wegdiskutieren: Wer die 400.000 von
  // Daedalus hat, ist am Ausgang oder einen Schritt davor.
  const rangReicht = Number.isFinite(rang) && rang >= DAEDALUS_RANG;
  // Nur wenn die Liste WIRKLICH fehlt (29.10.2026): mit lesbarer naechster
  // Black Op ist "Rang reicht, Ops offen" der Normalfall kurz vor dem Ende.
  const listeFehlt = !(bladeGut && typeof bladeGut.naechsteBlackOp === "string");
  if (rangReicht && !resetBereit && listeFehlt) {
    sag("ACHTUNG: Rang " + zahl(rang) + " liegt ueber den " + zahl(DAEDALUS_RANG)
      + " von Operation Daedalus, aber die Liste der offenen Black Ops ist"
      + " nicht lesbar (laeuft blade.js?). Der Knoten koennte fertig sein -"
      + " im Spiel nachsehen, bevor du weiterspielst.");
    bericht.rangReichtOhneListe = true;
  }

  // ROUTE ABGEARBEITET (14.11.2026). Nach dem Landesprung (finalLanding in
  // route.json) ist kein Lauf mehr offen. Ohne diesen Zweig meldete das
  // Werkzeug "Hackingweg: undefined" und "noch nicht schaetzbar" - fuer einen
  // Zustand, in dem es nichts mehr zu schaetzen gibt. Nur ohne offenen Lauf:
  // steht die Route auf "done", waehrend ein Lauf offen ist, haengt der
  // Abschluss - das bleibt ein Befund fuer die Pfade weiter unten.
  // Steht hier und nicht weiter oben: ausgeben() liest `punkte` (Totzone).
  if (ausgangGut && ausgangGut.route_state === "done" && !ausgangGut.lauf) {
    sag("Route abgearbeitet: alle Eintraege erledigt, kein Lauf mehr offen. Der Bot springt nicht mehr.");
    sag("");
    sag("FERTIG VORAUSSICHTLICH: erreicht - die Route ist abgeschlossen.");
    sag("URTEIL: ROUTE FERTIG");
    return ausgeben(zeilen, { ...bericht, urteil: "ROUTE FERTIG" });
  }

  // DER SPRUNG IST SACHE VON ausgang.js (02.09.2026). Hier wird nur noch
  // gelesen, ob er laeuft, klemmt oder an einem fehlenden Gewerk haengt.
  const letzteAusgangZeile = ausgangTxt.trim().split("\n").pop() || "";
  if (ausgangGut && ausgangGut.offen) {
    // EIN ABGELEHNTER SPRUNG IST KEIN LAUFENDER (Skeptiker 04.09.2026).
    //
    // Seit exit.js sein Ziel gegen die Route prueft, kann es den Sprung
    // ABLEHNEN - und tut das dann alle 15 Minuten aufs Neue. `letzterStart`
    // wird bei jedem dieser Versuche gesetzt, auch wenn das Skript sofort
    // wieder aussteigt. Ohne die Unterscheidung meldete diese Stelle einen
    // Bot, der seit Tagen nicht vom Fleck kommt, als "URTEIL: SPRINGT".
    if (Number.isFinite(ausgangGut.exit_abgelehnt) && ausgangGut.exit_abgelehnt > 0) {
      sag("AUSGANG OFFEN, ABER exit.js LEHNT AB - " + ausgangGut.exit_abgelehnt
        + " Mal in Folge.");
      sag("Grund: " + (ausgangGut.exit_ablehnung_grund || letzteAusgangZeile));
      sag("Das ist KEIN laufender Sprung. Entweder passen route.json und der"
        + " Spielstand nicht zusammen, oder eine Datei fehlt auf dem Wirt.");
      sag("");
      sag("FERTIG VORAUSSICHTLICH: gar nicht, solange die Ablehnung steht.");
      sag("URTEIL: BLOCKIERT");
      return ausgeben(zeilen, { ...bericht, urteil: "BLOCKIERT" });
    }
    if (ausgangGut.letzterStart > 0) {
      sag("AUSGANG OFFEN (" + ausgangGut.status + ") - exit.js gestartet vor "
        + dauer(std(Date.now() - ausgangGut.letzterStart)) + ". Letzte Zeile: " + letzteAusgangZeile);
      sag("In einer Minute erneut messen: steht dann der neue Knoten, ist der Wechsel geglueckt.");
      sag("");
      sag("FERTIG VORAUSSICHTLICH: jetzt - der Sprung laeuft.");
      sag("URTEIL: SPRINGT");
      return ausgeben(zeilen, { ...bericht, urteil: "SPRINGT" });
    }
    if (!ausgangGut.ziel) {
      sag("AUSGANG OFFEN, aber kein Ziel: " + letzteAusgangZeile);
      sag("");
      sag("FERTIG VORAUSSICHTLICH: der Knoten ist fertig - es fehlt das Gewerk fuer den naechsten.");
      sag("URTEIL: GEWERK FEHLT");
      return ausgeben(zeilen, { ...bericht, urteil: "GEWERK FEHLT" });
    }
    sag("AUSGANG OFFEN (" + ausgangGut.status + "), aber exit.js ist nicht gestartet. Letzte Zeile: " + letzteAusgangZeile);
    if (ausgangGut.wirtFehlt) sag("Kein Rechner fuer exit.js (" + Number(ausgangGut.wirtFehlt.braucht).toFixed(1)
      + " GB): bester Wirt " + ausgangGut.wirtFehlt.besterWirt + " mit "
      + Number(ausgangGut.wirtFehlt.moeglich || 0).toFixed(1) + " GB. Groesserer Rechner oder home-Ausbau noetig.");
    sag("");
    sag("FERTIG VORAUSSICHTLICH: jetzt - sobald exit.js Platz findet.");
    sag("URTEIL: SPRUNG KLEMMT");
    return ausgeben(zeilen, { ...bericht, urteil: "SPRUNG KLEMMT" });
  }
  if (resetBereit && !ausgangGut) {
    sag("AUSGANG OFFEN: alle " + BLACKOPS_GESAMT + " Black Ops sind durch"
      + (Number.isFinite(rang) ? " (Rang " + zahl(rang) + ")" : "") + " - aber ausgang.js laeuft nicht, also springt niemand.");
    sag("");
    sag("FERTIG VORAUSSICHTLICH: jetzt - sobald ausgang.js laeuft (node tools/task.js ausgang.js).");
    sag("URTEIL: AUSGANG FEHLT");
    return ausgeben(zeilen, { ...bericht, urteil: "AUSGANG FEHLT" });
  }

  // --- 4. Wie weit ist es noch, gemessen in Spielzeit? ---------------------
  // Nur Punkte aus demselben Knotenlauf vergleichen - nach einem Knotenwechsel
  // faengt der Rang wieder bei null an, und eine Rate darueber hinweg waere
  // Unsinn.
  // Der juengste Punkt, der WEIT GENUG zurueckliegt - nicht einfach der
  // juengste. Sonst vergleicht ein zweiter Aufruf kurz nach dem ersten gegen
  // ein Fenster von Sekunden.
  // DERSELBE KNOTEN IST NICHT DERSELBE LAUF (03.09.2026): BN10 wird dreimal
  // gespielt; ohne den Lauf im Punkt rechnete die Schlusszeile mit der Rate
  // aus Lauf 1 und meldete "fertig in 1,6 h" bei Rang 35.
  const gleicherLauf = (p) => p.knoten === knoten && (laufJetzt === null || p.lauf === laufJetzt);
  // Bevorzugt ein Punkt >= ZAEH_FENSTER_MS zurueck (28.10.2026): bei
  // stuendlichem /bb sprang die Schlusszeile mit der 1-h-Rate um +-8 Tage
  // je Besuch (Raid-Streuung, Begruendung am ZAEH-Vergleich). Nur ohne
  // solchen Punkt (frischer Lauf) gilt das kurze Fenster.
  const vorherFinden = (min) => [...punkte].reverse().find((p) =>
    gleicherLauf(p) && Number.isFinite(p.rang) && Number.isFinite(p.spielzeit)
    && spielzeit - p.spielzeit >= min && p.rang <= rang
    // Punkte aus dem Sleeve-Nachholbetrieb taugen nicht als Anker (Skeptiker 28.10.).
    && !(p.sleeveRueckstandS > 1800));
  // Fuer STEHT das kurze Fenster: ein 1-2 h alter Stillstand soll nicht
  // hinter dem Anstieg davor verschwinden (Skeptiker 28.10.).
  const vorherKurz = vorherFinden(MIN_FENSTER_MS);
  const vorher = vorherFinden(ZAEH_FENSTER_MS) || vorherFinden(MIN_FENSTER_MS);
  // Gibt es Punkte, aber keinen alten genug, ist das eine andere Aussage als
  // "erster Check-in" - und Eric soll den Unterschied sehen.
  const juengster = [...punkte].reverse().find((p) =>
    gleicherLauf(p) && Number.isFinite(p.spielzeit) && Number.isFinite(p.rang));

  // FRISCHER KNOTEN: noch kein Bladeburner, also auch kein Rang (01.09.2026).
  // Direkt nach einem Knotenwechsel steht der Spieler bei Hacking 8 und $1.262;
  // die Division ist erst nach dem Kampfwerttraining offen. Ohne diesen Zweig
  // rechnete die Schlusszeile mit `restNetto = NaN` und stuerzte in
  // `new Date(NaN).toISOString()` ab - ausgerechnet im ersten Lauf des neuen
  // Knotens.
  // HACKINGWEG (V1): kein Rang, der Traeger ist das Hacking-Level gegen
  // w0r1d_d43m0n. ausgang.js liefert den Stand in `status`.
  if (hackingweg) {
    sag("Hackingweg: " + (ausgangGut ? ausgangGut.status : "kein Stand (ausgang.js laeuft nicht)")
      + (netz && Number.isFinite(Number(netz.hacking)) ? "; Hacking laut Netz " + netz.hacking : "") + ".");
    if (netz) sag("Netz: " + (netz.gerootet ?? "?") + "/" + (netz.netz ?? "?")
      + " gerootet, Runde " + (netz.runde ?? "?") + ", Geld $" + zahl(netz.geld ?? 0) + ".");
    // FERTIG-SCHAETZUNG AUS DER V1-REFERENZKURVE (25.09.2026). Bis dahin stand
    // hier immer "noch nicht schaetzbar" - Erics Vorgabe (Schlusszeile mit
    // Datum) war im Hackingweg nie erfuellt. Traeger ist der Hoechststand des
    // Levels im Lauf gegen einen abgeschlossenen Lauf desselben Knotens,
    // gemessen in Online-Stunden (Begruendung in tools/lib/v1kurve.js).
    let v1 = null, v1Grund = null;
    try {
      const refPfad = path.join(ROOT, "data", "v1kurve-BN" + knoten + ".json");
      let ref = fs.existsSync(refPfad) ? JSON.parse(fs.readFileSync(refPfad, "utf8")) : null;
      if (laufJetzt === null) v1Grund = "Lauf unbekannt (data/ausgang.json)";
      else {
        // Der vorige Lauf desselben Knotens ist abgeschlossen, aber noch nicht
        // Referenz: jetzt bauen, bevor seine Sicherungen rotieren (~48 h).
        if ((!ref || ref.lauf < laufJetzt - 1) && laufJetzt > 1) {
          const b = baueKurve(ROOT, knoten, laufJetzt - 1);
          if (b.kurve) { ref = b.kurve; sag("Referenzkurve BN" + knoten + "." + (laufJetzt - 1) + " gebaut (" + b.kurve.punkte.length + " Punkte)."); }
          else if (!ref) v1Grund = b.grund;
        }
        if (ref && ref.lauf === laufJetzt) v1Grund = "die Referenz ist dieser Lauf selbst";
        else if (ref) {
          const zeilen = indexZeilen(fs.readFileSync(path.join(ROOT, "backups", "INDEX.tsv"), "utf8"));
          const { start } = laufGrenzen(zeilen, knoten, laufJetzt);
          const fenster = offlineFenster(fs.readFileSync(path.join(ROOT, "data", "bridge.log"), "utf8"));
          let max = Number(netz && netz.hacking) || 0;
          for (const z of zeilen.filter((z) => z.knoten === knoten && z.lauf === laufJetzt)) {
            try { max = Math.max(max, levelAusSicherung(path.join(ROOT, "backups", z.datei))); } catch { /* auslassen */ }
          }
          const r = restzeitV1(ref, max);
          const w = restzeitV1(ref, max, "wand");
          if (!start) v1Grund = "Beginn dieses Laufs nicht im Sicherungsindex";
          else if (!r) v1Grund = "Referenzkurve unlesbar";
          else v1 = { ...r, restWandH: w ? w.restH : null, max, ref, onlineH: onlineStunden(start, Date.now(), fenster) };
        } else if (!v1Grund) v1Grund = "kein abgeschlossener Lauf von BitNode " + knoten + " als Referenz";
      }
    } catch (e) { v1 = null; v1Grund = "Fehler: " + String(e && e.message || e).slice(0, 80); }
    sag("");
    if (v1) {
      const wann = (h) => {
        const ziel = new Date(Date.now() + h * 3600000);
        return ziel.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit" })
          + ", " + ziel.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
      };
      sag("Referenz BN" + v1.ref.knoten + "." + v1.ref.lauf + ": Hoechststand " + v1.max + " nach "
        + v1.refH.toFixed(1) + " h online, fertig nach " + v1.ref.gesamtH.toFixed(1) + " h online / "
        + v1.ref.wandH.toFixed(1) + " h Wanduhr. Dieser Lauf: " + v1.onlineH.toFixed(1) + " h online"
        + (v1.onlineH < v1.refH ? " - schneller als die Referenz." : ".")
        + (v1.jenseits ? " Ueber dem Hoechststand der Referenz: nur noch die Schlussphase." : ""));
      const spanne = v1.restWandH !== null && v1.restWandH > v1.restH + 0.25;
      sag("FERTIG VORAUSSICHTLICH: " + wann(v1.restH)
        + (spanne ? " bis " + wann(v1.restWandH) : "")
        + " (noch " + dauer(v1.restH) + (spanne ? " bis " + dauer(v1.restWandH) : "")
        + " bei offenem Tab; Referenz BN" + v1.ref.knoten + "." + v1.ref.lauf
        + (spanne ? ", Spanne = ihre Offline-Zeit nicht bzw. voll gezaehlt" : "") + ".)");
    } else {
      sag("FERTIG VORAUSSICHTLICH: noch nicht schaetzbar - " + (v1Grund || "keine Referenz") + ".");
    }
    sag((await bridgeLine()).line);
    const u = bericht.hilfe ? "HILFE" : bericht.ausgangFehlt ? "AUSGANG FEHLT" : "HACKINGWEG";
    sag("URTEIL: " + u);
    return ausgeben(zeilen, { ...bericht, urteil: u });
  }

  if (!Number.isFinite(rang)) {
    sag("BitNode " + (knoten ?? "?") + ": kein Bladeburner-Rang messbar - der"
      + " Knoten ist frisch, die Division noch nicht offen.");
    if (netz) sag("Netz: " + (netz.gerootet ?? "?") + "/" + (netz.netz ?? "?")
      + " gerootet, Runde " + (netz.runde ?? "?") + ", Geld $" + zahl(netz.geld ?? 0) + ".");
    sag("");
    sag("FERTIG VORAUSSICHTLICH: noch nicht schaetzbar - bis zur Aufnahme in die"
      + " Bladeburner-Division traegt das Kampfwerttraining, nicht der Rang."
      + " `node tools/tor.js` rechnet diese Phase aus; danach steht die Zahl"
      + " hier wieder.");
    // STILLSTAND AUCH IM ANLAUF ERKENNEN (22.09.2026, BAUSTELLEN Zeile 986).
    // Bisher gab dieser Zweig immer ANLAUF aus, egal ob sich seit dem letzten
    // Besuch etwas bewegt hatte. Verglichen wird jetzt der Traeger, an dem
    // auch der Waechter misst (kpi.json) - aber nur gegen einen Punkt mit
    // demselben Traegernamen und mindestens einer Spielstunde Abstand; ein
    // kuerzeres Fenster sagt nichts.
    let anlaufSteht = false;
    try {
      const kpiA = await holeJson("data/kpi.json");
      const tr = kpiA && kpiA.traeger;
      if (tr && Number.isFinite(tr.wert)) {
        bericht.traegerName = tr.name;
        bericht.traegerWert = tr.wert;
        const vorher = [...punkte].reverse().find((q) => gleicherLauf(q)
          && q.traegerName === tr.name && Number.isFinite(q.traegerWert)
          && Number.isFinite(q.spielzeit));
        if (vorher && Number.isFinite(spielzeit) && spielzeit - vorher.spielzeit >= 3600000) {
          anlaufSteht = !(tr.wert > vorher.traegerWert);
          sag("Traeger " + tr.name + ": " + zahl(vorher.traegerWert) + " -> " + zahl(tr.wert)
            + " in " + ((spielzeit - vorher.spielzeit) / 3600000).toFixed(1) + " h Spielzeit"
            + (anlaufSteht ? " - STEHT." : "."));
        }
      }
    } catch { /* ohne kpi.json kein Vergleich */ }
    sag((await bridgeLine()).line);
    const u = bericht.hilfe ? "HILFE" : bericht.ausgangFehlt ? "AUSGANG FEHLT" : anlaufSteht ? "STEHT" : "ANLAUF";
    sag("URTEIL: " + u);
    return ausgeben(zeilen, { ...bericht, urteil: u });
  }

  sag("BitNode " + (knoten ?? "?") + ", Rang " + zahl(rang) + " von " + zahl(DAEDALUS_RANG)
    + " = " + (rang / DAEDALUS_RANG * 100).toFixed(2) + " %"
    + (offeneBo !== null ? ", " + offeneBo + " von " + BLACKOPS_GESAMT + " Black Ops offen" : ""));

  // BitNode 12 skaliert mit der Stufe: 1/1,02^Stufe (BitNode.tsx:924-926, 984).
  const bn12Stufe = knoten === 12 && ausgangGut && ausgangGut.lauf ? Number(ausgangGut.lauf.level) : 1;
  const unterwegs = RANG_UNTERWEGS * (knoten === 12 ? 1 / Math.pow(1.02, bn12Stufe) : (BB_RANK_MULT[knoten] ?? 1));
  const restNetto = Math.max(0, DAEDALUS_RANG - rang - unterwegs);
  let rate = null;

  if (sleeveRueckstandS > 1800) {
    sag("Hinweis: Die Sleeves holen " + dauer(sleeveRueckstandS / 3600) + " Rueckstand mit 15-facher"
      + " Geschwindigkeit nach - die Rangrate ist gerade ein Bestand, keine Rate."
      + " Sie wird fuer diesen Besuch nicht gewertet.");
    bericht.sleeveRueckstandS = sleeveRueckstandS;
  }
  if (vorher && Number.isFinite(spielzeit) && !(sleeveRueckstandS > 1800)) {
    const dRang = rang - vorher.rang;
    const dSpiel = std(spielzeit - vorher.spielzeit);
    const dEcht = std(Date.now() - vorher.ts);
    rate = dSpiel > 0 ? dRang / dSpiel : null;
    sag("Seit dem Vergleichspunkt: +" + zahl(dRang) + " Rang in "
      + dauer(dSpiel) + " Spielzeit (" + dauer(dEcht) + " Kalenderzeit"
      + (dEcht > 0 ? ", also " + (dSpiel / dEcht * 100).toFixed(0) + " % der Zeit gespielt" : "")
      + ").");
    if (rate) sag("Rate: " + zahl(rate) + " Rang je Spielstunde.");
    bericht.rate = rate;
    bericht.rateFensterMs = spielzeit - vorher.spielzeit;
    bericht.gespieltAnteil = dEcht > 0 ? dSpiel / dEcht : null;
  } else if (juengster && Number.isFinite(spielzeit) && spielzeit - juengster.spielzeit < MIN_FENSTER_MS) {
    sag("Der letzte Check-in liegt erst "
      + dauer(std(spielzeit - juengster.spielzeit)) + " Spielzeit zurueck - fuer eine"
      + " belastbare Rate braucht es " + (MIN_FENSTER_MS / 60000) + " Minuten. Komm spaeter"
      + " wieder, oder lies die Zahlen unten als Momentaufnahme.");
  } else if (!vorher) {
    sag("Erster Check-in in diesem Knotenlauf - eine Rate gibt es erst beim naechsten Mal.");
  }
  // Mit Vorgaenger, aber im Nachholbetrieb: der Hinweis oben sagt schon, warum
  // es keine Rate gibt (13.10.2026: hier stand faelschlich "Erster Check-in").

  bericht.restNetto = restNetto;

  let urteil = "AUF KURS";

  /**
   * DIE RESTZEIT KOMMT AUS DER REFERENZKURVE, NICHT AUS DER RATE.
   *
   * Bis zum 04.09.2026 stand hier `restNetto / rate` - eine lineare
   * Fortschreibung. Fuer BitNode 10 ergab das 430,7 Tage bei einem Urteil
   * "AUF KURS", waehrend derselbe Knoten im vorigen Lauf ab derselben
   * Rangstelle noch 28 bis 50 Stunden brauchte. Fehlfaktor 208.
   *
   * Der Grund ist nicht Schlamperei, sondern die Groesse selbst: die Rangrate
   * waechst im Lauf um mehr als Faktor 5.000, weil sie an der Aktionsstufe
   * haengt und nicht am Rang. Eine im Anlauf gemessene Rate beschreibt den
   * Startblock, nicht die Strecke.
   *
   * Derselbe Fehler steht schon in nodes/ERLEDIGT.md vom 30.08.2026 - er kam
   * zurueck, weil er damals im Bericht korrigiert wurde und nicht im Werkzeug.
   *
   * Die lineare Zahl bleibt sichtbar, aber als das, was sie ist: eine untere
   * Schranke der Fahrweise, kein Termin.
   */
  // Ein schnellerer, abgeschlossener Lauf ersetzt die Referenz (05.10.2026,
  // tools/lib/kurvepflege.js) - vor dem ersten Lesen, lib/rangkurve.js cacht.
  // Nur mit Stand (29.10.2026, Skeptiker): der Verdict-Lauf der Bruecke
  // (--kein-stand, alle 5 min) bleibt lesend; die Kurve pflegt der /bb-Lauf.
  const kurveNeu = standSchreiben ? kurveAuffrischen(ROOT, knoten) : null;
  if (kurveNeu) sag(kurveNeu);
  const kurve = restzeitAusKurve(knoten, rang);
  let etaSpiel = null;

  if (kurve) {
    sag("Rest: " + zahl(restNetto) + " Rang netto (nach Abzug der " + zahl(Math.round(unterwegs))
      + ", die aus den Black Ops selbst kommen).");
    // Bezugsgroesse ist das gemessene KNOTENENDE des Referenzlaufs, nicht der
    // Zeitpunkt der Rangschwelle. Zwischen Rang 17.594 und 4,54 Mio liegen im
    // Referenzlauf 22 Stunden ohne Messpunkt; wann die 400.000 fielen, ist
    // unbekannt, wann der Lauf endete, ist gemessen. Die Zahl enthaelt damit
    // den Nachlauf nach der Schwelle - die richtige Richtung fuer eine Planung.
    sag("ETA aus dem eigenen vorigen Lauf: " + dauer(kurve.restH) + " Spielzeit bis zum"
      + " Knotenende.");
    sag("  Der Referenzlauf stand bei Rang " + zahl(rang) + " nach "
      + kurve.hJetzt.toFixed(1) + " h und endete nach " + kurve.ende.h.toFixed(1) + " h"
      + " bei Rang " + zahl(kurve.ende.rang) + ".");
    // Notkurve (16.12.2026, tools/lib/kurvepflege.js): sichtbar machen, dass
    // der Referenzlauf im Anlauf Luecken hat - die Zahl ist trotzdem um
    // Groessenordnungen naeher als die lineare Fortschreibung.
    try {
      const kd = JSON.parse(fs.readFileSync(path.join(ROOT, "doku", "rangkurve-bn" + knoten + ".json"), "utf8"));
      if (kd && kd.notkurve) {
        sag("  Hinweis: Notkurve - der Referenzlauf beginnt erst bei Rang " + zahl(kd.punkte[0].rang)
          + " oder hat Messloecher im Anlauf; ein vollstaendiger Lauf ersetzt sie.");
        bericht.etaNotkurve = true;
      }
    } catch { /* ohne Hinweis */ }
    if (kurve.luecke) {
      sag("  ACHTUNG: dieser Rang liegt in einer MESSLUECKE des Referenzlaufs (h "
        + kurve.luecke.vonH.toFixed(1) + " bis " + kurve.luecke.bisH.toFixed(1)
        + ", Rang " + zahl(kurve.luecke.vonRang) + " bis " + zahl(kurve.luecke.bisRang)
        + "). Die Zahl ist dort interpoliert, nicht gemessen.");
    }
    if (kurve.vorKurve) {
      sag("  ACHTUNG: die Referenzkurve beginnt erst bei Rang " + zahl(kurve.vorKurve)
        + " - die Zeit bis dorthin kennt sie nicht. Die ETA ist eine UNTERGRENZE.");
    }
    bericht.etaUntergrenze = !!kurve.vorKurve;
    etaSpiel = kurve.restH;
    bericht.etaSpielstunden = etaSpiel;
    // Kurve mit Kennung (11.10.2026): wird die Referenzkurve ersetzt (BN11.1 ->
    // BN11.2), ist das ein Methodenwechsel wie linear -> Kurve - die ETA springt,
    // ohne dass der Bot langsamer wurde. Kennung = Endpunkt des Referenzlaufs.
    bericht.etaQuelle = "referenzkurve " + kurve.ende.rang + "@" + kurve.ende.h.toFixed(2);
    bericht.etaInMessluecke = !!kurve.luecke;

    if (rate && rate > 0) {
      const linear = restNetto / rate;
      sag("  Zum Vergleich linear fortgeschrieben: " + dauer(linear)
        + " - das ist KEIN Termin, sondern der Startblock hochgerechnet."
        + " Die Rangrate waechst im Referenzlauf von 12 auf 207.111 Rang/h.");
    }

    /**
     * DIE EIGENTLICH WICHTIGE ZAHL. Die Restzeit oben ist eine reine Funktion
     * des Rangs - ein Lauf, der zehnmal langsamer ist, bekaeme exakt dieselbe
     * gemeldet. Erst der Gleichstandsvergleich merkt, dass etwas nicht stimmt.
     * (Ein Skeptiker fand am 04.09., dass diese Funktion gebaut, aber nirgends
     * aufgerufen war.)
     */
    // Die Spielzeit seit dem Knotenstart. netz.nodeReset ist ein Wanduhr-
    // Zeitstempel, spielzeit ist Spielzeit - die Differenz taugt also nicht.
    // Stattdessen die im Knoten verbrachte Spielzeit aus dem Spielstand, die
    // ausgang.js bzw. der Motor mitfuehrt.
    //
    // KORREKTUR 10.10.2026: Beide Felder schrieb niemand - der Vergleich war
    // seit seinem Bau tot und konnte kein ZAEH melden. Jetzt aus der
    // juengsten Sicherung dieses Laufs: playtimeSinceLastBitnode gibt den
    // Knotenstart, der Bonuszeit-Vorrat wird wie in der Kurve abgezogen,
    // und die Spielzeit seit der Sicherung (blade.json) kommt obendrauf.
    const hSeitKnoten = knotenStundenAusSicherung(knoten, laufJetzt, spielzeit);
    // Fuer das Dashboard (29.10.2026): dieselbe Uhr wie die Referenzkurve.
    if (Number.isFinite(hSeitKnoten)) bericht.hSeitKnoten = hSeitKnoten;
    if (Number.isFinite(hSeitKnoten) && hSeitKnoten > 0) {
      const v = vergleichMitReferenz(knoten, rang, hSeitKnoten);
      if (v) {
        const proz = Math.abs((v.faktor - 1) * 100);
        sag("  Gleichstand: dieser Lauf braucht bis Rang " + zahl(rang) + " "
          + v.hJetzt.toFixed(1) + " h, der Referenzlauf brauchte " + v.hReferenz.toFixed(1)
          + " h - also " + proz.toFixed(0) + " % "
          + (v.faktor < 1 ? "SCHNELLER" : "langsamer") + ".");
        bericht.gleichstandFaktor = v.faktor;
        // Skeptiker 16.12.: im Messloch einer Notkurve ist die Referenzzeit
        // linear interpoliert, waehrend die Rate dort exponentiell waechst -
        // der Faktor ist dann zu hoch. Dort kein Urteil, nur die Zahl.
        if (v.faktor > 1.5 && bericht.etaNotkurve && kurve.luecke) {
          sag("  (Kein Befund: Rang liegt im Messloch der Notkurve, der Vergleich ist dort unscharf.)");
        } else if (v.faktor > 1.5) {
          urteil = "ZAEH";
          sag("  BEFUND: mehr als 50 % langsamer als der eigene vorige Lauf.");
        }
      } else {
        // Sichtbar statt still (Skeptiker 10.10.): aeltere Kurven haben keinen
        // Abstand zum Knotenstart, ihre Sicherungen sind rotiert.
        sag("  Gleichstand: nicht pruefbar - die Referenzkurve kennt ihren Abstand zum Knotenstart nicht.");
      }
    } else {
      sag("  Gleichstand: nicht pruefbar - keine lesbare Sicherung dieses Laufs.");
    }

    // Eine falsifizierbare Vorhersage schlaegt jede Beschwichtigung.
    const ziel = naechsterMeilenstein(knoten, rang);
    if (ziel && ziel.rateDorthin) {
      sag("  Naechste Probe: bis Rang " + zahl(ziel.rang) + " (" + ziel.inH.toFixed(1)
        + " h) lief die Referenz mit " + zahl(Math.round(ziel.rateDorthin)) + " Rang/h."
        + " Bleibt die Rate beim naechsten Besuch deutlich darunter, ist DAS ein Befund.");
    }
  } else if (rate && rate > 0) {
    etaSpiel = restNetto / rate;
    sag("Rest: " + zahl(restNetto) + " Rang netto (nach Abzug der " + zahl(Math.round(unterwegs))
      + ", die aus den Black Ops selbst kommen).");
    sag("ETA: " + dauer(etaSpiel) + " reine Spielzeit - LINEAR fortgeschrieben.");
    sag("  Achtung: fuer BitNode " + knoten + " gibt es keine Referenzkurve aus einem"
      + " frueheren Lauf. Die Rangrate waechst im Lauf stark; diese Zahl ist eine"
      + " obere Schranke, kein Termin.");
    bericht.etaSpielstunden = etaSpiel;
    bericht.etaQuelle = "linear";
  }

  if (etaSpiel !== null) {
    if (bericht.gespieltAnteil) {
      sag("  Bei " + (bericht.gespieltAnteil * 100).toFixed(0)
        + " % gespielter Zeit sind das rund " + dauer(etaSpiel / bericht.gespieltAnteil)
        + " Kalenderzeit.");
    }

    // Vergleich mit dem vorigen Check-in: steigt die ETA, laeuft etwas falsch.
    const letzteEta = [...punkte].reverse().find((p) =>
      gleicherLauf(p) && Number.isFinite(p.etaSpielstunden));
    if (letzteEta) {
      /**
       * NUR VERGLEICHEN, WAS MIT DERSELBEN METHODE GERECHNET WURDE.
       *
       * Am 04.09.2026 wurde die ETA von linearer Fortschreibung auf die
       * Referenzkurve umgestellt, und beim naechsten Lauf sprang das Urteil auf
       * ZAEH - weil die neue Zahl groesser war als die alte. Der Bot war nicht
       * langsamer geworden, die Rechnung war anders. Ein Methodenwechsel darf
       * keinen Befund erzeugen; sonst misstraut man beim naechsten Mal dem
       * Urteil und nicht der Zahl.
       */
      const gleicheMethode = (letzteEta.etaQuelle || "linear") === (bericht.etaQuelle || "linear");
      const delta = etaSpiel - letzteEta.etaSpielstunden;
      if (!gleicheMethode) {
        sag("Vorlauf-ETA: " + dauer(letzteEta.etaSpielstunden)
          + " - nicht vergleichbar, sie stammt aus einer anderen Rechenart ("
          + (letzteEta.etaQuelle || "linear") + " gegen " + (bericht.etaQuelle || "linear")
          + "). Der Vergleich beginnt beim naechsten Besuch neu.");
      } else {
        sag("Vorlauf-ETA: " + dauer(letzteEta.etaSpielstunden)
          + (delta > 0 ? "  (+" + dauer(delta) + " - die Strecke ist LAENGER geworden)"
            : "  (" + dauer(Math.abs(delta)) + " kuerzer)"));
        // Erst eine deutliche Verlaengerung ist ein Befund. Die Referenzkurve
        // hat Stuetzpunkte in unterschiedlichem Abstand; kleine Sprunge sind
        // Interpolation, kein Fortschrittsverlust.
        //
        // KURZE FENSTER (28.10.2026): Seit /bb stuendlich laeuft, misst die
        // lineare Rate nur eine Stunde. Raid bei Chance 0,31 laeuft rund
        // 37-mal je Stunde, die Erfolge streuen um +-25 % (Binomial, sd 2,8
        // bei 11) - 471 gegen 396 Rang/h war Zufall, kein Befund (Stadt- und
        // Stufenwahl am 28.10. 11:40 aus dem Spielstand nachgerechnet: beide
        // richtig). Erst ab 3 h Fenster liegt die Streuung unter der
        // 15-%-Schwelle. Bei der Referenzkurve gilt das nicht, sie rechnet
        // nicht mit der Fensterrate. Bei kurzem Fenster wird deshalb ueber
        // den juengsten Punkt gemessen, der mindestens 3 h zurueckliegt, und
        // dessen ETA verglichen - abschalten waere blind, nicht ruhig.
        // Skeptiker 28.10. (zweite Runde): auch mit 3-h-Fenstern traegt der
        // Besuch-zu-Besuch-Vergleich den Bias der damaligen ETA und ueberlappt
        // zu 2/3. Linear wird deshalb IMMER mit zwei getrennten 3-h-Raten
        // verglichen; der Vergleich der gespeicherten ETAs bleibt nur fuer die
        // Referenzkurve.
        const linear = (bericht.etaQuelle || "linear") === "linear";
        if (!linear) {
          if (delta > Math.max(2, letzteEta.etaSpielstunden * 0.15)) urteil = "ZAEH";
        } else {
          // Skeptiker 28.10.: NICHT gegen die gespeicherte ETA des alten
          // Punkts vergleichen - die stammt selbst aus einer 1-h-Rate (Rauschen
          // nur verlagert) und aus dem damaligen Rest (Bias -hAlt). Stattdessen
          // zwei Raten ueber je >= 3 h, beide auf den HEUTIGEN Rest bezogen.
          const gut = (p) => gleicherLauf(p) && Number.isFinite(p.rang) && Number.isFinite(p.spielzeit)
            && !(p.sleeveRueckstandS > 1800);
          const alt = [...punkte].reverse().find((p) => gut(p) && p.rang <= rang
            && spielzeit - p.spielzeit >= ZAEH_FENSTER_MS);
          const alt2 = alt && [...punkte].reverse().find((p) => gut(p) && p.rang <= alt.rang
            && alt.spielzeit - p.spielzeit >= ZAEH_FENSTER_MS);
          const hNeu = alt ? (spielzeit - alt.spielzeit) / 3600000 : 0;
          const hVor = alt2 ? (alt.spielzeit - alt2.spielzeit) / 3600000 : 0;
          const rateNeu = hNeu > 0 ? (rang - alt.rang) / hNeu : 0;
          const rateVor = hVor > 0 ? (alt.rang - alt2.rang) / hVor : 0;
          if (!(rateNeu > 0) || !(rateVor > 0)) {
            sag("  ZAEH wird erst"
              + " gewertet, wenn zwei Abschnitte von je " + (ZAEH_FENSTER_MS / 3600000)
              + " h vorliegen - die Stundenrate streut zu stark.");
          } else {
            const etaNeu = restNetto / rateNeu, etaVor = restNetto / rateVor;
            sag("  Ueber " + dauer(hNeu) + ": " + zahl(rateNeu) + " Rang/h, davor (" + dauer(hVor)
              + ") " + zahl(rateVor) + " Rang/h - die Stundenrate streut zu stark fuer ein Urteil.");
            bericht.zaehFensterH = hNeu;
            if (etaNeu - etaVor > Math.max(2, etaVor * 0.15)) urteil = "ZAEH";
          }
        }
        bericht.etaDelta = delta;
      }
    }
  }

  const rateKurz = vorherKurz && Number.isFinite(spielzeit) && !(sleeveRueckstandS > 1800) && spielzeit > vorherKurz.spielzeit
    ? (rang - vorherKurz.rang) / std(spielzeit - vorherKurz.spielzeit) : null;
  if ((rate !== null && rate <= 0) || (rateKurz !== null && rateKurz <= 0)) {
    sag("Der Rang steht seit " + dauer(std(spielzeit - vorherKurz.spielzeit)) + " still - hier stimmt etwas nicht.");
    urteil = "STEHT";
  }
  if (bericht.ausgangFehlt) urteil = "AUSGANG FEHLT";
  if (bericht.hilfe) urteil = "HILFE";

  // --- 5. Was der Bot gerade tut -------------------------------------------
  if (bladeGut && bladeGut.aktion) {
    // `chance` in blade.json ist die UNTERGRENZE der geschaetzten Chance der
    // laufenden Aktion (blade.js meldeLage(..., s.min)) - bei unsicherer
    // Bevoelkerungsschaetzung weit unter der wahren Chance. Deshalb "ab".
    // Die naechste Black Op steht getrennt dabei (boChancen, exakt gerechnet).
    const bo = bladeGut.naechsteBlackOp;
    const boChance = bo && bladeGut.boChancen ? bladeGut.boChancen[bo] : null;
    const boTeil = Number.isFinite(boChance)
      ? "; naechste Black Op " + bo + " " + (boChance * 100).toFixed(1) + " %" : "";
    sag("Aktion: " + bladeGut.aktion + " (Chance ab " + ((bladeGut.chance ?? 0) * 100).toFixed(1)
      + " %, Ausdauer " + (bladeGut.ausdauer ?? "?") + ", Chaos " + (bladeGut.chaos ?? 0).toFixed(1)
      + boTeil + ")");
  }
  if (netz) sag("Netz: " + (netz.gerootet ?? "?") + "/" + (netz.netz ?? "?")
    + " gerootet, Runde " + (netz.runde ?? "?") + ".");

  // --- 5b. Das Betriebsbild (Auftrag 11) -----------------------------------
  //
  // Der Auftrag nennt fuenf Quellen, die hier gelesen werden sollen:
  // kpi.json, penalties.json, bridge-heartbeat.json, bridge-alarm.json und das
  // Alter der letzten Sicherung, dazu die Instanz. Sie standen bis zum
  // 04.09.2026 nicht drin - ein Check-in, das den Fortschritt meldet und die
  // Aufsicht verschweigt, meldet die haelfte.
  //
  // Gedruckt wird nur, was etwas zu sagen hat. Eine Zeile "keine Strafen" in
  // jedem Aufruf stumpft ab; eine Zeile, die nur bei Strafen erscheint, wird
  // gelesen.
  {
    const kpi = await holeJson("data/kpi.json");
    const strafen = await holeJson("data/penalties.json");
    const wd = await holeJson("data/watchdog.json");

    // TAB VERDECKT IST ALLEIN KEIN BEFUND (23.10.2026). Der Tonanker
    // wakelock.js haelt den verdeckten Tab ungedrosselt; gemessen am 22. und
    // 23.10. bei verdecktem Tab 6 Motorrunden je Minute, also volle Fahrt.
    // Die nackte Zeile "Tab verdeckt" hat trotzdem zur Empfehlung "Tab in
    // den Vordergrund" gefuehrt. Jetzt steht dabei, ob der Anker laeuft -
    // nur wenn nicht, ist das Verdecken ein Problem.
    let anchorPart = "";
    if (wd && wd.sichtbar === false) {
      const raw = await hole("data/wakelock.txt");
      const [ms, state] = String(raw || "").split("|");
      const ageMin = (Date.now() - Number(ms)) / 60000;
      // Nach einem Zustandswechsel steht fuer eine Minute Klartext in der
      // Datei statt "ms|zustand|rate" (wakelock.js sag()) - dann den Text
      // zeigen, nicht falsch "gedrosselt" melden.
      if (raw && !Number.isFinite(Number(ms))) anchorPart = " (Tonanker meldet: " + String(raw).trim().slice(0, 80) + ")";
      else anchorPart = (state === "running" && ageMin >= 0 && ageMin < 5)
        ? " (Tonanker laeuft, also ungedrosselt - kein Befund)"
        : " OHNE Tonanker (" + (raw ? (state || "?") + ", " + Math.round(ageMin) + " min alt" : "wakelock.txt fehlt")
          + ") - der Tab wird gedrosselt, wakelock.js neu starten";
    }

    if (wd && wd.modus) {
      // Der Modus gehoert immer hin: eine Leiter im Beobachtungsmodus meldet
      // dieselben Befunde und handelt nicht. Wer das verwechselt, haelt einen
      // stehenden Bot fuer bewacht.
      sag("Waechter: " + wd.modus
        + (wd.modus === "observe" ? " (beobachtet nur - er greift NICHT ein)" : " (scharf)")
        + (Number.isFinite(wd.okRound) ? ", " + zahl(wd.okRound) + " Runden" : "")
        + (wd.sichtbar === false ? ", Tab verdeckt" + anchorPart : ""));
    }

    // Strafen der letzten 24 Stunden, nach Sprosse. Sprossen ab 3 sind laut
    // Architektur "jede ist ein Befund" - sie werden einzeln genannt.
    // Entwarnungen (stood-down) sind keine Strafen (30.10.2026), siehe
    // tools/lib/strafzeile.js.
    if (strafen) for (const zeile of penaltyLines(strafen.eintraege, Date.now())) sag(zeile);

    // WAS SEIT UEBER EINER STUNDE FEHLT (22.09.2026, Skeptiker Runde 2, H3).
    // Der Waechter straft Werkzeuge, die nirgends laufen, nicht mehr - er
    // fuehrt sie aber in data/fehlend.json. Hier wird daraus eine Zeile,
    // sonst waere ein Werkzeug, das nie startet, aus jeder Sicht verschwunden.
    {
      const fehlt = await holeJson("data/fehlend.json");
      if (fehlt && typeof fehlt === "object") {
        const lang = Object.entries(fehlt)
          .filter(([, seit]) => Number.isFinite(seit) && Date.now() - seit > 3600000)
          .map(([name, seit]) => name + " seit " + Math.round((Date.now() - seit) / 60000) + " min");
        if (lang.length) sag("FEHLT: " + lang.join(", ") + " (laeuft nirgends - Speicher? Bibliothek?)");
      }
      // Das Gym-Fenster (Skeptiker Runde 2, M1): der Rang steht dort
      // planmaessig, S2 misst die Erfahrung. Ab drei Stunden ist es trotzdem
      // eine Zeile wert.
      const bl = await holeJson("data/blade.json");
      if (bl && Number.isFinite(bl.gymSeit) && Date.now() - bl.gymSeit > 3 * 3600000) {
        sag("GYM-FENSTER: blade.js steht seit " + ((Date.now() - bl.gymSeit) / 3600000).toFixed(1)
          + " h im Gym (nichts ueber Schwelle) - kein Rang in dieser Zeit.");
      }
      // DIE GANG (03.10.2026, Skeptiker-Hinweis "kein /bb-Leser fuer gang.json").
      // Eine Zeile, oder keine, wenn gang.js nie lief (keine Datei). Die Zeile
      // selbst baut tools/lib/gangzeile.js - rein, damit test-gang.js sie prueft.
      const gangTel = gangImKnoten(await holeJson("data/gang.json"), netz && netz.nodeReset);
      const gangText = gangZeile(gangTel, Date.now());
      if (gangText) {
        sag(gangText);
        bericht.gang = gangText;
      }
      // Befunde des Geldmodus (P2d, B1): faellt der Rufbedarf laenger als 30 min aus,
      // bleibt die Gang still auf Terrorism - ohne diese Zeile sieht das aus wie
      // "Ruf noch unter Bedarf".
      const gangFunde = gangBefunde(gangTel, Date.now());
      for (const f of gangFunde) sag(f);
      if (gangFunde.length) bericht.gangBefunde = gangFunde;
    }

    // Die drei Autonomie-Kennzahlen, sobald sie einen Wert haben. Sie sind
    // seit dem 04.09. ueberhaupt erst messbar - vorher schrieb niemand die
    // Ereignisse, aus denen sie sich rechnen.
    if (kpi) {
      const teile = [];
      if (Number.isFinite(kpi.jump_latency_min)) teile.push("Sprung " + kpi.jump_latency_min.toFixed(1) + " min");
      if (Number.isFinite(kpi.boot_latency_min)) teile.push("Anlauf " + kpi.boot_latency_min.toFixed(1) + " min");
      if (Number.isFinite(kpi.ladder_rungs_ge3_per_week)) teile.push("Sprossen ab 3 diese Woche: " + kpi.ladder_rungs_ge3_per_week);
      if (Number.isFinite(kpi.idle_ram_pct)) teile.push("brach " + kpi.idle_ram_pct.toFixed(0) + " %");
      if (teile.length) sag("Autonomie: " + teile.join(", "));
      if (kpi.exhausted) {
        sag("ERSCHOEPFT: " + kpi.exhausted.signal + " auf Sprosse "
          + kpi.exhausted.lastRung + " - die Leiter hat nichts mehr uebrig.");
      }

      // DIE VIER ZAHLEN MIT SOLL 0 (Skeptiker Runde 5, W2).
      //
      // Sie haben seit dem 04.09.2026 Schreiber - und hatten zunaechst keinen
      // Leser. Ein Befund, den niemand abholt, ist genauso stumm wie einer,
      // den niemand schreibt; er liegt nur eine Ebene tiefer.
      //
      // Gedruckt wird nur, was NICHT null ist. Eine Zeile "0 Fehlstrafen" in
      // jedem Aufruf stumpft ab.
      const soll0 = [];
      if (kpi.false_penalty_count > 0) soll0.push(kpi.false_penalty_count + " Fehlstrafen");
      if (kpi.false_kill_count > 0) {
        soll0.push(kpi.false_kill_count + " FEHLKILLS (eine andere Uhr hielt das"
          + " Werkzeug fuer frisch)");
      }
      if (kpi.contracts_silent_rounds >= 3) {
        soll0.push("Vertragskette stumm seit " + kpi.contracts_silent_rounds
          + " Durchlaeufen - eine Gegenprobe in lib/loeser.js ist zu streng");
      }
      if (kpi.negative_balance_min > 0) soll0.push(kpi.negative_balance_min + " min Konto negativ");
      if (kpi.queued_augs_at_jump > 0) {
        const gehalten = Number.isFinite(kpi.queued_augs_held) ? kpi.queued_augs_held : 0;
        const echt = kpi.queued_augs_at_jump - gehalten;
        if (echt > 0) soll0.push(echt + " gekaufte Augs beim Sprung verfallen");
        if (gehalten > 0) {
          sag("Hinweis: " + gehalten + " gekaufte Augs verfielen beim Sprung - bewusst"
            + " gehalten (Wiederaufbau-Frist im Kampfknoten), kein Befund.");
        }
      }
      if (soll0.length) sag("BEFUNDE (Soll 0): " + soll0.join("; "));
    }

    // Die Bruecke und die Sicherungen. Beides liest sich am besten aus ihrem
    // eigenen Zustand, nicht aus dem Spiel - deshalb ueber /api/state.
    try {
      const { line, state: st } = await bridgeLine();
      sag(line);

      // MANUAL_ACTIONS - die einzige Abnahmezahl, die AUSSERHALB des Spiels
      // entsteht. Der Kern kann sie nicht kennen: fuer ihn sieht ein Hot-Swap
      // aus wie eine Datei, die schon immer so war. Die Bruecke fuehrt Buch.
      try {
        const buchPfad = path.join(ROOT, st.instance === "TEST" ? "pruefstand" : ".",
          "data", "manual-actions.json");
        if (fs.existsSync(buchPfad)) {
          const buch = JSON.parse(fs.readFileSync(buchPfad, "utf8"));
          const seit = Date.now() - 12 * 3600000;
          const jung = (buch.eintraege || []).filter((e) => Number(e.wall) >= seit);
          if (jung.length) {
            const letzte = jung[jung.length - 1];
            sag("Eingriffe (12 h): " + jung.length + " - zuletzt " + letzte.art
              + " " + letzte.was + " um "
              + new Date(Number(letzte.wall)).toLocaleTimeString("de-DE"));
            sag("  Stufe B verlangt 12 h mit NULL Eingriffen - die Uhr laeuft"
              + " seit dem letzten neu.");
          }
        }
      } catch { /* kein Buch - dann gab es keinen Eingriff seit dem Start */ }
    } catch { /* die Bruecke antwortet nicht - das steht schon oben */ }

    // Neustartschleife gestoppt und offene Alarme der Bruecke (Skeptiker
    // 14.11.2026): beides stand nur in Dateien, die niemand las. Reine Anzeige,
    // das JSON-Schema bleibt unberuehrt (nur zusaetzliche Textzeilen).
    try {
      const stopp = path.join(ROOT, "data", "bridge-start-gestoppt.txt");
      if (fs.existsSync(stopp)) {
        const erste = fs.readFileSync(stopp, "utf8").split(/\r?\n/).find((z) => z.trim()) || "";
        sag("BRUECKE AUS (Neustartschleife gestoppt): " + erste.trim() + " - Details: data/bridge-start-gestoppt.txt");
      }
    } catch { /* keine Datei, keine Zeile */ }
    try {
      const al = path.join(ROOT, "data", "alarme.json");
      if (fs.existsSync(al)) {
        const offen = (JSON.parse(fs.readFileSync(al, "utf8")).alarme || []).filter((a) => a && a.status === "offen");
        if (offen.length) {
          sag("Offene Bruecken-Alarme: " + offen.length + " - "
            + offen.slice(0, 4).map((a) => a.titel + (a.klasse === "schutz" ? " [Schutz]" : "")).join("; ")
            + (offen.length > 4 ? "; ..." : ""));
        }
      }
    } catch { /* Alarmliste unlesbar - die Bruecke meldet das selbst */ }
  }

  // --- 5c. Die Torrunde im Kampfknoten mit Gang (P1 / AUG-4) ----------------
  //
  // Skeptiker-Auflage 1 (03.10.2026): bn4rep.js zaehlt die Fehler der
  // Torrunde und schreibt ihren Modus nach data/bn4rep.json -> torRunde, und
  // bis hierher las das niemand. Wirft der Block in jeder Runde, faellt
  // bn4rep.js still auf die alte Kaufschleife zurueck, die trotz Einbausperre
  // alles Verdiente kauft - P1 waere aus, ohne dass es jemand sieht. Dieser
  // Abschnitt macht daraus Zeilen und BEFUNDE (mode error, gangErrors,
  // buyFailures, planDrift). Ohne Gang gibt es nichts zu sagen. Die Zaehler
  // werden mit dem letzten Besuch im selben Lauf verglichen ("+n seit ...").
  {
    const bn4repTele = await holeJson("data/bn4rep.json");
    const vorherPunkt = [...punkte].reverse().find((p) =>
      p && p.torRunde && p.knoten === knoten && p.lauf === laufJetzt);
    const gate = gateRoundStatus({
      tele: bn4repTele, blade, nowMs: Date.now(), before: vorherPunkt ? vorherPunkt.torRunde : null,
      gang: gangImKnoten(await holeJson("data/gang.json"), netz && netz.nodeReset),
    });
    for (const z of gate.lines) sag(z);
    for (const f of gate.findings) sag(f);
    bericht.torRunde = gate.data;
    bericht.torRundeBefunde = gate.findings;
  }

  // --- 6. Die Schlusszeile: wann ist der Knoten fertig? --------------------
  //
  // Eric am 31.08.2026: "am Ende vom /bb soll die aktuelle Schaetzung kommen,
  // wann der BN fertig sein wird." Sie steht deshalb IMMER da, auch wenn das
  // Fenster fuer eine frische Rate nicht reicht - dann eben mit der letzten
  // bekannten Rate und einem ausdruecklichen Vermerk. Eine fehlende Zeile
  // waere keine ehrlichere Antwort, sondern nur eine unbequemere.
  sag("");
  sag(fertigZeile());

  sag("URTEIL: " + urteil);
  return ausgeben(zeilen, { ...bericht, urteil });

  function fertigZeile() {
    /**
     * DIESE ZEILE IST DIE EINE ZAHL, DIE ERIC LIEST.
     *
     * Bis zum 04.09.2026 rechnete sie `restNetto / rate` und meldete fuer
     * BitNode 10 den 06.11. - 428 Tage entfernt, waehrend der vorige Lauf
     * desselben Knotens ab derselben Rangstelle noch 28 bis 50 Stunden
     * brauchte. Eine Planung auf dieser Grundlage waere um Faktor 200 falsch
     * gewesen, und das Urteil daneben lautete "AUF KURS".
     *
     * Die Referenzkurve hat Vorrang. Nur wenn es fuer den Knoten keine gibt,
     * wird linear gerechnet - und dann steht das ausdruecklich dabei.
     */
    let etaSpiel = null;
    let herkunft;
    let spanne = null;

    if (kurve) {
      etaSpiel = kurve.restH;
      spanne = kurve;
      herkunft = "aus dem eigenen vorigen Lauf dieses Knotens";
    } else {
      // Die Rate: frisch gemessen, sonst die letzte bekannte aus diesem
      // Knotenlauf.
      let r = rate;
      herkunft = "linear fortgeschrieben, gemessen ueber die letzten " + dauer(std(bericht.rateFensterMs || 0));
      if (!r || r <= 0) {
        const alt = [...punkte].reverse().find((p) =>
          gleicherLauf(p) && Number.isFinite(p.rate) && p.rate > 0);
        if (alt) {
          r = alt.rate;
          herkunft = "linear fortgeschrieben mit der Rate vom "
            + new Date(alt.ts).toLocaleDateString("de-DE");
        }
      }
      if (!r || r <= 0) {
        return "FERTIG VORAUSSICHTLICH: noch nicht schaetzbar - es fehlt eine"
          + " Rangrate. Beim naechsten Besuch (mindestens "
          + (MIN_FENSTER_MS / 60000) + " min Spielzeit spaeter) steht sie hier.";
      }
      etaSpiel = restNetto / r;
    }

    if (!Number.isFinite(etaSpiel)) {
      return "FERTIG VORAUSSICHTLICH: noch nicht schaetzbar - der Restweg ist"
        + " gerade nicht bezifferbar.";
    }
    // Rang unter dem Kurvenanfang: die Zahl ist eine Untergrenze (12.10.2026).
    const untergrenze = spanne && spanne.vorKurve
      ? " FRUEHESTENS - die Referenz beginnt erst bei Rang " + zahl(spanne.vorKurve)
        + ", die Zeit bis dorthin fehlt."
      : "";
    // Vom Spielstunden-Bedarf auf ein Kalenderdatum: wie viel des Tages wird
    // tatsaechlich gespielt? Frisch gemessen, sonst der letzte bekannte Wert.
    let anteil = bericht.gespieltAnteil;
    let anteilHerkunft = "aus diesem Besuch";
    if (!(anteil > 0)) {
      const alt = [...punkte].reverse().find((p) =>
        gleicherLauf(p) && Number.isFinite(p.gespieltAnteil) && p.gespieltAnteil > 0);
      if (alt) { anteil = alt.gespieltAnteil; anteilHerkunft = "aus einem frueheren Besuch"; }
    }
    if (!(anteil > 0)) {
      return "FERTIG VORAUSSICHTLICH: " + (untergrenze ? "fruehestens " : "") + "noch " + dauer(etaSpiel) + " reine Spielzeit"
        + " (" + herkunft + "." + untergrenze + "). Wann das im Kalender liegt, haengt daran, wie viel"
        + " du spielst - dafuer fehlt noch ein Vergleichswert.";
    }

    const etaEcht = etaSpiel / anteil;
    const ziel = new Date(Date.now() + etaEcht * 3600000);
    const wann = ziel.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit" })
      + ", " + ziel.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    bericht.fertigAm = ziel.toISOString();
    bericht.fertigInKalenderstunden = etaEcht;

    // Die Spanne wird mitgenannt, nicht weggerundet. Zwischen dem letzten
    // Messpunkt unter der Schwelle und dem ersten darueber liegen im
    // Referenzlauf 22 Stunden, in denen niemand gemessen hat. Eine Klammer,
    // die das zugibt, ist ehrlicher als ein Termin, der es verschweigt.
    const spannenText = spanne
      ? (spanne.luecke
          ? " Der Rang liegt in einer Messluecke des Referenzlaufs - die Zahl ist dort interpoliert."
          : " Frueheste Schwelle nach " + dauer(spanne.bisSchwelleFruehestensH) + ".")
      : "";

    return "FERTIG VORAUSSICHTLICH: " + (untergrenze ? "fruehestens " : "") + wann + " (noch " + dauer(etaSpiel)
      + " Spielzeit; bei " + (anteil * 100).toFixed(0) + " % gespielter Zeit "
      + anteilHerkunft + " sind das " + dauer(etaEcht) + " Kalenderzeit."
      + spannenText + untergrenze + " " + herkunft + ".)";
  }

  function ausgeben(z, b) {
    // B07: Einbau faellig/steht samt Sperrgrund. Nur Anzeige; Fehler hier
    // duerfen den Bericht nie kippen (die Bruecke ruft das mit --json).
    if (einbauDaten && b.urteil !== "BLIND" && b.urteil !== "SPIEL ZU" && b.urteil !== "KALTSTART") {
      try {
        // Offline-Fenster aus dem Brueckenprotokoll: "faellig seit" zaehlt nur Online-Zeit.
        let offline = null;
        try { offline = offlineFenster(fs.readFileSync(path.join(ROOT, "data", "bridge.log"), "utf8")); } catch { offline = null; }
        const el = einbauLage({ ...einbauDaten, knoten, jetztMs: Date.now(), punkte, offline });
        const neu = [...el.zeilen];
        if (knoten === 8) neu.push(bn8Zeile(einbauDaten.boerse, einbauDaten.casino));
        let pos = z.findIndex((t) => String(t).startsWith("FERTIG VORAUSSICHTLICH"));
        if (pos < 0) pos = z.map((t) => String(t).startsWith("URTEIL:")).lastIndexOf(true);
        if (pos < 0) pos = z.length;
        z.splice(pos, 0, ...neu);
        b = { ...b, einbau: {
          zustand: el.zustand, wartend: el.wartend, grund: el.grund,
          sperre: el.sperre ? { gilt: el.sperre.gilt, bis: el.sperre.bis, grund: el.sperre.grund } : null,
          faelligSeitMs: el.faelligSeitMs,
        } };
      } catch { /* Anzeige faellt aus, der Bericht bleibt */ }
    }
    if (standSchreiben && b.urteil !== "BLIND" && b.urteil !== "SPIEL ZU" && b.urteil !== "KALTSTART") {
      punkte.push({
        ts: Date.now(), knoten: b.knoten, lauf: laufJetzt, rang: b.rang,
        spielzeit: Number.isFinite(spielzeit) ? spielzeit : null,
        etaSpielstunden: b.etaSpielstunden ?? null, urteil: b.urteil,
        // Rate und Spielanteil gehoeren mit in den Stand: Kommt Eric zweimal
        // kurz hintereinander, reicht das Fenster nicht fuer eine neue Rate -
        // dann rechnet die Schlusszeile mit der letzten bekannten weiter,
        // statt gar nichts zu sagen.
        rate: b.rate ?? null, sleeveRueckstandS: b.sleeveRueckstandS ?? null, gespieltAnteil: b.gespieltAnteil ?? null,
        etaQuelle: b.etaQuelle ?? null,
        traegerName: b.traegerName ?? null, traegerWert: b.traegerWert ?? null,
        // Zaehler der Torrunde (gateRoundStatus): der naechste Besuch zeigt,
        // was seitdem NEU hinzukam und was nur noch alt im Zaehler steht.
        torRunde: b.torRunde ?? null,
        // B07: Zustand der Einbau-Lage; der naechste Besuch erkennt daran, wie
        // lange "faellig" schon steht.
        einbau: b.einbau ? b.einbau.zustand : null,
      });
      // Nur die letzten 50 behalten - laenger zurueck braucht niemand.
      try {
        fs.writeFileSync(STAND_DATEI,
          JSON.stringify({ punkte: punkte.slice(-50) }, null, 1));
      } catch { /* nicht schreibbar - der Bericht gilt trotzdem */ }
    }
    // Der Klartext gehoert ins JSON (29.10.2026): das Dashboard zeigt den
    // Check-in-Bericht wortgleich, statt ihn nachzubauen.
    if (alsJson) console.log(JSON.stringify({ ...b, zeilen: z }, null, 1));
    else console.log(z.join("\n"));
    process.exitCode = ["AUF KURS", "ANLAUF", "HACKINGWEG", "SPRINGT"].includes(b.urteil) ? 0 : 1;
  }
}

// Lauf-Vergleich fuers Dashboard bei jedem Besuch auffrischen (14.11.2026).
try { fs.writeFileSync(path.join(ROOT, "dashboard", "laufvergleich.json"), JSON.stringify(baueVergleich(ROOT), null, 1)); } catch { /* Anzeige, nie Bericht */ }
main();
