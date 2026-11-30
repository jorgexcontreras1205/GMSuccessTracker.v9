/* GM Success Tracker v9 — core: helpers, storage, modules, scoring, codes and files
   Everything stays on this device. Nothing is sent anywhere. */
'use strict';

/* ---------- module registry (each module file, like g8-m1.js, calls GMST.addModule) ---------- */
var MODS = {};
var GMST = {
  addModule: function (m) {
    m.lessons.forEach(function (L) { if (!L.oen) L.oen = []; if (!L.oes) L.oes = L.oen; });
    if (!m.ads) m.ads = [];
    if (!m.topics || !m.topics.length) m.topics = [{ k: '_', tint: '#F1F3F5', text: '#3D444D', sq: '#AEB5BE', en: 'Lessons', es: 'Lecciones' }];
    MODS[m.id] = m;
  }
};
var loading = {};
function modId(g, n) { return 'g' + g + '-m' + n; }
function modParts(id) { var m = /^g([^-]+)-m(\d+)$/.exec(id || ''); return m ? { g: m[1], n: +m[2] } : null; }
function modReady(id) { return GMST_CATALOG.ready.indexOf(id) >= 0; }
function loadModule(id, cb) {
  if (MODS[id] || !modReady(id)) { cb(); return; }
  if (loading[id]) { loading[id].push(cb); return; }
  loading[id] = [cb];
  var s = document.createElement('script');
  s.src = id + '.js';
  s.onload = s.onerror = function () { var l = loading[id]; delete loading[id]; l.forEach(function (f) { f(); }); };
  document.head.appendChild(s);
}
function gradeOf(k) { for (var i = 0; i < GMST_CATALOG.grades.length; i++) if (GMST_CATALOG.grades[i].k === k) return GMST_CATALOG.grades[i]; return null; }
function M() { return MODS[S.mod] || null; }

