/**
 * Der Registry-Leser - EIN Ort fuer "was laeuft wo, unter welchen Bedingungen".
 *
 * ===========================================================================
 * WAS ER ERSETZT
 * ===========================================================================
 *
 * Heute stehen dieselben Angaben an zwei Stellen in `bn4net.js`: die
 * `WERKZEUGE`-Liste (was gestartet wird) und die `TELEMETRIE`-Tabelle (was
 * ueberwacht wird). Beide sind von Hand gepflegt, beide muessen zusammenpassen,
 * und niemand merkt es, wenn sie es nicht tun - ein Werkzeug ohne
 * Telemetrieeintrag laeuft unbeaufsichtigt, ein Telemetrieeintrag ohne
 * Werkzeug meldet ewig "veraltet".
 *
 * ===========================================================================
 * DER ROLLEN-RIEGEL (ARCHITEKTUR 3.2)
 * ===========================================================================
 *
 * Ohne ihn ist die Registry GEFAEHRLICHER als die heutige Liste.
 *
 * `data/verfahren.txt` enthaelt die Rolle des laufenden Knotens ("V2 10 2").
 * `boot.js` loescht sie beim Neuanlauf absichtlich NICHT (`boot.js:94-99`) -
 * nach einem Knotensprung steht dort also einige Sekunden lang die Rolle des
 * ALTEN Knotens. Wer in diesem Fenster startet, startet das Gewerk des
 * vorigen Laufs.
 *
 * Die heutige Liste macht diesen Fehler auch, aber seltener: sie bewertet
 * weniger Bedingungen. Die Registry bewertet alle Eintraege gleichzeitig und
 * traefe die falsche Wahl gleich mehrfach.
 *
 * Deshalb: die Knotennummer in der Datei wird gegen `getResetInfo().currentNode`
 * gehalten. Passt sie nicht, ist die Rolle UNBEKANNT, und es starten nur
 * Eintraege mit `verfahren: "alle"`. Das ist die vorsichtige Seite - diese
 * Eintraege laufen in jedem Knoten.
 *
 * ===========================================================================
 * KOSTET NICHTS
 * ===========================================================================
 *
 * Dieses Modul ruft keine teure ns-Funktion auf. Alles, was es braucht, gibt
 * der Aufrufer herein: den Zustand aus `getResetInfo()` (den der Kern ohnehin
 * liest) und den Dateiinhalt. Damit ist es auch ohne Spiel testbar.
 */

/** Schemaversion, die dieser Leser versteht. */
export const REG_SCHEMA = 1;

/**
 * KNOTENMARKEN (05.10.2026, Skeptiker zum hacknet.js-Fehlalarm). In diesen
 * Marken steht eine KNOTENNUMMER, kein Zeitstempel: hacknet.js/hashes.js
 * legen data/keine-hacknet.txt, sleeve.js data/keine-sleeves.txt mit dem
 * Knoten, in dem es nichts zu tun gibt. Als `forbidsFile` in der Registry
 * duerfen sie nur sperren, wenn die Nummer zum laufenden Knoten passt - eine
 * liegengebliebene Marke "10" darf in BN9 nicht hacknet.js (Wirt fuer
 * exit.js, einzige Einnahme) still blockieren. boot.js raeumt sie zwar beim
 * Knotenwechsel, aber nur in den ersten 5 Minuten danach.
 */
export const KNOTEN_MARKEN = new Set(["data/keine-hacknet.txt", "data/keine-sleeves.txt"]);

/** Rein: gilt eine Knotenmarke mit diesem Inhalt im Knoten `knoten`? */
export function knotenMarkeGilt(inhalt, knoten) {
  const n = Number(String(inhalt ?? "").trim());
  return Number.isFinite(n) && n > 0 && n === Number(knoten);
}

/**
 * Liest die Rolle aus dem Inhalt von `data/verfahren.txt`.
 *
 * Format: `"<verfahren> <knoten> <stufe>"`, z. B. `"V2 10 2"`.
 *
 * @returns {{verfahren: string, node: number|null, level: number|null}}
 */
export function leseRolle(inhalt) {
  const teile = String(inhalt || "").trim().split(/\s+/);
  const verfahren = teile[0] || "";
  const node = Number.isFinite(Number(teile[1])) && teile[1] !== "" ? Number(teile[1]) : null;
  const level = Number.isFinite(Number(teile[2])) && teile[2] !== "" ? Number(teile[2]) : null;
  return { verfahren, node, level };
}

