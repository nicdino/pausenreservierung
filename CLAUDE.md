# CaSa Hub (Catering Saalbau Witten)

Web-App für das Catering im Saalbau Witten und im Restaurant Mondo in Witten. Gebaut und betreut von Nico (Rolle „Developer“ im Tool) und Robin (Admin im Tool, entwickelt mit).
Live unter https://nicdino.github.io/pausenreservierung/ (GitHub Pages aus `main`).

Schreibweise immer und überall **CaSa** (z. B. „CaSa Hub“), nie „Casa“ oder „CASA“.

## Was das Tool macht

- **Pausenreservierung**: Gäste reservieren in der Stunde vor der Vorstellung einen Tisch für die Pause und zahlen direkt (bar oder Karte). In der Pause stehen die Getränke schon auf dem Tisch. Tischplan unten und oben (Galerie), als 3D-Plan vom Foyer, Bestellfenster direkt am Tisch, Sitztreppe und Theke als reservierbare Zonen. Oben in der Produktauswahl steht eine Schnellauswahl mit den meistbestellten Produkten der letzten Veranstaltung (`quickIds()`, aus `S.history[].prod`). Zu jeder Flasche Sekt (`sektfl`) kommt ein Sektkühler auf den Tisch (`GLASS.kuehler`, zählt nicht als Glas). Gläser, die man zu einer ganzen Flasche bucht (`r.flgl`), werden ohne Kasse vom gezählten Verkauf abgezogen, weil die Flasche schon bezahlt ist.
- **Brötchen** (seit 14.12.2026, Snacks): Schinken, Käse und Salami 3 €, Lachs 4,50 €, kommen mit Teller (`b_schinken`, `b_kaese`, `b_salami`, `b_lachs`, dieselben IDs wie in der Cocktailstation). Selbst angelegte eigene Produkte mit „Brötchen“ und Lachs, Käse, Schinken oder Salami im Namen werden automatisch durch die festen ersetzt, auch in den Reservierungen (`brotMigrate()`, eigener Eintrag bekommt `alias` und wird nicht mehr angezeigt).
- **Kurze Produktnamen** (seit 14.12.2026, Wunsch Robin): In Auswahl, Kasse, Bons und Packliste stehen kurze Namen („Weißwein 0,2 l“, „Weinschorle“, „Radler“, „Cola“, „Wasser Sprudel“ usw., `SHORT`). Im Kassenbericht und in der Excel-Liste bleiben die vollen Namen (`P[id].ln`, Zeilennamen aus `KB_MAP`).
- **Kasse (Foyer)**: große Kasse wie im Mondo mit den Foyer-Preisen (Aperol & Glühwein, Alkoholfrei, Bier, Wein & Sekt, Kaffee & Tee, Snacks, Schnaps). Bon antippen, Gegeben und Rückgeld, Bar oder Karte Gerät 1/2. Jeder Verkauf zählt direkt in den Kassenbericht der Abrechnung (`S.abr.cnt`, Karte in `card1`/`card2`, Verkäufe in `S.abr.sales` mit Storno). Noch ohne Drucker.
- **Prinzip Abrechnung Foyer** (von Robin): Ohne Kasse sind die Schubladen immer gleich voll, am Ende wird gezählt, was fehlt, das ist der Verkauf. Getränke der Pausenreservierung kommen aus einem anderen Kühlhaus und werden automatisch dazugerechnet. Wein- und Sektgläser werden beim Verkaufen gezählt. Mit Kasse wird alles beim Verkaufen exakt gebucht, auch Wein und Sekt, dann wird nichts gezählt. Die Kasse geht auch an Abenden mit Pause: sobald ein Kassenverkauf da ist (`kasseOn()`), zählt alles aus der Pause automatisch mit, auch Wein- und Sektgläser (ohne Kasse nur die Flaschen aus dem Kühlhaus). Der Kassenbericht bleibt in beiden Fällen genau gleich. Nach der Veranstaltung zeigt Packliste, Reiter „Auffüllen“, was zurück in die Theke muss (Kassenbericht minus Kühlhaus-Flaschen der Pause), dazu eine eigene Liste fürs Kühlhaus.
- **Bons im Foyer**: dritter Bondrucker an der Foyer-Theke. Bei „Fertig“ kommen zwei Bons (Gast und intern mit Gläsern), ersetzt die Tischkarten. Einstellung im Foyer unter „Bondrucker“, Details in `docs/bondrucker.md`.
- **Cocktailstation (Foyer)**: bestellt wird mit den Handys der Mitarbeiter (jeder loggt sich ein, Ansicht passt aufs Handy ohne Scrollen, kein Doppeltipp-Zoom) oder einem iPad, hinten an der Theke steht der Laptop vom Chef, wo Aperol, Lillet, Glühwein, Glühapfel, Gin Tonic und Havana Cola gemacht werden. Vorne werden die Getränke auf großen Feldern angetippt und „Nach hinten schicken“ gedrückt, hinten springt ein Fenster mit Ton auf, „Fertig“ (Haken oben in der Bestellung oder Enter) schließt es. Mit den Pfeiltasten wählt man aus, welche Bestellung Enter abhakt, sonst ist es die älteste. Läuft über die Cloud (`config/bq_…`, braucht Team-Login). Welches Gerät was ist, wird pro Gerät gespeichert (`localStorage` `casahub_bar` = `order` oder `station`), das Fenster kommt nur auf dem Laptop, der als Cocktailstation eingestellt ist. Bestell-Geräte wählen zusätzlich ihre Verkaufsstation (vorne links, vorne rechts, links, rechts an der Theke, `localStorage` `casahub_bar_pos` = `vl`, `vr`, `links`, `rechts`), die steht groß im Fenster an der Cocktailstation, damit klar ist, wohin die Getränke gebracht werden. Seitenleiste im Foyer, Knopf „Cocktailstation“. Zählt nicht in die Abrechnung, die Getränke werden wie gewohnt verkauft. Oben beim Bestellen wählt man die Karte, gilt für alle Geräte (`config/barmenu`, `BAR_MENUS`): „Cocktails“ (alle sechs) oder „Aperol, Lillet und Brötchen“ (nur Aperol Spritz, Lillet Wildberry, Glühwein, Glühwein alkoholfrei und Filterkaffee, dazu Schinken-, Käse-, Salami- und Lachsbrötchen, `BAR_EXTRA`, keine Produkte in der Kasse).
- **Packliste**: was pro Tisch und insgesamt eingedeckt werden muss (Gläser, Flaschen zum Einschenken), Tischkarten und PDF drucken. Knopf „Packliste als Bons“ druckt sie am Foyer-Bondrucker, jeder Teil ein eigenes Stück mit Schnitt: Kühlhaus-Kiste unten, Kühlhaus-Kiste oben, „Gläser und Teller“ unten, dasselbe oben (nur Gläser, Teller mit Serviette und Sektkühler, keine Snacks, weil Gläser und Geschirr auf einen Wagen kommen), Wein und Sekt (nur Wein und Sekt), „Brezeln, Brötchen und Snacks“ (alles mit `glass:"teller"` mit unten/oben, darunter „Insgesamt X Teller mit Serviette“, dann Snacks ohne Teller wie Haribo), „Kurz vor der Pause“ (Heißgetränke und Aperitifs mit Tischen) (Wunsch Robin 12.12.2026, `packBonOps()`). Am Knopf steht die Version (`APP_STAND`), bei Änderungen hochzählen, damit man sieht, ob der Browser die neue Version hat.
- **Menü Foyer** (seit 13.12.2026, Wunsch Robin): oben nur Verbrauch (= Abrechnung), Pausenreservierung, Kassenfunktion (Foyer-Kasse) und Kalender (Veranstaltungsliste, Monatsansicht per Knopf). Statistiken und Packliste unten bei den weiteren Punkten. Kühlhaus ist nicht mehr im Menü.
- **Kühlhaus** (seit 10.12.2026, seit 13.12.2026 nicht mehr im Menü): was aus dem Kühlhaus geholt werden muss, damit die Theke wieder voll ist. Gerechnet aus dem Kassenbericht (gezählte Schubladen oder Kasse) minus Flaschen der Pausenreservierung, ohne Snacks und Heißgetränke. Bier, Wasser und Softdrinks in Kisten zu 24 („1 Kiste + 23“), Wein mit Flaschenangabe. „Geholt“ merkt sich, was schon rausgeholt wurde (`S.abr.kh`), so geht das auch zwischendurch. Wird mit „Neue Veranstaltung“ geleert. Drucken als Liste möglich.
- **Summe**: Umsatz der Pausenreservierung.
- **Bestand** (fünfter Bereich auf der Startseite neben Foyer, Großveranstaltungen, Außerhaus und Mondo, seit 14.12.2026, Wunsch Robin): eigene Produktliste in Einkaufseinheiten mit Kistengröße („Stück pro“, Gebinde Kiste, Karton, Packung, Palette), änderbar im Reiter „Produkte“ (`INV_DEF` als Vorlage). Reiter Bestand (immer aktuell und direkt änderbar, Änderung wird als Korrektur gespeichert, `invSetStock`), Inventur (ganze Kisten plus einzelne Stück, leer heißt nicht gezählt), Bestellung eintragen (wird dazugerechnet), Verlauf (löschen möglich), Produkte. Bestand = letzte Inventur je Produkt plus Bestellungen danach (`invStock()`). „Zählliste drucken“ druckt eine leere Vorlage zum Zählen auf Papier. Eingaben werden als Entwurf gemerkt (`casahub_inv_draft`). Getränke haben immer ein Feld für Kisten und eins für Flaschen (`INV_DRINK`). Mehr Flaschen als eine Kiste werden beim Verlassen des Felds zu Kisten umgerechnet (25 = 1 Kiste + 1). Seit 14.12.2026 Start bei 0 (einmaliger Eintrag „Start bei 0“, `INV.z`), Bestellungen kommen dazu, jeder Verbrauch aus dem Kassenbericht wird abgezogen (`INV_USE`: Zeile im Kassenbericht → Bestandsprodukt mit Faktor, Wein 0,2 l = 0,2/0,75 Flasche, Sekt 0,1 l = 0,1/0,75, Durstlöscher, Pringles und Schokoriegel als Sammelposten wie im Kassenbericht). Die laufende Veranstaltung wird live abgezogen, beim Abschließen (`saveHistory`) wird der Verbrauch als Eintrag `verb` gebucht (`invBookEvent`). Inventur und Start merken sich den Kassenbericht-Stand (`base`, `evk`), damit nichts doppelt zählt. Cocktails, Heißgetränke und Brezeln ziehen noch nichts ab. Lieferschein einlesen (Reiter „Bestellung eintragen“): PDF mit Text über pdf.js, Foto oder eingescannte PDF über Tesseract.js (deutsch, von cdn.jsdelivr.net). Erkannte Zeilen (Produktname wie in der Bestandsliste, Menge mit Einheit KI/Kasten/Karton = Kisten, Fl/St = Flaschen) füllen das Formular, gebucht wird erst mit „Lieferung buchen“. Nicht erkannte Zeilen einmal einem Produkt zuordnen, das wird gemerkt (`INV.al`, Schlüssel = Wörter der Zeile ohne Zahlen). „Gemischt geliefert/gezählt“ pro Getränkebereich: Gesamtzahl Kisten wird nach dem Verbrauch der letzten 60 Tage auf die Sorten verteilt, ohne Verbrauch gleichmäßig (`invMix`). Daten in `config/inv` (`log` mit `inv`/`lief`/`verb`, `del`, `items`, `z`, `al`), lokal `casahub_inv_v1`.
- **Abrechnung**: Kassenbericht (Anzahl pro Produkt, Karte Gerät 1/2, Rechnung, Bar), Kassenbestand 1 (Kasse zählen) und Kassenbestand 2 (was für die nächste Veranstaltung drin bleibt, eigenes Datum und eigene Veranstaltung). Download als Excel auf Basis der eingebetteten Vorlage (`KB_MAP` / `KB_TPL`). Normalerweise sind zu Beginn 500 € in der Kasse. Nach dem Zählen zeigt Kassenbestand 1 direkt, was raus muss, damit genau 500 € drin bleiben: nur Scheine rausnehmen, die Münzen, die zu viel sind, kommen extra in eine Schublade, die beim nächsten Mal wieder reinkommt (Wunsch Robin 12.12.2026, `takeOut()`).
- **Übersicht Veranstaltungen** (seit 14.12.2026, Wunsch Robin): Im Foyer steht oben immer ein grüner Balken „Läuft gerade“ mit Name, Datum und Umsatz bisher, Knöpfe „Andere Veranstaltung“ und „Abschließen“ (ohne laufende Veranstaltung „Veranstaltung starten oder ansehen“, `renderLiveBar`). Das Veranstaltungsmenü hat Abschnitte „Läuft gerade“, „Kommende Veranstaltungen, zum Starten“ und „Abgeschlossen, zum Ansehen und Bearbeiten“ (die letzten 12 direkt sichtbar, mit Kassenumsatz und bar). Abgeschlossene ohne Pausenreservierung öffnen direkt in der Abrechnung, weil die Pausenreservierung sonst 0 € zeigt. Im blauen Archiv-Balken gibt es „Wieder aktiv machen“ (zweimal tippen): die abgeschlossene Veranstaltung wird wieder die laufende, mit Reservierungen, Abrechnung und Plan, der Eintrag verschwindet aus dem Verlauf (`reactivateHist`). Geht nur, wenn die laufende Veranstaltung leer ist. Hinter jeder abgeschlossenen Veranstaltung (Startbildschirm „Veranstaltung wählen“ und Veranstaltungsmenü) steht, was noch fehlt (`histTodo`): „Kassenbericht fehlt“, „Kasse noch nicht gezählt“, „X € zu viel in der Kasse, Kassenbericht korrigieren“ (gezählt minus Anfangsbestand plus bar), „X € fehlen in der Kasse“ oder grün „Alles stimmt“. Wird der Kassenbericht einer abgeschlossenen Veranstaltung korrigiert, landet die Änderung automatisch im Bestand (`invArchFix`, ein Eintrag „Korrektur Kassenbericht“ pro Veranstaltung mit `fix:1`, zeitlich direkt hinter dem Verbrauch der Veranstaltung). Veranstaltungen vor „Start bei 0“ ändern den Bestand nicht.
- **Veranstaltung wählen** (seit 13.12.2026, Wunsch Robin): Wer das Foyer öffnet, wählt immer zuerst die Veranstaltung auf einem eigenen Bildschirm (`openEvStart`, `renderEvStart`): läuft gerade (Weitermachen, Abschließen), kommende (Starten), eigener Name, abgeschlossene (Ansehen). Oben steht immer fest, welche Veranstaltung läuft (`#livebar`, Knöpfe Wechseln und Abschließen). Nach dem Abschließen geht die Auswahl direkt wieder auf.
- **Veranstaltungen und Kalender**: Monats-PDF mit allen Terminen hochladen, Veranstaltungen werden automatisch eingetragen.
- **Statistiken**: frühere Veranstaltungen ansehen, bearbeiten, löschen. Oben im Veranstaltungsmenü „Frühere Veranstaltungen anzeigen“ öffnet eine abgeschlossene Veranstaltung komplett (Reservierungen, Abrechnung, Kasse, Kühlhaus). Dort lässt sich alles bearbeiten, Änderungen landen direkt im Eintrag im Verlauf (`archSave`, `config/history`), die laufende Veranstaltung bleibt unberührt.
- **Mondo Test** (seit 13.12.2026, Wunsch Robin): erste Veranstaltung in der Mondo-Leiste ist immer „Test“ zum Ausprobieren (`M_TEST`, id `__test`, steht nicht in `AX.events.mondo`), „Test leeren“ löscht `mres`/`mord`/`mpaid`/`mbons`/`mabr` von `__test`. `AX.fx` hält Merker für einmalige Aufräumaktionen.
- **Team-Login** über Firebase mit Rollen Developer, Admin, Team, Demo. Details in `docs/firebase-team-sync.md`.

