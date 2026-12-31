// Navigation tests: exercise pages return to the exact screen they were opened from.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://127.0.0.1:8765/index.html';
const SINGLE = process.env.M60_SINGLE || '/mnt/workspace/working/dist/Michaels-60-Day-Fitness-Challenge.html';
let fails = 0; const errs = [];
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { if (!localStorage.getItem('m60.state.v1')) localStorage.setItem('m60.state.v1', JSON.stringify({ profile: { name: 'Michael', onboarded: true } })); } catch (e) { /* ignore */ } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const W = (ms) => page.waitForTimeout(ms || 350);
  const hash = () => page.evaluate(() => location.hash);
  const sy = () => page.evaluate(() => Math.round(window.scrollY));
  const hlen = () => page.evaluate(() => history.length);
  const tabOn = () => page.evaluate(() => { const a = document.querySelector('#tabs a.on'); return a ? a.getAttribute('href') : ''; });
  const crumb = () => page.textContent('.pagehead .crumb').catch(() => '');
  const h1 = () => page.textContent('#view h1').catch(() => '');
  const scrollToLast = async (sel) => { await page.evaluate((s) => { const l = document.querySelectorAll(s); l[l.length - 1].scrollIntoView({ block: 'center' }); }, sel); await W(150); };
  const DAY4 = '#/day/2027-01-04';

  // ---------- 1. Plan → Day 4 → exercise → header back ----------
  await page.goto(BASE + '?date=2027-01-04#/home'); await W(500);
  ok(await page.evaluate(() => history.scrollRestoration) === 'manual', 'app manages scroll restoration itself');
  await page.click('#tabs a[href="#/plan"]'); await W();
  await page.click(`#view a[href="${DAY4}"]`); await W();
  ok(await hash() === DAY4, 'opened Day 4 from the plan calendar');
  await scrollToLast('#view a.exrow');
  const y0 = await sy();
  const exName = (await page.textContent('#view a.exrow >> nth=-1 >> b')).trim();
  await page.click('#view a.exrow >> nth=-1'); await W();
  let h = await hash();
  ok(/^#\/ex\/[a-z0-9_]+\/day%2F2027-01-04$/.test(h), 'exercise link carries the day it came from: ' + h);
  ok((await h1()).trim() === exName, 'exercise page opens: ' + exName);
  ok((await crumb()).includes('Day 4 · Mon 4 Jan'), 'header names where Back goes: ' + (await crumb()).trim());
  ok(await tabOn() === '#/plan', 'Plan tab stays highlighted (not Library)');
  ok(await page.getAttribute('.pagehead .iconbtn', 'aria-label') === 'Back to Day 4 · Mon 4 Jan', 'back arrow has a descriptive label');
  ok(await sy() === 0, 'exercise page opens at the top');
  await page.evaluate(() => window.scrollTo(0, 600)); await W(100);
  let L = await hlen();
  await page.evaluate(() => window.scrollTo(0, 0)); await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === DAY4, 'header Back returns to Day 4 (not the library)');
  ok(await page.isVisible('text=Day 4 of 60'), 'Day 4 screen is shown');
  ok(Math.abs((await sy()) - y0) <= 4 && y0 > 0, `scroll position restored to the exercise you tapped (${y0} → ${await sy()})`);
  ok(await hlen() === L, 'Back stepped back in history (no extra history entries)');
  await page.goBack(); await W();
  ok(await hash() === '#/plan', 'phone back from Day 4 now goes to the plan, not back to the exercise');

  // ---------- 2. bottom "Back to" button and the phone back gesture ----------
  await page.click(`#view a[href="${DAY4}"]`); await W();
  await scrollToLast('#view a.exrow'); const y1 = await sy();
  await page.click('#view a.exrow >> nth=-1'); await W();
  ok((await page.textContent('a.backbtn')).trim() === '‹ Back to Day 4 · Mon 4 Jan', 'bottom button reads "Back to Day 4 · Mon 4 Jan"');
  await page.click('a.backbtn'); await W(500);
  ok(await hash() === DAY4 && Math.abs((await sy()) - y1) <= 4, 'bottom Back button returns to Day 4 at the same spot');
  await page.click('#view a.exrow >> nth=0'); await W();
  await page.goBack(); await W(500);
  ok(await hash() === DAY4 && await page.isVisible('text=Day 4 of 60'), 'phone back gesture also returns to Day 4');

  // ---------- 3. warm-up / cool-down names on the day are previewable too ----------
  const wl = await page.$$('#view p.small a[href^="#/ex/"]');
  ok(wl.length >= 8, `warm-up and cool-down exercises on the day are tappable (${wl.length})`);
  await wl[0].click(); await W();
  ok((await hash()).endsWith('/day%2F2027-01-04'), 'warm-up exercise opens with a way back to Day 4');
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === DAY4, 'Back from a warm-up exercise returns to Day 4');

  // ---------- 4. easier/harder chips: Back retraces each step ----------
  await page.click('#view a.exrow >> nth=0'); await W();
  const exA = await hash(); const nameA = (await h1()).trim();
  const chip = await page.$('#view a.chip');
  ok(!!chip, 'exercise page offers easier/harder options');
  if (chip) {
    await chip.click(); await W();
    const exB = await hash();
    ok(exB !== exA && (await crumb()).includes(nameA), `variation page offers Back to ${nameA}`);
    ok(await tabOn() === '#/plan', 'still within the Plan tab');
    await page.click('.pagehead .iconbtn'); await W(500);
    ok(await hash() === exA, 'Back from the variation returns to the first exercise');
    ok((await crumb()).includes('Day 4 · Mon 4 Jan'), 'and that page still knows its way back to Day 4');
    await page.click('.pagehead .iconbtn'); await W(500);
    ok(await hash() === DAY4, 'second Back returns to Day 4');
  }

  // ---------- 5. workout screen (Workout tab / Start) ----------
  const WK = '#/workout/' + encodeURIComponent('2027-01-04:strengthA');
  await page.evaluate((x) => { location.hash = x; }, WK); await W();
  await scrollToLast('#view a.exrow'); const y2 = await sy();
  await page.click('#view a.exrow >> nth=-1'); await W();
  ok((await crumb()).includes('Day 4 workout · Mon 4 Jan') && await tabOn() === '#/workout', 'from the workout screen: Back names the workout and Workout tab stays highlighted');
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === WK && await page.isVisible('[data-act="wk-start"]'), 'Back returns to the Day 4 workout screen');
  ok(Math.abs((await sy()) - y2) <= 4, 'workout screen scroll position restored');
  await page.click('#tabs a[href="#/workout"]'); await W();
  await page.click('#view a.exrow >> nth=1'); await W();
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === '#/workout' && await page.isVisible('[data-act="wk-start"]'), 'Back returns to the Workout tab');

  // ---------- 6. recovery routine ----------
  const RT = '#/routine/' + encodeURIComponent('2027-01-05:recovery');
  await page.evaluate((x) => { location.hash = x; }, RT); await W();
  const rtTitle = (await h1()).trim();
  await page.click('#view a.exrow >> nth=2'); await W();
  ok((await crumb()).includes(rtTitle), 'routine exercise offers Back to ' + rtTitle);
  await page.click('a.backbtn'); await W(500);
  ok(await hash() === RT && (await h1()).trim() === rtTitle, 'Back returns to the recovery routine');

  // ---------- 7. assessment in progress ----------
  const asId = await page.evaluate(() => window.ENGINE.day(window.APP.S, '2027-01-01').items.find((x) => x.k === 'assess').id);
  const AS = '#/assess/' + encodeURIComponent(asId);
  await page.evaluate((x) => { location.hash = x; }, AS); await W();
  await page.click('[data-act="as-start"]'); await W();
  let g = 0; while (!(await page.isVisible('text=Warm up (about 4 minutes)')) && g++ < 4) { await page.click('[data-act="as-next"]'); await W(250); }
  ok(await page.isVisible('text=Warm up (about 4 minutes)'), 'assessment warm-up step reached');
  await page.click('#view a.exrow >> nth=0'); await W();
  ok((await crumb()).includes('Assessment · Fri 1 Jan'), 'assessment exercise offers Back to the assessment');
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === AS && await page.isVisible('text=Warm up (about 4 minutes)'), 'Back resumes the assessment at the same step');
  await page.evaluate(() => { window.APP.S.active = null; window.APP.save(); });

  // ---------- 8. library still returns to the library ----------
  await page.click('#tabs a[href="#/library"]'); await W();
  await scrollToLast('#view a.libcard'); const y3 = await sy();
  await page.click('#view a.libcard >> nth=-1'); await W();
  h = await hash();
  ok(/^#\/ex\/[a-z0-9_]+$/.test(h) && await tabOn() === '#/library' && (await crumb()).includes('Library'), 'from the library: Back to Library');
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === '#/library' && Math.abs((await sy()) - y3) <= 4, `Back returns to the library at the same spot (${y3} → ${await sy()})`);

  // ---------- 9. opened directly (reload / shared link): Back still knows the day ----------
  await page.goto(BASE + '?date=2027-01-04#/ex/knee_pushup/day%2F2027-01-04'); await W(500);
  L = await hlen();
  await page.click('.pagehead .iconbtn'); await W(500);
  ok(await hash() === DAY4 && await page.isVisible('text=Day 4 of 60'), 'after a reload, Back still goes to Day 4');
  await page.goto(BASE + '?date=2027-01-04#/ex/knee_pushup'); await W(400);
  await page.click('.pagehead .iconbtn'); await W(400);
  ok(await hash() === '#/library', 'exercise link without an origin falls back to the library');

  // ---------- 10. hostile or broken links are harmless ----------
  await page.goto(BASE + '?date=2027-01-04#/ex/knee_pushup/%22%3E%3Cimg%20id%3Dpwn%20src%3Dx%3E'); await W(400);
  ok(!(await page.$('#pwn')) && await page.getAttribute('.pagehead .iconbtn', 'href') === '#/library', 'malformed origin is ignored (no injected markup, Back → Library)');
  await page.goto(BASE + '?date=2027-01-04#/ex/not_an_exercise/day%2F2027-01-04'); await W(400);
  ok(await page.isVisible('.libcard'), 'unknown exercise falls back to the library');
  await page.goto(BASE + '?date=2027-01-04#/ex/knee_pushup/%E0%A4%A'); await W(400);
  ok((await h1()).trim().length > 0, 'malformed escape in the link does not break the app');

  // ---------- 11. embedded preview (no shared history): Back still lands on the day ----------
  if (!fs.existsSync(SINGLE)) console.log('skip  embedded preview check (set M60_SINGLE to the single-file app to run it)');
  else {
  const html = fs.readFileSync(SINGLE, 'utf8');
  const p2 = await ctx.newPage(); const errs2 = []; p2.on('pageerror', (e) => errs2.push(e.message));
  await p2.setContent('<iframe id="f" sandbox="allow-scripts" style="width:390px;height:800px;border:0"></iframe>');
  await p2.evaluate((x) => { document.getElementById('f').srcdoc = x; }, html); await p2.waitForTimeout(1500);
  const fr = p2.frames()[1];
  await fr.evaluate(() => { location.hash = '#/day/2027-01-04'; }); await p2.waitForTimeout(500);
  await fr.click('#view a.exrow >> nth=0'); await p2.waitForTimeout(400);
  const fh = await fr.evaluate(() => location.hash);
  await fr.click('.pagehead .iconbtn'); await p2.waitForTimeout(500);
  ok(fh.endsWith('/day%2F2027-01-04') && await fr.evaluate(() => location.hash) === '#/day/2027-01-04' && await fr.isVisible('text=Day 4 of 60'), 'embedded preview: Back returns to Day 4');
  ok(errs2.length === 0, 'embedded preview: no errors ' + JSON.stringify(errs2));
  }

  ok(errs.length === 0, 'no browser errors ' + JSON.stringify(errs));
  console.log(fails ? fails + ' FAILURES' : 'ALL NAVIGATION CHECKS PASSED');
  await browser.close(); process.exit(fails ? 1 : 0);
})();
