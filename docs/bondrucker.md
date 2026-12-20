# Bondrucker im Mondo

Stand 03.12.2026. Zwei handelsübliche Bondrucker (80 mm): einer an der Theke (Getränke), einer in der Küche (Speisen).

## Was der CaSa Hub druckt

- „Bestellung senden“: Getränke-Bon an den Drucker **Theke**, Speisen-Bon an den Drucker **Küche**. Darauf groß die Tischnummer, Uhrzeit, Anzahl und Name, Umbuchungen und der Hinweis zur Bestellung.
- Beim Bezahlen: Beleg oder Bewirtungsbeleg auf den Drucker, der unter „Belege drucken auf“ gewählt ist (Standard Theke).
- Einstellung: Mondo, Bezahlte Rechnungen, „Drucker“. Pro Drucker Verbindung, IP-Adresse, Testdruck. Gespeichert in `config/areas` (`printers`).
- Klappt der Direktdruck nicht, geht automatisch das normale Druckfenster auf.
- Seit 20.12.2026 bestellen die Handys auch über den **Orderman**, im Mondo-Netz ohne Internet über die Druck-Brücke als Mondo-Server. Siehe `docs/orderman.md`.

## Drei Wege

1. **Druckfenster**: wie bisher, man wählt den Drucker im Fenster selbst. Geht immer, aber umständlich.
2. **Epson im Netzwerk (ePOS-Print)**: Epson TM-Drucker mit Netzwerk (z. B. TM-m30, TM-T20III mit LAN, TM-T88) können direkt vom Browser drucken. Im Drucker ePOS-Print einschalten (Webseite des Druckers, EpsonNet Config). Weil der CaSa Hub über https läuft, muss der Drucker auch https können: auf jedem Gerät einmal `https://<Drucker-IP>` im Browser öffnen und das Zertifikat erlauben.
3. **Druck-Brücke** für alle anderen Netzwerk-Bondrucker (ESC/POS, Port 9100, z. B. Epson ohne ePOS, Xprinter, Munbyn, Bixolon, Star): kleines Programm `tools/druckbruecke.js` auf einem Rechner im Mondo-Netz, nimmt die Bons an und schickt sie an den Drucker.
   - Start: Node.js installieren, dann `node tools/druckbruecke.js`. Läuft auf `http://localhost:9180`.
   - Am einfachsten auf dem Laptop, auf dem auch der CaSa Hub läuft (localhost geht im Browser ohne Zertifikat).
   - Für iPads braucht die Brücke ein Zertifikat (https), das richten wir ein, wenn klar ist, welche Geräte bestellen.
   - Druckt nur an Adressen im eigenen Netz.

## Montag 07.12.2026: Schritt für Schritt (Epson Thermodrucker)

Ausführliche Anleitung mit allen Klicks: `docs/drucker-einrichten.md`.

Druck-Brücke kann jetzt auch Drucker im Netz suchen und USB-Drucker. Für jeden Epson TM-Drucker (TM-T20, TM-T88, TM-m30 usw.) ist die Druck-Brücke der sicherste Weg, egal ob ePOS geht oder nicht.

Vorher auf dem Laptop (einmal, 5 Minuten):
1. Node.js installieren (nodejs.org, LTS, alles mit Weiter).
2. Den Ordner `tools` aus dem Repo auf den Laptop kopieren (oder Repo als ZIP von GitHub laden).
3. `druckbruecke-starten.bat` doppelklicken. Schwarzes Fenster muss offen bleiben, solange gedruckt wird.

Vor Ort:
1. Typenschild am Drucker abfotografieren (Modell, z. B. TM-T20III, und ob er einen Netzwerkanschluss hat).
2. **Drucker mit Netzwerkkabel am Router** (beste Lösung, vor allem für die Küche):
   - Drucker einschalten, Laptop im selben WLAN oder Netz.
   - CaSa Hub, Mondo, Bezahlte Rechnungen, „Drucker“, bei Theke „Drucker im Netz suchen“. Gefundene IP antippen, „Testdruck“. Kommt der Testdruck aus dem falschen Drucker, die andere IP nehmen.
   - Dasselbe für Küche, dann „Speichern“.
   - Im Router für beide Drucker eine feste IP einstellen (sonst ändert sich die IP irgendwann und der Druck geht ins Leere).
