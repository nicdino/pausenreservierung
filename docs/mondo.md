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

## Offen / zu klären

- Druckermodell und Anschluss (LAN oder WLAN, feste IP?). Test mit Robin am Montag, 07.12.2026 im Mondo.
- Maße und Tischplan vom Mondo: Robin hat Abmessungen gemacht, kommen noch (Fotos, Skizzen).
- Welches iPad an der Theke, braucht es mehrere Eingabegeräte?
- Speisekarte pro Veranstaltung: wer pflegt sie ein?
