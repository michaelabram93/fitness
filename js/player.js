/* Guided players: workouts, routines, assessments, final review and Couch to 5K runs. */
(function () {
  'use strict';
  const A = window.APP, E = window.ENGINE, P = window.PROGRAM, U = window.UI, X = window.EX, Fig = window.Fig;
  const D = E.D, esc = U.esc;
  const S = () => A.S; const view = () => document.getElementById('view');
  const SC = window.SCREENS = {};
  const uid = () => Math.random().toString(36).slice(2, 10);
  const now = () => Date.now();
  // active time in seconds, never negative (clock changes) and capped at 4 hours (a session left open overnight)
  const activeSec = (a) => Math.min(4 * 3600, Math.max(0, Math.round((now() - a.startedAt - (a.pausedTotal || 0) - (a.pausedAt ? now() - a.pausedAt : 0)) / 1000)));

  // =============== step building ===============
  function stepsForWorkout(w) {
    const steps = [];
    w.warm.forEach((x, i) => steps.push({ k: 'flow', part: 'Warm-up', ex: x.ex, dose: x.dose, i: i + 1, n: w.warm.length }));
    w.circuits.forEach((c, ci) => {
      for (let r = 1; r <= c.rounds; r++) c.items.forEach((it, ii) => {
        steps.push({ k: 'set', part: c.name, ci, round: r, rounds: c.rounds, fam: it.fam, ex: it.ex, dose: it.dose, note: it.note || '' });
        const lastItem = ii === c.items.length - 1, lastRound = r === c.rounds, lastC = ci === w.circuits.length - 1;
        if (!(lastItem && lastRound && lastC)) steps.push({ k: 'rest', sec: !lastItem ? c.restEx : !lastRound ? c.restRound : P.rest.between, label: !lastItem ? 'Rest' : !lastRound ? 'Rest before round ' + (r + 1) : 'Rest before the next circuit' });
      });
    });
    w.cool.forEach((x, i) => steps.push({ k: 'flow', part: 'Cool-down', ex: x.ex, dose: x.dose, i: i + 1, n: w.cool.length }));
    return steps;
  }
  function stepsForRoutine(key) { const r = P.routines[key]; return r.items.map(([ex, dose], i) => ({ k: 'flow', part: r.name, ex, dose, i: i + 1, n: r.items.length })); }
  const stepSec = (st) => st.k === 'rest' ? st.sec : (st.k === 'set' ? 6 : 5) + E.workSec(st.ex, st.dose);
  const isTimed = (st) => st.k !== 'rest' && X[st.ex].mode === 'time';
  const timedTotal = (st) => { const ex = X[st.ex]; return ex.perSide ? st.dose * 2 + 5 : st.dose; };

  // =============== timer helpers (wall-clock based, survive background throttling) ===============
  function tStart(a, total) { a.timer = { total, endAt: now() + total * 1000, rem: null, beeps: {} }; }
  function tRemain(a) { const t = a.timer; if (!t) return 0; return t.endAt ? (t.endAt - now()) / 1000 : t.rem / 1000; }
  function tPause(a) { const t = a.timer; if (t && t.endAt) { t.rem = t.endAt - now(); t.endAt = null; } }
  function tResume(a) { const t = a.timer; if (t && !t.endAt) { t.endAt = now() + t.rem; t.rem = null; } }

  // =============== WORKOUT / ROUTINE PLAYER ===============
  SC.workout = function (itemId) {
    const s = S();
    if (!itemId) { // Workout tab: today's strength item, else the next one
      const t = A.today(); let found = null;
      for (let k = 0; k < 10 && !found; k++) { const d = D.add(t < P.start ? P.start : t, k); const it = E.day(s, d).items.find((x) => (x.k === 'strength' || x.k === 'familiar') && E.itemStatus(s, x, d, t) !== 'done'); if (it) found = it; }
      if (s.active && (s.active.kind === 'workout' || s.active.kind === 'routine')) found = { id: s.active.itemId };
      if (!found) { view().innerHTML = A.header('Workout', '') + '<section class="card"><p>No workout scheduled in the next few days.</p><a class="btn" href="#/plan">Open the plan</a></section>'; return; }
      itemId = found.id;
    }
    const a = s.active;
    if (a && (a.kind === 'workout') && a.itemId === itemId) return renderPlayer();
    const { date, it } = A.find(itemId);
    if (!it) { view().innerHTML = '<section class="card"><p>Session not found.</p></section>'; return; }
    const runToday = E.day(s, date).items.some((x) => x.k === 'run');
    const postRun = SC.postRun == null ? (runToday && E.itemStatus(s, E.day(s, date).items.find((x) => x.k === 'run'), date, A.today()) === 'done') : SC.postRun;
    const w = it.k === 'familiar' ? E.buildFamiliar(s, date) : E.buildWorkout(s, it.w, date, { postRun });
    const st = E.itemStatus(s, it, date, A.today());
    let html = A.header(w.name, (it.k === 'strength' ? w.focus + ' · ' : '') + D.nice(date), '#/day/' + date);
    if (a && a.itemId !== itemId) html += `<div class="note warn">Another session is in progress. <a href="${a.kind === 'run' ? '#/run/' : '#/workout/'}${encodeURIComponent(a.itemId)}">Resume it</a></div>`;
    if (st === 'done') html += `<div class="note ok">You’ve completed this workout. You can do it again if you wish.</div>`;
    html += `<section class="card"><div class="kpis"><div><b>${Math.round(w.estSec / 60)} min</b><span>estimated total</span></div><div><b>${w.rir}</b><span>reps in reserve</span></div><div><b>${w.circuits.map((c) => c.rounds).join(' + ')}</b><span>rounds</span></div></div>
      ${it.k === 'strength' ? `<label class="tog"><input type="checkbox" data-act="postrun" ${postRun ? 'checked' : ''}><span>I’ve just run – use the 2-minute warm-up</span></label>` : ''}
      <p class="small">Stop every set when you could still do about <b>${w.rir}</b> more good reps. Tap <b>Easy</b>, <b>Good</b> or <b>Max</b> after each set so the coach can adjust your next session.</p>
      <button class="btn big primary" data-act="wk-start" data-id="${esc(itemId)}">▶ Start workout</button></section>`;
    html += `<section class="card"><h3>${esc(P.routines[w.warmKey].name)} · ${U.mins(w.warm.reduce((x, y) => x + y.sec + 5, 0))}</h3><ul class="exl">${w.warm.map((x) => exLi(x.ex, x.dose)).join('')}</ul></section>`;
    w.circuits.forEach((c) => { html += `<section class="card"><h3>${esc(c.name)} · ${c.rounds} round${c.rounds > 1 ? 's' : ''}</h3><ul class="exl">${c.items.map((x) => exLi(x.ex, x.dose, x.note)).join('')}</ul><p class="small muted">${c.restEx} s between exercises · ${c.restRound} s between rounds</p></section>`; });
    html += `<section class="card"><h3>Cool-down</h3><ul class="exl">${w.cool.map((x) => exLi(x.ex, x.dose)).join('')}</ul></section>`;
    view().innerHTML = html;
  };
  function exLi(id, dose, note) { const e = X[id]; return `<li><a class="exrow" href="${A.exHref(id)}"><span class="thumb" data-anim="${id}" data-still></span><span><b>${esc(e.name)}</b><small>${esc(U.doseText({ ex: id, dose }))} · ${esc(e.tempo.txt)}</small>${note ? `<small class="warnt">${esc(note)}</small>` : ''}</span></a></li>`; }

  SC.routine = function (itemId, key) {
    const s = S(); let rkey = key || 'recovery'; let title = P.routines[rkey] ? P.routines[rkey].name : 'Routine';
    if (itemId && itemId !== 'free') { const f = A.find(itemId); if (f.it && f.it.k !== 'recovery') rkey = key || 'recovery'; }
    if (!P.routines[rkey]) rkey = 'recovery';
    const a = s.active;
    if (a && a.kind === 'routine' && a.itemId === itemId && a.key === rkey) return renderPlayer();
    const steps = stepsForRoutine(rkey); const tot = steps.reduce((x, st) => x + stepSec(st), 0);
    let html = A.header(P.routines[rkey].name, U.mins(tot) + ' · gentle, no strain', itemId === 'free' ? '#/nutrition' : '#/day/' + (itemId || '').slice(0, 10));
    html += `<section class="card"><p>Move slowly and breathe. Stretch to mild tension only – never pain. ${rkey === 'recovery' ? 'Add an easy 20–30 minute walk afterwards if you feel like it.' : ''}</p><button class="btn big primary" data-act="rt-start" data-id="${esc(itemId || 'free')}" data-key="${rkey}">▶ Start</button><ul class="exl">${steps.map((st) => exLi(st.ex, st.dose)).join('')}</ul></section>`;
    view().innerHTML = html;
  };

  function startSession(kind, itemId, key, steps, title, extra) {
    U.audioUnlock();
    const s = S(); s.active = Object.assign({ kind, itemId, key: key || null, date: itemId && itemId !== 'free' ? itemId.slice(0, 10) : A.today(), title, steps, i: 0, sets: [], subs: {}, startedAt: now(), pausedTotal: 0, pausedAt: null, timer: null, rir: null }, extra || {});
    const st = steps[0]; if (st && isTimed(st) && st.k === 'flow') tStart(s.active, timedTotal(st));
    A.save(); if (s.settings.keepAwake) U.keepAwake(true);
    U.cue(s, 'go', kind === 'routine' ? 'Let’s begin.' : 'Warm-up. ' + X[steps[0].ex].name);
    A.refresh();
  }

  function remainingSec(a) { let t = 0; for (let k = a.i; k < a.steps.length; k++) t += stepSec(a.steps[k]); if (a.timer && a.steps[a.i]) t = t - stepSec(a.steps[a.i]) + Math.max(0, tRemain(a)); return t; }
  function nextExStep(a, from) { for (let k = from; k < a.steps.length; k++) if (a.steps[k].k !== 'rest') return a.steps[k]; return null; }

  function renderPlayer() {
    const s = S(), a = s.active; if (!a) { A.route(); return; }
    if (a.i >= a.steps.length) return renderFinish();
    const st = a.steps[a.i]; const pct = Math.round(100 * a.i / a.steps.length);
    let html = `<div class="player"><div class="pl-top"><button class="iconbtn" data-act="pl-exit" aria-label="Exit">✕</button><div class="pl-prog"><div class="bar"><i style="width:${pct}%"></i></div><small>Step ${a.i + 1} of ${a.steps.length} · <span id="pl-left">~${U.mins(remainingSec(a))}</span> left</small></div><button class="iconbtn" data-act="pl-pause" aria-label="${a.pausedAt ? 'Resume' : 'Pause'}">${a.pausedAt ? U.icon.play : U.icon.pause}</button></div>`;
    if (a.pausedAt) html += `<div class="note warn">Paused – tap ▶ to continue.</div>`;
    if (st.k === 'rest') {
      const nx = nextExStep(a, a.i + 1);
      html += `<section class="pl-rest"><div class="pl-part">${esc(st.label)}</div><div class="bigtimer" id="tmr">${U.mmss(a.timer ? tRemain(a) : st.sec)}</div><div class="row center"><button class="btn" data-act="pl-add15">+15 s</button><button class="btn primary" data-act="pl-skiprest">Skip rest ›</button></div>${nx ? `<div class="pl-next"><span class="thumb" data-anim="${nx.ex}" data-still></span><div><small>Next up</small><b>${esc(X[nx.ex].name)}</b><small>${esc(U.doseText(nx))}${nx.round ? ' · round ' + nx.round + ' of ' + nx.rounds : ''}</small></div></div>` : ''}<p class="small muted center">Breathe, shake out, sip water.</p></section>`;
    } else {
      const ex = X[st.ex]; const timed = isTimed(st); const nx = nextExStep(a, a.i + 1);
      html += `<section class="pl-ex"><div class="pl-part">${esc(st.part)}${st.k === 'set' ? ' · Round ' + st.round + ' of ' + st.rounds : ' · ' + st.i + ' of ' + st.n}</div>
        <div class="anim pl-anim" data-anim="${st.ex}"></div>
        <h2 class="pl-name">${esc(ex.name)}</h2><div class="pl-target">${esc(U.doseText(st))}${ex.mode !== 'time' ? ' · ' + esc(ex.tempo.txt) : ''}</div>
        <div class="chips small">${ex.muscles.p.map((m) => `<span class="chip prim">${esc(window.MUSCLES[m])}</span>`).join('')}${ex.muscles.s.slice(0, 2).map((m) => `<span class="chip">${esc(window.MUSCLES[m])}</span>`).join('')}</div>
        ${st.note ? `<p class="warnt small">${esc(st.note)}</p>` : ''}
        <details class="howto"><summary>How to do it · breathing · mistakes</summary><ol>${ex.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p><b>Breathing:</b> ${esc(ex.breathe)}</p><p><b>Avoid:</b> ${esc(ex.mistakes.join('; '))}</p><div class="ill-panels">${Fig.panels(ex)}</div><a class="small" href="#/ex/${ex.id}" data-act="noop">Full exercise page</a></details>`;
      if (timed) {
        const total = timedTotal(st); const running = a.timer && (a.timer.endAt || a.timer.rem != null);
        html += `<div class="bigtimer ${running ? '' : 'idle'}" id="tmr">${U.mmss(running ? tRemain(a) : total)}</div>${ex.perSide ? '<p class="small center muted">Switch sides when you hear the cue (5 s to swap).</p>' : ''}`;
        if (st.k === 'set') html += `<div class="row center">${running ? '' : `<button class="btn big primary" data-act="pl-starttimer">▶ Start ${U.dur(total)}</button>`}</div><label class="center small">Seconds achieved <span class="stepper"><button data-act="pl-dec" aria-label="Less">−</button><input id="val" type="number" inputmode="numeric" value="${a.val != null ? a.val : st.dose}"><button data-act="pl-inc" aria-label="More">+</button></span></label>`;
        else html += `<div class="row center">${running ? '' : `<button class="btn primary" data-act="pl-starttimer">▶ Start</button>`}<button class="btn" data-act="pl-done">Next ›</button></div>`;
      } else if (st.k === 'set') {
        html += `<div class="center"><span class="stepper big"><button data-act="pl-dec" aria-label="Fewer reps">−</button><input id="val" type="number" inputmode="numeric" value="${a.val != null ? a.val : st.dose}" aria-label="Reps completed"><button data-act="pl-inc" aria-label="More reps">+</button></span><div class="small muted">reps completed${ex.perSide ? ' (each side)' : ''}</div></div>`;
      }
      if (st.k === 'set') {
        html += `<div class="rir"><span class="small">How hard was that set?</span><div class="seg">${[['easy', 'Easy', '3+ left'], ['good', 'Good', '1–2 left'], ['max', 'Max', '0 left']].map(([k, l, d]) => `<button class="${(a.rir || 'good') === k ? 'on' : ''}" data-act="pl-rir" data-v="${k}">${l}<small>${d}</small></button>`).join('')}</div></div>
        <button class="btn big primary" data-act="pl-done">✓ Done</button>
        <div class="row center wrap"><button class="btn small" data-act="pl-sub" data-dir="easier">Easier</button><button class="btn small" data-act="pl-sub" data-dir="harder">Harder</button><button class="btn small" data-act="pl-skip">Skip</button><button class="btn small" data-act="pl-pain">Pain?</button>${a.i > 0 ? '<button class="btn small" data-act="pl-back">‹ Back</button>' : ''}</div>`;
      } else if (!timed) html += `<button class="btn big primary" data-act="pl-done">✓ Done – next</button><div class="row center"><button class="btn small" data-act="pl-skip">Skip</button>${a.i > 0 ? '<button class="btn small" data-act="pl-back">‹ Back</button>' : ''}</div>`;
      if (nx) html += `<div class="pl-next small"><span>Next: <b>${esc(X[nx.ex].name)}</b> – ${esc(U.doseText(nx))}</span></div>`;
      html += '</section>';
    }
    html += '</div>';
    view().innerHTML = html;
    document.body.classList.add('playing');
    A.mountAnims(view());
    startTick();
  }
  SC.renderPlayer = renderPlayer;

  function startTick() {
    A.ticks.forEach((t) => clearInterval(t)); A.ticks = [];
    A.ticks.push(setInterval(tick, 200));
  }
  function tick() {
    const s = S(), a = s.active; if (!a || a.kind === 'run' || a.kind === 'assess') return;
    const left = document.getElementById('pl-left'); if (left) left.textContent = '~' + U.mins(remainingSec(a));
    if (!a.timer || a.pausedAt) return;
    const r = tRemain(a); const el = document.getElementById('tmr'); if (el) el.textContent = U.mmss(Math.ceil(r));
    const st = a.steps[a.i];
    const half = st && st.k !== 'rest' && X[st.ex].perSide ? (a.timer.total + 5) / 2 : null;
    if (half && r <= half && !a.timer.beeps.side) { a.timer.beeps.side = 1; U.cue(s, 'rest', 'Switch sides'); }
    [3, 2, 1].forEach((n) => { if (r <= n && r > n - 1 && !a.timer.beeps[n]) { a.timer.beeps[n] = 1; U.cue(s, 'tick', null, 60); } });
    if (r <= 0) timerDone();
  }
  function timerDone() {
    const s = S(), a = s.active; const st = a.steps[a.i]; a.timer = null;
    if (st.k === 'rest') { advance(); const nx = a.steps[a.i]; if (nx) U.cue(s, 'go', nx.k === 'rest' ? '' : X[nx.ex].name + (nx.k === 'set' ? ', ' + U.doseText(nx) : '')); return; }
    if (st.k === 'set') { a.val = st.dose; logSet('good'); U.cue(s, 'rest', 'Time. Rest.'); return; }
    U.cue(s, 'tick', null); advance();
  }
  function advance() {
    const s = S(), a = s.active; a.i++; a.val = null; a.rir = null;
    const st = a.steps[a.i];
    if (st && st.k === 'rest' && s.settings.autoRest !== false) tStart(a, st.sec);
    else if (st && st.k === 'flow' && isTimed(st)) tStart(a, timedTotal(st));
    if (!st) U.cue(s, 'done', a.kind === 'routine' ? 'All done. Nice work.' : 'Workout complete. Brilliant work!');
    A.save(); renderPlayer();
  }
  function logSet(rir) {
    const s = S(), a = s.active; const st = a.steps[a.i]; const inp = document.getElementById('val');
    const actual = inp ? Math.max(0, +inp.value || 0) : (a.val != null ? a.val : st.dose);
    a.sets.push({ fam: st.fam, ex: st.ex, round: st.round, target: st.dose, actual, rir: rir || a.rir || 'good', mode: X[st.ex].mode, sub: !!a.subs[st.fam] });
    advance();
  }
  function substitute(fam, newEx, forever) {
    const s = S(), a = s.active; const wi = E.trainingWeekIndex(s, a.date);
    for (let k = a.i; k < a.steps.length; k++) { const st = a.steps[k]; if (st.k === 'set' && st.fam === fam) { st.ex = newEx; st.dose = E.doseFor(s, fam, newEx, wi, { date: a.date }); st.note = ''; } }
    a.subs[fam] = newEx; a.timer = null; a.val = null;
    if (forever) { const F = P.families[fam]; const li = F.ladder.indexOf(newEx); if (li >= 0) { s.levels = s.levels || {}; s.levels[fam] = li; } }
    A.save(); U.closeSheet(); U.toast('Switched to ' + X[newEx].name + (forever ? ' from now on' : ' for this workout')); renderPlayer();
  }
  function renderFinish() {
    const s = S(), a = s.active; const mins = Math.round(activeSec(a) / 60);
    let html = `<div class="player"><section class="card center"><h1>🎉 ${a.kind === 'routine' ? 'Routine complete' : 'Workout complete'}</h1><p>${mins} minute${mins === 1 ? '' : 's'} · ${a.sets.filter((x) => !x.skipped).length} sets logged</p></section>`;
    if (a.kind === 'routine') html += `<button class="btn big primary" data-act="rt-save">Save & finish</button>`;
    else html += `<form class="card" data-form="wk-finish"><h2>How did it go?</h2>
      <label>Overall effort (RPE) <select name="rpe">${[[3, '3 · easy'], [4, '4'], [5, '5 · moderate'], [6, '6'], [7, '7 · hard but controlled'], [8, '8 · very hard'], [9, '9 · near max'], [10, '10 · maximal']].map(([v, l]) => `<option value="${v}" ${v === 6 ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label>Felt <select name="feel"><option value="right">Just right</option><option value="easy">Too easy</option><option value="hard">Too hard</option></select></label>
      <label>Muscle soreness now (0–10) <input name="soreness" type="number" min="0" max="10" value="2"></label>
      <label>Any sharp pain? <select name="painArea"><option value="">No</option><option value="knee">Knee</option><option value="ankle">Ankle / foot</option><option value="calf">Calf / Achilles</option><option value="hip">Hip</option><option value="back">Lower back</option><option value="shoulder">Shoulder</option><option value="elbow">Elbow</option><option value="wrist">Wrist / hand</option></select></label>
      <label>Notes <input name="notes" placeholder="optional"></label><button class="btn big primary" type="submit">Save workout</button></form>`;
    html += '</div>'; view().innerHTML = html; A.ticks.forEach((t) => clearInterval(t)); A.ticks = [];
  }
  function saveWorkout(status, fd) {
    const s = S(), a = s.active; const { it } = a.itemId && a.itemId !== 'free' ? A.find(a.itemId) : { it: null };
    const log = { id: uid(), itemId: a.itemId, date: a.date, type: it ? it.k : 'strength', w: it ? it.w : null, status, startedAt: new Date(a.startedAt).toISOString(), finishedAt: new Date().toISOString(), durationSec: activeSec(a), sets: a.sets, rpe: fd && +fd.rpe, feel: fd && fd.feel, soreness: fd && fd.soreness !== '' ? +fd.soreness : null, notes: (fd && fd.notes) || '', pain: fd && fd.painArea ? { area: fd.painArea, ex: a.painEx || null } : (a.painArea ? { area: a.painArea, ex: a.painEx } : null) };
    s.workouts = (s.workouts || []).concat([log]);
    if (log.soreness != null) { s.checkins = (s.checkins || []).filter((c) => c.date !== log.date || c.energy); const c = (s.checkins || []).find((x) => x.date === log.date); if (c) c.soreness = log.soreness; else s.checkins.push({ date: log.date, soreness: log.soreness }); }
    const before = Object.assign({}, s.achievements || {});
    const sug = E.suggestAfterWorkout(s, log); s.suggestions = (s.suggestions || []).concat(sug);
    E.achievements(s, A.today()); const newA = P.achievements.filter((x) => s.achievements[x.id] && !before[x.id]);
    s.active = null; A.save(); U.keepAwake(false);
    summary(log, sug, newA);
  }
  function summary(log, sug, newA) {
    let html = `<section class="card center"><h1>✅ Saved</h1><p>${esc(log.type === 'familiar' ? 'Technique practice' : 'Workout ' + (log.w || ''))} · ${Math.round(log.durationSec / 60)} min</p></section>`;
    if (newA.length) html += `<section class="card"><h2>New achievements</h2><div class="badges">${newA.map((x) => `<div class="bdg on"><span>${x.icon}</span><b>${esc(x.name)}</b></div>`).join('')}</div></section>`;
    if (sug.length) html += A.suggestionCards();
    html += `<a class="btn big primary" href="#/home">Back to Home</a>`;
    view().innerHTML = html; document.body.classList.remove('playing');
  }

  // =============== ASSESSMENT ===============
  SC.assess = function (itemId) {
    const s = S(); const { date, it } = A.find(itemId || ''); if (!it) { view().innerHTML = '<section class="card">Assessment not found.</section>'; return; }
    let a = s.active; if (!a || a.kind !== 'assess' || a.itemId !== itemId) { a = null; }
    const part = it.part; const tests = P.tests.filter((t) => (!t.finalOnly || part === 'final') && (!t.bar || s.settings.useBar !== false));
    const step = a ? a.step : -1; const vals = a ? a.values : {};
    const title = A.itemTitle(it, date);
    let html = A.header(title, D.long(date), '#/day/' + date);
    if (step < 0) {
      html += `<section class="card"><p>This takes about 30 minutes. Every test is <b>controlled and submaximal</b>: stop when your form breaks or you feel only 1–2 good reps (or seconds) are left. Use exactly the same method each time so the comparisons are fair.</p>${part === 'initial' ? `<p>${s.profile.screening ? '✓ Health check completed.' : '⚠️ Please complete the <a href="#/guide/screening">7-question health check</a> first.'}</p>` : ''}<label class="tog"><input type="checkbox" id="barok"><span>I have checked my pull-up bar is secure (<a href="#/guide/bar">how</a>)</span></label><p class="small muted">Best done 1–3 hours after a light meal, at a similar time of day each time.</p><button class="btn big primary" data-act="as-start" data-id="${esc(itemId)}">Begin</button></section>`;
      view().innerHTML = html; return;
    }
    const pages = ['body', 'warm'].concat(tests.map((t) => t.key), ['wrap']);
    const pg = pages[step];
    html += `<div class="bar"><i style="width:${Math.round(100 * step / pages.length)}%"></i></div>`;
    if (pg === 'body') {
      const m = (s.measurements || []).filter((x) => x.date === date).slice(-1)[0] || {};
      html += `<section class="card"><h2>Body measurements</h2><p class="small">Ideally first thing in the morning. Already measured today? Just tap Continue.</p><div class="grid2">${S().profile.heightCm ? '' : '<label>Height (cm) <input id="a_height" type="number" step="0.1" inputmode="decimal" placeholder="1 in = 2.54 cm"></label>'}<label>Weight (${U.esc(S().settings.units.weight === 'st' ? 'lb' : S().settings.units.weight)}) <input id="a_weight" type="number" step="0.1" inputmode="decimal" value="${m.weightKg ? (S().settings.units.weight === 'kg' ? m.weightKg : (m.weightKg * 2.20462).toFixed(1)) : ''}"></label><label>Waist (${S().settings.units.length}) <input id="a_waist" type="number" step="0.1" inputmode="decimal" value="${m.waistCm ? (S().settings.units.length === 'cm' ? m.waistCm : (m.waistCm / 2.54).toFixed(1)) : ''}"></label><label>Chest (optional) <input id="a_chest" type="number" step="0.1"></label><label>Upper arm (optional) <input id="a_arm" type="number" step="0.1"></label><label>Thigh (optional) <input id="a_thigh" type="number" step="0.1"></label><label>Resting HR (optional) <input id="a_hr" type="number"></label></div><p class="small muted">${esc(P.bodyFields[1].how)}</p><button class="btn big primary" data-act="as-next">Continue</button></section>`;
    } else if (pg === 'warm') {
      html += `<section class="card"><h2>Warm up (about 4 minutes)</h2><ul class="exl">${P.routines.wu_strength.items.map(([x, d]) => exLi(x, d)).join('')}</ul><div class="bigtimer idle" id="atmr">4:00</div><div class="row center"><button class="btn" data-act="as-timer" data-sec="240">Start 4-min timer</button><button class="btn primary" data-act="as-next">I’m warmed up ›</button></div></section>`;
    } else if (pg === 'wrap') {
      html += `<section class="card"><h2>Finally</h2><label>How fit do you feel overall today? (1–10) <input id="a_fit" type="number" min="1" max="10" value="${vals.fitness || 5}"></label><label>Notes <input id="a_notes" value="${esc(vals.notes || '')}" placeholder="optional"></label><button class="btn big primary" data-act="as-save">Save assessment</button></section>`;
    } else {
      const t = P.tests.find((x) => x.key === pg); const ex = X[t.ex]; const timed = t.unit === 's';
      html += `<section class="card"><div class="pl-part">Test ${step - 1} of ${tests.length}</div><h2>${esc(t.name)}</h2><div class="anim pl-anim" data-anim="${t.ex}"></div><p>${esc(t.how)}</p>${timed ? `<div class="bigtimer idle" id="atmr">0:00</div><div class="row center"><button class="btn primary" data-act="as-watch">Start stopwatch</button><button class="btn" data-act="as-stop">Stop</button></div>` : ''}
        <label>Result (${t.unit === 's' ? 'seconds' : 'reps'}) <span class="stepper"><button data-act="as-dec">−</button><input id="a_val" type="number" inputmode="numeric" value="${vals[t.key] != null ? vals[t.key] : ''}"><button data-act="as-inc">+</button></span></label>
        ${t.alt ? `<label class="tog"><input type="checkbox" id="a_alt" ${vals[t.key + 'Alt'] ? 'checked' : ''}><span>I used the easier version (${t.alt === 'knees' ? 'on knees' : 'supported'})</span></label>` : ''}
        <div class="row center wrap"><button class="btn" data-act="as-timer" data-sec="120">Rest 2 min</button><button class="btn" data-act="as-skip">Skip this test</button><button class="btn big primary" data-act="as-next">Next ›</button></div><p class="small muted">Stop at form breakdown – never to exhaustion or pain.</p></section>`;
    }
    view().innerHTML = html; A.mountAnims(view());
  };
  function asCollect() {
    const s = S(), a = s.active; const pages = asPages(); const pg = pages[a.step];
    if (pg === 'body') { const v = (id) => { const el = document.getElementById(id); return el && el.value !== '' ? +el.value : null; }; const m = { id: uid(), date: a.date }; const hcm = v('a_height'); if (hcm && hcm > 100 && hcm < 250) s.profile.heightCm = hcm; const w = v('a_weight'); if (w) m.weightKg = Math.round(U.toKg(w, s.settings.units.weight === 'st' ? 'lb' : s.settings.units.weight) * 100) / 100; const L = s.settings.units.length; [['a_waist', 'waistCm'], ['a_chest', 'chestCm'], ['a_arm', 'armCm'], ['a_thigh', 'thighCm']].forEach(([i, k]) => { const x = v(i); if (x) m[k] = Math.round(U.toCm(x, L) * 10) / 10; }); const hr = v('a_hr'); if (hr) m.restHr = hr; if (Object.keys(m).length > 2) { s.measurements = (s.measurements || []).filter((x) => !(x.date === a.date && x.fromAssess)); m.fromAssess = true; s.measurements.push(m); } }
    else if (pg === 'wrap') { a.values.fitness = +document.getElementById('a_fit').value || null; a.values.notes = document.getElementById('a_notes').value; }
    else if (pg !== 'warm') { const el = document.getElementById('a_val'); if (el && el.value !== '') a.values[pg] = +el.value; const alt = document.getElementById('a_alt'); if (alt) a.values[pg + 'Alt'] = alt.checked; }
  }
  function asPages() { const s = S(), a = s.active; const tests = P.tests.filter((t) => (!t.finalOnly || a.part === 'final') && (!t.bar || s.settings.useBar !== false)); return ['body', 'warm'].concat(tests.map((t) => t.key), ['wrap']); }
  function asSave() {
    const s = S(), a = s.active; const v = a.values;
    const test = { id: uid(), itemId: a.itemId, date: a.date, kind: a.part, pushups: v.pushups, pushupsKnees: !!v.pushupsAlt, squats: v.squats, plank: v.plank, sideL: v.sideL, sideR: v.sideR, sideKnees: !!(v.sideLAlt || v.sideRAlt), hang: v.hang, hangSupported: !!v.hangAlt, scap: v.scap, pullups: v.pullups, fitness: v.fitness, notes: v.notes };
    s.tests = (s.tests || []).concat([test]);
    let extra = '';
    if (a.part === 'initial') {
      const L = E.levelsFromTest(test, s.settings.useBar); s.startLevels = Object.assign({}, s.startLevels || {}, L); Object.keys(L).forEach((f) => { if (s.levels) delete s.levels[f]; });
      extra = `<section class="card"><h2>Your starting levels</h2><p class="small">Set from your results – adjust any time in Settings.</p><ul>${Object.keys(P.families).map((f) => `<li>${esc(P.families[f].name)}: <b>${esc(X[P.families[f].ladder[E.currentLevel(s, f)]].name)}</b></li>`).join('')}</ul></section>`;
    }
    E.achievements(s, A.today()); s.active = null; A.save(); U.keepAwake(false);
    view().innerHTML = `<section class="card center"><h1>✅ Assessment saved</h1><p>Great baseline. These numbers make your before-and-after comparison meaningful.</p></section>${extra}<a class="btn big primary" href="#/home">Back to Home</a> <a class="btn" href="#/progress/overview">See progress</a>`;
  }
  let asWatch = null;
  function asTimer(sec, countUp) {
    if (asWatch) clearInterval(asWatch); const t0 = now(); const el = () => document.getElementById('atmr'); U.audioUnlock();
    let warned = {};
    asWatch = setInterval(() => { const e = (now() - t0) / 1000; const x = el(); if (!x) { clearInterval(asWatch); return; } x.classList.remove('idle');
      if (countUp) { x.textContent = U.mmss(e); const inp = document.getElementById('a_val'); if (inp) inp.value = Math.floor(e); }
      else { const r = sec - e; x.textContent = U.mmss(Math.ceil(r)); [3, 2, 1].forEach((n) => { if (r <= n && !warned[n]) { warned[n] = 1; U.cue(S(), 'tick'); } }); if (r <= 0) { clearInterval(asWatch); U.cue(S(), 'go', 'Time'); } } }, 200);
    A.ticks.push(asWatch);
  }

  // =============== FINAL REVIEW (Day 60) ===============
  SC.final = function (itemId) {
    const s = S(); const { date } = A.find(itemId || ''); const runIt = E.day(s, date).items.find((x) => x.k === 'run');
    const runSt = runIt ? E.itemStatus(s, runIt, date, A.today()) : '';
    let html = A.header('Final review', D.long(date), '#/day/' + date);
    html += `<section class="card"><h2>1. Morning measurements</h2><p>Weigh in and measure your waist (same method as before).</p><a class="btn" href="#/progress/body">Log measurements</a></section>
      <section class="card"><h2>2. Final run</h2><p>${runIt ? 'Status: ' + (runSt === 'done' ? '✓ completed' : 'not yet done') : ''}</p>${runIt ? `<a class="btn" href="#/run/${encodeURIComponent(runIt.id)}">Go to today’s run</a>` : ''}</section>
      <form class="card" data-form="final" data-id="${esc(itemId)}"><h2>3. Your review</h2><label>Compared with 1 January, how fit do you feel now? (1–10) <input name="rating" type="number" min="1" max="10" value="7"></label><label>What are you proudest of? <input name="notes"></label><label>Focus for the next 8 weeks <input name="next" placeholder="e.g. first pull-up, 5 km parkrun"></label><button class="btn big primary" type="submit">Complete the 60 days</button></form>`;
    view().innerHTML = html;
  };

  // =============== RUN PLAYER ===============
  const LOWER = ['knee', 'ankle', 'calf', 'hip'];
  let audioEl = null;
  SC.run = function (itemId) {
    const s = S(), t = A.today();
    if (s.active && s.active.kind === 'run' && (!itemId || s.active.itemId === itemId)) return renderRun();
    if (!itemId) {
      let found = null, fdate = null;
      for (let k = 0; k < 10 && !found; k++) { const d = D.add(t < P.start ? P.start : t, k); const it = E.day(s, d).items.find((x) => x.k === 'run' && E.itemStatus(s, x, d, t) !== 'done' && E.itemStatus(s, x, d, t) !== 'skipped'); if (it) { found = it; fdate = d; } }
      if (!found) { view().innerHTML = A.header('Running', '') + '<section class="card"><p>No run scheduled in the next few days.</p></section>'; return; }
      itemId = found.id;
    }
    const { date, it } = A.find(itemId); if (!it) { view().innerHTML = '<section class="card">Run not found.</section>'; return; }
    const r = A.runInfo(it, date); const sess = r.sess; const lim = E.activeLimits(s, t).filter((x) => LOWER.includes(x.area));
    const st = E.itemStatus(s, it, date, t);
    const sun = E.sunTimes(date); const tf = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });
    let html = A.header(sess.title, (date === t ? 'Today' : D.nice(date)) + ' · ' + U.mins(E.runTotalSec(sess)) + ' · ' + sess.src, '#/day/' + date);
    if (date !== t && date > t) html += `<div class="note">This run is scheduled for ${esc(D.long(date))}. ${canRunToday(it) ? '<button class="btn small" data-act="run-today" data-id="' + esc(itemId) + '">Do it today instead</button>' : 'Keep a rest day between runs – it isn’t safe to bring it forward.'}</div>`;
    if (r.logged) html += `<div class="note ok">Logged: ${esc(r.logged.completed === 'yes' ? 'completed' : 'partly completed')}${r.logged.distanceKm ? ' · ' + r.logged.distanceKm + ' km' : ''}. You can run it again if you wish.</div>`;
    if (lim.length) html += `<div class="note warn">You have a ${esc(lim.map((l) => l.area).join(', '))} limitation recorded – the indoor low-impact version is selected. Run only if it’s pain-free.</div>`;
    html += `<section class="card"><p>${esc(sess.note)}</p>${A.timelineBar(sess)}<table class="tbl small"><tr><td>Warm-up walk</td><td>5:00</td></tr>${sess.segs.map((x) => `<tr class="${x.t}"><td>${x.t === 'run' ? 'Run' : 'Walk'}</td><td>${U.mmss(x.s)}</td></tr>`).join('')}<tr><td>Cool-down walk</td><td>5:00</td></tr></table>
      <p class="small">☀️ Daylight in Belfast ${date === t ? 'today' : 'on ' + esc(D.nice(date))}: about <b>${tf(sun.rise)}–${tf(sun.set)}</b>. Wear bright or reflective clothing after dark.</p></section>
      <section class="card"><h3>Options</h3><div class="seg"><button class="${!lim.length ? 'on' : ''}" data-act="run-mode" data-v="run">Outdoor run</button><button class="${lim.length ? 'on' : ''}" data-act="run-mode" data-v="lowimpact">Indoor low-impact</button></div>
      <form data-form="alerts" class="togs">${['voice', 'beeps', 'vibrate', 'keepAwake', 'lockAudio'].map((k) => `<label class="tog"><input type="checkbox" name="${k}" ${s.settings[k] ? 'checked' : ''}><span>${{ voice: 'Spoken cues', beeps: 'Beeps', vibrate: 'Vibration (Android)', keepAwake: 'Keep screen awake', lockAudio: 'Lock-screen audio guide' }[k]}${k === 'lockAudio' ? '<small>Plays the whole run as one audio track so beeps continue with the screen locked. May pause your music app.</small>' : ''}</span></label>`).join('')}</form>
      <div class="row wrap"><a class="btn small" href="#/routine/free/wu_run">2-min pre-run warm-up</a><a class="btn small" href="#/guide/winter">Winter running tips</a></div></section>
      <button class="btn big primary" data-act="run-start" data-id="${esc(itemId)}" data-mode="${lim.length ? 'lowimpact' : 'run'}">▶ Start ${lim.length ? 'session' : 'run'}</button>
      ${st !== 'done' ? `<div class="row center wrap"><button class="btn small" data-act="quickdone" data-id="${esc(itemId)}">Log a run done without the timer</button><button class="btn small" data-act="skip" data-id="${esc(itemId)}">Skip this run</button></div>` : ''}`;
    view().innerHTML = html;
    SC.runMode = lim.length ? 'lowimpact' : 'run';
  };
  function canRunToday(it) { const s = S(), t = A.today(); const has = (d) => E.day(s, d).items.some((x) => x.k === 'run' && x.id !== it.id); return !has(t) && !has(D.add(t, -1)) && !has(D.add(t, 1)) && E.dayNum(t) >= 1; }
  function runSegs(sess) { return [{ t: 'warm', s: sess.warm }].concat(sess.segs.map((x) => ({ t: x.t, s: x.s })), [{ t: 'cool', s: sess.cool }]); }
  function startRun(itemId, mode) {
    const s = S(); const { date, it } = A.find(itemId); const r = A.runInfo(it, date); const sess = r.sess;
    U.audioUnlock();
    const a = s.active = { kind: 'run', itemId, date, idx: r.idx, code: sess.code, title: sess.title, mode: mode || 'run', segs: runSegs(sess), startedAt: now(), pausedTotal: 0, pausedAt: null, last: -1, half: false, beeps: {}, ended: false, allowExtend: !!(sess.allowExtend || it.finalRun), offerShown: false, audio: !!s.settings.lockAudio };
    if (a.audio) { try { setupAudio(a); } catch (e) { a.audio = false; } }
    if (s.settings.keepAwake) U.keepAwake(true);
    try { if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new window.MediaMetadata({ title: sess.title, artist: 'Michael’s 60-Day Fitness Challenge' }); navigator.mediaSession.setActionHandler('pause', () => runPause(true)); navigator.mediaSession.setActionHandler('play', () => runPause(false)); } } catch (e) { /* ignore */ }
    A.save(); renderRun();
  }
  function totalOf(a) { return a.segs.reduce((x, y) => x + (y.s === Infinity ? 0 : y.s), 0); }
  function setupAudio(a) {
    const tl = []; let t = 0; a.segs.forEach((sg, i) => { if (i > 0) { [3, 2, 1].forEach((n) => tl.push({ t: t - n, kind: 'tick' })); } tl.push({ t, kind: sg.t === 'run' ? 'run' : sg.t === 'walk' ? 'walk' : sg.t === 'cool' ? 'done' : 'go' }); t += sg.s; });
    tl.push({ t: Math.round(totalOf(a) / 2), kind: 'half' }); tl.push({ t: t - 0.5, kind: 'done' });
    if (!audioEl) { audioEl = document.createElement('audio'); audioEl.setAttribute('playsinline', ''); audioEl.preload = 'auto'; document.body.appendChild(audioEl); }
    audioEl.src = U.buildRunAudio(tl, totalOf(a)); audioEl.currentTime = 0; const p = audioEl.play(); if (p && p.catch) p.catch(() => { a.audio = false; U.toast('Lock-screen audio not allowed here – using on-screen timer'); });
  }
  function elapsed(a) {
    if (a.audio && audioEl && !audioEl.ended && audioEl.src) return audioEl.currentTime + (a.audioOffset || 0);
    const pausedNow = a.pausedAt ? now() - a.pausedAt : 0; return (now() - a.startedAt - a.pausedTotal - pausedNow) / 1000 + (a.skip || 0);
  }
  function segAt(a, e) { let t = 0; for (let i = 0; i < a.segs.length; i++) { const sg = a.segs[i]; if (e < t + sg.s) return { i, start: t, left: t + sg.s - e, sg }; t += sg.s; } return { i: a.segs.length, start: t, left: 0, sg: null }; }
  const SEGNAME = (a, sg) => { const low = a.mode === 'lowimpact'; return ({ warm: 'Warm-up walk', run: low ? 'March briskly' : 'Run', walk: low ? 'Easy march' : 'Walk', cool: 'Cool-down walk', ext: low ? 'Keep marching' : 'Keep running' })[sg.t]; };
  function runCount(a, i) { const runs = a.segs.map((x, k) => [x, k]).filter(([x]) => x.t === 'run'); const k = runs.findIndex(([, idx]) => idx === i); return k >= 0 ? (k + 1) + ' of ' + runs.length : ''; }
  function renderRun() {
    const s = S(), a = s.active; const e = elapsed(a); const cur = segAt(a, e);
    if (cur.i >= a.segs.length && !a.ended) { a.ended = true; A.save(); U.cue(s, 'done', 'Session complete. Great work!'); }
    if (a.ended) return runFinish();
    const sg = cur.sg; const tot = totalOf(a); const nxt = a.segs[cur.i + 1];
    let html = `<div class="player run"><div class="pl-top"><button class="iconbtn" data-act="run-end" aria-label="End">✕</button><div class="pl-prog"><b>${esc(a.title)}</b><small id="r-tot">${U.mmss(e)} elapsed · ${sg.s === Infinity ? 'open' : U.mmss(Math.max(0, tot - e)) + ' left'}</small></div><button class="iconbtn" data-act="run-pause" aria-label="${a.pausedAt ? 'Resume' : 'Pause'}">${a.pausedAt ? U.icon.play : U.icon.pause}</button></div>
      <section class="runphase ph-${sg.t}" id="r-phase"><div class="rp-name" id="r-name">${esc(SEGNAME(a, sg))}</div><div class="rp-time" id="r-left">${sg.s === Infinity ? U.mmss(e - cur.start) : U.mmss(Math.ceil(cur.left))}</div><div class="rp-sub" id="r-sub">${sg.t === 'run' ? 'Run ' + runCount(a, cur.i) : nxt ? 'Next: ' + esc(SEGNAME(a, nxt)) + (nxt.s !== Infinity ? ' ' + U.mmss(nxt.s) : '') : ''}</div><div class="mover" id="r-fig"></div></section>
      <div class="tl live" aria-hidden="true">${a.segs.map((x) => `<i class="tl-${x.t}" style="flex:${x.s === Infinity ? 300 : x.s}"></i>`).join('')}<b id="r-mark" style="left:${Math.min(100, 100 * e / Math.max(1, tot)).toFixed(1)}%"></b></div>
      ${a.pausedAt ? '<div class="note warn center">Paused</div>' : ''}
      ${sg.t === 'ext' ? `<button class="btn big primary" data-act="run-stopext">Stop running – start cool-down</button>` : ''}
      ${a.allowExtend && sg.t === 'cool' && !a.extUsed && (e - cur.start) < 120 ? `<div class="note"><b>Feeling strong?</b> Only if the run felt comfortable (effort 6/10 or less) and pain-free: <button class="btn small primary" data-act="run-extend">Keep going towards 5 km</button></div>` : ''}
      <div class="row center wrap"><button class="btn" data-act="run-skip">Skip interval ›</button><button class="btn" data-act="run-end">End session</button></div>
      <p class="small muted center">${a.audio ? 'Lock-screen audio guide is on: beeps continue if the screen locks (3 rising beeps = run, 2 falling = walk).' : 'Keep this screen open for spoken cues. Timers stay accurate even if the phone locks.'}</p></div>`;
    view().innerHTML = html;
    document.body.classList.add('playing');
    const fig = document.getElementById('r-fig'); if (fig) { const m = Fig.mover(fig, a.pausedAt ? 'still' : (sg.t === 'run' || sg.t === 'ext') ? 'run' : 'walk'); A.anims.push(m); SC.mover = m; }
    A.ticks.forEach((t) => clearInterval(t)); A.ticks = [setInterval(runTick, 250)];
    if (a.last !== cur.i) announce(a, cur);
  }
  function announce(a, cur) {
    const s = S(); const sg = cur.sg; if (!sg) return; const prev = a.last; a.last = cur.i; A.save();
    if (a.audio) return; // the audio track carries the cues
    const low = a.mode === 'lowimpact';
    const durTxt = (sec) => sec >= 60 ? (sec % 60 ? Math.floor(sec / 60) + ' minutes ' + (sec % 60) + ' seconds' : (sec / 60) + (sec === 60 ? ' minute' : ' minutes')) : sec + ' seconds';
    const runs = a.segs.filter((x) => x.t === 'run').length; const isLast = sg.t === 'run' && a.segs.slice(cur.i + 1).every((x) => x.t !== 'run');
    const txt = { warm: 'Warm-up. Brisk walk for 5 minutes.', run: (low ? 'March briskly for ' : 'Run for ') + durTxt(sg.s) + (isLast && runs > 1 ? '. Last one!' : '.'), walk: (low ? 'Easy march for ' : 'Walk for ') + durTxt(sg.s) + '.', cool: 'Cool-down walk for 5 minutes. Brilliant work.', ext: 'Keep going at an easy pace. Tap stop when you reach 5 kilometres.' }[sg.t];
    if (prev === -1 && sg.t !== 'warm') { U.cue(s, sg.t === 'run' ? 'run' : 'walk', txt); return; }
    U.cue(s, sg.t === 'run' || sg.t === 'ext' ? 'run' : sg.t === 'cool' ? 'done' : sg.t === 'warm' ? 'go' : 'walk', txt);
  }
  function runTick() {
    const s = S(), a = s.active; if (!a || a.kind !== 'run') return;
    const e = elapsed(a); const cur = segAt(a, e); const tot = totalOf(a);
    if (cur.i >= a.segs.length) { if (!a.ended) { a.ended = true; A.save(); U.cue(s, 'done', 'Session complete. Great work!'); renderRun(); } return; }
    if (cur.i !== a.last) { renderRun(); return; }
    const sg = cur.sg; const left = sg.s === Infinity ? e - cur.start : Math.ceil(cur.left);
    const L = document.getElementById('r-left'); if (L) L.textContent = U.mmss(left);
    const T = document.getElementById('r-tot'); if (T) T.textContent = U.mmss(e) + ' elapsed · ' + (sg.s === Infinity ? 'open' : U.mmss(Math.max(0, tot - e)) + ' left');
    const M = document.getElementById('r-mark'); if (M) M.style.left = Math.min(100, 100 * e / Math.max(1, tot)).toFixed(1) + '%';
    if (a.pausedAt || a.audio) return;
    if (sg.s !== Infinity) [3, 2, 1].forEach((n) => { const k = cur.i + ':' + n; if (cur.left <= n && cur.left > n - 1 && !a.beeps[k] && cur.i < a.segs.length - 1) { a.beeps[k] = 1; U.cue(s, 'tick', null, 60); } });
    if (!a.half && e >= tot / 2 && tot > 0 && sg.t !== 'ext') { a.half = true; A.save(); U.cue(s, 'half', 'Halfway. If you are on an out and back route, turn round now.'); }
  }
  function runPause(p) {
    const s = S(), a = s.active; if (!a || a.kind !== 'run') return;
    if (p == null) p = !a.pausedAt;
    if (p && !a.pausedAt) { a.pausedAt = now(); if (a.audio && audioEl) audioEl.pause(); }
    else if (!p && a.pausedAt) { a.pausedTotal += now() - a.pausedAt; a.pausedAt = null; if (a.audio && audioEl) audioEl.play(); }
    A.save(); renderRun();
  }
  function runFinish() {
    const s = S(), a = s.active; A.ticks.forEach((t) => clearInterval(t)); A.ticks = []; if (audioEl) { try { audioEl.pause(); } catch (e) { /* ignore */ } }
    const e = Math.min(4 * 3600, Math.max(0, Math.round(a.finishedAt || elapsed(a)))); const reachedCool = a.segs.findIndex((x) => x.t === 'cool') <= segAt(a, e - 1).i;
    const sess = P.runAt(a.idx);
    view().innerHTML = `<div class="player"><section class="card center"><h1>🏁 ${reachedCool ? 'Run complete' : 'Session ended'}</h1><p>${esc(a.title)} · ${U.mmss(e)}</p></section>
      <form class="card" data-form="run-finish"><label>Did you complete every ${a.mode === 'lowimpact' ? 'interval' : 'run interval'}? <select name="completed"><option value="yes" ${reachedCool ? 'selected' : ''}>Yes</option><option value="partial" ${reachedCool ? '' : 'selected'}>Partly – I walked some</option><option value="no">No</option></select></label>
      <label>Distance during the intervals (km, optional) <input name="distanceKm" type="number" step="0.01" inputmode="decimal" placeholder="from a watch, phone or known route"></label>
      <label>Effort (1–10) <select name="rpe">${[2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<option ${v === 5 ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <fieldset class="chips"><legend class="small">Conditions</legend>${['dry', 'wet', 'windy', 'icy', 'dark'].map((c) => `<label class="chip"><input type="checkbox" name="cond" value="${c}"> ${c}</label>`).join('')}</fieldset>
      <label>Any sharp pain? <select name="painArea"><option value="">No</option><option value="knee">Knee</option><option value="ankle">Ankle / foot</option><option value="calf">Calf / Achilles</option><option value="hip">Hip</option><option value="back">Lower back</option></select></label>
      <label class="tog"><input type="checkbox" name="continuous"><span>I ran 5 km without stopping</span></label>
      <label>Notes <input name="notes" placeholder="optional"></label>
      <button class="btn big primary" type="submit">Save run</button></form><p class="small muted center">Then do your <a href="#/routine/free/cd_run">post-run stretches</a>.</p></div>`;
    SC.runSessMeta = { sess };
  }
  function saveRun(fd, form) {
    const s = S(), a = s.active; const sess = P.runAt(a.idx); const e = Math.min(4 * 3600, Math.max(0, Math.round(a.finishedAt || elapsed(a))));
    const conds = Array.from(form.querySelectorAll('input[name="cond"]:checked')).map((x) => x.value);
    const ext = a.segs.find((x) => x.t === 'ext');
    const log = { id: uid(), itemId: a.itemId, date: a.date, sessionIdx: a.idx, code: sess.code, mode: a.mode, completed: fd.completed, durationSec: e, runSec: fd.completed === 'yes' ? E.runRunSec(sess) + (ext && ext.s !== Infinity ? ext.s : 0) : null, distanceKm: fd.distanceKm ? +fd.distanceKm : null, rpe: +fd.rpe, conditions: conds, notes: fd.notes || '', pain: fd.painArea ? { area: fd.painArea } : null, extendedSec: ext && ext.s !== Infinity ? Math.round(ext.s) : 0, continuous: !!fd.continuous };
    if (a.mode === 'lowimpact') log.noProgress = true;
    if (log.distanceKm) { const intervalSec = sess.segs.reduce((x, y) => x + y.s, 0) + log.extendedSec; log.paceSecKm = Math.round(intervalSec / log.distanceKm); }
    s.runs = (s.runs || []).concat([log]);
    const before = Object.assign({}, s.achievements || {}); const sug = E.suggestAfterRun(s, log); s.suggestions = (s.suggestions || []).concat(sug);
    E.achievements(s, A.today()); const newA = P.achievements.filter((x) => s.achievements[x.id] && !before[x.id]);
    s.active = null; A.save(); U.keepAwake(false); document.body.classList.remove('playing');
    let html = `<section class="card center"><h1>✅ Run saved</h1><p>${esc(sess.title)}${log.distanceKm ? ' · ' + log.distanceKm + ' km' : ''}${log.paceSecKm ? ' · ' + U.mmss(log.paceSecKm) + ' /km' : ''}</p><p>Next run: <b>${esc(P.runAt(E.runPointer(s)).title)}</b></p></section>`;
    if (newA.length) html += `<section class="card"><h2>New achievements</h2><div class="badges">${newA.map((x) => `<div class="bdg on"><span>${x.icon}</span><b>${esc(x.name)}</b></div>`).join('')}</div></section>`;
    if (sug.length) html += A.suggestionCards();
    html += `<a class="btn big primary" href="#/routine/free/cd_run">Post-run stretches</a> <a class="btn" href="#/home">Home</a>`;
    view().innerHTML = html;
  }

  // =============== events ===============
  SC.onAct = function (act, el) {
    const s = S(), a = s.active;
    switch (act) {
      case 'postrun': SC.postRun = el.checked; A.refresh(); break;
      case 'wk-start': { const id = el.getAttribute('data-id'); const { date, it } = A.find(id); const w = it.k === 'familiar' ? E.buildFamiliar(s, date) : E.buildWorkout(s, it.w, date, { postRun: !!SC.postRun }); startSession('workout', id, null, stepsForWorkout(w), w.name); break; }
      case 'rt-start': { const key = el.getAttribute('data-key'); startSession('routine', el.getAttribute('data-id'), key, stepsForRoutine(key), P.routines[key].name); break; }
      case 'pl-done': { const st = a.steps[a.i]; if (st.k === 'set') { if (a.timer && a.timer.endAt) { const inp = document.getElementById('val'); const done = Math.round(a.timer.total - tRemain(a)); if (inp) inp.value = Math.max(0, X[st.ex].perSide ? Math.round((done - 5) / 2) : done); a.timer = null; } logSet(); } else { a.timer = null; advance(); } break; }
      case 'pl-starttimer': { const st = a.steps[a.i]; U.audioUnlock(); tStart(a, timedTotal(st)); U.cue(s, 'go', st.k === 'set' ? 'Go' : null); A.save(); renderPlayer(); break; }
      case 'pl-rir': a.rir = el.getAttribute('data-v'); el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); A.save(); break;
      case 'pl-inc': case 'pl-dec': { const inp = document.getElementById('val'); inp.value = Math.max(0, (+inp.value || 0) + (act === 'pl-inc' ? 1 : -1)); a.val = +inp.value; break; }
      case 'pl-skip': { const st = a.steps[a.i]; if (st.k === 'set') a.sets.push({ fam: st.fam, ex: st.ex, round: st.round, target: st.dose, actual: 0, skipped: true, mode: X[st.ex].mode }); a.timer = null; a.i++; if (a.steps[a.i] && a.steps[a.i].k === 'rest') a.i++; a.val = null; const nx = a.steps[a.i]; if (nx && nx.k === 'flow' && isTimed(nx)) tStart(a, timedTotal(nx)); A.save(); renderPlayer(); break; }
      case 'pl-back': { a.timer = null; a.i = Math.max(0, a.i - 1); while (a.i > 0 && a.steps[a.i].k === 'rest') a.i--; const st = a.steps[a.i]; if (st.k === 'set') { const k = a.sets.map((x) => x.ex + ':' + x.round).lastIndexOf(st.ex + ':' + st.round); if (k >= 0) a.sets.splice(k, 1); } A.save(); renderPlayer(); break; }
      case 'pl-skiprest': a.timer = null; advance(); break;
      case 'pl-add15': if (a.timer) { if (a.timer.endAt) a.timer.endAt += 15000; else a.timer.rem += 15000; a.timer.beeps = {}; } else tStart(a, 15); A.save(); break;
      case 'pl-pause': if (a.pausedAt) { a.pausedTotal += now() - a.pausedAt; a.pausedAt = null; tResume(a); } else { a.pausedAt = now(); tPause(a); } A.save(); renderPlayer(); break;
      case 'pl-sub': { const st = a.steps[a.i]; const F = P.families[st.fam]; const cur = F.ladder.indexOf(st.ex); const dir = el.getAttribute('data-dir');
        let opts = dir === 'easier' ? F.ladder.slice(0, Math.max(0, cur)).reverse() : F.ladder.slice(cur + 1); if (cur < 0) opts = F.ladder.slice(); if (F.nobar && dir === 'easier' && st.ex !== F.nobar) opts.push(F.nobar);
        U.sheet(`<h2>${dir === 'easier' ? 'Easier' : 'Harder'} options</h2>${opts.length ? opts.map((x) => `<div class="subopt"><span class="thumb" data-anim="${x}" data-still></span><div><b>${esc(X[x].name)}</b><small>${esc(X[x].muscles.p.map((m) => window.MUSCLES[m]).join(', '))}</small><div class="row"><button class="btn small" data-act="pl-dosub" data-ex="${x}">This workout</button>${F.ladder.includes(x) ? `<button class="btn small primary" data-act="pl-dosub" data-ex="${x}" data-forever="1">From now on</button>` : ''}</div></div></div>`).join('') : '<p>No other options in this direction – adjust reps or tempo instead.</p>'}`);
        A.mountAnims(document.getElementById('sheet')); break; }
      case 'pl-dosub': substitute(a.steps[a.i].fam, el.getAttribute('data-ex'), !!el.getAttribute('data-forever')); break;
      case 'pl-pain': { const st = a.steps[a.i]; U.sheet(`<h2>Pain during ${esc(X[st.ex].name)}?</h2><p><b>Stop this exercise now.</b> Mild muscle burn is normal; sharp, joint or worsening pain is not.</p><label>Where? <select id="painarea"><option value="knee">Knee</option><option value="ankle">Ankle / foot</option><option value="calf">Calf / Achilles</option><option value="hip">Hip</option><option value="back">Lower back</option><option value="shoulder">Shoulder</option><option value="elbow">Elbow</option><option value="wrist">Wrist / hand</option></select></label><p class="small">The app will skip this exercise for the rest of the workout and suggest safer options. See a GP or physiotherapist if pain is sharp, persists beyond a week, or comes with swelling.</p><button class="btn primary" data-act="pl-painok">Skip it & continue</button>`); break; }
      case 'pl-painok': { const st = a.steps[a.i]; a.painArea = document.getElementById('painarea').value; a.painEx = st.ex; for (let k = a.i; k < a.steps.length; k++) if (a.steps[k].k === 'set' && a.steps[k].fam === st.fam) a.steps[k].skipPain = true; a.steps = a.steps.filter((x, k) => !(k > a.i && x.skipPain)); a.sets.push({ fam: st.fam, ex: st.ex, round: st.round, target: st.dose, actual: 0, skipped: true, pain: true, mode: X[st.ex].mode }); U.closeSheet(); a.i++; if (a.steps[a.i] && a.steps[a.i].k === 'rest') a.i++; A.save(); renderPlayer(); break; }
      case 'pl-exit': U.sheet(`<h2>Leave this session?</h2><button class="btn primary" data-act="pl-continue">Keep going</button><button class="btn" data-act="pl-savepartial">Save what I’ve done</button><button class="btn danger" data-act="pl-discard">Discard session</button>`); break;
      case 'pl-continue': U.closeSheet(); break;
      case 'pl-savepartial': U.closeSheet(); if (a.kind === 'routine') { saveRoutine(); } else saveWorkout(a.sets.some((x) => !x.skipped) ? 'partial' : 'skipped', null); break;
      case 'pl-discard': s.active = null; A.save(); U.keepAwake(false); U.closeSheet(); document.body.classList.remove('playing'); location.hash = '#/home'; break;
      case 'rt-save': saveRoutine(); break;
      // assessment
      case 'as-start': { const id = el.getAttribute('data-id'); const { date, it } = A.find(id); s.active = { kind: 'assess', itemId: id, date, part: it.part, step: 0, values: {} }; A.save(); U.audioUnlock(); A.refresh(); break; }
      case 'as-next': asCollect(); s.active.step++; A.save(); A.refresh(); break;
      case 'as-skip': s.active.step++; A.save(); A.refresh(); break;
      case 'as-save': asCollect(); asSave(); break;
      case 'as-timer': asTimer(+el.getAttribute('data-sec'), false); break;
      case 'as-watch': asTimer(0, true); U.cue(s, 'go', 'Go'); break;
      case 'as-stop': if (asWatch) clearInterval(asWatch); U.cue(s, 'rest', null); break;
      case 'as-inc': case 'as-dec': { const inp = document.getElementById('a_val'); inp.value = Math.max(0, (+inp.value || 0) + (act === 'as-inc' ? 1 : -1)); break; }
      // run
      case 'run-mode': SC.runMode = el.getAttribute('data-v'); el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); { const b = document.querySelector('[data-act="run-start"]'); if (b) b.setAttribute('data-mode', SC.runMode); } break;
      case 'run-start': startRun(el.getAttribute('data-id'), SC.runMode || el.getAttribute('data-mode')); break;
      case 'run-today': { const id = el.getAttribute('data-id'); const { date } = A.find(id); s.moves = (s.moves || []).filter((m) => m.id !== id); s.moves.push({ id, from: date, to: A.today() }); A.save(); U.toast('Moved to today'); location.hash = '#/run/' + encodeURIComponent(id); break; }
      case 'run-pause': runPause(); break;
      case 'run-skip': { const e = elapsed(a); const cur = segAt(a, e); if (cur.sg && cur.sg.s !== Infinity) { if (a.audio && audioEl) { audioEl.currentTime = Math.min(audioEl.duration || 1e9, audioEl.currentTime + cur.left + 0.05); } else a.skip = (a.skip || 0) + cur.left + 0.05; A.save(); renderRun(); } break; }
      case 'run-end': U.sheet(`<h2>End this session?</h2><p>You can log what you did – if you didn’t finish, the same run comes up next time (that’s normal).</p><button class="btn primary" data-act="run-endok">End & log</button><button class="btn" data-act="sheet-close">Keep going</button><button class="btn danger" data-act="run-discard">Discard</button>`); break;
      case 'run-endok': a.finishedAt = elapsed(a); a.ended = true; if (audioEl) { try { audioEl.pause(); } catch (e) { /* ignore */ } } A.save(); U.closeSheet(); runFinish(); break;
      case 'run-discard': if (audioEl) { try { audioEl.pause(); } catch (e) { /* ignore */ } } s.active = null; A.save(); U.keepAwake(false); U.closeSheet(); document.body.classList.remove('playing'); location.hash = '#/home'; break;
      case 'run-extend': { const e = elapsed(a); const cur = segAt(a, e); if (a.audio && audioEl) { a.audioOffset = audioEl.currentTime; audioEl.pause(); a.audio = false; a.startedAt = now() - e * 1000; a.pausedTotal = 0; a.skip = 0; }
        a.segs.splice(cur.i, 0, { t: 'ext', s: Infinity }); a.extUsed = true; a.extStart = cur.start; A.save(); U.cue(s, 'run', 'Keep going at an easy pace. Tap stop when you reach 5 kilometres.'); renderRun(); break; }
      case 'run-stopext': { const e = elapsed(a); const i = a.segs.findIndex((x) => x.t === 'ext'); let st = 0; for (let k = 0; k < i; k++) st += a.segs[k].s; a.segs[i].s = Math.max(1, e - st); A.save(); renderRun(); break; }
      default: break;
    }
  };
  function saveRoutine() {
    const s = S(), a = s.active; const log = { id: uid(), itemId: a.itemId === 'free' ? null : a.itemId, date: a.itemId === 'free' ? A.today() : a.date, key: a.key, status: 'done', durationSec: activeSec(a) };
    s.recoveryLogs = (s.recoveryLogs || []).concat([log]); s.active = null; A.save(); U.keepAwake(false); document.body.classList.remove('playing');
    view().innerHTML = `<section class="card center"><h1>🧘 Done</h1><p>${U.mins(log.durationSec)} of mobility logged.</p></section><a class="btn big primary" href="#/home">Back to Home</a>`;
  }
  SC.onSubmit = function (kind, f, fd) {
    const s = S();
    if (kind === 'wk-finish') saveWorkout(s.active.sets.some((x) => x.skipped) ? (s.active.sets.every((x) => x.skipped) ? 'skipped' : 'partial') : 'done', fd);
    else if (kind === 'run-finish') saveRun(fd, f);
    else if (kind === 'final') { const id = f.getAttribute('data-id'); s.finalReview = { date: A.today(), rating: +fd.rating, notes: fd.notes, next: fd.next, itemId: id }; s.tests = (s.tests || []).concat([{ id: uid(), itemId: id, date: id.slice(0, 10), kind: 'final60' }]); E.achievements(s, A.today()); A.save(); U.toast('Congratulations – 60 days complete!'); location.hash = '#/report'; }
  };
  SC.onInput = function (ev) { const el = ev.target; const a = S().active; if (el.id === 'val' && a) a.val = +el.value; };
  SC.onVisible = function () { const a = S().active; if (!a) return; if (S().settings.keepAwake) U.keepAwake(true); if (a.kind === 'run' && location.hash.startsWith('#/run')) renderRun(); else if ((a.kind === 'workout' || a.kind === 'routine') && document.querySelector('.player')) renderPlayer(); };
})();
