# Feedback zu PlayDo

Rückmeldungen von Nico. Die Punkte beschreiben den Stand, zu dem sie notiert wurden (Punkte 1 bis 3: f1948b4).

## Stand am 27.12.2026 (`main`, 1da95be)

Nach Durchsicht des Codes, noch nicht alles in der App ausprobiert.

| Punkt | Thema | Stand |
|---|---|---|
| 1 | Arbeitsfenster im Zeitstrahl löschen | **offen, erneut gemeldet** |
| 2 | „Wie war die letzte Nacht?“ unter das Bild | umgesetzt |
| 3 | Lange Erklärtexte beim Grundstück | offen |
| 4 | Eigener Name für das Konto | umgesetzt |
| 5 | „PlayDo“ und „Heute“ überlappen | umgesetzt (Logo schrumpft nicht mehr, Name statt E-Mail-Adresse) |
| 6 | Hinweistexte auf der Startseite | umgesetzt (Sperrhinweis entfernt, kurze Karte mit Link zum Tutorial) |
| 7 | API mit Token am Konto | im Code umgesetzt, Verbindung noch nicht getestet |
| 8 | Freundschaftsanfragen per Name | neu |
| 9 | Startseite: Haus, kleiner Zeitstrahl, Aufgaben | neu |

## 1. Arbeitsfenster direkt im Zeitstrahl löschen

**Wunsch:** Arbeitsfenster (zum Beispiel „Fenster 2, 14:00 bis 16:00“) sollen sich dort löschen lassen, wo man sie sieht: im Zeitstrahl.

**Aktuell:**
- Im Zeitstrahl kann man ein Fenster nur verschieben. Auch der Dialog zum Arbeitsfenster bietet kein Löschen an.
- Löschen geht nur in den Einstellungen über „Entfernen“, und das gilt für alle Tage.
- Das letzte verbleibende Fenster lässt sich gar nicht entfernen.

**Vorschlag:** Im Dialog zum Arbeitsfenster einen Knopf „Entfernen“ ergänzen. Die vorhandene Aktion `delwin` kann schon entfernen, Aufgaben vom Fenster lösen und „Rückgängig“ anbieten.

**Erneut geprüft (27.12.2026, 1da95be):** Geht weiterhin nicht. Ein Klick auf „Arbeitsfenster 2“ im Zeitstrahl öffnet den Dialog, dort gibt es aber nur „Neuer Beginn“ und „Verschieben“. Genau hier wird der Knopf „Entfernen“ erwartet, zum Beispiel neben „Verschieben“.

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

**Wunsch:** Die API soll zum Konto gehören. Man erstellt einen Token, und andere Programme melden sich damit an.

**Stand (1da95be):** Im Code umgesetzt, danke! Tokens (`pd1.…`) lassen sich im Profil erstellen, benennen und einzeln widerrufen. Die API läuft über Firestore im Spark-Tarif, ohne Cloud Function. Auch der Abgleich zwischen mehreren Geräten ist neu: Änderungen kommen laufend an, und bei einem Konflikt wählt man die Version.

**Frühere Versuche, eine Verbindung herzustellen (27.12.2026):**
- Token-API als Cloud Function (`playdoApi`): antwortet mit 404. Laut `API.md` wird sie nicht mehr verwendet.
- Geheime Adresse über die Realtime Database: antwortet mit 404, auch auf der obersten Ebene. Mit Anmeldung pausiert dieser Weg ohnehin.

Für die neue Lösung müssen beide **nicht** eingerichtet werden.

**Bitte prüfen:** Sind die aktuellen Firestore-Regeln veröffentlicht? Ohne sie lassen sich keine Tokens nutzen. Der Befehl ist `firebase deploy --only firestore:rules --project planungstool-nachbarn`.

**Weitere Wünsche:**
- Aufträge auch ausführen, wenn PlayDo geschlossen ist. Bisher warten sie, bis PlayDo sichtbar geöffnet ist.
- Aufgaben über die API ändern und löschen, nicht nur anlegen, abhaken und wieder öffnen.
- Termine über die API anlegen. Bisher kann man sie nur lesen.
- Den nicht verwendeten Entwurf in `functions/` entfernen, damit klar ist, welcher Weg gilt.

