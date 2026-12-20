# Orderman und Mondo-Server (ohne Internet)

Stand 20.12.2026, gebaut für Robin. Technik: `tools/druckbruecke.js` (Druck-Brücke plus Mondo-Server), in `index.html` die Funktionen `om…` (Orderman) und `lan…` (Mondo-Server).

## Was ist das

- **Orderman**: Bestellen mit dem Handy im Mondo. Erst den Tisch antippen, dann antippen, was der Tisch bekommt, unten auf „Senden“. Getränke kommen als Bon an der Theke raus (Drucker 192.168.0.128), Speisen in der Küche (192.168.0.129). Auf jedem Bon steht, wer bestellt hat.
- Jedes Handy merkt sich einmal, wer damit bedient (wie bei der Cocktailstation die Verkaufsstation). Name ändern geht oben rechts.
- Die Tische zeigen, wo eine Rechnung offen ist (rot), wo noch etwas nicht gesendet ist (orange, mit Zahl) und welche Tische man selbst bedient (dicker Rand).
- Unten in der Bestellung stehen die noch nicht gesendeten Sachen. Antippen öffnet Plus/Minus und einen Hinweis nur für dieses Getränk oder Essen (z. B. „Ohne Zwiebeln“, gilt für ein Stück, `omEditLine`). „Hinweis“ daneben gilt für die ganze Bestellung („Ohne Eis“, „Eilig“, „Essen später“ usw.).
- Oben rechts die Summe antippen öffnet die Rechnung. Dort Ohne Beleg, Beleg oder Bewirtungsbeleg wählen, dann Bar oder Karte (zweimal tippen). Dazu Zwischenrechnung drucken und „Tisch wechseln“ (Gäste ziehen um, hat der neue Tisch schon eine Rechnung, wird zusammengelegt, `omMove`). Getrennt zahlen geht weiter an der großen Kasse am Laptop.
- Alles läuft über dieselben Rechnungen wie die große Kasse (`AX.mord`, `AX.mpaid`, `AX.mbons` mit `by` = Name), der Laptop sieht also alles live.
- Kürzel auf den Feldern stehen in `OM_AB`. Eigene Kürzel pro Produkt: in der Kasse „Mondo-Preise und Karte ändern“, Feld „Kürzel fürs Handy“ (`p.ab`).
- Im Mondo, Reiter „Orderman“, steht alles nochmal und der Knopf „Orderman auf diesem Gerät öffnen“. Mit dem Haken „startet immer im Orderman“ geht das Gerät beim Öffnen direkt rein (`localStorage` `casahub_om`).

## Mondo-Server: wie es ohne Internet läuft

Ein normaler WLAN-Router kann keine Programme ausführen. Darum läuft auf einem Gerät im Mondo-Netz die Druck-Brücke als Mondo-Server. Sie macht drei Sachen:

1. Sie liefert den CaSa Hub an alle Handys im WLAN aus (Adresse z. B. `http://192.168.0.10`).
2. Sie hält die Daten (Tische, Bestellungen, Rechnungen) für alle Handys, gespeichert in `casa-daten.json` neben der Druck-Brücke. Jedes Handy sieht Änderungen der anderen in etwa einer Sekunde.
3. Sie schickt die Bons an die Drucker, immer nur einen Bon pro Drucker zur Zeit.

Die App merkt von selbst, dass sie vom Mondo-Server kommt (`lanProbe`), dann wird nichts in der Cloud gespeichert, unten steht „Mondo-Server, ohne Internet“. Drucker, die nicht eingerichtet sind, gehen automatisch an 192.168.0.128 (Theke) und 192.168.0.129 (Küche).

Die App selbst holt sich der Mondo-Server bei Internet von GitHub Pages und hebt eine Kopie auf (Ordner `casa-app` neben der Druck-Brücke). Darum den Mondo-Server **einmal mit Internet starten**, bevor es ins Mondo geht. Danach geht es ohne.

### Netz im Mondo

