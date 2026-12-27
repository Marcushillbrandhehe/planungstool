# PlayDo bearbeiten

- Für die Web-App gezielt unter `src/` suchen. Die Bereichsübersicht steht in `README.md`. Die generierte `index.html` im Hauptverzeichnis und das Archiv `index24_12_26.html` bei der Quellensuche auslassen.
- Änderungen in den betroffenen Dateien unter `src/js/`, `src/css/` oder `src/views/` vornehmen. Bei zentralen Klickaktionen auch `src/js/core/events.js` prüfen.
- Neue Quelldateien genau einmal in `src/index.html` einbinden. Der gemeinsame JavaScript-Bereich und die Reihenfolge der CSS-Regeln sind relevant.
- Nach Änderungen an den Quellen `npm run build` und `npm test` ausführen. Die geänderte Funktion im Browser prüfen und die erzeugte `index.html` mit den Quellen einchecken.