/**
 * Der Riegel: gilt die Rolle aus der Datei fuer den laufenden Knoten?
 *
 * @param {object} rolle aus leseRolle()
 * @param {number} currentNode aus getResetInfo()
 * @returns {{verfahren: string, gilt: boolean, grund: string}}
 */
export function pruefeRolle(rolle, currentNode) {
  if (!rolle || !rolle.verfahren) {
    return { verfahren: "unbekannt", gilt: false, grund: "verfahren.txt ist leer oder fehlt" };
  }
  if (rolle.node === null) {
    return { verfahren: "unbekannt", gilt: false, grund: "verfahren.txt nennt keinen Knoten" };
  }
  if (rolle.node !== currentNode) {
    return {
      verfahren: "unbekannt",
      gilt: false,
      grund: "verfahren.txt steht auf Knoten " + rolle.node + ", der Lauf ist in " +
        currentNode + " - die Datei stammt noch aus dem vorigen Knoten",
    };
  }
  return { verfahren: rolle.verfahren, gilt: true, grund: "" };
}

/**
 * Gilt ein einzelner Eintrag?
 *
 * @param {object} e Registry-Eintrag
 * @param {object} lage {node, verfahren, phase, dateiDa, features}
 *   - `dateiDa(name)` sagt, ob die Datei auf home liegt
 *   - `features` z. B. {sf9: 1} fuer knotenunabhaengige Freischaltungen
 * @returns {{gilt: boolean, grund: string}}
 */
/**
 * Feature 9 = Hacknet-Server verfuegbar (ARCHITEKTUR E7, `hasHacknetServers`
 * in Hacknet/HacknetHelpers.tsx:34-36): `bitNodeN === 9 || SF9 aktiv`, und
 * nicht per BitNode-Option abgeschaltet.
 *
 * EINE STELLE FUER ALLE DREI LESER (Skeptiker 19.09.2026). Kern, Waechter
 * und strategie-check bauen je eine eigene Lage fuer `auswahl()`. Bis zum
 * 19.09. lieferte keine davon `features`, und hashes.js fiel ueberall durch.
 * Damit das nicht beim naechsten Leser wieder passiert, wird das Merkmal
 * hier aus dem abgeleitet, was die Lage ohnehin hat: `features` (fertig),
 * sonst `node` + `ownedSF` (Map oder Objekt) + `hacknetServerAus`.
 */
export function merkmale(lage) {
  if (lage && lage.features && typeof lage.features === "object") return lage.features;
  const o = lage && lage.ownedSF;
  let sf9 = 0;
  try {
    sf9 = (o && typeof o.get === "function") ? Number(o.get(9) || 0) : Number((o || {})[9] || 0);
  } catch { sf9 = 0; }
  const node = Number(lage && lage.node) || 0;
  const aus = !!(lage && lage.hacknetServerAus);
  const f = { 9: !aus && (node === 9 || sf9 > 0) };
  const go = goMerkmal(node, o, lage && lage.ownedAugs);
  if (go !== null) f.go = go;
  return f;
}

/**
 * IPVGO (Schluessel "go", 20.11.2026): darf src/go.js hier laufen?
 * Dieselbe Regel wie go.js `chooseOpponent` - hier nachgebaut, weil ein
 * Import von go.js die go.*-Kosten in jeden Importeur zoege:
 *   - BN14 immer, BN13 und BN15 mit SF14 (Tetrads, Kampfwerte);
 *   - jeder andere Knoten, sobald The Red Pill EINGEBAUT ist (Gegner
 *     "????????????", Bonus auf den Hacking-Multiplikator - der Hackingweg
 *     sperrt nach der Red Pill jeden Einbau, das Level waechst nur noch
 *     logarithmisch; Begruendung in go.js).
 * null = ohne ownedSF keine Aussage (Lage ohne getResetInfo).
 */
export function goMerkmal(node, ownedSF, ownedAugs) {
  if (ownedSF == null && ownedAugs == null && node !== 14) return null;
  let sf14 = 0;
  try {
    sf14 = (ownedSF && typeof ownedSF.get === "function") ? Number(ownedSF.get(14) || 0) : Number((ownedSF || {})[14] || 0);
  } catch { sf14 = 0; }
  if (node === 14) return true;
  if (node === 13 || node === 15) return sf14 > 0;
  let rp = false;
  try {
    rp = !!ownedAugs && (typeof ownedAugs.has === "function" ? ownedAugs.has("The Red Pill")
      : Object.prototype.hasOwnProperty.call(ownedAugs, "The Red Pill"));
  } catch { rp = false; }
  return rp;
}

