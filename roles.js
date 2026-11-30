/* GM Success Tracker v9 — what each person sees
   Student: record Exit Tickets, see what to practice, make a plan, share with the teacher.
   Teacher: no Exit Tickets of their own. Class roster, whole-class score entry, reteach groups, reports.
   Family: understand the child's progress in plain words, help at home, talk with the teacher.
   Admin: combine teachers' class reports, see patterns, find students who need support. */
'use strict';

function withLang(l, fn) { var o = S.lang; S.lang = l; try { return fn(); } finally { S.lang = o; } }
function stuById(id) { for (var i = 0; i < S.cls.students.length; i++) if (S.cls.students[i].id === id) return S.cls.students[i]; return null; }

/* ================= STUDENT ================= */
function myScores() { return ctxScores('stu'); }
function practiced() { if (!S.stu.practiced[S.mod]) S.stu.practiced[S.mod] = {}; return S.stu.practiced[S.mod]; }
function focusItem(x, withCheck) {
  var L = x.L, done = !!practiced()[L.n];
  return '<div class="fitem' + (done && withCheck ? ' done' : '') + '">' + numBox(L) + '<div class="fbody"><div class="ltitle">' + math(lTitle(L)) + '</div>' +
    '<div class="lmeta">' + badge(x.p) + '<span>' + esc(scoreText(x.sc)) + '</span>' + ttag(L) + '</div>' + objList(L) +
    (withCheck ? '<label class="check"><input type="checkbox" data-chg="practiced" data-id="' + L.n + '"' + (done ? ' checked' : '') + '>' + esc(t('i_practiced')) + '</label>' : '') + '</div></div>';
}
function startSteps(key, steps, actions) {
  if (S.done[key]) return '';
  return '<section class="card start"><div class="card-head"><div><p class="eyebrow">' + esc(t('getting_started')) + '</p><h2>' + esc(t(key + '_t')) + '</h2></div>' +
    '<button type="button" class="btn-quiet small" data-act="dismiss" data-id="' + key + '">' + esc(t('hide')) + '</button></div><ol class="steps">' +
    steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' + (actions ? '<div class="row">' + actions + '</div>' : '') + '</section>';
}
function vSHome() {
  var sc = myScores(), s = summary(sc), lv = levels(sc), h = '<main id="main">';
  h += pageHead(t('s_home_t', { name: firstName(S.name) }), esc(t('s_home_sub')));
  h += flashHTML() + planCta();
  h += startSteps('s_start', [esc(t('s_step1')), esc(t('s_step2')), esc(t('s_step3'))], '');
  if (!s.n) return h + emptyState(t('s_empty_t'), esc(t('s_empty_b', { n: s.total })), btn('go', t('s_record_first'), { cls: 'btn-pri', data: 'tickets', id: 'b-empty-go' }) + btn('stuSample', t('try_sample'), { id: 'b-stuSample' })) + '</main>';
  var w = weakTopic(sc);
  h += '<div class="kpis">' + kpi(t('recorded'), s.n, '/ ' + s.total) + kpi(t('average'), s.avg + '%') + kpi(t('lvl_practice'), s.practice) + kpi(t('lvl_got'), s.got) + '</div>';
  h += '<section class="card hero"><p class="eyebrow">' + esc(t('s_focus')) + '</p>';
  if (lv.practice.length) h += '<p class="headline">' + esc(t('s_focus_p', { n: lv.practice.length })) + '</p>';
  else if (lv.almost.length) h += '<p class="headline">' + esc(t('s_focus_a')) + '</p>';
  else h += '<p class="headline">' + esc(t('s_focus_g')) + '</p>';
  if (w) h += '<p class="subline">' + esc(t('weak_topic')) + ' <b>' + esc(tl(w.T)) + '</b> ' + badge(w.avg) + '</p>';
  h += '<p class="map-title">' + esc(t('map_title')) + ' <span class="muted">' + esc(t('map_hint')) + '</span></p>' + lessonMap(sc, 'gotoLesson') + legend() + '</section>';
  if (lv.practice.length) h += card(t('sec_practice'), lv.practice.map(function (x) { return focusItem(x, true); }).join(''), { cls: 'accent', sub: esc(t('sec_practice_sub')) });
  if (lv.almost.length) h += card(t('sec_almost'), lv.almost.map(function (x) { return focusItem(x, true); }).join(''), { sub: esc(t('sec_almost_sub')) });
  h += card(t('sec_topics'), topicBars(sc));
  h += adCard(function (a) { return adAvg(sc, a).avg; });
  if (lv.none.length) h += card(t('sec_missing'), '<p>' + esc(t('sec_missing_b', { list: joinNums(lv.none.map(function (x) { return x.L.n; })) })) + '</p>' + btn('go', t('nav_s_tickets'), { data: 'tickets', id: 'b-missing-go' }));
  return h + '</main>';
}
function adCard(avgFn, title) {
  var m = M(); if (!m.ads.length) return '';
  var h = '<p class="ad-intro">' + esc(t('ad_intro')) + '</p>';
  m.ads.forEach(function (a) {
    var p = avgFn(a);
    h += '<div class="adrow"><div class="adcode">' + esc(adCode(a)) + '</div><div class="adbody"><div class="adtext">' + bold(tl(a)) + '</div><div class="adls"><span class="adls-lbl">' + esc(t('lessons')) + '</span>' +
      a.lessons.map(function (n) { return '<span class="nchip">' + n + '</span>'; }).join('') + '</div></div><div class="adstat">' + badge(p) + '</div></div>';
  });
  return '<section class="card"><h2>' + esc(title || t('sec_ads')) + '</h2>' + h + '</section>';
}
function vSTickets() {
  return '<main id="main">' + pageHead(t('s_tickets_t'), esc(t('s_tickets_sub'))) + flashHTML() + entryList('stu') + '</main>';
}
/* ================= STUDY PLAN (every role) =================
   One engine, four points of view. Practice lessons count double, Review lessons once,
   spread over the weeks before the module test.
   Student: their own plan. Family: the child's plan, practiced together at home.
   Teacher: a class review plan with small-group names. School leader: a school-wide intervention plan. */