/* ---------- helpers ---------- */
function p2(n) { return (n < 10 ? '0' : '') + n; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function math(s) { return esc(s).replace(/\^(\w+)/g, '<sup>$1</sup>'); }
function bold(s) { return math(s).replace(/\*([^*]+)\*/g, '<b>$1</b>'); }
function byId(id) { return document.getElementById(id); }
function val(id) { var e = byId(id); return e ? e.value : ''; }
function trim(s) { return String(s == null ? '' : s).replace(/^\s+|\s+$/g, ''); }
function todayISO() { return isoOf(new Date()); }
function isoOf(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
function validISO(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
function dateOf(iso) { var a = iso.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
function today0() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function daysUntil(iso) { return validISO(iso) ? Math.round((dateOf(iso) - today0()) / 86400000) : null; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function parseNum(v) { v = trim(String(v == null ? '' : v)).replace(',', '.'); return /^\d*\.?\d+$|^\d+\.$/.test(v) ? parseFloat(v) : NaN; }
function slug(s) { return (s || 'tracker').toLowerCase().replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i').replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tracker'; }
function firstName(s) { return trim(s).split(/\s+/)[0] || ''; }

/* ---------- storage ---------- */
var KEY = 'gmst-v2';
var canStore = false, mem = null;
try { localStorage.setItem('__gm', '1'); localStorage.removeItem('__gm'); canStore = true; } catch (e) { canStore = false; }
function blank() {
  return {
    v: 2, lang: 'en', langChosen: false, role: null, setup: false,
    name: '', period: '', school: '', sub: '', child: '', periods: [],
    mod: 'g8-m1', entryMode: 'points', done: {},
    stu: { scores: {}, practiced: {}, plan: {}, sample: {} },
    cls: { sample: false, students: [], sort: 'name', period: 'all', plan: {}, pdone: {} },
    kid: { scores: {}, home: {}, notes: '', from: '', u: '', plan: {}, sample: {} },
    adm: { sample: false, reports: [], plan: {}, pdone: {} },
    updatedAt: ''
  };
}
function fill(s) {
  var b = blank(), k;
  for (k in b) if (b.hasOwnProperty(k) && (s[k] === undefined || s[k] === null)) s[k] = b[k];
  ['stu', 'cls', 'kid', 'adm'].forEach(function (g) { for (var j in b[g]) if (b[g].hasOwnProperty(j) && s[g][j] === undefined) s[g][j] = b[g][j]; });
  if (['en', 'es'].indexOf(s.lang) < 0) s.lang = 'en';
  if (['student', 'teacher', 'parent', 'admin'].indexOf(s.role) < 0) { s.role = null; s.setup = false; }
  if (!(s.periods instanceof Array)) s.periods = [];
  if (!modParts(s.mod)) s.mod = 'g8-m1';
  return s;
}
var S;
try { S = JSON.parse((canStore ? localStorage.getItem(KEY) : mem) || 'null'); } catch (e) { S = null; }
S = fill(S || migrateV8() || blank());
function save() { S.updatedAt = new Date().toISOString(); var j = JSON.stringify(S); mem = j; if (canStore) { try { localStorage.setItem(KEY, j); } catch (e) { canStore = false; } } }

/* people who used v7/v8 on this device keep their Grade 8 Module 1 data */
function migrateV8() {
  if (!canStore) return null;
  var old = null, oc = null;
  try { old = JSON.parse(localStorage.getItem('g8m1-exit-tickets-v1') || 'null'); oc = JSON.parse(localStorage.getItem('g8m1-class-v1') || 'null'); } catch (e) { return null; }
  if (!old && !oc) return null;
  var s = blank();
  if (old) {
    s.lang = old.lang === 'es' ? 'es' : 'en'; s.langChosen = !!old.langChosen;
    if (old.me && trim(old.me.name)) { s.role = 'student'; s.setup = true; s.name = old.me.name; s.period = old.me.period || ''; }
    s.stu.scores['g8-m1'] = old.scores || {}; s.stu.practiced['g8-m1'] = old.practiced || {};
    if (old.timeline) s.stu.plan['g8-m1'] = { tl: old.timeline, date: old.testDate || '' };
    s.entryMode = old.entryMode === 'pct' ? 'pct' : 'points';
  }
  if (oc && oc.students && oc.students.length) {
    s.cls.students = oc.students.map(function (x) { return { id: x.id || uid(), name: x.name, period: x.period || '', scores: { 'g8-m1': x.scores || {} }, src: 'code', u: x.u || '' }; });
  }
  return s;
}

/* ---------- scoring (derived on display, never stored) ---------- */
var LEVELS = { got: 80, almost: 60 };
var SYM = { got: '✓', almost: '~', practice: '!', none: '·' };
function pct(sc) { return sc && sc.t > 0 ? Math.round(sc.c / sc.t * 100) : null; }
function level(p) { return p == null ? 'none' : p >= LEVELS.got ? 'got' : p >= LEVELS.almost ? 'almost' : 'practice'; }
function summary(scores, m) {
  var n = 0, sum = 0, c = { got: 0, almost: 0, practice: 0 };
  (m || M()).lessons.forEach(function (L) { var p = pct(scores && scores[L.n]); if (p != null) { n++; sum += p; c[level(p)]++; } });
  return { n: n, avg: n ? Math.round(sum / n) : null, got: c.got, almost: c.almost, practice: c.practice, total: (m || M()).lessons.length };
}
function levels(scores, m) {
  var o = { practice: [], almost: [], got: [], none: [], n: 0 };
  (m || M()).lessons.forEach(function (L) {
    var sc = scores && scores[L.n], p = pct(sc);
    if (p == null) { o.none.push({ L: L }); return; }
    o[level(p)].push({ L: L, p: p, sc: sc }); o.n++;
  });
  o.practice.sort(function (a, b) { return a.p - b.p || a.L.n - b.L.n; });
  o.almost.sort(function (a, b) { return a.p - b.p || a.L.n - b.L.n; });
  return o;
}
function topicAvg(scores, tk, m) {
  var n = 0, sum = 0, total = 0;
  (m || M()).lessons.forEach(function (L) { if (L.topic !== tk) return; total++; var p = pct(scores && scores[L.n]); if (p != null) { n++; sum += p; } });
  return { avg: n ? Math.round(sum / n) : null, n: n, total: total };
}
function adAvg(scores, a) { var n = 0, sum = 0; a.lessons.forEach(function (ln) { var p = pct(scores && scores[ln]); if (p != null) { n++; sum += p; } }); return { avg: n ? Math.round(sum / n) : null, n: n }; }
function weakTopic(scores, m) {
  var best = null;
  (m || M()).topics.forEach(function (T) { var a = topicAvg(scores, T.k, m); if (a.avg != null && (!best || a.avg < best.avg)) best = { T: T, avg: a.avg }; });
  return best && best.avg < LEVELS.got ? best : null;
}
function avgOf(list) { var n = 0, s = 0; list.forEach(function (x) { if (x != null) { n++; s += x; } }); return n ? Math.round(s / n) : null; }

/* ---------- codes and files ----------
   Student code: GMST2.<base64 json {k:'s', n, p, m, s:{lesson:[c,t,date]}, u}>
   Old G8M1ET1.<…> codes from v7/v8 still work (they mean Grade 8 Module 1). */
var CODE_PREFIX = 'GMST2.', OLD_PREFIX = 'G8M1ET1.';
function b64enc(s) { return window.btoa(unescape(encodeURIComponent(s))); }
function b64dec(s) { return decodeURIComponent(escape(window.atob(s))); }
function packScores(sc) { var o = {}, k; for (k in sc) if (sc.hasOwnProperty(k)) o[k] = [sc[k].c, sc[k].t, sc[k].d || '']; return o; }
function makeCode(name, period, mod, scores) {
  return CODE_PREFIX + b64enc(JSON.stringify({ k: 's', n: name || '', p: period || '', m: mod, s: packScores(scores || {}), u: new Date().toISOString() }));
}
function cleanScores(raw) {
  var out = {}, k, v, c, tt;
  if (!raw || typeof raw !== 'object') return null;
  for (k in raw) {
    if (!raw.hasOwnProperty(k) || !(+k >= 1 && +k <= 60)) continue;
    v = raw[k];
    if (v instanceof Array) { c = +v[0]; tt = +v[1]; v = { c: c, t: tt, d: v[2] || '' }; }
    else if (v && typeof v === 'object') { c = +v.c; tt = +v.t; v = { c: c, t: tt, d: v.d || '' }; }
    else continue;
    if (isNaN(c) || isNaN(tt) || tt <= 0 || c < 0 || c > tt) continue;
    out[+k] = v;
  }
  return out;
}
/* every student code in a block of text (one per line, or pasted together) */
function findCodes(txt) {
  var out = [];
  /* split before every prefix so codes pasted back to back stay apart */
  String(txt || '').split(/(?=GMST2\.|G8M1ET1\.)/).forEach(function (part) {
    var pre = part.indexOf(CODE_PREFIX) === 0 ? CODE_PREFIX : part.indexOf(OLD_PREFIX) === 0 ? OLD_PREFIX : null;
    if (!pre) return;
    var rest = part.slice(pre.length), o = null;
    var tries = [rest.replace(/[^A-Za-z0-9+\/=\s][\s\S]*$/, '').replace(/\s+/g, ''), (rest.match(/^[A-Za-z0-9+\/=]+/) || [''])[0]];
    for (var i = 0; i < tries.length && !o; i++) { try { o = JSON.parse(b64dec(tries[i])); } catch (e) { o = null; } }
    if (!o || !o.s) { out.push(null); return; }
    var sc = cleanScores(o.s);
    out.push(sc ? { name: trim(o.n || ''), period: trim(o.p || ''), mod: pre === OLD_PREFIX ? 'g8-m1' : (o.m || 'g8-m1'), scores: sc, u: o.u || '' } : null);
  });
  return out;
}
/* any file or text this tracker produces: backup, student code(s), class report, v8 student file */
function parseAny(txt) {
  txt = trim(String(txt || '').replace(/^﻿/, ''));
  if (!txt) return null;
  var o = null;
  try { o = JSON.parse(txt); } catch (e) { o = null; }
  if (!o) { var c = findCodes(txt).filter(Boolean); return c.length ? { kind: 'codes', list: c } : null; }
  if (o.app === 'gmst' && o.kind === 'backup' && o.state) return { kind: 'backup', state: o.state };
  if (o.app === 'gmst' && o.kind === 'class' && o.students) return { kind: 'class', report: cleanReport(o) };
  if (o.kind === 'backup' && o.state && o.state.scores) return { kind: 'codes', list: [{ name: o.state.me ? o.state.me.name : '', period: o.state.me ? o.state.me.period : '', mod: 'g8-m1', scores: cleanScores(o.state.scores) || {} }] };
  if (o.scores) return { kind: 'codes', list: [{ name: o.name || '', period: o.period || '', mod: o.mod || 'g8-m1', scores: cleanScores(o.scores) || {} }] };
  if (typeof o.code === 'string') return parseAny(o.code);
  return null;
}
function cleanReport(o) {
  return { id: uid(), teacher: trim(o.teacher || ''), school: trim(o.school || ''), mod: o.mod || 'g8-m1', u: o.u || '',
    students: (o.students || []).map(function (x) { return { name: trim(x.n || x.name || ''), period: trim(x.p || x.period || ''), scores: cleanScores(x.s || x.scores) || {} }; }).filter(function (x) { return x.name; }) };
}
function download(name, text, mime) {
  var blob = null;
  try { blob = new Blob([text], { type: mime }); } catch (e) { blob = null; }
  var a = document.createElement('a');
  if (blob && window.URL && 'download' in a) {
    var url = URL.createObjectURL(blob); a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
  } else { window.open('data:' + mime + ';charset=utf-8,' + encodeURIComponent(text)); }
}
function readFiles(files, cb) {
  var list = [].slice.call(files || []), out = [], left = list.length;
  if (!left) { cb(out); return; }
  list.forEach(function (f, i) {
    var r = new FileReader();
    r.onload = function () { out[i] = String(r.result || ''); if (!--left) cb(out); };
    r.onerror = function () { out[i] = ''; if (!--left) cb(out); };
    r.readAsText(f);
  });
}
function csvCell(s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }

/* ---------- sample data (clearly labeled; never mixed with real data) ---------- */
function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
var SAMPLE_NAMES = ['Ana G.', 'Ben O.', 'Camila R.', 'Darnell W.', 'Elena P.', 'Farah A.', 'Gabriel M.', 'Hana K.', 'Isaiah T.', 'Jasmine L.', 'Kevin N.', 'Lucía F.', 'Malik J.', 'Nora S.', 'Omar H.', 'Priya D.', 'Quinn B.', 'Rosa V.', 'Samuel C.', 'Tiana E.', 'Uriel Z.', 'Valeria Q.', 'Wes Y.', 'Ximena U.'];
function sampleScores(rnd, m, skill, upTo) {
  var sc = {}, d0 = addDays(today0(), -upTo * 2);
  m.lessons.forEach(function (L, i) {
    if (L.n > upTo || (L.optional && rnd() < .6) || rnd() < .08) return;
    var hard = (L.n % 7 === 1 || L.n % 9 === 8) ? -18 : 0;
    var p = Math.max(10, Math.min(100, skill + hard + (rnd() - .5) * 40));
    sc[L.n] = { c: Math.round(p / 10), t: 10, d: isoOf(addDays(d0, i * 2)) };
  });
  return sc;
}
function sampleClass(m, seed, periods) {
  var rnd = seeded(seed || 7), up = Math.min(m.lessons.length, Math.max(6, Math.round(m.lessons.length * .6)));
  periods = periods || ['2', '4'];
  return SAMPLE_NAMES.slice(0, 18).map(function (nm, i) {
    return { id: uid(), name: nm, period: periods[i % periods.length], scores: (function () { var o = {}; o[m.id] = sampleScores(rnd, m, 55 + rnd() * 40, up); return o; })(), src: 'sample', u: '' };
  });
}
function sampleStudentScores(m) { return sampleScores(seeded(11), m, 72, Math.min(m.lessons.length, 14)); }
function sampleSchool(m) {
  var T = [['Ms. Rivera', ['1', '3'], 3], ['Mr. Okafor', ['2', '5'], 17], ['Mrs. Chen', ['4'], 29], ['Mr. Delgado', ['6', '7'], 41]];
  return T.map(function (x) {
    var rnd = seeded(x[2]), up = Math.min(m.lessons.length, Math.max(6, Math.round(m.lessons.length * (.45 + rnd() * .3))));
    var base = 45 + rnd() * 25;
    var names = SAMPLE_NAMES.slice().sort(function () { return rnd() - .5; }).slice(0, 8 * x[1].length);
    return { id: uid(), teacher: x[0], school: 'Sample Middle School', mod: m.id, u: new Date().toISOString(), sample: true,
      students: names.map(function (nm, i) { return { name: nm, period: x[1][i % x[1].length], scores: sampleScores(rnd, m, base + rnd() * 45, up) }; }) };
  });
}
