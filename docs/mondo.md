# Mondo (Restaurant in Witten)

Stand 03.12.2026. Erweiterung des CaSa Hub fürs Mondo.

## Ziel

- Im CaSa Hub oben auswählen: **Saalbau** oder **Mondo**. Beide laufen parallel, auch gleichzeitig auf verschiedenen Geräten (z. B. Pausenreservierung im Saalbau und Abendessen im Mondo am selben Abend).
- **Reservierung**: Tischplan vom Mondo, Tische für Veranstaltungen schon vorher reservieren. 2027 sind ungefähr 8 Veranstaltungen geplant, jedes Mal mit eigenem Essen (Speisekarte pro Veranstaltung).
- **Bestellungen**: an der Theke ein Haupt-iPad, dort werden Bestellungen pro Tisch eingetippt.
  - Essen geht als Bon an den Drucker in der Küche (oben, etwas weiter weg). Nur Gerichte, mit Extrawünschen und Anpassungen, Tischnummer gut lesbar.
  - Getränke gehen als Bon an den Drucker unten an der Theke.
  - Grund für Bons statt Bildschirm: In Küche und Theke hat man nasse oder fettige Hände.

## Technik (Plan, noch nicht gebaut)

- Mondo-Daten in Firestore getrennt vom Saalbau ablegen (eigene Sammlungen, z. B. `mondo/...`), damit sich nichts überschreibt. Die Sicherheitsregeln müssen dafür erweitert werden (siehe `docs/firebase-team-sync.md`).
- Saalbau-Daten (`res/*`, `config/*`) bleiben unverändert, alte Daten nicht anfassen.
- Bondrucker: ESC/POS über LAN. Ein Browser kann nicht direkt per TCP auf Port 9100 drucken, deshalb vorher klären, welcher Weg geht (Druckermodell mit eigenem Web-Druck wie Epson ePOS/Star WebPRNT, oder ein kleiner Druck-Dienst im Mondo-Netz). Erst testen, dann bauen.

## Maße und Tischplan von Robin (03.12.2026)

Komplett als Datei in `docs/mondo-tischplan.json` (Format `mondo-tischplan`, Version 2). Alle Maße in cm, Nullpunkt ist die obere linke Ecke der Terrasse, x nach rechts, y nach unten. Tische sind mit ihrem Mittelpunkt eingetragen.

Drei Bereiche:

| Bereich | Fläche | Tische | Plätze |
|---|---|---|---|
| Terrasse | 178 m² | 12 (Nr. 41 bis 52) | 48 |
| Gastraum | 85,7 m² | 19 (Nr. 1 bis 19) | 52 |
| Theke & Hochtische | 82,4 m² | 11 (Nr. 21 bis 31) | 25 |
| **Zusammen** | | **42** | **125** |

- Tischgrößen: 80 × 60 (Hochtische an der Theke), 80 × 80 (fast alle anderen), 80 × 120 gibt es als Größe, ist aber noch keinem Tisch zugeordnet.
- Gastraum: lange Tafel 1 bis 4 an der Lederbank, Paare 5/6, 7/8, 9/10, 11/12 an der Glasfront, einzeln 13, 14, 15, Paare 16/17 und 18/19.
- Theke: Hochtische 21 bis 28 in zwei Reihen, 29 bis 31 an der grauen Wandbank.
- Terrasse: Steinbank (50 cm) oben und links, Tische 41 bis 49 in zwei Reihen, 50 bis 52 links am Rand.
- Gastraum und Theke sind durch eine 50 cm dicke Trennwand getrennt, Durchgang 196 cm breit. Eingang zur Theke links (Tür 265 cm), hinten Durchgänge zum Treppenhaus T10 und zu WC/T11.
- Ungefähr eingezeichnet: Theke, Doppelbank, Treppe T12. Nicht gemessen: die Ecke B3 bis B6 hinten rechts.
- Regel für die Theaterpause laut Datei: Tische persönlich beim Pauseneinlass oder per Mail (casa-witten@gmx.de), nur bis 24 Stunden vor Veranstaltungsbeginn.