function planStore() { return S.role === 'teacher' ? S.cls.plan : S.role === 'parent' ? S.kid.plan : S.role === 'admin' ? S.adm.plan : S.stu.plan; }
function planOf() { return planStore()[S.mod] || null; }
function doneMap() {
  if (S.role === 'student') return practiced();
  if (S.role === 'parent') return homeDone();
  var g = S.role === 'teacher' ? S.cls : S.adm; if (!g.pdone[S.mod]) g.pdone[S.mod] = {}; return g.pdone[S.mod];
}
function planCtx() {
  var r = S.role;
  if (r === 'student') return { sc: myScores(), who: S.name + (S.period ? ' · ' + S.period : '') };
  if (r === 'parent') return { sc: kidScores(), who: S.child };
  if (r === 'teacher') {
    var list = clsList();
    return { sc: aggScores(list.map(function (s) { return s.scores[S.mod] || {}; })), who: S.name + (S.cls.period !== 'all' ? ' · ' + t('period') + ' ' + S.cls.period : ''),
      extra: function (L) {
        var names = list.filter(function (s) { var p = pct((s.scores[S.mod] || {})[L.n]); return p != null && p < LEVELS.almost; }).map(function (s) { return s.name; });
        return names.length ? '<p class="rm-obj"><b>' + esc(t('plan_group')) + '</b> ' + names.map(esc).join(', ') + '</p>' : '';
      } };
  }
  var st = admStudents(), R = reportsHere();
  return { sc: aggScores(st.map(function (x) { return x.scores; })), who: S.school || S.name,
    extra: function (L) {
      var ps = st.map(function (x) { return pct(x.scores[L.n]); }).filter(function (p) { return p != null; }), low = ps.filter(function (p) { return p < LEVELS.almost; }).length;
      var cls = R.filter(function (r) { var a = avgOf(r.students.map(function (s) { return pct(s.scores[L.n]); })); return a != null && a < LEVELS.almost; }).map(function (r) { return r.teacher; });
      return '<p class="rm-obj"><b>' + esc(t('a_low_share', { n: low, m: ps.length })) + '</b>' + (cls.length ? ' · ' + esc(t('plan_classes')) + ' ' + cls.map(esc).join(', ') : '') + '</p>';
    } };
}
function planWeeks(P) { if (P.tl === 'd') { var d = daysUntil(P.date); return Math.max(1, Math.min(10, Math.ceil(d / 7))); } return P.tl === 4 ? 4 : 2; }
function buildPlan(sc, P) {
  var W = planWeeks(P), lv = levels(sc), start = today0(), test = P.tl === 'd' ? dateOf(P.date) : addDays(start, 7 * W);
  var q = [], total = 0, weeks = [], focusW = W <= 2 ? W : W - 1;
  lv.practice.forEach(function (x) { q.push({ x: x, k: 'practice', w: 2 }); total += 2; });
  lv.almost.forEach(function (x) { q.push({ x: x, k: 'almost', w: 1 }); total += 1; });
  for (var i = 0; i < W; i++) weeks.push({ n: i + 1, items: [], from: addDays(start, 7 * i), to: i === W - 1 ? addDays(test, -1) : addDays(start, 7 * i + 6), final: i === W - 1 });
  var acc = 0, share = total / focusW;
  q.forEach(function (it) { weeks[share ? Math.min(focusW - 1, Math.floor((acc + 1e-9) / share)) : 0].items.push(it); acc += it.w; });
  return { W: W, weeks: weeks, lv: lv, test: test, start: start };
}
/* onScreen: real checkboxes; on paper: empty boxes to tick by hand */
function planHTML(onScreen) {
  var P = planOf(), C = planCtx(), R = buildPlan(C.sc, P), r = S.role, dm = doneMap(), kname = firstName(S.child) || t('your_child');
  var h = '<article class="rm"><header class="rm-head"><div><p class="rm-app">' + esc(t('app')) + ' · ' + esc(modLabel(S.mod)) + '</p><h2>' + esc(t('plan_head_' + r, { n: R.W, child: kname })) + '</h2><p class="rm-name">' + esc(C.who) + '</p></div>' +
    '<div class="rm-dates"><b>' + esc(t('plan_test', { date: fmtDate(isoOf(R.test)) })) + '</b><span>' + esc(t('plan_made', { date: fmtDate(todayISO()) })) + '</span></div></header>';
  R.weeks.forEach(function (wk) {
    h += '<section class="rm-week' + (wk.final ? ' final' : '') + '"><div class="rm-wh"><h3>' + esc(t('week_n', { n: wk.n })) + '</h3><span>' + esc(fmtShort(wk.from) + ' – ' + fmtShort(wk.to)) + '</span></div>';
    if (wk.items.length) {
      h += '<ul class="rm-list">';
      wk.items.forEach(function (it) {
        var L = it.x.L, done = dm[L.n];
        var box = onScreen ? '<input type="checkbox" class="rm-cb" data-chg="planDone" data-id="' + L.n + '"' + (done ? ' checked' : '') + ' aria-label="' + esc(t('plan_done_' + r) + ': ' + t('lesson_n', { n: L.n })) + '">'
          : '<span class="rm-box' + (done ? ' on' : '') + '" aria-hidden="true">' + (done ? '✓' : '') + '</span>';
        h += '<li class="rm-item' + (done && onScreen ? ' is-done' : '') + '">' + box + numBox(L) + '<div class="rm-body"><div class="rm-title">' + math(lTitle(L)) + '</div><div class="rm-meta"><span class="rm-task">' + esc(t((it.k === 'practice' ? 'task_p_' : 'task_a_') + r)) + '</span>' + badge(it.x.p) + '</div>' +
          '<p class="rm-obj">' + lObjs(L).map(math).join(' · ') + '</p>' + (C.extra ? C.extra(L) : '') + '</div></li>';
      });
      h += '</ul>';
    } else if (!wk.final) h += '<p class="rm-empty">' + esc(t('week_empty')) + '</p>';
    if (wk.final) h += '<p class="rm-goal">' + esc(t('goal_final_' + r, { child: kname })) + '</p>';
    if (wk.n === 1 && R.lv.none.length && R.lv.n) h += '<p class="rm-goal">' + esc(t('plan_missing_' + r, { list: joinNums(R.lv.none.map(function (x) { return x.L.n; })) })) + '</p>';
    h += '<div class="rm-check"><span>' + esc(t('checkin_on', { date: fmtShort(wk.to) })) + '</span><span>' + esc(t('initials')) + ': <i></i><i></i></span></div></section>';
  });
  return h + '</article>';
}
function hasPlanData() { var C = planCtx(); return levels(C.sc).n > 0; }
function vPlan() {
  var P = planOf(), r = S.role, kname = firstName(S.child) || t('your_child');
  var h = '<main id="main">' + pageHead(t('plan_t_' + r), esc(t('plan_sub_' + r, { child: kname })), P && !ui.planAsk ? btn('planChange', t('plan_change'), { cls: 'btn-small' }) + btn('planPrint', t('print'), { cls: 'btn-small', icon: ICON.print }) : '') + flashHTML();
  if (!P || ui.planAsk) {
    h += '<section class="card accent"><h2>' + esc(t('plan_q_' + r, { child: kname })) + '</h2><div class="tl-opts">' +
      '<button type="button" class="tl-opt" data-act="planPick" data-id="2" id="tl-2"><b>' + esc(t('weeks_n', { n: 2 })) + '</b><span>' + esc(t('tl_2')) + '</span></button>' +
      '<button type="button" class="tl-opt" data-act="planPick" data-id="4" id="tl-4"><b>' + esc(t('weeks_n', { n: 4 })) + '</b><span>' + esc(t('tl_4')) + '</span></button>' +
      '<div class="tl-opt tl-date"><b>' + esc(t('tl_date')) + '</b><label for="f-testdate">' + esc(t('tl_date_l')) + '</label><div class="tl-date-row"><input type="date" id="f-testdate" min="' + isoOf(addDays(today0(), 1)) + '" value="' + esc(P && P.date || '') + '">' + btn('planDate', t('make_plan'), { cls: 'btn-pri btn-small' }) + '</div>' +
      (ui.err ? '<p class="warn">' + esc(ui.err) + '</p>' : '') + '</div></div><p class="small muted" style="margin-top:.8rem">' + esc(t('plan_how_' + r)) + '</p></section>';
    return h + '</main>';
  }
  if (!hasPlanData()) h += emptyState(t('plan_nodata_t'), esc(t('plan_nodata_' + r, { child: kname })), planDataBtn());
  else h += planHTML(true);
  return h + '</main>';
}
function planDataBtn() {
  var r = S.role;
  if (r === 'student') return btn('go', t('s_record_first'), { cls: 'btn-pri', data: 'tickets', id: 'b-pd-go' }) + btn('stuSample', t('try_sample'), { id: 'b-pd-sample' });
  if (r === 'parent') return btn('go', t('p_empty_code'), { cls: 'btn-pri', data: 'update', id: 'b-pd-go' }) + btn('kidSample', t('try_sample'), { id: 'b-pd-sample' });
  if (r === 'teacher') return btn('go', t('nav_t_enter'), { cls: 'btn-pri', data: S.cls.students.length ? 'enter' : 'students', id: 'b-pd-go' }) + (S.cls.students.length ? '' : btn('classSample', t('t_sample_btn'), { id: 'b-pd-sample' }));
  return btn('go', t('a_import'), { cls: 'btn-pri', data: 'classes', id: 'b-pd-go' }) + btn('admSample', t('a_sample_btn'), { id: 'b-pd-sample' });
}
/* the bold call-out on every role's home screen */
function planCta() {
  var P = planOf(), r = S.role, kname = firstName(S.child) || t('your_child');
  return '<section class="card plancta"><span class="plancta-ico">' + ICON.plan + '</span><div class="plancta-body"><p class="eyebrow">' + esc(t('plan_eyebrow')) + '</p>' +
    '<h2><b>' + esc(t('plan_cta_t_' + r, { child: kname })) + '</b></h2><p>' + esc(P ? t('plan_cta_has', { date: fmtDate(isoOf(buildPlan(planCtx().sc, P).test)) }) : t('plan_cta_b_' + r, { child: kname })) + '</p>' +
    btn('go', P ? t('plan_open') : t('plan_build'), { cls: 'btn-pri', data: 'plan', id: 'b-plancta', icon: ICON.plan }) + '</div></section>';
}
/* sample data for showing the prototype (students and families) */
function sampleOn(ctx) { var g = ctx === 'kid' ? S.kid : S.stu; return !!(g.sample && g.sample[S.mod]); }
function sampleBarSF() {
  var ctx = S.role === 'parent' ? 'kid' : S.role === 'student' ? 'stu' : null;
  if (!ctx || !sampleOn(ctx)) return '';
  return sampleBanner(t(ctx === 'kid' ? 'p_sample_note' : 's_sample_note'), ctx === 'kid' ? 'kidSampleClear' : 'stuSampleClear', t('sample_clear'));
}

