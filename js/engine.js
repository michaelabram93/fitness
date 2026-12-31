/* Scheduling, prescription, time estimates, adaptive coaching and statistics (pure functions). */
(function (root) {
  'use strict';
  const P = root.PROGRAM, EX = root.EX;

  // ---------- dates (all YYYY-MM-DD strings, calendar maths in UTC to avoid DST issues) ----------
  const D = {
    parse(s) { const a = s.split('-').map(Number); return new Date(Date.UTC(a[0], a[1] - 1, a[2])); },
    fmt(d) { return d.toISOString().slice(0, 10); },
    add(s, n) { const d = D.parse(s); d.setUTCDate(d.getUTCDate() + n); return D.fmt(d); },
    diff(a, b) { return Math.round((D.parse(a) - D.parse(b)) / 86400000); },
    dow(s) { return D.parse(s).getUTCDay(); },
    local(dt) { dt = dt || new Date(); return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); },
    nice(s, opt) { return D.parse(s).toLocaleDateString('en-GB', Object.assign({ weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }, opt || {})); },
    long(s) { return D.parse(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); }
  };

  const dayNum = (date) => D.diff(date, P.start) + 1;
  const weekOf = (n) => (n < 1 ? -1 : n <= 3 ? 0 : Math.floor((n - 4) / 7) + 1);
  const phaseOf = (n) => (n < 1 ? 0 : n <= 3 ? 1 : n <= 17 ? 2 : n <= 31 ? 3 : n <= 45 ? 4 : n <= 59 ? 5 : n === 60 ? 6 : 7);
  const PHASE_NAMES = ['Before the start', 'Phase 1 · Assessment & familiarisation', 'Phase 2 · Foundations', 'Phase 3 · Strength & endurance', 'Phase 4 · Progressive overload', 'Phase 5 · Consolidation', 'Phase 6 · Final assessment', 'Follow-on plan'];

  function baseDay(date) {
    const n = dayNum(date), dow = D.dow(date);
    const o = { date, n, dow, week: weekOf(n), phase: phaseOf(n), items: [] };
    const it = (k, extra) => o.items.push(Object.assign({ k, id: date + ':' + k + ((extra && extra.w) || (extra && extra.part) || '') }, extra || {}));
    if (n < 1) return o;
    if (n === 1) it('assess', { part: 'initial' });
    else if (n === 2) it('run');
    else if (n === 3) it('familiar');
    else if (n === 27) it('assess', { part: 'mid' });
    else if (n === 57) it('assess', { part: 'final' });
    else if (n === 58) { it('run'); it('recovery', { light: true }); }
    else if (n === 59) it('rest');
    else if (n === 60) { it('final'); it('run', { finalRun: true }); }
    else {
      if (dow === 1) { it('run'); it('strength', { w: 'A' }); }
      else if (dow === 2) it('recovery');
      else if (dow === 3) it('strength', { w: 'B' });
      else if (dow === 4) it('run');
      else if (dow === 6) { it('run'); it('strength', { w: 'C' }); }
      else it('rest');
    }
    return o;
  }

  // adapted day = base day with reschedules applied
  function day(state, date) {
    const o = baseDay(date);
    const moves = (state && state.moves) || [];
    o.items = o.items.filter((x) => !moves.some((m) => m.id === x.id));
    moves.filter((m) => m.to === date).forEach((m) => { const src = baseDay(m.from).items.find((x) => x.id === m.id); if (src) o.items.push(Object.assign({}, src, { moved: true, from: m.from })); });
    if (o.items.length > 1) o.items = o.items.filter((x) => x.k !== 'rest');
    if (!o.items.length && o.n >= 1) o.items.push({ k: 'rest', id: date + ':rest' });
    return o;
  }
  const isKey = (it) => it.k === 'run' || it.k === 'strength' || it.k === 'assess' || it.k === 'familiar' || it.k === 'final';
  const dayType = (d) => {
    const ks = d.items.map((x) => x.k);
    if (ks.includes('assess') || ks.includes('final')) return 'assess';
    if (ks.includes('run') && ks.includes('strength')) return 'combined';
    if (ks.includes('strength') || ks.includes('familiar')) return 'strength';
    if (ks.includes('run')) return 'run';
    if (ks.includes('recovery')) return 'recovery';
    return 'rest';
  };

  // ---------- logs lookup ----------
  const logFor = (state, id) => {
    const w = (state.workouts || []).filter((l) => l.itemId === id);
    const r = (state.runs || []).filter((l) => l.itemId === id);
    const t = (state.tests || []).filter((l) => l.itemId === id);
    const g = (state.recoveryLogs || []).filter((l) => l.itemId === id);
    return w.concat(r, t, g);
  };
  function itemStatus(state, it, date, today) {
    if (it.k === 'rest') return 'rest';
    const logs = logFor(state, it.id);
    if (logs.length) { if (logs.some((l) => l.status === 'done' || l.completed === 'yes')) return 'done'; return 'partial'; }
    if ((state.skips || {})[it.id]) return 'skipped';
    if (date < today) return it.k === 'recovery' ? 'optional' : 'missed';
    if (date === today) return 'today';
    return 'planned';
  }
  function dayStatus(state, d, today) {
    const keys = d.items.filter(isKey);
    if (!keys.length) return d.items.some((x) => x.k === 'recovery') ? (logFor(state, d.items[0].id).length ? 'done' : (d.date < today ? 'rest' : 'planned')) : 'rest';
    const st = keys.map((x) => itemStatus(state, x, d.date, today));
    if (st.every((s) => s === 'done')) return 'done';
    if (st.some((s) => s === 'done' || s === 'partial')) return 'partial';
    if (st.every((s) => s === 'skipped')) return 'skipped';
    if (st.some((s) => s === 'missed')) return 'missed';
    if (st.some((s) => s === 'today')) return 'today';
    return 'planned';
  }

  // ---------- runs ----------
  const runCompletedCount = (state) => (state.runs || []).filter((r) => r.completed === 'yes' && r.mode !== 'lowimpact' && !r.noProgress).length;
  const runPointer = (state) => Math.max(0, runCompletedCount(state) + (state.runAdjust || 0));
  function runItems(state, from, to, base) {
    const out = []; for (let d = from; d <= to; d = D.add(d, 1)) { const dd = base ? baseDay(d) : day(state, d); dd.items.filter((x) => x.k === 'run').forEach((x) => out.push({ date: d, item: x })); }
    return out;
  }
  // which session does a run item show?
  function runSessionFor(state, itemId, date, today) {
    const log = (state.runs || []).filter((r) => r.itemId === itemId).slice(-1)[0];
    if (log) return { idx: log.sessionIdx, logged: log };
    if (date < today) return { idx: null, missed: true };
    const fut = runItems(state, today, D.add(date, 0)).filter((r) => !(state.runs || []).some((l) => l.itemId === r.item.id) && !(state.skips || {})[r.item.id]);
    const pos = fut.findIndex((r) => r.item.id === itemId);
    return { idx: runPointer(state) + Math.max(0, pos) };
  }
  function originalRunIndex(itemId) {
    const date = itemId.slice(0, 10); const list = runItems(null, P.start, date, true);
    const i = list.findIndex((r) => r.item.id === itemId); return i < 0 ? null : i;
  }
  const runTotalSec = (s) => s.warm + s.cool + s.segs.reduce((a, x) => a + x.s, 0);
  const runLongest = (s) => s.segs.filter((x) => x.t === 'run').reduce((a, x) => Math.max(a, x.s), 0);
  const runRunSec = (s) => s.segs.filter((x) => x.t === 'run').reduce((a, x) => a + x.s, 0);

  // ---------- strength prescription ----------
  function startLevels(state) {
    const lv = {}; Object.keys(P.families).forEach((f) => { lv[f] = P.families[f].start; });
    return Object.assign(lv, (state && state.startLevels) || {});
  }
  function currentLevel(state, f) { const l = (state.levels || {})[f]; return l == null ? startLevels(state)[f] : l; }
  function trainingWeekIndex(state, date) {
    const n = dayNum(date); const w = weekOf(n);
    let wi = w <= 0 ? 0 : w >= 9 ? 6 : w - 1;
    const shift = (state.weekShifts || []).filter((s) => date >= s.from).reduce((a, s) => a + s.delta, 0);
    return Math.max(0, Math.min(7, wi + shift));
  }
  function plannedLevel(state, f, wi) { const F = P.families[f]; return Math.min(F.ladder.length - 1, startLevels(state)[f] + F.steps[wi]); }
  const activeLimits = (state, date) => (state.injuries || []).filter((x) => x.active !== false && (!x.until || x.until >= date) && (!x.from || x.from <= date));
  // substitutes for an exercise that loads an injured area: same body region first, then anything safe
  const REGION = { Push: 'upper', Pull: 'upper', Squat: 'lower', Lunge: 'lower', Hinge: 'lower', Calf: 'lower', Core: 'core' };
  const SAFE_POOLS = { upper: ['towel_pulldown', 'snow_angel', 'ytw', 'wall_scap_pushup'], lower: ['glute_bridge', 'box_squat', 'hip_abduction', 'calf_raise', 'tib_raise'], core: ['deadbug', 'revcrunch', 'birddog', 'knee_plank', 'hip_abduction'] };
  const SAFE_POOL = SAFE_POOLS.upper.concat(SAFE_POOLS.core, SAFE_POOLS.lower);
  function safeAlternative(id, f, bad, used) {
    const ok = (x) => EX[x] && !bad(x) && !(used && used.has(x));
    const pool = SAFE_POOLS[REGION[EX[id].pattern]] || [];
    const same = pool.filter((x) => ok(x) && EX[x].pattern === EX[id].pattern);
    const region = pool.filter(ok);
    const core = SAFE_POOLS.core.filter(ok);
    const any = SAFE_POOL.filter(ok);
    const list = same.length ? same : region.length ? region : core.length ? core : any;
    if (list.length) return list[0];
    const anySafe = SAFE_POOL.filter((x) => EX[x] && !bad(x));
    return anySafe.length ? anySafe[0] : null;
  }
  function chooseVariation(state, f, date, opts, used) {
    opts = opts || {}; const F = P.families[f];
    const wi = trainingWeekIndex(state, date);
    let lvl = opts.original ? plannedLevel(state, f, wi) : currentLevel(state, f);
    lvl = Math.max(0, Math.min(F.ladder.length - 1, lvl));
    let id = F.ladder[lvl], note = '', swappedFrom = null;
    const settings = state.settings || {};
    if (F.bar && settings.useBar === false) { id = F.nobar; note = 'Pull-up bar exercises are switched off – using a no-bar alternative.'; }
    if (!opts.original) {
      const lim = activeLimits(state, date);
      if (lim.length) {
        const bad = (x) => lim.some((l) => (EX[x].stress || []).includes(l.area));
        if (bad(id)) {
          let alt = null; for (let k = lvl - 1; k >= 0; k--) if (!bad(F.ladder[k])) { alt = F.ladder[k]; break; }
          if (!alt) alt = safeAlternative(id, f, bad, used);
          if (alt) { note = 'Swapped from ' + EX[id].name + ' because of your ' + lim.map((l) => l.area).join(', ') + ' limitation.'; swappedFrom = id; id = alt; }
        }
      }
    }
    return { id, level: lvl, note, wi, swappedFrom };
  }
  function doseFor(state, f, exId, wi, opts) {
    opts = opts || {}; const F = P.families[f];
    let base = (F.dose[exId] || [])[wi];
    if (base == null) base = EX[exId].mode === 'time' ? 20 : 10;
    if (!opts.original) {
      const diff = ((state.settings || {}).difficulty || 0); base = base * (diff < 0 ? 0.85 : diff > 0 ? 1.15 : 1);
      const dm = (state.doseMods || []).filter((m) => m.fam === f && (!m.until || m.until >= opts.date)).reduce((a, m) => a * m.mult, 1); base *= dm;
    }
    return EX[exId].mode === 'time' ? Math.max(5, Math.round(base / 5) * 5) : Math.max(1, Math.round(base));
  }
  function secPerRep(ex) { const t = ex.tempo || {}; if (t.hold) return 3; let s = (t.e || 0) + (t.p || 0) + (t.c || 0) + 0.6; if (/^negative/.test(ex.id)) s += 5; return Math.max(1.5, s) * (ex.repMult || 1); }
  function workSec(exId, dose) { const ex = EX[exId]; let s = ex.mode === 'time' ? dose : dose * secPerRep(ex); if (ex.perSide) s = s * 2 + 4; return s; }
  const SETUP = 6, TRANS = 5;
  // an injury substitute never takes longer than the exercise it replaces (keeps every workout within 30 minutes)
  function fitDose(exId, dose, maxSec) { const time = EX[exId].mode === 'time'; let d = dose; while (workSec(exId, d) > maxSec && d > (time ? 10 : 3)) d -= time ? 5 : 1; return d; }
  function routineSteps(key) { return P.routines[key].items.map(([id, dose]) => ({ ex: id, dose, mode: EX[id].mode, perSide: EX[id].perSide, sec: workSec(id, dose) })); }
  function routineSec(key) { return routineSteps(key).reduce((a, s) => a + s.sec + TRANS, 0); }

  function buildWorkout(state, w, date, opts) {
    opts = opts || {};
    const W = P.workouts[w]; const wi = trainingWeekIndex(state, date);
    const settings = state.settings || {}; const rm = opts.original ? 1 : (settings.restMult || 1);
    const roundsMod = opts.original ? 0 : (state.volMods || []).filter((m) => (!m.from || m.from <= date) && (!m.until || m.until >= date)).reduce((a, m) => a + m.rounds, 0);
    const used = new Set(); W.circuits.forEach((c) => c.fam.forEach((f) => P.families[f].ladder.forEach((x) => used.add(x)))); // substitutes avoid repeating a movement already in this workout
    const circuits = W.circuits.map((c, ci) => {
      const baseRounds = ci === 0 ? P.rounds.c1[wi] : P.rounds.c2[wi];
      const rounds = Math.max(1, baseRounds + roundsMod);
      const items = c.fam.map((f) => { const v = chooseVariation(state, f, date, opts, used); used.add(v.id); let dose = doseFor(state, f, v.id, wi, Object.assign({ date }, opts)); if (v.swappedFrom) dose = fitDose(v.id, dose, workSec(v.swappedFrom, doseFor(state, f, v.swappedFrom, wi, Object.assign({ date }, opts)))); return { fam: f, ex: v.id, level: v.level, note: v.note, dose, mode: EX[v.id].mode, perSide: EX[v.id].perSide, sec: workSec(v.id, dose), planned: P.families[f].ladder[plannedLevel(state, f, wi)] }; });
      return { name: c.name, rounds, restEx: Math.round(P.rest.ex[wi] * rm), restRound: Math.round((ci === 0 ? P.rest.round1[wi] : P.rest.round2[wi]) * rm), items };
    });
    const warmKey = opts.postRun ? 'wu_postrun' : 'wu_strength';
    const o = { type: 'strength', w, name: W.name, focus: W.focus, date, wi, week: wi + 1, rir: P.rir[wi], warmKey, warm: routineSteps(warmKey), circuits, coolKey: W.cool, cool: routineSteps(W.cool) };
    o.estSec = estimate(o); o.estSecFull = estimate(Object.assign({}, o, { warm: routineSteps('wu_strength') }));
    return o;
  }
  function circuitSec(c) { const per = c.items.reduce((a, it) => a + SETUP + it.sec, 0) + (c.items.length - 1) * c.restEx; return c.rounds * per + (c.rounds - 1) * c.restRound; }
  function estimate(o) {
    const warm = o.warm.reduce((a, s) => a + s.sec + TRANS, 0), cool = o.cool.reduce((a, s) => a + s.sec + TRANS, 0);
    const main = o.circuits.reduce((a, c) => a + circuitSec(c), 0) + (o.circuits.length - 1) * P.rest.between;
    return Math.round(warm + main + cool);
  }
  function buildFamiliar(state, date) {
    const items = []; const used = new Set();
    ['A', 'B', 'C'].forEach((w) => P.workouts[w].circuits.forEach((c) => c.fam.forEach((f) => {
      const v = chooseVariation(state, f, date, null, used); used.add(v.id); const d0 = doseFor(state, f, v.id, 0, { date }); const ex = EX[v.id];
      const dose = ex.mode === 'time' ? Math.max(10, Math.round(d0 * 0.5 / 5) * 5) : Math.max(3, Math.round(d0 * 0.5));
      items.push({ fam: f, ex: v.id, level: v.level, note: v.note, dose, mode: ex.mode, perSide: ex.perSide, sec: workSec(v.id, dose) });
    })));
    const o = { type: 'familiar', name: 'Technique practice', focus: 'One easy practice set of every exercise', date, wi: 0, week: 0, rir: '4+', warmKey: 'wu_strength', warm: routineSteps('wu_strength'), circuits: [{ name: 'Practice round (stop well before it gets hard)', rounds: 1, restEx: 20, restRound: 0, items }], coolKey: 'cd_C', cool: routineSteps('cd_C') };
    o.estSec = estimate(o); o.estSecFull = o.estSec; return o;
  }

  // ---------- statistics ----------
  function keyItemsBetween(state, from, to) { const out = []; for (let d = from; d <= to; d = D.add(d, 1)) day(state, d).items.filter(isKey).forEach((it) => out.push({ date: d, it })); return out; }
  function stats(state, today) {
    const end = today < P.start ? null : (today > D.add(P.start, 400) ? D.add(P.start, 400) : today);
    const s = { workouts: 0, runs: 0, minutes: 0, scheduled: 0, done: 0, missed: 0, streak: 0, bestStreak: 0, longestRunSec: 0, km: 0 };
    s.workouts = (state.workouts || []).filter((w) => w.status === 'done' && (w.type === 'strength' || w.type === 'familiar')).length;
    s.runs = (state.runs || []).filter((r) => r.completed === 'yes').length;
    const dsec = (x) => Math.max(0, +x.durationSec || 0); s.minutes = Math.round(((state.workouts || []).reduce((a, w) => a + dsec(w), 0) + (state.runs || []).reduce((a, r) => a + dsec(r), 0) + (state.recoveryLogs || []).reduce((a, r) => a + dsec(r), 0)) / 60);
    s.km = Math.round((state.runs || []).reduce((a, r) => a + (+r.distanceKm || 0), 0) * 10) / 10;
    (state.runs || []).forEach((r) => { if (r.completed === 'yes' && r.mode !== 'lowimpact') { const sess = P.runAt(r.sessionIdx); s.longestRunSec = Math.max(s.longestRunSec, sess ? runLongest(sess) : 0, r.extendedSec ? runLongest(sess) + r.extendedSec : 0); } });
    if (end) {
      let cur = 0;
      keyItemsBetween(state, P.start, end).forEach(({ date, it }) => {
        const st = itemStatus(state, it, date, today);
        if (date < today || st === 'done' || st === 'partial') { s.scheduled++; }
        if (st === 'done' || st === 'partial') { s.done++; cur++; s.bestStreak = Math.max(s.bestStreak, cur); }
        else if (st === 'missed') { s.missed++; cur = 0; }
      });
      s.streak = cur;
    }
    s.adherence = s.scheduled ? Math.round(100 * s.done / s.scheduled) : 0;
    return s;
  }
  function weightSeries(state) { return (state.measurements || []).filter((m) => m.weightKg).map((m) => ({ date: m.date, v: +m.weightKg })).sort((a, b) => (a.date < b.date ? -1 : 1)); }
  function avg7(series, date) { const pts = series.filter((p) => p.date <= date && D.diff(date, p.date) < 7); return pts.length ? pts.reduce((a, p) => a + p.v, 0) / pts.length : null; }
  function firstLast(state, key) {
    const m = (state.measurements || []).filter((x) => x[key] != null && x[key] !== '').sort((a, b) => (a.date < b.date ? -1 : 1));
    return { first: m[0] ? +m[0][key] : null, last: m.length ? +m[m.length - 1][key] : null, firstDate: m[0] && m[0].date, lastDate: m.length ? m[m.length - 1].date : null };
  }
  function testOf(state, kind) { const t = (state.tests || []).filter((x) => x.kind === kind).sort((a, b) => (a.date < b.date ? -1 : 1)); return t[t.length - 1] || null; }

  // ---------- start levels from the initial assessment ----------
  function levelsFromTest(t, useBar) {
    const L = {};
    if (!t) return L;
    const pu = +t.pushups || 0;
    if (t.pushupsKnees) L.pushup = pu >= 8 ? 2 : pu >= 3 ? 1 : 0; else L.pushup = pu >= 15 ? 4 : pu >= 5 ? 3 : pu >= 1 ? 2 : 1;
    L.closepush = Math.max(0, Math.min(2, L.pushup - 3));
    L.pike = L.pushup >= 4 ? 1 : 0;
    const sq = +t.squats || 0; L.squat = sq >= 30 ? 2 : sq >= 10 ? 1 : 0; L.lunge = sq >= 30 ? 1 : 0;
    const pl = +t.plank || 0; L.plank = pl >= 60 ? 2 : pl >= 20 ? 1 : 0;
    const sp = Math.min(+t.sideL || 0, +t.sideR || 0); L.sideplank = (!t.sideKnees && sp >= 20) ? 1 : 0;
    if (useBar !== false) {
      const h = t.hangSupported ? 0 : (+t.hang || 0), sc = +t.scap || 0;
      L.hang = t.hangSupported || h < 10 ? 0 : h < 30 ? 1 : 2;
      L.pullup = t.hangSupported || h < 10 ? 0 : h < 20 ? 1 : (sc >= 8 && h >= 40) ? 3 : sc >= 3 ? 2 : 1;
    }
    return L;
  }

  // ---------- adaptive coach ----------
  const uid = () => Math.random().toString(36).slice(2, 10);
  function hasPending(state, key) { return (state.suggestions || []).some((s) => s.key === key && s.status === 'pending'); }
  function famHistory(state, f) {
    return (state.workouts || []).filter((w) => w.status === 'done' || w.status === 'partial').map((w) => ({ date: w.date, sets: (w.sets || []).filter((s) => s.fam === f && !s.skipped) })).filter((x) => x.sets.length).sort((a, b) => (a.date < b.date ? -1 : 1));
  }
  function perfOf(sets) {
    const tgt = sets.reduce((a, s) => a + (s.target || 0), 0), act = sets.reduce((a, s) => a + Math.min((s.actual || 0), (s.target || 0) * 1.5), 0);
    return { perf: tgt ? act / tgt : 1, maxes: sets.filter((s) => s.rir === 'max').length, easy: sets.filter((s) => s.rir === 'easy').length, n: sets.length, ex: sets[0] && sets[0].ex };
  }
  function suggestAfterWorkout(state, log) {
    const out = []; const date = log.date; const wi = trainingWeekIndex(state, date);
    const fams = Array.from(new Set((log.sets || []).map((s) => s.fam).filter((f) => f && P.families[f])));
    fams.forEach((f) => {
      const F = P.families[f]; const hist = famHistory(state, f); if (!hist.length) return;
      const last = perfOf(hist[hist.length - 1].sets), prev = hist.length > 1 ? perfOf(hist[hist.length - 2].sets) : null;
      const lvl = currentLevel(state, f); const exName = EX[last.ex] ? EX[last.ex].name : F.name;
      if (last.perf < 0.8 || (last.maxes >= 2 && last.perf < 1)) {
        const key = 'down:' + f;
        if (hasPending(state, key)) return;
        if (lvl > 0 && F.ladder[lvl] === last.ex) out.push({ key, type: 'level', fam: f, delta: -1, title: 'Make ' + exName + ' easier', reason: 'You completed ' + Math.round(last.perf * 100) + '% of the target' + (last.maxes ? ' and ' + last.maxes + ' set(s) were at maximum effort' : '') + '. Switching to ' + EX[F.ladder[lvl - 1]].name + ' keeps every rep high quality so you keep progressing without grinding to failure.' });
        else out.push({ key, type: 'dose', fam: f, mult: 0.8, days: 14, title: 'Reduce the ' + exName + ' target by 20%', reason: 'You completed ' + Math.round(last.perf * 100) + '% of the target. A slightly lower target for two weeks lets you build up with good form.' });
        return;
      }
      if (lvl >= F.ladder.length - 1 || F.ladder[lvl] !== last.ex) return;
      const easyNow = last.perf >= 1 && last.maxes === 0 && last.easy >= Math.ceil(last.n / 2);
      const goodTwice = prev && prev.ex === last.ex && last.perf >= 1 && prev.perf >= 1 && last.maxes === 0 && prev.maxes === 0;
      const planAhead = plannedLevel(state, f, wi) > lvl;
      const key = 'up:' + f;
      if (hasPending(state, key)) return;
      if ((planAhead && last.perf >= 1 && last.maxes === 0) || (easyNow && prev && prev.ex === last.ex && prev.easy >= Math.ceil(prev.n / 2) && prev.perf >= 1)) {
        out.push({ key, type: 'level', fam: f, delta: +1, title: 'Progress to ' + EX[F.ladder[lvl + 1]].name, reason: (planAhead ? 'The plan moves this exercise on this week, and ' : 'You are ahead of plan: ') + 'you hit every target on ' + exName + (easyNow ? ' with reps to spare' : ' in your last two sessions') + ' and logged no maximum-effort sets.' + (f === 'pullup' ? ' ' + P.criteria.pullup : '') });
      }
    });
    if (log.rpe >= 9) {
      const recent = (state.workouts || []).filter((w) => w.status !== 'skipped' && w.rpe).slice(-2);
      if (recent.length === 2 && recent.every((w) => w.rpe >= 9) && !hasPending(state, 'lighter')) out.push({ key: 'lighter', type: 'rounds', delta: -1, days: 7, title: 'Take a lighter week', reason: 'Your last two workouts felt 9–10 out of 10. One round fewer on each circuit for 7 days lets you recover and come back stronger.' });
    }
    if (log.pain) out.push({ key: 'pain:' + log.id, type: 'pain', area: log.pain.area, title: 'Look after your ' + (log.pain.area || 'injury'), reason: 'You reported pain' + (log.pain.ex ? ' during ' + (EX[log.pain.ex] ? EX[log.pain.ex].name : 'an exercise') : '') + '. Stop any exercise that causes sharp pain. Accepting adds a limitation so the app swaps exercises that load this area. If the pain is sharp, persists beyond a week or comes with swelling, see a GP or physiotherapist.' });
    return out.map((s) => Object.assign({ id: uid(), status: 'pending', created: date }, s));
  }
  function suggestAfterRun(state, log) {
    const out = [];
    if (log.completed !== 'yes' && log.mode !== 'lowimpact') out.push({ key: 'runrep:' + log.id, type: 'info', title: 'Repeat this run next time', reason: 'You didn’t complete every interval, so your next run will be the same session – exactly what the NHS plan recommends. No need to do anything.' });
    else if (log.completed === 'yes' && log.rpe >= 9 && !hasPending(state, 'runrepeat')) out.push({ key: 'runrepeat', type: 'run', delta: -1, title: 'Repeat this run before moving on?', reason: 'You finished, but it felt ' + log.rpe + '/10. Repeating it once lets your legs and lungs catch up before the next step.' });
    if (log.mode === 'lowimpact') out.push({ key: 'li:' + log.id, type: 'info', title: 'Indoor session logged', reason: 'Great for your heart and lungs. Your next run repeats this Couch to 5K session outdoors so impact tolerance keeps pace.' });
    if (log.pain) out.push({ key: 'pain:' + log.id, type: 'pain', area: log.pain.area, title: 'Look after your ' + (log.pain.area || 'injury'), reason: 'You reported pain while running. Accepting adds a limitation: runs switch to the low-impact version and affected exercises are swapped. See a GP or physiotherapist if pain is sharp, persists or affects how you walk.' });
    return out.map((s) => Object.assign({ id: uid(), status: 'pending', created: log.date }, s));
  }
  function suggestOnOpen(state, today) {
    const out = [];
    if (today < P.start) return out;
    // missed strength sessions in the last 3 days
    for (let k = 1; k <= 3; k++) {
      const d = D.add(today, -k); if (d < P.start) continue;
      day(state, d).items.filter((it) => it.k === 'strength' || it.k === 'assess' || it.k === 'familiar').forEach((it) => {
        if (itemStatus(state, it, d, today) !== 'missed') return; const key = 'missed:' + it.id; if ((state.suggestions || []).some((s) => s.key === key)) return;
        if (it.k === 'familiar') { out.push({ key, type: 'missed', itemId: it.id, from: d, options: [], title: 'Technique practice on ' + D.nice(d) + ' wasn’t logged', reason: 'No problem – it was optional. Your workouts use the same exercises, so just take the first round of each one slowly and focus on form. Tap Skip it to clear this note.' }); return; }
        const options = validDays(state, it, today).slice(0, 3);
        out.push({ key, type: 'missed', itemId: it.id, from: d, options, title: 'Missed ' + labelItem(it) + ' on ' + D.nice(d), reason: options.length ? 'Don’t double up. You can move it to a day that isn’t next to another strength day, or skip it and carry on – both are fine.' : 'There’s no safe day to fit it in without back-to-back strength days, so the best option is to skip it and carry on.' });
      });
    }
    // two or more strength sessions missed in the last 7 days → repeat last week's targets
    const missed7 = keyItemsBetween(state, D.add(today, -7) < P.start ? P.start : D.add(today, -7), D.add(today, -1)).filter(({ date, it }) => it.k === 'strength' && itemStatus(state, it, date, today) === 'missed').length;
    if (missed7 >= 2 && !(state.suggestions || []).some((s) => s.key === 'weekshift:' + today.slice(0, 7) && s.status !== 'declined') && !hasPending(state, 'weekshift')) out.push({ key: 'weekshift', type: 'weekShift', delta: -1, title: 'Repeat last week’s targets', reason: 'You missed ' + missed7 + ' strength workouts in the last week. Repeating the previous week’s reps and rounds is safer than jumping ahead.' });
    // long gap without running
    const lastRun = (state.runs || []).filter((r) => r.completed === 'yes').map((r) => r.date).sort().pop();
    const firstRunDay = D.add(P.start, 1);
    const gapFrom = lastRun || firstRunDay;
    if (today > D.add(gapFrom, 8) && runPointer(state) >= 3 && !hasPending(state, 'runback')) out.push({ key: 'runback', type: 'run', delta: -3, title: 'Go back one Couch to 5K week', reason: 'It’s been more than a week since your last completed run. Stepping back a week protects your shins, knees and Achilles while your fitness returns.' });
    // wellbeing check-ins
    const ci = (state.checkins || []).filter((c) => D.diff(today, c.date) <= 4).sort((a, b) => (a.date < b.date ? -1 : 1));
    const last3 = ci.slice(-3);
    if (last3.filter((c) => +c.soreness >= 7).length >= 2 && !hasPending(state, 'sore')) out.push({ key: 'sore', type: 'rounds', delta: -1, days: 7, title: 'Ease off for a few days', reason: 'You’ve reported soreness of 7/10 or more on two recent days. One round fewer per circuit for a week (and an easy walk instead of a run if your legs are very sore) gives your body time to adapt.' });
    if (ci.slice(-4).filter((c) => +c.sleepH && +c.sleepH < 6).length >= 3 && !hasPending(state, 'sleep')) out.push({ key: 'sleep', type: 'info', title: 'Prioritise sleep this week', reason: 'Three recent nights under 6 hours. Sleep drives recovery, appetite control and performance – consider an earlier night, and choose easier variations if you feel flat.' });
    if (ci.slice(-4).filter((c) => +c.energy && +c.energy <= 2).length >= 3 && !hasPending(state, 'energy')) out.push({ key: 'energy', type: 'rounds', delta: -1, days: 5, title: 'Low energy – lighter sessions', reason: 'Your energy has been low on several recent days. A lighter few days is the smart call; check you’re eating enough, especially protein and carbohydrate around training.' });
    return out.map((s) => Object.assign({ id: uid(), status: 'pending', created: today }, s));
  }
  function labelItem(it) { return it.k === 'strength' ? 'Workout ' + it.w : it.k === 'run' ? 'your run' : it.k === 'assess' ? 'the assessment' : it.k === 'familiar' ? 'technique practice' : it.k; }
  // a day is valid for a moved strength-type item if it has no strength item and neither neighbour does
  function validDays(state, it, today) {
    const out = []; const isStr = (d) => day(state, d).items.some((x) => (x.k === 'strength' || x.k === 'assess' || x.k === 'familiar') && x.id !== it.id);
    for (let k = 0; k <= 3; k++) {
      const d = D.add(today, k);
      if (dayNum(d) > 60 || dayNum(d) < 1) continue;
      if (day(state, d).items.some((x) => x.id === it.id)) continue; // already on this day
      if (isStr(d) || isStr(D.add(d, -1)) || isStr(D.add(d, 1))) continue;
      if (day(state, d).items.some((x) => x.k === 'final')) continue;
      out.push(d);
    }
    return out;
  }
  function applySuggestion(state, s, choice) {
    const today = choice && choice.today;
    if (s.type === 'level') { state.levels = state.levels || {}; const F = P.families[s.fam]; const cur = currentLevel(state, s.fam); state.levels[s.fam] = Math.max(0, Math.min(F.ladder.length - 1, cur + s.delta)); }
    else if (s.type === 'dose') { state.doseMods = state.doseMods || []; state.doseMods.push({ fam: s.fam, mult: s.mult, until: D.add(today || s.created, s.days || 14) }); }
    else if (s.type === 'rounds') { state.volMods = state.volMods || []; state.volMods.push({ rounds: s.delta, from: today || s.created, until: D.add(today || s.created, s.days || 7) }); }
    else if (s.type === 'weekShift') { state.weekShifts = state.weekShifts || []; state.weekShifts.push({ from: today || s.created, delta: s.delta }); }
    else if (s.type === 'run') { state.runAdjust = (state.runAdjust || 0) + s.delta; if (runPointer(state) < 0) state.runAdjust -= runPointer(state); }
    else if (s.type === 'missed') { if (choice && choice.to) { state.moves = (state.moves || []).filter((m) => m.id !== s.itemId); state.moves.push({ id: s.itemId, from: s.from, to: choice.to }); } else { state.skips = state.skips || {}; state.skips[s.itemId] = 'skipped'; } }
    else if (s.type === 'pain') { state.injuries = state.injuries || []; state.injuries.push({ id: uid(), area: s.area || 'other', note: 'Added from a pain report', from: today || s.created, until: D.add(today || s.created, 7), active: true }); }
    s.status = 'accepted'; s.decided = today || s.created; if (choice && choice.to) s.choice = choice.to;
    return state;
  }

  // ---------- achievements ----------
  function achievements(state, today) {
    const got = {}; const sets = [].concat(...(state.workouts || []).map((w) => (w.sets || []).map((s) => Object.assign({ date: w.date }, s))));
    const tests = state.tests || []; const runs = (state.runs || []).filter((r) => r.completed === 'yes');
    const first = (arr) => arr.map((x) => x.date).sort()[0];
    const set = (id, d) => { if (d) got[id] = d; };
    set('assess', first(tests.filter((t) => t.kind === 'initial')));
    const ws = (state.workouts || []).filter((w) => w.status === 'done' && (w.type === 'strength' || w.type === 'familiar')).sort((a, b) => (a.date < b.date ? -1 : 1));
    set('first_workout', ws[0] && ws[0].date); set('workouts10', ws[9] && ws[9].date); set('workouts20', ws[19] && ws[19].date);
    const rs = runs.slice().sort((a, b) => (a.date < b.date ? -1 : 1)); set('first_run', rs[0] && rs[0].date); set('runs10', rs[9] && rs[9].date);
    set('pushups10', first(sets.filter((s) => ['pushup', 'tempo_pushup', 'decline_pushup', 'cg_pushup'].includes(s.ex) && s.actual >= 10).concat(tests.filter((t) => !t.pushupsKnees && +t.pushups >= 10))));
    set('plank30', first(sets.filter((s) => s.ex === 'plank' && s.actual >= 30).concat(tests.filter((t) => +t.plank >= 30))));
    set('plank60', first(sets.filter((s) => s.ex === 'plank' && s.actual >= 60).concat(tests.filter((t) => +t.plank >= 60))));
    set('hang30', first(sets.filter((s) => (s.ex === 'dead_hang' || s.ex === 'active_hang') && s.actual >= 30).concat(tests.filter((t) => !t.hangSupported && +t.hang >= 30))));
    set('first_negative', first(sets.filter((s) => /^negative/.test(s.ex) && s.actual >= 1)));
    set('first_pullup', first(sets.filter((s) => s.ex === 'pullup' && s.actual >= 1).concat(tests.filter((t) => +t.pullups >= 1))));
    const cont = (sec) => first(rs.filter((r) => r.mode !== 'lowimpact' && (runLongest(P.runAt(r.sessionIdx)) + (r.extendedSec || 0)) >= sec));
    set('run10', cont(600)); set('run20', cont(1200)); set('run30', cont(1800));
    set('run5k', first(rs.filter((r) => +r.distanceKm >= 5 && r.continuous)));
    const w1 = keyItemsBetween(state, '2027-01-04', '2027-01-10'); const w1done = w1.filter(({ date, it }) => itemStatus(state, it, date, today) === 'done');
    if (w1done.length >= 5) set('first_week', w1done.map((x) => x.date).sort()[4]);
    if (dayNum(today) >= 30 && (ws.length + rs.length) >= 10) set('halfway', D.add(P.start, 29));
    const wl = firstLast(state, 'waistCm'); if (wl.first != null && wl.last != null && wl.last <= wl.first - 2) set('waist2', wl.lastDate);
    const st = stats(state, today); if (st.bestStreak >= 10) set('streak10', today);
    set('complete', first(tests.filter((t) => t.kind === 'final60').concat((state.finalReview ? [{ date: state.finalReview.date }] : []))));
    const stored = state.achievements || {}; Object.keys(got).forEach((k) => { if (!stored[k]) stored[k] = got[k]; });
    return stored;
  }

  // ---------- sunrise / sunset (NOAA-style approximation) ----------
  function sunTimes(date, lat, lon) {
    lat = lat == null ? 54.597 : lat; lon = lon == null ? -5.930 : lon;
    const rad = Math.PI / 180; const J = D.parse(date).getTime() / 86400000 + 2440587.5 + 0.5;
    const n = Math.round(J - 2451545.0 + 0.0008);
    const Js = n - lon / 360; const M = (357.5291 + 0.98560028 * Js) % 360;
    const C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    const lam = (M + C + 180 + 102.9372) % 360;
    const Jt = 2451545.0 + Js + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * lam * rad);
    const dec = Math.asin(Math.sin(lam * rad) * Math.sin(23.44 * rad));
    const cosH = (Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad;
    const toDate = (jd) => new Date((jd - 2440587.5) * 86400000);
    return { rise: toDate(Jt - H / 360), set: toDate(Jt + H / 360) };
  }

  // ---------- nutrition ----------
  function energy(p) {
    if (!p.weightKg || !p.heightCm || !p.age) return null;
    const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'female' ? -161 : 5);
    const f = { sedentary: 1.2, light: 1.375, moderate: 1.55, very: 1.725 }[p.activity || 'moderate'] || 1.55;
    const tdee = bmr * f; const target = Math.max(Math.round(bmr / 10) * 10, Math.round((tdee - 400) / 10) * 10);
    return { bmr: Math.round(bmr), tdee: Math.round(tdee), target, low: Math.round((tdee - 500) / 10) * 10, high: Math.round((tdee - 300) / 10) * 10, protein: Math.round(1.6 * p.weightKg), proteinLow: Math.round(1.2 * p.weightKg), proteinHigh: Math.round(2.2 * p.weightKg) };
  }

  const E = { D, dayNum, weekOf, phaseOf, PHASE_NAMES, baseDay, day, dayType, isKey, itemStatus, dayStatus, logFor, runPointer, runCompletedCount, runItems, runSessionFor, originalRunIndex, runTotalSec, runLongest, runRunSec,
    startLevels, currentLevel, trainingWeekIndex, plannedLevel, chooseVariation, doseFor, workSec, secPerRep, routineSteps, routineSec, buildWorkout, buildFamiliar, estimate, circuitSec,
    stats, weightSeries, avg7, firstLast, testOf, levelsFromTest, suggestAfterWorkout, suggestAfterRun, suggestOnOpen, applySuggestion, validDays, achievements, sunTimes, energy, activeLimits, labelItem, keyItemsBetween };
  root.ENGINE = E;
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
