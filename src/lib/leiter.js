/**
 * Die Strafleiter: Signale, Zustandsautomat, Sprossen.
 *
 * ===========================================================================
 * DER WAECHTER IRRT IN RICHTUNG UNTAETIGKEIT
 * ===========================================================================
 *
 * Das ist der Satz, an dem sich jede Entscheidung hier ausrichtet
 * (ARCHITEKTUR 5.4 woertlich). Eine Fehlstrafe kostet mehr als ein verpasster
 * Haenger: ein Haenger wird beim naechsten Durchgang erkannt, eine Fehlstrafe
 * toetet ein gesundes Werkzeug und erzeugt genau den Zustand, den sie heilen
 * sollte.
 *
 * Praktisch heisst das: jedes Signal braucht seine Karenz, jede Sprosse ihre
 * Wirkungspruefung, und jeder Verdacht wird geschrieben - auch der, der zu
 * nichts fuehrt.
 *
 * ===========================================================================
 * BEOBACHTUNGSMODUS
 * ===========================================================================
 *
 * Im Modus "observe" laeuft der ganze Automat, aber keine Sprosse wird
 * ausgefuehrt: die Eintraege in `penalties.json` tragen `result:
 * "would-execute"`. Das ist Position C.6 und ausdruecklich der erste Schritt -
 * ein Waechter, der zuerst zuschlaegt, kostet im schlechtesten Fall einen
 * ganzen Lauf, und die Abnahme verlangt `false_penalty_count = 0`, eine Zahl,
 * die nur VOR dem Scharfstellen guenstig zu bekommen ist.
 */

export const LEITER_VERSION = 1;

/** Die Zustaende des Automaten (ARCHITEKTUR 5.2). */
export const ZUSTAENDE = ["HEALTHY", "SUSPECT", "EXECUTED", "VERIFY",
  "NOT_EXECUTABLE", "EXHAUSTED"];

/**
 * Die Sprossen. `wirkung` sagt, woran der Erfolg gemessen wird, `uhr`, in
 * welcher Zeit die Fristen dieser Sprosse laufen.
 *
 * Sprosse 4a steht mit `gebaut: false` drin: sie wird laut Architektur NUR
 * gebaut, wenn ein Pruefstandslauf zeigt, dass ein skriptausgeloester Reload
 * keinen beforeunload-Dialog stehen laesst. Das als Datenfeld zu fuehren statt
 * als Kommentar heisst: der Code kann es pruefen - und die Leiter ueberspringt
 * die Sprosse, statt an ihr haengenzubleiben.
 *
 * Sprosse 5 steht seit dem 04.09.2026 auf `gebaut: true`: `src/punish.js` ist
 * gebaut und mit 35 Proben belegt. Sie war vorher `false`, und damit endete
 * die Leiter faktisch bei 3 - der Fall, fuer den sie gedacht ist (der Traeger
 * waechst seit sechs Stunden Motorzeit nicht), hatte keine Antwort.
 */
export const SPROSSEN = [
  { nr: 0, name: "Umgebung", uhr: "guard", gebaut: true, strafe: false,
    ausloeser: ["S4", "S5"], karenzMs: 60000, wirkungMs: 180000,
    deckelJe6h: null, wirkung: "Umgebung wieder in Ordnung" },
  { nr: 1, name: "Werkzeug neu starten", uhr: "guard", gebaut: true, strafe: true,
    ausloeser: ["S1"], karenzMs: 120000, wirkungMs: 180000,
    deckelJe6h: 6, wirkung: "Telemetrie wird wieder frisch" },
  { nr: 2, name: "Anderer Wirt", uhr: "guard", gebaut: true, strafe: true,
    ausloeser: ["S1"], karenzMs: 300000, wirkungMs: 300000,
    deckelJe6h: 6, wirkung: "Werkzeug laeuft auf einem anderen Wirt" },
  { nr: 3, name: "Alles killen, boot.js", uhr: "guard", gebaut: true, strafe: true,
    ausloeser: ["S3a", "S6"], karenzMs: 600000, wirkungMs: 600000,
    deckelJe6h: 2, wirkung: "round waechst UND errStreak == 0" },
  { nr: 4, name: "Reload von innen", uhr: "engine", gebaut: false, strafe: true,
    ausloeser: ["S3b"], karenzMs: 300000, wirkungMs: 180000,
    deckelJe6h: 1, wirkung: "Engine-Puls > 0,9 ueber 3 min",
    bedingung: "nur nach Pruefstandsbeleg, dass kein beforeunload-Dialog stehen bleibt" },
  // SPROSSE 4b: DIE BILLIGE ANTWORT AUF S2 (Skeptiker Runde 4, R10,
  // 04.09.2026).
  //
  // Ein Pruefer hat gefragt, was die Leiter auf einen stehenden Traeger
  // ANTWORTET - und die Antwort war: nichts, bis zum Soft-Reset. Zwischen "der
  // Rang waechst seit sechs Stunden nicht" und "alles wegwerfen und neu
  // anfangen" lag keine einzige Stufe.
  //
  // Dabei ist der naechstliegende Verdacht viel billiger: das Gewerk, das den
  // Knoten traegt, haengt. Auf dem Bladeburner-Weg ist das `blade.js`. Es neu
  // zu starten kostet Sekunden und ist vollstaendig umkehrbar - der Kern holt
  // es in seiner naechsten Runde zurueck, genau wie bei Sprosse 1.
  //
  // Dass es diese Stufe nicht gab, lag an einer Zielverwechslung: S2 traegt
  // `ziel: "fortschritt"`, und Sprosse 1 wirkt auf WERKZEUGE. Die Leiter hat
  // also nie auf die Idee kommen koennen, das Traegergewerk anzufassen.
  //
  // Auf dem Hackingweg (V1) traegt der Kern selbst - und den neu zu starten
  // IST Sprosse 3. Dort meldet diese Sprosse "nichts Billigeres da", und die
  // Leiter geht weiter zu 5.
  //
  // Die Nummer 4.5 statt 4b: `verifiziert` sucht ueber `x.nr > s.sprosse`, und
  // eine Zahl dazwischen fuegt sich ohne Umnummerierung ein. Umnummerieren
  // waere gefaehrlich - `data/penalties.json` fuehrt Sprossennummern.
  { nr: 4.5, name: "Traegergewerk neu starten", uhr: "motor", gebaut: true, strafe: true,
    ausloeser: ["S2"], karenzMs: 45 * 60000, wirkungMs: 45 * 60000,
    deckelJe6h: 3, wirkung: "der Traeger waechst wieder" },

  // Sprosse 5 IST gebaut (src/punish.js, 35 Proben in tools/test-punish.js).
  // Sie ist trotzdem die vorsichtigste der Leiter: der Waechter fuehrt sie
  // NICHT selbst aus - `installAugmentations` kostet bei SF4.1 achtzig
  // Gigabyte und spraengt jeden Waechter. Er schreibt einen Auftrag, der Kern
  // startet punish.js, und punish.js prueft die acht Vorbedingungen selbst
  // noch einmal am aktuellen Zustand.
  //
  // Und sie bleibt im TROCKENMODUS, solange `data/punish-scharf.txt` nicht auf
  // home liegt. Das ist der Beleg, den der Auftrag verlangt ("Trockenlauf im
  // Klon"): jede Ausloesung landet erst einmal nur im Protokoll.
  { nr: 5, name: "Soft-Reset durch Einbau", uhr: "motor", gebaut: true, strafe: true,
    ausloeser: ["S2"], karenzMs: 6 * 3600000, wirkungMs: 600000,
    deckelJe6h: null, wirkung: "lastAugReset gesprungen und Konto > 0" },
];