function vSShare() {
  var sc = myScores(), s = summary(sc), code = makeCode(S.name, S.period, S.mod, sc), h = '<main id="main">' + pageHead(t('s_share_t'), esc(t('s_share_sub'))) + flashHTML();
  if (sampleOn('stu')) return h + '<p class="note">' + esc(t('share_sample')) + '</p></main>';
  if (!s.n) h += '<p class="note">' + esc(t('share_empty')) + '</p>';
  h += '<div class="sopts"><section class="sopt"><span class="ico">' + ICON.copy + '</span><h2>' + esc(t('copy_code')) + '</h2><p>' + esc(t('copy_code_b')) + '</p>' + btn('copyCode', t('copy_code'), { cls: 'btn-pri', data: 'stu' }) + '</section>' +
    '<section class="sopt"><span class="ico alt">' + ICON.dl + '</span><h2>' + esc(t('dl_file')) + '</h2><p>' + esc(t('dl_file_b')) + '</p>' + btn('dlMine', t('dl_file')) + '</section></div>';
  h += '<details class="card code-box"' + (ui.showCode.stu ? ' open' : '') + '><summary>' + esc(t('see_code')) + '</summary><textarea readonly id="code-stu" aria-label="' + esc(t('your_code')) + '">' + esc(code) + '</textarea></details>';
  h += card(t('share_family_t'), '<p>' + esc(t('share_family_b')) + '</p>');
  return h + '</main>';
}

