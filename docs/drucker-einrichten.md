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

### Schritt 1: Node.js bereitstellen

Node ist das Programm, auf dem die Druck-Brücke läuft. Zwei Wege, je nachdem ob man das Admin-Passwort vom Laptop kennt.

**Weg ohne Admin-Passwort (empfohlen, nichts wird installiert):**
1. Im Browser **https://nodejs.org/de/download** öffnen.
2. Bei Windows die Datei **node-...-win-x64.zip** laden (die **ZIP**, nicht die `.msi`). Eine ZIP darf man auch ohne Adminrechte entpacken.
3. Die ZIP im Ordner Downloads mit Rechtsklick, **Alle extrahieren**, **Extrahieren**.
4. Den entpackten Ordner (heißt z. B. `node-v22.11.0-win-x64`) komplett in den Ordner **tools** neben die Druck-Brücke legen.
5. Weiter bei Schritt 3, dort die Datei **druckbruecke-portable** nehmen. Die findet den Node-Ordner von selbst.

**Weg mit Installation (nur wenn man das Admin-Passwort hat):**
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
1. Im Ordner `tools` die Startdatei doppelklicken. Ohne Installation (ZIP-Weg) die Datei **druckbruecke-portable**, nach einer Installation die Datei **druckbruecke-starten**.
2. Warnt Windows („Der Computer wurde durch Windows geschützt“): **Weitere Informationen**, dann **Trotzdem ausführen**.
3. Fragt die Windows-Firewall, ob Node.js im Netzwerk darf: **Zulassen** (privates Netzwerk reicht).
4. Ein schwarzes Fenster geht auf mit „CaSa Druck-Brücke läuft auf http://localhost:9180“.
5. **Dieses Fenster offen lassen**, solange gedruckt wird. Man kann es klein machen (Minus oben rechts), aber nicht schließen.
6. Steht da „Node.js fehlt noch“, Schritt 1 wiederholen und danach den Laptop einmal neu starten.

### Auf dem Mac (Robins MacBook, eingerichtet 11.12.2026)
1. Node von **nodejs.org** als `.pkg` (LTS) installieren, Mac-Passwort eingeben.
2. Ordner `tools` aus der ZIP auf den Schreibtisch legen (wie Schritt 2).
3. Starten: **cmd + Leertaste**, `Terminal`, Enter. `node ` tippen (mit Leerzeichen), die Datei `druckbruecke.js` ins Fenster ziehen, Enter. Es kommt „CaSa Druck-Brücke läuft“. Fenster offen lassen. Fragt der Mac nach Zugriff aufs lokale Netzwerk: **Erlauben**.
   Einfacher (seit 14.12.2026): Doppelklick auf **„Druckbrücke starten“** auf dem Schreibtisch (`tools/Druckbruecke starten.command`). Angelegt mit einem einzigen Terminal-Befehl, der die Datei direkt auf dem Schreibtisch erzeugt, damit der Mac sie nicht als Download blockiert.
4. Feste Adresse: Systemeinstellungen, Netzwerk, USB-LAN-Adapter, Details, TCP/IP, IPv4 **Manuell**, `192.168.0.10`, Maske `255.255.255.0`, Router leer.
5. CaSa Hub in **Chrome** öffnen, nicht in Safari (Safari blockt gern die Verbindung zu `http://localhost`).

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

### Weg C: Nur Kabel, ohne WLAN und ohne Router (schlechtes WLAN im Mondo)

Epson-Bondrucker haben meist nur **eine** Netzwerkbuchse und reichen nichts weiter. Darum kommt ein kleiner **Netzwerk-Switch** dazwischen (Verteiler mit 5 Buchsen, ab etwa 15 €, z. B. TP-Link oder Netgear, braucht eine Steckdose). Ein Kabel vom Laptop, eins zum Drucker Theke, das lange Kabel zum Drucker Küche, alles in den Switch. Hat der Laptop keine Netzwerkbuchse, braucht er einen USB-Netzwerkadapter (etwa 15 €).

Weil kein Router da ist, verteilt niemand Adressen. Darum bekommen alle Geräte feste Adressen:

| Gerät | Adresse |
|---|---|
| Laptop (Netzwerkkabel) | 192.168.192.10 |
| Drucker Theke | 192.168.192.21 |
| Drucker Küche | 192.168.192.22 |

1. Laptop: Einstellungen, Netzwerk und Internet, Ethernet, IP-Zuweisung **Bearbeiten**, **Manuell**, IPv4 an, IP-Adresse `192.168.192.10`, Subnetzmaske `255.255.255.0`, **Gateway und DNS leer lassen**, Speichern. (Leeres Gateway ist wichtig, sonst sucht der Laptop das Internet über das Kabel.)
2. Epson-Drucker ohne Router nehmen nach etwa einer Minute meist von selbst die Adresse `192.168.192.168`. Darum die Drucker **einzeln** einrichten: erst nur Drucker Theke am Switch, einschalten, eine Minute warten.
3. Im Browser `http://192.168.192.168` öffnen (Einstellungsseite vom Drucker). Unter TCP/IP die feste Adresse `192.168.192.21`, Maske `255.255.255.0` eintragen, speichern, Drucker neu starten. Fragt die Seite nach einem Passwort: Benutzer `epson`, Passwort `epson` oder die Seriennummer vom Typenschild. Geht die Seite nicht auf: Selbsttest drucken (Drucker aus, Vorschubtaste halten, einschalten), dort steht die aktuelle Adresse. Sonst Programm „EpsonNet Config“ von epson.de nehmen.
4. Dann Drucker Küche anschließen und genauso auf `192.168.192.22` stellen.
5. Im CaSa Hub wie bei Weg A: „Drucker im Netz suchen“ findet jetzt `.21` und `.22`, Testdruck, Speichern.

**Internet für den CaSa Hub:** Drucken läuft komplett übers Kabel, ganz ohne WLAN. Der CaSa Hub selbst (Anmelden, Abgleich mit den Kollegen) braucht Internet. Den Laptop zusätzlich im WLAN lassen, auch wenn es schwach ist. Bricht es weg, arbeitet der Hub auf dem Laptop weiter und gleicht nach, sobald wieder Netz da ist. Vor der Veranstaltung den Hub einmal mit Internet öffnen und anmelden. Alternativ Handy als Hotspot.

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

## Ergebnis Test 07.12.2026

- Laptop: Nicos Laptop per USB-C-Netzwerkadapter am Switch, feste IP `192.168.0.10` (nicht die Adressen aus Weg C oben)
- Drucker Theke: `192.168.0.128`
- Drucker Küche: `192.168.0.129`
- Getrennt drucken Theke und Küche klappt, iPads drucken über die Druckzentrale auf dem Laptop
- Internet: mobile Daten, dauerhafte WLAN-Lösung noch offen
