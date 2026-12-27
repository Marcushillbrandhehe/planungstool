// PlayDo Spark client for modern browsers and Node.js 20+.
// Public Firebase web configuration, identical to the PlayDo web app.
const webKey = 'AIzaSyBJA7O6f0V-Lqx-ynFOO12iG_nxP7Df_5k';
const base = 'projects/planungstool-nachbarn/databases/(default)/documents';
const rest = 'https://firestore.googleapis.com/v1/' + base;

export function playdo(token) {
  const match = /^pd1\.([a-zA-Z0-9_-]{1,128})\.(\S+)$/.exec(String(token || '').trim());
  if (!match) throw Error('Ungültiger PlayDo-Token.');
  const user = '/users/' + match[1];
  let refresh = match[2], access, client, expires = 0, pending;
  async function login() {
    const response = await fetch('https://securetoken.googleapis.com/v1/token?key=' + webKey, {
      method: 'POST', body: new URLSearchParams({grant_type:'refresh_token', refresh_token:refresh}),
      cache: 'no-store', redirect:'error'
    });
    if (!response.ok) throw Error('PlayDo-Anmeldung fehlgeschlagen (' + response.status + ').');
    const data = await response.json();
    if (!data.id_token || !data.user_id) throw Error('Ungültige Firebase-Antwort.');
    access = data.id_token;
    client = data.user_id;
    refresh = data.refresh_token || refresh;
    expires = Date.now() + (Number(data.expires_in) - 90) * 1000;
  }
  async function auth() {
    if (access && Date.now() < expires) return;
    if (!pending) pending = login().finally(()=>{pending=null;});
    await pending;
  }
  async function request(path, body) {
    await auth();
    const response = await fetch(rest + path, {
      method: body ? 'POST' : 'GET', cache:'no-store', redirect:'error',
      headers: {Authorization:'Bearer ' + access, 'Content-Type':'application/json'},
      body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
      const error = Error(response.status===403 ? 'Kein Zugriff. Prüfe den Token in PlayDo.' : 'Firestore-Fehler ' + response.status);
      error.status=response.status; throw error;
    }
    return response.json();
  }
  function jobPath(id) {
    if (!/^[a-f0-9]{32}$/.test(id)) throw Error('Die Auftrags-ID muss aus 32 kleinen Hex-Zeichen bestehen.');
    return user + '/apiJobs/' + id;
  }
  return {
    async stand() {
      const {fields} = await request(user + '/api/stand');
      return {...JSON.parse(fields.data.stringValue), aktualisiert:fields.updatedAt.timestampValue};
    },
    async senden(auftrag, id=crypto.randomUUID().replaceAll('-','')) {
      const path=jobPath(id), payload=JSON.stringify(auftrag);
      if (!['neu','erledigt','offen'].includes(auftrag?.tu) || new TextEncoder().encode(payload).length>12000)
        throw Error('Ungültiger oder zu großer Auftrag.');
      await auth();
      const write={
        update:{name:base+path,fields:{client:{stringValue:client},payload:{stringValue:payload}}},
        currentDocument:{exists:false},
        updateTransforms:[{fieldPath:'queuedAt',setToServerValue:'REQUEST_TIME'}]
      };
      await request(':commit',{writes:[write]});
      return id;
    },
    async antwort(id) {
      const {fields}=await request(jobPath(id));
      return fields.result ? JSON.parse(fields.result.stringValue) : {wartet:true};
    }
  };
}