/** Dasselbe direkt aus `ns.getResetInfo()` - fuer Kern und Waechter. */
export function merkmaleAusReset(ri) {
  const opt = (ri && ri.bitNodeOptions) || {};
  const f = merkmale({ node: ri && ri.currentNode, ownedSF: ri && ri.ownedSF,
    ownedAugs: ri && ri.ownedAugs, hacknetServerAus: opt.disableHacknetServer === true });
  // SF4-RIEGEL (K09, 14.11.2026): Kern und Waechter bauen ihre Lage aus
  // dieser Funktion - mit dem Schluessel 4 bekommen sie den Riegel, ohne dass
  // ihr Code angefasst wird. Gerechnet wie das Spiel (`canAccessBitNodeFeature(4)`,
  // BitNodeUtils.ts:17-19): BitNode 4 oder Source-File 4 ab Stufe 1.
  // Ohne getResetInfo-Antwort bleibt der Schluessel UNGESETZT (unbestimmt) -
  // `sf4Frei` meldet dann null, und der heutige Pfad gilt.
  if (ri && typeof ri === "object" && (Number(ri.currentNode) === 4 || ri.ownedSF != null)) {
    let sf4 = 0;
    try {
      const o = ri.ownedSF;
      sf4 = (o && typeof o.get === "function") ? Number(o.get(4) || 0) : Number((o || {})[4] || 0);
    } catch { sf4 = 0; }
    f[4] = Number(ri.currentNode) === 4 || sf4 > 0;
  }
  return f;
}

/**
 * Darf diese Lage Singularity-Funktionen benutzen?  true / false / null.
 *
 * DAS SPIEL (`NetscriptHelpers.tsx:388-396`, `checkSingularityAccess`): jede
 * `ns.singularity.*`-Funktion ausser `getOwnedSourceFiles` wirft
 * "This singularity function requires Source-File 4 to run", wenn
 * `canAccessBitNodeFeature(4)` falsch ist - und das ist
 * `bitNodeN === 4 || activeSourceFileLvl(4) > 0` (`BitNodeUtils.ts:17-19`).
 *
 * Reihenfolge der Quellen, die erste bestimmte gewinnt:
 *   1. Knoten 4 - dort immer frei.
 *   2. `lage.features[4]` (Boolean) - so liefern es `merkmaleAusReset` und damit
 *      Kern und Waechter.
 *   3. `lage.ownedSF` (Map oder Objekt) - Stufe >= 1.
 *   4. `lage.sf4` (Zahl) - Stufe >= 1.
 *
 * `null` = die Lage sagt nichts dazu. Dann bleibt es beim heutigen Pfad (die
 * Eintraege gelten): Lauf 1 und jeder Aufrufer, der SF4 nicht kennt, sehen
 * keinen Unterschied. Ein Leser, der Lauf 2 tragen soll, MUSS SF4 melden.
 * `ramBedarf` liest diese Felder NICHT - der Kern rechnet `wartetGb` weiter
 * wie bisher.
 */
export function sf4Frei(lage) {
  if (!lage || typeof lage !== "object") return null;
  if (Number(lage.node) === 4) return true;
  const f = lage.features;
  if (f && typeof f === "object" && typeof f[4] === "boolean") return f[4];
  const o = lage.ownedSF;
  if (o && typeof o === "object") {
    try {
      const s = typeof o.get === "function" ? o.get(4) : o[4];
      return Number(s || 0) >= 1;
    } catch { return false; }
  }
  if (lage.sf4 !== undefined && lage.sf4 !== null && Number.isFinite(Number(lage.sf4))) {
    return Number(lage.sf4) >= 1;
  }
  return null;
}

