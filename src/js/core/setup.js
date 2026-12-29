try { const fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap'; document.head.appendChild(fl); } catch (e) {}
const KEY = 'planungstool-v1';
const DEF = {wins:[{s:'09:00', e:'12:00'}, {s:'14:00', e:'16:00'}], wake:'07:00', bed:'23:30', unit:20, buffer:15, extra:30, demo:null};
const MAXWIN = 5;
const REASONS = [
  {id:'zeit', t:'Ich habe noch genug Zeit.', q:'Zähl die Arbeitstage bis zur Frist. Wirkt eine Frist weit weg, gehört sie gefühlt zur Zukunft, und genau dann fangen wir nicht an. Was wäre ein Meilenstein bis Freitag?'},
  {id:'druck', t:'Unter Druck arbeite ich besser.', q:'War es beim letzten Mal wirklich besser oder vor allem stressig? Gute Ergebnisse unter Druck bestätigen die Strategie, ihre Kosten übersieht man leicht.'},
  {id:'lw', t:'Die Aufgabe ist gerade langweilig.', q:'Langweilige Aufgaben werden besonders oft verschoben. Wofür brauchst du das Ergebnis? Schreib es auf und mach nur den kleinsten ersten Schritt.'},
  {id:'energie', t:'Morgen habe ich mehr Energie.', q:'Genau hier liegt der Denkfehler: Der Aufwand von morgen wirkt kleiner, als er sein wird, die Belohnung aber kaum. 20 Minuten jetzt sind meist leichter, als es sich anfühlt.'},
  {id:'viel', t:'Die Aufgabe überfordert mich gerade.', q:'Dann ist sie noch zu groß, nicht du zu klein. Such dir nur den nächsten kleinen Schritt, der Rest darf warten.', g:1},
  {id:'angst', t:'Ich bin unsicher, ob ich es gut genug mache.', q:'Das kennen viele. Eine schlechte erste Fassung lässt sich verbessern, eine leere nicht.', g:1},
  {id:'grund', t:'Es gibt einen echten Grund (Termin, Krankheit, andere Priorität).', q:'Echte Gründe sind keine Prokrastination. Wichtig ist nur ein neuer, konkreter Startpunkt.'}
];
const DAYS = ['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const MONTHS = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WD = ['So','Mo','Di','Mi','Do','Fr','Sa'];

const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pYmd = s => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
const addD = (s, n) => { const d = pYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const tMin = t => { if (!t) return null; const a = String(t).split(':').map(Number); return a[0] * 60 + (a[1] || 0); };
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dLabel = s => { const d = pYmd(s); return WD[d.getDay()] + ', ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; };
const uid = () => Math.random().toString(36).slice(2, 9);
const dur = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' Std' + (r ? ' ' + r + ' Min' : '') : r + ' Min'; };
const sign = m => (m > 0 ? '+' : m < 0 ? '-' : '') + Math.abs(m) + ' Min';
const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
const okT = x => typeof x === 'string' && /^\d\d:\d\d/.test(x);
function normSet(set) {
  set = set || {};
  const s = Object.assign({}, DEF, set);
  // Alte Detailansichten einmalig im neuen Raster öffnen, danach die Wahl merken.
  if (typeof set.flexible!=='boolean') { delete s.dayx; s.flexible=!!s.unplanned; }
  let w = Array.isArray(set.wins) ? set.wins : [];
  if (!w.length && set.win1s) w = [{s: set.win1s, e: set.win1e}, {s: set.win2s, e: set.win2e}];
  w = w.filter(x => x && okT(x.s) && okT(x.e)).slice(0, MAXWIN).map(x => ({s: x.s.slice(0, 5), e: x.e.slice(0, 5)}));
  s.wins = s.unplanned ? [] : w.length ? w : DEF.wins.map(x => ({s: x.s, e: x.e}));
  for (const k of ['win1s', 'win1e', 'win2s', 'win2e']) delete s[k];
  normTon(s);
  return s;
}

let S = null;
let view = 'heute';
let mem = null;
let undo = null;
let toastTimer = null;
let lastKey = '';
let dlNs = null;
const ui = {dk: '', q: null, qt: '', qNew: '', qBack: '', tq: '', trAll: false, calD: '', calM: '', calEd: '', calFresh: false, dq: null, wq: null, whyBack: '', kpi: false, done: false, later: false, rv: 'aufg', lz: 'tag', focusOff: false, sleepLater: '', clog: false, chron: false, hv: 'mine', nbCode: '', nbIn: '', night: false};
