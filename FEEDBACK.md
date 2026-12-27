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
