/* GM Success Tracker v9 — rendering, actions and events */
'use strict';

var VIEWS = {
  student: { home: vSHome, tickets: vSTickets, plan: vPlan, share: vSShare },
  teacher: { 'class': vTClass, enter: vTEnter, students: vTStudents, stu: vTStudent, plan: vPlan, reports: vTReports },
  parent: { home: vPHome, plan: vPlan, help: vPHelp, talk: vPTalk, update: vPUpdate },
  admin: { overview: vAOverview, watch: vAWatch, lessons: vALessons, plan: vPlan, classes: vAClasses }
};
var COMMON = { settings: vSettings, module: vModule };

function render(focusMain) {
  var app = byId('app'), h = banner() + '<div class="wrap">';
  document.documentElement.lang = S.lang;
  document.body.setAttribute('data-role', S.setup ? S.role : '');
  if (!S.langChosen) h += header() + vLang();
  else if (!S.role) h += header() + vRole();
  else if (!S.setup) h += header() + vSetup();
  else {
    if (!M() && modReady(S.mod) && !MODS[S.mod]) { app.innerHTML = h + header() + '<main id="main"><p class="muted" role="status">' + esc(t('loading')) + '</p></main></div>'; loadModule(S.mod, function () { render(focusMain); }); return; }
    if (!M()) ui.view = 'module';
    var V = VIEWS[S.role];
    if (!ui.view || !(V[ui.view] || COMMON[ui.view])) ui.view = homeView();
    h += header() + (M() ? nav() + sampleBarSF() : '') + (V[ui.view] || COMMON[ui.view])();
  }
  h += footer() + '</div><div id="live" class="sr" aria-live="polite" role="status">' + esc(ui.msg || '') + '</div>';
  var y = window.scrollY;
  app.innerHTML = h;
  document.title = t('app') + (S.setup ? ' · ' + modShort(S.mod) : '');
  ui.msg = '';
  var f = ui.focusNext ? byId(ui.focusNext) : focusMain ? byId('h-main') : null;
  ui.focusNext = null;
  if (f) { try { f.focus({ preventScroll: !focusMain }); } catch (e) { f.focus(); } if (focusMain) window.scrollTo(0, 0); }
  else window.scrollTo(0, y);
}
function go(v, keepFlash) {
  ui.view = v; ui.err = ''; ui.confirm = null; ui.planAsk = false;
  if (!keepFlash) ui.flash = null;
  render(true);
}
function after(msg, view) { flash('ok', msg); save(); if (view) go(view, true); else render(); }

/* ---------- small helpers for actions ---------- */
function copyText(text, done) {
  function legacy() { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok; }
  if (navigator.clipboard && window.isSecureContext !== false) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacy()); });
  else done(legacy());
}
function stuKey(name, period) { return trim(name).toLowerCase() + '|' + trim(period).toLowerCase(); }
function dropSamples() { var had = hasSample(); S.cls.students = S.cls.students.filter(function (s) { return s.src !== 'sample'; }); return had; }
function addFromCodes(list) {
  var added = 0, updated = 0, otherMod = null, dropped = dropSamples();
  list.forEach(function (c) {
    if (!c || !c.name) return;
    var key = stuKey(c.name, c.period), s = null;
    S.cls.students.forEach(function (x) { if (stuKey(x.name, x.period) === key) s = x; });
    if (!s) { s = { id: uid(), name: c.name, period: c.period, scores: {}, src: 'code', u: '' }; S.cls.students.push(s); added++; } else updated++;
    s.scores[c.mod] = c.scores; s.u = c.u || new Date().toISOString(); s.src = 'code';
    if (c.mod !== S.mod) otherMod = c.mod;
    if (c.period && S.periods.indexOf(c.period) < 0) S.periods.push(c.period);
  });
  var msg = t('added_upd', { a: added, u: updated }) + (dropped ? ' ' + t('sample_removed') : '') + (otherMod ? ' ' + t('other_mod_note', { mod: modLabel(otherMod) }) : '');
  return { n: added + updated, msg: msg };
}
function codeFor(ctx) {
  if (ctx === 'stu') return makeCode(S.name, S.period, S.mod, myScores());
  if (ctx === 'kid') return makeCode(S.child, '', S.mod, kidScores());
  var s = stuById(ctx.slice(2)); return s ? makeCode(s.name, s.period, S.mod, s.scores[S.mod] || {}) : '';
}
function outOf() { var n = parseNum(ui.outOf); return n > 0 ? n : 10; }
function refreshBar(ctx) {
  var n = pendingCount(ctx), el = byId('bar-' + ctx.replace(':', '_')), b = byId('b-saveAll');
  if (el) { el.textContent = n ? t(n === 1 ? 'pending_1' : 'pending_n', { n: n }) : t('pending_0'); el.className = 'bar-text' + (n ? ' has' : ''); }
  if (b) b.className = 'btn btn-pri' + (n ? '' : ' is-off');
}
function useImport(txts, onCodes, onClass, errKey) {
  var codes = [], reports = [], bad = 0;
  txts.forEach(function (tx) { var P = parseAny(tx); if (!P) { bad++; return; } if (P.kind === 'codes') codes = codes.concat(P.list); else if (P.kind === 'class') reports.push(P.report); else if (P.kind === 'backup') bad++; });
  if (!codes.length && !reports.length) { ui.err = t(errKey); flash('err', ui.err); render(); return; }
  ui.err = '';
  if (onCodes && codes.length) onCodes(codes, bad);
  if (onClass && reports.length) onClass(reports, bad);
}

