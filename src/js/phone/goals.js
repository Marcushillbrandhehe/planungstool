// Nächster Schritt: Nach sieben Tagen in Folge im jetzigen Plan schlägt das Tool den nächstkleineren vor. „Noch nicht“ zählt von vorn (S.scr.nx).
const smLess = () => SMPLANS[SMPLANS.indexOf(S.scr.plan) - 1] || 0;
function smRun() {
  const t = today(), p = S.scr.plan, nx = S.scr.nx || '', l = [];
  // heute darf noch fehlen, gestern auch, solange heute noch nicht eingetragen ist
  for (let i = 0; ; i++) { const k = addD(t, -i), e = scrE(k); if (!e && (!i || (i === 1 && !l.length && !scrE(t)))) continue; if (!e || e.p !== p || !scrOk(e) || k <= nx) break; l.push(e); }
  return l;
}
function smNext() {
  const v = smLess(), l = v ? smRun() : []; if (l.length < 7) return '';
  const a = smAvg(l);
  return '<div class="smnx"><div><h3>Seit ' + l.length + ' Tagen im Plan. Wie wäre es mit höchstens ' + dur(v).replace(/ /g, '&nbsp;') + '?</h3><p>In dieser Zeit lagst du im Schnitt bei ' + dur(a) + ' am Tag. ' + (a <= v ? 'Der kleinere Plan passt also schon jetzt.' : 'Es wären also ' + dur(a - v) + ' am Tag weniger.') + '</p></div><p class="smnb"><button type="button" class="btn pri" data-act="smless">Plan auf ' + dur(v) + ' senken</button><button type="button" class="btn ghost" data-act="smstay">Noch nicht</button></p></div>';
}
function smPlan(v, msg) {
  const o = [S.scr.plan, S.scr.nx]; if (!SMPLANS.includes(v) || v === o[0]) return;
  S.scr.plan = v; delete S.scr.nx; save(); render();
  toast(msg || 'Dein neuer Plan: höchstens ' + dur(v) + ' Social Media am Tag.', 'Rückgängig', () => { S.scr.plan = o[0]; if (o[1]) S.scr.nx = o[1]; save(); render(); });
}
function smStay() {
  const o = S.scr.nx; S.scr.nx = scrE(today()) ? today() : addD(today(), -1); save(); render(); g$('sm-head').focus({preventScroll: true});
  toast('Es bleibt bei ' + dur(S.scr.plan) + '. Nach sieben weiteren Tagen im Plan frage ich wieder.', 'Rückgängig', () => { if (o) S.scr.nx = o; else delete S.scr.nx; save(); render(); });
}
function smPlanBox() {
  const p = S.scr.plan, v = smLess(), n = Math.min(7, smRun().length), all = Object.values(S.scr.d), paid = all.reduce((s, e) => s + e.n, 0);
  return '<section class="card smplan"><div class="cbhead"><h2>Dein Plan</h2>' + whyBtn('w-screen') + '</div>' +
    '<label for="sm-plan">Tagesplan für Social Media'+(S.timePlans?.[today()]?' (Änderung ab morgen)':'')+'</label><select id="sm-plan">' + SMPLANS.map(m => '<option value="' + m + '"' + (m === p ? ' selected' : '') + '>' + dur(m) + '</option>').join('') + '</select>' +
    (v ? '<div class="smrun">' + (n ? '<span class="kdots" aria-hidden="true">' + [...Array(7)].map((_, i) => '<i class="' + (i < n ? 'on' : 'na') + '"></i>').join('') + '</span>' : '') + '<p class="small mute">' + (n >= 7 ? 'Oben steht ein Vorschlag für den nächsten Schritt.' : n ? n + (n === 1 ? ' Tag' : ' Tage in Folge') + ' im Plan. Nach sieben schlägt dir das Tool ' + dur(v) + ' vor.' : 'Nach sieben Tagen in Folge im Plan schlägt dir das Tool ' + dur(v) + ' vor.') + '</p></div>' : '<p class="small mute">Das ist der kleinste Plan.</p>') +
    '<details class="smhelp" data-ui="smr"' + (ui.smr ? ' open' : '') + '><summary class="disc">Regeln</summary><ul class="smrules"><li><b>+' + SMPAY + ' Taler</b> für jeden Tag bis zu deinem Plan</li><li><b>Über dem Plan</b> kommt ein Wildschwein und wühlt ein Loch in deinen Rasen. Zuschütten kostet ' + FIXP + ' Taler, so viel, wie ein Tag im Plan bringt. Mehr als vier Löcher gräbt es nicht, und was du gebaut hast, bleibt heil.</li><li>Zu jedem Tag gehören <b>zwei Screenshots</b>: die Seite von Instagram und die Seite von YouTube. Du kannst sie nacheinander hochladen. Hast du eine App gar nicht geöffnet, tippe auf „Nicht benutzt“.</li><li><b>Fehlt eine Seite</b>, zählt der Tag wie über dem Plan. Zeit hast du bis zum Ende des nächsten Tages.</li><li>Ein neuer Plan gilt für die Tage, die du danach einträgst.</li></ul></details>' +
    (paid ? '<p class="small mute">Bisher ' + paid + ' Taler durch deinen Plan.</p>' : '') + '</section>';
}
// Die drei größten Apps aus den Screenshots der letzten sieben Tage, im Schnitt pro Tag. Gespeichert sind sie nur auf diesem Gerät.
function smTop3() {
  const t = today(), ks = [...Array(7)].map((_, i) => addD(t, -i)).filter(k => scrE(k) && scrE(k).a), m = new Map();
  for (const k of ks) for (const [n, v] of scrE(k).a) { const q = smKey(n), o = m.get(q) || {n, v: 0}; o.v += v; m.set(q, o); }
  return {ks, l: [...m.values()].map(o => ({n: o.n, v: Math.round(o.v / ks.length), s: smSocial(o.n)})).filter(o => o.v > 0).sort((a, b) => b.v - a.v).slice(0, 3)};
}
function smAppBox() {
  const {ks, l} = smTop3(), n = ks.length, mix = l.some(o => o.s) && l.some(o => !o.s);
  return '<section class="chartbox smtop"><h3>Deine größten Zeitfresser</h3>' + (!l.length ? '<p class="mute">Lade beim Eintragen auch die Liste mit allen Apps hoch. Dann stehen hier die drei Apps, die dich am meisten Zeit kosten.</p>' :
    '<p class="lzsum">Am meisten Zeit kostet dich ' + esc(l[0].n) + (n > 1 ? ', im Schnitt ' : ', ') + dur(l[0].v) + ' am Tag.</p><ol class="appl">' + l.map((o, i) => '<li' + (o.s ? '' : ' class="nz"') + '><span class="n">' + esc(o.n) + (o.s ? '' : '<span class="vh">, zählt nicht als Social Media</span>') + '</span><b>' + dur(o.v) + '</b><span class="b" aria-hidden="true"><i style="width:' + Math.max(1, o.v / l[0].v * 100).toFixed(1) + '%;--i:' + i + '"></i></span></li>').join('') + '</ol>' +
    (mix ? '<div class="lg"><span><i style="background:var(--moon)"></i>zählt als Social Media</span><span><i class="lgn"></i>zählt nicht mit</span></div>' : '') +
    '<p class="mute small">' + (n === 1 ? 'Aus den Screenshots vom ' + dLabel(ks[0]) : 'Aus den Screenshots von ' + (n === 7 ? 'allen sieben Tagen.' : n + ' der letzten sieben Tage.')) + '</p>') + '</section>';
}
// Vergleich: Lernzeit am selben Tag und Schlaf in der Nacht danach, an Tagen im Plan und an Tagen darüber. Tage ohne Eintrag und
// Lernzeit an ganztägigen Terminen zählen nicht mit. Der Schlaf rechnet vom Einschlafen (sonst vom Zubettgehen) bis zur Aufstehzeit, die an dem Morgen galt.
const CMPD = 56, CMPN = 3;
function slMin(k) {
  const n = addD(k, 1), s = S.sleep[n]; if (!s || !calT(s.bed)) return null;
  const z = n < today() ? (S.days[n] || {}).z : null, m = ((tMin(z ? z.w : S.set.wake) - tMin(calT(s.asl) ? s.asl : s.bed)) % 1440 + 1440) % 1440; return m > 960 ? null : m;
}
function smCmp() {
  const t = today(), g = [{n: 0, l: [], s: []}, {n: 0, l: [], s: []}];
  for (let i = 1; i <= CMPD; i++) { const k = addD(t, -i), e = scrE(k); if (!e || e.x) continue; const q = g[scrOk(e) ? 0 : 1], s = slMin(k); q.n++; if (!calOff(k)) q.l.push(prodMins(S.days[k])); if (s != null) q.s.push(s); }
  return g;
}
function smCmpBox() {
  const [a, b] = smCmp(), on = f => a[f].length >= CMPN && b[f].length >= CMPN, L = on('l'), SL = on('s'), h = '<h3>Handy, Lernen und Schlaf</h3>';
  if (!L && !SL) return '<section class="chartbox smcmp">' + h + '<p class="mute">Sobald du je drei Tage im Plan und darüber eingetragen hast, siehst du hier, wie viel du an beiden gelernt und geschlafen hast. Bisher: ' + a.n + ' im Plan, ' + b.n + ' darüber.</p></section>';
  const d = f => avg(a[f]) - avg(b[f]), w = (v, up, dn, eq) => (v >= 5 ? dur(v) + ' ' + up : v <= -5 ? dur(-v) + ' ' + dn : eq), pt = [];
  if (L) pt.push(w(d('l'), 'mehr gelernt', 'weniger gelernt', 'ungefähr gleich viel gelernt')); if (SL) pt.push(w(d('s'), 'länger geschlafen', 'kürzer geschlafen', 'ungefähr gleich lang geschlafen'));
  const grp = (t, f) => { const v = [avg(a[f]), avg(b[f])], mx = Math.max(...v, 1); return '<div class="cmpg"><h4>' + t + '</h4>' + v.map((x, i) => '<p class="cmpr' + (i ? ' ueb' : '') + '"><span>' + (i ? 'über dem Plan' : 'im Plan') + '</span><i aria-hidden="true"><em style="width:' + (x ? Math.max(1, x / mx * 100) : 0).toFixed(1) + '%;--i:' + i + '"></em></i><b>' + dur(x) + '</b></p>').join('') + '</div>'; };
  return '<section class="chartbox smcmp">' + h + '<p class="lzsum">An Tagen im Plan hast du im Schnitt ' + pt.join(' und ') + '.</p><div class="cmps">' + (L ? grp('Gelernt am selben Tag', 'l') : '') + (SL ? grp('Geschlafen in der Nacht danach', 's') : '') + '</div>' +
    '<p class="mute small">' + a.n + ' Tage im Plan und ' + b.n + ' darüber aus den letzten acht Wochen. ' + (SL ? 'Der Schlaf endet hier mit deiner Aufstehzeit um ' + S.set.wake + '.' : 'Für den Schlaf fehlen noch Einträge im Schlafprotokoll.') + ' Das ist ein Zusammenhang, noch keine Ursache.</p></section>';
}
// Wenn-dann-Plan fürs Handy (S.scr.wd): Was tue ich stattdessen, wenn ich nach dem Handy greifen will? Er steht während der Einheit unter dem Timer.
const WHW = ['ich beim Lernen nach dem Handy greifen will', 'eine Nachricht aufleuchtet', 'mir beim Lernen langweilig wird'], WHD = ['das Handy in einen anderen Raum legen', 'ein Glas Wasser holen', 'erst die Einheit zu Ende machen', 'kurz aufstehen und strecken', 'den Gedanken auf einen Zettel schreiben'];
function normWd(o) { const f = v => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 120) : ''), d = o && typeof o === 'object' ? f(o.d) : ''; return d ? {w: f(o.w) || WHW[0], d} : null; }
const whLine = () => (S.scr.wd ? '<p class="whq whl"><span class="kic">' + kIcon('phone') + '</span><span>' + whText(S.scr.wd) + '</span></p>' : '');
const whText = q => '<b>Wenn</b> ' + esc(q.w) + ', <b>dann</b> ' + esc(q.d);
function smWhBox() {
  const q = S.scr.wd;
  return '<section class="card smwh"><div class="cbhead"><h2>Wenn-dann-Plan</h2>' + whyBtn('w-phplan') + '</div>' + (q ? '<p class="whq">' + whText(q) + '</p><p class="small mute">Er steht während deiner Lerneinheiten unter dem Timer.</p><p><button type="button" class="link" data-act="whopen" id="wh-go">Ändern</button></p>'
    : '<p>Leg vorher fest, was du stattdessen tust, wenn du nach dem Handy greifen willst.</p><p><button type="button" class="btn" data-act="whopen" id="wh-go">Plan festlegen</button></p>') + '</section>';
}
function whOpen() {
  const q = S.scr.wd || {w: WHW[0], d: ''}, ch = (f, l) => '<div class="whc" role="group" aria-label="Vorschläge">' + l.map((x, i) => '<button type="button" class="whb" data-act="whset" data-f="' + f + '" data-i="' + i + '">' + x + '</button>').join('') + '</div>';
  ui.smBack = '#wh-go';
  dlg('<div class="qtop"><h2 id="dlg-h">Wenn-dann-Plan fürs Handy</h2>' + qxBtn + '</div><form id="whf" class="qform" novalidate><div><label for="wh-w">Wenn</label><input id="wh-w" maxlength="120" autocomplete="off" value="' + esc(q.w) + '" placeholder="' + WHW[0] + '">' + ch('w', WHW) + '</div>' +
    '<div><label for="wh-d">dann</label><input id="wh-d" maxlength="120" autocomplete="off" value="' + esc(q.d) + '" placeholder="z. B. ein Glas Wasser holen" aria-describedby="wh-err">' + ch('d', WHD) + '</div><p class="qhint" id="wh-err" role="alert"></p>' +
    '<p class="smacts"><button type="submit" class="btn pri">Speichern</button>' + (S.scr.wd ? '<button type="button" class="btn ghost" data-act="whdel">Plan löschen</button>' : '') + '</p></form>');
  g$('dlg').classList.add('smdlg'); whSync(); g$('wh-d').focus({preventScroll: true});
}
// Vorschläge antippen: Der gewählte bleibt markiert, tippen kannst du auch selbst
function whSync() { document.querySelectorAll('.whb').forEach(b => b.setAttribute('aria-pressed', String(g$('wh-' + b.dataset.f).value.trim() === b.textContent))); if (g$('wh-d').value.trim()) g$('wh-err').textContent = ''; }
function whPick(b) { g$('wh-' + b.dataset.f).value = (b.dataset.f === 'w' ? WHW : WHD)[+b.dataset.i]; whSync(); }
function whSet(o, msg) {
  const was = S.scr.wd; if (o) S.scr.wd = o; else delete S.scr.wd; save(); render(); closeDlg();
  toast(msg, 'Rückgängig', () => { if (was) S.scr.wd = was; else delete S.scr.wd; save(); render(); });
}
function whSubmit() {
  const o = normWd({w: g$('wh-w').value, d: g$('wh-d').value}); if (!o) { g$('wh-err').textContent = 'Schreib auf, was du stattdessen tust.'; g$('wh-d').focus(); return; }
  whSet(o, 'Dein Wenn-dann-Plan steht. Du siehst ihn während deiner Lerneinheiten.');
}