## Skizzen von Nico (03.12.2026)

Grobe Orientierung, ein ordentlicher Plan kommt noch.

### Tischplan Innenbereich (`img/mondo-tischplan-skizze.jpg`)

- Links: Tische 1, 2, 3, 4 (alte Nummern durchgestrichen) und daneben der Block 10, 13, 12, 11
- Links unten ein großes U, vermutlich die Theke
- In der Mitte zwei senkrechte Linien (Wand oder Trennung mit Durchgang)
- Rechts oben Reihe 20, 21, 22, rechte Seite 23, 24, 25, 26, unten rechts 27
- Mittlere Spalte 34, 38 (Nummer überschrieben, vor Ort prüfen) und unten 28
- Zwei längere Bänke oder Tischreihen mit je zwei Nummern: 33/32 oben, 31/30 unten

### Bestell-Oberfläche (`img/mondo-bestellung-skizze.jpg`)

- Für iPad im Querformat optimiert, nichts scrollen
- Links eine Spalte mit den Veranstaltungen (z. B. 13.08, 16.09, 20.04)
- Oben zwei Hauptbereiche: **Getränke** und **Speisen**
- Unter Getränke Reiter: **AfG**, **Bier**, **Sekt & Wein**
- Darunter ein Raster aus richtig großen Feldern (3 Spalten, 3 Reihen), z. B. Bier: Pils 0,25, Pils 0,5, Radler 0,25, Radler 0,5
- Antippen reicht, dann ist es gebucht. Man ist im Stress, deshalb große Felder und sofort zurechtfinden

## Im CaSa Hub gebaut (03.12.2026, Robin)

- Startseite mit vier Bereichen: **Foyer-Veranstaltungen** (bisheriges Tool), **Großveranstaltungen**, **Außerhaus**, **Mondo**. Unten links „Bereich wechseln“.
- Termine 2027 aus der Jahresübersicht: rot = Mondo („Das Mondo lebt“, 7 Termine), grün = Außerhaus (Schmaus & Braus, 6 Termine), grau und hellblau = Großveranstaltungen (Abibälle, Tagungen, Tangofestival). Mit ??? markierte Termine stehen als „noch unsicher“ drin.
- Mondo-Tischplan mit **Nicos Tischnummern**, gedreht wie Nicos Skizze (links Theke, rechts Glasfront). Lage aus Robins Maßen. Tisch antippen, Name, Personen und Notiz eintragen, gilt pro Veranstaltung.
- Mondo-Kasse (Wunsch Robin): Grundlage ist immer der Tischplan. Tisch antippen öffnet die Kasse im Vollbild mit großen Feldern. Oben **Getränke** (Alkoholfrei, Bier, Wein/Sekt/Aperitif) und **Speisen** (Speisekarte pro Veranstaltung, direkt in der Kasse eintragbar, dazu Snacks). Rechts die Rechnung in Zeilen mit Gesamtsumme.
- Teilen: „Jeder zahlt seine Sachen“ (Positionen antippen, einzeln bar oder Karte abrechnen) oder „Gleichmäßig teilen“ (durch 2 bis 20, jeder Anteil einzeln bezahlt). Bons drucken geht vorerst über den Browser, der Bondrucker kommt nach dem Test.
- Auf jedem Tisch im Plan stehen die Minuten seit der letzten Bedienung (jede Buchung oder „Jetzt bedient“), ab 20 Minuten orange. Daneben eine Liste der offenen Tische, am längsten wartend zuerst. „Theke ohne Tisch“ für Verkauf direkt an der Theke.
- Reservieren geht über den Knopf „Reservieren“ in der Kasse des Tisches.
- Plätze (Robin): 23 bis 26 je 6, 21 und 28 je 4, 30 bis 33 gleich groß mit je 4 (vor 30 und 31 eine Bank, 2 auf der Bank und 2 am Tisch).
- Daten liegen getrennt vom Foyer in `config/areas` (Firestore, keine neue Regel nötig) und lokal in `casahub_areas_v1`. Beim Speichern wird mit dem Serverstand zusammengeführt (`merge3`), damit mehrere Geräte gleichzeitig arbeiten können, ohne sich etwas zu löschen.
- Terrasse ist noch nicht im Plan (Nummern draußen noch offen).

