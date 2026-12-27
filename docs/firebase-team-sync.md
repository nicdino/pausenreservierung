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

## Dienstplan (seit 18.12.2026), Regel seit 19.12.2026 veröffentlicht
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

## Push-Nachrichten (seit 26.12.2026, kostenlos ohne Blaze)
Wie in der KTG-App: kein Blaze-Tarif, keine Cloud Functions.
- App: im Dienstplan und auf der Startseite „Benachrichtigungen einschalten“ (`pushEnable`). Das Gerät meldet sich bei Firebase Cloud Messaging an, der Token landet in `push/<uid>` (Feld `tokens`). `firebase-messaging-sw.js` im Hauptordner ist ein Service Worker nur für Push, ohne fetch-Handler, damit nichts zwischengespeichert wird. iPhone nur, wenn der CaSa Hub über „Zum Home-Bildschirm“ installiert ist.
- Öffentlicher Web-Push-Schlüssel in `index.html`, Konstante `PUSH_VAPID` (Firebase-Konsole, Projekteinstellungen, Cloud Messaging, Web-Push-Zertifikate). Ist sie leer, ist Push in der App aus.
- Zeitplan: GitHubs eigener Zeitplan läuft bei kostenlosen Konten unzuverlässig (26.12.2026 über eine Stunde gar nicht). Deshalb startet cron-job.org (Konto von Nico, wie bei der KTG-App) alle 15 Minuten den Lauf per GitHub-API (Job „CaSa Push“, POST auf `…/actions/workflows/push.yml/dispatches` mit Body `{"ref":"main"}`). Schlüssel ist der GitHub-Token „cron-job CaSa“ (nur pausenreservierung, Actions lesen und schreiben, läuft nicht ab), steht nur bei cron-job.org im Header `Authorization: Bearer …`. Der GitHub-Zeitplan bleibt als Reserve drin, doppelte Läufe schaden nicht (gemerkt in `push/_state`, Läufe nacheinander). Kommen keine Nachrichten: console.cron-job.org, Verlauf prüfen.
- Verschicken: GitHub Action `.github/workflows/push.yml` alle 15 Minuten, Skript `scripts/push/send.mjs` mit firebase-admin. Braucht das GitHub-Secret `FIREBASE_SERVICE_ACCOUNT` (JSON vom Dienstkonto, Firebase-Konsole, Projekteinstellungen, Dienstkonten, nie ins Repo). Das Repo ist öffentlich, GitHub Actions kostet dann nichts. Cloud Messaging ist bei Firebase kostenlos.
- Regeln stellen Admins im Dienstplan im Reiter „Push“ ein (`dpPushView`, gespeichert in `plan/main` Feld `push`, Vorgaben `PUSH_DEF` in `index.html` und gleich in `send.mjs`): jede Nachricht an/aus, Erinnerung zum Abstimmen mit Tag und Uhrzeit (zweite optional), Erinnerung vor der Schicht (1 Stunde bis 1 Tag vorher, aus dem Beginn), Tag und Uhrzeit für „Termine eintragen“, Ruhezeit (Standard 22 bis 8 Uhr) und „Testnachricht an mich“ (`push.test`).
- Was verschickt wird (Standard): neue Termine im Dienstplan, neue Infos, „Du bist eingeteilt“ wenn eine Woche fertig ist, Erinnerung zum Abstimmen Donnerstag ab 18 Uhr bis Freitag 12 Uhr (nur wer noch nicht alles beantwortet hat), für Admins „Abstimmung vorbei, jetzt einteilen“ und freitags ab 10 Uhr „Termine eintragen“. Gemerkt wird in `push/_state`, beim ersten Lauf wird nur der Stand gemerkt.
- Firestore-Regel dazu:
```
match /push/{uid} {
  allow read, write: if request.auth != null && request.auth.uid == uid;
}
```

## Profile und private Angaben (seit 27.12.2026, erst auf der Testversion)
Vor dem Übernehmen nach Live diese Regel in der Firebase-Konsole ergänzen, sonst lassen sich Nummer, Notfallkontakt und Notizen nicht speichern:
```
match /priv/{doc} {
  allow read, write: if admin();
  allow read, write: if member() && doc == request.auth.uid;
}
```
- `plan/pf_<uid>`: was das ganze Team sieht. Spitzname `nk`, Foto `ph` (256 px, liegt direkt im Dokument), `pb` = Stand vom großen Foto, `bio`, Können `sk`, meistens frei `dy` (Mo bis So), `tv` = `alle` oder `chef`. Die Nummer `tel` steht hier nur, wenn die Person „Alle“ gewählt hat.
- `config/pfb_<uid>`: dasselbe Foto groß (bis 960 px, `{d,t}`), wird erst geladen, wenn jemand das Bild antippt. Geht mit der vorhandenen Regel für `config`, es braucht keine neue. Wird das Foto entfernt, geht es mit weg.
- `priv/<uid>`: Nummer `tel` und Notfallkontakt `sos`. Lesen kann das nur die Person selbst und Admins.
- `priv/n_<uid>`: Notiz über eine Person, nur Admins. Die Person selbst kommt durch die Regel nicht ran.
- `plan/hs`: vergangene Schichten (`h.<terminId>` = Datum, Name, Zeiten, Leute), weil alte Termine nach zwei Monaten aus dem Kalender fallen. Die App eines Admins schreibt es beim Öffnen fort, daraus kommen Schichten und Stunden pro Monat. Stunden sind ungefähr (Dienstbeginn bis „Ende ca.“).
- Stunden anderer Leute sehen Mitarbeiter in der App nicht, die Einteilung selbst (wer an welchem Abend da ist) steht für alle im Dienstplan.
