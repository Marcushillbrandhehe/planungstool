# PlayDo mit anderen Programmen verbinden

Die Schnittstelle nutzt Firebase Authentication und Firestore im Spark-Tarif. Eine Cloud Function wird nicht benötigt. Bei ausgeschöpftem Kontingent können Zugriffe vorübergehend ausfallen.

## Zugang erstellen

1. Melde dich auf [PlayDo](https://marcushillbrandhehe.github.io/planungstool/) an.
2. Öffne dein Profil und klappe **API für andere Programme** auf.
3. Gib dem Programm einen Namen, wähle **Token erstellen** und kopiere den einmal sichtbaren Token. Speichere ihn als Geheimnis, etwa in der Umgebungsvariable `PLAYDO_TOKEN`. Halte ihn aus URLs, Protokollen und Git heraus.
4. Verwende für jedes Programm einen eigenen Token. Mit **Widerrufen** beendest du dessen Zugriff für alle deine Geräte. Bereits gespeicherte Änderungen und zuvor abgerufene Kopien bleiben bestehen.

Verbinde nur vertrauenswürdige Programme. Der Zugang umfasst Aufgaben, Termine und den Zeitstrahl. Er erlaubt auch das Löschen von Aufgaben. Schlafprotokoll, Handyzeiten, Freundschaften und Grundstück sind darüber nicht abrufbar.

## Beispiel mit Node.js ab Version 20

Speichere die aktuelle [playdo-api.mjs](./playdo-api.mjs) neben deinem Skript. Falls du schon eine ältere Version hast, ersetze sie. Dein Token bleibt gültig.

```js
import { playdo } from './playdo-api.mjs';
const api = playdo(process.env.PLAYDO_TOKEN);
const stand = await api.stand();
console.log(stand.aktualisiert, Object.keys(stand.aufgaben).length);

const auftrag = await api.senden({tu:'neu', titel:'Literatur lesen', dauer:25});
const antwort = await api.antwort(auftrag);
if (!antwort.ok) throw Error(antwort.text);
const id = antwort.id;
await api.senden({tu:'aendern', id, titel:'Kapitel 2 lesen', dauer:40});
await api.senden({tu:'erledigt', id});
await api.senden({tu:'offen', id});

const tag = Object.keys(stand.zeitstrahl)[1];
await api.senden({tu:'termin', tag, titel:'Sprechstunde', von:'10:00', bis:'10:30'});
```

## Befehle

| Wert für `tu` | Angaben |
| --- | --- |
| `neu` | `titel` ist erforderlich. Optional sind `projekt`, `tag`, `frist`, `dauer` in Minuten (5–600), `fenster` ab 1, `start`, `langeweile` (0–7), `wiederholen`, `wenn`, `dann` und `schritte` als Liste mit bis zu 15 Texten. |
| `aendern` | `id` und mindestens ein Feld aus `titel`, `projekt`, `tag`, `frist`, `dauer`, `fenster`, `start`, `langeweile`. Mit `fenster:null` löst du die Zuordnung. Mit einer leeren Zeichenfolge entfernst du Startzeit, Projekt oder Frist. |
| `erledigt`, `offen` | `id` der Aufgabe. |
| `loeschen` | `id` der Aufgabe. Beispiel `await api.senden({tu:'loeschen',id})`. Die API bietet kein Rückgängig. |
| `termin` | `tag`, `titel` und optional `von` und `bis`. Ohne beide Uhrzeiten blockiert der Termin den ganzen Tag. |

Daten haben das Format JJJJ-MM-TT, Uhrzeiten das Format HH:MM. Für Aufgaben mit laufendem Timer beendest du zuerst die Einheit. Die verfügbaren Fenster findest du in `stand.zeitstrahl[tag].fenster`. Wiederholungen heißen `taeglich`, `werktags`, `woechentlich`, `zweiwoechentlich` oder `monatlich`.

## Bei geschlossener App

Das Modul prüft die Eingabe und speichert den geänderten API-Stand und die Auftragsantwort zusammen in Firestore. Andere verbundene Programme sehen Änderungen sofort über `api.stand()` in `aufgaben` und `termine`. Dazu braucht das aufrufende Programm eine Internetverbindung. Es läuft kein Hintergrunddienst auf dem Server.

PlayDo gleicht die Änderungen beim nächsten Öffnen des angemeldeten Kontos mit dem privaten Plan ab. Dabei berechnet die App Zeitfenster, Serien, Folgeaufgaben und Belohnungen. Bis dahin können neu geplante Aufgaben im Zeitstrahl unter `ohne_platz` stehen. Der 14-Tage-Zeitraum stammt vom letzten Abgleich. Bei parallelen Änderungen, etwa einem inzwischen gestarteten Timer, kann die App einen Auftrag beim Abgleich ablehnen. Prüfe bei Bedarf das endgültige Ergebnis mit `api.antwort(auftrag)`. Bei Konflikten zwischen Geräten wählst du in den Einstellungen einen Stand.

Für Wiederholungen nach einem Verbindungsabbruch kannst du vorab eine Auftrags-ID mit `crypto.randomUUID().replaceAll('-','')` erzeugen und als zweites Argument an `senden` übergeben. Ein vorhandener Auftrag kann nicht überschrieben werden. Frage bei unklarem Ausgang die Antwort dieser ID ab. Ältere Module können `{wartet:true}` liefern. Fertige Antworten werden frühestens nach sieben Tagen beim Öffnen aufgeräumt. Jeder Abruf zählt zum Kontingent.

## Technische Hinweise

Jeder Zugang hat eine eigene anonyme Firebase-Identität. Der einmalige PlayDo-Token enthält die Konto-ID und das Firebase-Aktualisierungstoken dieser separaten Identität. In der Freigabeliste stehen nur die Identitäts-ID, der Programmname und das Erstellungsdatum. Das Modul tauscht das Aktualisierungstoken über die [Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth) gegen ein kurzlebiges ID-Token und sendet dieses im Authorization-Header an die [Firestore REST API](https://firebase.google.com/docs/firestore/use-rest-api). Die [Firestore-Regeln](./firestore.rules) prüfen die Freigabe bei jedem Zugriff.