/** Ein frischer Leiterzustand. */
export function neu(nodeReset = null) {
  return {
    version: LEITER_VERSION,
    nodeReset,
    /** Je Ziel (Werkzeugname oder "kern"): {zustand, sprosse, seit, versuche} */
    ziele: {},
    /** Ausgefuehrte Sprossen mit Zeitstempel - fuer die Deckel. */
    verlauf: [],
    /** Wirte, die fuer ein Ziel gesperrt sind: {ziel: {host: bisWall}} */
    blockedHosts: {},
    exhausted: null,
  };
}

/**
 * Wertet die Signale aus. ALLE Eingaben kommen von aussen - diese Funktion
 * liest nichts und rechnet nichts nach, damit sie ohne Spiel testbar ist.
 *
 * @param {object} e Eingaben
 * @param {Array}  e.eintraege Registry-Auswahl mit {name, freshnessMs, telemetrie}
 * @param {object} e.kern Telemetrie des Kerns (data/bn4net.json)
 * @param {number} e.motorTimeMs vom Kern veroeffentlicht
 * @param {number} e.guardTimeMs eigene Uhr
 * @param {number} e.wall Date.now()
 * @param {number|null} e.puls Engine-Puls oder null
 * @param {object|null} e.kpi data/kpi.json
 * @param {boolean} e.sichtbar visibilityState === "visible"
 * @param {object|null} e.bridge data/bridge.json
 * @returns {Array} [{sig, ziel, grund, schwere}]
 */