3. **Drucker nur per USB am Laptop**:
   - Epson-Treiber installieren (Epson Advanced Printer Driver für das Modell), Testseite aus Windows drucken.
   - In Windows: Einstellungen, Drucker, Drucker anklicken, Druckereigenschaften, Freigabe, „Drucker freigeben“, Freigabename z. B. `THEKE`.
   - Im CaSa Hub Verbindung „USB-Drucker am Laptop über Druck-Brücke“, „Drucker an diesem Laptop anzeigen“, Drucker antippen, „Testdruck“.
4. Testbestellung an einem Tisch mit einem Getränk und einer Speise, „Bestellung senden“: Getränk muss an der Theke, Speise in der Küche rauskommen.
5. Umlaute und € auf dem Bon prüfen.

Wenn gar nichts geht: Verbindung „Druckfenster“ lassen, dann druckt man über das normale Fenster und wählt den Drucker selbst aus.

Für iPads statt Laptop braucht die Brücke ein Zertifikat (https), das ist ein späterer Schritt.

## Was wir noch brauchen (Test 07.12.2026)

- Hersteller und Modell beider Drucker (steht auf dem Typenschild unten oder hinten).
- Wie sie angeschlossen sind: Netzwerkkabel, WLAN, USB oder Bluetooth. Für den Direktdruck müssen sie im Netzwerk hängen.
- Feste IP-Adresse pro Drucker (im Router festlegen). Die aktuelle IP steht auf dem Selbsttest-Ausdruck (Drucker aus, Vorschub-Taste halten, einschalten).
- Welches Gerät bestellt: Laptop an der Theke oder iPad.

USB- oder Bluetooth-Drucker gehen aus dem Browser nur übers Druckfenster. Dann wäre ein günstiger LAN-Adapter oder ein Netzwerk-Bondrucker die bessere Lösung.


## iPad druckt über den Laptop (Druckzentrale, seit 07.12.2026)

Das iPad kann die Druck-Brücke auf dem Laptop nicht direkt erreichen (kein gemeinsames Netz, und Safari blockt von der sicheren Seite aus Verbindungen zu `http`). Darum laufen Bons vom iPad über die Cloud:

- Gerät ohne eigene Druck-Brücke (iPad) legt den Bon in Firestore ab: Dokument `config/pq_<Zeit>_<Zufall>` mit `pq:1`, `k` (theke/kueche), `j` (Bon als JSON), `t`, `from`
- Gerät mit laufender Druck-Brücke (Laptop, CaSa Hub offen und angemeldet) hört auf `config` mit `pq==1`, nimmt jeden Bon sofort an (`pq:2`), stellt ihn in eine Warteschlange und druckt die Bons **nacheinander**, nie zwei gleichzeitig (auch die eigenen Bons vom Laptop laufen durch dieselbe Schlange). Danach wird das Dokument gelöscht. Bei Fehler `pq:3` mit `err`
- Zusätzlich schaut der Laptop alle 10 Sekunden direkt in der Cloud nach offenen Bons und baut die Live-Verbindung neu auf, falls sie abgerissen ist. Klappt das dreimal nicht, kommt der Hinweis „Seite neu laden“
- Grund (Test 07.12.2026): zwei iPads haben in derselben Sekunde gedruckt, danach kam vom iPad nichts mehr an, nur der Laptop selbst druckte noch. Vorher wurden gleichzeitige Bons parallel an den Drucker geschickt und die Live-Verbindung wurde nach einem Fehler nicht neu gestartet
- Das iPad wartet bis zu 15 Sekunden, bis der Laptop den Bon angenommen hat, danach bis zu 60 Sekunden aufs Drucken. Kommt keine Antwort, löscht es den Bon wieder und öffnet das Druckfenster mit Hinweis, es geht also nichts still verloren
- Bons älter als 10 Minuten werden nicht mehr gedruckt, sondern gelöscht (kein Nachdrucken alter Bons, wenn der Laptop später startet)
- Nur **ein** Gerät mit Druck-Brücke betreiben, sonst können Bons doppelt kommen
- Ob ein Gerät eine Druck-Brücke hat, prüft der Hub selbst (kurze Anfrage an die Brücken-Adresse, 30 Sekunden gemerkt). Nichts einzustellen

