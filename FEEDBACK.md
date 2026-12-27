# Feedback zu PlayDo

Rückmeldungen von Nico, Stand der App: `index.html` auf `main` (f1948b4).

## 1. Arbeitsfenster direkt im Zeitstrahl löschen

**Wunsch:** Arbeitsfenster (zum Beispiel „Fenster 2, 14:00 bis 16:00“) sollen sich dort löschen lassen, wo man sie sieht: im Zeitstrahl.

**Aktuell:**
- Im Zeitstrahl kann man ein Fenster nur verschieben. Auch der Dialog zum Arbeitsfenster bietet kein Löschen an.
- Löschen geht nur in den Einstellungen über „Entfernen“, und das gilt für alle Tage.
- Das letzte verbleibende Fenster lässt sich gar nicht entfernen.

**Vorschlag:** Im Dialog zum Arbeitsfenster einen Knopf „Entfernen“ ergänzen. Die vorhandene Aktion `delwin` kann schon entfernen, Aufgaben vom Fenster lösen und „Rückgängig“ anbieten.

**Offene Fragen:**
- Soll das Löschen nur für den einen Tag gelten, für jeden Tag, oder soll man wählen können? Verschieben gilt bisher nur für den einen Tag. Für einen einzelnen Tag gibt es noch keine Löschfunktion.
- Soll man auch das letzte Fenster löschen können, etwa für einen freien Tag?

## 2. „Wie war die letzte Nacht?“ unter das Bild statt daneben

**Wunsch:** Auf der Startseite soll die Karte „Wie war die letzte Nacht?“ unter dem Bild mit dem Grundstück stehen, nicht rechts daneben.

**Aktuell:** Auf breiten Bildschirmen ist die Startseite zweispaltig: links das Bild, rechts der Bereich `#hnext`. Steht dort nur die schmale, zugeklappte Karte, bleibt darüber und darunter viel leerer Platz.

**Vorschlag:** Die Karte unter das Bild setzen, vor „Dein Tag“. Die Spalten stehen im CSS bei `.top.home > .wrap` und `.top.home .hnext`. Auf schmalen Bildschirmen liegt der Bereich schon unter dem Bild.

**Zu beachten:** In `#hnext` stehen je nach Situation auch der laufende Timer und die Karte für die nächste Aufgabe. Sie können rechts bleiben. Ist die rechte Spalte sonst leer, sollte das Bild die ganze Breite nutzen.

## 3. Lange Erklärtexte auf der Grundstück-Seite nicht dauerhaft anzeigen

**Wunsch:** Erklärungen wie „So verdienst du Taler und Nachttaler“ sollen nicht als langer Text unten auf der Seite stehen. Besser wäre eine Infoseite oder ein kleines Fenster, das sich direkt am passenden Element öffnet, etwa beim Darüberfahren mit der Maus.

**Aktuell:** Unter dem Grundstück steht rechts die vollständige Liste aller Taler-Regeln. Links daneben erklärt ein Absatz die Chronik. Solange die Chronik leer ist, bleibt unter ihr viel leerer Platz.

**Vorschlag:**
- Die Taler-Regeln in ein Fenster verschieben, das sich über die Taler- und Nachttaler-Anzeige oder ein Info-Symbol daneben öffnet. Das Fenster hinter „Warum?“ (`openWhy`) gibt es schon und ließe sich dafür nutzen.
- Die vollständigen Regeln zusätzlich auf der Seite „Wissen“ zeigen.
- Den Erklärtext der Chronik ebenfalls hinter ein Info-Symbol legen. Die Chronik selbst bleibt und kann dann die ganze Breite nutzen.

**Zu beachten:** Auf Handys gibt es kein Darüberfahren mit der Maus. Das Fenster sollte sich deshalb auch per Antippen und Tastatur öffnen lassen.

## 4. Eigenen Namen für das Konto festlegen

Stand der App: ae87f40 (Version mit Anmeldung).

**Wunsch:** Man soll für sein Konto einen Namen festlegen können. Oben in der Leiste steht dann dieser Name statt der E-Mail-Adresse.

**Aktuell:** Nach dem Anmelden zeigt der Konto-Knopf die vollständige E-Mail-Adresse. Sie ist lang und für alle sichtbar, die auf den Bildschirm schauen. Ein Namensfeld gibt es beim Konto nicht.

**Vorschlag:**
- Unter „Konto und Synchronisierung“ in den Einstellungen ein Feld „Dein Name“ ergänzen, optional auch beim Erstellen des Kontos.
- Im Konto-Knopf (`accountPaint`) den Namen anzeigen und nur ohne Namen auf die E-Mail-Adresse zurückgreifen.
- Für die Nachbarn gibt es schon ein Feld „Dein Name“ (`S.nbName`). Am einfachsten wäre es, denselben Namen für beides zu verwenden.

## 5. Fehler: „PlayDo“ und „Heute“ überlappen in der oberen Leiste