/* ---------- actions (data-act) ---------- */
var ACT = {
  noop: function () {},
  pickLang: function (l) { S.lang = l === 'es' ? 'es' : 'en'; S.langChosen = true; save(); render(true); },
  lang: function (l) { S.lang = l === 'es' ? 'es' : 'en'; save(); ui.focusNext = 'seg-lang-' + S.lang; render(); },
  pickRole: function (r) { S.role = r; S.setup = false; ui.setupErr = ''; save(); render(true); },
  backRole: function () { S.role = null; save(); render(true); },
  pickMod: function (id) {
    if (!modReady(id)) { flash('err', t('mod_soon_msg', { mod: modLabel(id) })); ui.focusNext = 'mod-' + id; render(); return; }
    S.mod = id; ui.pickGrade = null; ui.lesson = null; ui.drafts = {}; save();
    loadModule(id, function () { ui.focusNext = 'mod-' + id; if (S.setup) flash('ok', t('mod_switched', { mod: modLabel(id) })); render(); });
  },
  switchMod: function (id) { if (modReady(id)) { S.mod = id; save(); loadModule(id, function () { render(true); }); } },
  finishSetup: function () {
    var name = trim(val('f-name')), r = S.role;
    if (!name) { ui.setupErr = t('err_name_' + r); ui.focusNext = 'f-name'; render(); return; }
    if (r === 'parent' && !trim(val('f-child'))) { ui.setupErr = t('err_child'); ui.focusNext = 'f-child'; render(); return; }
    if (!modReady(S.mod)) { ui.setupErr = t('err_mod'); render(); return; }
    readProfile(); S.setup = true; ui.setupErr = ''; ui.view = homeView(); save();
    flash('ok', t('welcome_' + r, { name: firstName(name) })); render(true);
  },
  go: function (v) { if (v === 'settings' || v === 'module') ui.back = ui.view; go(v); },
  dismiss: function (k) { S.done[k] = 1; save(); render(); },
  saveSettings: function () { if (!trim(val('f-name'))) { flash('err', t('err_name_' + S.role)); render(); return; } readProfile(); after(t('saved')); },
  switchRole: function () { S.setup = false; S.role = null; ui.view = null; save(); render(true); },
  backup: function () { download('gm-success-tracker-backup-' + todayISO() + '.json', JSON.stringify({ app: 'gmst', kind: 'backup', state: S }, null, 1), 'application/json'); after(t('downloaded')); },
  erase: function () { ui.confirm = 'erase'; ui.focusNext = 'b-eraseYes'; render(); },
  eraseYes: function () { var l = S.lang; S = blank(); S.lang = l; S.langChosen = true; ui = Object.assign(ui, { view: null, confirm: null, drafts: {} }); save(); flash('ok', t('erased')); render(true); },
  confirmNo: function () { ui.confirm = null; render(); },
  /* entry lists */
  mode: function (m) { S.entryMode = m === 'pct' ? 'pct' : 'points'; ui.drafts = {}; save(); ui.focusNext = 'seg-mode-' + S.entryMode; render(); },
  toggleObj: function (n) { ui.open[n] = !ui.open[n]; render(); },
  saveAll: function (id, el) {
    var ctx = el.getAttribute('data-ctx');
    /* typing real scores replaces the sample: start from an empty sheet, keep only what was typed */
    var wasSample = (ctx === 'stu' || ctx === 'kid') && sampleOn(ctx);
    if (wasSample) { var g = ctx === 'kid' ? S.kid : S.stu; g.scores[S.mod] = {}; delete g.sample[S.mod]; }
    var r = saveDrafts(ctx);
    if (r < 0) { ui.focusNext = 'e-' + ctx.replace(':', '_') + '-' + (-r); flash('err', t('fix_first')); render(); return; }
    if (ctx === 'kid') S.kid.u = new Date().toISOString();
    after((r === 1 ? t('saved_1') : t('saved_n', { n: r })) + (wasSample ? ' ' + t('sample_replaced') : ''));
  },
  clearScore: function (n, el) { var ctx = el.getAttribute('data-ctx'), box = ctxScores(ctx, true); delete box[n]; if (ui.drafts[ctx]) delete ui.drafts[ctx][n]; after(t('cleared_n', { n: n })); },
  gotoLesson: function (n) { ui.view = 'tickets'; ui.focusNext = 'e-stu-' + n; render(); var el = byId('e-stu-' + n); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); },
  /* student */
  planPick: function (w) { planStore()[S.mod] = { tl: +w === 4 ? 4 : 2, date: '' }; ui.planAsk = false; ui.err = ''; save(); render(true); },
  planDate: function () {
    var d = val('f-testdate'), n = daysUntil(d);
    if (!validISO(d) || n == null || n < 1) { ui.err = t('err_date'); ui.focusNext = 'f-testdate'; render(); return; }
    if (n > 70) { ui.err = t('err_date_far'); ui.focusNext = 'f-testdate'; render(); return; }
    planStore()[S.mod] = { tl: 'd', date: d }; ui.planAsk = false; ui.err = ''; save(); render(true);
  },
  planChange: function () { ui.planAsk = true; render(); },
  planPrint: function () { printHTML(planHTML(false)); },
  stuSample: function () { S.stu.scores[S.mod] = sampleStudentScores(M()); S.stu.sample[S.mod] = 1; S.stu.practiced[S.mod] = {}; after(t('sample_loaded_s')); },
  stuSampleClear: function () { delete S.stu.scores[S.mod]; delete S.stu.sample[S.mod]; S.stu.practiced[S.mod] = {}; ui.drafts = {}; after(t('sample_gone')); },
  kidSample: function () { S.kid.scores[S.mod] = sampleScores(seeded(23), M(), 64, Math.min(M().lessons.length, 15)); S.kid.sample[S.mod] = 1; S.kid.home[S.mod] = {}; after(t('sample_loaded_p')); },
  kidSampleClear: function () { delete S.kid.scores[S.mod]; delete S.kid.sample[S.mod]; S.kid.home[S.mod] = {}; ui.drafts = {}; after(t('sample_gone')); },
  copyCode: function (ctx) {
    var code = codeFor(ctx); if (ctx === 'stu') ui.showCode.stu = true;
    copyText(code, function (ok) { flash(ok ? 'ok' : 'err', t(ok ? 'copied' : 'copy_fail')); render(); });
  },
  dlMine: function () { download('gm-tracker-' + slug(S.name) + '-' + S.mod + '-' + todayISO() + '.txt', codeFor('stu') + '\n', 'text/plain'); after(t('downloaded')); },
  /* teacher */
  addMode: function (m) { ui.addMode = m === 'codes' ? 'codes' : 'roster'; ui.err = ''; if (ui.view !== 'students') { ui.view = 'students'; ui.flash = null; } ui.focusNext = m === 'codes' ? 'f-codes' : 'f-roster'; render(); },
  classSample: function () { S.cls.students = sampleClass(M(), 7, S.periods.length ? S.periods.slice(0, 2) : ['2', '4']); after(t('sample_loaded')); },
  sampleClear: function () { dropSamples(); ui.addMode = 'roster'; ui.focusNext = 'f-roster'; flash('ok', t('sample_cleared')); save(); go('students', true); ui.focusNext = 'f-roster'; },
  perF: function (p) { S.cls.period = p; save(); ui.focusNext = 'seg-perF-' + p; render(); },
  clsSort: function (v) { S.cls.sort = v === 'avg' ? 'avg' : 'name'; save(); ui.focusNext = 'seg-clsSort-' + S.cls.sort; render(); },
  openStu: function (id) { ui.stuId = id; ui.confirm = null; go('stu'); },
  lessonStep: function (d) { var m = M(), L = lessonByN(ui.lesson), i = m.lessons.indexOf(L) + (+d); if (i >= 0 && i < m.lessons.length) { ui.lesson = m.lessons[i].n; ui.focusNext = 'f-lesson'; render(); } },
  nextEntry: function (id, el) { var i = +el.getAttribute('data-i') + 1, nx = document.querySelector('[data-tdraft][data-i="' + i + '"]'); if (nx) nx.focus(); else { var b = byId('b-saveLesson'); if (b) b.focus(); } },
  nextRow: function (id, el) { var all = [].slice.call(document.querySelectorAll('[data-draft][data-field="c"]')), i = all.indexOf(el); if (el.getAttribute('data-field') === 't') i = all.indexOf(document.getElementById(el.id.replace(/-t$/, ''))); if (all[i + 1]) all[i + 1].focus(); else { var b = byId('b-saveAll'); if (b) b.focus(); } },
  saveLesson: function () {
    var n = ui.lesson, d = ui.drafts['L' + n] || {}, tot = outOf(), saved = 0, bad = null;
    Object.keys(d).forEach(function (id) {
      var s = stuById(id); if (!s) return;
      var raw = trim(d[id]); if (!s.scores[S.mod]) s.scores[S.mod] = {};
      delete ui.errs['L' + n + id];
      if (raw === '') { delete s.scores[S.mod][n]; delete d[id]; return; }
      var c = parseNum(raw);
      if (isNaN(c) || c > tot) { ui.errs['L' + n + id] = isNaN(c) ? t('err_num') : t('err_more', { c: numStr(c), t: numStr(tot) }); if (!bad) bad = id; return; }
      s.scores[S.mod][n] = { c: c, t: tot, d: todayISO() }; delete d[id]; saved++;
    });
    if (bad) { ui.focusNext = 'te-' + bad; flash('err', t('fix_first')); render(); return; }
    after(t('lesson_saved', { n: n, k: saved }));
  },
  addRoster: function () {
    var names = val('f-roster').split(/\n|;/).map(trim).filter(Boolean), per = trim(val('f-rperiod')), added = 0;
    if (!names.length) { ui.err = t('err_roster'); ui.focusNext = 'f-roster'; render(); return; }
    var dropped = dropSamples();
    names.forEach(function (nm) {
      nm = nm.replace(/\s*,\s*$/, '');
      if (S.cls.students.some(function (x) { return stuKey(x.name, x.period) === stuKey(nm, per); })) return;
      S.cls.students.push({ id: uid(), name: nm, period: per, scores: {}, src: 'manual', u: '' }); added++;
    });
    if (per && S.periods.indexOf(per) < 0) S.periods.push(per);
    ui.err = ''; after(t('roster_added', { n: added }) + (dropped ? ' ' + t('sample_removed') : '') + ' ' + t('roster_next'));
  },
  addCodes: function () {
    var txt = val('f-codes'); if (!trim(txt)) { ui.err = t('err_codes'); ui.focusNext = 'f-codes'; render(); return; }
    useImport([txt], function (codes) { var r = addFromCodes(codes); after(r.msg); }, null, 'err_codes_bad');
  },
  clearClass: function () { ui.confirm = 'clearClass'; ui.focusNext = 'b-clearClassYes'; render(); },
  clearClassYes: function () { S.cls.students = []; ui.confirm = null; after(t('class_cleared'), 'class'); },
  stuSave: function (id) { var s = stuById(id); if (!s) return; var nm = trim(val('f-sname')); if (!nm) { flash('err', t('err_name_student')); render(); return; } s.name = nm; s.period = trim(val('f-speriod')); if (s.src === 'sample') s.src = 'manual'; after(t('saved')); },
  stuRemove: function () { ui.confirm = 'rm'; render(); },
  stuRemoveYes: function (id) { var s = stuById(id); if (s) S.cls.students.splice(S.cls.students.indexOf(s), 1); ui.confirm = null; after(t('removed'), 'students'); },
  famPrint: function (id) {
    if (id === 'kid') { var l2 = val('f-fam2'); ui.fam2 = l2; printHTML(familySheet(S.child, kidScores(), l2 && l2 !== S.lang ? [S.lang, l2] : [S.lang])); return; }
    var s = stuById(id); if (s) printHTML(familySheet(s.name, s.scores[S.mod] || {}, [S.lang]));
  },
  dlClassFile: function () {
    var R = classReport(); if (!R.students.length) { flash('err', t('rep_empty')); render(); return; }
    download('gm-class-report-' + slug(S.name) + '-' + S.mod + '-' + todayISO() + '.json', JSON.stringify(R, null, 1), 'application/json'); after(t('downloaded'));
  },
  dlFamCodes: function () {
    var lines = [t('app') + ' — ' + modLabel(S.mod), t('fam_codes_head'), ''];
    clsList().forEach(function (s) { lines.push(s.name + (s.period ? ' (' + t('period') + ' ' + s.period + ')' : '') + ':'); lines.push(makeCode(s.name, s.period, S.mod, s.scores[S.mod] || {})); lines.push(''); });
    download('gm-family-codes-' + S.mod + '-' + todayISO() + '.txt', lines.join('\n'), 'text/plain'); after(t('downloaded'));
  },
  dlCsv: function () { download('gm-class-' + S.mod + '-' + todayISO() + '.csv', classCsv(), 'text/csv'); after(t('downloaded')); },
  classPrint: function () { var list = clsList(), agg = aggScores(list.map(function (s) { return s.scores[S.mod] || {}; })); printHTML('<article class="rm"><header class="rm-head"><div><p class="rm-app">' + esc(t('app')) + ' · ' + esc(modLabel(S.mod)) + '</p><h2>' + esc(t('t_class_t')) + '</h2><p class="rm-name">' + esc(S.name) + '</p></div><div class="rm-dates"><span>' + esc(t('plan_made', { date: fmtDate(todayISO()) })) + '</span></div></header>' + heatmap(list) + topicBars(agg) + '</article>'); },
  /* family */
  pManual: function () { go('update'); var el = byId('manual'); if (el && el.scrollIntoView) el.scrollIntoView(); },
  saveNotes: function () { S.kid.notes = val('f-notes'); after(t('saved')); },
  kidCode: function () {
    var txt = val('f-kcode'); if (!trim(txt)) { ui.err = t('err_codes'); ui.focusNext = 'f-kcode'; render(); return; }
    useImport([txt], useKidCode, null, 'err_codes_bad');
  },
  /* admin */
  admSample: function () { S.adm.reports = S.adm.reports.filter(function (r) { return !r.sample; }).concat(sampleSchool(M())); after(t('a_sample_loaded'), homeView()); },
  admSampleClear: function () { S.adm.reports = S.adm.reports.filter(function (r) { return !r.sample; }); after(t('a_sample_cleared'), 'classes'); },
  admRemove: function (id) { S.adm.reports = S.adm.reports.filter(function (r) { return r.id !== id; }); after(t('removed')); },
  watch: function (k) { ui.watch = k; ui.focusNext = 'seg-watch-' + k; render(); },
  watchCsv: function () {
    var rows = [[t('student'), t('teacher'), t('period'), t('average'), t('lvl_practice'), t('recorded')]];
    watchList(ui.watch).forEach(function (x) { rows.push([x.name, x.teacher, x.period, x.sm.avg == null ? '' : x.sm.avg, x.sm.practice, x.sm.n + '/' + x.sm.total]); });
    download('gm-students-to-watch-' + S.mod + '-' + todayISO() + '.csv', '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'text/csv'); after(t('downloaded'));
  },
  watchPrint: function () { printHTML(admPrintHTML('watch')); },
  admPrint: function () { printHTML(admPrintHTML('overview')); }
};
function useKidCode(codes) {
  var c = codes[0], switched = c.mod !== S.mod;
  S.kid.scores[c.mod] = c.scores; delete S.kid.sample[c.mod]; S.kid.u = c.u || new Date().toISOString();
  if (!trim(S.child) && c.name) S.child = c.name;
  if (switched && modReady(c.mod)) S.mod = c.mod;
  ui.err = ''; save();
  loadModule(S.mod, function () { flash('ok', t('kid_loaded', { child: kid() }) + (switched ? ' ' + t('mod_switched', { mod: modLabel(S.mod) }) : '')); go('home', true); });
}
function readProfile() {
  var r = S.role;
  if (byId('f-name')) S.name = trim(val('f-name'));
  if (r === 'student' && byId('f-period')) S.period = trim(val('f-period'));
  if (r === 'teacher' && byId('f-periods')) S.periods = val('f-periods').split(/[,;]/).map(trim).filter(Boolean);
  if ((r === 'teacher' || r === 'admin') && byId('f-school')) S.school = trim(val('f-school'));
  if (r === 'parent' && byId('f-child')) S.child = trim(val('f-child'));
  if (r === 'admin' && byId('f-sub')) S.sub = val('f-sub');
}

