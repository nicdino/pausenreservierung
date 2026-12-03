# Bondrucker im Mondo

Stand 03.12.2026. Zwei handelsübliche Bondrucker (80 mm): einer an der Theke (Getränke), einer in der Küche (Speisen).

## Was der CaSa Hub druckt

- „Bestellung senden“: Getränke-Bon an den Drucker **Theke**, Speisen-Bon an den Drucker **Küche**. Darauf groß die Tischnummer, Uhrzeit, Anzahl und Name, Umbuchungen und der Hinweis zur Bestellung.
- Beim Bezahlen: Beleg oder Bewirtungsbeleg auf den Drucker, der unter „Belege drucken auf“ gewählt ist (Standard Theke).
- Einstellung: Mondo, Bezahlte Rechnungen, „Drucker“. Pro Drucker Verbindung, IP-Adresse, Testdruck. Gespeichert in `config/areas` (`printers`).
- Klappt der Direktdruck nicht, geht automatisch das normale Druckfenster auf.

## Drei Wege

1. **Druckfenster**: wie bisher, man wählt den Drucker im Fenster selbst. Geht immer, aber umständlich.
2. **Epson im Netzwerk (ePOS-Print)**: Epson TM-Drucker mit Netzwerk (z. B. TM-m30, TM-T20III mit LAN, TM-T88) können direkt vom Browser drucken. Im Drucker ePOS-Print einschalten (Webseite des Druckers, EpsonNet Config). Weil der CaSa Hub über https läuft, muss der Drucker auch https können: auf jedem Gerät einmal `https://<Drucker-IP>` im Browser öffnen und das Zertifikat erlauben.
3. **Druck-Brücke** für alle anderen Netzwerk-Bondrucker (ESC/POS, Port 9100, z. B. Epson ohne ePOS, Xprinter, Munbyn, Bixolon, Star): kleines Programm `tools/druckbruecke.js` auf einem Rechner im Mondo-Netz, nimmt die Bons an und schickt sie an den Drucker.
   - Start: Node.js installieren, dann `node tools/druckbruecke.js`. Läuft auf `http://localhost:9180`.
   - Am einfachsten auf dem Laptop, auf dem auch der CaSa Hub läuft (localhost geht im Browser ohne Zertifikat).
   - Für iPads braucht die Brücke ein Zertifikat (https), das richten wir ein, wenn klar ist, welche Geräte bestellen.
   - Druckt nur an Adressen im eigenen Netz.

## Was wir noch brauchen (Test 07.12.2026)

- Hersteller und Modell beider Drucker (steht auf dem Typenschild unten oder hinten).
- Wie sie angeschlossen sind: Netzwerkkabel, WLAN, USB oder Bluetooth. Für den Direktdruck müssen sie im Netzwerk hängen.
- Feste IP-Adresse pro Drucker (im Router festlegen). Die aktuelle IP steht auf dem Selbsttest-Ausdruck (Drucker aus, Vorschub-Taste halten, einschalten).
- Welches Gerät bestellt: Laptop an der Theke oder iPad.

USB- oder Bluetooth-Drucker gehen aus dem Browser nur übers Druckfenster. Dann wäre ein günstiger LAN-Adapter oder ein Netzwerk-Bondrucker die bessere Lösung.
