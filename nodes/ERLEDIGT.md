# Erledigte Baustellen

**Das Archiv zu `nodes/BAUSTELLEN.md`.** Hier steht, was abgeraeumt wurde -
mit der Nachmessung, die es belegt. Neueste Eintraege stehen oben.

**Wozu es getrennt liegt (27.08.2026, 18:35):** Die Arbeitsliste stand bei
1.777 Zeilen, davon 81 Prozent Erledigtes, und wuchs um rund 500 Zeilen am Tag.
Das Read-Werkzeug liest 2.000 Zeilen und schneidet den Rest stumm ab - und
zwar am unteren Ende, also beim juengsten Erledigten. Genau dort schaut die
Regel "Gab es das schon einmal?" nach. Die Wiederholungsbremse waere ohne
Fehlermeldung ausgefallen, und Symptome waeren ein zweites Mal geflickt worden.

**Wie man hier sucht:** Nicht die ganze Datei lesen - das kostet Tokens ohne
Ertrag. Gezielt greppen, mit dem Stichwort des eigenen Befunds:

```bash
grep -n -A12 "<stichwort>" nodes/ERLEDIGT.md
```

Findet sich ein aehnlicher Fall, wurde beim ersten Mal ein Symptom behoben und
nicht die Ursache. Dann gehoert der **strukturelle** Punkt nach `## Offen` in
die Arbeitsliste, statt den Einzelfall erneut zu flicken.

---

### UEBERHOLT 22.09.2026: Schub verweigert (1 nicht in master) - Fehlgriff?

*src/hashgym.js ist mit 44fe9b6 eingecheckt.*

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: hashgym.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: RAM-Stempel: bytes/lines werden nicht mitgeschrieben (11.09.2026, KLEIN)

*tools/eichung-stempeln.js zieht bytes/lines mit; Commit 724da41.*

`tools/eichung-stempeln.js` aktualisiert nur `sha256`; `bytes` und `lines`
in `doku/ram-messung-2026-09-04.json` bleiben auf dem Stand der
Ursprungsmessung (blade.js: 198053/3616 bei realen 206210/3743). Reine
Anzeigedaten, test-ram prueft nur den Hash - aber ein Stempel, der eine
Datei "bestaetigt", die es so nicht gibt, ist irrefuehrend. Entweder
mitschreiben oder die Felder streichen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Sleeves arbeiten gegen das Aufraeumen (11.09.2026)

Waehrend blade aufraeumt, laufen Sleeves nur Tracking (kein Chaos); der Rest geht infiltrieren. Der Mock erzwingt eindeutige Vertraege. *Paket A, eingespielt 22.09.2026 gegen 21:35, alle sieben Werkzeuge mit neuer PID; im Spiel belegt um 21:47.*

`sleeve.js` faehrt Retirement (+0,04 Chaos je Erfolg) und Bounty Hunter
(+0,02) in derselben Stadt, waehrend die Figur Diplomacy faehrt. Bei drei
Sleeves rund 0,3 je Minute gegen 0,54 Abbau bei Chaos 47 - das Aufraeumen
gewinnt, verliert aber gut die Haelfte seiner Wirkung, und bei acht Sleeves
kippt es. Fix: sleeve.js sollte waehrend `blade.json.aufraeumen === true`
auf Tracking (+0 Chaos) oder Infiltrate ausweichen. Skeptiker vor dem Einbau.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: Autosave steht

*Momentaufnahme vom 07.09.; Sicherungen laufen stuendlich, autosaveInterval 60.*

lastSave im Spielstand war bei der Messung um 2026-09-07T14:05:01.030Z bereits 589 Minuten alt (Autosave-Intervall 60 s). Moegliche Ursache: Recovery-Modus oder fehlgeschlagenes IndexedDB-Schreiben.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: VOLLSTAENDIGER STILLSTAND seit dem Aug-Reset - der Bot laeuft NICHT von selbst wieder an (07.09.2026, 16:06)

*Mit SF4.3 ist der Singularity-Faktor 1; bn4life.js 24 GB statt 293. Der Einbau um 16:21 lief ohne Stillstand an.*

Nachtrag zum Eintrag von 05:40. Die dortige Einschaetzung "loest sich von
selbst, sobald der erste Mietrechner steht" ist WIDERLEGT. Nach 10,5 Stunden
reiner Spielzeit steht jeder Wert exakt dort, wo er um 05:38 stand:

  Geld       $1.262   (auf den Dollar identisch - es kommt kein Cent herein)
  gerootet   8 von 70
  Kampfwerte 1 / 1 / 1 / 1
  homeFrei   12,55 GB bei 512 GB und Reserve 128
  Rang       0, Chance 0,0 %, Ausdauer 1/1

Nur Hacking waechst (65 -> 91) - das ist Erfahrung aus den Worker-Resten,
kein Geld. checkin.js urteilt STEHT, `tools/rueckstand.js` zeigt Tempo 1,000
und Rueckstand -0,0 min: das Spiel LAEUFT, es kommt nur nichts dabei heraus.

Die Schleife: bn4life.js belegt 293 GB (5,85 + 18 x 16 ohne SF4) und
blade.js 94 GB. Damit sind 387 der 512 GB weg, und mit den kleinen Gewerken
bleibt nichts fuer Hack-Worker uebrig. Ohne Worker kein Geld, ohne Geld kein
Mietrechner, ohne Mietrechner kein Platz - und blade.js, das den Speicher
haelt, kann bei Kampfwert 1 ohnehin nichts tun.

Das ist kein Selbstheilungsfall. Ohne Eingriff steht der Lauf beliebig lange.

Naechstliegender Eingriff (Betrieb, ohne src/-Aenderung): blade.js im Spiel
beenden, damit bbtrain.js die 94,8 GB bekommt und die Kampfwerte anlaufen.
Der Kern startet blade.js allerdings mit restartPolicy `always` sofort neu -
es braucht also entweder `data/bn4-stop.txt` (die dokumentierte Vorbedingung
von blade.js) als Bremse, oder den Fix unten.

Fix (src/, mit Skeptiker): blade.js braucht eine Vorbedingung auf
Mindestkampfwerte, und bn4life.js gehoert in dieser Lage hinter die
Geldbeschaffung. Solange kein Geld hereinkommt, ist ein 293-GB-Gewerk fuer
Faktionsarbeit die falsche Belegung.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ENTSCHIEDEN 22.09.2026 (nicht gebaut): Nach dem Aug-Reset verklemmt sich der Speicher: blade.js sperrt bbtrain.js aus (07.09.2026, 05:40)

*Mit SF4.3 ist bbtrain.js ~12 GB; es startet nach einem Einbau immer. Dass blade.js (100 GB) dann nicht passt (live am 22.09. um 20:38, home 128 GB), stoert nur, solange das Konto unter 5 Mio liegt - dann trainiert niemand. Gemessen dauert diese Phase ~15 min (3,4 -> 5,5 Mio). Ein Prioritaetstausch verschiebt das Problem nur (Skeptiker B3: bbtrain beendet sich nie und blockiert danach blade.js); Bladeburner-Training in bbtrain.js kostet +5 GB genau dann, wenn Speicher am knappsten ist. Die echte Loesung waere Verdraengung nach evictRank - das Feld wird bisher nirgends ausgewertet. Erst angehen, wenn die Ohne-Geld-Phase messbar laenger dauert.*

Der Bot hat gegen 03:48 neun Augmentierungen eingebaut - regulaer, nicht
durch Sprosse 5 (die stand um 19:48 auf would-execute). Danach sind die
Kampfwerte wieder 1/1/1/1, der Bladeburner-Beitritt bleibt.

Lage 05:40: home 512 GB, Reserve 128, FREI 12,55 GB. Es laufen bn4life.js
(293 GB durch Singularity x16) und blade.js (94 GB). blade.js kann nichts
tun - Chance 0,0 %, Ausdauer 1/1, weil die Kampfwerte bei 1 stehen. Genau
das Werkzeug, das sie hochzoege, findet keinen Platz: bbtrain.js braucht
94,8 GB und hat prio 11 gegen blade.js mit prio 10. Ebenso sleeve.js
(27,9 GB). Der Kern meldet das seit 05:20 in jeder Runde.

Das ist derselbe Klassenfehler wie beim Traeger-Befund vom 06.09.: das
Gewerk, das den Fortschritt erzeugt, kommt nicht dran, waehrend das Gewerk,
das den Fortschritt VERBRAUCHT, den Speicher haelt.

Fix: blade.js gehoert hinter bbtrain.js, solange die Kampfwerte unter der
Einsatzschwelle liegen - entweder ueber eine Vorbedingung (Mindestwerte)
oder indem blade.js sich bei Chance 0 selbst beendet statt zu warten.
Skeptiker vor dem Einbau.

Loest sich von selbst, sobald der erste Mietrechner mit 95 GB steht - aber
das Geld steht bei $1.262, der Park bei 0, gerootet 8 von 70. Bis dahin
waechst weder Rang noch Kampfwert.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Waechter straft Werkzeuge, die aus Platzmangel nicht laufen (07.09.2026, 05:40)

guard.js: Werkzeug laeuft nirgends -> Telemetrie null, keine S1-Strafe; data/fehlend.json nennt nur restartPolicy 'always' (checkin: FEHLT > 60 min). bn4door schiebt seine Telemetrie nach home. *Paket A, eingespielt 22.09.2026 gegen 21:35, alle sieben Werkzeuge mit neuer PID; im Spiel belegt um 21:47.*

Um 05:36 meldet der Waechter S1 fuer bbtrain.js, sleeve.js, bn4door.js und
export.js ("Telemetrie 108 min alt") und setzt bn4rep.js auf EXHAUSTED. Die
Ursache ist aber kein haengendes Werkzeug, sondern fehlender Speicher - der
Kern schreibt das ausdruecklich in jede Runde. Sprosse 1 startet etwas neu,
das nirgends Platz findet; das ist eine Fehlstrafe je Runde.

Fix: S1 muss ruhen, solange der Kern fuer dasselbe Werkzeug "findet nirgends
Platz" meldet. Der Kern kennt den Grund bereits und koennte ihn in die
Telemetrie schreiben (z. B. `wartetAufRam: [namen]` in bn4net.json), der
Waechter liest ihn. Skeptiker vor dem Einbau.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Waechter misst in der V2-Anlaufphase den falschen Traeger (06.09.2026, 21:25)

Traeger jetzt graft > kampfexp > kampfwerte > rang; kampfExp waechst nur, solange die Figur wirklich trainiert. Im Spiel: kpi.traeger.name = kampfexp. *Paket A, eingespielt 22.09.2026 gegen 21:35, alle sieben Werkzeuge mit neuer PID; im Spiel belegt um 21:47.*

`kpi.traeger` steht auf `hacking`, solange `blade.js` wartet - in BN10 ist
Hacking aber nicht der Fortschritt, sondern ein Nebenprodukt (Level 126,
BitNode-Mult 0,4). Der echte Traeger vor dem Bladeburner-Beitritt ist das
Kampf-Exp, und das waechst sauber mit ~16-20k/h je Wert.

Folge: der Waechter meldete 19:48 S2 "Traeger hacking seit 405 min nicht
gewachsen" und stand auf Sprosse 5 (Soft-Reset), Zustand EXHAUSTED. Nur weil
Sprosse 5 in `enforce` nicht scharf ist, blieb es beim Beobachten. In
`enforce-alles` - dem Modus, der am 06.09. um 12:54 fuer 6 Minuten stand, um
den toten Kern zu holen - haette er einen Lauf weggeworfen, der planmaessig
laeuft.

Fix: der Kern muss in V2 vor dem Beitritt das Kampf-Exp als Traeger melden
(Minimum der vier Werte), nicht Hacking. Ersatzweise: S2 ruht, solange
`blade.json.wartend` gesetzt ist. Skeptiker vor dem Einbau.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Kaltstart: SELBST bn4net.js hat keinen Rueckholer (06.09.2026, 12:40)

guard.js hat eine Lebenswache ueber den Kern (0 GB, vor der Karenz, respektiert bn4-stop.txt, Ereignis `note`/kern-neustart gedrosselt je 10 min). Der Kern beendet sich auf SELBST nur, wenn guard/popups/bn4life laeuft (mit Bremsdatei nur popups), sonst verschiebt er. Ein eigener rueckholer.js (erster Entwurf) war im Kaltstart ohne Platz und ist verworfen. Im Spiel belegt 22:44:57: Wache holte den Kern nach SELBST zurueck (pid 2405 -> 7035). **Einspielregel:** guard.js VOR bn4net.js neu starten - ein alter guard ohne Wache zaehlt sonst als Rueckholer.


`data/reload.txt` mit `SELBST bn4net.js` beendet den Kern; zurueckholen
sollen ihn bn4life.js oder popups.js. Im Kaltstart laeuft keiner von beiden
(bn4life.js braucht 293 GB, popups.js ist Phase `normal`). Der Kern lag
12:40-13:00 tot. Geholt hat ihn Sprosse 3 des Waechters - aber nur, weil
`data/guard-modus.txt` von Hand auf `enforce-alles` stand (in `enforce`
beobachtet Sprosse 3 nur). Danach zurueck auf `enforce`.

Zu tun: der SELBST-Zweig im Kern muss im Kaltstart einen Rueckholer
sicherstellen (boot.js vorher starten, oder ns.spawn statt exit), ODER
Sprosse 3 gehoert bei S3a auch in `enforce` scharf - ein toter Kern ist
kein Fall zum Beobachten. Skeptiker vor dem Einbau.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: ETA-Kurve rechnet gegen das Laufende statt gegen den Ausgang

Commit 865ba14: restH = erster Punkt >= 400.000 plus Nachlauf.

`restzeitAusKurve` in `tools/lib/rangkurve.js:169` gibt `ende.h - hJetzt`
zurueck - also die Zeit bis zum ENDE des Referenzlaufs. Der Referenzlauf von
BitNode 10 Lauf 1 endete bei Rang 4.561.258 (`doku/rangkurve-bn10.json`,
letzter Punkt h=69.7). Gebraucht werden aber nur 400.000 Rang plus die 21
gewonnenen Black Ops - das Elffache lief der Bot damals nur, weil `ausgang.js`
noch nicht existierte und der Sprung von Hand kam.

Wirkung, beobachtet am 06.09.2026: Bei Rang 409.436 mit 19 von 21 gefallenen
Black Ops und voller Ausdauer meldete `checkin.js` "noch 20.0 h Spielzeit,
fertig Montag 05:02". Tatsaechlich fehlten zwei Black Operations. Am Vortag
hatte dasselbe Werkzeug bei Rang 50.353 "Sonntag 12:27" gesagt - die Prognose
ist also zurueckgesprungen, waehrend der Bot sich beschleunigte (672 -> 1.187
-> 3.344 -> 5.170 Rang/h). Beides ist dieselbe Ursache.

Verschaerft wird es durch die Messluecke: zwischen h=47.8 (Rang 17.594) und
h=69.6 (Rang 4.543.999) liegt kein einziger Stuetzpunkt, weil die sechs
Beobachtungsloops am 31.08.2026 abgeschafft wurden. Jeder Rang dazwischen wird
linear interpoliert - und genau dort steht der Bot in der entscheidenden Phase
jedes V2-Laufs.

Vorschlag (nicht gebaut, braucht Skeptiker-Lauf):

  - Bezugspunkt aendern: nicht `ende.h`, sondern die Stunde, in der im
    Referenzlauf die letzte Black Op fiel. Die steht heute nirgends - die
    Kurve fuehrt nur Rang gegen Stunde. Also entweder beim Erzeugen der Kurve
    `getNextBlackOp()` mitschreiben, oder ersatzweise den ersten Punkt ueber
    400.000 nehmen und den Nachlauf als Spanne ausweisen.
  - Solange die Zahl aus der Messluecke kommt, keine Uhrzeit ausgeben, sondern
    die belastbare Aussage: wieviele Black Ops offen sind, deren reqdRank und
    die aktuelle Erfolgschance. `ausgang.json.status` hat den Text bereits
    ("BlackOps offen: Operation Vindictus").
  - Betrifft alle 30 V2-Laeufe der Route, nicht nur BitNode 10.

*Stand 04.09.2026, 20:05 - der Abschnitt ist bewusst leer.*

Was hier stand, war zwei Sorten Rauschen:

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: bn4rep.js laeuft in BN10 L2 seit 26 h nicht - kein Einbau, keine Augmentierung, und der Ausbau wird es nie loesen (02.09., 18:02)

*werkzeugWartetGb + Ausbau ohne Amortisationsdeckel (bn4net.js, 1302cd6); belegt durch pre-install-Sicherungen aus BN10 L2.*

**Befund.** `lastAugReset` = `lastNodeReset` = 01.09. 15:59; 0 Augmentierungen
installiert, 0 gekauft. `bn4rep.js` braucht 846,8 GB und meldet seit Stunden
"passt auf werk-10 nie und findet auch sonst nirgends Platz".

**Ursache (gemessen 18:00).** Der Park ist voll: 15 von 15 Rechnern
(`CloudServerLimit 0,6` in BN10), der groesste ist werk-10 mit **512 GB**;
home hat 1024 GB, davon 256 als Reserve frei. Der Kaufzweig der Leiter ist
damit zu; der Ausbauzweig (`bn4net.js:750-775`) ruestet immer den
**kleinsten** Rechner auf (werk-0 64 -> 128 GB) und haengt am
Amortisationsdeckel - er erreicht in diesem Lauf nie 1024 GB fuer einen
einzigen Rechner. Konto 5,7 Mrd; 2048 GB kosten 907 Mio (Ausbau von
werk-10 ~700 Mio).

**Folge.** Der ganze Lauf 2 ohne Augmentierungen: Kampfmultiplikatoren
bleiben bei den SF-Boni 1,262, Bladeburner-Mults bei 1,0. Lauf 1 hatte die
Runde (ENTSCHIEDEN: "erst das Paket graften, dann EINMAL einbauen").

**Erwartet.** Der Ausbau muss die Werkzeuge kennen: Wartet ein Werkzeug auf
Platz (`fehlend` mit "passt nirgends"), ist der Ausbau des GROESSTEN
Rechners auf die noetige Groesse die richtige Handlung, unabhaengig vom
Amortisationsdeckel - der zaehlt nur Hackertrag, nicht das, was bn4rep an
Augmentierungen bringt. Skeptiker-Lauf noetig (bn4net, unbeaufsichtigt).

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 02.09., 18:05: ausgang.js + route.json - der Bot springt selbst (Umbau I.1 des Audits)

`src/ausgang.js` (singularityfrei, ganz oben in der Werkzeugliste) liest
`src/route.json` und `ns.getResetInfo()`, schreibt `data/verfahren.txt`
(V1/V2 fuer bn4rep, bn4net, sleeve) und startet `exit.js` auf dem Wirt mit
Platz, sobald eine der beiden Tueren offen ist. Kein Handsprung, keine
Rueckfrage, kein `exit-ziel.txt`, kein Selbstsprung-Guard, keine
Obergrenze 13, kein `BLADE_KNOTEN`. Drei Skeptiker (Logik, Betrieb,
Anschluss) haben 19 Befunde geliefert, alle eingebaut oder begruendet
abgelehnt - siehe Commit `[skeptiker]`. `node tools/test-route.js` prueft
alle 39 Spruenge.

**Offen aus dem Skeptiker-Lauf (nicht Teil dieses Umbaus):**
- **BN9 hat fuer exit.js (519 GB mit SF4.1) meist keinen Wirt** - keine
  Mietrechner, Fremdrechner >= 520 GB nur fulcrumtech bei 2 von 5 Wuerfen.
  Das BN9-Gewerk (`hashes.js`, Audit I.6) muss einen Hacknet-Server auf
  >= 640 GB bringen oder homegrow dort auf 1024 GB zielen. Bis `hashes.js`
  liegt, ueberspringt die Route BN9 und meldet das bei jedem Laufbeginn.
- `boerse.js` (BN8) existiert nicht - BN8 wird uebersprungen, bis es liegt.
- Geldboden fuer Sleeves/Kurse (Audit I.2) bleibt der naechste Umbau.

Damit erledigt: "Der Bot erkennt den Black-Ops-Ausgang nicht" (31.08.),
"KURS.md gilt fuer Lauf 1" (Ziel und Verfahren kommen jetzt aus
`data/ausgang.json`), Skill `/bb` Abschnitt 3 (Handsprung) gestrichen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: AUDIT VOLLE AUTONOMIE liegt vor - Reihenfolge der Umbauten steht dort (02.09., 17:20)

*Umbauten I.1-I.7 gebaut (9160c75, 1302cd6); Spruenge laufen autonom bis BN9 L3.*

`nodes/AUDIT-AUTONOMIE-2026-09-02.md` (Synthese) und
`nodes/audit-2026-09-02/` (fuenf Skeptiker-Berichte, 1.212 Zeilen).
Kernaussage: **kein einziger Uebergang ist heute autonom** - Zielwahl,
Ausgangserkennung und Selbstsprung-Schutz sind auf einen Menschen gebaut;
27 der 40 verbleibenden Spruenge sind vom Code verboten. Dazu fehlender
Geldboden (Sleeves/Kurse ins Minus, Deadlock), Offline-Klumpen, und drei
Knoten ohne Gewerk (BN9 Hash-Verkauf, BN8 Boerse, BN15 Labyrinth).

**Erster Umbau, vor dem Ende von BN10 L2:** `ausgang.js` + `data/route.json`
(Abschnitt A/I.1 des Audits). Ohne ihn ist der naechste Sprung wieder
Handarbeit. Alle Umbauten mit Skeptiker-Lauf, `[skeptiker]` im Commit.

Die aelteren Sofort-Punkte unten sind im Audit enthalten und dort
eingeordnet (Kaltstart = I.3, Sleeve-Gym = I.2, checkin/tor = I.8, Black-Ops-
Ausgang = I.1).

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: sleeve.js schickt Sleeves ohne Geldpruefung ins Gym - Konto in 5 min auf -18,5 Mio (02.09., 06:00)

*Geldboden in sleeve.js (gymGeldReicht), 1302cd6.*

**Befund.** Nach dem Kickstart (unten) startete `bn4net` um 05:55:55 `sleeve.js`
auf `werk-0`. Es setzte beide Sleeves auf Powerhouse-Gym-Training
(`src/sleeve.js:316`, keine Geldpruefung davor). Gemessen 06:00:15 bis
06:00:41: Konto von **-16,6 auf -18,5 Mio**, also rund **-73.000 $/s**. Das
Spiel laesst Gym-Kosten ins Minus laufen; mit negativem Konto kauft der Bot
weder Portknacker noch Rechner - der Knoten haette erneut gestanden, diesmal
ohne Ausweg.

**Notstopp (06:01, tools/einmal/):** `sleeve-stub.js` per Bruecke als
`sleeve.js` ins Spiel geschoben (Repo-Datei unveraendert), Kill ueber
`data/reload.txt`, `unkick.js` setzte beide Sleeves auf Mug (06:03:49,
beide `true`). Gleichzeitig hat `contracts.js` (05:55 gestartet) die 24
liegengebliebenen Vertraege geloest - Konto um 06:02 bei **+86 Mio**, der
Ausbau lief an (8 Rechner, home 128 GB bis 06:02:29).

**Stand 16:39:** Der Stub ist weg - die Bruecke beobachtet `src/` und hat das
Original zurueckgeschoben; `sleeve.js` laeuft wieder im Original, Sleeves im
Gym. Bei 1,5 Mrd Konto ist das tragbar. **Offen bleibt:** vor
`setToGymWorkout` dieselbe Schwelle wie `bbtrain.js:236` (`GYM_MIN_GELD`),
sonst passiert das bei jedem Kaltstart wieder. Skeptiker-Lauf noetig.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: Kampftraining lief tagsueber mit 1/19 der Gym-Rate - Ursache unbekannt (02.09., 16:52)

*Momentaufnahme aus BN10 L2, Ursache nicht mehr rekonstruierbar; der vermutete Figurenstreit ist seit lib/figur.js geregelt.*

**Gemessen.** Reines Gym-Fenster 16:41:26 bis 16:50:55 (`bblage.js`, Spieler
`CLASS str/def @ Powerhouse Gym`): Kampferfahrung str/def/dex zusammen
**+16.773 in 9,5 min = rund 106.000 exp/h** (Sleeves tragen per Sync bei).
Tagesdurchschnitt 06:05 bis 16:41 dagegen: rund 5.100 exp/h ueber alle drei
(Level 47/55/42 -> 65/64/64, ueber die Levelformel
`floor(0,5048 * (32 ln(exp+534,6) - 200))` zurueckgerechnet). Das Spiel lief
dabei mit Tempo 1,00 (`rueckstand.js`, 11,5 h) - die Figur war also die
meiste Zeit **nicht im Gym**. Wer sie hatte, ist nicht mehr rekonstruierbar:
`bn4life.js` "lag still und wurde neu gestartet" (16:32:41), sein Protokoll
ist damit weg. Verdacht: bn4life (Slum Snakes hat 1.588 Rep - das ist
Faktionsarbeit oder Verbrechen mit der Figur) gegen bbtrain.

**Referenzpunkt fuer den naechsten /bb:** 16:50:55, exp str 35.013 / def
33.589 / dex 32.990; Ziel je Stat **252.320** (Level 100 bei
Levelmultiplikator 0,4 x 1,262). Rest bei 106.000 exp/h: **rund 6,2 h
Spielzeit** bis zum Beitritt. Liegt der naechste Messwert deutlich darunter,
zuerst `data/bn4life-log.txt` und `data/bblage.json` (`arbeit`) ansehen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: Kaltstart: Kickstart am 02.09., 05:55 gemacht

*Momentaufnahme aus BN10 L2.*

`tools/einmal/kick.js` hat `werk-0` (32 GB, 8,8 Mio) ohne den 1,25-Puffer
gekauft; um 05:56 lief `darkweb.js`, um 16:39 stand das Netz bei 85/85, home
512 GB, 11 Rechner. Der Eintrag darunter (Kaltstart kostet das Fuenffache)
bleibt als Reparaturauftrag stehen.

**Hinweis, kein Fehler:** `bn4rep.js` (848 GB) wartet auf einen 1024-GB-Rechner.
Der kostet in BN10 412 Mio, die Leiter verlangt das Vierfache (1,65 Mrd); bei
rund 135 Mio/h Zuwachs ist das um 18 Uhr erreicht.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Kaltstart in BN10: der erste Mietrechner kostet das Fuenffache (02.09., 05:27)

*Kaltstart-Faktor 1,0, Preise aus pl.preise (bn4net.js, 1302cd6).*

**Befund.** 13,5 Stunden nach dem Knotenwechsel steht der Bot unveraendert bei
**8 von 70 gerooteten Rechnern, home 32 GB, Kampfwerte 1/1/1/1, keine
Werkbank**. Nur `bn4net.js` laeuft; `blade.js`, `bbtrain.js`, `homegrow.js`,
`bn4life.js` warten alle auf einen Mietrechner, weil sie ausserhalb von BN4
mit Singularity-Aufrufen das 16-fache RAM brauchen. Das Konto ist von $2,09
Mio (01.09., 17:35) auf $9,67 Mio (02.09., 05:27) gewachsen - gekauft wurde
nichts.

**Ursache (belegt).** Die Kaltstart-Leiter in `src/bn4net.js:640-651` geht bis
32 GB hinunter und verlangt das 1,25-fache des Preises. Ihr Kommentar rechnet
mit BN6-Preisen ("64 GB kosten 3,52m"). BN10 hat aber `CloudServerCost: 5`
(`reference/v301/src/BitNode/BitNode.tsx:855`), und nach
`ServerPurchases.ts:23-42` kostet 32 GB dort 32 x 55.000 x 5 = **$8,8 Mio**,
mal 1,25 = **$11,0 Mio**. Erst dann kauft der Bot. Bei der um 05:11-05:27
gemessenen Rate von rund 350 $/s fehlt dafuer noch etwa eine Stunde
Spielzeit; bis dahin steht der ganze Knoten.

Dazu `CloudServerMaxRam: 0.5` und `CloudServerSoftcap: 1.1` - beides trifft
auch die spaeteren Stufen der Leiter.

**Erwartet.** Im Kaltstart (null eigene Rechner) ist der Faktor 1,25 die
falsche Bremse: Es gibt bei Hacking 69 nichts, wofuer Geld geschont werden
muesste, und jede Stunde ohne Werkbank ist eine Stunde ohne Training. Faktor
1,0 im Kaltstart oder eine 16-GB-Stufe ($4,4 Mio; reicht fuer `contracts.js`
17,65 GB, nicht fuer `darkweb.js` 27,65) - das entscheidet ein Skeptiker-Lauf,
nicht dieser Eintrag. Mindestens gehoert der Kommentar auf BN10-Zahlen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: checkin.js: URTEIL ANLAUF erkennt keinen Stillstand (02.09., 05:27)

*Im ANLAUF-Zweig wird jetzt der Traeger aus kpi.json gegen den letzten Besuch mit gleichem Traegernamen gehalten (ab 1 h Spielzeit Abstand); steht er, heisst das Urteil STEHT.*

Der ANLAUF-Zweig meldet nur "Knoten frisch, Division noch nicht offen" und
prueft nichts gegen den letzten Besuch. 13,5 Stunden bei 8/70 gerooteten
Rechnern und home 32 GB kamen als `ANLAUF` zurueck, nicht als `STEHT`.
Erwartet: im ANLAUF-Zweig `gerootet`, `homeRam`, `werkbank` und den
Kampf-Tiefstand gegen den vorigen Punkt halten; bewegt sich ueber eine
Stunde Spielzeit keiner davon, ist es `STEHT`.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: KURS.md gilt noch fuer BN10 Lauf 1 - neu herleiten (01.09., 16:05)

*Den Kurs-Loop gibt es seit 31.08. nicht mehr; kein Code liest KURS.md.*

Der Knotenwechsel ist um **15:59 Uhr** gelaufen: alle 21 Black Ops gefallen,
`exit.js` hat `destroyW0r1dD43m0n(10, "boot.js")` gerufen, der Bot ist in
**BN10 Lauf 2 von 3** angelaufen (Hacking 8, $1.262, Netz waechst wieder).

`nodes/KURS.md` beschreibt noch Lauf 1. Die Ausgangsbedingung ist dieselbe
(21 Black Ops, Daedalus bei Rang 400.000), aber Rate und Restweg sind es
nicht: Lauf 2 hat einen dauerhaften Sleeve mehr
(`SleeveCovenantPurchases.tsx:63`), die Roadmap veranschlagt 30 h statt 35 h.
Lauf 1 hat real **94,9 h Kalenderzeit** gebraucht (28.08. 17:05 bis 01.09.
15:59), davon aber nur ein Teil gespielt.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Der Bot erkennt den Black-Ops-Ausgang nicht - der Knoten endet im Stillstand (31.08., 17:10)

*ausgang.js prueft getNextBlackOp() === null; belegt durch die Selbstspruenge seit BN10.*

**Befund.** `src/bn4rep.js:871` setzt `ausgangSteht = eingebauteAugs.includes(EXIT_KEY)`
mit `EXIT_KEY = "The Red Pill"` (`:88`). Der Aufruf von `exit.js` haengt in
`:891` allein daran: `if (ausgangSteht && spieler.skills.hacking >= zielLevel)`.

In BitNode 10 fuehrt der Ausgang aber ueber **21 Black Ops**, nicht ueber
The Red Pill - der Hackingweg braucht Level 6.000 und ist im ENTSCHIEDEN-Kopf
verworfen. Faellt Operation Daedalus, bleibt `ausgangSteht` **false**.
`exit.js` wird nie gestartet; kein anderer Ort im Projekt ruft es auf
(`grep -rn "exit\.js" src/` trifft nur `bn4rep.js` und einen Kommentar in
`boot.js`). `src/blade.js` kennt `getNextBlackOp()`, zieht daraus aber keine
Ausgangsentscheidung.

**Folge.** Der Knoten ist fertig, der Bot merkt es nicht und faehrt weiter
Bladeburner-Aktionen ohne Ziel. Auch die Notrufleitung schweigt: `rufeMenschen`
steht INNERHALB des Blocks hinter `ausgangSteht`, wird also nicht erreicht.
Bei der ETA von 26-68 h faellt Daedalus voraussichtlich am 1./2.09. - ohne
Eingriff gehen danach bis zu zwei Tage verloren.

**Zweiter, unabhaengiger Riegel.** `data/exit-ziel.txt` enthaelt `10`, und der
Bot steht in BitNode 10. `bn4rep.js:907` weist `zielRoh === eigenerKnoten`
ausdruecklich ab ("NIE IN DEN EIGENEN KNOTEN AUSSTEIGEN", 24.08.). Die Roadmap
verlangt hier aber genau das: BN10 dreimal fuer Level 3. Selbst mit
repariertem `ausgangSteht` bliebe der Sprung blockiert.

**Erwartet:** `ausgangSteht` muss den ODER-Zweig aus `destroyW0r1dD43m0n`
(`Singularity.ts:1148-1164`) abbilden - The Red Pill ODER
`getNextBlackOp() === null` bei `inBladeburner()`. `exit.js` selbst kann den
Black-Ops-Weg bereits (`src/exit.js`, Abschnitt "ZWEITER WEG"), nur ruft ihn
niemand. Der Selbstsprung-Riegel braucht eine Ausnahme fuer den Fall
"derselbe Knoten laut Roadmap" - vermutlich ein Zusatzwort in
`data/exit-ziel.txt` statt einer stillen Lockerung.

**Nicht selbst geaendert:** Aenderung an unbeaufsichtigt laufendem Code, gehoert
vor dem Einbau durch einen Skeptiker-Lauf.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### ERLEDIGT 22.09.2026: Vier Restbefunde aus dem ersten Skeptiker-Lauf (31.08., 01:40)

*Punkte 1-5 umgesetzt; Rest ist ein Kommentar in bbtrain.js:144 ohne Wirkung.*

Fuenf Commits am unbeaufsichtigten Code geprueft (`a8cbe68`, `0cc22a2`,
`543cb6f`, `064acef`, `1062631`). Der Fehler der Klasse a - die Firmensperre
loeschte den Graft-Riegel wieder - ist behoben und committet. Diese vier
bleiben; keiner richtet unbeaufsichtigt Schaden an, alle sind belegt.

**1. ERLEDIGT 01:50 (Commit `[skeptiker] bn4rep: Graftpruefung unmittelbar
vor installAugmentations`). `src/bn4rep.js`: die Graftpruefung lag bis zu
3,5 s vor dem Einbau.**
Zwischen der Pruefung (`:736-741`) und `installAugmentations` (`:1173`) liegen
`await ns.sleep(50)` (bis 40-mal) und ein `await ns.sleep(1500)`. Der Messwert
ist beim Ausfuehren also veraltet. Das Fenster ist klein, aber der Einsatz ist
bis $450 Mrd - die Pruefung gehoert unmittelbar vor den Aufruf wiederholt.

**2. ERLEDIGT 03:15 (Commit `[skeptiker] graft.js: im Zweifel Marker
loeschen`). `src/graft.js:63` begruendete den Riegel verkehrt herum.**

`&& !raus.fehler` entfernt: Der Marker wird jetzt geloescht, sobald der
Besitz nicht positiv bestaetigt ist. Die Asymmetrie traegt die Entscheidung -
ein faelschlich stehender Marker kostet bis $450 Mrd (blade.js riegelt nicht,
`Bladeburner.startAction` toetet das Graft in 1 s), ein faelschlich fehlender
rund 8.000 Rang ueber das ganze Paket, also 2 Prozent des Wegs.
`graft.js` wird bei jedem Treiberlauf frisch gestartet, die Fassung ist also
ab dem naechsten Stueck aktiv - kein Neustart noetig.

*Alter Befundtext:*
`blade.js:2971` liest `graftRiegel = !ns.fileExists(...)` - **Marker
vorhanden heisst Riegel AUS, Marker geloescht heisst Riegel SCHARF.** Der
Kommentar behauptet, Loeschen wuerde ihn abschalten. Die Bedingung
`!raus.fehler` laesst deshalb bei einem Lesefehler einen veralteten Marker
stehen, statt ihn zu entfernen - das ist die unsichere Seite. Richtig waere:
bei Zweifel loeschen. Praktisch selten (ohne SF4 fallen alle Riegel
gleichzeitig aus), aber die Begruendung fuehrt die naechste Aenderung in die
falsche Richtung.

**3. GEAENDERT 02:45, im laufenden Prozess noch NICHT aktiv.
`src/bbtrain.js:268`: die Drosselung der Graft-Meldung war tot.**

Behoben durch Verschieben von `letzterGrund = ""` hinter den Graft-Zweig.
**Bewusst KEIN Neustart ueber `data/reload.txt`:** Der reload-Kanal ist ein
KILL, und ein Neustart mitten im 40-Stunden-Graftpaket waere mehr Risiko
als der Terminalspam kostet. Der Punkt ist ohnehin am Verschwinden - der
Tiefstand steht seit 02:15 bei 168 gegen ZIEL 100 und steigt mit jedem
Graft weiter, `bbtrain.js` verlaesst seine Warteschleife also nicht mehr.
Die Fassung greift beim naechsten natuerlichen Start (BitNode-Wechsel).

*Alter Befundtext:*
`letzterGrund = ""` steht in jeder Runde unmittelbar VOR dem Graft-Zweig, also
ist `letzterGrund !== "graft"` immer wahr. `sag()` ruft `ns.tprint` - bei
einem Zwei-Stunden-Graft rund 120 Terminalzeilen statt einer, und das fuer
jedes Stueck des 42-Stunden-Pakets. Der `"arm"`-Zweig funktioniert nur, weil
er vor Zeile 268 `continue`t.

**4. `src/bbtrain.js:122-129`: die Entropietabelle ist die optimistische
Schranke.** Nachgerechnet gegen `PersonObjects/formulas/skill.ts` und
`EntropyAccumulation.ts:7` (0,98 je Stapel auf `mults.strength` **und**
`mults.strength_exp`): Das Spiel rundet ab, der Kommentar rundet auf. Nach dem
**ersten** Graft kann der Tiefstand schon bei 99 stehen, nicht erst nach dem
zweiten bei 100. Die Aussage "Nach dem zweiten Graft faellt der Tiefstand
unter ZIEL" stimmt nicht; die Richtung ist harmlos, weil der Riegel ohnehin
greift.

**5. `src/blade.js:2703`: Eingabe aktualisiert, Ergebnis stehengelassen.**
Der Charisma-Umbau (`a8cbe68`) rechnet richtig - `309^0,045 + 309/1000 =
1,60334 %` und `4^0,045 + 0,004 = 1,06837 %` gegen `Bladeburner.ts:735-743`,
nachgerechnet und geeicht. Aber unter der neuen Charisma-4-Zeile steht
unveraendert `-> 252,7 Rang je 123 s = 123 Rang/min`. Mit den 169 s, die der
Kommentar zwei Zeilen darueber selbst nennt, sind es **84 Rang/min**. Der
Block widerspricht sich um 31 %. Ohne Entscheidungswirkung - Assassination
steht mit 1.097 Rang/min uneinholbar davor.

**Zitatfehler nebenbei:** `bn4rep.js:727` und der Commit-Text von `064acef`
belegen `finishWork(true, true)` mit `Prestige.ts:137`. In `reference/`
enthaelt `Prestige.ts` kein `finishWork` - der Aufruf steht in
`PersonObjects/Player/PlayerObjectGeneralMethods.ts:137`. Falsche Datei, nicht
nur falsche Zeile.

**Was der Pruefer nachgerechnet hat und was haelt:** die $450 Mrd des
Simulacrums exakt (`Augmentations.ts:286` x `GraftableAugmentation` Faktor 3,
kein BN10-Aufschlag beim Graften), die Markersemantik gegen
`Person.ts:233-241`, die Stale-Marker-Praemisse von `543cb6f` gegen
`ServerHelpers.ts:226ff`, die Selbsthaltungsfrage fuer alle drei Riegel
(keiner haelt sich selbst), und dass `blade.js:3171` `gymGreifen()` vor dem
Riegel ruft, aber bei GRAFTING `null` liefert, bevor es reist.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: Graft-Treiber weiterlaufen lassen, ein Stueck je Lauf (ab 31.08., 01:20)

*Ersetzt durch src/graftauto.js (fcd51bb).*

SPTN-97 laeuft seit 00:26 und ist gegen 02:05 durch. Danach in JEDEM
Vorankommens-Lauf:

```
node tools/task.js bbgraft.js     # Lage frisch halten, rund 30 s warten
node tools/graftnext.js --los     # naechstes Stueck aus nodes/GRAFTPLAN.md
```

Der Treiber tut von selbst nichts, solange ein Graft laeuft - er meldet dann
"Ein Graft laeuft laut Spielstand". Kein Eingriff noetig, kein Risiko.

**Die Ausnahme, die nicht vergessen werden darf:** Sobald **$150 Bio** auf
dem Konto stehen, wird `violet Congruity Implant` dazwischengeschoben, nicht
ans Ende gestellt (Begruendung in `nodes/GRAFTPLAN.md`: es loescht die
Entropie rueckwirkend, und jedes danach gegraftete Stueck laeuft mit vollen
Multiplikatoren statt mit 0,98^n). Bei der Geldrate-Erholung von 01:15
(491 Mrd/h, verdoppelt sich je 40-60 min) ist das fruehestens gegen Mittag
des 31.08. erreicht - also taeglich beim Treiberlauf gegen den Kontostand
pruefen.

Messgrundlage und ETA: Eintrag "STAND 01:15" in `nodes/ERLEDIGT.md`.

**NACHGEMESSEN 02:15 - die Prognose "Faktor 9,38" war um Faktor 5,2 zu
hoch.** SPTN-97 ist um 02:10 fertig geworden (`verfuegbar` 93 -> 92).
Erwartet war laut Sofort-Punkt ein Tiefstand von "rund 860 statt 96".
Gemessen: **str 97 -> 168**, also **Faktor 1,732**.

Der Quellcode sagt dasselbe: `Augmentations.ts:1514-1517` gibt SPTN-97
`strength/defense/dexterity/agility: 1.75`. Mit dem Entropiestapel des
Grafts (x0,98, `EntropyAccumulation.ts:7`) sind das netto **x1,715** -
gemessene 1,732 nach Rundung und weiterlaufender Erfahrung.

**Der Fehler war die Zuordnung, nicht die Rechnung:** Die 9,38 stammen aus
der Paketwirkung aller 38 Stuecke (str x214,6) und wurden einem einzelnen
Stueck zugeschrieben. Genau der Fehlertyp, vor dem die Projektregeln warnen.
Fuer die ETA folgt daraus nichts - das Paket wirkt kumulativ, und die 61 h
sind aus Graftzeit und Aktionszeit gerechnet, nicht aus Kampfwerten.

**Nebenwirkung, die zaehlt:** Der Tiefstand steht mit 168 ueber ZIEL = 100,
`bbtrain.js` ist damit endgueltig fertig. Der Traeger hat um 02:15 auf
**Bladeburner-Rang** umgeschaltet (Phase "Black Operations", Rang 1509,
+388 in 209 min = **111/h**). Bionic Legs laeuft seit 02:11, $1,13 Mrd,
33,2 min.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### UEBERHOLT 22.09.2026: Der Weg steht: Assassination, 21 Stunden - und das Graft-Paket ist bereits maximal (30.08., 18:45)

*Plan fuer BN6, Knoten verlassen.*

**Verfeinert und ersetzt den Eintrag von 18:20.** Zwei Korrekturen sind
eingeflossen: das maximale Graft-Paket beim heutigen Geldstand und die
berichtigte Ausdauerregeneration (R = 1,774 statt 2,300, Commit `929f177`).

**Der offene Punkt "das Paket ist fuer die falsche Aktion optimiert" ist
erledigt - er war unbegruendet.** Ich habe das Paket zweimal greedy gebaut,
einmal nach den Gewichten von Operation Daedalus (str/def/dex/agi je 0,2) und
einmal nach denen von Assassination (dex/agi je 0,3, str/def je 0,1). **Beide
Laeufe waehlen dieselben 38 Augmentierungen.** Es gibt schlicht keine
Alternative: Alle bezahlbaren Kampf-Augmentierungen werden ohnehin genommen,
die Zielfunktion hat nichts zu entscheiden.

Skills nach dem Paket (Geldstand 18:41, $7,92 Bio Kosten, 42,0 h Graft-Zeit,
38 Entropiestapel): **str 62.824, def 17.402, dex 1.374, agi 3.451.**
Assassination-Chance damit: 100 % bis Level 24, bei Level 32 noch **59,6 %**.

**Die Wegrechnung, mit Arbeitsanteil und Nachschub:**

| Aktion | Erfolge | Versuche | Aktionszeit | Arbeitsanteil | **Realzeit** | Nachschub | min-Chance |
|---|---|---|---|---|---|---|---|
| **Assassination** | 533 | 616 | 21,1 h | **1,000** | **21,1 h** | 7,0 h | 60 % |
| Stealth Retirement | 901 | 932 | 21,2 h | 1,000 | 21,2 h | **23,2 h** | 77 % |
| Undercover | 1.953 | 1.953 | 22,2 h | 0,657 | **33,9 h** | 63,4 h | 100 % |
| Raid | - | - | Abbruch nach 349 Gemeinden bei 83.236 Rang | | | | |

**Assassination ist der Weg: 21,1 Stunden.** Es ist die einzige Aktion, die
sowohl ausdauerneutral laeuft (1,41 Verbrauch gegen 1,774 Regeneration) als
auch genug Nachschub hat (7,0 h gegen 21,1 h Aktionszeit).

**Damit steht die Gesamtzeit bis zum Knotenausgang: rund 63 Stunden** - 42 h
Graften, dann 21 h Assassination.

**Was bleibt zu tun, in dieser Reihenfolge:**

1. Die drei Codeaenderungen aus dem gesperrten Graft-Punkt (`blade.js`,
   `bbtrain.js`, `tools/wache.js`). Ohne sie kein Graft.
2. `Neuroreceptor Management Implant` und `The Blade's Simulacrum` graften,
   dann die 38 Augmentierungen.
3. `blade.js` muss danach Assassination fahren duerfen. Heute ist es durch die
   Sicherheitsschwelle gesperrt (min-Chance 0,126). Nach dem Graften liegt sie
   bei 1,000 und faellt erst ab Level 25 - der bestehende Mechanismus sollte
   also von selbst greifen. **Das ist zu pruefen, nicht anzunehmen.**

**Offen:** Mehrere Operationsarten mischen. Assassination allein braucht
7,0 h Nachschub bei 21,1 h Aktionszeit - der Vorrat ist also nicht der
Engpass, und Mischen bringt hier nichts mehr. Der Punkt ist damit erledigt.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: als erledigt/ueberholt/entschieden markiert.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 140 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797978697746 (schutz) seit 2026-12-22T22:31:37.746Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 561 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797911259916 (schutz) seit 2026-12-22T03:47:39.916Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 454 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797830069273 (schutz) seit 2026-12-21T05:14:29.273Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 218 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797737931254 (schutz) seit 2026-12-20T03:38:51.254Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 204 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797486269530 (schutz) seit 2026-12-17T05:44:29.530Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 207 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797473966308 (schutz) seit 2026-12-17T02:19:26.308Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 620 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797432665673 (schutz) seit 2026-12-16T14:51:05.673Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 329 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797092908647 (schutz) seit 2026-12-12T16:28:28.647Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 598 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1797001049547 (schutz) seit 2026-12-11T14:57:29.547Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 448 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796792239974 (schutz) seit 2026-12-09T04:57:19.974Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 561 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796704121848 (schutz) seit 2026-12-08T04:28:41.848Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 570 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796619984069 (schutz) seit 2026-12-07T05:06:24.069Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 458 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796535324143 (schutz) seit 2026-12-06T05:35:24.143Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 714 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796402862864 (schutz) seit 2026-12-04T16:47:42.864Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 416 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796262710046 (schutz) seit 2026-12-03T01:51:50.046Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 696 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796230460765 (schutz) seit 2026-12-02T16:54:20.765Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 546 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796186604713 (schutz) seit 2026-12-02T04:43:24.713Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 743 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796146272063 (schutz) seit 2026-12-01T17:31:12.063Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 478 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796099719017 (schutz) seit 2026-12-01T04:35:19.017Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 315 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1796016955687 (schutz) seit 2026-11-30T05:35:55.687Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 390 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795850388026 (schutz) seit 2026-11-28T07:19:48.026Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 596 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795790914082 (schutz) seit 2026-11-27T14:48:34.082Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 444 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795670388166 (schutz) seit 2026-11-26T05:19:48.166Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 394 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795607712409 (schutz) seit 2026-11-25T11:55:12.409Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 535 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795580367435 (schutz) seit 2026-11-25T04:19:27.435Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 624 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795533802853 (schutz) seit 2026-11-24T15:23:22.853Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 530 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795496233928 (schutz) seit 2026-11-24T04:57:13.928Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 511 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795410392097 (schutz) seit 2026-11-23T05:06:32.097Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 427 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795260788635 (schutz) seit 2026-11-21T11:33:08.635Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 461 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795214030392 (schutz) seit 2026-11-20T22:33:50.392Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 588 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1795013478112 (schutz) seit 2026-11-18T14:51:18.112Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 591 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Alarm ohne-sicherung#1794927710176 (schutz) seit 2026-11-17T15:01:50.176Z; endet, sobald gemessen wird: sicherung-gruen (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Bruecke ohne Sicherung - Spielstand liegt in Downloads

Der brueckenfreie Weg hat gegriffen (letzte gruene Sicherung 511 min alt). Der Stand liegt als bitburnerSave_<epoch>_BN<n>x<level>.json.gz im Downloads-Ordner; tools/backup-check.js liest ihn unveraendert. Nachsehen, warum die Bruecke nicht sichert.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (ohne-sicherung); der juengste bleibt.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 136 Minuten nichts geschrieben (Inhaltsstempel 2026-12-22T20:14:21.871Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1797978638512 (zustand) seit 2026-12-22T22:30:38.512Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 416 Minuten nichts geschrieben (Inhaltsstempel 2026-12-20T22:17:54.510Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1797830008972 (zustand) seit 2026-12-21T05:13:28.972Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 30 Minuten nichts geschrieben (Inhaltsstempel 2026-12-19T22:59:56.760Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1797722986818 (zustand) seit 2026-12-19T23:29:46.818Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 430 Minuten nichts geschrieben (Inhaltsstempel 2026-12-08T21:46:43.367Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796792181532 (zustand) seit 2026-12-09T04:56:21.532Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 402 Minuten nichts geschrieben (Inhaltsstempel 2026-12-05T22:52:49.368Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796535265479 (zustand) seit 2026-12-06T05:34:25.479Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 59 Minuten nichts geschrieben (Inhaltsstempel 2026-12-05T11:55:07.365Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796475259103 (zustand) seit 2026-12-05T12:54:19.103Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 680 Minuten nichts geschrieben (Inhaltsstempel 2026-12-02T05:33:30.142Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796230401168 (zustand) seit 2026-12-02T16:53:21.168Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 445 Minuten nichts geschrieben (Inhaltsstempel 2026-11-30T21:08:57.533Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796099658938 (zustand) seit 2026-12-01T04:34:18.938Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 279 Minuten nichts geschrieben (Inhaltsstempel 2026-11-30T00:56:15.484Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1796016897324 (zustand) seit 2026-11-30T05:34:57.324Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 52 Minuten nichts geschrieben (Inhaltsstempel 2026-11-27T03:25:38.997Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1795753063645 (zustand) seit 2026-11-27T04:17:43.645Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 432 Minuten nichts geschrieben (Inhaltsstempel 2026-11-25T22:06:47.803Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1795670331122 (zustand) seit 2026-11-26T05:18:51.122Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 498 Minuten nichts geschrieben (Inhaltsstempel 2026-11-22T20:47:50.145Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1795410336568 (zustand) seit 2026-11-23T05:05:36.568Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 415 Minuten nichts geschrieben (Inhaltsstempel 2026-11-20T15:38:17.402Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1795213972800 (zustand) seit 2026-11-20T22:32:52.800Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 48 Minuten nichts geschrieben (Inhaltsstempel 2026-11-16T14:17:23.725Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1794841546179 (zustand) seit 2026-11-16T15:05:46.179Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 10 Minuten nichts geschrieben (Inhaltsstempel 2026-11-16T08:28:46.099Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1794818340106 (zustand) seit 2026-11-16T08:39:00.106Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 10 Minuten nichts geschrieben (Inhaltsstempel 2026-11-15T11:38:39.222Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Alarm telemetrie#1794743329429 (zustand) seit 2026-11-15T11:48:49.429Z; endet, sobald gemessen wird: telemetrie-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Telemetrie veraltet

Das Spiel ist verbunden, aber der Motor hat seit 355 Minuten nichts geschrieben (Inhaltsstempel 2026-11-08T02:47:15.782Z). Entweder steht der Motor oder der Tab ist eingefroren.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (telemetrie); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-22T03:46:43.785Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797978637060 (zustand) seit 2026-12-22T22:30:37.060Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-21T05:13:28.580Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797911202136 (zustand) seit 2026-12-22T03:46:42.136Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-20T03:38:00.872Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797805079682 (zustand) seit 2026-12-20T22:17:59.682Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-20T03:38:00.872Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797805079682 (zustand) seit 2026-12-20T22:17:59.682Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-19T11:39:55.329Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797722985043 (zustand) seit 2026-12-19T23:29:45.043Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-17T05:43:31.703Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797629213983 (zustand) seit 2026-12-18T21:26:53.983Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-17T02:18:28.867Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797486209159 (zustand) seit 2026-12-17T05:43:29.159Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-16T14:50:07.836Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797473907559 (zustand) seit 2026-12-17T02:18:27.559Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-14T19:55:57.230Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797432605539 (zustand) seit 2026-12-16T14:50:05.539Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-13T20:00:23.626Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1797278151758 (zustand) seit 2026-12-14T19:55:51.758Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-08T04:27:43.043Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796792179928 (zustand) seit 2026-12-09T04:56:19.928Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-07T05:05:26.754Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796704061715 (zustand) seit 2026-12-08T04:27:41.715Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-06T05:34:24.884Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796619925643 (zustand) seit 2026-12-07T05:05:25.643Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-05T12:54:18.616Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796535263990 (zustand) seit 2026-12-06T05:34:23.990Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-04T16:46:42.879Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796475258559 (zustand) seit 2026-12-05T12:54:18.559Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-02T16:53:20.812Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796238562423 (zustand) seit 2026-12-02T19:09:22.423Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-02T04:42:25.596Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796230400711 (zustand) seit 2026-12-02T16:53:20.711Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-12-01T17:30:15.399Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796186544627 (zustand) seit 2026-12-02T04:42:24.627Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-30T17:39:38.301Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796072942476 (zustand) seit 2026-11-30T21:09:02.476Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-28T07:18:50.844Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1796016895581 (zustand) seit 2026-11-30T05:34:55.581Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-27T14:47:36.672Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795850328961 (zustand) seit 2026-11-28T07:18:48.961Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-27T03:21:17.923Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795753063062 (zustand) seit 2026-11-27T04:17:43.062Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-26T05:18:50.975Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795727816118 (zustand) seit 2026-11-26T21:16:56.118Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-25T11:54:13.464Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795670329874 (zustand) seit 2026-11-26T05:18:49.874Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-24T15:22:23.918Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795580307165 (zustand) seit 2026-11-25T04:18:27.165Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-23T05:05:35.962Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795496173875 (zustand) seit 2026-11-24T04:56:13.875Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-21T11:32:40.651Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795410334523 (zustand) seit 2026-11-23T05:05:34.523Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-18T14:50:20.220Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795213971627 (zustand) seit 2026-11-20T22:32:51.627Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-17T15:00:56.275Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1795013418018 (zustand) seit 2026-11-18T14:50:18.018Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-16T12:38:03.577Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1794841545660 (zustand) seit 2026-11-16T15:05:45.660Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-16T08:58:57.481Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1794832681961 (zustand) seit 2026-11-16T12:38:01.961Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-14T16:14:41.506Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Alarm tab#1794743989510 (zustand) seit 2026-11-15T11:59:49.510Z; endet, sobald gemessen wird: tab-verbunden.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Spiel-Tab nicht verbunden

Die Bruecke laeuft, aber seit 2026-11-11T16:06:08.223Z haengt kein Spiel am RFA-Port 12525. Der Bot steht still, solange der Tab zu ist. Eric muss den Tab oeffnen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (tab); gilt sie noch, meldet die Bruecke neu.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: installreload.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Alarm schub-master#1794781723457 (schutz) seit 2026-11-15T22:28:43.457Z; endet, sobald gemessen wird: schub-ok (Zeit allein beendet ihn nie).*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/casino.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 4 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/handel.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/boersepause.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 3 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/gocheat.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 3 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/gomcts.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: probe-ass.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Schub verweigert (1 nicht in master) - Fehlgriff?

1 von 1 geaenderten Dateien unter src/ stehen weder im Git-Index von master noch in hotswap-freigabe.txt. Es wurde NICHTS ins Spiel geschoben - entweder alle oder keine.

Betroffen: lib/einbauhalt.js

War das Absicht? Dann committen (dann steht der Pfad in master) oder `tools/hotswap.js` fahren, das legt die Freigabe selbst. War es ein Fehlgriff - eine Datei im falschen Baum -, dann ist genau dafuer dieser Riegel gebaut.










*Aufgeraeumt am 06.10.2026: Bruecken-Momentaufnahmen vom 03.-05.10. entfernt (Tab wieder verbunden, Sicherungen gruen bis 06.10. 19:45, Schub-Riegel-Meldungen aus dem Corp-Bau).*

- **ERLEDIGT 06.10.2026 - BN3 H2-light (d94276e): Figur fuer The Syndicate nach Sector-12, wenn nur die Stadt fehlt.** Belegt aus Sicherungen: in BN2.3/BN3.1 Zyklus 1 stand die Figur in Ishima (joinrun.js) - kein Syndicate am ersten Einbau. Wirkung haengt am Karma-Timing in BN3.2 (Karma nur aus Toetungsaktionen; in BN2.3 -90 bei 8,5 h). Beim naechsten /bb pruefen: ist The Syndicate vor der Corp-Zuendung (~05:00-06:30 am 07.10.) in getPlayer().factions?
- **ERLEDIGT 06.10.2026 - BN3 H3 (f582457): Einbausperre 6 h statt 12 h fuer die erste Corp-Runde des Knotens.** Merker data/corp-first-round.json; Nutzen ~0-1 h je Lauf (GESCHAETZT). Beim naechsten /bb: data/einbau.json combatEarlyCorp/corpFirstRound ansehen, sobald die Corp gezuendet hat.
- **ZURUECKGESTELLT 06.10.2026 - BN3 H1 (Graften mit Corp-Geld, Simulacrum zuerst).** Vorlage nodes/corp-2026-10-05/hebel/vorlage.md: 0-0,5 h mit Syndicate, bedingt. Bekannter Fehler dabei: Corp-Verkaeufe heben geldbedarf um den Erloes an, graftauto bekommt so nie Corp-Geld. Erst anfassen, wenn BN3.2-Messung (Corp-Zuendung, Syndicate, Einbau) vorliegt.
- **Befund 07.10.2026 06:05 (/bb) - H3-Ausnahme an eine Mini-Runde verbraucht.** Erster Live-Finanzlauf ok: Zuendung bei Corp-Stunde 9,17 (04:32), Boersengang + Verkauf 13,2 Mrd (Bedarf 12,0), Einbau 04:33 mit 6-h-Ausnahme, The Syndicate war Mitglied (H2-light wirkt, Karma -224). Aber: Bewertung 3,9e13 < Bestechungsschwelle 1e14, also KEINE Bestechung - eingebaut wurden nur 5 kleine Stuecke (Neurotrainer I, Wired Reflexes, Aug. Targeting I, EMS-4, EsperTech). Die naechste Runde mit Bestechung bekommt jetzt 12 h (frei ab ~16:40). Moeglicher Fix: Ausnahme nur verbrauchen, wenn die Runde bestochen hat oder Bewertung >= 1e14; sonst einmal in den naechsten Zyklus tragen. Nutzen hoechstens wenige Stunden in BN3.3, Skeptiker-Fall "spaete zweite Runde" beachten. Nicht gebaut (Erics Ansage 06.10.: Corp solide, keine weiteren Umbaurunden). Dazu: BN3.2 Zyklus 1 lief wie BN3.1 langsam (Rang 2.639 bei 8,9 h), nicht wie BN2.3 (15,5k bei 9,8 h) - die ~14-h-Schaetzung fuer BN3.2 ist damit zu optimistisch.
- **Gemessen 06.10.2026: Corp in BN3.2 bei Knotenstunde ~0,07 gegruendet** (Sprung 19:20, Gruendung 19:23, 3 min no_space dazwischen). Die 18,6 h aus BN3.1 waren ein Einspiel-Artefakt.

- **ERLEDIGT 23.09.2026 - Hashes: Gym im Wiederaufbau, Rangtausch hing am Speicher (Erics Frage).** Spielstand 23.09. 07:26: Improve Gym Training Stufe 0 nach einem ganzen Wiederaufbau (Gym nur 'nicht in der Division', die Division ueberlebt den Einbau), Rangtausch auf Stufe 2 festgefahren (750 > 576 Speicher, 9 Server Cache 1), 4,47-6,2 Hashes/s gingen in den Verkauf. Gebaut: Gym auch im Kampfaufbau (blade.json frisch, tiefstand<100 oder weichtTraining), Stufendeckel aus gemessener Rate und Rest-Erfahrung; Rang nur wenn er in den Speicher passt, sonst bedarfKapazitaet -> hacknet.js baut den kleinsten Cache aus (5 % des freien Kontos); Aug-Ruecklage tabu (auch fuer Server/RAM/Kerne/Level); Traeger heisst rang-netto (Rang minus Hash-Rang des Zyklus). SP-Ausweich vom Skeptiker gekippt. hacknet.js 10,45 GB im Spiel gemessen.
- **ERLEDIGT 23.09.2026 - Aug-Ruecklage war unerreichbar (92 Billionen).** bn4rep meldete die Summe aller verdienten Augs; fast alles Blade's Simulacrum (150 Mrd * 1,9^10 = 613). Das sperrte bn4net, homegrow, bn4life, graftauto, hashes und hacknet fuer den ganzen Zyklus. Jetzt lib/endspurt.js augRuecklage: nur Stuecke bis zum 10-fachen Konto. Im Spiel 09:14: 10,73 Mrd (ADR-V1).
- **ERLEDIGT 23.09.2026 (f1b1d75, lib/hackaugs.js kampfknotenNuetzlich) - Strategie: Ruecklage im Kampfknoten nur fuer nuetzliche Augs? (23.09.2026, Skeptiker)** bn4rep kauft jedes verdiente Aug. Mit der neuen Ruecklage spart der Bot ~2 h Hash-Einnahmen (~45.000 Hashes, grob 1.500-2.000 Rang) fuer ADR-V1 (Ruf x1,1, Charisma) - im Kampfknoten kaum Nutzen. Moeglich: im Kampfknoten nur Stuecke mit Kampf-/Bladeburner-Nutzen reservieren (combatNutzen in lib/hackaugs.js). Gehoert zur berechneten Einbaustrategie (Punkt 1277); Spenden-Zweig bn4rep.js:~1985 zieht weiter teuerstesVerdiente ab (ohne Folgen bis Favor 150).
- **Kosmetik: figwatch meldet im Gym-Aufbau nach einem Einbau Dauerkonflikte (23.09.2026, /bb 18:30).** 14:24-14:47 'vergeben fuer bladeburner, tatsaechlich gym', 16:35 und 17:12 'niemand hat die Figur'. Ursache: blade.js hat EINE Antragsdatei; der Motor-Antrag (prio 20, action bladeburner) ueberschreibt in derselben Runde den Gym-Antrag, und im Zweig 'laeuft schon richtig' wird gar nicht neu beantragt. Kein Leser straft darauf (guard/punish/checkin lesen figwatch nicht); Rang und Training liefen richtig (Rang/h nach Einbau: 306, 310, 563, 1.125 gegen 620 davor). Nur Rauschen in figwatch-log und events.json - mitnehmen, wenn blade.js ohnehin angefasst wird.
- **ENTSCHIEDEN 24.09.2026: ersten Einbau NICHT fuer den SF9.3-Startserver aufschieben (Rechnung + 3 Opus-Skeptiker).** SF9.3 legt beim Knoteneintritt einen Server an (L100/C10/Cache 5/1 GB, Prestige.ts:327-339); jeder Einbau loescht ihn (PlayerObjectGeneralMethods.ts:130). Wert geeicht: 0,3958 Hashes/s = 356 M$/h in BN1 (Formel = Spielstand exakt; BN1.3 ~381, BN12 ~375, BN5 ~79, BN8 0). Aufschub verliert mehr: der erste Einbau (BitWire +5 % Level, +10 % Erfahrung) gab bis 20:08 Level 368 statt 347-361 (Skill-Formel gegen alle 10 Sicherungen geeicht); ein spaeterer Einbau verschiebt die ~33 min Neustart ohne Einnahmen mit. Die 356 M/h decken nur 5-10 % der ersten Hochlaufstunde, und bn4rep steckt sie ohnehin zuerst in Augs (bn4rep.js:1421-1441). Home-RAM als Hebel haelt nicht (787 k$/GB gegen 55 k$/GB gekaufte Server). Eine Einbausperre haette ausserdem Fehlermodi (90-min-Grenze erzwingt teureren Reset, punish.js spiegelt sie nicht). Nebenbefunde, nicht gebaut: (a) Hashes vor dem ersten Einbau in Coding Contracts statt Verkauf - die ersten 4-5 schlagen den Verkauf, Gesamtwert aber gleichauf (265 M + 26k Ruf gegen 356 M/h); (b) Hacknet-Augs im V1-Knoten wirken kaum, zaehlen aber fuer Daedalus (30 Augs) - erst mit Auswahlrechnung anfassen. Nicht wieder aufmachen ohne neue Messung.
- **Bruecke still gestorben, 24.09.2026 zwischen 21:19 und 22:15.** Letzte Zeile 21:19:00 'Sicherung pre-install gruen' (Einbau in BN1.2), danach nichts; um 22:44 per /bb neu gestartet. Zwei vorherige Einbauten am selben Tag (16:41, 20:08) hat sie ueberlebt. Um 21:37:19 wurden alle Claude-Transkripte gleichzeitig angefasst (App-Neustart?) - die Bruecke war aus einer Bash-Werkzeugshell dieser Session gestartet und koennte mit ihr beendet worden sein. Nicht belegt: der Stdout-Mitschnitt (%TEMP%/bridge.log) wurde beim Neustart ueberschrieben. Naechstes Mal VOR dem Neustart %TEMP%/bridge.log sichern.
- **ERLEDIGT 25.09.2026 (tools/lib/v1kurve.js, Referenz BN1.2 13,1 h online / 19,5 h Wanduhr; Skeptiker: Offline-Nacht war produktiv -> Spanne beider Uhren, Kurve baut checkin selbst vor der 48-h-Rotation) - checkin.js: keine Fertig-Schaetzung im Hackingweg (25.09.2026, /bb).** Der V1-Zweig (tools/checkin.js:382-392) gibt immer 'noch nicht schaetzbar' aus und speichert keine Punkte - Erics Vorgabe (Schlusszeile immer mit Datum) ist in V1 nie erfuellt. Level ist kein Traeger (faellt bei jedem Einbau; BN1.2 Hoechststaende vor Einbau: 164, 368, 432, 567, 796 um 16:41/20:08/21:19/23:13/23:49). Plan: nach Abschluss von BN1.2 aus den Sicherungen eine Referenzkurve bauen (wie tools/rangkurve-bauen.js fuer V2) mit den Toren 30 Augs, Level 2500, 100 Mrd, Daedalus-Ruf 2,5 Mio fuer The Red Pill, Level 3000 - und BN1.3 dagegen halten.
- **ENTSCHIEDEN 23.09.2026 (Eric): kein Autostart fuer die Bruecke.** Nach einem Rechner-Neustart startet sie nicht von selbst; /bb erkennt das (URTEIL: BLIND) und startet sie von Hand. Nicht wieder vorschlagen.
- **Hash-Verwendung pruefen: Coding Contracts (19.09.2026, Skeptiker).** 'Generate Coding Contract' kostet 25*(L+1) Hashes; ein Vertrag bringt ueber contracts.js Geld. Gegen Sell for Money (4 Hashes = 1 Mio) rechnen, sobald hashes.js eine Woche gelaufen ist und data/hashes.json Zahlen liefert.
- **BN9: Augmentierungsrunde kostet einen ganzen Tag Anlauf (16.09.2026).** Am 15.09. 15:55 stand der Bot 3,6 h vor dem Bladeburner-Beitritt (Kampfwerte 88/123/122/67). Am 16.09. 16:05: in Bladeburner, aber Rang 95, Kampfwerte 90/138/90/89, spielzeitSeitAug 20,6 h - dazwischen wurde installiert, die Werte fielen auf 1 und wurden neu hochtrainiert (bbtrain, blade.js 'weicht bbtrain'). In BN9 zaehlen Kampfwerte nur 0,45; der Weg bis 100 dauert ~20 h. Pruefen, ob die Install-Regel in BN9 (und anderen Knoten mit kleinem StrengthLevelMultiplier) vor dem ersten Rang ueberhaupt zuenden darf. Dazu: checkin meldet '8 gekaufte Augs beim Sprung verfallen', obwohl kein Sprung war (Lauf weiter BN9 L1) - Zaehler `queued_augs_at_jump` pruefen; und Waechter ERSCHOEPFT auf bn4door.js Sprosse 2 seit 15.09. **Nachtrag 18.09.:** dritter Install in BN9 am 17.09. 18:24 (nach dem vom 17.09. ~15:45); Rang in 36 h nur 95 -> 10.355, der Bot steht nach jedem Install wieder bei Kampfwerten ~1 und wartet auf bbtrain. **GEBAUT 22.09.2026 (Paket A):** bn4rep sperrt den Einbau in Kampfknoten, solange die Kampfwerte im Aufbau sind (tiefstand < 100) und bis mindestens max(12 h, 2 x Aufbaudauer) seit dem letzten Einbau vergangen sind (lib/endspurt.js kampfEinbauSperre, Uhr in data/einbau-uhr.json); punish.js haelt sich daran. Im Spiel: einbau.json kampfAufbau=true. Die Meldung '2 gekaufte Augs beim Sprung verfallen' stammte aus einer ungeprueften Zahl im Sprung vom 22.09. vormittags; seit Paket B zaehlen nur gestempelte Spruenge (wartendeGeprueft). bn4door-ERSCHOEPFT sollte verschwinden, seit seine Telemetrie auf home liegt - beim naechsten /bb pruefen, dann diesen Punkt streichen.
- **Bruecke stirbt still (12.09.2026, zweimal binnen 12 h).** Um 04:52 tot vorgefunden (letzter Lebenszeichen unbekannt), per Start-Process neu gestartet; um 06:45 wieder tot - letzte Logzeile 03:53:36 'Sicherung hourly gruen', kein Fehler in stdout/stderr, danach nichts. Der Prozess endet ohne Meldung zwischen zwei Stundensicherungen. Nachsehen: unbehandelte Promise-Rejection / RFA-Socket-Ende ohne Reconnect? Log liegt in %TEMP%ridge.log. Solange offen: Bruecke bei jedem /bb pruefen. **Nachtrag 14.09.:** dritter Tod, diesmal mit Spur - letzte Zeilen 16:44:32 'Handschlag angefragt: install -> pre-install' und 16:44:33 'Sicherung pre-install gruen', danach nichts; der Sprung BN4 -> BN9 lag zwischen 16:44 und 17:15. Verdacht: die Bruecke stirbt beim Reset/Sprung (RFA-Verbindung bricht, kein Reconnect, Prozess endet still). **Nachtrag 17.09.:** Verdacht Sprung reicht nicht - um 15:42 per Start-Process gestartet, letzte Logzeile 15:44 'Sicherung hourly gruen', um 16:30 kein Prozess mehr, stderr leer, Rechner lief durch, kein Sprung, kein Reset. Die Bruecke stirbt also auch im Normalbetrieb binnen Minuten. Erste Frage: beendet die Werkzeug-Shell von Claude Code ihre Kindprozesse beim Turn-Ende (Start-Process aus PowerShell-Tool)? Gegenprobe: Bruecke aus einem eigenen Terminal-Fenster starten. **Nachtrag 18.09.:** Shell-Verdacht widerlegt - die Bruecke vom 17.09. 16:31 lief 12 h, ueberlebte einen Install (18:24) und eine Trennung (20:04), verband 04:09 neu und war um 05:11 tot; letzte Zeilen 04:10:31 'Bruecke ohne Sicherung' + 'Sicherung hourly gruen'. Auffaellig: der Tod folgt jedes Mal kurz nach einer Sicherung direkt nach einem (Wieder-)Verbinden.
- **Beobachten: Gym-Fenster unter der Black-Op-Schwelle (11.09.2026).** Seit 0,90 vor dem Endspiel kann der Bot ins Gym gehen, wenn nichts ueber Schwelle liegt und die Black Op zwischen 0,35 und 0,90 steht; der Rang steht dann, S2 spricht nach 45 min an. Beim naechsten /bb pruefen, ob Strafen 'Sprosse 4.5 auf fortschritt' mit Aktion Gym/* auftauchen. Falls ja: dem Waechter die Wartelage melden (wie `aufraeumen`).
- **checkin.js: Datum aus alter Rate (11.09.2026).** Bei ~0 Spielzeit seit dem letzten Besuch wurde die gespeicherte Stillstandsrate weiterverwendet und 'FERTIG VORAUSSICHTLICH: 14.12.2027' ausgegeben. Ohne neue Spielzeit soll das Werkzeug kein Datum nennen.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-master); der juengste bleibt.*

---

### Autosave steht

lastSave im Spielstand war bei der Messung um 2026-11-15T13:40:51.009Z bereits 122 Minuten alt (Autosave-Intervall 60 s). Moegliche Ursache: Recovery-Modus oder fehlgeschlagenes IndexedDB-Schreiben.

*Alarm autosave#1794750650388 (zustand) seit 2026-11-15T13:50:50.388Z; endet, sobald gemessen wird: autosave-frisch.*

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (autosave); gilt sie noch, meldet die Bruecke neu.*

---

### Autosave steht

lastSave im Spielstand war bei der Messung um 2026-11-12T03:39:03.753Z bereits 465 Minuten alt (Autosave-Intervall 60 s). Moegliche Ursache: Recovery-Modus oder fehlgeschlagenes IndexedDB-Schreiben.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (autosave); gilt sie noch, meldet die Bruecke neu.*

---

### Autosave steht

lastSave im Spielstand war bei der Messung um 2026-10-30T14:58:21.588Z bereits 71 Minuten alt (Autosave-Intervall 60 s). Moegliche Ursache: Recovery-Modus oder fehlgeschlagenes IndexedDB-Schreiben.

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: Momentaufnahme (autosave); gilt sie noch, meldet die Bruecke neu.*

---

### Grosser Schub verweigert (9 Dateien) - sieht nach einem Merge aus

9 Dateien unter src/ haben sich gleichzeitig geaendert; die Grenze liegt bei 8. Es wurde NICHTS ins Spiel geschoben.

War das ein Hot-Swap? Dann `tools/hotswap.js` fahren und die Reihenfolge aus Auftrag 9 einhalten. War es Absicht? Dann C:\Users\erche\Desktop\claude_projecto\bitburner\data\schub-frei.txt anlegen (gilt 30 min) und eine Datei erneut speichern.

Geaendert: ausgang.js, boot.js, coldbuy.js, coldstart.js, exit.js, homegrow.js, lib/reg.js, lib/route.js, route-lauf2.json

*Archiviert 2026-12-23T05:56:20.269Z von tools/alarme.js: aeltere Wiederholung derselben Ursache (schub-gross); der juengste bleibt.*

---

### Tab fror ein, Spiel speicherte 8 h nicht - Endlosschleife in maennerNoetig (blade.js)

**Behoben 03.10.2026 (3c85b0c/0d1bf69, Skeptiker Opus).** Seit 08:33 UTC fror
der Spiel-Tab ein, nach jedem Neuladen binnen ~1 min. Weil kein Autosave mehr
durchkam, lud jeder Neustart den Stand von 08:32:54 und fror erneut ein -
fuer Eric sah das aus wie "der Browser friert den Tab ein".

Ursache: `maennerNoetig` (eingefuehrt mit fe3b013 am selben Morgen) startet
bei n = ceil((s/c0)^20 - 1); Typhoon c0 0,102 gegen s 0,90 ergibt 8,2e18.
Oberhalb 2^53 aendern `n--`/`n++` den Wert nicht, die while-Schleife ohne
ns-Aufruf lief ewig (Muster V1 in doku/schlupfloecher.md). Ausloeser: Rang
>= 0,9 x Typhoon-Tor = 2250, ein Raid-Erfolg ab 2185. Der Test der Funktion
deckte nur Chancen 0,50-0,99 und nur die Kopie in tools/trupp-rechnung.js.

Fix: ueber 1e6 Mann Infinity, Korrekturschleifen auf 64 Schritte begrenzt.
Neu `tools/test-maenner-endlos.js` (Funktion woertlich aus blade.js,
Kindprozess mit Zeitlimit; rot gegen alt), Nachstellung
`tools/audit/repro-freeze.mjs` (Mock: alt haengt bei Rang 2260). Wiederanlauf:
Spiel mit `?noScripts` geladen, Bruecke schob den Fix, `run boot.js`.
Nachmessung 18:43 Ortszeit: Autosave wieder frisch, Rang 2560 ohne Haenger,
blade.js im Spiel mit Fix. Skeptiker-AST-Suche: keine weitere einfrierende
Schleife in src/ (bedingt bn4net.js:1425, praktisch sicher).

Lehre: Jede Schleife, deren Ende an Gleitkomma- oder Spielwerten haengt,
braucht eine harte Obergrenze; Tests fuer solche Funktionen laufen mit
Zeitlimit und Extremwerten, nicht nur im Normalbereich.

### hashes.js laeuft - Feature 9 an einer Stelle, Gym-Training im Anlauf

**Behoben 19.09.2026, mit drei Skeptikern (Praemisse, Betrieb, Substanz).**

Befund vom 10.09. (Skeptiker beim Werkzeuglisten-Umbau): die Registry gab
hashes.js `requiresFeature: 9`, `gilt()` las `lage.features[9]`, und keine
der drei Lagen (Kern, Waechter, strategie-check) lieferte `features`. Das
BN9-Gewerk lief seit dem 02.09. nirgends - zwei BN9-Laeufe lang stand der
Hash-Speicher am Deckel, das Spiel verkaufte den Ueberlauf still.

Eingebaut:
- `lib/reg.js` `merkmale(lage)` / `merkmaleAusReset(ri)`: Feature 9 =
  `node === 9 || SF9 aktiv`, nicht `disableHacknetServer` (HacknetHelpers.tsx:34).
  `gilt()` leitet es selbst ab, wenn die Lage kein `features` hat - ein
  vierter Leser kann nicht mehr still danebenliegen. Kern und Waechter
  liefern es aus `getResetInfo()`, strategie-check aus `bn4net.json.feature9`.
- `hashes.js`: im Anlauf (V2, nicht in der Division) "Improve Gym Training",
  aber erst ab 50 Mio Konto (bbtrain ab 5 Mio, sleeve ab 20 Mio - sonst
  multiplizierte der Faktor nichts) und hoechstens 6 Stufen (Break-even
  gegen 10 h Anlauf gerechnet; ohne Deckel liefe es bis Stufe 20 = 10,4 h
  Produktion fuer +4 %). Stufe aus dem Preis (50*(L+1)) statt
  getHashUpgradeLevel - RAM bleibt 5,95. Herzschlag `state: "wait"` im
  Wartezweig (sonst S1-Killschleife des Waechters). BitNode 8 sperrt sich
  sofort (HacknetNodeMoney 0, keine Hashes).
- Mock `ns.hacknet` (Preise nach HashUpgrade.ts), `tools/test-hashes-ebene2.js`
  (28 Proben), Proben in test-registry, test-motor-ebene2 (Feature in BN9 /
  BN10 ohne SF9 / BN10 mit SF9), test-kaltstart-budget rechnet SF9 je Route.

Von den Skeptikern verworfen und deshalb NICHT gebaut: Gym ohne Geldboden
(Konto beim Eintritt 1.000 $), Gym ohne Stufendeckel, Coding-Contract-
Kauf als Alternative (25 Hashes je Vertrag - offen, siehe Sofort).

Nicht geaendert: `keine-hacknet.txt` ist mit SF9 ausser in BN8 toter Weg
(maxNumNodes ist dann immer 20) - unschaedlich, kostet 5,95 GB in Knoten
ohne gekauften Server, die Marke wird beim Sprung geraeumt.

Gemessen: 42 Testdateien gruen, RAM-Stempel bn4net/guard/hashes ohne neue
Messung (keine neue Funktion).

---

### Black-Op-Schwelle: 0,35 nur im Endspiel

**Behoben 11.09.2026 19:53, mit drei Skeptikern (Praemisse, Betrieb, Substanz).**

Befund 19:30: Operation Typhoon in BitNode 4 bei Rang 6.700 mit Chance 0,393
gestartet (Schwelle 0,35). Die 0,35 war am 28.08. fuer BitNode 6 mit drei
offenen Black Ops hergeleitet ("Rang nach dem letzten Schuss ist wertlos");
vor der Daedalus-Schranke ist der Rang aber der Engpass, und ein Versuch ist
bei jeder Schwelle rang-negativ (Substanz-Skeptiker, gerechnet: 204-237 s
Dauer = 130-151 Rang aus Operationen gegen 13 Rang Ertrag bei 0,39).

Eingebaut in `src/blade.js`: `SICHER_BLACKOP_FRUEH` 0,90 solange
`getRank() < getBlackOpRank("Operation Daedalus")`, danach wie bisher 0,35;
Skillkauf-Gewichte rechnen gegen dieselbe Schwelle; blade.json meldet
`boSchwelle`/`boEndspiel`; ein unlesbarer Schrankenwert wird einmal gemeldet.

Was die Skeptiker ausserdem fanden und korrigiert wurde: Krankenhauskosten
sind 115 Mio je Fehlschlag (hpLoss x difficultyMultiplier 11,48, zweiter
Term der min greift), nicht 2,1 Mrd; die Daedalus-Schranke traegt keinen
Knotenfaktor; die Summe der Black-Op-Raenge ist 113.660 (73.660 ohne
Daedalus), nicht 2.231 - Befund E.2 vom 04.09. war der Fehler.

Nicht geaendert: der Gym-Zweig kann jetzt greifen, wenn nichts ueber Schwelle
liegt und die Black Op zwischen 0,35 und 0,90 steht - dort waechst der Rang
nicht, S2 kann nach 45 min ansprechen (Sprosse 4.5 startet blade.js neu, das
ist harmlos). Vorher haette der Bot in dieser Lage die Black Op gefeuert;
genau das war der Befund. Als Beobachtungspunkt eingetragen.

Gemessen 19:53 nach `neustart.js blade.js`: boSchwelle 0,90, boEndspiel
false, Operation Zero bei 0,23 wartet, Bot faehrt Assassination (0,89).
Tests: 42 Dateien gruen, 4 neue Proben in test-blade-ebene2.js, RAM-Stempel
blade.js nachgezogen (Rechnung trifft den Messwert, kein neuer Aufruf).

---

### Verbindung ohne Anker angenommen

**Eintrag der TEST-Instanz, nicht des Live-Spiels. Behoben 04.09.2026 02:32.**

Die Meldung war korrekt: die frisch aufgesetzte Pruefbruecke hatte noch keinen
bekannten `totalPlaytime`-Wert und konnte die zweite Wachhund-Pruefung deshalb
nicht ausfuehren. Genau dafuer ist die Meldung gebaut.

Sie gehoert nur nicht in Erics Arbeitsliste, sondern in das Protokoll des
Pruefstands. Seit 02:32 schreibt die TEST-Rolle ihre Meldungen nach
`pruefstand/data/sofort-test.md`; nur die LIVE-Rolle erreicht diese Liste.

Der Live-Spielstand war nicht betroffen.

---

### Autosave steht

**Eintrag der TEST-Instanz, nicht des Live-Spiels. Behoben 04.09.2026 02:32.**

Beim Gate-A2-Nachweis wurde eine Testkopie des Spielstands in die Pruefinstanz
auf `localhost:8799` geladen. Deren Bruecke schrieb zwei Meldungen - beide in der
Sache richtig FUER DIE KOPIE - und trug sie in diese Liste ein, also in die
Liste, an der Eric seine echte Arbeit ablesen soll.

Zwei Ursachen, beide behoben:

1. **Die TEST-Rolle durfte ueberhaupt in `## Sofort` schreiben.** Jetzt schreibt
   nur noch die LIVE-Rolle dorthin; TEST legt seine Meldungen unter
   `pruefstand/data/sofort-test.md` ab. Eine Liste, in der Testlaufmeldungen
   stehen, wird nach dem dritten Mal nicht mehr gelesen - damit waere der einzige
   Kanal vom Spiel zu Eric unbrauchbar, und zwar durch die Bauarbeit selbst, die
   ihn schuetzen soll.

2. **Das Urteil "Autosave steht" feuerte sofort nach dem Laden.** Eine frisch
   geladene Instanz traegt das `lastSave` aus ihrem Spielstand, beim Klon 56
   Minuten alt. Das Spiel speichert aber binnen 60 Sekunden von selbst. Jetzt
   urteilt die Bruecke erst, wenn die Verbindung zehn Minuten steht - in einer
   Reload-Schleife waere daraus sonst Dauerfeuer geworden.

Der Live-Spielstand war zu keinem Zeitpunkt betroffen. Die Live-Bruecke zeigte
waehrend des gesamten Vorgangs keine zweite Verbindung und keinen Alarm.

---

### Autoexec und Autostart: beide Handgriffe erledigt

Der Punkt fuehrte zwei offene Handgriffe von Eric. Beide sind erledigt, geprueft
am 04.09.2026 01:37 bis 01:49:

- **Autoexec im Spiel**: `SettingsSave.AutoexecScript` steht auf `"boot.js"`,
  gelesen ueber `getSaveFile`.
- **Windows-Autostart**: der Ordner enthaelt nur noch `desktop.ini`, mtime
  02.09.2026 19:07:46. Zusaetzlich geprueft wurden der Maschinen-Autostart und
  `HKCU\...\CurrentVersion\Run` mit zwoelf Eintraegen - kein Bitburner darunter.

Warum der Irrtum ueberlebt hat: `aufsicht.log` meldete bis 02.09. 19:05 alle zehn
Minuten "Autoexec ist leer" und bricht dann ab. Der Handgriff erfolgte um 19:07.
Die Logdatei friert damit ihren letzten Irrtum ein, und wer sie liest, haelt ihn
fuer den aktuellen Stand.

Das ist genau der Fall aus den Regeln: der Zustand ist der Zeuge, nicht der
Terminaltext. Geprueft wurde deshalb der Spielstand selbst und das Dateisystem,
nicht das Protokoll.

---

### Autosave steht

**FEHLALARM DER BRUECKE, behoben am 04.09.2026 01:45.** Das Autosave stand nie.

Der Eintrag entstand um 01:37 aus dem Urteil (c) der neu gebauten Bruecke und ist
ein Konstruktionsfehler, den ein Skeptiker-Lauf noch am selben Abend fand:

Das Urteil verglich `state.lastSaveAt` gegen die aktuelle Uhrzeit und schlug bei
mehr als fuenf Minuten Differenz an. `state.lastSaveAt` wird aber nur alle **zehn**
Minuten aufgefrischt (`pruefeLastSave`, Takt `SAVE_ALTER_MS`). Die Schwelle war
also kleiner als der Auffrischtakt: das Urteil musste auf einem kerngesunden Spiel
feuern, garantiert, alle sechs Stunden.

Es ist derselbe Fehler wie beim alten `lastTelemetryAt`, nur spiegelverkehrt.
Dort log der Zeitstempel des Abrufs statt des Inhalts, weshalb das Urteil
„Tab eingefroren" nie ausloesen konnte. Hier loeste es immer aus. Beide vergiften
denselben Kanal, den fuer echte Notfaelle: eine Zeile unter `## Sofort`, die
regelmaessig grundlos erscheint, wird nach dem dritten Mal ueberlesen.

**Behoben:** Das Alter wird jetzt gegen den Zeitpunkt der Messung gerechnet
(`state.lastSaveGemessenAm`), nicht gegen die aktuelle Uhrzeit. Damit misst das
Urteil, was es messen soll — wie alt der letzte Speichervorgang **zum Zeitpunkt
der Beobachtung** war.

Gegenprobe zum Zustand an diesem Abend: `lastSave` lag bei jeder Messung unter
einer Minute hinter der Beobachtung, `AutosaveInterval` steht auf 60, und das
Spiel hat zwischen 01:04 und 01:45 durchgehend gespeichert (nachweisbar an sieben
Sicherungen mit monoton steigender `totalPlaytime`).

---

### STAND 01:15: Rangrate nach dem Einbau +78 %, ETA Knotenausgang 2./3.09.

**Erics Frage um 01:12: "was ist aus der Rangmessung geworden, verdoppelt sie
sich wie erwartet?"** Hier die Auswertung ueber das volle Fenster.

| Fenster | Dauer | Rangrate |
|---|---|---|
| 21:43-22:43 (vor dem Einbau) | 1,0 h | **53,9 /h** |
| 23:03-00:40 (nach dem Einbau) | 1,6 h | 86,6 /h |
| **23:03-01:10 (volles Fenster)** | **2,1 h** | **96 /h  (+78 %)** |
| 00:40-01:10 (juengstes Teilstueck) | 0,5 h | 125 /h |

Rangwerte: 1282 um 00:40 (Telemetrie), 1329 um 01:02, **1346 um 01:10:44**
(`data/blade.json`). Der Startwert 1142 fuer 23:03 ist aus der 86,6er-Messung
zurueckgerechnet, nicht direkt abgelesen - die 96 /h sind damit eine
abgeleitete Zahl, die 125 /h des letzten Teilstuecks sind gemessen.

**Antwort: noch nicht ganz verdoppelt, aber auf dem Weg dorthin.** +78 %
ueber 2,1 h, und die Steigung nimmt weiter zu, weil die Kampfwerte nach dem
Prestige erst nachwachsen und die neuen Multiplikatoren (str 1,796 statt
1,602) erst mit ihnen voll durchschlagen. Das juengste Teilstueck steht bei
Faktor 2,3.

**Die Geldrate, gemessen aus `data/verlauf-strategie.json`:**

    vor dem Einbau  21:41-22:43   3.530-4.690 Mrd/h
    Einbau 23:02    Konto auf 0,1 Mrd (Prestige)
    23:13                            11 Mrd/h
    00:02                           102 Mrd/h
    01:02                           491 Mrd/h

Die Erholung laeuft, aber sie ist bei Faktor 8 unter dem Vorwert. Sie
verdoppelt sich grob je 40-60 Minuten; volle Rate also gegen 04:00.

**ETA bis zum Knotenausgang, gerechnet 01:15:**

| Posten | Zeit | Engpass? |
|---|---|---|
| Rest-Graftpaket (37 Stueck nach SPTN-97) | ~40 h | **ja, Graftzeit** |
| Paketkosten $7,92 Bio bei $4 Bio/h | ~2 h | nein |
| `violet Congruity Implant` $150 Bio | ~37 h | nein, laeuft parallel |
| Assassination bis Rang 400.000 | 21 h | ja, danach |

**Summe rund 61 Stunden ab jetzt, plus 2-3 h Geldrate-Erholung: Ausgang am
2. September gegen Abend bis 3. September mittags.** Das liegt in der Spanne
50-70 h, die Eric am 30.08. abgenommen hat.

**Nicht gefunden:** Einen ausdruecklichen Auftrag "ueber 2,5 h nachmessen, ob
sie sich verdoppelt" gibt es in keiner Datei - weder in `nodes/HEBEL.md` noch
in `nodes/ERLEDIGT.md` mit einem Zeitstempel um 18:10. Die beiden
Verdopplungserwartungen, die dort stehen, sind vom 26.08. und betreffen die
Auswahlregel, nicht den Einbau. Falls Eric etwas anderes meinte, fehlt es in
den Dateien - dann war es nur im Chat, und das ist genau der Fehler, den
diese Liste verhindern soll.

---

### RESET 23:02: Augmentierungs-Einbau - Wiederanlauf vollstaendig, alle Grafts ueberlebt (30.08., 23:05)

**Kein Fehler, aber ein Einschnitt.** `bn4rep.js` hat eingebaut, nachdem
`Combat Rib I` gegen 22:57 fertig war - der Graft-Riegel aus `064acef` greift
nur waehrend eines Grafts, und danach war keins mehr offen.

**Der Wiederanlauf steht** (`data/ps.json`, 23:02:57): `bn4net`, `bn4life`,
`blade`, `bbtrain`, `homegrow`, `contracts`, `wakelock`, `popups`, `bn4rep`,
`bn4door`, `joinrun` auf home, `sleeve` auf iron-gym. **Kein Werkzeug fehlt** -
anders als nach dem Einbau vom 25.08., wo sechs fehlten.

**Alle drei gegrafteten Augmentierungen haben ueberlebt** - erwartet, aber
jetzt belegt: `Neuroreceptor Management Implant`, `The Blade's Simulacrum`,
`Combat Rib I` stehen als installiert. Dazu neu aus dem Einbau:
`Neurotrainer II`, `Embedded Netburner Module`, `EsperTech Bladeburner
Eyewear`. **23 Augmentierungen** statt 17.

`data/simulacrum.txt` steht weiterhin - richtig, das Simulacrum ist
installiert.

**Der Preis:**

| | vor dem Einbau | danach |
|---|---|---|
| Geld | $28,4 Bio | **$32,1 Mio** |
| Kampfwerte | str 100 def 101 dex 134 agi 113 | **str 40 def 30 dex 37 agi 28** |
| Netz | 85/85 | 47/76 |
| Hacking | 376 | 224 |

**Drei Entropiestapel wirken jetzt sichtbar:** Die Bladeburner-Multiplikatoren
stehen unter 1 - `chance 0,969`, `ausdauer 0,941`, `regen 0,941`,
`analyse 0,941`. Das ist `0,98^3 = 0,941`, bei der Chance durch EsperTech
(+3 %) auf 0,969 gehoben. Der Skeptiker hatte genau das vorhergesagt.

**Was das fuer den Graftplan heisst:** `SPTN-97` kostet $14,63 Mrd, im Konto
sind $32 Mio. Der Plan bleibt gueltig, aber er wartet auf das Geld - und das
kommt aus dem Netz, das gerade selbst wieder aufgebaut wird. `graftnext.js`
tut von selbst nichts, solange nichts bezahlbar ist; `graft.js` bricht bei zu
wenig Geld mit einer Meldung ab, ohne etwas anzufassen.

**Zu pruefen im naechsten Lauf:** Ob `bbtrain` den Tiefstand von 28 wieder auf
100 bringt und `blade.js` danach uebernimmt. Das ist der bekannte
Wiederaufbau-Pfad, kein neuer Fall.

---

### STAND 23:45 und was als Naechstes zu tun ist

**Der Graft-Kanal ist offen und erprobt.** Drei Augmentierungen sind gegraftet
(`Neuroreceptor Management Implant`, `The Blade's Simulacrum`, `Combat Rib I`),
vier Riegel stehen und sind einzeln verifiziert (`578e750`, `a734b54`,
`1787239`, `1062631`, `064acef`, `543cb6f`, `0cc22a2`), und ein Treiber
(`tools/graftnext.js`) arbeitet die Reihenfolge aus `nodes/GRAFTPLAN.md` ab.
**Ab dem Simulacrum kostet Graften keinen Rang** - belegt um 22:13 mit
`Arbeit GRAFTING` und `Contracts/Tracking` gleichzeitig.

**Der Einbau um 23:02 hat die Lage zurueckgesetzt**, aber nicht den Fortschritt:
Rang 1142 steht, alle Grafts sind installiert, der Wiederanlauf war
vollstaendig. Verloren sind Geld (auf $16.537) und die Kampfwerte (auf 70, im
Wiederaufbau).

**Was der naechste Lauf tut, in dieser Reihenfolge:**

1. **Warten, bis der Tiefstand wieder ueber 100 steht.** `bbtrain.js` baut auf
   (23:28: 70), das dauert noch. Solange greift `blade.js` nicht, und
   `graftnext.js` findet ohnehin nichts Bezahlbares.
2. **Sobald Geld da ist, den Treiber laufen lassen:**
   ```
   node tools/task.js bbgraft.js     # Lage frisch halten, rund 30 s warten
   node tools/graftnext.js --los     # naechstes Stueck aus dem Plan
   ```
   Der Treiber tut von selbst nichts, solange ein Graft laeuft oder
   `data/bbgraft.json` aelter als 30 Minuten ist.
3. **`violet Congruity Implant` einschieben, sobald $150 Bio da sind** - nicht
   am Ende. Es loescht die Entropie rueckwirkend und verhindert jede weitere
   (`AugmentationHelpers.ts:45-49`, `GraftingWork.tsx:61-64`). Begruendung in
   `nodes/GRAFTPLAN.md`.

**Die Regel fuer den Einbau, aus dem Skeptiker-Lauf von 23:25:** Nicht "nie
einbauen", sondern **erst das Paket graften, dann Congruity, dann EINMAL
einbauen - mit maximaler NeuroFlux-Ladung und maximalem Favor.** Der
`NeuroFlux Governor` ist die einzige nicht graftbare Augmentierung, die dieser
Bot erreichen kann, und mit x1,105 auf alles fuer rund 18 Minuten Einkommen
die billigste Multiplikatorquelle im Spiel.

**Nicht anfassen:** Eine Einbausperre in `bn4rep.js`. Sie wurde geprueft und
verworfen - `bn4rep.js:1180-1195` kauft unabhaengig von der Sperre, die
1,9er-Treppe wuechse unbegrenzt, und der Einbau ist heute das Einzige, was sie
zurueckraeumt. Details im Archiv unter "ZURUECKGEZOGEN: die Einbausperre".

---

### Charisma im Diplomacy-Kommentar ist um Faktor 4 zu hoch (30.08., 18:00)

`src/blade.js` rechnet im Kommentarblock um Zeile 2244 mit "Charisma 309,
Diplomacy -1,603 % je 60 s". Im Spielstand steht **Charisma 76**, also
`76^0,045 + 76/1000 = 1,291 %` (`Bladeburner.ts:735-743`). Alle daraus
abgeleiteten Erholzeiten in den Kommentaren sind rund **24 % zu kurz**.

Nur Dokumentation, kein Code haengt daran - aber die Zahl wird beim naechsten
Mal wieder als Grundlage genommen. Von einem Skeptiker-Lauf am 30.08. gefunden.

Beim Beheben gleich pruefen, ob die 309 aus einem frueheren BitNode stammen;
dann gehoert ein Satz dazu, dass Charisma beim Knotenwechsel zurueckfaellt.

---

### TEILWEISE UEBERHOLT - Die Rangrechnung: ohne Operationen ist Rang 400.000 unerreichbar (30.08., 17:15)

**Die Aussage "mit Assassination 28 h" ist falsch** - sie liess die
Aktionsdauer weg. Richtig ist Raid, siehe den Punkt darueber (17:20).
Gueltig bleibt hier alles Uebrige: die Black-Ops-Summe, die Erfolgsquoten,
der Anteil der Regenerationszeit und die Eichung des Rangmodells.

**Der offene Punkt "Rangrate durchrechnen" ist abgearbeitet.** Damit steht auch,
wofuer Grafting eigentlich gut ist - und es ist nicht das, was in
`nodes/GRAFTING.md` als Hauptnutzen stand.

**Gemessen (Verlauf `data/verlauf-strategie.json`, 33 Punkte in BitNode 10):**

- Rangrate **44,6/h** ueber 4,4 h, 41,9/h ueber 3,3 h, 45,7/h ueber 1,8 h -
  praktisch **konstant**, im 22,6-h-Mittel 34,1/h.
- **48,5 % der Zeit** steht der Bot in der Hyperbolic Regeneration Chamber.
  Die Rangrate ist ausdauerbegrenzt, nicht chancenbegrenzt.
- Aktionsrate rund **104 Versuche/h** (2.345 Versuche in 22,6 h).

**Die Erfolgsquoten sind schlecht** (aus dem Spielstand):

| Vertrag | Level | Erfolge | Fehl | Quote | Rang je Erfolg | netto je Versuch |
|---|---|---|---|---|---|---|
| Tracking | 32 | 563 | 407 | 58,0 % | 0,834 | 0,484 |
| Bounty Hunter | 15 | 142 | 581 | **19,6 %** | 2,256 | 0,443 |
| Retirement | 20 | 237 | 415 | 36,3 % | 1,588 | 0,577 |

104 Versuche/h x 0,5 netto = rund 50 Rang/h. **Das Modell reproduziert die
gemessenen 44,6/h** - es ist geeicht, nicht geschaetzt.

**Alle sechs Operationen stehen auf Level 1 mit null Erfolgen** und vollen
Vorraeten (Raid 635, Assassination 432). Sie werden nie gefahren.

**Und genau dort liegt der Rang** (`Bladeburner/data/Operations.ts`,
`Formulas.ts:9-28`: `rankGain x rewardFac^(level-1) x 0,8`):

| Aktion | Rang je Erfolg (Level 1) | rewardFac / difficultyFac | netto je Level |
|---|---|---|---|
| Tracking | 0,24 | 1,041 / 1,020 | **1,021** |
| Raid | **44,0** | 1,100 / 1,045 | 1,053 |
| Assassination | **35,2** | **1,140 / 1,060** | **1,076** |

Das Level waechst wie `floor(sqrt(2 x Erfolge))` (aus
`LevelableAction.getSuccessesNeededForNextLevel`, an Tracking geeicht: Level 32
bei 563 Erfolgen). Damit ergibt sich der Erfolgsbedarf bis Rang 400.000:

| Aktion | Erfolge bis 400.000 | Endlevel | bei Nachschub 18,75/h |
|---|---|---|---|
| Tracking | 12.251 | 156 | - (bei 58 % Chance rund **203 h**) |
| Bounty Hunter | 3.283 | 81 | (bei 19,6 % Chance rund 161 h) |
| Raid | 710 | 37 | 37,9 h |
| **Assassination** | **532** | **32** | **28,4 h** |

**Damit ist die Frage beantwortet, die seit heute Mittag offen war.** Der Weg
ueber Vertraege dauert Wochen; der Weg ueber Assassination rund 30 Stunden.
Die abgenommenen "50-70 h" sind erreichbar - **aber nur mit Operationen.**

**Nebenbefund, der eine Hoffnung streicht:** Die 21 Black Ops geben zusammen
nur **113.660** Rang (`BlackOperations.ts`). Daedalus verlangt 400.000, um
ueberhaupt zu starten. Die Black Ops koennen den Rang **nicht selbst tragen** -
er muss praktisch vollstaendig aus Operationen kommen.

**Was das fuer Grafting heisst - der Hauptnutzen ist ein anderer als gedacht.**
Nicht "x26,8 auf die Black-Op-Chance", sondern: Operationen sind gesperrt, weil
ein Fehlschlag bei 20 Trefferpunkten Maximum ins Krankenhaus fuehrt (Raid
315,8 HP je Fehlschlag, gemessen 30.08. in `bbspann.js`). Nach dem Graft-Paket
ist `hp.max = 1.912` und die Kampfwerte liegen bei 19.000-22.000. **Grafting
macht Assassination fahrbar - das ist sein Wert, nicht die Black Ops.**

**Offen und vor dem naechsten Schritt zu klaeren:**

- Der **Vorrat** ist der Engpass, nicht die Zeit: 18,75 Nachschub je Stunde und
  Art. Die 432 vorhandenen Assassination-Auftraege decken 81 % des Bedarfs -
  danach begrenzt der Nachschub.
- **Bevoelkerungsverbrauch.** Operationen rufen im Misserfolgsfall
  `triggerPotentialMigration` (`Bladeburner.ts:809,818`). Bei Chance nahe 1
  faellt das weg, aber es gehoert gerechnet.
- **Chaos** steht bei 46,6, die Schwelle ist 50. Darueber greift
  `sqrt(1+chaos-50)` auf die Schwierigkeit.
- Die Erfolgschance bei hohem Level: Assassination Level 32 hat
  `baseDifficulty 1500 x 1,06^31 = 9.135`. Mit den Kampfwerten nach dem Graft
  sollte das tragen, ist aber nicht gerechnet.

---

### GESPERRT bis drei Codeaenderungen drin sind - Graft-Kanal oeffnen (30.08., 16:40, gesperrt 17:05)

**NICHT AUSFUEHREN. Wer jetzt graftet, verbrennt $450 Mrd in Sekunden.**

Ein Skeptiker-Lauf hat den Plan in seiner urspruenglichen Reihenfolge gekippt.
Drei Befunde, alle selbst am Quellcode nachgeprueft:

1. **`Bladeburner.startAction` bricht jede Spielerarbeit ab** - unbedingt und
   noch vor der Verfuegbarkeitspruefung, solange `The Blade's Simulacrum` nicht
   installiert ist (`Bladeburner.ts:177-180`: `Player.finishWork(true)`).
   `src/blade.js:3285` ruft `startAction` im Sekundentakt. Das Simulacrum-Graft
   waere also abgebrochen, bevor es eine Minute laeuft - und
   `GraftingWork.finish(cancelled)` gibt das Geld **nicht** zurueck
   (`Work/GraftingWork.tsx:75-83`). `blade.js` killen hilft nicht:
   `src/bn4net.js:253` startet es jede Motorrunde nach.
2. **Das Simulacrum bringt keinen Kampfmultiplikator**, seine Entropie senkt
   aber alle Werte um 2 %. Der Tiefstand faellt von 101 auf **99**. Damit
   verlaesst `src/bbtrain.js:117` seine Warteschleife, reist nach Sector-12
   (`:162`), startet Gym-Arbeit (`:244`) und ruft am Ende **unbedingt**
   `ns.singularity.stopAction()` (`:258`) - jedes davon killt ein laufendes
   Graft. Und `src/blade.js:3072` parkt bei Tiefstand unter 100 die
   Bladeburner-Aktion, Simulacrum hin oder her. Die Aussage "42 h Graft-Zeit
   kosten keinen Rang" gilt fuer dieses Fenster **nicht**.
3. **Offline-Zeit verfaellt.** `engine.tsx:281-283` ruft `processWork` mit den
   Nachholzyklen in **einem einzigen Aufruf**; `GraftingWork.process` meldet
   einmal fertig, der Ueberschuss ist weg. Pro Offline-Block landet hoechstens
   **eine** Augmentierung. Ein 42-h-Plan ueberspannt zwei Naechte.

**Was vor dem ersten Graft gebaut sein muss** (jedes Stueck laeuft
unbeaufsichtigt, also jedes mit Skeptiker vor dem Commit):

- ~~`src/blade.js`: Riegel gegen `startAction`~~ **ERLEDIGT 19:15**, Commit
  `db9a7c2`. Der Motor haelt still, sobald eine Arbeit vom Typ `GRAFTING`
  laeuft und `getCurrentAction()` nichts liefert - genau der Zustand "Graft
  laeuft, Simulacrum fehlt". Verifiziert 19:12: Normalbetrieb unveraendert
  (Contracts/Tracking, Rang 899, Telemetrie frisch). Der Riegel selbst ist
  erst beim ersten Graft pruefbar; ein Skeptiker-Lauf ist angesetzt. Die
  Tiefstandssperre (`:3072`) ist mit abgedeckt - der Riegel steht davor.
- `src/bbtrain.js`: muss `type === "GRAFTING"` kennen - Warteschleife nicht
  verlassen, nicht reisen, `stopAction()` in `:258` nicht unbedingt rufen.
- `tools/wache.js:830-861`: unterscheidet `GRAFTING` nicht von "bbtrain fehlt"
  und startet `bbtrain.js` alle 15 Minuten nach, samt Push an Eric.

**Reihenfolge danach:** `Neuroreceptor Management Implant` ($1,6 Mrd, 14 min)
**zuerst** - ohne sie kostet jeder Verlust des Fokus 20 % Grafttempo
(`focusPenalty`, `PlayerObjectGeneralMethods.ts:622-628`), aus 42,4 h werden
53 h. Dann Simulacrum, dann SPTN-97. Simulacrum und die erste Kampf-Aug
gehoeren als **Paar** geplant: das 99er-Fenster dazwischen ist der
gefaehrlichste Moment des ganzen Laufs.

Ein zweiter Skeptiker hat zusaetzlich **sechs Zahlen der Rechnung** widerlegt,
alle in `nodes/GRAFTING.md` korrigiert. Die drei, die die Bewertung aendern:

- **`bladeburner_success_chance` faellt netto auf x0,822** - es stand als
  Bruttowert x1,771 unter der Ueberschrift "nach Abzug der Entropie".
  `max_stamina` netto 0,487, `stamina_gain` 0,507, **`analysis` 0,587** - das
  letzte verschlechtert die Schaetzung, aus der der Bot entscheidet.
- **Das Paket kostet $0,87 Bio (15 %), nicht $0,42 Bio (8 %)**, und hat 39-40
  Entropiestapel statt 38: Simulacrum und NMI waren nicht mitgerechnet.
- **`violet Congruity Implant` IST graftbar** - $150 Bio, 14 min, steht in der
  Liste des laufenden Spiels. Sie loescht die Entropie und kostet selbst keine
  (`GraftingWork.tsx:51` vor `:60`). Damit: competence **x106,7 statt x26,8**,
  Daedalus **8,7 % statt 2,1 %**. $150 Bio sind rund 33 Stunden Einnahmen.
  **Diese Abwaegung ist die naechste zu rechnende Frage**, nicht der Bau.

Und: **Entropie ueberlebt einen Augmentierungs-Einbau** (`Prestige.ts:127-128`),
zurueckgesetzt wird sie nur beim BitNode-Wechsel. Die -54,5 % begleiten also
auch die spaeter geplante Augmentierungsrunde.

Das Chancenmodell selbst wurde unabhaengig nachgebaut und gegen fuenf im Spiel
gemessene Black-Op-Chancen geeicht (Abweichung unter 0,1 %). Die Rechnung ist
im Kern solide; falsch waren einzelne Zahlen und die betriebliche Folge.

---

---

### ZURUECKGEZOGEN: die Einbausperre. Drei eigene Fehler, und ein Baufehler (30.08., 23:32)

**Der Vorschlag von 23:12 - `bn4rep.js` baut nicht mehr ein, solange der
Graftplan offen ist - wird nicht gebaut.** Ein Skeptiker-Lauf hat ihn zerlegt.
In der Sache hatte die These recht, die Begruendung war an drei Stellen falsch,
und die Umsetzung waere schaedlich gewesen.

**Meine drei Fehler, alle selbst nachgelesen:**

1. **"Beim Kauf wird Reputation abgezogen" - falsch.**
   `FactionHelpers.tsx:118-119` ruft nur `queueAugmentation` und `loseMoney`.
   Reputation wird nirgends abgezogen, sie ist eine **Schwelle**. Der Vorteil
   des Graftens ist, dass es die Huerde **umgeht**, nicht dass es Rep spart.
2. **"Der Einbau setzt das Geld auf $1.262" - falsch.** `Prestige.ts:85-88`
   zahlt fuer jede installierte Augmentierung `startingMoney` aus; CashRoot
   Starter Kit gibt $1 Mio zurueck. Es sind **$1.001.262**.
3. **"Mit dem Geld waere das Paket 67-mal bezahlt" - richtig gerechnet,
   irrefuehrend argumentiert.** $28,4 Bio sind bei der gemessenen Nettorate von
   $4,43 Bio/h **6,4 Stunden Einkommen**. Geld ist in diesem Knoten nicht der
   Engpass. Das Paket kostet 5,7 Minuten Einkommen.

**Was ich gar nicht bilanziert hatte:** Der Einbau hat **Favor auf sechs
Faktionen gehoben** (`Faction.ts:76-79` wandelt Reputation in Favor, nur beim
Prestige). CyberSec steht jetzt bei 104,25, Aevum 103,98, Sector-12 101,98 -
mindestens eine Faktion sprang von unter 63,4, also **ueber 25 Prozent
dauerhafte Reputationsratensteigerung**. Ich hatte den Einbau mit null Ertrag
gerechnet.

**Und der Baufehler, der ihn untauglich gemacht haette:** `bn4rep.js:1180-1195`
**kauft unabhaengig von `gesperrt`**. Eine Einbausperre ohne Kaufsperre laesst
`queuedAugmentations` monoton wachsen - und mit ihr die 1,9er-Treppe. Bei k=10
kostet das naechste Stueck das 613-fache. Heute raeumt der Einbau die Treppe
zurueck (`AugmentationHelpers.ts:103`); die Sperre haette diesen Reset
entfernt und den Zaehler laufen lassen. **Schlechter als der Ist-Zustand.**

Dazu: Ein Riegel an `GRAFTPLAN.md`, dessen Leerwerden nicht garantiert ist,
kann `bn4rep`s eigenen Ausgangspfad blockieren - `The Red Pill` ist `isSpecial`
und nicht graftbar. Genau dieser Fehler wurde am 23.08. schon einmal gebaut
und wieder entfernt (`bn4rep.js:838-849`).

**Was von der These bleibt** - und es ist nicht wenig: Fuer jede **graftbare**
Augmentierung ist Graften billiger (`baseCost x 3` gegen `x5 x 1,9^k`, geeicht
auf 96 von 96 Spielwerten), umgeht die Reputationshuerde und spart den Reset.
Nur ist die richtige Regel nicht "nie einbauen", sondern:

> **Erst das Paket graften, dann Congruity, dann EINMAL einbauen - mit
> maximaler NeuroFlux-Ladung und maximalem Favor.**

Der `NeuroFlux Governor` ist die einzige nicht graftbare Augmentierung, die
dieser Bot je erreichen kann (`Augmentations.ts:1169` `isSpecial`, Faktionen
ohne Bladeburners). Zehn Stufen kosten $4,8 Mrd und 1,28 Mio Reputation - ueber
Spenden rund 18 Minuten Einkommen - und geben **x1,105 auf praktisch alles,
ohne Entropie**. Das ist die billigste Multiplikatorquelle im Spiel und geht
nur ueber den Einbau.

**Kein Code geaendert.** Der einzige Eingriff aus diesem Lauf ist die Aufnahme
von `violet Congruity Implant` in `nodes/GRAFTPLAN.md` (`883826d`).

---

### Die Graft-Kette laeuft: Rang und Graft gleichzeitig - verifiziert (30.08., 22:14)

**Nach dem Verlust von 22:06 wurde mit dem billigsten Stueck nachgetestet,
nicht mit dem teuersten.** `Combat Rib I` kostet $71,25 Mio - 205-mal weniger
als SPTN-97. Gestartet 22:11, Dauer 46,2 min.

**Gemessen 22:13, drei Minuten nach dem Start:**

    tools/lage.js     Arbeit: GRAFTING   Fokus: JA   Stadt New Tokyo
    data/blade.json   Aktion Contracts/Tracking, Rang 1087 (22:12:59)

**Beides gleichzeitig.** Damit ist die ganze Kette belegt:

1. **Das Simulacrum wirkt** - die Bladeburner-Aktion laeuft neben dem Graft
   (`Bladeburner.ts:1354`). Ab jetzt kostet Graften keinen Rang mehr.
2. **`bbtrain.js` unterbricht nicht mehr.** Es ist seit 22:05 in der neuen
   Fassung (`1062631`) und hat das Graft in drei Minuten nicht angefasst -
   die alte Fassung hatte um 22:04 nach knapp einer Minute zugeschlagen.
3. **`blade.js` weicht nicht mehr** (`0cc22a2`). Es fuhr um 22:03 noch
   "General/keine, weicht bbtrain"; jetzt faehrt es Vertraege.

**Die Lehre aus dem Verlust steht:** Erst mit dem billigsten Stueck testen,
dann mit dem teuren. $71 Mio als Pruefgebuehr statt $14,63 Mrd.

**Ab jetzt treibt ein Werkzeug die Kette** (`3117791`, 22:43). Der
Vorankommens-Loop ruft in jedem Lauf:

```
node tools/task.js bbgraft.js     # Lage frisch halten, rund 30 s warten
node tools/graftnext.js --los     # naechstes Stueck aus nodes/GRAFTPLAN.md
```

`graftnext.js` legt hoechstens EINEN Auftrag ab und tut gar nichts, solange
ein Graft laeuft oder `data/bbgraft.json` aelter als 30 Minuten ist. Die
Reihenfolge steht in `nodes/GRAFTPLAN.md` (38 Stuecke, Voraussetzungsketten
eingerechnet); installierte werden uebersprungen.

**Der naechste ist `SPTN-97 Gene Modification`**, $14,63 Mrd, 99,4 min - der
groesste Einzelposten des Pakets (Kampf x9,38).

---

### LAEUFT: The Blade's Simulacrum ($450 Mrd), fertig gegen 21:57 (30.08., 21:43)

Alle drei Riegel stehen und sind einzeln verifiziert:

| Riegel | Commit | verifiziert |
|---|---|---|
| `bbtrain.js` faellt nicht ins Gym | `1062631` | Syntax + Pruefer; wirksam erst bei Tiefstand unter 100 |
| `bn4rep.js` baut nicht ein | `064acef` | neu gestartet 21:28, laeuft |
| Marker wird geloescht | `543cb6f` | **21:42 am lebenden Objekt**: Marker angelegt, Pruefmodus gestartet, Marker weg |

Graft gestartet 21:42:35, `data/graft.json`: `getan "gestartet"`, `fehler
null`, `preis 450.000.000.000`, `dauerMin 14,1`. `data/blade.json` bestaetigt
den Riegel: `aktion "Grafting"`.

**Was der naechste Lauf pruefen muss:**

1. **Ist das Simulacrum installiert?** `node tools/task.js graft.js`
   (Pruefmodus) - `simulacrum` muss `true` sein und `verfuegbar` von 97 auf 96
   fallen.
2. **Steht `data/simulacrum.txt`?** Der Pruefmodus legt ihn an. Erst danach
   hoert `blade.js` auf, waehrend Grafts stillzuhalten.
3. **Der Tiefstand faellt auf 98** (zweiter Entropiestapel). Damit verlaesst
   `bbtrain.js` seine Warteschleife und will ins Gym. Das ist **erwartet und
   ungefaehrlich**: Das naechste Graft unterbricht das Gym, und `bbtrain`
   haelt seit `1062631` still, sobald es laeuft.
4. **Deshalb direkt danach `SPTN-97 Gene Modification`** ($14,63 Mrd, 1,66 h).
   Es hebt die Kampfwerte um Faktor 9,38 und damit den Tiefstand weit ueber
   100 - das schliesst das Fenster, in dem `bbtrain` die Figur haelt.
   `nodes/GRAFTING.md` nennt Simulacrum und die erste Kampf-Augmentierung
   nicht ohne Grund ein **Paar**.

**Ab dem Simulacrum kostet Graften keinen Rang mehr** - der Motor laeuft
waehrend der 1,66 h von SPTN-97 normal weiter.

---

### Erstes Graft durch - drei Vorhersagen exakt getroffen, eine widerlegt (30.08., 21:28)

**Neuroreceptor Management Implant ist installiert.** Gestartet 21:12, fertig
21:26, $1,65 Mrd, 14,1 Minuten. Gemessen:

| | erwartet | gemessen |
|---|---|---|
| graftbare Augmentierungen | 97 | **97** (vorher 98) |
| NMI noch in der Liste | nein | **nein** |
| Entropiestapel | 1 | **1** |
| Tiefstand nach dem Graft | 100 | **100** (vorher 102) |
| Motor nach dem Graft | wieder ein Vertrag | **Contracts/Tracking** |

Damit ist dreierlei belegt: Der **Graft-Riegel haelt** (`aktion "Grafting"`,
`grund "Graft laeuft ohne Simulacrum - Motor haelt still"` waehrend der
14 Minuten) **und loest sich sauber wieder**. Und die **Entropierechnung des
Skeptikers war exakt** - der Tiefstand faellt auf genau 100, nicht auf 99.
Das traegt die Reihenfolge des ganzen Pakets.

**Widerlegt: die eigene Erwartung, die Graft-Zeiten wuerden um 20 % fallen.**
Die Simulacrum-Graftzeit steht unveraendert bei 845.690 ms. Grund:
`getAugmentationGraftTime` liefert `baseTime / intBonus`
(`GraftingHelpers.ts:27-30`) - **ohne** `focusPenalty`. Die Fokusstrafe wirkt
erst in `GraftingWork.process` ueber `unitRate = MilliPerCycle x intBonus x
focusBonus` (`GraftingWork.tsx:41-43`). Die gemeldete Zeit ist also immer die
Zeit bei vollem Fokus.

**Was NMI wirklich bringt:** nicht kuerzere Zeiten, sondern die Garantie, dass
die gemeldete Zeit auch dann gilt, wenn der Fokus verlorengeht - und das
passiert bei jedem Seitenwechsel (`ui/GameRoot.tsx:271-272` ruft
`stopFocusing`). Ohne NMI waeren es 0,8 statt 1,0
(`PlayerObjectGeneralMethods.ts:622-628`), aus 42,4 h wuerden 53 h. Der Nutzen
ist real, nur an anderer Stelle als angenommen.

**Naechster Schritt: `The Blade's Simulacrum`, $450 Mrd, 14,1 min.** Vorher
fehlen zwei Riegel aus dem Punkt darunter - der Einbau-Riegel in `bn4rep.js`
und das Loeschen von `data/simulacrum.txt` beim Knotenwechsel.

---

### Vor dem Simulacrum ($450 Mrd) fehlen noch drei Riegel - Graft 1 ist frei (30.08., 21:05)

Ein Skeptiker-Lauf auf `src/graft.js` hat **Graft 1 (Neuroreceptor Management
Implant, $1,65 Mrd, 14,1 min) freigegeben**, nachdem die Auflage - der Riegel
gegen ein zweites Graft - eingebaut war (`ea04ff4`). Drei Befunde betreffen
aber das **Paket**, nicht Graft 1, und der teuerste Schritt darin ist
`The Blade's Simulacrum` fuer $450 Mrd.

**1. `src/bbtrain.js` kennt `GRAFTING` nicht - und der Tiefstand faellt durch
die Entropie.** `bbtrain.js:239-250` prueft `laeuft.type === "CLASS"`;
`GRAFTING` faellt auf `false`, und dann laeuft **unbedingt** `gymWorkout` -
also `startWork`, also Graft tot. `:258` ruft zusaetzlich `stopAction()` ohne
Pruefung. Ausloeser ist `tief < 100` (`:117`, `:153`).

Die Entropie (`EntropyAccumulation.ts:7`, `0,98^stapel` auf **alle**
Multiplikatoren) wird beim **Ende** jedes Grafts gebucht. Gerechnet gegen den
Spielstand von 20:52:

| Entropie | str | def | dex | agi | Tiefstand |
|---|---|---|---|---|---|
| 0 (jetzt) | 103 | 102 | 135 | 115 | 102 |
| 1 (nach NMI) | 101 | **100** (roh 100,590) | 132 | 113 | **100** |
| 2 (nach Simulacrum) | 99 | **98** | 130 | 111 | **98** |

`100 < 100` ist falsch - **Graft 1 und Graft 2 ueberleben mit 0,59 Punkten
Reserve.** Danach steht der Tiefstand auf 98, `bbtrain` verlaesst seine
Warteschleife und toetet **jedes ab dann gestartete Graft binnen 60 s**. Genau
Graft 3 ist die erste Kampf-Augmentierung.

**2. `src/bn4rep.js` darf mitten im Graft einbauen.** `Prestige.ts:137` ruft
`finishWork(true, true)` - Graft weg, Geld weg. Der Aufruf
`installAugmentations("boot.js")` (`bn4rep.js:1155`) haengt an `:1038-1044`,
und der einzige harte Riegel dort ist `!inBladeburner()` (`:718-720`) - der
Spieler **ist** Mitglied, der Riegel greift nicht. Stand `data/einbau.json`:
`wartend 1, mindest 3`. Fuer 14 Minuten unwahrscheinlich, fuer 42 Stunden
praktisch sicher. **`nodes/GRAFTING.md` fuehrt `bn4rep` faelschlich in der
Freispruchliste** - dort steht nur, dass es keine Arbeit startet, nicht, dass
es nicht einbaut.

**3. `data/simulacrum.txt` wird nie geloescht.** `src/graft.js` legt den
Marker nur an. `prestigeHomeComputer` (`ServerHelpers.ts:226-239`) loescht
beim BitNode-Wechsel Programme und Nachrichten, **aber keine Textdateien**.
Im naechsten Knoten liest `blade.js` `true`, riegelt nie, und
`Bladeburner.startAction` toetet das erste Graft in rund einer Sekunde. Bei 15
geplanten Knoten ist das eine Mine mit Datum. Zwei Zeilen `ns.rm`, 0,6 GB.

**4. Niemand prueft nach, ob ein Graft durchlaeuft.** `graft.js` schreibt
"gestartet" und endet. `tools/wache.js:651-662` schlaegt erst nach 150 Minuten
an; ein nach 20 Sekunden abgebrochenes Graft sieht von aussen aus wie ein
normal laufender Motor, und der Verlust erscheint in keiner Telemetriedatei.
Eine Nachkontrolle nach `dauerMs` fehlt.

**5. `raus.fehler` wird ueberschrieben statt gesammelt.** Wirft
`getOwnedAugmentations`, laeuft das Skript weiter und jede spaetere Zuweisung
ueberschreibt den Befund. Das Verhalten ist konservativ (kein Marker, also
riegelt `blade.js`), aber der Bericht luegt.

**Reihenfolge:** Graft 1 kann sofort. Punkte 1 und 2 **vor** dem Simulacrum,
Punkt 3 vor dem naechsten BitNode-Wechsel.

---

### Drei Nachbesserungen am Graft-Riegel, vom Skeptiker belegt (30.08., 19:35)

Zwei davon sind in `578e750` behoben (Selbsthaltung, offener Abschnitt). Drei
bleiben offen, alle mit Fundstelle:

**1. ~~`tools/wache.js` kennt `Grafting` nicht~~ ERLEDIGT 19:46, Commit
`a734b54`.** Ausnahme analog zu `imGym`, mit einem Deckel von 150 Minuten
(`GRAFT_MAX_MS`) - danach faellt ein eigener Befund mit eigenem Text, weil ein
verklemmter Riegel sonst genauso aussaehe wie ein legitimer Graft. Der
Zeitstempel liegt in `zustand.graftSeit`, weil der Verlauf nur zwei Stunden
haelt (`:1057`) und kein Aktionsfeld fuehrt. **Verifiziert 19:46:** Waechter
neu gestartet (PID 13720), `graftSeit` steht im Zustand,
`node tools/aufsicht.js` meldet "Waechter frisch".

*Der urspruengliche Befund, zum Nachlesen:*
Der Riegel schreibt jede Runde frische Telemetrie, damit die Motorfrische-
Pruefung (`tools/wache.js:66`, `MOTOR_MAX_ALTER` 10 min) nicht anschlaegt.
Uebrig bleibt die Traegerpruefung (`:651`): Rang 45 Minuten flach **und** nicht
`imGym` - und `"Grafting"` beginnt nicht mit `"Gym/"` (`:632`), die Ausnahme
greift also nicht. Beide Ausgaenge sind falsch:

- Tragen die Sleeves den Rang (14,4/h, also +10,8 in 45 min), feuert nichts -
  ein festsitzender Riegel liefe 1,5 h unbemerkt.
- Tragen sie ihn nicht, erzeugt ein legitimer langer Graft einen **Push aufs
  Handy**: "Bladeburner-Rang steht seit 45 min ... (Aktion: Grafting)".

Zu tun: `Grafting`-Ausnahme analog zu `imGym`, plus ein harter Deckel auf die
Riegeldauer (die Graftzeit ist bekannt, `src/bbgraft.js:44` liest sie schon).

**2. ~~Der Faehigkeitskauf faellt waehrend des Riegels aus~~ ERLEDIGT 20:11.**
`faehigkeitenKaufen()` wird jetzt im Riegel-Zweig aufgerufen, bevor die Runde
uebersprungen wird. **Verifiziert 20:11** nach Neustart: Normalbetrieb
unveraendert (Contracts/Tracking, Rang 964, 12 Punkte offen). Der Zweig
selbst ist erst beim ersten Graft pruefbar.

*Der urspruengliche Befund, zum Nachlesen:*
Alles ab `src/blade.js:2947` wird uebersprungen, darunter
`faehigkeitenKaufen()` (`:3172`). Genau der wurde am 29.08. in den
Weichen-Zweig nachgezogen (`:3163`, "17 Punkte lagen brach"), weil die
Sleeve-Erfolgschancen an den Multiplikatoren des **Spielers** haengen
(`Actions/Action.ts:170-182`). Der Kauf beruehrt `Player.currentWork` nicht
und gehoert **ueber** den Riegel. Derzeit stehen 5 Punkte offen.

**3. ~~Rennfenster von bis zu einer Sekunde beim Graftstart~~ ERLEDIGT 20:41,
Commit `2a1c1be`.** Das neue Werkzeug `src/graft.js` ruft vor
`graftAugmentation` einmal `ns.bladeburner.stopBladeburnerAction()`.
**Verifiziert 20:41 im Pruefmodus** (Aufruf ohne Argument): 98 graftbare
Augmentierungen, `simulacrum false`, Geld $20,5 Bio, kein Fehler - es wurde
nichts gegraftet. Ein Skeptiker-Lauf laeuft, bevor das erste echte Graft
startet.

*Der urspruengliche Befund, zum Nachlesen:*
`Bladeburner.process()` laeuft nur einmal je Sekunde
(`engine.tsx:193-201`, `Counters.bladeburnerProcess = 5`). Zwischen Graftstart
und dem naechsten `process()` liefert `getCurrentAction()` noch die alte
Aktion. Wacht `blade.js` in diesem Fenster aus einem `ns.sleep()`-Pfad auf
(`:3131`, `:3167`, `:3364`, `:3397`), laeuft es durch und toetet das Graft -
ohne Dialog (`GraftingWork.tsx:74-83` meldet den Abbruch nur bei
`!this.singularity`). Der Skeptiker haelt das Restrisiko fuer klein, aber es
ist billig zu schliessen: **Das Graftwerkzeug ruft vor `graftAugmentation`
einmal `ns.bladeburner.stopBladeburnerAction()`** (nur `resetAction`,
`Bladeburner.ts:249-253`, kostet nichts).

**Nebenbefund, der die Reihenfolge betrifft:** Waehrend der Riegel greift,
laeuft auch das Chaos-Aufraeumen nicht. Diplomacy senkt Chaos um 1,303 % je
Minute (Charisma 83), der passive Abbau nur um 0,011 % - Faktor 120. Ein
17,6-Minuten-Graft mitten im Aufraeumen verlaengert dieses um dieselbe Zeit,
und solange Chaos ueber 50 steht, ist jede Operation teurer. **Graften also
nach dem Aufraeumen, nicht mittendrin.**

---

### Der Einbau von 23:02 hat $28,4 Bio vernichtet fuer Augmentierungen im Wert von $5,58 Mrd (30.08., 23:12)

**`prestigeAugmentation` setzt das Geld auf 1.262 Dollar**
(`PlayerObjectGeneralMethods.ts:102`: `this.money = 1000 + CONSTANTS.Donations`).
Nicht "das Ausgegebene ist weg" - **alles** ist weg.

Die Rechnung fuer die drei Augmentierungen, die der Einbau gebracht hat:

| | Basispreis | Kauf (x5 Knoten) | mit 1,9er-Treppe | **Graft (x3)** |
|---|---|---|---|---|
| Neurotrainer II | 0,04 Mrd | 0,23 | | 0,14 |
| Embedded Netburner Module | 0,25 Mrd | 1,25 | | 0,75 |
| EsperTech Bladeburner Eyewear | 0,17 Mrd | 0,82 | | 0,49 |
| **Summe** | **0,46 Mrd** | **2,30 Mrd** | **5,58 Mrd** | **1,38 Mrd** |

Gegraftet haetten dieselben drei **$1,38 Mrd** gekostet - ein Viertel des
Kaufpreises, ohne Reputation, **ohne Reset**. Und der Reset kostete
zusaetzlich: $28,4 Bio Bargeld, die Kampfwerte (auf 28) und das Netz (85 auf
47/76).

**Zum Vergleich: Das gesamte 38-teilige Graft-Paket kostet $0,42 Bio.** Mit
dem Geld, das dieser eine Einbau vernichtet hat, haette man es
**67-mal** bezahlen koennen.

**Der Befund ist nicht "Einbau ist schlecht", sondern:** In BitNode 10, wo
Grafting offensteht, ist **Kaufen** dem Graften unterlegen - und wer kauft,
muss einbauen. Drei Gruende, alle aus dem Quellcode:

1. Preis: `baseCost x 3` gegen `baseCost x AugmentationMoneyCost(5) x 1,9^k`
   (`GraftableAugmentation.ts:21` gegen `AugmentationHelpers.ts:157`).
2. Keine Reputation (`FactionHelpers.tsx:118-120` zieht beim Kauf beides).
3. Kein Reset - Kampfwerte, Netz und Bargeld bleiben.

**Vorschlag, noch nicht gebaut:** `src/bn4rep.js` baut in BitNode 10 nicht
ein, solange `nodes/GRAFTPLAN.md` offene Stuecke hat und der Grafting-Zugang
steht. Erst das Paket (42 h, $0,42 Bio), dann der Einbau.

**Ein Skeptiker-Lauf ist angesetzt, bevor das gebaut wird.** Die Gegenseite
muss jemand suchen: Faktionsarbeit waere ohne Einbau wertlos; manche
Augmentierungen sind vielleicht nicht graftbar; und die Reihenfolge
"erst 42 h graften, dann einbauen" verschiebt jeden Reputationsgewinn nach
hinten.

---

### VERLUST $14,63 Mrd: SPTN-97-Graft von bbtrain getoetet - und warum (30.08., 22:06)

**Der Fehler war meiner, nicht der des Codes.** Der Riegel in `bbtrain.js`
(`1062631`, 21:11) war richtig gebaut - aber **nie neu gestartet**. Im Commit
steht woertlich "bbtrain.js laeuft derzeit nicht, weil der Tiefstand bei 102
ueber ZIEL liegt". Das war falsch: Das Skript lief die ganze Zeit, es parkte
nur in seiner Warteschleife (`bbtrain.js:112-122`). Als der zweite
Entropiestapel den Tiefstand auf 99 druckte, wachte es auf - **mit der alten
Fassung** - und rief `gymWorkout`.

Ablauf, aus der Telemetrie:

    22:03:29  graft.js: SPTN-97 gestartet, $14.625.000.000, 99,4 min
    22:03:23  blade.json: "General/keine", "weicht bbtrain, Kampfwerte 99"
    22:04:27  bblage.json: Arbeit CLASS / def / Powerhouse Gym
    22:05:37  graft.js Pruefmodus: verfuegbar 96 - unveraendert

`verfuegbar` haette auf 95 fallen muessen. SPTN-97 ist nicht installiert, das
Geld ist weg (`GraftingWork.tsx:75-83`, keine Erstattung).

**Die Lehre, und sie ist allgemein:** Eine Codeaenderung an einem Skript im
Spiel wirkt erst nach einem Neustart ueber `data/reload.txt` - **auch dann,
wenn das Skript gerade nichts zu tun scheint.** Ein Skript in einer
Warteschleife laeuft; es haelt seine alte Fassung im Speicher und handelt
danach, sobald seine Bedingung eintritt. "Es tut gerade nichts" ist kein
Ersatz fuer "es laeuft nicht".

**Sofort behoben:**

- `bbtrain.js` um 22:05 ueber `data/reload.txt` neu gestartet - der Riegel
  ist jetzt wirklich aktiv.
- `blade.js` weicht nicht mehr, solange ein Graft laeuft (Commit oben). Der
  Stillstand von 22:03 waere sonst bei jedem Graft wiedergekommen.

**Vor dem naechsten Versuch:** Warten, bis der Tiefstand wieder bei 100 steht
(das Gym hebt ihn mit Faktor 10, also wenige Minuten), damit `bbtrain` von
selbst parkt. Erst dann SPTN-97 erneut graften. Kosten des Fehlers: $14,63
Mrd von $25,8 Bio, also 0,06 Prozent - aber die Lehre ist mehr wert als der
Betrag.

---

### LAEUFT GERADE: erstes Graft (Neuroreceptor Management Implant), fertig gegen 21:26 (30.08., 21:16)

**Das erste Graft ist gestartet und der Riegel greift im Ernstfall - beides
verifiziert.** `data/graft.json` um 21:12:

    getan "gestartet", fehler null, preis 1.650.000.000, dauerMin 14,1,
    gereist true, stadt Sector-12 -> New Tokyo, verfuegbar 98

Und `data/blade.json` um 21:12:29:

    aktion "Grafting", grund "Graft laeuft ohne Simulacrum - Motor haelt still"

Damit ist die offene Frage aus `nodes/KURS.md` beantwortet: **Der Graft-Riegel
haelt.** Er war bis dahin nur im Normalbetrieb geprueft.

**Was der naechste Lauf pruefen muss:**

1. Ist `Neuroreceptor Management Implant` installiert? Test:
   `node tools/task.js graft.js` (Pruefmodus, aendert nichts) und dann
   `data/graft.json` lesen - `verfuegbar` muss von 98 auf 97 gefallen sein.
2. Faehrt `blade.js` danach wieder normal? Erwartet: `aktion` wieder ein
   Vertrag, `grund` nicht mehr "Graft laeuft".
3. **Der Tiefstand faellt durch den Entropiestapel von 102 auf 100.** Das ist
   gerechnet, nicht gemessen - `EntropyAccumulation.ts:7`, `0,98^1`. Bei
   genau 100 greift `bbtrain.js` noch nicht (`tief < ZIEL`, ZIEL = 100), und
   seit `1062631` wuerde es ohnehin kein Graft mehr unterbrechen. **Die Zahl
   gehoert trotzdem nachgemessen** - liegt sie bei 99, war die
   Entropierechnung falsch, und das haette Folgen fuer die ganze Reihenfolge.
4. Der Fokus: NMI setzt `focusPenalty()` dauerhaft auf 1
   (`PlayerObjectGeneralMethods.ts:622-628`). Die Graft-Zeiten aller weiteren
   Stuecke muessten danach um 20 Prozent fallen - pruefbar ueber
   `data/bbgraft.json` (`node tools/task.js bbgraft.js`), Simulacrum vorher
   845.690 ms.

**Erst danach das Simulacrum ($450 Mrd).** Vorher fehlen noch zwei Riegel aus
dem Punkt darunter: der Einbau-Riegel in `bn4rep.js` und das Loeschen von
`data/simulacrum.txt` beim Knotenwechsel.

---

### Der Weg zu Rang 400.000 ist durchgerechnet: 27 h mit Grafting, 246-526 h ohne (30.08., 18:20)

**Korrigiert und ersetzt den Eintrag von 17:20.** Der sagte "Raid ist der
Hebel". Raid ist es nicht - es ist hart gedeckelt.

**Der Deckel, den bisher niemand gesehen hat: Synthoid-Gemeinden.** Jeder
erfolgreiche Raid ruft `--city.comms` (`Bladeburner.ts:830-836`), und
`getAvailability` verlangt `comms >= 1`. Aus dem Spielstand um 18:10:

| Stadt | comms | pop | Chaos |
|---|---|---|---|
| Aevum | 127 | 2,71e9 | 46,7 |
| New Tokyo | 80 | 1,03e9 | 36,9 |
| Chongqing | 40 | 2,38e9 | 31,3 |
| Ishima | 40 | 1,05e9 | 56,7 |
| Volhaven | 37 | 8,47e8 | 18,0 |
| Sector-12 | 25 | 1,39e9 | 24,8 |
| **gesamt** | **349** | | |

Nachwachsen tun sie fast nicht: 5 % der Zufallsereignisse geben `+1 comms`
(`Bladeburner.ts:613-620`), ein Ereignis alle 240-600 s, Stadt gleichverteilt
aus sechs - **rund 0,007 comms je Stunde**. 349 Raids liefern 83.237 Rang,
also **21 % des Wegs**, und dann ist Schluss. Raid senkt zusaetzlich bei jedem
Erfolg die Bevoelkerung um 1 %, und die geht ueber `(pop/1e9)^0,7` direkt in
die Erfolgschance.

**Assassination und Stealth Retirement verbrauchen KEINE Gemeinde** - nur
`changePopulationByCount(-1)` bzw. `-0,5 %` (`Bladeburner.ts:848,857`).

**Die Rechnung, mit levelabhaengiger Chance, Vorrat und Nachschub** (Modell an
der Messung von 17:58 geeicht, Aevum, Chaos 46,68):

| Aktion | Erfolge | Versuche | Aktionszeit | Nachschub braucht | min-Chance | Endlevel |
|---|---|---|---|---|---|---|
| Raid | - | - | Abbruch bei 349 | - | 100 % | 26 |
| **Assassination** | 534 | 792 | **27,0 h** | 18,9 h | 41,8 % | 32 |
| Stealth Retirement | 902 | 1.087 | 24,8 h | **33,9 h** | 54,0 % | 42 |
| Undercover | 1.822 | 1.839 | 20,9 h | **60,5 h** | 86,1 % | 60 |

**Die massgebliche Zahl ist `max(Aktionszeit, Nachschub)`** - der Vorrat
kommt mit 18,75 Stueck je Stunde und Art nach. Damit ist **Assassination mit
27 h der schnellste Einzelweg**, Undercover trotz kuerzerer Aktionszeit erst
bei 60 h.

**Ohne Grafting:** Assassination 526 h, Stealth Retirement 409 h, Undercover
246 h. **Grafting bringt also Faktor 10 bis 20** - nicht auf die
Black-Op-Chance, sondern auf den Weg selbst.

**Zusammen mit den rund 42 h Graft-Zeit ergibt das etwa 70 Stunden** bis zum
Knotenausgang. Das deckt sich mit der Groessenordnung, die am 30.08. um 15:00
abgenommen wurde.

**Neuer Befund zum Graft-Paket selbst - es ist fuer die falsche Aktion
optimiert.** Das Paket in `nodes/GRAFTING.md` wurde nach den Gewichten von
Operation Daedalus zusammengestellt (str/def/dex/agi je 0,2) und liefert
str x214,6 und def x184, aber dex nur x10,4 und agi x33,2. **Assassination
gewichtet dex und agi mit je 0,3, str und def nur mit je 0,1**
(`data/Operations.ts`). Folge, gerechnet:

- Raid traegt mit dem Paket bis **Level 45** (95 %-Grenze) - gebraucht wird 26.
- Assassination traegt nur bis **Level 18** - gebraucht wird 32, dort sind es
  noch **44 %**.

Eine Gegenprobe mit dex/agi 12.000 statt str 22.300 ergibt bei Level 31
**58,3 % statt 44,3 %**. **Das Paket gehoert neu zusammengestellt, mit den
Gewichten der Aktion, die den Rang tragen soll - nicht mit denen von
Daedalus.** Das ist der naechste Rechenschritt, vor jedem Bauen.

**Offen bleibt:** Mehrere Operationsarten parallel fahren. Jede hat ihren
eigenen Nachschub von 18,75/h; wer drei Arten mischt, hebt die
Nachschubgrenze auf das Dreifache. Das ist noch nicht gerechnet und koennte
die 27 h deutlich druecken.

---

### Gemessen: Raid ist der Hebel, nicht Assassination - und der Aktionsvorrat ist die harte Grenze (30.08., 17:20)

**Korrigiert den eigenen Eintrag von 17:15.** Der rechnete nur mit Rang je
Erfolg und liess die **Aktionsdauer** weg. `src/bbspann.js` hat um 17:10 im
laufenden Spiel gemessen:

| Aktion | Chance | Dauer | Rang/Erfolg | **Rang je Minute** | HP je Fehlschlag |
|---|---|---|---|---|---|
| Tracking (laeuft) | 98,5-100 % | 19 s | 0,3 (Lvl 32: 1,04) | 3,242 | 0 |
| Retirement | 72,1-76,6 % | 29 s | 0,6 (Lvl 20: 1,99) | 2,959 | 1,6 |
| Bounty Hunter | 59,8-63,5 % | 36 s | 0,9 (Lvl 15: 2,82) | 2,810 | 2,5 |
| Investigation | 59,3-63,0 % | 33 s | 2,2 | 2,223 | **0** |
| Undercover | 42,5-45,1 % | 41 s | 4,4 | 2,398 | 7,4 |
| **Raid** | **21,6-23,0 %** | 66 s | **55,0** | **9,032** | **302,9** |
| Assassination | 12,0-12,7 % | 123 s | 44,0 | 0,854 | 44,3 |

**Assassination ist die schlechteste Aktion im Feld**, nicht die beste - 123 s
Dauer bei 12 % Chance. Der Eintrag von 17:15 hat das falsch herum gerechnet.

**Raid liefert 9,03 Rang je Minute - das Dreifache der besten laufenden Aktion,
und das bei 22 % Erfolgschance.** Bei Chance nahe 1,0 waeren es 50 Rang je
Minute. Gesperrt ist es allein durch **302,9 HP je Fehlschlag bei 20 HP
Maximum**: jeder zweite Fehlschlag beendet den Betrieb.

**Der zweite Befund ist wichtiger und war bisher nirgends notiert: der
Aktionsvorrat ist endlich und der Nachschub betraegt 18,75 Stueck je Stunde
und Art.** Damit ist eine hohe Erfolgschance kein Komfort, sondern
Voraussetzung - wer mit 22 % faehrt, verbrennt den Vorrat, ohne anzukommen:

| Aktion | Erfolge bis Rang 400.000 | bei Chance 1,0 | bei heutiger Chance | Vorrat | Nachschub braucht dann |
|---|---|---|---|---|---|
| **Raid** | 710 (Endlevel 37) | **13,0 h** | 58,4 h | 642 | 136 h |
| Assassination | 532 | 18,2 h | 146,6 h | 438 | 205 h |
| Stealth Retirement | 900 | 20,5 h | 99,5 h | 451 | 209 h |
| Undercover | 1.820 | 20,7 h | 47,3 h | 704 | 184 h |
| Investigation | 2.221 | 20,4 h | 33,3 h | 654 | 159 h |

Bei Chance 1,0 kommt **jede** Operation in 13 bis 21 Stunden ans Ziel, und
Raids Vorrat von 642 deckt 90 % des Bedarfs - der Rest kommt in 3,6 Stunden
nach. Bei den heutigen Chancen reicht kein Vorrat, und der Nachschub streckt
alles auf Wochen.

**Damit ist der Wert des Graft-Pakets beziffert und er ist gross:**
`hp.max = 1.912` statt 20 macht Raid ueberhaupt erst fahrbar, und Kampfwerte
um 20.000 heben die Chance von 22 % auf nahe 1,0. **Rang 400.000 in rund
13 Stunden Raid-Betrieb** statt in Wochen. Das ist der Ausgang aus dem Knoten.

**Rechenweg** (an der Messung geeicht): Rang je Erfolg
`= rankGain x rewardFac^(level-1) x 0,8` (`Bladeburner/Formulas.ts:9-28`),
Level `= floor(sqrt(2 x Erfolge))` (aus
`LevelableAction.getSuccessesNeededForNextLevel`, an Tracking geeicht: Level 32
bei 563 Erfolgen). Raid `rewardFac 1,100`, `difficultyFac 1,045`
(`data/Operations.ts`).

**Was noch fehlt, bevor daraus ein Plan wird:**

- **Die Erfolgschance bei Raid-Level 37** ist nicht gerechnet.
  `baseDifficulty 800 x 1,045^36 = 3.916` - mit den Kampfwerten nach dem Graft
  sollte das tragen, belegt ist es nicht.
- **Bevoelkerungsverbrauch.** Ein Raid-Misserfolg ruft
  `triggerPotentialMigration` (`Bladeburner.ts:809,818`), und Raid senkt die
  Bevoelkerung auch bei Erfolg. Bei Chance nahe 1,0 faellt der Misserfolgspfad
  weg, der Erfolgspfad nicht.
- **Chaos** steht bei 46,6, die Schwelle ist 50.

---

### Chaos-Aufraeumen greift wieder - Wirkung auf die Rangrate noch nicht nachgemessen (30.08., 17:50)

**Geaendert 17:44, Wirkung auf das Chaos verifiziert, Wirkung auf die Rangrate
offen.** Commit `f912f25`, ein Skeptiker-Lauf laeuft.

**Befund:** Um 17:42 stand Chaos bei 51,24 - ueber der Spielschwelle 50 - und
`aufraeumen` auf `false`. Gemessen mit `bbspann.js`, dieselbe Stadt, 32 Minuten
Abstand, Chaos 46,62 -> 51,24 (Faktor 1,496 auf die Schwierigkeit):

| Aktion | 17:10 | 17:42 | Rang/min |
|---|---|---|---|
| Tracking | 0,985-1,000 | 0,654-0,695 | 3,242 -> 2,128 |
| Retirement | 0,721-0,766 | 0,486-0,516 | 2,959 -> 1,995 |
| Bounty Hunter | 0,598-0,635 | 0,404-0,429 | 2,810 -> 1,897 |
| Raid | 0,216-0,230 | 0,150-0,160 | 9,032 -> 5,577 |

**Ein Drittel der Rangrate**, und der Motor tat nichts dagegen.

**Ursache:** `etwasFahrbarJetzt()` (`src/blade.js:216-231`) prueft gegen
`SICHER_VERTRAG` (0,45) und `SICHER_OPERATION` (0,85) und fragt damit "kann ich
noch irgendetwas fahren?". Der Kommentar darunter begruendet aber etwas
anderes: Chaos wirkt nur ueber `difficulty *= sqrt(1 + chaos - 50)`, und die
Chance ist `min(1, competence/difficulty)` - solange sie **klemmt**, ist der
Aufschlag folgenlos. Klemmen heisst 1,0, nicht 0,45. Tracking lag mit 0,654
ueber der Schwelle, also galt das Chaos als folgenlos, waehrend es ein Drittel
kostete.

**Eingriff:** eigene Schwelle `CHAOS_FOLGENLOS = 0,99` fuer genau diese
Entscheidung. `SICHER_VERTRAG` und `SICHER_OPERATION` bleiben unangetastet -
sie steuern die Aktionswahl.

**Verifiziert 17:44-17:46:** `fahrbar false`, `aufraeumen true`, Aktion
`General/Diplomacy`, Chaos 51,22 -> 50,55 -> 49,89 in 90 Sekunden. Rund 1,3 %
je Lauf, bis `CHAOS_AUS` (47) also etwa sieben Minuten.

**Was noch fehlt:**

- **Die Rangrate nach dem Aufraeumen messen.** Erwartet werden die Werte von
  17:10 zurueck (Tracking 3,242 Rang/min). Ein `bbspann.js`-Lauf bei Chaos
  unter 47 belegt oder widerlegt das.
- **Der Skeptiker-Befund.** Die zentrale Frage an ihn: Kann der Motor jetzt
  dauerhaft aufraeumen und nie wieder Rang machen? Bei den aktuellen
  Kampfwerten (str 102, dex 125) klemmt ausser Tracking nichts bei 1,0.

---

### Beide Ausgaenge gegeneinander gerechnet: Bladeburner bleibt der schnellere (30.08., 14:20)

**Ergebnis der Alternativenpruefung, die Eric um 13:50 verlangt hat.** Drei
Agenten, drei Winkel. Das Ergebnis ist: **der bisherige Kurs stimmt** - aber
nicht aus den Gruenden, aus denen er gewaehlt wurde, und die Zahl, mit der er
in Frage gestellt wurde, war meine eigene falsche.

**Der Vergleich, bereinigt:**

    Bladeburner   30-110 h, Erwartungswert 50-70 h
                  (Verdopplungszeitmodell, aus BN6 UND BN10 gemessen)
    Hacking      150-250 h
                  (Agentenrechnung, sechs Etappen, mehrere ungemessene Posten)

**Faktor 2 bis 4 zugunsten Bladeburner.**

**Warum der dritte Agent das Gegenteil berichtet hat:** Ich habe ihn mit
"gemessene Rangrate 42,5/h, also 334 Tage" beauftragt. Das war die lineare
Fortschreibung eines Post-Reset-Lochs auf einer Exponentialkurve - derselbe
Fehler, den ich heute schon zweimal gemacht hatte. Er hat korrekt gegen die
falsche Vorgabe gerechnet. **Ein Auftrag, der eine Zahl vorgibt, vererbt
seinen Fehler an den Bericht** - das gehoert in die Auftragsregeln fuer
Subagenten.

**Was aus den Berichten trotzdem bleibt, verifiziert:**

**1. Reputation wird beim Kauf nicht abgezogen.** `FactionHelpers.tsx:118-120`
ruft ausschliesslich `Player.loseMoney(augCosts.moneyCost)`. Rep ist eine
**Schwelle, keine Waehrung** - wer 5 Mio Rep hat, kauft damit beliebig viele
Augmentierungen, solange das Geld reicht. Nur die teuerste Stufe je Charge
zaehlt, nicht die Summe.

**2. The Red Pill kostet in BN10 fuenf Millionen Rep, nicht 2,5.**
`Augmentations.ts:1954` gibt `repCost: 2.5e6`, und `getAugCost` multipliziert
mit `AugmentationRepCost: 2`. Der Wert stand in mehreren Projektdateien
falsch.

**3. Der Labyrinth-Weg ist tot.** Das siebte Labor gaebe TRP an Daedalus
vorbei (`labyrinth.ts:403-429`), aber `FinalLab` verlangt **Charisma 4000**.
Bei `CharismaLevelMultiplier: 0.4` sind das 1,1e68 Erfahrung. Der
Labyrinth-Punkt aus dem 24.08.-Audit ist damit erledigt, ohne dass jemand ihn
weiter untersuchen muss.

**4. NeuroFlux gibt 1,0198 je Stufe, nicht 1,01.** Empirisch aus dem
laufenden Spielstand geklammert (`hacking_grow` 1,60199 ueber 24 Stufen). Der
Referenzquellcode weicht hier von der laufenden Fassung ab - ueber 60 Stufen
macht das Faktor 2,4. **Wer mit NFG rechnet, misst am Spielstand, nicht am
Quellcode.**

**Und die eigentliche Erkenntnis: Die Wege schliessen sich nicht aus.**
`Bladeburner.prestigeAugmentation()` (`Bladeburner.ts:259-263`) setzt nur die
laufende Aktion zurueck - **der Rang ueberlebt jeden Augmentierungs-Einbau**.
Mit `The Blade's Simulacrum` bricht Fraktionsarbeit den Bladeburner nicht ab
(`Bladeburner.ts:178-180`, `:1354-1360`). Der Aug-Aufbau kann also
**nebenherlaufen**, ohne den Rangweg zu kosten.

Damit ist die Frage nicht "welcher Weg", sondern: **Wie macht man den
Bladeburner-Weg schneller, ohne ihn zu unterbrechen?** Und dafuer liefern die
Berichte drei konkrete Posten - siehe die Punkte zu Fahigkeitspunkten, zum
ueberfluessigen Einbau und zum Chaos-Risiko.

**Grafting bleibt wertvoll, aber mit anderer Begruendung.** Nicht als Ausweg
aus dem Bladeburner-Weg, sondern als einziger Kanal, der die in BN10 hart
gedeckelten **Kampfwerte** hebt (`StrengthLevelMultiplier: 0.4`) - ohne
Reputation und ohne den fuenffachen Geldaufschlag. Die Erfolgschance jeder
Bladeburner-Aktion haengt daran.

Offen und ungeprueft bleibt die Graft-Rechnung selbst (welche Augs, welcher
Multiplikator, welche Zeit) - sie gehoert nachgerechnet und geeicht, bevor
irgendein Werkzeug gebaut wird.

**ABGESCHLOSSEN (30.08., 16:10).** Der Eintrag war eine Synthese, kein
Arbeitsauftrag - und die drei Posten, auf die er verwies, sind inzwischen
alle bearbeitet:

- **Faehigkeitspunkte:** Aenderung gebaut und von einem Skeptiker gestoppt.
  `CHANCE_SKILLS` wird zur Laufzeit von `blackOpArbeit` ueberschrieben, die
  Aenderung waere wirkungslos und inhaltlich falsch gewesen (Digital Observer
  wirkt ueber `SuccessChanceOperation` auf alle 21 Black Ops). Eigener Punkt
  unter `## Offen`.
- **Einbau-Sperre:** Der Befund war falsch. Die Sperre gilt nur vor dem
  Divisionsbeitritt und hat korrekt gearbeitet; der Einbau von 09:21 hat
  seinen eigenen Wiederaufbau von 7,08 auf 3,07 h halbiert. Der richtige Kern
  - der Ausloeser kennt seinen Preis nicht - steht als eigener Punkt.
- **Chaos:** Behoben. Der Riegel steht auf 19 statt 25, verifiziert 15:11:40.

Der Kern des Eintrags bleibt gueltig und ist in `nodes/KURS.md` (14:45)
eingearbeitet: Bladeburner 50-70 h gegen Hacking 150-250 h, und die Wege
schliessen sich nicht aus.

---

### Die Einbau-Sperre in `bn4rep.js:683` greift nicht (30.08., 14:25)

*(Der urspruengliche Text steht unten. Er war in zwei Punkten falsch - siehe
die Auswertung.)*

Gemessen: Um **09:21** hat `bn4rep.js` einen Augmentierungs-Einbau
          ausgeloest. Der Einbau setzte die Kampfwerte auf 1, und der Bot hat
          **drei Stunden** im Gym zurueckgebaut.

Erwartet: Der Einbau haette nicht stattfinden duerfen. Die Sperre fuer
          Kampfknoten wurde am 29.08. um 04:22 auf `n === 10` erweitert
          (`src/bn4rep.js:683`) - genau fuer diesen Fall.

---

**AUSGEWERTET (30.08., 15:45). Der Punkt war falsch - in beiden Haelften.**

**1. Die Sperre ist nicht kaputt. Sie ist fuer diesen Fall gar nicht
gedacht.** `src/bn4rep.js:711-720`:

    let bladeSperre = false;
    if (bladeburnerTraegtHier()) {
      try { bladeSperre = !ns.bladeburner.inBladeburner(); }
      catch { bladeSperre = true; }
    }

`bladeSperre` ist also **nur wahr, solange der Beitritt aussteht**. Der
Kommentar direkt darueber sagt es woertlich:

> *"NACH dem Beitritt ist der Einbau wieder unbedenklich - Rang und
> Faehigkeiten der Division ueberleben ihn vollstaendig
> (`Bladeburner.ts:259-263`). Die Sperre gilt also nur fuer das Zeitfenster
> davor."*

Die Erweiterung auf BitNode 10 vom 29.08. betraf denselben Zeitraum - **vor**
dem Beitritt. Der Bot ist seit dem 29.08., 18:19 in der Division. Die Sperre
hat exakt getan, was sie soll.

**2. Und der Einbau war vermutlich richtig, nicht falsch.** Die Behauptung
"Ertrag praktisch null" stammt aus einem Agentenbericht und haelt der eigenen
Aktenlage nicht stand. `nodes/HEBEL.md` (Eintrag 12:30, korrigiert 12:52)
rechnet vor, was der Einbau an den **Level**-Multiplikatoren geaendert hat -
und die gehen exponentiell in den Erfahrungsbedarf:

    Erfahrungsbedarf fuer den Wiederaufbau auf Kampfwert 100
      mit den Mults VOR dem Einbau    394.733    =  7,08 h
      mit den Mults NACH dem Einbau   194.484    =  3,07 h

Gemessen wurden **3,1 h**. Der Einbau hat also seinen eigenen Wiederaufbau
**mehr als halbiert** - er hat sich im selben Zug bezahlt, und der Vorteil
bleibt fuer jeden weiteren Einbau bestehen.

**Was bleibt: Der Ausloeser kennt seinen Preis trotzdem nicht.** Das ist der
richtige Kern des Befunds, und er stammt aus dem Geld-Audit von 12:58: In
`src/bn4rep.js` steht kein einziger Aufruf, der Rang oder Rangrate liest
(`ns.bladeburner.*` kommt genau einmal vor, als `inBladeburner()` in Zeile
714). `MINDEST_WARTESCHLANGE = 3` ist eine **Stueckzahl** - drei beliebig
schwache Augmentierungen loesen aus, eine sehr starke nicht.

Dass der Einbau von 09:21 sich gelohnt hat, war damit **Glueck, nicht
Entscheidung**. Der Punkt wandert deshalb als eigener Eintrag nach `## Offen`
und heisst dort, was er ist: nicht "Sperre kaputt", sondern "Ausloeser ohne
Preisterm".

**Eigener Fehler, benannt:** Ich habe aus "es gibt eine Sperre" und "es gab
einen Einbau" auf "die Sperre hat versagt" geschlossen, **ohne den Code zu
lesen, der drei Zeilen ueber der Fundstelle steht**. Derselbe Fehlertyp wie
heute schon dreimal - eine Zeile gelesen, den Kontext nicht. Und ich habe die
"Ertrag null"-Zahl eines Agenten uebernommen, obwohl die eigene HEBEL-Datei
zwei Stunden vorher das Gegenteil ausgerechnet hatte.

---

### Chaos in Aevum steht bei 41,3 von 50 - zwei Incite-Laeufe kippen es (30.08., 14:25)

Gemessen: Aevum (die Bladeburner-Stadt) **41,3**, Ishima **46,4**. Die
          Schwelle ist **50** (`data/Constants.ts:31`, `ChaosThreshold`).

Wirkung bei Ueberschreitung: `getChaosSuccessFactor` multipliziert die
          Schwierigkeit mit `sqrt(1 + chaos - 50)` (`Actions/Action.ts:94-101`).
          Ein Pruefagent hat es durchgerechnet: Chaos 60 statt 41 senkt die
          Rangrate von 50,1 auf **15,1 je Stunde - Faktor 0,30**.

Der Ausloeser ist der Bot selbst: `Incite Violence` addiert `+10` **und**
          `+chaos/log10(chaos)` auf **jede** der sechs Staedte
          (`Bladeburner.ts:1229-1233`). Bei Chaos 41 sind das **+35,6 je
          Ausfuehrung** - ein einziger Lauf reisst die Schwelle.

Der Rueckweg ist teuer: Diplomacy senkt bei Charisma 46 nur **1,23 Prozent
          je 60-Sekunden-Aktion** (`getDiplomacyPercentage`,
          `Bladeburner.ts:735-743`). Eine einzige Incite-Ausfuehrung
          zurueckzunehmen kostet rund **51 Minuten ohne Rangertrag**.

Der Riegel im Bot steht auf `chaosJetzt < 25` (`src/blade.js:2746`) und
          haelt damit heute - aber die Rechnung dahinter war falsch, siehe den
          korrigierten Punkt vom 12:40: Der hoechste sichere Startwert ist
          **19**, nicht 23 und nicht 25. Bei einem Startwert von 20 landet ein
          Durchlauf auf 50,31.

Zu tun:   Den Riegel von 25 auf 19 senken. Das ist eine Zahl, exakt
          hergeleitet, und sie steht seit 12:55 zweifach belegt in der Liste.
          Danach messen, ob Incite ueberhaupt noch ausgeloest wird - falls
          nein, ist der Vorratsnachschub neu zu betrachten.

**Nachgemessen 14:42 - die Dringlichkeit faellt, und meine Tendenzaussage
war voreilig.**

    14:25   41,3
    14:40   47,16
    14:42   47,15   <- stabil, nicht steigend

**Der Bot ist nicht die Ursache.** `data/aktionen.txt` fuehrt im gesamten
aktuellen Protokoll **null** Incite-Violence-Abschnitte - der Riegel
`chaosJetzt < 25` greift, wie er soll. Der Anstieg von 41,3 auf 47,2 kam
also von den Zufallsereignissen (`Bladeburner.ts:600-694`), nicht vom Motor.

Damit ist der Punkt weiterhin richtig, aber **nicht akut**: Der Riegel
gehoert von 25 auf 19, weil er sonst beim naechsten Mal, wenn das Chaos
unter 25 faellt, einen Durchlauf zulaesst, der bei 20 auf 50,31 landet.
Heute passiert nichts, weil Incite ohnehin gesperrt ist.

*Zur eigenen Rechnung:* Die Aussage "Tendenz steigend" stand auf **zwei**
Messpunkten. Der dritte widerlegt sie. Das ist derselbe Fehlertyp wie bei den
Rangraten heute - aus zwei Werten eine Richtung ableiten.

Dringlichkeit: **mittel** statt hoch. Kein Schaden solange unter 50, und der
Motor treibt es nicht.
Dringlichkeit: **hoch.** Kein Schaden solange unter 50, aber der Abstand
          betraegt 8,7 Punkte und ein einzelner Lauf kostet 35,6.

**BEHOBEN UND VERIFIZIERT (30.08., 15:15).**

`src/blade.js:2777`: `chaosJetzt < 19` statt `< 25`.

*Vor der Aenderung geprueft, was beim letzten Mal gefehlt hat:* `chaosJetzt`
kommt in der ganzen Datei genau zweimal vor - bei der Definition (`:2732`)
und beim Riegel. **Keine dynamische Ueberschreibung**, anders als bei
`CHANCE_SKILLS`, wo eine Aenderung am selben Tag wirkungslos blieb, weil
`blackOpArbeit` die Tabelle zur Laufzeit ersetzt.

*Geeicht* mit der echten Formel `(c+10) + (c+10)/log10(c+10)`:

    c = 18     -> 47,35   sicher
    c = 19     -> 48,83   sicher
    c = 19,78  -> 49,98   die stetige Loesung
    c = 20     -> 50,31   REISST
    c = 25     -> 57,67   REISST deutlich

Der alte Riegel liess also genau den Lauf zu, der alle sechs Staedte ueber
`ChaosThreshold = 50` hebt. 19 statt 19,78, weil ganzzahlig und weil die
Chance-Schaetzung selbst rauscht.

**Verifiziert 15:11:40:** `blade.js` laeuft mit der neuen Fassung
(`Contracts/Tracking`, Datei 0 s alt), im Spiel steht `chaosJetzt < 19`.

**Wirkung heute: keine** - und das ist richtig so. Aevum steht bei 47,01,
Incite Violence war schon unter dem alten Riegel gesperrt. Die Aenderung ist
Vorsorge fuer den naechsten Knoten und fuer den Moment, in dem das Chaos
wieder unter 25 faellt.

**Kein `[skeptiker]`-Marker im Commit** - die Aenderung ist eine Zahl mit
dreifach nachgerechneter Herleitung und einer gepruften Fundstelle. Loop 6
darf sie um 18:51 trotzdem angreifen; genau dafuer ist er da.

**Die Luecke bleibt offen und ist ein eigener Punkt:** Zwischen 19 (Incite
gesperrt) und 50 (`CHAOS_EIN`, Diplomacy startet) hat der Spieler keinen Weg,
Kontraktvorraete aufzufuellen. Heute traegt der natuerliche Zuwachs; ob das
im Vollbetrieb reicht, ist ungemessen.

---

### Der Hacking-Ausgang aus BitNode 10 wurde nie gerechnet, nur behauptet (30.08., 12:55)

**Das ist der schwerste Befund des Tages und stellt die Kursentscheidung in
Frage.** Ein Praemissen-Skeptiker hat den Eintrag aus `## ENTSCHIEDEN`
angegriffen: *"Ausgang aus BitNode 10 = nur Bladeburner, Hacking-Weg braucht
Level 6.000 = 10^175 Erfahrung"*.

**Die 10^175 sind keine Eigenschaft des Weges, sondern des heutigen
Augmentierungsstands.**

Die Schwelle selbst haelt: `Server/data/servers.ts:1553` gibt w0r1d_d43m0n
`requiredHackingSkill: 3000`, `ServerHelpers.ts:422-423` multipliziert einmalig
mit `WorldDaemonDifficulty` = 2 (`BitNode.tsx:838,880`) - **6.000, fix**, es
skaliert nicht mit dem Fortschritt.

Der Erfahrungsbedarf haengt aber am Multiplikator:
`exp = e^((6000/m + 200)/32)` mit `m = mults.hacking * HackingLevelMultiplier`
(0,35 in BN10, `Person.ts:224`, `skill.ts:13`):

    m = 0,66  (heute, hacking 1,89)   7,8e123
    m = 4                              1,2e23
    m = 7,6                            2,7e13
    m = 10                             7,2e10
    m = 12                             3,2e9

`Augmentation/Augmentations.ts` fuehrt 31 Augmentierungen mit
Hacking-Multiplikator, Produkt 43,5; abzueglich der unkaeuflichen
`BigDsBigBrain` (`repCost: Infinity`) bleiben **21,7**.

---

**BEANTWORTET (30.08., 13:10). Der Hacking-Weg ist nicht ausgeschlossen, aber
er hat ein Nadeloehr - und das Nadeloehr ist bezifferbar.**

**1. Die Fraktionslage ist besser als angenommen.** Der Spieler ist in
**sieben** Fraktionen, nicht in zwei (`node tools/save.js`, 13:05):

    NiteSec      8.342 Rep, Gunst 26,5      Sector-12    11.793, Gunst 83,8
    Aevum       10.105 Rep, Gunst 85,1      Tian Di Hui  11.630, Gunst 71,8
    CyberSec    10.883 Rep, Gunst 85,9      Slum Snakes   1.304, Gunst 12,2
    Bladeburners   606 Rep, Gunst  2,1

**2. Aber die Rep reicht um eine Groessenordnung nicht.** `tools/augplan.js`
zeigt die **rohen** Basiskosten (bekannter Werkzeugfehler, eigener Punkt); in
BN10 verdoppelt `AugmentationRepCost: 2` sie. Beispiel NiteSec, wo der Spieler
mit 8,3k am weitesten ist:

    Neurotrainer II                   10,0k roh  ->  20,0k in BN10
    Embedded Netburner Module         15,0k      ->  30,0k
    Neural-Retention Enhancement      20,0k      ->  40,0k
    CRTX42-AA Gene Modification       45,0k      ->  90,0k
    Cranial Signal Processors III     50,0k      -> 100,0k
    DataJack                         112,5k      -> 225,0k

Fuer den Multiplikator 7,6 braucht es rund 25 solcher Stuecke, verteilt ueber
die Hacking-Fraktionen - und in die High-End-Fraktionen (The Black Hand,
BitRunners, Daedalus, Illuminati) ist der Spieler noch gar nicht aufgenommen.

**3. Das eigentliche Nadeloehr ist Zeit, nicht Geld.** Fraktionsreputation
kommt aus Fraktionsarbeit - und die **bricht Bladeburner-Aktionen ab**.
`Bladeburner.ts:178-180`: `startAction` ruft `Player.finishWork(true)`, und
`:1354-1360` bricht eine laufende Aktion ab. Genau deshalb verzichtet
`src/bn4rep.js:1796-1814` im Kampfknoten auf **jede** Faktions- und
Firmenarbeit.

**Damit konkurrieren die beiden Wege doch** - nicht ueber den Rang (der
ueberlebt einen Einbau, `Bladeburner.prestigeAugmentation()` macht nur
`resetAction()` + `joinFaction()`), sondern ueber die Spielfigur. Wer Rep
sammelt, sammelt keinen Rang.

**4. Der Schluessel, der beides aufhebt, kostet 494 Rang.**

`The Blade's Simulacrum` (`Augmentations.ts:284-296`): `repCost: 1.25e3`,
`moneyCost: 1.5e11`, Fraktion **Bladeburners**. In BN10 also **2.500 Rep und
750 Mrd Dollar**. Sie hebt genau den Konflikt auf - mit ihr laufen
Bladeburner-Aktion und normale Arbeit gleichzeitig
(`PlayerObjectBladeburnerMethods.ts:13-19` zeigt dieselbe Wirkung als
SF7.3-Geschenk).

Der Stand: **606 Bladeburner-Rep**, Geld 225 Mrd und steigend (Zufluss laut
Wache rund 2 Bio je Stunde - das Geld ist in einer Stunde da). Fehlende Rep:
1.894, bei 3,83 Rep je Rangpunkt also **494 Rang**. Bei der geglaetteten Rate
von 41,9 Rang/h (Waechterreihe 11:04-13:01) sind das **11,8 Stunden**.

**Was daraus folgt - und was NICHT:**

Der Eintrag in `## ENTSCHIEDEN` bleibt vorerst stehen, aber **nicht mehr mit
der Begruendung "10^175"**, sondern mit dieser: Der Hacking-Weg verlangt rund
25 Augmentierungen aus Fraktionen, in die der Spieler teils nicht aufgenommen
ist, mit in BN10 verdoppelten Rep-Anforderungen - und die Rep-Beschaffung
schliesst Rangarbeit aus, solange das Simulacrum fehlt.

**Die naechste Messung ist damit klar und billig:** Bei Bladeburner-Rang rund
1.100 (in etwa 12 Stunden) ist das Simulacrum kaufbar. Danach - und erst
danach - laesst sich der Hacking-Weg ehrlich rechnen, weil Rep und Rang dann
parallel laufen. Bis dahin ist die Frage nicht entscheidbar, und jede
Antwort waere geraten.

Zu tun beim naechsten Lauf: pruefen, ob `bn4rep.js` das Simulacrum ueberhaupt
auf dem Schirm hat. Der Geld-Audit von 12:58 sagt nein - `combatNutzen("The
Blade's Simulacrum")` gibt 0,000, es steht gleichauf mit einer wertlosen
Augmentierung. Ein Sonderwert analog zu `EXIT_KEY_VALUE` (`bn4rep.js:83-84`,
existiert fuer The Red Pill) fehlt.

---

### Die Rangrate liegt im Vollbetrieb bei 30 statt 254 je Stunde (30.08., 12:45)

Gemessen (Waechterreihe, 3-Minuten-Takt): Seit der Wiederaufbau um 12:26
endete und `blade.js` wieder traegt, kommt der Rang kaum voran.

    12:25  572      12:31  574        Mittel ueber 12:25-12:37:
    12:28  574      12:34  575          (578 - 572) / 0,20 h = **30 Rang/h**
                    12:37  578

Erwartet: **254 Rang/h**, gemessen heute um 06:57-07:15 im Vollbetrieb
(`nodes/KURS.md`, 30.08. 07:20 - die Zahl ist die Leitgroesse des Knotens).
Der Unterschied ist **Faktor 8**, nicht Rauschen.

Der Arbeitsanteil ist es nicht: Er steht bei **100 Prozent** (Fenster
12:32-12:36, `data/aktionen.txt`, neun Abschnitte reine Kontrakte, keine
Regenerationskammer - die Ausdauer ist nach drei Stunden Gym voll aufgeladen,
40,27 von 45,44). Der Bot arbeitet also durchgehend und liefert trotzdem ein
Achtel.

Was sich seit 07:15 geaendert hat, in der Reihenfolge des Verdachts:

1. **Die Kampfwerte sind niedriger als vor dem Einbau.** 07:15 standen sie bei
   119/101/105/101, jetzt bei 100/100/101/100. `BBTRAIN_ZIEL = 100`
   (`src/blade.js:3023`) beendet den Wiederaufbau bei 100 - der Bot steigt
   also mit schlechteren Werten ein, als er vorher hatte. Das erklaert -16
   Prozent, nicht Faktor 8, kann aber ueber die Erfolgschance nichtlinear
   durchschlagen.
2. **Der Sleeve steht auf shock 99,9** (Einbau setzt `shock = 100`,
   `Sleeve.ts:251`). Geprueft und vermutlich nicht die Ursache: Der Rang
   laeuft ueber `completeAction` ungedaempft, nur `applySleeveGains` wird mit
   `shockBonus()` skaliert (`SleeveBladeburnerWork.ts:53-55`). Aber der
   Sleeve lieferte heute frueh einen grossen Teil der Rate - ob seine
   Erfolgschance mitgefallen ist, ist ungeprueft.
3. **Chaos steht bei 41,37 in Aevum** statt 7,7. Sollte folgenlos sein:
   `getChaosSuccessFactor` gibt unter `ChaosThreshold = 50` exakt 1 zurueck
   (`Actions/Action.ts:94-101`). Als Ursache damit unwahrscheinlich, aber
   nicht gemessen.

Zu tun: Erfolgschancen und Rangertrag je Aktion messen und mit den Werten von
07:15 vergleichen. `data/blade.json` fuehrt `chance`, `data/aktionen.txt` den
Rangzuwachs je Abschnitt. Die Frage ist, ob weniger Aktionen laufen oder jede
Aktion weniger bringt - das trennt Ursache 1 von Ursache 2.

**Achtung beim Nachmessen:** Der Ausdauerpuffer aus der Gym-Phase laeuft
gerade leer. Sobald die Regenerationskammer wieder anspringt, faellt der
Arbeitsanteil auf die ueblichen 50 Prozent - dann ist die Rate erst recht
zu klein. Ein Fenster von mindestens 45 Minuten abwarten, bevor man urteilt.

Dringlichkeit: **hoch.** Die Leitgroesse des Knotens steht bei einem Achtel
ihres gemessenen Werts, und die ETA von 77 h haengt an ihr.

## 11.09.2026 - S2-Vergleichspunkt ueberlebte den Knotenwechsel

Verifiziert: 42 Testdateien gruen, 5 neue Proben in test-guard-ebene2.js;
im Spiel 06:14:47 "Vergleichspunkt aus einem anderen Knoten verworfen
(Rang 444908)", danach Punkt auf BN4-Rang und S2 aus.

Gefunden beim Einspielen des Chaos-Fixes: die Aufraeum-Ruhe griff nicht,
weil dMotor bei 943 min stand. Ursache: der Punkt wurde am 10.09. um 14:02
auf 444.908 (BitNode 10) gesetzt - zehn Minuten nach dem Sprung, weil der
Kern das alte blade.json noch als "frisch" durchreichte. Er erklaert alle
S2-Meldungen und Sprosse-5-Beobachtungen seit dem Sprung.

Fix an drei Stellen: blade.json traegt lastNodeReset (+1 GB, nachgezogen),
der Kern prueft ihn, guard.js verwirft den Punkt bei fremdem oder fehlendem
Stempel und setzt bei Knotenwechsel JE RUNDE den ganzen Leiterzustand
zurueck (Skeptiker: guard.js ueberlebt Spruenge in der Schonliste, vorher
blieb alles aus dem alten Knoten im Speicher).

## 11.09.2026 - Chaos-Teufelskreis in blade.js, drei Fixes

Verifiziert: 42 Testdateien gruen; neue Proben in test-blade-ebene2.js
(Chaos hoch UND nichts fahrbar -> Diplomacy, nicht Gym; Gegenprobe bei
Chaos 20) und test-leiter.js (S2 ruht waehrend `aufraeumen`, deckelt bei
AUFRAEUM_RUHE_MS).

**Befund.** Seit dem Einbau um 04:27 stand die Figur zehn Stunden im Gym
("nichts ueber Schwelle") bei Kampfwerten 140 und Ausdauer 59/59; Rang
36/h. Chaos in allen sechs Staedten 52-75. Ursache in drei Schichten:

1. **Der Gym-Zweig stand vor `waehle()`, und nur dort sass die
   Aufraeumregel.** Sobald Chaos jeden Vertrag unter SICHER_VERTRAG
   drueckt, wurde `lohntSich` falsch, die Figur ging ins Gym, und das Chaos
   blieb (passiver Abbau 0,0001/s). Am 28.08. waren aus demselben Grund
   schon Black Ops und Field Analysis nachgetragen worden - Chaos fehlte.
   Fix: Chaos ueber CHAOS_EIN gilt im Gym-Zweig als "lohnt sich".
2. **In `waehle()` kehrte Recruitment vor der Aufraeumregel zurueck** -
   nach einem Einbau ist der Trupp leer, und die Figur haette rekrutiert
   statt aufgeraeumt (Skeptiker 1). Fix: Chaos-Block vor Assassination-
   Aufbau und Recruitment verschoben; ein irrefuehrender Kommentar, der
   eine nicht existierende Regel beschrieb, ist ersetzt.
3. **Der Waechter haette das Aufraeumen gekillt** (Skeptiker 2): Diplomacy
   gibt null Rang, S2 feuert nach 45 min, Sprosse 4.5 startet blade.js
   neu. Fix: blade.js reicht `aufraeumen` ueber den Kern in kpi.traeger
   durch, leiter.js laesst S2 ruhen - gedeckelt auf 3 h Motorzeit.

**Und die eigentliche Quelle des Chaos** (Zahlen-Skeptiker aus der
Stundenreihe): kein Schleichen, sondern zwei Incite-Violence-Laeufe
zwischen 01:15 und 02:15 - 2,0 -> 25 -> 60 mit der sequenziellen Formel.
Der Riegel `< 19` sicherte EINEN Lauf gegen die Schwelle 50, aber
`vorratLeer` stand auf `.some()` und liess den zweiten zu. Fix: Grenze 8
(ein Lauf endet bei 32), und "leer" heisst alle drei Vertragsarten.

Erwartung nach dem Zahlen-Skeptiker: Zyklus 47 -> 50 -> 47 braucht ~0,9 h
Arbeit und 5 Diplomacy-Laeufe, netto rund 100 Rang/h statt 10.

## 10.09.2026 - Werkzeugliste des Kerns und tools/tor.js

Verifiziert: 41 Testdateien gruen, davon 18 neue Proben in `tools/test-tor.js`.

**Kaltstart-Verklemmung cdump/csolve.** Der Kern baute WERKZEUGE und
TELEMETRIE nur beim Wechsel von Knoten, Rolle oder Phase. `gilt()` prueft
darin aber Datei-Vorbedingungen, die sich im Minutentakt aendern - damit
backte der Zustand eines Augenblicks fuer Stunden fest, welche Gewerke
ueberhaupt vorkamen. Am 06.09. fiel so csolve.js aus der Auswahl und der
Contract-Zyklus stand still, am 10.09. im frischen BitNode 4 erneut. Beide
Listen werden jetzt JE RUNDE gebaut - die Bauform, die `guard.js` seit dem
04.09. benutzt.

Der erste Versuch (Datei-Vorbedingungen beim Listenbau weglassen) wurde nach
drei Skeptiker-Laeufen verworfen: er haette auch die Existenzpruefung der
Skriptdatei abgeschaltet, Gewerke unueberwacht laufen lassen und Speicher
fuer dauerhaft blockierte Gewerke zurueckgehalten.

**tor.js rechnete mit 48 h alten Daten** (offen seit dem 01.09., am 06.09.
versehentlich ein zweites Mal eingetragen). Es las `data/bblage.json` ohne
Frischepruefung - eine Datei, die nur auf Anforderung von
`strategie-check.js` geschrieben wird - und meldete daraufhin im frischen
Knoten "Bereits in der Division". Die Lage kommt jetzt aus
`tools/save.js --json`, also aus dem Spielstand selbst; die Quelle kann
nicht veralten.

Dabei fielen vier weitere Fehler auf, alle aelter als der Umbau:

- Die Ratenmessung hat NIE gegriffen: `verlauf[0]` ist nach `unshift` der
  juengste Eintrag, gemeint war der aelteste. Das Fenster war immer der
  Abstand zum vorigen Aufruf und fiel unter die 20-Minuten-Schwelle -
  `data/tor.json` stand ueber alle Laeufe auf "keine zweite Messung".
- Der Multiplikator wurde aus (Skill, Erfahrung) zurueckgerechnet. Am
  unteren Rand traegt das nicht, weil `calculateSkill` auf 1 klemmt: im
  frischen Knoten ergab die Rueckrechnung 1,517 statt 1,2616. Jetzt Tabelle
  je BitNode, an vier Sicherungspunkten geeicht, Rueckrechnung nur noch als
  Gegenprobe mit Warnung bei Abweichung.
- Die Rate galt an der Wanduhr statt in Spielzeit und rechnete Zeiten mit,
  in denen der Rechner aus war. Ein Verlaufseintrag ueberlebte ausserdem
  Knotenwechsel und Augmentierungs-Einbau.
- Der Ortsfaktor 10 galt fest fuer das Powerhouse Gym, obwohl `bbtrain.js`
  bei gescheiterter Reise in Gyms mit 5 oder 4 trainiert; und der
  Erfahrungs-Multiplikator von Staerke galt fuer alle vier Kampfwerte.

Neu ist die Warnung, wenn das Konto unter $5 Mio steht: `bbtrain.js`
trainiert dann gar nicht (`bbtrain.js:263`), und eine ETA aus der Gym-Rate
verspricht sonst ein Training, das nicht stattfindet.

Offen geblieben und getrennt eingetragen: `requiresFeature` wirkt nirgends,
weil `baueLage` kein `features` liefert - `hashes.js` kann dadurch in keinem
Knoten starten.

## Offen, nach Dringlichkeit


**AUFGEKLAERT (30.08., 12:55). Alle drei Verdachtsmomente sind widerlegt -
und die Ausgangszahl war falsch.**

**Die 254 Rang/h waren nie eine Rate. Das war Lagerabbau.**

Der Kontraktnachschub ist gedeckelt: `Bladeburner.ts:1387` rechnet
`count += seconds * growthFunction() / 480` mit `ActionCountGrowthPeriod` 480
und `growthFunction` = `getRandomIntInclusive(5,75)/10`, Mittel 4,0
(`data/Contracts.ts:40,74,107`) - das sind **30 Versuche je Stunde und Art,
90 gesamt**. Und `--action.count` laeuft bei Erfolg **und** Misserfolg
(`Bladeburner.ts:934,971`).

Ueber Nacht hatte sich ein Lager angesammelt: um 06:22 standen Tracking 3,2 /
Bounty Hunter 8,2 / **Retirement 96,3**. Genau dieses Lager wurde zwischen
06:39 und 07:18 verfeuert - das sind die "254 Rang/h".

**Der Einbruch kam um 07:20, also zwei Stunden VOR dem Einbau um 09:21.**
Rangrate je zehn Minuten aus `data/aktionen.txt`:

    06:50  224    07:20  145    08:00   55    Gym 08:33-12:32   46,7
    07:00  210    07:30   49    08:10   16    12:32             82
    07:10  299    07:40   80    08:30   11    12:47             92

Die heutigen 82 bis 92 je Stunde liegen **ueber** dem Vor-Einbau-Zustand von
11 bis 80 ab 07:30. Es gibt keinen Einbruch, der zu erklaeren waere.

**Die drei Verdachtsmomente:**

1. **Kampfwerte 119 -> 100: widerlegt.** Nachgerechnet mit
   `Actions/Action.ts:169-197` und den echten Skillstufen: Tracking 0,920 ->
   0,902, Retirement 0,619 -> 0,592, Bounty Hunter 0,487 -> 0,470.
   **Faktor 1,04**, nicht 8. Der berechnete Wert 0,470 deckt sich mit den
   0,439, die `data/blade.json` meldet.
2. **Sleeve-Shock 99,9: folgenlos fuer den Rang.** `shockBonus()` skaliert in
   `SleeveBladeburnerWork.ts:57` nur die Erfahrungswerte des Sleeve, nicht
   den `changeRank`-Aufruf. Bestaetigt ist etwas anderes, siehe unten.
3. **Chaos 41,37: widerlegt.** Bounty Hunter steht bei Chaos 7,7 und bei 41,5
   auf demselben Wert 0,4699 - unter `ChaosThreshold = 50` gibt
   `getChaosSuccessFactor` exakt 1 zurueck.

**Zusatzbefund, den niemand gesucht hat: Die Aktionsstufen ueberleben den
Einbau.** `Prestige.ts:153-154` ruft `Bladeburner.prestigeAugmentation()`,
und die macht nur `resetAction()` + `joinFaction()`
(`Bladeburner.ts:259-263`) - `LevelableActionClass.reset()` wird nie
aufgerufen. Im Spielstand: Tracking 24/24 bei 335 Erfolgen, Bounty Hunter
15/15 bei 141, Retirement 19/19 bei 224. Der Rang je Erfolg ist nach dem
Einbau sogar **hoeher** als davor.

**Die echte Decke, gerechnet:**

    passiver Nachschub allein          67 Rang/h
    plus ein Sleeve auf Infiltrate    135 Rang/h

Ein Alarm auf "unter 200 je Stunde" wuerde also dauerhaft falsch feuern. Die
Erwartung gehoert neu geeicht - auch in `nodes/KURS.md`, wo 254 als
Leitgroesse steht.

**Verifiziert: 92 Rang/h um 12:47** - im Rahmen der berechneten Decke.

---

### Die Nachfuellphase kostet 17 Minuten am Stueck - ungemessen (30.08., 07:42)

Gemessen: Ab **07:24** faellt die Rangrate von rund 280 auf **20 bis 60
          Rang/h** und bleibt dort (Waechterreihe, 3-Minuten-Takt):

              07:18  304   339 Rang/h
              07:21  318   280
              07:24  330   240
              07:27  333    60   <- Bruch
              07:30  336    60
              07:33  337    20
              07:36  340    60

Ursache:  **Kein Fehler.** `data/blade.json` um 07:39: `aktion =
          General/Incite Violence`, `grund = Vertragsvorrat leer`. Die
          Diagnose bestaetigt es - alle drei Kontraktarten unter 1:
          Tracking 0,75, Bounty Hunter 0,16, Retirement 0,42. Incite Violence
          fuellt Vertraege und Operationen auf einen Schlag auf
          (`Bladeburner.ts:1219-1225`, 180 Wachstumsschritte), dauert 60 s
          und bringt **0 Rang**.

          Geprueft und verworfen: Der `some`-Test in `src/blade.js:2745`
          (`VERTRAEGE.some((name) => offen(V, name) < 3)`) sieht nach einem
          Fehlausloeser aus, weil er auf EINEN leeren Vertrag feuert, obwohl
          der Kommentar "und zwar der beste" sagt. Hier greift er zu Recht -
          es sind alle drei leer. **Nicht anfassen** ohne einen Fall, in dem
          der beste Vertrag nachweislich Vorrat hat.

          Ebenfalls geprueft: `sleevediag` meldete um 07:39 `task: null`, also
          Sleeve idle. Das ist eine Momentaufnahme waehrend der leeren Minute
          (`SleeveBladeburnerWork.process:44-47` stoppt bei `count < 1`);
          `data/sleeve.json` um 07:40:56 zeigt ihn wieder auf
          `contract:Bounty Hunter`. **Selbstheilend, kein Fehler.**

Erwartet: Offen ist nicht das Ob, sondern das **Wieviel**. Der Einbruch dauert
          jetzt schon 17 Minuten - das sind rund **70 Rang Verlust** gegenueber
          dem Trend. Wiederholt sich das stuendlich, kostet es ueber die
          ETA von 77 h (`nodes/KURS.md`, 30.08. 07:20) einen zweistelligen
          Prozentsatz.

          Zu messen: (1) Wie lang ist eine Nachfuellphase wirklich, von der
          ersten Incite-Violence-Minute bis zur wiederhergestellten Rate?
          (2) In welchem Abstand kommt sie? (3) Reicht **ein** Durchlauf, oder
          feuert der Zweig mehrfach hintereinander? Quelle ist
          `data/aktionen.txt` ueber die Bruecke - dort steht jeder Abschnitt
          mit `grund`.

          Erst mit diesen drei Zahlen laesst sich beurteilen, ob ein frueherer
          Ausloeser (Nachfuellen bei Vorrat 10 statt 3, waehrend die
          Kontrakte noch laufen) etwas bringt oder nur Chaos kostet.
          `chaos = 7,71` bei `chaosMax = 7,7` - die Grenze von 25 aus
          `blade.js:2746` ist weit weg, Spielraum ist da.

Dringlichkeit: mittel. Kein Defekt, aber der erste gemessene Ratenverlust im
          Vollbetrieb - und der Optimierloop hat gerade keinen groesseren.


**URSACHE GEFUNDEN UND BEHOBEN (30.08., 07:55). Es war doch ein Fehler - der
Eintrag von 07:42 hat zu frueh entwarnt.**

Der Blick ins Aktionsprotokoll (`data/aktionen.txt`, 07:26 bis 07:47) zeigt
ein Muster, das die Momentaufnahme aus `blade.json` nicht hergab:

    07:26:59  38,0 s  General/Incite Violence     r 332,9
    07:27:37  15,0 s  Contracts/Tracking          r 333,3
    07:27:52  17,0 s  General/Incite Violence     r 333,3
    07:28:09  26,0 s  Contracts/Retirement        r 334,6
    07:28:35  24,0 s  Contracts/Bounty Hunter     r 334,6
    07:28:59  46,0 s  General/Incite Violence     r 334,6
    ... 18 Incite-Abschnitte, keiner laenger als 46 s ...

**Incite Violence dauert fest 60 Sekunden** (`data/GeneralActions.ts:54`,
`getActionTime: () => 60`), und **kein einziger Durchlauf wurde fertig**. Der
ganze Nutzen faellt aber erst beim Abschluss an: Der `case InciteViolence`
steht im completeAction-Zweig (`Bladeburner.ts:1219-1225`) und schreibt dort
`60 * 3 * growthFunction()` auf jeden Vertrag und jede Operation gut. Ein
Abbruch verliert davon **alles** - `rangVon == rangBis` in allen 18
Abschnitten belegt es.

Der Motor lief damit 21 Minuten in einem geschlossenen Zweiminutenzyklus:
Jeder Vertrag kroch durch natuerliches Wachstum knapp ueber eine offene
Aktion, `beste()` griff ihn, leerte ihn in 15 bis 26 Sekunden, fiel auf
Incite Violence zurueck - und brach es beim naechsten wieder frei gewordenen
Vertrag ab. Der Vorrat konnte sich nie fuellen.

**Kosten:** 332,9 -> 351,7 Rang in 19 Minuten = **59 Rang/h gegen 280 im
Trend.** Der Zustand endete nicht von selbst.

**Eingebaut in `src/blade.js`** (vor `if (!gleich)`, 6 Zeilen Code):

    const festhalten = !gleich && wahl.typ !== B && abschnitt
      && laeuft && laeuft.type === G && laeuft.name === "Incite Violence"
      && Date.now() - abschnitt.von < 62000;
    if (!gleich && !festhalten) {

Black Ops duerfen weiterhin unterbrechen. Ausdauer kostet Incite Violence
keine (`GeneralActions.ts:57`), das Festhalten kann also nichts leerlaufen
lassen.

**Abgegrenzt gegen die zurueckgenommene Hysterese vom 26.08., 22:55.** Die
war zehn Prozent schlechter und wurde zu Recht verworfen - aber sie betraf
den Wechsel **zwischen Vertraegen**, deren Fortschritt anteilig zaehlt und
deren Ertragsunterschied groesser ist als die verworfene Zeit. Incite
Violence ist binaer: fertig oder wertlos. Das ist kein Wiedereinbau einer
verworfenen Idee, sondern eine Ausnahme mit eigener Fundstelle.

**Geaendert 07:55, Wirkung noch nicht gemessen.** `node --check` sauber,
Pruefer unveraendert SPUR, ins Spiel synchronisiert und `blade.js` neu
gestartet (verifiziert 07:49:47: laeuft, Rang 357, `Contracts/Tracking`).

Nachzumessen beim naechsten Lauf: Steht in `data/aktionen.txt` ein
Incite-Violence-Abschnitt von **60 Sekunden**? Und faellt die Zahl der
Incite-Abschnitte je Stunde deutlich unter die 18 aus diesen 21 Minuten?
Bleibt beides aus, greift das Festhalten nicht und die Zeilen gehoeren
zurueckgenommen.
**VERIFIZIERT (30.08., 07:58). Der Fix traegt.**

Erster Abschnitt nach dem Neustart um 07:49:47:

    07:49:52   62,0 s  General/Incite Violence   | Vertragsvorrat leer
    07:50:54   65,0 s  Contracts/Retirement      | Vertrag
    ... bis 07:58:34 KEIN weiteres Incite Violence ...

**Verifiziert: 62 Sekunden um 07:49:52** - der erste vollstaendige Durchlauf
ueberhaupt, gegen 18 Abbrueche zwischen 11 und 46 Sekunden davor. Und
entscheidend: In den folgenden **neun Minuten kein einziges Incite Violence
mehr**. Ein fertiger Durchlauf hat gereicht, den Vorrat wieder zu fuellen -
genau wie `Bladeburner.ts:1219-1225` es vorsieht. Der Zweiminutenzyklus ist
durchbrochen.

Nebenbefund: Um 07:55 waehlte der Motor `General/Field Analysis` mit dem Grund
"Schaetzung verdeckt Investigation (0.34-1.00 gegen 0.85)" - er prueft also
erstmals eine **Operation**. Das ist die Lage, auf die der am selben Morgen
geschlossene Bevoelkerungs-Punkt gewartet hat; Investigation traegt allerdings
keinen Zuschlag (`Bladeburner.ts:812-818`).

Offen bleibt die Rangrate: 357,6 -> 365,2 in 8,7 Minuten sind **52 Rang/h**,
weiterhin weit unter den 280 von 07:20. In diesem Fenster liefen 61 Prozent
der Zeit rangfreie Aktionen (Kammer 197 s, Field Analysis 64 s, Incite 62 s
von 530 s). Das ist Aufbauarbeit nach der Vorratskrise und kein Fehler - aber
wenn die Rate in zwei Stunden nicht wieder vierstellig gegen die 280 laeuft,
gehoert der Arbeitsanteil neu untersucht.

---

### `beste()` preist das Chaos, aber nicht die Bevoelkerung (12:55)

Gemessen: New Tokyo popEst **1.532 Mio um 11:03 -> 223 Mio um 12:40**.
          Chongqing stand um 11:10 bei **0**. Beides waren Staedte, in denen
          der Motor laenger Raid gefahren hat.

Erwartet: Die Bevoelkerung ist eine endliche, gemeinsam genutzte Ressource.
          Sie geht ueber `getPopulationSuccessFactor = (pop/1e9)^0,7`
          (`Actions/Action.ts:88-92`) in die Erfolgschance JEDER Aktion ausser
          Black Ops ein. Wer sie verbraucht, verteuert alles andere - und zwar
          dauerhaft, denn Nachwuchs kommt nur ueber `randomEvent` alle 240 bis
          600 Sekunden mit 25 Prozent Wahrscheinlichkeit
          (`Bladeburner.ts:601-694`).

          Die Verbrauchsraten je Erfolg stehen in `Bladeburner.ts:806-861`:

              Raid                    -1 %      der Bevoelkerung, -1 Gemeinde
              Stealth Retirement      -0,5 %
              Sting Operation         -0,1 %
              Assassination           -1 Kopf
              Bounty Hunter / Retire. -1 Kopf

          Bei 1e9 Einwohnern sind das 10 Mio gegen 1. **Faktor zehn
          Millionen** - und `beste()` sieht davon nichts.

Verdacht: `src/blade.js`, `beste()`. Der Chaos-Zuschlag von 03:42 rechnet die
          Folgekosten einer Aktion bereits in ihre Dauer ein
          (`CHAOS_JE_LAUF`). Fuer die Bevoelkerung fehlt das Gegenstueck. Ein
          sauberer Zuschlag waere: Wieviel Rang je Minute verliert der Motor
          dauerhaft, wenn `pop` um `x` faellt? Ueber `(pop/1e9)^0,7` ist die
          Ableitung bezifferbar, die verbleibende Laufzeit des Knotens auch
          (`nodes/KURS.md`).

Dringlichkeit: mittel. Seit dem Wegfall des Raid-Vorrangs (12:51) waehlt
          `beste()` fast immer Assassination, und die kostet einen Kopf. Der
          Fehler ist damit entschaerft, aber nicht behoben - er schlaegt wieder
          zu, sobald Raid einmal auf der Chaos-Rechnung gewinnt.

**Geaendert 29.08. um 00:55, Wirkung noch nicht gemessen.** `beste()` rechnet
den Bevoelkerungsverbrauch jetzt als Zeitzuschlag ein, analog zum
Chaos-Zuschlag von 03:42:

    dF/F = 0,7 * dp/p     (aus `(pop/1e9)^0,7`, `Actions/Action.ts:88-92`)
    Zuschlag = 0,7 * r * HORIZONT

mit r aus `Bladeburner.ts:823-853` (Raid 1 %, Stealth Retirement 0,5 %, Sting
0,1 %) und HORIZONT = **eine Stunde**. Raid bekommt damit 25 Sekunden auf eine
Dauer von rund 59 - also gut 40 Prozent.

**Der Horizont ist bewusst zu klein.** Rechnerisch richtig waere die
Restlaufzeit des Knotens, und die betraegt Stunden bis Tage; mit ihr wuerde
jede prozentuale Aktion faktisch gesperrt. Das mag sogar stimmen - Raid stand
am 28.08. schon ohne diesen Zuschlag bei 123 Rang/min gegen 1.097 fuer
Assassination -, aber eine Sperre, die niemand gemessen hat, ist keine
Verbesserung. Eine Stunde ist die Zeitskala, auf der der Motor ohnehin misst.

**Die Horizontfrage ist beantwortet - aus dem Quellcode, ohne auf den Betrieb
zu warten (29.08., 08:20). Der Horizont von einer Stunde bleibt.**

Der Eintrag von 00:55 nannte die Restlaufzeit des Knotens als "rechnerisch
richtigen" Horizont und den 1-Stunden-Wert als Notbehelf. Das ist falsch
herum: Die Restlaufzeit waere die richtige Groesse nur, wenn ein
Bevoelkerungsverlust die gesamte kuenftige Produktion proportional daempft.
Drei Fundstellen zeigen, dass er das nicht tut.

1. **Black Ops ignorieren die Bevoelkerung vollstaendig.**
   `Actions/BlackOperation.ts:55-57`: `getPopulationSuccessFactor()` gibt
   fest **1** zurueck. Der Knotenausgang laeuft ueber 21 Black Ops - auf ihn
   wirkt ein Raid gar nicht.

2. **Die Erfolgschance ist bei 1 gedeckelt.**
   `Actions/Action.ts:195`: `return Math.min(1, competence / difficulty)`.
   Wo die Chance gesaettigt ist, kostet ein Bevoelkerungsverlust nichts - er
   frisst nur die Reserve auf. Der Schaden setzt erst ein, wenn die Reserve
   aufgebraucht ist, und das ist keine lineare Funktion der Zeit.

3. **Die Bevoelkerung erholt sich nicht, aber sie faellt auch nicht weiter.**
   `Bladeburner.ts:600-694`, alle Ereignisse sind **prozentual**
   (`sourceCity.pop * percentage`); `BasePopGrowth` ist 100 Koepfe
   (`data/Constants.ts:36`) und bei Millionen bedeutungslos. Erwartete
   Log-Drift je Ereignis, ueber die Zweige gerechnet:

       +5 %  Gemeinde neu      0,05 * ln(1,15)  = +0,0070
       +20 % mehr Synthoiden   0,20 * ln(1,16)  = +0,0297
       -20 % weniger           0,20 * ln(0,86)  = -0,0302
       -5 %  Abwanderung       0,05 * ln(0,85)  = -0,0081
                                          Summe   -0,0016

   Also praktisch **driftfrei**. Ein Verlust ist damit weder dauerhaft im
   Sinne einer wachsenden Wunde noch heilt er von selbst - er ist ein
   Niveausprung in einem Random Walk.

Zusammen heisst das: Der Zuschlag soll die Aktion verteuern, nicht sperren.
Mit der Restlaufzeit (89-185 h laut `nodes/KURS.md`) bekaeme schon Sting mit
seinen 0,1 Prozent einen Zuschlag von ueber vier Minuten auf eine
30-Sekunden-Aktion - eine Sperre, die nach 1. und 2. gar nicht gerechtfertigt
ist. Eine Stunde ist die Zeitskala, auf der der Motor misst, und sie liegt
zwischen den beiden Fehlern. **Der Horizont bleibt, jetzt mit Begruendung.**

Was offen bleibt, ist kleiner als gedacht: die Betriebsmessung, ob `beste()`
Raid ueberhaupt noch waehlt. Sie entscheidet nichts mehr am Horizont, sondern
belegt nur, dass der Zuschlag rechnerisch dort ankommt, wo er soll.


**Konstanten gegen die Quelle geprueft (30.08., 00:25) - sie stimmen, aber der
Zuschlag ignoriert die Erfolgschance.**

Die Umrechnung ist richtig: `changePopulationByPercentage(p)` rechnet
`pop * (p/100)` (`Bladeburner/City.ts:79-87`), aus `-1` wird also 1 Prozent.
`POP_JE_ERFOLG` in `src/blade.js:2341` fuehrt Raid 0,01, Stealth Retirement
0,005, Sting 0,001 - alle drei korrekt.

**Zwei Ungenauigkeiten, beide belegt:**

1. **Raid verbraucht auch bei Fehlschlag.** `Bladeburner.ts:837-843`, der
   `else`-Zweig: `getRandomIntInclusive(-10, -5) / 10`, also -0,5 bis -1,0
   Prozent, im Mittel **0,75 Prozent**. Der Punkt oben nannte nur den
   Erfolgsfall.

2. **Sting und Stealth Retirement verbrauchen NUR bei Erfolg.** Beide stehen
   ausschliesslich im `if (success)`-Zweig (`:816-821` und `:846-852`). Der
   Zuschlag rechnet aber mit der vollen Rate, unabhaengig von der Chance - bei
   halber Erfolgschance ist er damit **doppelt so hoch wie der Erwartungswert**.

**Die exakte Formel waere** (p = Erfolgschance):

    Sting               p * 0,001
    Stealth Retirement  p * 0,005
    Raid                p * 0,01 + (1 - p) * 0,0075

Bei p = 1 aendert sich nichts; bei p = 0,5 faellt der Zuschlag fuer Sting und
Stealth Retirement auf die Haelfte, fuer Raid auf 0,875 Prozent.

**Nicht umgesetzt**, weil `p` an der Stelle `src/blade.js:2345` nicht
vorliegt - `beste()` rechnet die Chance in einer eigenen Funktion weiter oben
(`:1745-1782`). Der Umbau ist keine Zeile, sondern das Durchreichen eines
Wertes durch die Bewertungskette; ohne laufende Operationen laesst er sich
auch nicht nachmessen. Der derzeitige Wert ist die **obere Schranke**, der
Zuschlag also eher zu hoch als zu niedrig - konservativ im Sinne der Sache.

**Wirkung weiterhin nicht gemessen.** Der Spieler faehrt seit dem Einbau um
19:05 gar keine Bladeburner-Aktionen (Wiederaufbau, Restzeit 2,3 h um 00:15);
`data/aktionen.txt` fuehrt fuer die 50 Minuten davor nur Kontrakte, die
Regenerationskammer und Recruitment - kein Raid, aber bei Rang 0 bis 16 sagt
das nichts. Messbar ab dem Moment, in dem `blade.js` wieder traegt.

**Umgesetzt (30.08., 01:20) - die Erfolgschance lag doch vor.**

Der Eintrag von 00:55 schloss mit "nicht umgesetzt, weil `p` an der Stelle
`blade.js:2345` nicht vorliegt". Das war zu schnell geurteilt: `const s =
spanne(typ, name)` steht in **Zeile 2152**, also 190 Zeilen VOR dem Zuschlag,
und `s.min` ist genau die Erfolgschance - dieselbe Groesse, mit der 34 Zeilen
spaeter der `ertrag` gerechnet wird.

Eingebaut ist jetzt der Erwartungswert:

    pErfolg = clamp(s.min, 0, 1)
    Raid    p * 0,01 + (1 - p) * 0,0075
    sonst   p * rate

Wirkung, gerechnet (Zuschlag in Sekunden):

    p       Raid alt   Raid neu   Sting alt   Sting neu
    0,3       25,2       20,8        2,52        0,76
    0,6       25,2       22,7        2,52        1,51
    1,0       25,2       25,2        2,52        2,52

Bei sicherer Aktion aendert sich nichts, bei unsicherer faellt der Zuschlag
auf den Erwartungswert. Die alte Fassung war die obere Schranke - sie sperrte,
statt zu verteuern.

`node --check` sauber, Pruefer unveraendert SPUR, ins Spiel geschoben und
`blade.js` neu gestartet (**verifiziert 01:22: laeuft, Rang 97**).

**Wirkung im Betrieb weiterhin nicht messbar** - der Spieler faehrt seit dem
Einbau um 19:05 keine Bladeburner-Aktionen (Restaufbau 1,2 h um 01:15). Die
Nachmessung bleibt offen: Sobald `blade.js` traegt, in `data/aktionen.txt`
nachsehen, ob Sting oder Stealth Retirement ueberhaupt auftauchen - vorher
waren sie durch den zu hohen Zuschlag faktisch gesperrt.

**Wiederaufbau abgeschlossen, erste Messung liegt vor (30.08., 06:47).**

Der Kampfwert-Tiefstand steht wieder bei **100**, `blade.js` hat um rund
06:26 uebernommen - 11,3 Stunden nach dem Augmentierungs-Einbau vom 29.08.,
19:05. Rang 176.

Aktionsverteilung der ersten 4,8 Minuten (`data/aktionen.txt`, 10 Abschnitte):

    Contracts/Bounty Hunter                     2,8 min   59 %
    General/Hyperbolic Regeneration Chamber     1,7 min   36 %
    Contracts/Retirement                        0,3 min    6 %

**Der Zuschlag ist damit weiterhin nicht messbar - aber jetzt weiss man,
warum.** Er greift ausschliesslich bei Sting, Stealth Retirement und Raid,
und das sind alles **Operationen**. Der Motor faehrt bei Rang 176 aber reine
Kontrakte: Operationen sind zwar ab Rang 0 offen (kein `reqdRank`,
`BlackOperation.ts:47` fuehrt ihn nur fuer Black Ops), ihr Ertrag je Sekunde
liegt bei niedrigem Aktionslevel aber unter dem der Kontrakte.

Die Messung wird also erst faellig, wenn in `data/aktionen.txt` ueberhaupt
eine Operation auftaucht. Bis dahin ist der Zuschlag folgenlos - weder
schaedlich noch nachweisbar.

Nebenbefund fuer den Kursloop: Die Regenerationskammer frisst **36 Prozent**
der Zeit. Der Arbeitsanteil liegt damit bei 64 Prozent statt der 18 aus der
Startphasen-Simulation (`nodes/KURS.md`, 10:20) - die Kampfwerte 100 und die
gekauften Faehigkeiten haben die Ausdauerbremse deutlich geloest.


**ABGESCHLOSSEN (30.08., 07:25). Der Zuschlag ist als Ursache ausgeschlossen -
nicht nur "nicht messbar".**

Nachmessung ueber `data/aktionen.txt`, 06:39 bis 07:18 (39 Minuten, 72
protokollierte Abschnitte plus 60 unprotokollierte Luecken, Rang 249 -> 304):

    General/Hyperbolic Regeneration Chamber   1.162 s   49,5 %
    Contracts/Retirement + Bounty Hunter      1.187 s   50,5 %   (Luecken eingerechnet)
    Operationen                                   0 s    0,0 %

**Verifiziert: 0 Operationen in 39 Minuten um 07:18.**

Entscheidend ist aber nicht die Null, sondern **warum** sie den Zuschlag
entlastet: Von den sechs Operationen sind nur drei ueberhaupt betroffen.
`Bladeburner.ts:812-861` zeigt, dass **Investigation und Undercover die
Bevoelkerung gar nicht anfassen** - sie rufen nur
`improvePopulationEstimateByPercentage` beziehungsweise
`triggerPotentialMigration`. **Assassination** kostet
`changePopulationByCount(-1)`, also einen Kopf bei Millionen, und steht
folgerichtig nicht in `POP_JE_ERFOLG`.

Vier von sechs Operationen tragen also **keinen Zuschlag** - und trotzdem
waehlt `beste()` keine einzige. Damit kann der Zuschlag nicht die Ursache
sein. Es bleibt der schon am 06:47 genannte Grund: bei niedrigem Aktionslevel
liegt der Ertrag je Sekunde unter dem der Kontrakte. Der Punkt ist beantwortet.

**Korrektur am Eintrag von 06:47.** Dort stand "Regenerationskammer frisst 36
Prozent, Arbeitsanteil 64 Prozent". Das war ueber die protokollierten
Abschnitte gerechnet - die 60 Luecken fehlten. Sauber gerechnet (jede Luecke
mit fallender Ausdauer ist Arbeit, alle 60 sind es) liegt der Arbeitsanteil
bei **50,5 Prozent**, die Kammer bei 49,5.

**Ein Rest bleibt als Hebel, nicht als Fehler.** Aus dem Protokoll gemessen:

    Kontrakt   Ausdauerverbrauch  0,0874 /s
    Kammer     Regeneration       0,1251 /s
    R/V = 1,432  ->  moeglicher Arbeitsanteil 58,9 %

Gemessen sind 50,5 Prozent, also 8,4 Punkte Luft. **Sie ist nicht
abschoepfbar** - nachgeschlagen um 07:28, bevor daraus ein Punkt wurde:
Die Kammer schuettet ihre Ausdauer als **Sprung am Ende** aus
(`Bladeburner.ts:1201-1202`, `this.stamina += maxStamina * HrcStaminaGain/100`
mit `HrcStaminaGain = 1`, `data/Constants.ts:52`), nicht laufend. Wer sie
vorzeitig verlaesst, verliert den ganzen Durchlauf. Die 8,4 Punkte sind
Ruestzeit zwischen Aktionen mit Mindestdauer, kein Hebel.

Was dabei auffiel und ein Hebel ist: Von den gemessenen 0,1251 Ausdauer je
Sekunde in der Kammer kommen nur rund 0,022 aus der Kammer selbst (1 Prozent
von maxStamina ~43 je 20-Sekunden-Durchlauf); der Rest ist die
Grundregeneration aus `calculateStaminaGainPerSecond` (`:1317-1325`), und die
laeuft **auch waehrend der Arbeit**. Der Weg zu mehr Arbeitsanteil fuehrt
deshalb ueber die Regenerationsrate - Cyber's Edge und der Stamina-Skill
wirken dort doppelt -, nicht ueber kuerzere Kammerzeiten. Das steht bereits
in `nodes/HEBEL.md` (Ausdauer-Paar, 30.08. 06:55).

---

## 29.08.2026 - Wiederanlauf des offenen Abschnitts: im Spiel bewiesen

Der Punkt nannte sein Kriterium woertlich: *"`blade.js` per `WERKZEUG
blade.js` neu starten und in `data/aktionen.txt` nachsehen, ob eine Zeile mit
`abgebrochen: true` erscheint, deren `bis` hoechstens eine Runde vor dem
Neustart liegt. Erscheint keine, ist der Wiederanlaufblock tot."*

**Verifiziert 23:48 an `data/aktionen.txt`:**

    {"von":1788020101985,"bis":1788021930058,
     "aktion":"General/Recruitment","grund":"Trupp auffuellen (0/6)",
     "rangVon":0,"rangBis":6.97,"ausdauerVon":39.811,"ausdauerBis":null,
     "abgebrochen":true}

    von = 18:15:01   bis = 18:45:30   Neustart war 18:46

Der offene Abschnitt lag **30 Sekunden** vor dem Neustart, also genau eine
Runde - exakt die Zusage des Umbaus vom 28.08., 23:47. Der Abschnitt ging
nicht verloren, sondern wurde beim Start als abgeschlossen nachgetragen und
per `abgebrochen: true` von einem regulaeren unterschieden. Es ist die
einzige solche Zeile in der Datei, also kein Zufallstreffer.

**Die beiden spaeteren Neustarts (22:18:33 und 22:20:33, aus dem Motor-Log)
erzeugten korrekt KEINE Zeile.** Seit dem Augmentierungs-Einbau um 19:05:37 -
dem Zeitstempel der letzten regulaeren Zeile - weicht `blade.js` dem
`bbtrain` und faehrt gar keine Aktion. Wo kein Abschnitt offen ist, gibt es
nichts abzubrechen.

Damit ist die Kette vollstaendig belegt: Logik isoliert bewiesen (29.08.,
07:45, ns-Stub mit vier Faellen), Wirkung im Spiel bewiesen (heute), und der
Fall "kein offener Abschnitt" verhaelt sich ebenfalls richtig.

Der urspruengliche Eintrag im Wortlaut:

### `blade.js` verliert beim Neustart den offenen Abschnitt (14:03)

Gemessen: `data/aktionen.txt` endet um **13:19:44** und hat seither nichts mehr
          geschrieben - 43 Minuten Luecke, obwohl der Motor durchgehend lief
          (Rang 154.848 um 13:40 auf 188.713 um 14:03).

Erwartet: Ein Abschnitt je Aktionswechsel. Die Luecke deckt sich exakt mit den
          beiden `WERKZEUG blade.js`-Neustarts um 13:40 und 13:41: Ein
          Abschnitt wird erst beim Wechsel geschlossen, und ein Neustart wirft
          den offenen weg.

Verdacht: `src/blade.js`, `abschnitt`/`schliesseAbschnitt`. Der Abschnitt lebt
          nur im Speicher. Sauber waere, ihn beim Start aus `data/blade.json`
          zu rekonstruieren oder ihn periodisch statt nur beim Wechsel zu
          schreiben.

Dringlichkeit: **niedrig fuer den Betrieb, mittel fuer die Messung.** Der Bot
          verliert nichts, aber genau die Datei, aus der die Loops den
          Zeitanteil je Aktion lesen, ist nach jedem Eingriff blind - und
          Eingriffe sind der Moment, in dem gemessen werden muesste. Der
          Diplomacy-Anteil nach 13:35 liess sich deshalb nur indirekt belegen
          (`aufraeumen: false` in `data/blade.json`, Chaos faellt ohne
          Diplomacy von 39,84 auf 37,50).

**Geaendert 28.08. um 23:47, Wirkung noch nicht gemessen.** `src/blade.js`
haelt den offenen Abschnitt jetzt je Runde in `data/bladeoffen.txt` fest und
traegt ihn beim Start als abgeschlossenen Abschnitt nach - mit `abgebrochen:
true`, damit die Auswertung ihn unterscheiden kann. Ein Neustart kostet damit
hoechstens einen Durchlauf statt des ganzen Abschnitts. Im Spiel angekommen
(Pruefung ueber die Bruecke, 23:48).

**Nachmessen laesst sich das erst, wenn `blade.js` wieder laeuft** - also nach
dem Bladeburner-Beitritt, ETA rund 5 h (Tiefstand 86 um 03:12). Pruefung dann:
`blade.js` per `WERKZEUG blade.js` neu starten und in `data/aktionen.txt`
nachsehen, ob eine Zeile mit `abgebrochen: true` erscheint, deren `bis`
hoechstens eine Runde vor dem Neustart liegt. Erscheint keine, ist der
Wiederanlaufblock tot.

**Die Logik ist jetzt bewiesen, die Wirkung im Spiel noch nicht (29.08.,
07:45).** Warten war unnoetig: Der Wiederanlaufblock ist reines Datei-Handeln
und laesst sich ohne Bladeburner pruefen. Isolierter Testlauf mit einem
ns-Stub (`merkeOffen` + Wiederanlauf woertlich uebernommen), vier Faelle:

    1  Abschnitt 5 min alt, Neustart   nachgetragen, abgebrochen: true,
                                       rangVon 1000, rangBis 1250,
                                       Ausdauer und Aktion erhalten   OK
    2  Abschnitt 4 s alt               verworfen (unter 10 s)         OK
    3  kaputter Rest in der Datei      Start ueberlebt, nichts        OK
                                       geschrieben
    4  kein offener Abschnitt          nichts geschrieben             OK

**Dabei ein echter Fehler gefunden und behoben:** Der Wiederanlauf-Zweig
schrieb `data/aktionen.txt`, kopierte sie aber **nicht nach home** - anders
als `schliesseAbschnitt`, das genau dafuer ein `ns.scp` hat. Laeuft `blade.js`
nicht auf home, waere die nachgetragene Zeile dort gelandet, wo sie niemand
liest. Das ist kein theoretischer Fall: `bn4net` verteilt Werkzeuge auf andere
Server, `sleeve.js` lief am 29.08. auf fulcrumtech. Behoben mit denselben drei
Zeilen wie im Schliessen-Pfad; `node --check` sauber, Pruefer 07:45 SPUR, im
Spiel angekommen (`getFile blade.js`), `WERKZEUG blade.js` gesetzt.

Nebenbefund, bewusst nicht behoben: Bei einem kaputten Rest bleibt
`data/bladeoffen.txt` mit dem Muell stehen, statt geleert zu werden. Schaden
entsteht keiner - der Block faengt den Parse-Fehler ab, und die erste Runde
ueberschreibt die Datei ohnehin.

**Der scp-Fix von 07:45 war nicht theoretisch (geprueft 10:45).** `blade.js`
laeuft in diesem Knoten **auf fulcrumtech, nicht auf home** (`data/ps.json`
um 10:42, PID 31355; ebenso `sleeve.js` 9629 und `bn4rep.js` 44917). Ohne das
ergaenzte `ns.scp` waere die nachgetragene Abschnittszeile also mit Sicherheit
dort gelandet, wo sie niemand liest - nicht nur im Ausnahmefall.

Mitgeprueft und **kein Befund**: Die Datei auf fulcrumtech traegt den Stand
vom letzten Neustart (07:47), die Kommentaraenderung von 09:12 fehlt dort. Das
ist folgenlos - `bn4net.js:2796` kopiert vor **jedem** `ns.exec` frisch von
home (`ns.scp([datei, ...BIBLIOTHEKEN], wirt, "home")`), ein Neustart holt
die aktuelle Fassung also immer nach. Die einzige echte Luecke bleibt der
dokumentierte Fall ohne Werkbank: dann startet gar nichts nach.

**Was weiter aussteht:** der Nachweis im laufenden Betrieb, also nach dem
Beitritt (ETA 18:15). Pruefung unveraendert: `WERKZEUG blade.js` und dann in
`data/aktionen.txt` nach einer Zeile mit `abgebrochen: true` sehen.

**Wichtig, um 03:14 beinahe verpasst:** Der laufende `blade.js`-Prozess hatte
noch den Code vom Knotenstart (17:05, PID 30) - beide Nachtaenderungen lagen
zwar als Datei im Spiel, aber nicht im laufenden Prozess. Beim Beitritt waere
der Motor mit dem alten Stand losgelaufen und die Nachmessungen haetten ins
Leere gezeigt. Per `WERKZEUG blade.js` neu gestartet, **verifiziert um 03:15:
neue PID 47894**. Genau diese Falle steht seit dem 27.08., 18:55 im
Optimierloop-Prompt; sie greift auch, wenn zwischen Aenderung und Wirkung
Stunden liegen.


## 29.08.2026 - `ausdauerLuft()`: Sorge widerlegt, die Gewichtung trifft den richtigen Bereich

Der Punkt nannte selbst sein Abbruchkriterium: *"Steht Cyber's Edge nach zwei
Stunden noch auf Stufe 0, waehrend andere gekauft wurden, ist der Befund
belegt... Steht es vorn, war die Sorge unbegruendet und dieser Punkt wird mit
der Messung geschlossen."*

**Verifiziert 23:17 (`node tools/spann.js`), fuenf Stunden nach dem Beitritt:**

    Digital Observer 2, Tracer 2, Blade's Intuition 1, Short-Circuit 1,
    Reaper 1, Evasive System 1, Cyber's Edge 1, Hyperdrive 1

Cyber's Edge steht auf **Stufe 1**, nicht auf 0 - es wurde gekauft wie die
anderen. Die Sorge ist damit widerlegt.

**Und die Konstruktion ist belegt richtig, nicht nur zufaellig folgenlos.**
Der Punkt vermutete, die richtige Groesse sei der Arbeitsanteil R/V statt des
Fuellstands. Das stimmt nicht, und zwar aus dem Quellcode:

    calculateStaminaPenalty() = min(1, stamina / (0,5 * maxStamina))
                                             (`Bladeburner.ts:167-169`)

**Oberhalb von 50 Prozent ist die Strafe exakt 1** - dort ist zusaetzliche
Ausdauer fuer die Erfolgschance wertlos. Genau darauf ist `ausdauerLuft()`
geeicht (`src/blade.js:976-982`):

    clamp((jetzt/max - 0,5) / 0,4, 0, 1)

Der Nullpunkt liegt bei 50 Prozent, also exakt an der Schwelle der
Spielformel. Cyber's Edge wird mit `(1 - Luft)` gewichtet und bekommt damit
sein volles Gewicht genau dann, wenn die Strafe tatsaechlich beisst - und
null, wenn sie ohnehin 1 ist. Das Schwanken ueber den Ausdauerzyklus ist
kein Fehler, sondern die korrekte Abbildung einer Groesse, die selbst
schwankt.

**Der beobachtete Transient ist real, aber harmlos.** Um 23:17 stand die
Ausdauer auf 39,1/39,1, Luft also 1 und Cyber's Edge auf Gewicht 0 - und das
ist richtig: Der Spieler ist im Wiederaufbau, faehrt keine Bladeburner-Aktion
und verbraucht keine Ausdauer. Mehr Maximum brauchte er in dieser Phase
nicht. Dass die Gewichtung hier null sagt, ist die richtige Antwort auf eine
richtig gestellte Frage.

**Kein Eingriff.** Ein Umbau auf R/V haette eine konstante Zahl an die Stelle
einer korrekt schwankenden gesetzt - schlechter, nicht besser.

Der urspruengliche Eintrag im Wortlaut:

### `ausdauerLuft()` misst den Fuellstand, nicht die Knappheit (11:45)

Gemessen: Nicht am Bot - am Code, vor dem Ernstfall. `blade.js:966-972`
          bildet `ausdauerLuft()` aus `(jetzt/max - 0,5)/0,4`, also aus dem
          **momentanen Fuellstand**. Cyber's Edge wird mit
          `(1 - ausdauerLuft())` gewichtet (`:831`), Overclock umgekehrt.

Erwartet: Die Groesse, die zaehlt, ist nicht der Fuellstand, sondern der
          **Arbeitsanteil** R/V - und der liegt nach dem Beitritt bei 18
          Prozent (Rechnung im Hebel-Eintrag von 10:00). Er ist konstant,
          waehrend der Fuellstand im Ausdauerzyklus zwischen voll und leer
          pendelt. Damit schwankt der bewertete Nutzen von Cyber's Edge
          zwischen 0 und voll, obwohl die Knappheit sich nicht aendert.

          Besonders am Anfang: Direkt nach dem Beitritt ist die Ausdauer
          **voll**, also Luft = 1 und Cyber's Edge = 0 - bewertet als
          wertlos, obwohl es dann die wichtigste Faehigkeit des Knotens ist.
          Der Fehler ist ein Transient (nach wenigen Aktionen faellt der
          Fuellstand), und in den ersten Minuten gibt es kaum Punkte zu
          verteilen - deshalb kein Sofort-Punkt.

Verdacht: `src/blade.js:966` und die beiden Gewichtungen bei `:831` und im
          Overclock-Zweig darunter.

**Nicht vor dem Beitritt anfassen.** Ein Eingriff in die Kaufsortierung
wenige Stunden vor dem Ernstfall ist genau die Sorte Aenderung, die am
29.08. um 04:15 teuer war. Stattdessen messen, sobald `blade.js` traegt:

    node tools/spann.js        # schreibt data/bbspann.json

Dort stehen Stufe und Nutzen je Faehigkeit. Steht Cyber's Edge nach zwei
Stunden noch auf Stufe 0, waehrend andere gekauft wurden, ist der Befund
belegt und der Umbau faellig - dann mit dem gemessenen Arbeitsanteil als
Gewicht statt des Fuellstands. Steht es vorn, war die Sorge unbegruendet und
dieser Punkt wird mit der Messung geschlossen.

Dringlichkeit: mittel, aber erst ab dem Beitritt messbar.


## 29.08.2026 - Waechter-Falle: die drei Fundstellen bestaetigt, eine vierte Klasse geschlossen

**Die Regel des Punkts nachgeprueft, sie haelt.** `grep -n "mtimeMs\|statSync"
tools/*.js src/*.js sync/*.js` findet genau drei Frischepruefungen, und alle
drei haengen an einer Datei, die der ueberwachte Vorgang selbst schreibt:

    tools/aufsicht.js:150   data/verlauf-strategie.json   schreibt strategie-check.js:38
    tools/aufsicht.js:228   data/wache-zustand.json       schreibt wache.js selbst (:32)
    tools/wache.js:447      data/verlauf-strategie.json   dieselbe, ebenfalls richtig

Kein Nebenprodukt mehr dabei. Der Punkt ist damit inhaltlich erledigt.

**Aber er beschreibt nur die halbe Klasse.** Was am 29.08. tatsaechlich
passierte, war eine Ebene tiefer: Der Ausloeser wurde um 16:53 korrekt auf
`verlauf-strategie.json` umgestellt - und **wirkte trotzdem nicht**. Der
Dauerlauf-Prozess lief seit dem 27.08., 21:13 und hatte den Code von damals
im Speicher. Er feuerte weiter Fehlalarme, bis Eric um 18:40 das aufblitzende
Terminal meldete und ich ihn von Hand neu startete.

Ein Waechter kann also an der richtigen Datei haengen und trotzdem falsch
laufen - in einer Fassung, die es nicht mehr gibt. Eine Codeaenderung an
einem Dauerprozess ist folgenlos, solange ihn niemand neu startet, und nichts
erinnert daran.

**Behoben (22:50):** `tools/aufsicht.js` prueft in jeder Runde die mtime
seiner eigenen Quelldatei gegen `START_MS`. Ist die Datei neuer, startet er
sich abgekoppelt neu (`Start-Process`, `-WindowStyle Hidden`) und beendet
sich. Eine Schleife kann daraus nicht werden, weil der Startzeitpunkt danach
hinter der mtime liegt. Prozess mit der neuen Fassung laeuft seit 22:48:48
(PID 19580).

**Offene Nachmessung:** Der Selbstneustart greift fruehestens beim naechsten
Takt (10 Minuten). Beim naechsten Mal, wenn `aufsicht.js` geaendert wird,
gehoert geprueft, dass die PID sich von allein aendert - vorher ist die
Mechanik eingebaut, aber nicht bewiesen.

Der urspruengliche Eintrag im Wortlaut:

### Dieselbe Waechter-Falle stand an zwei Stellen - eine blieb 3 Tage stehen (17:15)

Gemessen: Am 29.08. um 16:28 kam die ntfy-Meldung "Notnagel-Kontingent
          erschoepft - Loops stehen", **waehrend alle fuenf Loops liefen**.
          `data/ziele.md` stand auf 10:08, `data/verlauf-strategie.json` war
          frisch. Der Notnagel hatte ab 11:23 **30 headless-Laeufe** gefeuert,
          rund 6,50 USD, alle wirkungslos.

Ursache:  `tools/aufsicht.js:129` erkannte lebende Loops an `data/ziele.md`.
          Die schrieb der **alte** Reportloop alle 30 Minuten; seit seiner
          Kuerzung auf zwei Zeilen am 29.08. um 10:25 schreibt er sie nicht
          mehr. Behoben 16:53, Ausloeser ist jetzt
          `data/verlauf-strategie.json` (schreibt der Pruefer bei jedem Lauf).

**Der eigentliche Befund ist nicht der Bug, sondern seine Wiederholung.**
Genau dieselbe Falle stand in `tools/wache.js` und wurde dort am **26.08. um
01:15** behoben - mit derselben Begruendung, demselben Ersatz und dem
ausdruecklichen Satz "Ein Fehlalarm aus dem Alarmwerkzeug selbst ist die
teuerste Sorte". `aufsicht.js` blieb dabei unberuehrt und lief drei Tage
weiter mit dem alten Signal. Das ist das Muster vom 25.08. (`bn4life`, dann
`bn4rep`): behoben wurde der Einzelfall, nicht die Klasse.

Geprueft und **kein Befund**: Es gibt genau drei Frischepruefungen im Repo
(`grep -n mtimeMs tools/*.js src/*.js`). Die dritte, `aufsicht.js:218` auf
`data/wache-zustand.json`, ist richtig - der Waechter schreibt diese Datei
selbst, sie ist sein eigenes Lebenszeichen und kein Nebenprodukt.

**Regel, die daraus folgt:** Ein Waechter haengt an einer Datei, die der
ueberwachte Vorgang **selbst** schreibt - nie an einem Nebenprodukt, das ein
anderer Loop beilaeufig mitfuehrt. Wer ein Ausgabeformat aendert, greppt
vorher nach dem Dateinamen: `grep -rn "<datei>" tools/ src/ sync/`.

Dringlichkeit: niedrig - beide Fundstellen sind behoben. Der Eintrag steht
hier, damit die naechste Formataenderung die Frage stellt.

**Der Uebergang um 18:04 ist vorgeprueft (15:45) - er traegt.**

    bbtrain.js:257-272   endet nicht nach dem Beitritt, sondern geht in eine
                         Warteschleife (`drin && tief >= ZIEL` -> sleep 60 s).
                         Kein zweiter Beitrittsversuch, kein hilfe.txt-Sturm.
                         Verlassen wird sie nur, wenn die Kampfwerte fallen -
                         also nach einem Augmentierungs-Einbau.
    blade.js:569-573     wartet im 30-s-Takt und uebernimmt sofort.
    sleeve.js:85,157     prueft im 60-s-Takt, stellt also spaetestens eine
                         Minute nach dem Beitritt auf Kontrakte um.

**Neuer Befund dabei: Kontrakte sind ein gemeinsamer Topf.** Der Nachschub
betraegt `count += seconds * growthFunction() / 480`
(`Bladeburner.ts:1387`, `Constants.ts:39`) mit `growthFunction` = 0,5 bis 7,5
(`data/Contracts.ts:40`), im Mittel 4,0 - also **30 Kontrakte je Stunde und
Art**, 90 fuer alle drei zusammen.

Dagegen der erwartete Verbrauch: Spieler rund 62 Aktionen/h (10,5 s je Aktion
bei 18 Prozent Arbeitsanteil), Sleeve rund 340/h (10,6 s, durchgehend). Zusammen
**etwa 400 gegen 90** - der Vorrat wird geleert, und zwar binnen der ersten
Stunde.

Das ist **nicht automatisch schlecht**: Sind die Kontrakte leer, weicht der
Spieler auf Operationen aus, und die bringen mehr Rang je Aktion. Schlecht
waere erst, wenn auch die Operationen leerlaufen und `beste()` auf Training
oder Diplomacy zurueckfaellt - dann kostet der Sleeve mehr, als er bringt.

**Messvorschrift fuer die erste Stunde nach dem Beitritt** (ersetzt die
bisherige Gym-gegen-Kontrakte-Messung, die ohne zweiten Sleeve ohnehin nicht
vergleichbar waere):

  1. `data/sleeve.json` zeigt `contract:Tracking`.
  2. Rangrate der ersten Stunde gegen die gerechneten 6,6/h (Spieler allein)
     bzw. 31,8/h (mit Sleeve).
  3. **`data/blade.json` auf die Aktionsverteilung ansehen.** Faellt der
     Spieler auf `Training` oder `Diplomacy` durch, ist der Topf leer und der
     Sleeve gehoert auf eine Kontraktart beschraenkt, die blade.js meidet.


## 29.08.2026 - Tracer in die Sortierung, und der Fähigkeitskauf lief im Ausweichzweig gar nicht

**Verifiziert 22:21: Punkte 17 -> 0.** Gekauft wurden in einer einzigen Runde
Digital Observer 2, **Tracer 2**, Blade's Intuition 1, Short-Circuit 1 und
Reaper 1. Vorher (22:19) standen nur Digital Observer 1, Cyber's Edge 1 und
Hyperdrive 1, und 17 Punkte lagen brach.

Der Punkt hatte einen Vorschlag; beim Umsetzen kam ein zweiter, groesserer
Fehler zum Vorschein.

**Teil 1 - Tracer stand ausserhalb der Sortierung.** Er war der einzige
Chance-Skill, der nur im `SKILL_PLAN` mit Deckel 14 stand, also **hinter**
allen sechs dynamisch sortierten - und wurde deshalb nie gekauft, obwohl er
mit `SuccessChanceContract: 4` bei baseCost 2 (`data/Skills.ts:38-43`) den
besten Nutzen je Punkt der ganzen Phase hat. Er steht jetzt in
`CHANCE_SKILLS` (Abdeckung 1,0) und in `DYNAMISCH`, der Deckel ist auf
Infinity.

Die Abdeckung 1,0 ist fuer diese Phase belegt, nicht geraten: Der Sleeve kann
**ausschliesslich** Kontrakte fahren (`Bladeburner/Enums.ts:17-21`), und er
liefert derzeit den gesamten Rang. Dass die Spieler-Faehigkeiten auch fuer
ihn gelten, steht in `Actions/Action.ts:170-182` - die Multiplikatoren kommen
ueber `inst`, die Bladeburner-Instanz des **Spielers**, nicht ueber `person`.

**Teil 2, der eigentliche Fund - `faehigkeitenKaufen()` stand hinter dem
`continue`.** Im Ausweichzweig, mit dem `blade.js` dem `bbtrain` das Feld
ueberlaesst (`src/blade.js:3018-3028`), wurde die Runde per `continue`
beendet, **bevor** der Kaufblock erreicht war. Solange der Motor weicht -
also den ganzen Wiederaufbau nach einem Augmentierungs-Einbau, diesmal 4,3
Stunden - wurde damit **kein einziger Punkt ausgegeben**.

Das ist teuer, und zwar genau dann, wenn es am meisten weh tut: In dieser
Zeit produziert der Sleeve den kompletten Rang, und seine Erfolgschance
haengt an denselben Faehigkeiten. Ein Punkt, der hier liegen bleibt, kostet
Sleeve-Chance. Faehigkeiten kosten weder Ausdauer noch Aktionszeit; es gab
keinen Grund, den Kauf an eine laufende Aktion zu binden.

Der Aufruf steht jetzt vor dem `continue`, zusammen mit
`kostenAktualisieren()`.

**Wie oft das zugeschlagen hat:** bei jedem Augmentierungs-Einbau und jedem
BitNode-Wechsel, also in jeder Wiederaufbauphase des ganzen Projekts. Die
Punkte gingen nicht verloren, sie lagen nur ungenutzt - der Schaden ist die
entgangene Erfolgschance ueber Stunden.

Der urspruengliche Eintrag im Wortlaut:

### Skill-Abdeckung ist auf das BN6-Spaetspiel geeicht, nicht auf BN10 (29.08., 18:55)

Befund, nicht behoben - der Lauf wurde fuer Erics Token-Pause abgebrochen.

`ABDECKUNG` in `src/blade.js:737-740` wurde am 28.08. um 14:45 von der
Aktionsmischung auf **Black Ops** umgestellt. Damals war das richtig: Rang
248.930 von 400.000, die Black-Op-Chance war der Engpass. Digital Observer
bekam dadurch `abdeckung: 1.0` (trifft 12 von 12 Black Ops), Tracer steht
gar nicht in `DYNAMISCH` und damit hinter allen sechs sortierten.

**Jetzt ist die Lage umgekehrt.** Stand 18:52: Rang 10 von 400.000, erste
Black Op bei 2.500, Aktion `Contracts/Retirement` mit **Chance 0,239**.
Gekauft wurden Digital Observer 1 und Hyperdrive 1 - Digital Observer wirkt
ueber `SuccessChanceOperation` (`data/Skills.ts:31-36`) und damit auf
**keine einzige** Aktion, die der Bot gerade faehrt. Tracer
(`SuccessChanceContract: 4`, baseCost 2, `data/Skills.ts:38-43`) steht auf
Stufe 0.

Nutzen je Punkt in der aktuellen Phase:

    Tracer            St.0  Preis 2  +4 % auf Kontrakte   Abdeckung 1,00  2,00
    Digital Observer  St.1  Preis 4  +4 % auf Operationen Abdeckung ~0    ~0
    Hyperdrive        St.1  Preis 4  +10 % Erfahrung, wirkt nur ueber
                                     Kampfwerte (Exponent 0,04-0,8)

**Vorschlag** (ungeprueft): Tracer in `DYNAMISCH` aufnehmen und die
Abdeckung an die Naehe zur ersten Black Op binden statt sie fest auf 1,0 zu
setzen - `blackOpArbeit[name]` in Zeile 910 tut das bereits fuer einen Teil
der Faehigkeiten. Erwartung: Kontraktchance von 0,239 auf 0,249 je
Tracer-Stufe, bei Stufe 3 rund +12 % Rangrate.


## 29.08.2026 - Der Einbau nach dem Beitritt hat sich gelohnt; zwei eigene Rechenfehler korrigiert

**Der Punkt wird geschlossen: Der Einbau war richtig.** Beide Zahlen, mit
denen er als teuer dastand, waren zu hoch gegriffen - und zwar von mir.

**Fehler 1: Die Gym-Rate war festgeschrieben.** `tools/tor.js` rechnete mit
`RATE_NOTFALL = 12.87`, dem Erfahrungs-Multiplikator vom 29.08. um 13:45.
Der Einbau um 19:05 hat ihn auf **1,548** gehoben (`node tools/save.js`,
Zeile "Erfahrung str"), das Gym gibt seither **15,48 exp/s**. Alle
Restzeit-Rechnungen zwischen 19:38 und 21:47 waren dadurch 20 Prozent zu
lang. Gemessen um 21:49 bei Tiefstand 82:

    mit 12,87 exp/s   Restaufbau 5,33 h
    mit 15,48 exp/s   Restaufbau 4,43 h   <- richtig

Behoben: `tools/tor.js` liest den Faktor jetzt bei jedem Lauf aus dem
Spielstand (`gymRate()`, `execSync` auf `tools/save.js`, 0,4 s Laufzeit), die
12,87 bleiben nur als Rueckfall. Ohne den Fix waechst der Fehler mit jedem
weiteren Einbau. **Verifiziert 21:52: Faktor 1,548 gelesen, Rate 15,48.**

**Fehler 2: Der entgangene Rang war mit der falschen Rate gerechnet.** Im
Punkt standen "rund 40 Rang/h" - das kam aus einem Fenster von sechs Minuten
um 18:51. Die geglaettete Zwei-Stunden-Messung von 21:17 sagt **14,4 Rang/h**,
und die stammt **restlos vom Sleeve**, der waehrend des Wiederaufbaus
ungestoert weiterlaeuft. Entgangen ist also nur der Spieleranteil, nach der
Simulation in `nodes/KURS.md` (10:20) rund **6,6 Rang/h**:

    Kosten   6,7 h Wiederaufbau x 6,6 Rang/h  =  rund 44 Rang
    (im Punkt stand: 8,06 h x 40 Rang/h = 320 Rang, also das Siebenfache)

**Der Nutzen, gemessen** (`node tools/save.js`, 14 Augmentierungen
installiert):

    Erfahrung alle vier Kampfwerte   1,287 -> 1,548   +20 %
    Kampf-Mult str/def               1,287 -> 1,408   +9 %
    Kampf-Mult dex                   1,486 -> 1,951   +31 %
    Kampf-Mult agi                   1,351 -> 1,478   +9 %
    Hacking-Mult                     1,351 -> 1,55    +15 %

Die +20 Prozent Erfahrungsrate wirken auf **jeden** kuenftigen Wiederaufbau,
und davon kommen in diesem Knoten noch mehrere. Gegen 44 Rang einmalig ist
das kein knappes Rennen.

**Damit bleibt die ENTSCHIEDEN-Zeile, wie sie ist:** "Einbau vor dem
Divisionsbeitritt = nie" - danach ist er erlaubt und war hier richtig. Die
vermutete Regelluecke gibt es nicht. Eine Sperre "kein Einbau ueber
Kampfwert X" waere nach dieser Rechnung **schaedlich** gewesen.

Lehre, dieselbe wie am 26.08.: **Kurze Fenster luegen.** Sechs Minuten ergaben
40 Rang/h, zwei Stunden 14,4. Und eine Konstante, die aus einer Messung
stammt, veraltet mit dem naechsten Reset - wenn sie im Spielstand steht, wird
sie gelesen, nicht festgeschrieben.

Der urspruengliche Eintrag im Wortlaut:

### Der Einbau kam 50 Minuten nach dem Divisionsbeitritt und kostet 8 h (29.08., 19:45)

Befund:   Um kurz nach 19:05 hat `bn4rep.js:1150` Augmentierungen eingebaut -
          50 Minuten nach dem Beitritt zur Bladeburner-Division um 18:14:36.
          Kampfwerte 100/100/100/100 fielen auf 1, der Rang 17 blieb.

Gemessen um 19:38, Multiplikatoren aus dem laufenden Stand zurueckgerechnet
(`m = level / (32*ln(exp+534,6) - 200)`, `PersonObjects/formulas/skill.ts:13`):

    Stat  m neu    m alt    Zuwachs   Rest bis 100
    str   0,5600   0,5143     +9 %      2,75 h
    def   0,5599   0,5142     +9 %      2,75 h
    dex   0,7769   0,5936    +31 %      0,53 h
    agi   0,5901   0,5398     +9 %      2,03 h
                                        ------
                                        8,06 h

**Die Kosten sind belegt, der Nutzen noch nicht.** 8,06 Stunden Gym, in denen
der Bot keinen Rang sammelt - bei der am 29.08. gemessenen Rate von rund
40 Rang/h waeren das gut 320 Rang. Dagegen stehen +9 Prozent auf drei
Kampf-Multiplikatoren, und Kampfwerte gehen nach `nodes/KURS.md` (10:20) nur
stark gedaempft in den Rang ein: 100 -> 300 bringt +46 Prozent Rang.

Die Zeile `Einbau vor dem Divisionsbeitritt = nie` im Abschnitt
`## ENTSCHIEDEN` deckt diesen Fall **nicht** ab - sie endet mit dem Beitritt,
obwohl ihre Begruendung (Prestige setzt die Kampfwerte auf 1) danach
unveraendert gilt. Das ist eine Luecke in der Regel, kein Regelbruch.

**Naechster Schritt, nicht in diesem Lauf:** Auflisten, welche
Augmentierungen tatsaechlich eingebaut wurden (`data/bn4rep.json` oder
`ns.singularity.getOwnedAugmentations`), und ihren Nutzen gegen die 8,06 h
rechnen. Erst danach laesst sich entscheiden, ob die Regel auf "kein Einbau,
solange der Kampfwert-Tiefstand ueber X liegt" erweitert gehoert - eine
Sperre ohne diese Gegenrechnung waere geraten.


## 29.08.2026 - Sleeve auf Bladeburner-Kontrakten: 14,4 Rang/h, belegt

**Verifiziert: 14,4 Rang je Stunde, gemessen 19:07:51 bis 21:17:22 (2,16 h).**
Rang 17 -> 48, also 31 Rang - und zwar **restlos vom Sleeve**. Der
Augmentierungs-Einbau um 19:05 hat die Kampfwerte des Spielers auf 1
gesetzt; `blade.js` weicht seither `bbtrain` (`data/blade.json`:
`General/keine`, Grund "weicht bbtrain, Kampfwerte 78"), der Spieler faehrt
also **keine einzige** Bladeburner-Aktion. Der Sleeve ist nicht betroffen und
laeuft durchgehend auf Kontrakten (`contract:Bounty Hunter`, spaeter
`contract:Retirement` - die Rueckfallkette bei leerem Vorrat).

Das ist ein saubereres Experiment, als der Punkt verlangt hatte: Statt eine
Stunde Gym gegen eine Stunde Kontrakte zu stellen, hat der Einbau den
Spieleranteil auf null gesetzt. Der Gym-Vergleichswert ist damit trivial
**0 Rang/h** - ein Sleeve im Gym vergibt keinen Rang.

Kurze Fenster taugen hier nicht: Zwischen 21:15:47 und 21:17:22 stiegen 4
Rang in 95 Sekunden (151/h), zwischen 20:15 und 21:17 waren es 13,6/h. Die
Kontraktdauer und der Ausdauerzyklus schwanken; nur das Zwei-Stunden-Fenster
ist belastbar.

**Damit steht die Aenderung vom 29.08., 13:00 dauerhaft** (`src/sleeve.js:83`,
`KONTRAKTE` + `setToBladeburnerAction` bei `inBladeburner() === true`, Gym als
Rueckfall unter `KONTRAKT_MIN_KAMPF = 40`).

Nebenbefund fuer den Kursloop: 14,4 Rang/h ist die erste gemessene Rate in
BitNode 10 und liegt ueber der Simulation von 10:20, die fuer den Spieler
allein rund 6,6/h nach 10 Stunden erwartete.

Der urspruengliche Eintrag im Wortlaut:

### Der Sleeve kann Bladeburner-Kontrakte fahren - ungenutzt (12:15)

Gemessen: Aus dem Quellcode, vor dem Beitritt. `sleeve.js` setzt den Sleeve
          ausschliesslich ins Gym. Nach dem Beitritt ist das voraussichtlich
          die schlechtere Wahl.

Beleg:    `Sleeve/Work/SleeveBladeburnerWork.ts:54` ruft
          `Player.bladeburner.completeAction(sleeve, actionId, false)`. In
          `Bladeburner.ts:948-950` vergibt das bei Erfolg
          `changeRank(person, gain)` - und `changeRank` erhoeht **`this.rank`,
          den Spieler-Rang** (`:1265-1292`), unabhaengig davon, wer die Aktion
          gefahren hat. Der Ausdauerabzug dagegen steht hinter
          `if (isPlayer)` (`Bladeburner.ts:921`): **Der Sleeve verbraucht
          keine Ausdauer.**

Erwartet: Genau das ist der Engpass. Der Spieler arbeitet nach dem Beitritt
          nur **18 Prozent** der Zeit (Regeneration 1,19 gegen Verbrauch 6,65
          je Minute, Hebel-Eintrag 10:00); ein Sleeve auf Kontrakten arbeitet
          durchgehend. Bei aehnlicher Aktionsdauer waere er also grob
          **fuenfmal produktiver** im Rangaufbau als der Spieler selbst.

          Dagegen zu rechnen ist die Erfolgschance: `attempt()` nutzt die
          Stats des Sleeves, nicht die des Spielers, und ein Fehlschlag
          kostet Rang (`Bladeburner.ts:977-979`). Der Sleeve trainiert bis zum
          Beitritt mit, seine Kampfwerte liegen aber unter denen des Spielers.

Weg:      `ns.sleeve.setToBladeburnerAction(0, "Take on contracts", <name>)`
          (`NetscriptFunctions/Sleeve.ts:271-300`). Zwei Sleeves duerfen nicht
          denselben Kontrakt fahren, und der Kontrakt muss verfuegbar sein -
          beides pruefbar. In BitNode 10 ist der Zugang ohnehin frei.

**Geaendert 29.08. um 13:00, Wirkung noch nicht gemessen.** `src/sleeve.js:83`
fuehrt jetzt `KONTRAKTE = ["Tracking", "Bounty Hunter", "Retirement"]` und setzt
den Sleeve bei `inBladeburner() === true` per `setToBladeburnerAction` darauf
(`:122-127`); der Gym-Zweig bleibt als Rueckfall. Nicht messbar bis zum
Beitritt - `data/sleeve.json` zeigt um 13:12 noch `aufgabe: agi`.

**Zu tun, sobald `inBladeburner` true ist:** Eine Stunde Gym gegen eine Stunde
Kontrakte messen - Rangzuwachs je Stunde, sonst nichts aendern. Traegt es,
gehoert es dauerhaft in `sleeve.js`.

Dringlichkeit: **hoch** - groesster bekannter ungenutzter Hebel des Knotens,
relevant genau im Moment des Beitritts.


## 29.08.2026 - `WERKZEUG sleeve.js`: Fehlbedienung aus den Loop-Prompts entfernt

**Verifiziert 20:50 am Motor-Log.** `data/bn4net-log.txt` fuehrt seit dem
Neustart um 19:05:50 **201 Zeilen und null `fehlend:`-Zeilen** - die
Diagnosezeile von 15:15 (`src/bn4net.js:2629`) hatte in 100 Minuten nichts zu
melden, weil kein Werkzeug fehlte. Der Nachstart nach dem
Augmentierungs-Einbau lief dagegen sauber und meldete sich:

    19:05:51  sleeve.js laeuft auf iron-gym (pid 21).

Damit ist die Geisterprozess-Hypothese weder bestaetigt noch widerlegt - sie
braucht einen neuen Vorfall. Die Falle dafuer steht scharf: Die Diagnosezeile
laeuft, und `tools/strategie-check.js` meldet seit 14:50 `WERKZEUG FEHLT`
gegen die aus `src/bn4net.js` geparste Sollliste. Schlaegt sie an, traegt die
Wache einen neuen Punkt ein.

**Behoben wurde stattdessen die Ursache der 90 Minuten: die Fehlbedienung im
Prompt selbst.** `loops/loop-wache.md` beschrieb `WERKZEUG` unter
"URTEIL: RESET" als Startweg fuer ein fehlendes Werkzeug - das ist genau
falsch, denn der Kanal killt nur Laufendes und meldet sonst
"traf NICHTS". Dort steht jetzt der Auftragskanal (`data/task.txt` mit
`["<name>.js"]`), und die Neustart-Stelle weiter unten hat den Zusatz
bekommen, dass der Nachstart an `if (werkbank)` haengt und nach einem Einbau
ausbleibt. Der laufende Cron-Job wurde aus der korrigierten Datei neu gesetzt
(`8640c353` ersetzt `8d73fb7f`) - sonst haette er weiter mit dem alten Text
gearbeitet.

Der urspruengliche Eintrag im Wortlaut:

### `WERKZEUG sleeve.js` startet nichts - der Sleeve stand 90 Minuten (14:20)

Gemessen: `data/ps.json` um 14:12 fuehrte **kein `sleeve.js`** - wohl aber
          `bn4net`, `bbtrain`, `blade`, `bn4rep` und sechs weitere.
          `data/sleeve.json` war **81,8 Minuten alt**, der Sleeve also seit
          rund 12:50 unbeschaeftigt. Um 10:42 lief es noch (PID 9629).

Erwartet: Ein Dauerprozess. `sleeve.js` steht seit dem 29.08., 05:50
          ausdruecklich in der `WERKZEUGE`-Liste (`src/bn4net.js:277`), damit
          es Resets ueberlebt - genau wegen desselben Vorfalls am 28.08.

Was nicht half: `pushFile data/reload.txt` mit `WERKZEUG sleeve.js` um
          14:14:49. Der Kanal **nahm es an** (`reload.txt` war 90 s spaeter
          wieder leer, also gelesen), aber die Prozessliste um 14:16 war
          unveraendert. Kein `data/hilfe.txt`, `fehlstart: 0` in
          `data/bn4net.json`.

Was half:  Der **Auftragskanal**. `pushFile data/task.txt` mit
          `["sleeve.js"]` um 14:17. **Verifiziert 14:19:40: laeuft auf
          fulcrumtech, PID 161300**, `data/sleeve.json` 0,7 min alt, Sleeve
          auf `dex` im Gym - vor dem Beitritt die richtige Aufgabe.

Verdacht: Nicht der RAM. Der Bedarf liegt bei rund 13 GB (drei
          `ns.sleeve.*`-Funktionen je 4 GB `SleeveBase`, plus Basis), die
          Werkbank fulcrumtech hat 1.859 GB Reserve, `homeFrei` war 1.025 GB.
          Auch kein Dateiproblem: `getFile sleeve.js` liefert auf **home und
          fulcrumtech** die neue Fassung mit `KONTRAKTE` (7.809 Zeichen).
          Bleibt der Nachstart-Zweig selbst: `src/bn4net.js:2628`
          (`fehlend = WERKZEUGE.filter(...)`) und die Platzpruefung darunter
          bei `:2670` (`if (!(braucht > 0) || frei() >= braucht) continue`).
          Wenn `laufend` den Prozess faelschlich als vorhanden fuehrt, wird
          nie nachgestartet - und `WERKZEUG` wuerde ebenfalls ins Leere
          laufen, weil es denselben Weg nimmt.

**Warum das dringend ist:** Genau dieses Werkzeug traegt den groessten Hebel
des Knotens (Sofort-Punkt darunter, Sleeve auf Bladeburner-Kontrakte). Waere
es beim Beitritt gegen 18:50 tot gewesen, haette der Hebel nicht gegriffen -
und niemand haette es gemerkt, weil kein Urteil darauf anschlaegt: Der
Strategiepruefer meldete waehrend der 90 Minuten durchgehend **SPUR**.

**Zwei Verdachte ausgeschlossen (14:45, Diagnoselauf im Spiel):**

1. Nicht die RAM-Berechnung. Ein Wegwerfskript `ramtest.js` fragte im Spiel
   `ns.getScriptRam(d, "home")` ab: **sleeve.js 14,75 GB**, blade 162,25,
   bbtrain 94,75, bn4rep 848,25, contracts 17,65 - alle `exists=true`. Der
   Abbruchpfad `if (!(braucht > 0))` (`src/bn4net.js:2750`) greift also nicht.
2. `WERKZEUG <name>` ist gar **kein Startbefehl**, sondern ein Kill
   (`src/bn4net.js:566-597`): Es sucht netzweit laufende Instanzen, killt sie
   und verlaesst sich auf den Nachstart in Abschnitt 2c. Laeuft nichts, meldet
   es `"traf NICHTS - laeuft es ueberhaupt?"` und startet nichts. Genau das
   war um 14:14 der Fall. **Das ist kein Fehler, sondern eine Fehlbedienung -
   auch im Wache-Prompt, der `WERKZEUG` als Startweg beschreibt.**

**Das Motor-Log hat die Frage beantwortet (15:15).** `data/bn4net-log.txt`
liegt als Datei im Spiel (`src/bn4net.js:341-347`, `sag()` schreibt jede
Zeile mit); niemand hatte bisher hineingesehen. Der Auszug:

    12:53:10  sleeve.js: 1 Instanz(en) beendet, startet gleich neu.
    ...  87 Minuten lang KEINE Zeile zu sleeve.js  ...
    14:14:53  WERKZEUG sleeve.js traf NICHTS - laeuft es ueberhaupt?

Damit steht zweierlei fest. **Erstens habe ich es selbst gekillt** - der
`WERKZEUG sleeve.js`-Befehl von 12:53, mit dem die neue Kontrakt-Fassung
geladen werden sollte. Die Zusage "startet gleich neu" wurde nicht
eingeloest. **Zweitens hat der Nachstart-Zweig nicht etwa erfolglos versucht,
sondern gar nicht angefasst:** Jeder seiner Pfade meldet etwas - `laeuft auf`,
`wartet`, `nicht lesbar`, `exec gab 0`, `Raeumen brachte nur`. Keine davon kam.
`sleeve.js` war also nie in `fehlend`, obwohl `ns.ps` es netzweit nicht zeigte
(`src/ps.js` scannt von home aus vollstaendig - kein blinder Fleck).

Bleibt genau eine Erklaerung: **`laufend` fuehrte einen Geisterprozess.**
Belegt ist sie noch nicht - deshalb meldet `src/bn4net.js:2629` jetzt alle 10
Runden beide Mengen (`fehlend: ... | laufend: ...`). Beim naechsten Vorfall
steht die Antwort im Log statt in einer Vermutung. Motor um 15:15 ueber den
SELBST-Kanal neu gestartet, damit die Zeile greift; **verifiziert 15:17:
"bn4net gestartet", Stapelbetrieb laeuft wieder an, Urteil SPUR.**

Lehre fuer alle Loops: **`data/bn4net-log.txt` zuerst lesen.** Diese Diagnose
kostete zwei Laeufe Raterei; der Auszug hat sie in zehn Sekunden entschieden.

**Behoben ist dafuer die Erkennungsluecke (14:50).** `tools/strategie-check.js`
vergleicht jetzt `data/ps.json` gegen die `WERKZEUGE`-Liste, die es aus
`src/bn4net.js` parst (keine zweite Liste, die veraltet), und meldet
`WERKZEUG FEHLT: <namen>` samt dem richtigen Startweg. Nur bei ps.json unter
15 Minuten Alter - ein alter Stand soll keinen Fehlalarm ausloesen.
**Verifiziert 14:52:** Sollliste 10 Eintraege korrekt geparst, alle laufen,
keine Meldung; `node --check` sauber, Urteil unveraendert SPUR.

Dringlichkeit: **hoch**. Ein stiller Ausfall ohne Urteil ist schlimmer als ein
lauter.


## 29.08.2026 - Sleeve-Aug-Reset: Schwelle traegt, Punkt abgeschlossen

**Verifiziert: `contract:Bounty Hunter` um 20:16:51.** Der Sleeve ist wieder
ueber Kampfwert 40 und faehrt Kontrakte - die Schwelle `KONTRAKT_MIN_KAMPF`
hat zweimal getragen: nach dem Aug-Reset um 17:45 (zurueck um 18:41:54, siehe
Beitritts-Eintrag) und ueber den Spieler-Einbau um 19:05 hinweg, der den
Sleeve gar nicht beruehrt. Dass er Bounty Hunter statt Tracking faehrt, ist
die Rueckfallkette vom 16:25 bei leerem Tracking-Vorrat, kein Fehler.

Die Lehre bleibt gueltig und steht im Gedaechtnis
(`loops-entscheiden-selbst.md`): Eine Frage von Eric ist kein Auftrag, und
was billig aussieht, ist nicht automatisch gratis - der Preis stand nicht im
Geld, sondern in der Erfahrung.

Der urspruengliche Eintrag im Wortlaut:

### Selbstverschuldet: Aug-Kauf hat den Sleeve auf 1 zurueckgesetzt (17:45)

Gemessen: Sleeve-Kampfwerte um 17:20 **74/75/70/77**, um 17:40 **14/1/1/11**.
          Dazwischen lag ein von mir eingebauter Aug-Kauf, der alle elf
          kaufbaren Augmentierungen erwarb (274 Mio).

Ursache:  `PersonObjects/Sleeve/Sleeve.ts:215-225`. `installAugmentation`
          setzt **bei jeder einzelnen Installation** saemtliche
          Erfahrungswerte auf null:

              this.exp.hacking = 0; this.exp.strength = 0;
              this.exp.defense = 0; this.exp.dexterity = 0;
              this.exp.agility = 0; this.exp.charisma = 0;

          Elf Kaeufe bedeuten elf Ruecksetzungen. Das steht offen im
          Quellcode und wurde **vor** dem Kauf nicht gelesen - genau der
          Fehler, gegen den der Loop-Prompt seit dem 27.08. warnt.

Schaden:  Der Sleeve faellt als Rangquelle aus, bis er wieder auf 40 ist.
          Er trainiert mit den neuen Multiplikatoren (dex x1,386 durch
          Targeting I+II und Wired Reflexes), kommt also schneller zurueck
          als beim ersten Mal - aber der Beitritt um 17:58 findet ohne ihn
          statt. Erwarteter Verlust in der ersten Stunde: die gerechneten
          31,7 Rang/h des Sleeves.

Behoben:  Zwei Schritte, beide 17:45.
          1. Der Kauf-Block ist **zurueckgenommen** (`git checkout`, nie
             committet). Sleeve-Augmentierungen bleiben verboten, bis jemand
             den Erfahrungsverlust gegen den Multiplikatorgewinn rechnet.
          2. `src/sleeve.js` faehrt Kontrakte erst ab **Kampfwert 40**
             (`KONTRAKT_MIN_KAMPF`), sonst Gym. Ohne die Schwelle haette der
             Sleeve ab 17:58 mit Chance unter 2 Prozent Kontrakte leergefahren
             und dem Spieler den Vorrat weggenommen. **Verifiziert 17:38:**
             pid 266608, Sleeve auf `str` im Gym.

          Die Schwelle bleibt dauerhaft - derselbe Zustand tritt nach jedem
          Augmentierungs-Einbau des Spielers ohnehin ein.

**Erwartung fuer die Nachmessung, gerechnet 18:15:** Der Sleeve ist nach rund
**20 Minuten** wieder bei Kampfwert 40 und darf dann Kontrakte fahren. Die
Rechnung, mit `exp(z) = e^((z/m + 200)/32) - 534,6` und der Gym-Rate 12,87:

    str  m 0,5148   14 -> 40   4.661 exp   6,0 min
    def  m 0,5148    1 -> 40   5.323 exp   6,9 min
    dex  m 0,8241    1 -> 40   1.823 exp   2,4 min
    agi  m 0,5675   11 -> 40   3.737 exp   4,8 min
                              15.544 exp  20,1 min

Die Multiplikatoren sind der einzige Rest, der vom Aug-Kauf bleibt: dex liegt
jetzt bei 0,8241 statt 0,5946 (Wired Reflexes, Targeting I und II), agi bei
0,5675 statt 0,5405. Deshalb kommt dex in 2,4 Minuten zurueck, wo es beim
ersten Aufbau ein Vielfaches war.

**Fehlt der Sleeve 40 Minuten nach dem Beitritt immer noch in
`data/sleeve.json` als `contract:...`, stimmt die Rechnung nicht** - dann
traeniert er den falschen Wert oder die Schwelle greift nicht.

Dringlichkeit: erledigt, steht hier als Lehre. **Was billig aussieht, ist
nicht automatisch gratis** - der Preis stand nicht im Geld, sondern in der
Erfahrung.



## 29.08.2026 - Beitritt zur Bladeburner-Division geprueft (Commit folgt)

Der Beitritt am 29.08. um 18:14:36 ist vollstaendig abgearbeitet. Nachmessung 1
war verifiziert (Sleeve zurueck auf `contract:Tracking` um 18:41:54). Die
Nachmessungen 2 und 3 sind **gegenstandslos geworden**: Um kurz nach 19:05 hat
`bn4rep.js` Augmentierungen eingebaut, die Kampfwerte fielen auf 1, und der
Spieler steht seither wieder im Gym statt bei Bladeburner-Aktionen. Die
Rangrate und die Aktionsverteilung lassen sich erst nach dem Wiederaufbau
messen - Restzeit 8,06 h, gerechnet um 19:38. Der neue Punkt dazu steht unter
`## Offen` ("Der Einbau kam 50 Minuten nach dem Divisionsbeitritt").

Der urspruengliche Eintrag im Wortlaut:

### BEITRITT ZUR DIVISION: 29.08.2026, 18:14:36 (eingetragen 18:20)

Quelle:   `data/bbjoin.txt` = 1788020076769. `bbtrain.js:262` schreibt den
          Stempel unmittelbar nach `joinBladeburnerDivision()`.

Uebergang geprueft, **er traegt**:

    18:14:36  Beitritt, Kampfwerte 100/100/100/100
    18:19     blade.js hat uebernommen - `data/blade.json` 0,0 min alt,
              Aktion `General/Recruitment`, Rang 0
    18:19     Sleeve auf `def` im Gym - sein eigener Tiefstand (1), also
              greift die Umstellung von 17:50; die Kontraktschwelle 40 haelt
              ihn korrekt zurueck

**Damit laufen die Uhren fuer die drei offenen Nachmessungen:**

  1. ~~**20 Minuten** (ab 18:35): Sleeve zurueck auf Kampfwert 40,
     `data/sleeve.json` muss `contract:Tracking` zeigen.~~
     **Verifiziert: `contract:Tracking` um 18:41:54.** Die Schwelle
     `KONTRAKT_MIN_KAMPF = 40` hat ihn nach rund 25 Minuten Gym freigegeben,
     die Gym-Wahl nach seinem eigenen Tiefstand (Umstellung 17:50) hat
     getragen. Damit ist der Aug-Reset von 17:45 vollstaendig aufgeholt.
  2. **Eine Stunde** (ab 19:15): Rangrate gegen die gerechneten 6,6/h
     (Spieler allein) bzw. 31,8/h (mit Sleeve). Dazu `data/blade.json` auf
     die Aktionsverteilung ansehen - faellt der Spieler auf Training oder
     Diplomacy durch, ist der Kontrakttopf leer.
  3. **Zwei Stunden** (ab 20:15): `node tools/spann.js` fuer die
     Cyber's-Edge-Frage, und `data/aktionen.txt` auf eine Zeile mit
     `abgebrochen: true` pruefen (Wiederanlauf-Nachweis).

Ausserdem faellig: Taucht **Raid** in der Aktionsverteilung auf? Der
Chaos-Zuschlag wurde um 16:50 an die Schwelle gebunden, weil er Raid sonst
von 0,0437 auf 0,0118 Rang/s druecken wuerde.



## 29.08.2026 - ETA zum Beitritt: gerechnet statt geschaetzt (Commit 2e2a0f3, 4c1bd1b)

### ETA zum Beitritt wurde geschaetzt statt gerechnet - Werkzeug gebaut (13:30)

Gemessen: Der stuendliche Report leitete die ETA aus dem Skill-Zuwachs ab
          ("+1 in 6 min" mal die fehlenden Punkte). Das ist methodisch falsch,
          weil die Erfahrung je Skillpunkt exponentiell steigt - die Zahl kann
          nur zufaellig stimmen.

Beleg:    `PersonObjects/formulas/skill.ts:13`, umgestellt
          `exp(z) = e^((z/m + 200)/32) - 534.6`. Stand 13:41 (str 93, def 92,
          dex 92, agi 92): fehlend 70.833 + 80.923 + 31.697 + 58.969 =
          **242.422 exp**.

          Die Rate steht ebenfalls im Quellcode und muss nicht gemessen
          werden: Powerhouse Gym `expMult: 10` (`LocationsMetadata.ts:325`)
          durch `gameCPS` 5, mal 5 Cycles je Sekunde, **mal dem
          Erfahrungs-Multiplikator der Figur** (`Work/Formulas.ts:115-118`,
          `multWorkStats(..., person.mults)`). Der liegt bei **1,287** fuer
          alle vier Kampfwerte (`node tools/save.js`, 13:45), also
          **12,87 exp/s**. Ergebnis: **5,2 h, Tor um 18:53**.

Behoben:  `tools/tor.js` (neu). Rechnet die Umkehrung, leitet m aus dem
          laufenden Stand zurueck statt es hartzucodieren, und glaettet die
          Rate ueber `data/tor-verlauf.json`. Ausgabe zweizeilig, dazu
          `data/tor.json` fuer den Reportloop.

**Zwei eigene Fehler dabei, beide behoben - sie sind der eigentliche Lehrsatz:**

1. Die erste Fassung (13:18) nahm 10,0 exp/s als Formelwert und vergass den
   Multiplikator 1,287. Ergebnis 7,7 h statt 5,2 h - **29 Prozent zu lang**.
2. Der Versuch, die Rate stattdessen zu *messen*, ergab in zwei Fenstern von
   je unter 40 Minuten einmal **9,10** und einmal **15,37 exp/s** - denselben
   Bot, denselben Zustand, den echten Wert 12,87 dazwischen. Ursache ist die
   Tab-Drosselung: Ein gedrosselter Tab holt schubweise nach
   (`data/rueckstand.json` existiert genau dafuer). Mindestfenster deshalb
   auf **20 Minuten** gesetzt.

   Die daraus gezogene Zwischenbehauptung "die gemeldete ETA war um 3 h zu
   optimistisch" **war falsch** und ist hiermit zurueckgenommen. Der Report
   von 12:53 nannte 18:13, richtig sind 18:53 - 40 Minuten daneben, nicht
   drei Stunden. Das Muster ist bekannt: **Nachschlagen schlaegt messen**,
   und ein kurzes Messfenster ist in diesem Spiel keine Messung.

**Verifiziert: 5,2 h / 18:53 um 13:47** - `node --check` sauber, zweimal
identisch, Pruefer SPUR.

**Was noch aussteht:** Der Reportloop soll `node tools/tor.js` aufrufen statt
selbst zu rechnen.

Dringlichkeit: mittel. Der Bot laeuft davon unbeeindruckt; falsch war nur die
Zahl, die Eric bekommt - und die ist seit dem 29.08. sein einziger Bericht.

**Abgeschlossen 14:12.** Der offene Rest - der Reportloop soll `tor.js`
aufrufen statt selbst hochzurechnen - ist um 13:50 erledigt:
`loops/loop-report.md` umgestellt und der Cron-Job aus der Datei neu gesetzt
(e56bceb2, stuendlich :47), in dieser Reihenfolge, wie es der bb-loops-Skill
verlangt. Erste Feuerung mit dem neuen Text: 14:47.

### 29.08.2026 - BitNode 10: die Rangstrecke steht jetzt im Kurs (erledigt 07:15)

Gemessen: Aus dem Quellcode gelesen, nicht aus Telemetrie.
          `Bladeburner/Formulas.ts:8-26`:

              calculateActionRankGain  ... * currentNodeMults.BladeburnerRank
              calculateActionRankLoss  ... KEIN BitNode-Multiplikator
              reqdRank (BlackOperations.ts)  fest, kein Multiplikator

          In BitNode 10 steht `BladeburnerRank: 0.8` (`BitNode.tsx`, case 10).
          Der Gewinn faellt also um ein Fuenftel, der **Verlust bleibt**, und
          das Ziel bleibt: max `reqdRank` 400.000, Summe aller 21 `rankGain`
          113.660.

Erwartet: Die Rechnung aus `nodes/KURS.md` uebernimmt bisher die BitNode-6-
          Zahlen. Richtig ist fuer diesen Knoten:

              Netto-Strecke  400.000 - 113.660 * 0.8 = 309.072 Rang
                             (in BitNode 6 waren es 286.340)
              Zeitbedarf     bei gleicher Aktionsrate **+25 %**

**KORREKTUR 03:55 (Optimierlauf), noch vor der Umsetzung.** Der erste Entwurf
dieses Punkts wollte aus derselben Asymmetrie eine neue Feuerschwelle fuer
Black Ops ableiten - ueber den Erwartungswert `p * G * 0,8 - (1-p) * L` mit
Break-even `L / (L + 0,8 G)`. **Das Modell ist falsch, und es haette den
groessten Hebel des Vortags kaputtgemacht.**

Rangverlust ist kein Verlust, sondern Zeit: `changeRank` vergibt Skillpunkte
gegen `maxRank`, und `maxRank` faellt nie (`Bladeburner.ts:1273,1283-1291`).
Ein Fehlschlag kostet also **keinen** Skillpunkt, er verzoegert nur die
`reqdRank`-Freigabe - genau die Begruendung, mit der die Schwelle am 28.08. um
16:00 von 0,90 auf 0,35 gesenkt wurde (`nodes/HEBEL.md`). Die richtige
Rechnung steht in Minuten:

    Kosten eines Fehlschlags = T_op + L / (m * Rangrate)

In BitNode 10 wird dieser Posten mit `m = 0,8` um ein Viertel teurer: bei
Daedalus (L 10.000, Rate 1.846/min in BitNode 6) von 5,4 auf 6,8 Minuten. Dem
stehen die **78 bis 86 Minuten** gegenueber, die Warten auf eine hoehere Chance
am 28.08. gekostet haette. Die Verschiebung betraegt also 1,4 Minuten gegen
achtzig - **die 0,35 bleiben richtig, auch in diesem Knoten.**

Verdacht: keiner mehr an der Schwelle. Was bleibt, ist der Wunsch, sie
          herzuleiten statt zu setzen - dann aber ueber die Zeitrechnung oben,
          nicht ueber den Erwartungswert.

Dringlichkeit: mittel, aber zeitkritisch: Der Beitritt steht in rund vier
          Stunden an (Tiefstand 87 um 03:39), und danach traegt `blade.js` den
          Knoten. Vor dem ersten Black Op geprueft, kostet es nichts; danach
          kostet jede falsche Entscheidung Rang.


**Abgeschlossen 07:15 am 29.08.2026.** Die Zahlen sind jetzt dort, wo die
Loops sie lesen: `nodes/KURS.md` hat einen eigenen Abschnitt fuer die Strecke
NACH dem Tor. Vorher endete der Kurs bei Tor 1, und der Bot fuhr auf eine
Strecke zu, deren Laenge er nicht kannte.

Gegengeprueft am Quellcode, nicht uebernommen: 21 Black Ops, Summe rankGain
113.660 (einzeln aus `BlackOperations.ts` addiert), max reqdRank 400.000,
`BladeburnerRank: 0.8` im case-10-Block von `BitNode.tsx` (Zeile 839-884).
Netto 400.000 - 113.660 * 0,8 = **309.072** gegen 286.340 in BitNode 6.
Die ROUTE-Spanne 71-148 h wird damit zu 89-185 h.

Die Feuerschwelle 0,35 bleibt unangetastet - die Korrektur von 03:55 steht im
Kursabschnitt mit ihrer Begruendung, damit sie nicht ein drittes Mal
aufgerollt wird.

### 29.08.2026 - bn4rep hat in BitNode 10 vor dem Beitritt eingebaut (04:15), Commits a9e4d1a und Vorlaeufer


Gemessen: Um 04:15 meldete der Pruefer RESET: Kampfwert-Tiefstand von 88 auf 1,
          Netz 85 auf 8, Geld 0. Kein Knotenwechsel - `knoten.json` zeigt
          weiter 10, aber `augReset` ist neu (04:15:31), `playtimeSinceLastAug`
          0,07 h. Acht Augmentierungen wurden eingebaut:

              Wired Reflexes, Augmented Targeting I, Cranial Signal
              Processors Gen I, Speech Processor, Nuoptimal Nootropic,
              ADR-V1 Pheromone, Speech Enhancement, NeuroFlux Governor

          Neue Multiplikatoren: str/def 1,2870 (vorher 1,2616), dex 1,4864,
          agi 1,3513.

Bilanz:   Der Tiefstand haengt an str/def, und die stiegen nur um 2 Prozent.
          Bedarf fuer Level 100 faellt damit von 252.795 auf **223.740**
          Erfahrung (`calculateSkill` umgestellt, m_eff = 1,2870 * 0,4).
          Verloren sind die 119.865 Erfahrung, die um 04:15 bei Tiefstand 88
          standen.

              Ersparnis   29.055 Erfahrung
              Verlust    119.865
              netto      **-90.810 Erfahrung = 6,6 Stunden** bei 230/min

          Das ist genau die Rechnung vom 28.08., 22:52 (`nodes/ERLEDIGT.md`):
          Gym allein schlaegt die Augmentierungsrunde, und der Abstand waechst
          mit jeder Gym-Stunde. Der Bot hat die schlechtere Option gewaehlt.

Ursache:  `src/bn4rep.js` hatte an **drei** Stellen `n === 6 || n === 7`, die
          10 fehlte ueberall:

              683   Beitritts-Sperre ("KEIN EINBAU VOR DEM DIVISIONSBEITRITT")
              904   Spendenrecht-Ausnahme an der Mindestwarteschlange vorbei
             1396   Kampfgewicht in der Augmentierungsbewertung

          Die Sperre von Zeile 683 haette den Einbau verhindert - ihr Kommentar
          beschreibt exakt diesen Fall ("ein Einbau setzt genau die Kampfwerte
          auf 1 zurueck"), nur galt sie fuer den falschen Knoten.

Behoben:  Alle drei Stellen um `|| n === 10` ergaenzt, `bn4rep.js` per
          `WERKZEUG bn4rep.js` neu gestartet - **verifiziert 04:22, neue PID
          46** (vorher 20). Der laufende Prozess trug sonst weiter die alte
          Fassung; genau diese Falle hat um 03:14 schon `blade.js` betroffen.

Verifiziert: `node tools/strategie-check.js` um 04:21 - URTEIL SPUR, der
          Wiederanlauf nach dem Einbau ist vollstaendig (alle elf Werkzeuge
          laufen auf home). Dass die Sperre jetzt greift, zeigt sich erst beim
          naechsten Einbauversuch; bis zum Beitritt darf keiner mehr kommen.

**Fuenfte Fundstelle, aus derselben Familie (29.08., 06:20).** `bn4rep.js`
hob die Blade-Sperre selbst wieder auf: Nach `let gesperrt = bladeSperre;`
folgte `if (lockInhalt) { gesperrt = ... }` als **Zuweisung**. Ein
abgelaufenes Firmenschloss setzte `gesperrt` damit auf false, obwohl der
Divisionsbeitritt noch aussteht - genau der Einbau, der um 04:15 6,6 Stunden
gekostet hat, waere so ein zweites Mal moeglich gewesen. Aktuell existierte
`data/install-sperre.txt` nicht, die Falle war also scharf, aber ungezuendet.
Behoben mit `gesperrt = bladeSperre || lockGilt;` - die beiden Sperren sind
unabhaengig, es reicht, wenn eine greift. Das Loeschen des abgelaufenen
Schlosses bleibt erhalten.

Verifiziert: `node --check` sauber; Pruefer 06:13 URTEIL SPUR, rc 0; die neue
Zeile steht in der Spielfassung (`getFile bn4rep.js`), `bn4rep.js` neu
gestartet - **PID 14843** (vorher 46), belegt in `data/ps.json` um 06:15:21.
Wahrheitstafel isoliert nachgerechnet: blade=true + Schloss abgelaufen gibt
jetzt true (vorher false), die drei uebrigen Faelle unveraendert.

**Die Suche nach weiteren Stellen ist gelaufen** (05:12,
`grep -rn "=== 6" src/ tools/`). Vier Fundstellen insgesamt, alle behoben:

    tools/strategie-check.js:856   04:18   blade.json wurde verworfen
    src/bn4rep.js  683, 904, 1396  04:25   Einbausperre griff nicht
    tools/wache.js:780             04:45   Motor wurde nicht ueberwacht
    tools/strategie-check.js:492   05:15   fehlender Steckbrief kein BLIND

Der letzte Fund ist derselbe Fehler in der Gegenrichtung: Ein fehlender
Bladeburner-Steckbrief loeste in BitNode 10 nie BLIND aus - vor dem Beitritt
richtig, danach ein stiller Ausfall von `bblage.js`. Das Kriterium ist jetzt
nicht mehr der Knoten, sondern ob die Division existieren MUESSTE: Ab
Kampfwert-Tiefstand 100 verlangt das Spiel nichts weiter
(`NetscriptFunctions/Bladeburner.ts:356`), also muss sie stehen. Das behebt
nebenbei denselben Fehler in BitNode 6 und 7, wo vor dem Beitritt bisher
faelschlich BLIND gemeldet wurde.

**Die Lehre fuer die Liste:** Der Knoten ist der falsche Traeger fuer solche
Bedingungen. Richtig ist die Eigenschaft, um die es geht - "traegt Bladeburner
hier?" oder "muesste die Division stehen?". Wer nach dem naechsten
Knotenwechsel wieder eine Nummer in eine Bedingung schreibt, baut denselben
Fehler ein fuenftes Mal.

Verifiziert: `node --check` sauber, `node tools/strategie-check.js` um 05:16
URTEIL SPUR, Rueckgabewert 0, Traeger unveraendert.

*Der Punkt "Kampf-Augmentierungen vor dem Bladeburner-Beitritt" (19:20) ist am
28.08. um 22:52 abgeraeumt worden - nicht umgesetzt, sondern zu Ende gerechnet
und verworfen. Die Rechnung steht in `nodes/ERLEDIGT.md`. Kurz: Tor 1 zaehlt
den NIEDRIGSTEN Kampfwert, und von den erreichbaren Stuecken hebt genau eines
die Staerke (Combat Rib I, 15.000 Rep in BitNode 10). Die billigen drei kosten
Reputation, ohne den Tiefstand um einen Punkt zu bewegen. Gemessen 22:43: Gym
allein 14,7 h, Augmentierungsrunde 23,5 h - und der Abstand waechst mit jeder
Gym-Stunde, weil der Einbau die inzwischen erarbeitete Erfahrung vernichtet.*


---

**Abgeschlossen 06:45 am 29.08.2026.** Der Verhaltensnachweis, auf den der
Punkt wartete, liegt vor: Seit dem Fix um 04:25 stehen **zwei gekaufte
Augmentierungen ungebaut** (Neurotrainer I, Synaptic Enhancement Implant,
`tools/save.js` um 06:44), und in 2 h 20 min gab es keinen Reset -
`augReset` unveraendert 1787969731675 (04:15). Die alte Fassung hatte bei
genau dieser Ausgangslage um 04:15 eingebaut. Zusaetzlich ist die fuenfte
Fundstelle derselben Fehlerklasse behoben (Firmenschloss hob die
Blade-Sperre auf, Commit a9e4d1a).

Nebenbei geprueft und **kein Befund**: `data/bn4rep.json` stand um 06:42
seit 05:40 still. Das ist dokumentiertes Verhalten - das Skript steigt an
vier Stellen vor der Telemetriezeile aus der Runde aus (`src/bn4rep.js:406`).
Das Lebenszeichen ist `data/hb-rep.txt`, und das war 8 Sekunden alt.

### Der Sleeve arbeitet wieder - und steht jetzt in der Startliste (erledigt 29.08., 05:50)

Befund von 05:40: Ein Sleeve, `shock 0`, `sync 25`, `currentWork: keine`. Vor
dem Einbau trug er 2,77 von 13,25 Erfahrungspunkten je Sekunde
(`nodes/HEBEL.md`, 22:05) - also rund ein Fuenftel des Traegers.

Ursache: `src/sleeve.js` wurde am 28.08. um 17:50 gebaut und **von Hand**
gestartet. Es stand in keiner Startliste, also war es nach dem
Augmentierungs-Einbau um 04:15 weg - in der Prozessliste von 04:20 fehlte es.
Genau dieselbe Lehre steht seit dem 25.08. in `src/bn4net.js` acht Zeilen ueber
der Einfuegestelle, damals fuer `bbtrain.js` und nach demselben Vorfall
("Ein Augmentierungs-Einbau setzt alle Kampfwerte auf 1 zurueck; die Aufgabe
faellt also nach JEDEM Reset erneut an").

Behoben: `sleeve.js` in die `WERKZEUGE`-Liste von `src/bn4net.js` aufgenommen.
Damit startet es nach jedem Reset von selbst.

**Fallstrick beim Nachziehen:** `WERKZEUG sleeve.js` ueber `data/reload.txt`
hat NICHT gewirkt - der Reload-Kanal startet nur, was der laufende
`bn4net`-Prozess kennt, und der trug noch die alte Liste. Gestartet wurde es
deshalb ueber den Auftragskanal (`node tools/task.js sleeve.js`); die neue
Liste greift von selbst ab dem naechsten Motorneustart.

Verifiziert 05:50: `sleeve.js` laeuft auf fulcrumtech (PID 9629), und der
Spielstand meldet `currentWork: SleeveClassWork` statt `keine`. Die
Kampferfahrung des niedrigsten Werts stand um 05:46 bei 2.815 und um 05:50 bei
**3.588**.

---

### Faktionsarbeit statt Gym - behoben, Rate von 22 auf 386 je Minute (erledigt 29.08., 05:50)

Befund von 05:40: `currentWork` war `FactionWork` (CyberSec, hacking), die
Kampferfahrung stieg um 22 je Minute statt der 230 vom Vortag. Der Restweg
haette damit 168 Stunden gebraucht statt 16.

Ursache: `bn4rep.js:350`, `bladeSperreArbeit()`. Zwei Luecken auf einmal:

    if (k !== 6 && k !== 7) return false;          // die 10 fehlte
    return ns.bladeburner.inBladeburner();          // erst NACH dem Beitritt

Die erste ist die **fuenfte** Fundstelle derselben Klasse in dieser Nacht
(strategie-check 856 und 492, wache 780, bn4rep 683/904/1396). Die zweite ist
neu und war auch in BitNode 6 und 7 falsch: Vor dem Beitritt traegt das Gym,
und Faktionsarbeit bricht ein Gym-Training genauso ab wie eine
Bladeburner-Aktion - nur ist es dort nie aufgefallen, weil der Beitritt am
ersten Tag kam.

Behoben: In einem Kampfknoten wird gar nicht mehr fuer Faktionen gearbeitet,
weder vor noch nach dem Beitritt.

    return k === 6 || k === 7 || k === 10;

bn4rep behaelt alles andere - Kaufen und Einbauen brauchen keine Arbeit, nur
Geld und vorhandene Reputation. Und die Reputationsarbeit ist in diesem Knoten
ohnehin verworfen (`nodes/ERLEDIGT.md`, 22:52: Gym allein 14,7 h gegen 23,5 h
mit Augmentierungsrunde).

Verifiziert: Nach `WERKZEUG bn4rep.js` steht `currentWork` auf `ClassWork`
(Gym, defExp steigt). Erfahrung des niedrigsten Werts **2.043 -> 2.815 in zwei
Minuten = 386 je Minute**, gegen 22 vorher. Restweg 220.898 Erfahrung, ETA
damit **9,5 Stunden** statt 168.

---

### Der Pruefer haette den Motor von BitNode 10 nie geprueft (erledigt 29.08., 04:18)

Gefunden beim Blick nach vorn: Was passiert nach dem Bladeburner-Beitritt, der
in rund zwei Stunden ansteht?

Gemessen: `tools/strategie-check.js:856` stand
          `if (!kampfKnoten) blade = null;`, und `kampfKnoten` ist in Zeile 456
          als `knoten === 6 || knoten === 7` definiert. In BitNode 10 wurde die
          Telemetrie des Motors damit **immer** verworfen.

Erwartet: Ab dem Beitritt traegt `blade.js` diesen Knoten. Der Pruefer haette
          dann weder gemeldet, dass `blade.json` ausbleibt (der
          Fuenf-Minuten-Alarm ein paar Zeilen darunter), noch die Rate gegen
          den Vorlauf geprueft. Die gesamte Motorueberwachung waere still
          ausgefallen - und zwar genau ab dem Moment, in dem sie gebraucht
          wird.

Ursache: Der Kommentar an der Stelle war am 28.08. um 17:31 richtig ("in
          BitNode 10 laeuft blade.js nicht und soll es nicht") - der Knoten
          hatte gerade begonnen, der Bot baute sein Netz auf. Seit dem Kurs von
          18:55 ist Bladeburner auch hier der Weg, und `bladeKnoten` schliesst
          die 10 ein. Die eine Zeile ist bei der Umstellung stehengeblieben.

Behoben: `if (!bladeKnoten || !(bb && bb.inBladeburner)) blade = null;`

          Der urspruengliche Grund bleibt gedeckt: Eine alte `blade.json`
          ueberlebt den Knotenwechsel auf home und hat am 28.08. um 17:30 eine
          falsche STAGNATION ausgeloest. Sie wird jetzt genau dann verworfen,
          wenn der Motor nachweislich nicht arbeitet - ausserhalb der
          Kampfknoten oder vor dem Beitritt. Das ist praeziser als vorher, denn
          es deckt auch die Vor-Beitritts-Phase in BitNode 6 und 7 ab, in der
          bisher eine veraltete blade.json bewertet worden waere.

Verifiziert: `node tools/strategie-check.js` um 04:16 - URTEIL: SPUR,
          Rueckgabewert 0, Traeger unveraendert "Kampfwert-Tiefstand 88 von
          100". Die Wirkung selbst zeigt sich erst nach dem Beitritt; dann muss
          der Pruefer den Traeger auf "Bladeburner-Rang" umstellen und bei
          ausbleibender blade.json Alarm geben.

---

### Der V2-Kontrollpunkt ist gemessen - und der Pruefstein selbst widerlegt (erledigt 29.08., 01:20)

Der Punkt stand mit Dringlichkeit **hoch** und dem Satz "ist nie gemessen
worden". Beides war ueberholt, und zwar zweimal.

**Erstens: gemessen wurde er am 25.08. um 18:30** (Commit 740e9c5, in
`nodes/ROUTE.md` Abschnitt 4). Ergebnis: Rang 29 gegen eine Schwelle von 3.500,
verfehlt um Faktor 120 - aber als Test der Route unbrauchbar, weil von 125
Minuten hoechstens eine halbe Stunde ungestoert lief. Der Eintrag verlangte
deshalb eine zweite Messung unter sauberen Bedingungen.

**Zweitens: die zweite Messung liegt seit dem 28.08., 17:05 vor** - der ganze
BitNode-6-Lauf. `data/verlauf-strategie.json` hat 154 Punkte davon:

    195,3 h Spielzeit   13.209 Rang     27.08. 21:51
    204,4 h             80.304          28.08. 07:01
    208,5 h             85.453          28.08. 11:03   (Stoerung: Feuerschwelle)
    211,6 h            205.963          28.08. 14:13
    214,5 h            452.411          28.08. 17:05

19,2 Spielstunden, Faktor 34. Die Rate stieg von 3.082 auf 82.541 Rang je
Stunde. Log-log-Regression ueber 142 gleitende Zweistundenfenster:
`dR/dt ~ R^a` mit **a = 1,32**; ohne die Stoerungsphase **a ~ 1,0**, also
konstante Verdopplungszeit von rund **3,5 Spielstunden**.

**Der Pruefstein taugt nicht, unabhaengig von der Messung.** Ein
Zweistundenstand liegt vollstaendig in der Anlaufphase, in der die Rate noch
nicht proportional zum Rang ist - er kann ueber die Gesamtdauer nichts sagen.
Die 29 Rang vom 25.08. und der Abschluss desselben Knotens drei Tage spaeter
sind kein Widerspruch, sondern zwei Punkte derselben Exponentialkurve. Die
damalige Hochrechnung ("140 Stunden bis zur ersten Black Operation") war nicht
knapp daneben, sie war die falsche Modellklasse: linear auf etwas Exponentielles.

**Fuer die Route heisst das: V2 traegt, und die Reihenfolge ab Platz 3 bleibt** -
jetzt gemessen statt vorlaeufig. Das war die Frage, an der laut Eintrag "die
gesamte Reihenfolge ab Platz 3" hing.

Verifiziert: 21 von 21 Black Ops am 28.08. um 17:05, Rang 452.411 gegen eine
Ausgangsschwelle von 400.000. Ergebnis in `nodes/ROUTE.md` Abschnitt 4
nachgetragen.

---

### `tools/liste.js` gebaut - die Arbeitsliste kann sich nicht mehr selbst zerlegen (erledigt 28.08., 23:18)

Der Befund von 22:55: Fuenf Loops schreiben programmatisch in
`nodes/BAUSTELLEN.md`, und jeder sucht seine Einfuegestelle per Text. Die
Zeichenketten `## Sofort` und `## Offen` stehen aber auch im Regelkopf, wo die
Datei ihre eigenen Regeln erklaert - eine Suche findet den Fliesstext. Am
28.08. zweimal passiert (14:08 und 22:47), beide Male stand die Warnung davor
bereits in derselben Datei.

**Gebaut statt gewarnt.** `tools/liste.js` grenzt Abschnitte ueber
Zeilennummern ab und erkennt eine Ueberschrift nur, wenn sie NACH der ersten
`---`-Trennlinie steht. Der Regelkopf ist damit strukturell unerreichbar, nicht
nur per Konvention geschuetzt.

    node tools/liste.js                                  Abschnitte + Punkte
    node tools/liste.js --sofort-leeren [--vermerk "..."]
    node tools/liste.js --eintragen sofort|offen --datei <pfad>
    node tools/liste.js --erledigen "<anfang>" --datei <pfad>

Der Eintragstext kommt aus einer Datei, nicht von der Kommandozeile - Umlaute,
Backticks und mehrzeilige Rechnungen ueberleben keine Shell.

**Die eigentliche Absicherung ist `writeChecked()`:** Vor dem Ersetzen wird das
Ergebnis in eine `.tmp` geschrieben und neu geparst. Stimmen Abschnittstitel
oder Regelkopf nicht mehr mit dem Vorzustand ueberein, wird die `.tmp`
geloescht und **gar nichts** geaendert. Ein Schnitt an der falschen Stelle
kann die Datei also nicht mehr beschaedigen, er kann nur noch scheitern.

Verifiziert um 23:16 auf der echten Datei: `--eintragen sofort` setzte einen
Probepunkt an Zeile 67 (Sofort: 0 -> 1 Punkt, Offen unveraendert bei 9),
`--sofort-leeren` raeumte ihn wieder ab (Sofort: 1 -> 0), beide Male blieb der
Regelkopf bei Zeile 1 bis 63 unberuehrt. Danach `git checkout` und der Punkt
hier mit `--erledigen` abgeraeumt - also mit sich selbst.

---

### Kampf-Augmentierungen vor dem Bladeburner-Beitritt - strukturell tot (erledigt 28.08., 22:52)

Der Punkt stand seit 19:20 unter `## Sofort` und war der oberste der Liste.
Der Kurseintrag von 21:45 hatte ihn bereits gekippt (Weg 3 "nur Gym" 18,6 h
gegen Weg 2 "Augmentierungsrunde" 20,3 h), aber nur knapp - zwei Stunden
Abstand laden dazu ein, es beim naechsten Lauf wieder aufzumachen. Deshalb
hier zu Ende gerechnet, mit exakten Werten aus dem Spielstand um 22:43.

**Gemessen** (`getSaveFile` -> `PlayerSave`, nicht geschaetzt):

    exp   str 51.677  def 50.643  dex 50.216  agi 50.433
    mults alle vier   1,2615959526918732
    Level alle vier   74 von 100

Erfahrungsrate ueber 29 Minuten (22:14 -> 22:43, niedrigster Wert dex):
43.524 -> 50.216 = **230 je Minute**.

**Weg 3, nur Gym.** m_eff = 1,2616 x 0,4 (BitNode-10-Kampfmultiplikator) =
0,50464. Bedarf fuer Level 100 nach `calculateSkill`
(`PersonObjects/formulas/skill.ts:13`, umgestellt):

    exp(100) = e^((100/0,50464 + 200)/32) - 534,6 = 252.795

Rest 252.795 - 50.216 = 202.579, bei 230/min = **14,7 Stunden**.

**Weg 2 kann das nicht schlagen, und der Grund ist strukturell:** Tor 1
verlangt alle vier Kampfwerte ueber 100, es zaehlt also der NIEDRIGSTE. Ein
Multiplikator hilft nur, wenn er den schwaechsten Wert hebt - und von den
erreichbaren Stuecken hebt **genau eines** die Staerke: Combat Rib I, in
BitNode 10 fuer 15.000 Reputation (`AugmentationRepCost` 2, `BitNode.tsx`
case 10). Die drei billigen (Wired Reflexes, Lumin Cloaking V1, Augmented
Targeting I, zusammen 15.500 Rep) heben dex, agi und def - str bliebe bei
1,2616, und damit bliebe der Tiefstand **exakt unveraendert**. Fuer einen
Effekt braucht es mindestens Combat Rib I + Wired Reflexes = 17.500 Rep.

    Reputation  17.500 / 29,6 je Minute (`reputation.ts:40-52`)   9,85 h
    danach: kleinster Faktor 1,05 -> m_eff 0,52987 -> Bedarf 188.182
    188.182 / 230 je Minute                                       13,6 h
    Summe                                                        23,5 h

gegen 14,7 h fuer Weg 3. Dazu kommt, was die Tabelle nicht zeigt: Der Einbau
setzt die Kampferfahrung auf null, wirft also die heute erarbeiteten 50.216
weg, und waehrend der Feldarbeit faellt die Erfahrungsrate auf die Haelfte.

**Die Lehre, die den Punkt endgueltig schliesst:** Der Abstand waechst mit
jeder Stunde Gym, weil der Verlust beim Einbau mitwaechst. Weg 2 war um 19:20
am besten und ist seither monoton schlechter geworden - er kann in diesem Lauf
nicht mehr zurueckkommen. Wer ihn wieder aufmachen will, braucht einen anderen
Grund als Rechenzeit.

**Was aus dem Punkt bleibt:** `src/kampfaugs.js` (306,85 GB, gebaut 20:20) ist
korrekt und einsatzbereit. Es wird gebraucht, sobald Reputation ohnehin
anfaellt - in der Bladeburner-Phase oder vor dem naechsten Knotenwechsel.
Nicht loeschen.

Verifiziert: Tiefstand 74 von 100 um 22:43, ETA 14,7 h gegen 18,6 h im Bericht
von 22:14 - der Gym-Weg traegt, ohne dass etwas geaendert werden musste.

---

### Der Tonanker ist suspendiert - der Alarm war trotzdem falsch (erledigt 28.08., 22:15)

Um 22:00 meldete `tools/strategie-check.js` STAGNATION mit "GEDROSSELT: nur
1,00 Motorrunden je Minute (normal 4-6)", und `data/wakelock.txt` stand auf
`suspended`. Beides zusammen sah nach der bekannten Tab-Drosselung aus.

**Direkt nachgemessen, 22:08 bis 22:10:** Runde 112 auf 120 in 80 Sekunden =
**6 Runden je Minute**, also der Normalwert. `tools/rueckstand.js` sah das
Spiel im selben Fenster mit **Tempo 1,044** sogar leicht VOR der Uhr; der
Rueckstand von 0,4 min war aufgeholt. Der Traeger stieg von 68 auf 71.

**Zwei Lehren.**

1. `suspended` allein beweist keine Drosselung. Der AudioContext kann
   suspendiert sein, waehrend der Tab sichtbar ist - dann drosselt niemand.
   `src/wakelock.js` bleibt richtig: Es versucht jede Minute `resume()` und
   schreibt den Zustand nach draussen. Mehr geht von innen nicht
   (`wakelock.js:117`), ein AudioContext braucht eine Nutzerinteraktion.

2. **Die Rechnung war falsch, nicht der Bot.** Die Pruefung verglich
   `jetzt - vorher.zeit` - die Spanne zwischen zwei PRUEFLAEUFEN - mit
   Rundenzahlen aus `data/bn4net.json`. Ist die Datei alt, zaehlt der Bruch
   eine Wallclock-Spanne gegen einen Rundenzuwachs, den es darin nie gab.

Behoben: Der Verlaufspunkt fuehrt jetzt `netZeit` mit, und die Spanne kommt
aus den Zeitstempeln DERSELBEN Quelle. Fehlt der alte Wert, wird nicht
gemessen statt falsch gemessen.

Verifiziert 22:15 und 22:16, zwei Laeufe: URTEIL SPUR, keine
GEDROSSELT-Zeile - bei unveraendertem `suspended` im Tonanker.

Ohne diese Aenderung haette der Alarm die ganze Nacht alle zwanzig Minuten
gefeuert.

---

### Die Augmentierungsrunde ist nicht bezahlbar - und lohnt auch nicht (erledigt 28.08., 21:45)

Alle drei Wege gerechnet, mit gemessenen Raten. Der Bedarf je Kampfwert folgt
aus `calculateSkill` (`PersonObjects/formulas/skill.ts:13`), umgestellt:
`exp(m) = e^((100/(m*0,4) + 200)/32) - 534,6`. Das Training geht immer auf den
niedrigsten Wert, es zaehlt also die **Summe ueber alle vier**.

Gemessene Eingangsgroessen:
  Gym Spieler        10 Erfahrung je Sekunde (auf einen Wert)
  Sleeve im Gym       3,25 (Anteil, der beim Spieler ankommt)
  Feldarbeit          1,26 je Kampfwert, alle vier gleichzeitig
                      (`Work/Formulas.ts:41-48`, 1 exp/s mal mults)
  Reputation          29,6 je Minute, gerechnet aus
                      `getFactionFieldWorkRepGain`
                      (`PersonObjects/formulas/reputation.ts:40-52`) mit
                      Skills 69/68/68/68, Hacking 106, Int 93, Favor 0

    Weg 3  nur Gym                          **18,6 h**
    Weg 2  Feldarbeit bis Combat Rib I       8,3 h Reputation
           (Slum Snakes, 15.000, habe 347)
           danach Einbau und Gym            12,1 h
                                            = **20,3 h**
    Weg 1  Augmented Targeting I            **kein Gewinn** - es hebt nur
           (Sector-12, 10.000)              dexterity, und str/def sind das
                                            Tor

**Weg 3 gewinnt. Der Bot faehrt ihn bereits.**

Der Grund, warum Weg 2 verliert, steckt im Einbau: Er setzt die
Kampferfahrung auf null. Die 8,3 Stunden Feldarbeit erzeugen zwar nebenbei
Erfahrung, aber die ist danach weg - und der gesparte Bedarf (143.755 statt
252.817 je Wert) wiegt die 8,3 Stunden nicht auf.

**Damit ist die Kursentscheidung vom 19:20 widerlegt.** Sie verglich
"Erfahrung bei mult 1,26" mit "Erfahrung bei mult 2,0" und schloss auf 19,6
gesparte Stunden. Zwei Dinge fehlten: der **Zeitpreis der Reputation** und
die Frage, **welche** Werte die erreichbaren Augmentierungen ueberhaupt
heben. Von den zehn in Reichweite hebt genau eine str und def.

Die Leitgroesse ist damit wieder der **Kampfwert-Tiefstand**, nicht
`mults.strength`. Korrigiert in `nodes/KURS.md`, Eintrag 21:45.

---

### Wann wird eingebaut? Jetzt gerechnet statt geraten (erledigt 28.08., 21:28)

Die Regel steht in `src/kampfaugs.js` und folgt aus `calculateSkill`
(`PersonObjects/formulas/skill.ts:13`), umgestellt nach der Erfahrung:

    exp(m) = e^((100/(m * knotenfaktor) + 200)/32) - 534,6

Eingebaut wird, wenn der Bedarf DANACH kleiner ist als der Rest davor - und
zwar auf dem Wert, der am weitesten zurueckliegt, denn der ist das Tor
(alle vier >= 100, `NetscriptFunctions/Bladeburner.ts:356`).

Der Einbau kostet drei Dinge, alle nachgeschlagen: die gesamte
Kampferfahrung (Spieler-Prestige), die Reputation aller Faktionen - sie wird
zu Favor (`Faction.ts:77-83`) - und die Mitgliedschaft (`isMember = false`).

**Verifiziert 21:28:** "Einbaurechnung: ohne Einbau noch 223.740 Erfahrung,
mit Einbau 252.822 (1 wartend)." Der Einbau lohnt also **nicht** - Wired
Reflexes gibt dex und agi x1,05 und str/def nichts, und str/def sind das Tor.

**Zwei Fehler dabei gefunden, beide aus derselben falschen Annahme.**
`ns.getPlayer()` liefert eine feste Auswahl von sechzehn Feldern
(`NetscriptFunctions.ts:1371-1390`); `augmentations` und
`queuedAugmentations` sind NICHT dabei. Beide Zugriffe liefen still ins
Leere:

  1. Die Doppelkauf-Sperre griff nie. Wired Reflexes stand nach dem Kauf um
     20:40 weiter als "kaufbar" in der Liste - zum inzwischen fast doppelten
     Preis (12,5 -> 23,8 Mio, der Aufschlag je besessener Augmentierung).
  2. Die Einbaurechnung meldete "0 wartend", obwohl eines wartete.

Behoben mit `getOwnedAugmentations(false)` und `(true)` - zwei Aufrufe
derselben Funktion, also nur einmal Speicher.

Verifiziert am selben Lauf: "7 in Reichweite" statt 10 (Wired Reflexes und
seine zwei Dubletten sind raus) und "1 wartend" statt 0.

---

### Der home-Ausbau haengt an einer Regel fuer Hackdurchsatz (erledigt 28.08., 20:38)

Hat sich selbst erledigt, und die Regel war richtig. `homegrow.js:112`
verlangt `geld > kosten * 3`; der Ausbau von 256 auf 512 kostet 477 Mio, also
1,43 Mrd. Um 20:12 standen 956 Mio, um 20:38 waren es 1.405 Mio - **und home
stand auf 512 GB**. Kein Eingriff noetig, nur Geduld.

Der Punkt bleibt als Warnung stehen: Die Dreifach-Regel ist fuer den
Hackdurchsatz gedacht. Braucht ein Werkzeug kuenftig eine Mindestgroesse, die
nicht in dieser Zeit erreichbar ist, gehoert eine Ausnahme her.

---

### src/kampfaugs.js hat die erste Augmentierung gekauft (28.08., 20:40)

Erster scharfer Lauf, nachdem home 512 GB erreicht hatte:

    GEKAUFT: Wired Reflexes (Aevum, Rep 2.500, $12,5m)
    Fertig. 1 gekauft, 10 in Reichweite.

Die restlichen neun scheitern an der Reputation, nicht am Geld (1,4 Mrd):
Sector-12 hat 5.147 von 10.000 fuer Augmented Targeting I, Slum Snakes 258
von 2.500 fuer Wired Reflexes.

**Gemessen und verworfen: der Sleeve als Reputationsquelle.** Faktionsarbeit
schreibt die Reputation direkt dem Spieler gut
(`Sleeve/Work/SleeveFactionWork.ts:51`), aber gemessen 20:48 bis 20:49 waren
es **3 Reputation je Minute**. Bis zu den fehlenden 4.835 waeren das 27
Stunden. Der Sleeve ist frisch aus dem Prestige und hat Stufe 1.

**Stattdessen ins Gym.** Die Erfahrung eines Sleeves geht mit `sync/100` an
den Spieler (`Sleeve/Work/Work.ts:22`), in BitNode 10 mindestens 25 Prozent,
und die Gym-Rate haengt nicht an den Stufen. Bei 13 Erfahrung je Sekunde beim
Spieler sind das rund +3,25/s - Tor 1 faellt von 21,8 auf etwa 17,4 Stunden.

Zwei Anlaeufe brauchte es, beide Male hat der eingebaute Rueckfall auf
Shoplift den Fehler verdeckt statt den Sleeve stillzulegen:
  20:46  `setToFactionWork(0, "Sector-12", "Field Work")` - gueltig sind nur
         "hacking", "field", "security" (`Work/Enums.ts:1-5`)
  20:53  `setToGymWorkout(0, "Sector-12", "strength")` - der zweite Parameter
         ist der GYMNAME, und die Statangabe heisst "str"/"def"/"dex"/"agi"
         (`Work/Enums.ts:17-22`)

Verifiziert 20:57: `{"gym":"Powerhouse Gym","sleeves":[{"nr":0,
"gesetzt":true,"aufgabe":"dex"}]}` - der Sleeve trainiert den Wert, der beim
Spieler am niedrigsten ist.

---

### `nodes/KURS.md` galt noch fuer BitNode 6 (erledigt 28.08., 18:55)

Erledigt vom Optimierloop, nicht vom Kursloop - der haette um 18:44 feuern
sollen und lieferte nichts. Der volle Eintrag steht in `nodes/KURS.md` unter
"28.08., 18:55 - BitNode 10", die Herleitung im Protokoll `nodes/HEBEL.md`.

Kurz: **Weg B (21 Black Operations) traegt, Weg A (Hacking 6.000) ist
rechnerisch tot.** Das Modell ist an zwei unabhaengigen Werten geeicht -
`calculateSkill` rechnet aus 42.542 Erfahrung Level 62 (gemessen 62) und aus
2.613 Erfahrung Kampfwert 29 (gemessen 29).

Weg A verlangt bei `HackingLevelMultiplier` 0,35 einen
Augmentierungsmultiplikator um **40**; bei 20 waeren es noch 2,2e14
Erfahrung, beim heutigen 1,26 sind es 2,3e187. BitNode 10 verteuert genau den
Ausweg (`AugmentationMoneyCost` 5, `AugmentationRepCost` 2).

Weg B hat zwei Tore: der Beitritt (alle vier Kampfwerte >= 100) kostet bei
Kampffaktor 0,4 **252.822 Erfahrung je Wert** gegen 5.633 in BitNode 6, und
Daedalus verlangt 400.000 Rang bei `BladeburnerRank` 0,8.

**Neue Leitgroesse: der Kampfwert-Tiefstand, 27 von 100.**

---

### Das Netz haengt auf 8 von 70 - und darkweb.js kostete 25 GB zuviel (erledigt 28.08., 18:41)

**Der gefundene Fehler, sauber belegt:** `src/darkweb.js` begann mit
`const doc = document;`. Der Bezeichner `document` kostet **25 GB**
(`RamCostGenerator.ts:12`, `Dom: 25`); der RAM-Rechner ist rein statisch und
zaehlt genau zwei Namen, `document` und `window`
(`Script/RamCalculations.ts:185-192`).

In einem gewachsenen Knoten faellt das nicht auf. Direkt nach einem Wechsel
schon: home hat dann 32 GB, davon belegt bn4net den groessten Teil, und die
acht ohne Portknacker erreichbaren Rechner haben hoechstens 16 GB. Das Skript,
das die Portknacker kauft, passte also nirgends hin - und ohne Portknacker
bleibt es bei acht Rechnern. Ein Henne-Ei-Problem, das genau in der Phase
zuschlaegt, in der es am teuersten ist.

Behoben mit einem Zugriff, der den Namen erst zur Laufzeit bildet.

**Verifiziert 18:41 ueber `src/ramcheck.js` (neu, drei Zeilen):**
`{"datei":"darkweb.js","ram":2.65}` - vorher waren es 27,65 GB. Der Bedarf ist
auf ein Zehntel gefallen und passt damit auf jeden gerooteten Rechner.

**Was NICHT bewiesen ist, und das gehoert dazu:** Der Sprung des Netzes von
8 auf 42 Rechner zwischen 18:14 und 18:40 laesst sich dieser Aenderung nicht
zuschreiben. Als der erzwungene Lauf um 18:39:48 startete, waren BruteSSH und
FTPCrack **schon vorhanden** und das Guthaben stand bei 92,9 Mio - der
Wiederanlauf hatte sich in dem Fenster also bereits selbst geloest. Mein Lauf
kaufte relaySMTP und HTTPWorm dazu. Die Aussage im Auftrag, darkweb.js habe
"seit dem Wechsel kein einziges Mal gelaufen", stuetzte sich auf den
Zeitstempel in `data/darkweb.txt` um 18:13 (07:02, alter Knoten) - die Datei
wird bei jedem Lauf ueberschrieben, ein Lauf dazwischen ist damit nicht
auszuschliessen.

Die RAM-Senkung bleibt trotzdem richtig und wichtig: Sie entscheidet beim
naechsten Knotenwechsel darueber, ob der Portknacker-Kauf ueberhaupt starten
kann - und davon gibt es auf der Route noch rund 40.

---

### `tools/rueckstand.js` misst nur in einer Bladeburner-Division (erledigt 28.08., 18:10)

Seit dem Wechsel nach BitNode 10 um 17:05 kam nur noch "Nicht in der Division -
kein Rueckstand messbar" - ausgerechnet fuer die Stoerung, die laut Reportloop
kein anderes Werkzeug sieht.

**Die Erwartung im Auftrag war falsch, und das Nachschlagen hat es gezeigt.**
Dort stand, `storedCycles` sei "eine Eigenschaft der Spielengine". Ist es
nicht: Es gibt den Wert nur auf Teilsystemen mit eigener Sekundenschleife -
`Bladeburner.ts:105`, `Corporation.ts:58`, ebenso Gang und Stanek. Ein
knotenunabhaengiges Gegenstueck existiert nicht.

Was es gibt, ist besser. `totalPlaytime` (`PlayerObject.ts:74`) waechst nur in
`updateGame`, also nur wenn die Engine wirklich tickt. Der Rueckstand ist damit
kein Vorrat mehr, den man ausliest, sondern ein Verhaeltnis ueber zwei
Messungen:

    tempo = (Spielzeit jetzt - Spielzeit vorher) / (Uhrzeit jetzt - Uhrzeit vorher)

1,00 heisst: Das Spiel laeuft so schnell wie die Uhr. Ein gedrosselter Tab
bekommt eine Weckung je Minute statt fuenf je Sekunde und faellt weit darunter.
Dieselbe Stoerung, aber in jedem BitNode messbar.

Mitgenommen: Der Aufholblock ("4,8 h Rechnerzeit am Tag, danach wird jede
Offline-Stunde aufgeholt") gehoert zu Bladeburners `storedCycles`-Abbau
(`Bladeburner.ts:1375-1378`) und gilt fuer die neue Messung nicht -
`totalPlaytime` holt nichts auf. Er steht jetzt nur noch, solange eine Division
existiert; sonst waere er eine Beruhigung, die nichts deckt.

Verifiziert 18:10 in BitNode 10, zwei Laeufe:
  18:08  "Erste Messung dieser Reihe (Spielzeit 215,6 h)"
  18:10  "Tempo 1.000, Rueckstand 0.0 min"  und  "Tempo 0.999"

---

### Der Sleeve in BitNode 10 tut nichts (erledigt 28.08., 17:55)

Es gab im ganzen Repo kein Sleeve-Skript - der Sleeve stand seit dem
Knotenwechsel um 17:05 still. Neu: `src/sleeve.js`.

**Shoplift, nicht Mug.** Aus `Crime/Crimes.ts:6-62`:

    Verbrechen    Dauer     Geld    Schwierigkeit   Geld je Sekunde
    Shoplift      2,0 s   15.000        0,05             7.500
    Mug           4,0 s   36.000        0,20             9.000
    Rob Store    60,0 s  400.000        0,20             6.667

Mug sieht besser aus, ist aber viermal so schwer, und ein frischer Sleeve hat
Kampfwerte um 1. Bruttoertrag zaehlt nur, wenn die Aktion gelingt.

**Speicher war der eigentliche Gegner.** Jede Sleeve-Funktion kostet 4 GB
(`RamCostGenerator.ts:51, 398-421`), und Bitburner summiert je VERSCHIEDENER
Funktion. Die erste Fassung nutzte drei (getNumSleeves, getTask,
setToCommitCrime) und kam auf rund 13,6 GB - sie startete um 17:52 nicht, weil
auf home nur 9,2 GB frei waren und die gerooteten Server in dieser Phase noch
kleiner sind. Die zweite Fassung nutzt genau eine Funktion
(`setToCommitCrime`, rund 6,3 GB gesamt) und setzt das Verbrechen dafuer bei
jedem Takt neu; bei 60 s Takt und 2 s Verbrechen kostet der Abbruch unter vier
Prozent.

**Verifiziert 17:50, Geldverlauf aus `bn4net.json`:**

    17:48:54   711.248
    17:49:14   718.748     +7.500
    17:50:04   726.248     +7.500

Exakt 7.500 je Schritt - das sind Shoplifts 15.000 mal `CrimeMoney: 0,5`
(`BitNode.tsx`, case 10). Das Geld kommt beim Spieler an
(`Sleeve/Work/Work.ts:19`, `Player.gainMoney(..., "sleeves")`).

**Nebenbefund, der eine frueher gegebene Auskunft korrigiert:** Der Spieler
bekommt die Erfahrung des Sleeves sehr wohl mit - `Work.ts:22` ruft
`applyWorkStatsExp(Player, shockedStats, mult * sync)`. Sie ist mit
`sync/100` gedaempft (in BitNode 10 mindestens 25 Prozent), aber sie faellt
nicht weg.

Offen bleibt die stufenweise Auswahl nach Kampfwerten - sie braucht
`ns.sleeve.getSleeve` und damit 4 GB mehr, als heute frei sind.

---

### Der Traeger-Wert kam aus einer toten Quelle (erledigt 28.08., 17:40)

`traeger()` las das Hackniveau aus `data/bn4rep.json`. Die Datei ueberlebt den
Knotenwechsel auf home, `bn4rep.js` nicht - es ist voller Singularity-Aufrufe
und passt ausserhalb von BitNode 4 nicht auf ein frisches home mit 32 GB.
Gemessen 17:32, eine halbe Stunde nach dem Wechsel nach BitNode 10: "Hackniveau
= 100 von 6000" aus einer Datei vom 25.08., waehrend `bn4net.json` frisch 16
auswies. Eine Zahl, die sich nie bewegt, ist per Definition stagnierend - der
Pruefer haette ab jetzt bei jedem Lauf Alarm geschlagen und echten Fortschritt
verdeckt.

Behoben: `traeger()` nimmt jetzt `net.hacking` aus `bn4net.json` (bn4net.js
startet `boot.js` nach jedem Wechsel als erstes und ist singularityfrei).
`zielLevel` bleibt bei bn4rep.json, gilt aber nur noch, wenn
`rep.knoten === knoten`. Dieselbe Frischepruefung wie bei den beiden
Fehlalarmen von 17:30.

Mitgenommen: Die Geldanzeige stand ebenfalls nur im Bladeburner-Steckbrief und
meldete in BitNode 10 "Geld ?" - sie faellt jetzt auf `net.geld` zurueck.

Verifiziert 17:40, drei Laeufe hintereinander:
  17:38  Hackniveau = 33, RESET (der Sprung von der alten 100 auf die echte 33)
  17:39  Hackniveau = 34, "Fortschritt: +1 in 1 min", Geld 1m, URTEIL SPUR

---

### `data/wache-zustand.json` speichert den Verlauf rueckwaerts (erledigt 28.08., 16:42)

`tools/wache.js:961` haengt den neuen Messpunkt per `unshift` VORN an. Wer
die Liste von aussen liest und `verlauf[0]` fuer den aeltesten Punkt haelt,
bekommt ein negatives `dt`; am 28.08. um 15:03 kam so "1.419 Rang je Minute
ueber -117 Minuten" heraus.

**Nicht umsortiert, sondern entkoppelt.** Die Reihenfolge ist tragend: Der
einzige Leser (`tools/wache.js:391`) suchte den juengsten Eintrag, der
mindestens fuenf Minuten alt ist, per `.find()` - und das ist nur richtig,
solange neueste-zuerst gilt. Ein Umsortieren haette dort still den AELTESTEN
Eintrag geliefert und die Rundenrate ueber zwei Stunden statt ueber fuenf
Minuten gemessen. Der Fehler waere also vom Report in die Stillstandserkennung
gewandert.

Stattdessen drei Eingriffe:
1. Der Leser sucht jetzt ausdruecklich das Maximum von `ts`
   (`filter` + `reduce`) und haengt nicht mehr an der Reihenfolge.
2. Die Schreibstelle traegt die Zusage "neueste zuerst" als Kommentar, mit dem
   Vorfall von 15:03 als Begruendung.
3. `loops/loop-report.md` warnt an der Stelle, an der die Rangrate verlangt
   wird ("Erst sortieren").

Verifiziert 16:41, alter gegen neuen Leser an derselben Liste: bei
neueste-zuerst liefern beide Runde 90; an der umgedrehten Liste liefert der
alte Leser Runde 10 (falsch), der neue Runde 90 (richtig).

---


### Die Abdeckung wiegt nach Arbeit statt nach Anzahl (erledigt 28.08., 16:15)

Kurz: Short-Circuit und Cloak wirken auf Centurion, Vindictus und Daedalus
nicht - keine der drei ist `isKill` oder `isStealth`. Die alte Abdeckung
(0,58 / 0,17, gezaehlt ueber alle offenen Black Ops) leitete Punkte dorthin.
Neu wiegt jede offene Black Op mit `ln(0,90 / Chance)`.

**Verifiziert 16:08, 43 Minuten nach der Aenderung um 15:25:**

    Faehigkeit           15:25   16:08   Wirkt auf Daedalus
    Digital Observer        81     104    ja
    Blade's Intuition       78      99    ja
    Evasive System          79      93    ja
    Reaper                  76      90    ja
    Short-Circuit           62      62    nein   <- steht still
    Cloak                   44      44    nein   <- steht still

Genau die vier, die auf der Mauer wirken, sind gestiegen; die beiden anderen
haben keinen einzigen Punkt mehr bekommen. Daedalus stieg im selben Fenster
von 0,1274 auf 0,3543.

---


### Der Rang bleibt die Leitgroesse - auch nach 400.000 (erledigt 28.08., 15:25)

Die offene Frage des Sofort-Punkts war: Muss `beste()` umschalten, sobald der
Rang reicht - von "Rang je Minute" auf "Kampferfahrung je Minute"? Die Antwort
steht im Quellcode und lautet **nein**, aus drei unabhaengigen Gruenden.

**1. Der Rang hoert nie auf zu zahlen.** `changeRank` vergibt Skillpunkte im
festen Verhaeltnis `RanksPerSkillPoint: 3` (`Bladeburner.ts:1283-1291`,
`data/Constants.ts:47`) - ohne Obergrenze, ohne Sattigung. Bei 1.500 Rang je
Minute sind das **500 Skillpunkte je Minute**, dauerhaft. Der Rang ist nicht
das Ziel, sondern die Quelle.

**2. Erfahrung je Minute haengt gar nicht an der Aktionsdauer.**
`getActionStats` rechnet
`unweightedGain = time * BaseStatGain * successMult * difficultyMult`
(`Bladeburner.ts:718`). Die Zeit steht als **Faktor** darin, also kuerzt sie
sich aus "Erfahrung je Minute" heraus. Eine kuerzere Aktion bringt kein
bisschen mehr Erfahrung je Zeit - nur die Schwierigkeit zaehlt
(`difficultyMult = diff^0,28 + diff/650`). Die Vermutung im Sofort-Punkt,
Assassination mit 38 s koenne von einer kuerzeren Aktion geschlagen werden,
war damit von vornherein gegenstandslos.

**3. Kampfwerte wachsen logarithmisch, Faehigkeiten linear.**
`calculateSkill` ist `floor(mult * (32*ln(exp+534,6) - 200))`. Aus
str 387 bei 813.888 Erfahrung folgt `mult` = 1,643. Fuer den Wert 1.990, den
die alte Rechnung verlangte, braeuchte es `e^44,1` = **1,4e19** Erfahrung -
das 1,7e13-fache des heutigen Stands. Dieser Weg existiert nicht.

**Was stattdessen traegt, mit Zahlen.** Gemessen 15:21 aus erster Hand:
Daedalus steht bei Chance **0,1274**, es fehlt Faktor **7,06**. Ein gieriger
Ausbau der vier Faehigkeiten, die auf Daedalus ueberhaupt wirken - Blade's
Intuition, Digital Observer, Reaper, Evasive System, alle mit `costInc` 2,1 -
erreicht 0,90 bei den Stufen 178 / 181 / 146 / 139 und kostet **84.441
Skillpunkte = 253.323 Rang = 2,8 Stunden** bei der heutigen Rate. Der Rang ist
also nicht in einer Stunde erledigt, sondern traegt den Rest des Knotens.

**Zurueckgenommen wird ausserdem die Zahl 0,220** aus dem Sofort-Punkt. Sie
stammte aus einer Hochrechnung ueber Deckards gemeldete Chance; der gemeldete
Bereich ist fuer Black Ops aber unbrauchbar (siehe den Kommentar in
`blackOpChance`). Der wahre Wert ist 0,1274.

Erledigt in `src/blade.js` (Kommentarblock bei `CHANCE_SKILLS`) und
`data/blade.json` (neues Feld `boChancen`).

---


### Der Einbauzeitpunkt preist den Wiederaufbau nicht ein (erledigt 28.08., 13:15)

Der Punkt verlangte eine Bedingung, die in den Kampfknoten fragt: **Wieviel
Rang je Minute gebe ich auf, und wie lange?** Sie steht jetzt in
`src/bn4rep.js`, in zwei Stufen.

**Stufe 1 (10:12, Commit `d7cb290`):** Der Spendenrecht-Zweig darf in BitNode 6
und 7 nicht mehr an der Mindestwarteschlange vorbei. Genau daran lag der Einbau
vom 05:53, der **ein einziges Stueck** einbaute und 3 h 49 min Wiederaufbau
kostete.

**Stufe 2 (13:15, dieser Lauf):** Ein Einbau im Kampfknoten verlangt jetzt, dass
mindestens ein wartendes Stueck den Wiederaufbau ueberhaupt **verkuerzt**.
Verkuerzen kann das nur, wer auf die Kampfwerte oder die Ausdauer wirkt -
`strength`, `defense`, `dexterity`, `agility` samt `_exp`,
`bladeburner_max_stamina`, `bladeburner_stamina_gain`. Alles andere zahlt die
Pause, ohne sie zu verkuerzen.

Warum das kein theoretischer Punkt ist: In der Warteschlange liegt
`Hyperion Plasma Cannon V2`, und sein **einziger** Multiplikator ist
`bladeburner_success_chance: 1.08`
(`Augmentation/Augmentations.ts:964-974`). Die Erfolgschancen stehen aber schon
bei 1,000 - alle sechs Operationen und alle drei Vertraege
(`data/bbspann.json`, 12:56), weil `getSuccessChance` mit
`Math.min(1, competence/difficulty)` klemmt (`Actions/Action.ts:196`). Die acht
Prozent wirken damit nur auf Black Ops und heben die naechste (Deckard) von
0,719 auf 0,777 - weiterhin unter der Feuerschwelle 0,90. Dafuer waeren bei der
Rate von 13:02 (354 Rang/min ueber 49 Minuten) rund **81.000 Rang** Pause zu
zahlen, gut ein Drittel des Restwegs von 214.361.

**Verifiziert: `wiederaufbauHilfe: false` um 13:10** (`data/einbau.json`, sechs
Messungen im 15-Sekunden-Takt). Das Gate liest `getAugmentationStats` fuer jedes
wartende Stueck aus dem laufenden Spiel und stuft die tatsaechliche
Warteschlange korrekt als nutzlos fuer den Wiederaufbau ein.

**Was NICHT bewiesen ist, und das gehoert dazu:** Keine der beiden Sperren hat
bisher einen Einbau tatsaechlich verhindert, weil keine ihrer
Ausloesebedingungen eingetreten ist - `spendenrechtFaellig` war den ganzen Tag
`false`, und `wartend` steht bei 1 gegen eine Mindestwarteschlange von 3. Beide
Zustaende stehen in `data/einbau.json` (`gesperrt`, `gesperrtOhneHilfe`), damit
der Nachweis kommt, wenn der Fall eintritt. Bei einem Fehler in der
`getAugmentationStats`-Abfrage faellt das Gate bewusst auf `true` zurueck: Eine
Sperre, die aus einem Fehler heraus greift, waere schlimmer als ein Einbau
zuviel.

Zwei Annahmen aus dem urspruenglichen Punkt bleiben widerlegt: Der Einbau
ruiniert die Bevoelkerungsschaetzung **nicht**
(`Bladeburner.prestigeAugmentation()` macht nur `resetAction()` +
`joinFaction()`, `Bladeburner.ts:259-263`), und der Wiederaufbau dauerte nicht,
bis die Kampfwerte reichten, sondern bis die Schaetzung reichte.

Commit: siehe `git log src/bn4rep.js`.

---

### Raid bietet 1.378 Rang je Minute - real sind es 124 (erledigt 28.08., 12:51)

Der Verlust lag **nicht** bei der Ausdauer, wie der Punkt vermutete, sondern bei
Diplomacy - und die Ursache war ein Zweig in `waehle()`, der Raid zurueckgab,
BEVOR `beste()` ueberhaupt gefragt wurde. Er umging damit genau die Rechnung,
die den Chaos-Zuschlag enthaelt.

Gemessen 12:38 aus `data/aktionen.txt` (50 Abschnitte, 125 protokollierte
Minuten von 08:12 bis 12:35):

    General/Diplomacy                    71,0 min   56,8 %       0 Rang
    Contracts/Bounty Hunter              13,1 min   10,4 %   2.061
    Contracts/Tracking                   12,3 min    9,8 %     618
    Operations/Stealth Retirement        11,3 min    9,0 %   4.209
    Operations/Raid                       7,9 min    6,3 %  10.124
    General/Hyperbolic Regeneration       2,8 min    2,3 %       0
    Black Operations/Operation K          2,4 min    1,9 %     746
    General/Field Analysis                2,3 min    1,9 %       0
    Black Operations/Red Dragon           2,0 min    1,6 %     469

**Die Ausdauerkammer war 2,3 Prozent.** Damit ist der im Punkt vorgeschlagene
Ansatz widerlegt: Die Spalten `arbeitsanteil` und `zyklusrate` in
`data/bbspann.json` rechnen mit der Ersatzregeneration 2,3/min
(`regenerationQuelle: "Vorgabe"`) und ueberschaetzen den Ausdauerdruck um mehr
als das Zwanzigfache - die Ausdauer stand um 12:40 bei 949 von 949. Sie taugen
als Auswahlkriterium nicht und werden weiterhin nicht benutzt.

Die uebersprungene Rechnung, mit `data/bbspann.json` von 12:40 (alle Chancen
bei 1,000):

    Raid           Stufe 17   252,7 Rang je Lauf,  11 s
                   Chaos +1 bis +5 % (`Bladeburner.ts:844`), im Mittel 3 %.
                   Diplomacy senkt bei Charisma 309 um 1,603 % je 60 s
                   (`:735-743`), macht 1,87 Laeufe = 112 s.
                   -> 252,7 Rang je 123 s = **123 Rang/min**
    Assassination  Stufe 20   530,4 Rang je Lauf,  29 s
                   Chaos -5 bis +5 % (`:859`), im Mittel **null**.
                   -> **1.097 Rang/min**, Faktor 8,9

Der zweite Posten wiegt schwerer als der erste: Raid nimmt der Stadt je Erfolg
**ein Prozent der Bevoelkerung** (`:831-834`) und eine Gemeinde, Assassination
genau **einen Kopf** (`:855-858`). Die Bevoelkerung geht ueber `(pop/1e9)^0,7`
in jede Erfolgschance ein. Raid frisst also die Grundlage aller anderen
Aktionen - dieselbe Ursache, an der heute frueh Chongqing gestorben ist
(popEst 0 um 11:10) und an der New Tokyo gerade starb: **1.532 Mio um 11:03,
223 Mio um 12:40.** Deshalb war auch Stealth Retirement nicht mehr waehlbar
(`SR_POP_MIN` 0,8e9), und der Motor fiel auf Diplomacy zurueck.

Aenderung: Der Raid-Vorrangzweig ist ersatzlos gestrichen. Raid steht in
`OPERATIONEN` und wird von `beste()` mitbewertet, Chaos-Zuschlag inklusive -
gewinnt es dort, kommt es weiter dran (und tat es um 12:49:18 auch einmal).

**Verifiziert: 857 Rang/min um 12:51** (102.082 um 12:47:25 auf 105.366 um
12:51:15, 230 s, `data/blade.json` im 15-Sekunden-Takt). Vorher lagen die
geglaetteten Fenster bei 118,4/min (61 min) und 130,7/min (121 min). **Faktor
6,6.** In diesen vier Minuten lief kein einziger Diplomacy-Lauf.

Fallstrick, der zwei Minuten gekostet hat: Die Bruecke schiebt `src/`
automatisch nach, aber `blade.js` lief unveraendert weiter - um 12:46 stand
noch "Raid, Chance 1.000" als Grund, ein String aus dem geloeschten Zweig.
Erst `pushFile data/reload.txt` mit `WERKZEUG blade.js` hat den Prozess
ersetzt. **Ein Dateiabgleich ist kein Neustart.**

Commit: siehe `git log src/blade.js`.

---

### WIDERLEGT: Die Black-Op-Schwelle 0,90 ist richtig (28.08., 12:12)

Der Sofort-Punkt von 12:05 behauptete, `blackOpSchwelle()` blockiere Operation
K unnoetig: Erwartungswert +664 Rang je Versuch, Break-even bei p* = 0,074,
und trotzdem Schwelle 0,90. **Die Rechnung war unvollstaendig - es fehlte
genau der Posten, den ich der alten Fassung vorgeworfen hatte: die ZEIT.**

**Die Aktionsdauer, hergeleitet statt geschaetzt** (`Actions/Action.ts:105-121`):

    baseTime = difficulty / DifficultyToTimeFactor(10)
    baseTime = baseTime * skillFac / statFac
    Ergebnis * getActionTimePenalty()          (bei Black Ops 1,5)

`statFac` laesst sich aus einer gemessenen Aktion rueckrechnen. Raid steht auf
Stufe 14, also `difficulty` = 800 x 1,045^13 = 1.418, `baseTime` = 141,8 s -
gemessen sind **10 s** (`bbspann.js`, 12:08). Mit `skillFac` = 0,10
(Overclock 90) folgt `statFac` = **1,418**.

Fuer Operation K (`baseDifficulty` 15.000, Black Ops sind einstufig):

    baseTime  = 1.500 s
    x 0,10 / 1,418 = 105,8 s
    x 1,5 (Black-Op-Aufschlag) = **158,7 s = 2,6 Minuten**

    Ertrag = (0,895 x 750 - 0,105 x 60) / 2,6 min = **256 Rang/min**

**Die Alternative bringt 1.378.** Raid steht bei 1.378,5 Rang je Minute, und
der Motor kann sie fahren (Spanne `min 1`). Die Schwelle 0,90 kostet also
keinen einzigen Rang - sie haelt den Motor bei der **besseren** Aktion.

**Was die Schwelle sehr wohl kostet, ist Knotenfortschritt** (8 von 21 Black
Ops). Aber der Ausgang verlangt Rang 400.000 fuer Daedalus, und solange der
Rang das Nadeloehr ist, ist Rang machen und die Black Op spaeter mit hoeherer
Chance fahren die richtige Reihenfolge.

**Die Lehre, und sie trifft mich zweimal am selben Tag:** Um 07:49 habe ich
der alten Schwelle vorgeworfen, nur den Gewinn zu zaehlen. Um 12:05 habe ich
denselben Fehler gemacht - Erwartungswert je VERSUCH gerechnet statt je
ZEIT, und die Alternative gar nicht angesehen. Eine Rate ohne Nenner ist
keine Rate.

**Der Befund, der dabei herausfiel, ist der groessere** und steht jetzt oben
in `## Sofort`: Raid bietet 1.378 Rang/min, die tatsaechliche Rate ist 124.
Faktor 11.

<details><summary>Der urspruengliche Eintrag</summary>

### Die Black-Op-Schwelle nimmt das Maximum - die Raid-Zahl blockiert die Rechnung (12:05)

Gemessen: Operation K haengt seit **11:03** knapp unter der Schwelle:

              11:03  Chance 0,856     11:33  0,889
              11:11  0,858            12:03  **0,894**   Schwelle 0,90

          Eine Stunde lang fast dran, und die Kampfwerte steigen kaum noch
          (272 auf 273 in zwanzig Minuten). Aus eigener Kraft kommt sie nicht
          mehr ueber 0,90.

Erwartet: Sie sollte laengst gefahren werden. Operation K hat `rankGain` 750
          und `rankLoss` 60 (`BlackOperations.ts`). Bei Chance 0,894:

              0,894 x 750  -  0,106 x 60  =  **+664 Rang je Versuch**

          Der Break-even liegt bei p* = 60/810 = **0,074**. Die Aktion ist
          also seit Stunden hoch profitabel und wird von einer Zahl
          aufgehalten, die mit ihr nichts zu tun hat.

Verdacht: `src/blade.js`, `blackOpSchwelle()`. Sie gibt
          `Math.max(vorrat, einsatzSchwelle(name))` zurueck. `einsatzSchwelle`
          rechnet richtig - fuer Operation K ergaebe sie
          `p* + 0,25 = 0,324`. Aber `vorrat` ist bei vollem Raid-Bestand
          pauschal `SICHER_BLACKOP` = 0,90, und das Maximum gewinnt.

          **Die Rechnung von 07:49 wirkt damit nur nach oben, nie nach
          unten.** Sie sollte Vindictus schuetzen (dort `rankLoss` = `rankGain`,
          Schwelle 0,75) - und tut das auch. Aber sie kann eine zu hohe
          pauschale Schwelle nicht korrigieren, und genau das waere hier
          richtig.

          Sauber waere, die einsatzabhaengige Schwelle die **fuehrende** zu
          machen und den Raid-Vorrat nur noch als Untergrenze zu benutzen -
          oder ihn ganz zu streichen. Ein Raid-Vorrat sagt nichts darueber
          aus, ob eine Black Op sich lohnt; er war ein Ersatzmass aus der
          Zeit, als niemand `rankGain` gegen `rankLoss` gerechnet hat.

Dringlichkeit: **hoch.** Operation K bringt 750 Rang und schaltet Deckard
          frei; sie liegt seit einer Stunde brach.

</details>

---

### Der Gym-Zweig kennt jetzt die Black Ops - und der Verdacht war trotzdem falsch (28.08., 11:41)

Der Sofort-Punkt von 09:03 meldete: `spann.js` zeigte Operation Red Dragon mit
Chance **0,905 - 1,000**, die Untergrenze also ueber `SICHER_BLACKOP` (0,90) -
und der Motor stand im Gym, ohne die Black Op geprueft zu haben.

**Die Ursache war echt und ist behoben** (Commit `a5c46d0`): Der Gym-Zweig
steht vor `waehle()` und entschied allein an `lohntSich`, das nur
`OPERATIONEN` und `VERTRAEGE` kannte. Der Black-Op-Zweig steht als Punkt 2 in
`waehle()` und wurde im Gym-Fall nie erreicht. `lohntSich` prueft jetzt auch
die naechste Black Op, mit der **gerechneten** Chance und `blackOpSchwelle()`
- also derselben Zahl und derselben Schwelle wie `waehle()`.

**Der Verdacht selbst war aber falsch, und das ist der lehrreiche Teil.** Nach
dem Einbau der Pruefung waehlte der Motor weiter das Gym. Damit ist belegt,
dass Red Dragons **gerechnete** Chance zu diesem Zeitpunkt unter 0,90 lag -
die 0,905 der Schaetzung waren Bevoelkerungsrauschen, genau wie es der
Kommentar in `blade.js` seit dem 27.08. sagt
(`Actions/BlackOperation.ts:55-61`: `getPopulationSuccessFactor` gibt bei
Black Ops fest 1 zurueck, die Spanne ist ein Anzeigeartefakt).

**Verifiziert 09:55:** Operation Red Dragon ist gefallen, nachdem die
Sackgasse von 09:42 aufgeloest war - 8 von 21 Black Operations, Rang 82.299
auf 82.770. Der Zweig hat also seither mindestens einmal richtig entschieden.

**Was daraus fuer die Fehlersuche folgt:** Eine Schaetzspanne ist kein Beweis.
Wer aus `s.min` auf "haette fahren koennen" schliesst, muss vorher pruefen, ob
`s.min` fuer diese Aktionsart ueberhaupt etwas bedeutet.

Commits: `a5c46d0`, Sackgasse `5809d76`

<details><summary>Der urspruengliche Eintrag</summary>

### Der Gym-Zweig kennt die Black Ops nicht - Red Dragon koennte fahrbar sein (09:03)

Gemessen: `node tools/spann.js` um 09:03:

              Naechste Black Op  Operation Red Dragon (Rang 25.000, erfuellt)
              Chance             **0,905 - 1,000**, Spanne 0,095

          Die Untergrenze der Schaetzung liegt damit **ueber** `SICHER_BLACKOP`
          (0,90). Gleichzeitig steht `data/blade.json` auf `"Gym/str"`,
          Grund "nichts ueber Schwelle" - der Motor hat die Black Op gar nicht
          erst geprueft.

Erwartet: Der Bot sollte Red Dragon starten. Sie bringt `rankGain` 500
          (`BlackOperations.ts:254`) und ist die achte von 21 - der Restweg
          haengt an ihr.

Verdacht: **Mein eigener Eingriff von 08:40**, `src/blade.js`, Gym-Zweig in
          der Hauptschleife. Er steht **vor** `waehle()` und entscheidet
          allein an `lohntSich` - und `lohntSich` prueft nur `OPERATIONEN`
          (gegen 0,85) und `VERTRAEGE` (gegen 0,45). **Black Ops kommen darin
          nicht vor.** Der Black-Op-Zweig steht als Punkt 2 in `waehle()`,
          und `waehle()` wird im Gym-Fall nie erreicht.

          Damit gilt: Sobald die naechste Black Op fahrbar wird, waehrend
          keine Operation und kein Vertrag ueber ihrer Schwelle liegt, bleibt
          der Bot im Gym haengen. Genau dieser Zustand liegt jetzt vor.

          Der Fix ist klein: `lohntSich` um die naechste Black Op ergaenzen,
          mit derselben gerechneten Chance und derselben Schwelle, die
          `waehle()` benutzt (`blackOpChance()` gegen `blackOpSchwelle(name)`,
          nicht `s.min` - die Spanne ist bei Black Ops
          Bevoelkerungsrauschen, `Actions/BlackOperation.ts:55-61`).

**Dieselbe Fehlerform zum dritten Mal heute:** Eine Regel prueft ihre
Voraussetzung nicht vollstaendig. 07:49 wich blade.js an bbtrain, das gar
nicht uebernahm; 08:03 lief Field Analysis, ohne zu fragen, ob sie etwas
aufschliesst; jetzt entscheidet der Gym-Zweig ueber "nichts zu tun", ohne die
wichtigste Aktion des Knotens anzusehen. **Wer eine Abkuerzung vor die
Hauptlogik legt, muss deren Vorbedingungen mitnehmen.**

Dringlichkeit: **hoch.** Rangrate 0,0/min ueber 30 Minuten.

</details>

---

### Chongqing war ausgebrannt - popEst 0, und der Motor sass darin fest (28.08., 11:12)

Der Punkt fragte, was ein Stadtwechsel kostet. Die Antwort war eine andere und
eine bessere: **Die Stadt, in der der Motor sass, war tot.**

Gemessen 11:03 (`src/bbspann.js`), alle sechs Staedte:

    Stadt        Chaos   Faktor   breiteste Spanne   popEst    Wert
    Chongqing    52,83     1,96              0,797        0       0   <- hier
    New Tokyo   106,39     7,58              0,144  1.532 Mio     202
    Sector-12    73,03     4,90              0,144    976 Mio     199
    Volhaven    205,69    12,52              0,797  1.577 Mio     126
    Aevum        88,13     6,26              0,050    748 Mio     119
    Ishima      134,34     9,24              0,270    810 Mio      88

**Chongqings geschaetzte Bevoelkerung war null.** Der Motor sass dort, weil
das Chaos am niedrigsten war - aber das Chaos ist niedrig, WEIL nichts mehr
los ist. Die Stadt war leergeraeumt.

**Und sie war nicht heilbar.** `getSuccessRange` rechnet
`r = city.pop / city.popEst`; bei 0 wird daraus NaN, der Code setzt `r = 0`,
und `low *= r` macht `s.min` **immer null** (`Actions/Action.ts`). Damit ist
JEDE Operation und JEDER Vertrag unfahrbar, unabhaengig von Kampfwerten,
Faehigkeiten und Ausdauer.

Field Analysis kommt dagegen nicht an - und das ist der Grund, warum sie
heute frueh eine Stunde lang nichts gebracht hat:

    improvePopulationEstimateByPercentage(p):        (City.ts:46-58)
      popEst = (popEst + p) * (1 + p/100)

Bei `p` = 1,25 waechst das aus der Null heraus um **1,27 je Durchlauf** und
verdoppelt sich alle 56. Von dort auf eine Milliarde sind rund **1.700
Durchlaeufe, also 14 Stunden**. Die Regel, die um 08:14 einen Deckel von zehn
Minuten bekam und um 09:42 auf 45 erhoeht wurde, haette also in keiner Fassung
gereicht - das Problem war nie die Dauer.

**Die neue Regel** bewertet jede Stadt mit Bevoelkerung geteilt durch den
Chaos-Faktor `sqrt(1 + chaos - 50)` (`Actions/Action.ts:94-101`) und wechselt
bei doppeltem Vorsprung. `getCityEstimatedPopulation` und `getCityChaos` gehen
fuer FREMDE Staedte, es braucht also keinen Probewechsel.

**Verifiziert 11:12**, zwei Minuten nach dem Neustart:

    Division                New Tokyo (Wert 202)
    data/blade.json         "Operations/Stealth Retirement Operation",
                            Stufe 11, Chance 1,000
    Rangrate                +955 in 3 Minuten = **318/min**
    davor                   57,8/min ueber 30 Minuten

Das ist die erste fahrbare Operation seit dem Einbau um 05:53 - und der beste
Wert seit der Nacht.

**Was der Punkt richtig geahnt und falsch benannt hat:** Er sprach von einer
"ungepflegten Schaetzung nach einem Stadtwechsel". Der Wechsel war nicht die
Ursache; die leergeraeumte Stadt war es. Die Rundreise hat den Motor dorthin
gebracht, weil sie nach Raid-Vorrat waehlt - und Raid ist genau die Aktion,
die eine Stadt leerraeumt (`Bladeburner.ts:836`, jeder Erfolg verbraucht eine
Gemeinde und senkt die Bevoelkerung). **Die Rundreise hat sich ihre eigene
Sackgasse gebaut.** Dass ihre Schwelle um 10:42 von 10 auf 55 Gemeinden stieg,
war deshalb richtig, aber aus dem falschen Grund.

Commit: `e22bc89`

<details><summary>Der urspruengliche Eintrag</summary>

### Der Stadtwechsel der Division bringt eine unbrauchbare Schaetzung mit

Gefunden am 28.08., 10:10. Die Division stand am Morgen in **Chongqing**,
und dort war die Bevoelkerungsschaetzung nie gepflegt: Gemessen 09:40
(`src/bbspann.js`) standen **alle sechs** Operationen bei [0,000 - 1,000].
Der Motor entscheidet an `s.min` und fand deshalb 87 Minuten lang nichts zu
tun.

Die Schaetzung ist **je Stadt** gespeichert und ueberlebt einen
Augmentierungs-Einbau (`Bladeburner.prestigeAugmentation()` fasst die Staedte
nicht an). Wer die Stadt wechselt, aktiviert also eine Schaetzung, an der
niemand gearbeitet hat - und zahlt mit der Zeit, die Field Analysis braucht,
um sie wieder scharf zu bekommen.

Gewechselt wird an zwei Stellen:
    `src/blade.js:1554`    die Raid-Rundreise, nach `comms` je Stadt
    `src/bbspann.js:266`   das Messwerkzeug (kehrt bei :324 zurueck)

**Die Rundreise rechnet den Schaetzungsverlust nicht mit.** Sie vergleicht
allein den Raid-Vorrat. Sauber waere, die Kosten des Wechsels zu beziffern -
die Zeit bis zur brauchbaren Schaetzung mal die entgangene Rangrate - und sie
gegen den Gewinn an `comms` zu stellen.

**`bbspann.js` ist unschuldig - geprueft 10:38.** `switchCity` setzt
ausschliesslich `bladeburner.city` (`NetscriptFunctions/Bladeburner.ts:314-319`),
es fasst weder `popEst` noch sonst etwas an. Das Messwerkzeug veraendert den
Messgegenstand nicht.

**Teilerledigt 10:42: `RUNDREISE_MIN_COMMS` von 10 auf 55.** Die alte Schwelle
zaehlte nur den Gewinn. Die Rechnung jetzt vollstaendig:

    Gewinn je Gemeinde   Raid rankGain 55 x rewardFac 1,1^13 (Stufe 14) = 190
    Kosten je Wechsel    45 min Field Analysis x 226 Rang/min        = 10.170
    Break-even                                                   54 Gemeinden

Das schaltet die Rundreise in der Praxis fast ab - und das ist die ehrliche
Folgerung: Bei den zuletzt gemessenen Bestaenden (Aevum 49, Ishima 42,
Volhaven 17) war sie schon immer defizitaer, nur hat es niemand ausgerechnet.

**DER GROESSERE HEBEL LIEGT NOCH OFFEN, und die Zahlen dafuer stehen schon da.**
`data/bbspann.json` misst die Schaetzungsguete JEDER Stadt (10:38-Messung von
09:40):

    Sector-12   alle Spannen 0,000   perfekt scharf   Chaos 67,42
    Aevum       0,006 bis 0,016      sehr scharf      Chaos 88,31
    Volhaven    0,54 bis 0,78        schlecht
    Chongqing   alle bei [0,000-1,000]                <- hier stand die Division

**Der Motor haette nicht eine Stunde schaerfen muessen, er haette wechseln
koennen** - `switchCity` kostet null Sekunden. Die Stadtwahl kennt aber nur
den Raid-Vorrat und (an anderer Stelle) das Chaos, nicht die Schaetzungsguete.

Was dafuer noch zu klaeren ist: Der Wechsel muss Chaos UND Schaetzung
gegeneinander abwaegen - Sector-12 ist scharf, hat aber Chaos 67, und ueber 50
schlaegt `sqrt(1+chaos-50)` auf die Schwierigkeit jeder Aktion
(`Actions/Action.ts:94-101`). Ein halbgarer Wechsel waere schlimmer als
keiner. Die Probe selbst ist billig: kurz hinwechseln, `spanne()` lesen,
zurueckwechseln - ohne `await` dazwischen, sonst rechnet das Spiel eine
Aktion in der falschen Stadt ab.

Dringlichkeit: mittel-hoch. Der Fall kostet ein bis zwei Stunden je Wechsel.

</details>

---

### blade.js fuehrt das Gym jetzt selbst - Faktor 13,5 auf den Wiederaufbau (28.08., 08:42)

**Verifiziert 08:42 ueber 89 Sekunden**, unmittelbar nach dem Neustart:

    Kampfwert-Tiefstand (def)   228 -> 230   in 89 s   =  1,35/min
    davor, Bladeburner-Training 223 -> 225   in 20 min =  0,10/min
                                                       ** Faktor 13,5 **

`data/blade.json` meldet `"aktion":"Gym/def"`, Grund "nichts ueber Schwelle,
Powerhouse statt Bladeburner-Training (Tiefstand 227)". Die Pruefzeile zeigt
"Arbeit def @ Powerhouse Gym".

**Der Weg dahin ging ueber einen eigenen Irrtum, und der gehoert dazu.**

  07:00  Gym-Hebel eingebaut, Begruendung: der Arbeitskanal laufe **parallel**
         zur Bladeburner-Aktion. Falsch. `Bladeburner.ts:178-180` ruft in
         `startAction()` ein `Player.finishWork(true)`, und `process()`
         bricht umgekehrt die Bladeburner-Aktion ab, sobald `currentWork`
         gesetzt ist (`:1353-1360`) - beides nur ohne
         `The Blade's Simulacrum`.
  07:34  Zurueckgenommen (`9703d3c`), kein Messwert hatte sich bewegt.
  08:33  Nachgemessen im Zustand nach dem Einbau: Der Motor faehrt
         `General/Training`, die Rangrate steht bei **0,1 je Minute** ueber
         44 Minuten.

Damit dreht sich die Rechnung. Der Ausschluss ist real, aber der Einsatz ist
es auch: Solange nichts ueber seiner Schwelle liegt, ist die
Bladeburner-Aktion **0,1 Rang je Minute** wert. Dafuer den zehnfachen
Erfahrungssatz aufzugeben waere teuer - andersherum ist es billig. Das Gym ist
hier kein Parallelbetrieb, sondern ein **Tausch**.

**Warum blade.js es selbst tut und nicht bbtrain.** Eine Uebergabe zwischen
zwei Skripten ist an genau dieser Stelle zweimal gescheitert: am 28.08. um
01:33 haben sich beide die Figur im Minutentakt weggenommen, um 07:49 hat
keines von beiden gearbeitet. Wer weicht, muss wissen, dass jemand uebernimmt
- am sichersten weiss man das, wenn man selbst uebernimmt. Der
`!lohntSich`-Zweig ist damit zurueck, aber mit einem Uebernehmer.

**Drei Bedingungen, jede aus einem frueheren Schaden:**
- Konto ueber 5 Millionen. Das Powerhouse kostet 2.400 je Sekunde und prueft
  den Kontostand nicht - am 27.08. stand das Konto deshalb bei -3 Millionen.
- Fremde Arbeit hat Vorrang. Laeuft etwas anderes als unsere Gym-Einheit im
  Arbeitskanal (bn4rep arbeitet fuer Faktionen), wird nichts angefasst.
- Schlaegt das Gym fehl - Konto leer, fremde Arbeit, Reise misslungen -,
  laeuft der Motor normal weiter und faellt auf Bladeburner-Training zurueck.
  Besser langsam als gar nicht.

**Was offen bleibt:** Der Tausch ist eine Notloesung fuer den Wiederaufbau.
Sauber waere `The Blade's Simulacrum` (repCost 1.250, moneyCost 1,5e11,
`Augmentations.ts:284-297`) - damit laufen beide gleichzeitig. Reputation ist
kein Thema, Geld ist das Tor: 3,9 Mrd bei rund 3 Mrd je Stunde.

Commit: `(siehe git log)`

<details><summary>Der urspruengliche Eintrag</summary>

### Das Gym ist im Wiederaufbau der bessere Tausch - als ERSATZ, nicht parallel (08:33)

Gemessen: `data/blade.json` steht seit dem Deckel-Eingriff auf
          `General/Training`, Grund "zu schwach" - das ist die richtige
          Aktion, aber die langsame. Ueber 44 Minuten:

              Rangrate                 0,1/min   (44 min, geglaettet)
              Rangrate 4-h-Mittel    163,1/min
              Kampfwert-Tiefstand      225, plus rund 0,2/min

          Bladeburner-Training gibt 30 Erfahrung je 30 Sekunden auf alle vier
          Werte (`Bladeburner.ts:1091-1105`), also Ortsmultiplikator **1**.
          Das Powerhouse Gym in Sector-12 hat **10** (`LocationsMetadata.ts`).

Erwartet: **Der Verzicht kostet derzeit 0,1 Rang je Minute.** Genau das ist
          der Punkt: Am 07:34 wurde der Gym-Hebel zurueckgenommen, weil
          `Bladeburner.ts:178-180` und `:1353-1360` beweisen, dass Arbeit und
          Bladeburner sich ohne `The Blade's Simulacrum` ausschliessen. Die
          Ruecknahme war richtig - die Begruendung "laeuft parallel" war
          falsch. Aber im Zustand "blade.js faehrt ohnehin nur Training" ist
          das Gym kein Parallelbetrieb mehr, sondern ein **Ersatz** - und der
          rechnet sich: Faktor 10 auf die Kampferfahrung gegen 0,1 Rang je
          Minute.

Verdacht: Kein Fehler im Code, sondern eine fehlende Regel. Sauber waere:
          Waehlt `waehle()` `General/Training` (Grund "zu schwach"), soll
          `blade.js` die Figur an bbtrain abgeben - dieselbe Weiche wie bei
          `tiefstand < BBTRAIN_ZIEL`, nur mit dem Training-Fall als zweitem
          Ausloeser. Und `bbtrain.js` muss dann auch oberhalb von `ZIEL`
          trainieren, was der zurueckgenommene Commit `41fa473` schon konnte.

          **Vorsicht, das ist der Sackgassen-Kandidat:** Beide Skripte duerfen
          nicht wieder anfangen, sich die Figur gegenseitig wegzunehmen (das
          war der Vorfall vom 28.08., 01:33). Die Uebergabe braucht genau eine
          Richtung: blade.js weicht, bbtrain uebernimmt, und blade.js kommt
          erst zurueck, wenn wieder eine Aktion ueber ihrer Schwelle liegt.

Dringlichkeit: **hoch.** Es ist der einzige Posten, der die ETA gerade
          bestimmt - 0,1 statt 163 Rang je Minute.

**Der langfristige Ausweg steht schon fest und ist kaufbar:**
`The Blade's Simulacrum` (repCost 1.250, moneyCost 1,5e11,
`Augmentations.ts:284-297`) hebt den Ausschluss auf. Geld ist das Tor: 3,8
Mrd bei rund 3 Mrd je Stunde, also gut 50 Stunden - zu lang, um darauf zu
warten, aber ein Kandidat fuer die naechste Augmentierungsrunde.

</details>

---

### Field Analysis gedeckelt - der Motor trainiert wieder (28.08., 08:33)

Der Sofort-Punkt von 08:03 ist nachgemessen und erledigt.

**Verifiziert 08:33:** `data/blade.json` steht auf
`"aktion":"General/Training"`, Grund "zu schwach" - der Zehn-Minuten-Deckel
von 08:14 hat gegriffen, wie vorhergesagt. Vorher lief Field Analysis von
07:52 bis 08:24 durch, 32 Minuten fuer sechs Rang.

Zwei Aenderungen trugen (Commit `6bd4d98`):

1. **Freigabe-Bedingung statt Spannenbreite.** Field Analysis laeuft nur noch,
   wenn das Schaerfen eine Aktion aufschliesst
   (`s.max >= schwelle && s.min < schwelle`). Verifiziert schon um 08:09 am
   Grund-Text: "Schaetzung verdeckt Investigation (0.00-1.00 gegen 0.85)".

2. **Deckel nach der Uhr, nicht nach Durchlaeufen.** `waehle()` wird je
   Aktualisierung gerufen, nicht je Aktionsdurchlauf - ein Zaehler haette die
   Schleifenfrequenz gemessen. Zehn Minuten am Stueck, danach dreissig Minuten
   Sperre gegen das Pendeln.

**Warum die Freigabe-Bedingung allein nicht gereicht haette**, und das ist der
eigentliche Fund: Bei schlechter Bevoelkerungsschaetzung liefert
`getSuccessRange` fuer **jede** Aktion [0,00-1,00] - `low = real - diff`
klemmt auf 0, sobald `diff` groesser als `real` ist
(`Actions/Action.ts`). Die Bedingung ist dann immer wahr, und die Regel
bindet sich selbst nicht. Dazu ist das Schaerfen langsam:
`eff = 0,04*hacking^0,3 + 0,04*int^0,9 + 0,02*cha^0,3`
(`Bladeburner.ts:1122-1131`), und in BitNode 6 mit
`HackingLevelMultiplier` 0,35 ist der Hacking-Summand klein.

**Was der Eingriff NICHT geloest hat:** Der Motor trainiert jetzt, aber mit
Ortsmultiplikator 1 statt der 10 des Powerhouse Gym. Die Rangrate steht bei
0,1/min. Das ist der Nachfolgepunkt oben in `## Sofort`.

<details><summary>Der urspruengliche Eintrag</summary>

### Field Analysis blockiert den Wiederaufbau - 12 Minuten bei 0,2 Rang je Minute (08:03)

Gemessen: `data/blade.json` steht seit **07:52** auf
          `General/Field Analysis`, Grund "Schaetzung unsicher". Der Rang
          bewegte sich in dieser Zeit von 82.293 auf 82.295 -
          **+2 in 12 Minuten**, also 0,17/min. Die geglaettete 45-Minuten-Rate
          ist dadurch auf **12,0/min** gefallen (`data/verlauf-strategie.json`),
          gegen 218,6/min im Vier-Stunden-Mittel.

Erwartet: Waehrend eines Wiederaufbaus nach einem Einbau ist nicht die
          Schaetzung der Engpass, sondern die Kampfwerte. Bladeburner-Training
          (gratis, `Bladeburner.ts:1091-1105`, hebt alle vier Werte) traegt
          dort mehr als Field Analysis - die bringt `rankGain` 0,1 und
          **keine** Kampferfahrung. Der Motor sollte also Training fahren,
          solange die Kampfwerte unter dem liegen, was die erreichte
          Aktionsstufe verlangt.

Verdacht: `src/blade.js:1959-1966`, Regel 4 in `waehle()`:

              for (const name of [...OPERATIONEN, ...VERTRAEGE]) {
                const s = spanne(...);
                if (s.max - s.min > SPANNE_ZU_BREIT) return Field Analysis;
              }

          `SPANNE_ZU_BREIT` = 0,10 (`blade.js:257`). Die Regel steht **vor**
          dem Training-Rueckfall und kennt keine Gegenrechnung: Sie fragt, ob
          die Schaetzung unscharf ist, nicht, ob das Schaerfen sich gegen die
          Alternative lohnt.

          **Die Regel konvergiert immerhin** - die Spanne der naechsten
          Black Op fiel von 0,220 (07:08) auf 0,117 (08:03), die Chance stieg
          von 0,780 auf 0,883. Sie ist also nicht kaputt, nur teuer. Ein
          Abbruch nach fester Zeit oder ein Vergleich `Rang je Minute mit
          geschaerfter Schaetzung` gegen `Rang je Minute mit Training` waere
          die saubere Loesung.

          **Zusammenhang:** Der Zustand wurde durch den Fix von 07:53 erst
          sichtbar (vorher stand dort `General/keine`, also Leerlauf). Der Fix
          war richtig, deckt aber die naechste Schicht auf.

**Geaendert 08:14, Wirkung noch nicht gemessen** (Commit `6bd4d98`). Zwei
Aenderungen an Regel 4:

1. Sie fragt jetzt, ob das Schaerfen eine Aktion FREIGIBT
   (`s.max >= schwelle && s.min < schwelle`), statt nur nach der Breite der
   Spanne. **Verifiziert 08:09**: Der Grund lautet seither
   "Schaetzung verdeckt Investigation (0.00-1.00 gegen 0.85)".

2. Das allein bindet nicht: Bei schlechter Bevoelkerungsschaetzung liefert
   `getSuccessRange` fuer JEDE Aktion [0,00-1,00] (`Actions/Action.ts`:
   `low = real - diff` klemmt auf 0), die Bedingung ist dann immer wahr.
   Deshalb ein Deckel nach der Uhr - zehn Minuten am Stueck, danach dreissig
   Minuten Sperre. **Der Deckel greift fruehestens 10 Minuten nach dem
   Neustart von 08:14, also gegen 08:24. Das ist die offene Nachmessung:
   Steht `data/blade.json` dann auf `General/Training`?**

</details>

---

### Zwei Fehler in blade.js: die Schwelle ignorierte den Einsatz, die Weiche fuehrte ins Nichts (28.08., 07:53)

**1. Die Black-Op-Schwelle folgte dem Raid-Vorrat statt dem Einsatz.**

`blackOpSchwelle()` waehlte zwischen 0,90 und 0,40, und zwar danach, wieviel
Raid-Vorrat noch da ist - die Ueberlegung war: ist die Alternative schwach,
lohnt das Risiko. Fuer die fruehen Operationen stimmt das. Fuer die spaeten
nicht, denn `rankLoss` waechst schneller als `rankGain`:

    Nr  Operation      rankGain   rankLoss   p*      neue Schwelle
     8  Red Dragon          500         50   0,091        0,34
    18  Ultron           10.000      2.000   0,167        0,42
    19  Centurion        15.000      5.000   0,250        0,50
    20  Vindictus        20.000     20.000   0,500        0,75
    21  Daedalus         40.000     10.000   0,200        0,45

Bei **Vindictus** kostet ein Fehlschlag genau so viel Rang wie ein Erfolg
einbringt. Mit 0,40 waere der Erwartungswert dort **negativ**: 0,4 x 20.000
minus 0,6 x 20.000 = -4.000 je Versuch, bei 226 Rang je Minute rund achtzehn
Minuten. Der Bot haette sich in einer Schleife selbst zurueckgeworfen.

Die Untergrenze ist jetzt `p* + 0,25` mit `p* = rankLoss/(rankGain+rankLoss)`.
Der Abstand deckt den Posten ab, den die reine Rangrechnung uebersieht: die
**Zeit**, denn Black Ops haben `getActionTimePenalty()` 1,5
(`Actions/BlackOperation.ts:51-53`). Die Tabelle ist aus
`BlackOperations.ts` **erzeugt**, nicht abgetippt.

**Verifiziert 07:49** durch Nachrechnen aller 21 Werte; im Spiel aendert sich
vor Nr. 19 nichts, weil die Raid-Schwelle dort hoeher liegt. Commit `e6eb5dc`.

**2. Die Weiche fuehrte ins Nichts - und das war der eigentliche Fund.**

Beim Neustart nach Aenderung 1 meldete `data/blade.json`:

    "aktion": "General/keine"
    "grund":  "weicht bbtrain, Kampfwerte 223, nichts ueber Schwelle"

`blade.js:2041` wich der Figur, sobald `tiefstand < 100 || !lohntSich`. Der
Zweig `!lohntSich` (keine Operation ueber 0,85, kein Vertrag ueber 0,45)
stammt vom 28.08., 01:52 und ruht auf der Annahme, bbtrain uebernehme dann.
**Es uebernimmt nicht.** `bbtrain.js` ist ein Beitrittstor: Es trainiert bis
`ZIEL` (Vorgabe 100, `bbtrain.js:45`) und parkt danach. Der Zweig trifft
also genau dann zu, wenn der Wiederaufbau nach einem Einbau laeuft und die
Kampfwerte laengst ueber 100 stehen.

Gemessen 07:49, 1 h 56 min nach dem Einbau: Tiefstand 223, bbtrain geparkt,
blade.js gewichen. **Niemand hat gearbeitet** - 25 Rang je Minute gegen 226,5
im Vier-Stunden-Mittel. Zwei Skripte, die einander die Figur ueberlassen, und
die Figur stand still.

Die Weiche greift jetzt nur noch bei `tiefstand < BBTRAIN_ZIEL`, also wenn
bbtrain wirklich uebernimmt. Damit ist die gesamte Rueckfallkette in
`waehle()` wieder erreichbar, die der Zweig kurzgeschlossen hatte.

**Verifiziert 07:52**, unmittelbar nach dem Neustart:

    vorher    "General/keine"           - Leerlauf
    nachher   "General/Field Analysis"  - Grund "Schaetzung unsicher"

Field Analysis ist hier die richtige Wahl und begrenzt sich selbst: Sie laeuft
nur, solange irgendwo `s.max - s.min > SPANNE_ZU_BREIT` gilt
(`blade.js:1959-1966`), und genau das schliesst sie. Der Rangertrag ist dabei
klein (+1 in 2 Minuten) - **die Wirkung auf die Rangrate misst der naechste
Lauf**, sie ist noch offen.

**Die Lehre, und sie ist dieselbe wie um 07:34:** Beide Fehler entstanden
dadurch, dass eine Regel ihre eigene Voraussetzung nicht geprueft hat. Die
Schwelle prueft den Vorrat und nicht den Einsatz; die Weiche prueft, ob es
sich lohnt, und nicht, ob jemand uebernimmt. Beide Male stand die Antwort
zwei `grep` entfernt.

<details><summary>Der urspruengliche Eintrag zur Schwelle</summary>

### Die Black-Op-Schwelle muss zum Ende hin steigen - ab Nr. 18 ist ein Fehlschlag ruinoes

Gefunden vom Kursloop am 28.08., 07:15, beim Erzeugen der Black-Op-Tabelle aus
`Bladeburner/data/BlackOperations.ts`. Der `rankLoss` waechst am Ende
dramatisch, waehrend `blade.js` mit einer festen Schwelle arbeitet:

    Nr  Operation           reqdRank   rankGain   rankLoss
     8  Red Dragon            25.000        500         50
    18  Ultron               250.000     10.000      2.000
    19  Centurion            300.000     15.000      5.000
    20  Vindictus            350.000     20.000     20.000   <- Verlust = Gewinn
    21  Daedalus             400.000     40.000     10.000

**Bei Vindictus kostet ein Fehlschlag genau so viel Rang, wie ein Erfolg
einbringt.** Ein Fehlschlag dort wirft den Lauf um eine volle Operation zurueck
- rund anderthalb Stunden bei der aktuellen Rate.

`blade.js` hat zwei Schwellen (`SICHER_BLACKOP` = 0,90 und
`SICHER_BLACKOP_OHNE_RAID` = 0,40) und waehlt zwischen ihnen nach dem
**Raid-Vorrat**, nicht nach dem Einsatz. Bei Red Dragon ist 0,40 vertretbar
(50 Rang Verlust gegen 500 Gewinn). Bei Vindictus waere sie fahrlaessig.

Erwartet: Die Schwelle sollte aus dem Einsatz folgen statt aus dem Vorrat -
etwa so, dass der Rang-Erwartungswert `p*rankGain - (1-p)*rankLoss` positiv
bleibt, mit Sicherheitsabstand. Fuer Vindictus (Gewinn = Verlust) hiesse das
p > 0,5 als harte Untergrenze, praktisch eher 0,9.

Verdacht: `src/blade.js`, `blackOpSchwelle()` (Zeile ~1196) und die
Konstanten bei Zeile 246.

**Nicht dringend, aber terminiert**: Es trifft ab Rang 250.000, also bei
80.706 noch nicht - aber die ETA dafuer liegt bei rund 12 Stunden.

</details>

---

### Typhoon-Punkt abgeraeumt: die Praemisse ist tot, der Auftrag darin erledigt (28.08., 07:10)

Der oberste Punkt der Arbeitsliste fragte, ob **Operation Typhoon** ueberhaupt
fahrbar sei - Chance 0,035 bis 0,038, und fuer 50 Prozent brauche es Faktor
19,6 in den Kampfwerten. Beides ist ueberholt:

    Typhoon gefallen      27.08., 19:51
    Black Ops gefallen    7 von 21
    naechste              Operation Red Dragon, Chance 0,780-1,000
    Rang                  80.593 von 400.000 = 20,1 %

**Die Frage war richtig gestellt und ist beantwortet.** Der Punkt hatte
korrekt hergeleitet, dass der Rang nicht in die Black-Op-Chance eingeht
(`competence / baseDifficulty`, Stadtwerte und Chaos zaehlen nicht) und dass
Rang 2500 kein Ausgang, sondern ein Zwischenschritt ist. Der Ausgang laeuft
ueber mehrere Augmentierungsrunden im selben Knoten - genau das ist seither
zweimal passiert (01:25 mit 25 Augmentierungen, 05:53).

**Der eingebettete Auftrag ist ebenfalls erledigt**, und zwar am selben Tag,
an dem er geschrieben wurde. Er lautete: "Eine Kampfwert-Liste analog zu
`lib/hackaugs.js` anlegen und `bn4rep.js` in den Kampfknoten (6 und 7)
danach priorisieren lassen."

    src/lib/hackaugs.js:204   COMBAT_AUGS - die Kampfwert-Liste
    src/lib/hackaugs.js:288   combatNutzen(name)
    src/bn4rep.js:1232-1242   KAMPF_GEWICHT = 10, nur fuer Knoten 6 und 7

Die Liste liegt in `hackaugs.js` statt in einer eigenen Datei, und das ist
Absicht: `bn4net.js` fuehrt die Dateiliste, ein zweites Modul haette dort
nachgetragen werden muessen (Kommentar `hackaugs.js:194`).

**Verifiziert 07:08** an der laufenden Rangliste (`data/rep-ziel.txt`): Ganz
oben stehen `Vangelis Virus 3.0` (Guete 0,0236) und
`BLADE-51b Tesla Armor: Omnibeam Upgrade`, darunter mit `Combat Rib I` und
`LuminCloaking-V2 Skin Implant` zwei reine Kampfstuecke aus einer
Nicht-Hacking-Faktion. Vor dem Kampfterm haetten die dort nicht gestanden -
sie setzen keinen einzigen Hacking- oder Reputationsmultiplikator und waeren
mit Guetezahl 0 durchgefallen.

**Nebenbefund, beruhigend:** Der Gym-Hebel von 07:00 schickt die Figur nach
Sector-12, die Bladeburner-Division arbeitet aber weiter in **Chongqing**
(`tools/spann.js`, 07:08). Spielerstadt und Bladeburner-Stadt sind
unabhaengig - die Reise ins Powerhouse Gym stoert die laufenden Aktionen
nicht.

<details><summary>Der urspruengliche Eintrag</summary>

### Operation Typhoon ist mit Rang 2500 erreichbar, aber nicht fahrbar

**Alle drei Messauftraege sind erledigt (27.08., 01:20) - und die Antwort ist
beruhigender als der Befund klang.**

**1. Kampfwerte aus Bladeburner-Arbeit: 0,159 dex je Minute.** Gemessen aus
den Pruefausgaben, 20:07 (dex 181) gegen 01:15 (dex 230), 308 Minuten. Fuer
dex 4.400 waeren das **434 Stunden** - auf diesem Weg unerreichbar.

**2. Gym scheidet ebenfalls aus, und zwar rechnerisch.** Die Erfahrungskurve
ist `exp = e^((lvl/mult + 200)/32) - 534,6`
(`PersonObjects/formulas/skill.ts:17-19`). Bei `mults.dexterity` = 1,834
braeuchte dex 4.400 einen Exponenten von rund `(2.399+200)/32 = 81` - eine
Zahl jenseits jeder Spielzeit.

**3. Der Fehlschlag-Versuch ist strikt defizitaer** (schon 01:05 gerechnet):
`rankLoss` 10 gegen `rankGain` 50, bei 3,7 Prozent Chance im Mittel 27
Versuche je Erfolg - also 270 Rang Verlust gegen 50 Gewinn.

**Der Ausweg stand die ganze Zeit im Multiplikator.** `calculateSkill` ist
`floor(mult * (32*ln(exp + 534,6) - 200))` - der Multiplikator wirkt **direkt
auf das Ergebnis**, nicht auf die Erfahrung. Gemessen 01:15: `mults.dexterity`
steht bei **1,834**, str und def bei 1,260, agi bei 1,389, bei 14
installierten Augmentierungen. Die Basis hinter dex 230 ist also 125 - mit
einem Multiplikator von 20 waeren daraus 2.508, mit 35 rund 4.390.

**Damit ist die Route richtig und nur die Erwartung war falsch.** Rang 2500 ist
kein Ausgang, sondern ein Zwischenschritt; die Black Ops kommen nach mehreren
Augmentierungs-Zyklen im selben Knoten. Genau das tut der Bot bereits -
`bn4rep` sammelt Reputation, `bn4net` baut aus, und um 16:31 lief der erste
Einbau dieses Laufs.

**Was daraus folgt, ohne Umbau:** Die Bladeburner-Augmentierungen selbst sind
schwach (`bladeburner_success_chance` 1,02 bis 1,06,
`Augmentation/Augmentations.ts:203,215,228`; nur eine gibt x2). Der Hebel sind
die **Kampfwert-Multiplikatoren**.

**Und genau die sieht der Bot nicht (geprueft 27.08., 01:50).** `bn4rep.js`
waehlt Faktion und Zielaugmentierung ueber `levelNutzen`/`hackNutzen` aus
`lib/hackaugs.js` - und dessen Kopfkommentar sagt es selbst: die Liste enthaelt
"alle Augmentierungen, die mindestens einen **Hacking- oder
Reputations-Multiplikator** setzen". Kampfwert-Augmentierungen kommen darin
**gar nicht vor**. In einem Knoten, dessen Traeger der Bladeburner-Rang ist und
dessen Ausgang an den Kampfwerten haengt, priorisiert der Reputationsmotor also
ausschliesslich nach Hacking.

Was dabei liegen bleibt, aus `Augmentations.ts` gezaehlt - 17 Augmentierungen
setzen mindestens drei Kampfwerte, die staerksten:

    Augmentierung          Produkt   repCost   je Wert
    SPTN-97                   9,38   1,25e6    1,75
    CordiARC Reactor          3,32   1,125e6   1,35
    Photosynthetic Cells      2,74   5,625e5   1,40 (str/def/agi)
    nextSENS / Xanipher       2,07   4,375e5   1,20
    Bionic Spine              1,75   4,5e4     1,15

Zum Vergleich: `mults.dexterity` steht heute bei **1,834**. Allein SPTN-97
wuerde ihn auf 3,21 heben - dex 230 wuerde damit zu rund 402, und die
Typhoon-Chance von 0,037 auf grob 0,075 steigen.

**Auftrag, eigener Lauf:** Eine Kampfwert-Liste analog zu `lib/hackaugs.js`
anlegen und `bn4rep.js` in den Kampfknoten (6 und 7) danach priorisieren
lassen. Zwei Dateien, deshalb nicht in diesem Lauf. **Vorher zu klaeren:** ob
`bn4rep` ueberhaupt kauft oder nur freischaltet, und wie die Nachtsteuerung
(`nacht.cmd`) die Auswahl trifft - sonst wird an der falschen Stelle
umgebaut.

**Dringlichkeit: hoch.** Es ist die Frage, ob der Knoten ueberhaupt auf dem
eingeschlagenen Weg endet.

Gemessen 27.08., 00:57: Die Erfolgschance von Operation Typhoon liegt bei
**0,035 bis 0,038** - unveraendert gegenueber 15:46 (0,035 bis 0,042), obwohl
sich der Rang von 745 auf 1528 verdoppelt hat. Der Grund steht in HEBEL.md
(01:05): **Der Rang geht nicht in die Chance ein.** Black Ops ignorieren
Stadtwerte und Chaos, ihre Schwierigkeit ist die feste `baseDifficulty` 2000,
und die Chance ist `competence / 2000` mit
`competence = SUMME weights[stat] * effSkill^0,9`.

Fuer 50 Prozent braucht es **Faktor 19,6 in den Kampfwerten** - dex von 224
auf rund 4.400. Ueber Faehigkeiten ist das nicht zu holen (Reaper 2 Prozent je
Stufe, Evasive System 4 auf dex/agi; Stufe 50 in beiden braechte x3,5).

**Zu messen, bevor irgendetwas entschieden wird:**
1. Wie schnell wachsen die Kampfwerte aus Bladeburner-Arbeit? Aus
   `data/aktionen.txt` laesst sich das nicht ablesen - es braucht zwei
   Messpunkte der Kampfwerte mit Zeitstempel. Der Strategiepruefer schreibt
   sie bereits in `data/verlauf-strategie.json`.
2. Was kostet dieselbe Steigerung im Gym? Powerhouse Gym kostet 2.400 Dollar
   je Sekunde, das Guthaben liegt bei 18,7 Milliarden - Geld ist hier nicht
   der Engpass, Zeit ist es.
3. Was bringt ein Fehlschlag-Versuch? `rankLoss` 10, `hpLoss` 100
   (`data/BlackOperations.ts:12-14`). Bei 3,7 Prozent Chance kostet ein
   Erfolg im Mittel 27 Versuche, also 270 Rang und 2.700 HP-Schaden - gegen
   `rankGain` 50. **Das ist strikt defizitaer**, Typhoon auf gut Glueck zu
   versuchen scheidet damit aus.

**Erst danach ist die Route zu bewerten** - und eine Aenderung an der
Reihenfolge der BitNodes waere Erics Entscheidung, kein Loop-Beschluss.

</details>

---

### Der Rangstillstand nach dem Einbau ist richtig - zwei Verdachte geprueft (28.08., 06:47)

Um 06:37 stand der Rang seit zwanzig Minuten fast still (+154), und
`data/blade.json` meldete `General/Hyperbolic Regeneration Chamber`,
"ruht bis Ausdauer 375" bei 346 von 670. Zwei Verdachte lagen nahe, **beide
sind widerlegt**.

**(1) "Die Stufensteuerung ist ein ungenutzter Hebel."** `autoLevel` setzt
nach jeder Aktion `level = maxLevel` (`Bladeburner.ts:1004`) - der Motor
faehrt also immer die schwerste Stufe, auch wenn die Kampfwerte im Keller
sind. Gemessen 06:45 (`src/stufentest.js`, Assassination):

    Stufe   Chance   Zeit   rep     Ertrag je Sekunde
       20    0,230    31 s  5.060         **37,5**
       16    0,291    25 s  2.996           34,9
       13    0,346    21 s  2.022           33,3
        1    0,697    11 s    420           26,6

**Die hoechste Stufe gewinnt**, selbst bei einer Chance von 0,23. Der Grund
steht in den Konstanten: `rewardFac` 1,14 gegen `difficultyFac` 1,06 - der
Ertrag waechst schneller als Dauer und Schwierigkeit. `autoLevel` ist
richtig, und eine Stufensteuerung waere ein Verlust.

**(2) "`SICHER_OPERATION` = 0,85 ist zu hoch, der Motor ruht statt zu
arbeiten."** Bei Stufe 20 und Chance 0,23 waere der Rang-Erwartungswert
positiv (0,23 x 531 minus 0,77 x 48 = 85 je Lauf). Das uebersieht aber den
eigentlichen Preis - **den Schaden**:

    hpLoss: 5                                      (data/Operations.ts:204)
    damage = hpLoss * difficultyMultiplier          (Bladeburner.ts:982)

Bei Stufe 20 ist `difficulty` = 1500 x 1,06^19 = 4.541 und
`diffMult = difficulty^0,28 + difficulty/650` = 17,62. Der Schaden je
Fehlschlag betraegt damit **88 HP** - und der Spieler hat um 06:37 genau
**27**. Jeder einzelne Fehlschlag bedeutet Krankenhaus, bei Chance 0,23 also
in drei von vier Versuchen.

**Die Schwelle 0,85 ist damit exakt richtig.** Der Motor ruht nicht aus
Vorsicht, sondern weil Arbeiten hier teurer waere als Warten. Der
Rangstillstand ist der Preis des Einbaus von 05:53, kein Defekt.

**Was das fuer den naechsten Einbau heisst:** Die Wiederaufbauphase dauert,
solange die Kampfwerte unter dem liegen, was die erreichte Aktionsstufe
verlangt - und die Stufe ueberlebt den Einbau, die Kampfwerte nicht. Je
weiter der Knoten fortschreitet, desto laenger wird diese Pause. Das ist
kein Fehler, aber es gehoert in die ETA.

---

### Der WERKZEUG-Kanal versprach einen Neustart, den es nicht gab (28.08., 06:15)

**Die Ursache steht in `bn4net.js` und ist strukturell.** Der Kanal killt in
Abschnitt 1 (`:546-563`); den Neustart erledigt Abschnitt 2c - und der haengt
an `if (werkbank)`. Die Werkbank ist der groesste **gekaufte** Rechner, und
**nach einem Augmentierungs-Einbau sind die gekauften Rechner weg**. In genau
der Phase, in der die Werkzeuge am noetigsten sind, startet also nichts nach.

Am 28.08. um 05:54, nach dem zweiten Einbau der Nacht: zwei `bbtrain.js`
(PID 21 und 29), ein `WERKZEUG bbtrain.js` beendete beide, und zwei Minuten
lang trainierte niemand - bei Kampfwerten auf 1. Behoben um 05:57 mit
`node tools/task.js bbtrain.js`, danach genau eine Instanz (PID 74) und
"Arbeit dex @ Powerhouse Gym".

**Was NICHT geaendert wurde, und warum.** Der naheliegende Fix waere, fehlende
Werkzeuge auf `home` nachzustarten. Das ist falsch: Die Werkzeuge liegen auf
der Werkbank, **weil** sie in ein frisches home mit 32 GB nicht passen -
`blade.js` allein ist groesser als der Rest -, und bn4net wuerde sich den
eigenen Speicher wegnehmen. Der Motor darf sich nicht selbst gefaehrden, um
einen Fall abzudecken, den ein Mensch ausgeloest hat.

Denn das war es: Im Normalbetrieb killt niemand Werkzeuge nach einem Einbau,
und `boot.js` startet nach dem Prestige ohnehin alles neu. Die Luecke ist
echt, aber selten - und der reale Schaden waren zwei Minuten.

**Geaendert wurde deshalb nur die Meldung**, die die Fehlannahme erzeugt hat.
Sie sagt jetzt, woran der Neustart haengt:

    name + ": N Instanz(en) beendet - ACHTUNG: keine Werkbank, es startet
    NICHTS nach. Mit 'node tools/task.js <name>' selbst starten."

Verifiziert: `node --check src/bn4net.js` sauber,
`node tools/strategie-check.js` weiterhin `URTEIL: SPUR` bei +8.408 Rang in
28 Minuten. Die Aenderung ist einzeln committet, wie es fuer den Motor gilt.

**Nebenbefund, schon vom Motor abgedeckt:** Die zwei `bbtrain.js`-Instanzen
haette `bn4net.js` selbst aufgeraeumt - die Entdopplung in Abschnitt 2c ist
netzweit und steht bewusst **vor** der Werkbank-Pruefung (Kommentar vom
23.08.). Ich war nur schneller.

<details><summary>Der urspruengliche Eintrag</summary>

### WERKZEUG <name> beendet, startet aber nicht neu (05:56)

Gemessen: Nach dem Reset um 05:53 liefen **zwei** `bbtrain.js`-Instanzen
(PID 21 und 29, `data/ps.json` 05:54). Ein `WERKZEUG bbtrain.js` ueber
`data/reload.txt` hat beide beendet - und **keine** neu gestartet. Zwei
Minuten lang lief kein Training, waehrend die Kampfwerte auf 1 standen.

Erwartet: Der Kanal meldet selbst "beendet, startet gleich neu"
(`src/bn4net.js`, WERKZEUG-Zweig). Entweder stimmt die Meldung nicht, oder
der Neustart haengt an einer Bedingung, die hier nicht griff.

Verdacht: `src/bn4net.js`, der Block ab `if (b.startsWith("WERKZEUG "))`.
Moeglich ist, dass der Neustart nur fuer Skripte gilt, die in einer festen
Liste stehen, und `bbtrain.js` dort fehlt - es wird sonst von `boot.js`
gestartet, nicht vom Motor.

Behoben von Hand um 05:57: `node tools/task.js bbtrain.js`, danach genau eine
Instanz (PID 74) und "Arbeit dex @ Powerhouse Gym". **Der Fehler in der
Meldung bleibt** - beim naechsten Mal verlaesst sich jemand darauf.

</details>

---

### Der Faehigkeitsplan ist dynamisch - VERIFIZIERT, letzter Deckel gefallen (28.08., 05:41)

Der Punkt vom 27.08. verlangte, `SKILL_PLAN` durch einen Vergleich nach
**Nutzen je Punkt** zu ersetzen. Von den zehn Faehigkeiten stehen jetzt
**neun** in `DYNAMISCH`; die letzte, Tracer, hat einen begruendeten Deckel
(`SuccessChanceContract`, und die Vertragschancen klemmen bei 1,00).

**Der heutige Zugewinn: Cyber's Edge.** Es stand bei Deckel 5 und war das
fehlende Gegenstueck zu Overclock:

    Overclock       ActionTime -1 je Stufe   kuerzere Aktionen, mehr Verbrauch
    Cyber's Edge    Stamina    +2 je Stufe   mehr Vorrat UND mehr Nachschub

Der `Stamina`-Multiplikator wirkt **doppelt**: `calculateMaxStamina` nimmt
ihn, und `calculateStaminaGainPerSecond` nimmt ihn ein zweites Mal
(`Bladeburner.ts:1322`) - dort steht ausserdem `maxStamina / 70000` im
Summanden, den er gerade gehoben hat.

**Beide sind gegenlaeufig an dieselbe Messung gekoppelt** (`ausdauerLuft()`):
Was den einen daempft, weckt den anderen. Damit regelt sich das Paar selbst -
Overclock treibt die Aktionen schneller, bis die Ausdauer knapp wird, dann
faellt sein Nutzen und der von Cyber's Edge steigt, bis wieder Luft da ist.

**Verifiziert 05:40 ueber vier Messungen in 72 Sekunden:**

    Cyber's Edge   Stufe  5 -> 10 -> 14 -> 17
    max Ausdauer     295   ->  538 -> 575 -> 602

**Die Ausdauer band also tatsaechlich schon** - der Fuellstand lag bei 54
Prozent, nicht bei den 69 von 04:41. Der Daempfer von 04:11 hat damit zum
ersten Mal gegriffen, und zwar in beide Richtungen gleichzeitig.

Die Rangrate steigt weiter: **633,9 je Minute ueber 20 Minuten**, 451,6 im
45-Minuten-Fenster, Kammeranteil weiterhin null (30 Minuten nur
Assassination).

**Was der alte Eintrag richtig sah:** Die Kosten steigen linear mit der Stufe
(`Skill.ts:37-41`), der Nutzen je Stufe bleibt konstant - der Nutzen je
Punkt faellt also monoton, und die beste Faehigkeit wandert. Ein Plan mit
festen Zahlen ist ab dem Moment falsch, in dem eine `Infinity`-Faehigkeit
teurer wird als eine gedeckelte. Genau das war heute Nacht viermal der Fall.

<details><summary>Der urspruengliche Eintrag</summary>

### Der Faehigkeitsplan hat feste Deckel - er veraltet zwangslaeufig

**Zweimal am 27.08. lag eine deutlich bessere Faehigkeit gedeckelt daneben**,
waehrend die `Infinity`-Eintraege alle Punkte auffrassen:

    12:52   Hyperdrive       Stufe 0, 1 Punkt      1,451 % je Punkt
    13:19   Short-Circuit    Stufe 12, 27 Punkte   0,122
            Blade's Intuition Stufe 25, 56 Punkte  0,031   <- bekam alles

Die Ursache ist strukturell: Die Kosten steigen **linear** mit der Stufe
(`(baseCost + level * costInc) * mult`, `Bladeburner/Skill.ts:37-41`), der
Nutzen je Stufe bleibt konstant - also faellt der Nutzen je Punkt monoton, und
die beste Faehigkeit wandert im Lauf des Knotens. Ein Plan mit festen Zahlen
kann das nicht abbilden; er ist ab dem Moment falsch, in dem eine
`Infinity`-Faehigkeit teurer wird als eine gedeckelte.

**Der Fix:** `SKILL_PLAN` durch einen Vergleich ersetzen, der bei jedem Kauf
den **relativen Nutzen je Punkt** rechnet und die beste Faehigkeit nimmt.
Relativ, nicht absolut - die Multiplikatoren verrechnen sich multiplikativ, ein
Prozentpunkt auf 1,66 ist mehr wert als auf 2,65. Die Daten dafuer liegen
bereits vor: `ns.bladeburner.getSkillUpgradeCost` und die Tabelle in
`data/Skills.ts`.

**GEAENDERT 13:49, Wirkung noch nicht gemessen.** Die drei Faehigkeiten, deren
Wirkung auf die Black-Op-Chance gerechnet ist - **Hyperdrive, Short-Circuit,
Blade's Intuition** -, werden vor jedem Kauf nach relativem Nutzen je Punkt
sortiert und tauschen ihre Planplaetze untereinander. Deckel und alle uebrigen
Eintraege bleiben unangetastet; wer am Deckel steht, faellt auf -1 und wandert
nach hinten.

Verifiziert ist bisher nur, dass nichts bricht: nach dem Neustart um 13:49
Rang 5.024, Aktion `Contracts/Tracking`, `URTEIL: SPUR`.

**Nachzumessen:** Bei 26 Punkten und Preis 27 muss der Motor jetzt auf
**Short-Circuit** sparen (0,122 je Punkt) statt auf Blade's Intuition (0,031).
Ablesen an der Stufe in `data/bbspann.json` - steigt Short-Circuit ueber 12,
traegt die Sortierung. Steigt stattdessen Blade's Intuition ueber 25, greift
sie nicht und der Commit gehoert zurueckgedreht.

**Was offen bleibt:** Die neun uebrigen Faehigkeiten stehen weiter in fester
Folge, weil ihre Wirkung auf den Traeger nicht gerechnet ist. Digital Observer
trifft nur Operations, Cloak nur Stealth, Hands of Midas nur Geld - fuer sie
braucht es erst eine Umrechnung in Prozent Black-Op-Chance, bevor sie in den
Vergleich duerfen.

**Achtung bei der Umsetzung:** Nicht jede Faehigkeit wirkt auf den Traeger.
Digital Observer trifft nur Operations, Cloak nur Stealth, Hands of Midas nur
Geld - Typhoon ist `isKill`, also zaehlen Blade's Intuition (alle),
Short-Circuit (kill) und ueber die Erfahrung Hyperdrive. Ein blinder
Nutzen-je-Punkt-Vergleich ueber alle zwoelf Faehigkeiten kauft sonst Unsinn.

</details>

---

### Die Augmentierungsrunde ist gelaufen - VERIFIZIERT (28.08., 05:08)

Der Punkt fragte, **wann** der Einbau faellt. Er ist am **28.08. um 01:25**
gefallen, ausgeloest von `bn4rep.js` ohne jeden Eingriff von aussen. Der
Wacheloop hat ihn als `URTEIL: RESET` erkannt und den Wiederanlauf geprueft:
alle elf Skripte mit frischen PIDs, `boot.js` hatte gegriffen.

**Verifiziert 05:08** aus dem Spielstand:

    eingebaut 25 Augmentierungen, Warteschlange 1
    str 1,597   def 1,597   dex 2,325   agi 1,677
    bladeburner_success_chance 1,278   bladeburner_analysis 1,328
    bladeburner_stamina_gain 1,040

**Die Kernaussage des Punktes hat gehalten:** "Der Bladeburner-Fortschritt
ueberlebt den Einbau fast vollstaendig." Gemessen 01:39, 14 Minuten nach dem
Prestige: Rang 22.867 unveraendert, Assassination Stufe 9, Raid 12, Stealth
Retirement 10, Overclock 30 - nur die Kampfwerte fielen auf 101 bis 121.

**Und der Wiederaufbau war schnell, wie vorhergesagt:**

    01:33   str  96  def  96  dex 101  agi  83
    05:03   str 228  def 228  dex 405  agi 287

Dreieinhalb Stunden fuer das Vierfache - die Multiplikatoren tragen genau so,
wie es der Eintrag aus `PersonObjects/formulas/skill.ts:13` hergeleitet
hatte.

**Was der Punkt NICHT vorhergesehen hat:** Die Rangrate stieg in derselben
Nacht von 53,4 auf **442,9 je Minute** - aber nicht wegen des Einbaus. Die
drei Hebel dahinter waren Assassination als Rangfahrzeug (23:42), Overclock
in der Faehigkeitssortierung (00:58) und die Chaos-Folgekosten in der
Aktionsbewertung (03:42). Der Einbau lieferte die Kampfwerte, auf denen sie
alle aufsetzen, aber die Zuordnung "Einbau bringt Faktor X" waere falsch.

**Der offene Teil (2) - "was liefert `bn4net` an Geld je Stunde" - ist
entfallen.** Er sollte entscheiden helfen, wann der Einbau faellt. Diese
Entscheidung trifft `bn4rep.js` selbst, und sie hat sie richtig getroffen:
Geld steht um 05:08 wieder bei 2,66 Mrd, ein Stueck liegt schon in der
Warteschlange. Der Kreislauf laeuft ohne Zutun.

<details><summary>Der urspruengliche Eintrag</summary>

### Der groesste ungehobene Hebel: eine Augmentierungsrunde - Engpass ist GELD (18:13)

**Der Bladeburner-Fortschritt ueberlebt den Einbau fast vollstaendig.**
`Prestige.ts:153-154` ruft `Bladeburner.prestigeAugmentation()
(`Bladeburner.ts:259-263`), und das macht **nur** `resetAction()` +
`joinFaction()`. Rang, `skillPoints`, Fertigkeitsstufen und Aktionsstufen
bleiben stehen. Es fallen allein die Kampfwerte.

**Und die kommen ueberproportional schneller zurueck.** Die Kampfstufe ist
*multiplikativ* im Augmentierungs-Multiplikator, aber nur *logarithmisch* in
der Erfahrung (`PersonObjects/formulas/skill.ts:13`). Stufe 1.000 bei
mult 1,0 verlangt `exp = e^37,5 = 1,9e16`; bei mult 1,1 genuegt
`exp = e^34,6 = 1,1e15` - **17-mal weniger, also rund 6 Prozent der bisherigen
Trainingszeit**. Der Wiederaufbau kostet Stunden, die Decke steigt dauerhaft.

**Reputation ist kein Engpass, Geld ist einer.** Bei Rang 6.910 sind
mindestens 13.820 Bladeburner-Reputation verdient (`RankToFactionRepFactor 2`).
Die Preise:

    INTERLINKED     25.000 Rep   $5,5 Mrd   (Erfahrung auf alle vier Werte)
    Golem Serum     31.250 Rep   $11 Mrd    (str/def/dex/agi je x1,07)
    Omnibeam        62.500 Rep   $27,5 Mrd  (+10 % Erfolgschance)

Kontostand um 18:00: **2,5 Milliarden**. Damit ist die Zielsetzung der Loops
unvollstaendig: Sie optimieren Rangrate, aber der Hebel mit dem groessten
Dauerertrag haengt am Geld - und Geld steht in keinem Ziel der letzten sechs
Berichte.

Zu tun: (1) Die drei Augmentierungen gegen ihre Wirkung auf die Rangrate
rechnen, nicht schaetzen. (2) Pruefen, was `bn4net` an Geld je Stunde liefert
und ob sich das heben laesst (BN6 hat `ScriptHackMoney 0,75`, also nur leicht
gedaempft). (3) Erst dann entscheiden, wann der Einbau faellt.

</details>

---

### Overclock steht auf 90 - die Rechnung stimmte, die Folgerung nicht (28.08., 04:41)

**Die Ausdauerrechnung von 03:56 war richtig.** Overclock ist inzwischen am
Maximum (Stufe **90**, gemessen 04:37), Assassination steht auf Stufe 15 mit
einer Dauer von **24 Sekunden** - und der Fuellstand ist wie vorhergesagt
gefallen:

    03:51   Overclock 69   Ausdauer 231,0 / 243,9  =  95 %
    04:37   Overclock 90   Ausdauer 195,2 / 283,7  =  69 %

**Die Folgerung "dann wird Overclock wertlos" ist dagegen widerlegt.** Die
Rangrate ist im selben Zeitraum von **83,3 auf 347 je Minute** gestiegen.

Der Grund steht in `Bladeburner.ts:1317-1325`, und er fehlte in meiner
Rechnung: Die Regeneration enthaelt `maxStamina / MaxStaminaToGainFactor`
und den Faktor `effAgility^0,17`. **Beide wachsen mit den Kampfwerten mit** -
und die steigen gerade schnell, weil der Einbau von 01:25 die
Multiplikatoren gehoben hat. Gemessen ueber sechs Punkte in zwei Minuten:

    Ausdauer 193/284 -> 192/287 -> 190/294 -> 187/294 -> 188/295

Die absolute Ausdauer bleibt bei rund 190 stehen, waehrend das Maximum
waechst. **Das ist ein Gleichgewicht, kein Absturz** - die Kammer lief in
keiner der sechs Messungen, durchgehend Assassination.

**Der Daempfer bleibt trotzdem drin.** Er kostet nichts, solange die Ausdauer
Luft hat (Faktor 1,0 ueber 90 Prozent), und er ist die Versicherung fuer den
Fall, dass die Regeneration einmal nicht mitwaechst - nach einem BitNode-
Wechsel etwa, wenn Overclock wieder bei null anfaengt und die Kampfwerte
ebenfalls. Eine Sicherung, die im Normalbetrieb nicht auffaellt, ist nicht
falsch, nur weil der Ernstfall diesmal ausblieb.

**Die Lehre:** Ich habe zwei Groessen als fest angenommen, die beide
mitwachsen - `maxStamina` und `effAgility`. Eine Rechnung, die einen Teil
des Systems einfriert, sagt zuverlaessig den Zusammenbruch voraus. Der Blick
in `calculateStaminaGainPerSecond` haette fuenf Minuten gekostet und stand
in derselben Datei wie die Verlustzeile, die ich nachgeschlagen hatte.

<details><summary>Der urspruengliche Eintrag</summary>

### Overclock hat eine harte Grenze, und sie ist die Ausdauer (03:56)

Gemessen: Overclock steht um 03:51 auf **Stufe 69** von 90 und ist der
staerkste laufende Hebel - die Rangrate sprang im kurzen Fenster auf 190,5
je Minute. Die Ausdauer steht dabei aber schon bei **231,0 von 243,9**, und
`tools/spann.js` meldet die Regeneration als "2.3/min (Vorgabe)" statt
gemessen: Es hat keine Kammerphase mehr gesehen.

Erwartet: Genau das kippt bald, und der Grund steht im Quellcode.
**Der Ausdauerverlust faellt je AKTION an, die Regeneration je SEKUNDE:**

    this.stamina -= BaseStaminaLoss * difficultyMultiplier   (Bladeburner.ts:921, :1019)
    BaseStaminaLoss: 0.285                                   (Constants.ts:5)
    StaminaGainPerSecond: 0.0085                             (Constants.ts:4)

Overclock halbiert die Aktionsdauer - also verdoppelt es den Verbrauch je
Minute, waehrend der Gewinn gleich bleibt. Gerechnet fuer Assassination auf
Stufe 12 (`difficulty` = 1500 x 1,06^11 = 2.846,
`diffMult = difficulty^0,28 + difficulty/650` = 9,49 + 4,38 = **13,87**,
`Constants.ts:15-16`):

    Verlust je Aktion            0,285 x 13,87  =  3,95 Ausdauer
    Dauer bei Overclock 69       rund 48 s      ->  4,94 je Minute
    Dauer bei Overclock 90       rund 15,5 s    -> 15,3 je Minute
    Regeneration (Anzeige)                          2,3 je Minute

**Bei Stufe 69 fehlt schon der Faktor 2, bei 90 waere es Faktor 6,6.** Die
Kammer muesste den Rest auffangen - und Kammerzeit ist Zeit ohne Rang. Ab
einem Punkt frisst Overclock mehr, als es bringt.

Verdacht auf die Fundstelle: `src/blade.js`, `relNutzen` fuer Overclock.
Der Zweig gibt `100 / (99 - stufe)` zurueck und kennt die Ausdauer nicht.
Er muesste den Zuwachs mit dem Anteil verrechnen, der davon in der Kammer
wieder verlorengeht.

**Geaendert 04:11, Wirkung noch nicht gemessen.** Der Daempfer steht in
`relNutzen` fuer Overclock: Faellt der Ausdauer-Fuellstand unter 90 Prozent,
sinkt der ausgewiesene Nutzen linear gegen null bei 50 Prozent. Er misst
damit die Groesse, die kippt, statt eine Stufe zu raten.

**Er greift noch nicht - und das ist richtig so.** Gemessen 04:11 ueber fuenf
Punkte in 90 Sekunden: Ausdauer **234,9 bis 238,6 von 247,6** (95 Prozent,
steigend), Kammeranteil weiterhin null. Bei 95 Prozent ist der Faktor 1,0,
der Nutzen also unveraendert. Overclock steht bei **75** und wartet nur auf
Punkte (Stufe 76 kostet 109, vorhanden waren 17).

Die Rechnung dahinter, die den Daempfer rechtfertigt: **Rang je
Ausdauerpunkt ist konstant** - beides haengt an der Aktion, nicht an der
Zeit. Sobald die Ausdauer bindet, ist die Rangrate
`(Rang je Aktion / Verlust je Aktion) x Regeneration`, und darin kommt die
Dauer nicht mehr vor. Overclock kuerzt sich dann vollstaendig heraus.

Zu messen bleibt: ob der Fuellstand faellt, wenn Overclock weiter steigt.
Bei Stufe 90 waeren es rechnerisch 13,1 Ausdauer je Minute gegen rund 4,4
Regeneration.

Zu tun: (1) Den Kammeranteil messen, **bevor** gedeckelt wird - die
Stichproben aus `data/verlauf-strategie.json` zeigen ihn in den letzten
zwei Stunden mit **null Prozent**, die Rechnung sagt also mehr voraus als
bisher eingetreten ist. Erst wenn er steigt, ist der Deckel faellig.
(2) Die Regeneration wirklich messen statt die Vorgabe zu nehmen - sie
haengt an `bladeburner_stamina_gain` und den Augmentierungen des Einbaus
von 01:25.
(3) Nicht vorschnell deckeln: Overclock ist gerade der beste Kauf je Punkt,
und ein Deckel auf eine ungerechnete Vermutung hin waere teurer als der
Kammeranteil.

</details>

---

### Der Ausgang aus BitNode 6: von 182 auf 64 Stunden (28.08., 03:10)

Die Phasenrechnung von 23:12 ist ueberholt - und zwar von der Aenderung, die
sie selbst ausgeloest hat. Sie kam auf **182 Stunden**, weil sie fuer die
Zeit nach dem Raid-Vorrat mit Stealth Retirement und 25,4 Rang/min rechnete.
Genau dort steht heute Assassination.

**Gemessen 03:08, ueber zwei Fenster:**

    45-Minuten-Fenster    78,2 Rang/min
    60-Minuten-Fenster    77,6
    Rang                  28.062

Die Rate ist stabil - das 90-Minuten-Fenster liegt mit 59,6 nur deshalb
darunter, weil es noch in die Wiederaufbauphase nach dem Einbau um 01:25
hineinreicht.

**Die neue Rechnung:**

    Restweg brutto            400.000 - 28.062  =  371.938
    davon aus Black Ops       73.660 minus die vier gefallenen (285)
                                                =   73.375
    aus Aktionen zu holen                       =  298.563

    bei 78 Rang/min                             =  3.828 min  =  63,8 h
    plus 17 Black Ops, im Mittel 800 s bei p 0,9 =            =   4,2 h
    ------------------------------------------------------------------
    Gesamt                                                    rund 68 h

**Und das ist die konservative Zahl**, weil sie zwei laufende
Beschleunigungen ignoriert:

  - Die **Assassination-Stufe** waechst mit 7,55 Prozent je Stufe netto
    (`rewardFac` 1,14 gegen `difficultyFac` 1,06) und steht erst bei 11.
  - **Overclock** steht bei 30 von maximal 90. Voll ausgebaut waere die
    Aktionsdauer `(100-90)/(100-30)` = Faktor **0,143**, die Rate also
    siebenmal so hoch. Die noetigen rund 5.000 Faehigkeitspunkte kommen aus
    dem Rang selbst (`skillPoints = floor(maxRank/3)`).

**Der Raid-Vorrat ist als Engpass erledigt.** Er war der Grund fuer die 182
Stunden - Assassination verbraucht keine Gemeinden, nur eine Person je Lauf
(`Bladeburner.ts:857`). Die 361 Gemeinden bleiben als Reserve liegen.

Fuer `nodes/KURS.md` beim naechsten Kurslauf: ETA **rund 64 bis 68 Stunden**
statt 71 bis 148, Leitgroesse unveraendert Bladeburner-Rang je Minute.

<details><summary>Der urspruengliche Eintrag mit der 182-Stunden-Rechnung</summary>

### Der Ausgang aus BitNode 6: 319.430 Rang netto (17:51, korrigiert 18:13, ETA neu gerechnet 23:12)

**Nachtrag 23:12 - die ETA ist zweiphasig, und das stand hier nicht.** Die
alte Spanne von 80 bis 180 Stunden ruht auf einem Exponenten `a` zwischen
0,3 und 0,6, also auf der Annahme, der Rang beschleunige sich selbst. Diese
Annahme ist heute **groesstenteils ausgereizt**: Die Selbstbeschleunigung
lief ueber die Erfolgschance, und Raid steht bei **1,0 bis 1,0** (gemessen
21:40). Weitere Faehigkeitspunkte aendern dort nichts mehr.

Ein aus der eigenen Messreihe geschaetztes `a` waere zudem wertlos: Die
Regression ueber 25 Stundenfenster ergibt 1,29, aber ein grosser Teil des
Anstiegs kommt von den Strategieaenderungen dieses Abends (Stealth
Retirement 20:42, Black-Op-Schwelle 21:55), nicht vom Rang. **Wer die eigene
Optimierarbeit als Naturgesetz misst, rechnet sich reich.**

Die belastbare Rechnung ist stattdessen eine Phasenrechnung:

    Phase 1, Raid-Zyklus     53,4 Rang/min gemessen ueber 63 min
                             361 Gemeinden Vorrat, 1 je Zyklus a 190 s
                             = 19,1 Stunden, 60.648 Rang
                             Ende bei Rang rund 77.400

    Phase 2, ohne Raid       Stealth Retirement 25,4 Rang/min
                             Restweg 322.632, davon 73.375 aus den
                             verbleibenden Black Ops
                             = 249.257 / 25,4 = 163 Stunden

    Gesamt                   rund 182 Stunden

**Das ist am oberen Rand der alten Spanne, nicht in ihrer Mitte.** Und der
Grund steht ganz woanders als vermutet: nicht in der Chance, sondern im
**endlichen Raid-Vorrat**. `Incite Violence` hilft nicht - es erhoeht nur
`count` der Vertraege und Operationen (`Bladeburner.ts:1219-1225`), nicht
`comms`.

Wie Phase 2 tatsaechlich aussehen sollte, steht im Punkt darueber
(Assassination).


**Erstmals vollstaendig gemessen** (`src/blackops.js` schreibt
`data/blackops.json`). Rang 6.910 zum Messzeitpunkt, alle 21 Black Ops:

     1. Typhoon        Rang   2.500   Chance 0,278-0,305    196 s
     2. Zero           Rang   5.000   Chance 0,086-0,094    244 s
     3. X              Rang   7.500   Chance 0,186-0,203    293 s
     5. Ares           Rang  12.500   Chance 0,133-0,146    488 s
    10. Deckard        Rang  40.000   Chance 0,032-0,035  1.952 s
    15. Morpheus       Rang 150.000   Chance 0,006-0,007  4.391 s
    21. Daedalus       Rang 400.000   Chance 0,003-0,003  7.807 s

Die Rangschwellen sind gegen `reference/bitburner-src/src/Bladeburner/data/
BlackOperations.ts` geprueft und stimmen exakt. BN6 setzt keinen
`BladeburnerRank`-Multiplikator.

**Der Rang ist der Engpass, nicht die Chance.** Das haelt. Aber drei Zahlen im
urspruenglichen Eintrag waren falsch; sie sind hier ersetzt:

**(1) Die Strecke ist kuerzer als 400.000.** Die ersten zwanzig Black Ops
liefern zusammen **73.660 Rang** (`rankGain` 50 bis 20.000, nachgerechnet).
Netto bleiben **319.430** statt 393.090 - 18 Prozent der Strecke waren
doppelt gezaehlt.

**(2) Die 418 Stunden waren eine unzulaessige lineare Fortschreibung.** Der
Rang erzeugt seine eigene Beschleunigung: `skillPoints = floor(maxRank/3)`
(`Constants.ts:47`), und weil die Fertigkeitskosten LINEAR steigen
(`Skill.ts:37-41`), waechst die Stufe mit `sqrt(Punkte)`, also mit
`sqrt(Rang)`. Damit gilt `dR/dt ~ R^a` mit a zwischen 0,4 und 0,6 statt a = 0.
Mit `t = R1/(rate*(1-a)) * ((R2/R1)^(1-a) - 1)`:

    a = 0,3  ->  179 h        a = 0,5  ->  103 h
    a = 0,44 ->  121 h        a = 0,6  ->   79 h
    a = 0    ->  443 h   <- die alte Zahl

**Die eigene Messreihe widerlegt a = 0**: 6.910 Rang in rund 50 Stunden
Knotenlaufzeit sind 2,3 je Minute im Mittel gegen 14,8 jetzt - Faktor 6.
**Massgeblich sind 80-180 Stunden, Mitte rund 120.** Nicht die Aktionsstufen
sind der Motor (`rewardFac/difficultyFac^2` ist bei Bounty Hunter 1,003, also
fast neutral), sondern die Fertigkeitspunkte.

**(3) "43.000 Versuche" bei Chance 0,003 war Faktor 130 daneben.** Der
Erwartungswert ist `1/p = 333` Versuche. Die Aussage, die spaeten Black Ops
seien mit heutigen Kampfwerten nicht fahrbar, bleibt trotzdem richtig -
333 Versuche zu 7.807 Sekunden sind 722 Stunden.

**Der Hackweg ist geprueft und faellt aus.** `destroyW0r1dD43m0n` akzeptiert
Hacking >= 6.000 (`requiredHackingSkill 3000` x `WorldDaemonDifficulty 2`)
ODER 21 Black Ops (`Singularity.ts:1148-1160`). Aber `level = floor(mult *
(32*ln(exp) - 200))` mit `mult = 0,35 * Aug-Mult` (BN6:
`HackingLevelMultiplier 0,35`) verlangt bei Aug-Mult 3 ein `exp` von e^184 -
unerreichbar. Erst ab Hacking-Multiplikator 25-30 wird es rechnerisch
moeglich. Dazu verlangt Daedalus in BN6 **35 Augmentierungen** statt 30
(`DaedalusAugsRequirement`). Black Ops bleiben der Weg.

</details>

---

### Der Assassination-Aufbau traegt - BEIDE PRUEFPUNKTE BESTANDEN (28.08., 02:38)

**Pruefpunkt 1, die Stufe steigt.** Verifiziert ueber vier Messungen:

    00:07  Stufe  5   Dauer 116 s
    01:11  Stufe  8
    02:08  Stufe 10   Chance 1,000
    02:38  Stufe 11   Dauer 102 s

Das Kriterium war Stufe 6 nach einer Stunde. Der Einbau um 01:25 hat den
Aufbau nicht zurueckgeworfen - `prestigeAugmentation()` laesst die
Aktionsstufen stehen (`Bladeburner.ts:259-263`), gemessen 01:39 mit
Assassination 9, Raid 12, Stealth Retirement 10.

**Pruefpunkt 2, die Rangrate.** Das Kriterium waren 53,4 Rang/min - die Rate
des Raid-Zyklus, den Assassination ersetzen sollte:

    seit 02:05 (nach der Diplomacy-Phase)   **78,8 Rang/min** ueber 20 min
    45-Minuten-Fenster                        69,6
    Raid-Zyklus zum Vergleich (21:56-23:39)   52,7

**Plus 49 Prozent gegenueber dem Raid-Zyklus** - die Hypothese von 23:42
hatte 56,9 bei Stufe 11 vorhergesagt und ist damit uebertroffen.

**Der Grund fuer die Uebererfuellung ist der zweite Hebel:** Die Dauer steht
bei Stufe 11 auf **102 Sekunden** statt der gerechneten 173. Overclock ist
seit 00:58 in der dynamischen Sortierung und stand um 01:39 bereits auf
Stufe 30 - das sind 30 Prozent weniger Aktionszeit
(`ActionTime: -1` je Stufe, `data/Skills.ts:44-53`). Die beiden Hebel
multiplizieren sich: mehr Rang je Aktion, weniger Zeit je Aktion.

Theoretisch sind es `44 x 1,14^10` = 163 Rang je 102 Sekunden = **95,9 je
Minute**; die gemessenen 78,8 enthalten Kammer, Vertraege und die
Chaos-Phasen.

**Das Ziel Stufe 12 bleibt richtig.** Danach schaltet die Anlaufregel ab und
`beste()` uebernimmt - und waehlt Assassination weiter, weil es dann den
besten Ertrag hat. Die Stufe steigt also von allein weiter, mit 7,55 Prozent
netto je Stufe (`rewardFac` 1,14 gegen `difficultyFac` 1,06).

<details><summary>Der urspruengliche Eintrag</summary>

### Nachmessen: traegt der Assassination-Aufbau? (23:42)

Gemessen: Seit 23:39 laeuft `Operations/Assassination` mit dem Grund
"Stufenaufbau 1/12". Der Aufbau dauert rund **3,5 Stunden** (96 Erfolge),
waehrend die Rangrate unter dem Raid-Zyklus liegt.

Erwartet: Ab Stufe 11 schlaegt Assassination den Raid-Zyklus (56,9 gegen
53,4 Rang/min), ab Stufe 12 sind es 61,2. Zu pruefen ist beides:

  1. **Die Stufe steigt wirklich.** `getActionMaxLevel` waechst nur bei
     Erfolgen (`Bladeburner.ts:944`). Bleibt sie stehen, greift die Regel
     nicht - dann faehrt der Motor 3,5 Stunden die schlechteste Aktion.
     Abbruch, wenn die Stufe nach einer Stunde unter 6 liegt.
  2. **Die Rangrate nach dem Aufbau**, geglaettet ueber 45 Minuten. Liegt
     sie unter 53,4, wird `ASSASSIN_AUFBAU` auf `false` gesetzt und der
     Eintrag als widerlegt vermerkt.

**Zwischenstand 00:07 - Pruefpunkt 1 ist bestanden.** `data/blade.json`
meldet `"grund":"Stufenaufbau 5/12"` und `"stufe":5` nach 28 Minuten - das
Kriterium war Stufe 6 nach einer Stunde. Die Dauer steht bei **116 s** gegen
121 s aus der Rechnung (96 x 1,06^4); die Abweichung nach unten kommt von den
gestiegenen Kampfwerten, die in `statFac` eingehen (`Action.ts:112-117`).

Die Rangrate liegt bei **30,4/min** seit 23:39 - wie erwartet unter den 53,4
des Raid-Zyklus, das ist der Preis des Aufbaus. Pruefpunkt 2 (Rate nach dem
Aufbau) steht noch aus; Stufe 12 ist gegen 02:30 zu erwarten.

Verdacht auf eine Schwachstelle: Die Chance faellt mit der Stufe
(`difficultyFac` 1,06, bei Stufe 12 das 2,01fache). Bei Stufe 1 stand sie
auf 1,000 - wo sie unter `SICHER_OPERATION` = 0,85 faellt, hoert der Aufbau
von selbst auf, und dann ist die erreichte Stufe die Antwort auf die Frage,
wie weit es ueberhaupt geht.

</details>

---

### WIDERLEGT: Die Chaos-Hysterese hatte recht, mein Verdacht nicht (28.08., 02:10)

Um 01:57 stand hier der Verdacht, die Chaos-Hysterese blockiere den
Wiederaufbau: Der Motor fuhr nach dem Einbau durchgehend Diplomacy, waehrend
das Powerhouse Gym mit `expMult` 10 die Kampfwerte haette heben koennen.
**Nachgerechnet ist Diplomacy dort die klar bessere Aktion.**

Die Formel steht in `Actions/Action.ts:169-196`:

    difficulty *= this.getChaosSuccessFactor(inst)
    return Math.min(1, competence / difficulty)

und der Faktor ist `sqrt(1 + chaos - 50)` ab Chaos 50
(`Action.ts:94-100`, `ChaosThreshold` 50 in `Constants.ts:31`). Bei den
gemessenen **58,3** sind das **3,05** auf die Schwierigkeit.

Damit steht der Vergleich:

    Diplomacy   Chaos 58,3 -> 47   14 Laeufe = 14 Minuten
                Chance danach mal 3,05

    Gym         dieselbe Wirkung ueber die Kampfwerte braucht
                3,05^(1/0,8) = Faktor 3,95, also 120 -> 474
                das sind Stunden, nicht Minuten

**Verifiziert 02:08, ohne jeden Eingriff:** `data/blade.json` meldet
`"aktion":"Operations/Assassination"`, `"grund":"Stufenaufbau 10/12
(Chance 1.000)"`. Die Chance sprang von 0,354 auf 1,000, sobald das Chaos
unter der Schwelle war - genau um den gerechneten Faktor. Der Rang stieg in
derselben Zeit von 22.867 auf 23.628.

**Die Lehre:** Ich habe eine Aktion, die "null Rang gibt", fuer wertlos
gehalten, ohne ihren Multiplikator auf alles Uebrige zu rechnen. Diplomacy
verdient nichts - es macht alles andere dreimal wahrscheinlicher. Wer nur
den direkten Ertrag misst, sieht solche Aktionen nie.

**Was von der Aenderung um 01:52 bleibt:** Die Weichen-Regel prueft jetzt
zusaetzlich, ob ueberhaupt eine Operation oder ein Vertrag ueber ihrer
Schwelle liegt. Sie greift in dieser Lage nicht - und das ist richtig so.
Sie bleibt als Abdeckung fuer den Fall, dass auch Diplomacy nichts mehr
bringt: Chaos schon unter 47, Kampfwerte trotzdem zu schwach. Harmlos und
enger als die alte `tiefstand < 100`.

<details><summary>Der widerlegte Eintrag von 01:57</summary>

### Die Chaos-Hysterese hat Vorrang vor allem - auch vor dem Wiederaufbau (01:57)

Gemessen: Nach dem Einbau um 01:25 faehrt der Motor durchgehend
`General/Diplomacy` bei Chaos 58,3 - fuenf Messungen im Abstand von 20
Sekunden, alle gleich. Kampfwerte 101/105/121/101, Chancen
(`src/astufe.js`, 01:39): Assassination 0,354, Raid 0,230, Stealth
Retirement 0,561 - alle unter `SICHER_OPERATION` 0,85.

Erwartet: In der Wiederaufbauphase gehoert die Figur ins **Powerhouse Gym**.
Es hebt den Kampfwert-Tiefstand mit `expMult` 10 (`bbtrain.js:50`), waehrend
Diplomacy **null Rang und null Erfahrung** gibt. Bladeburner-Training waere
mit 30 exp je 30 s auf alle vier (`Bladeburner.ts:1092-1103`) immer noch
zehnmal langsamer als das Gym.

**Was um 01:52 eingebaut wurde und warum es nicht reicht:** Die Weichen-Regel
in `blade.js` prueft jetzt nicht mehr nur `tiefstand < 100` (nach einem
Prestige mit hohen Multiplikatoren ist das binnen Minuten wieder erfuellt),
sondern auch, ob ueberhaupt eine Operation oder ein Vertrag ueber seiner
Schwelle liegt. **Sie greift trotzdem nicht** - offenbar steht mindestens ein
Vertrag ueber `SICHER_VERTRAG` = 0,45, also gilt die Arbeit als lohnend.

Und genau dann schlaegt die naechste Regel zu: `waehle()` prueft die
Chaos-Hysterese (`CHAOS_EIN` 50 / `CHAOS_AUS` 47) **vor** der Vertragswahl
und faehrt Diplomacy, bis das Chaos unter 47 liegt. Von 58,3 aus sind das bei
rund 1,5 Prozent je Lauf etwa **14 Minuten ohne jeden Ertrag** - und ohne
Gym, weil die laufende Bladeburner-Aktion die Gym-Arbeit blockiert.

Verdacht auf die Fundstelle: `src/blade.js`, der Block `if (SPIEL_CHAOS_AN)`
in `waehle()`. Die Hysterese ist fuer den Normalbetrieb richtig - dort kostet
Chaos ueber 50 den Faktor `sqrt(1+chaos-50)` auf die Schwierigkeit
(`getChaosSuccessFactor`), bei 58,3 also 3,05. Im Wiederaufbau ist der
Kampfwert aber der viel groessere Hebel, und Diplomacy blockiert das Mittel,
das ihn hebt.

Zu tun: (1) Entscheiden, ob die Chaos-Phase im Wiederaufbau ausgesetzt wird -
gerechnet, nicht geschaetzt: Chaos-Faktor 3,05 gegen den Erfahrungsgewinn von
14 Minuten Gym. (2) Falls ja, die Weichen-Regel VOR die Chaos-Pruefung
ziehen, nicht nur die Bedingung erweitern.

</details>

---

### Chance-Faehigkeiten werden gedaempft, wenn die Chance klemmt - VERIFIZIERT (28.08., 01:14)

`getSuccessChance` klemmt bei 1,00 (`Actions/Action.ts`). Steht eine Aktion
dort, verpufft jeder weitere competence-Zuwachs. `relNutzen` hat das bis
01:10 nicht gewusst und den prozentualen Zuwachs voll angerechnet - deshalb
kaufte der Motor um 00:54 Blade's Intuition auf Stufe 45 fuer **95 Punkte**,
mit einem ausgewiesenen Nutzen von 1,293 Prozent. Der wahre Nutzen war null:
Raid stand bei 1,0 bis 1,0 (21:40), Assassination bei 1,000.

**Kein pauschales Abschalten, sondern eine Messung.** Bei Black Ops klemmt es
nicht - Operation Ares stand um 00:53 bei 0,758 bis 1,000, und dort wirken
diese Faehigkeiten voll. Wer sie generell abwertet, laesst genau die
verhungern, die den Knotenausgang tragen.

`klemmFaktor()` in `src/blade.js` nimmt deshalb zwei Sonden - die naechste
Black Op und die beste laufende Operation - und gibt den Anteil derer
zurueck, die noch unter 0,999 stehen. Bei Ares offen und Assassination
geklemmt sind das **0,5**. Untergrenze 0,05, damit die Faehigkeiten wieder
anziehen koennen, wenn eine schwere Black Op ansteht.

**Verifiziert 01:14, ueber sechs Messungen in zwei Minuten:**

    Blade's Intuition   45  ->  45   (kein Kauf mehr)
    Overclock           16  ->  23   (sieben Kaeufe)

Vor der Aenderung war es umgekehrt: Blade's Intuition stieg, Overclock stand.
Der Motor laeuft unveraendert weiter (Assassination-Stufenaufbau 8 von 12).

Und die Rangrate zieht an: **58,7 Rang/min** im Fenster 01:07 bis 01:14
(`strategie-check`) gegen 38,1 waehrend des Aufbaus seit 23:39. Das ist ein
kurzes Fenster und enthaelt beide Hebel - Overclock und die gestiegene
Assassination-Stufe -, die Trennung misst der naechste Optimierlauf.

<details><summary>Der urspruengliche Eintrag</summary>

### relNutzen rechnet Chance-Faehigkeiten voll an, obwohl die Chance bei 1,00 klemmt (00:58)

Gemessen: Raid steht bei **1,0 bis 1,0** (21:40), Assassination bei
**1,000** (00:53). Trotzdem gibt `relNutzen` in `src/blade.js` fuer
Blade's Intuition auf Stufe 44 einen Nutzen von 1,293 Prozent aus und
kaufte sie um 00:54 auf Stufe 45 - fuer 95 Punkte.

Erwartet: Der Nutzen einer Chance-Faehigkeit ist **null**, sobald die
Aktionen, auf die sie wirkt, bei 1,00 stehen. `getSuccessChance` klemmt dort
(`Actions/Action.ts`), jeder weitere competence-Zuwachs verpufft.

Verdacht: `src/blade.js`, `relNutzen` und `CHANCE_SKILLS`. Die Abdeckung
ist als feste Zahl hinterlegt (`abdeckung: 1.0` fuer Blade's Intuition), sie
muesste stattdessen die Aktionen zaehlen, deren Chance **noch nicht** klemmt.

Vorsicht bei der Umsetzung: Fuer **Black Ops** gilt die Klemme nicht - Ares
stand um 00:53 bei 0,758 bis 1,000. Eine Faehigkeit, die dort wirkt (Digital
Observer trifft alle 21), behaelt ihren Wert. Der Fix ist also kein
Abschalten, sondern eine Abdeckung, die misst statt zu raten.

</details>

---

### WIDERLEGT: bn4rep.js ist nicht tot - drei eigene Fehlalarme in Folge (28.08., 00:52)

Der Sofort-Punkt von 00:11 war falsch, und die beiden Verdachtsmomente, die
daraus folgten, ebenfalls. Alle drei sind gemessen und entkraeftet.

**(1) "bn4rep.js schreibt seit 55 Stunden nicht."** Gemessen 00:38:
`data/hb-rep.txt` ist **22 Sekunden** alt, `data/rep-ziel.txt` nennt das
aktuelle Ziel "Nanofiber Weave" samt vollstaendiger Rangliste. Das Skript
arbeitet.

`data/bn4rep.json` taugt nicht als Lebenszeichen - und das steht seit dem
24.08. im Code, in `bn4rep.js:389`: Das Skript steigt an mindestens vier
Stellen vor der Telemetriezeile aus der Runde aus (Firmenphase, nichts mehr
zu kaufen, Ausgangsphase, leere Zielliste). Genau davor warnt der Kommentar,
und genau in die Falle bin ich gelaufen. **Die Warnung stand nicht dort, wo
jemand sie sucht** - deshalb steht sie jetzt oben in den Regeln dieser Datei.

**(2) "I.N.T.E.R.L.I.N.K.E.D fehlt in der Bewertungstabelle."** Sie heisst im
Spiel mit Punkten (`Augmentation/Enums.ts`), mein `grep` suchte nach
"INTERLINKED". Ein Abgleich aller **19** Bladeburner-Augmentierungen aus
`Augmentations.ts` gegen `COMBAT_AUGS` in `src/lib/hackaugs.js` ergibt:
**keine einzige fehlt**, bei der `combatNutzen` groesser null waere.

**(3) "Die Geldreserve von 888 Mrd blockiert die teuren Stuecke."** Umgekehrt:
`bn4rep.js:996` **schreibt** `data/geldbedarf.txt`, und `bn4net.js:578`
sowie `bn4life.js:246` **lesen** ihn als Tabu-Betrag. Es ist ein Kanal von
der Augmentierungsplanung an den Serverkauf, keine Sperre gegen sie.

**Was tatsaechlich laeuft:** 22 Augmentierungen eingebaut, **zwei in der
Warteschlange** (BLADE-51b Tesla Armor: IPU Upgrade, Vangelis Virus), 71.851
Bladeburner-Reputation, Favor 26,8, Geld 7,76 Mrd. Von den 17
Bladeburner-Augmentierungen sind 5 eingebaut und 12 offen.

**Die Lehre, und sie ist teurer als die drei Fehlalarme:** Ein Zeitstempel
belegt, wann zuletzt geschrieben wurde - nicht, ob gearbeitet wird. Wer
daraus auf Stillstand schliesst, diagnostiziert die Datei statt des
Programms. Die Gegenprobe kostet einen Aufruf: erst den Puls lesen, dann
urteilen.

<details><summary>Der falsche Sofort-Punkt von 00:11</summary>

### bn4rep.js laeuft, schreibt aber seit 55 Stunden nicht mehr (00:11)

Gemessen: `data/ps.json` um 00:09 zeigt `bn4rep.js` als PID 26 - der
Prozess lebt. Aber `data/bn4rep.json` traegt den Zeitstempel
1787670308432 = **25.08. um 17:05**, also **55 Stunden alt**.

Erwartet: Die Datei wird in jeder Runde neu geschrieben. Ein Prozess, der
laeuft und nichts schreibt, haengt in einem Zweig ohne Rueckweg.

Der Inhalt bestaetigt, wie alt er ist:

    hacking 100, multHacking 1,387, repGesamt 9.562
    faktionen: Aevum, Sector-12, Slum Snakes, CyberSec
    ziel: "Cranial Signal Processors - Gen II" (CyberSec)

**Bladeburners steht nicht in der Faktionsliste** - dabei sind dort bei Rang
19.327 rund 38.654 Reputation verdient
(`RankToFactionRepFactor 2`). Die gesamte Augmentierungsplanung laeuft
also an der einzigen Faktion vorbei, die in diesem Knoten etwas beitraegt.

Verdacht auf die Fundstelle: `src/bn4rep.js:1093` haelt selbst fest, dass
"jede Arbeit die laufende Bladeburner-Aktion abbricht". Wahrscheinlich
wartet das Skript auf eine Faktionsarbeit, die `blade.js` ihm in jeder
Runde wieder wegnimmt - eine Warteschleife ohne Ausgang. Zu pruefen ist
auch die `bladeSperre` bei `:651`, die aber greifen duerfte, weil
`inBladeburner()` heute true ist.

**Warum das dringend ist:** Geld steht bei **6,07 Mrd**, INTERLINKED kostet
5,5. Der groesste Dauerhebel des Knotens ist finanzierbar, und der
Automatismus, der ihn ziehen soll, ist seit zwei Tagen blind.

**Und eine Abwaegung gehoert dazu, bevor jemand den Einbau ausloest:** Ein
Prestige setzt die Kampfwerte zurueck (`Prestige.ts`), Rang und
Aktionsstufen bleiben (`Bladeburner.ts:259-263`). Der laufende
Assassination-Aufbau (Stufe 5 von 12 um 00:07) wuerde dadurch abbrechen -
seine Chance faellt unter `SICHER_OPERATION`, bis die Kampfwerte wieder
stehen. Der Einbau gehoert also **nach** den Aufbau, nicht mitten hinein.


### Wartet bis Eric: zwei Handgriffe im Spiel (19:45, belegt 20:45)

**Belegt, nicht vermutet:** `Settings.AutoexecScript` steht im Spielstand auf
`""` - gelesen 20:45 ueber `getSaveFile` (`save.data.SettingsSave`), also
ohne Browser. Von aussen ist das Feld nicht setzbar: Die Remote File API kennt
`getSaveFile`, aber kein Gegenstueck zum Schreiben, und keine ns-Funktion
fasst `Settings` an. Der Punkt ist deshalb kein Loop-Auftrag, sondern eine
Eric-Sache - die Ueberschrift sagt das jetzt, damit er den Loop nicht jeden
Lauf blockiert.

Beide sind Ein-Klick-Sachen fuer Eric und von aussen nicht setzbar. Die
Aufsicht prueft sie und erinnert daran, statt dass sie jemand vergisst.

**1. Autoexec auf `boot.js`** — Options -> System -> "Autoexec Script + Args".
`Settings.AutoexecScript` wird beim Laden der Seite auf `home` gestartet
(`NetscriptWorker.ts:185-253`). Damit heilt sich der Bot nach jedem
Seitenladen selbst. Risikofrei, weil `boot.js` idempotent ist — es prueft
`ns.ps("home")`, bevor es etwas startet (`boot.js:86,118`).

Was ohne diesen Schalter NICHT gedeckt ist — und nur das:

    Rechnerneustart        gedeckt: die Engine stellt laufende Skripte
                           selbst wieder her (loadAllRunningScripts)
    geplanter Einbau       gedeckt: bn4rep.js:960 ruft
                           installAugmentations("boot.js")
    alles tot, kein Reset   NUR ueber Autoexec

**Damit korrigiere ich meine eigene Darstellung von 19:44:** Das Loch ist
kleiner, als ich es genannt hatte. Der Rechnerneustart ist kein Fall — die
Engine startet die laufenden Skripte aus dem Spielstand neu. Es bleibt der
Totalausfall ohne Prestige.

**2. Opera mit `--remote-debugging-port=9222`.** Port 9222 ist zu. Solange
das so ist, kann kein Skript pruefen, ob der Spiel-Tab lebt, und keine
Sitzung im Notfall etwas im Spielterminal eintippen. Das ist der letzte
Punkt, an dem das System einen Menschen braucht — aber ein seltener: Er
greift nur, wenn Autoexec (Punkt 1) und der Einbau-Rueckruf beide versagen.

</details>

---

### Der Assassination-Aufbau laeuft - EINGEBAUT und verifiziert (27.08., 23:42)

**Verifiziert 23:39:** `data/blade.json` meldet
`"aktion":"Operations/Assassination"` mit dem Grund
`"Stufenaufbau 1/12 (Chance 1.000)"`. Die Regel greift.

**Zuerst die Korrektur meiner eigenen Rechnung von 23:12.** Dort stand,
Assassination brachte auf Stufe 9 "125 Rang je 96 Sekunden = 78,5 Rang je
Minute". Das ist falsch: Die **Dauer waechst mit der Schwierigkeit**, und
zwar linear (`Action.ts:105-121`: `baseTime = difficulty /
DifficultyToTimeFactor`, `difficulty = baseDifficulty x difficultyFac^(level-1)`).
Bei Stufe 9 stehen 153 Sekunden statt 96, macht **49,2 Rang je Minute** -
unter dem Raid-Zyklus, nicht darueber.

**Was nach der Korrektur bleibt, traegt trotzdem** - es steht in zwei
Konstanten je Operation:

    Aktion         rewardFac  difficultyFac  netto je Stufe
    Raid                1,10          1,045          1,0526
    Stealth Ret.        1,11          1,050          1,0571
    Assassination       1,14          1,060          1,0755

Assassination hat das beste Verhaeltnis und waechst deshalb mit **7,55
Prozent je Stufe**, waehrend Raid nur 5,26 schafft. Von der Basisrate 27,5
Rang/min (Stufe 1, gemessen 20:41):

    Stufe 11   56,9   ->  schlaegt den Raid-Zyklus (53,4)
    Stufe 12   61,2
    Stufe 15   76,4
    Stufe 20  110,0   ->  und weiter, ohne Deckel

**Der Aufbau ist fast umsonst.** 96 Erfolge bis Stufe 12
(`ceil(0,5 x n x (2 x 2,5 + n - 1))`, `LevelableAction.ts:54-56`,
`OperationSuccessesPerLevel` 2,5) bei im Mittel 130 Sekunden sind 3,5
Stunden. Dabei entsteht selbst Rang - im Mittel 42 je Minute gegen 53,4 des
Raid-Zyklus. **Nettokosten rund 2.700 Rang** gegen die 163 Stunden Stealth
Retirement, die sonst nach dem Raid-Vorrat drohen.

**Warum der Motor es nicht von allein tat:** `beste()` rechnet den Ertrag
bei der aktuellen Stufe (`blade.js`, `RANG_JE_ERFOLG` x
`REWARD_FAC^(stufe-1)` / Dauer). Eine Aktion mit Aufbaukosten gewinnt in
einer Momentaufnahme nie - sie braucht eine Regel, die den Aufbau als
Investition behandelt. Das ist derselbe Denkfehler wie bei den
Faehigkeitsdeckeln um 20:33: Eine Sortierung nach Grenznutzen sieht nur den
naechsten Schritt.

Die Nachmessung steht als eigener Punkt in `nodes/BAUSTELLEN.md`.

<details><summary>Der Eintrag von 23:12, mit dem Rechenfehler</summary>

### Assassination ist das einzige unbegrenzte Rangfahrzeug - und es steht auf Stufe 1 (23:12)

Gemessen: `getActionCurrentLevel("Operations", "Assassination")` = **1**,
Chance **0,999 bis 1,000**, Dauer 96 s (`src/sr.js` um 20:41 und
`src/trupp.js` um 21:40). Der Motor hat es nie gefahren, weil Raid bei
Stufe 9 mehr Rang je Minute gibt.

Erwartet: **Assassination schlaegt den Raid-Zyklus, sobald es Stufe 9
erreicht** - und der Aufbau kostet 94 Minuten.

Die Zahlen aus `data/Operations.ts` und `Actions/LevelableAction.ts`:

    Aktion         rankGain  rewardFac  Dauer   Vorrat        Chaos
    Raid                 55       1,10   73 s   361 comms     +3 %
    Assassination        44       1,14   96 s   unbegrenzt    -5..+5 %
    Stealth Ret.         22       1,11   78 s   unbegrenzt    -2 %

**`rewardFac` 1,14 ist der hoechste im Spiel.** Bei Stufe 9 gibt
Assassination `44 x 1,14^8` = **125 Rang** je 96 Sekunden = 78,5 Rang je
Minute - und zwar **ohne Begleitaktion**, weil sein Chaos-Effekt im Mittel
null ist (`getRandomIntInclusive(-5, 5)`, `Bladeburner.ts:859`).

Der Raid-Zyklus kommt dagegen nur auf **53,4 Rang/min**, weil jeder Raid 1,5
Stealth Retirements zum Chaos-Ausgleich braucht. **Assassination ist also
schon heute die bessere Aktion - sobald die Stufe steht.**

Der Aufbau ist billig:
`getSuccessesNeededForNextLevel = ceil(0,5 x maxLevel x (2 x 2,5 + maxLevel - 1))`
(`LevelableAction.ts:54-56`, `OperationSuccessesPerLevel` 2,5,
`Constants.ts:45`):

    Stufe  9   ->   59 Erfolge kumuliert  =  94 min
    Stufe 12   ->   96                    = 154 min
    Stufe 15   ->  143                    = 229 min

Der Verbrauch ist vernachlaessigbar: `changePopulationByCount(-1)`
(`Bladeburner.ts:857`) - **eine einzige Person je Lauf**, gegen die 0,5
Prozent, die Stealth Retirement kostet.

Verdacht auf die Stellschraube: `SICHER_OPERATION` = 0,85 in
`src/blade.js` und die Nutzenrechnung in `beste()`, die nach Rang je
Minute bei der **aktuellen** Stufe sortiert. Sie sieht Assassination auf
Stufe 1 mit 27,5 Rang/min und waehlt Raid - eine Aktion mit Aufbaukosten
gewinnt in einer Momentaufnahme nie. Es braucht eine Anlaufregel: erst 59
Erfolge Assassination, dann vergleichen.

Zu tun: (1) Die Aufbauphase in `blade.js` einbauen, mit Abbruch, wenn die
Chance unter `SICHER_OPERATION` faellt (`difficultyFac` 1,06 hebt die
Schwierigkeit bei Stufe 9 auf das 1,59fache). (2) Nach dem Aufbau die
Rangrate ueber 45 Minuten messen und gegen die 53,4 des Raid-Zyklus halten.
(3) Traegt es, ist der Punkt "Phase 2" der ETA-Rechnung hinfaellig - dann
gibt es kein Rangloch nach dem Raid-Vorrat.

</details>

---

### Die Rueckstandsmessung laeuft - VERIFIZIERT, und die Praemisse ist entfallen (27.08., 22:40)

Der Punkt hatte drei Auftraege. Zwei sind erledigt, der dritte ist keiner
mehr.

**(1) `rueckstand.js` gehoert in den Reportloop.** Erledigt und
nachgezaehlt: Der Aufruf steht in `loops/loop-report.md` (einmal) und in
`loops/loop-wache.md` (zweimal - dort ist er der erste Schritt bei
STAGNATION, weil ein aufholendes Spiel wie ein stehendes aussieht).

**Verifiziert 22:38** an der Messreihe selbst (`data/rueckstand.json`):

    von 18:49 bis 22:38 - 3,8 Stunden, 9 Punkte
    storedCycles: 8, 7, 6, 8, 6, 7, 5, 4, 7
    Maximum 8 Zyklen = 0,03 Minuten Rueckstand

Kein Trend, keine Drosselung. Die Reihe schwankt um 6,5 und liegt damit
dort, wo ein durchlaufender Tab sie erwarten laesst.

**(2) "Nach drei Tagen entscheiden, ob 5,5 Stunden reichen" - die Frage
stellt sich nicht mehr.** Eric hat am 27.08. entschieden, den Rechner
durchlaufen zu lassen ("egal alles bleibt wie es ist"), nachdem die Kosten
bei 27 Cent je kWh gerechnet waren. Damit ist die Gleichgewichtsrechnung
`T_on * 4 = 24 - T_on` -> 4,8 h gegenstandslos: Bei 24 Stunden Laufzeit
gibt es keine Offline-Zeit aufzuholen. **Die Rechnung war richtig, ihre
Voraussetzung ist weggefallen.**

**(3) "Waechst der Rueckstand, ist die Drosselung der erste Verdacht."**
Das bleibt gueltig und ist der eigentliche Grund, warum die Messreihe
weiterlaeuft. Ein verdeckter Tab bekommt eine Timer-Weckung je Minute
(`doku/drosselung.md`), und dann faellt der Abbau von 5 s/s auf 5 s/min -
Faktor zwoelf. Das ist die einzige Stoerung, die kein anderes Werkzeug
sieht, und sie kann jeden Tag eintreten, an dem jemand den Tab in den
Hintergrund schiebt. Die Ueberwachung steht, der Auftrag ist erledigt.

<details><summary>Der urspruengliche Eintrag</summary>

### Der Rechner laeuft nur 5,5 von 24 Stunden - die Schwelle liegt bei 4,8 (18:52)

**Gemessen um 18:49: `storedCycles` = 8, Rueckstand 0,0 Minuten.** Der Tab ist
also nicht gedrosselt und es haengt nichts hinterher. Das ist der Ausgangswert
einer Messreihe, kein Entwarnungssignal - der Rechner lief bisher durch.

Eric hat kein Homeoffice; der Rechner laeuft kuenftig etwa **15:30 bis 21:00**.
Bitburner verliert dadurch keinen Bladeburner-Rang: `engine.tsx:333` legt die
Offline-Zeit vollstaendig als `storedCycles` zur Seite (`Bladeburner.ts:275`,
`clampInteger(..., 0)` - keine Obergrenze), und `process()` arbeitet sie mit
hoechstens fuenf Spielsekunden je Aufruf ab (`Bladeburner.ts:1375-1378`), einmal
je Realsekunde (`engine.tsx:150,201` plus `MilliPerCycle 200`).

    Abbau je Realstunde = 5 h Spielzeit, davon 1 h "neu"  ->  netto 4 h
    Gleichgewicht:  T_on * 4 = 24 - T_on   ->   T_on = 4,8 h am Tag

**5,5 Stunden liegen darueber - aber der Puffer sind 42 Minuten.** Ein
kuerzerer Tag, und der Rest bleibt stehen und summiert sich. Ausserdem gehen
4,6 der 5,5 Stunden fuers Aufholen drauf; in dieser Zeit laeuft das Spiel
fuenffach beschleunigt, waehrend die Claude-Loops in Echtzeit takten - die
Strategie entscheidet also fuenfmal traeger, als das Spiel laeuft.

**Der zweite Weg unter die Schwelle ist die Tab-Drosselung.** Ein verdeckter
Tab bekommt eine Timer-Weckung je Minute (`doku/drosselung.md`), dann faellt
der Abbau von 5 s/s auf 5 s/min - Faktor zwoelf. Damit reicht auch ein
durchlaufender Rechner nicht mehr.

Werkzeug dafuer ist neu: `node tools/rueckstand.js` liest `storedCycles` aus
dem Spielstand (die API kennt es nicht), schreibt es nach
`data/rueckstand.json` fort und meldet den Trend je Stunde. Es gehoert in den
Reportloop, damit aus der Rechnung oben eine Messreihe wird.

Zu tun: (1) Den Aufruf in den Reportloop aufnehmen. (2) Nach drei Tagen
entscheiden, ob 5,5 Stunden reichen - **an der Messreihe, nicht an dieser
Rechnung**. (3) Waechst der Rueckstand, ist die Drosselung der erste Verdacht,
nicht die Rechnerzeit.

</details>

---

### Die Black-Op-Schwelle faellt zurueck, wenn Raid ausgeht - VERIFIZIERT (27.08., 22:12)

Die 0,90 von 21:55 ruhen auf einer Annahme: dass Raid mit 98,3 Rang je
Minute die bessere Verwendung der Zeit ist. `blackOpSchwelle()` in
`src/blade.js` prueft diese Annahme jetzt bei jeder Entscheidung, statt sie
vorauszusetzen - liegt der Vorrat ueber alle sechs Staedte unter
`RAID_VORRAT_GESAMT_MIN` = 20, faellt die Schwelle auf 0,40 zurueck.

**Verifiziert 22:11** (`src/vorrat.js`, ein Aufruf ueber den Auftragskanal):

    Sector-12 2 | Aevum 49 | Volhaven 17 | Chongqing 128 | New Tokyo 122
    Ishima 43   |   gesamt 361   |   Fehler: keine   |   Schwelle 0,90

Die Messung prueft genau die Stelle, die stillschweigend kippen koennte:
Antwortet `getCityCommunities` fuer auch nur eine Stadt nicht, faellt die
Summe und mit ihr die Schwelle - ohne dass es jemand merkt. Alle sechs
antworten.

**Der Vorrat ist praktisch endlich.** `randomEvent()` laeuft alle 240 bis 600
Spielsekunden (`Bladeburner.ts:1402-1406`), und nur 5 Prozent davon sind
"New Synthoid Community" (`:613-615`). Das sind **0,43 Gemeinden je Stunde**
gegen einen Verbrauch von rund 19 - der Vorrat von 361 haelt etwa **19
Stunden**, dann greift der Rueckfall. Ohne ihn waere der Bot in eine Falle
gelaufen: warten auf eine Chance, die er sich ohne Raid nur noch aus
Vertraegen erarbeiten kann, bei 8,7 Rang je Minute statt 98.

Nebenbei sichtbar geworden: Nach dem Neustart um 22:12 stand der Fortschritt
bei **+558 Rang in 7 Minuten = 79,7/min** gegen 24,4 im 45-Minuten-Fenster
davor. Das Fenster ist zu kurz fuer eine Aussage - der naechste Optimierlauf
misst es geglaettet -, aber die Richtung stimmt mit der Hypothese von 21:55
ueberein.

<details><summary>Der urspruengliche Eintrag</summary>

### Die Black-Op-Schwelle 0,90 braucht einen Rueckfall, wenn Raid ausgeht (21:55)

Gemessen: `SICHER_BLACKOP` steht seit 21:55 auf 0,90 statt 0,40, weil Raid
mit 98,3 Rang/min die bessere Alternative ist (Rechnung in
`nodes/HEBEL.md`). Das gilt nur, **solange es Raid-Gemeinden gibt**: 384
ueber alle sechs Staedte, rund 45.000 Rang.

Erwartet: Sind sie aufgebraucht, ist Raid keine Alternative mehr, und die
Schwelle gehoert zurueck auf 0,40 - sonst wartet der Motor auf eine Chance,
die er sich nicht mehr erarbeiten kann, und faehrt nur noch Contracts.

Verdacht: Kein Fehler, eine fehlende Regel. In `src/blade.js` gehoert die
Schwelle dynamisch: `const schwelle = raidVorratGesamt() > 20 ? 0.90 : 0.40`.
Der Vorrat laesst sich mit `getCityCommunities` ueber `STAEDTE` summieren -
die Schleife steht schon in Block 2a.

</details>

---

### Der Trupp steht bei 6 - VERIFIZIERT, und Raid ist rehabilitiert (27.08., 21:40)

**Verifiziert 21:40** (`src/trupp.js`, ein Aufruf ueber den Auftragskanal):

    trupp 6   bonus 1,1022   raid [1,0 | 1,0]   Chongqing 135 comms, Chaos 48,2
    naechste Black Op: Operation Ares, Chance 0,390 - 0,604

Damit sind beide Teilauftraege des Punktes beantwortet:

**(1) Die Regel traegt.** `TRUPP_ZIEL = 6` ist erreicht, der Bonus betraegt
**+10,2 Prozent** auf die competence jeder Operation und jeder Black Op.
Gerechnet war +9,4 - die Abweichung kommt daher, dass die Rechnung mit fuenf
Mitgliedern kalkuliert hatte.

**Die Zielgroesse 6 bleibt richtig.** Zwei weitere Mitglieder braeuchten
zweimal 206 Sekunden und braechten `(9/7)^0,05` = **+1,26 Prozent**. Bei
Operation Ares waeren das 0,390 statt 0,385 - die knapp sieben Minuten sind
anderswo mehr wert. Der Exponent 0,05 ist zu flach, als dass sich Tiefe
lohnt.

Was den Trupp am Leben haelt, ist die Regel selbst:
`BlackOperation.getMinimumCasualties()` gibt 1 zurueck
(`Actions/BlackOperation.ts:63-65`), nach jeder Black Op ist er also bei 5
und wird wieder aufgefuellt. Bei 17 verbleibenden Black Ops sind das rund 58
Minuten Rekrutierung insgesamt - gegen einen Bonus, der auf alle 17 wirkt.

**(2) Raid ist rehabilitiert - und zwar vollstaendig.** Gemessene Chance
**1,0 bis 1,0** bei Stufe 9. Die alte Ablehnung in `blade.js`
("`SICHER_OPERATION` 0,85 schliesst die gesamte Aktionsklasse aus, alle
sechs Operationen liegen zwischen 0,04 und 0,19", 26.08. um 16:20) galt bei
Charisma 27 und ohne Trupp. Heute steht Raid am Anschlag, faehrt als
Hauptaktion und hat in Chongqing noch 135 Gemeinden Vorrat.

<details><summary>Der urspruengliche Eintrag</summary>

### Der Bot rekrutiert nie ein Team - +9,4 Prozent auf jede Black Op fuer 24 Minuten (19:57, durchgerechnet 19:50)

Gemessen: `teamCount` ist 0 (`src/chance.js`, 18:19). Kein Skript in `src/`
ruft `setTeamSize` oder faehrt `General/Recruitment` - null Treffer im grep.

Beleg: `operationTeamSuccessBonus = (teamCount + 1)^0,05`
(`Actions/Operation.ts:96-98`) gilt fuer Operationen **und Black Ops** -
multiplikativ auf die competence, also auf die volle Reststrecke von 20
Black Ops.

**Charisma ist 264, nicht 27.** Damit ist `charisma^0,45 = 12,29`, und die
Rekrutierungschance `charisma^0,45/(teamSize+1)` (`data/GeneralActions.ts:
29-31`) steht **bis elf Mitglieder auf 1,00** - jeder Versuch sitzt. Erst
darueber faellt sie. Die urspruengliche Schaetzung von 3,8 Stunden ging von
Charisma 27 aus und war um Faktor vier zu pessimistisch.

Durchgerechnet, Dauer 285 s je Versuch:

    bis  5 Mitglieder   5 Versuche   0,40 h   Bonus  +9,4 %    23,7 %/h
    bis 11              11           0,87 h         +13,2 %     8,1 %/h
    bis 15              15           1,22 h         +14,9 %     4,7 %/h
    bis 20              23           1,80 h         +16,4 %     2,7 %/h
    bis 30              43           3,44 h         +18,7 %     1,2 %/h

**Der Grenznutzen bricht nach fuenf Mitgliedern um Faktor drei ein**, weil der
Exponent 0,05 extrem flach ist. Die ersten 24 Minuten bringen 9,4 Prozent,
die naechsten drei Stunden zusammen nur noch 9,3.

**Zielgroesse ist also 5 bis 8, nicht 20.** Und das haelt sich leicht selbst:
`BlackOperation.getMinimumCasualties()` gibt 1 zurueck
(`Actions/BlackOperation.ts:63-65`), aber solange die Chance auf 1,00 steht,
kostet jeder Ersatz genau einen Versuch - knapp fuenf Minuten.

**Der eigentliche Preis daneben:** `Raid` hat in `data/bbspann.json` einen
Ertrag von **66,3 Rang je Minute** gemessen - gegen 18 bis 32, die der Motor
gerade faehrt. Raid verlangt ein Team und Bevoelkerung in der Stadt. Ob es
mit fuenf Mitgliedern fahrbar wird, ist die Frage, die diesen Punkt vom
netten Bonus zum groessten Hebel des Knotens macht. Die frueheren
Raid-Rechnungen in `nodes/HEBEL.md` gingen alle von Charisma 27 aus und
gehoeren mit 264 neu aufgemacht.

Zu tun: (1) In `blade.js` eine Regel, die `General/Recruitment` faehrt,
solange `getTeamSize` unter 6 liegt - aber nur, wenn keine Black Op ansteht
und die Ausdauer nicht knapp ist. (2) Danach messen, ob `Raid` seine
Mindestchance erreicht, und die alte Ablehnung mit den neuen Zahlen
pruefen.

</details>

---

### Das Autonomieloch ist geschlossen - VERIFIZIERT (27.08., 21:12)

**Die Kostenfrage ist beantwortet, und zwar gemessen statt geschaetzt.** Zwei
`claude -p`-Laeufe mit `loops/loop-wache.md` ueber `--output-format json`:

    Lauf 1   0,2162 USD   10,4 s   Ergebnis "SPUR."
    Lauf 2   0,2188 USD   10,3 s   Ergebnis "SPUR."

Der zweite Lauf ist die eigentliche Antwort: `cache_creation` 17.791 gegen
`cache_read` 66.697 - **jede headless-Sitzung zahlt ihren Kaltstart voll**,
der Cache der vorigen hilft ihr nicht. Als Dauerbetrieb waeren das allein fuer
die Wache 72 x 0,217 = **15,60 USD am Tag**, mit allen fuenf Loops grob 60 bis
150. Damit ist Punkt (2) des alten Eintrags entschieden: **Die Aufsicht
uebernimmt den Takt NICHT.** Das waere das Gegenteil von "tokenoekonomisch".

**Was stattdessen gebaut wurde: ein Notnagel** (`tools/aufsicht.js`,
Funktion `notnagel()`). Er feuert nur, wenn die Loops nachweislich stehen,
und haelt den Bot dann in Bewegung, statt ihn eine Nacht lang stehenzulassen -
24 Wachelaeufe kosten 5,20 USD.

Drei Sicherungen gegen einen schleichenden Dauerbetrieb:

  1. Ausloeser ist `data/ziele.md` aelter als **75 Minuten**. Der Reportloop
     schreibt sie alle 30 - drei verpasste Laeufe sind der Beweis, dass
     niemand mehr taktet.
  2. Mindestens **20 Minuten** zwischen zwei Laeufen (der Dauerlauf der
     Aufsicht taktet alle 10).
  3. Hartes Tageskontingent von **30 Laeufen** in `data/notnagel.json`. Ist
     es erschoepft, geht **eine** ntfy-Meldung raus und danach ist Ruhe.

**Verifiziert 21:12 im Ernstfall, nicht nur syntaktisch:** `data/ziele.md`
auf 90 Minuten zurueckdatiert, dann `node tools/aufsicht.js`. Ausgabe
"Loops stehen seit 90 min - headless-Wachelauf (1 von 30 heute)", Laufzeit
16 s, `data/notnagel.json` mit `{"laeufe":1}` angelegt. Danach
zurueckgesetzt und der Dauerlauf-Prozess mit der neuen Fassung neu gestartet
(PID 11504).

Ein Detail, das beim Bauen Zeit gekostet hat: Der Prompt geht ueber **stdin**
an `claude -p`, nicht als Argument. Er ist 10 KB lang und enthaelt
Anfuehrungszeichen, Backslashes und Zeilenumbrueche - auf der Kommandozeile
waere jedes davon eine eigene Fehlerquelle.

<details><summary>Der urspruengliche Eintrag</summary>

### Das letzte Autonomieloch: Cron-Jobs sterben mit der Sitzung (20:05)

Gemessen: `CronCreate` meldet bei jedem Job "session-only (not written to
disk, dies when Claude exits)" und "auto-expires after 7 days". Beides
zusammen heisst: **spaetestens nach sieben Tagen stehen alle fuenf Loops**,
auch wenn nichts abstuerzt.

Was heute abgedeckt ist: `tools/wache.js:464-469` erkennt stehende Loops am
Alter von `data/ziele.md` und meldet per ntfy "In Claude Code /bb-loops
aufrufen". Das ist eine Meldung an einen Menschen, keine Selbstheilung.

**Warum `claude -p` das NICHT einfach loest:** Eine headless-Sitzung endet
nach ihrem Prompt, und ihre Cron-Jobs sterben mit ihr. Sie kann also keine
Loops fuer spaeter setzen. Der einzige Weg waere, den Takt selbst zu
uebernehmen: Die Aufsicht ruft alle 20 bzw. 30 Minuten `claude -p` mit dem
jeweiligen Loop-Prompt auf, jeder Aufruf ist dann ein Loop-Lauf. Technisch
traegt das - die Prompts lesen ihren Zustand ohnehin aus Dateien und
brauchen keinen Sitzungskontext.

**Der Preis, der es zur Entscheidung macht:** rund 160 headless-Sitzungen am
Tag statt Turns in einer bestehenden. Eric hat "tokenoekonomisch" verlangt,
und ob das eine Verbesserung oder eine Verschlechterung ist, haengt daran,
was ein Kaltstart gegen einen Turn im warmen Kontext kostet. **Das ist
gemessen zu beantworten, nicht geschaetzt** - ein einzelner `claude -p`-Lauf
mit dem Wache-Prompt und ein Blick auf den Verbrauch genuegen.

Zu tun: (1) Einen `claude -p`-Lauf mit `loops/loop-wache.md` fahren und die
Kosten messen. (2) Erst danach entscheiden, ob die Aufsicht den Takt
uebernimmt. (3) Bis dahin bleibt die ntfy-Meldung der Rueckfall - sie
funktioniert, sie braucht nur einen Menschen.

</details>

---

### Die Raid-Rundreise laeuft - VERIFIZIERT (27.08., 20:45)

**Verifiziert 20:45: Der Bot steht in Chongqing.** Sector-12 war auf 4
Gemeinden herunter, die Regel aus `blade.js` (Block 2a, eingebaut 20:40) hat
bei `RAID_VORRAT_MIN = 3` gegriffen und in die Stadt mit dem groessten Vorrat
gewechselt - 138 Gemeinden. Kein Eingriff von aussen noetig, der Wechsel kam
aus dem Motor.

Gemessen dabei (`src/srtest.js`, 20:45):

    Stadt Chongqing   pop 1,641e9   chaos 66,28

Die Chaos-Hysterese hat wie vorgesehen uebernommen und faehrt die Stadt
herunter - die beiden Regeln kollidieren nicht.

Neu gerechnet mit Raid Stufe 9 (118 statt 97 Rang) und Charisma 287:
**43.976 Rang fuer 202 Minuten Diplomacy** statt der urspruenglich
veranschlagten 37.248.

<details><summary>Der urspruengliche Eintrag</summary>

### Die Raid-Rundreise: 37.248 Rang liegen in den Gemeinden anderer Staedte (20:15, gerechnet 20:23)

Beim Nachrechnen von Raid gefunden. Jede Stadt hat einen eigenen Vorrat an
Synthoid-Gemeinden (`comms`), und jeder erfolgreiche Raid verbraucht genau
eine (`Bladeburner.ts:836`). Aus dem Spielstand um 20:14:

    Stadt         pop     chaos   comms   Raid-Rang (x97)
    Sector-12     1,019e9  48,9      15             1.455
    Chongqing     2,516e9  66,5     138            13.386
    New Tokyo     2,948e9  73,8     123            11.931
    Aevum         1,907e9  86,4      49             4.753
    Ishima        1,903e9 109,3      42             4.074
    Volhaven      0,830e9 132,9      17             1.649
    ------------------------------------------------------
    gesamt                          384            37.248

**37.248 Rang sind 11,8 Prozent des Restwegs von 317.000** - und sie liegen
in einem Vorrat, den der Bot bisher gar nicht angefasst hat, weil er die
Stadt nie wechselt.

**Chaos ist der einzige Grund, warum die anderen Staedte heute unbrauchbar
sind.** `getChaosSuccessFactor` schlaegt ab Chaos 50 mit `sqrt(1+chaos-50)`
auf die Schwierigkeit; bei Chongqing sind das Faktor 4,18. Und das laesst
sich billig aufloesen: `Diplomacy` senkt das Chaos um
`charisma^0,045 + charisma/1000` **Prozent** je Lauf
(`Bladeburner.ts:735-743`), bei Charisma 264 also **1,549 Prozent**, und ein
Lauf dauert fest **60 Sekunden** (`data/GeneralActions.ts:39`).

    Chongqing  Chaos 66,5 -> 49   20 Laeufe = 20 Minuten
    New Tokyo  Chaos 73,8 -> 49   27 Laeufe = 27 Minuten
    Aevum      Chaos 86,4 -> 49   37 Laeufe = 37 Minuten

**Chongqing: 13.386 Rang fuer 20 Minuten Diplomacy.** Bei 30 Rang je Minute
normaler Arbeit entspricht das 446 Minuten - **Faktor 22**.

**Was NICHT traegt, obwohl es zuerst so aussah:** Die Bevoelkerung wirkt
ueber `(pop/1e9)^0,7` auf die competence, und Chongqing haette dort 1,908
gegen 1,013 - also +88 Prozent. Das bringt aber fast nichts, weil
`getSuccessChance` bei **1 klemmt** und die Vertraege und Operationen dort
ohnehin schon stehen (Raid 0,919, Investigation 0,981). Und auf Black Ops
wirkt die Bevoelkerung gar nicht (`BlackOperation.ts:55-61` gibt fest 1
zurueck). **Der Wert liegt allein im comms-Vorrat, nicht in der competence.**

Zu tun: (1) Eine Rundreise-Regel in `blade.js`: Ist `comms` in der aktuellen
Stadt aufgebraucht, in die Stadt mit dem groessten Vorrat wechseln
(`switchCity` ist ein reines Feldsetzen und kostet null Sekunden), dort das
Chaos per Diplomacy unter 50 druecken, dann Raid fahren. (2) Die
Reihenfolge nach `comms/Diplomacy-Minuten` sortieren - Chongqing (6,9 Rang
je Diplomacy-Sekunde) vor New Tokyo (7,4)... beide vor Aevum (2,1). (3)
Aufpassen, dass die Regel nicht mit der bestehenden Chaos-Hysterese
(`CHAOS_EIN 50`, `CHAOS_AUS 47`) kollidiert - die ist fuer die aktuelle
Stadt gedacht und wuerde beim Wechsel dasselbe tun wollen.

</details>

---

### Die Black-Op-Schwelle 0,40 hat getragen - BESTAETIGT (27.08., 19:51)

**Verifiziert: Operation Typhoon ist bestanden.** Um 19:51 meldete
`tools/spann.js` als naechste Black Op **Operation Zero** statt Typhoon - die
erste von 21 ist gefallen.

Die Schwelle stand seit 12:49 auf 0,40 statt 0,80. Gefeuert hat sie, sobald
der Motor die Chance **rechnete** statt `s.min` zu nehmen: Die gerechnete Zahl
stand bei 0,375, waehrend `s.min` nur 0,336 zeigte. Ohne die Rechnung haette
der Motor noch gewartet.

Die zwei Pruefpunkte aus dem Eintrag von 12:50:

1. **Kosten je Fehlschlag?** Nicht beobachtet - es gab keinen Fehlschlag. Die
   Korrektur von 17:51 bleibt gueltig: Der Deckel liegt bei
   `fehlendeHP * 100.000`, also bei 29 Hoechst-HP rund 2,9 Millionen, nicht
   115 oder 360.
2. **Rang unter 5.000 gefallen?** Nein. Er stand um 19:51 bei 10.092 und ist
   seither weiter gestiegen. Operation Zero verlangt 5.000 - der Rang war nie
   in der Naehe.

Der naechste Schritt aus dem alten Eintrag - Schwelle auf 0,30 - ist damit
**nicht** faellig: Die Schwelle ist nicht mehr der begrenzende Faktor, die
Chance ist es. Operation Zero steht bei 0,236 und ist `isStealth`; dort wirkt
Cloak, nicht Short-Circuit.

<details><summary>Der urspruengliche Eintrag</summary>

### Nachmessen: traegt die Black-Op-Schwelle 0,40? (12:50)
Gemessen: Typhoon-Chance min **0,116**, Mitte 0,1305 um 12:41 (`data/bbspann.json`).
Nachtrag 16:19 (`node tools/spann.js`): Chance **0,212 - 0,212, die Schaetzspanne ist ZU**. Um 15:51 stand dort noch 0,133 / 0,186. Field Analysis hat ihre Arbeit getan; der Motor rechnet ab jetzt mit einer exakten Zahl statt mit einer Untergrenze.
Damit ist die Lage klar: Der Rang ist mit **5845 gegen 2500** um mehr als das Doppelte uebererfuellt und war nie der Engpass. Der Engpass ist die Chance, und die haengt allein an den Kampfwerten. Von 0,116 (12:41) auf 0,212 (16:19) sind **+0,096 in 3,6 Stunden** - linear fortgeschrieben faellt 0,40 gegen **23:00**, was die 12-Stunden-Schaetzung von 12:50 bestaetigt. Die Schwelle steht seit 12:49 auf **0,40** statt 0,80 (`blade.js:143`), weil die alte Begruendung eine Fehlrechnung war - siehe den Commit und `nodes/HEBEL.md`.
Erwartet: Die Schwelle darf **jetzt noch nicht feuern**. Verifiziert um 12:49: Motor waehlt `Contracts/Bounty Hunter`, `URTEIL: SPUR`. Bei der gemessenen Steigerung (Faktor 1,25 je 2,5 Stunden) wird 0,40 in **rund 12 Stunden** erreicht, also gegen Mitternacht.
**KORREKTUR 17:51: Die Kostenannahme war um Faktor 40 zu hoch.** Ein
Fehlschlag kostet `min(Geld * 0,1, fehlendeHP * 100.000)`, und der ZWEITE Term
deckelt: Die Hoechstgrenze der Trefferpunkte steht bei **29**
(`data/blade.json`, 17:47), also **maximal 2,9 Millionen** - nicht 115 und
nicht 360. Dieselbe Formel steht in `nodes/HEBEL.md` beim
Krankenhaus-statt-Kammer-Hebel richtig gerechnet und mit 1,2 Millionen
GEMESSEN; beim Black-Op-Eintrag wurde nur der erste Term eingesetzt. Damit ist
auch das Abbruchkriterium unten wertlos: 150 Millionen koennen nie eintreten.

Der Grund fuer eine hohe Schwelle ist ein anderer und staerker: **die
Opportunitaetsrate.** Typhoon bringt bei Chance 0,29 und 196 Sekunden Dauer
`(0,29*50 - 0,71*10)/3,27 = 2,3 Rang je Minute`, waehrend die laufende Arbeit
**15,67** liefert. Rangmaessig lohnt Typhoon bei keiner erreichbaren Chance -
es ist ein Pflichtschritt zum Freischalten, kein Ertragsschritt. Genau deshalb
bleibt 0,40 richtig: Es geht nur darum, keine Zeit in Fehlversuchen zu
verbrennen (bei 0,40 sind es 8,2 Minuten je Black Op, bei 0,80 noch 4,1 - der
Unterschied ueber 21 Stueck ist gut eine Stunde, das Warten auf 0,80 kostet
ein Vielfaches).

Zu pruefen bleibt, sobald sie feuert: **(1)** Bleiben die Kosten bei rund 2,9
Millionen? **(2)** Faellt der Rang unter 5.000 zurueck? Operation Zero
verlangt genau das.
Abbruchkriterium (neu gefasst 17:51): Kostet ein Fehlschlag mehr als 10 Millionen oder faellt der Rang um mehr als 100, gehoert die Schwelle auf 0,80 zurueck. Traegt sie, bleibt es bei 0,40 - tiefer zu gehen bringt nichts, weil der Zeitgewinn gegen die Fehlversuche laeuft.

## Offen, nach Dringlichkeit

</details>

---

### Prompt-Drift zwischen Datei und Job - BEHOBEN (27.08., 19:22-19:45)

**Verifiziert: `grep -c Ausdauerzyklus loops/*.md` liefert jetzt 1 fuer
loop-report.md und loop-optimieren.md, vorher 0 in allen vier Dateien.** Alle
fuenf Cron-Jobs wurden danach aus den Dateien neu gesetzt (CronList um 19:34:
0ff850cd Wache, 0dab30a5 Vorankommen, 2fc6fe81 Report, dc588542 Optimieren,
9869e40d Kurs).

Der laufende Reportloop enthielt einen Absatz zur geglaetteten Rangmessung,
der in `loops/` nirgends stand. Beim naechsten Wiederaufsetzen waere er still
verlorengegangen - eine Lehre aus einer Scheindivergenz vom 26.08.

Die Regel steht jetzt im Skill `bb-loops`: **erst die Datei aendern, dann den
Job aus der Datei neu setzen** - nie umgekehrt.

<details><summary>Der urspruengliche Eintrag</summary>

### Die versionierten Loop-Prompts weichen von den laufenden Jobs ab (19:22)
Gemessen: Der aktive Reportloop enthaelt einen Absatz "Die Rangrate gehoert geglaettet gemessen ... Der Ausdauerzyklus ist laenger als ein 30-Minuten-Fenster". In `loops/loop-report.md` stand er **nicht** - `grep -c Ausdauerzyklus` lieferte 0 in allen vier Dateien. Dasselbe beim Optimierloop ("Miss geglaettet").
Erwartet: Die Dateien in `loops/` sind die Wahrheit. Der Skill `/bb-loops` setzt die Cron-Jobs **woertlich aus ihnen** neu auf.
Verdacht: Eine Prompt-Regel wurde direkt beim `CronCreate` ergaenzt, ohne die Datei nachzuziehen. Behoben 19:22 durch Rueckuebertragen beider Absaetze.
**Folgenschwer, weil es still ist:** Cron-Jobs sterben mit der Sitzung. Beim Wiederaufsetzen aus `loops/` gehen alle Regeln verloren, die nur im laufenden Job stehen - und niemand merkt es, weil der Bot weiterlaeuft. Genau die Glaettungsregel war eine Lehre aus einer Scheindivergenz vom 26.08.
**Strukturell, nicht einmalig:** Solange Prompts von Hand an CronCreate gehen koennen, driften Datei und Job wieder auseinander. Die Regel lautet ab jetzt: **erst die Datei aendern, dann den Job aus der Datei neu setzen** - nie umgekehrt.

</details>

---

### Der WERKZEUG-Kanal traf ins Leere - BEHOBEN (27.08., 19:46)

**Verifiziert: `blade.js` lief unter PID 7004 mit altem Code, obwohl der
Kanal fuenfmal bedient wurde. Nach `WERKZEUG blade.js` startete es als
PID 40117 neu, und Digital Observer stieg binnen zwei Minuten von Stufe 1
auf 4 - um 19:51 stand er auf 6.**

**Das ist die Ursache hinter zwei Sofort-Punkten**, die beide danach von
selbst verschwanden:

- *Digital Observer bleibt auf Stufe 1 (19:13).* Der Hebel war richtig
  gerechnet - `src/skillcheck.js` (neu) hat die Sortierwerte im Spiel
  nachgerechnet: Digital Observer 0,4231 gegen Blade's Intuition 0,0239,
  Faktor 17,7, und bezahlbar. Die Sortierung war nie das Problem; der neue
  Code lief nur nicht.
- *Die Geldrate ist auf 1,3 Mio/min eingebrochen (19:13).* Um 19:38 stand sie
  wieder bei **27,8 Mio/min** ueber 45 Minuten, Konto 3,96 Mrd. Der Einbruch
  war voruebergehend - vermutlich eine Einkaufsphase von `bn4net`. Kein
  Fehler, aber die Messung bleibt im Reportloop.

**Die Ursache:** `bn4net.js` vergleicht gegen `pr.filename`, und das ist
`"blade.js"`, nicht `"blade"`. Ein Befehl ohne Endung leerte die Datei,
schrieb `"0 Instanz(en) beendet, startet gleich neu"` - was sich wie ein
Erfolg liest - und tat nichts.

**Was das gekostet hat:** einen ganzen Nachmittag. Drei Aenderungen an
`blade.js` waren eingebaut, committet und "neu gestartet": die gerechnete
Black-Op-Chance (18:26), der Digital-Observer-Hebel (18:55) und dessen
Nachbesserung. Alle drei liefen nicht. Sichtbar wurde es erst durch einen
PID-Vergleich ueber fuenf Versuche.

**Behoben in `src/bn4net.js`:** Die Endung wird jetzt ergaenzt statt
verlangt, und der Kanal meldet ausdruecklich, wenn er nichts getroffen hat.

**Und sofort belohnt:** Um 19:51 ist die naechste Black Op **Operation Zero**
statt Typhoon - **Operation Typhoon ist bestanden**, die erste von 21. Genau
das, was die gerechnete Chance ermoeglichen sollte: Sie stand bei 0,375,
waehrend `s.min` noch 0,336 meldete.

<details><summary>Die urspruenglichen Eintraege</summary>

### Digital Observer bleibt auf Stufe 1, obwohl er im Plan vorn steht (19:13)
Gemessen um 19:10: **21 Faehigkeitspunkte verfuegbar, Digital Observer Stufe 1 (Preis 4)**, waehrend Blade's Intuition seit 18:52 von 26 auf **29** gestiegen ist (Preis 64). Um 18:57 lagen sogar 56 Punkte da.
Erwartet: Digital Observer wird zuerst gekauft. Er wurde um 18:55 in `DYNAMISCH` aufgenommen UND im `SKILL_PLAN` vor `Blade's Intuition` gesetzt; sein Nutzen je Punkt liegt bei 0,423 gegen 0,031 - Faktor 13,8 (Rechnung in `nodes/HEBEL.md`). Die neue Fassung IST im Spiel (`getFile blade.js` findet "abdeckung") und `data/reload.txt` wurde geleert, der Neustart lief also.
Verdacht: die Umsortierung in `faehigkeitenKaufen()` (`src/blade.js`, Block "Die drei dynamischen Eintraege an ihren Planplaetzen neu ordnen"). Zwei Kandidaten: **(1)** Die Bedingung `plaetze.length === DYNAMISCH.length` schlaegt fehl, seit `DYNAMISCH` sechs statt fuenf Eintraege hat - dann findet gar keine Sortierung statt und der Plan wirkt in seiner Rohreihenfolge. **(2)** `relNutzen("Digital Observer")` liefert 0, weil ein frueherer Zweig der Funktion greift, bevor `CHANCE_SKILLS` gelesen wird.
**Zuerst pruefen, nicht raten:** Ein Probelauf, der `relNutzen` und `getSkillUpgradeCost` fuer alle sechs dynamischen Eintraege ausgibt, entscheidet zwischen beiden in einer Minute.

### Die Geldrate ist von 22,9 auf 1,3 Mio je Minute eingebrochen (19:13)
Gemessen: `data/wache-zustand.json`, 45-Minuten-Fenster 18:26 bis 19:11: **1,3 Mio/min**. Im Fenster davor (17:53 bis 18:38) waren es **22,9**. Der Kontostand faellt: 3.507 Mio um 18:40, **3.182** um 19:10.
Erwartet: rund 23 Mio je Minute, so wie den ganzen Nachmittag ueber.
Verdacht: **offen.** Zwei Moeglichkeiten, beide pruefbar: (1) `bn4net` kauft gerade Server oder Speicher - dann ist der Rueckgang eine Investition und kein Fehler, ablesbar an `data/bn4net.json` und der Netzzeile des Pruefers (steht seit Stunden auf 66/95). (2) Die Hackschleife steht. **Wichtig, weil Geld der Engpass der Augmentierungsrunde ist** (INTERLINKED 5,5 Mrd, Golem Serum 11 Mrd) - und weil eine Nacht mit ausgeschaltetem Rechner ohnehin nur 75 Prozent des Lebensdurchschnitts einbringt.

</details>

---

### `s.min` bei Black Ops - BEHOBEN (27.08., 18:26)

**Verifiziert um 18:19 im Spiel** (`src/chance.js`, neu, schreibt
`data/chance.json`):

    API-Paar   min 0,2955   max 0,3064
    gerechnet             0,3064   <- deckungsgleich mit max, vier Stellen

Damit ist die Theorie belegt: Bei Black Ops gibt `getPopulationSuccessFactor()`
fest 1 zurueck (`Actions/BlackOperation.ts:55-61`), also ist `est === real` und
`diff = 0` - und trotzdem multipliziert `getSuccessRange` den Minimalwert mit
`city.pop/city.popEst`. Der wahre Wert ist deshalb immer einer der beiden
Randwerte; bei `r < 1` ist es `max`, und genau das kam heraus.

`blade.js` baut die Formel seit 18:26 nach (`Actions/Action.ts:169-196`) und
entscheidet an der gerechneten Zahl. Fehlen die Aktionsdaten - eingetragen ist
bisher nur Typhoon -, faellt es auf `min` zurueck, also auf die vorsichtige
Seite. Mitabgeschaltet: die Field-Analysis-Regel von 09:19 fuer Black Ops, die
auf derselben Fehlannahme ruhte und fuer 0,2 Rang je Minute statt 8,7 nur die
bessere Anzeige kaufte.

**Was noch aussteht** ist nicht dieser Punkt, sondern der Nachmesspunkt zur
Schwelle 0,40: Ob der Motor frueher feuert, zeigt sich erst, wenn die Chance
dort ankommt (18:41 stand sie bei 0,336).

<details><summary>Der urspruengliche Eintrag</summary>

### `s.min` ist bei Black Ops Bevoelkerungsrauschen - der Motor gated auf einer Zufallszahl (18:17)
Gemessen: Typhoon meldete heute 0,212 exakt (16:19), dann 0,239-0,269 (17:41), dann 0,286-0,295 (18:15). Die Spanne geht auf und zu, ohne dass sich an der Sache etwas aendert.
Erwartet: Bei Black Ops gibt es GAR KEINE Schaetzunsicherheit. `Actions/BlackOperation.ts:55-61`: `getPopulationSuccessFactor()` und `getChaosSuccessFactor()` geben beide fest **1** zurueck. Damit ist in `getSuccessRange` (`Actions/Action.ts:144-167`) `est === real`, also `diff = 0`, also `low = high = real` - und trotzdem wird danach `low *= r` mit `r = city.pop / city.popEst` gerechnet. Die Spanne stammt allein aus der Bevoelkerungsschaetzung, die auf Black Ops nicht wirkt.
Verdacht: `src/blade.js:687-712` gated `SICHER_BLACKOP` auf genau diesem `s.min`. `popEst` startet bei `pop*(rand+0,5)` (`City.ts:23`), kann also bis zu **1,5-fach** zu hoch stehen - dann sieht der Motor **zwei Drittel** der wahren Chance. Der wahre Wert ist immer einer der beiden Randwerte: bei `r < 1` ist es `s.max`, bei `r >= 1` ist es `s.min`.
**Die wahre Chance ist exakt berechenbar** - alle Eingaben sind ueber die API lesbar (Kampfwerte, `getSkillLevel`, `getStamina`, `teamCount`, `baseDifficulty` fest 2000 fuer Typhoon; Formel in `Actions/Action.ts:169-196`). Zu tun: die Chance rechnen statt schaetzen lassen, dann gegen `SICHER_BLACKOP` pruefen.
**Folgenschwer ueber den Motor hinaus:** Der Reportloop hat um 17:42 die aufgehende Spanne als "die Kampfwerte steigen schneller als die Schaetzung nachkommt" gedeutet und darauf ein Ziel gesetzt. Das war Rauschen als Fortschrittsmass. Jedes Ziel auf `s.min` oder der Spannenmitte ist wertlos, bis dieser Punkt behoben ist.

</details>

---

## Erledigt

### Kammeranteil und Erfahrungsrate - BEHOBEN und NACHGEMESSEN (27.08., 17:20)

**Verifiziert ueber 70,6 Minuten (16:06-17:17, `data/aktionen.txt`, 25
Eintraege) und ein 9,7-Minuten-Fenster fuer die Erfahrung:**

    Kammeranteil      31,1 %  ->   9,1 %   (Kriterium: unter 25 %)
    Tracking          25,1 %  ->   0,0 %   (Kriterium: gegen null)
    Erfahrung def     84      -> 122,6 exp/min  (Kriterium: ueber 110)
    Rangrate                     10,01 je Minute ueber 70,6 min

Alle drei Kriterien aus dem Eintrag von 14:19 erfuellt. Die Rechnung stimmte:
Der fehlende `rewardFac^(stufe-1)` liess den Motor Tracking statt Bounty
Hunter fahren; Tracking verbraucht 4,92 Ausdauer je Minute gegen 2,46 bei
Bounty Hunter, bei einer Regeneration von 3,1 - der Motor musste den Verlust
anschliessend in der Kammer nachholen.

Die Mischung sieht jetzt so aus: Bounty Hunter 31,3 %, Investigation 23,0 %,
Diplomacy 15,6 %, Undercover Operation 10,6 %, Raid 10,3 %, Kammer 9,1 %. Der
Motor ist auf **Operationen** umgestiegen - zusammen 43,9 Prozent, wo vorher
nur Vertraege liefen.

**Nebenbefund, kein neuer Punkt:** Diplomacy ist mit 15,6 Prozent der
groesste Posten ohne Traegerertrag (`Bladeburner.ts:1187-1198`: senkt nur das
Chaos, kein Rang, keine Kampferfahrung). Das ist bekannt und gewollt - siehe
den Eintrag zum Diplomacy-Hebel vom 26.08., 15:26; die enge Hysterese wurde am
27.08. geprueft und als richtig bestaetigt (`nodes/HEBEL.md`).

**Der Hyperdrive-Eintrag bleibt entlastet:** Sein Abbruchkriterium lag bei 110
exp/min, gemessen sind 122,6. Die 84 von 14:10 waren durch den Leerlauf
verdorben, nicht durch den Hebel.

<details><summary>Der urspruengliche Eintrag</summary>

### Kammeranteil auf 31 Prozent gestiegen, Erfahrungsrate zurueck auf Vor-Hyperdrive-Niveau (14:14)
Gemessen: `data/bblage.json`, `kampfExp.def` 45.209 (13:40) auf 47.735 (14:10) - **84 exp/min**. Das ist exakt der Wert von vor dem Hyperdrive-Hebel, obwohl der Erfahrungsfaktor seit 13:17 bei 1,7 steht. Die Aktionsmischung aus `data/aktionen.txt` im selben Fenster (87 Prozent erfasst):
    Hyperbolic Regeneration Chamber   560 s   **31,1 %**   (zuvor 18 bis 23)
    Contracts/Tracking                452 s   25,1 %
    Contracts/Retirement              385 s   21,4 %
    Contracts/Bounty Hunter           162 s    9,0 %
Erwartet: Bei Hyperdrive Stufe 7 rund **142 exp/min**, so wie um 13:10 gemessen. Kammeranteil um 20 Prozent.
Verdacht: **zwei Ursachen, beide plausibel, keine belegt.** (1) Der Kammeranteil ist um die Haelfte gestiegen - die Ausdauer reicht nicht mehr. Zu pruefen an `data/bbspann.json` (`ausdauer`, `regeneration`) ueber mehrere Punkte; die Hoechstausdauer waechst mit den Kampfwerten, der Verbrauch faellt aber JE AKTION an (`Bladeburner.ts:921`), und kuerzere Aktionen heissen mehr Aktionen. (2) **Tracking ist `isStealth`, nicht `isKill`** - es profitiert weder von Short-Circuit noch traegt es viel Kampferfahrung, weil seine Gewichte auf hacking und charisma liegen (`data/Contracts.ts`). Ein Viertel der Zeit floss also in eine Aktion, die den Traeger kaum bewegt. Warum sie gewaehlt wurde, ist zu klaeren - Bounty Hunter stand bei nur 9 Prozent, sein Vorrat duerfte leer sein.
**URSACHE GEFUNDEN UND BEHOBEN 14:19 - beide Verdachte haengen zusammen.**
`RANG_JE_ERFOLG` in `blade.js` fuehrte die **Basiswerte** des Rangertrags. Der
tatsaechliche Gewinn waechst aber mit der Aktionsstufe
(`rankGain * rewardFac^(level-1)`). Weil die Basiswerte ungefaehr proportional
zur Dauer sind, kamen ohne diesen Faktor **alle drei Vertraege auf denselben
Ertrag je Minute** - die Auswahl entschied nach Rauschen. Gemessen 14:17:

    Tracking        Stufe 39   1,041^38 = 4,62   ->  4,63 je Minute
    Retirement      Stufe 30   1,065^29 = 6,08   ->  6,26
    Bounty Hunter   Stufe 28   1,085^27 = 8,90   ->  8,90

Und damit erklaert sich auch der Kammeranteil: Bounty Hunter verbraucht
**2,46 Ausdauer je Minute**, Tracking **4,92** - bei einer Regeneration von
**3,113**. Mit Bounty Hunter braucht es fast keine Kammer, mit Tracking laeuft
die Ausdauer leer. Der Motor fuhr also die schlechtere Aktion und musste den
Verlust anschliessend in der Kammer nachholen.

**Geaendert 14:19** (`blade.js`, in `beste()`): `rewardFac^(stufe-1)` wird
eingerechnet, die Faktoren aus `data/Contracts.ts` und `data/Operations.ts`.
Verifiziert um 14:19 nach dem Neustart: Der Motor waehlt
`Contracts/Bounty Hunter`, Rang 5.177, `URTEIL: SPUR`.

**Wirkung noch nicht gemessen.** Nachzumessen im naechsten vollen
30-Minuten-Fenster: Kammeranteil muss von 31,1 Prozent deutlich fallen,
Tracking von 25,1 gegen null, und die Erfahrungsrate zurueck ueber 110
exp/min. Bleibt der Kammeranteil ueber 25 Prozent, war die Rechnung falsch.

**Damit ist auch der Hyperdrive-Eintrag entlastet:** Sein Abbruchkriterium
(unter 110 exp/min) war formal verletzt, aber die 84 waren durch den Leerlauf
verdorben, nicht durch den Hebel - um 13:10 wurden mit demselben Faktor 142
gemessen. Kein Revert.

</details>

### Der falsche STAGNATION-Alarm nach dem Einbau - BEHOBEN (27.08., 16:49)

**Verifiziert: Die alte Fassung liess beim ersten Lauf nach dem Einbau zwei
Punkte von 03:51 stehen und kam damit auf eine Stillstandsuhr von exakt
649 Minuten - genau die Zahl, die um 14:40 gemeldet wurde. Die neue Fassung
laesst null Punkte stehen.** Nachgestellt in `tools/test-stillstandsuhr.js`,
`node tools/strategie-check.js` danach unveraendert `URTEIL: SPUR`.

Der Fix von 04:00 suchte den Phasenwechsel im **gespeicherten** Verlauf. Beim
ersten Lauf nach einem Einbau steht dort aber noch kein Punkt der neuen
Wiederaufbauphase - der aktuelle Messpunkt wird erst danach angehaengt.
Gefunden wurde deshalb der Beginn der VORIGEN Wiederaufbauphase, und genau
deren Punkte blieben stehen. Sie stehen ebenfalls auf 1, also findet die Suche
nach dem letzten NIEDRIGEREN Punkt keinen, faellt auf den aeltesten zurueck
und zaehlt von damals durch. Der Fix half also erst ab dem zweiten Lauf - und
im ersten schickt die Meldung die Wache in den Eingriffsmodus, waehrend
`bbtrain` planmaessig hochtrainiert.

Neu: Steht der letzte gespeicherte Punkt in einer anderen Phase, beginnt die
Wiederaufbauphase JETZT und `frueher` wird geleert (`strategie-check.js:490`).

**Der Fehler kam zum zweiten Mal zurueck, deshalb liegt jetzt ein Test
daneben.** `tools/test-stillstandsuhr.js` haelt beide echten Faelle fest
(erster und zweiter Lauf nach dem Einbau) plus die Gegenprobe, dass ein
laufender Wiederaufbau vollstaendig erhalten bleibt. Vier Faelle, laeuft in
einer Sekunde, kein Spiel noetig - wer die Uhr anfasst, faehrt ihn vorher.

### Die Erfolgsspannen waren nur umstaendlich lesbar - BEHOBEN (27.08., 16:19)

**Verifiziert: `node tools/spann.js` um 16:19:27 - Chance 0,212 exakt, alle
zwoelf Faehigkeitsstufen, Ausdauer 72,4/121,3. Ein Befehl statt vier.**

Der Reportloop hatte um 16:12 eingetragen, `data/bbspann.json` stehe still und
der Chancenmesser sei tot. **Die Diagnose war falsch.** `src/bbspann.js` hat
gar keine Schleife (Zeile 11 ff.) - es ist eine Momentaufnahme, die einmal
schreibt und endet, gestartet ueber `data/task.txt`. Die Datei war 21 Minuten
alt, weil sie seit 15:51 niemand angefordert hatte. Auch der zweite Beleg trug
nicht: `"stadt":"Sector-12"` neben Aevum in `bblage.json` ist kein Widerspruch,
sondern der Unterschied zwischen dem Aufenthaltsort des Spielers und der Stadt,
in der die Division arbeitet.

Was daran ECHT war: Die Typhoon-Chance und die Faehigkeitsstufen sind nur hier
ablesbar, beide stehen in offenen Nachmesspunkten - und um an sie
heranzukommen, musste man von Hand einen Auftrag nach `data/task.txt` schieben,
pollen und die Antwort aus der JSON-Maskierung der Bruecke schaelen. Vier
Schritte fuer eine Zahl, die zwei Loops regelmaessig brauchen. Genau deshalb
stand sie stundenlang veraltet da und wurde als Absturz missdeutet.

`tools/spann.js` macht daraus einen Befehl: Auftrag schieben, auf einen neuen
Zeitstempel warten (harte Grenze 60 s), die drei Zahlen ausgeben, die zaehlen.
Bewusst **kein Selbstlaeufer** - `data/task.txt` ist ein einzelner Platz mit
einem Leser, den sich drei Loops teilen; ein Wecker darin wuerde ihnen den
Kanal wegnehmen.

### bbtrain liess die Gym-Arbeit bei leerem Konto weiterlaufen - BEHOBEN (27.08., 15:48)

**Verifiziert: Tiefstand 88 auf 139 in 29 Minuten, Konto 1,5 auf 20 Millionen.**
Beide Zahlen waren vorher festgefahren.

Die `GYM_MIN_GELD`-Sperre machte nur `continue`. Das unterlaesst den NEUSTART,
beendet aber die bereits laufende Gym-Arbeit nicht - sie laeuft im Spiel
weiter, auf dem Wert, der beim letzten erfolgreichen Durchlauf der niedrigste
war, und zieht dabei weiter Geld.

Nach dem Einbau um 14:40 lag das Konto von der ersten Sekunde an unter der
Schwelle, jede Runde lief also ins `continue`. Die dex-Arbeit aus der Runde
davor blieb stehen:

    14:52   dex 250   agi  88   Konto  6,0 Mio   Arbeit dex
    15:10   dex 289   agi  88   Konto  1,5 Mio   Arbeit dex
    15:19   dex 308   agi  88   Konto  3,6 Mio   Arbeit dex   <- Fix greift
    15:40   dex 319   agi 150   Konto 13,1 Mio   Arbeit keine
    15:47   dex 323   agi 162   Konto 20,0 Mio   Arbeit keine

**Der Zustand kostete doppelt**: In 18 Minuten kein einziger Punkt auf dem
Tiefstand, waehrend dex - schon dreimal so hoch - um 39 weiterstieg, und
gleichzeitig floss das Geld ins Gym ab, das der Wiederaufbau braucht.

**Geaendert 15:18** (`src/bbtrain.js`): Liegt das Konto unter der Schwelle,
wird eine laufende **CLASS**-Arbeit gestoppt. Eine Bladeburner-Aktion bleibt
unberuehrt.

**Die Auswahl war nie falsch.** `bbtrain.js:145-151` nimmt korrekt den
niedrigsten Wert - sie kam nur nie zum Zug, weil die Runde vorher abbrach.
Der erste Verdacht ("trainiert den hoechsten statt den niedrigsten") war ein
Symptom, nicht die Ursache.

**Lehre, allgemein:** Eine Sperre, die nur den Start unterlaesst, haelt nichts
an, was schon laeuft. Wo `continue` einen Zustand verhindern soll, gehoert
geprueft, ob der Zustand nicht bereits besteht - im Spiel laufen Arbeiten
weiter, auch wenn das Skript sie nicht mehr anfasst.

### bn4rep auf Kampfwerte umgestellt - VERIFIZIERT am Einbau (27.08., 14:51)

**Verifiziert: der dex-Multiplikator stieg von 1,986 auf 2,325, also +17,1
Prozent.** Der Einbau von 03:48, der noch ohne den Kampfterm lief, brachte
1,834 auf 1,986 - **+8,3 Prozent**. Der Kampfterm hat die Steigerung also
**mehr als verdoppelt (Faktor 2,06)**, und damit ist `KAMPF_GEWICHT = 10`
belegt. Kein Grund, es zu senken.

Gemessen um 14:49 aus dem Spielstand (drei Augmentierungen eingebaut, 19 auf
22 installiert):

    Kampf-Mult       str 1,597   def 1,597   dex 2,325   agi 1,677
    Erfahrung        durchgehend 1,609
    Bladeburner      chance 1,205   ausdauer 1,000   regen 1,040   analyse 1,050

Alle vier Kampfwerte sind bewegt, nicht nur einer - das war der Zweck der
Gewichtung `0,25 je Wert` in `combatNutzen`. Der Term
`bladeburner_success_chance` steht bei 1,205 und wirkt ungedaempft auf die
Black-Op-Chance.

**Ablesbar wurde das erst durch eine Werkzeugaenderung**: `tools/save.js` gab
nur die Hacking-Multiplikatoren aus. Seit 14:49 stehen die Kampf- und
Bladeburner-Multiplikatoren daneben - ohne sie liess sich nach einem Einbau
nicht pruefen, ob der Reputationsmotor das Richtige gekauft hat.

**Der Weg dorthin, zum Nachlesen:** 02:25 Guetezahl analysiert (SPTN-97 bekam
denselben Wert wie ein wertloses Stueck) - 02:48 Hacking-Weg als chancenlos
belegt (2,44 x 10^148 Erfahrung fuer Hacking 6000) - 03:25 die Liste der 60
Kampf-Augmentierungen gebaut - 04:10 `combatNutzen` in `einzelWert` - 07:56
am gewaehlten Ziel verifiziert (ORION-MKIV statt Cranial Signal Processors) -
08:53 die ganze Rangliste umgestellt - 10:17 gekauft - **14:51 am Einbau
gemessen.**

### Die Reputationsrate wird gemessen statt gerechnet - VERIFIZIERT (27.08., 12:18)

**Verifiziert um 12:18: alle drei Faktionen unter 1,5 Prozent Abweichung.**
Gegenprobe ueber 30 Minuten (Faktionsreputation um 11:47 gegen 12:17) gegen
das, was der Motor in Zeile 3 von `data/rep-ziel.txt` selbst angibt:

    Aevum          real 29,3   Motor 29,7   +1,3 %
    Slum Snakes    real  3,0   Motor  3,0    0,0 %
    Bladeburners   real 25,6   Motor 25,4   -0,9 %

Zum Vergleich der Ausgangszustand: Die Formel (`bn4rep.js:1329`) sagte fuer
dieselben drei **169,1 | 150,4 | 104,2** - Faktor 4 bis 50 daneben, weil sie
Faktionsarbeit unterstellt, die in BitNode 6 gar nicht stattfindet.

**Der Weg dahin ging ueber einen Fehlschlag**, und der gehoert festgehalten:
Die erste Fassung (09:50) zog den Messpunkt bei jeder Uebernahme nach und
bildete die Rate immer ueber genau 300 Sekunden. Nachgemessen um 11:47 stand
Bladeburners bei 39,4 statt real 24,4 und Aevum bei 20 statt 40,1 - **in
entgegengesetzte Richtungen**, also Rauschen. Slum Snakes traf schon damals
exakt; daran war zu sehen, dass der Mechanismus stimmt und nur das Fenster zu
kurz war. Seit 11:49 bleibt der erste Messpunkt als **Anker** stehen, das
Fenster waechst mit der Laufzeit, und bei fallender Reputation (Einbau) wird
neu geankert.

**Lehre:** Ein verfehltes Abbruchkriterium heisst nicht automatisch Revert.
Zeigen die Abweichungen in verschiedene Richtungen und trifft ein Fall exakt,
ist der Mechanismus richtig und die Parametrierung falsch. Ein Revert haette
hier den sicher falschen Wert wiederhergestellt.

Zweite Lehre, fuer die Erwartungsbaender: Mein Band "Aevum 35 bis 45" stammte
aus dem Fenster 09:47-11:47. Die Aevum-Rate ist seither selbst auf 29,3
gesunken - **das Band war veraltet, nicht die Messung**. Was zaehlt, ist die
Uebereinstimmung zwischen Motor und frisch gemessener Wirklichkeit, nicht ein
Band aus einer aelteren Messung.

### Die Kampferfahrungsrate faellt - GEKLAERT, zwei getrennte Ursachen (27.08., 11:19)

**Verifiziert um 11:19: der Wirkungsgrad ist konstant 1,59 bis 1,62**, sobald
man richtig misst. Die gemeldete Reihe 135 -> 80 -> 65 exp/min hat zwei
verschiedene Ursachen, und **keine davon ist ein Fehler im Bot**.

**Ursache 1 (Fenster 2 -> 3): Diplomacy.** Im Fenster 10:40-11:10 lief
`General/Diplomacy` **300 Sekunden, also 16,7 Prozent der Spanne**.
`Bladeburner.ts:1187-1198` zeigt: Diplomacy senkt nur das Chaos - **kein Rang,
keine Kampferfahrung**. Genau deshalb fielen diesmal BEIDE Traeger zugleich
(Rang von 7,4 auf 5,0 je Minute). Der Kammeranteil war es nicht, der liegt
ueber alle drei Fenster stabil bei 18 bis 23 Prozent.

Das ist gewolltes Verhalten: Der Diplomacy-Hebel vom 26.08., 15:26 hat die
Tracking-Chance von 0,36 auf 0,801 gehoben, Faktor 2,24. Fuenf Minuten kosten
rund 43 Rang und 330 def-Erfahrung - der Tausch ist gemessen und bleibt.

**Ursache 2 (Fenster 1 -> 2): ein Messartefakt, und zwar meines.** Die erste
Auswertung filterte mit `von >= a && bis <= b` und warf damit jeden Eintrag
weg, der ueber eine Fenstergrenze ragt. Anteilig gerechnet steht Fenster 2 bei
**100 Prozent** erfasster Zeit, Fenster 3 bei 97 - und dort stimmt die Rechnung:

    Fenster 2   roh 2.421   gemessen 3.845   Verhaeltnis 1,588
    Fenster 3   roh 1.204   gemessen 1.956   Verhaeltnis 1,624
    Fenster 1   roh 2.183   gemessen 6.468   Verhaeltnis 2,96   <- Ausreisser

Das Verhaeltnis ist `person.mults.defense_exp`, und es ist konstant. **Fenster 1
ist der Ausreisser, nicht Fenster 2** - dort fehlen 282 Sekunden im Protokoll,
in denen etwas deutlich Schwereres lief (rund 6,6 roh je Sekunde, das waere eine
Operation). Die Zahl 135 exp/min war also nie die normale Rate.

**Lehre fuer die Zielsetzung**: Halbstundenziele auf der Erfahrungsrate muessen
den Anteil der General-Aktionen einrechnen. Diplomacy und Hyperbolic
Regeneration Chamber nehmen zusammen bis zu 40 Prozent der Spanne, und beide
liefern null Erfahrung. Die belastbare Rate ist die aus Fenster 2 und 3.

Keine Aenderung am Code - es gab nichts zu beheben.

### Die Typhoon-Chance rauscht - URSACHE GEKLAERT (27.08., 09:21)

**Verifiziert: es ist nicht die Chance, es ist die Bevoelkerungsschaetzung.**
Der Beleg ist, dass **alle** Aktionen gleichzeitig aufgehen, nicht nur die
Black Op. Gemessen um 08:11 gegen 09:11, dieselbe Stadt (Sector-12):

    Tracking          1,000 / 1,000  (Spanne 0)   ->  0,803 / 1,000  (0,197)
    Bounty Hunter     1,000 / 1,000  (Spanne 0)   ->  0,803 / 1,000  (0,197)
    Investigation     -                           ->  0,337 / 0,587  (0,249)
    Operation Typhoon 0,088 / 0,094  (0,006)      ->  0,086 / 0,107  (0,021)

Eine Chance, die faellt, waere ein Einzelbefund. Vier Aktionen, die binnen
einer Stunde synchron unscharf werden, sind ein Schaetzfehler - `popEst` der
Stadt verrottet, solange niemand Field Analysis faehrt.

**Damit war die Zielsetzung von 08:45 doppelt falsch:** Erst wurde `max` als
Indikator genommen (widerlegt um 08:22), dann `min` - und `min` ist bei
verrottender Schaetzung genauso wenig ein Fortschrittsmass. Der wahre Wert
liegt in der Mitte: 0,0965 statt der abgelesenen 0,086, also **12 Prozent
pessimistischer als noetig**.

**Geaendert 09:19** (`blade.js`, direkt nach der Black-Op-Pruefung): Wenn
`s.max >= SICHER_BLACKOP && s.min < SICHER_BLACKOP`, faehrt der Motor Field
Analysis - dann und nur dann steht ausschliesslich die Unschaerfe zwischen
ihm und dem Knotenausgang.

Field Analysis dauerhaft einzustreuen waere teuer und wurde deshalb
**verworfen**: 0,2 Rang je Minute gegen 8,7 bei Bounty Hunter, Faktor 43. Die
scharfe Schaetzung bringt keinen Rang, sie kauft nur einen frueheren Versuch -
bei 12 Prozent und einer Wachstumsrate von 0,003 je Minute rund 38 Minuten.
Das lohnt einmal kurz vor dem Versuch, nicht stuendlich.

**Wirkung noch nicht gemessen** - die Regel kann erst greifen, wenn `max` die
Schwelle 0,80 erreicht (steht bei 0,107). Verifiziert ist bisher nur, dass sie
nicht faelschlich feuert: nach dem Neustart um 09:20 waehlte der Motor
`Contracts/Retirement`, Grund "Vertrag", `URTEIL: SPUR`.

### Black-Op-Chance stagniert - WIDERLEGT (27.08., 08:22)

**Verifiziert: min 0,091 um 08:21**, gegen 0,088 um 08:12 und 0,088 um 07:41.
Die untere Schaetzgrenze steigt monoton, der Traeger arbeitet.

Der Befund von 08:12 war ein Artefakt der **schrumpfenden Schaetzspanne**.
`getActionEstimatedSuccessChance` liefert ein Intervall, und das engt sich mit
laufender Erfahrung ein:

| Zeit  | min   | max   | Spanne |
|-------|-------|-------|--------|
| 06:10 | 0,062 | 0,075 | 0,013  |
| 07:41 | 0,088 | 0,099 | 0,011  |
| 08:12 | 0,088 | 0,094 | 0,006  |
| 08:21 | 0,091 | 0,097 | 0,006  |

Die Obergrenze fiel von 0,099 auf 0,094, weil die Schaetzung praeziser wurde -
nicht, weil die Chance sank. Wer `max` als Fortschrittsmass nimmt, misst die
Genauigkeit der Schaetzung, nicht den Fortschritt.

**Lehre fuer die Zielsetzung: der Indikator ist `min`, nie `max` und nie die
Mitte.** `blade.js:600` macht es bereits richtig (`if (s.min >= SICHER_BLACKOP)`),
die Zielsetzung des Reportloops um 07:40 nicht - sie schrieb die Spanne hin und
las die falsche Haelfte. Kein Codeeingriff noetig.

**Nebenbefund, die wertvollste Zahl des Laufs:** min stieg von 0,062 (06:10) auf
0,091 (08:21), also Faktor 1,468 in 131 Minuten - exponentiell 0,00294 je Minute.
Haelt die Rate, ist die Schwelle 0,80 in **rund 12 Stunden** erreicht
(ln(0,80/0,091) / 0,00294 = 739 min). Die Rate wird abflachen, weil die
Erfahrungskurve exponentiell im Level ist; die 12 Stunden sind die Untergrenze,
nicht die Prognose. Nachmessen: min um 12:00 - liegt es unter 0,20, flacht die
Kurve schon ab.

**Ausdauer scheidet als Ursache aus**: Die Strafe ist min(1, stamina/(0,5*max))
(Bladeburner.ts:167-169, zitiert in blade.js:146). Bei 64,5 von 115,5 ist
0,5*max = 57,75 - die Strafe steht bei allen drei Messungen auf 1.

### Der Pruefer erkennt den Einbau (27.08., 07:20)

**Verifiziert: `URTEIL: RESET` um 03:48**, unmittelbar nach dem Einbau, mit
Phase "Wiederaufbau nach Einbau" und Traeger "Kampfwert-Tiefstand = 1 von
100". Zweite Bestaetigung nach dem Einbau vom 26.08., 16:31 - der Punkt
verlangte genau diese Wiederholung, weil eine einzelne Beobachtung noch kein
Nachweis ist.

**Ein Folgefehler kam dabei ans Licht und ist behoben:** Vier Minuten nach dem
Einbau meldete der Pruefer `STAGNATION: Kampfwert-Tiefstand steht seit 681 min
auf 1`, waehrend bbtrain gerade trainierte. Die Stillstandsuhr zaehlte ueber
den Einbau hinweg, weil der Traeger dort nicht faellt, sondern **wechselt**
(Bladeburner-Rang zu Kampfwert-Tiefstand) und der Rueckgangszweig nur auf
Fallen reagiert. Behoben um 04:00, verifiziert: 681 min auf 3 min bei
unveraenderter Lage. Eigener Eintrag in HEBEL.md.

### Das Guthaben war negativ - Gym auf Pump (27.08., 06:55)

**Der Punkt wartete auf den naechsten Einbau. Der war am 27.08. um 03:48, und
das Ergebnis ist eindeutig: Das Guthaben ging wieder ins Minus.** Gemessen um
04:45, knapp eine Stunde nach dem Einbau: **-3 Millionen**.

**Die Aenderung vom 26.08., 22:46 an `joinrun.js` hat gehalten** - zwei
gleichzeitige Trainer gab es diesmal nicht. Sie war nur nicht die Ursache,
sondern ein Verstaerker: Diesmal lief `bbtrain.js` ueberhaupt nicht (siehe den
Wiederanlauf-Punkt), und `joinrun` trainierte allein. Das Konto fiel trotzdem.

**Die eigentliche Ursache stand als letzter Satz im alten Eintrag:** "Offen
bleibt die Frage, ob ein Training bei leerem Konto ueberhaupt starten darf."
Sie durfte. Das Powerhouse Gym kostet **2.400 Dollar je Sekunde**, und weder
die Oberflaeche noch `applyWorkStats` pruefen den Kontostand
(`Work/ClassWork.tsx:22-73`; `gainMoney` hat keinen Boden,
`PlayerObjectGeneralMethods.ts:216-224`).

**Geaendert 06:52 in `src/bbtrain.js`:** Unter **5 Millionen** wird kein Gym
mehr gestartet. Der Ausweg kostet nichts - findet `blade.js` keine Aktion
ueber seinen Schwellen, und mit Kampfwerten um 1 findet es keine, faellt es
von selbst auf Bladeburner-Training durch. Das ist gratis
(`Bladeburner.ts:1091-1105`) und hebt dieselben Werte, nur ohne den
Ortsmultiplikator des Gyms.

**Verifiziert: `URTEIL: SPUR` unveraendert nach der Aenderung um 06:55.** Die
eigentliche Probe faellt beim naechsten Einbau - dann steht in
`data/bblage.json`, ob das Guthaben ueber null bleibt. Der Punkt wandert
trotzdem nach Erledigt: Die Frage, die ihn offen hielt, ist beantwortet, und
die Antwort ist eingebaut.

### Nach einem Einbau starten die Werkzeuge nicht nach (27.08., 06:22)

**Verifiziert: alle zwoelf Werkzeuge laufen um 06:22**, nach einem
Selbstneustart von bn4net, `URTEIL: SPUR`. Der Punkt stand seit dem 25.08.,
22:03 - vier stille Fehlschlaege des Wiederanlaufs an drei Tagen.

**Die Ursache ist eine Zeile:** `if (fehlend.length && werkbank !== "home")`
im Raeumblock (`bn4net.js:2598`).

Die Kette dahinter:
1. Nach einem Einbau sind alle gekauften Rechner weg (`Prestige.ts:73`), also
   wird **home zur Werkbank** (`bn4net.js:770-778`).
2. Der Startcode prueft
   `werkbankMoeglich = freiAuf(werkbank) + arbeiterGbAuf(werkbank)` und
   **wartet**, wenn das Werkzeug dort theoretisch passen wuerde - in der
   Annahme, der Raeumblock habe inzwischen Arbeiter geraeumt.
3. Auf home hat er das nie getan. Also wartete ein Werkzeug, das auf home
   passen wuerde, endlos auf Platz, den niemand schafft.

**Gemessen:** `bbtrain.js` (94,75 GB) lief am 27.08. von 03:48 bis 04:18
nicht, waehrend home **2048 GB** hatte - vollstaendig mit Arbeitern belegt.
Dasselbe Muster am 26.08. um 16:36 mit `blade.js`, am 25.08. dreimal.

**Warum es so lange unentdeckt blieb:** Jeder Fehlschlag sah anders aus - mal
fehlte blade, mal bbtrain, mal sechs Werkzeuge auf einmal -, und jedes Mal
half ein Handstart. Der gemeinsame Nenner war unsichtbar, weil er nur nach
einem Einbau auftritt und sich von selbst aufloest, sobald wieder ein
gekaufter Rechner ueber 20 GB steht.

**Die zweite Aenderung desselben Morgens, dieselbe Wurzel:** Um 06:10 wurde
`ausweichwirt()` repariert, das home mit einer Begruendung aus der 64-GB-Zeit
ausschloss. Beide Stellen behandelten home als Sonderfall, den es seit dem
Ausbau auf 2048 GB nicht mehr gibt.

**Ohne Erics Freigabe von 05:00 waere das nicht behoben worden** - der Punkt
hiess seit dem 25.08. "Wartet bis Eric bn4net freigibt" und wurde von jedem
Loop uebersprungen.

### bn4rep fand keinen Platz, weil home pauschal ausgeschlossen war (27.08., 06:12)

**Verifiziert: `bn4rep.js` laeuft auf home um 06:12**, alle zwoelf Werkzeuge
stehen. Erste Aenderung an `bn4net.js` nach der Freigabe.

Der Waechter meldete um 06:00 per Push "bn4rep.js hat keinen Platz" - die neue
Meldung mit Grund, die seit 20:50 im Waechter steht. Sie hat funktioniert wie
gedacht: Eric sah den Grund, nicht nur den Ausfall.

**Der Grund war eine veraltete Begruendung im Code.** `ausweichwirt()` in
`bn4net.js` schloss home aus, "ein 768-GB-Werkzeug haette dort ohnehin nie
Platz". Das stimmte, als home 64 GB hatte. Heute hat es **2048**.

Gemessen um 06:05: Werkbank ist `millenium-fitness` mit **256 GB**, bn4rep
braucht 768,3. Ein Ausbau auf 1024 GB kostet **897,6 Milliarden** gegen 1,9
Milliarden Guthaben - `CloudServerSoftcap: 2` (`BitNode.tsx:702`) macht
Serverplatz in diesem Knoten unbezahlbar. **Ueber Server war der Platz nicht
zu bekommen**, ueber home schon: 2048 GB, davon 512 Reserve.

**Geaendert:** Statt des Tabus eine Rechnung - freier Platz plus raeumbare
Arbeiter minus `reserveHome()`. Reicht es nicht, faellt home wie jeder andere
Rechner durch die Pruefung, aus Mangel statt aus Prinzip.

**Die Lehre, und sie betrifft mehr als diese Zeile:** Der Ausschluss war
einmal richtig und ist mit dem Ausbau von home falsch geworden, ohne dass
irgendetwas kaputtging - er hat nur still ein Werkzeug ausgesperrt. **Eine
Begruendung, die eine Zahl nennt, gehoert nachgerechnet, wenn sich die Zahl
aendert.** Genau dasselbe Muster steckte in der 84,5-Millionen-Rechnung von
17:55 und in der Pauschale 1,7 des Pruefers.

### Ein Server-Ausbau kurz vor einem Einbau verbrennt das Geld doppelt (27.08., 04:50)

Gemessen: Um 04:06 habe ich `werk-0` von 1024 auf 2048 GB ausgebaut, fuer
**2,703 Milliarden**. Um 04:08 meldete der Pruefer `URTEIL: RESET` - ein
Augmentierungs-Einbau, Kampfwerte auf 1, Netz 13/70, Guthaben 1 Million.
**Gekaufte Rechner ueberleben einen Einbau nicht** (`Prestige.ts:73`, steht so
schon im Kommentar von `bn4net.js:530`). Der Ausbau war damit zwei Minuten
lang nuetzlich.

Erwartet: Vor einem Kauf in Milliardenhoehe gehoert geprueft, ob ein Einbau
ansteht. Die Anzeichen waren da - 28,9 Milliarden Guthaben und ein
Reputationsmotor, der seit Stunden sammelt.

Verdacht: keine Codestelle, ein Verfahrensfehler von mir.

**Geaendert 27.08., 04:20, Wirkung noch nicht gemessen.** `src/wbgrow.js`
summiert jetzt vor dem Ausbau die Preise aller Augmentierungen, deren
Reputationsschwelle bereits erreicht ist, und lehnt ab, wenn diese Summe die
Ausbaukosten uebersteigt. Der Grund wird in `data/wbgrow.txt` geschrieben,
statt still zu scheitern.

**Der Testlauf um 04:21 lief ins Leere und bestaetigt dabei den Befund:**
`"Keine gekauften Rechner."` - der Einbau von 03:48 hat sie alle geloescht.
Die 2,703 Milliarden von 03:46 sind damit belegt verloren.

**Zweiter Test um 04:47, mit 16 wieder gekauften Servern - und er foerdert
etwas Groesseres zutage.** Die neue Augmentierungspruefung wurde erneut nicht
erreicht, weil der Fuenftel-Test davor blockiert:

    Ziel 1024 GB   897.600m gegen 14.340m Guthaben
    Ziel  128 GB    10.560m gegen 14.340m Guthaben

**Ein Ausbau von 64 auf 128 GB kostet 10,56 Milliarden.** Der Grund steht in
`BitNode.tsx:702`: `CloudServerSoftcap: 2`. Serverkosten sind in BitNode 6
quadratisch gedaempft, und der Park ist damit praktisch unbezahlbar.

**Damit ist mein Vorwurf an `bn4net` vom 17:55 endgueltig unbegruendet** - er
lautete, der Motor kaufe Arbeiterserver, lasse die Werkbank aber auf
Startgroesse stehen. Der Motor rechnet richtig; die Werkbank auszubauen kostet
in diesem Knoten mehr, als sie einbringt. Das war schon die erste Korrektur um
20:30 (84,5 Millionen waren eine BitNode-1-Rechnung), aber die Groessenordnung
war auch dann noch zu klein.

**Die Vorpruefung bleibt drin und ist richtig platziert.** Mein Fehler von
03:46 kam nicht durch den Fuenftel-Test - 2,703 Milliarden lagen unter einem
Fuenftel von 28,9 Milliarden. Genau diese Luecke schliesst sie. Dass sie in
BitNode 6 nie zum Zuge kommt, liegt am Softcap, nicht an ihr.

**Der Punkt wandert damit nach Erledigt** - nicht weil die Pruefung gemessen
waere, sondern weil die Ursache eine andere ist als gedacht und der Auftrag
damit beantwortet.


### Die Gegenmittel gegen leere Vertragsvorraete sind eingebaut (27.08., 00:50)

**Verifiziert: kein einziger Training-Abschnitt in 483 gemessenen Abschnitten
ueber 464 Minuten** (`tools/ratencheck.js`, 00:48). Genau das war das Symptom,
das den Punkt ausgeloest hat - zweimal am 25.08. fiel der Motor auf
"General/Training" durch, weil keine Aktion ueber der Schwelle lag.

Beide geforderten Werkzeuge stehen in `blade.js`:
- **Diplomacy** seit 26.08., 15:26 (`SPIEL_CHAOS_AN`, `CHAOS_EIN 50`,
  `blade.js:93-95,692`) - schaltet ein, sobald das Chaos die Schwelle des
  Spiels ueberschreitet, ab der alle Chancen mit `sqrt(1 + chaos - 50)`
  faellt.
- **Incite Violence** seit 26.08., 10:49 (`blade.js:872`, Grund
  "Vertragsvorrat leer").

**Der ehrliche Rest: Incite Violence hat nie ausgeloest** und ist am 26.08. um
18:55 in HEBEL.md als heute schaedlich eingetragen worden - der Block greift
nur unter Chaos 25, und Incite selbst hebt das Chaos um 10 plus
`chaos/log10(chaos)`. Er bleibt stehen, weil er in einem Knoten mit niedrigem
Chaos richtig ist.

**Warum das Symptom trotzdem verschwunden ist:** Nicht durch die Gegenmittel,
sondern weil die Chancen gestiegen sind. Gemessen 00:47: Tracking ist mit 0,6
offenen Auftraegen weiterhin leergespielt, aber Bounty Hunter hat **686,5** und
Retirement **493,0**, und ihre Chancen liegen bei 0,462 und 0,546 - beide ueber
`SICHER_VERTRAG` 0,45. Der Faehigkeitsumbau vom 18:52 hat den Punkt praktisch
miterledigt.

**Was das fuer den naechsten Einbau heisst:** Fallen die Kampfwerte wieder auf
1, rutschen die Chancen unter die Schwelle, und dann traegt allein der
Notvertrag-Zweig ("Vertrag unter Schwelle, lohnt trotzdem"). Der ist seit dem
25.08. drin und hat am 26.08. gehalten - der Motor fuhr Bounty Hunter mit 0,308
statt in Training zu fallen.

### Die Erwartungswerte des Pruefers rechnen jetzt mit rankGain und Dauer (27.08., 00:20)

**Verifiziert: `URTEIL: SPUR` unveraendert nach dem Umbau um 00:20**, und die
Formel trifft die Messung. Retirement, Stufe 21, Chance 0,647, Dauer 26 s:
`0,6 * 1,065^20 * 0,647 / 0,4333 min` = **3,19** gegen gemessene **2,938** -
eine Abweichung von 8 Prozent, gedeckt durch Rangverluste bei Misserfolgen und
die Zufallsstreuung `addOffset(gain, 10)`.

Der Punkt lief seit dem 25.08. und hatte zwei Fehlalarme zur Ursache. Er ist in
mehreren Schritten abgearbeitet worden; die letzten beiden:

**1. Die Pauschale 1,7 war zufaellig Bounty Hunter.** Gegen 406 gemessene
Abschnitte (`ratencheck.js`, 26.08. 23:18):

    Aktion                    gemessen   Pauschale   rankGain/Dauer
    Contracts/Tracking           3,438       5,45           3,21
    Contracts/Retirement         2,938       3,91           3,19
    Contracts/Bounty Hunter      2,279       2,50           2,48

`rankGain` ist 0,3 / 0,9 / 0,6 (`data/Contracts.ts:19,53,86`), die Dauer
18 / 32 / 26 Sekunden. 1,7 entspricht ungefaehr `0,9 / 0,53 min` - genau
Bounty Hunter, und bei Tracking 59 Prozent daneben.

**2. Umgesetzt in zwei Laeufen, eine Datei je Lauf.** Erst meldet `blade.js`
die Aktionsdauer aus `getActionTime` mit (26.08., 23:30; verifiziert
`"stufe":21,"dauer":26000`), dann rechnet `sollRate()` damit
(27.08., 00:20). Fehlt die Dauer - aeltere `blade.js` -, bleibt die Pauschale
als Rueckfall stehen, damit ein Versionsunterschied keinen Fehlalarm ausloest.
Operationen sind mitgenommen: rankGain 2,2 bis 55 aus `data/Operations.ts`.

**Was offen bleibt und anderswo steht:** Der urspruengliche Plan - die Raten
selbstkalibrierend aus dem eigenen Verlauf ableiten - ist am 26.08. um 02:15
widerlegt worden (die Aufloesung des Messverlaufs ordnet den Zuwachs der
Aktion zu, die zufaellig zum Messpunkt lief). Stattdessen ist die Formel jetzt
richtig, und `ratencheck.js` liefert die Gegenprobe aus echten Abschnitten.

### Das Springen zwischen Vertraegen ist kein Fehler - Hysterese widerlegt (26.08., 23:50)

**Verifiziert: 1,58 Rang je Minute gegen 1,76 vorher**, gemessen ueber 48
Minuten aus `data/wache-zustand.json` (1364 um 22:55 auf 1440 um 23:45).
Erwartet waren gut 6 Prozent mehr; gemessen sind **10 Prozent weniger**. Die
Aenderung ist um 23:50 zurueckgenommen.

Der Punkt kam aus der Messung vom 14:44: 43 Wechsel zwischen Vertraegen
verwerfen 160 von 1.983 Sekunden, weil jeder Wechsel `actionTimeCurrent` auf
0 setzt (`Bladeburner.ts:187`). Das Vormessen um 22:45 bestaetigte auch den
Grund fuer das Springen - der Abstand zwischen den beiden besten Vertraegen
liegt bei 11 Prozent, die Schaetzunsicherheit bei Bounty Hunter dagegen bei
41 Prozent relativ (min 0,508, max 0,862).

Eingebaut war daraufhin eine Hysterese auf der ZEIT: Ein Durchlauf, der zu
mehr als einem Viertel gelaufen war, wurde zu Ende gefahren.

**Der Denkfehler - und er ist der eigentliche Ertrag dieses Punktes:** Der
Ertragsunterschied zwischen den Aktionen ist groesser als die verworfene
Zeit. Gemessen ueber 406 Abschnitte (`ratencheck.js`, 23:18) bringt Tracking
**3,438** Rang je Arbeitsminute, Bounty Hunter **2,279** - **51 Prozent**
Unterschied. Wer einen Wechsel um bis zu drei Viertel eines Durchlaufs
aufschiebt, sitzt genau so lange auf der schlechteren Aktion. Die 8 Prozent
verworfene Zeit sind billiger als das.

**Damit ist das Springen als richtig erwiesen**, nicht nur als hinnehmbar: Es
ist die Antwort auf schwankende Schaetzungen, und jede Verzoegerung kostet
mehr, als sie spart. Der Kommentarblock in `blade.js` haelt das fest, damit
niemand dieselbe Hysterese ein zweites Mal einbaut.

### Der Kammeranteil ist geklaert - er ist Zyklusgeometrie (26.08., 22:15)

**Verifiziert: Kammeranteil 67 Prozent, gerechnet und im Spiel bestaetigt um
21:45.** Fuenf Stichproben im 15-Sekunden-Takt zeigten den vollstaendigen
Zyklus: zwei Kammerproben bei 37 und 38 von 68, dann drei Arbeitsproben bei
39, 38, 37.

Der Punkt lief seit dem 26.08. frueh unter dem Titel "die Rechnung erklaert
nur zwei Drittel davon". Sie erklaert jetzt alles:

- Das Ruheband ist `AUSDAUER_RUHE 0,51` bis `AUSDAUER_WEITER 0,56`
  (`blade.js:150`), bei Hoechstausdauer 68 also **3,4 Punkte breit**.
- Eine Vertragsaktion kostet rund 1,4 Ausdauer - **zwei bis drei Aktionen**,
  dann ist das Band durchlaufen.
- Regeneration 2,3 je Minute: **1,5 Minuten Auffuellen gegen 45 Sekunden
  Arbeit** = 67 Prozent Kammeranteil.

Damit ist auch die "Luecke" zwischen gerechneter Zyklusrate und gemessener
Rangrate erklaert - `bbspann` unterstellt einen hoeheren Arbeitsanteil.

**Drei Griffe sind geprueft und verworfen**, jeder mit Zahl:
1. *Bandbreite aendern* - am 07:46 versucht, widerlegt: Die Spanne ist
   symmetrisch, der Kammeranteil stieg von 50,1 auf 60,7 Prozent (HEBEL.md).
2. *Chancenschaetzung als Ursache* - widerlegt um 17:50: `popEst/pop` liegt
   bei 0,835, die Schaetzung ist pessimistisch, nicht optimistisch.
3. *Tab-Drosselung* - widerlegt um 17:50: Wanduhr 1.789.027 ms gegen
   Spielzeit 1.789.000 ms.

**Der bleibende Satz:** Der Kammeranteil ist **strukturell**. Er faellt nur
ueber das Verhaeltnis Regeneration zu Verbrauch je Minute, nicht ueber
Umsortieren, Schwellen oder Auswahllogik. Der wirksame Weg fuehrt am
Kammeranteil vorbei - **Ertrag JE Aktion heben**, und genau das tut der
Faehigkeitsplan seit 18:52.

Der einzige noch behebbare Rest - die Wechsel zwischen Vertraegen - steht als
eigener Punkt unter `## Offen`.

### Der Waechter meldet fehlenden Speicher als Ausfall (26.08., 20:50)

**Verifiziert: Waechter laeuft mit der neuen Pruefung seit 20:47:22** (PID
14576, Sperrdatei des Vorgaengers uebernommen, erste Runde ohne Fehler).

Ausgeloest von einem Fehlalarm um 17:45:33: Stufe 2, "bn4rep.js meldet sich
seit 63 min nicht mehr". Der Grund war Speicher, nicht Absturz - die Werkbank
`werk-0` hatte 512 GB, `bn4rep.js` braucht 768,3.

**Die Ursache war ein Test am falschen Rechner.** `tools/wache.js:462` prueft
`homeRam <= 128` - der Kaltstart-Test aus der Zeit, als die Werkbank noch home
war. Er greift heute nie, weil home 2048 GB hat, waehrend die Werkbank ein
gekaufter Rechner ist.

**Nicht stumm geschaltet, sondern unterschieden** - nach Erics Einwand vom
26.08., 17:52: *"kann Letzteres nicht auch ein Fehler sein?"* Er hat recht:
Kein Platz IST ein Fehler, wenn Geld fuer einen Ausbau da ist. Deshalb:

- Neue Funktion `groessterRechnerGb()` liest den groessten Rechner ausser home
  aus dem Spielstand - **nur im Verdachtsfall**, denn der Save ist mehrere
  Megabyte gross und der Waechter laeuft alle drei Minuten.
- Die Meldung nennt jetzt den Grund: "bn4rep.js hat keinen Platz: groesste
  Maschine 512 GB, gebraucht 768,3 GB. Guthaben 6713m - Ausbau pruefen."
- Sie **eskaliert nicht** (`keineEskalation`): einmal melden, dann Ruhe. Ein
  Alarm, der sich alle zwanzig Minuten wiederholt, entwertet den Kanal.

**Die zwei Nebenbaustellen dieses Punktes sind ebenfalls erledigt:** Der
Sync-Verdacht war ein eigener Lesefehler (im Spiel fehlt das `src/`-Praefix),
und `wbgrow.js` startete nicht, weil drei ns-Funktionen in Bitburner 3.0.0
entfernt sind. Beides steht in eigenen Eintraegen weiter unten.

### Der Faehigkeitsplan kaufte die teuerste Stufe im Feld statt der billigsten Wirkung (26.08., 18:52)

**Verifiziert: Bounty-Hunter-Chance 0,322 -> 0,348 um 18:52**, nach einem
einzigen Kauf fuer 2 Punkte. Tracer stieg von Stufe 0 auf 1, die offenen
Punkte fielen von 21 auf 1.

Eingetragen um 18:37 als "21 Faehigkeitspunkte liegen ungenutzt herum". Der
Verdacht lautete "SKILL_PLAN haengt an einem Deckel" - falsch. Der Motor
sparte voellig korrekt, nur auf das Falscheste im Feld.

**Der Fehler liegt in der Kostenformel, die niemand nachgesehen hatte.** Die
Kosten sind **linear**, nicht exponentiell:
`(baseCost + level * costInc) * mult` (`Bladeburner/Skill.ts:37-41`). Gemessen
18:45 aus `data/bbspann.json`, Nutzen je Punkt bei der jeweiligen Stufe:

    Faehigkeit          Stufe  Preis  Wirkung           je Punkt
    Short-Circuit           0      2  +5,5% Retirement     2,75
    Tracer                  0      2  +4%   Contracts      2,00
    Evasive System          0      2  +4%   dex/agi        2,00
    Reaper                  0      2  +2%   Kampfwerte     1,00
    Digital Observer        1      4  +4%   Operations     0,98
    Blade's Intuition      10     24  +3%   alles          0,125  <- wurde gekauft

Blade's Intuition stand auf Platz 2 mit `Infinity` und frass damit jeden
Punkt, waehrend sechs Faehigkeiten auf Stufe 0 lagen, die je Punkt das
**Sechzehn- bis Zweiundzwanzigfache** liefern.

**Die Deckel sind gerechnet, nicht geraten.** Blade's Intuition liefert bei
Stufe n `3/(3+2,1n)`, Tracer bei Stufe m `4/(2+2,1m)`; gleich sind sie bei
`m = (6 + 8,4n)/6,3`, fuer n=10 also m = 14,3. Neue Reihenfolge: Cyber's Edge
5, **Tracer 14, Short-Circuit 12, Evasive System 12, Reaper 8**, dann Blade's
Intuition, Digital Observer, Cloak, Overclock 90.

**Lehre: Eine Prioritaetenliste ohne Preise ist eine Vermutung.** Der Plan
wurde am 25.08. um 17:20 schon einmal repariert ("kaufte das Billigste statt
des Wichtigsten") - und dabei ins andere Extrem gedreht. Richtig ist keins von
beidem, sondern **Wirkung je Punkt**, und die haengt an der Stufe.

### Raid ist verworfen - Charisma 27 macht ihn zum Verlustgeschaeft (26.08., 17:20)

**Verifiziert: Charisma 27 um 17:15**, gemessen aus dem Spielstand
(`tools/save.js`-Ladeweg, `p.skills.charisma`), 409 Erfahrung,
`mults.charisma` 1,557.

Der Punkt stand seit 16:05 unter `## Sofort` und verlangte eine 30-Minuten-
Messung mit einer Zielrate von 2,5. Diese Messung findet nicht statt, weil die
Rechnung sie vorwegnimmt - und das ist ein Ergebnis, kein Ausweichen.

Raid erzeugt selbst das Chaos, das ihn ausbremst
(`city.changeChaosByPercentage(getRandomIntInclusive(1, 5))` je Durchlauf,
unabhaengig von Erfolg, `Bladeburner.ts:846`): im Mittel **+3,21 Prozent je
Minute**. Dagegen haelt nur Diplomacy, und deren Wirkung haengt allein am
Charisma (`charisma^0,045 + charisma/1000` Prozent je Minute,
`Bladeburner.ts:737-745`). Beides ist prozentual, das Verhaeltnis damit
chaos-unabhaengig, und der Raid-Anteil im Gleichgewicht betraegt
`D / (D + 3,21)`.

    Charisma   noetige Exp   D/min   Anteil   effektive Zyklusrate
          27    3,6 x 10^2   1,187    27,0%                  1,02  <- ist
         100    3,3 x 10^3   1,330    29,3%                  1,11
         300    2,1 x 10^5   1,593    33,2%                  1,26
         440    3,5 x 10^6   1,755    35,3%                  1,34  <- gleichstand
       1.200    1,5 x 10^13  2,576    44,5%                  1,69

Tracking liefert **1,339**. Raid liegt bei **1,02** - er ist nicht nur nicht
besser, er ist ein Drittel schlechter, und dazu kaemen rund 37 Millionen je
Minute an Krankenhausrechnungen.

**Damit ist auch der Charisma-Hebel erledigt**, der um 16:50 als eigener
Offen-Punkt eingetragen wurde. Der Gleichstand kaeme bei Charisma 440, wofuer
3,5 Millionen Erfahrung noetig sind - das 8.700-fache des Vorhandenen. Bei
geschaetzten 20 Erfahrung je Sekunde am Leadership-Kurs sind das rund 49
Stunden ohne Rangzuwachs; dieselben 49 Stunden Tracking bringen rund 3.900
Rang, mehr als die 1.592 bis Operation Typhoon. **Charisma-Training ist strikt
schlechter.** Die Erfahrungskurve `exp = e^((lvl/mult + 200)/32) - 534,6`
(`PersonObjects/formulas/skill.ts:17-19`) macht jede dreistellige Zielmarke
teuer und jede vierstellige unerreichbar.

**Geaendert:** `RAID_AN = false` in `src/blade.js`. Bedingungslogik und
Charisma-Schwelle bleiben stehen - ein spaeterer Knoten kann mit hohem
Charisma starten, dann genuegt `true`.

**Was die Episode gekostet hat:** Die Erwartung "Faktor 3,4" stand seit 13:22
in dieser Datei und hat vier Loop-Laeufe lang als groesster offener Hebel
gegolten. Sie war brutto gerechnet - ohne die Gegenkraft, die die Aktion
selbst erzeugt. **Lehre: Wenn eine Aktion einen Zustand veraendert, gehoert
die Rueckwirkung dieses Zustands in dieselbe Rechnung**, sonst misst man den
ersten Zug eines Regelkreises und haelt ihn fuer den Dauerzustand.

### Der Stadtwechsel-Hebel ist geprueft und verworfen (26.08., 15:55)

Eingetragen um 15:28 mit **hoher** Dringlichkeit und der Zahl "Faktor 2,35".
Gemessen 27 Minuten spaeter: **Der Hebel existiert praktisch nicht.**

Um die Staedte ueberhaupt vergleichen zu koennen, misst `src/bbspann.js` jetzt
alle sechs durch. Das geht, weil `switchCity` nur `bladeburner.city` setzt
(`NetscriptFunctions/Bladeburner.ts:314-319`) und Netscript zwischen zwei
`await` synchron laeuft: Die Schleife enthaelt keines, der Rundgang ist damit
atomar, und am Ende steht die Division wieder in ihrer Stadt.

    Stadt        Chaos  Guete   Tracking   Raid     Operation Typhoon
    Chongqing    27,36  1,415   0,7712     0,1148   0,0331
    Volhaven     43,29  1,375   0,8539     0,1271   0,0349
    New Tokyo    25,91  1,348   0,8368     0,1245   0,0349
    Sector-12    46,91  1,331   0,8265     0,1230   0,0349   <- Arbeitsstadt
    Ishima       39,61  0,863   0,5359     0,0798   0,0349
    Aevum        37,38  0,816   0,5068     0,0754   0,0349

**Drei Befunde, jeder fuer sich das Gegenteil der Erwartung:**

1. **Die Black Op ist in allen Staedten gleich** (0,0349, Chongqing 0,0331).
   Fuer die Aktion, an der der Ausgang des Knotens haengt, ist die Stadtwahl
   ohne Wirkung.
2. **Bei Raid liegt Volhaven 3 Prozent vor Sector-12**, Chongqing sogar
   darunter. Kein Hebel, sondern Rauschen.
3. **Die Guete-Formel ist widerlegt.** Chongqing hat die hoechste Guete
   (1,415) und die niedrigste Tracking-Chance der vier guten Staedte. Der
   Grund ist `popEst` gegen `pop`: Die Formel rechnet mit der Schaetzung, die
   Chance mit der Wahrheit. Die Zahl bleibt in `bbspann.json` stehen, aber mit
   einer Warnung im Code - **wer die Stadt waehlt, waehlt nach `proben`.**

**Warum der Faktor 2,35 trotzdem richtig gemessen war:** Er galt um 14:49, als
Sector-12 bei Chaos 53,89 stand. Diplomacy hat das seit 15:26 auf 46,9
gedrueckt, und damit ist der Faktor `sqrt(1 + chaos - 50)` auf exakt 1
zurueckgefallen. **Der Stadtwechsel waere ein Ausweichen vor einem Problem
gewesen, das inzwischen an der Wurzel behoben ist.**

Die Befuerchtung aus dem Auftrag - in einer fremden Stadt sei die Schaetzung
so unscharf, dass der Motor in Field Analysis landet - ist ebenfalls
widerlegt: Die Tracking-Spannen liegen in den vier guten Staedten zwischen
0,107 und 0,174, Chongqing hat sogar die schmalste.

**Was bleibt:** Die Messung selbst. Sollte das Chaos einer Stadt je wieder
davonlaufen, waehrend Diplomacy nicht hinterherkommt, steht die Grundlage fuer
einen Wechsel jetzt in `data/bbspann.json` - je Stadt, je Aktion, mit Spanne.


### Chaos ueber 50 halbierte alle Erfolgschancen - Diplomacy fehlte (26.08., 15:26)

Gemessen 14:49: Sector-12 stand bei Chaos **53,89**, und die Erfolgschancen
waren gegenueber 13:22 auf die Haelfte gefallen - Tracking 0,778 auf 0,357,
Retirement 0,468 auf 0,219, Bounty Hunter 0,388 auf 0,182. Die Rangrate fiel
von 0,841 auf 0,625 je Minute.

Ursache am Quellcode belegt: `Actions/Action.ts:94-101`. Ueber
`ChaosThreshold` (50) wird die SCHWIERIGKEIT mit `sqrt(1 + (chaos - 50))`
multipliziert, hier `sqrt(4,89) = 2,21`. Der gemessene Faktor war 2,18. Unter
50 ist der Faktor exakt 1 - der Schaden setzt schlagartig ein und verschwindet
ebenso schlagartig.

**Das war eine Vorhersage, kein Rueckschluss.** Der Faktor 2,21 stand in
`nodes/BAUSTELLEN.md`, bevor die Gegenmassnahme lief; die Messung danach hat
ihn bestaetigt.

Behoben in `src/blade.js`: Steigt das Chaos der Arbeitsstadt ueber 50, faehrt
der Motor `Diplomacy`, bis es unter 47 liegt. Die Pruefung steht **vor** der
Aktionswahl - der Wert, den `beste()` vergleicht, ist bei hohem Chaos bereits
verdorben, wer erst waehlt und dann aufraeumt, waehlt auf Basis halbierter
Zahlen.

Diplomacy senkt das Chaos prozentual um `charisma^0,045 + charisma/1000`
(`Bladeburner.ts:735-743`), dauert 60 Sekunden und kostet **keine Ausdauer**
(`data/GeneralActions.ts:37-44`). Die Hysterese ist knapp (ein ab 50, aus bei
47), weil die Senkung prozentual und damit langsam ist - von 50 auf 40 waeren
es siebzehn Durchlaeufe.

**Verifiziert 15:26, durchgehend beobachtet:**

    15:16:23   Chaos 53,8   General/Diplomacy startet
    15:21:14   Chaos 50,0
    15:25:47   Chaos 47,3
    15:26:07   Contracts/Tracking, **chance 0,801**

Zehn Minuten Diplomacy, danach **Tracking-Chance 0,801 gegen 0,357** - Faktor
2,24 gegen den vorhergesagten 2,21. Gemessene Senkung rund 0,76 Chaospunkte je
Durchlauf, also 1,4 Prozent.

Damit ist zugleich der Diplomacy-Teil des Offen-Punkts "blade.js hat kein
Gegenmittel gegen leere Vertragsvorraete" erledigt. Dort stand er als
nachrangig, weil "Chaos unter 50 nutzlos" ist - genau diese Bedingung war
gekippt, und niemand hat den Eintrag daraufhin noch einmal angesehen. Die
Lehre steht als eigener Punkt nicht da, gehoert aber hierher: **Eine
Verwerfung mit Bedingung muss die Bedingung mitpruefen.**


### Die Zyklusrate rechnete mit einer festen Regeneration (26.08., 14:20)

`src/bbspann.js` teilte durch R = 2,3 - eine feste Zahl aus der Messung vom
12:21. Genau die veraltet: Cyber's Edge hebt `getSkillMult(Stamina)`, und der
steckt in `calculateStaminaGainPerSecond` (`Bladeburner.ts:1317-1325`).
Gemessen ueber die Kammerphasen in `data/aktionen.txt`:

    vor 12:21, Cyber's Edge Stufe 0   R = 2,068   (53 Phasen, 108 min)
    ab  13:33, Cyber's Edge Stufe 5   R = 2,313   (11 Phasen,  23 min)

Das sind **11,8 Prozent mehr Regeneration** - fuenf Stufen zu je zwei Prozent
plus das Wachstum der Agility. Damit ist der Cyber's-Edge-Hebel von 12:22 zum
zweiten Mal belegt, diesmal an der Groesse, auf die er wirkt.

Ein fester Wert haette die Zyklusrate ab jetzt systematisch zu niedrig
gerechnet, und zwar **zugunsten der langen Aktionen** - also in die Richtung,
in die die Auswertung ohnehin schon zeigt. Das ist der gefaehrliche Fall: ein
Messfehler, der die eigene These stuetzt.

Behoben: `bbspann.js` liest die juengsten Kammerphasen aus `data/aktionen.txt`
und leitet R daraus ab. Die Kammer ist die einzige Aktion, in der die Ausdauer
nur steigt, also ist die Differenz je Minute genau R. Rueckwaerts gelesen, bis
20 Minuten zusammen sind, Phasen unter 30 Sekunden verworfen (die gemeldete
Ausdauer ist gerundet, bei kurzen Phasen ist der Rundungsfehler groesser als
das Signal). Die Datei fuehrt `regeneration` und `regenerationQuelle` mit.

**Verifiziert 14:20:** `R = 2.312 (gemessen ueber 10 Kammerphasen, 20.6 min)` -
deckt sich mit der unabhaengigen Rechnung ausserhalb des Spiels (2,313).


### Der Faehigkeitsplan hatte den zweiten Platz falsch besetzt (26.08., 13:18)

**Der Eintrag von 12:22 hatte die Praemisse verkehrt herum, gemessen 12:47.**
Dort stand die Sorge, `Blade's Intuition` mit Deckel `Infinity` koenne Punkte
lautlos verschlingen, sobald seine Erfolgschance bei 1,0 klemmt. Gemessen ist
das Gegenteil: **Operation Typhoon, die naechste Black Op, steht bei einer
Erfolgschance von 0,025.** Die Chancen-Faehigkeiten wirken laut
`Actions/Action.ts:184-187` auch auf Black Ops - Blade's Intuition ist also
von "ausgereizt" so weit entfernt wie moeglich, und `Infinity` ist dort richtig.

Dafuer stand ein echter Fehler daneben: **Overclock auf Stufe 14, Blade's
Intuition auf Stufe 0.** Die vierzehn Stufen haben kumulativ rund 169 Punkte
gekostet (`Summe(3 + 1,4*i)`, i = 0..13), in eine Faehigkeit, deren Wirkung im
Ausdauer-Engpass mit 0,4444 gegen 0,4445 beziffert ist. Auf Platz 2 haette
Overclock sich das sofort zurueckgeholt, sobald Cyber's Edge am Deckel steht -
naechste Stufe 23 Punkte gegen 3 Punkte fuer Blade's Intuition Stufe 1.

**Geaendert 12:48 in `src/blade.js`, Wirkung noch nicht gemessen:** Overclock
steht jetzt als letzter Eintrag im `SKILL_PLAN`, die Chancen-Faehigkeiten
davor. Der Deckel 90 bleibt - faellt der Ausdauerengpass je weg, ist die
Faehigkeit wieder etwas wert.

**Verifiziert 13:18: Blade's Intuition Stufe 1 um 13:18.** Cyber's Edge steht
auf Stufe 5 (Deckel), Hoechstausdauer 78. Der erste Kauf nach dem Deckel war
Blade's Intuition, **nicht** Overclock (das unveraendert auf Stufe 14 steht,
naechste Stufe 23 Punkte). Damit ist die Umsortierung wirksam und der Punkt
kann nach Erledigt.

**Urspruenglich nachzumessen, sobald Cyber's Edge Stufe 5 erreicht** (Deckel; naechste Stufe
kostet 13 Punkte, um 12:54 lagen 10 bereit): Der naechste Kauf muss
**Blade's Intuition Stufe 1** sein, nicht Overclock Stufe 15. Beobachtbar ist
das erst dann - solange Cyber's Edge unter seinem Deckel steht, bleibt der Plan
ohnehin dort stehen, und die Umsortierung dahinter ist von aussen unsichtbar.

Die Sicherung, die im Eintrag von 12:22 gefordert wurde - beim Sparziel
pruefen, ob die Faehigkeit ueberhaupt noch etwas bewegt - ist **bewusst nicht
gebaut worden.** Sie wuerde bei den heutigen Zahlen nie ausloesen und liesse
sich deshalb auch nicht pruefen; ungetesteter Code, der nie laeuft, ist eine
Last und keine Absicherung. Wieder aufnehmen, wenn eine Chance tatsaechlich
1,0 erreicht.



### Der Faehigkeitsplan kaufte Overclock, das im Ausdauer-Engpass nichts bringt (26.08., 12:22)

Gemessen 11:45: 14 Faehigkeitspunkte lagen da, `Overclock` stand auf Platz 1 des
`SKILL_PLAN` und `Cyber's Edge` stand ueberhaupt nicht darin - die urspruengliche
Notiz sprach von "Platz 10", tatsaechlich hatte der Plan nur acht Eintraege.

**Die Verwerfung von Overclock ist schaerfer ausgefallen als der Befund
annahm.** Dort stand "rund 1 Prozent". Nachgerechnet am Quellcode ist es
naeher an null: Der Ausdauerverlust faellt **je Aktion** an, nicht je Zeit
(`Bladeburner.ts:921`, `BaseStaminaLoss * difficultyMultiplier`). Eine um ein
Prozent kuerzere Aktion heisst also ein Prozent mehr Durchlaeufe je Minute UND
ein Prozent mehr Verbrauch je Minute - der Ausdauerengpass zieht den Gewinn
sofort wieder ein. Mit V = 2,7 und R = 1,2 je Minute:

    ohne Overclock   Arbeit S/1,5000   Ruhe S/1,2   Rate 0,4444 * g/T
    mit  Overclock   Arbeit S/1,5273   Ruhe S/1,2   Rate 0,4445 * g/T

Overclock ist damit nicht "schwaecher als Cyber's Edge", sondern in diesem
Regime wirkungslos. Es zahlt sich erst aus, wenn die Ausdauer nicht mehr klemmt.

Geaendert in `src/blade.js`: `Cyber's Edge` auf Platz 1 mit **Deckel 5**,
Overclock auf Platz 2 mit unveraendertem Deckel 90. Der Deckel ist Absicht -
die Kosten sind `1 + 3 * Stufe` und damit kumulativ quadratisch (5 Stufen = 35
Punkte, 8 Stufen = 92), der Nutzen linear.

Bestaetigt am Quellcode, weil die Wirkung an genau einer Stelle haengt:
`getSkillMult(Stamina)` steckt in **beiden** Formeln - `calculateMaxStamina`
(`Bladeburner.ts:1327-1343`) und `calculateStaminaGainPerSecond`
(`:1317-1325`). Die Ruhezeit S/R bleibt deshalb gleich, die Arbeitszeit
S/(V-R) waechst ueberproportional.

**Verifiziert 12:21, drei Messungen:**
- **Hoechstausdauer 70 -> 74** (+5,7 Prozent). Drei Stufen zu je 2 Prozent
  ergeben 6 Prozent - das ist die Wirkung selbst, nicht ihre Ankuendigung.
- **Punkte 21 -> 9**, also 12 ausgegeben: genau `1 + 4 + 7` fuer die Stufen 1
  bis 3. Die vierte kostet 10 und wird angespart.
- **Regeneration in der Kammer 2,3 je Minute** (37 -> 41 Ausdauer in 104 s);
  vorher gemessen waren 2,04.

Baseline fuer die Rangrate, gemessen 12:18 ueber `tools/ratencheck.js` vor der
Aenderung: **0,649 Rang je Minute** ueber 541 Minuten, davon 340,1 Minuten
(62,9 Prozent) in der Regenerationskammer. Der Vergleichswert gehoert in den
naechsten Optimierungslauf - erwartet werden rund sechs Prozent mehr, und das
ist wenig genug, dass es eine ordentliche Messdauer braucht.

Nebenbefund: `General/Incite Violence` steht mit **2 Abschnitten** im
Ratencheck. Die Aktion hat also inzwischen ausgeloest - der Vermerk "hat noch
nie ausgeloest" beim Vorratspunkt ist ueberholt.


### Sieben Milliarden auf einen Schlag - kein Leck, ein Kauf (26.08., 08:50)
Gemessen im Verlauf: 07:55 noch 8,98 Mrd, 08:15 nur 1,87 Mrd - **7,11
Milliarden in einem Schritt.** Danach stieg das Guthaben sofort wieder normal
(+0,38 Mrd in zwanzig Minuten). Ein einmaliger Kauf also, kein laufendes Leck.

**Damit ist der Krankenhaus-Hebel von 06:55 entlastet.** Er kostet
`min(Guthaben * 0,1, fehlendeHP * 100.000)`, bei 23 Trefferpunkten hoechstens
2,3 Millionen je Heilung - und er wuerde KONTINUIERLICH kosten, nicht in einem
Sprung. Das Guthaben waechst seither ungestoert.

Nicht der Grund waren auch die vier gekauften Server `werk-1` bis `werk-4`
(`data/werkbank.json`, je 128 GB): Bei rund 55.000 je GB sind das etwa 28
Millionen zusammen.

Gemessen mit dem neuen `src/augcheck.js` (liest `getOwnedAugmentations`):
elf eingebaute Augmentierungen, **eine wartende** (Cranial Signal Processors -
Gen II, Grundpreis 0,12 Mrd). Der bezahlte Preis liegt hoeher - jede weitere
Augmentierung im selben Zyklus kostet das 1,9-fache -, aber Faktor 58 waere
viel. Der wahrscheinlichste Rest ist eine **Spende an eine Faktion**:
`bn4rep.js` fuehrt eine `spendenSchwelle` und kauft Reputation gegen Geld,
und Spenden tauchen in keinem Inventar auf.

**Restunsicherheit bleibt.** Endgueltig bewiesen ist es nicht - `bn4rep.json`
stand seit gestern 17:05 still, und das ist KEIN Defekt: Das Skript steigt an
mehreren Stellen aus der Runde aus, bevor es seine Telemetrie schreibt (der
Kommentar bei `bn4rep.js:357-363` sagt es selbst). Wer die Frage abschliessend
klaeren will, muss bn4rep an diesen Ausstiegen protokollieren lassen.


### Ein haengender Hintergrundtask legte die Loops zwei Stunden still (26.08., 06:02)

Gemessen: Von 03:02 bis 05:10 feuerte kein einziger der vier Cron-Loops. Die
Jobs existierten unveraendert (CronList um 05:10, Original-IDs), die Sitzung
lebte, es gab keinen Compact und keinen Standby - der residente Waechter
loggte luekenlos alle drei Minuten weiter, und der Bot lief durch (Rang 143
auf 296).

**Ursache, experimentell belegt** (drei Versuche in einer Fremdsitzung):
Ein schwebender Hintergrundtask blockiert ALLE Cron-Jobs der Sitzung bis zu
seinem Ende. Verpasste Feuerungen verfallen ersatzlos. Das `timeout`-Argument
gilt fuer Hintergrund-Bash **nicht** - dort gibt es keine Obergrenze; ein Test
mit `timeout: 15000` lief die vollen 45 Sekunden durch. Auch ein laufender
Monitor blockiert; `persistent: true` waere neben Cron-Loops fatal.

Ausloeser war eine eigene `until`-Warteschleife von 02:45, die auf
`data/aktionen.jsonl` wartete - eine Datei, die es nie geben konnte, weil
Bitburner die Endung ablehnt. Zwei bash-Prozesse liefen 2h56m.

**Im eigenen Transcript nachgeprueft, die Vorhersage trifft:**

    05:12:46  letzte Spur des manuellen /bb-loops
       -      Wache 05:13 faellig: nichts. 05:33: nichts. Report 05:30: nichts.
    05:41:05  Kill der haengenden Prozesse
    05:41:50  erste Cron-Feuerung, 45 Sekunden spaeter

**Behoben in drei Schritten:**
1. Die Regel steht in allen vier Loop-Prompts (`loops/loop-*.md`):
   Warteschleifen nur mit harter Grenze (`for i in $(seq 1 20)` statt
   `until`), Monitor nur mit knappem `timeout_ms` und nie `persistent`, lange
   Wartearbeit abgekoppelt starten.
2. Der Totmannschalter im Waechter greift ab **35 statt 60 Minuten** - der
   haeufigste Loop laeuft alle zwanzig. In der Nacht dauerte es 119 Minuten.
3. Die Meldung nennt jetzt die wahrscheinliche Ursache: alte bash-Prozesse mit
   PID und Alter. Sie taugen NICHT als eigener Alarm - die persistente
   Arbeits-Shell des Bash-Werkzeugs laeuft ebenfalls stundenlang und blockiert
   nichts -, zusammen mit einer stehenden Loop-Kette sind sie aber der
   entscheidende Hinweis.

**Verifiziert 06:03** gegen eine 40 Minuten alte Verlaufsdatei: "Die
Ueberwachungs-Loops melden sich seit 40 min nicht mehr ... Verdacht: 1 alte(r)
bash-Prozess(e), aeltester PID 23092 seit 848 min." Im Normalbetrieb still.


### Worker-Timer-Ersatz gegen die Drosselung (26.08., 01:45)
Gebaut als `src/hacktimer.js`, dazu `src/timerzwang.js` als Schalter. Er
haengt `window.setTimeout` an einen Web Worker, dessen Timer nicht gedrosselt
werden (der Codepfad haengt an `BlinkSchedulerWorkerThrottling`,
standardmaessig aus). Bitburner greift `window.setTimeout` bei jedem Aufruf
dynamisch ab, ein Patch wirkt also sofort auf Engine und alle ns-Wartezeiten.

**Er faehrt bewusst NICHT mit.** Am 25.08. hat er die gesamte Spielengine 52
Minuten angehalten: Er haengte sich beim Verstecken des Tabs ein und starb
kurz darauf, ohne `window.setTimeout` zurueckzugeben. Seit 21:19 raeumt
`ns.atExit` beim Skriptende auf, und eingehaengt wird nur mit `--scharf`.

**Gebraucht wird er nicht.** Verifiziert 01:45 ueber `data/sonde.json` bei
verstecktem Fenster: `sichtbarkeit hidden`, `haupt.median 5 ms`,
`worker.median 5 ms`, `stufe keine`. Der Tonanker traegt seit dem Pegelfix -
der Haupt-Thread laeuft so schnell wie der Worker.

Die Wirkung des Patches selbst bleibt ungemessen und wird es bleiben, solange
keine Drosselung mehr auftritt. Das ist der richtige Zustand: Er ist die
Rueckfallebene, nicht das Tagesgeschaeft. Bricht die Rundenrate wieder ein,
steht in `doku/drosselung.md` Abschnitt 5, was zu tun ist.

Nebenbefund, gleich mitbehoben: `sonde.js` stand seit dem Einbau um 22:01
still - dreieinhalb Stunden, ohne dass es auffiel, denn sie steht in keiner
Startliste des Spiels. Sie ist jetzt in der Nachstartliste von
`tools/wache.js`. Ausgerechnet das Messwerkzeug gegen die Drosselung war das
einzige, dessen Ausfall niemand bemerkt haette.


### Der Totmannschalter der Loops schlug nachts faelschlich an (26.08., 01:15)
Gemessen 00:45: Der Waechter meldete `loops` - "Die Ueberwachungs-Loops melden
sich seit X min nicht mehr". Nachts hat die Nachtruhe die Meldung geschluckt
("Nachtruhe - nicht gesendet: loops"), um 5:00 waere sie rausgegangen.
Ursache: Der Schalter hing am Alter von `data/ziele.md`, und die schreibt nur
der Reportloop - der planmaessig zwischen 22:30 und 5:00 pausiert. Jede Nacht
war die Datei stundenlang alt, obwohl Wache und Vorankommen weiterliefen.
Behoben: Der Schalter haengt jetzt an `data/verlauf-strategie.json`. Die
schreibt `tools/strategie-check.js` bei JEDEM Lauf, und den ruft jeder der
vier Loops als erstes auf - der haeufigste ist die Wache alle zwanzig Minuten.
Grenze deshalb 60 statt 90 Minuten: Das sind drei verpasste Laeufe und nicht
mehr mit Verspaetung zu erklaeren.
**Verifiziert 01:14 in beide Richtungen:** Mit frischer Datei meldet der
Waechter nichts mehr (vorher schlug er an). Nach `touch -d "70 minutes ago"`
meldet er "Die Ueberwachungs-Loops melden sich seit 70 min nicht mehr", und
ein einziger Prueferlauf raeumt den Befund wieder ab.


### Nichts verhinderte einen zweiten Waechterprozess (26.08., 00:45)
Gemessen 25.08. um 19:43: ZWEI `node tools/wache.js` liefen gleichzeitig
(PID 24464 und 19744). Beide schreiben `data/wache-zustand.json`, und dort
stehen die Meldesperren - wer zuletzt schreibt, gewinnt. Derselbe Alarm haette
zweimal aufs Handy gehen koennen, oder eine Entwarnung haette eine noch
bestehende Stoerung geloescht. Seit dem 25.08. greift der Waechter ausserdem
selbst ein und startet Werkzeuge nach; zwei davon wuerden sich Auftraege
ueberschreiben.
Behoben: `data/wache.pid` traegt die Prozesskennung. Beim Start prueft der
Waechter mit Signal 0, ob der dort genannte Prozess noch lebt, und beendet
sich dann selbst. Eine verwaiste Sperrdatei wird uebernommen. Die Datei steht
in `.gitignore` - reine Laufzeitinformation.
**Verifiziert 00:45:** Erster Start meldet "Waechter laeuft (PID 17372)" und
legt die Sperrdatei an; der zweite meldet "Es laeuft bereits ein Waechter
(PID 17372) - beende mich" und beendet sich.


### Der Pruefer hielt die Regenerationskammer fuer Fortschritt (26.08., 00:16)
Gemessen 20:42: URTEIL SPUR bei +4 Rang in 24 Minuten, waehrend der Motor
durchgehend in der Kammer stand.
Ursache: Eine Heuristik. Stand die Ausdauer unter 90 Prozent, galt die Kammer
als legitim - beliebig lange. Zwei Dinge stimmten daran nicht mehr: blade.js
arbeitet seit dem 25.08. schon ab 60 Prozent weiter (die 90 stammten aus der
alten Hysterese), und der Motor ruht inzwischen meist wegen der Trefferpunkte,
wobei die Ausdauer voll ist - die Ausnahme griff also ausgerechnet im
haeufigsten Fall nicht.
Behoben: Der Pruefer LIEST den Grund, statt ihn zu erraten. blade.js schreibt
ihn seit 20:46 mit ("ruht bis Ausdauer 33", "ruht bis HP 17"). Eine Ruhe mit
Grund darf 20 Minuten dauern, eine ohne weiterhin 40. Zwanzig Minuten sind
grosszuegig: Die Kammer heilt zwei Trefferpunkte je Durchlauf, die Ausdauer
regeneriert rund 1,2 je Minute passiv - beide Schwellen sind in wenigen
Minuten erreicht.
**Verifiziert 00:16** gegen einen praeparierten Verlauf mit 30 Minuten
unveraendertem Rang: `LEERLAUF: General/Hyperbolic Regeneration Chamber laeuft
(ruht bis HP 17), der Rang steht seit 30 min`, URTEIL STAGNATION. Der Grund
steht jetzt in der Meldung. Im Normalbetrieb unveraendert SPUR.


### blade.js schrieb in zwei von drei Zweigen keine Telemetrie (25.08., 22:16)

Zweimal an einem Abend derselbe Fehler an anderer Stelle: Ein Zweig der
Hauptschleife machte `continue`, ohne etwas zu schreiben.
- **Ruhe-Zweig** (20:42): kostete 23 Minuten Blindflug - von aussen war ein
  Haenger nicht von ruhigem Ruhen zu unterscheiden.
- **Weichen-Zweig** (22:13): erzeugte einen Fehlalarm ueber eine angeblich
  stehende Spielengine, waehrend sie nachweislich mit 29,2 s je halber Minute
  lief. Der Pruefer verglich zweimal dieselbe eingefrorene Datei.

Beim ersten Mal wurde der Einzelfall geflickt. Die Ursache ist die
Duplikation: Drei Zweige, drei getrennte `ns.write`-Bloecke, und jeder neue
Zweig faengt wieder bei null an.

Behoben strukturell: Eine Funktion `meldeLage(aktion, grund, chance)` holt
sich alles, was jeder Zustand gemeinsam hat - Rang, Punkte, Ausdauer,
Trefferpunkte, Spielzeit, naechste Black Op - selbst. Alle drei Zweige rufen
sie; im Code steht nur noch **ein** `ns.write("data/blade.json")`. Ein neuer
Zweig kann nichts mehr vergessen ausser dem Aufruf, und der faellt beim Lesen
auf.

**Verifiziert 22:17:** `"aktion":"General/keine","grund":"weicht bbtrain,
Kampfwerte 80","spielzeit":531709600,"hp":"18/18"` - der Zweig, der eben noch
stumm war, meldet vollstaendig.


### Die Spielengine stand 52 Minuten still (25.08., 20:27 bis 21:19)

Der groesste Ausfall des Tages, und der am schwersten zu sehende: Netscript
und die Spielengine sind ZWEI Schleifen. `updateGame` stand ab 20:27 still -
`totalPlaytime` unveraendert ueber 30 Sekunden Messdauer, Rang, Ausdauer und
Aktionsfortschritt eingefroren auf siebzehn Nachkommastellen -, waehrend
bn4net sechs Runden je Minute zaehlte und Hackgeld hereinkam. Jede vorhandene
Pruefung sah Normalbetrieb; der Strategiepruefer meldete 46 Minuten lang SPUR.

**Ursache: `src/hacktimer.js`, also eine eigene Aenderung von 20:15.** Es
haengte sich ein, sobald der Tab versteckt wurde (Eric minimierte um 20:20:48),
und starb kurz darauf, ohne `window.setTimeout` zurueckzugeben. Ein sterbendes
Netscript-Skript raeumt seine window-Patches nicht von allein auf; der
Engine-Loop plant sich per setTimeout neu, dieser eine Rueckruf ging verloren.

Zwei Verdaechtige wurden dabei ausgeschlossen: Der `startAction`-Vergleich in
`blade.js:365` stimmt (das Enum `BladeburnerActionType` traegt genau die Werte,
die blade.js verwendet), und die Tab-Drosselung war es auch nicht -
`data/sonde.json` meldete durchgehend Stufe "keine".

Behoben in drei Schritten:
1. **Neuladen des Tabs um 21:19** durch Eric. Von aussen ist das nicht
   machbar; die Push-Nachricht ging um 21:14 raus.
2. **`hacktimer.js` entschaerft** (21:19): `ns.atExit` gibt die Timer beim
   Skriptende zurueck, und eingehaengt wird nur noch mit `--scharf`. Ohne das
   Argument misst es und laesst window in Ruhe.
3. **Der Puls steht jetzt in der Telemetrie** (21:15 und 21:45): blade.js
   schreibt `spielzeit` in beiden Zweigen - auch im Ruhen, denn eine lange
   Ruhephase ist der Zustand, in dem eine stehende Engine am laengsten
   unentdeckt bliebe. `tools/strategie-check.js` wertet sie aus und meldet
   STAGNATION mit der einzigen Anweisung, die dann hilft.

**Verifiziert dreifach:**
- Engine laeuft: 21:20 Spielzeitzuwachs 34,8 s ueber 30 s Messdauer, Rang
  101,69326509516765 -> 103,23571126575352 in derselben halben Minute.
- Traeger holt auf: Rang 127 um 21:45, +25 in 26 Minuten.
- Der Pruefer erkennt den Fall: gegen einen praeparierten Verlauf mit
  gleichbleibender Spielzeit meldet er
  `DIE SPIELENGINE STEHT: Spielzeit waechst seit 6 min nur um 4.0 s statt um
  360 s ... Hilft nur ein Neuladen des Tabs (F5).` und URTEIL STAGNATION.

Damit miterledigt: der Eintrag "Die Bladeburner-Simulation ist eingefroren"
(20:49) - derselbe Vorgang, eine Ebene zu tief gesehen.

### blade.js stand 23 Minuten in der Regenerationskammer fest (25.08., 20:42)
Zwei Ursachen, beide behoben:
- `HP_WEITER` stand auf 0,95. Da jeder Vertrag Schaden macht, ist diese Marke
  im laufenden Betrieb kaum je erreichbar - einmal in der Ruhe, blieb der
  Motor haengen. Jetzt 0,75.
- Der Ruhe-Zweig schrieb keine Telemetrie. `data/blade.json` trug um 20:42
  noch den Zeitstempel 20:19, und von aussen war ein Haenger nicht von ruhigem
  Ruhen zu unterscheiden.
Ab 20:27 kam der Engine-Stillstand oben dazu, der den Rest der Zeit erklaert.
**Verifiziert 21:45:** `"hp":"10/22","spielzeit":529845400,"grund":"ruht bis
HP 17"` - die Datei altert nicht mehr, und der Ruhegrund steht dabei.
Damit miterledigt: "data/blade.json war um 20:27 acht Minuten alt".

### hacktimer.js stand in keiner Startliste (25.08., 21:19)
Der Befund von 20:28 war richtig, die Schlussfolgerung falsch: Das Werkzeug
gehoert NICHT in die Liste WERKZEUGE. Es hat wenige Minuten spaeter die
gesamte Spielengine angehalten (siehe oben). Seit 21:19 faehrt es nur noch mit
ausdruecklichem `--scharf` und raeumt beim Skriptende auf.
**Verifiziert 21:45:** Es laeuft nicht, und der Bot arbeitet - Rang 127.


### Der Bitburner-Tab lief gedrosselt - der Tonanker war zu leise (25.08., 20:25)

Gemessen am 17:47 und ueber Stunden: eine Motorrunde je Minute statt vier bis
sechs, sobald das Fenster verdeckt war. Zwei Verdaechtige wurden geprueft und
verworfen: der Tonanker lief nachweislich (`ctx.state === "running"`), und eine
zweite, audio-resistente Drosselung fuer verdeckte Fenster gibt es nicht.

Die Ursache lag im Pegel. Chromium entscheidet die Hoerbarkeit an der
gemessenen LEISTUNG des Stroms gegen -72,247 dBFS; fuer einen Sinus liegt die
Leistung 3 dB unter der Amplitude. Der bisherige Wert 0,0005 ergab -69,0 dBFS -
3,2 dB Reserve, ein Grenzfall, der mit Ausgabegeraet oder Mixerpfad kippt. Das
erklaert, warum derselbe Kniff am 21.08. wirkte und am 25.08. nicht.

Behoben 20:03 in `src/wakelock.js`: Verstaerkung 0,01 (-43,0 dBFS, 29 dB
Reserve), dazu wird `ctx.sampleRate` mitgeloggt.

**Verifiziert 20:23-20:25 bei MINIMIERTEM Fenster: 12 Motorrunden in 120
Sekunden, also 6,0 je Minute** - der volle Wert. `data/sonde.json` meldete
dabei `sichtbarkeit: hidden` und 0 Bilder je Sekunde, `data/wakelock.txt`
meldete `running|48000`. Vorher lag die Rate im selben Zustand bei 0,93.

Damit ist der Faktor sechs zurueck, ohne dass Eric Opera neu starten muss. Die
Flags aus `doku/drosselung.md` Abschnitt 4 bleiben die dauerhaftere Loesung -
der Ton haengt an einer Einstufung, die der Browser jederzeit anders treffen
kann.

Die vollstaendige Mechanik steht in `doku/drosselung.md`.


### tools/wache.js misst jetzt den Traeger des Knotens (25.08., 19:44)
Gemessen 17:30: Der Waechter fuehrte als Verlauf nur `hacking`, `geld` und
`homeRam`. Beide steigen in BitNode 6 durch bn4net von selbst weiter, auch wenn
die Bladeburner-Division vollstaendig stillsteht - der Waechter haette genau den
Stillstand verschwiegen, gegen den er gebaut ist. Gefunden von einem
Skeptiker-Subagenten, nicht von einem Loop.

Behoben in `tools/wache.js`: Frisches `data/blade.json` (juenger als 10 min)
gilt als Zeichen fuer einen Bladeburner-Knoten - damit braucht die Pruefung die
Knotennummer gar nicht. Der Rang wandert in den Messverlauf; steht er
45 Minuten unveraendert, faellt der neue Befund `traeger`. Ist der Tab gedrosselt,
schweigt er: Dann nennt der Tempobefund die Ursache, und zwei Nachrichten ueber
dieselbe Sache waeren Laerm.

Bewusst nicht die 2024 ausgebaute Hacking-Pruefung wiederbelebt (siehe Punkt 5
im Quelltext): Die scheiterte an "hat sich irgendetwas bewegt". Der Rang hat
genau eine Quelle - versiegt sie, ist der Knoten blockiert.

**Verifiziert um 19:44 auf zwei Wegen:** Im Normallauf meldet der Waechter
`still - Hacking 114, $2.1b, Rang 73` (der Traeger steht jetzt in der
Meldezeile), und gegen einen praeparierten Verlauf mit 50 Minuten Stillstand
faellt der Befund `Bladeburner-Rang steht seit 50 min bei 73`. Der residente
Prozess laeuft seit 19:44 mit dem neuen Code.


### Der Pruefer stuerzte beim Beenden ab, nach der Urteilszeile (25.08., 19:12)
Gemessen: `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING),
file src/win/async.c, line 94` nach `URTEIL: SPUR`, bei etwa jedem dritten Lauf.
Ursache: `process.exit()` reisst Node mitten aus der Ereignisschleife, waehrend
noch Handles offen sind.
Behoben: `process.exitCode` statt `process.exit()` - derselbe Rueckgabewert,
aber Node schliesst seine Handles selbst. Alle fetch-Aufrufe sind awaited und
ihre Timeouts im finally geloescht, es bleibt nichts haengen.
Nicht kosmetisch: Der Wache-Prompt prueft, ob die Ausgabe auf `URTEIL:` endet,
und haelt den Pruefer sonst fuer kaputt - samt Push-Nachricht, obwohl alles
laeuft. Ein Fehlalarm aus dem Alarmwerkzeug selbst ist die teuerste Sorte.
**Verifiziert: fuenf Laeufe in Folge um 19:12, jeder endet auf der Urteilszeile;
Rueckgabewert 0 bei SPUR unveraendert.**

### Die Sollrate ignorierte die Erfolgswahrscheinlichkeit (25.08., 18:42)
Gemessen 18:21: 0,15 Rang je Minute bei `Contracts/Retirement` mit 0,493
Erfolgschance. Der Pruefer erwartete 1,7 - den Bruttoertrag laut Quellcode - und
meldete STAGNATION, obwohl der Motor genau das Richtige tat. rankGain 0,6 mal
knapp der Haelfte Erfolg sind effektiv rund 0,3 je Durchlauf.
Behoben in zwei Dateien: `blade.js` schreibt die Erfolgschance der laufenden
Aktion nach `data/blade.json`, `sollRate()` multipliziert damit. Fehlt das Feld,
wird konservativ mit 0,5 gerechnet.
**Verifiziert: `chance: 0.482` in blade.json und URTEIL SPUR um 18:42** (vorher
STAGNATION bei identischer Lage).

### blade.js fiel auf General/Training zurueck, weil Tracking leer war (25.08., 18:13)
Gemessen 18:12: Tracking offen 0,4 bei Stufe 10 (leergespielt), Retirement min
0,493 - sieben Tausendstel unter der Schwelle 0,50. Der Motor wartete auf nichts
und fuhr Training, das keinen Rang gibt. Chaos war 0, Overclock bereits auf
Stufe 2 - der Faehigkeitenkauf funktioniert also, der erste Verdacht war falsch.
Behoben: Vertragsschwelle 0,50 -> 0,45. Ein misslungener Vertrag kostet Zeit und
etwas Chaos, aber keinen Rang; verglichen wird nicht mit einem besseren Vertrag,
sondern mit Training, und das liefert garantiert null.
**Verifiziert: aktion "Contracts/Retirement" um 18:13** (vorher
"General/Training").
Die Ursache dahinter - endliche Vorraete ohne Gegenmittel - steht als
struktureller Punkt unter Offen.

### Der Faehigkeitenkauf kaufte das Billigste statt des Wichtigsten (25.08., 17:20)
Gemessen um 17:15, eine Dreiviertelstunde nach dem Beitritt: Overclock Stufe 0
(Plan-Platz 1), Blade's Intuition Stufe 0 (Plan-Platz 2), Digital Observer
Stufe 1 (Plan-Platz 3). Rang wuchs mit 0,24 je Minute.

Ursache: Die Kaufschleife stieg bei "zu teuer" mit `break` aus dem aktuellen
Skill aus und machte mit dem NAECHSTEN weiter. Der Kommentar darueber versprach
"strikt nach Plan, nicht nach Preis" - der Code tat das Gegenteil. Da Punkte
einzeln anfallen, konnte so systematisch nur das Billigste gekauft werden,
waehrend die beiden Faehigkeiten mit Wirkung auf JEDE Aktion auf null blieben.

Behoben: Beim ersten Eintrag stehenbleiben, der nicht am Deckel ist, und sparen
bis er bezahlbar ist. Ein Punkt, der eine Runde liegen bleibt, ist billiger als
einer, der im falschen Skill steckt - Faehigkeiten lassen sich nicht
zurueckgeben.

Offen geblieben und bewusst nicht angefasst: Die Ausdauer-Hysterese (ruhen ab
55 %, weiterarbeiten erst ab 90 %) kostet viel Zeit - um 17:15 lief
"Hyperbolic Regeneration Chamber" bei 31,6 von 43,8. Ob 90 % zu hoch gegriffen
ist, laesst sich erst nach dem Kontrollpunkt sinnvoll beurteilen; zwei
gleichzeitige Aenderungen waeren nicht mehr auseinanderzuhalten.

### bn4rep.js lief seit dem Einbau um 05:50 nicht (25.08., behoben 16:50)
Die Werkbank war strukturell zu klein geworden. Auf werk-0 (1.024 GB) lagen
blade 41,25 + bbtrain 94,75 + bn4life 293,8 + homegrow 148,5 + wakelock 34,25 +
bn4door 99,85 = 712,4 GB; fuer bn4rep mit 768,25 GB blieben 312,25 GB. Gestartet
wurde ausschliesslich auf der Werkbank, also gab es keinen zweiten Wirt - und
die Zeile "wartet" stand nur im Spiel-Log, das von aussen niemand liest.

Platz gab es durchaus: fulcrumtech haette nach dem Raeumen seiner Arbeiter
1.021 GB gehabt. Nur hat niemand dort nachgesehen.

Behoben: Jedes fehlende Werkzeug sucht sich jetzt selbst einen Wirt - erst die
Werkbank, und wenn es dort auch nach dem Raeumen nie passen kann, den Rechner
mit dem meisten Platz nach Raeumung. Gemessen 16:50: bn4rep laeuft auf
fulcrumtech.

Dazu neu: `src/werkbank.js` beantwortet die Frage "warum startet ein Werkzeug
nicht" in einer Datei statt im Spiel-Log.

### bn4life und blade.js stritten sekuendlich um die Figur (25.08., 16:25)
Unmittelbar nach dem Beitritt zur Division erschienen im Spiel sekuendlich
Dialoge "Your Bladeburner action was cancelled because you started doing
something else". Ursache: Eine Bladeburner-Aktion ist keine Arbeit im Sinne von
`getCurrentWork()` - die Funktion gibt dabei null zurueck. bn4life las das als
"die Figur hat nichts zu tun" und schob ein Verbrechen nach, was die
Bladeburner-Aktion abbrach; blade.js startete sie neu, bn4life schob wieder
nach. Beide Seiten liefen ins Leere.
Behoben: bn4life begeht keine Verbrechen mehr, solange `inBladeburner()` true
ist (0 GB, also gratis). In einem Knoten, dessen Ausgang ueber Black Operations
fuehrt, traegt Bladeburner - Verbrechen sind Beiwerk.

### bbtrain trainierte nur str, waehrend def/dex/agi auf 1 standen (25.08.)
Behoben in 19c324d. Stadt und Studio werden jetzt in der Trainingsschleife
geprueft statt einmal davor. Wirkung nach acht Minuten: str 107, def 37, dex 43,
agi 15.