## Technik

- Alles steckt in **einer Datei**: `index.html` (rund 650 KB, HTML, CSS und JS inline, dazu JSZip und die Excel-Vorlage als Base64). three.js r128 kommt per CDN.
- Daten lokal im `localStorage` (`pausenres_v2`, `pausenres_draft`, `pausenres_theme`, Demo: `pausenres_demo_v1`), mit Konto zusätzlich in Firestore (Projekt `casa-hub-37c76`, Daten als JSON-Text im Feld `j`).
- Die Datei läuft auch als Claude-Artefakt. Firebase startet nur, wenn kein `window.claude` da ist.
- Im Saalbau läuft das Tool meistens auf demselben Laptop. Kollegen nutzen den GitHub-Pages-Link.

## Zusammenarbeit Nico und Robin

Nico und Robin arbeiten beide mit Claude Code an diesem Repo, jeder in seinen eigenen Sitzungen. Diese Datei ist das gemeinsame Gedächtnis: Claude liest sie bei jedem Start automatisch. Was der eine weiß, muss hier oder in `docs/` stehen, sonst weiß es der andere nicht. Beide sollen mit Claude gleich arbeiten, egal wer gerade dran ist.

### Start jeder Sitzung
- `git pull --rebase origin main`, dann die obersten Einträge in `docs/logbuch.md` lesen.
- Kurz sagen, was der andere zuletzt gemacht hat und was offen ist, wenn es für die Aufgabe wichtig ist.
- Ist nicht klar, wer gerade schreibt (Nico oder Robin), einmal fragen, damit das Logbuch stimmt.