- Router (alter WLAN-Router reicht) mit Adressen `192.168.0.x`, z. B. Router auf `192.168.0.1`.
- Drucker per Kabel am Router: Theke `192.168.0.128`, Küche `192.168.0.129` (fest im Drucker eingestellt).
- Wichtig: Im Router den Bereich für automatische Adressen (DHCP) so einstellen, dass .10, .128 und .129 nicht vergeben werden, z. B. von `192.168.0.20` bis `192.168.0.99`.
- MacBook (oder später Raspberry Pi) per Kabel am Router mit fester Adresse `192.168.0.10`.
- Handys ins WLAN vom Router, im Browser `http://192.168.0.10` öffnen. Tipp: „Zum Home-Bildschirm“, dann ist es eine App.

## Jetzt mit dem MacBook

Einmal einrichten (mit Internet). Terminal öffnen (cmd + Leertaste, „Terminal“, Enter), diese Zeile reinkopieren, Enter:

```
curl -fsSL https://raw.githubusercontent.com/nicdino/pausenreservierung/main/tools/mondo-server-mac.sh | bash
```

Das holt die neue Druck-Brücke in den Ordner `tools` auf dem Schreibtisch und legt „Mondo-Server starten“ auf den Schreibtisch. Dieselbe Zeile bringt später alles auf den neuesten Stand.

Vor dem Abend (zu Hause, mit Internet):
1. Doppelklick auf „Mondo-Server starten“. Fragt der Mac, ob Node Verbindungen annehmen darf: **Erlauben**.
2. CaSa Hub wie immer in Chrome öffnen, Mondo, Reiter „Orderman“, **„Daten zum Mondo-Server“**. Damit sind Karte, Preise, Tische, Veranstaltungen und Drucker auf dem Server.

Im Mondo:
1. MacBook ans Kabel vom Mondo-Router, „Mondo-Server starten“ doppelklicken, Fenster offen lassen. Im Fenster stehen die Adressen für die Handys.
2. Handys ins Mondo-WLAN, `http://192.168.0.10` öffnen, Namen eintragen, los.
3. Der Laptop selbst kann die große Kasse über `http://localhost` öffnen, das ist dieselbe Datenablage.

Nach dem Abend (wieder mit Internet):
1. Mondo-Server starten, CaSa Hub normal öffnen, Mondo, Reiter „Orderman“, **„Rechnungen zurückholen“**. Dann sind Rechnungen und Abrechnung in der Cloud. Zusammengeführt wird mit dem Stand, der vorher geschickt wurde (`lan/base`), Änderungen in der Cloud gehen nicht verloren (`lanPull`).

## Später mit Raspberry Pi (empfohlen, damit das MacBook zu bleiben kann)

Raspberry Pi 4 oder 5 (etwa 60 bis 90 € mit Netzteil, Gehäuse und Speicherkarte) mit Raspberry Pi OS. Einmal mit Internet im Terminal vom Pi:

```
curl -fsSL https://raw.githubusercontent.com/nicdino/pausenreservierung/main/tools/mondo-server-pi.sh | bash
```

Das installiert Node, holt das Repo und richtet den Mondo-Server als Dienst ein (`casa-mondo`), der bei jedem Einschalten von selbst startet und bei Internet die neueste Version holt. Dann dem Pi die feste Adresse `192.168.0.10` geben (Raspberry Pi OS: Netzwerk-Symbol oben rechts, Erweiterte Optionen, Verbindungen bearbeiten, IPv4 manuell) und per Kabel an den Mondo-Router. Das MacBook braucht dann keine feste Adresse mehr im Mondo-Netz.

## Technik kurz

- Server: `GET /db/changes?since=N` (wartet bis zu 25 s auf Neues, Antwort `{rev, docs:{Pfad: Daten oder null}}`), `GET /db/doc?p=Pfad`, `POST /db/doc {p, data}` oder `{p, del:1}`. `GET /` mit `Accept: text/html` liefert die App, sonst wie bisher den Status (`version:3, db:true, ips`). `PORT2=80` lauscht zusätzlich auf Port 80, damit die Handys keine `:9180` tippen müssen.
- Client: `lanAdapter` hat dieselbe Schnittstelle wie `fbAdapter`, darum laufen `attachDb` und `axSave` unverändert. `brUrl(c)` nimmt im Mondo-Netz immer den Server, von dem die Seite kommt.
- Start: `HOST=0.0.0.0 PORT2=80 node tools/druckbruecke.js` (Mac: `Mondo-Server starten.command`, Windows: `mondo-server-starten.bat`).
- Ohne Passwort: Wer im Mondo-WLAN ist, kann bestellen. Darum WLAN-Passwort am Router setzen.