export function signale(e) {
  const s = [];

  // --- S1: ein Werkzeug meldet sich nicht mehr ------------------------------
  //
  // DIE UHR RICHTET SICH NACH DEM SCHREIBER (04.09.2026, Skeptiker Fehlermodi).
  //
  // Hier stand fest `e.motorTimeMs - t.telemetrie.motorTimeMs`. Motorzeit
  // schreibt aber NUR der Kern: shop.js und figwatch.js tragen dort eine
  // ehrliche 0 ein, und die zwoelf gewachsenen Werkzeuge kennen das Feld gar
  // nicht. Mit `?? 0` wurde daraus "die gesamte Motorzeit dieses Knotens" -
  // also immer mehr als jede Frist. S1 haette fuer JEDES Werkzeug dauerhaft
  // gefeuert, vom ersten Moment an.
  //
  // Deshalb drei Uhren, in dieser Reihenfolge:
  //   1. Motorzeit, wenn das Werkzeug sie WIRKLICH fuehrt (> 0).
  //   2. Enginezeit (`playtime`) - die schreibt jeder Herzschlag v2, und sie
  //      steht bei gedrosseltem Tab genauso still wie das Spiel selbst.
  //   3. Wanduhr, nur als letzter Ausweg fuer die alten Werkzeuge - und dann
  //      NUR bei sichtbarem Tab. Im verdeckten Tab laeuft sie weiter,
  //      waehrend das Spiel auf einen Zeitgeber je Minute gedrosselt ist;
  //      eine Frist in dieser Uhr waere dort reine Fehlmeldung.
  for (const t of e.eintraege || []) {
    if (!t.telemetrie) continue;
    if (t.telemetrie.state === "wait") continue;      // wartet, arbeitet nicht
    if (t.telemetrie.state === "done") continue;
    if (t.telemetrie.state === "blocked") continue;   // kann nicht, nicht: tut nicht

    const frist = t.freshnessMs ?? 600000;
    const tm = t.telemetrie;
    let alter = null;
    let uhr = null;

    if (Number.isFinite(tm.motorTimeMs) && tm.motorTimeMs > 0
        && Number.isFinite(e.motorTimeMs)) {
      alter = e.motorTimeMs - tm.motorTimeMs; uhr = "Motorzeit";
    } else if (Number.isFinite(tm.playtime) && tm.playtime > 0
        && Number.isFinite(e.playtime)) {
      alter = e.playtime - tm.playtime; uhr = "Enginezeit";
    } else if (e.sichtbar !== false) {
      // `zeit` ist die Schreibweise der alten Werkzeuge, `ts`/`wall` die des
      // Herzschlags v2.
      const w = [tm.ts, tm.wall, tm.zeit].find((x) => Number.isFinite(x));
      if (Number.isFinite(w) && Number.isFinite(e.wall)) {
        alter = e.wall - w; uhr = "Wanduhr";
      }
    }

    if (alter === null || !Number.isFinite(alter)) continue;
    // Eine negative Differenz heisst: die Telemetrie ist NEUER als die
    // Referenzuhr des Waechters. Das ist kein Haenger, sondern ein Vorlauf.
    if (alter < 0) continue;
    if (alter > frist) {
      s.push({ sig: "S1", ziel: t.name, schwere: 1,
        grund: "Telemetrie " + Math.round(alter / 60000) + " min " + uhr + " alt" });
    }
  }

  // --- S3a: der Kern selbst haengt ------------------------------------------
  //
  // In GUARD-Zeit. Eine Frist in Motorzeit liefe hier nie ab: haengt der Kern,
  // steht seine Uhr.
  if (e.kern && Number.isFinite(e.kern.wall)) {
    const alter = e.wall - e.kern.wall;
    if (alter > 600000) {
      s.push({ sig: "S3a", ziel: "kern", schwere: 3,
        grund: "Kern-Herzschlag " + Math.round(alter / 60000) + " min alt" });
    }
  }

  // --- S3b: die Engine tickt nicht mehr -------------------------------------
  if (e.puls !== null && Number.isFinite(e.puls) && e.puls < 0.2) {
    s.push({ sig: "S3b", ziel: "engine", schwere: 4,
      grund: "Engine-Puls " + e.puls.toFixed(2) + " unter 0,2" });
  }

  // --- S6: der Kern wirft in jeder Runde ------------------------------------
  //
  // Ein BESTAND, keine Rate - deshalb keine Uhr. Das ist der Fall, den `round`
  // allein nicht sieht: der Motor zaehlt weiter und sieht frisch aus.
  if (e.kern && Number.isFinite(e.kern.errStreak) && e.kern.errStreak >= 5) {
    s.push({ sig: "S6", ziel: "kern", schwere: 3,
      grund: e.kern.errStreak + " Ausnahmen in Folge" });
  }

  // --- S4: der Tab ist verdeckt ---------------------------------------------
  //
  // SCHALTET NICHTS AB. S4 laesst ruhen, was von der Wanduhr abhaengt, und
  // verlaengert Wirkungspruefungen. Alle Fristen laufen in Eigenzeit weiter -
  // sonst waere "Sprossen >= 2: null" in Stufe B trivial erfuellt.
  if (e.sichtbar === false) {
    s.push({ sig: "S4", ziel: "umgebung", schwere: 0,
      grund: "Tab verdeckt - Wanduhr-Fristen ruhen" });
  }

  // --- S5: die Bruecke meldet etwas -----------------------------------------
  if (e.bridge && e.bridge.problem) {
    s.push({ sig: "S5", ziel: "umgebung", schwere: 0,
      grund: String(e.bridge.problem).slice(0, 120) });
  }

  // --- S2: kein Fortschritt -------------------------------------------------
  //
  // Der Traeger wird GELESEN, nie gerechnet: ihn selbst zu ermitteln kostete
  // allein fuer getRank 4 GB und spraengte den 8-GB-Deckel des Waechters.
  // Erwuenschte Nebenwirkung: haengt der Kern, laeuft S2 nicht mehr - und
  // genau dann greifen S3a und S6, die den Kern meinen.
  if (e.kpi && e.kpi.traeger && Number.isFinite(e.kpi.traeger.wert)) {
    const t = e.kpi.traeger;
    // Stumm bei fertiger Route und bei ungeeichtem Bestwert (ARCHITEKTUR 5.1).
    const stumm = (e.kpi.route_state && e.kpi.route_state !== "open")
      || e.kpi.bestwertStatus === "ungeeicht";
    if (!stumm && Number.isFinite(e.letzterTraegerWert)
        && Number.isFinite(e.letzterTraegerMotorMs)) {
      const dMotor = e.motorTimeMs - e.letzterTraegerMotorMs;
      // DIE GUTSCHRIFT FUER DEN FEHLVERSUCH (06.09.2026). Ein gewollter
      // Black-Op-Fehlversuch (Schwelle 0,35, ENTSCHIEDEN) kostet ~15.000
      // Rang. Heute Morgen hielt S2 zwei davon fuer Stillstand und liess
      // Sprosse 4.5 blade.js beenden - mitten in den letzten zwei Black Ops.
      // Der Verlust kommt als Buchung mit (kpi.traeger.fehlversuch) und wird
      // auf den Vergleichspunkt angerechnet, wenn er nach dem Vergleichspunkt
      // liegt: der Traeger muss dann nur ueber (alt - Verlust) liegen.
      // `rang` bleibt der Traeger; echter Rueckschritt bleibt sichtbar.
      let gutschrift = 0;
      const f = t.fehlversuch;
      if (f && Number.isFinite(f.verlust) && f.verlust > 0
          && Number.isFinite(f.wall) && Number.isFinite(e.letzterTraegerWall)
          && f.wall > e.letzterTraegerWall) {
        gutschrift = f.verlust;
      }
      // AUFRAEUMEN IST KEIN STILLSTAND (11.09.2026, Skeptiker-Befund).
      //
      // Diplomacy senkt das Chaos und gibt dabei null Rang - und von Aevum
      // 75 auf 47 sind das bei Charisma 15 rund 41 Laeufe zu 60 s, mit dem
      // Gegenwind der Sleeve-Kontrakte deutlich mehr. Das ist laenger als
      // die 45 Minuten, nach denen S2 den stehenden Rang fuer Stillstand
      // haelt. Sprosse 4.5 haette blade.js dann mitten im Aufraeumen neu
      // gestartet und den Lauf von vorn beginnen lassen - jedes Mal.
      //
      // Deshalb reicht blade.js `aufraeumen` im Traeger durch, und solange es
      // gesetzt ist, ruht S2. Gedeckelt: hoechstens AUFRAEUM_RUHE_MS am
      // Stueck, gemessen an der Motorzeit seit dem Vergleichspunkt. Ein
      // Bot, der drei Stunden "aufraeumt", ohne dass sich etwas tut, ist
      // wieder ein Haenger - dann greift S2 wie zuvor.
      const raeumtAuf = t.aufraeumen === true && dMotor < AUFRAEUM_RUHE_MS;
      const works = figureWorks({ carrierName: t.name, motorTimeMs: e.motorTimeMs,
        lastLossMotorMs: e.lastLossMotorMs, sinceMs: dMotor });
      if (!raeumtAuf && !works && dMotor >= 45 * 60000 && t.wert + gutschrift <= e.letzterTraegerWert) {
        // `alterMotorMs` GEHOERT MIT (Skeptiker Runde 4, R1). Sprosse 5
        // prueft als erste Vorbedingung "S2 seit >= 6 h MOTORZEIT" und liest
        // die Zahl aus dem Auftrag - der Waechter fuehrt das Signal, also gibt
        // er sie mit. Eine zweite Rechnung in punish.js waere eine zweite
        // Wahrheit ueber dieselbe Sache.
        s.push({ sig: "S2", ziel: "fortschritt", schwere: 2,
          alterMotorMs: dMotor,
          // WERTE IN DEN GRUND (22.12.2026). Am 21.12. um 09:41 beendete
          // Sprosse 4.5 blade.js mit dieser Meldung, obwohl der Rang laut
          // data/aktionen.txt in den 45 min davor von 366 auf 449 stieg. Der
          // Vergleichspunkt war danach nicht mehr rekonstruierbar (Sicherungen
          // ausgeduennt, Waechterprotokoll rotiert). Jetzt steht er im Grund,
          // und der Grund landet in data/penalties.json.
          grund: "Traeger '" + t.name + "' seit " + Math.round(dMotor / 60000) +
            " min Motorzeit nicht gewachsen (jetzt " + Math.round(t.wert) +
            (gutschrift > 0 ? " + Gutschrift " + Math.round(gutschrift) : "") +
            ", Vergleichspunkt " + Math.round(e.letzterTraegerWert) +
            (Number.isFinite(e.letzterTraegerWall)
              ? " von " + new Date(e.letzterTraegerWall).toISOString() : "") + ")" });
      }
    }
  }

  return s;
}