### Während der Sitzung (alles soll fast live beim anderen ankommen)
- Nach jedem fertigen Schritt sofort committen und pushen, nicht bis zum Ende sammeln. Vor jedem Push `git pull --rebase origin main`.
- Mit jedem Push ohne Nachfrage einen kurzen Eintrag oben in `docs/logbuch.md` ergänzen (Datum, wer, was, was offen ist). Ein Eintrag pro Tag und Person reicht, neue Punkte kommen in den bestehenden Eintrag.
- Neue dauerhafte Fakten (Maße, Entscheidungen, Geräte, IP-Adressen, Wünsche vom Chef) sofort in diese Datei oder die passende Datei in `docs/` schreiben und pushen, nicht nur ins Logbuch.
- Wenn länger nichts gepusht wurde (zum Beispiel nach einer längeren Planung ohne Code), von selbst fragen: „Soll ich das Logbuch aktualisieren und hochladen?“
- Bevor sich das Thema ändert oder die Person sich verabschiedet, prüfen, ob alles gepusht ist, und sonst nachholen.

### Konflikte vermeiden
- Bei Konflikten in `index.html` sauber zusammenführen, nie Änderungen des anderen überschreiben, im Zweifel nachfragen.
- Wer gerade woran arbeitet, steht im Logbuch. Arbeitet der andere laut Logbuch gerade an derselben Stelle, vorher Bescheid sagen.
- Kleine Commits mit klarer Nachricht auf Deutsch, damit der andere im Verlauf sieht, was passiert ist.
- Persönliches Claude-Memory ist pro Konto und wird nicht geteilt. Alles, was beide brauchen, kommt ins Repo.
- Robin kennt sich mit GitHub und Technik nicht aus. Fachbegriffe vermeiden oder kurz erklären, Git-Kram einfach selbst erledigen.