Damit es klappt:
- iPad und Laptop brauchen Internet und müssen im CaSa Hub angemeldet sein
- Auf dem Laptop müssen Druck-Brücke **und** CaSa Hub offen bleiben, Laptop darf nicht in den Standby gehen
- Laptop-Netz im Mondo: Laptop per USB-C-Adapter im Switch mit fester IP `192.168.0.10` (Maske 255.255.255.0, kein Gateway), Internet für den Laptop zusätzlich über WLAN oder Handy-Hotspot
- Drucker (Stand 07.12.2026, läuft): Theke `192.168.0.128`, Küche `192.168.0.129`. Getrennter Druck Theke und Küche getestet und klappt
- Internet im Mondo: beim Test über mobile Daten. Dauerhafte WLAN-Lösung fehlt noch (kümmern sich Nico und Robin selbst)
- Startdatei `druckbruecke-starten` blieb auf Nicos Laptop stumm, Start klappte per `cmd` im Ordner tools und `node druckbruecke.js`. Ursache noch offen

## Animation auf der Druckzentrale (Auge, seit 07.12.2026, Show-Version)

- In der Seitenleiste gibt es den Knopf **Animation** mit Auge. Er ist nur auf dem Gerät zu sehen, das gerade Druckzentrale ist (Druck-Brücke läuft, angemeldet), der Hub prüft das alle 10 Sekunden
- Klick aufs Auge: Vollbild mit Bar-Optik (unscharfe Lichter im Hintergrund, spiegelnde Theke, Uhr). Ruhig, solange nichts bestellt wird
- Jeder Bon über diesen Laptop wird zur Show: erst die Tischnummer groß mit Glanzeffekt, dann **jedes Getränk und Gericht einzeln**
  - Bier aus dem Zapfhahn mit Schaumkrone und Bläschen (Pils, Weizen trüb, Radler hell, Alt dunkel)
  - Wein, Sekt, Spritz und Softdrinks aus der Flasche, Farbe passend (Rot, Weiß, Rosé, Aperol, Hugo, Cola, Fanta usw.), Eiswürfel fallen ins Glas, Orangenscheibe, Minze, Zitrone, Strohhalm
  - Kaffee und Tee in der Tasse mit Dampf, Schnaps im Pinnchen
  - Essen unter einer Servierglocke, die hochgehoben wird
- Ab 2 gleichen Getränken stoßen die Gläser an, mit Lichtblitz, Funken, Spritzern und „Prost!“ (Bier), „Salute!“ (Wein, Sekt, Spritz, Schnaps) oder „Cheers!“ (Softdrinks). Gezeigt werden bis zu 4 Gläser, der Rest als „+2“
- Ab 8 Getränken auf einem Bon: Konfetti und „Große Runde!“
- Belege: „Bezahlt“, Betrag zählt hoch, Münzregen, „Grazie mille!“. Testdruck: grüner Haken
- Unten zählt der Abend mit (pro Tag, nur auf dem Gerät in `localStorage` unter `casahub_stage_<Datum>`)
- Kommen viele Bons auf einmal, wird alles schneller abgespielt, damit nichts hinterherhängt
- Klick irgendwo oder eine Taste beendet die Animation. Solange sie läuft, bleibt der Bildschirm an (Wake Lock)
- Erkennung der Getränke über den Namen in `stKind()`. Neue Produkte mit ungewöhnlichem Namen dort ergänzen


## Foyer: Bons zur Pausenreservierung (dritter Drucker, seit 09.12.2026)

Ersetzt die Tischkarten zum Ausschneiden. Bei jeder Pausenreservierung, die auf „Fertig“ gesetzt wird, kommen am Foyer-Drucker an der Theke **zwei Bons** raus:
- **Bon für den Gast** (zum Mitnehmen): nur ein kurzer Infozettel, kein Beleg. „CaSa Pausenreservierung“, Platz groß, Name und unten/oben. Keine Preise und keine Bestellung, sonst bräuchte es Steuernummer usw. (Wunsch Nico, 09.12.2026)
- **Bon für den Tisch** (ersetzt die Tischkarte): Platz groß, Name und unten/oben, darunter die Produkte ohne Kategorien, Gläser in einer Zeile, Hinweis. Keine Summe, keine Uhrzeit. Beide Bons so kurz wie möglich, weil bei 40 Reservierungen sonst eine ganze Rolle draufgeht. Jeder Bon wird angeschnitten (Teilschnitt `GS V 66`, bleibt an einer Stelle hängen und lässt sich abreißen), ohne die 4 Extra-Zeilen Vorschub vom Mondo: Op `{tear:1}` in `escpos`/`eposXml`. Ohne Schnitt kamen am 10.12.2026 beide Bons als ein langer Streifen raus, der Drucker hat keine vorgestanzten Sollbruchstellen
- Lange Zeilen brechen an Wortgrenzen um (`wrapOps`), passend zur Schriftgröße. Gilt für alle Bons, auch im Mondo (vorher z. B. „Catering Saalbau W“ / „itten“)

