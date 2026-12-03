# CaSa Hub (Catering Saalbau Witten)

Web-App für das Catering im Saalbau Witten. Gebaut und betreut von Nico (Rolle „Developer“ im Tool).
Live unter https://nicdino.github.io/pausenreservierung/ (GitHub Pages aus `main`).

Schreibweise immer und überall **CaSa** (z. B. „CaSa Hub“), nie „Casa“ oder „CASA“.

## Was das Tool macht

- **Pausenreservierung**: Gäste reservieren in der Stunde vor der Vorstellung einen Tisch für die Pause und zahlen direkt (bar oder Karte). In der Pause stehen die Getränke schon auf dem Tisch. Tischplan unten und oben (Galerie), als 3D-Plan vom Foyer, Bestellfenster direkt am Tisch, Sitztreppe und Theke als reservierbare Zonen.
- **Packliste**: was pro Tisch und insgesamt eingedeckt werden muss (Gläser, Flaschen zum Einschenken), Tischkarten und PDF drucken.
- **Summe**: Umsatz der Pausenreservierung.
- **Abrechnung**: Kassenbericht (Anzahl pro Produkt, Karte Gerät 1/2, Rechnung, Bar), Kassenbestand 1 (Kasse zählen) und Kassenbestand 2 (was für die nächste Veranstaltung drin bleibt, eigenes Datum und eigene Veranstaltung). Download als Excel auf Basis der eingebetteten Vorlage (`KB_MAP` / `KB_TPL`). Normalerweise sind zu Beginn 500 € in der Kasse.
- **Veranstaltungen und Kalender**: Monats-PDF mit allen Terminen hochladen, Veranstaltungen werden automatisch eingetragen.
- **Statistiken**: frühere Veranstaltungen ansehen, bearbeiten, löschen.
- **Team-Login** über Firebase mit Rollen Developer, Admin, Team, Demo. Details in `docs/firebase-team-sync.md`.

## Technik

- Alles steckt in **einer Datei**: `index.html` (rund 650 KB, HTML, CSS und JS inline, dazu JSZip und die Excel-Vorlage als Base64). three.js r128 kommt per CDN.
- Daten lokal im `localStorage` (`pausenres_v2`, `pausenres_draft`, `pausenres_theme`, Demo: `pausenres_demo_v1`), mit Konto zusätzlich in Firestore (Projekt `casa-hub-37c76`, Daten als JSON-Text im Feld `j`).
- Die Datei läuft auch als Claude-Artefakt. Firebase startet nur, wenn kein `window.claude` da ist.
- Im Saalbau läuft das Tool meistens auf demselben Laptop. Kollegen nutzen den GitHub-Pages-Link.

## Arbeitsweise

- Änderungen an `index.html` direkt auf `main` committen und pushen, Nico will nichts manuell hochladen.
- Die Datei ist riesig: gezielt mit `grep` suchen und mit kleinen Edits arbeiten, nie komplett neu schreiben.
- Nach jeder Änderung die Skripte auf Syntaxfehler prüfen (z. B. jeden `<script>`-Block mit `node` und `new Function(...)` parsen).
- Bestehende Daten der Nutzer nicht kaputt machen: neue Felder immer mit Fallback lesen (`a.kb2.date||a.date` usw.).
- Bedienung muss für Leute ohne Technikerfahrung funktionieren (der Chef ist kein Excel-Profi). Große Knöpfe, wenig Text.

## Texte und Stil

- Alle Texte in der App auf Deutsch, locker und verständlich, mit echten Umlauten (nie ae/oe/ue).
- Keine Gedankenstriche (—), kein Komma vor „und“, keine KI-Floskeln, keine Aufzählungen mit Mittelpunkten („A · B · C“), keine Sätze mit vorangestelltem Doppelpunkt („So geht's: …“).
- Antworten an Nico kurz halten, Korrekturen sauber umsetzen ohne lange Erklärungen, bei komplexen Abläufen Schritt für Schritt.

## Offene Ideen

- Monats-PDF-Import: Format an einer echten PDF vom Saalbau prüfen und robust machen.
- Erklärvideo für die Kollegen (YouTube „nicht gelistet“, mit Kapitel-Timestamps, kostenlose natürliche männliche Stimme, ruhig erzählend, kein ElevenLabs). Kollegen wollen keine schriftliche Anleitung. Bei Fragen zum Tool sind Nico und Robin die Ansprechpartner.
- Restaurant-Tag: Bestellungen aufnehmen und auf zwei Bondrucker (ESC/POS über LAN) aufteilen, Getränke-Bon an die Theke und Essen-Bon in die Küche.
- Weitere Abläufe im Saalbau digitalisieren. Ein Kollege baut einen größeren Hub (Veranstaltungen, Mitarbeiter, Schichtplanung, Bestand), die Pausenreservierung soll dort ein Unterpunkt pro Veranstaltung werden.
- 3D-Modell: genaue Tischplätze vor Ort prüfen, siehe `docs/3d-modell-stand.md`.

## Weitere Unterlagen

- `docs/firebase-team-sync.md`: Firebase-Setup, Rollen, Sicherheitsregeln
- `docs/3d-modell-stand.md`: Stand des 3D-Modells vom Foyer und was Nico vor Ort gemessen hat
- `docs/3d-modell-checkliste.md`: Checkliste fürs Aufnehmen des Foyers (Skizzen, Maße, Fotos)
