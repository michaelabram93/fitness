/* Program definition: schedule template, workouts, progressions, Couch to 5K, assessments. */
(function (root) {
  'use strict';
  const P = {};
  P.name = 'Michael\u2019s 60-Day Fitness Challenge';
  P.start = '2027-01-01'; P.end = '2027-03-01'; P.days = 60;

  P.phases = [
    { id: 1, name: 'Assessment & familiarisation', from: 1, to: 3, dates: '1–3 January', colour: '#3b82f6',
      focus: 'Record where you are starting from, learn every movement and complete your first Couch to 5K run.',
      workouts: 'Initial assessment on Day 1 (submaximal tests – nothing to exhaustion), first run on Day 2, a light technique session on Day 3.',
      running: 'NHS Couch to 5K Week 1, Run 1 on Saturday 2 January: 1-minute runs with 90-second walks.',
      expect: 'No fitness change yet – the aim is a safe, confident start and honest baseline numbers.',
      ready: 'Move on when the assessment is logged and you can perform each Week 1 exercise with good form.',
      struggleEx: 'Use the easier variation shown on each exercise. If any test movement is painful, skip it and note it.',
      struggleRun: 'Walk the run intervals at a brisk pace if needed and repeat Week 1 – this is completely normal.' },
    { id: 2, name: 'Foundations', from: 4, to: 17, dates: '4–17 January', colour: '#14b8a6',
      focus: 'Build the habit, connective-tissue tolerance and technique: 3 short full-body workouts and 3 runs a week, with 2 rest days and 1 recovery day.',
      workouts: '2 rounds of each circuit, stopping every set with 3–4 reps in reserve (RIR). Reps rise slightly in week 2.',
      running: 'Couch to 5K Weeks 1–2 (60 s then 90 s run intervals).',
      expect: 'Better movement control, less soreness after sessions and easier walk–run intervals. Strength gains now are mostly your nervous system learning the movements.',
      ready: 'Ready for Phase 3 when you complete most sets at the target with good form and runs feel manageable (effort 6/10 or less).',
      struggleEx: 'Drop to the easier variation or reduce reps by 20%. Never push to failure.',
      struggleRun: 'Repeat the run (the app will offer this). It is fine to repeat a whole week.' },
    { id: 3, name: 'Strength & muscular endurance', from: 18, to: 31, dates: '18–31 January', colour: '#8b5cf6',
      focus: 'Add a third round to the main strength circuit and start harder variations once you are ready. Mid-point check on Wednesday 27 January.',
      workouts: 'Circuit 1 rises to 3 rounds; target 2–3 reps in reserve. Pull-up work moves from hangs to assisted chin-ups.',
      running: 'Couch to 5K Weeks 3–4 (runs of 90 s, 3 min and then 5 min).',
      expect: 'Noticeably more push-ups, longer planks and hangs, and the 5-minute runs becoming possible.',
      ready: 'Ready for Phase 4 when you are hitting targets with 2+ reps in reserve and recovering within 48 hours.',
      struggleEx: 'Keep the same variation for another week and accept any “easier” suggestion the app makes.',
      struggleRun: 'Repeat Week 4 before moving to Week 5 – the jump to longer runs is the hardest part of the plan.' },
    { id: 4, name: 'Progressive overload & cardio development', from: 32, to: 45, dates: '1–14 February', colour: '#f97316',
      focus: 'Harder variations (tempo push-ups, pike push-ups, single-leg work) and Couch to 5K Weeks 5–6, including your first 20- and 25-minute runs.',
      workouts: '3 rounds of the main circuit at 1–2 reps in reserve. Slow (eccentric) work such as negative chin-ups begins if you have met the milestones.',
      running: 'Couch to 5K Weeks 5–6. Week 5 Run 3 is your first continuous 20 minutes.',
      expect: 'Running continuously for 20 minutes is realistic now; strength continues to climb. Waist measurement often starts to move.',
      ready: 'Ready for Phase 5 when the 20–25 minute runs feel conversational and soreness settles between sessions.',
      struggleEx: 'Use the previous variation with the new tempo, or reduce to 2 rounds for a week.',
      struggleRun: 'Repeat Week 5 or 6 – many people do. If you cannot finish a run, walk briefly and repeat that run next time.' },
    { id: 5, name: 'Consolidation & progress towards 5 km', from: 46, to: 59, dates: '15–28 February', colour: '#ef4444',
      focus: 'Consolidate strength gains, build running endurance (25–30 minute runs) and taper into the final assessments.',
      workouts: 'Peak volume in week 7, then 2 rounds in week 8 (taper). Final strength tests on Friday 26 February.',
      running: 'Couch to 5K Weeks 7–8 and the first Week 9 run (30 minutes).',
      expect: 'Running 25–30 minutes without stopping is a realistic target; your first unassisted pull-up is possible but not guaranteed.',
      ready: 'You are ready for the final assessment when you have had at least one easy day before each test.',
      struggleEx: 'Stay at your current level – consolidation is still progress.',
      struggleRun: 'Repeat the current week. The 5 km target simply moves into the follow-on plan.' },
    { id: 6, name: 'Final assessment & review', from: 60, to: 60, dates: '1 March', colour: '#3b82f6',
      focus: 'Final measurements, a 30-minute continuous run (with an optional 5 km attempt if ready) and your 60-day report.',
      workouts: 'No strength workout – strength tests were completed on Friday 26 February.',
      running: 'Your current Couch to 5K session – on schedule this is a Week 9, 30-minute run.',
      expect: 'A clear before-and-after picture across strength, running, body measurements and consistency.',
      ready: 'Then carry straight on with the follow-on plan from 2 March.',
      struggleEx: 'N/A', struggleRun: 'Run/walk is fine – record what you did honestly.' }
  ];
  P.phaseCommon = {
    missed: 'Missed a session? Never double up. Runs simply move to your next run day (the app does this automatically). For a missed strength workout, either do it on the next day that is not next to another strength day, or skip it and carry on. If you miss a whole week, repeat the previous week’s targets.',
    recovery: 'Take an extra rest day if you have: soreness that is still 7/10 or worse after 72 hours, unusually poor sleep, a resting heart rate 7+ beats above normal for several days, heavy legs on easy runs, low mood or motivation, or any pain that changes how you move.'
  };

  // ---------- progression families (ladders, doses per variation, planned weekly steps) ----------
  // dose arrays: training weeks 1..8 (reps, or seconds for timed exercises; per side where the exercise is unilateral)
  P.families = {
    squat: { name: 'Squat', ladder: ['box_squat', 'squat', 'tempo_squat', 'pause_squat'], start: 1, steps: [0, 0, 0, 0, 1, 1, 2, 2],
      dose: { box_squat: [8, 10, 10, 12, 12, 12, 12, 10], squat: [10, 12, 12, 15, 15, 15, 15, 12], tempo_squat: [8, 8, 10, 10, 10, 10, 10, 8], pause_squat: [8, 8, 10, 10, 10, 10, 10, 8] } },
    pushup: { name: 'Push-up', ladder: ['wall_pushup', 'incline_pushup', 'knee_pushup', 'pushup', 'tempo_pushup', 'decline_pushup'], start: 3, steps: [0, 0, 0, 0, 1, 1, 1, 1],
      dose: { wall_pushup: [10, 12, 12, 15, 15, 15, 15, 12], incline_pushup: [8, 10, 10, 12, 12, 12, 15, 12], knee_pushup: [6, 8, 8, 10, 10, 12, 12, 10], pushup: [5, 6, 6, 8, 8, 8, 10, 8], tempo_pushup: [4, 5, 5, 6, 6, 6, 8, 6], decline_pushup: [4, 5, 5, 6, 6, 6, 8, 6] } },
    hang: { name: 'Hang & grip', ladder: ['hang_supported', 'dead_hang', 'active_hang', 'scap_pullup'], start: 1, steps: [0, 0, 1, 1, 2, 2, 2, 2], bar: true, nobar: 'towel_pulldown',
      dose: { hang_supported: [20, 25, 25, 30, 30, 30, 30, 30], dead_hang: [10, 15, 15, 20, 20, 25, 25, 20], active_hang: [10, 10, 15, 15, 15, 20, 20, 15], scap_pullup: [5, 5, 6, 6, 8, 8, 8, 6], towel_pulldown: [8, 10, 10, 12, 12, 12, 12, 10] } },
    bridge: { name: 'Glute bridge', ladder: ['glute_bridge', 'pause_bridge', 'march_bridge', 'sl_bridge'], start: 0, steps: [0, 0, 1, 1, 2, 2, 3, 3],
      dose: { glute_bridge: [10, 12, 12, 12, 12, 12, 12, 10], pause_bridge: [6, 8, 8, 8, 8, 8, 8, 6], march_bridge: [5, 6, 6, 8, 8, 8, 8, 6], sl_bridge: [4, 5, 5, 6, 6, 6, 6, 5] } },
    ytw: { name: 'Upper back (Y-T-W)', ladder: ['ytw', 'ytw_hold'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { ytw: [3, 4, 4, 5, 5, 5, 5, 4], ytw_hold: [2, 3, 3, 3, 3, 3, 3, 3] } },
    deadbug: { name: 'Dead bug', ladder: ['deadbug_heel', 'deadbug', 'deadbug_hold'], start: 0, steps: [0, 0, 1, 1, 2, 2, 2, 2], dose: { deadbug_heel: [5, 6, 6, 8, 8, 8, 8, 6], deadbug: [5, 6, 6, 8, 8, 8, 8, 6], deadbug_hold: [4, 4, 4, 5, 5, 5, 5, 4] } },
    pike: { name: 'Pike push-up', ladder: ['pike_incline', 'pike_pushup', 'pike_elevated'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { pike_incline: [5, 6, 6, 8, 8, 8, 8, 6], pike_pushup: [4, 5, 5, 6, 6, 6, 8, 6], pike_elevated: [3, 4, 4, 5, 5, 5, 6, 5] } },
    snowangel: { name: 'Upper back (snow angel)', ladder: ['snow_angel', 'snow_angel_pause'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { snow_angel: [6, 8, 8, 10, 10, 10, 10, 8], snow_angel_pause: [5, 6, 6, 8, 8, 8, 10, 8] } },
    closepush: { name: 'Close-grip push-up', ladder: ['cg_incline', 'cg_knee', 'cg_pushup'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { cg_incline: [8, 10, 10, 12, 12, 12, 12, 10], cg_knee: [5, 6, 6, 8, 8, 8, 10, 8], cg_pushup: [3, 4, 4, 5, 5, 6, 6, 5] } },
    calf: { name: 'Calf raise', ladder: ['calf_raise', 'calf_raise_slow', 'calf_raise_step', 'sl_calf_raise'], start: 0, steps: [0, 0, 1, 1, 2, 2, 3, 3], dose: { calf_raise: [10, 12, 12, 12, 12, 12, 12, 10], calf_raise_slow: [8, 10, 10, 10, 10, 10, 10, 8], calf_raise_step: [10, 12, 12, 12, 12, 12, 12, 10], sl_calf_raise: [5, 6, 6, 6, 6, 6, 6, 5] } },
    sideplank: { name: 'Side plank', ladder: ['knee_side_plank', 'side_plank', 'side_plank_lift'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { knee_side_plank: [15, 20, 20, 25, 25, 25, 25, 20], side_plank: [10, 15, 15, 20, 20, 25, 25, 20], side_plank_lift: [10, 10, 15, 15, 15, 20, 20, 15] } },
    birddog: { name: 'Bird dog', ladder: ['birddog', 'birddog_hold'], start: 0, steps: [0, 0, 1, 1, 1, 1, 1, 1], dose: { birddog: [5, 6, 6, 8, 8, 8, 8, 6], birddog_hold: [4, 4, 5, 5, 5, 5, 5, 4] } },
    pullup: { name: 'Pull-up progression', ladder: ['hang_supported', 'dead_hang', 'scap_pullup', 'assisted_chinup', 'flexed_hang', 'negative_chinup', 'negative_pullup', 'pullup'], start: 2, steps: [0, 0, 1, 1, 2, 3, 3, 3], bar: true, nobar: 'towel_pulldown',
      dose: { hang_supported: [20, 25, 25, 30, 30, 30, 30, 30], dead_hang: [10, 15, 15, 20, 20, 25, 25, 20], scap_pullup: [5, 6, 6, 8, 8, 8, 8, 6], assisted_chinup: [4, 5, 5, 6, 6, 6, 8, 6], flexed_hang: [5, 5, 8, 8, 10, 10, 12, 10], negative_chinup: [2, 2, 2, 3, 3, 3, 3, 3], negative_pullup: [2, 2, 2, 3, 3, 3, 3, 3], pullup: [1, 1, 1, 1, 1, 2, 2, 2], towel_pulldown: [8, 10, 10, 12, 12, 12, 12, 10] } },
    lunge: { name: 'Split squat / lunge', ladder: ['split_squat_supported', 'split_squat', 'reverse_lunge', 'rfess'], start: 0, steps: [0, 0, 1, 1, 2, 2, 2, 2], dose: { split_squat_supported: [6, 8, 8, 8, 8, 8, 8, 6], split_squat: [6, 8, 8, 8, 8, 8, 8, 6], reverse_lunge: [6, 6, 8, 8, 8, 8, 8, 6], rfess: [5, 5, 6, 6, 6, 6, 6, 5] } },
    hinge: { name: 'Hip hinge / hamstrings', ladder: ['hip_hinge', 'ham_walkout', 'sl_rdl_supported', 'sl_rdl'], start: 0, steps: [0, 0, 1, 1, 1, 1, 2, 2], dose: { hip_hinge: [10, 12, 12, 12, 12, 12, 12, 10], ham_walkout: [5, 6, 6, 8, 8, 8, 8, 6], sl_rdl_supported: [6, 6, 8, 8, 8, 8, 8, 6], sl_rdl: [5, 6, 6, 6, 6, 6, 8, 6] } },
    plank: { name: 'Plank', ladder: ['knee_plank', 'plank', 'plank_taps'], start: 1, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { knee_plank: [20, 25, 30, 30, 35, 40, 45, 30], plank: [15, 20, 25, 30, 30, 35, 40, 30], plank_taps: [15, 20, 20, 25, 30, 30, 35, 25] } },
    revcrunch: { name: 'Reverse crunch', ladder: ['revcrunch', 'revcrunch_slow'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { revcrunch: [6, 8, 8, 10, 10, 10, 12, 10], revcrunch_slow: [5, 6, 6, 8, 8, 8, 10, 8] } },
    hipabd: { name: 'Hip abduction', ladder: ['hip_abduction', 'hip_abduction_hold'], start: 0, steps: [0, 0, 0, 0, 1, 1, 1, 1], dose: { hip_abduction: [6, 8, 8, 8, 8, 8, 8, 6], hip_abduction_hold: [5, 6, 6, 6, 6, 6, 6, 5] } }
  };
  P.criteria = {
    default: 'Ready to progress: you completed every set at the top of the target with good form and at least 2 reps (or 10 seconds) in reserve, in two sessions in a row, with no pain.',
    pullup: 'Pull-up milestones: supported hang 3 × 30 s → dead hang 30 s → scapular pull-ups 3 × 8 controlled → assisted chin-ups 3 × 6 with light leg help → flexed-arm hang 3 × 10 s → negative chin-ups 3 × 3 at 5 s each → negative pull-ups 3 × 3 at 6–8 s → first pull-up attempt.'
  };

  // ---------- workouts ----------
  P.workouts = {
    A: { name: 'Full Body A', focus: 'Squat · Push · Hang', circuits: [{ name: 'Circuit 1 – strength', fam: ['squat', 'pushup', 'hang'] }, { name: 'Circuit 2 – posterior chain & core', fam: ['bridge', 'ytw', 'deadbug'] }], cool: 'cd_A' },
    B: { name: 'Full Body B', focus: 'Shoulders · Upper back · Core', circuits: [{ name: 'Circuit 1 – strength', fam: ['pike', 'snowangel', 'closepush'] }, { name: 'Circuit 2 – calves & core', fam: ['calf', 'sideplank', 'birddog'] }], cool: 'cd_B' },
    C: { name: 'Full Body C', focus: 'Pull-up skill · Lunge · Hinge', circuits: [{ name: 'Circuit 1 – strength', fam: ['pullup', 'lunge', 'hinge'] }, { name: 'Circuit 2 – core & hips', fam: ['plank', 'revcrunch', 'hipabd'] }], cool: 'cd_C' }
  };
  // per training week 1..8
  P.rounds = { c1: [2, 2, 3, 3, 3, 3, 3, 2], c2: [2, 2, 2, 2, 2, 2, 2, 2] };
  P.rest = { ex: [20, 20, 20, 20, 20, 20, 20, 20], round1: [60, 60, 75, 75, 75, 75, 75, 75], round2: [45, 45, 45, 45, 45, 45, 45, 45], between: 40 };
  P.rir = ['3–4', '3', '2–3', '2', '2', '1–2', '1–2', '2–3'];

  // warm-ups & cool-downs: [exerciseId, dose (reps or seconds; per side if unilateral)]
  P.routines = {
    wu_strength: { name: 'Warm-up', items: [['march', 30], ['arm_circles', 30], ['cat_cow', 6], ['hip_hinge', 8], ['squat', 8], ['wall_scap_pushup', 8], ['leg_swings', 6]] },
    wu_postrun: { name: 'Short warm-up (after your run)', items: [['arm_circles', 30], ['cat_cow', 6], ['wall_scap_pushup', 8], ['hip_hinge', 6]] },
    wu_run: { name: 'Before you run (2 min)', items: [['leg_swings', 8], ['ankle_rocks', 8], ['march', 30]] },
    cd_A: { name: 'Cool-down', items: [['quad_stretch', 20], ['childs_pose', 40], ['doorway_chest', 30], ['wrist_stretch', 25]] },
    cd_B: { name: 'Cool-down', items: [['cross_shoulder', 20], ['doorway_chest', 30], ['calf_stretch', 20], ['childs_pose', 40]] },
    cd_C: { name: 'Cool-down', items: [['hipflexor_stretch', 20], ['ham_stretch', 20], ['knee_hug', 20], ['breathing', 30]] },
    cd_run: { name: 'After you run (stretches)', items: [['calf_stretch', 20], ['quad_stretch', 20], ['hipflexor_stretch', 20], ['ham_stretch', 20]] },
    recovery: { name: 'Mobility & recovery flow', items: [['march', 60], ['cat_cow', 8], ['childs_pose', 45], ['hipflexor_stretch', 30], ['knee_hug', 30], ['ham_stretch', 30], ['calf_stretch', 30], ['ankle_rocks', 10], ['doorway_chest', 30], ['cross_shoulder', 25], ['wrist_stretch', 30], ['breathing', 90]] }
  };

  // ---------- Couch to 5K (NHS) and continuation ----------
  function seq(pattern) { return pattern.map((x) => ({ t: x[0], s: x[1] })); }
  function rep(n, run, walk) { const o = []; for (let i = 0; i < n; i++) { o.push(['run', run]); if (i < n - 1) o.push(['walk', walk]); } return o; }
  const W = [];
  const add = (w, r, segs, note) => W.push({ code: 'W' + w + 'R' + r, week: w, run: r, title: 'Week ' + w + ' · Run ' + r, src: 'NHS Couch to 5K', warm: 300, cool: 300, segs: seq(segs), note: note || '' });
  for (let r = 1; r <= 3; r++) add(1, r, rep(8, 60, 90), 'Alternate 60 s running with 90 s walking.');
  for (let r = 1; r <= 3; r++) add(2, r, rep(6, 90, 120), 'Alternate 90 s running with 2 min walking.');
  for (let r = 1; r <= 3; r++) add(3, r, [['run', 90], ['walk', 90], ['run', 180], ['walk', 180], ['run', 90], ['walk', 90], ['run', 180]], 'Two sets of 90 s run, 90 s walk, 3 min run (3 min walk between).');
  for (let r = 1; r <= 3; r++) add(4, r, [['run', 180], ['walk', 90], ['run', 300], ['walk', 150], ['run', 180], ['walk', 90], ['run', 300]], '3 min and 5 min runs.');
  add(5, 1, [['run', 300], ['walk', 180], ['run', 300], ['walk', 180], ['run', 300]], 'Three 5-minute runs.');
  add(5, 2, [['run', 480], ['walk', 300], ['run', 480]], 'Two 8-minute runs.');
  add(5, 3, [['run', 1200]], 'Your first 20-minute continuous run.');
  add(6, 1, [['run', 300], ['walk', 180], ['run', 480], ['walk', 180], ['run', 300]], '5, 8 and 5 minute runs.');
  add(6, 2, [['run', 600], ['walk', 180], ['run', 600]], 'Two 10-minute runs.');
  add(6, 3, [['run', 1500]], 'Your first 25-minute run.');
  for (let r = 1; r <= 3; r++) add(7, r, [['run', 1500]], '25 minutes continuous.');
  for (let r = 1; r <= 3; r++) add(8, r, [['run', 1680]], '28 minutes continuous.');
  for (let r = 1; r <= 3; r++) add(9, r, [['run', 1800]], '30 minutes continuous.' + (r === 3 ? ' Couch to 5K graduation run!' : ''));
  // 5K bridge (follow-on): long run grows ~3 min a week until 5 km is covered at an easy pace
  const B = [];
  [33, 36, 39, 42].forEach((lng, i) => {
    const wk = 10 + i;
    B.push({ code: 'B' + wk + 'R1', week: wk, run: 1, title: '5K bridge · Week ' + wk + ' · Run 1', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', 1800]]), note: 'Easy 30 minutes at conversational pace.' });
    B.push({ code: 'B' + wk + 'R2', week: wk, run: 2, title: '5K bridge · Week ' + wk + ' · Run 2', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', 1800]]), note: 'Easy 30 minutes. Optional: a different, flatter route.' });
    B.push({ code: 'B' + wk + 'R3', week: wk, run: 3, title: '5K bridge · Week ' + wk + ' · Long run', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', lng * 60]]), note: 'Long run: ' + lng + ' minutes easy – or stop when you reach 5 km.', allowExtend: true });
  });
  const MAINT = [
    { code: 'M1', week: 14, run: 1, title: 'Maintain · Easy 30', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', 1800]]), note: 'Easy 30 minutes.' },
    { code: 'M2', week: 14, run: 2, title: 'Maintain · Easy 30', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', 1800]]), note: 'Easy 30 minutes.' },
    { code: 'M3', week: 14, run: 3, title: 'Maintain · 5 km (parkrun or solo)', src: 'Follow-on', warm: 300, cool: 300, segs: seq([['run', 2400]]), note: 'Run 5 km at an easy pace – parkrun is ideal.', allowExtend: true }
  ];
  P.runs = W.concat(B);
  P.maintain = MAINT;
  P.runAt = function (i) { if (i < P.runs.length) return P.runs[i]; return MAINT[(i - P.runs.length) % 3]; };

  // ---------- assessments ----------
  P.tests = [
    { key: 'pushups', name: 'Controlled push-ups', ex: 'pushup', unit: 'reps', how: 'Practise 2 reps, rest 60 s. Then do push-ups at a steady 2-second lowering, chest to about a fist from the floor. Stop when your form breaks or you feel only 1–2 good reps are left (effort 8/10). If you cannot do 3 standard push-ups, test knee push-ups instead and tick “on knees”.', alt: 'knees' },
    { key: 'squats', name: 'Controlled squats (to chair touch)', ex: 'box_squat', unit: 'reps', how: 'Squat at a steady 2-second lowering until your bottom lightly touches a standard chair, then stand. Stop at form breakdown or effort 8/10. Maximum 50.' },
    { key: 'plank', name: 'Forearm plank', ex: 'plank', unit: 's', how: 'Hold a forearm plank with a straight body. Stop when your hips start to sag or rise, or at 120 s. Use the timer.' },
    { key: 'sideL', name: 'Side plank – left side down', ex: 'side_plank', unit: 's', how: 'Full side plank if you can; tick “on knees” if you use the kneeling version. Stop at form loss or 60 s.', alt: 'knees' },
    { key: 'sideR', name: 'Side plank – right side down', ex: 'side_plank', unit: 's', how: 'As above on the other side.', alt: 'knees' },
    { key: 'hang', name: 'Dead hang', ex: 'dead_hang', unit: 's', how: 'Check the bar first. Hang with straight arms (bend your knees to lift your feet). Lower your feet before your grip fails. Stop at 60 s. If you cannot hold 5 s, test a supported hang and tick “supported”.', alt: 'supported', bar: true },
    { key: 'scap', name: 'Scapular pull-ups', ex: 'scap_pullup', unit: 'reps', how: 'Controlled scapular pull-ups with straight arms. Stop at form loss or 10 reps.', bar: true },
    { key: 'pullups', name: 'Unassisted pull-ups', ex: 'pullup', unit: 'reps', how: 'Final assessment only: after the tests above and 3 minutes’ rest, make 1–3 attempts with 2–3 minutes between. Record your best.', bar: true, finalOnly: true }
  ];
  P.bodyFields = [
    { key: 'weightKg', name: 'Body weight', unit: 'weight', req: true },
    { key: 'waistCm', name: 'Waist', unit: 'length', req: true, how: 'Halfway between the bottom of your ribs and the top of your hip bones, after a normal breath out (NHS/NICE method).' },
    { key: 'chestCm', name: 'Chest (optional)', unit: 'length', how: 'Around the fullest part of the chest, arms relaxed.' },
    { key: 'armCm', name: 'Upper arm (optional)', unit: 'length', how: 'Relaxed, halfway between shoulder and elbow, same arm each time.' },
    { key: 'thighCm', name: 'Thigh (optional)', unit: 'length', how: 'Halfway between hip crease and kneecap, same leg each time.' },
    { key: 'restHr', name: 'Resting heart rate (optional)', unit: 'bpm', how: 'On waking, before getting up: count your pulse for 30 s and double it.' }
  ];

  // ---------- achievements (beginner-appropriate) ----------
  P.achievements = [
    { id: 'assess', icon: '📋', name: 'Baseline set', desc: 'Complete the initial assessment' },
    { id: 'first_workout', icon: '💪', name: 'First workout', desc: 'Complete your first calisthenics workout' },
    { id: 'first_run', icon: '👟', name: 'First run', desc: 'Complete your first Couch to 5K run' },
    { id: 'first_week', icon: '📅', name: 'First full week', desc: 'Complete at least 5 of the 6 sessions in training week 1' },
    { id: 'workouts10', icon: '🔟', name: '10 workouts', desc: 'Complete 10 strength workouts' },
    { id: 'workouts20', icon: '🏅', name: '20 workouts', desc: 'Complete 20 strength workouts' },
    { id: 'runs10', icon: '🏃', name: '10 runs', desc: 'Complete 10 runs' },
    { id: 'pushups10', icon: '⬇️', name: '10 push-ups', desc: '10 consecutive standard push-ups in one set or test' },
    { id: 'plank30', icon: '⏱️', name: '30-second plank', desc: 'Hold a forearm plank for 30 s' },
    { id: 'plank60', icon: '🧱', name: '60-second plank', desc: 'Hold a forearm plank for 60 s' },
    { id: 'hang30', icon: '🪝', name: '30-second hang', desc: 'Hold a full dead hang for 30 s' },
    { id: 'first_negative', icon: '🐢', name: 'First negative', desc: 'Complete a controlled negative chin-up or pull-up' },
    { id: 'first_pullup', icon: '🏆', name: 'First pull-up', desc: 'Complete an unassisted pull-up' },
    { id: 'run10', icon: '🔥', name: '10 minutes running', desc: 'Run continuously for 10 minutes' },
    { id: 'run20', icon: '⚡', name: '20 minutes running', desc: 'Run continuously for 20 minutes' },
    { id: 'run30', icon: '🌟', name: '30 minutes running', desc: 'Run continuously for 30 minutes' },
    { id: 'run5k', icon: '🎽', name: '5 km', desc: 'Run 5 km without stopping' },
    { id: 'halfway', icon: '🌓', name: 'Halfway', desc: 'Reach Day 30 still training' },
    { id: 'waist2', icon: '📏', name: 'Waist –2 cm', desc: 'Waist measurement 2 cm below your starting measurement' },
    { id: 'streak10', icon: '🔗', name: '10-session streak', desc: '10 scheduled sessions in a row (rest days never break a streak)' },
    { id: 'complete', icon: '🎉', name: '60 days complete', desc: 'Complete the final assessment on Day 60' }
  ];

  root.PROGRAM = P;
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