Zuordnung Nicos Nummern zu Robins Maßen:

| Nico | Lage aus Robins Plan | Sicher? |
|---|---|---|
| 23, 24, 25, 26 | Paare 5/6, 7/8, 9/10, 11/12 an der Glasfront (je 6 Plätze) | ja |
| 33, 32 | lange Tafel 1/2 und 3/4 an der Lederbank (je 4 Plätze) | ziemlich |
| 31, 30 | 18 und 19 | ziemlich |
| 13, 11, 10, 12 | Hochtisch-Paare 21/22, 23/24, 25/26, 27/28 | wahrscheinlich |
| 1, 2, 3 | Tische an der grauen Wandbank | wahrscheinlich |
| 4 | vierter Tisch an der Wandbank, bei Robin nicht drin | geschätzt |
| 21, 34, 38, 28 | 13, 14, 15, Paar 16/17 | unsicher |
| 20, 22, 27 | bei Robin nicht drin | geschätzt |

Im Plan sind die geschätzten Tische gestrichelt.

## Kasse, Bons und Belege (03.12.2026, Robin)

- Reiter im Mondo: Tischplan, Offene Rechnungen, Bezahlte Rechnungen, Veranstaltungen.
- Tischplan oben rechts „Plan anpassen“: Tisch antippen und Plätze oder Größe ändern, drehen, ziehen zum Verschieben. Gilt für alle Abende (`mlay` in `config/areas`). Kleine Stühle an den Tischen innen, an Bankseiten keine.
- Terrasse als eigene Ansicht (Innen oder Terrasse), Tische 41 bis 52 nach Robins Plan, ohne Stühle. Die Theke im Plan ist anklickbar (Verkauf ohne Tisch).
- Tischlage nach Robin: 33/32 und 31/30 rücken Richtung Durchgang zusammen, 20 oben links in der Ecke, neuer Tisch 29 mit 4 Plätzen zwischen 30 und der Wand.
- Umbuchung: Bei einem Gericht auf der Rechnung „Umbuchung“ antippen und Wunsch eintragen (z. B. ohne Gewürzgurken, dafür mehr Kartoffeln). Steht auf Rechnung und Küchen-Bon. Nach dem Senden steht „UMBUCHUNG“ auf dem neuen Bon.
- „Bestellung senden“ druckt alles Neue: Getränke als Bon für die Theke, Speisen als Bon für die Küche. Darauf nur groß die Tischnummer, Uhrzeit, Anzahl und Name, dazu der Hinweis zur Bestellung (Textfeld, z. B. Essen erst in 30 Minuten). Vorerst über den Druckdialog, später direkt an die zwei Bondrucker.
- Bezahlen: bar oder Karte, dann ohne Beleg, mit Beleg (Rechnung mit Nummer und MwSt, Speisen 7 %, Getränke 19 %) oder Bewirtungsbeleg (mit Feldern für Gäste, Anlass, Trinkgeld, Unterschrift). Belege lassen sich unter „Bezahlte Rechnungen“ nachdrucken.
- Belegdaten unter „Bezahlte Rechnungen“ änderbar. Vorläufig: CaSa Catering Saalbau Witten, Restaurant Mondo, Bergerstraße 25, 58452 Witten, casa-witten@gmx.de. Es fehlen genauer Firmenname mit Rechtsform, Steuernummer oder USt-IdNr. und Telefon.
- Hinweis: Für eine echte Kasse in Deutschland braucht es eine zertifizierte TSE (Kassensicherungsverordnung). Das hier ist erstmal eine Vorlage, vor dem echten Einsatz klären.

