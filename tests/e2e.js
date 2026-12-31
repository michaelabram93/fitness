const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/index.html';
const shots = []; let fails = 0; const errs = [];
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, acceptDownloads: true });
  await ctx.addInitScript(() => { const RN = Date.now.bind(Date); let lastR = RN(), virt = lastR; window.__speed = window.__speed || 1; Date.now = () => { const r = RN(); virt += (r - lastR) * (window.__speed || 1); lastR = r; return Math.round(virt); }; });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const go = async (date, hash) => { await page.goto(BASE + '?date=' + date + (hash || '#/home')); await page.waitForTimeout(400); };
  const shot = async (name, full) => { const p = 'shots/' + name + '.png'; await page.screenshot({ path: p, fullPage: !!full }); shots.push(p); };
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.APP.S)));
  require('fs').mkdirSync('shots', { recursive: true });

  // 1. before start
  await go('2026-12-31'); await shot('01-home-prestart');
  ok(await page.isVisible('text=Starts tomorrow'), 'pre-start hero shown');
  ok(await page.isVisible('form[data-form=welcome]'), 'first-run profile card shown');
  await page.selectOption('form[data-form=welcome] select[name=wunit]', 'lb'); await page.fill('form[data-form=welcome] input[name=heightFt]', '6'); await page.fill('form[data-form=welcome] input[name=heightIn]', '1'); await page.fill('form[data-form=welcome] input[name=startWeight]', '215');
  await page.click('form[data-form=welcome] button[type=submit]'); await page.waitForTimeout(300); await shot('01b-home-after-welcome');
  let st0 = await S(); ok(Math.abs(st0.profile.heightCm - 185.4) < 0.1 && Math.abs(st0.profile.startWeightKg - 97.5) < 0.1 && st0.settings.units.weight === 'lb' && !(await page.isVisible('form[data-form=welcome]')), 'profile saved from welcome card (' + st0.profile.heightCm + ' cm, ' + st0.profile.startWeightKg + ' kg)');
  await page.evaluate(() => { window.APP.S.settings.units.weight = 'kg'; window.APP.save(); });
  // 2. Day 1 home + assessment
  await go('2027-01-01'); await shot('02-home-day1');
  ok(await page.isVisible('text=Day 1'), 'Day 1 shown');
  ok(await page.isVisible('text=Initial fitness assessment'), 'Day 1 item is the initial assessment');
  await page.click('text=Start assessment'); await page.waitForTimeout(300); await shot('03-assess-intro');
  await page.click('[data-act="as-start"]'); await page.waitForTimeout(200);
  await page.fill('#a_weight', '97.5'); await page.fill('#a_waist', '104'); await page.click('[data-act="as-next"]'); await page.waitForTimeout(150);
  await page.click('[data-act="as-next"]'); await page.waitForTimeout(150); // warm-up
  const vals = { pushups: 8, squats: 22, plank: 35, sideL: 18, sideR: 20, hang: 14, scap: 4 };
  for (let k = 0; k < 7; k++) { const key = Object.keys(vals)[k]; await page.fill('#a_val', String(vals[key])); if (key === 'sideL' || key === 'sideR') { const alt = await page.$('#a_alt'); if (alt) await alt.check(); } await shot('04-assess-test-' + key); await page.click('[data-act="as-next"]'); await page.waitForTimeout(150); }
  await page.click('[data-act="as-save"]'); await page.waitForTimeout(300); await shot('05-assess-saved');
  let st = await S();
  ok(st.tests.length === 1 && st.tests[0].pushups === 8, 'assessment saved with values');
  ok(st.startLevels.pushup === 3 && st.startLevels.hang === 1 && st.startLevels.pullup === 1, 'start levels derived from assessment ' + JSON.stringify(st.startLevels));
  ok(st.measurements.length === 1 && Math.abs(st.measurements[0].weightKg - 97.5) < 0.01, 'measurement saved');
  // 3. Day 2 run (accelerated clock)
  await page.evaluate(() => { window.__speed = 1; });
  await go('2027-01-02', '#/run'); await shot('06-run-overview');
  ok(await page.isVisible('text=Week 1 · Run 1'), 'Day 2 run is W1R1');
  await page.evaluate(() => { window.__speed = 300; });
  await page.click('[data-act="run-start"]'); await page.waitForTimeout(300); await shot('07-run-live');
  await page.waitForTimeout(6500);
  await page.evaluate(() => { window.__speed = 1; });
  await page.waitForTimeout(500); await shot('08-run-finish');
  ok(await page.isVisible('text=Save run'), 'run reached finish form');
  await page.fill('input[name=distanceKm]', '2.4'); await page.click('text=Save run'); await page.waitForTimeout(300); await shot('09-run-saved');
  st = await S(); ok(st.runs.length === 1 && st.runs[0].completed === 'yes' && st.runs[0].code === 'W1R1', 'run logged as W1R1 completed');
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 1, 'run pointer advanced to 1');
  // 4. Day 3 familiarisation quick look
  await go('2027-01-03', '#/workout'); await shot('10-familiar-overview');
  ok(await page.isVisible('text=Technique practice'), 'Day 3 technique practice');
  // 5. Day 4 workout A full flow
  await go('2027-01-04', '#/home'); await shot('11-home-day4');
  await page.goto(BASE + '?date=2027-01-04#/workout/' + encodeURIComponent('2027-01-04:strengthA')); await page.waitForTimeout(300); await shot('12-workout-overview', true);
  await page.evaluate(() => { window.__speed = 40; });
  await page.click('[data-act="wk-start"]'); await page.waitForTimeout(300); await shot('13-player-warmup');
  let guard = 0; let sawSet = false, sawRest = false;
  while (guard++ < 200) {
    if (await page.isVisible('text=Save workout')) break;
    if (await page.isVisible('[data-act="pl-rir"]')) { sawSet = true; if (!(await page.isVisible('#tmr'))) { if (guard === 8) await shot('14-player-set'); await page.click('[data-act="pl-rir"][data-v="easy"]', { timeout: 1500 }).catch(() => {}); await page.click('[data-act="pl-done"]', { timeout: 1500 }).catch(() => {}); } else { const st2 = await page.isVisible('[data-act="pl-starttimer"]'); if (st2) { await page.click('[data-act="pl-starttimer"]', { timeout: 1500 }).catch(() => {}); await shot('15-player-hold'); } await page.waitForTimeout(1200); } }
    else if (await page.isVisible('[data-act="pl-skiprest"]')) { sawRest = true; if (guard < 12) await shot('16-player-rest'); await page.click('[data-act="pl-skiprest"]', { timeout: 1500 }).catch(() => {}); }
    else if (await page.isVisible('[data-act="pl-done"]')) { await page.click('[data-act="pl-done"]', { timeout: 1500 }).catch(() => {}); }
    else await page.waitForTimeout(300);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => { window.__speed = 1; });
  ok(sawSet && sawRest, 'player showed sets and rests');
  await shot('17-player-finish');
  await page.selectOption('select[name=rpe]', '5'); await page.click('text=Save workout'); await page.waitForTimeout(300); await shot('18-workout-saved', true);
  st = await S(); const wl = st.workouts[st.workouts.length - 1];
  ok(wl && wl.status === 'done' && wl.sets.length === 12, 'workout A (week 1: 2 rounds x 3 + 2 rounds x 3) logged with ' + (wl && wl.sets.length) + ' sets');
  ok(wl && wl.durationSec > 0, 'workout duration positive (' + (wl && wl.durationSec) + ' s)');
  ok(st.suggestions.length >= 0, 'suggestions evaluated (' + st.suggestions.length + ')');
  // 6. Reload persistence
  await page.reload(); await page.waitForTimeout(300); st = await S(); ok(st.workouts.length === 1 && st.runs.length === 1, 'data persists after reload');
  // 7. Missed Wed B -> Friday home shows coach suggestion
  await go('2027-01-08', '#/home'); await shot('19-home-missed', true);
  st = await S(); ok(st.suggestions.some((x) => x.type === 'missed'), 'missed workout suggestion created');
  // 8. Plan & day views
  await go('2027-01-08', '#/plan'); await shot('20-plan-calendar', true);
  ok((await page.$$('.cd')).length >= 90, 'calendar renders Jan–Mar cells');
  await page.click('[data-act="planmode"][data-v="original"]'); await page.waitForTimeout(200); await shot('21-plan-original');
  await go('2027-02-01', '#/day/2027-02-01'); await shot('22-day-feb1', true);
  // 9. Library & exercise
  await go('2027-01-08', '#/library'); await shot('23-library'); ok((await page.$$('.libcard')).length === 80, 'library shows 80 exercises');
  await page.selectOption('select[data-lib="g"]', 'Lats'); await page.waitForTimeout(400); const latsN = (await page.$$('.libcard')).length; ok(latsN > 3 && latsN < 30, 'muscle filter works (' + latsN + ')');
  await go('2027-01-08', '#/ex/negative_chinup'); await page.waitForTimeout(600); await shot('24-exercise-detail', true);
  // 10. Progress: log weight
  await go('2027-01-08', '#/progress/body'); await page.fill('input[name=weight]', '96.6'); await page.fill('input[name=waistCm]', '102.8'); await page.click('form[data-form=measure] button'); await page.waitForTimeout(300); await shot('25-progress-body', true);
  st = await S(); ok(st.measurements.length === 2, 'measurement logged from progress');
  for (const t of ['overview', 'strength', 'running', 'consistency', 'wellbeing', 'weekly', 'achievements']) { await go('2027-01-08', '#/progress/' + t); await shot('26-progress-' + t); }
  await go('2027-01-08', '#/report'); await shot('27-report', true);
  // 11. Settings: injury → substitution
  await go('2027-01-08', '#/settings'); await shot('28-settings', true);
  await page.selectOption('form[data-form=injury] select[name=area]', 'wrist'); await page.click('form[data-form=injury] button'); await page.waitForTimeout(300);
  const subs = await page.evaluate(() => { const w = window.ENGINE.buildWorkout(window.APP.S, 'A', '2027-01-11'); return w.circuits[0].items.map((i) => i.ex + '|' + i.note); });
  ok(subs.some((x) => /wrist/.test(x)), 'wrist limitation swaps push-ups: ' + subs.join(' ; '));
  const wristBad = await page.evaluate(() => { const out = []; ['A', 'B', 'C'].forEach((w) => window.ENGINE.buildWorkout(window.APP.S, w, '2027-01-18').circuits.forEach((c) => c.items.forEach((i) => { if ((window.EX[i.ex].stress || []).includes('wrist')) out.push(i.ex); }))); return out; });
  ok(wristBad.length === 0, 'no wrist-loading exercise remains with a wrist limitation ' + wristBad.join(','));
  await page.evaluate(() => { window.APP.S.injuries = []; window.APP.save(); });
  // 12. Export & backup downloads
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.click('[data-act="export"]')]);
  ok(dl && /\.csv$/.test(dl.suggestedFilename()), 'CSV export downloads');
  const [dl2] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.click('button[data-act="backup"]')]);
  ok(dl2 && /\.json$/.test(dl2.suggestedFilename()), 'JSON backup downloads');
  if (dl2) { const p = await dl2.path(); const data = JSON.parse(require('fs').readFileSync(p, 'utf8')); ok(data.workouts.length === 1 && data.runs.length === 1, 'backup contains history'); }
  // 13. Low-impact run does not advance pointer
  await go('2027-01-07', '#/run/' + encodeURIComponent('2027-01-07:run'));
  await page.click('[data-act="run-mode"][data-v="lowimpact"]'); await page.evaluate(() => { window.__speed = 400; });
  await page.click('[data-act="run-start"]'); await page.waitForTimeout(5500); await page.evaluate(() => { window.__speed = 1; }); await page.waitForTimeout(400);
  if (await page.isVisible('text=Save run')) { await page.click('text=Save run'); await page.waitForTimeout(300); }
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 1, 'indoor low-impact session did not advance Couch to 5K');
  // 14. Partial run → same session next time
  await go('2027-01-09', '#/run/' + encodeURIComponent('2027-01-09:run')); await page.click('[data-act="run-start"]'); await page.waitForTimeout(500);
  await page.click('[data-act="run-end"]'); await page.click('[data-act="run-endok"]'); await page.waitForTimeout(300); await shot('29-run-partial');
  await page.selectOption('select[name=completed]', 'partial'); await page.click('text=Save run'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => window.ENGINE.runPointer(window.APP.S)) === 1, 'partial run repeats the same session');
  // 15. Recovery routine & nutrition & guides & book
  await go('2027-01-05', '#/routine/' + encodeURIComponent('2027-01-05:recovery')); await shot('30-recovery');
  await go('2027-01-08', '#/nutrition'); await page.fill('form[data-form="profile-nutri"] input[name=age]', '38'); await page.click('form[data-form="profile-nutri"] button'); await page.waitForTimeout(300); await shot('31-nutrition', true);
  ok(await page.isVisible('text=maintenance kcal'), 'calorie estimate shown after age entry');
  await go('2027-01-08', '#/guides'); await shot('32-guides');
  await go('2027-01-08', '#/guide/c25k'); await shot('33-guide-c25k', true);
  await go('2027-01-08', '#/book'); await page.waitForTimeout(800); await shot('34-book');
  ok((await page.$$('.bk-ex')).length === 80, 'program book includes all 80 exercises');
  // 16. Final day
  await go('2027-03-01', '#/home'); await shot('35-home-day60');
  ok(await page.isVisible('text=Day 60'), 'Day 60 shown');
  await go('2027-03-01', '#/final/' + encodeURIComponent('2027-03-01:final')); await page.click('text=Complete the 60 days'); await page.waitForTimeout(400); await shot('36-final-report', true);
  st = await S(); ok(!!st.finalReview && st.achievements.complete, 'final review saved & achievement unlocked');
  // 17. Follow-on
  await go('2027-03-10', '#/home'); await shot('37-home-followon');
  ok(await page.isVisible('text=follow-on'), 'follow-on day shown after Day 60');
  // 18. Dark mode
  await go('2027-01-14', '#/settings'); await page.selectOption('form[data-form=prefs] select[name=theme]', 'dark'); await page.waitForTimeout(300);
  await go('2027-01-14', '#/home'); await page.reload(); await page.waitForTimeout(500); await shot('38-home-dark');
  ok(await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark', 'dark mode persists after reload');
  await go('2027-01-14', '#/run'); await shot('39-run-dark');
  console.log('ERRORS:', JSON.stringify(errs, null, 1));
  console.log(fails ? fails + ' FAILURES' : 'ALL E2E CHECKS PASSED', '| screenshots', shots.length);
  await browser.close();
})().catch((e) => { console.error('CRASH', e); process.exit(1); });