/**
 * Startlage ("kaltstart") oder Normalbetrieb?  Reine Funktion fuer bn4net.js.
 *
 * Bisher: kaltstart, solange kein Mietrechner da ist UND home <= 64 GB.
 *
 * DIE ZEITGRENZE (12.12.2026, BN9 Lauf 2 gemessen). In BitNode 9 gibt es nie
 * einen Park (CloudServerLimit 0), also hing das Phasenende allein an home.
 * Dort kostet der Ausbau 32->64 rund 50 Mio und 64->128 rund 159 Mio
 * (HomeComputerRamCost 5, PlayerObjectServerMethods.ts:30-40), homegrow.js
 * kauft erst ab dem Dreifachen - zusammen rund 630 Mio. Das Konto stand nach
 * dem Sprung 1,5 h lang zwischen 50 und 80 Mio. Weil bbtrain.js, blade.js,
 * bn4life.js und bn4rep.js nur in "normal" gelten, lief in der ganzen Zeit
 * kein Kampftraining: Kampfwerte 1/1/1/1 nach 90 min, der Bladeburner-Weg
 * (der Traeger des Knotens) stand.
 *
 * Darum endet die Startlage spaetestens `maxMs` nach dem KNOTENWECHSEL. An
 * den Knotenwechsel gekoppelt, nicht an den Einbau: `lastNodeReset` bleibt
 * bei einem Augmentierungs-Einbau stehen, die Phase kippt danach also nicht
 * zurueck (das war Skeptiker-Fund 1 gegen C5 vom 27.09.). Beide Zeiten sind
 * Wanduhr (Date.now bzw. lastNodeReset aus Date.now).
 *
 * Unbekannter Reset-Zeitpunkt: die alte Regel gilt unveraendert.
 */
export const KALTSTART_MAX_MS = 60 * 60000;
export function determinePhase({ parkCount = 0, homeGb = 0, now = NaN,
  lastNodeReset = NaN, homeLimitGb = 64, maxMs = KALTSTART_MAX_MS } = {}) {
  if (parkCount > 0) return "normal";
  if (homeGb > homeLimitGb) return "normal";
  if (Number.isFinite(now) && Number.isFinite(lastNodeReset) && lastNodeReset > 0
      && now - lastNodeReset > maxMs) return "normal";
  return "kaltstart";
}

export function gilt(e, lage) {
  if (!e || !e.name) return { gilt: false, grund: "Eintrag ohne Namen" };

  // Ein noch nicht gebautes Gewerk ist KEIN Haenger (ARCHITEKTUR E6). Es wird
  // uebersprungen, ohne die Strafleiter zu speisen - sonst bestrafte der
  // Waechter den Bot dafuer, dass eine Datei noch nicht geschrieben wurde.
  if (e.unbuilt || e.ramBaseGb === null || e.ramBaseGb === undefined) {
    return { gilt: false, grund: "noch nicht gebaut" };
  }

  // SF4-RIEGEL (K09, 14.11.2026). Ein Singularity-Gewerk wirft ausserhalb von
  // BitNode 4 ohne Source-File 4 beim ersten Aufruf (siehe `sf4Frei`). Lauf 2
  // startet in BN1.1 ohne SF4 - dort darf es gar nicht erst starten. Der
  // Riegel steht VOR der Dateipruefung, damit ein gesperrtes Gewerk nie als
  // "verschwunden" (vanished) im Zaehlwerk landet. Nur `false` sperrt; `null`
  // (Lage ohne SF-Auskunft) und `true` lassen den heutigen Pfad unberuehrt.
  if (e.singularity === true && sf4Frei(lage) === false) {
    return { gilt: false, grund: "SF4 fehlt (kein BitNode 4, keine Source-File 4)" };
  }

  if (typeof lage.dateiDa === "function" && !lage.dateiDa(e.name)) {
    return { gilt: false, grund: "Datei liegt nicht auf home" };
  }

  // Knoten: "alle" oder eine Liste.
  if (Array.isArray(e.knoten)) {
    if (!e.knoten.includes(lage.node)) {
      return { gilt: false, grund: "gilt nur in Knoten " + e.knoten.join("/") };
    }
  } else if (e.knoten !== "alle" && Number(e.knoten) !== lage.node) {
    return { gilt: false, grund: "gilt nur in Knoten " + e.knoten };
  }

  // Verfahren: "alle" laeuft immer - das ist die Seite, auf die der
  // Rollen-Riegel im Zweifel zurueckfaellt.
  if (e.verfahren !== "alle") {
    if (lage.verfahren === "unbekannt") {
      return { gilt: false, grund: "Rolle unbekannt, nur 'alle' laeuft" };
    }
    const erlaubt = Array.isArray(e.verfahren) ? e.verfahren : [e.verfahren];
    if (!erlaubt.includes(lage.verfahren)) {
      return { gilt: false, grund: "gilt nur fuer " + erlaubt.join("/") };
    }
  }

  // Phase: "beide", "kaltstart" oder "normal".
  if (e.phase !== "beide" && e.phase !== lage.phase) {
    return { gilt: false, grund: "gilt nur in Phase " + e.phase };
  }

  // Vorbedingungen an Dateien.
  const p = e.precondition || {};
  if (typeof lage.dateiDa === "function") {
    if (p.requiresFile && !lage.dateiDa(p.requiresFile)) {
      return { gilt: false, grund: "wartet auf " + p.requiresFile };
    }
    if (p.forbidsFile && lage.dateiDa(p.forbidsFile)) {
      return { gilt: false, grund: "blockiert durch " + p.forbidsFile };
    }
  }
  if (p.requiresFeature) {
    const f = merkmale(lage)[p.requiresFeature];
    if (!f) return { gilt: false, grund: "Freischaltung fehlt: " + p.requiresFeature };
  }

  return { gilt: true, grund: "" };
}

