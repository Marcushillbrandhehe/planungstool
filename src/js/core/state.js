const VIEWS = ['heute', 'schlaf', 'handy', 'rueck', 'kal', 'haus', 'wissen', 'set'];
const inArtifact = !!(window.claude && typeof window.claude.use === 'function');

function fresh() { return {v:1, set:normSet({unplanned:true, wake:'00:00', bed:'00:00', wins:[]}), tasks:[], days:{}, sleep:{}, timer:null, tab:'heute', sampled:false, coins:0, ncoins:0, friendMoney:{day:0,night:0,log:[]}, coinLog:[], plot:{own:{}, wall:'weiss', roof:'rot', ho:{}, mh:{}}, nbs:[], scr:{plan:60, d:{}, apps:{}, h:{}, ev:{}}, stk:{frz:0, fd:[], chk:'', spent:0, cel:'', fa:{d:'', t:[], x:0}, cb:{d:'', g:'', x:''}}, cal:[], studyPlans:[], vz:{f:{}, fn:{}, g:{}, u:[], s:0, p:[]}, wm:[], fwn:{}, hm: normHm({}).hm, st: normSt({}).st}; }
function load() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return mem; } }
function save() { if(AC.removing==='data') return; try { daySnap(); } catch (e) {} try { localStorage.setItem(KEY, JSON.stringify(S)); AC.stored = true; } catch (e) { AC.stored = false; mem = JSON.parse(JSON.stringify(S)); } liveTouch(); apiTouch(); acTouch(); }

function nowDate() { const d = new Date(); if (S && S.set.demo) { const m = tMin(S.set.demo); d.setHours(Math.floor(m / 60), m % 60, 0, 0); } return d; }
function nowMin() { const d = nowDate(); return d.getHours() * 60 + d.getMinutes(); }
function today() { return dayFix || ymd(new Date(nowDate().getTime() - tMin(S.set.wake) * 60000)); }
// Ohne Tagesplan bildet der Zeitstrahl einen Kalendertag bis 24 Uhr ab.
function rel(m) { if (S.set.unplanned && m === 1440) return 1440; return ((m - tMin(S.set.wake)) % 1440 + 1440) % 1440; }
function shutdown() {
  const s = S.set;
  if (s.unplanned) return 1440;
  return calT(s.offAt) ? tMin(s.offAt) : tMin(s.bed) - 120;
}