## Mondo-Karte und Preise (03.12.2026, Robin)

- Eigene Mondo-Karte nach der Getränkekarte „Das Mondo lebt“ (`MONDO_P0` in `index.html`). Preise sind unabhängig von Foyer, Großveranstaltungen und Außerhaus.
- Gruppen in der Kasse: Alkoholfrei, Bier, Wein/Sekt/Aperitif, Kaffee und „Was auf die Gabel“ (Pfefferpotthast 17,90 €, Veganes Pilzragout 15,90 €, Landbrot mit Dips 5,90 €, Oliven 4,50 €).
- Die Mondo-Preise sind bei jeder Mondo-Veranstaltung gleich, aber unabhängig von Foyer, Großveranstaltungen und Außerhaus. „Mondo-Preise und Karte ändern“ in der Kasse ändert sie für alle Mondo-Abende (`mprod.all` in `config/areas`). „Zurück zur ursprünglichen Karte“ holt die Preise aus der Getränkekarte zurück.

## Gästeliste (03.12.2026, Robin)

- Reiter „Gästeliste“ im Mondo: alle Reservierungen der gewählten Veranstaltung. Oben nach Namen sortiert für den Eingang (Name, Personen, Tisch, Hinweis), darunter nach Tischen zum Eindecken mit Plätzen am Tisch. Sind mehr Personen reserviert als Plätze da sind, steht „x Plätze zu wenig, Tisch dazustellen“.
- „Gästeliste drucken“ (auch im Tischplan bei den Reservierungen) druckt A4 mit Ankreuzkästchen „Da“ und „Fertig“.

## Abrechnung am Ende der Veranstaltung (06.12.2026, Robin)

- Reiter „Abrechnung“ im Mondo, wie im Foyer: Kassenbericht, Kassenbestand 1 (Kasse zählen) und Kassenbestand 2 (was für die nächste Veranstaltung drin bleibt, Standard 500 €).
- Kassenbericht kommt automatisch aus den bezahlten Rechnungen, nach Gruppen (Alkoholfrei, Bier, Wein/Sekt/Aperitif, Kaffee, Speisen). Karte aus der Kasse, Rechnung von Hand, Bar = Rest.
- „Excel herunterladen“ nutzt dieselbe Excel-Vorlage wie das Foyer (`buildXlsx(ctx)`), „Drucken oder PDF“ druckt alles auf A4.
- Anfangsbestand wird aus Kassenbestand 2 der letzten Mondo-Veranstaltung übernommen. Daten in `config/areas` unter `mabr`.
- Gleichmäßig geteilte Rechnungen: beim letzten Anteil werden die Produkte mitgespeichert (`el`), damit sie im Kassenbericht zählen.

## Kasse und Finanzamt (Stand 03.12.2026, keine Steuerberatung)

