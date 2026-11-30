/* GM Success Tracker v9 — shared interface: words, building blocks, app shell, onboarding, settings */
'use strict';

var ui = { view: null, flash: null, msg: '', drafts: {}, errs: {}, open: {}, focusNext: null, stuId: null, lesson: null, outOf: '10', per: 'all',
  pending: null, confirm: null, watch: 'low', helpPick: null, err: '', setupErr: '', pickGrade: null, fam2: '', showCode: {} };

/* ---------- words ---------- */
function t(k, vars) {
  var s = STR[S.lang][k]; if (s == null) s = STR.en[k] != null ? STR.en[k] : k;
  if (vars) for (var v in vars) if (vars.hasOwnProperty(v)) s = s.split('{' + v + '}').join(vars[v]);
  return s;
}
function tl(o) { return o ? (o[S.lang] || o.en || '') : ''; }   /* pick the right language from a data object */
function joinNums(a) {
  var s = a.map(String); if (!s.length) return '';
  if (s.length === 1) return s[0];
  var and = S.lang === 'es' ? ' y ' : (s.length === 2 ? ' and ' : ', and ');
  return s.slice(0, -1).join(', ') + and + s[s.length - 1];
}
function numStr(x) { var s = String(x); return S.lang === 'en' ? s : s.replace('.', ','); }
function scoreText(sc) { return sc.t === 100 ? numStr(sc.c) + '%' : numStr(sc.c) + ' ' + t('of') + ' ' + numStr(sc.t); }
var MONTHS = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] };
function fmtDate(iso) { if (!validISO(iso)) return ''; var d = dateOf(iso), m = MONTHS[S.lang][d.getMonth()]; return S.lang === 'en' ? m + ' ' + d.getDate() + ', ' + d.getFullYear() : d.getDate() + ' de ' + m + ' de ' + d.getFullYear(); }
function fmtShort(d) { var m = MONTHS[S.lang][d.getMonth()].slice(0, 3); return S.lang === 'en' ? m + ' ' + d.getDate() : d.getDate() + ' ' + m; }

/* ---------- module words ---------- */
function gradeName(k) { var g = gradeOf(k); return g ? tl(g) : k; }
function modLabel(id) { var p = modParts(id); return p ? gradeName(p.g) + ' · ' + t('module_n', { n: p.n }) : id; }
function modShort(id) { var p = modParts(id), g = p && gradeOf(p.g); return p ? (g ? g.short[S.lang] : p.g) + ' M' + p.n : id; }
function modTitle(id) { var m = MODS[id]; return m ? tl(m.title) : ''; }
function lTitle(L) { return L[S.lang] || L.en; }
function lObjs(L) { return L['o' + S.lang] || L.oen; }
function topic(k) { var m = M(); for (var i = 0; i < m.topics.length; i++) if (m.topics[i].k === k) return m.topics[i]; return m.topics[0]; }
function lessonByN(n) { var m = M(); for (var i = 0; i < m.lessons.length; i++) if (m.lessons[i].n === +n) return m.lessons[i]; return null; }
function adCode(a) { return (M().adPrefix || 'AD') + a.id; }