/**
 * Welche Sprosse gehoert zu einem Signal?
 * Gibt null, wenn keine gebaute Sprosse zustaendig ist.
 */
export function sprosseFuer(sig) {
  const s = SPROSSEN.find((x) => x.ausloeser.includes(sig) && x.gebaut);
  return s || null;
}

/**
 * Der Zustandsautomat. Er entscheidet, ob eine Sprosse FAELLIG ist - ausgefuehrt
 * wird sie vom Aufrufer, und im Beobachtungsmodus gar nicht.
 *
 * @returns {{handlung: string, sprosse: object|null, ziel: string, grund: string}}
 */
/**
 * Die Uhr einer Sprosse - und warum das Feld bis zum 04.09.2026 Zierde war.
 *
 * `SPROSSEN[].uhr` sagt, in welcher Zeit die Fristen dieser Sprosse laufen.
 * Gelesen hat es niemand: `schritt()` mass jede Karenz und jede
 * Wirkungsfrist in Waechterzeit. Sprosse 5 deklariert `uhr: "motor"` und
 * `karenzMs: 6 h` - ausgefuehrt wurden sechs Stunden WANDUHR.
 *
 * Das ist genau die Uhrenverwechslung, gegen die `lib/uhren.js` geschrieben
 * wurde, und sie stand in der Datei, die sie verhindern soll. Schlimmer noch:
 * `tools/test-sprosse5-kette.js` prueft `s5.uhr === "motor"` und war gruen -
 * ein Test auf eine Deklaration, nicht auf ein Verhalten (Skeptiker Runde 4,
 * R15).
 *
 * Die Wahl der Uhr ist inhaltlich: Sprossen 0 bis 3 messen in Waechterzeit,
 * weil sie den Kern ueberwachen und dessen Uhr stillsteht, sobald er haengt.
 * Sprosse 5 misst in MOTORZEIT, weil ihre Bedingung "der Traeger waechst
 * nicht" eine Aussage ueber gespielte Zeit ist - sechs Stunden Wanduhr, von
 * denen fuenf offline waren, sind kein Stillstand.
 *
 * @param {object} sprosse
 * @param {{guard: number, engine: number, motor: number}} uhren
 */
function uhrFuer(sprosse, uhren) {
  if (!uhren) return null;
  if (sprosse.uhr === "motor" && Number.isFinite(uhren.motor)) return uhren.motor;
  if (sprosse.uhr === "engine" && Number.isFinite(uhren.engine)) return uhren.engine;
  return Number.isFinite(uhren.guard) ? uhren.guard : null;
}