## 8. Freundschaftsanfragen per Name senden und annehmen

Stand der App: 1da95be.

**Wunsch:** Man soll Freunde über ihren Namen finden, ihnen eine Anfrage schicken und Anfragen von anderen annehmen können.

**Aktuell:** Unter „Nachbarn“ muss man einen langen Code oder eine Live-ID außerhalb der App verschicken, und die andere Person fügt sie von Hand ein. Damit sich beide sehen, müssen es beide tun. Anfragen gibt es nicht.

**Vorschlag:**
- Feld „Freund hinzufügen“: Namen eingeben, Anfrage senden.
- Eingegangene Anfragen unter „Nachbarn“ mit „Annehmen“ und „Ablehnen“ zeigen, dazu ein kleiner Hinweis am Reiter.
- Nach dem Annehmen sind beide automatisch verbunden und sehen das Grundstück des anderen.
- Gesendete Anfragen zurückziehen und Freunde wieder entfernen können.
- Code und Live-ID können für Leute ohne Konto bleiben.

**Zu beachten:**
- **Eindeutige Namen:** Der Profilname ist frei wählbar, zwei Leute können also gleich heißen. Es braucht zusätzlich einen eindeutigen Benutzernamen, zum Beispiel `@alex`, der in Firestore reserviert wird.
- **Datenschutz:** Nur nach dem genauen Benutzernamen suchen lassen, keine Liste aller Nutzer und keine E-Mail-Adressen zeigen.
- **Zugriff:** Laut `firestore.rules` darf jeder Angemeldete, der die ID kennt, ein geteiltes Grundstück unter `plots` lesen. Damit das Annehmen wirklich schützt, sollten nur bestätigte Freunde Zugriff haben. Das muss mit den bisherigen Live-IDs abgestimmt werden.
- Das müsste ohne Cloud Function gehen, mit Anfragen als Firestore-Dokumenten und passenden Regeln.

## 9. Startseite in drei Teilen: Haus, kleiner Zeitstrahl, Aufgaben

Stand der App: 1da95be.

**Wunsch:** Die Hauptseite soll von oben nach unten so aufgebaut sein:

1. **Das Haus.** Ein Klick darauf öffnet es im Vollbild.
2. **Der kleine Zeitstrahl**, so wie er jetzt oben auf der Seite „Grundstück“ zu sehen ist. Ein Klick darauf klappt den großen, bearbeitbaren Zeitstrahl auf.
3. **Die Aufgaben.**

**Aktuell:**
- Ein Klick auf das Bild wechselt zur Seite „Grundstück“ (`hgo`). Das Vollbild braucht dort einen weiteren Klick (`gsfs`).
- Unter dem Bild stehen zuerst Karten wie die nächste Aufgabe oder „Wie war die letzte Nacht?“ (`#hnext`), erst danach kommt „Dein Tag“ mit dem kleinen Zeitstrahl. Das Aufklappen gibt es dort schon (`dayx`).
- Die Aufgaben sind geteilt: die nächste steht meist über dem Zeitstrahl, die übrigen darunter.

**Vorschlag:**
- Ein Klick auf das Haus öffnet direkt das Vollbild. Beim Schließen kommt man zurück zur Startseite.
- Den kleinen Zeitstrahl direkt unter das Haus setzen und beim Klick an derselben Stelle aufklappen, mit gut sichtbarem Knopf zum Zuklappen.
- Alle Aufgaben zusammen darunter zeigen, die nächste zuerst.
- „Wie war die letzte Nacht?“ unter den Zeitstrahl verschieben. Das ergänzt Punkt 2, damit nichts zwischen Haus und Zeitstrahl steht.

**Zu klären:** Wo steht der laufende Timer? Er sollte ohne Scrollen sichtbar bleiben.