/* ---------- building blocks ---------- */
function btn(act, label, o) {
  o = o || {};
  return '<button type="button" class="btn ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : ' id="b-' + act + (o.data != null ? '-' + esc(o.data) : '') + '"') +
    ' data-act="' + act + '"' + (o.data != null ? ' data-id="' + esc(o.data) + '"' : '') + (o.label ? ' aria-label="' + esc(o.label) + '"' : '') + '>' + (o.icon || '') + esc(label) + '</button>';
}
function seg(act, items, current, label) {
  var h = '<div class="seg" id="seg-' + act + '" role="group" aria-label="' + esc(label) + '">';
  items.forEach(function (it) { h += '<button type="button" id="seg-' + act + '-' + it[0] + '" data-act="' + act + '" data-id="' + it[0] + '" aria-pressed="' + (String(current) === String(it[0])) + '">' + esc(it[1]) + '</button>'; });
  return h + '</div>';
}
function numBox(L) { var T = topic(L.topic); return '<div class="lnum" style="background:' + T.tint + ';color:' + T.text + '" aria-hidden="true">' + L.n + '</div>'; }
function ttag(L) { var T = topic(L.topic); return '<span class="ttag"><i style="background:' + T.sq + '"></i>' + esc(tl(T)) + '</span>'; }
function badge(p) { var l = level(p); return '<span class="pill p-' + l + '"><i></i>' + esc(t('lvl_' + l)) + (p != null ? '<b>' + p + '%</b>' : '') + '</span>'; }
function countPill(k, n) { return '<span class="pill p-' + k + '"><i></i>' + esc(t('lvl_' + k)) + '<b>' + n + '</b></span>'; }
function legend() { return '<div class="legend">' + ['got', 'almost', 'practice', 'none'].map(function (k) { return '<span><span class="pill p-' + k + '"><i></i>' + esc(t('lvl_' + k)) + '</span></span>'; }).join('') + '<span class="muted small">' + esc(t('legend_rule', { got: LEVELS.got, almost: LEVELS.almost })) + '</span></div>'; }
function kpi(label, value, sub) { return '<div class="kpi"><span>' + esc(label) + '</span><b>' + value + (sub ? ' <small>' + sub + '</small>' : '') + '</b></div>'; }
function pageHead(title, sub, right) { return '<div class="page-head"><div><h1 id="h-main" tabindex="-1">' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right ? '<div class="head-btns">' + right + '</div>' : '') + '</div>'; }
function card(title, body, o) { o = o || {}; return '<section class="card ' + (o.cls || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' + (title ? '<div class="card-head"><div><h2>' + esc(title) + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.right || '') + '</div>' : '') + body + '</section>'; }
function objList(L) { return '<ul class="objs">' + lObjs(L).map(function (o) { return '<li>' + math(o) + '</li>'; }).join('') + '</ul>'; }
function lessonLine(L, extra) {
  return '<div class="fitem">' + numBox(L) + '<div class="fbody"><div class="ltitle"><span class="sr">' + esc(t('lesson_n', { n: L.n })) + ': </span>' + math(lTitle(L)) + (L.optional ? '<span class="opt">' + esc(t('optional')) + '</span>' : '') + '</div>' +
    '<div class="lmeta">' + ttag(L) + (extra || '') + '</div></div></div>';
}
function topicBars(scores) {
  var h = '';
  M().topics.forEach(function (T) {
    var a = topicAvg(scores, T.k), w = a.avg == null ? 0 : a.avg, col = a.avg == null ? '#C9CED5' : a.avg >= LEVELS.got ? '#2F8F7B' : a.avg >= LEVELS.almost ? '#C9A227' : '#C2456A';
    h += '<div class="tbar"><div class="tn"><i style="background:' + T.sq + '"></i><span class="tn-name">' + esc(tl(T)) + '</span><small>' + esc(t('n_of_m', { n: a.n, m: a.total })) + '</small></div>' +
      '<div class="track" aria-hidden="true"><div style="width:' + w + '%;background:' + col + '"></div></div><div class="tv">' + badge(a.avg) + '</div></div>';
  });
  return h;
}
function lessonMap(scores, act) {
  var h = '<div class="lmap" role="list">';
  M().lessons.forEach(function (L) {
    var p = pct(scores && scores[L.n]), l = level(p);
    h += '<button type="button" role="listitem" class="mcell m-' + l + '" data-act="' + (act || 'noop') + '" data-id="' + L.n + '" aria-label="' + esc(t('lesson_n', { n: L.n }) + ': ' + t('lvl_' + l) + (p != null ? ', ' + p + '%' : '')) + '"><span class="mn">' + L.n + '</span><span class="ms" aria-hidden="true">' + SYM[l] + '</span></button>';
  });
  return h + '</div>';
}
function flashHTML() { return ui.flash ? '<div class="flash ' + ui.flash.kind + '" role="status">' + esc(ui.flash.text) + '</div>' : ''; }
function flash(kind, text) { ui.flash = { kind: kind, text: text }; ui.msg = text; }
function emptyState(title, body, actions) { return '<section class="card empty"><h2>' + esc(title) + '</h2><p>' + body + '</p><div class="row">' + actions + '</div></section>'; }
function sampleBanner(text, act, label) { return '<div class="samplebar" role="note"><span><b>' + esc(t('sample_tag')) + '</b> ' + esc(text) + '</span>' + btn(act, label, { cls: 'btn-small btn-pri' }) + '</div>'; }
function fileInput(id, chg, label, multi, accept) {
  return '<div class="filepick"><input type="file" id="' + id + '" class="sr" data-chg="' + chg + '"' + (multi ? ' multiple' : '') + ' accept="' + (accept || '.json,.txt,application/json,text/plain') + '"><label for="' + id + '" class="btn">' + ICON.file + esc(label) + '</label></div>';
}

/* ---------- icons ---------- */
function svg(p) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
var ICON = {
  home: svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
  edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'),
  plan: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  share: svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  grid: svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'),
  users: svg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>'),
  doc: svg('<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'),
  heart: svg('<path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z"/>'),
  chat: svg('<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>'),
  upload: svg('<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>'),
  alert: svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'),
  book: svg('<path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5z"/><path d="M4 19.5V21h16"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>'),
  dl: svg('<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>'),
  print: svg('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
  file: svg('<path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M13 2v7h7"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  layers: svg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>')
};

/* ---------- roles ---------- */
var ROLE_KEYS = ['student', 'teacher', 'parent', 'admin'];
var ADMIN_SUBS = ['principal', 'ap', 'doi', 'dos', 'counselor', 'coach', 'other'];
/* each role's tabs: [view, label key, icon]; admins see theirs in the order that fits their job */
function navItems() {
  if (S.role === 'student') return [['home', 'nav_s_home', 'home'], ['tickets', 'nav_s_tickets', 'edit'], ['plan', 'nav_s_plan', 'plan'], ['share', 'nav_s_share', 'share']];
  if (S.role === 'teacher') return [['class', 'nav_t_class', 'grid'], ['enter', 'nav_t_enter', 'edit'], ['students', 'nav_t_students', 'users'], ['plan', 'nav_plan', 'plan'], ['reports', 'nav_t_reports', 'doc']];
  if (S.role === 'parent') return [['home', 'nav_p_home', 'home'], ['plan', 'nav_plan', 'plan'], ['help', 'nav_p_help', 'heart'], ['talk', 'nav_p_talk', 'chat'], ['update', 'nav_p_update', 'upload']];
  var items = { overview: ['overview', 'nav_a_overview', 'grid'], watch: ['watch', 'nav_a_watch', 'alert'], lessons: ['lessons', 'nav_a_lessons', 'book'], plan: ['plan', 'nav_plan', 'plan'], classes: ['classes', 'nav_a_classes', 'layers'] };
  var order = (S.sub === 'counselor' || S.sub === 'dos') ? ['watch', 'overview', 'plan', 'lessons', 'classes'] : (S.sub === 'doi' || S.sub === 'coach' || S.sub === 'ap') ? ['lessons', 'overview', 'plan', 'watch', 'classes'] : ['overview', 'lessons', 'plan', 'watch', 'classes'];
  return order.map(function (k) { return items[k]; });
}
function homeView() { return navItems()[0][0]; }

/* ---------- app shell ---------- */
function banner() {
  var sq = ['#5563A9', '#6EC1D4', '#90549B', '#61B8A4', '#DC4C75', '#F4C155', '#DE5E36'];
  var h = '<div class="banner" aria-hidden="true">';
  sq.forEach(function (c, i) { h += '<i style="right:' + (i * .75) + 'rem;top:0;width:.75rem;height:.6rem;background:' + c + '"></i>'; });
  return h + '</div>';
}
function header() {
  var p = modParts(S.mod), g = p && gradeOf(p.g), ready = S.setup;
  var who = ready ? esc(t('role_' + S.role)) + (S.role === 'admin' && S.sub ? ' · ' + esc(t('sub_' + S.sub)) : '') : '';
  return '<header class="topbar"><div class="brand"><span class="brand-mark" aria-hidden="true">' + esc(ready && g ? g.k : '✓') + '</span><div><div class="brand-name">' + esc(t('app')) + '</div>' +
    '<div class="brand-sub">' + (ready ? '<b>' + esc(modLabel(S.mod)) + '</b>' + (modTitle(S.mod) ? ' — ' + esc(modTitle(S.mod)) : '') : esc(t('tagline'))) + '</div></div></div>' +
    '<div class="top-actions">' + (ready ? '<button type="button" class="chip modchip" data-act="go" data-id="module" id="b-modchip">' + ICON.layers + '<span>' + esc(modShort(S.mod)) + '</span><span class="sr"> — ' + esc(t('change_module')) + '</span></button>' : '') +
    seg('lang', [['en', 'EN'], ['es', 'ES']], S.lang, t('language')) +
    (ready ? '<button type="button" class="btn-quiet iconbtn" data-act="go" data-id="settings" id="b-settings" aria-label="' + esc(t('settings')) + '">' + ICON.gear + '</button>' : '') + '</div></header>' +
    (ready ? '<p class="whoami">' + (S.role === 'parent' ? esc(S.name) + (S.child ? ' · ' + esc(t('parent_of', { child: S.child })) : '') : who + (S.name ? ' · ' + esc(S.name) : '')) + '</p>' : '');
}
function nav() {
  var items = navItems(), h = '<nav class="tabsnav" aria-label="' + esc(t('sections')) + '"><ul class="tabs">', b = '<nav class="bottomnav" aria-label="' + esc(t('sections')) + '">';
  items.forEach(function (it) {
    var on = ui.view === it[0] || (ui.view === 'stu' && it[0] === 'students');
    h += '<li><button type="button" data-act="go" data-id="' + it[0] + '" id="tab-' + it[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + esc(t(it[1])) + '</button></li>';
    b += '<button type="button" data-act="go" data-id="' + it[0] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + ICON[it[2]] + '<span>' + esc(t(it[1] + '_s')) + '</span></button>';
  });
  return h + '</ul></nav>' + b + '</nav>';
}
function footer() { return '<footer class="foot"><span>' + esc(t('privacy')) + '</span><span>' + esc(t('app')) + ' · v10</span></footer>'; }

/* ---------- onboarding: language → role → details ---------- */
function vLang() {
  return '<main id="main" class="langpick"><h1 id="h-main" tabindex="-1"><span>Choose your language</span><span>Elige tu idioma</span></h1>' +
    '<div class="lang-opts"><button type="button" class="lang-opt" data-act="pickLang" data-id="en" id="pick-en"><b>English</b><span>Continue in English</span></button>' +
    '<button type="button" class="lang-opt" data-act="pickLang" data-id="es" id="pick-es"><b>Español</b><span>Continuar en español</span></button></div>' +
    '<p class="lang-note muted"><span>You can change it anytime at the top of the page.</span><span>Puedes cambiarlo cuando quieras en la parte de arriba.</span></p></main>';
}
function vRole() {
  var h = '<main id="main" class="welcome wide">' + '<h1 id="h-main" tabindex="-1">' + esc(t('role_q')) + '</h1><p class="muted">' + esc(t('role_q_sub')) + '</p><div class="roles">';
  ROLE_KEYS.forEach(function (k) {
    h += '<button type="button" class="role-card r-' + k + '" data-act="pickRole" data-id="' + k + '" id="role-' + k + '"><span class="role-ico">' + ICON[{ student: 'edit', teacher: 'grid', parent: 'heart', admin: 'layers' }[k]] + '</span>' +
      '<b>' + esc(t('role_' + k)) + '</b><span class="role-who">' + esc(t('role_' + k + '_who')) + '</span><ul>' + t('role_' + k + '_gets').split('|').map(function (x, i) { return i === 0 ? '<li class="li-plan"><b>' + esc(x) + '</b></li>' : '<li>' + esc(x) + '</li>'; }).join('') + '</ul></button>';
  });
  h += '</div><div class="w-alt">' + '<p>' + esc(t('have_backup')) + '</p>' + fileInput('w-restore', 'restoreFile', t('restore_file')) + '</div></main>';
  return h;
}
/* grade + module picker, used in setup, settings and the module screen */
function modPicker() {
  var cur = modParts(S.mod), gk = ui.pickGrade || (cur ? cur.g : '8'), g = gradeOf(gk) || GMST_CATALOG.grades[0], h = '';
  h += '<label for="f-grade">' + esc(t('f_grade')) + '</label><select id="f-grade" data-chg="pickGrade">';
  GMST_CATALOG.grades.forEach(function (x) { h += '<option value="' + x.k + '"' + (x.k === g.k ? ' selected' : '') + '>' + esc(tl(x)) + '</option>'; });
  h += '</select><p class="label" id="mods-l">' + esc(t('f_module')) + '</p><div class="modgrid" role="group" aria-labelledby="mods-l">';
  for (var n = 1; n <= g.modules; n++) {
    var id = modId(g.k, n), ok = modReady(id), on = id === S.mod;
    h += '<button type="button" class="modbtn' + (on ? ' on' : '') + '" data-act="pickMod" data-id="' + id + '"' + (ok ? '' : ' aria-disabled="true"') + ' aria-pressed="' + on + '" id="mod-' + id + '">' +
      '<b>' + esc(t('module_n', { n: n })) + '</b><span>' + esc(ok ? (MODS[id] ? tl(MODS[id].title) : t('mod_ready')) : t('mod_soon')) + '</span></button>';
  }
  h += '</div>';
  if (!GMST_CATALOG.ready.some(function (id) { return modParts(id).g === g.k; })) h += '<p class="note small">' + esc(t('grade_soon', { grade: tl(g) })) + '</p>';
  return h;
}
function field(id, label, value, hint, o) {
  o = o || {};
  return '<label for="' + id + '">' + esc(label) + (hint ? '<span class="hint">' + esc(hint) + '</span>' : '') + '</label>' +
    '<input type="text" id="' + id + '" value="' + esc(value || '') + '" autocomplete="' + (o.ac || 'off') + '"' + (o.req ? ' aria-required="true"' : '') + ' data-enter="' + (o.enter || '') + '">';
}
function vSetup() {
  var r = S.role, h = '<main id="main" class="welcome"><p class="eyebrow">' + esc(t('role_' + r)) + '</p><h1 id="h-main" tabindex="-1">' + esc(t('setup_' + r)) + '</h1><p class="muted">' + esc(t('setup_' + r + '_sub')) + '</p>';
  h += '<div class="card">';
  /* the name label always matches who is typing */
  h += field('f-name', t('name_' + r), S.name, t('name_' + r + '_hint'), { req: true, ac: 'name' });
  if (r === 'student') h += field('f-period', t('f_period'), S.period, t('f_period_hint'));
  if (r === 'teacher') h += field('f-periods', t('f_periods'), S.periods.join(', '), t('f_periods_hint')) + field('f-school', t('f_school'), S.school, t('optional'));
  if (r === 'parent') h += field('f-child', t('f_child'), S.child, t('f_child_hint'), { req: true });
  if (r === 'admin') {
    h += '<label for="f-sub">' + esc(t('f_sub')) + '<span class="hint">' + esc(t('f_sub_hint')) + '</span></label><select id="f-sub">';
    ADMIN_SUBS.forEach(function (k) { h += '<option value="' + k + '"' + (S.sub === k ? ' selected' : '') + '>' + esc(t('sub_' + k)) + '</option>'; });
    h += '</select>' + field('f-school', t('f_school'), S.school, t('optional'));
  }
  h += '</div><div class="card">' + modPicker() + '</div>';
  if (ui.setupErr) h += '<p class="warn" id="setup-err" tabindex="-1">' + esc(ui.setupErr) + '</p>';
  h += '<div class="row">' + btn('finishSetup', t('start'), { cls: 'btn-pri' }) + btn('backRole', t('back_role'), { cls: 'btn-quiet' }) + '</div></main>';
  return h;
}

/* ---------- settings + module screen ---------- */
function vModule() {
  return '<main id="main">' + pageHead(t('change_module'), esc(t('change_module_sub'))) + '<div class="card">' + modPicker() + '</div>' +
    '<div class="row">' + btn('go', t('done'), { cls: 'btn-pri', data: homeView(), id: 'b-modDone' }) + '</div></main>';
}
function vSettings() {
  var r = S.role, h = '<main id="main">' + pageHead(t('settings'), '') + flashHTML();
  var f = field('f-name', t('name_' + r), S.name, '', { ac: 'name' });
  if (r === 'student') f += field('f-period', t('f_period'), S.period);
  if (r === 'teacher') f += field('f-periods', t('f_periods'), S.periods.join(', '), t('f_periods_hint')) + field('f-school', t('f_school'), S.school);
  if (r === 'parent') f += field('f-child', t('f_child'), S.child);
  if (r === 'admin') {
    f += '<label for="f-sub">' + esc(t('f_sub')) + '</label><select id="f-sub">';
    ADMIN_SUBS.forEach(function (k) { f += '<option value="' + k + '"' + (S.sub === k ? ' selected' : '') + '>' + esc(t('sub_' + k)) + '</option>'; });
    f += '</select>' + field('f-school', t('f_school'), S.school);
  }
  h += card(t('set_profile'), f + '<div class="row" style="margin-top:1rem">' + btn('saveSettings', t('save'), { cls: 'btn-pri' }) + '</div>');
  h += card(t('set_role'), '<p class="muted small">' + esc(t('set_role_b')) + '</p><div class="row">' + btn('switchRole', t('switch_role')) + '</div>');
  h += card(t('set_data'), '<p class="muted small">' + esc(t('set_data_b')) + '</p><div class="row">' + btn('backup', t('backup'), { icon: ICON.dl }) + '</div>' +
    '<p class="label">' + esc(t('restore_title')) + '</p>' + fileInput('s-restore', 'restoreFile', t('restore_file')) +
    (ui.confirm === 'erase' ? '<div class="confirm"><p>' + esc(t('erase_q')) + '</p>' + btn('eraseYes', t('erase_yes'), { cls: 'btn-danger' }) + btn('confirmNo', t('cancel')) + '</div>' : '<div class="row" style="margin-top:1rem">' + btn('erase', t('erase'), { cls: 'btn-danger' }) + '</div>'));
  h += card(t('set_install'), '<p class="small">' + esc(t('set_install_b')) + '</p>');
  return h + '</main>';
}

/* ---------- score entry list (students record their own; parents and teachers can type from papers) ----------
   ctx: 'stu' (student's own), 'kid' (parent's child), 't:<id>' (one student in a teacher's class) */
function ctxScores(ctx, create) {
  var box;
  if (ctx === 'stu') box = S.stu.scores;
  else if (ctx === 'kid') box = S.kid.scores;
  else { var s = stuById(ctx.slice(2)); if (!s) return {}; box = s.scores; }
  if (!box[S.mod] && create) box[S.mod] = {};
  return box[S.mod] || {};
}
function draftOf(ctx, n) { return ui.drafts[ctx] && ui.drafts[ctx][n]; }
function rowVals(ctx, n) {
  var sc = ctxScores(ctx)[n], d = draftOf(ctx, n) || {};
  return { c: d.c != null ? d.c : sc ? (S.entryMode === 'pct' ? String(pct(sc)) : String(sc.c)) : '', t: d.t != null ? d.t : sc ? String(sc.t) : '' };
}
function isDirty(ctx, n) {
  var d = draftOf(ctx, n); if (!d) return false;
  var sc = ctxScores(ctx)[n], v = rowVals(ctx, n);
  if (!sc) return trim(v.c) !== '';
  return S.entryMode === 'pct' ? parseNum(v.c) !== pct(sc) : (parseNum(v.c) !== sc.c || (trim(v.t) !== '' && parseNum(v.t) !== sc.t));
}
function pendingCount(ctx) { var c = 0; if (!M()) return 0; M().lessons.forEach(function (L) { if (isDirty(ctx, L.n)) c++; }); return c; }
function entryRow(ctx, L) {
  var sc = ctxScores(ctx)[L.n], v = rowVals(ctx, L.n), p = pct(sc), dirty = isDirty(ctx, L.n), err = ui.errs[ctx + L.n], cid = 'e-' + ctx.replace(':', '_') + '-' + L.n;
  var entry = S.entryMode === 'pct'
    ? '<div class="entry"><input type="text" inputmode="decimal" id="' + cid + '" value="' + esc(v.c) + '" data-draft="' + L.n + '" data-ctx="' + ctx + '" data-field="c" aria-label="' + esc(t('lesson_n', { n: L.n }) + ', ' + t('percent')) + '" data-enter="nextRow"><span class="suffix">%</span></div>'
    : '<div class="entry"><input type="text" inputmode="decimal" id="' + cid + '" value="' + esc(v.c) + '" data-draft="' + L.n + '" data-ctx="' + ctx + '" data-field="c" aria-label="' + esc(t('lesson_n', { n: L.n }) + ', ' + t('correct')) + '" data-enter="nextRow"><span class="of">' + esc(t('of')) + '</span>' +
      '<input type="text" inputmode="decimal" id="' + cid + '-t" value="' + esc(v.t) + '" placeholder="10" data-draft="' + L.n + '" data-ctx="' + ctx + '" data-field="t" aria-label="' + esc(t('lesson_n', { n: L.n }) + ', ' + t('total')) + '" data-enter="nextRow"></div>';
  return '<div class="lrow' + (dirty ? ' dirty' : sc ? ' saved' : '') + '" id="row-' + cid + '"><div class="c-num">' + numBox(L) + '</div>' +
    '<div class="c-body"><div class="ltitle">' + math(lTitle(L)) + (L.optional ? '<span class="opt">' + esc(t('optional')) + '</span>' : '') + '</div><div class="lmeta">' + ttag(L) +
    '<button type="button" class="btn-link" data-act="toggleObj" data-id="' + L.n + '" aria-expanded="' + !!ui.open[L.n] + '">' + esc(t(ui.open[L.n] ? 'hide_obj' : 'show_obj')) + '</button></div>' + (ui.open[L.n] ? objList(L) : '') + '</div>' +
    '<div class="c-status">' + (dirty ? '<span class="pill p-none">' + esc(t('unsaved')) + '</span>' : badge(p)) + '</div><div class="c-entry">' + entry + '</div>' +
    '<div class="c-act">' + (sc ? '<button type="button" class="btn-quiet" data-act="clearScore" data-id="' + L.n + '" data-ctx="' + ctx + '" aria-label="' + esc(t('clear_n', { n: L.n })) + '">✕</button>' : '') + '</div>' +
    (err ? '<p class="warn entry-err" id="err-' + cid + '">' + esc(err) + '</p>' : '') + '</div>';
}
function entryList(ctx, intro) {
  var h = '<div class="toolbar"><div>' + (intro || '') + '</div><div><span class="lbl">' + esc(t('enter_as')) + '</span>' + seg('mode', [['points', t('mode_points')], ['pct', t('mode_pct')]], S.entryMode, t('enter_as')) + '</div></div>';
  h += '<div class="list"><div class="list-head"><span class="c-num">#</span><span class="c-body">' + esc(t('lesson')) + '</span><span class="c-status">' + esc(t('status')) + '</span><span class="c-entry">' + esc(t('score')) + '</span><span class="c-act"></span></div>';
  M().lessons.forEach(function (L) { h += entryRow(ctx, L); });
  var n = pendingCount(ctx);
  h += '</div><div class="savebar" role="region" aria-label="' + esc(t('save_all')) + '"><span class="bar-text' + (n ? ' has' : '') + '" id="bar-' + ctx.replace(':', '_') + '">' + esc(n ? t(n === 1 ? 'pending_1' : 'pending_n', { n: n }) : t('pending_0')) + '</span>' +
    '<button type="button" class="btn btn-pri' + (n ? '' : ' is-off') + '" data-act="saveAll" data-ctx="' + ctx + '" id="b-saveAll">' + esc(t('save_all')) + '</button></div>';
  return h;
}
/* returns the number saved, or -1 when something needs fixing */
function saveDrafts(ctx) {
  var box = ctxScores(ctx, true), bad = null, saved = 0, d = ui.drafts[ctx] || {};
  M().lessons.forEach(function (L) {
    if (!isDirty(ctx, L.n)) return;
    var v = rowVals(ctx, L.n), c = parseNum(v.c), tt = S.entryMode === 'pct' ? 100 : (trim(v.t) === '' ? 10 : parseNum(v.t)), err = '';
    if (trim(v.c) === '') { delete box[L.n]; delete d[L.n]; return; }
    if (isNaN(c) || isNaN(tt)) err = t('err_num');
    else if (tt <= 0) err = t('err_total');
    else if (c > tt) err = S.entryMode === 'pct' ? t('err_pct') : t('err_more', { c: numStr(c), t: numStr(tt) });
    if (err) { ui.errs[ctx + L.n] = err; if (!bad) bad = L.n; return; }
    delete ui.errs[ctx + L.n];
    box[L.n] = { c: c, t: tt, d: (box[L.n] && box[L.n].d) || todayISO() }; delete d[L.n]; saved++;
  });
  return bad ? -bad : saved;
}

/* ---------- print ---------- */
function printHTML(html) { byId('print').innerHTML = html; window.print(); }