/**
 * Alle geltenden Eintraege, nach `priority` sortiert.
 *
 * Die Sortierung ist stabil und aufsteigend: kleinere Zahl = frueher starten.
 * Bei gleicher Prioritaet bleibt die Reihenfolge der Registry erhalten - so
 * laesst sich die heutige Startreihenfolge exakt nachbilden.
 */
export function auswahl(registry, lage) {
  const eintraege = (registry && registry.eintraege) || [];
  const mit = [];
  for (let i = 0; i < eintraege.length; i++) {
    const e = eintraege[i];
    const g = gilt(e, lage);
    if (g.gilt) mit.push({ e, i });
  }
  mit.sort((a, b) => (a.e.priority - b.e.priority) || (a.i - b.i));
  return mit.map((x) => x.e);
}

/**
 * Die Zaehlwerte fuer `kpi.json` (ARCHITEKTUR E6).
 *
 *   gilt      Eintraege, die laufen sollen
 *   running   davon laufend
 *   absent    sollen laufen, tun es nicht
 *   unbuilt   Gewerk noch nicht gebaut - KEIN Fehler
 *   vanished  Datei war da und ist weg
 *   degraded  laufen, aber die Telemetrie ist veraltet
 *   wartetGb  RAM, den ein wartender Eintrag braeuchte
 */
export function zaehlwerk(registry, lage, laeuft, telemetrieFrisch) {
  const z = { gilt: 0, running: 0, absent: 0, unbuilt: 0, vanished: 0, degraded: 0, wartetGb: 0 };
  for (const e of (registry && registry.eintraege) || []) {
    if (e.unbuilt || e.ramBaseGb === null || e.ramBaseGb === undefined) { z.unbuilt++; continue; }
    const g = gilt(e, lage);
    if (!g.gilt) {
      // "Datei liegt nicht auf home" bei einem sonst gueltigen Eintrag heisst:
      // sie ist verschwunden. Das ist etwas anderes als "nie gebaut".
      if (g.grund === "Datei liegt nicht auf home") z.vanished++;
      continue;
    }
    z.gilt++;
    if (typeof laeuft === "function" && laeuft(e)) {
      z.running++;
      if (typeof telemetrieFrisch === "function" && !telemetrieFrisch(e)) z.degraded++;
    } else {
      z.absent++;
      z.wartetGb += ramBedarf(e, lage);
    }
  }
  return z;
}

/**
 * RAM-Bedarf eines Eintrags in der laufenden Umgebung.
 *
 * Die Formel steht in der Registry selbst (`ramFormel`), damit sie nicht an
 * zwei Orten gepflegt wird:
 *
 *     ramBaseGb + ramSingGb * (node === 4 ? 1 : sf4 <= 1 ? 16 : sf4 === 2 ? 4 : 1)
 *
 * Der Faktor kommt aus `RamCostGenerator.ts`: Singularity-Funktionen kosten
 * ausserhalb von BitNode 4 das Sechzehnfache, bis SF4 Stufe 2 (dann 4) und
 * Stufe 3 (dann 1) das abschwaechen.
 */
export function ramBedarf(e, lage) {
  const basis = Number.isFinite(e.ramBaseGb) ? e.ramBaseGb : 0;
  const sing = Number.isFinite(e.ramSingGb) ? e.ramSingGb : 0;
  if (sing === 0) return basis;
  const node = lage.node;
  const sf4 = Number((lage.ownedSF || {})[4] ?? (lage.sf4 ?? 0));
  const faktor = node === 4 ? 1 : (sf4 <= 1 ? 16 : (sf4 === 2 ? 4 : 1));
  return basis + sing * faktor;
}

/**
 * Die Telemetrie-Tabelle, wie sie der Kern heute von Hand fuehrt:
 * [name, telemetryFile, freshnessMs].
 *
 * Sie wird aus denselben Eintraegen gebildet wie die Startliste - damit kann
 * ein Werkzeug nicht mehr laufen, ohne ueberwacht zu werden.
 */
