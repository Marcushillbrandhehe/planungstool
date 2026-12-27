const {createHash, randomUUID} = require('node:crypto');
const {initializeApp} = require('firebase-admin/app');
const {FieldValue, getFirestore} = require('firebase-admin/firestore');
const {onRequest} = require('firebase-functions/v2/https');

initializeApp();
const db = getFirestore();
const api = onRequest({region: 'europe-west1', cors: true, maxInstances: 10}, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ok: false, error: 'method_not_allowed'});
  const auth = String(req.get('authorization') || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!/^pd_[a-f0-9]{64}$/.test(token)) return res.status(401).json({ok: false, error: 'invalid_token'});
  if (!req.body || typeof req.body !== 'object' || Buffer.byteLength(JSON.stringify(req.body), 'utf8') > 20000) return res.status(413).json({ok: false, error: 'body_too_large'});
  try {
    const hash = createHash('sha256').update(token).digest('hex');
    const found = await db.collectionGroup('apiTokens').where('hash', '==', hash).limit(2).get();
    if (found.size !== 1) return res.status(401).json({ok: false, error: 'invalid_token'});
    const tokenDoc = found.docs[0], userRef = tokenDoc.ref.parent.parent;
    if (!userRef) return res.status(401).json({ok: false, error: 'invalid_token'});
    const stateRef = userRef.collection('playdo').doc('state');
    const result = await db.runTransaction(async tx => {
      const snap = await tx.get(stateRef);
      if (!snap.exists || typeof snap.data().state !== 'string') throw new Error('state_not_found');
      const state = JSON.parse(snap.data().state);
      if (!state || !Array.isArray(state.tasks)) throw new Error('invalid_state');
      const body = req.body, today = new Date().toISOString().slice(0, 10), time = new Date().toISOString().slice(11, 16);
      if (body.tu === 'read') {
        return {ok: true, tasks: state.tasks.filter(x => x && typeof x.id === 'string').map(x => ({id:x.id,titel:x.title||'',projekt:x.proj||'',tag:x.plan||'',frist:x.dl||'',dauer:x.dur||null,erledigt:!!x.done,erledigt_am:x.doneAt||null}))};
      }
      if (body.tu === 'neu') {
        const title = typeof body.titel === 'string' ? body.titel.trim().slice(0, 200) : '';
        const date = body.tag || today;
        if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('invalid_task');
        if (body.frist && !/^\d{4}-\d{2}-\d{2}$/.test(body.frist)) throw new Error('invalid_deadline');
        const old = body.idempotency_key && state.tasks.find(x => x && x.api === String(body.idempotency_key).slice(0, 60));
        if (old) return {ok:true,id:old.id,text:'Aufgabe war bereits eingetragen.'};
        const task = {id:randomUUID(),title,proj:typeof body.projekt==='string'?body.projekt.trim().slice(0,80):'',dl:body.frist||'',bor:Number.isInteger(body.langeweile)?Math.max(0,Math.min(7,body.langeweile)):3,when:'',then:'',why:'',steps:[],pp:0,ppLog:[],plan:date,done:false,doneAt:null,created:today};
        if (Number.isInteger(body.dauer) && body.dauer>=5 && body.dauer<=600) task.dur=body.dauer;
        if (body.idempotency_key) task.api=String(body.idempotency_key).slice(0,60);
        state.tasks.push(task);
        tx.update(stateRef,{state:JSON.stringify(state),updatedAt:FieldValue.serverTimestamp(),v:1});
        return {ok:true,id:task.id,text:'Aufgabe eingetragen.'};
      }
      if (body.tu === 'erledigt' || body.tu === 'offen') {
        const task=state.tasks.find(x=>x && (x.id===body.id || x.api===body.id));
        if(!task) throw new Error('task_not_found');
        if(body.tu==='erledigt' && !task.done) {
          task.done=true; task.doneAt=today; task.doneT=time; task.doneTs=Date.now();
          if(!task.paid) { const reward=(task.dur?Math.max(5,Math.round(task.dur/2)):10)+(task.dl&&today<=task.dl?5:0); task.paid=reward; state.coins=(Number(state.coins)||0)+reward; state.coinLog=Array.isArray(state.coinLog)?state.coinLog:[]; state.coinLog.unshift({d:today,t:time,n:reward,w:String(task.title||'').slice(0,200)}); state.coinLog=state.coinLog.slice(0,40); }
        } else if(body.tu==='offen') { task.done=false; task.doneAt=null; task.doneT=''; task.doneTs=0; if(task.paid){ state.coins=Math.max(0,(Number(state.coins)||0)-task.paid); task.paid=0; } }
        tx.update(stateRef,{state:JSON.stringify(state),updatedAt:FieldValue.serverTimestamp(),v:1});
        return {ok:true,id:task.id,text:body.tu==='erledigt'?'Aufgabe erledigt.':'Aufgabe wieder geöffnet.'};
      }
      throw new Error('invalid_action');
    });
    tokenDoc.ref.update({lastUsedAt: FieldValue.serverTimestamp()}).catch(()=>{});
    return res.status(200).json(result);
  } catch (e) {
    const code = e.message === 'task_not_found' ? 404 : ['invalid_task','invalid_deadline','invalid_action','invalid_state','state_not_found'].includes(e.message) ? 400 : 500;
    return res.status(code).json({ok:false,error:e.message || 'internal_error'});
  }
});

exports.playdoApi = api;
