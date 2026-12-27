# PlayDo

[PlayDo öffnen](https://marcushillbrandhehe.github.io/planungstool/) oder die fertige `index.html` im Browser öffnen. Zum Öffnen ist kein Build nötig.

## Änderungen entwickeln

Die bearbeitbaren Dateien liegen in `src/`. Die Vorlage `src/index.html` legt fest, wo jede Datei eingefügt wird. Die JavaScript-Dateien teilen sich weiterhin einen Gültigkeitsbereich. Auch die Reihenfolge der CSS-Regeln bleibt erhalten.

1. Im passenden Bereich unter `src/` bearbeiten. Neue Dateien einmal in der Vorlage eintragen.
2. Mit `npm run build` die eigenständige `index.html` im Hauptverzeichnis erzeugen.
3. Mit `npm test` die Einbindungen, die JavaScript-Syntax und die Übereinstimmung der Ausgabe prüfen. Die geänderte Funktion zusätzlich im Browser ausprobieren.
4. Quellen und geänderte `index.html` gemeinsam einchecken. GitHub Pages verwendet diese fertige Datei.

Für den Build genügt Node.js ab Version 20. Es sind keine zusätzlichen Pakete nötig. Die Befehle funktionieren auch direkt mit `node scripts/build.mjs` und `node scripts/build.mjs --check`.

## Wo finde ich was?

| Bereich | Unter `src/` |
| --- | --- |
| Navigation, Wissen, Einstellungen, Fußzeile | `views/` |
| Layout und Farben | `css/`, z. B. `home-layout.css`, `account.css`, `friend-zoom.css` |
| Heute, Aufgaben, Kalender und Tagebuch | `js/home/`, `js/planning/` |
| Konto, Profil und Synchronisierung | `js/account/` |
| Freunde und Grundstücke in Großansicht | `js/friends/`, insbesondere `zoom.js` |
| Grundstück, Innenräume und Ausbau | `js/plot/`, `js/interior/`, `js/construction/` |
| Stadt, Tiere, Sammlungen und Ton | `js/city/`, `js/pets/`, `js/collection/`, `js/audio/` |
| Schlaf, Handy und Rückblick | `js/sleep/`, `js/phone/`, `js/review/` |
| Hilfen, Serien und Einführung | `js/coaching/`, `js/streaks/`, `js/tutorial/` |
| Start, Zustand, Ereignisse und Darstellung | `js/core/` |

Die [API-Dokumentation](API.md), der API-Server und die Firebase-Regeln liegen weiterhin im Hauptverzeichnis.