export function schritt(z, sig, jetztGuardMs, jetztWall, uhren, lage = {}) {
  // NOT_EXECUTABLE: EINE SPROSSE HILFT HIER NICHT (Auftrag 5.4, gebaut
  // 04.09.2026).
  //
  // Der Zustand stand seit dem ersten Entwurf in `ZUSTAENDE` - und NIEMAND
  // setzte ihn. Ein Skeptiker hat es gefunden: eine Zeichenkette ohne
  // Schreiber, und damit eine Regel ("NOT_EXECUTABLE eskaliert nie"), die auf
  // nichts angewendet wurde.
  //
  // Der Fall, fuer den er gedacht ist: `exit.js` passt auf keinen Rechner.
  // Dann steht der Bot, aber KEIN Neustart hilft - es fehlt Speicher. Wer hier
  // eskaliert, beendet der Reihe nach gesunde Werkzeuge, raeumt home leer und
  // baut am Ende Augmentierungen ein, ohne dass sich am Speicher etwas
  // aendert. Alle Handlungen sind wirkungslos, und Sprosse 3 und 5 sind teuer.
  //
  // Das Signal dafuer kommt von `ausgang.js` (`data/ausgang.json`,
  // `notExecutable`) - dem einzigen Gewerk, das die Lage kennt.
  //
  // ES ESKALIERT NIE, aber es ist auch keine Sackgasse wie EXHAUSTED: faellt
  // die Bedingung weg (ein Rechner wurde gekauft), geht es beim naechsten
  // Schritt normal weiter.
  if (lage.nichtAusfuehrbar && sig.schwere > 0) {
    const zielN = sig.ziel;
    if (!z.ziele[zielN]) {
      z.ziele[zielN] = { zustand: "HEALTHY", sprosse: 0, seit: jetztGuardMs, versuche: 0 };
    }
    z.ziele[zielN].zustand = "NOT_EXECUTABLE";
    z.ziele[zielN].seit = jetztGuardMs;
    return { handlung: "nichts", sprosse: null, ziel: zielN,
      grund: "NOT_EXECUTABLE: " + (lage.nichtAusfuehrbarGrund
        || "exit.js passt auf keinen Rechner") + " - keine Sprosse hilft, "
        + "es fehlt Speicher" };
  }

  // ZUSTANDSSIGNALE SPEISEN DIE LEITER NICHT (04.09.2026, Skeptiker Fehlermodi).
  //
  // S4 (Tab verdeckt) und S5 (die Bruecke meldet etwas) beschreiben die
  // UMGEBUNG, nicht eine Stoerung des Bots. Sie tragen `schwere: 0` und ein
  // Ziel "umgebung", fuer das es keine Handlung gibt: kein Neustart, kein
  // Kill, nichts, was ein verdecktes Browserfenster wieder sichtbar macht.
  //
  // Liefen sie trotzdem durch den Automaten, waere die Kette zwangslaeufig:
  // HEALTHY -> SUSPECT -> ausfuehren (es gibt nichts auszufuehren) -> VERIFY
  // -> die Wirkungspruefung kann nie gruen werden -> EXHAUSTED. Und
  // EXHAUSTED ist eine Sackgasse: danach nimmt die Leiter fuer dieses Ziel
  // gar nichts mehr an. Ein verdecktes Fenster - der Normalfall im
  // Nachtlauf - haette den Waechter also nach einer Stunde stillgelegt.
  //
  // Sie werden weiterhin ERZEUGT und protokolliert; sie sind Kontext fuer den
  // Bericht und fuer die Fristenverlaengerung, aber kein Anlass zu handeln.
  if (sig.schwere === 0) {
    return { handlung: "nichts", sprosse: null, ziel: sig.ziel,
      grund: "Zustandssignal (" + sig.sig + "), keine Handlung: " + sig.grund };
  }

  const ziel = sig.ziel;
  if (!z.ziele[ziel]) {
    z.ziele[ziel] = { zustand: "HEALTHY", sprosse: 0, seit: jetztGuardMs, versuche: 0 };
  }
  const s = z.ziele[ziel];

  // DER AUSGANG AUS NOT_EXECUTABLE.
  //
  // Anders als EXHAUSTED ist er KEINE Sackgasse: er beschreibt eine Lage, die
  // sich von aussen aufloest (ein gekaufter Rechner, ein home-Ausbau). Faellt
  // die Bedingung weg, faengt die Leiter fuer dieses Ziel von vorn an - sonst
  // bliebe der Zustand fuer immer stehen, und die Leiter waere danach stumm,
  // obwohl sie wieder helfen koennte.
  //
  // Von vorn und nicht dort, wo sie war: die Lage hat sich geaendert, und ein
  // Werkzeug, das seit einer Stunde nicht laeuft, verdient zuerst wieder den
  // billigsten Griff.
  if (s.zustand === "NOT_EXECUTABLE") {
    s.zustand = "HEALTHY";
    s.sprosse = 0;
    s.versuche = 0;
    s.seit = jetztGuardMs;
  }

  // EXHAUSTED ist eine Sackgasse mit Ausgang: keine weitere Sprosse, aber der
  // Kern laeuft unveraendert weiter. Er endet erst, wenn Fortschritt messbar
  // ist oder ein Reset passiert.
  if (s.zustand === "EXHAUSTED") {
    return { handlung: "nichts", sprosse: null, ziel,
      grund: "erschoepft seit " + Math.round((jetztGuardMs - s.seit) / 60000) + " min" };
  }

  // WELCHE SPROSSE IST DRAN? (Skeptiker Fehlermodi, 04.09.2026)
  //
  // Hier stand nur `sprosseFuer(sig.sig)` - und das liefert fuer S1 IMMER
  // Sprosse 1. `verifiziert` zaehlt `s.sprosse` zwar brav auf 2 und 3 hoch,
  // aber niemand las den Wert: die naechste Runde begann wieder bei 1, die
  // Wirkungspruefung scheiterte wieder, und nach drei Durchlaeufen fand
  // `verifiziert` keine hoehere gebaute Sprosse mehr und setzte EXHAUSTED.
  //
  // Gemessen im Trockenlauf: Sprosse 1 bei 2, 7 und 12 Minuten, dann
  // EXHAUSTED nach 15 Minuten Guard-Zeit. Sprosse 2 feuerte NIE - und damit
  // war die ganze C.9-Maschinerie tot: die Wirtsperren, `blocked-hosts.json`
  // und der Ausweichzweig im Kern.
  //
  // Richtig ist: `sprosseFuer` bestimmt den EINSTIEG, der Zustand die
  // Fortsetzung. Ein Ziel, das schon auf Sprosse 2 steht, faellt nicht auf 1
  // zurueck, nur weil dasselbe Signal noch einmal kommt.
  const einstieg = sprosseFuer(sig.sig);
  const kandidat = (s.sprosse > 0 && s.zustand !== "HEALTHY")
    ? (SPROSSEN.find((x) => x.nr === s.sprosse && x.gebaut) || einstieg)
    : einstieg;
  if (!kandidat) {
    return { handlung: "nichts", sprosse: null, ziel,
      grund: "keine gebaute Sprosse fuer " + sig.sig };
  }

  if (s.zustand === "HEALTHY") {
    s.zustand = "SUSPECT";
    s.sprosse = kandidat.nr;
    s.seit = jetztGuardMs;
    s.seitUhr = uhrFuer(kandidat, uhren);
    s.signal = sig.sig;
    return { handlung: "verdacht", sprosse: kandidat, ziel,
      grund: sig.grund + " - Karenz " + Math.round(kandidat.karenzMs / 60000) + " min" };
  }

  if (s.zustand === "SUSPECT") {
    // IN DER UHR DER SPROSSE (R15). `s.seitUhr` wird beim Setzen des Zustands
    // in derselben Uhr genommen - sonst verglichen wir zwei verschiedene
    // Zeitrechnungen miteinander, und das ist schlimmer als eine falsche.
    const jetztU = uhrFuer(kandidat, uhren);
    const seitU = Number.isFinite(s.seitUhr) ? s.seitUhr : null;
    const wartet = (jetztU !== null && seitU !== null)
      ? jetztU - seitU
      : jetztGuardMs - s.seit;
    if (wartet < kandidat.karenzMs) {
      return { handlung: "wartet", sprosse: kandidat, ziel,
        grund: "noch " + Math.round((kandidat.karenzMs - wartet) / 1000) + " s Karenz" };
    }
    // Deckel pruefen, BEVOR ausgefuehrt wird.
    if (kandidat.deckelJe6h !== null) {
      const seit6h = jetztWall - 6 * 3600000;
      const zahl = z.verlauf.filter((v) => v.ziel === ziel && v.sprosse === kandidat.nr
        && v.wall >= seit6h).length;
      if (zahl >= kandidat.deckelJe6h) {
        return { handlung: "deckel", sprosse: kandidat, ziel,
          grund: "Deckel erreicht: " + zahl + " von " + kandidat.deckelJe6h + " in 6 h" };
      }
    }
    s.zustand = "EXECUTED";
    s.seit = jetztGuardMs;
    s.versuche++;
    // Das Signal wandert in den Zustand. `verifiziert` bekommt es sonst nicht
    // zu sehen - und braucht es, um beim Eskalieren nur Sprossen zu waehlen,
    // die fuer DIESES Signal gebaut sind (R3).
    s.signal = sig.sig;
    return { handlung: "ausfuehren", sprosse: kandidat, ziel, grund: sig.grund };
  }

  if (s.zustand === "EXECUTED") {
    const wartet = jetztGuardMs - s.seit;
    if (wartet < kandidat.wirkungMs) {
      return { handlung: "wartet", sprosse: kandidat, ziel,
        grund: "Wirkung wird geprueft in " + Math.round((kandidat.wirkungMs - wartet) / 1000) + " s" };
    }
    s.zustand = "VERIFY";
    return { handlung: "pruefen", sprosse: kandidat, ziel, grund: kandidat.wirkung };
  }

  return { handlung: "nichts", sprosse: kandidat, ziel, grund: "Zustand " + s.zustand };
}

