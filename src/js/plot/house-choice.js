// --- Häuser zum Kaufen (2026-12-30): HST.hf nennt sie, gewählt ist S.plot.st.hf, gekauft hf-land und so weiter in S.plot.own. Die Zeichnungen stehen in house-forms.js und house-special.js.
// Die gewöhnlichen Häuser übernehmen deinen Stil. Ein Haus aus HFS bringt sein eigenes Aussehen mit: Was hier steht, ist frei, solange du darin wohnst, und dein alter Stil kommt beim Wechsel zurück.
// Bis dahin liegt er in S.plot.sf, unter n der gemeinsame Stil der gewöhnlichen Häuser. mit: auf dem Stil aufbauen, den du gerade hast
const HFS = {};
const hfGrp = k => (HFS[k] ? k : 'n');
// Dachform, die man sieht: Manche Häuser haben ihr eigenes Dach
const hfRf = P => { const o = hsOf(P); return (HF[o.hf] || {}).dach || o.rf; };
// Alles, was zum Aussehen gehört, ohne Hausform und Blick
const hfLook = P => { const o = hsOf(P); delete o.hf; delete o.bl; return Object.assign({wall: P.wall, roof: P.roof}, o); };
function hfWechsel(P, neu) {
  const a = hfGrp(hsOf(P).hf), n = hfGrp(neu);
  const bl = (P.st || {}).bl; if (a !== n) {
    const alt = hfLook(P), sf = Object.assign({}, P.sf, {[a]: alt}), f = HFS[n] || {}, z = {}, da = sf[n]; delete sf[n];
    Object.keys(alt).forEach(p => { const w = da ? da[p] : f[p] || (f.mit ? alt[p] : HST[p].l[0][0]); z[p] = hsOpt(p, w) && (f[p] === w || !da || hsHat(p, w, neu)) ? w : f[p] || HST[p].l[0][0]; });
    P.wall = z.wall; P.roof = z.roof; delete z.wall; delete z.roof; P.st = z; P.sf = sf;
  }
  P.st = Object.assign({}, P.st, {hf: neu}, bl ? {bl} : {}); hsNorm(P); return P;
}
// Gespeicherte Stile prüfen
function hfNorm(P) {
  const s = P.sf; if (!s || typeof s !== 'object' || Array.isArray(s)) { delete P.sf; return; } const jetzt = hfGrp(hsOf(P).hf);
  Object.keys(s).forEach(g => { const o = s[g]; if ((g !== 'n' && !HFS[g]) || g === jetzt || !o || typeof o !== 'object') { delete s[g]; return; } const z = {}; Object.keys(hfLook(P)).forEach(p => { z[p] = hsOpt(p, o[p]) ? o[p] : HST[p].l[0][0]; }); s[g] = z; });
  if (!Object.keys(s).length) delete P.sf;
}
