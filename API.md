# PlayDo mit anderen Programmen verbinden

Die aktive Variante nutzt Firebase Authentication und Firestore im kostenlosen Spark-Tarif. Sie braucht keine Cloud Function. Bei ausgeschöpftem Kontingent können Zugriffe vorübergehend ausfallen.

## Zugang erstellen

1. Melde dich auf [PlayDo](https://marcushillbrandhehe.github.io/planungstool/) an.
2. Öffne oben rechts dein Profil und klappe **API für andere Programme** auf.
3. Gib dem Programm einen Namen, wähle **Token erstellen** und kopiere den einmal sichtbaren Token. Speichere ihn im Programm als Geheimnis, zum Beispiel in der Umgebungsvariable `PLAYDO_TOKEN`. Halte ihn aus URLs, Protokollen und Git heraus.
4. Schließe das Profil. Jedes Programm sollte einen eigenen Zugang haben. Unter **Widerrufen** beendest du dessen Zugriff für alle deine Geräte. Noch wartende Aufträge dieses Zugangs werden verworfen. Bereits abgerufene Kopien liegen beim jeweiligen Programm.

Der Zugang umfasst Aufgaben und den Zeitstrahl mit Terminen. Schlafdaten, Handyzeiten, Grundstück und Kontoeinstellungen sind darin nicht enthalten. Der Zugriff auf Aufgaben erlaubt Anlegen, Abhaken und Wiederöffnen.

## Beispiel mit Node.js ab Version 20

Speichere [playdo-api.mjs](./playdo-api.mjs) neben deinem Skript. Verwende den Token ausschließlich in einem vertrauenswürdigen Programm.

```js
import { playdo } from './playdo-api.mjs';
const api = playdo(process.env.PLAYDO_TOKEN);
const stand = await api.stand();
console.log(stand.aktualisiert, Object.keys(stand.aufgaben).length);

const id = await api.senden({tu:'neu', titel:'Literatur lesen', dauer:25});
console.log('Auftrags-ID', id);
console.log(await api.antwort(id));
```

Eine Auftrags-ID bestätigt den Eingang. Bei `{wartet:true}` fragst du später mit derselben ID erneut nach. Eine fertige Antwort enthält `ok`, `text` und bei Erfolg die Aufgaben-ID `id`. Nutze diese Aufgaben-ID für `api.senden({tu:'erledigt',id:aufgabenId})` oder `api.senden({tu:'offen',id:aufgabenId})`. Für neue Aufgaben sind unter anderem `projekt`, `tag` und `frist` im Format JJJJ-MM-TT sowie `dauer` in Minuten möglich. Ohne Datum gilt der Tag der Verarbeitung.

PlayDo verarbeitet die Aufträge im geöffneten, sichtbaren Fenster, wenn das zugehörige Konto angemeldet ist und keine Eingabe oder kein Dialog die Verarbeitung blockiert. Bei einem Synchronisierungskonflikt wählst du zuerst in den Einstellungen einen Stand aus. Bei geschlossener App bleiben Aufträge in Firestore und der letzte veröffentlichte Stand bleibt lesbar.

Für Wiederholungen nach einem Verbindungsabbruch kannst du vorab eine ID mit `crypto.randomUUID().replaceAll('-','')` erzeugen und als zweites Argument an `senden` übergeben. Ein vorhandener Auftrag kann nicht überschrieben werden. Frage bei unklarem Ausgang die Antwort dieser ID ab. Fertige Antworten werden frühestens nach sieben Tagen beim Öffnen aufgeräumt. Vermeide häufiges Abfragen, denn jeder Abruf zählt zum Kontingent.

## Technische Hinweise

Jeder Zugang hat eine eigene anonyme Firebase-Identität. Der einmalige PlayDo-Token enthält die Konto-ID und das Firebase-Aktualisierungstoken dieser separaten Identität. In der Freigabeliste stehen nur die Identitäts-ID, der Programmname und das Erstellungsdatum. Das Modul tauscht das Aktualisierungstoken über die [Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth) gegen ein kurzlebiges ID-Token und sendet dieses im Authorization-Header an die [Firestore REST API](https://firebase.google.com/docs/firestore/use-rest-api). Die Regeln prüfen die Freigabe bei jedem Zugriff.

Die Web-App schreibt den Aufgabenstand und die Auftragsantwort zusammen mit der Kontoänderung in einer Firestore-Transaktion. Der Entwurf im Ordner `functions` gehört nicht zur Spark-Konfiguration und wird nicht verwendet.