/* ---------- changes (data-chg) ---------- */
var CHANGE = {
  pickGrade: function (el) { ui.pickGrade = el.value; ui.focusNext = 'f-grade'; render(); },
  planDone: function (el) { var n = +el.getAttribute('data-id'), dm = doneMap(); if (el.checked) dm[n] = todayISO(); else delete dm[n]; save(); ui.focusNext = null; render(); },
  practiced: function (el) { var n = +el.getAttribute('data-id'); if (el.checked) practiced()[n] = todayISO(); else delete practiced()[n]; save(); ui.focusNext = null; render(); },
  homeDone: function (el) { var n = +el.getAttribute('data-id'); if (el.checked) homeDone()[n] = todayISO(); else delete homeDone()[n]; save(); flash('ok', el.checked ? t('p_did_saved') : t('saved')); render(); },
  pickLesson: function (el) { ui.lesson = +el.value; ui.focusNext = 'f-lesson'; render(); },
  outOf: function (el) { ui.outOf = trim(el.value) || '10'; ui.focusNext = 'f-outof'; render(); },
  restoreFile: function (el) {
    readFiles(el.files, function (txts) {
      var P = parseAny(txts[0]);
      if (P && P.kind === 'backup') { var l = S.lang; S = fill(P.state); S.lang = l; S.langChosen = true; ui.view = null; save(); flash('ok', t('restored')); render(true); return; }
      if (P && P.kind === 'codes' && P.list[0]) { var c = P.list[0]; S.role = 'student'; S.name = S.name || c.name; S.period = S.period || c.period; S.stu.scores[c.mod] = c.scores; S.mod = modReady(c.mod) ? c.mod : S.mod; S.setup = !!S.name; ui.view = null; save(); flash('ok', t('restored')); render(true); return; }
      flash('err', t('bad_file')); render();
    });
  },
  classFiles: function (el) { readFiles(el.files, function (txts) { useImport(txts, function (codes) { var r = addFromCodes(codes); after(r.msg); }, null, 'bad_file'); }); },
  kidFile: function (el) { readFiles(el.files, function (txts) { useImport(txts, useKidCode, null, 'bad_file'); }); },
  admFiles: function (el) {
    readFiles(el.files, function (txts) {
      useImport(txts, null, function (reports, bad) {
        var had = admSample();
        S.adm.reports = S.adm.reports.filter(function (r) { return !r.sample; });
        reports.forEach(function (R) {
          S.adm.reports = S.adm.reports.filter(function (x) { return !(x.teacher === R.teacher && x.mod === R.mod); });
          S.adm.reports.push(R);
        });
        if (!reportsHere().length && modReady(reports[0].mod)) S.mod = reports[0].mod;
        save();
        loadModule(S.mod, function () { flash('ok', t('a_imported', { n: reports.length }) + (bad ? ' ' + t('a_skipped', { n: bad }) : '') + (had ? ' ' + t('sample_removed') : '')); render(); });
      }, 'a_bad_file');
    });
  }
};