Stand der App: ae87f40 (Version mit Anmeldung).

**Problem:** Nach dem Anmelden liegt der Schriftzug „PlayDo“ oben links über dem Reiter „Heute“, und das farbige Logo daneben verschwindet.

**Ursache:** Der Konto-Knopf mit der langen E-Mail-Adresse braucht so viel Platz, dass die Leiste das Logo (`.brand`) auf Breite 0 zusammendrückt. Nachgestellt mit einer Beispieladresse mit 28 Zeichen bei 1200, 1300 und 1536 px Fensterbreite. Mit dem kurzen Text „Anmelden“ überlappt nichts.

**Vorschlag:**

```css
.brand{flex:none}
#acct-chip-text{max-width:8em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
```

Im Test war die Überlappung damit bei allen drei Breiten weg. Bei 1200 und 1536 px war die Leiste mit der Beispieladresse aber noch etwas zu breit (64 und 18 px). Dort braucht es zusätzlich weniger Abstand oder nur das Symbol ohne Text.

Ein kurzer Name statt der E-Mail-Adresse (Punkt 4) würde ebenfalls helfen.

## 6. Hinweistexte auf der Startseite nicht von Anfang an anzeigen

Stand der App: ae87f40. Gleiches Thema wie Punkt 3, hier auf der Seite „Heute“.

**Wunsch:** Der Hinweis „Außerhalb deiner Arbeitsfenster … ist Starten gesperrt“ und die Karte „So startest du“ sollen nicht standardmäßig sichtbar sein.

**Aktuell:**
- Der Sperrhinweis steht außerhalb der Arbeitsfenster dauerhaft auf der Seite, samt einem zweiten Satz zur Zusatzzeit.
- „So startest du“ erscheint mit vier Punkten, solange keine Aufgabe angelegt ist.

**Vorschlag:**
- **Sperrhinweis:** nur zeigen, wenn man außerhalb der Fenster starten will. Eine kurze Meldung dafür gibt es schon („Außerhalb deiner Arbeitsfenster ist Starten gesperrt.“). Uhrzeiten und Zusatzzeit könnten dort oder hinter einem Info-Symbol stehen.
- **„So startest du“:** durch einen kleinen Link „So funktioniert’s“ ersetzen, der die Schritte aufklappt oder das vorhandene Tutorial startet. Die ausführliche Fassung passt auf die Seite „Wissen“.

**Nebenbei aufgefallen:** Der Serienbonus wird unterschiedlich beschrieben. Unter „So startest du“ steht „jeden Tag 10 Taler mehr“. In den Taler-Regeln steht dagegen: an Tag 2 doppelt so viel, an Tag 7 schon 279, danach jeden Tag 1,5-mal so viel.

## 7. API an das Konto binden, mit Token aus den Einstellungen

Stand der App: ae87f40.

**Wunsch:** Die API soll zum Konto gehören. In den Einstellungen erstellt man einen Token, und andere Programme melden sich damit an.

**Aktuell:**
- Die API gehört zum einzelnen Browser, nicht zum Konto. Schalter und geheime Adresse liegen nur in dessen lokalem Speicher (`playdo-api-v1`) und werden nicht mit dem Konto synchronisiert. Ein zweites Gerät braucht eine eigene Adresse.
- Der Schlüssel steckt in der Adresse selbst und kann so leicht in Protokollen oder Verläufen landen.
- Aufträge führt der Browser aus. Ist PlayDo nirgends geöffnet, bleiben sie liegen.

**Vorschlag:**
- In den Einstellungen unter „Konto“ Tokens erstellen, benennen und einzeln widerrufen. Ein Token wird nur einmal angezeigt und nur als Hash gespeichert.
- Eine feste Adresse für alle, der Token kommt in den Header: `Authorization: Bearer <Token>`.
- Aufträge auf dem Server ausführen, direkt auf den Daten des Kontos. Dann funktioniert die API auch, wenn PlayDo geschlossen ist.

**Zu beachten:**
- Dafür braucht es einen kleinen Serverteil, zum Beispiel Firebase Cloud Functions. GitHub Pages allein kann keine Tokens prüfen.
- Der Stand des Kontos liegt bisher als ein einziger JSON-Text in `users/{uid}/playdo/state`. Ein geöffneter Browser lädt ihn nur beim Start oder Anmelden und überschreibt ihn danach bei jeder Änderung ganz. Änderungen über die API oder von einem zweiten Gerät könnten so verloren gehen. Besser wären einzelne Aufgaben als eigene Dokumente und eine laufende Synchronisierung.

**Kleinerer Zwischenschritt:** Schalter und Adresse der vorhandenen API mit dem Konto synchronisieren. Dann gilt auf allen Geräten dieselbe Adresse, ausgeführt wird aber weiter nur bei geöffnetem PlayDo. Dabei muss verhindert werden, dass zwei offene Geräte denselben Auftrag doppelt ausführen.
