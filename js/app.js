/* Michael's 60-Day Fitness Challenge – main screens and navigation. */
(function () {
  'use strict';
  const E = window.ENGINE, P = window.PROGRAM, U = window.UI, X = window.EX, Fig = window.Fig, G = window.GUIDES;
  const D = E.D, esc = U.esc;
  const App = window.APP = { S: U.load(), anims: [], ticks: [], planMode: 'adapted', progressTab: 'overview', lib: { q: '', g: '', d: '', t: '', e: '', f: '' } };
  App.save = () => U.save(App.S);
  App.today = () => U.today();
  const S = () => App.S;
  const view = () => document.getElementById('view');
  const wu = () => S().settings.units.weight, lu = () => S().settings.units.length;

  // ---------- lifecycle helpers ----------
  App.stopAll = function () { App.anims.forEach((a) => a && a.stop && a.stop()); App.anims = []; App.ticks.forEach((t) => clearInterval(t)); App.ticks = []; };
  App.mountAnims = function (scope) {
    (scope || document).querySelectorAll('[data-anim]').forEach((el) => { const ex = X[el.getAttribute('data-anim')]; if (ex) App.anims.push(Fig.mount(el, ex, { still: el.hasAttribute('data-still') })); });
  };
  // personal figures in guide text come from data on this phone, never from the code
  App.gx = function (html) {
    const s = S(); const ser = E.weightSeries(s); const kg = ser.length ? ser[ser.length - 1].v : s.profile.startWeightKg;
    const w = kg ? U.kgTo(kg, wu()) : null; const p16 = kg ? Math.round(kg * 1.6 / 5) * 5 : null;
    return html.replace(/\{\{kgParen\}\}/g, w ? ' (currently about ' + w + ')' : '').replace(/\{\{kgAnd\}\}/g, w ? ' at about ' + w : '')
      .replace(/\{\{waistTarget\}\}/g, s.profile.heightCm ? ' – for you that is under about ' + (s.profile.heightCm / 2).toFixed(1) + ' cm (' + (s.profile.heightCm / 2 / 2.54).toFixed(1) + ' in)' : ' (add your height in Settings and the Progress screen shows your own target)')
      .replace(/\{\{proteinSentence\}\}/g, kg ? 'For you (about ' + w + ') 1.6 g/kg is roughly ' + p16 + ' g a day, spread over 3–4 meals.' : 'Log your weight and the Nutrition screen works out your own figure.');
  };
  App.applyTheme = function () { const t = S().settings.theme; document.documentElement.setAttribute('data-theme', t === 'auto' ? (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t); };

  // ---------- labels ----------
  const TYPE = { strength: ['Calisthenics', 'var(--c-strength)'], run: ['Running', 'var(--c-run)'], combined: ['Run + calisthenics', 'var(--c-combined)'], recovery: ['Active recovery', 'var(--c-recovery)'], rest: ['Rest', 'var(--c-rest)'], assess: ['Assessment', 'var(--c-assess)'] };
  App.TYPE = TYPE;
  App.itemTitle = function (it, date) {
    if (it.k === 'strength') return P.workouts[it.w].name + ' · ' + P.workouts[it.w].focus;
    if (it.k === 'run') { const r = App.runInfo(it, date); return r.sess ? r.sess.title + (r.sess.src === 'NHS Couch to 5K' ? ' (Couch to 5K)' : '') : 'Run'; }
    if (it.k === 'recovery') return it.light ? 'Optional mobility flow' : 'Mobility & recovery flow';
    if (it.k === 'assess') return it.part === 'initial' ? 'Initial fitness assessment' : it.part === 'mid' ? 'Mid-point check' : 'Final strength assessment';
    if (it.k === 'familiar') return 'Technique practice (familiarisation)';
    if (it.k === 'final') return 'Final measurements & 60-day review';
    return 'Rest day';
  };
  App.itemIcon = (it) => ({ strength: '💪', run: '🏃', recovery: '🧘', assess: '📋', familiar: '🎓', final: '🏁', rest: '😴' }[it.k] || '•');
  App.runInfo = function (it, date, original) {
    if (original) { const i = E.originalRunIndex(it.id); return { idx: i, sess: i == null ? null : P.runAt(i) }; }
    const r = E.runSessionFor(S(), it.id, date, App.today());
    if (r.missed) { const i = E.runPointer(S()); return { idx: i, sess: P.runAt(i), missed: true }; }
    return { idx: r.idx, sess: P.runAt(r.idx), logged: r.logged };
  };
  App.itemMinutes = function (it, date) {
    if (it.k === 'strength') return Math.round(E.buildWorkout(S(), it.w, date).estSecFull / 60);
    if (it.k === 'familiar') return Math.round(E.buildFamiliar(S(), date).estSec / 60);
    if (it.k === 'run') { const r = App.runInfo(it, date); return r.sess ? Math.round(E.runTotalSec(r.sess) / 60) : 30; }
    if (it.k === 'recovery') return Math.round(E.routineSec('recovery') / 60);
    if (it.k === 'assess') return 30; if (it.k === 'final') return 10; return 0;
  };
  App.itemHref = (it) => ({ strength: '#/workout/', familiar: '#/workout/', run: '#/run/', recovery: '#/routine/', assess: '#/assess/', final: '#/final/' }[it.k] || '#/day/') + encodeURIComponent(it.id);
  App.statusBadge = function (st) { const m = { done: ['✓ Done', 'ok'], partial: ['◐ Partial', 'warn'], missed: ['✕ Missed', 'bad'], skipped: ['– Skipped', 'muted'], today: ['Today', 'acc'], planned: ['Planned', 'muted'], optional: ['Optional', 'muted'], rest: ['Rest', 'muted'] }[st] || ['', '']; return m[0] ? `<span class="badge ${m[1]}">${m[0]}</span>` : ''; };
  App.guidance = function (type, d) {
    const g = { strength: 'Strength day: eat a normal meal 1–3 hours before, warm up fully and stop each set with the reps in reserve shown.', run: 'Run day: a light carbohydrate snack 1–2 hours before (e.g. a banana or toast). Keep the runs conversational.', combined: 'Run first while your legs are fresh, then the workout – or split them (run in the morning, workout later). Have protein and carbs afterwards.', recovery: 'Active recovery: 12-minute mobility flow and an easy 20–30 minute walk if you feel like it. No hard efforts.', rest: 'Rest day: recovery is when you adapt. Aim for 7–9 hours’ sleep, 6–8 glasses of fluid and protein at each meal. A gentle walk is fine.', assess: 'Assessment: be rested, warm up properly and record honest, controlled numbers – never test to exhaustion.' };
    return g[type] || g.rest;
  };

  // ---------- routing ----------
  const TABS = [['home', 'Home', U.icon.home], ['plan', 'Plan', U.icon.plan], ['workout', 'Workout', U.icon.workout], ['run', 'Run', U.icon.run], ['library', 'Library', U.icon.library], ['progress', 'Progress', U.icon.progress]];
  App.renderTabs = function (active) {
    document.getElementById('tabs').innerHTML = TABS.map(([k, l, ic]) => `<a href="#/${k}" class="tab${active === k ? ' on' : ''}" aria-label="${l}"${active === k ? ' aria-current="page"' : ''}>${ic}<span>${l}</span></a>`).join('');
  };
  // ---------- navigation memory ----------
  // Exercise pages remember the screen they were opened from (#/ex/<id>/<from>), so Back returns to that exact
  // day, workout, routine or assessment instead of the library. A short in-memory trail of visited screens lets
  // Back use real browser history (so the phone's own back gesture stays in step) and restore the scroll position.
  App.nav = { stack: [], scroll: {}, expect: null, seq: 0 };
  const dec = (x) => { try { return decodeURIComponent(x); } catch (e) { return x; } };
  App.cur = () => (location.hash || '').replace(/^#\/?/, '') || 'home';
  const ROUTE_RE = /^(home|plan|day|workout|run|routine|assess|final|library|ex|progress|nutrition|guides|guide|settings|book|report)(\/[A-Za-z0-9_:%.-]*)*$/;
  App.safeRoute = (r) => (typeof r === 'string' && r.length <= 2000 && ROUTE_RE.test(r) ? r : '');
  App.rootOf = function (r) { // first screen that is not an exercise page, e.g. ex/a/ex%2Fb%2Fday%252F… → day/…
    for (let i = 0; i < 40 && /^ex(\/|$)/.test(r || ''); i++) { const p = r.split('/'); r = p.length > 2 ? dec(p.slice(2).join('/')) : 'library'; }
    return App.safeRoute(r) || 'library';
  };
  App.exHref = function (id) { // link to an exercise page that knows how to get back here
    let from = App.cur();
    if (/^library(\/|$)/.test(from) || !App.safeRoute(from)) return '#/ex/' + encodeURIComponent(id);
    if (from.length > 400) from = App.rootOf(from);
    return '#/ex/' + encodeURIComponent(id) + '/' + encodeURIComponent(from);
  };
  const TAB_OF = { home: 'home', routine: 'home', assess: 'home', final: 'home', plan: 'plan', day: 'plan', workout: 'workout', run: 'run', library: 'library', progress: 'progress', report: 'progress' };
  App.tabOf = (r) => { const pg = App.rootOf(r || 'library').split('/')[0]; return TAB_OF[pg] || ''; };
  App.routeLabel = function (r) {
    const p = (r || 'library').split('/'), a = dec(p[1] || ''), date = a.slice(0, 10);
    const okDate = /^\d{4}-\d{2}-\d{2}$/.test(date); const n = okDate ? E.dayNum(date) : 0; const inProg = n >= 1 && n <= 60;
    switch (p[0]) {
      case 'day': return okDate ? (inProg ? 'Day ' + n + ' · ' : '') + D.nice(date) : 'Today';
      case 'workout': return okDate ? (inProg ? 'Day ' + n + ' workout · ' : 'Workout · ') + D.nice(date) : 'Workout';
      case 'run': return okDate ? (inProg ? 'Day ' + n + ' run · ' : 'Run · ') + D.nice(date) : 'Run';
      case 'routine': { const k = dec(p[2] || '') || 'recovery'; return P.routines[k] ? P.routines[k].name : 'Routine'; }
      case 'assess': return okDate ? 'Assessment · ' + D.nice(date) : 'Assessment';
      case 'final': return 'Final review';
      case 'ex': return X[a] ? X[a].name : 'Exercise';
      case 'home': return 'Home';
      case 'plan': return 'Plan';
      case 'progress': case 'report': return 'Progress';
      case 'nutrition': return 'Nutrition & Recovery';
      case 'guides': case 'guide': return 'Guides';
      case 'settings': return 'Settings';
      case 'book': return 'Program book';
      default: return 'Library';
    }
  };
  App.track = function (cur) { // returns true when this navigation is a step back to the previous screen
    const st = App.nav.stack, top = st[st.length - 1];
    if (top === cur) return false;
    if (top != null) App.nav.scroll[top] = window.scrollY;
    if (st.length > 1 && st[st.length - 2] === cur) { st.pop(); return true; }
    st.push(cur); if (st.length > 60) st.splice(0, st.length - 60);
    return false;
  };
  App.goBack = function (h) {
    const target = h.replace(/^#\/?/, '') || 'home', st = App.nav.stack;
    let topWin = false; try { topWin = window.self === window.top; } catch (e) { topWin = false; }
    // real history step when the previous screen is the one we want (not inside embedded previews)
    if (topWin && st.length > 1 && st[st.length - 1] === App.cur() && st[st.length - 2] === target) {
      const seq = App.nav.seq; App.nav.expect = target; history.back();
      setTimeout(() => { if (App.nav.seq === seq) { App.nav.expect = null; location.hash = h; } }, 900);
      return;
    }
    if (location.hash === h) App.route(); else location.hash = h;
  };
  App.route = function () {
    const cur = App.cur(), nav = App.nav; nav.seq++;
    if (nav.expect) { const want = nav.expect; nav.expect = null; if (cur !== want) { location.hash = '#/' + want; return; } }
    const back = App.track(cur);
    App.stopAll(); U.closeSheet();
    const parts = cur.split('/').map(dec);
    const page = parts[0] || 'home', a = parts[1], b = parts[2];
    const R = window.SCREENS || {};
    let tab = page;
    try {
      if (page === 'home') App.home();
      else if (page === 'plan') App.plan();
      else if (page === 'day') { tab = 'plan'; App.dayView(a); }
      else if (page === 'workout') { R.workout(a); }
      else if (page === 'run') { R.run(a); }
      else if (page === 'routine') { tab = 'home'; R.routine(a, b); }
      else if (page === 'assess') { tab = 'home'; R.assess(a); }
      else if (page === 'final') { tab = 'home'; R.final(a); }
      else if (page === 'library') App.library();
      else if (page === 'ex') { const from = App.safeRoute(parts.slice(2).join('/')); tab = App.tabOf(from); App.exercise(a, from); }
      else if (page === 'progress') { App.progressTab = a || App.progressTab; App.progress(); }
      else if (page === 'nutrition') { tab = ''; App.nutrition(); }
      else if (page === 'guides') { tab = ''; App.guides(); }
      else if (page === 'guide') { tab = ''; App.guide(a); }
      else if (page === 'settings') { tab = ''; App.settings(); }
      else if (page === 'book') { tab = ''; App.book(); }
      else if (page === 'report') { tab = 'progress'; App.report(); }
      else App.home();
    } catch (err) { console.error(err); view().innerHTML = `<div class="card"><h2>Something went wrong</h2><p>${esc(err.message)}</p><a class="btn" href="#/home">Back to Home</a></div>`; }
    App.renderTabs(tab === 'routine' || tab === 'assess' ? 'home' : tab);
    document.body.classList.toggle('playing', !!document.querySelector('.player'));
    App.mountAnims(view());
    if (!App.keepScroll) window.scrollTo(0, back && nav.scroll[cur] != null ? nav.scroll[cur] : 0); App.keepScroll = false;
  };
  App.refresh = function () { App.keepScroll = true; const y = window.scrollY; App.route(); window.scrollTo(0, y); };

  // ---------- header ----------
  // back: where the arrow goes; backLabel (optional) names that screen, e.g. "Day 4 · Mon 4 Jan"
  App.header = function (title, sub, back, backLabel) {
    const lbl = backLabel ? 'Back to ' + backLabel : 'Back';
    return `<div class="pagehead">${back ? `<a class="iconbtn" href="${esc(back)}" data-back aria-label="${esc(lbl)}" title="${esc(lbl)}">${U.icon.back}</a>` : ''}<div class="ph-t">${back && backLabel ? `<a class="crumb" href="${esc(back)}" data-back tabindex="-1" aria-hidden="true">‹ ${esc(backLabel)}</a>` : ''}<h1>${esc(title)}</h1>${sub ? `<div class="ph-s">${esc(sub)}</div>` : ''}</div></div>`;
  };

  // ---------- HOME ----------
  App.ftin = function (cm) { const inch = cm / 2.54; let ft = Math.floor(inch / 12), i = Math.round(inch - ft * 12); if (i === 12) { ft++; i = 0; } return ft + ' ft ' + i + ' in'; };
  App.profileLine = function (s) {
    const p = s.profile; const ser = E.weightSeries(s); const kg = ser.length ? ser[0].v : p.startWeightKg; const parts = [];
    if (p.heightCm) parts.push(App.ftin(p.heightCm));
    if (kg) parts.push('starting ' + U.kgTo(kg, 'kg') + ' / ' + U.kgTo(kg, 'lb'));
    return parts.length ? ' (' + parts.join(', ') + ')' : '';
  };
  App.bookProfile = function (s) {
    const p = s.profile; const ser = E.weightSeries(s); const kg0 = ser.length ? ser[0].v : p.startWeightKg; const kg = ser.length ? ser[ser.length - 1].v : kg0;
    if (!p.heightCm && !kg) return '<section><h2>Your profile</h2><p>Add your height and weight in the app (Settings → Profile) and print again to include your personal targets here.</p></section>';
    const en = E.energy({ weightKg: kg, heightCm: p.heightCm, age: p.age, activity: p.activity, sex: p.sex });
    const rows = [];
    if (p.heightCm) rows.push(['Height', Math.round(p.heightCm * 10) / 10 + ' cm (' + App.ftin(p.heightCm) + ')']);
    if (kg0) rows.push(['Starting weight', U.kgTo(kg0, 'kg') + ' · ' + U.kgTo(kg0, 'lb') + ' · ' + U.kgTo(kg0, 'st')]);
    if (kg && p.heightCm) rows.push(['BMI (screening only)', (kg / Math.pow(p.heightCm / 100, 2)).toFixed(1) + ' – BMI cannot tell fat from muscle; track your waist too']);
    if (p.heightCm) rows.push(['Waist target (NICE)', 'less than half your height: under ' + (p.heightCm / 2).toFixed(1) + ' cm (' + (p.heightCm / 2 / 2.54).toFixed(1) + ' in)']);
    if (kg) rows.push(['Protein', 'about ' + Math.round(kg * 1.6 / 5) * 5 + ' g a day (1.6 g/kg; practical range ' + Math.round(kg * 1.2 / 5) * 5 + '–' + Math.round(kg * 1.6 / 5) * 5 + ' g)']);
    if (en) rows.push(['Energy (estimate)', 'maintenance about ' + en.tdee + ' kcal; suggested ' + en.low + '–' + en.high + ' kcal a day (300–500 below maintenance)']);
    else if (kg && p.heightCm) { const e30 = E.energy({ weightKg: kg, heightCm: p.heightCm, age: 30, activity: p.activity, sex: p.sex }), e50 = E.energy({ weightKg: kg, heightCm: p.heightCm, age: 50, activity: p.activity, sex: p.sex }); if (e30 && e50) rows.push(['Energy (estimate)', 'maintenance roughly ' + e50.tdee + '–' + e30.tdee + ' kcal a day if you are 30–50 years old; aim about 300–500 kcal below it. Enter your age in the app for your own figure.']); }
    rows.push(['Fluids', '6–8 glasses a day, more around runs (NHS)']);
    return '<section><h2>Your profile and daily targets</h2><table class="tbl kv">' + rows.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('') + '</table><p class="small">Estimates are starting points, not prescriptions. Recalculate every few weeks as your weight changes.</p></section>';
  };
  App.welcomeCard = function () {
    const p = S().profile; const lb = wu() !== 'kg';
    return `<section class="card welcome"><h2>👋 Welcome, ${esc(p.name || 'Michael')}</h2><p class="small">Set up your profile once – about 30 seconds. It is stored only on this phone and used for your body-composition and nutrition estimates.</p>
      <form data-form="welcome" class="grid2"><label>Name <input name="name" value="${esc(p.name || 'Michael')}" autocomplete="given-name"></label><label>Weight units <select name="wunit"><option value="kg" ${lb ? '' : 'selected'}>Kilograms</option><option value="lb" ${lb ? 'selected' : ''}>Pounds</option></select></label>
      <label>Height: feet <input name="heightFt" type="number" inputmode="numeric" min="4" max="7" placeholder="ft"></label><label>and inches <input name="heightIn" type="number" inputmode="decimal" min="0" max="11.9" step="0.5" placeholder="in"></label>
      <label>…or height in cm <input name="heightCm" type="number" inputmode="decimal" step="0.1" placeholder="cm"></label><label>Starting weight <input name="startWeight" type="number" inputmode="decimal" step="0.1" placeholder="${lb ? 'lb' : 'kg'}"></label>
      <label>Age (optional) <input name="age" type="number" inputmode="numeric" min="16" max="90"></label><span></span>
      <button class="btn primary" type="submit">Save profile</button><button class="btn" type="button" data-act="welcome-skip">Later</button></form>
      <p class="small muted">Change these any time in Settings. The weight you record at your Day 1 assessment becomes your official starting point.</p></section>`;
  };
  App.home = function () {
    const s = S(), t = App.today(), n = E.dayNum(t), st = E.stats(s, t);
    const newSug = E.suggestOnOpen(s, t); if (newSug.length) { s.suggestions = (s.suggestions || []).concat(newSug); App.save(); }
    E.achievements(s, t); App.save();
    let html = '';
    if (U.simDate) html += `<div class="note sim">Preview date: ${esc(D.long(t))}. <a href="${location.pathname}#/home">Use today’s real date</a></div>`;
    if (!U.storageOk) html += `<div class="note warn">Preview mode: this browser view can’t save data. Open the app from your own link (see Settings → Install) so your progress is kept.</div>`;
    if (!s.profile.onboarded && (!s.profile.heightCm || s.profile.startWeightKg == null)) html += App.welcomeCard();
    if (n < 1) html += App.preStart(t, n);
    else {
      const d = E.day(s, t), type = E.dayType(d);
      const phase = n <= 60 ? E.PHASE_NAMES[E.phaseOf(n)] : 'Follow-on plan';
      html += `<section class="hero" style="--tc:${TYPE[type][1]}"><div class="hero-top"><div><div class="hero-date">${esc(D.long(t))}</div><h1 class="hero-day">${n <= 60 ? 'Day ' + n + ' <small>of 60</small>' : 'Day ' + n + ' <small>· follow-on</small>'}</h1><div class="hero-sub">${d.week > 0 ? 'Week ' + d.week + ' · ' : ''}${esc(phase)}</div></div>${U.ring(Math.min(100, Math.round(100 * Math.min(n, 60) / 60)), Math.min(100, Math.round(100 * Math.min(n, 60) / 60)) + '%', 'of program')}</div>`;
      html += `<div class="today"><div class="today-h"><span class="pill" style="background:${TYPE[type][1]}">${TYPE[type][0]}</span><span class="muted">Today</span></div>`;
      d.items.forEach((it) => { const stt = E.itemStatus(s, it, t, t); html += `<a class="titem" href="${it.k === 'rest' ? '#/day/' + t : App.itemHref(it)}"><span class="ti-ic">${App.itemIcon(it)}</span><span class="ti-b"><b>${esc(App.itemTitle(it, t))}</b>${it.k !== 'rest' ? `<small>about ${App.itemMinutes(it, t)} min</small>` : ''}</span>${App.statusBadge(stt === 'today' ? '' : stt)}</a>`; });
      const next = d.items.filter((x) => x.k !== 'rest').find((x) => { const z = E.itemStatus(s, x, t, t); return z !== 'done' && z !== 'skipped'; });
      if (next) html += `<a class="btn big primary" href="${App.itemHref(next)}">▶ Start ${next.k === 'run' ? 'today’s run' : next.k === 'recovery' ? 'recovery flow' : next.k === 'assess' || next.k === 'final' ? 'assessment' : 'today’s workout'}</a>`;
      else if (type !== 'rest') html += `<div class="done-msg">🎉 All done for today – great work.</div>`;
      html += `<p class="guid">${esc(App.guidance(type, d))}</p></div></section>`;
      html += App.suggestionCards();
      html += App.checkinCard(t);
      const daysLeft = D.diff(P.end, t);
      html += `<section class="card"><h2>Your progress</h2><div class="rings">${U.ring(st.adherence, st.adherence + '%', 'sessions completed', 'var(--c-ok)')}${U.ring(Math.round(100 * E.runCompletedCount(s) / 27), E.runCompletedCount(s) + '/27', 'Couch to 5K runs', 'var(--c-run)')}${U.ring(daysLeft > 0 ? Math.round(100 * (60 - daysLeft) / 60) : 100, daysLeft > 0 ? daysLeft + 'd' : '✓', daysLeft > 0 ? 'to 1 March' : '1 March reached', 'var(--c-assess)')}</div>
      <div class="kpis"><div><b>${st.workouts}</b><span>${st.workouts === 1 ? 'workout' : 'workouts'}</span></div><div><b>${st.runs}</b><span>${st.runs === 1 ? 'run' : 'runs'}</span></div><div><b>${st.minutes}</b><span>${st.minutes === 1 ? 'minute' : 'minutes'}</span></div><div><b>${st.streak}</b><span>session streak</span></div></div></section>`;
      html += App.runCard() + App.weightCard() + App.upcomingCard(t) + App.milestoneCard(t);
      if (!s.lastBackup || D.diff(t, s.lastBackup.slice(0, 10)) >= 7) html += `<section class="card subtle"><h3>💾 Weekly backup</h3><p>Your data lives only on this phone. Save a backup file to your personal cloud or email it to yourself.</p><button class="btn" data-act="backup">Back up now</button></section>`;
    }
    view().innerHTML = html;
  };
  App.preStart = function (t, n) {
    const s = S(); const days = 1 - n;
    return `<section class="hero" style="--tc:var(--c-assess)"><div class="hero-date">${esc(D.long(t))}</div><h1 class="hero-day">${days === 1 ? 'Starts tomorrow' : 'Starts in ' + days + ' days'}</h1><div class="hero-sub">Day 1 is Friday 1 January 2027 – your initial assessment.</div></section>
    <section class="card"><h2>Get ready</h2><ol class="ready">
    <li class="${s.profile.screening ? 'ok' : ''}"><a href="#/guide/screening">Complete the 7-question health check</a>${s.profile.screening ? ' ✓' : ''}</li>
    <li class="${s.profile.age ? 'ok' : ''}"><a href="#/settings">Add your age and starting weight</a> (for calorie estimates)</li>
    <li><a href="#/guide/bar">Check your pull-up bar is safe</a></li>
    <li><a href="#" data-act="install">Add this app to your home screen</a></li>
    <li>Tomorrow morning: weigh in and measure your waist before breakfast.</li></ol>
    <a class="btn big primary" href="#/day/${P.start}">Preview Day 1</a> <a class="btn" href="#/plan">See the full 60-day plan</a></section>${App.upcomingCard(P.start, 3)}`;
  };
  App.suggestionCards = function () {
    const pend = (S().suggestions || []).filter((x) => x.status === 'pending');
    if (!pend.length) return '';
    return `<section class="card coach"><h2>🧭 Coach suggestions</h2>${pend.map((x) => `<div class="sug"><b>${esc(x.title)}</b><p>${esc(x.reason)}</p><div class="row">${x.type === 'missed' ? (x.options || []).map((o) => `<button class="btn small" data-act="sug-move" data-id="${x.id}" data-to="${o}">Move to ${esc(D.nice(o))}</button>`).join('') + `<button class="btn small" data-act="sug-accept" data-id="${x.id}">Skip it</button>` : x.type === 'info' ? `<button class="btn small" data-act="sug-accept" data-id="${x.id}">Got it</button>` : `<button class="btn small primary" data-act="sug-accept" data-id="${x.id}">Accept</button><button class="btn small" data-act="sug-decline" data-id="${x.id}">Decline</button>`}</div></div>`).join('')}</section>`;
  };
  App.checkinCard = function (t) {
    if ((S().checkins || []).some((c) => c.date === t)) return '';
    return `<section class="card"><h3>How are you today? <small class="muted">(optional, 10 seconds)</small></h3><form class="checkin" data-form="checkin">
      <label>Energy <select name="energy"><option value="">–</option><option value="1">1 · very low</option><option value="2">2 · low</option><option value="3">3 · OK</option><option value="4">4 · good</option><option value="5">5 · great</option></select></label>
      <label>Sleep (hours) <input name="sleepH" type="number" inputmode="decimal" step="0.5" min="0" max="14"></label>
      <label>Muscle soreness <select name="soreness"><option value="">–</option>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<option value="${v}">${v}${v === 0 ? ' · none' : v >= 7 ? ' · high' : ''}</option>`).join('')}</select></label>
      <button class="btn small primary" type="submit">Save</button></form></section>`;
  };
  App.runCard = function () {
    const s = S(); const ptr = E.runPointer(s); const next = P.runAt(ptr); const st = E.stats(s, App.today());
    return `<section class="card"><h2>🏃 Running</h2><div class="bar"><i style="width:${Math.min(100, Math.round(100 * Math.min(27, E.runCompletedCount(s)) / 27))}%;background:var(--c-run)"></i></div><p>Next run: <b>${esc(next.title)}</b> – ${esc(next.note)}</p><p class="muted">Longest continuous run so far: <b>${st.longestRunSec ? U.dur(st.longestRunSec) : 'not yet logged'}</b>${st.km ? ' · ' + st.km + ' km logged' : ''}</p></section>`;
  };
  App.weightCard = function () {
    const s = S(); const ser = E.weightSeries(s); const t = App.today();
    const start = ser.length ? ser[0].v : s.profile.startWeightKg; const avg = ser.length ? E.avg7(ser, t) || ser[ser.length - 1].v : null;
    const w = E.firstLast(s, 'waistCm');
    return `<section class="card"><h2>⚖️ Body</h2><div class="kpis"><div><b>${U.kgTo(start, wu())}</b><span>start</span></div><div><b>${avg != null ? U.kgTo(avg, wu()) : '–'}</b><span>7-day average</span></div><div><b>${avg != null && start != null ? U.kgDelta(avg - start, wu() === 'kg' ? 'kg' : 'lb') : '–'}</b><span>change</span></div><div><b>${w.last != null && w.first != null ? (w.last - w.first > 0 ? '+' : '') + U.cmTo(w.last - w.first, lu()) : '–'}</b><span>waist change</span></div></div><a class="btn" href="#/progress/body">Log weight & measurements</a><p class="muted small">Weight isn’t the only measure of success – strength, running and waist matter just as much.</p></section>`;
  };
  App.upcomingCard = function (from, n) {
    const s = S(); let html = '<section class="card"><h2>Coming up</h2><ul class="upc">';
    for (let k = from === App.today() ? 1 : 0, c = 0; c < (n || 3); k++, c++) {
      const d = D.add(from, k); if (E.dayNum(d) < 1) { c--; continue; }
      const dd = E.day(s, d); const type = E.dayType(dd);
      html += `<li><a href="#/day/${d}"><span class="dot" style="background:${TYPE[type][1]}"></span><b>${esc(D.nice(d))}</b><span>${dd.items.map((it) => esc(App.itemTitle(it, d).split(' · ')[0])).join(' + ')}</span></a></li>`;
    }
    return html + '</ul></section>';
  };
  App.milestoneCard = function (t) {
    const got = E.achievements(S(), t); const list = P.achievements;
    const done = list.filter((a) => got[a.id]).sort((a, b) => (got[a.id] < got[b.id] ? 1 : -1)).slice(0, 3); const nextA = list.filter((a) => !got[a.id]).slice(0, 3);
    return `<section class="card"><h2>🏅 Milestones <small class="muted">${Object.keys(got).length}/${list.length}</small></h2><div class="badges">${done.map((a) => `<div class="bdg on"><span>${a.icon}</span><b>${esc(a.name)}</b></div>`).join('')}${nextA.map((a) => `<div class="bdg"><span>${a.icon}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`).join('')}</div><a class="btn small" href="#/progress/achievements">All achievements</a></section>`;
  };

  // ---------- PLAN ----------
  App.plan = function () {
    const s = S(), t = App.today(); const orig = App.planMode === 'original';
    let html = App.header('Your 60-day plan', '1 January – 1 March 2027');
    html += `<div class="seg" role="tablist"><button class="${!orig ? 'on' : ''}" data-act="planmode" data-v="adapted">My adapted plan</button><button class="${orig ? 'on' : ''}" data-act="planmode" data-v="original">Original plan</button></div>`;
    html += `<div class="phases">${P.phases.map((p) => `<button class="phase" style="--pc:${p.colour}" data-act="phase" data-id="${p.id}"><b>Phase ${p.id}</b><span>${esc(p.dates)}</span><small>${esc(p.name)}</small></button>`).join('')}</div>`;
    const months = [[2027, 0], [2027, 1], [2027, 2]];
    months.forEach(([y, m]) => {
      const first = D.fmt(new Date(Date.UTC(y, m, 1))); const dim = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      const lead = (D.dow(first) + 6) % 7;
      html += `<section class="card cal"><h2>${new Date(Date.UTC(y, m, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2><div class="cal-h">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">`;
      for (let i = 0; i < lead; i++) html += '<span></span>';
      for (let dn = 1; dn <= dim; dn++) {
        const d = D.add(first, dn - 1); const n = E.dayNum(d); const inProg = n >= 1 && n <= 60;
        const dd = orig ? E.baseDay(d) : E.day(s, d); const type = E.dayType(dd);
        const stt = orig ? (d < t ? '' : '') : E.dayStatus(s, dd, t);
        html += `<a class="cd ${inProg ? '' : 'out'} st-${stt} ${d === t ? 'tod' : ''}" href="#/day/${d}" style="--tc:${TYPE[type][1]}" aria-label="${esc(D.long(d) + ': ' + TYPE[type][0] + (stt ? ', ' + stt : ''))}"><span class="cdn">${dn}</span><i></i>${!orig && ['done', 'partial', 'missed', 'skipped'].includes(stt) ? `<em class="mk mk-${stt}">${{ done: '✓', partial: '◐', missed: '✕', skipped: '–' }[stt]}</em>` : ''}</a>`;
      }
      html += '</div></section>';
    });
    html += `<section class="card legend"><h3>Key</h3>${Object.keys(TYPE).map((k) => `<span><i style="background:${TYPE[k][1]}"></i>${TYPE[k][0]}</span>`).join('')}<span><em class="mk mk-done">✓</em>Completed</span><span><em class="mk mk-partial">◐</em>Partly completed</span><span><em class="mk mk-missed">✕</em>Missed</span><span><em class="mk mk-skipped">–</em>Skipped</span></section>`;
    html += `<section class="card"><h2>Your weekly rhythm</h2><table class="tbl"><tr><td>Mon</td><td>Couch to 5K run, then Full Body A</td></tr><tr><td>Tue</td><td>Active recovery (12-min mobility flow, optional walk)</td></tr><tr><td>Wed</td><td>Full Body B (lighter on the legs before Thursday’s run)</td></tr><tr><td>Thu</td><td>Couch to 5K run</td></tr><tr><td>Fri</td><td>Rest</td></tr><tr><td>Sat</td><td>Couch to 5K run, then Full Body C</td></tr><tr><td>Sun</td><td>Rest</td></tr></table><p class="muted">Exceptions: Day 1 assessment, Day 2 first run, Day 3 technique practice, Wed 27 Jan mid-point check, Fri 26 Feb final strength tests, Sat 27 Feb run only (taper), Mon 1 Mar final run and review.</p><a class="btn" href="#/guide/phases">Phase-by-phase guide</a> <a class="btn" href="#/book">Printable program</a></section>`;
    view().innerHTML = html;
  };

  // ---------- DAY ----------
  App.dayView = function (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) date = App.today();
    const s = S(), t = App.today(), n = E.dayNum(date); const orig = App.planMode === 'original';
    const d = orig ? E.baseDay(date) : E.day(s, date); const type = E.dayType(d);
    let html = App.header(D.long(date), (n >= 1 ? (n <= 60 ? 'Day ' + n + ' of 60' : 'Follow-on day ' + (n - 60)) + (d.week > 0 ? ' · Week ' + d.week : '') + ' · ' + (E.PHASE_NAMES[E.phaseOf(n)] || '') : 'Before the program'), '#/plan');
    html += `<div class="row navdays"><a class="btn small" href="#/day/${D.add(date, -1)}">‹ ${esc(D.nice(D.add(date, -1)))}</a><span class="pill" style="background:${TYPE[type][1]}">${TYPE[type][0]}</span><a class="btn small" href="#/day/${D.add(date, 1)}">${esc(D.nice(D.add(date, 1)))} ›</a></div>`;
    if (orig) html += `<div class="note">Showing the <b>original plan</b>. <a href="#" data-act="planmode" data-v="adapted">Switch to your adapted plan</a></div>`;
    d.items.forEach((it) => { html += App.itemCard(it, date, orig); });
    html += `<p class="guid">${esc(App.guidance(type, d))}</p>`;
    view().innerHTML = html;
  };
  App.itemCard = function (it, date, orig) {
    const s = S(), t = App.today(); const stt = orig ? 'planned' : E.itemStatus(s, it, date, t);
    let body = '', actions = '';
    if (it.k === 'strength' || it.k === 'familiar') {
      const w = it.k === 'strength' ? E.buildWorkout(s, it.w, date, { original: orig }) : E.buildFamiliar(s, date);
      const o = it.k === 'strength' && !orig ? E.buildWorkout(s, it.w, date, { original: true }) : null;
      body += `<p class="muted">About <b>${Math.round(w.estSecFull / 60)} min</b> including warm-up and cool-down · Week ${w.week || 0} · stop each set with <b>${w.rir}</b> reps in reserve</p>`;
      body += `<p class="small"><b>Warm-up</b> (${U.mins(w.warm.reduce((a, x) => a + x.sec + 5, 0))}): ${w.warm.map((x) => `<a href="${App.exHref(x.ex)}">${esc(X[x.ex].name)}</a>`).join(', ')}</p>`;
      w.circuits.forEach((c, ci) => {
        body += `<h4>${esc(c.name)} – ${c.rounds} round${c.rounds > 1 ? 's' : ''}</h4><ul class="exl">`;
        c.items.forEach((x, k) => { const oi = o && o.circuits[ci].items[k]; const diff = oi && (oi.ex !== x.ex || oi.dose !== x.dose);
          body += `<li><a href="${App.exHref(x.ex)}" class="exrow"><span class="thumb" data-anim="${x.ex}" data-still></span><span><b>${esc(X[x.ex].name)}</b><small>${esc(U.doseText(x))} × ${c.rounds} · ${esc(X[x.ex].tempo.txt)}</small>${x.note ? `<small class="warnt">${esc(x.note)}</small>` : ''}${diff ? `<small class="muted">Original plan: ${esc(X[oi.ex].name)}, ${esc(U.doseText(oi))}</small>` : ''}</span></a></li>`; });
        body += `</ul><p class="small muted">Rest ${c.restEx} s between exercises${c.rounds > 1 ? ', ' + c.restRound + ' s between rounds' : ''}.</p>`;
      });
      body += `<p class="small"><b>Cool-down</b>: ${w.cool.map((x) => `<a href="${App.exHref(x.ex)}">${esc(X[x.ex].name)}</a>`).join(', ')}</p>`;
    } else if (it.k === 'run') {
      const r = App.runInfo(it, date, orig); const sess = r.sess;
      if (sess) {
        body += `<p><b>${esc(sess.title)}</b> · ${esc(sess.src)} · ${U.mins(E.runTotalSec(sess))} total</p><p class="muted">${esc(sess.note)}</p>${App.timelineBar(sess)}`;
        body += `<p class="small">5-min brisk warm-up walk → ${esc(App.segSummary(sess))} → 5-min cool-down walk, then stretches.</p>`;
        if (!orig && r.missed) body += `<p class="warnt small">Not logged – this run hasn’t been used up. Your next run day continues with the session you’re due.</p>`;
        if (!orig && r.logged) body += `<p class="small">Logged: ${esc(r.logged.completed === 'yes' ? 'completed' : r.logged.completed === 'partial' ? 'partly completed' : 'not completed')}${r.logged.distanceKm ? ' · ' + r.logged.distanceKm + ' km' : ''}${r.logged.rpe ? ' · effort ' + r.logged.rpe + '/10' : ''}</p>`;
        if (it.finalRun) body += `<p class="small">Final run assessment: run continuously for your session and record your distance. Only if the 28- and 30-minute runs felt comfortable (effort 6/10 or less, no pain) can you choose to keep going towards 5 km at the end.</p>`;
      }
    } else if (it.k === 'recovery') {
      body += `<p class="muted">${U.mins(E.routineSec('recovery'))} gentle mobility${it.light ? ' (optional before the final assessment)' : ''} + optional 20–30 min easy walk.</p><p class="small">${P.routines.recovery.items.map(([id]) => esc(X[id].name)).join(' · ')}</p>`;
    } else if (it.k === 'assess') {
      body += `<p class="muted">About 30 minutes: warm-up, then controlled tests – push-ups, squats, plank, side planks, dead hang, scapular pull-ups${it.part === 'final' ? ' and pull-up attempts' : ''}. Nothing to exhaustion.</p>`;
    } else if (it.k === 'final') {
      body += `<p class="muted">Morning measurements (weight, waist and optional measures), then your final run and the 60-day review with before-and-after results.</p>`;
    } else body += `<p class="muted">Rest day – nothing scheduled. Rest days never count against you.</p>`;
    if (!orig && it.k !== 'rest') {
      actions += `<a class="btn primary" href="${App.itemHref(it)}">${stt === 'done' ? 'Open' : 'Start'}</a>`;
      if (stt !== 'done' && (it.k === 'strength' || it.k === 'run' || it.k === 'recovery' || it.k === 'familiar')) actions += `<button class="btn" data-act="quickdone" data-id="${esc(it.id)}">Mark as done</button>`;
      if (stt !== 'done' && stt !== 'skipped' && it.k !== 'final') actions += `<button class="btn" data-act="skip" data-id="${esc(it.id)}">Skip</button>`;
      if (stt === 'skipped') actions += `<button class="btn" data-act="unskip" data-id="${esc(it.id)}">Undo skip</button>`;
      if ((it.k === 'strength' || it.k === 'familiar') && stt !== 'done') actions += `<button class="btn" data-act="move" data-id="${esc(it.id)}">Move</button>`;
      if (it.moved) body = `<p class="note small">Moved from ${esc(D.nice(it.from))}.</p>` + body;
    }
    return `<section class="card item"><div class="item-h"><span class="ti-ic">${App.itemIcon(it)}</span><h2>${esc(App.itemTitle(it, date))}</h2>${App.statusBadge(stt)}</div>${body}${actions ? `<div class="row wrap">${actions}</div>` : ''}</section>`;
  };
  App.segSummary = function (sess) {
    const runs = sess.segs.filter((x) => x.t === 'run'); if (runs.length === 1) return 'run ' + U.dur(runs[0].s) + ' continuously';
    const uniq = Array.from(new Set(sess.segs.map((x) => x.t + x.s))).length;
    if (uniq <= 2) { const w = sess.segs.find((x) => x.t === 'walk'); return runs.length + ' × run ' + U.dur(runs[0].s) + (w ? ' with ' + U.dur(w.s) + ' walks' : ''); }
    return sess.segs.map((x) => (x.t === 'run' ? 'run ' : 'walk ') + U.dur(x.s)).join(', ');
  };
  App.timelineBar = function (sess) {
    const segs = [{ t: 'warm', s: sess.warm }].concat(sess.segs, [{ t: 'cool', s: sess.cool }]); const tot = segs.reduce((a, x) => a + x.s, 0);
    return `<div class="tl" aria-hidden="true">${segs.map((x) => `<i class="tl-${x.t}" style="flex:${x.s}"></i>`).join('')}</div><div class="tl-k small muted"><span class="k warm"></span>Walk (warm-up/cool-down) <span class="k run"></span>Run <span class="k walk"></span>Walk</div>`;
  };

  // ---------- LIBRARY ----------
  App.library = function () {
    const f = App.lib; const groups = window.MUSCLE_GROUPS;
    const types = Array.from(new Set(Object.values(X).map((e) => e.type))); const equips = Array.from(new Set([].concat(...Object.values(X).map((e) => e.equip))));
    let html = App.header('Exercise library', Object.keys(X).length + ' exercises with animated, original illustrations');
    html += `<div class="filters"><input type="search" placeholder="Search exercises" value="${esc(f.q)}" data-lib="q" aria-label="Search">
      <select data-lib="g" aria-label="Muscle group"><option value="">All muscle groups</option>${Object.keys(groups).map((g) => `<option ${f.g === g ? 'selected' : ''}>${g}</option>`).join('')}</select>
      <select data-lib="d" aria-label="Difficulty"><option value="">Any difficulty</option>${[['1', 'Beginner (1)'], ['2', 'Beginner+ (2)'], ['3', 'Intermediate (3)'], ['4', 'Harder (4)'], ['5', 'Advanced (5)']].map(([v, l]) => `<option value="${v}" ${f.d === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <select data-lib="t" aria-label="Type"><option value="">All types</option>${types.map((x) => `<option ${f.t === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <select data-lib="e" aria-label="Equipment"><option value="">Any equipment</option>${equips.map((x) => `<option ${f.e === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
      <select data-lib="f" aria-label="Progression"><option value="">All progressions</option>${Object.keys(P.families).map((k) => `<option value="${k}" ${f.f === k ? 'selected' : ''}>${esc(P.families[k].name)}</option>`).join('')}</select></div>`;
    const list = Object.values(X).filter((e) => {
      if (f.q && !(e.name + ' ' + e.type + ' ' + e.pattern).toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.g && !e.muscles.p.concat(e.muscles.s).some((m) => groups[f.g].includes(m))) return false;
      if (f.d && String(e.diff) !== f.d) return false; if (f.t && e.type !== f.t) return false; if (f.e && !e.equip.includes(f.e)) return false;
      if (f.f && !P.families[f.f].ladder.includes(e.id) && P.families[f.f].nobar !== e.id) return false; return true;
    });
    if (f.f) list.sort((a, b) => P.families[f.f].ladder.indexOf(a.id) - P.families[f.f].ladder.indexOf(b.id));
    html += `<p class="muted small">${list.length} shown</p><div class="lib">${list.map((e) => `<a class="libcard" href="${App.exHref(e.id)}"><span class="thumb big" data-anim="${e.id}" data-still></span><b>${esc(e.name)}</b><small>${esc(e.type)} · ${'●'.repeat(e.diff)}${'○'.repeat(5 - e.diff)}</small><small class="muted">${esc(e.muscles.p.map((m) => window.MUSCLES[m]).join(', '))}</small></a>`).join('')}</div>`;
    view().innerHTML = html;
  };
  App.familiesOf = (id) => Object.keys(P.families).filter((k) => P.families[k].ladder.includes(id) || P.families[k].nobar === id);
  App.exercise = function (id, from) {
    const e = X[id]; if (!e) { App.library(); return; }
    from = App.safeRoute(from) || 'library'; const backHref = '#/' + from, backLbl = App.routeLabel(from);
    const fams = App.familiesOf(id); const M = window.MUSCLES;
    const ladder = fams.length ? P.families[fams[0]].ladder : []; const li = ladder.indexOf(id);
    const easier = li > 0 ? ladder.slice(0, li).reverse() : (e.base ? [] : []); const harder = li >= 0 ? ladder.slice(li + 1) : [];
    const where = fams.map((f) => { const w = Object.keys(P.workouts).find((k) => P.workouts[k].circuits.some((c) => c.fam.includes(f))); return w ? P.workouts[w].name + ' (' + P.families[f].name + ')' : P.families[f].name; });
    Object.keys(P.routines).forEach((r) => { if (P.routines[r].items.some(([x]) => x === id)) where.push(P.routines[r].name + (r.startsWith('cd_') ? ' – ' + r.replace('cd_', '').replace('run', 'after runs') : '')); });
    let html = App.header(e.name, e.type + ' · ' + e.pattern + ' · difficulty ' + e.diff + '/5', backHref, backLbl);
    html += `<section class="card illcard"><div class="anim big" data-anim="${id}"></div><div class="ill-panels">${Fig.panels(e)}</div><p class="small muted">Arrows show the direction of movement. <span class="mk-prim">■</span> target muscles · <span class="mk-sec">■</span> secondary muscles.</p></section>`;
    html += `<section class="card"><div class="mm">${Fig.muscleMap(e.muscles)}</div><table class="tbl kv"><tr><td>Target muscles</td><td>${esc(e.muscles.p.map((m) => M[m]).join(', '))}</td></tr><tr><td>Secondary</td><td>${esc(e.muscles.s.map((m) => M[m]).join(', ') || '–')}</td></tr><tr><td>Recommended</td><td>${esc(e.rec || '')}</td></tr><tr><td>Tempo</td><td>${esc(e.tempo.txt)}</td></tr><tr><td>Breathing</td><td>${esc(e.breathe)}</td></tr><tr><td>Equipment</td><td>${esc(e.equip.join(', '))}</td></tr>${e.perSide ? '<tr><td>Sides</td><td>Complete the reps or time on each side</td></tr>' : ''}${where.length ? `<tr><td>In your program</td><td>${esc(where.join('; '))}</td></tr>` : ''}</table></section>`;
    html += `<section class="card"><h2>How to do it</h2><ol class="steps">${e.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${e.cues && e.cues.length ? `<h3>Key cues</h3><ul>${e.cues.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<h3>Common mistakes</h3><ul class="bad">${e.mistakes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${e.safety ? `<p class="note warn small">${esc(e.safety)}</p>` : ''}</section>`;
    html += `<section class="card"><h2>Easier & harder options</h2>${easier.length ? `<h4>Easier</h4><div class="chips">${easier.map((x) => `<a class="chip" href="${App.exHref(x)}">${esc(X[x].name)}</a>`).join('')}</div>` : '<p class="muted small">This is the easiest option in its progression – reduce reps or range of motion if needed.</p>'}${harder.length ? `<h4>Harder</h4><div class="chips">${harder.map((x) => `<a class="chip" href="${App.exHref(x)}">${esc(X[x].name)}</a>`).join('')}</div>` : '<p class="muted small">Top of this progression – add reps, slow the tempo or add pauses.</p>'}
      ${fams.map((f) => { const cur = E.currentLevel(S(), f); const isCur = P.families[f].ladder[cur] === id; return `<p class="small">${esc(P.families[f].name)}: you are currently on <b>${esc(X[P.families[f].ladder[cur]].name)}</b>.</p>${!isCur && P.families[f].ladder.includes(id) ? `<button class="btn small" data-act="setlevel" data-fam="${f}" data-ex="${id}">Use this variation from now on</button>` : ''}`; }).join('')}</section>`;
    html += `<a class="btn big backbtn" href="${esc(backHref)}" data-back>‹ Back to ${esc(backLbl)}</a>`;
    view().innerHTML = html;
  };

  // ---------- PROGRESS ----------
  const PTABS = [['overview', 'Overview'], ['body', 'Body'], ['strength', 'Strength'], ['running', 'Running'], ['consistency', 'Consistency'], ['wellbeing', 'Wellbeing'], ['weekly', 'Weekly'], ['photos', 'Photos'], ['achievements', 'Badges']];
  App.progress = function () {
    const tab = App.progressTab; let html = App.header('Progress', 'Tracked privately on this phone');
    html += `<div class="ptabs">${PTABS.map(([k, l]) => `<a href="#/progress/${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}<a href="#/report">Report</a></div>`;
    const fn = { overview: App.pOverview, body: App.pBody, strength: App.pStrength, running: App.pRunning, consistency: App.pConsistency, wellbeing: App.pWellbeing, weekly: App.pWeekly, photos: App.pPhotos, achievements: App.pAchievements }[tab] || App.pOverview;
    html += fn();
    view().innerHTML = html;
    if (tab === 'photos') App.loadPhotos();
  };
  App.beforeAfter = function () {
    const s = S(); const init = E.testOf(s, 'initial'); const fin = E.testOf(s, 'final') || E.testOf(s, 'mid');
    const w = E.firstLast(s, 'weightKg'), wa = E.firstLast(s, 'waistCm'); const st = E.stats(s, App.today());
    const row = (name, a, b, unit, better, fmt) => { const has = a != null && b != null && a !== '' && b !== ''; const d = has ? b - a : null; const pct = has && a ? Math.round(100 * d / Math.abs(a)) : null; const good = d == null ? '' : (better === 'up' ? d > 0 : d < 0) ? 'ok' : d === 0 ? '' : 'bad';
      const f = fmt || ((v) => v + (unit ? ' ' + unit : '')); return `<tr><td>${esc(name)}</td><td>${a == null || a === '' ? '–' : esc(f(a))}</td><td>${b == null || b === '' ? '–' : esc(f(b))}</td><td class="${good}">${d == null ? '–' : (d > 0 ? '+' : '') + esc(f(Math.round(d * 10) / 10))}${pct != null && isFinite(pct) ? ' (' + (pct > 0 ? '+' : '') + pct + '%)' : ''}</td></tr>`; };
    const firstRun = 60, longest = st.longestRunSec || null;
    return `<table class="tbl ba"><tr><th>Measure</th><th>Start</th><th>${fin ? (fin.kind === 'final' ? 'Final' : 'Mid-point') : 'Latest'}</th><th>Change</th></tr>
      ${row('Body weight', w.first, w.last, '', 'down', (v) => U.kgTo(v, wu()))}${row('Waist', wa.first, wa.last, '', 'down', (v) => U.cmTo(v, lu()))}
      ${row('Push-ups' + (init && init.pushupsKnees ? ' (start on knees)' : ''), init && init.pushups, fin && fin.pushups, 'reps', 'up')}${row('Squats', init && init.squats, fin && fin.squats, 'reps', 'up')}
      ${row('Plank', init && init.plank, fin && fin.plank, 's', 'up')}${row('Side plank (L)', init && init.sideL, fin && fin.sideL, 's', 'up')}${row('Side plank (R)', init && init.sideR, fin && fin.sideR, 's', 'up')}
      ${row('Dead hang' + (init && init.hangSupported ? ' (start supported)' : ''), init && init.hang, fin && fin.hang, 's', 'up')}${row('Scapular pull-ups', init && init.scap, fin && fin.scap, 'reps', 'up')}${row('Pull-ups', init ? 0 : null, fin && fin.pullups != null ? fin.pullups : null, 'reps', 'up')}
      ${row('Longest continuous run', init ? firstRun : null, longest, '', 'up', (v) => U.dur(v))}</table>`;
  };
  App.pOverview = function () {
    const s = S(), t = App.today(), st = E.stats(s, t);
    return `<section class="card"><h2>Before & after</h2>${App.beforeAfter()}<p class="small muted">Start = initial assessment and first measurements; latest = most recent check. Tests use identical methods each time.</p></section>
    <section class="card"><h2>Consistency</h2><div class="kpis"><div><b>${st.done}/${st.scheduled}</b><span>sessions</span></div><div><b>${st.adherence}%</b><span>adherence</span></div><div><b>${st.bestStreak}</b><span>best streak</span></div><div><b>${st.minutes}</b><span>total minutes</span></div></div></section>
    <section class="card"><h2>Body weight</h2>${App.weightChart()}</section>`;
  };
  App.weightChart = function () {
    const ser = E.weightSeries(S()); const conv = (v) => (wu() === 'kg' ? v : v * 2.20462); const avg = ser.map((p) => ({ date: p.date, v: conv(E.avg7(ser, p.date)) }));
    return U.lineChart(ser.map((p) => ({ date: p.date, v: conv(p.v) })), { avg, label: 'Body weight', fmt: (v) => v.toFixed(1), empty: 'Log your weight to see your trend (dots = daily, line = 7-day average).' });
  };
  App.pBody = function () {
    const s = S(); const m = (s.measurements || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1)); const t = App.today();
    const wa = E.firstLast(s, 'waistCm'); const ratio = wa.last && s.profile.heightCm ? (wa.last / s.profile.heightCm) : null;
    const unitW = wu() === 'st' ? 'lb' : wu();
    return `<section class="card"><h2>Log measurements</h2><form data-form="measure" class="grid2">
      <label>Date <input type="date" name="date" value="${t}" max="${D.add(t, 1)}"></label>
      <label>Weight (${unitW}) <input name="weight" type="number" inputmode="decimal" step="0.1" min="30" max="400"></label>
      <label>Waist (${lu()}) <input name="waistCm" type="number" inputmode="decimal" step="0.1"></label>
      <label>Chest (${lu()}) <input name="chestCm" type="number" inputmode="decimal" step="0.1"></label>
      <label>Upper arm (${lu()}) <input name="armCm" type="number" inputmode="decimal" step="0.1"></label>
      <label>Thigh (${lu()}) <input name="thighCm" type="number" inputmode="decimal" step="0.1"></label>
      <label>Resting heart rate <input name="restHr" type="number" inputmode="numeric" min="30" max="140"></label>
      <button class="btn primary" type="submit">Save</button></form>
      <p class="small muted">Weigh first thing after the toilet, before food or drink. Waist: halfway between the bottom of your ribs and the top of your hips, after a normal breath out.</p></section>
      <section class="card"><h2>Body weight</h2>${App.weightChart()}</section>
      <section class="card"><h2>Waist</h2>${U.lineChart((s.measurements || []).filter((x) => x.waistCm).map((x) => ({ date: x.date, v: lu() === 'in' ? x.waistCm / 2.54 : +x.waistCm })), { label: 'Waist', target: s.profile.heightCm ? (lu() === 'in' ? s.profile.heightCm / 2.54 : s.profile.heightCm) * 0.5 : null, targetLabel: 'half your height', fmt: (v) => v.toFixed(1) })}${ratio ? `<p class="small">Waist-to-height ratio: <b>${ratio.toFixed(2)}</b> (NICE advises below 0.50).</p>` : ''}</section>
      <section class="card"><h2>Other measurements</h2>${['chestCm', 'armCm', 'thighCm', 'restHr'].map((k) => { const ser = (s.measurements || []).filter((x) => x[k]).map((x) => ({ date: x.date, v: k === 'restHr' ? +x[k] : (lu() === 'in' ? x[k] / 2.54 : +x[k]) })); return ser.length ? `<h4>${{ chestCm: 'Chest', armCm: 'Upper arm', thighCm: 'Thigh', restHr: 'Resting heart rate' }[k]}</h4>${U.lineChart(ser, { h: 120, fmt: (v) => v.toFixed(1) })}` : ''; }).join('') || '<p class="muted">Optional measurements appear here once logged.</p>'}</section>
      <section class="card"><h2>History</h2>${m.length ? `<table class="tbl"><tr><th>Date</th><th>Weight</th><th>Waist</th><th></th></tr>${m.map((x) => `<tr><td>${esc(D.nice(x.date))}</td><td>${x.weightKg ? U.kgTo(x.weightKg, wu()) : '–'}</td><td>${x.waistCm ? U.cmTo(x.waistCm, lu()) : '–'}</td><td><button class="link" data-act="delmeas" data-id="${x.id}" aria-label="Delete">✕</button></td></tr>`).join('')}</table>` : '<p class="muted">No measurements yet.</p>'}</section>`;
  };
  App.setSeries = function (exIds, agg) {
    const out = []; (S().workouts || []).forEach((w) => { const v = (w.sets || []).filter((s) => exIds.includes(s.ex) && !s.skipped).map((s) => s.actual || 0); if (v.length) out.push({ date: w.date, v: agg === 'sum' ? v.reduce((a, b) => a + b, 0) : Math.max(...v) }); }); return out;
  };
  App.testSeries = (key, filt) => (S().tests || []).filter((t) => t[key] != null && t[key] !== '' && (!filt || filt(t))).map((t) => ({ date: t.date, v: +t[key] }));
  App.pStrength = function () {
    const s = S(); const pullLvl = [];
    (s.workouts || []).forEach((w) => { const st = (w.sets || []).find((x) => x.fam === 'pullup' && !x.skipped); if (st) pullLvl.push({ date: w.date, v: P.families.pullup.ladder.indexOf(st.ex) + 1 }); });
    return `<section class="card"><h2>Push-up strength</h2><p class="small muted">Best set of standard (or harder) push-ups per workout, plus test results.</p>${U.lineChart(App.setSeries(['pushup', 'tempo_pushup', 'decline_pushup']).concat(App.testSeries('pushups', (t) => !t.pushupsKnees)), { label: 'Push-ups', zero: true, fmt: (v) => Math.round(v), empty: 'Appears once you log push-up sets or a test.' })}</section>
    <section class="card"><h2>Pull-up progression</h2><p class="small muted">Level 1 = supported hang … 8 = full pull-up.</p>${U.lineChart(pullLvl, { label: 'Pull-up level', minSpan: 2, fmt: (v) => Math.round(v), empty: 'Appears after your first Workout C.' })}<h4>Dead hang (seconds)</h4>${U.lineChart(App.setSeries(['dead_hang', 'active_hang']).concat(App.testSeries('hang', (t) => !t.hangSupported)), { h: 130, zero: true, fmt: (v) => Math.round(v) })}<h4>Unassisted pull-ups</h4>${U.lineChart(App.setSeries(['pullup']).concat(App.testSeries('pullups')), { h: 120, zero: true, minSpan: 2, fmt: (v) => Math.round(v), empty: 'Your first pull-up will show here.' })}</section>
    <section class="card"><h2>Core strength</h2><h4>Plank (seconds)</h4>${U.lineChart(App.setSeries(['plank', 'knee_plank']).concat(App.testSeries('plank')), { h: 140, zero: true, fmt: (v) => Math.round(v) })}<h4>Side plank – shorter side (seconds)</h4>${U.lineChart((s.tests || []).filter((t) => t.sideL != null).map((t) => ({ date: t.date, v: Math.min(+t.sideL || 0, +t.sideR || 0) })), { h: 120, zero: true, fmt: (v) => Math.round(v), empty: 'From your assessments.' })}</section>
    <section class="card"><h2>Legs</h2><h4>Squat test (reps)</h4>${U.lineChart(App.testSeries('squats'), { h: 120, zero: true, fmt: (v) => Math.round(v), empty: 'From your assessments.' })}</section>`;
  };
  App.pRunning = function () {
    const runs = (S().runs || []).filter((r) => r.completed !== 'no').sort((a, b) => (a.date < b.date ? -1 : 1));
    const dist = runs.filter((r) => +r.distanceKm).map((r) => ({ date: r.date, v: +r.distanceKm }));
    const dur = runs.filter((r) => r.mode !== 'lowimpact').map((r) => ({ date: r.date, v: (E.runLongest(P.runAt(r.sessionIdx)) + (r.extendedSec || 0)) / 60 }));
    const tot = runs.map((r) => ({ date: r.date, v: (r.runSec || 0) / 60 }));
    const pace = runs.filter((r) => r.paceSecKm).map((r) => ({ date: r.date, v: r.paceSecKm / 60 }));
    return `<section class="card"><h2>Longest continuous run (minutes)</h2>${U.lineChart(dur, { zero: true, fmt: (v) => Math.round(v), empty: 'Appears after your first run.' })}</section>
    <section class="card"><h2>Total running time per session (minutes)</h2>${U.lineChart(tot, { zero: true, fmt: (v) => Math.round(v) })}</section>
    <section class="card"><h2>Distance (km)</h2>${U.lineChart(dist, { zero: true, fmt: (v) => v.toFixed(1), empty: 'Enter distance after a run (optional – from a watch, phone or a measured route).' })}</section>
    <section class="card"><h2>Average pace (min per km)</h2>${U.lineChart(pace, { fmt: (v) => U.mmss(v * 60), empty: 'Pace appears when you log distance.' })}<p class="small muted">Lower is faster – but in Couch to 5K, finishing comfortably matters more than speed.</p></section>
    <section class="card"><h2>Run log</h2>${runs.length ? `<table class="tbl"><tr><th>Date</th><th>Session</th><th>km</th><th>Effort</th></tr>${runs.slice().reverse().map((r) => `<tr><td>${esc(D.nice(r.date))}</td><td>${esc(r.code || '')}${r.mode === 'lowimpact' ? ' (indoor)' : ''}${r.completed === 'partial' ? ' ◐' : ''}</td><td>${r.distanceKm || '–'}</td><td>${r.rpe || '–'}</td></tr>`).join('')}</table>` : '<p class="muted">No runs logged yet.</p>'}</section>`;
  };
  App.weeks = function () { const out = []; for (let w = 0; w <= 9; w++) { const from = w === 0 ? P.start : D.add('2027-01-04', (w - 1) * 7); const to = w === 0 ? '2027-01-03' : w === 9 ? '2027-03-07' : D.add(from, 6); out.push({ w, from, to }); } return out; };
  App.pConsistency = function () {
    const s = S(), t = App.today(); const bars = [];
    App.weeks().forEach(({ w, from, to }) => { if (from > t) return; const items = E.keyItemsBetween(s, from, to < t ? to : t); const done = items.filter(({ date, it }) => ['done', 'partial'].includes(E.itemStatus(s, it, date, t))).length; bars.push({ label: w === 0 ? 'Start' : 'W' + w, v: done, v2: items.length }); });
    const st = E.stats(s, t);
    return `<section class="card"><h2>Sessions per week</h2>${U.barChart(bars, { label: 'Sessions completed vs scheduled' })}<p class="small muted">Dark bars = completed; light bars = scheduled so far. Rest and recovery days are never counted against you.</p><div class="kpis"><div><b>${st.adherence}%</b><span>adherence</span></div><div><b>${st.streak}</b><span>current streak</span></div><div><b>${st.bestStreak}</b><span>best streak</span></div><div><b>${st.missed}</b><span>missed</span></div></div></section>`;
  };
  App.pWellbeing = function () {
    const c = (S().checkins || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1)); const ser = (k) => c.filter((x) => x[k] !== '' && x[k] != null).map((x) => ({ date: x.date, v: +x[k] }));
    const rpe = (S().workouts || []).filter((w) => w.rpe).map((w) => ({ date: w.date, v: +w.rpe }));
    return `<section class="card"><h2>Energy (1–5)</h2>${U.lineChart(ser('energy'), { h: 130, minSpan: 4, fmt: (v) => Math.round(v), empty: 'Use the daily check-in on the Home screen.' })}</section><section class="card"><h2>Sleep (hours)</h2>${U.lineChart(ser('sleepH'), { h: 130, target: 7, targetLabel: '7 h', fmt: (v) => v.toFixed(1) })}</section><section class="card"><h2>Muscle soreness (0–10)</h2>${U.lineChart(ser('soreness'), { h: 130, minSpan: 5, fmt: (v) => Math.round(v) })}</section><section class="card"><h2>Workout difficulty (RPE)</h2>${U.lineChart(rpe, { h: 130, minSpan: 4, fmt: (v) => Math.round(v), empty: 'Recorded at the end of each workout.' })}</section>`;
  };
  App.pWeekly = function () {
    const s = S(), t = App.today(); let html = '<section class="card"><h2>Weekly summaries</h2>';
    const ser = E.weightSeries(s); const w0 = ser.length ? ser[0].v : null;
    App.weeks().slice().reverse().forEach(({ w, from, to }) => {
      if (from > t) return; const items = E.keyItemsBetween(s, from, to < t ? to : t); const done = items.filter(({ date, it }) => ['done', 'partial'].includes(E.itemStatus(s, it, date, t))).length;
      const ws = (s.workouts || []).filter((x) => x.date >= from && x.date <= to), rs = (s.runs || []).filter((x) => x.date >= from && x.date <= to);
      const mins = Math.round((ws.reduce((a, x) => a + (x.durationSec || 0), 0) + rs.reduce((a, x) => a + (x.durationSec || 0), 0)) / 60);
      const rpe = ws.filter((x) => x.rpe).map((x) => +x.rpe); const av = E.avg7(ser, to < t ? to : t);
      const ci = (s.checkins || []).filter((x) => x.date >= from && x.date <= to);
      html += `<div class="wk"><h3>${w === 0 ? 'Days 1–3' : w === 9 ? 'Week 9 (final + follow-on)' : 'Week ' + w} <small class="muted">${esc(D.nice(from))} – ${esc(D.nice(to))}</small></h3><div class="kpis"><div><b>${done}/${items.length}</b><span>sessions</span></div><div><b>${mins}</b><span>minutes</span></div><div><b>${rpe.length ? (rpe.reduce((a, b) => a + b, 0) / rpe.length).toFixed(1) : '–'}</b><span>avg effort</span></div><div><b>${av != null ? U.kgTo(av, wu()) : '–'}</b><span>avg weight${av != null && w0 != null ? ' (' + U.kgDelta(av - w0, wu() === 'kg' ? 'kg' : 'lb') + ')' : ''}</span></div></div><p class="small muted">${rs.filter((r) => r.completed === 'yes').map((r) => r.code).join(', ') || 'No runs'} · sleep ${ci.filter((x) => +x.sleepH).length ? (ci.reduce((a, x) => a + (+x.sleepH || 0), 0) / ci.filter((x) => +x.sleepH).length).toFixed(1) + ' h avg' : 'not logged'}</p></div>`;
    });
    return html + '</section>';
  };
  App.pPhotos = function () {
    return `<section class="card"><h2>Progress photos</h2><p class="small">Photos are stored only on this phone (in the app’s private storage). They are never uploaded and are not included in backups or exports – use <b>Save copy</b> to keep any photo in your own photo library.</p><label class="btn primary">Add photo<input type="file" accept="image/*" data-act="photo" hidden></label><div id="photos" class="photos"><p class="muted">Loading…</p></div></section>`;
  };
  App.loadPhotos = async function () {
    const el = document.getElementById('photos'); if (!el) return; const list = (await U.photos.all()).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!list.length) { el.innerHTML = '<p class="muted">No photos yet. Same place, lighting and pose each time makes comparisons fair.</p>'; return; }
    el.innerHTML = (list.length > 1 ? `<div class="cmp"><figure><img src="${URL.createObjectURL(list[0].blob)}" alt="First photo"><figcaption>${esc(D.nice(list[0].date))}</figcaption></figure><figure><img src="${URL.createObjectURL(list[list.length - 1].blob)}" alt="Latest photo"><figcaption>${esc(D.nice(list[list.length - 1].date))}</figcaption></figure></div>` : '') + list.map((p) => `<figure class="ph"><img src="${URL.createObjectURL(p.blob)}" alt="Progress photo ${esc(p.date)}"><figcaption>${esc(D.nice(p.date))} <a class="link" download="progress-photo-${esc(p.date)}.jpg" href="${URL.createObjectURL(p.blob)}">Save copy</a> <button class="link" data-act="delphoto" data-id="${p.id}">Delete</button></figcaption></figure>`).join('');
  };
  App.pAchievements = function () {
    const got = E.achievements(S(), App.today()); App.save();
    return `<section class="card"><h2>Achievements</h2><p class="small muted">Targets are set for a beginner. Rest days and recovery never count against you.</p><div class="badges all">${P.achievements.map((a) => `<div class="bdg ${got[a.id] ? 'on' : ''}"><span>${a.icon}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small>${got[a.id] ? `<em>${esc(D.nice(got[a.id]))}</em>` : ''}</div>`).join('')}</div></section>`;
  };

  // ---------- REPORT ----------
  App.report = function () {
    const s = S(), t = App.today(), st = E.stats(s, t); const got = E.achievements(s, t); const fin = E.testOf(s, 'final');
    const w = E.firstLast(s, 'weightKg'), wa = E.firstLast(s, 'waistCm');
    let html = App.header('60-day fitness report', fin ? 'Final results' : 'Progress so far (final results appear after 1 March)', '#/progress');
    html += `<section class="card"><h2>Before & after</h2>${App.beforeAfter()}</section>`;
    html += `<section class="card"><h2>Summary</h2><ul><li><b>${st.done}</b> of <b>${st.scheduled}</b> scheduled sessions completed (${st.adherence}%), best streak <b>${st.bestStreak}</b>.</li><li><b>${st.workouts}</b> calisthenics workout${st.workouts === 1 ? '' : 's'} and <b>${st.runs}</b> run${st.runs === 1 ? '' : 's'} – <b>${st.minutes}</b> minute${st.minutes === 1 ? '' : 's'} of training${st.km ? ' and ' + st.km + ' km logged' : ''}.</li><li>Couch to 5K: <b>${E.runCompletedCount(s)}</b> of 27 sessions; longest continuous run <b>${st.longestRunSec ? U.dur(st.longestRunSec) : '–'}</b>.</li>${w.first != null && w.last != null ? `<li>Body weight ${U.kgTo(w.first, wu())} → ${U.kgTo(w.last, wu())} (${U.kgDelta(w.last - w.first, wu() === 'kg' ? 'kg' : 'lb')}).</li>` : ''}${wa.first != null && wa.last != null ? `<li>Waist ${U.cmTo(wa.first, lu())} → ${U.cmTo(wa.last, lu())}.</li>` : ''}<li>Pull-up progression: currently <b>${esc(X[P.families.pullup.ladder[E.currentLevel(s, 'pullup')]].name)}</b>.</li><li>Achievements unlocked: <b>${Object.keys(got).length}</b> of ${P.achievements.length}.</li></ul>${s.finalReview ? `<p>Your own rating of your fitness now: <b>${s.finalReview.rating}/10</b>${s.finalReview.notes ? ' – “' + esc(s.finalReview.notes) + '”' : ''}</p>` : ''}</section>`;
    html += `<section class="card"><h2>What next?</h2><p>The follow-on plan starts on Tuesday 2 March: Couch to 5K graduation on Thursday 4 March, then the 5K bridge (one run grows by about 3 minutes a week) while your strength work keeps progressing. <a href="#/guide/followon">See the follow-on plan</a>.</p></section><div class="row noprint"><button class="btn primary" data-act="print">Print or save as PDF</button></div>`;
    view().innerHTML = html;
  };

  // ---------- NUTRITION & RECOVERY ----------
  App.nutrition = function () {
    const p = S().profile; const ser = E.weightSeries(S()); const kg = ser.length ? ser[ser.length - 1].v : p.startWeightKg;
    const en = E.energy({ weightKg: kg, heightCm: p.heightCm, age: p.age, activity: p.activity, sex: p.sex });
    let html = App.header('Nutrition & recovery', 'UK guidance, estimates clearly labelled');
    html += `<section class="card"><h2>Your daily targets <span class="tag est">Estimate</span></h2><form data-form="profile-nutri" class="grid2"><label>Age <input name="age" type="number" inputmode="numeric" min="16" max="90" value="${p.age || ''}"></label><label>Activity level <select name="activity">${[['sedentary', 'Mostly sitting'], ['light', 'Lightly active'], ['moderate', 'Moderately active (this program)'], ['very', 'Very active']].map(([v, l]) => `<option value="${v}" ${p.activity === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${p.heightCm ? '' : '<label>Height (cm) <input name="heightCm" type="number" step="0.1" inputmode="decimal" placeholder="cm"></label>'}${kg ? '' : `<label>Weight (${wu() === 'st' ? 'lb' : wu()}) <input name="startWeight" type="number" step="0.1" inputmode="decimal"></label>`}<button class="btn small" type="submit">Update</button></form>
      ${en ? `<div class="kpis"><div><b>${en.tdee}</b><span>maintenance kcal</span></div><div><b>${en.low}–${en.high}</b><span>suggested kcal/day</span></div><div><b>${en.protein} g</b><span>protein/day</span></div><div><b>6–8</b><span>glasses of fluid</span></div></div><p class="small">Based on ${U.kgTo(kg, wu())}, ${Math.round(p.heightCm)} cm, age ${p.age}. Resting energy (Mifflin–St Jeor) ≈ ${en.bmr} kcal. Suggested intake is 300–500 kcal below maintenance – a moderate deficit to lose fat while protecting muscle and training. Protein range ${en.proteinLow}–${en.proteinHigh} g (1.2–2.2 g/kg). Don’t eat below your resting energy without professional advice. Recalculate every few weeks as your weight changes.</p>` : '<p class="note">Enter your age' + (p.heightCm ? '' : ', height') + (kg ? '' : ', weight') + ' to see personalised calorie and protein estimates.</p>'}</section>`;
    html += `<section class="card"><h2>Recovery tools</h2><a class="btn primary" href="#/routine/free/recovery">Start the 12-minute mobility flow</a> <a class="btn" href="#/routine/free/cd_run">Post-run stretches</a> <a class="btn" href="#/routine/free/wu_run">Pre-run warm-up</a></section>`;
    ['Nutrition', 'Recovery'].forEach((grp) => { html += `<h2 class="sect">${grp}</h2>` + G.filter((g) => g.group === grp).map((g) => `<details class="card guide"><summary>${g.icon} ${esc(g.title)}</summary><div class="gbody">${App.gx(g.html)}</div></details>`).join(''); });
    html += `<a class="btn" href="#/guides">All guides (safety, running, training, references)</a>`;
    view().innerHTML = html;
  };
  App.guides = function () {
    let html = App.header('Guides & safety', 'How the program works and why');
    const groups = Array.from(new Set(G.map((g) => g.group)));
    html += `<section class="card"><a class="glink" href="#/guide/phases">🗺️ <b>The six phases explained</b></a></section>`;
    groups.forEach((grp) => { html += `<h2 class="sect">${esc(grp)}</h2><section class="card">${G.filter((g) => g.group === grp).map((g) => `<a class="glink" href="#/guide/${g.id}">${g.icon} <b>${esc(g.title)}</b></a>`).join('')}</section>`; });
    view().innerHTML = html;
  };
  App.guide = function (id) {
    if (id === 'phases') {
      let html = App.header('The six phases', 'Progress is based on your performance, not just the calendar', '#/guides');
      P.phases.forEach((p) => { html += `<section class="card phasecard" style="--pc:${p.colour}"><h2>Phase ${p.id}: ${esc(p.name)}</h2><p class="muted">${esc(p.dates)}</p><p><b>Objectives:</b> ${esc(p.focus)}</p><p><b>Workouts:</b> ${esc(p.workouts)}</p><p><b>Running:</b> ${esc(p.running)}</p><p><b>Expected improvements</b> <span class="tag est">Estimate</span>: ${esc(p.expect)}</p><p><b>Ready for the next phase?</b> ${esc(p.ready)}</p><p><b>If the exercises are a struggle:</b> ${esc(p.struggleEx)}</p><p><b>If the runs are a struggle:</b> ${esc(p.struggleRun)}</p><p><b>Missed a workout?</b> ${esc(P.phaseCommon.missed)}</p><p><b>Need more recovery?</b> ${esc(P.phaseCommon.recovery)}</p></section>`; });
      view().innerHTML = html; return;
    }
    const g = G.find((x) => x.id === id); if (!g) { App.guides(); return; }
    view().innerHTML = App.header(g.title, g.group, '#/guides') + `<section class="card gbody">${App.gx(g.html)}</section>` + (id === 'screening' ? App.screeningForm() : '');
  };
  App.screeningForm = function () {
    const sc = S().profile.screening || {};
    return `<section class="card"><h2>Your answers</h2><form data-form="screening">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="yn"><span>Question ${i}</span><label><input type="radio" name="q${i}" value="no" ${sc['q' + i] === 'no' ? 'checked' : ''}> No</label><label><input type="radio" name="q${i}" value="yes" ${sc['q' + i] === 'yes' ? 'checked' : ''}> Yes</label></div>`).join('')}<button class="btn primary" type="submit">Save answers</button></form>${sc.anyYes ? '<p class="note warn">You answered yes to at least one question. Please speak to your GP or a qualified health professional before starting the program.</p>' : sc.date ? '<p class="note ok">No issues flagged. Start gently and listen to your body.</p>' : ''}</section>`;
  };

  // ---------- SETTINGS ----------
  App.settings = function () {
    const s = S(), p = s.profile, st = s.settings; const ptr = E.runPointer(s);
    const sel = (name, opts, v) => `<select name="${name}">${opts.map(([a, b]) => `<option value="${a}" ${String(v) === String(a) ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
    const tog = (name, label, v, hint) => `<label class="tog"><input type="checkbox" name="${name}" ${v ? 'checked' : ''}><span>${label}${hint ? `<small>${hint}</small>` : ''}</span></label>`;
    let html = App.header('Settings', 'Personalise your program');
    html += `<section class="card"><h2>Profile</h2><form data-form="profile" class="grid2"><label>Name <input name="name" value="${esc(p.name)}"></label><label>Age <input name="age" type="number" inputmode="numeric" value="${p.age || ''}"></label><label>Height (cm) <input name="heightCm" type="number" step="0.1" inputmode="decimal" value="${p.heightCm || ''}" placeholder="cm"></label><label>Starting weight (${wu() === 'st' ? 'lb' : wu()}) <input name="startWeight" type="number" step="0.1" inputmode="decimal" value="${p.startWeightKg == null ? '' : wu() === 'kg' ? p.startWeightKg : (p.startWeightKg * 2.20462).toFixed(1)}"></label><label>Activity ${sel('activity', [['sedentary', 'Mostly sitting'], ['light', 'Lightly active'], ['moderate', 'Moderately active'], ['very', 'Very active']], p.activity)}</label><button class="btn primary" type="submit">Save profile</button></form><p class="small muted">Height: 1 inch = 2.54 cm (for example 6 ft 0 in = 182.9 cm). Your actual starting weight is taken from your first logged weight.</p></section>`;
    html += `<section class="card"><h2>Units & appearance</h2><form data-form="prefs" class="grid2"><label>Weight ${sel('weight', [['kg', 'Kilograms'], ['lb', 'Pounds'], ['st', 'Stones & pounds']], st.units.weight)}</label><label>Length ${sel('length', [['cm', 'Centimetres'], ['in', 'Inches']], st.units.length)}</label><label>Theme ${sel('theme', [['auto', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']], st.theme)}</label></form></section>`;
    html += `<section class="card"><h2>Training</h2><form data-form="training" class="grid2"><label>Exercise difficulty ${sel('difficulty', [[-1, 'Easier (−15% reps/time)'], [0, 'As planned'], [1, 'Harder (+15%)']], st.difficulty)}</label><label>Rest periods ${sel('restMult', [[0.75, 'Shorter'], [1, 'Standard'], [1.25, 'Longer'], [1.5, 'Much longer']], st.restMult)}</label>${tog('useBar', 'Use pull-up bar exercises', st.useBar, 'Off = towel pulldowns and upper-back work instead')}${tog('autoRest', 'Start rest timers automatically', st.autoRest)}</form>
      <h3>Current exercise levels</h3><p class="small muted">Set from your assessment and accepted coach suggestions. Change any time.</p><div class="levels">${Object.keys(P.families).map((f) => `<label>${esc(P.families[f].name)}<select data-act="level" data-fam="${f}">${P.families[f].ladder.map((x, i) => `<option value="${i}" ${E.currentLevel(s, f) === i ? 'selected' : ''}>${i + 1}. ${esc(X[x].name)}</option>`).join('')}</select></label>`).join('')}</div>
      <h3>Repeat a training week</h3><p class="small muted">Your strength targets are at <b>training week ${E.trainingWeekIndex(s, App.today()) + 1} of 8</b>${(s.weekShifts || []).length ? ' (' + s.weekShifts.length + ' repeat' + (s.weekShifts.length > 1 ? 's' : '') + ' applied)' : ''}. Repeating keeps next week’s reps, holds and rounds the same as this week’s – sensible after illness, a busy week or soreness that lingers.</p><div class="row wrap"><button class="btn" data-act="weekrep">Repeat this week’s targets</button>${(s.weekShifts || []).length ? '<button class="btn" data-act="weekundo">Undo last repeat</button>' : ''}</div></section>`;
    html += `<section class="card"><h2>Running</h2><p>Next run: <b>${esc(P.runAt(ptr).title)}</b> (${E.runCompletedCount(s)} completed).</p><div class="row wrap"><button class="btn" data-act="runadj" data-d="-1">Repeat previous run</button><button class="btn" data-act="runadj" data-d="-3">Go back a week</button><button class="btn" data-act="runadj" data-d="1">Move forward one run</button></div><p class="small muted">Only move forward if the last run felt easy and pain-free – tendons adapt more slowly than lungs.</p></section>`;
    html += `<section class="card"><h2>Injury or limitation</h2>${(s.injuries || []).filter((x) => x.active !== false).map((x) => `<div class="inj"><b>${esc(x.area)}</b> ${x.until ? 'until ' + esc(D.nice(x.until)) : ''} <span class="muted small">${esc(x.note || '')}</span> <button class="link" data-act="delinj" data-id="${x.id}">Remove</button></div>`).join('') || '<p class="muted small">None recorded.</p>'}<form data-form="injury" class="grid2"><label>Area ${sel('area', [['knee', 'Knee'], ['ankle', 'Ankle / foot'], ['calf', 'Calf / Achilles'], ['hip', 'Hip'], ['back', 'Lower back'], ['shoulder', 'Shoulder'], ['elbow', 'Elbow'], ['wrist', 'Wrist / hand']], 'knee')}</label><label>Until (optional) <input type="date" name="until"></label><label class="full">Note <input name="note" placeholder="e.g. sore after a fall"></label><button class="btn" type="submit">Add limitation</button></form><p class="small muted">Exercises that load this area are swapped for safer options; for knee, ankle, calf or hip problems runs switch to the indoor low-impact version. See a GP or physiotherapist if pain is sharp, persists, or comes with swelling.</p></section>`;
    html += `<section class="card"><h2>Audio & alerts</h2><form data-form="alerts">${tog('beeps', 'Beeps', st.beeps)}${tog('voice', 'Spoken cues', st.voice)}${tog('vibrate', 'Vibration', st.vibrate, 'Android only – iPhone does not allow it in web apps')}${tog('keepAwake', 'Keep screen awake during sessions', st.keepAwake, U.wakeSupported() ? '' : 'Not supported in this browser')}${tog('lockAudio', 'Lock-screen audio guide for runs', st.lockAudio, 'Plays the whole run as one audio track with beeps so cues continue when the screen locks (may pause other music)')}</form><button class="btn small" data-act="testsound">Test sound</button></section>`;
    html += `<section class="card"><h2>Your data</h2><p class="small">Everything stays on this phone. Back up weekly and keep the file somewhere personal (OneDrive, iCloud, email to yourself).</p><div class="row wrap"><button class="btn primary" data-act="backup">Back up (JSON)</button><label class="btn">Restore backup<input type="file" accept="application/json,.json" data-act="restore" hidden></label><button class="btn" data-act="export" data-what="all">Export history (CSV)</button><button class="btn" data-act="persist">Protect storage</button></div>${s.lastBackup ? `<p class="small muted">Last backup: ${esc(new Date(s.lastBackup).toLocaleString('en-GB'))}</p>` : ''}<button class="btn danger small" data-act="resetall">Erase all data…</button></section>`;
    html += `<section class="card"><h2>Install on your phone</h2>${App.installHtml()}</section><section class="card"><h2>About</h2><p class="small">Michael’s 60-Day Fitness Challenge · version 1.0 · private, offline-capable web app. <a href="#/guide/about">Privacy & limitations</a> · <a href="#/guide/refs">References</a> · <a href="#/book">Printable program</a></p></section>`;
    view().innerHTML = html;
  };
  App.installHtml = function () {
    return `<ol class="small"><li><b>iPhone (Safari)</b>: open your app link, tap the Share button, then <b>Add to Home Screen</b>.</li><li><b>Android (Chrome)</b>: open your app link, tap ⋮ then <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Open it from the new home-screen icon from now on – it works offline and keeps your data on the phone.</li></ol>${App.deferredPrompt ? '<button class="btn primary" data-act="doinstall">Install now</button>' : ''}<p class="small muted">The app must be opened from a web address (for example your free GitHub Pages link) to be installable. See the setup guide that came with the app files.</p>`;
  };

  // ---------- PRINTABLE PROGRAM BOOK ----------
  App.book = function () {
    const s = S(); let html = `<div class="book"><div class="noprint row"><a class="btn" href="#/home">← Back</a><button class="btn primary" data-act="print">Print / save as PDF</button></div>`;
    html += `<section class="bk-cover"><h1>${esc(P.name)}</h1><p>60 days · Friday 1 January – Monday 1 March 2027</p><p>Beginner calisthenics + NHS Couch to 5K · body recomposition · built for ${esc(s.profile.name || 'Michael')}${App.profileLine(s)}</p></section>`;
    html += `<section><h2>How the program works</h2><p>Three short full-body calisthenics workouts (≤30 minutes including warm-up and cool-down) and three Couch to 5K runs a week, with two full rest days and one active-recovery day. Progression is based on your logged performance: reps rise first, then a third round, then harder variations when you are ready. You never train to failure.</p><table class="tbl"><tr><th>Day</th><th>Session</th></tr><tr><td>Mon</td><td>Run, then Full Body A (squat · push · hang)</td></tr><tr><td>Tue</td><td>Active recovery</td></tr><tr><td>Wed</td><td>Full Body B (shoulders · upper back · core)</td></tr><tr><td>Thu</td><td>Run</td></tr><tr><td>Fri</td><td>Rest</td></tr><tr><td>Sat</td><td>Run, then Full Body C (pull-up skill · lunge · hinge)</td></tr><tr><td>Sun</td><td>Rest</td></tr></table></section>`;
    html += App.bookProfile(s);
    html += `<section><h2>Phases</h2>${P.phases.map((p) => `<h3>Phase ${p.id}: ${esc(p.name)} (${esc(p.dates)})</h3><p>${esc(p.focus)} ${esc(p.workouts)} Running: ${esc(p.running)} Ready to move on: ${esc(p.ready)}</p>`).join('')}<p><b>Missed sessions:</b> ${esc(P.phaseCommon.missed)}</p><p><b>Extra recovery:</b> ${esc(P.phaseCommon.recovery)}</p></section>`;
    html += '<section class="pb"><h2>The 60-day calendar (original plan)</h2><table class="tbl cal-t"><tr><th>Day</th><th>Date</th><th>Session(s)</th><th>Time</th></tr>';
    for (let i = 0; i < 60; i++) { const d = D.add(P.start, i); const bd = E.baseDay(d); html += `<tr class="ty-${E.dayType(bd)}"><td>${i + 1}</td><td>${esc(D.nice(d))}</td><td>${bd.items.map((it) => esc(it.k === 'run' ? (P.runAt(E.originalRunIndex(it.id)) || {}).title + ' (NHS Couch to 5K)' : it.k === 'strength' ? P.workouts[it.w].name + ' – ' + P.workouts[it.w].focus : App.itemTitle(it, d))).join(' + ')}</td><td>${bd.items.filter((x) => x.k !== 'rest').map((it) => (it.k === 'strength' ? Math.round(E.buildWorkout({}, it.w, d, { original: true }).estSecFull / 60) : it.k === 'run' ? Math.round(E.runTotalSec(P.runAt(E.originalRunIndex(it.id))) / 60) : App.itemMinutes(it, d)) + ' min').join(' + ')}</td></tr>`; }
    html += '</table></section>';
    html += '<section class="pb"><h2>Workouts week by week (starting levels)</h2><p class="small">Format: dose × rounds. Easier/harder variations are in the exercise library. RIR = reps in reserve.</p>';
    for (let wk = 1; wk <= 8; wk++) {
      html += `<h3>Week ${wk} – stop with ${P.rir[wk - 1]} reps in reserve</h3><table class="tbl"><tr><th>Workout</th><th>Circuit 1</th><th>Circuit 2</th><th>Est.</th></tr>`;
      ['A', 'B', 'C'].forEach((w) => { const date = D.add('2027-01-04', (wk - 1) * 7 + { A: 0, B: 2, C: 5 }[w]); const o = E.buildWorkout({}, w, date, { original: true }); html += `<tr><td>${w}</td>${o.circuits.map((c) => `<td>${c.items.map((it) => esc(X[it.ex].name) + ' ' + esc(U.doseText(it))).join('<br>')}<br><small>${c.rounds} rounds · rest ${c.restEx}s / ${c.restRound}s</small></td>`).join('')}<td>${Math.round(o.estSecFull / 60)} min</td></tr>`; });
      html += '</table>';
    }
    html += `<p class="small">Warm-up (about 4 min): ${P.routines.wu_strength.items.map(([id, d]) => esc(X[id].name) + ' ' + d + (X[id].mode === 'time' ? ' s' : '')).join(', ')}. Cool-downs (about 3 min): A – ${P.routines.cd_A.items.map(([id]) => esc(X[id].name)).join(', ')}; B – ${P.routines.cd_B.items.map(([id]) => esc(X[id].name)).join(', ')}; C – ${P.routines.cd_C.items.map(([id]) => esc(X[id].name)).join(', ')}.</p></section>`;
    html += `<section class="pb"><h2>Couch to 5K and continuation</h2><table class="tbl"><tr><th>Session</th><th>Intervals (after a 5-min warm-up walk; then 5-min cool-down walk)</th><th>Total</th></tr>${P.runs.map((r) => `<tr><td>${esc(r.code)}</td><td>${esc(App.segSummary(r))}</td><td>${Math.round(E.runTotalSec(r) / 60)} min</td></tr>`).join('')}</table></section>`;
    html += `<section><h2>Pull-up progression</h2>${App.gx(G.find((g) => g.id === 'pullupguide').html)}</section><section><h2>Assessments</h2><ol>${P.tests.map((t) => `<li><b>${esc(t.name)}</b> – ${esc(t.how)}</li>`).join('')}</ol><p>Body: ${P.bodyFields.map((b) => esc(b.name)).join(', ')}. Initial: Fri 1 Jan · Mid-point: Wed 27 Jan · Final strength: Fri 26 Feb · Final run & measurements: Mon 1 Mar.</p></section>`;
    html += `<section class="pb"><h2>Exercise library</h2>${Object.values(X).map((e) => `<div class="bk-ex"><h3>${esc(e.name)}</h3><div class="ill-panels">${Fig.panels(e)}</div><p class="small"><b>Target:</b> ${esc(e.muscles.p.map((m) => window.MUSCLES[m]).join(', '))}${e.muscles.s.length ? ' · <b>Secondary:</b> ' + esc(e.muscles.s.map((m) => window.MUSCLES[m]).join(', ')) : ''} · <b>Tempo:</b> ${esc(e.tempo.txt)} · <b>Breathing:</b> ${esc(e.breathe)}</p><ol class="small">${e.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p class="small"><b>Common mistakes:</b> ${esc(e.mistakes.join('; '))}.</p></div>`).join('')}</section>`;
    html += G.filter((g) => !['about'].includes(g.id)).map((g) => `<section class="pb-soft"><h2>${g.icon} ${esc(g.title)}</h2>${App.gx(g.html)}</section>`).join('');
    html += '</div>';
    view().innerHTML = html;
  };

  // ---------- event handling ----------
  App.find = (id) => { const date = id.slice(0, 10); const d = E.day(S(), date); return { date, it: d.items.find((x) => x.id === id) || E.baseDay(date).items.find((x) => x.id === id) }; };
  App.decide = function (id, accept, choice) {
    const s = S(); const sg = (s.suggestions || []).find((x) => x.id === id); if (!sg) return;
    if (accept) { E.applySuggestion(s, sg, Object.assign({ today: App.today() }, choice || {})); U.toast('Updated: ' + sg.title); } else { sg.status = 'declined'; sg.decided = App.today(); U.toast('Kept your current plan'); }
    App.save(); App.refresh();
  };
  App.quickDone = function (id) {
    const { date, it } = App.find(id); if (!it) return;
    if (it.k === 'run') {
      const r = App.runInfo(it, date);
      U.sheet(`<h2>Log run: ${esc(r.sess.title)}</h2><form data-form="quickrun" data-id="${esc(id)}"><label>Did you complete every interval? <select name="completed"><option value="yes">Yes</option><option value="partial">Partly</option><option value="no">No</option></select></label><label>Distance (km, optional) <input name="distanceKm" type="number" inputmode="decimal" step="0.01"></label><label>Effort 1–10 <input name="rpe" type="number" min="1" max="10" value="5"></label><button class="btn primary" type="submit">Save</button></form>`);
    } else {
      U.sheet(`<h2>Mark as done</h2><p>Log ${esc(App.itemTitle(it, date))} without the guided timer?</p><form data-form="quickwork" data-id="${esc(id)}"><label>How hard was it overall (1–10)? <input name="rpe" type="number" min="1" max="10" value="6"></label><label>Duration (minutes) <input name="mins" type="number" value="${App.itemMinutes(it, date)}"></label><button class="btn primary" type="submit">Save</button></form><p class="small muted">Tip: the guided workout records each set so the coach can tailor your progression.</p>`);
    }
  };
  App.moveSheet = function (id) {
    const { it } = App.find(id); const days = E.validDays(S(), it, App.today());
    U.sheet(`<h2>Move this session</h2><p class="small">Only days that won’t put two strength days back to back are offered.</p>${days.length ? days.map((d) => `<button class="btn" data-act="domove" data-id="${esc(id)}" data-to="${d}">${esc(D.long(d))}</button>`).join('') : '<p class="note">No safe day in the next few days – skipping is the better choice. Don’t double up.</p>'}<button class="btn" data-act="skip" data-id="${esc(id)}">Skip instead</button>`);
  };
  App.exportCsv = function () {
    const s = S(); const rows = [['type', 'date', 'session', 'exercise', 'set_or_field', 'target', 'actual', 'effort', 'notes']];
    (s.workouts || []).forEach((w) => { (w.sets || []).forEach((x, i) => rows.push(['workout_set', w.date, w.type + (w.w ? ' ' + w.w : ''), X[x.ex] ? X[x.ex].name : x.ex, 'round ' + (x.round || 1) + ' set ' + (i + 1), x.target, x.skipped ? 'skipped' : x.actual, x.rir || '', x.sub ? 'substituted' : ''])); rows.push(['workout', w.date, w.type + (w.w ? ' ' + w.w : ''), '', 'status ' + w.status, '', Math.round((w.durationSec || 0) / 60) + ' min', w.rpe || '', w.notes || '']); });
    (s.runs || []).forEach((r) => rows.push(['run', r.date, r.code, r.mode, 'completed ' + r.completed, '', (r.distanceKm || '') + (r.distanceKm ? ' km' : ''), r.rpe || '', [r.paceSecKm ? 'pace ' + U.mmss(r.paceSecKm) + '/km' : '', r.notes || ''].filter(Boolean).join(' · ')]));
    (s.measurements || []).forEach((m) => ['weightKg', 'waistCm', 'chestCm', 'armCm', 'thighCm', 'restHr'].forEach((k) => { if (m[k]) rows.push(['measurement', m.date, '', '', k, '', m[k], '', '']); }));
    (s.tests || []).forEach((t) => P.tests.forEach((q) => { if (t[q.key] != null && t[q.key] !== '') rows.push(['test_' + t.kind, t.date, '', q.name, q.unit, '', t[q.key], '', (q.key === 'pushups' && t.pushupsKnees) || (q.key === 'hang' && t.hangSupported) ? 'easier version' : '']); }));
    (s.checkins || []).forEach((c) => rows.push(['checkin', c.date, '', '', 'energy/sleep/soreness', '', [c.energy, c.sleepH, c.soreness].join('/'), '', c.notes || '']));
    U.download('fitness-history-' + App.today() + '.csv', U.csv(rows), 'text/csv');
  };
  App.backup = async function () { const s = S(); s.lastBackup = new Date().toISOString(); App.save(); const ok = await U.download('michael-60-day-backup-' + App.today() + '.json', JSON.stringify(s, null, 1), 'application/json'); if (ok) U.toast('Backup created'); App.refresh(); };

  document.addEventListener('click', (ev) => {
    // in-app links: set the hash ourselves so navigation also works inside embedded previews (about:srcdoc)
    const lk = ev.target.closest('a[href^="#/"]');
    if (lk && !ev.defaultPrevented && ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey && !ev.altKey) { ev.preventDefault(); const h = lk.getAttribute('href'); if (lk.hasAttribute('data-back')) App.goBack(h); else if (location.hash === h) App.route(); else location.hash = h; if (!lk.hasAttribute('data-act')) return; }
    const el = ev.target.closest('[data-act]'); if (!el) return; const act = el.getAttribute('data-act'); const id = el.getAttribute('data-id');
    if (el.tagName === 'A' && el.getAttribute('href') === '#') ev.preventDefault();
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
    const s = S();
    switch (act) {
      case 'sheet-close': U.closeSheet(); break;
      case 'planmode': App.planMode = el.getAttribute('data-v'); App.refresh(); break;
      case 'phase': { const p = P.phases.find((x) => String(x.id) === id); U.sheet(`<h2>Phase ${p.id}: ${esc(p.name)}</h2><p class="muted">${esc(p.dates)}</p><p>${esc(p.focus)}</p><p><b>Workouts:</b> ${esc(p.workouts)}</p><p><b>Running:</b> ${esc(p.running)}</p><p><b>Expect</b> <span class="tag est">Estimate</span>: ${esc(p.expect)}</p><a class="btn" href="#/guide/phases">Full phase guide</a>`); break; }
      case 'sug-accept': App.decide(id, true); break;
      case 'sug-decline': App.decide(id, false); break;
      case 'sug-move': App.decide(id, true, { to: el.getAttribute('data-to') }); break;
      case 'quickdone': App.quickDone(id); break;
      case 'skip': s.skips = s.skips || {}; s.skips[id] = 'skipped'; App.save(); U.closeSheet(); U.toast('Skipped – no penalty. Carry on with the plan.'); App.refresh(); break;
      case 'unskip': delete s.skips[id]; App.save(); App.refresh(); break;
      case 'move': App.moveSheet(id); break;
      case 'domove': { const { date } = App.find(id); s.moves = (s.moves || []).filter((m) => m.id !== id); s.moves.push({ id, from: date, to: el.getAttribute('data-to') }); App.save(); U.closeSheet(); U.toast('Moved'); location.hash = '#/day/' + el.getAttribute('data-to'); break; }
      case 'setlevel': { const f = el.getAttribute('data-fam'); s.levels = s.levels || {}; s.levels[f] = P.families[f].ladder.indexOf(el.getAttribute('data-ex')); App.save(); U.toast('Level updated'); App.refresh(); break; }
      case 'welcome-skip': s.profile.onboarded = true; App.save(); App.refresh(); break;
      case 'weekrep': { const t = App.today(); const from = D.add(t < P.start ? P.start : t, ((1 - D.dow(t < P.start ? P.start : t) + 7) % 7) || 7); s.weekShifts = (s.weekShifts || []).concat([{ from, delta: -1, manual: true }]); App.save(); U.toast('From ' + D.nice(from) + ' you will repeat this week’s targets'); App.refresh(); break; }
      case 'weekundo': { s.weekShifts = (s.weekShifts || []).slice(0, -1); App.save(); U.toast('Repeat removed'); App.refresh(); break; }
      case 'runadj': { s.runAdjust = (s.runAdjust || 0) + (+el.getAttribute('data-d')); if (E.runPointer(s) === 0 && s.runAdjust < -E.runCompletedCount(s)) s.runAdjust = -E.runCompletedCount(s); App.save(); U.toast('Next run: ' + P.runAt(E.runPointer(s)).title); App.refresh(); break; }
      case 'delinj': s.injuries = (s.injuries || []).filter((x) => x.id !== id); App.save(); App.refresh(); break;
      case 'delmeas': s.measurements = (s.measurements || []).filter((x) => x.id !== id); App.save(); App.refresh(); break;
      case 'delphoto': U.photos.del(id).then(() => App.loadPhotos()); break;
      case 'backup': App.backup(); break;
      case 'export': App.exportCsv(); break;
      case 'persist': if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then((ok) => U.toast(ok ? 'Storage protected' : 'Your browser decides automatically – install the app and back up weekly')); else U.toast('Not supported – install the app and back up weekly'); break;
      case 'resetall': U.sheet(`<h2>Erase all data?</h2><p>This deletes every workout, run, measurement and setting on this phone. Back up first if you might want it later.</p><button class="btn danger" data-act="reset-confirm">Erase everything</button>`); break;
      case 'reset-confirm': U.reset(); App.S = U.load(); U.closeSheet(); U.toast('All data erased'); location.hash = '#/home'; App.route(); break;
      case 'print': window.print(); break;
      case 'install': U.sheet(`<h2>Add to your home screen</h2>${App.installHtml()}`); break;
      case 'doinstall': if (App.deferredPrompt) { App.deferredPrompt.prompt(); App.deferredPrompt = null; } break;
      case 'testsound': U.audioUnlock(); U.cue(s, 'run', 'This is how your cues will sound.'); break;
      case 'menu': U.sheet(`<h2>Menu</h2><nav class="menu"><a href="#/nutrition">🥗 Nutrition & recovery</a><a href="#/guides">🩺 Guides & safety</a><a href="#/progress/achievements">🏅 Achievements</a><a href="#/report">📊 60-day report</a><a href="#/book">🖨️ Printable program</a><a href="#/settings">⚙️ Settings</a><a href="#" data-act="install">📲 Install on your phone</a><a href="#/guide/about">ℹ️ About & privacy</a></nav>`); break;
      default: if (window.SCREENS && window.SCREENS.onAct) window.SCREENS.onAct(act, el, ev);
    }
  });
  document.addEventListener('submit', (ev) => {
    const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault();
    const kind = f.getAttribute('data-form'); const fd = Object.fromEntries(new FormData(f).entries()); const s = S(); const t = App.today();
    const uid = () => Math.random().toString(36).slice(2, 10);
    if (kind === 'checkin') { s.checkins = (s.checkins || []).filter((c) => c.date !== t); s.checkins.push({ date: t, energy: fd.energy, sleepH: fd.sleepH, soreness: fd.soreness }); const sg = E.suggestOnOpen(s, t); if (sg.length) s.suggestions = (s.suggestions || []).concat(sg); App.save(); U.toast('Thanks – check-in saved'); App.refresh(); }
    else if (kind === 'measure') { const m = { id: uid(), date: fd.date || t }; if (fd.weight) m.weightKg = Math.round(U.toKg(fd.weight, wu() === 'st' ? 'lb' : wu()) * 100) / 100; ['waistCm', 'chestCm', 'armCm', 'thighCm'].forEach((k) => { if (fd[k]) m[k] = Math.round(U.toCm(fd[k], lu()) * 10) / 10; }); if (fd.restHr) m.restHr = +fd.restHr; if (Object.keys(m).length <= 2) { U.toast('Enter at least one measurement'); return; } s.measurements = (s.measurements || []).concat([m]); E.achievements(s, t); App.save(); U.toast('Saved'); App.refresh(); }
    else if (kind === 'profile' || kind === 'profile-nutri' || kind === 'welcome') { if (fd.wunit) s.settings.units.weight = fd.wunit; if (fd.name != null) s.profile.name = fd.name || 'Michael'; if (fd.age !== undefined) s.profile.age = fd.age ? +fd.age : null; if (fd.heightCm) s.profile.heightCm = Math.round(+fd.heightCm * 10) / 10; else if (fd.heightFt) s.profile.heightCm = Math.round(((+fd.heightFt || 0) * 12 + (+fd.heightIn || 0)) * 2.54 * 10) / 10; if (fd.startWeight) s.profile.startWeightKg = Math.round(U.toKg(fd.startWeight, wu() === 'st' ? 'lb' : wu()) * 10) / 10; if (fd.activity) s.profile.activity = fd.activity; if (kind === 'welcome') s.profile.onboarded = true; App.save(); U.toast(kind === 'welcome' ? 'Profile saved on this phone' : 'Saved'); App.refresh(); }
    else if (kind === 'injury') { s.injuries = (s.injuries || []).concat([{ id: uid(), area: fd.area, until: fd.until || null, from: t, note: fd.note || '', active: true }]); App.save(); U.toast('Limitation added – affected exercises will be swapped'); App.refresh(); }
    else if (kind === 'screening') { const sc = { date: t }; for (let i = 1; i <= 7; i++) sc['q' + i] = fd['q' + i] || ''; sc.anyYes = Object.values(sc).includes('yes'); s.profile.screening = sc; App.save(); App.refresh(); }
    else if (kind === 'quickrun') { const id = f.getAttribute('data-id'); const { date, it } = App.find(id); const r = App.runInfo(it, date); const log = { id: uid(), itemId: id, date, sessionIdx: r.idx, code: r.sess.code, mode: 'run', completed: fd.completed, distanceKm: fd.distanceKm ? +fd.distanceKm : null, rpe: +fd.rpe || null, durationSec: E.runTotalSec(r.sess), runSec: E.runRunSec(r.sess), quick: true };
      if (log.distanceKm && log.runSec) log.paceSecKm = Math.round((E.runTotalSec(r.sess)) / log.distanceKm); s.runs = (s.runs || []).concat([log]); s.suggestions = (s.suggestions || []).concat(E.suggestAfterRun(s, log)); E.achievements(s, t); App.save(); U.closeSheet(); U.toast('Run logged'); App.refresh(); }
    else if (kind === 'quickwork') { const id = f.getAttribute('data-id'); const { date, it } = App.find(id);
      if (it.k === 'recovery') s.recoveryLogs = (s.recoveryLogs || []).concat([{ id: uid(), itemId: id, date, status: 'done', durationSec: Math.max(1, Math.min(240, +fd.mins || 12)) * 60 }]);
      else s.workouts = (s.workouts || []).concat([{ id: uid(), itemId: id, date, type: it.k, w: it.w, status: 'done', durationSec: Math.max(1, Math.min(240, +fd.mins || 25)) * 60, rpe: +fd.rpe || null, sets: [], quick: true }]);
      E.achievements(s, t); App.save(); U.closeSheet(); U.toast('Logged – well done'); App.refresh(); }
    else if (window.SCREENS && window.SCREENS.onSubmit) window.SCREENS.onSubmit(kind, f, fd, ev);
  });
  document.addEventListener('change', (ev) => {
    const el = ev.target; const s = S();
    if (el.matches('[data-lib]')) { App.lib[el.getAttribute('data-lib')] = el.value; App.refresh(); return; }
    if (el.matches('[data-act="level"]')) { s.levels = s.levels || {}; s.levels[el.getAttribute('data-fam')] = +el.value; App.save(); U.toast('Level updated'); return; }
    const form = el.closest('form[data-form]');
    if (form && ['prefs', 'training', 'alerts'].includes(form.getAttribute('data-form'))) {
      const fd = new FormData(form); const st = s.settings;
      if (form.getAttribute('data-form') === 'prefs') { st.units.weight = fd.get('weight'); st.units.length = fd.get('length'); st.theme = fd.get('theme'); App.applyTheme(); }
      if (form.getAttribute('data-form') === 'training') { st.difficulty = +fd.get('difficulty'); st.restMult = +fd.get('restMult'); st.useBar = !!fd.get('useBar'); st.autoRest = !!fd.get('autoRest'); }
      if (form.getAttribute('data-form') === 'alerts') { ['beeps', 'voice', 'vibrate', 'keepAwake', 'lockAudio'].forEach((k) => { st[k] = !!fd.get(k); }); }
      App.save(); U.toast('Saved'); return;
    }
    if (el.matches('[data-act="photo"]') && el.files && el.files[0]) { U.shrinkImage(el.files[0], 1080).then((blob) => U.photos.add({ id: Math.random().toString(36).slice(2), date: App.today(), blob })).then(() => { U.toast('Photo saved privately on this phone'); App.loadPhotos(); }).catch(() => U.toast('Could not save the photo')); return; }
    if (el.matches('[data-act="restore"]') && el.files && el.files[0]) {
      el.files[0].text().then((txt) => { const data = JSON.parse(txt); if (!data || !data.profile || !Array.isArray(data.workouts)) throw new Error('not a backup'); U.save(data); App.S = U.load(); App.applyTheme(); U.toast('Backup restored'); location.hash = '#/home'; App.route(); }).catch(() => U.toast('That file is not a valid backup'));
    }
    if (window.SCREENS && window.SCREENS.onChange) window.SCREENS.onChange(ev);
  });
  document.addEventListener('input', (ev) => { const el = ev.target; if (el.matches('[data-lib="q"]')) { App.lib.q = el.value; clearTimeout(App._q); App._q = setTimeout(() => { const pos = el.selectionStart; App.refresh(); const ni = document.querySelector('[data-lib="q"]'); if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) { /* ignore */ } } }, 250); } if (window.SCREENS && window.SCREENS.onInput) window.SCREENS.onInput(ev); });

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); App.deferredPrompt = e; });
  window.addEventListener('hashchange', App.route);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && window.SCREENS && window.SCREENS.onVisible) window.SCREENS.onVisible(); });
  App.init = function () {
    App.applyTheme();
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* not supported */ }
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', App.applyTheme);
    document.getElementById('menuBtn').addEventListener('click', () => { const b = document.createElement('span'); b.setAttribute('data-act', 'menu'); document.body.appendChild(b); b.click(); b.remove(); });
    if (!location.hash) location.hash = '#/home';
    App.route();
    if (!window.M60_STANDALONE && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').then((reg) => { reg.addEventListener('updatefound', () => { const nw = reg.installing; if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) U.toast('App updated – it will refresh next time you open it', 4000); }); }); }).catch(() => { /* offline support unavailable */ });
    }
  };
})();