export function telemetrieTabelle(registry, lage) {
  return auswahl(registry, lage)
    .filter((e) => e.telemetryFile)
    .map((e) => [e.name, e.telemetryFile, e.freshnessMs || 600000]);
}

/** Laedt die Registry aus einem Dateiinhalt. Unlesbares ergibt eine leere. */
export function laden(roh) {
  if (!roh) return { schema: REG_SCHEMA, eintraege: [], fehler: "registry.json fehlt" };
  let r;
  try {
    r = typeof roh === "string" ? JSON.parse(roh) : roh;
  } catch (e) {
    return { schema: REG_SCHEMA, eintraege: [], fehler: "registry.json unlesbar: " + e.message };
  }
  if (!r || !Array.isArray(r.eintraege)) {
    return { schema: REG_SCHEMA, eintraege: [], fehler: "registry.json ohne Eintraege" };
  }
  // Eine neuere Registry wird NICHT stillschweigend halb verstanden.
  if (Number.isFinite(r.schema) && r.schema > REG_SCHEMA) {
    return { ...r, fehler: "registry.json hat Schema " + r.schema +
      ", dieser Leser kennt nur " + REG_SCHEMA };
  }
  return r;
}

/**
 * DER VERDRAENGER (30.10.2026, BN13.2 nach dem Einbau um 08:24).
 *
 * Direkt nach einem Einbau ist home die Werkbank (es gibt noch keinen
 * gerooteten 20-GB-Rechner), und die Werkzeuge mit hostRule "werkbank" oder
 * "any" starten dort. Sobald ein echter Werkbank-Rechner gerootet ist, bleiben
 * sie trotzdem auf home - der Kern verschob bisher nur Arbeiter, nie
 * Werkzeuge. Gemessen 08:41: home 126,65 von 128 GB mit Werkzeugen belegt,
 * davon 71 GB ohne hostRule "home" (contracts.js, sleeve.js, bn4life.js,
 * bbtrain.js, ausgang.js ...). shop.js (hostRule "home", 7 GB) fand 1,3 GB
 * und lief nie - also kaufte niemand Mietrechner, und blade.js (100 GB) fand
 * nirgends Platz. Im Vorlauf (29.10., 10:37) standen eine Stunde nach dem
 * Einbau 25 Mietrechner; dort hatte shop.js den Platz zufaellig bekommen.
 *
 * Gewaehlt wird EIN Werkzeug, das allein genug Platz freimacht, mit dem
 * kleinsten evictRank (das Feld stand seit dem 04.09. in der Registry und
 * hatte keinen Leser), bei Gleichstand das kleinere. Nur Werkzeuge mit
 * killSafe, ohne hostRule "home", mit evictRank unter 99, und nur solche,
 * die der Aufrufer freigibt: canRelocate(file, gb) muss sagen, dass der
 * Starter es auf der Werkbank wieder hochholt und dort Platz ist - sonst
 * kaeme das Opfer ueber den Ausweichwirt auf home zurueck oder gar nicht
 * wieder (bn4net.js: darfVerdraengen).
 *
 * candidates: [{ file, pid, gb }] - Werkzeuge auf home (gb = Speicher der
 *   laufenden Instanz). Liefert { file, pid, gb, rank } oder null.
 *   Rein, ohne ns.
 */
export function pickEvictionVictim(candidates, registry, freeHomeGb, needGb, canRelocate) {
  const entries = (registry && Array.isArray(registry.eintraege)) ? registry.eintraege : [];
  // Ohne Freigabe durch den Aufrufer wird nicht verdraengt (s. o.).
  if (!Array.isArray(candidates) || !(needGb > 0) || typeof canRelocate !== "function") return null;
  const free = Number.isFinite(freeHomeGb) ? freeHomeGb : 0;
  let best = null;
  for (const c of candidates) {
    if (!c || typeof c.file !== "string") continue;
    const e = entries.find((x) => x && x.name === c.file);
    if (!e || e.hostRule === "home" || e.killSafe !== true) continue;
    const rank = Number(e.evictRank);
    if (!Number.isFinite(rank) || rank >= 99) continue;
    if (!(c.gb > 0) || free + c.gb < needGb) continue;
    if (!canRelocate(c.file, c.gb)) continue;
    if (!best || rank < best.rank || (rank === best.rank && c.gb < best.gb)) {
      best = { file: c.file, pid: c.pid, gb: c.gb, rank };
    }
  }
  return best;
}