/**
 * Entwarnung: ein Verdacht, dessen Signal nicht mehr anliegt, faellt zurueck
 * auf HEALTHY.
 *
 * DER FEHLENDE RUECKWEG (06.09.2026, gefunden am eigenen Vorfall).
 *
 * Der Automat kannte nur einen Weg nach HEALTHY: eine Sprosse ausfuehren und
 * die Wirkung gruen pruefen. Ein Ziel, das in SUSPECT stand, blieb dort, bis
 * die Karenz ablief - auch wenn der Grund laengst weg war. Heute Morgen: S2
 * um 05:05, Sprosse 4.5 um 05:50, Wirkung rot um 06:35 -> SUSPECT(5). Ab
 * 11:45 wuchs der Rang wieder mit 30.000 je Stunde, und das Ziel stand
 * trotzdem sechs Stunden lang auf "SUSPECT, Sprosse 5" - die Karenz der
 * teuersten Sprosse lief weiter, waehrend der Bot laengst arbeitete.
 *
 * Ein Verdacht, der sich nicht bestaetigt, ist kein Verdacht mehr. Der
 * Waechter ruft das je Runde fuer jedes Ziel auf, dessen Signal in dieser
 * Runde NICHT erzeugt wurde. SUSPECT faellt zurueck; EXHAUSTED hat seinen
 * eigenen Ausgang (`freigeben`), NOT_EXECUTABLE ebenfalls.
 *
 * AUCH EXECUTED, NACH DER WIRKUNGSFRIST (01.01.2027). Die Wirkung prueft
 * `schritt()` nur, wenn das Signal anliegt. Heilte die Strafe, blieb es aus,
 * und niemand pruefte: das Ziel stand weiter auf EXECUTED. Der naechste S2
 * Stunden spaeter galt dann ohne Karenz als Beweis, die alte Strafe habe nicht
 * gewirkt. Gemessen in BN7.1: Sprosse 4.5 um 00:07, "Wirkung rot" um 06:03,
 * Sprosse 5 um 06:04, EXHAUSTED um 06:14 - der Rang war dazwischen von 5.003
 * auf 6.437 gestiegen. Bleibt das Signal nach der Strafe aus, hat sie gewirkt.
 *
 * NUR FUER "fortschritt" (Skeptiker, gerechnet): ein Werkzeug, das nach jedem
 * Neustart wieder haengt, bekaeme sonst 24-mal am Tag Sprosse 1 und nie
 * Sprosse 2, und ein Kern, der stuendlich stirbt, achtmal statt einmal
 * Sprosse 3. Dort ist das offene EXECUTED genau das, was eskalieren laesst.
 *
 * @param {object} z
 * @param {Set<string>} zieleMitSignal   Ziele, fuer die diese Runde ein Signal kam
 * @param {number} jetztGuardMs
 * @returns {string[]} die entwarnten Ziele
 */
