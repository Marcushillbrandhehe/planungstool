// Bildschirmzeit aus einem Screenshot oder kopiertem Text übernehmen (v22, 2026-12-21). Ohne eigene App:
// Das Bild wird im Browser mit Tesseract.js gelesen und nirgends hochgeladen. Nur die Texterkennung selbst kommt beim
// ersten Mal von jsDelivr (danach aus dem Zwischenspeicher). In der Claude-Ansicht geht das nicht, dort bleibt das Einfügen.
const OCR_JS = 'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js';
const SM_KNOWN = ['instagram', 'tiktok', 'snapchat', 'facebook', 'youtube', 'twitter', 'reddit', 'pinterest', 'bereal', 'threads', 'twitch', 'tumblr', 'bluesky', 'jodel', 'linkedin', 'mastodon', '9gag', 'lemon8'];
const SM_TOT = /\b(bildschirmzeit|nutzungszeit|gesamt|insgesamt|total|screen ?time)\b|^(heute|gestern|today|yesterday)$/i;
const SM_IGN = /^(sonstige|andere|others?|apps?|alle apps|details?|mehr)$|\b(durchschnitt\w*|tagesdurchschnitt|average|meistgenutzt\w*|ziele?|limits?|app-?timer|entsperr\w*|benachrichtigung\w*|unlocks?|notifications?|woche|wochen\w*|week|fokus\w*|pause)\b/i;
const SM_DAY = /^(mo|di|mi|do|fr|sa|so)(\.,?|,)(\s|$)|^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|\d{1,2}\.\s?(jan|feb|m[äa]r|mrz|apr|mai|may|jun|jul|aug|sep|okt|oct|nov|dez|dec)|\d{1,2}\.\d{1,2}\./i;
const IMGI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>';
function smKey(n) { return String(n).toLowerCase().replace(/[^a-z0-9äöüß+&]+/g, ' ').trim().slice(0, 40); }
const SM_APPS = ['Instagram', 'TikTok', 'Snapchat', 'Facebook', 'YouTube', 'Twitter', 'Reddit', 'Pinterest', 'BeReal', 'Threads', 'Twitch', 'Tumblr', 'Bluesky', 'Jodel', 'LinkedIn', 'Mastodon', 'Lemon8', 'WhatsApp', 'Telegram', 'Signal', 'Discord', 'Messenger', 'Chrome', 'Google', 'Gmail', 'Outlook', 'Spotify', 'Netflix', 'Kamera', 'Galerie', 'Einstellungen', 'Kalender', 'Notizen', 'Samsung Internet', 'Prime Video', 'Duolingo', 'Amazon', 'Teams', 'Zoom', 'ChatGPT'];
// höchstens ein Buchstabe anders, zu viel oder zu wenig?
function smNear(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}
function smCanon(n) { const k = smKey(n); if (k.length < 5) return n; const hit = SM_APPS.find(a => smNear(smKey(a), k)); return hit || n; }
function smSocial(n) { const k = smKey(n), o = S.scr.apps[k]; return typeof o === 'boolean' ? o : k === 'x' || SM_KNOWN.some(w => k.includes(w)); }
// Zeiten wie „1 Std. 4 Min.“, „48 Min.“, „1 h 4 m“ oder „45 Sek.“. O und l in Zahlen liest die Texterkennung manchmal statt 0 und 1.
function smTime(line) {
  const re = /(?<![a-zäöüß0-9])([0-9OoIl|]{1,3})\s?(stunden?|std|hrs?|h|minuten?|min|m|sekunden?|sek|s)(?![a-zäöü])\.?/gi;
  let h = 0, m = 0, sec = 0, at = -1, x;
  while ((x = re.exec(line))) {
    const u = x[2].toLowerCase(), r = x[1];
    if (!/\d/.test(r) && !(r.length === 1 && /^(std|stunden?|min|minuten?)$/.test(u))) continue;
    let v = +r.replace(/[Oo]/g, '0').replace(/[Il|]/g, '1');
    if (!isFinite(v)) continue;
    // „< 1 Min.“ oder „weniger als 1 Minute“ zählt als 0
    const pre = /([<‹«]|\bweniger als|\bunter)\s*$/i.exec(line.slice(0, x.index));
    if (pre) v = 0;
    if (at < 0) at = pre ? pre.index : x.index;
    if (u[0] === 'h' || u.startsWith('st')) h += v; else if (u[0] === 'm') m += v; else sec += v;
  }
  return at < 0 ? null : {m: h * 60 + m + Math.round(sec / 60), at};
}
function smParse(txt) {
  const L = String(txt || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 400);
  const clean = v => v.replace(/[^A-Za-zÄÖÜäöüß0-9 .&+'!:-]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(?:\S{1,2} )+(?=\S{2})/, '').replace(/[\s.:,!-]+$/, '').trim();
  const isName = v => (/[A-Za-zÄÖÜäöüß]{2}/.test(v) || /^x$/i.test(v)) && v.length <= 40 && !SM_IGN.test(v) && !SM_TOT.test(v) && !SM_DAY.test(v);
  const it = L.map(l => { const t = smTime(l), c = clean(t ? l.slice(0, t.at) : l);
    const kind = !t ? (isName(c) ? 'name' : SM_TOT.test(c) || SM_DAY.test(c) ? 'label' : SM_IGN.test(c) ? 'ign' : 'other') : isName(c) ? 'both' : SM_IGN.test(c) && c ? 'skip' : 'time';
    return {kind, n: c, m: t ? t.m : 0}; });
  const apps = [], seen = {}; let total = null, zip = false;
  const tot = m => { if (total == null) total = m; };
  const add = (n0, m) => { const n = smCanon(n0), k = smKey(n); if (!k || m > 1440) return; if (k in seen) apps[seen[k]].m = Math.max(apps[seen[k]].m, m); else { seen[k] = apps.length; apps.push({n, m}); } };
  for (let i = 0; i < it.length;) {
    const c = it[i];
    if (c.kind === 'both') { add(c.n, c.m); i++; continue; }
    if (c.kind === 'time') { tot(c.m); i++; continue; }
    if (c.kind === 'label') { if (it[i + 1] && it[i + 1].kind === 'time') { tot(it[i + 1].m); i += 2; } else i++; continue; }
    // „Tagesdurchschnitt“ oder „Benachrichtigungen“ mit der Zahl darunter gehört zu keiner App
    if (c.kind === 'ign') { i += it[i + 1] && it[i + 1].kind === 'time' ? 2 : 1; continue; }
    if (c.kind !== 'name') { i++; continue; }
    let j = i; while (j < it.length && it[j].kind === 'name') j++;
    let k = j; while (k < it.length && it[k].kind === 'time') k++;
    const nn = j - i, nt = k - j;
    // Namen und Zeiten in zwei Spalten: erst alle Namen, dann alle Zeiten
    if (nn >= 2 && (nt === nn || nt === nn + 1)) {
      const off = nt - nn; if (off) tot(it[j].m);
      for (let q = 0; q < nn; q++) add(it[i + q].n, it[j + off + q].m);
      zip = true; i = k; continue;
    }
    // sonst steht die Zeit unter dem Namen
    if (nt >= 1) { add(it[j - 1].n, it[j].m); i = j + 1; continue; }
    i = j;
  }
  return {apps: apps.slice(0, 40), total, zip};
}
// Welchen Tag zeigt der Screenshot? „Heute“, „Gestern“ oder ein Datum wie „14. Dez.“ oder „14.12.“
function smDayOf(txt) {
  const t = String(txt || ''), now = nowDate(), ct = ymd(now), MO = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dez'];
  let d = null, x = t.match(/(?<!\d)(\d{1,2})\.\s?(jan|feb|m[äa]r|mrz|apr|mai|may|jun|jul|aug|sep|okt|oct|nov|dez|dec)/i);
  if (x) { const mi = MO.indexOf(x[2].toLowerCase().replace('ä', 'a').replace('mrz', 'mar').replace('may', 'mai').replace('oct', 'okt').replace('dec', 'dez')); if (mi >= 0) d = [+x[1], mi]; }
  else if ((x = t.match(/(?<![\d.])(\d{1,2})\.(\d{1,2})\.(?!\d)/))) d = [+x[1], +x[2] - 1];
  if (d && d[0] >= 1 && d[0] <= 31 && d[1] >= 0 && d[1] <= 11) return ymd(new Date(d[1] > now.getMonth() ? now.getFullYear() - 1 : now.getFullYear(), d[1], d[0]));
  const hz = /\b(heute|today)\b/i.test(t), gz = /\b(gestern|yesterday)\b/i.test(t);
  return hz && !gz ? ct : gz && !hz ? addD(ct, -1) : null;
}
const smLab = k => k === today() ? 'heute (' + dLabel(k) + ')' : k === addD(today(), -1) ? 'gestern (' + dLabel(k) + ')' : 'den ' + dLabel(k);
// Welcher Tag ist gemeint? Passen die gelesenen Bilder nur zu einem anderen offenen Tag, springt die Auswahl dorthin. Beim Eintragen von Hand
// entscheidet die Liste, und passt sie zu keinem offenen Tag, steht da, warum nicht
const smDot = s => (/\.$/.test(s) ? s : s + '.');
function smDayFit(r, ds) {
  r.dnote = ''; r.dwarn = ''; if (ui.smEv) return;
  const days = scrDays(), hand = smByHand(), l = !hand && ds && ds.length ? ds : r.ld ? [r.ld] : [], d = l.includes(ui.smDay) ? '' : days.find(x => l.includes(x));
  if (d) { ui.smDay = d; const sel = g$('sm-day'); if (sel) sel.value = d; r.dnote = 'Den Tag habe ich aus dem Screenshot übernommen: ' + smLab(d) + '.'; }
  const sh = r.ld; if (!hand || !sh || days.includes(sh)) return;
  const t = today(), e = scrE(sh);
  r.dwarn = sh > t ? 'Der Screenshot zeigt schon den ' + dLabel(sh) + ' Nimm in Digitales Wohlbefinden den Tag davor.'
    : sh === t && !afterShut() ? 'Der Screenshot zeigt heute. Den heutigen Tag kannst du erst ab ' + hm(shutdown()) + ' eintragen, weil bis dahin noch Zeit dazukommt.'
    : e && e.x ? 'Der Screenshot zeigt den ' + dLabel(sh) + ' Dafür ist die Zeit zum Eintragen vorbei, der Tag zählt schon wie über dem Plan.'
    : e ? 'Für ' + smLab(sh) + ' gibt es schon einen Eintrag.'
    : 'Der Screenshot zeigt den ' + dLabel(sh) + ' So weit zurück kannst du nichts mehr eintragen, nur gestern und heute ab ' + hm(shutdown()) + '.';
}
// Zeigt die Liste beim Eintragen von Hand einen anderen Tag, kommen ihre Minuten erst nach „Trotzdem übernehmen“ in die Felder
const smHeld = r => !!r.dwarn && !r.ok;
const smSum = r => r.apps.filter(a => smSocial(a.n)).reduce((a, b) => a + b.m, 0);
function smPut() {
  const r = ui.smImp, m = g$('sm-min'), t = g$('sm-tot'); if (!r || !m || !smReady() || smHeld(r) || (smByHand() && !r.apps.length)) return;
  const s = smSum(r), v = r.on ? r.total : null; m.value = String(s); t.value = v != null && v >= s ? String(v) : ''; g$('sm-err').textContent = '';
}
// anderer Tag gewählt: Seiten und Minuten dieses Tages zeigen. Von Hand Getipptes bleibt stehen, dann steht nur ein Hinweis da
function smDayPick(k) {
  ui.smDay = k; const r = ui.smImp, hand = smByHand(); if (!r) return;
  r.dnote = ''; r.ok = false; r.dwarn = hand && r.ld && r.ld !== k ? 'Der Screenshot zeigt ' + smDot(smLab(r.ld)) + ' Prüf bitte den Tag.' : ''; ui.smEd = false;
  g$('sm-err').textContent = ''; if (!hand) g$('sm-min').value = g$('sm-tot').value = '';
  smJoin(r); smSync(); smPut();
}
let ocrP = null;
function ocrLoad() {
  if (window.Tesseract && window.Tesseract.createWorker) return Promise.resolve(window.Tesseract);
  if (ocrP) return ocrP;
  const c = window.PT_OCR || {};
  ocrP = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = c.js || OCR_JS; sc.async = true;
    sc.onload = () => window.Tesseract && window.Tesseract.createWorker ? res(window.Tesseract) : rej(new Error('Tesseract fehlt'));
    sc.onerror = () => rej(new Error('nicht geladen'));
    document.head.appendChild(sc);
  }).catch(e => { ocrP = null; throw e; });
  return ocrP;
}
function smResRender(focus) {
  const el = g$('sm-res'); if (el) el.innerHTML = smResHtml();
  document.querySelectorAll('#dlg [data-act=smshot],#dlg [data-act=smdrop],#dlg [data-act=smzero]').forEach(b => { b.disabled = !!ui.smBusy; });
  if (focus) { const h = g$('sm-res-h'); if (h) h.focus(); }
}
function smSay(t) { const l = document.getElementById('sm-live'); if (l) l.textContent = t; }
function smBusyTxt(t) { ui.smBusy = t; const e = document.querySelector('#sm-res .smbusy span:last-child'); if (e) e.textContent = t; else smResRender(); }
// Stundenbalken auf der Seite einer einzelnen App (v33, geprüft an einem echten Samsung-Screenshot und an nachgebauten in hell und dunkel):
// Drei feine Linien gehen von 0 bis 24 Uhr, auf der untersten steht je Stunde ein Balken. Gesucht werden zuerst die Linien, dann wird in
// der Mitte jeder Stunde gemessen, wie hoch sich die Farbe vom Hintergrund daneben abhebt. Deshalb ist die Farbe der Balken egal.
// Ergebnis: Höhen der 24 Stunden in Bildpunkten und die Höhe der obersten Linie, oder null.
function smBars(p, w, h) {
  const n = w * h, L = new Uint8Array(n), d = Math.max(2, Math.round(w / 360)), gap = w * 0.05, lim = w < 800 ? 4 : 7, rows = [];
  for (let i = 0, j = 0; j < n; i += 4, j++) L[j] = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000;
  // feine Linie: heller oder dunkler als ein Stück darüber und darunter, fast über die ganze Breite
  for (let y = d; y < h - d; y++) {
    let s = -1, e = -1, c = 0, b = null; const o = y * w, end = () => { if (s >= 0 && (!b || c > b[2])) b = [s, e, c]; };
    for (let x = 0; x < w; x++) {
      const a = L[o + x], u = a - L[o + x - d * w], v = a - L[o + x + d * w];
      if (!(u > lim && v > lim || u < -lim && v < -lim)) continue;
      if (s < 0 || x - e > gap) { end(); s = x; c = 0; }
      e = x; c++;
    }
    end();
    if (b && b[1] - b[0] > 0.55 * w && b[2] > 0.5 * (b[1] - b[0])) { const q = rows[rows.length - 1]; if (q && y - q.y <= d + 1) { if (b[2] > q.c) Object.assign(q, {y, a: b[0], b: b[1], c: b[2]}); } else rows.push({y, a: b[0], b: b[1], c: b[2]}); }
  }
  // Rechts klebt an den oberen Linien die Beschriftung („30 min“), deshalb zählt dort die kürzeste
  const eq = (u, v) => Math.abs(u.a - v.a) < 0.012 * w && Math.abs(u.b - v.b) < 0.13 * w;
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    const g = rows[j].y - rows[i].y; if (!eq(rows[i], rows[j]) || g < 0.04 * w || g > 0.6 * w) continue;
    const m = rows.find(r => Math.abs(r.y - rows[j].y - g) <= Math.max(3, g * 0.02) && eq(r, rows[i])); if (!m) continue;
    const T = [rows[i], rows[j], m], md = f => T.map(f).sort((u, v) => u - v)[1], x0 = md(r => r.a), sw = (Math.min(...T.map(r => r.b)) + 1 - x0) / 24, top = T[0].y, base = m.y;
    // Farbe an einer Stelle, über drei Bildpunkte gemittelt, und ihr Abstand zum Hintergrund links und rechts in derselben Stunde
    const px = (x, y) => { const q = (y * w + Math.max(1, Math.min(w - 2, Math.round(x)))) * 4; return [0, 1, 2].map(k => (p[q - 4 + k] + p[q + k] + p[q + 4 + k]) / 3); };
    const df = (u, v) => Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1]), Math.abs(u[2] - v[2]));
    // Knapp über der untersten Linie: Ist eine Farbfläche breiter als eine Stunde, zeigt das Bild Wochentage und keine Stunden
    const bg = px(x0 - sw / 2, base - 4), y1 = Math.round(base - Math.max(4, sw / 4)); let run = 0, big = 0;
    for (let x = x0; x < x0 + 24 * sw; x++) { run = df(px(x, y1), bg) > 34 ? run + 1 : 0; big = Math.max(big, run); }
    if (big > sw) return null;
    const hs = [];
    for (let k = 0; k < 24; k++) {
      const l = x0 + k * sw, on = (x, y) => { const c = px(x, y); return Math.min(df(c, px(l + 0.07 * sw, y)), df(c, px(l + 0.93 * sw, y))) > 34; }; let y = base - 2, t = base, miss = 0;
      for (; y > top - 0.1 * (base - top) && miss < 4; y--) if (on(l + sw / 2, y)) { t = y; miss = 0; } else miss++;
      const v = base - t; hs.push(v < 3 ? 0 : v);
    }
    return {hs, top: base - top, x0, sw, base};
  }
  return null;
}
// Bild für die Texterkennung vorbereiten (geprüft an nachgebauten Samsung-Screenshots, hell und dunkel, auch als kleines JPEG):
// in Grau, dunklen Modus umdrehen (helle Schrift auf Schwarz liest Tesseract schlecht), farbige App-Symbole und Balken mit der
// Umgebung übermalen, übrige volle Quadrate und Kreise entfernen. Sonst kleben die Symbole an den Namen oder verschlucken die
// Zeit darunter. Große farbige Flächen wie ein Kreisdiagramm werden nur entfärbt. Klappt etwas nicht, liest Tesseract das Original.
async function smPrep(file) {
  try {
    const bm = await createImageBitmap(file), f = Math.min(1, 2200 / bm.width, Math.sqrt(5e6 / (bm.width * bm.height)));
    const w = Math.round(bm.width * f), h = Math.round(bm.height * f), n = w * h;
    if (!n) { if (bm.close) bm.close(); return file; }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(bm, 0, 0, w, h); if (bm.close) bm.close();
    const im = cx.getImageData(0, 0, w, h), p = im.data, g = new Uint8ClampedArray(n), col = new Uint8Array(n), hist = new Uint32Array(256);
    try { cv.bars = smBars(p, w, h); } catch (e) { cv.bars = null; }
    let sum = 0;
    for (let i = 0, j = 0; j < n; i += 4, j++) {
      g[j] = (p[i] * 299 + p[i + 1] * 587 + p[i + 2] * 114) / 1000; sum += g[j];
      col[j] = Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) > 60 ? 1 : 0;
    }
    const inv = sum / n < 110;
    for (let j = 0; j < n; j++) { if (inv) g[j] = 255 - g[j]; hist[g[j]]++; }
    let bg = 255; for (let v = 128, c = -1; v < 256; v++) if (hist[v] > c) { c = hist[v]; bg = v; }
    const lab = new Int32Array(n), st = new Int32Array(n);
    // zusammenhängende Flächen einer Maske mit Rahmen und Pixelzahl
    const parts = m => {
      lab.fill(0); const r = [];
      for (let j = 0; j < n; j++) {
        if (!m[j] || lab[j]) continue;
        const id = r.length + 1, k = {x0: w, x1: -1, y0: h, y1: -1, c: 0}; let sp = 0; st[sp++] = j; lab[j] = id;
        while (sp) {
          const q = st[--sp], x = q % w, y = (q - x) / w; k.c++;
          if (x < k.x0) k.x0 = x; if (x > k.x1) k.x1 = x; if (y < k.y0) k.y0 = y; if (y > k.y1) k.y1 = y;
          if (x > 0 && m[q - 1] && !lab[q - 1]) { lab[q - 1] = id; st[sp++] = q - 1; }
          if (x < w - 1 && m[q + 1] && !lab[q + 1]) { lab[q + 1] = id; st[sp++] = q + 1; }
          if (y > 0 && m[q - w] && !lab[q - w]) { lab[q - w] = id; st[sp++] = q - w; }
          if (y < h - 1 && m[q + w] && !lab[q + w]) { lab[q + w] = id; st[sp++] = q + w; }
        }
        k.w = k.x1 - k.x0 + 1; k.h = k.y1 - k.y0 + 1; r.push(k);
      }
      return r;
    };
    const at = (x, y) => g[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    // einen Rahmen mit dem Grau der Umgebung übermalen
    const wipe = (k, d) => {
      const xs = Math.max(0, k.x0 - d), xe = Math.min(w - 1, k.x1 + d), ys = Math.max(0, k.y0 - d), ye = Math.min(h - 1, k.y1 + d);
      const v = [at(xs - 3, ys - 3), at(xe + 3, ys - 3), at(xs - 3, ye + 3), at(xe + 3, ye + 3)].sort((a, b) => a - b), fv = (v[1] + v[2]) >> 1;
      for (let y = ys; y <= ye; y++) g.fill(fv, y * w + xs, y * w + xe + 1);
    };
    for (const k of parts(col)) if ((k.w >= 8 && k.h >= 8 || k.w >= 40) && k.w * k.h < 0.03 * n) wipe(k, 3);
    const ink = new Uint8Array(n);
    for (let j = 0; j < n; j++) { if (col[j] && g[j] < bg - 45) g[j] = bg; ink[j] = g[j] < bg - 45 ? 1 : 0; }
    const ps = parts(ink), hs = ps.filter(k => k.h >= 8 && k.h <= 150 && k.w <= 1.5 * k.h).map(k => k.h).sort((a, b) => a - b), mh = hs.length ? hs[hs.length >> 1] : 20;
    for (const k of ps) if (k.h > 2.2 * mh && k.w / k.h > 0.6 && k.w / k.h < 1.6 && k.c / (k.w * k.h) > 0.72 || k.w > 10 * k.h && k.h < 0.8 * mh && k.w > 6 * mh) wipe(k, 2);
    for (let i = 0, j = 0; j < n; i += 4, j++) { p[i] = p[i + 1] = p[i + 2] = g[j]; p[i + 3] = 255; }
    cx.putImageData(im, 0, 0);
    return cv;
  } catch (e) { return file; }
}