/* ---------- events ---------- */
function actEl(el) { while (el && el !== document) { if (el.getAttribute && el.getAttribute('data-act')) return el; el = el.parentNode; } return null; }
document.addEventListener('click', function (e) {
  var el = actEl(e.target); if (!el || el.getAttribute('aria-disabled') === 'true' && el.getAttribute('data-act') !== 'pickMod') return;
  var a = el.getAttribute('data-act'); if (!ACT[a]) return;
  if (a !== 'copyCode') ui.flash = a === 'go' ? null : ui.flash;
  ACT[a](el.getAttribute('data-id'), el);
}, false);
document.addEventListener('change', function (e) {
  var el = e.target, k = el && el.getAttribute && el.getAttribute('data-chg');
  if (k && CHANGE[k]) { ui.flash = null; CHANGE[k](el); }
}, false);
document.addEventListener('keydown', function (e) {
  var el = e.target;
  if (e.key === 'Enter' && el && el.getAttribute && el.getAttribute('data-enter')) {
    var a = el.getAttribute('data-enter'); if (!ACT[a]) return;
    e.preventDefault(); ACT[a](el.getAttribute('data-id'), el);
  }
}, false);
document.addEventListener('input', function (e) {
  var el = e.target; if (!el || !el.getAttribute) return;
  var n = el.getAttribute('data-draft'), id = el.getAttribute('data-tdraft');
  if (!n && !id) return;
  var clean = el.value.replace(/[^0-9.,]/g, '');
  if (clean !== el.value) el.value = clean;
  if (n) {
    var ctx = el.getAttribute('data-ctx'); if (!ui.drafts[ctx]) ui.drafts[ctx] = {}; if (!ui.drafts[ctx][n]) ui.drafts[ctx][n] = {};
    ui.drafts[ctx][n][el.getAttribute('data-field')] = el.value;
    var row = byId('row-' + el.id.replace(/-t$/, '')); if (row) row.className = 'lrow' + (isDirty(ctx, +n) ? ' dirty' : '');
    refreshBar(ctx);
  } else {
    var k = 'L' + ui.lesson; if (!ui.drafts[k]) ui.drafts[k] = {}; ui.drafts[k][id] = el.value;
    if (el.parentNode && el.parentNode.parentNode) el.parentNode.parentNode.className = 'erow dirty';
    var c = Object.keys(ui.drafts[k]).length, bar = byId('bar-L'), b = byId('b-saveLesson');
    if (bar) { bar.textContent = t(c === 1 ? 'pending_1' : 'pending_n', { n: c }); bar.className = 'bar-text has'; }
    if (b) b.className = 'btn btn-pri';
  }
}, false);
window.onbeforeunload = function (e) {
  var any = false, k;
  for (k in ui.drafts) if (ui.drafts.hasOwnProperty(k)) { if (k.charAt(0) === 'L' ? Object.keys(ui.drafts[k]).length : (M() && pendingCount(k))) any = true; }
  if (!any) return; e.returnValue = ' '; return ' ';
};

loadModule(S.mod, function () { render(true); });