export const ENTWARNUNG_MS = 10 * 60000;

/**
 * Wie lange S2 hoechstens ruht, solange der Traeger `aufraeumen` meldet
 * (11.09.2026). Von Chaos 75 auf 47 sind es bei Charisma 15 rund 41
 * Diplomacy-Laeufe; mit Sleeve-Gegenwind und Riots das Doppelte. Drei
 * Stunden decken das mit Reserve - und danach ist es kein Aufraeumen mehr,
 * sondern ein Haenger, der so heisst.
 */
export const AUFRAEUM_RUHE_MS = 3 * 3600000;

/**
 * ARBEITET DIE FIGUR, OBWOHL DER RANG NICHT WAECHST? (01.01.2027)
 *
 * Raids auf 10 bis 20 % Chance bringen selten viel und kosten oft wenig. Mit
 * Pech liegt der Netto-Rang nach 45 min unter dem Vergleichspunkt, obwohl ein
 * Raid nach dem anderen laeuft. Der Rangverlauf vom 17.12. bis 01.01. (Takt
 * 5 min) ergibt fuer die alte Regel 19 Ausloesungen in Kampfknoten; in 17
 * davon hatte sich der Rang in denselben fuenf Minuten bewegt. Jede kann
 * blade.js beenden, und am Ende steht EXHAUSTED: dann ist der Waechter zwoelf
 * Stunden lang auch fuer einen echten Haenger taub (01.01., 06:14).
 *
 * Der Beweis ist ein Rang-VERLUST: nur eine gescheiterte Operation der Figur
 * kostet Rang. Ein Gewinn taugt nicht - Sleeve-Vertraege bringen auch dann
 * Rang, wenn die Figur haengt.
 *
 * Nachgespielt ueber denselben Verlauf: 2 statt 19 Ausloesungen, und 60
 * eingespielte Haenger fallen gleich schnell auf (Median 60, hoechstens 90 min).
 *
 * Ein einzelner Verlust entwarnt auch einen laufenden Verdacht, die Leiter
 * beginnt danach wieder bei Sprosse 4.5. Das ist gewollt: wer gerade eine
 * Operation beendet hat, haengt nicht.
 *
 * Gedeckelt auf 6 h ohne Netto-Gewinn: wer so lange nur verliert, arbeitet
 * zwar, aber falsch - das soll sichtbar werden.
 */
export const WORK_PROOF_MS = 20 * 60000;
export const WORK_PROOF_MAX_MS = 6 * 3600000;
export function figureWorks({ carrierName, motorTimeMs, lastLossMotorMs, sinceMs }) {
  if (carrierName !== "rang-netto") return false;
  if (!Number.isFinite(lastLossMotorMs) || !(sinceMs < WORK_PROOF_MAX_MS)) return false;
  const age = motorTimeMs - lastLossMotorMs;
  return age >= 0 && age < WORK_PROOF_MS;
}

export function entwarnung(z, zieleMitSignal, jetztGuardMs, auswertbar = null) {
  const raus = [];
  for (const [name, s] of Object.entries(z.ziele || {})) {
    const executed = s.zustand === "EXECUTED" && name === "fortschritt";
    if (s.zustand !== "SUSPECT" && !executed) continue;
    // NUR WAS MESSBAR WAR (Skeptiker 06.09.): Ein Signal, das diese Runde
    // nicht erzeugt werden KONNTE (kpi.json nicht lesbar, Vergleichspunkt
    // nach Neustart noch leer), ist kein ausgebliebenes Signal. Blindheit
    // ist keine Entwarnung.
    if (auswertbar && !auswertbar.has(name)) { s.ohneSignalSeit = null; continue; }
    if (zieleMitSignal && zieleMitSignal.has(name)) { s.ohneSignalSeit = null; continue; }
    // HYSTERESE (Skeptiker 06.09.): Der Waechter laeuft alle 10 s; ein
    // einzelner Takt ohne Signal darf eine Karenz von Stunden nicht loeschen.
    // Das Signal muss zehn Minuten Waechterzeit durchgehend ausbleiben.
    if (!Number.isFinite(s.ohneSignalSeit)) { s.ohneSignalSeit = jetztGuardMs; continue; }
    if (jetztGuardMs - s.ohneSignalSeit < ENTWARNUNG_MS) continue;
    if (executed) {
      const rung = SPROSSEN.find((x) => x.nr === s.sprosse);
      if (rung && jetztGuardMs - s.seit < rung.wirkungMs) continue;
    }
    // Die erreichte Stufe bleibt im Gedaechtnis: springt dasselbe Signal
    // wieder an, beginnt die Leiter nicht bei der billigsten Sprosse. Eine
    // Strafe, die gewirkt hat, hinterlaesst keine (wie `verifiziert` gruen).
    if (!executed) s.letzteSprosse = s.sprosse;
    s.zustand = "HEALTHY";
    s.sprosse = 0;
    s.versuche = 0;
    s.seit = jetztGuardMs;
    s.seitUhr = null;
    s.signal = null;
    s.ohneSignalSeit = null;
    raus.push(name);
  }
  return raus;
}

/**
 * Ergebnis der Wirkungspruefung einarbeiten.
 *
 * Gruen setzt den Zaehler des ZIELS zurueck, nicht den globalen - ein
 * geheiltes Werkzeug soll nicht die Vorgeschichte eines anderen erben.
 */