Einstellen: Bereich Foyer, Seitenleiste **Bondrucker**. Gespeichert als Drucker `foyer` in `config/areas` (`printers.foyer`, mit `auto` für „automatisch drucken“). Läuft über dieselbe Druck-Brücke und Druckzentrale wie im Mondo, also klappt es auch von iPads aus, solange der Laptop mit Druck-Brücke und offenem CaSa Hub läuft.
- Automatisch drucken nur mit Häkchen „Bei Fertig automatisch beide Bons drucken“. Ohne Häkchen ändert sich nichts am bisherigen Ablauf
- Im Bestellfenster einer fertigen Reservierung gibt es **Bons drucken** zum Nachdrucken. Nachgedruckte Bons tragen „NOCHMAL GEDRUCKT“ (`r.pr` merkt sich den letzten Druck)
- Wird eine Reservierung über „Bearbeiten“ geändert und wieder auf „Fertig“ gesetzt, kommen beide Bons neu, mit „NOCHMAL GEDRUCKT“
- Tischkarten und PDF bleiben als Notlösung drin

### Bons doppelt (14.12.2026)
Kam vor, wenn zwei Druckzentralen liefen (CaSa Hub zweimal offen auf dem Laptop mit Druck-Brücke, oder zwei Geräte mit Druck-Brücke). Seitdem holt sich jede Druckzentrale den Bon in einer Firestore-Transaktion (`pq` 1 → 2), nur die erste druckt. Trotzdem am besten nur einen Tab mit dem CaSa Hub auf dem Drucker-Laptop offen lassen.

### Packliste als Bons (12.12.2026)
In der Packliste druckt **Packliste als Bons** alles am Foyer-Drucker, damit man keinen A4-Drucker anschließen muss. Jeder Teil ist ein eigenes Stück mit Teilschnitt: Kühlhaus-Kiste unten und Kühlhaus-Kiste oben (je ein Stück, seit 14.12.2026), Gläser, Teller und Snacks unten, dasselbe oben, Wein und Sekt mit Brezeln und Flaschen zum Mitnehmen, Brezeln einzeln. Ist kein Foyer-Drucker eingerichtet, geht das Druckfenster auf.

### Einrichten vor der Schicht (10.12.2026, 17:30 bis Einlass 19:00)

1. Laptop per USB-C-Adapter an den Switch, feste IP `192.168.0.10` wie im Mondo. Internet über WLAN oder Handy-Hotspot.
2. Druck-Brücke starten (Ordner `tools`, `cmd`, `node druckbruecke.js`), Fenster offen lassen.
3. Drucker per Netzwerkkabel an den Switch und einschalten.
   - Leihweise der Küchendrucker aus dem Mondo: hat schon `192.168.0.129`.
   - Neuer dritter Drucker: kommt meist mit `192.168.0.128`. Passt im Foyer, solange der Thekendrucker vom Mondo nicht im selben Netz hängt. Auf Dauer eine eigene Adresse geben (Vorschlag `192.168.0.130`).
4. CaSa Hub öffnen und anmelden, Bereich **Foyer**, Seitenleiste **Bondrucker**.
5. Verbindung **Netzwerkdrucker über Druck-Brücke**, IP eintragen (oder „Drucker im Netz suchen“), **Testdruck**.
6. Häkchen **Bei „Fertig“ automatisch beide Bons drucken**, **Speichern**.
7. Probe-Reservierung an einem Tisch mit einem Getränk, **Fertig**: zwei Bons müssen kommen. Danach die Probe-Reservierung löschen.
8. Wenn es hakt: Häkchen raus, dann läuft alles wie bisher mit Tischkarten.