/* ================= TEACHER ================= */
function clsPeriods() { var o = {}; S.periods.forEach(function (p) { if (p) o[p] = 1; }); S.cls.students.forEach(function (s) { if (s.period) o[s.period] = 1; }); return Object.keys(o).sort(function (a, b) { return (+a || 0) - (+b || 0) || a.localeCompare(b); }); }
function clsList() {
  var per = S.cls.period, list = S.cls.students.filter(function (s) { return per === 'all' || s.period === per; });
  return list.sort(function (a, b) {
    if (S.cls.sort === 'avg') { var x = summary(a.scores[S.mod] || {}).avg, y = summary(b.scores[S.mod] || {}).avg; return (x == null ? 999 : x) - (y == null ? 999 : y) || a.name.localeCompare(b.name); }
    return a.name.localeCompare(b.name);
  });
}
function hasSample() { return S.cls.students.some(function (s) { return s.src === 'sample'; }); }
function periodFilter() {
  var ps = clsPeriods(); if (ps.length < 2) return '';
  return '<div class="toolbar"><div><span class="lbl">' + esc(t('period')) + '</span>' + seg('perF', [['all', t('all')]].concat(ps.map(function (p) { return [p, p]; })), S.cls.period, t('period')) + '</div></div>';
}
/* lessons where the most students are at Practice: the reteach list */
function reteach(list) {
  var out = [];
  M().lessons.forEach(function (L) {
    var names = [], n = 0;
    list.forEach(function (s) { var p = pct((s.scores[S.mod] || {})[L.n]); if (p != null) { n++; if (p < LEVELS.almost) names.push(s.name); } });
    if (names.length >= 2 && names.length / n >= .25) out.push({ L: L, names: names, n: n });
  });
  return out.sort(function (a, b) { return b.names.length / b.n - a.names.length / a.n; }).slice(0, 6);
}
function aggScores(list) { /* average % per lesson, shaped like a score sheet so the same charts work */
  var o = {};
  M().lessons.forEach(function (L) { var a = avgOf(list.map(function (sc) { return pct(sc[L.n]); })); if (a != null) o[L.n] = { c: a, t: 100 }; });
  return o;
}
function heatmap(list) {
  var m = M(), h = '<div class="hm-wrap" tabindex="0" role="region" aria-label="' + esc(t('heatmap')) + '"><table class="hm"><thead><tr><th scope="col" class="hm-name">' + esc(t('student')) + '</th>';
  m.lessons.forEach(function (L) { h += '<th scope="col" class="hm-lh" style="border-top-color:' + topic(L.topic).sq + '">' + L.n + '</th>'; });
  h += '<th scope="col" class="hm-avg">' + esc(t('avg_short')) + '</th></tr></thead><tbody>';
  list.forEach(function (s) {
    var sc = s.scores[S.mod] || {}, sm = summary(sc);
    h += '<tr><th scope="row" class="hm-name"><button type="button" class="hm-open" data-act="openStu" data-id="' + s.id + '">' + esc(s.name) + '</button><small>' + esc(s.period ? t('period') + ' ' + s.period : '') + '</small></th>';
    m.lessons.forEach(function (L) { var p = pct(sc[L.n]), l = level(p); h += '<td><span class="hm-c m-' + l + '" title="' + esc(t('lesson_n', { n: L.n }) + ': ' + (p == null ? t('lvl_none') : p + '%')) + '">' + (p == null ? '' : SYM[l]) + '</span></td>'; });
    h += '<td class="hm-avg">' + (sm.avg == null ? '–' : '<span class="hm-a p-' + level(sm.avg) + '">' + sm.avg + '%</span>') + '</td></tr>';
  });
  return h + '</tbody></table></div>';
}
function vTClass() {
  var h = '<main id="main">', all = S.cls.students;
  if (!all.length) {
    h += pageHead(t('t_class_t'), esc(t('t_class_empty_sub')));
    h += flashHTML() + planCta() + '<div class="sopts">' +
      '<section class="sopt"><span class="ico">' + ICON.users + '</span><h2>' + esc(t('t_opt_roster')) + '</h2><p>' + esc(t('t_opt_roster_b')) + '</p>' + btn('addMode', t('t_opt_roster_btn'), { cls: 'btn-pri', data: 'roster' }) + '</section>' +
      '<section class="sopt"><span class="ico alt">' + ICON.share + '</span><h2>' + esc(t('t_opt_codes')) + '</h2><p>' + esc(t('t_opt_codes_b')) + '</p>' + btn('addMode', t('t_opt_codes_btn'), { data: 'codes' }) + '</section></div>' +
      '<p class="w-alt">' + esc(t('t_try_sample')) + ' ' + btn('classSample', t('t_sample_btn'), { cls: 'btn-small' }) + '</p>';
    return h + '</main>';
  }
  var list = clsList(), scs = list.map(function (s) { return s.scores[S.mod] || {}; }), agg = aggScores(scs), sm = summary(agg);
  var rec = avgOf(scs.map(function (sc) { return Math.round(summary(sc).n / M().lessons.length * 100); }));
  h += pageHead(t('t_class_t'), esc(t('t_class_sub', { n: list.length })), btn('go', t('nav_t_enter'), { cls: 'btn-pri btn-small', data: 'enter', id: 'b-class-enter' }));
  h += flashHTML();
  if (hasSample()) h += sampleBanner(t('t_sample_note'), 'sampleClear', t('t_sample_replace'));
  h += planCta() + periodFilter();
  h += '<div class="kpis">' + kpi(t('students'), list.length) + kpi(t('class_avg'), sm.avg == null ? '–' : sm.avg + '%') + kpi(t('tickets_in'), rec == null ? '–' : rec + '%') + kpi(t('at_practice'), list.filter(function (s) { var a = summary(s.scores[S.mod] || {}).avg; return a != null && a < LEVELS.almost; }).length, esc(t('students_l'))) + '</div>';
  var R = reteach(list);
  h += card(t('t_reteach'), R.length ? '<div class="grps">' + R.map(function (g) {
    return '<div class="grp"><div class="grp-h">' + numBox(g.L) + '<div><div class="grp-t">' + math(lTitle(g.L)) + '</div><p class="grp-m">' + esc(t('t_reteach_m', { n: g.names.length, of: g.n })) + '</p></div></div>' + g.names.map(function (nm) { return '<span class="nchip">' + esc(nm) + '</span>'; }).join('') + '</div>';
  }).join('') + '</div>' : '<p class="muted">' + esc(t('t_reteach_none')) + '</p>', { sub: esc(t('t_reteach_sub', { almost: LEVELS.almost })), cls: 'accent' });
  h += card(t('heatmap'), '<div class="toolbar"><div>' + legend() + '</div><div><span class="lbl">' + esc(t('sort')) + '</span>' + seg('clsSort', [['name', t('sort_name')], ['avg', t('sort_avg')]], S.cls.sort, t('sort')) + '</div></div>' + heatmap(list));
  h += card(t('sec_topics'), topicBars(agg));
  h += adCard(function (a) { return adAvg(agg, a).avg; }, t('sec_ads_class'));
  return h + '</main>';
}
/* whole-class entry for one lesson: the way teachers grade a stack of Exit Tickets */
function nextLesson() {
  var m = M(), best = m.lessons[0].n;
  for (var i = 0; i < m.lessons.length; i++) { var L = m.lessons[i]; if (S.cls.students.some(function (s) { return (s.scores[S.mod] || {})[L.n]; })) best = L.n; }
  for (i = 0; i < m.lessons.length; i++) if (m.lessons[i].n === best) return m.lessons[Math.min(i + 1, m.lessons.length - 1)].n;
  return best;
}
function vTEnter() {
  var m = M(), h = '<main id="main">' + pageHead(t('t_enter_t'), esc(t('t_enter_sub')));
  if (!S.cls.students.length) return h + emptyState(t('t_enter_empty'), esc(t('t_enter_empty_b')), btn('addMode', t('t_opt_roster_btn'), { cls: 'btn-pri', data: 'roster' })) + '</main>';
  if (ui.lesson == null || !lessonByN(ui.lesson)) ui.lesson = nextLesson();
  var L = lessonByN(ui.lesson), idx = m.lessons.indexOf(L), list = clsList();
  h += flashHTML();
  if (hasSample()) h += sampleBanner(t('t_sample_note'), 'sampleClear', t('t_sample_replace'));
  h += '<section class="card"><div class="lessonpick"><button type="button" class="btn btn-small" data-act="lessonStep" data-id="-1"' + (idx <= 0 ? ' disabled' : '') + ' aria-label="' + esc(t('prev_lesson')) + '">' + ICON.back + '</button>' +
    '<label class="sr" for="f-lesson">' + esc(t('lesson')) + '</label><select id="f-lesson" data-chg="pickLesson">' + m.lessons.map(function (x) { return '<option value="' + x.n + '"' + (x.n === L.n ? ' selected' : '') + '>' + esc(t('lesson_n', { n: x.n }) + ' — ' + lTitle(x).replace(/\^/g, '')) + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="btn btn-small flip" data-act="lessonStep" data-id="1"' + (idx >= m.lessons.length - 1 ? ' disabled' : '') + ' aria-label="' + esc(t('next_lesson')) + '">' + ICON.back + '</button></div>' +
    '<div class="lmeta">' + ttag(L) + '</div>' + objList(L) +
    '<div class="row outof"><label for="f-outof">' + esc(t('out_of')) + '</label><input type="text" inputmode="decimal" id="f-outof" value="' + esc(ui.outOf) + '" data-chg="outOf"><span class="muted small">' + esc(t('out_of_hint')) + '</span></div></section>';
  h += periodFilter();
  h += '<div class="list cls-entry">';
  list.forEach(function (s, i) {
    var sc = (s.scores[S.mod] || {})[L.n], d = ui.drafts['L' + L.n] && ui.drafts['L' + L.n][s.id], v = d != null ? d : sc ? numStr(Math.round(sc.c / sc.t * outOf() * 10) / 10) : '';
    var err = ui.errs['L' + L.n + s.id];
    h += '<div class="erow' + (d != null ? ' dirty' : sc ? ' saved' : '') + '"><label for="te-' + s.id + '" class="ename">' + esc(s.name) + (s.period ? '<small>' + esc(t('period') + ' ' + s.period) + '</small>' : '') + '</label>' +
      '<div class="estat">' + badge(pct(sc)) + '</div><div class="entry"><input type="text" inputmode="decimal" id="te-' + s.id + '" value="' + esc(v) + '" data-tdraft="' + s.id + '" data-enter="nextEntry" data-i="' + i + '" placeholder="–"><span class="of">/ ' + esc(ui.outOf || '10') + '</span></div>' +
      (err ? '<p class="warn entry-err">' + esc(err) + '</p>' : '') + '</div>';
  });
  var n = ui.drafts['L' + L.n] ? Object.keys(ui.drafts['L' + L.n]).length : 0;
  h += '</div><div class="savebar"><span class="bar-text' + (n ? ' has' : '') + '" id="bar-L">' + esc(n ? t(n === 1 ? 'pending_1' : 'pending_n', { n: n }) : t('t_enter_hint')) + '</span>' + '<button type="button" class="btn btn-pri' + (n ? '' : ' is-off') + '" data-act="saveLesson" id="b-saveLesson">' + esc(t('save_lesson', { n: L.n })) + '</button></div>';
  return h + '</main>';
}
function vTStudents() {
  var h = '<main id="main">' + pageHead(t('t_students_t'), esc(t('t_students_sub'))) + flashHTML();
  if (hasSample()) h += sampleBanner(t('t_sample_note'), 'sampleClear', t('t_sample_replace'));
  var mode = ui.addMode || 'roster', ps = clsPeriods();
  var add = '<div class="seg-wrap">' + seg('addMode', [['roster', t('add_type')], ['codes', t('add_codes')]], mode, t('t_add_t')) + '</div>';
  if (mode === 'roster') {
    add += '<label for="f-roster">' + esc(t('roster_l')) + '<span class="hint">' + esc(t('roster_hint')) + '</span></label><textarea id="f-roster" class="plain" rows="6" placeholder="' + esc(t('roster_ph')) + '"></textarea>' +
      '<label for="f-rperiod">' + esc(t('period')) + '</label>' + (ps.length ? '<select id="f-rperiod">' + ps.map(function (p) { return '<option>' + esc(p) + '</option>'; }).join('') + '<option value="">' + esc(t('no_period')) + '</option></select>' : '<input type="text" id="f-rperiod" placeholder="' + esc(t('period_ph')) + '">') +
      '<div class="row" style="margin-top:1rem">' + btn('addRoster', t('add_students'), { cls: 'btn-pri' }) + '</div>';
  } else {
    add += '<p class="small muted">' + esc(t('codes_b')) + '</p>' + fileInput('f-cfiles', 'classFiles', t('choose_files'), true) + '<p class="or">' + esc(t('or_paste')) + '</p>' +
      '<label for="f-codes" class="sr">' + esc(t('or_paste')) + '</label><textarea id="f-codes" rows="4" placeholder="GMST2.…"></textarea><div class="row" style="margin-top:.6rem">' + btn('addCodes', t('add_codes_btn'), { cls: 'btn-pri' }) + '</div>';
  }
  if (ui.err) add += '<p class="warn" id="add-err" tabindex="-1">' + esc(ui.err) + '</p>';
  h += card(t('t_add_t'), add, { id: 'addcard', cls: 'accent' });
  var list = clsList();
  if (list.length) {
    var rows = list.map(function (s) {
      var sm = summary(s.scores[S.mod] || {});
      return '<div class="srow"><button type="button" class="srow-main" data-act="openStu" data-id="' + s.id + '"><b>' + esc(s.name) + '</b><span class="muted small">' + esc((s.period ? t('period') + ' ' + s.period + ' · ' : '') + t('n_recorded', { n: sm.n, m: sm.total })) + (s.src === 'sample' ? ' · ' + esc(t('sample_tag')) : '') + '</span></button>' + badge(sm.avg) + '</div>';
    }).join('');
    h += card(t('roster_t', { n: list.length }), periodFilter() + '<div class="slist">' + rows + '</div>' +
      (ui.confirm === 'clearClass' ? '<div class="confirm"><p>' + esc(t('clear_class_q')) + '</p>' + btn('clearClassYes', t('clear_class_yes'), { cls: 'btn-danger' }) + btn('confirmNo', t('cancel')) + '</div>' : '<div class="row" style="margin-top:1rem">' + btn('clearClass', t('clear_class'), { cls: 'btn-danger btn-small' }) + '</div>'));
  }
  return h + '</main>';
}
function vTStudent() {
  var s = stuById(ui.stuId); if (!s) { ui.view = 'students'; return vTStudents(); }
  var sc = s.scores[S.mod] || {}, sm = summary(sc), lv = levels(sc), h = '<main id="main">';
  h += '<p><button type="button" class="btn-link back" data-act="go" data-id="students">' + ICON.back + esc(t('back_roster')) + '</button></p>';
  h += pageHead(s.name, esc((s.period ? t('period') + ' ' + s.period + ' · ' : '') + t('n_recorded', { n: sm.n, m: sm.total })), btn('famPrint', t('fam_sheet'), { cls: 'btn-small', icon: ICON.print, data: s.id }));
  h += flashHTML();
  h += '<div class="kpis">' + kpi(t('average'), sm.avg == null ? '–' : sm.avg + '%') + kpi(t('lvl_practice'), sm.practice) + kpi(t('lvl_almost'), sm.almost) + kpi(t('lvl_got'), sm.got) + '</div>';
  if (lv.practice.length) h += card(t('t_stu_focus'), lv.practice.map(function (x) { return lessonLine(x.L, badge(x.p)); }).join(''), { cls: 'accent' });
  h += card(t('t_stu_family'), '<p class="small">' + esc(t('t_stu_family_b', { name: firstName(s.name) })) + '</p><div class="row">' + btn('copyCode', t('copy_fam_code'), { data: 't:' + s.id, icon: ICON.copy }) + btn('famPrint', t('fam_sheet'), { data: s.id, icon: ICON.print, id: 'b-famPrint2' }) + '</div>');
  h += '<h2 class="clsr-h">' + esc(t('t_stu_scores')) + '</h2>' + entryList('t:' + s.id);
  h += '<section class="card"><h2>' + esc(t('t_stu_edit')) + '</h2>' + field('f-sname', t('student_name'), s.name) + field('f-speriod', t('period'), s.period) +
    '<div class="row" style="margin-top:1rem">' + btn('stuSave', t('save'), { cls: 'btn-pri', data: s.id }) +
    (ui.confirm === 'rm' ? '<span class="confirm-inline">' + esc(t('remove_q', { name: s.name })) + ' ' + btn('stuRemoveYes', t('remove'), { cls: 'btn-danger btn-small', data: s.id }) + btn('confirmNo', t('cancel'), { cls: 'btn-small' }) + '</span>' : btn('stuRemove', t('remove_student'), { cls: 'btn-danger', data: s.id })) + '</div></section>';
  return h + '</main>';
}
function vTReports() {
  var h = '<main id="main">' + pageHead(t('t_reports_t'), esc(t('t_reports_sub'))) + flashHTML();
  if (!S.cls.students.length) return h + emptyState(t('t_reports_empty'), esc(t('t_reports_empty_b')), btn('go', t('nav_t_students'), { cls: 'btn-pri', data: 'students', id: 'b-rep-go' })) + '</main>';
  if (hasSample()) h += sampleBanner(t('t_sample_note'), 'sampleClear', t('t_sample_replace'));
  h += '<div class="sopts">' +
    '<section class="sopt"><span class="ico">' + ICON.layers + '</span><h2>' + esc(t('rep_admin')) + '</h2><p>' + esc(t('rep_admin_b')) + '</p>' + btn('dlClassFile', t('rep_admin_btn'), { cls: 'btn-pri', icon: ICON.dl }) + '</section>' +
    '<section class="sopt"><span class="ico alt">' + ICON.heart + '</span><h2>' + esc(t('rep_fam')) + '</h2><p>' + esc(t('rep_fam_b')) + '</p>' + btn('dlFamCodes', t('rep_fam_btn'), { icon: ICON.dl }) + '</section>' +
    '<section class="sopt"><span class="ico alt">' + ICON.doc + '</span><h2>' + esc(t('rep_csv')) + '</h2><p>' + esc(t('rep_csv_b')) + '</p>' + btn('dlCsv', t('rep_csv_btn'), { icon: ICON.dl }) + '</section>' +
    '<section class="sopt"><span class="ico">' + ICON.print + '</span><h2>' + esc(t('rep_print')) + '</h2><p>' + esc(t('rep_print_b')) + '</p>' + btn('classPrint', t('print'), { icon: ICON.print }) + '</section></div>';
  return h + '</main>';
}
function classReport() {
  return { app: 'gmst', kind: 'class', v: 2, teacher: S.name, school: S.school, mod: S.mod, u: new Date().toISOString(),
    students: S.cls.students.filter(function (s) { return s.src !== 'sample'; }).map(function (s) { return { n: s.name, p: s.period, s: packScores(s.scores[S.mod] || {}) }; }) };
}
function classCsv() {
  var m = M(), rows = [[t('student'), t('period')].concat(m.lessons.map(function (L) { return 'L' + L.n + ' %'; })).concat([t('average')])];
  clsList().forEach(function (s) { var sc = s.scores[S.mod] || {}; rows.push([s.name, s.period].concat(m.lessons.map(function (L) { var p = pct(sc[L.n]); return p == null ? '' : p; })).concat([summary(sc).avg == null ? '' : summary(sc).avg])); });
  return '﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
}

/* ================= FAMILY ================= */
function kidScores() { return ctxScores('kid'); }
function kid() { return firstName(S.child) || t('your_child'); }
function homeDone() { if (!S.kid.home[S.mod]) S.kid.home[S.mod] = {}; return S.kid.home[S.mod]; }
function vPHome() {
  var sc = kidScores(), s = summary(sc), lv = levels(sc), k = kid(), h = '<main id="main">';
  h += pageHead(t('p_home_t', { child: k }), esc(t('p_home_sub', { mod: modLabel(S.mod) })));
  h += flashHTML() + planCta();
  h += startSteps('p_start', [esc(t('p_step1', { child: k })), esc(t('p_step2', { child: k })), esc(t('p_step3'))], '');
  var learning = card(t('p_learning', { child: k }), '<p>' + esc(t('p_learning_b', { mod: modTitle(S.mod) })) + '</p><ul class="fs-ul">' + M().topics.map(function (T) { return '<li>' + esc(tl(T)) + '</li>'; }).join('') + '</ul>');
  if (!s.n) {
    return h + learning + emptyState(t('p_empty_t'), esc(t('p_empty_b', { child: k })), btn('go', t('p_empty_code'), { cls: 'btn-pri', data: 'update', id: 'b-p-code' }) + btn('pManual', t('p_empty_manual')) + btn('kidSample', t('try_sample'), { id: 'b-kidSample' })) + '</main>';
  }
  var w = weakTopic(sc), story;
  if (s.avg >= LEVELS.got) story = t('p_story_got', { child: k, avg: s.avg });
  else if (s.avg >= LEVELS.almost) story = t('p_story_almost', { child: k, avg: s.avg });
  else story = t('p_story_practice', { child: k, avg: s.avg });
  h += '<section class="card hero"><p class="eyebrow">' + esc(t('p_glance')) + '</p><p class="headline">' + esc(story) + '</p><p class="subline">' + esc(t('p_based_on', { n: s.n, m: s.total })) + (S.kid.u ? ' · ' + esc(t('updated_on', { date: fmtDate(S.kid.u.slice(0, 10)) })) : '') + '</p>' +
    '<div class="legend">' + countPill('got', s.got) + countPill('almost', s.almost) + countPill('practice', s.practice) + '</div>' + lessonMap(sc) + '</section>';
  h += '<div class="two">';
  h += card(t('p_strong', { child: k }), lv.got.length ? lv.got.slice(0, 5).map(function (x) { return lessonLine(x.L, badge(x.p)); }).join('') : '<p class="muted">' + esc(t('p_strong_none')) + '</p>', { sub: esc(t('p_strong_sub')) });
  h += card(t('p_working', { child: k }), lv.practice.concat(lv.almost).slice(0, 5).map(function (x) { return lessonLine(x.L, badge(x.p)); }).join('') || '<p class="muted">' + esc(t('p_working_none')) + '</p>', { sub: esc(t('p_working_sub')), cls: 'accent' });
  h += '</div>';
  if (w) h += '<p class="note">' + esc(t('p_weak', { child: k, topic: tl(w.T) })) + '</p>';
  h += '<div class="row next-acts">' + btn('go', t('p_go_help'), { cls: 'btn-pri', data: 'help', icon: ICON.heart, id: 'b-p-help' }) + btn('go', t('p_go_talk'), { data: 'talk', icon: ICON.chat, id: 'b-p-talk' }) + '</div>';
  h += card(t('sec_topics'), topicBars(sc)) + learning;
  if (lv.none.length) h += '<p class="note small">' + esc(t('p_missing', { child: k, list: joinNums(lv.none.map(function (x) { return x.L.n; })) })) + '</p>';
  return h + '</main>';
}
var ASK = { en: ['Can you show me how you would start this kind of problem?', 'What is one thing about this lesson that clicked for you?', 'Where did you get stuck? What did you try?', 'Can you teach me one problem like the ones on your Exit Ticket?', 'How would you check if your answer makes sense?'],
  es: ['¿Me muestras cómo empezarías este tipo de problema?', '¿Qué es algo de esta lección que entendiste bien?', '¿En qué parte te atascaste? ¿Qué intentaste?', '¿Me enseñas a resolver un problema como los de tu Exit Ticket?', '¿Cómo comprobarías si tu respuesta tiene sentido?'] };
function vPHelp() {
  var sc = kidScores(), lv = levels(sc), k = kid(), focus = lv.practice.concat(lv.almost).slice(0, 3), h = '<main id="main">';
  h += pageHead(t('p_help_t'), esc(t('p_help_sub', { child: k }))) + flashHTML();
  if (focus.length) {
    focus.forEach(function (x, i) {
      var L = x.L, done = homeDone()[L.n];
      var body = '<div class="lmeta">' + badge(x.p) + ttag(L) + '</div>' +
        '<p class="hl-h">' + esc(t('p_learning_goal')) + '</p>' + objList(L) +
        '<p class="hl-h">' + esc(t('p_ask', { child: k })) + '</p><ul class="asks">' + lObjs(L).slice(0, 2).map(function (o) { return '<li>“' + esc(t('p_ask_obj')) + ' ' + math(o.charAt(0).toLowerCase() + o.slice(1)) + '?”</li>'; }).join('') +
        '<li>“' + esc(ASK[S.lang][(L.n + i) % ASK[S.lang].length]) + '”</li></ul>' +
        '<p class="hl-h">' + esc(t('p_15')) + '</p><ol class="steps small"><li>' + esc(t('p_15a')) + '</li><li>' + esc(t('p_15b', { child: k })) + '</li><li>' + esc(t('p_15c')) + '</li></ol>' +
        '<label class="check"><input type="checkbox" data-chg="homeDone" data-id="' + L.n + '"' + (done ? ' checked' : '') + '>' + esc(t('p_did')) + (done ? ' <span class="muted">(' + esc(fmtDate(done)) + ')</span>' : '') + '</label>';
      h += '<section class="card helpcard' + (i === 0 ? ' accent' : '') + '"><div class="card-head"><div><p class="eyebrow">' + esc(t('p_focus_n', { n: i + 1 })) + '</p><h2>' + esc(t('lesson_n', { n: L.n })) + ': ' + math(lTitle(L)) + '</h2></div></div>' + body + '</section>';
    });
  } else {
    h += '<p class="note">' + esc(summary(sc).n ? t('p_help_allgood', { child: k }) : t('p_help_nodata', { child: k })) + '</p>';
  }
  h += card(t('p_tips_t'), '<ul class="tips">' + t('p_tips').split('|').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
  return h + '</main>';
}
function vPTalk() {
  var sc = kidScores(), lv = levels(sc), k = kid(), s = summary(sc), q = [], h = '<main id="main">';
  h += pageHead(t('p_talk_t'), esc(t('p_talk_sub', { child: k }))) + flashHTML();
  if (lv.practice.length) q.push(t('q_practice', { list: joinNums(lv.practice.slice(0, 3).map(function (x) { return x.L.n; })) }));
  var w = weakTopic(sc); if (w) q.push(t('q_topic', { topic: tl(w.T) }));
  if (lv.none.length && s.n) q.push(t('q_missing', { list: joinNums(lv.none.slice(0, 4).map(function (x) { return x.L.n; })) }));
  q.push(t('q_test')); q.push(t('q_class', { child: k })); q.push(t('q_home'));
  h += card(t('p_questions'), '<ol class="steps">' + q.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>', { cls: 'accent', sub: esc(t('p_questions_sub')) });
  h += card(t('p_notes'), '<label for="f-notes" class="sr">' + esc(t('p_notes')) + '</label><textarea id="f-notes" class="plain" rows="5" placeholder="' + esc(t('p_notes_ph')) + '">' + esc(S.kid.notes) + '</textarea><div class="row" style="margin-top:.6rem">' + btn('saveNotes', t('save'), { cls: 'btn-small' }) + '</div>');
  var langs = '<label for="f-fam2">' + esc(t('fam_lang2')) + '</label><select id="f-fam2"><option value="">' + esc(t('fam_lang_one')) + '</option><option value="' + (S.lang === 'en' ? 'es' : 'en') + '"' + (ui.fam2 ? ' selected' : '') + '>' + esc(t(S.lang === 'en' ? 'lang_es' : 'lang_en')) + '</option></select>';
  h += card(t('fam_sheet'), '<p class="small">' + esc(t('p_sheet_b')) + '</p>' + langs + '<div class="row" style="margin-top:1rem">' + btn('famPrint', t('print'), { cls: 'btn-pri', icon: ICON.print, data: 'kid' }) + '</div>');
  return h + '</main>';
}
function vPUpdate() {
  var k = kid(), h = '<main id="main">' + pageHead(t('p_update_t'), esc(t('p_update_sub', { child: k }))) + flashHTML();
  h += card(t('p_code_t'), '<p class="small">' + esc(t('p_code_b', { child: k })) + '</p><label for="f-kcode" class="sr">' + esc(t('p_code_t')) + '</label><textarea id="f-kcode" rows="3" placeholder="GMST2.…"></textarea>' +
    '<div class="row" style="margin-top:.6rem">' + btn('kidCode', t('p_code_btn'), { cls: 'btn-pri' }) + '</div><p class="or">' + esc(t('or_file')) + '</p>' + fileInput('f-kfile', 'kidFile', t('choose_file')) +
    (ui.err ? '<p class="warn" id="kid-err" tabindex="-1">' + esc(ui.err) + '</p>' : ''), { cls: 'accent', id: 'kidcode' });
  h += '<h2 class="clsr-h" id="manual">' + esc(t('p_manual_t')) + '</h2><p class="muted small">' + esc(t('p_manual_b', { child: k })) + '</p>' + entryList('kid');
  return h + '</main>';
}
function familySheet(name, sc, langs) {
  return '<article class="fs' + (langs.length > 1 ? ' two' : '') + '">' + ['top', 'how', 'strong', 'work', 'home'].map(function (part) {
    return '<div class="fs-row' + (part === 'top' ? ' fs-top' : '') + '">' + langs.map(function (l) { return '<div class="fs-cell" lang="' + l + '">' + withLang(l, function () { return famPart(part, name, sc); }) + '</div>'; }).join('') + '</div>';
  }).join('') + '<div class="fs-sign"><div><span></span>' + esc(t('sig_student')) + '</div><div><span></span>' + esc(t('sig_family')) + '</div><div><span></span>' + esc(t('sig_teacher')) + '</div></div></article>';
}
function famPart(part, name, sc) {
  var s = summary(sc), lv = levels(sc), k = firstName(name);
  if (part === 'top') return '<p class="fs-app">' + esc(t('app')) + ' · ' + esc(modLabel(S.mod)) + '</p><h2>' + esc(t('fam_sheet')) + '</h2><p class="fs-name">' + esc(name) + '</p><p class="fs-meta">' + esc(t('plan_made', { date: fmtDate(todayISO()) })) + '</p>';
  if (part === 'how') return '<h3>' + esc(t('fs_how')) + '</h3><p>' + esc(s.n ? t('fs_how_b', { child: k, n: s.n, m: s.total, avg: s.avg }) : t('fs_none')) + '</p><div class="fs-counts">' + countPill('got', s.got) + countPill('almost', s.almost) + countPill('practice', s.practice) + '</div>';
  if (part === 'strong') return '<h3>' + esc(t('p_strong', { child: k })) + '</h3>' + (lv.got.length ? '<ul class="fs-ul">' + lv.got.slice(0, 4).map(function (x) { return '<li>' + esc(t('lesson_n', { n: x.L.n })) + ': ' + math(lTitle(x.L)) + '</li>'; }).join('') + '</ul>' : '<p class="fs-small">–</p>');
  if (part === 'work') return '<h3>' + esc(t('p_working', { child: k })) + '</h3>' + (lv.practice.length + lv.almost.length ? '<ul class="fs-work">' + lv.practice.concat(lv.almost).slice(0, 4).map(function (x) { return '<li>' + numBox(x.L) + '<div><div class="fs-lt">' + math(lTitle(x.L)) + '</div>' + badge(x.p) + '<p class="fs-obj">' + lObjs(x.L).map(math).join(' · ') + '</p></div></li>'; }).join('') + '</ul>' : '<p class="fs-small">–</p>');
  return '<h3>' + esc(t('fs_home')) + '</h3><ul class="fs-ul">' + t('p_tips').split('|').slice(0, 3).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
}

/* ================= ADMIN ================= */
function reportsHere() { return S.adm.reports.filter(function (r) { return r.mod === S.mod; }); }
function admStudents() {
  var out = [];
  reportsHere().forEach(function (r) { r.students.forEach(function (s) { var sm = summary(s.scores); out.push({ name: s.name, period: s.period, teacher: r.teacher, scores: s.scores, sm: sm, rec: Math.round(sm.n / sm.total * 100) }); }); });
  return out;
}
function otherMods() { var o = {}; S.adm.reports.forEach(function (r) { if (r.mod !== S.mod) o[r.mod] = (o[r.mod] || 0) + 1; }); return o; }
function admSample() { return S.adm.reports.some(function (r) { return r.sample; }); }
function admGate(title, sub) {
  var h = '<main id="main">' + pageHead(title, sub) + flashHTML() + (ui.view === homeView() ? planCta() : '');
  if (!S.adm.reports.length) {
    h += emptyState(t('a_empty_t'), esc(t('a_empty_b')), btn('go', t('a_import'), { cls: 'btn-pri', data: 'classes', id: 'b-a-imp' }) + btn('admSample', t('a_sample_btn')));
    h += card(t('a_how_t'), '<ol class="steps"><li>' + esc(t('a_how1')) + '</li><li>' + esc(t('a_how2')) + '</li><li>' + esc(t('a_how3')) + '</li></ol>');
    return { stop: h + '</main>' };
  }
  if (admSample()) h += sampleBanner(t('a_sample_note'), 'admSampleClear', t('a_sample_replace'));
  if (!reportsHere().length) {
    var o = otherMods();
    h += emptyState(t('a_none_here', { mod: modLabel(S.mod) }), esc(t('a_none_here_b')), Object.keys(o).map(function (id) { return btn('switchMod', modLabel(id) + ' (' + o[id] + ')', { data: id }); }).join(''));
    return { stop: h + '</main>' };
  }
  var o2 = otherMods(), ids = Object.keys(o2);
  if (ids.length) h += '<p class="small muted">' + esc(t('a_other_mods')) + ' ' + ids.map(function (id) { return btn('switchMod', modLabel(id), { data: id, cls: 'btn-small' }); }).join('') + '</p>';
  return { h: h };
}
function focusFor(st, agg) {
  var low = st.filter(function (x) { return x.sm.avg != null && x.sm.avg < LEVELS.almost; }), miss = st.filter(function (x) { return x.rec < 50; }), w = weakTopic(agg);
  var worst = M().lessons.map(function (L) { return { L: L, p: pct(agg[L.n]) }; }).filter(function (x) { return x.p != null; }).sort(function (a, b) { return a.p - b.p; }).slice(0, 2);
  var lessonsTxt = joinNums(worst.map(function (x) { return x.L.n; })), items = [];
  var sub = S.sub || 'principal';
  if (sub === 'counselor') items = [t('f_c1', { n: low.length }), t('f_c2', { n: miss.length }), t('f_c3')];
  else if (sub === 'dos') items = [t('f_d1', { n: miss.length }), t('f_d2', { n: low.length }), t('f_d3')];
  else if (sub === 'doi' || sub === 'coach' || sub === 'ap') items = [w ? t('f_i1', { topic: tl(w.T) }) : t('f_none'), lessonsTxt ? t('f_i2', { list: lessonsTxt }) : t('f_none'), t('f_i3')];
  else items = [w ? t('f_p1', { topic: tl(w.T) }) : t('f_none'), t('f_p2', { n: low.length }), t('f_p3', { n: miss.length })];
  return '<section class="card hero"><p class="eyebrow">' + esc(t('a_focus', { role: t('sub_' + sub) })) + '</p><ul class="focuslist">' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
}
function vAOverview() {
  var g = admGate(t('a_overview_t'), esc(t('a_overview_sub'))); if (g.stop) return g.stop;
  var h = g.h, st = admStudents(), R = reportsHere(), agg = aggScores(st.map(function (x) { return x.scores; })), sm = summary(agg);
  h += focusFor(st, agg);
  h += '<div class="kpis">' + kpi(t('a_classes'), R.length) + kpi(t('students'), st.length) + kpi(t('school_avg'), sm.avg == null ? '–' : sm.avg + '%') +
    kpi(t('tickets_in'), (avgOf(st.map(function (x) { return x.rec; })) || 0) + '%') + kpi(t('a_watch_n'), st.filter(isWatch).length) + '</div>';
  var rows = '';
  R.forEach(function (r) {
    var byP = {};
    r.students.forEach(function (s) { (byP[s.period || '–'] = byP[s.period || '–'] || []).push(s); });
    Object.keys(byP).sort().forEach(function (p) {
      var ss = byP[p], a = aggScores(ss.map(function (x) { return x.scores; })), sa = summary(a), w = weakTopic(a);
      var rec = avgOf(ss.map(function (x) { return Math.round(summary(x.scores).n / sa.total * 100); })), lowN = ss.filter(function (x) { var v = summary(x.scores).avg; return v != null && v < LEVELS.almost; }).length;
      rows += '<tr><th scope="row">' + esc(r.teacher || '—') + '<small>' + esc(t('period') + ' ' + p) + '</small></th><td>' + ss.length + '</td><td>' + badge(sa.avg) + '</td><td>' + (rec == null ? '–' : rec + '%') + '</td><td>' + lowN + '</td><td>' + (w ? esc(tl(w.T)) : '–') + '</td></tr>';
    });
  });
  h += card(t('a_by_class'), '<div class="tbl-wrap" tabindex="0" role="region" aria-label="' + esc(t('a_by_class')) + '"><table class="tbl"><thead><tr><th scope="col">' + esc(t('a_teacher_period')) + '</th><th scope="col">' + esc(t('students')) + '</th><th scope="col">' + esc(t('average')) + '</th><th scope="col">' + esc(t('tickets_in')) + '</th><th scope="col">' + esc(t('a_below', { n: LEVELS.almost })) + '</th><th scope="col">' + esc(t('weak_topic_s')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>');
  h += card(t('sec_topics'), topicBars(agg));
  h += '<div class="row">' + btn('admPrint', t('a_print'), { icon: ICON.print }) + '</div>';
  return h + '</main>';
}
function isWatch(x) { return (x.sm.avg != null && x.sm.avg < LEVELS.almost) || x.sm.practice >= 3 || x.rec < 50; }
function watchList(kind) {
  var st = admStudents();
  if (kind === 'low') return st.filter(function (x) { return x.sm.avg != null && x.sm.avg < LEVELS.almost; }).sort(function (a, b) { return a.sm.avg - b.sm.avg; });
  if (kind === 'practice') return st.filter(function (x) { return x.sm.practice >= 3; }).sort(function (a, b) { return b.sm.practice - a.sm.practice; });
  return st.filter(function (x) { return x.rec < 50; }).sort(function (a, b) { return a.rec - b.rec; });
}
function vAWatch() {
  var g = admGate(t('a_watch_t'), esc(t('a_watch_sub'))); if (g.stop) return g.stop;
  var h = g.h, kind = ui.watch, list = watchList(kind);
  h += '<div class="toolbar"><div>' + seg('watch', [['low', t('w_low') + ' (' + watchList('low').length + ')'], ['practice', t('w_practice') + ' (' + watchList('practice').length + ')'], ['missing', t('w_missing') + ' (' + watchList('missing').length + ')']], kind, t('a_watch_t')) + '</div></div>';
  h += '<p class="note small">' + esc(t('w_' + kind + '_d', { almost: LEVELS.almost })) + ' ' + esc(t('w_next_' + (S.sub === 'counselor' || S.sub === 'dos' ? S.sub : 'other'))) + '</p>';
  if (!list.length) h += '<p class="muted">' + esc(t('w_none')) + '</p>';
  else h += '<div class="slist watch">' + list.map(function (x) {
    var lv = levels(x.scores);
    return '<div class="srow"><div class="srow-main"><b>' + esc(x.name) + '</b><span class="muted small">' + esc(x.teacher + ' · ' + t('period') + ' ' + (x.period || '–') + ' · ' + t('n_recorded', { n: x.sm.n, m: x.sm.total })) + '</span>' +
      (lv.practice.length ? '<span class="small">' + esc(t('w_practice_on', { list: joinNums(lv.practice.slice(0, 5).map(function (y) { return y.L.n; })) })) + '</span>' : '') + '</div>' + badge(x.sm.avg) + '</div>';
  }).join('') + '</div>';
  h += '<div class="row" style="margin-top:1rem">' + btn('watchCsv', t('dl_csv'), { icon: ICON.dl }) + btn('watchPrint', t('print'), { icon: ICON.print }) + '</div>';
  return h + '</main>';
}
function vALessons() {
  var g = admGate(t('a_lessons_t'), esc(t('a_lessons_sub'))); if (g.stop) return g.stop;
  var h = g.h, st = admStudents(), agg = aggScores(st.map(function (x) { return x.scores; }));
  var rows = M().lessons.map(function (L) {
    var ps = st.map(function (x) { return pct(x.scores[L.n]); }).filter(function (p) { return p != null; });
    return { L: L, avg: avgOf(ps), n: ps.length, low: ps.filter(function (p) { return p < LEVELS.almost; }).length };
  }).filter(function (r) { return r.n; }).sort(function (a, b) { return a.avg - b.avg; });
  h += card(t('a_lessons_low'), rows.slice(0, 5).map(function (r) { return lessonLine(r.L, badge(r.avg) + '<span>' + esc(t('a_low_share', { n: r.low, m: r.n })) + '</span>'); }).join('') || '<p class="muted">–</p>', { cls: 'accent', sub: esc(t('a_lessons_low_sub')) });
  h += card(t('sec_topics'), topicBars(agg));
  h += adCard(function (a) { return adAvg(agg, a).avg; }, t('sec_ads_school'));
  h += card(t('a_all_lessons'), '<div class="tbl-wrap" tabindex="0" role="region" aria-label="' + esc(t('a_all_lessons')) + '"><table class="tbl"><thead><tr><th scope="col">' + esc(t('lesson')) + '</th><th scope="col">' + esc(t('average')) + '</th><th scope="col">' + esc(t('a_low_col')) + '</th><th scope="col">' + esc(t('a_n_col')) + '</th></tr></thead><tbody>' +
    rows.map(function (r) { return '<tr><th scope="row">' + r.L.n + '. ' + math(lTitle(r.L)) + '</th><td>' + badge(r.avg) + '</td><td>' + r.low + '</td><td>' + r.n + '</td></tr>'; }).join('') + '</tbody></table></div>');
  return h + '</main>';
}
function vAClasses() {
  var h = '<main id="main">' + pageHead(t('a_classes_t'), esc(t('a_classes_sub'))) + flashHTML();
  if (admSample()) h += sampleBanner(t('a_sample_note'), 'admSampleClear', t('a_sample_replace'));
  h += card(t('a_import'), '<p class="small">' + esc(t('a_import_b')) + '</p>' + fileInput('f-afiles', 'admFiles', t('choose_files'), true) + (ui.err ? '<p class="warn" id="adm-err" tabindex="-1">' + esc(ui.err) + '</p>' : '') +
    (S.adm.reports.length ? '' : '<p class="w-alt">' + esc(t('a_try_sample')) + ' ' + btn('admSample', t('a_sample_btn'), { cls: 'btn-small', id: 'b-admSample2' }) + '</p>'), { cls: 'accent' });
  if (S.adm.reports.length) {
    h += card(t('a_loaded', { n: S.adm.reports.length }), '<div class="slist">' + S.adm.reports.map(function (r) {
      return '<div class="srow"><div class="srow-main"><b>' + esc(r.teacher || '—') + (r.sample ? ' · ' + esc(t('sample_tag')) : '') + '</b><span class="muted small">' + esc(modLabel(r.mod) + ' · ' + t('n_students', { n: r.students.length }) + (r.school ? ' · ' + r.school : '') + (r.u ? ' · ' + fmtDate(String(r.u).slice(0, 10)) : '')) + '</span></div>' + btn('admRemove', t('remove'), { cls: 'btn-small btn-quiet', data: r.id }) + '</div>';
    }).join('') + '</div>');
  }
  return h + '</main>';
}
function admPrintHTML(kind) {
  var st = admStudents(), agg = aggScores(st.map(function (x) { return x.scores; })), h = '<article class="rm"><header class="rm-head"><div><p class="rm-app">' + esc(t('app')) + ' · ' + esc(modLabel(S.mod)) + '</p><h2>' + esc(kind === 'watch' ? t('a_watch_t') : t('a_overview_t')) + '</h2><p class="rm-name">' + esc(S.school || '') + '</p></div><div class="rm-dates"><span>' + esc(t('plan_made', { date: fmtDate(todayISO()) })) + '</span></div></header>';
  if (kind === 'watch') h += '<ul class="rm-ads">' + watchList(ui.watch).map(function (x) { return '<li><b>' + esc(x.name) + '</b> · ' + esc(x.teacher + ' · ' + t('period') + ' ' + (x.period || '–')) + ' ' + badge(x.sm.avg) + ' ' + esc(t('n_recorded', { n: x.sm.n, m: x.sm.total })) + '</li>'; }).join('') + '</ul>';
  else h += focusFor(st, agg) + topicBars(agg);
  return h + '</article>';
}
