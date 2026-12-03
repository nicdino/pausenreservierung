# Bondrucker einrichten (Mondo, Epson Thermodrucker)

Stand 03.12.2026, aufgeschrieben für Robin und Nico. Für den Test am Montag 07.12.2026 im Mondo.
Technik dahinter: `docs/bondrucker.md` und `tools/druckbruecke.js`.

Ziel: Getränke-Bons kommen ohne Druckfenster an der Theke raus, Speisen-Bons in der Küche.

## Was man braucht

- Den Laptop, auf dem im Mondo bestellt wird (Windows)
- Beide Epson-Bondrucker mit Strom und Papier
- Netzwerkkabel für die Drucker (beste Lösung) oder ein USB-Kabel
- Laptop und Drucker im selben Netz (gleicher Router)

## Teil 1: Laptop vorbereiten (einmal, etwa 10 Minuten)

### Schritt 1: Node.js installieren
1. Im Browser **https://nodejs.org** öffnen.
2. Den großen Knopf mit **LTS** anklicken. Die Datei endet auf `.msi`.
3. Die heruntergeladene Datei öffnen (unten im Browser oder im Ordner Downloads).
4. Im Installationsfenster immer **Weiter** (Next) klicken und am Ende **Installieren** (Install).
5. Fragt Windows „Möchten Sie zulassen, dass diese App Änderungen vornimmt?“, mit **Ja** bestätigen.
6. Das Häkchen bei „Automatically install the necessary tools“ ist nicht nötig, einfach weg lassen.
7. Mit **Fertig** (Finish) schließen.

### Schritt 2: Druck-Brücke herunterladen
1. Im Browser **https://github.com/nicdino/pausenreservierung** öffnen.
2. Den grünen Knopf **Code** anklicken, dann **Download ZIP**.
3. Die ZIP-Datei im Ordner Downloads mit Rechtsklick, **Alle extrahieren**, **Extrahieren** entpacken.
4. Im entpackten Ordner den Ordner **tools** öffnen. Am besten den Ordner `tools` auf den Desktop ziehen, dann findet man ihn wieder.

### Schritt 3: Druck-Brücke starten
1. Im Ordner `tools` die Datei **druckbruecke-starten** doppelklicken.
2. Warnt Windows („Der Computer wurde durch Windows geschützt“): **Weitere Informationen**, dann **Trotzdem ausführen**.
3. Fragt die Windows-Firewall, ob Node.js im Netzwerk darf: **Zulassen** (privates Netzwerk reicht).
4. Ein schwarzes Fenster geht auf mit „CaSa Druck-Brücke läuft auf http://localhost:9180“.
5. **Dieses Fenster offen lassen**, solange gedruckt wird. Man kann es klein machen (Minus oben rechts), aber nicht schließen.
6. Steht da „Node.js fehlt noch“, Schritt 1 wiederholen und danach den Laptop einmal neu starten.

## Teil 2: Drucker anschließen

### Weg A: Drucker mit Netzwerkkabel (empfohlen, vor allem in der Küche)
1. Netzwerkkabel vom Drucker in den Router oder eine freie Netzwerkdose stecken.
2. Drucker einschalten. Er druckt oft kurz einen Zettel mit seiner IP-Adresse, den aufheben.
3. Im CaSa Hub (https://nicdino.github.io/pausenreservierung/) anmelden, **Mondo** öffnen.
4. Oben den Reiter **Bezahlte Rechnungen**, dann den Knopf **Drucker**.
5. Beim Kasten **Drucker Theke** auf **Drucker im Netz suchen** tippen. Das dauert etwa 10 Sekunden.
6. Es erscheinen eine oder zwei Adressen (z. B. 192.168.178.50). Die erste antippen.
7. **Testdruck** tippen. Kommt der Zettel aus dem Drucker an der Theke, passt es. Kommt er aus dem Küchendrucker, die andere Adresse antippen und nochmal Testdruck.
8. Beim Kasten **Drucker Küche** dasselbe mit der anderen Adresse.
9. Unten **Speichern** tippen.
10. Damit sich die Adressen nicht ändern: im Router (z. B. FRITZ!Box unter Heimnetz, Netzwerk) bei beiden Druckern „Diesem Netzwerkgerät immer die gleiche IPv4-Adresse zuweisen“ anhaken. Das kann auch Nico später machen.

### Weg B: Drucker per USB am Laptop
1. Drucker mit USB an den Laptop stecken und einschalten.
2. Epson-Treiber installieren: auf **epson.de** nach dem Modell vom Typenschild suchen (z. B. TM-T20III), unter Treiber den **Advanced Printer Driver (APD)** laden und installieren.
3. In Windows: **Einstellungen**, **Bluetooth und Geräte**, **Drucker und Scanner**, den Epson anklicken, **Druckereigenschaften**.
4. Reiter **Freigabe**, Häkchen bei **Drucker freigeben**, als Freigabename `THEKE` (bzw. `KUECHE`) eintragen, **OK**.
5. Im CaSa Hub: Mondo, Bezahlte Rechnungen, **Drucker**.
6. Beim passenden Kasten **Drucker an diesem Laptop anzeigen** tippen und den Epson antippen. Die Verbindung springt auf „USB-Drucker am Laptop über Druck-Brücke“.
7. **Testdruck**, dann **Speichern**.

## Teil 3: Testen
1. Im Mondo-Tischplan einen Tisch antippen.
2. Ein Getränk (z. B. Pils) und eine Speise (z. B. Oliven) dazu tippen.
3. **Bestellung senden**.
4. Prüfen: Das Getränk kommt an der Theke raus, die Speise in der Küche. Tischnummer groß oben, Uhrzeit, Anzahl.
5. Umlaute (ä, ö, ü) und das €-Zeichen auf dem Bon prüfen.
6. Bezahlen mit Beleg testen: Der Beleg kommt am Drucker, der unter „Belege drucken auf“ eingestellt ist (Standard Theke).
7. Die Testbestellung danach unter Bezahlte Rechnungen wieder rückgängig machen oder einfach so lassen.

## Wenn etwas nicht klappt

| Was auf dem Bildschirm steht | Was tun |
|---|---|
| „Druck-Brücke nicht erreichbar“ | Schwarzes Fenster ist zu. `druckbruecke-starten` doppelklicken. |
| „Kein Drucker im Netz gefunden“ | Drucker an? Netzwerkkabel steckt? Laptop im selben WLAN wie der Router der Drucker? |
| Druckfenster geht auf statt Direktdruck | Direktdruck hat nicht geklappt. Im schwarzen Fenster steht der Grund. Foto davon an Nico oder Claude. |
| Komische Zeichen statt Umlauten | Foto vom Bon an Claude, dann wird die Zeichentabelle angepasst. |
| „USB-Drucker nicht gefunden“ | Drucker in Windows freigeben (Weg B, Schritt 3 und 4). |

Notlösung: Verbindung auf **Druckfenster (wie bisher)** stellen. Dann geht bei jedem Bon das normale Druckfenster auf und man wählt den Drucker selbst.

## Nach dem Test hier eintragen

- Modell Drucker Theke:
- Modell Drucker Küche:
- Anschluss (Netzwerk oder USB):
- IP-Adressen:
- Was geklappt hat und was nicht:
