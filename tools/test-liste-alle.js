/**
 * liste.js --erledigen --alle: alle Punkte mit EXAKT gleichem Titel gehen ins
 * Archiv (23.12.2026). Anlass: doppelt eingetragene Alarme liessen --erledigen
 * mit "passt auf mehrere Punkte" abbrechen - die Kopien stauten sich (125
 * Eintraege mit 5 Titeln). Gegen den alten Stand ROT.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const quelle = process.argv[2] || path.join(HIER, "liste.js");
const w = fs.mkdtempSync(path.join(os.tmpdir(), "liste-"));
fs.mkdirSync(path.join(w, "tools"));
fs.mkdirSync(path.join(w, "nodes"));
fs.copyFileSync(quelle, path.join(w, "tools", "liste.js"));
fs.writeFileSync(path.join(w, "package.json"), '{"type":"module"}');
const baustellen = path.join(w, "nodes", "BAUSTELLEN.md");
const erledigt = path.join(w, "nodes", "ERLEDIGT.md");
fs.writeFileSync(baustellen, ["Kopf", "---", "## Sofort", "", "### Alarm A", "", "erste", "",
  "### Alarm A, Handnotiz", "", "bleibt", "", "### Alarm A\r", "", "zweite", "",
  "## Offen", "", "### Alarm A", "", "offen bleibt", ""].join("\n"));
fs.writeFileSync(erledigt, "Kopf\n---\n");
// So ruft die Bruecke: mit --datei als zusaetzlichem Archivtext.
const notiz = path.join(w, "notiz.md");
fs.writeFileSync(notiz, "### Alarm A\n\nAlarm beendet durch Messung\n");

let rot = 0;
const pruefe = (was, ok) => { console.log((ok ? "  ok    " : "  ROT   ") + was); if (!ok) rot++; };
try {
  execFileSync("node", [path.join(w, "tools", "liste.js"), "--erledigen", "Alarm A",
    "--abschnitt", "sofort", "--alle", "--datei", notiz], { encoding: "utf8", stdio: "pipe" });
} catch { /* der alte Stand wirft hier */ }
const b = fs.readFileSync(baustellen, "utf8");
const a = fs.readFileSync(erledigt, "utf8");
pruefe("beide Kopien aus Sofort entfernt", !b.includes("erste") && !b.includes("zweite"));
pruefe("beide Kopien stehen im Archiv", a.includes("erste") && a.includes("zweite"));
pruefe("der Text aus --datei steht im Archiv", a.includes("Alarm beendet durch Messung"));
pruefe("laengerer Titel bleibt (nur exakte Gleichheit)", b.includes("Handnotiz") && b.includes("bleibt"));
pruefe("Abschnitt Offen unberuehrt", b.includes("offen bleibt"));
fs.rmSync(w, { recursive: true, force: true });
console.log(rot ? "ROT: " + rot : "alles gruen");
process.exit(rot ? 1 : 0);
