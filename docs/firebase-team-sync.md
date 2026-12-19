# Firebase Team-Sync (CaSa Hub, GitHub-Version)

Stand 26.11.2026. Schreibweise in der App und überall: **CaSa**.

- Firebase-Projekt **casa-hub** (ID `casa-hub-37c76`), Spark-Tarif (kostenlos), läuft über Nicos Google-Konto
- Firestore Standard, Standort europe-west3 (Frankfurt), Produktionsmodus
- Anmeldung per E-Mail/Passwort, autorisierte Domain `nicdino.github.io`
- Developer: Nico (Rolle `dev`)
- Admin: Robin

## Rollen
- **Developer** (`dev`): kann alles; nur ein Developer kann Developer-Konten anlegen, ändern oder entfernen (auch in den Regeln abgesichert)
- **Admin**: alles, plus Team verwalten (außer Developer-Konten)
- **Team** (`member`): liest und schreibt alle Live-Daten
- **Mitarbeiter** (`staff`, seit 18.12.2026): sieht nur den Dienstplan, sagt, wann er kann, und sieht seine Schichten
- **Demo**: sieht nur eine eigene Spielwiese mit Beispieldaten auf seinem Gerät (localStorage `pausenres_demo_v1`), hat keinen Zugriff auf res/config

## So kommt jemand rein
1. Auf nicdino.github.io/pausenreservierung „Neues Konto erstellen"
2. Er landet auf dem Warte-Screen „Wartet auf Freigabe" (Nico muss genehmigen, Seite kann geschlossen werden), dabei entsteht requests/{uid}
3. Admin oder Developer sieht in der Sidebar unter Team eine rote Zahl und klickt „Freischalten" oder „Als Demo"
4. Im Team-Fenster lässt sich die Rolle per Auswahlfeld ändern (Team, Admin, Demo, für den Developer auch Developer) oder jemand entfernen

Wunsch von Nico: bei neuen Konten eine Mail bekommen und direkt per Mail freischalten können (noch offen).

## Sicherheitsregeln (seit 26.11.2026, 20:44)
- `member()` = angemeldet, Team-Dokument vorhanden und Rolle `dev`, `admin` oder `member`
- `admin()` = Rolle `dev` oder `admin`, `dev()` = Rolle `dev`
- team/{uid}: lesen selbst oder Team; anlegen, ändern, löschen nur Admin, und Dokumente mit Rolle `dev` bzw. das Setzen von `dev` nur durch einen Developer
- requests/{uid}: jeder nur seine eigene Anfrage (Felder email, name, ts), Admin liest und löscht
- res/* und config/*: nur `member()`, Demo-Konten kommen nicht ran
- alles andere gesperrt

## Technik in der App
- `FB_CONFIG` und `fbStart()` laufen nur, wenn kein `window.claude` da ist (also nicht im Claude-Artefakt)
- Daten liegen als JSON-Text im Feld `j`, große Dokumente (Verlauf) werden in `config/<name>__p0…` aufgeteilt
- Offline-Cache aktiv, Änderungen werden nachgeholt
- Beim ersten Login werden Verlauf, Veranstaltungen und eigene Produkte vom Gerät hochgeladen, wenn online noch nichts da ist; laufende Bestellungen nicht
- Standardplan liegt in `config/stdlayout`; „Neue Veranstaltung" setzt den Plan auf den Standardplan zurück (Häkchen „nur Testdaten" verhindert das Speichern im Verlauf)
- Frühere Veranstaltungen (config/history) lassen sich in den Statistiken ansehen, bearbeiten und löschen
- „Ohne Konto nur auf diesem Gerät arbeiten" bleibt als lokaler Modus

## Dienstplan (seit 18.12.2026), Regel am 19.12.2026 in der Konsole eingefügt (Veröffentlichen noch bestätigen)
Daten: `plan/main` (Einteilung, Liste der kommenden Veranstaltungen, Namen, schreibt Admin/Team) und `plan/av_<uid>` (wann jemand kann, schreibt jeder selbst). In den Firestore-Regeln ergänzen:

```
function staff() { return signedIn() && exists(/databases/$(database)/documents/team/$(request.auth.uid))
  && get(/databases/$(database)/documents/team/$(request.auth.uid)).data.role == 'staff'; }
match /plan/{doc} {
  allow read: if member() || staff();
  allow write: if member() || (staff() && doc == 'av_' + request.auth.uid);
}
```
(`signedIn()` ggf. durch `request.auth != null` ersetzen, je nachdem wie die Hilfsfunktionen in den Regeln heißen.) Ohne die Regel funktioniert der Dienstplan nur auf dem jeweiligen Gerät, die App zeigt dann einen Hinweis.
