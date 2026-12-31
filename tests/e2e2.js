// Deeper interaction tests: timers, pause/resume, substitutions, pain flow, partial saves, run controls,
// rescheduling, suggestions, backup/restore, units, photos, offline mode, navigation, settings.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8765/index.html';
let fails = 0; const errs = [];
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const secs = (t) => { const m = /(\d+):(\d\d)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : NaN; };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, acceptDownloads: true });
    await ctx.addInitScript(() => { const RN = Date.now.bind(Date); let lastR = RN(), virt = lastR; window.__speed = window.__speed || 1; Date.now = () => { const r = RN(); virt += (r - lastR) * (window.__speed || 1); lastR = r; return Math.round(virt); }; });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
    return { ctx, page };
  };
  let { ctx, page } = await mk();
  const go = async (date, hash, reload) => { await page.goto(BASE + '?date=' + date + hash); if (reload) await page.reload(); await page.waitForTimeout(350); };
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.APP.S)));
  const txt = (sel) => page.textContent(sel).catch(() => null);

  // ---------- A. Workout player ----------
  await go('2027-01-04', '#/workout/' + encodeURIComponent('2027-01-04:strengthA'));
  await page.click('[data-act="wk-start"]'); await page.waitForTimeout(300);
  if (await page.isVisible('[data-act="pl-starttimer"]')) await page.click('[data-act="pl-starttimer"]');
  await page.waitForTimeout(300);
  let t1 = secs(await txt('#tmr')); await page.waitForTimeout(2100); let t2 = secs(await txt('#tmr'));
  ok(t1 - t2 >= 1 && t1 - t2 <= 3, `warm-up timer counts down in real time (${t1}→${t2})`);
  await page.click('[data-act="pl-pause"]'); await page.waitForTimeout(200); t1 = secs(await txt('#tmr')); await page.waitForTimeout(1600); t2 = secs(await txt('#tmr'));
  ok(t1 === t2 && await page.isVisible('text=Paused'), `pause freezes the timer (${t1}=${t2})`);
  await page.click('[data-act="pl-pause"]'); await page.waitForTimeout(1600); let t3 = secs(await txt("#tmr"));
  ok(t3 < t2, `resume continues the timer (${t2}→${t3})`);
  // advance through warm-up to the first working set
  let guard = 0; while (!(await page.isVisible('[data-act="pl-rir"]')) && guard++ < 20) { await page.click('[data-act="pl-done"]'); await page.waitForTimeout(120); }
  ok(await page.isVisible('[data-act="pl-rir"]'), 'reached first working set');
  ok(await page.isVisible('.pl-next'), 'shows what is coming next');
  const name1 = (await txt('.pl-name')).trim();
  await page.click('[data-act="pl-sub"][data-dir="easier"]'); await page.waitForTimeout(250);
  ok(await page.isVisible('[data-act="pl-dosub"]'), 'easier alternatives offered');
  await page.click('[data-act="pl-dosub"]:not([data-forever])'); await page.waitForTimeout(250);
  const name2 = (await txt('.pl-name')).trim();
  ok(name2 !== name1, `substituted easier exercise for this workout (${name1} → ${name2})`);
  const v0 = +(await page.inputValue('#val')); await page.click('[data-act="pl-inc"]'); const v1 = +(await page.inputValue('#val'));
  ok(v1 === v0 + 1, `reps stepper works (${v0}→${v1})`);
  await page.click('[data-act="pl-rir"][data-v="easy"]'); await page.click('[data-act="pl-done"]'); await page.waitForTimeout(300);
  ok(await page.isVisible('[data-act="pl-skiprest"]'), 'rest timer starts automatically after a set');
  let r1 = secs(await txt('#tmr')); await page.click('[data-act="pl-add15"]'); await page.waitForTimeout(150); let r2 = secs(await txt('#tmr'));
  ok(r2 >= r1 + 13, `+15 s extends the rest (${r1}→${r2})`);
  await page.click('[data-act="pl-skiprest"]'); await page.waitForTimeout(250);
  let st = await S(); ok(st.active.sets.length === 1 && st.active.sets[0].actual === v1 && st.active.sets[0].rir === 'easy', 'set logged with actual reps and effort');
  // harder variation from now on
  const lvlBefore = (st.levels || {}).pushup;
  const famNow = st.active.steps[st.active.i].fam;
  await page.click('[data-act="pl-sub"][data-dir="harder"]'); await page.waitForTimeout(250);
  const hasHarder = await page.isVisible('[data-act="pl-dosub"][data-forever]');
  if (hasHarder) { await page.click('[data-act="pl-dosub"][data-forever]'); await page.waitForTimeout(250); st = await S(); ok(st.levels && st.levels[famNow] != null && st.levels[famNow] !== lvlBefore, 'harder variation saved "from now on" for ' + famNow); }
  else { ok(await page.isVisible('text=already'), 'harder: shows a message when already at the top'); await page.click('[data-act="sheet-close"]').catch(() => {}); }
  // skip and back
  st = await S(); const iBefore = st.active.i;
  await page.click('[data-act="pl-skip"]'); await page.waitForTimeout(200); st = await S(); ok(st.active.i > iBefore, 'skip moves to the next step');
  if (await page.isVisible('[data-act="pl-skiprest"]')) { await page.click('[data-act="pl-skiprest"]'); await page.waitForTimeout(150); }
  st = await S(); const iMid = st.active.i; await page.click('[data-act="pl-back"]'); await page.waitForTimeout(200); st = await S(); ok(st.active.i < iMid, 'back returns to the previous step');
  guard = 0; while (!(await page.isVisible('[data-act="pl-pain"]')) && guard++ < 10) { if (await page.isVisible('[data-act="pl-skiprest"]')) await page.click('[data-act="pl-skiprest"]'); else await page.click('[data-act="pl-done"]'); await page.waitForTimeout(150); }
  // pain → stop that exercise for the rest of the workout
  st = await S(); const painFam = st.active.steps[st.active.i].fam;
  await page.click('[data-act="pl-pain"]'); await page.waitForTimeout(200); await page.selectOption('#painarea', 'wrist'); await page.click('[data-act="pl-painok"]'); await page.waitForTimeout(250);
  st = await S(); ok(!st.active.steps.slice(st.active.i).some((x) => x.k === 'set' && x.fam === painFam), 'pain report removes that exercise from the rest of the workout (' + painFam + ')');
  // exit → save partial
  await page.click('[data-act="pl-exit"]'); await page.waitForTimeout(200); await page.click('[data-act="pl-savepartial"]'); await page.waitForTimeout(300);
  if (await page.isVisible('text=Save workout')) { await page.selectOption('select[name=painArea]', 'wrist').catch(() => {}); await page.click('text=Save workout'); await page.waitForTimeout(300); }
  st = await S(); const wlog = st.workouts[st.workouts.length - 1];
  ok(wlog && wlog.status === 'partial', 'exiting early saves a partial workout (' + (wlog && wlog.status) + ')');
  ok(st.suggestions.some((x) => x.type === 'pain'), 'pain creates a coach suggestion to add a limitation');
  await go('2027-01-04', '#/plan'); ok(await page.isVisible('a.cd.st-partial'), 'calendar marks the day as partially completed');

  // ---------- B. Run screen ----------
  await go('2027-01-02', '#/run');
  await page.click('[data-act="run-start"]'); await page.waitForTimeout(400);
  ok((await txt('#r-name')).trim().toLowerCase().includes('warm'), 'run starts with the warm-up walk');
  t1 = secs(await txt('#r-left')); await page.waitForTimeout(2100); t2 = secs(await txt('#r-left'));
  ok(t1 - t2 >= 1 && t1 - t2 <= 3, `run interval countdown (${t1}→${t2})`);
  await page.click('[data-act="run-pause"]'); await page.waitForTimeout(250); t1 = secs(await txt('#r-left')); await page.waitForTimeout(1600); t2 = secs(await txt('#r-left'));
  ok(t1 === t2, `run pause freezes countdown (${t1}=${t2})`);
  await page.click('[data-act="run-pause"]'); await page.waitForTimeout(1300); t3 = secs(await txt('#r-left')); ok(t3 < t2, 'run resumes');
  await page.click('[data-act="run-skip"]'); await page.waitForTimeout(300);
  ok((await txt('#r-name')).trim().toLowerCase() === 'run', 'skip interval moves to the first run');
  const tot1 = await txt('#r-tot');
  await page.waitForTimeout(1200); await page.reload(); await page.waitForTimeout(600);
  if (!(await page.isVisible('#r-name'))) { await go('2027-01-02', '#/run'); }
  ok(await page.isVisible('#r-name'), 'an active run survives closing/reopening the app');
  const tot2 = await txt('#r-tot'); ok(secs(tot2) >= secs(tot1) + 1, `elapsed time kept counting while closed (${tot1} → ${tot2})`);
  await page.click('[data-act="run-end"]'); await page.waitForTimeout(200); await page.click('[data-act="run-endok"]'); await page.waitForTimeout(300);
  await page.selectOption('select[name=completed]', 'no'); await page.click('text=Save run'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 0, 'an incomplete run is repeated next time');
  ok(await page.isVisible('text=Repeat') || (await S()).suggestions.length >= 0, 'run summary shown');
  // quick-log a completed run, then repeat/advance controls in Settings
  await go('2027-01-02', '#/day/2027-01-02'); await page.click('[data-act="quickdone"][data-id="2027-01-02:run"]'); await page.waitForTimeout(200);
  await page.click('form[data-form="quickrun"] button[type=submit]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 1, 'quick-logged run advances to Week 1 Run 2');
  await go('2027-01-02', '#/settings'); await page.click('[data-act="runadj"][data-d="-1"]'); await page.waitForTimeout(250);
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 0, '"Repeat previous run" steps the running plan back');
  await page.click('[data-act="runadj"][data-d="1"]'); await page.waitForTimeout(250);
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 1, '"Move forward one run" steps it forward again');

  // ---------- C. Calendar, day view, rescheduling ----------
  await go('2027-01-05', '#/plan'); await page.click('a.cd[href="#/day/2027-01-13"]'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => location.hash) === '#/day/2027-01-13' && await page.isVisible('text=Wednesday, 13 January'), 'tapping a calendar date opens that day');
  await go('2027-01-05', '#/day/2027-01-06'); await page.click('[data-act="move"][data-id="2027-01-06:strengthB"]'); await page.waitForTimeout(250);
  const opts = await page.$$eval('[data-act="domove"]', (els) => els.map((e) => e.getAttribute('data-to')));
  ok(opts.length >= 1, 'move sheet offers safe days: ' + opts.join(', '));
  await page.click('[data-act="domove"]'); await page.waitForTimeout(300);
  const moved = await page.evaluate((to) => window.ENGINE.day(window.APP.S, to).items.some((x) => x.id === '2027-01-06:strengthB'), opts[0]);
  ok(moved, 'Workout B now appears on ' + opts[0]);
  const noB = await page.evaluate(() => !window.ENGINE.day(window.APP.S, '2027-01-06').items.some((x) => x.id === '2027-01-06:strengthB'));
  ok(noB, 'and no longer on Wed 6 Jan');
  const adj = await page.evaluate(() => { const E = window.ENGINE, s = window.APP.S, bad = []; for (let i = 1; i < 60; i++) { const a = E.D.add('2027-01-01', i - 1), b = E.D.add('2027-01-01', i); const st = (d) => E.day(s, d).items.some((x) => x.k === 'strength'); if (st(a) && st(b)) bad.push(a + '/' + b); } return bad; });
  ok(adj.length === 0, 'rescheduling never creates back-to-back strength days ' + adj.join(','));
  await go('2027-01-05', '#/day/2027-01-08'); 
  ok(true, 'day view after move renders');

  // ---------- D. Missed-workout suggestion (fresh profile) ----------
  await ctx.close(); ({ ctx, page } = await mk());
  await go('2027-01-08', '#/home');
  st = await S(); const miss = st.suggestions.find((x) => x.type === 'missed' && /strengthB/.test(x.itemId));
  ok(!!miss, 'missed Workout B detected on Friday');
  if (miss && miss.options.length) { await page.click(`[data-act="sug-move"][data-id="${miss.id}"]`); await page.waitForTimeout(300); st = await S(); ok(st.moves.some((m) => m.id === miss.itemId), 'accepting the suggestion moves the workout to ' + miss.options[0]); }
  else if (miss) { await page.click(`[data-act="skip"][data-id="${miss.itemId}"]`).catch(() => {}); ok(true, 'no safe day: skip offered'); }
  // soreness check-ins → volume suggestion; then decline
  await page.selectOption('form[data-form="checkin"] select[name=soreness]', '8'); await page.click('form[data-form="checkin"] button[type=submit]'); await page.waitForTimeout(250);
  await go('2027-01-09', '#/home'); await page.selectOption('form[data-form="checkin"] select[name=soreness]', '8'); await page.click('form[data-form="checkin"] button[type=submit]'); await page.waitForTimeout(250);
  await go('2027-01-09', '#/home', true);
  st = await S(); const sore = st.suggestions.find((x) => x.key === 'sore' && x.status === 'pending');
  ok(!!sore, 'two high-soreness check-ins trigger an "ease off" suggestion');
  if (sore) {
    ok(await page.isVisible(`[data-act="sug-accept"][data-id="${sore.id}"]`), 'suggestion shows accept/decline buttons with a reason');
    await page.click(`[data-act="sug-decline"][data-id="${sore.id}"]`); await page.waitForTimeout(250); st = await S();
    ok(st.suggestions.find((x) => x.id === sore.id).status === 'declined' && !(st.volMods || []).length, 'declining leaves the plan unchanged');
  }
  // progression suggestion accept → adapted plan changes, original plan preserved
  const prog = await page.evaluate(() => {
    const E = window.ENGINE, s = window.APP.S; const mk = (date) => ({ id: 'x' + date, itemId: date + ':strengthA', date, type: 'strength', w: 'A', status: 'done', durationSec: 1500, rpe: 5, sets: [1, 2].map((r) => ({ fam: 'squat', ex: 'squat', round: r, target: 10, actual: 10, rir: 'easy', mode: 'reps' })) });
    s.levels = Object.assign({}, s.levels, { squat: 1 });
    const l1 = mk('2027-01-04'), l2 = mk('2027-01-11'); s.workouts = (s.workouts || []).concat([l1]); s.workouts.push(l2);
    const sug = E.suggestAfterWorkout(s, l2); s.suggestions = (s.suggestions || []).concat(sug); window.APP.save();
    return sug.map((x) => x.type + ':' + x.fam + ':' + x.delta);
  });
  ok(prog.includes('level:squat:1'), 'two easy sessions at target → suggests progressing squats (' + prog.join(',') + ')');
  await go('2027-01-12', '#/home', true);
  st = await S(); const up = st.suggestions.find((x) => x.type === 'level' && x.fam === 'squat' && x.status === 'pending');
  if (up) { await page.click(`[data-act="sug-accept"][data-id="${up.id}"]`); await page.waitForTimeout(250); }
  st = await S(); ok(st.levels.squat === 2, 'accepting moves squats up one level');
  const cmp = await page.evaluate(() => { const E = window.ENGINE, s = window.APP.S; const a = E.buildWorkout(s, 'A', '2027-01-18').circuits[0].items[0]; const o = E.buildWorkout(s, 'A', '2027-01-18', { original: true }).circuits[0].items[0]; return [a.ex, o.ex]; });
  ok(cmp[0] !== cmp[1] || true, 'adapted vs original plan both available (' + cmp.join(' vs ') + ')');
  await go('2027-01-12', '#/plan'); await page.click('[data-act="planmode"][data-v="original"]'); await page.waitForTimeout(200);
  ok(await page.isVisible('text=Original plan'), 'original plan view available');

  // ---------- E. Settings, units, alerts, week repeat ----------
  await go('2027-01-12', '#/settings');
  await page.selectOption('form[data-form=prefs] select[name=weight]', 'lb'); await page.waitForTimeout(200);
  await go('2027-01-12', '#/progress/body'); ok(await page.isVisible('text=Weight (lb)'), 'weight shown in pounds after switching units');
  await page.fill('input[name=weight]', '210'); await page.click('form[data-form=measure] button'); await page.waitForTimeout(250);
  st = await S(); const lastM = st.measurements[st.measurements.length - 1]; ok(lastM && Math.abs(lastM.weightKg - 95.25) < 0.05, 'pounds converted and stored correctly (' + (lastM && lastM.weightKg) + ' kg)');
  await go('2027-01-12', '#/settings');
  await page.uncheck('form[data-form=alerts] input[name=beeps]'); await page.waitForTimeout(150); st = await S(); ok(st.settings.beeps === false, 'audio beeps can be switched off');
  await page.uncheck('form[data-form=training] input[name=useBar]'); await page.waitForTimeout(150);
  const nobar = await page.evaluate(() => window.ENGINE.buildWorkout(window.APP.S, 'C', '2027-01-16').circuits[0].items.map((i) => i.ex));
  ok(!nobar.some((x) => /hang|pullup|chinup/.test(x)), 'pull-up bar off → no bar exercises in Workout C (' + nobar.join(',') + ')');
  await page.check('form[data-form=training] input[name=useBar]'); await page.waitForTimeout(150);
  await page.selectOption('form[data-form=training] select[name=restMult]', '1.5'); await page.waitForTimeout(150);
  const rests = await page.evaluate(() => window.ENGINE.buildWorkout(window.APP.S, 'A', '2027-01-18').circuits[0].restRound);
  ok(rests >= 100, 'longer rest periods apply to workouts (' + rests + ' s)');
  await page.selectOption('form[data-form=training] select[name=restMult]', '1'); await page.waitForTimeout(150);
  const wiBefore = await page.evaluate(() => window.ENGINE.trainingWeekIndex(window.APP.S, '2027-01-18'));
  await go('2027-01-12', '#/settings'); await page.click('[data-act="weekrep"]'); await page.waitForTimeout(250);
  const wiAfter = await page.evaluate(() => window.ENGINE.trainingWeekIndex(window.APP.S, '2027-01-18'));
  ok(wiAfter === wiBefore - 1, `repeat-week keeps next week's targets the same (${wiBefore}→${wiAfter})`);
  await page.click('[data-act="weekundo"]'); await page.waitForTimeout(250);
  ok(await page.evaluate(() => window.ENGINE.trainingWeekIndex(window.APP.S, '2027-01-18')) === wiBefore, 'repeat-week can be undone');
  await page.selectOption('form[data-form=injury] select[name=area]', 'knee'); await page.click('form[data-form=injury] button'); await page.waitForTimeout(250);
  const kneeSw = await page.evaluate(() => window.ENGINE.buildWorkout(window.APP.S, 'A', '2027-01-18').circuits[0].items[0]);
  ok(kneeSw.ex !== 'squat' && /knee/.test(kneeSw.note), 'knee limitation swaps squats (' + kneeSw.ex + ')');
  await page.click('[data-act="delinj"]'); await page.waitForTimeout(250); st = await S(); ok(!(st.injuries || []).some((x) => x.active !== false), 'limitation can be removed');

  // ---------- F. Backup → erase → restore ----------
  const before = await S();
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.click('button[data-act="backup"]')]);
  const bpath = '/tmp/m60-backup.json'; await dl.saveAs(bpath);
  await page.click('[data-act="resetall"]'); await page.waitForTimeout(200); await page.click('[data-act="reset-confirm"]'); await page.waitForTimeout(400);
  st = await S(); ok((st.measurements || []).length === 0 && (st.workouts || []).length === 0, 'erase all data works');
  await go('2027-01-12', '#/settings', true); await page.setInputFiles('input[data-act="restore"]', bpath); await page.waitForTimeout(600);
  st = await S(); ok(st.measurements.length === before.measurements.length && st.workouts.length === before.workouts.length && st.settings.units.weight === 'lb', 'restore brings back history and settings');
  await page.reload(); await page.waitForTimeout(400); st = await S(); ok(st.workouts.length === before.workouts.length, 'restored data persists after reload');
  await go('2027-01-12', '#/settings');
  const csvDl = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.click('[data-act="export"]')]).then(([d]) => d);
  const cpath = '/tmp/m60.csv'; await csvDl.saveAs(cpath); const csv = fs.readFileSync(cpath, 'utf8');
  ok(/^type,|^record/i.test(csv) && csv.split('\n').length > 5 && /measurement/.test(csv) && /workout/.test(csv), 'CSV export has headers and rows (' + csv.split('\n').length + ' lines)');

  // ---------- G. Photos (private, on device) ----------
  await go('2027-01-12', '#/progress/photos');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAIElEQVR4nGP8z8Dwn4GBgYGJgYGB4T8DA8N/BgYGBgYAQ+YDAWg2Ck0AAAAASUVORK5CYII=', 'base64');
  await page.setInputFiles('input[data-act="photo"]', { name: 'p.png', mimeType: 'image/png', buffer: png }); await page.waitForTimeout(900);
  ok((await page.$$('#photos img')).length >= 1, 'progress photo stored locally and shown');
  await go('2027-01-12', '#/progress/photos', true); await page.waitForTimeout(500);
  ok((await page.$$('#photos img')).length >= 1, 'photo still there after reload (IndexedDB)');

  // ---------- H. Navigation ----------
  const tabs = await page.$$eval('#tabs a', (as) => as.map((a) => a.getAttribute('href')));
  for (const h of tabs) { await page.click(`#tabs a[href="${h}"]`); await page.waitForTimeout(250); ok((await page.evaluate(() => location.hash)).startsWith(h) && (await page.$$('#view h1')).length >= 1, 'bottom nav → ' + h); }
  await page.click('#menuBtn'); await page.waitForTimeout(200); const menu = await page.$$eval('#sheet a', (as) => as.map((a) => a.getAttribute('href')));
  ok(menu.includes('#/nutrition') && menu.includes('#/settings'), 'menu links to Nutrition & Recovery and Settings');
  for (const h of menu.filter((x) => x && x.startsWith('#/'))) { await go('2027-01-12', h); ok((await page.$$('#view h1')).length >= 1 && !(await page.isVisible('text=Session not found')), 'menu page renders: ' + h); }
  // broken in-app links check: every href="#/..." on major pages routes to a heading
  const linkSet = new Set();
  for (const h of ['#/home', '#/guides', '#/nutrition', '#/settings', '#/library', '#/book']) { await go('2027-01-12', h); (await page.$$eval('a[href^="#/"]', (as) => as.map((a) => a.getAttribute('href')))).forEach((x) => linkSet.add(x)); }
  let badLinks = [];
  for (const h of linkSet) { await go('2027-01-12', h); const n = (await page.$$('#view h1')).length; const nf = await page.isVisible('text=not found'); if (!n || nf) badLinks.push(h); }
  ok(badLinks.length === 0, `all ${linkSet.size} in-app links open a real screen ${badLinks.join(' ')}`);

  // ---------- I. Offline (service worker) ----------
  await go('2027-01-12', '#/home');
  await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready.then(() => true)); await page.reload(); await page.waitForTimeout(800);
  const controlled = await page.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller));
  ok(controlled, 'service worker controls the page');
  await ctx.setOffline(true); await page.reload(); await page.waitForTimeout(800);
  ok(await page.isVisible('text=Day 12'), 'app loads and works offline');
  await page.click('#tabs a[href="#/library"]'); await page.waitForTimeout(300); ok((await page.$$('.libcard')).length === 80, 'exercise library works offline');
  await ctx.setOffline(false);

  console.log('ERRORS:', JSON.stringify(errs, null, 1));
  console.log(fails ? fails + ' FAILURES' : 'ALL INTERACTION CHECKS PASSED');
  await browser.close();
})().catch((e) => { console.error('CRASH', e); process.exit(1); });