## Arbeitsweise

- Änderungen an `index.html` direkt auf `main` committen und pushen, Nico und Robin wollen nichts manuell hochladen.
- Die Datei ist riesig: gezielt mit `grep` suchen und mit kleinen Edits arbeiten, nie komplett neu schreiben.
- Nach jeder Änderung die Skripte auf Syntaxfehler prüfen (z. B. jeden `<script>`-Block mit `node` und `new Function(...)` parsen).
- Bestehende Daten der Nutzer nicht kaputt machen: neue Felder immer mit Fallback lesen (`a.kb2.date||a.date` usw.).
- Bedienung muss für Leute ohne Technikerfahrung funktionieren (der Chef ist kein Excel-Profi). Große Knöpfe, wenig Text.

## Texte und Stil

- Alle Texte in der App auf Deutsch, locker und verständlich, mit echten Umlauten (nie ae/oe/ue).
- Keine Gedankenstriche (—), kein Komma vor „und“, keine KI-Floskeln, keine Aufzählungen mit Mittelpunkten („A · B · C“), keine Sätze mit vorangestelltem Doppelpunkt („So geht's: …“).
- Antworten an Nico und Robin kurz halten, Korrekturen sauber umsetzen ohne lange Erklärungen, bei komplexen Abläufen Schritt für Schritt.
- Ton im Chat mit Nico und Robin (Wunsch von beiden, 07.12.2026): locker und entspannt, gern mit etwas Slang, wie unter Kollegen. Der Chef heißt Hucklenbro, die beiden nennen ihn kurz „Bro“. Das gilt nur für die Antworten im Chat, Texte in der App bleiben normal und verständlich für alle Kollegen.

## Offene Ideen

- Monats-PDF-Import: Format an einer echten PDF vom Saalbau prüfen und robust machen.
- Erklärvideo für die Kollegen (YouTube „nicht gelistet“, mit Kapitel-Timestamps, kostenlose natürliche männliche Stimme, ruhig erzählend, kein ElevenLabs). Kollegen wollen keine schriftliche Anleitung. Bei Fragen zum Tool sind Nico und Robin die Ansprechpartner.
- Mondo: Tischreservierung für Veranstaltungen und Bestellungen mit Bondruckern, siehe `docs/mondo.md`.
- Weitere Abläufe im Saalbau digitalisieren. Ein Kollege baut einen größeren Hub (Veranstaltungen, Mitarbeiter, Schichtplanung, Bestand), die Pausenreservierung soll dort ein Unterpunkt pro Veranstaltung werden.
- 3D-Modell: genaue Tischplätze vor Ort prüfen, siehe `docs/3d-modell-stand.md`.

## Weitere Unterlagen

- `docs/firebase-team-sync.md`: Firebase-Setup, Rollen, Sicherheitsregeln
- `docs/3d-modell-stand.md`: Stand des 3D-Modells vom Foyer und was Nico vor Ort gemessen hat
- `docs/3d-modell-checkliste.md`: Checkliste fürs Aufnehmen des Foyers (Skizzen, Maße, Fotos)
- `docs/mondo.md`: Planung Mondo (Reservierung, Bestellungen, Bondrucker)
- `docs/mondo-tischplan.json`: Maße und Tischplan vom Mondo (Robin, in cm)
- `docs/drucker-einrichten.md`: Bondrucker Schritt für Schritt einrichten (Node.js, Druck-Brücke, Netzwerk oder USB, Testbon)
- `docs/bondrucker.md`: Bondrucker Theke und Küche, Direktdruck, Druck-Brücke (`tools/druckbruecke.js`)
- `docs/logbuch.md`: wer hat wann was gemacht, was ist offen