- Mondo wird nur an wenigen Abenden im Jahr bewirtet (etwa 3). Ob dafür eine elektronische Kasse mit TSE nötig ist, mit dem Steuerberater klären.
- Grundsatz: Wer ein elektronisches Kassensystem benutzt, braucht eine TSE und muss die Kasse beim Finanzamt melden (seit 2025 über ELSTER). Wer offen ohne Kassensystem arbeitet (offene Ladenkasse mit Kassenbericht), braucht keine TSE.
- Das Foyer hat eine Sonderregelung ohne Kassensystem. Klären, ob sie aufs Mondo ausgeweitet werden kann oder ob das Mondo wie das Foyer mit Kassenbericht (offene Ladenkasse) laufen darf.
- Der CaSa Hub ist keine zertifizierte Kasse und hat keine TSE. Ohne TSE ist er nur als Hilfe zum Bestellen und für Bons gedacht, die Abrechnung läuft dann über den Kassenbericht. Belege aus dem Hub nicht als Kassenbeleg mit TSE ausgeben.
- Falls TSE nötig: Cloud-TSE (z. B. fiskaly, Deutsche Fiskal) per Monatsabo statt USB-Stick, kann später angebunden werden.
- Recherche 03.12.2026: Laut Anwendungserlass zu § 146a AO ist grundsätzlich jedes eingesetzte elektronische Aufzeichnungssystem mit TSE zu schützen, in der Gastronomie auch offene Tischbestellungen. Wie oft man kassiert, spielt keine Rolle. Rein manuelle offene Ladenkasse braucht keine TSE, aber ein lückenloses Kassenbuch mit Anfangs- und Endbestand.
- Cloud-TSE kostet bei Kassenanbietern etwa 9 bis 20 € im Monat pro Kasse (rund 110 bis 190 € im Jahr), Hardware-Stick einmalig etwa 100 bis 300 €. Eigene TSE-Anbindung im CaSa Hub wäre ein großes Projekt (Server für den Schlüssel, DSFinV-K-Export, Verfahrensdokumentation).
- Fragen an den Steuerberater: Gilt die Foyer-Sonderregelung auch fürs Mondo? Darf der CaSa Hub als Tischplan und für Bons an Theke und Küche laufen, wenn kassiert wird wie im Foyer (offene Ladenkasse, Kassenbericht)? Muss dann die Bezahlfunktion im Hub aus sein?

## Gespräch mit Kassen-Anbieter (07.12.2026, Robin)

Einschätzung: Unsere Kasse kann die Bedienung, aber für TSE fehlen Server, DSFinV-K-Export, Verfahrensdokumentation, Belege mit Pflichtangaben, Meldung beim Finanzamt, und die Haftung liegt bei uns. Sinnvoll wäre wohl eine Mischung: fertiges System fürs Finanzamt, CaSa Hub für Reservierung, Pause, Packliste und Abrechnung. Wichtig ist dann eine Schnittstelle, damit nichts doppelt getippt wird.

Fragen an den Anbieter:
- Kosten einmalig und monatlich, Tarif für wenige Veranstaltungen oder pausierbar, TSE im Preis, Laufzeit und Kündigung
- Alles fürs Finanzamt drin (TSE, DSFinV-K, Belege)? Verfahrensdokumentation fertig dabei? Hilfe bei der Meldung beim Finanzamt? Wer haftet bei Prüfung?
- Eigene Geräte möglich? Offline-Betrieb (WLAN im Mondo schlecht)? Unsere Epson-Bondrucker, Theke und Küche getrennt? Mondo und Foyer getrennt mit eigenen Preisen? Tischplan und getrenntes Bezahlen? Welche Kartenterminals?
- Schnittstelle (API) oder Export für unseren Kassenbericht? Artikel und Preise von außen einspielen? Wem gehören die Daten, Export beim Kündigen?
- Support abends und am Wochenende, Dauer der Einrichtung, Testphase
- Am wichtigsten: Finanzamt-Fragen und Schnittstelle

Ergebnis vom Gespräch: (noch eintragen)

## Offen / zu klären

- Druckermodell und Anschluss (LAN oder WLAN, feste IP?). Test mit Robin am Montag, 07.12.2026 im Mondo.
- Nicos Tischnummern gelten. Lage der gestrichelten Tische (4, 20, 21, 22, 27, 28, 34, 38) vor Ort prüfen.
- Mondo-Kasse: Speisen pro Veranstaltung und kleine Änderungen an den Produkten kommen noch.
- Ecke B3 bis B6 hinten rechts nachmessen, Theke, Doppelbank und Treppe T12 genauer einmessen.
- Welches iPad an der Theke, braucht es mehrere Eingabegeräte?
- Speisekarte pro Veranstaltung: wer pflegt sie ein?