/**
 * Ein erschoepftes Ziel wieder freigeben.
 *
 * Aufrufer in guard.js: nach zwoelf Stunden Waechterzeit, und seit dem
 * 01.01.2027 auch, sobald der Traeger messbar gewachsen ist.
 *
 * DER AUSGANG AUS DER SACKGASSE (Skeptiker Fehlermodi, 04.09.2026). Der
 * Kommentar bei EXHAUSTED versprach ihn ("endet erst, wenn Fortschritt
 * messbar ist oder ein Reset passiert") - im Code gab es ihn nicht. Nur ein
 * Knotenwechsel setzte zurueck, ueber `laden()`.
 *
 * Das ist der Unterschied zwischen "der Waechter hoert auf zu strafen" und
 * "der Waechter ist bis zum naechsten BitNode abgeschaltet". Der Auftrag meint
 * das erste.
 *
 * @param {object} z
 * @param {string} ziel     null = alle Ziele
 * @param {number} jetztGuardMs
 * @returns {string[]} die freigegebenen Ziele
 */
export function freigeben(z, ziel, jetztGuardMs) {
  const raus = [];
  for (const [name, s] of Object.entries(z.ziele || {})) {
    if (ziel !== null && name !== ziel) continue;
    if (s.zustand !== "EXHAUSTED") continue;
    s.zustand = "HEALTHY";
    s.sprosse = 0;
    s.versuche = 0;
    s.seit = jetztGuardMs;
    raus.push(name);
  }
  if (raus.length && z.exhausted
      && (ziel === null || z.exhausted.signal === ziel)) {
    z.exhausted = null;
  }
  return raus;
}

export function verifiziert(z, ziel, gruen, jetztGuardMs) {
  const s = z.ziele[ziel];
  if (!s) return { zustand: "HEALTHY", eskaliert: false };

  if (gruen) {
    s.zustand = "HEALTHY";
    s.sprosse = 0;
    s.versuche = 0;
    s.seit = jetztGuardMs;
    return { zustand: "HEALTHY", eskaliert: false };
  }

  // DIE ESKALATION FOLGT DEM AUSLOESER (Skeptiker Runde 4, R3, 04.09.2026).
  //
  // Hier stand `SPROSSEN.find((x) => x.nr > s.sprosse && x.gebaut)` - die
  // naechste GEBAUTE Sprosse, ohne Ruecksicht darauf, wofuer sie gebaut ist.
  //
  // Solange 4a und 5 beide ungebaut waren, endete die Kette nach 3 in
  // EXHAUSTED, und das fiel nicht auf. Seit Sprosse 5 gebaut ist, fuehrte
  // JEDES Signal nach Sprosse 3 zu einem Augmentierungs-Einbau. Zwei Pruefer
  // haben unabhaengig denselben Weg nachgestellt: ein `hashes.js`, dessen
  // Telemetrie steht, weil der Kern es aus Platzmangel nicht startet, landet
  // nach 35 Minuten bei "Soft-Reset durch Einbau" - und ein Einbau macht
  // Platzmangel schlimmer, nicht besser (home behaelt seinen Speicher, alles
  // andere ist weg).
  //
  // Sprosse 5 hat `ausloeser: ["S2"]` und ist damit nur ueber S2 erreichbar.
  // Das ist keine neue Regel, sondern die, die in der Tabelle schon stand.
  const naechste = SPROSSEN.find((x) => x.nr > s.sprosse && x.gebaut
    && (!s.signal || x.ausloeser.includes(s.signal)));
  if (!naechste) {
    s.zustand = "EXHAUSTED";
    s.seit = jetztGuardMs;
    z.exhausted = { since: jetztGuardMs, lastRung: s.sprosse, signal: ziel };
    return { zustand: "EXHAUSTED", eskaliert: false };
  }
  s.zustand = "SUSPECT";
  s.sprosse = naechste.nr;
  s.seit = jetztGuardMs;
  return { zustand: "SUSPECT", eskaliert: true, sprosse: naechste.nr };
}

/**
 * Haengt einen Eintrag an `penalties.json` an - auch im Beobachtungsmodus.
 *
 * DER RINGPUFFER IST 200 GROSS und die Datei steht in keiner Raeumliste
 * (ARCHITEKTUR 5.4). Beides ist Absicht: sie ist der einzige Beleg dafuer, was
 * der Waechter getan HAETTE, und genau daran misst die Abnahme
 * `false_penalty_count`.
 */
export function protokolliere(p, eintrag) {
  if (!p.eintraege) p.eintraege = [];
  p.eintraege.push(eintrag);
  while (p.eintraege.length > 200) p.eintraege.shift();
  return p;
}

/** Zaehlt, was der Waechter im Beobachtungsmodus getan haette. */
export function zaehleWuerde(p) {
  const e = (p && p.eintraege) || [];
  const n = { gesamt: e.length, wuerde: 0, ausgefuehrt: 0, jeSprosse: {} };
  for (const x of e) {
    if (x.result === "would-execute") n.wuerde++;
    else if (x.result === "executed") n.ausgefuehrt++;
    n.jeSprosse[x.rung] = (n.jeSprosse[x.rung] || 0) + 1;
  }
  return n;
}

/** Laedt den Leiterzustand. Passt der Lauf nicht, faengt er bei null an. */
export function laden(roh, nodeReset = null) {
  if (!roh) return neu(nodeReset);
  let z;
  try {
    z = typeof roh === "string" ? JSON.parse(roh) : roh;
  } catch {
    return neu(nodeReset);
  }
  if (!z || typeof z !== "object") return neu(nodeReset);
  // Ohne diese Pruefung traegt eine Sprossenzaehlung aus dem vorigen Knoten in
  // den neuen hinein - und restartPolicy "always" sorgt dafuer, dass der
  // Waechter oft genug neu startet, damit das auffaellt.
  if (nodeReset !== null && Number.isFinite(z.nodeReset) && z.nodeReset !== nodeReset) {
    return neu(nodeReset);
  }
  const frisch = neu(nodeReset);
  return { ...frisch, ...z, version: LEITER_VERSION,
    nodeReset: nodeReset !== null ? nodeReset : z.nodeReset };
}
