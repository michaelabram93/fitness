/* Pose definitions for every exercise illustration (original, generated in code). Floor is y = 0, up is negative. */
(function (root) {
  'use strict';
  const Fig = root.Fig; const L = Fig.L;
  const SH = L.ankle + L.shin + L.thigh; // standing hip height (91)
  const solve = (p, v) => Fig.solve(p, v || 'side');
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const M = (a, b) => Object.assign(clone(a), b || {});

  function stand(o) { return M({ root: [0, -SH], tl: -90, tu: -90, hd: -90, a1: [97, 92], a2: [84, 88], l1: [90, 90, 0], l2: [92, 92, 0] }, o); }
  // pose with root replaced by solved pelvis (removes anchor) so different anchors can be blended
  function fix(p, v) { const J = solve(p, v); const o = clone(p); o.root = J.pelvis; delete o.anchor; return o; }
  function shift(p, dx, dy) { const o = clone(p); o.root = [o.root[0] + dx, o.root[1] + dy]; if (o.anchor) o.anchor.p = [o.anchor.p[0] + dx, o.anchor.p[1] + dy]; if (o.ik) for (const k in o.ik) o.ik[k].t = [o.ik[k].t[0] + dx, o.ik[k].t[1] + dy]; return o; }

  // straight body line (planks, push-ups). theta = direction from feet to head.
  function body(theta, pivot, o) {
    o = o || {}; const b = theta + 180; let p;
    if (pivot === 'knee') p = { root: [0, 0], tl: theta, tu: theta, hd: theta + 4, l1: [b, 200, 200], l2: [b + 1, 203, 203], anchor: { j: 'kn1', p: [o.x || 0, -6] } };
    else p = { root: [0, 0], tl: theta, tu: theta, hd: theta + 4, l1: [b, b, theta + 90], l2: [b + 1.2, b + 1.2, theta + 91], anchor: { j: 'toe1', p: [o.x || 0, o.y || 0] } };
    return p;
  }
  function thetaFor(make, shY) { let lo = -85, hi = 25; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; const J = solve(make(m)); if (J.sh1[1] < shY) lo = m; else hi = m; } return (lo + hi) / 2; }

  function pushIll(pivot, o) {
    o = o || {};
    const mk = (t) => body(t, pivot, o);
    const top = mk(thetaFor(mk, o.topY == null ? -58 : o.topY));
    const bot = mk(thetaFor(mk, o.botY == null ? -27 : o.botY));
    const J = solve(top);
    const hx = J.sh1[0] + (o.handDx || 0), hy = o.handY == null ? -4.5 : o.handY;
    const ik = { a1: { t: [hx, hy], s: 1 }, a2: { t: [hx - 2, hy], s: 1 } };
    [top, bot].forEach((p) => { p.ik = clone(ik); p.a1 = [90, 90, o.handA == null ? 0 : o.handA]; p.a2 = [90, 90, o.handA == null ? 0 : o.handA]; });
    return { top, bot, hx, hy, J };
  }

  const I = {};
  const arrowSh = (dx) => [{ j: 'sh1', off: [dx == null ? 40 : dx, 0], bend: 0 }];

  // ---------- PUSH ----------
  (function () {
    // wall push-up
    const mk = (t) => ({ root: [0, 0], tl: t, tu: t, hd: t + 6, l1: [t + 180, t + 180, 0], l2: [t + 181, t + 181, 0], anchor: { j: 'ball1', p: [12, 0] } });
    const a = mk(-77), b = mk(-66); const Ja = solve(a);
    const wx = Ja.sh1[0] + 53, wy = Ja.sh1[1] + 2;
    const ik = { a1: { t: [wx, wy], s: 1 }, a2: { t: [wx - 1, wy + 3], s: 1 } };
    a.ik = clone(ik); b.ik = clone(ik); a.a1 = a.a2 = b.a1 = b.a2 = [0, 0, -90];
    I.wall_pushup = { kf: [a, b], ar: 1.2, arrows: [{ j: 'neck', off: [-4, -34], bend: 0 }], props: [{ t: 'wall', x: wx + 4, y1: -200 }], fit: [[wx + 10, -150]] };
    I.wall_scap_pushup = { kf: [M(a, { shp: 5 }), M(a, { shp: -4 })], ar: 1.2, arrows: [{ j: 'sh1', off: [0, -30], bend: 0 }], props: [{ t: 'wall', x: wx + 4, y1: -200 }], fit: [[wx + 10, -150]], captions: ['Push the wall away: upper back rounds', 'Let chest sink: shoulder blades squeeze'] };
  })();
  (function () {
    const r = pushIll('toe', { topY: -108, botY: -76, handY: -58.5 });
    const sx = r.hx - 14;
    I.incline_pushup = { kf: [r.top, r.bot], arrows: arrowSh(42), props: [{ t: 'stairs', x: sx - 52, n: 3, h: 18, d: 26 }] };
    I.cg_incline = M(I.incline_pushup, { inset: 'hands-close' });
    I.cg_incline.props = I.incline_pushup.props;
  })();
  (function () {
    const r = pushIll('knee', { topY: -58.5, botY: -26 });
    I.knee_pushup = { kf: [r.top, r.bot], arrows: arrowSh(40), props: [{ t: 'mat', x1: -60, x2: 120 }] };
    I.cg_knee = { kf: I.knee_pushup.kf, arrows: arrowSh(40), props: I.knee_pushup.props, inset: 'hands-close' };
  })();
  (function () {
    const r = pushIll('toe', { topY: -58.5, botY: -26 });
    I.pushup = { kf: [r.top, r.bot], arrows: arrowSh(40), props: [{ t: 'mat', x1: -20, x2: 165 }] };
    I.tempo_pushup = I.pushup; I.cg_pushup = { kf: r.top && [r.top, r.bot], arrows: arrowSh(40), props: I.pushup.props, inset: 'hands-close' };
    const d = pushIll('toe', { topY: -60, botY: -30, y: -18, x: 0 });
    I.decline_pushup = { kf: [d.top, d.bot], arrows: arrowSh(40), props: [{ t: 'step', x: -28, w: 34, h: 18 }] };
    // shoulder taps (high plank, near hand taps far shoulder)
    const top = clone(r.top); const tap = clone(r.top); const Jt = solve(top);
    tap.ik.a1 = { t: [Jt.sh1[0] + 3, Jt.sh1[1] + 7], s: 1 };
    I.plank_taps = { kf: [top, tap], seq: [[0, 0.6], [1, 0.6], [1, 0.4], [0, 0.6], [0, 0.6]], arrows: [{ j: 'wr1', off: [10, 0], bend: -0.3, k: 0 }], props: I.pushup.props, panels: [0, 1], captions: ['Start: high plank', 'Tap opposite shoulder'] };
  })();
  // forearm planks
  (function () {
    const plankPose = (pivot) => { const mk = (t) => body(t, pivot); const p = mk(thetaFor(mk, -35.5)); const J = solve(p); p.ik = { a1: { t: [J.sh1[0] + 25, -5], s: 1 }, a2: { t: [J.sh1[0] + 23, -5], s: 1 } }; p.a1 = [90, 0, 0]; p.a2 = [90, 0, 0]; return p; };
    const full = plankPose('toe'); const Jf = solve(full);
    const kneeRaw = plankPose('knee'); const Jk = solve(kneeRaw);
    const knee = fix(shift(kneeRaw, Jf.sh1[0] - Jk.sh1[0], 0)); knee.ik = full.ik;
    const fullFixed = fix(full);
    I.plank = { kf: [knee, fullFixed], captions: ['Set up on knees', 'Hold: straight line'], arrows: [{ j: 'pelvis', off: [0, -22], bend: 0.1 }], props: [{ t: 'mat', x1: -20, x2: 165 }], thumb: 1 };
    const kneeOnly = clone(knee);
    const kneeDown = clone(knee); kneeDown.root = [kneeDown.root[0] - 2, kneeDown.root[1] + 9]; kneeDown.tl += 10; kneeDown.l1 = [kneeDown.l1[0] + 12, 200, 200]; kneeDown.l2 = [kneeDown.l2[0] + 12, 203, 203];
    I.knee_plank = { kf: [kneeDown, kneeOnly], captions: ['Kneel on forearms', 'Hold: knees to head in line'], arrows: [{ j: 'pelvis', off: [0, -22], bend: 0 }], props: [{ t: 'mat', x1: -60, x2: 120 }], thumb: 1 };
  })();
  // pike push-ups
  (function () {
    // root-based pike: feet (ankle) and hands fixed, hips travel forward as the head lowers in front of the hands
    function pike(ankle, hand, r0, t0, h0, r1, t1, h1) {
      const ik = { a1: { t: hand, s: 1 }, a2: { t: [hand[0] - 2, hand[1]], s: 1 }, l1: { t: ankle, s: -1 }, l2: { t: [ankle[0] - 2, ankle[1]], s: -1 } };
      const mk = (r, t, h) => ({ root: r, tl: t, tu: t, hd: h, ik: clone(ik), a1: [90, 90, 0], a2: [90, 90, 0], l1: [0, 0, 35], l2: [0, 0, 36] });
      return [mk(r0, t0, h0), mk(r1, t1, h1)];
    }
    I.pike_pushup = { kf: pike([-2, -17], [70, -4.5], [34, -88], 45, 62, [54, -80], 70, 85), arrows: [{ j: 'head', off: [16, -4], bend: 0 }], props: [{ t: 'mat', x1: -20, x2: 110 }], captions: ['Hips high, arms straight', 'Lower head just in front of hands'] };
    I.pike_incline = { kf: pike([-2, -17], [74, -22.5], [30, -92], 25, 50, [44, -87.6], 50, 75), arrows: [{ j: 'head', off: [16, -4], bend: 0 }], props: [{ t: 'step', x: 58, w: 42, h: 18 }], captions: ['Hands on bottom stair, hips high', 'Lower head towards the step'] };
    I.pike_elevated = { kf: pike([-2, -33], [70, -4.5], [40, -96], 58, 75, [63, -82], 80, 92), arrows: [{ j: 'head', off: [16, -4], bend: 0 }], props: [{ t: 'step', x: -20, w: 36, h: 18 }], captions: ['Feet on bottom stair, hips high', 'Lower head in front of hands'] };
  })();

  // ---------- BAR ----------
  (function () {
    const BX = 6, BY = -184, WY = BY + 4.5;
    const props = [{ t: 'bar', x: BX, y: BY }];
    const AR = 1.05;
    const fitB = [[BX, BY - 8]];
    const hangPose = (o) => M({ root: [0, -78], tl: -90, tu: -90, hd: -88, shr: 5, ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 } }, a1: [-90, -90, -90], a2: [-90, -90, -90], l1: [93, 172, 112], l2: [97, 176, 116] }, o);
    const dead = hangPose();
    const active = hangPose({ root: [0, -84.5], shr: -1.5 });
    I.dead_hang = { kf: [M(dead, { root: [0, -74], ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [16, -7], s: -1 }, l2: { t: [12, -7], s: -1 } }, l1: [0, 0, 0], l2: [0, 0, 0] }), dead], captions: ['Grip with feet still down', 'Lift feet: hang'], props, fit: fitB, thumb: 1, arrows: [] };
    I.dead_hang.kf[1] = M(dead, { ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [-38, -30], s: -1 }, l2: { t: [-41, -27], s: -1 } }, l1: [0, 0, 120], l2: [0, 0, 124] });
    const sup = M(dead, { root: [0, -76], ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [18, -7], s: -1 }, l2: { t: [14, -7], s: -1 } }, l1: [0, 0, 0], l2: [0, 0, 0] });
    I.hang_supported = { kf: [M(sup, { root: [0, -82], shr: 0 }), sup], captions: ['Stand, grip the bar', 'Bend knees: legs take some weight'], props, fit: fitB, thumb: 1, arrows: [{ j: 'pelvis', off: [-28, 0], bend: 0 }] };
    const legsBack = (p) => M(p, { ik: Object.assign({}, p.ik, { l1: { t: [p.root[0] - 38, p.root[1] + 48], s: -1 }, l2: { t: [p.root[0] - 41, p.root[1] + 51], s: -1 } }), l1: [0, 0, 120], l2: [0, 0, 124] });
    const deadB = legsBack(dead), activeB = legsBack(active);
    I.active_hang = { kf: [deadB, activeB], captions: ['Relaxed hang', 'Active: shoulders down'], props, fit: fitB, arrows: [{ j: 'neck', off: [-26, 0], bend: 0 }] };
    I.scap_pullup = { kf: [deadB, activeB], captions: ['Hang, arms straight', 'Pull shoulder blades down'], props, fit: fitB, arrows: [{ j: 'neck', off: [-26, 0], bend: 0 }], ecc: false };
    // top of chin-up
    const top = (o) => M({ root: [-5, -122], tl: -92, tu: -95, hd: -80, shr: -1, ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 } }, a1: [0, 0, -90], a2: [0, 0, -90] }, o);
    const chair = { t: 'chair', x: -36, h: 44, dir: -1 };
    const t1 = top({ ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [-16, -51], s: -1 }, l2: { t: [-20, -51], s: -1 } } });
    const t2 = top({ ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [-40, -76], s: -1 }, l2: { t: [-43, -73], s: -1 } }, l1: [0, 0, 120], l2: [0, 0, 124] });
    I.flexed_hang = { kf: [t1, t2], captions: ['Step up: chin over bar', 'Feet off: hold'], props: [chair].concat(props), fit: fitB, thumb: 1, arrows: [{ j: 'an1', off: [0, 0], bend: 0.2 }], inset: 'grip-chin' };
    const mid = M(t2, { root: [-3, -100], tu: -93, hd: -86, ik: { a1: { t: [BX, WY], s: 1 }, a2: { t: [BX - 2, WY], s: 1 }, l1: { t: [-40, -54], s: -1 }, l2: { t: [-43, -51], s: -1 } } });
    I.iso_hold_90 = { kf: [t2, mid], captions: ['From the top', 'Hold with elbows at 90°'], props: [chair].concat(props), fit: fitB, thumb: 1, arrows: [{ j: 'pelvis', off: [-30, 0], bend: 0 }], inset: 'grip-chin' };
    const bottom = M(deadB, { ik: Object.assign({}, deadB.ik, { l1: { t: [-38, -30], s: -1 }, l2: { t: [-41, -27], s: -1 } }) });
    const t3 = M(t2, {}); t3.ik.l1 = { t: [-38, -74], s: -1 }; t3.ik.l2 = { t: [-41, -71], s: -1 };
    I.negative_chinup = { kf: [t3, bottom], captions: ['Start at the top', 'Lower slowly (3–5 s)'], props: [chair].concat(props), fit: fitB, arrows: [{ j: 'pelvis', off: [-34, 0], bend: 0 }], inset: 'grip-chin' };
    I.negative_pullup = M(I.negative_chinup, { inset: 'grip-pull' }); I.negative_pullup.props = I.negative_chinup.props;
    const ab = M(deadB, { ik: Object.assign({}, deadB.ik, { l1: { t: [-14, -51], s: -1 }, l2: { t: [-40, -30], s: -1 } }), l1: [0, 0, 0] });
    const at = M(t1, { ik: Object.assign({}, t1.ik, { l1: { t: [-14, -51], s: -1 }, l2: { t: [-40, -76], s: -1 } }), l1: [0, 0, 0], l2: [0, 0, 124] });
    I.assisted_chinup = { kf: [ab, at], captions: ['Hang, one foot on chair', 'Pull up, leg helps'], props: [M(chair, { x: -32 })].concat(props), fit: fitB, ecc: false, arrows: [{ j: 'pelvis', off: [-34, 0], bend: 0 }], inset: 'grip-chin' };
    I.assisted_pullup = M(I.assisted_chinup, { inset: 'grip-pull' }); I.assisted_pullup.props = I.assisted_chinup.props;
    I.pullup = { kf: [bottom, t3], captions: ['Dead hang', 'Pull: chin over bar'], props, fit: fitB, ecc: false, arrows: [{ j: 'pelvis', off: [-34, 0], bend: 0 }], inset: 'grip-pull' };
    ['dead_hang', 'hang_supported', 'active_hang', 'scap_pullup', 'flexed_hang', 'iso_hold_90', 'negative_chinup', 'negative_pullup', 'assisted_chinup', 'assisted_pullup', 'pullup'].forEach((k) => { I[k].ar = AR; });
  })();

  // ---------- TOP VIEW (prone) ----------
  (function () {
    const prone = (a1, a2) => ({ root: [0, 0], tl: 0, tu: 0, hd: 0, a1, a2, l1: [176, 178, 180], l2: [184, 182, 180], sc: { l1: [1, 1, 0.8], l2: [1, 1, 0.8] } });
    const mat = { t: 'matTop', x1: -110, x2: 140, y1: -62, y2: 62 };
    I.ytw = { view: 'back', top: true, kf: [prone([38, 38, 38], [-38, -38, -38]), prone([90, 90, 90], [-90, -90, -90]), prone([118, 28, 28], [-118, -28, -28])], panels: [0, 1, 2], captions: ['Y', 'T', 'W'], props: [mat], seq: [[0, 0.5], [0, 1.4], [1, 1], [1, 1.4], [2, 1], [2, 1.4], [0, 1.2]], fit: [[-110, -62], [140, 62]] };
    I.snow_angel = { view: 'back', top: true, kf: [prone([168, 172, 172], [-168, -172, -172]), prone([90, 90, 90], [-90, -90, -90]), prone([22, 16, 16], [-22, -16, -16])], panels: [0, 1, 2], captions: ['Arms by sides', 'Sweep wide', 'Overhead'], props: [mat], seq: [[0, 0.6], [1, 1.3], [2, 1.3], [2, 0.6], [1, 1.3], [0, 1.3], [0, 0.4]], arrows: [{ j: 'wr1', bend: 0.25 }, { j: 'wr2', bend: -0.25 }], fit: [[-110, -62], [140, 62]] };
    const ta = prone([12, 8, 8], [-12, -8, -8]), tb = prone([112, 22, 22], [-112, -22, -22]);
    I.towel_pulldown = { view: 'back', top: true, kf: [ta, tb], props: (J) => [mat, { t: 'towel', a: J.hd1, b: J.hd2, front: true }], ecc: false, arrows: [{ j: 'wr1', bend: 0.2 }], fit: [[-110, -62], [140, 62]], captions: ['Arms overhead, towel taut', 'Pull elbows to ribs'] };
  })();

  // ---------- SQUAT / LUNGE / HINGE ----------
  (function () {
    const feet = { l1: { t: [0, -7], s: -1 }, l2: { t: [-3, -7], s: -1 } };
    const up = stand({ ik: clone(feet), a1: [80, 72], a2: [84, 76] });
    const down = { root: [-24, -49], tl: -46, tu: -55, hd: -28, ik: clone(feet), a1: [2, -2, -2], a2: [5, 1, 1], l1: [0, 0, 0], l2: [0, 0, 0] };
    I.squat = { kf: [up, down], arrows: [{ j: 'pelvis', off: [-30, 0], bend: 0.12 }] };
    I.tempo_squat = I.squat; I.pause_squat = I.squat;
    const boxDown = M(down, { root: [-24, -52] });
    I.box_squat = { kf: [up, boxDown], arrows: [{ j: 'pelvis', off: [-30, -10], bend: 0.12 }], props: [{ t: 'chair', x: -68, h: 42, dir: -1 }] };
    // split squat: front foot near (l1), rear foot far on toes (l2)
    const ss = (root, extra) => M({ root, tl: -90, tu: -90, hd: -88, ik: { l1: { t: [30, -7], s: -1 }, l2: { t: [-62, -16], s: -1 } }, l1: [0, 0, 0], l2: [0, 0, 40], a1: [118, 28], a2: [62, 152] }, extra);
    I.split_squat = { kf: [ss([-15, -77]), ss([-12, -50])], ar: 1.3, arrows: [{ j: 'pelvis', off: [36, -30], bend: 0 }] };
    const sup = (root, hy) => ss(root, { a1: [0, 0, -90], ik: { l1: { t: [30, -7], s: -1 }, l2: { t: [-62, -16], s: -1 }, a1: { t: [60, hy], s: 1 } } });
    I.split_squat_supported = { kf: [sup([-15, -77], -118), sup([-12, -50], -96)], ar: 1.3, arrows: [{ j: 'pelvis', off: [-46, -8], bend: 0 }], props: [{ t: 'door', x: 64 }], captions: ['Hold a door frame lightly', 'Lower straight down'] };
    const rl0 = M(stand({ root: [26, -89] }), { ik: { l1: { t: [30, -7], s: -1 }, l2: { t: [26, -7], s: -1 } }, a1: [118, 28], a2: [62, 152] });
    const rl1 = ss([8, -78], { ik: { l1: { t: [30, -7], s: -1 }, l2: { t: [-22, -26], s: -1 } }, l2: [0, 0, 25] });
    const rl2 = ss([-12, -50]);
    I.reverse_lunge = { kf: [rl0, rl1, rl2], ar: 1.3, panels: [0, 2], captions: ['Stand tall', 'Step back and lower'], seq: [[0, 0.5], [1, 0.8], [2, 1.2], [2, 0.4], [1, 0.8], [0, 0.8], [0, 0.4]], arrows: [{ j: 'an2', bend: -0.25, k: 0, k2: 2 }, { j: 'pelvis', off: [-34, -6], bend: 0, k: 0, k2: 2 }] };
    const rf = (root) => M({ root, tl: -88, tu: -88, hd: -86, ik: { l1: { t: [30, -7], s: -1 }, l2: { t: [-62, -34], s: -1 } }, l1: [0, 0, 0], l2: [0, 0, 40], a1: [118, 28], a2: [62, 152] });
    I.rfess = { kf: [rf([-16, -79]), rf([-14, -52])], ar: 1.3, arrows: [{ j: 'pelvis', off: [36, -30], bend: 0 }], props: [{ t: 'step', x: -78, w: 32, h: 18 }] };
    // hinge: arms hang, hips push back, flat back
    const hh0 = stand({ ik: clone(feet), a1: [93, 91], a2: [88, 89] });
    const hh1 = { root: [-20, -86], tl: -32, tu: -28, hd: -14, ik: clone(feet), a1: [88, 90], a2: [92, 92], l1: [0, 0, 0], l2: [0, 0, 0] };
    I.hip_hinge = { kf: [hh0, hh1], ar: 1.3, arrows: [{ j: 'pelvis', off: [-18, 0], bend: 0.1 }, { j: 'head', off: [12, -6], bend: -0.25 }], captions: ['Stand tall, soft knees', 'Push hips back, flat back'] };
    const wallX = 74;
    const sl0 = stand({ ik: { l1: { t: [0, -7], s: -1 }, a1: { t: [wallX - 4, -128], s: 1 } }, a1: [0, 0, -90], l2: [92, 92, 0] });
    const sl1 = { root: [-14, -85], tl: -8, tu: -5, hd: 8, ik: { l1: { t: [0, -7], s: -1 }, a1: { t: [wallX - 4, -92], s: 1 } }, a1: [0, 0, -90], a2: [95, 92], l1: [0, 0, 0], l2: [178, 178, 88] };
    I.sl_rdl_supported = { kf: [sl0, sl1], arrows: [{ j: 'an2', bend: -0.3 }], props: [{ t: 'wall', x: wallX, y1: -190 }] };
    const sr0 = stand({ ik: { l1: { t: [0, -7], s: -1 } }, a1: [96, 92], l2: [92, 92, 0] });
    const sr1 = { root: [-14, -85], tl: -8, tu: -5, hd: 8, ik: { l1: { t: [0, -7], s: -1 } }, a1: [84, 86], a2: [92, 92], l1: [0, 0, 0], l2: [178, 178, 88] };
    I.sl_rdl = { kf: [sr0, sr1], arrows: [{ j: 'an2', bend: -0.3 }, { j: 'wr1', off: [10, 0], bend: 0.2 }] };
  })();

  // ---------- SUPINE (head on the left) ----------
  (function () {
    const shA = [-48, -11];
    const sup = (o) => M({ root: [0, -11], tl: 180, tu: 180, hd: 182, a1: [4, 0, 0], a2: [6, 0, 0], l1: [-90, 0, -90], l2: [-92, -2, -92], anchor: { j: 'sh1', p: shA } }, o);
    const feet = (x) => ({ l1: { t: [x, -7], s: -1 }, l2: { t: [x - 3, -7], s: -1 } });
    const bDown = sup({ ik: feet(30), l1: [0, 0, 0], l2: [0, 0, 0] });
    const bUp = sup({ tl: 140, tu: 160, ik: feet(30), l1: [0, 0, 0], l2: [0, 0, 0], a1: [14, 0, 0], a2: [16, 0, 0] });
    const mat = { t: 'mat', x1: -95, x2: 95 };
    I.glute_bridge = { kf: [bDown, bUp], ecc: false, arrows: [{ j: 'pelvis', off: [0, -22], bend: 0 }], props: [mat] };
    I.pause_bridge = I.glute_bridge;
    const Ju = solve(bUp);
    const march = M(bUp, { ik: { l1: { t: [Ju.pelvis[0] + 10, Ju.pelvis[1] - 48], s: -1 }, l2: { t: [33, -7], s: -1 } }, l1: [0, 0, -80] });
    I.march_bridge = { kf: [bUp, march], arrows: [{ j: 'an1', bend: 0.3 }], props: [mat], captions: ['Hold the bridge', 'Lift one knee, hips level'] };
    const slDown = sup({ ik: { l2: { t: [33, -7], s: -1 } }, l1: [-32, -32, -122], l2: [0, 0, 0] });
    const slUp = sup({ tl: 142, tu: 161, ik: { l2: { t: [28, -7], s: -1 } }, l1: [-30, -30, -120], l2: [0, 0, 0], a1: [14, 0, 0], a2: [16, 0, 0] });
    I.sl_bridge = { kf: [slDown, slUp], ecc: false, arrows: [{ j: 'pelvis', off: [0, -26], bend: 0 }], props: [mat] };
    // hamstring walkout
    const w0 = M(bUp, { ik: feet(30) });
    const w1 = sup({ tl: 164, tu: 172, ik: { l1: { t: [72, -7], s: -1 }, l2: { t: [69, -7], s: -1 } }, l1: [0, 0, -55], l2: [0, 0, -55], a1: [10, 0, 0], a2: [12, 0, 0] });
    I.ham_walkout = { kf: [w0, w1], arrows: [{ j: 'an1', off: [0, 12], bend: 0.1 }], props: [M(mat, { x2: 130 })], captions: ['Bridge, heels close', 'Walk heels out, hips up'] };
    // dead bug
    const db0 = M(sup({ a1: [-90, -90, -90], a2: [-93, -93, -93] }), { anchor: undefined, root: [0, -11] }); delete db0.anchor;
    const db1 = M(db0, { l1: [-46, 44, -46] });
    I.deadbug_heel = { kf: [db0, db1], arrows: [{ j: 'an1', bend: 0.2 }], props: [mat], captions: ['Arms up, knees at 90°', 'Lower one heel to tap'] };
    const db2 = M(db0, { l1: [-9, -9, -82], a2: [192, 192, 192] });
    I.deadbug = { kf: [db0, db2], arrows: [{ j: 'an1', bend: 0.25 }, { j: 'wr2', bend: -0.25 }], props: [mat], captions: ['Arms up, knees at 90°', 'Reach opposite arm and leg away'] };
    I.deadbug_hold = I.deadbug;
    // reverse crunch
    const rc0 = sup({ a1: [4, 0, 0], a2: [6, 0, 0], l1: [-92, -2, -92], l2: [-95, -5, -95] });
    const rc1 = sup({ tl: 196, tu: 178, a1: [4, 0, 0], a2: [6, 0, 0], l1: [-128, -32, -122], l2: [-131, -35, -125] });
    I.revcrunch = { kf: [rc0, rc1], ecc: false, arrows: [{ j: 'kn1', off: [8, -8], bend: -0.3 }], props: [mat], captions: ['Knees over hips', 'Curl hips off the floor'] };
    I.revcrunch_slow = I.revcrunch;
    // stretches
    const hs0 = M(db0, { l1: [-42, -42, -132], l2: [1, 1, -89] }); const Jh0 = solve(hs0);
    const hs1 = M(db0, { l1: [-72, -72, -162], l2: [1, 1, -89] }); const Jh1 = solve(hs1);
    const along = (J, f) => [J.pelvis[0] + (J.ball1[0] - J.pelvis[0]) * f, J.pelvis[1] + (J.ball1[1] - J.pelvis[1]) * f];
    hs0.ik = { a1: { t: along(Jh0, 0.55), s: -1 }, a2: { t: along(Jh0, 0.55), s: -1 } }; hs1.ik = { a1: { t: along(Jh1, 0.55), s: -1 }, a2: { t: along(Jh1, 0.55), s: -1 } };
    I.ham_stretch = { kf: [hs0, hs1], arrows: [{ j: 'an1', bend: 0.2 }], props: (J) => [mat, { t: 'towel', a: J.wr1, b: J.ball1, front: true }], captions: ['Towel around foot', 'Raise straight leg gently'], thumb: 1 };
    const kh0 = M(db0, { l1: [-100, -20, -110], l2: [1, 1, -89] }); const Jk0 = solve(kh0);
    const kh1 = M(db0, { l1: [-128, -38, -128], l2: [1, 1, -89] }); const Jk1 = solve(kh1);
    const below = (J) => [J.kn1[0] + (J.an1[0] - J.kn1[0]) * 0.25, J.kn1[1] + (J.an1[1] - J.kn1[1]) * 0.25];
    kh0.ik = { a1: { t: below(Jk0), s: -1 }, a2: { t: below(Jk0), s: -1 } }; kh1.ik = { a1: { t: below(Jk1), s: -1 }, a2: { t: below(Jk1), s: -1 } };
    I.knee_hug = { kf: [kh0, kh1], arrows: [{ j: 'kn1', bend: 0.2 }], props: [mat], thumb: 1 };
    const br0 = sup({ ik: Object.assign(feet(30), { a1: { t: [-14, -25], s: -1 }, a2: { t: [-32, -27], s: -1 } }), l1: [0, 0, 0], l2: [0, 0, 0] });
    const br1 = M(br0, {}); br1.ik.a1 = { t: [-14, -30], s: -1 }; br1.ik.a2 = { t: [-32, -29], s: -1 };
    I.breathing = { kf: [br0, br1], seq: [[0, 0.4], [1, 4], [1, 0.5], [0, 6]], captions: ['Breathe in: belly rises', 'Breathe out slowly'], props: [mat], arrows: [{ j: 'wr1', off: [0, -12], bend: 0 }], ecc: false };
  })();

  // ---------- QUADRUPED ----------
  (function () {
    const quad = (o) => M({ root: [0, -48], tl: -12, tu: -12, hd: -8, a1: [90, 90, 0], a2: [90, 90, 0], l1: [92, 180, 180], l2: [95, 183, 183] }, o);
    const q = quad(); const Jq = solve(q);
    const hands = { a1: { t: [Jq.sh1[0] + 1, -4.5], s: 1 }, a2: { t: [Jq.sh1[0] - 1, -4.5], s: 1 } };
    const mat = { t: 'mat', x1: -55, x2: 85 };
    I.birddog = { kf: [quad(), quad({ a1: [-4, -4, -4], l2: [178, 178, 92] })], arrows: [{ j: 'wr1', bend: -0.25 }, { j: 'an2', bend: 0.25 }], props: [mat], captions: ['Hands under shoulders, knees under hips', 'Reach opposite arm and leg'] };
    I.birddog_hold = I.birddog;
    const cow = quad({ tl: 0, tu: -24, hd: -38, ik: clone(hands) }), cat = quad({ tl: -30, tu: 6, hd: 62, ik: clone(hands) });
    I.cat_cow = { kf: [cow, cat], captions: ['Cow: chest forward, look up', 'Cat: round the back'], props: [mat], seq: [[0, 0.6], [1, 2], [1, 0.6], [0, 2]], arrows: [{ j: 'waist', off: [0, -24], bend: 0 }] };
    const wr0 = quad({ ik: clone(hands), a1: [0, 0, 180], a2: [0, 0, 180] });
    const wr1 = quad({ root: [-12, -46], tl: -6, tu: -6, ik: clone(hands), a1: [0, 0, 180], a2: [0, 0, 180] });
    wr0.ik.l1 = { t: [-42, -6], s: -1 }; wr0.ik.l2 = { t: [-45, -6], s: -1 }; wr1.ik.l1 = wr0.ik.l1; wr1.ik.l2 = wr0.ik.l2; wr0.l1 = wr0.l2 = wr1.l1 = wr1.l2 = [0, 0, 180];
    I.wrist_stretch = { kf: [wr0, wr1], captions: ['Fingers point to knees', 'Lean back gently'], props: [mat], arrows: [{ j: 'pelvis', off: [0, -24], bend: 0 }], thumb: 1 };
    // child's pose (kneeling)
    const ch0 = { root: [0, 0], tl: -86, tu: -88, hd: -86, a1: [97, 92], a2: [84, 88], l1: [22, 180, 180], l2: [24, 182, 182], anchor: { j: 'kn1', p: [34, -6] } };
    const ch1 = { root: [0, 0], tl: 12, tu: 16, hd: 34, a1: [6, 0, 0], a2: [8, 0, 0], l1: [22, 180, 180], l2: [24, 182, 182], anchor: { j: 'kn1', p: [34, -6] } };
    I.childs_pose = { kf: [fix(ch0), fix(ch1)], captions: ['Kneel, sit back', 'Fold forward, arms long'], props: [mat], thumb: 1, arrows: [{ j: 'head', off: [12, 0], bend: -0.3 }] };
  })();

  // ---------- STANDING MISC ----------
  (function () {
    // calf raise (wall in front)
    const cr = (fa) => M(stand({ anchor: { j: 'ball1', p: [12, 0] }, l1: [90, 90, fa], l2: [92, 92, fa], ik: { a1: { t: [44, -118], s: 1 } }, a1: [0, 0, -90] }));
    I.calf_raise = { kf: [cr(0), cr(-34)], ecc: false, arrows: [{ j: 'an1', off: [-18, 0], bend: 0 }], props: [{ t: 'wall', x: 48, y1: -200 }] };
    I.calf_raise_slow = I.calf_raise;
    const crs = (fa) => M(stand({ anchor: { j: 'ball1', p: [12, -18] }, l1: [90, 90, fa], l2: [92, 92, fa], ik: { a1: { t: [44, -136], s: 1 } }, a1: [0, 0, -90] }));
    I.calf_raise_step = { kf: [crs(24), crs(-34)], ecc: false, arrows: [{ j: 'an1', off: [-18, 0], bend: 0 }], props: [{ t: 'step', x: 6, w: 40, h: 18 }, { t: 'wall', x: 48, y1: -210 }] };
    const sls = (fa) => M(stand({ anchor: { j: 'ball1', p: [12, -18] }, l1: [90, 90, fa], l2: [98, 165, 105], ik: { a1: { t: [44, -136], s: 1 } }, a1: [0, 0, -90] }));
    I.sl_calf_raise = { kf: [sls(24), sls(-34)], ecc: false, arrows: [{ j: 'an1', off: [-18, 0], bend: 0 }], props: [{ t: 'step', x: 6, w: 40, h: 18 }, { t: 'wall', x: 48, y1: -210 }] };
    // tibialis raise: back against wall
    const tb = (fa) => ({ root: [0, 0], tl: -101, tu: -101, hd: -92, a1: [98, 92], a2: [96, 90], l1: [79, 79, fa], l2: [80, 80, fa], anchor: { j: 'heel1', p: [-5, 0] } });
    const Jt = solve(tb(0));
    I.tib_raise = { kf: [tb(0), tb(-28)], ecc: false, arrows: [{ j: 'toe1', off: [6, -6], bend: -0.3 }], props: [{ t: 'wall', x: Jt.sh1[0] - 21, y1: -200 }] };
    // march on the spot
    const mA = stand({ a1: [128, 100], a2: [52, 4], l1: [-2, 92, 12], l2: [90, 90, 0] });
    const mB = stand({ root: [0, -SH], a1: [52, 4], a2: [128, 100], l1: [90, 90, 0], l2: [-2, 92, 12] });
    I.march = { kf: [mA, mB], seq: [[0, 0.3], [1, 0.55], [1, 0.1], [0, 0.55], [0, 0.1]], captions: ['Knee up, opposite arm forward', 'Switch sides'], arrows: [{ j: 'kn1', off: [14, 0], bend: 0 }] };
    // leg swings
    const ls0 = stand({ ik: { l2: { t: [-2, -7], s: -1 } }, a1: [118, 28], a2: [62, 152], l1: [42, 52, -30] });
    const ls1 = stand({ ik: { l2: { t: [-2, -7], s: -1 } }, a1: [118, 28], a2: [62, 152], l1: [132, 128, 40] });
    I.leg_swings = { kf: [ls0, ls1], seq: [[0, 0.2], [1, 0.8], [0, 0.8]], captions: ['Swing forward', 'Swing back'], arrows: [{ j: 'an1', bend: 0.35 }] };
    // ankle rocks (knee to wall)
    const wallX = 50;
    const ar = (root) => M({ root, tl: -86, tu: -84, hd: -86, ik: { l1: { t: [22, -7], s: -1 }, l2: { t: [-44, -7], s: -1 }, a1: { t: [wallX - 4, -118], s: 1 }, a2: { t: [wallX - 5, -114], s: 1 } }, a1: [0, 0, -90], a2: [0, 0, -90], l1: [0, 0, 0], l2: [0, 0, 0] });
    I.ankle_rocks = { kf: [ar([-10, -81]), ar([2, -74])], arrows: [{ j: 'kn1', off: [0, -12], bend: 0 }], props: [{ t: 'wall', x: wallX, y1: -200 }], captions: ['Front foot near wall', 'Knee towards wall, heel down'] };
    // calf stretch (wall)
    const cs = (root, tl) => M({ root, tl, tu: tl + 2, hd: tl + 4, ik: { l1: { t: [26, -7], s: -1 }, l2: { t: [-48, -7], s: -1 }, a1: { t: [wallX + 4, -122], s: 1 }, a2: { t: [wallX + 3, -118], s: 1 } }, a1: [0, 0, -90], a2: [0, 0, -90], l1: [0, 0, 0], l2: [0, 0, 0] });
    I.calf_stretch = { kf: [cs([0, -82], -80), cs([10, -79], -72)], props: [{ t: 'wall', x: wallX + 8, y1: -200 }], captions: ['Hands on wall, back heel down', 'Lean in to feel the calf'], thumb: 1, arrows: [{ j: 'pelvis', off: [0, -30], bend: 0 }] };
    // standing quad stretch
    const q0 = stand({ ik: { l2: { t: [-2, -7], s: -1 }, a2: { t: [40, -122], s: 1 }, a1: { t: [6, -92], s: 1 } }, a2: [0, 0, -90], a1: [0, 0, 90] });
    const Jq = solve(M(q0, { l1: [92, -102, 172] }));
    const q1 = stand({ ik: { l2: { t: [-2, -7], s: -1 }, a2: { t: [40, -122], s: 1 }, a1: { t: [Jq.an1[0] - 1, Jq.an1[1] + 2], s: 1 } }, a2: [0, 0, -90], a1: [0, 0, 160], l1: [92, -102, 172] });
    I.quad_stretch = { kf: [q0, q1], props: [{ t: 'wall', x: 44, y1: -200 }], captions: ['Hold wall for balance', 'Heel towards bottom, knees together'], thumb: 1, arrows: [{ j: 'an1', bend: -0.3 }] };
    // half-kneeling hip flexor stretch
    const hk = (root) => ({ root, tl: -91, tu: -90, hd: -88, ik: { l1: { t: [44, -7], s: -1 }, l2: { t: [-38, -6], s: -1 } }, a1: [118, 28], a2: [62, 152], l1: [0, 0, 0], l2: [0, 0, 180] });
    I.hipflexor_stretch = { kf: [hk([0, -50]), hk([11, -49])], props: [{ t: 'mat', x1: -55, x2: 75 }], captions: ['Half-kneel, tall posture', 'Tuck pelvis, shift forward'], thumb: 1, arrows: [{ j: 'pelvis', off: [0, -16], bend: 0 }] };
    // doorway chest stretch
    const ds = (root, upA, stance, tl) => M({ root, tl, tu: tl + 3, hd: tl + 4, a1: [upA, -90, -90], a2: [96, 92], sc: { a1: [0.45, 1, 1] }, ik: { l1: { t: [stance, -7], s: -1 }, l2: { t: [-22, -7], s: -1 } }, l1: [0, 0, 0], l2: [0, 0, 0] });
    const d0 = ds([0, -89], 2, 16, -90); const Jd = solve(d0);
    I.doorway_chest = { kf: [d0, ds([22, -86], 178, 40, -82)], ar: 1.3, props: [{ t: 'door', x: Jd.el1[0] + 4 }], captions: ['Forearm on door frame, elbow at shoulder height', 'Step through until you feel the chest stretch'], thumb: 1, arrows: [{ j: 'neck', off: [0, -30], bend: 0 }] };
  })();

  // ---------- FRONT VIEW ----------
  (function () {
    const fstand = (o) => M({ root: [0, -SH], tl: -90, tu: -90, hd: -90, a1: [80, 86], a2: [100, 94], l1: [86, 88], l2: [94, 92] }, o);
    I.arm_circles = { view: 'front', kf: [fstand({ a1: [-12, -12, -12], a2: [192, 192, 192] }), fstand({ a1: [10, 10, 10], a2: [170, 170, 170] })], seq: [[0, 0.3], [1, 0.45], [0, 0.45]], props: (J, J0) => [{ t: 'circ', x: J0.hd1[0] + 6, y: J0.hd1[1] + 2, r: 9 }, { t: 'circ', x: J0.hd2[0] - 6, y: J0.hd2[1] + 2, r: 9 }], captions: ['Arms out wide', 'Small circles'], fit: [[-95, -150], [95, -150]] };
    const c0 = fstand(); const Jc = solve(c0, 'front');
    const c1 = fstand({ a1: [180, 180, 180], ik: { a2: { t: [Jc.sh1[0] - 30, Jc.sh1[1] + 5], s: 1 } } });
    c0.ik = { a2: { t: solve(c0, 'front').wr2, s: 1 } };
    I.cross_shoulder = { view: 'front', kf: [c0, c1], captions: ['Stand tall', 'Arm across chest, hold above elbow'], thumb: 1, arrows: [{ j: 'wr1', bend: 0.3 }] };
    // side-lying hip abduction (lying on right side, head left)
    const sl = (topLeg) => ({ root: [0, -19], tl: 180, tu: 180, hd: 186, a2: [182, 180, 180], a1: [96, 80], sc: { a1: [0.6, 0.62, 0.6] }, l2: [0, 0, 0], l1: [topLeg, topLeg, topLeg], });
    I.hip_abduction = { view: 'front', kf: [sl(13), sl(-24)], ecc: false, arrows: [{ j: 'an1', bend: -0.2 }], props: [{ t: 'mat', x1: -90, x2: 120 }], captions: ['Lie on side, legs stacked', 'Lift top leg, toes forward'] };
    I.hip_abduction_hold = I.hip_abduction;
    // side planks (front view, elbow anchored)
    const sp = (tor, leg, extra) => M({ root: [0, 0], tl: tor, tu: tor, hd: tor - 4, a2: [90, 120], a1: [tor - 186, tor - 172, tor - 172], sc: { a2: [1, 0.3, 0.4] }, l1: [leg - 2.5, leg - 2.5, leg], l2: [leg, leg, leg], anchor: { j: 'el2', p: [0, -5.5] } }, extra);
    const spUp = sp(201, 14), spDown = sp(224, 1);
    I.side_plank = { view: 'front', kf: [spDown, spUp], ecc: false, captions: ['Elbow under shoulder, hips down', 'Lift hips: straight line'], arrows: [{ j: 'pelvis', off: [0, 26], bend: 0 }], props: [{ t: 'mat', x1: -40, x2: 150 }], thumb: 1 };
    const kp = (tor, th, extra) => M({ root: [0, 0], tl: tor, tu: tor, hd: tor - 4, a2: [90, 120], a1: [tor - 186, tor - 172, tor - 172], sc: { a2: [1, 0.3, 0.4], l1: [1, 0.35, 0.5], l2: [1, 0.35, 0.5] }, l1: [th - 2, th + 150, th + 150], l2: [th, th + 152, th + 152], anchor: { j: 'el2', p: [0, -5.5] } }, extra);
    const kUp = kp(203, 22), kDown = kp(226, 6);
    I.knee_side_plank = { view: 'front', kf: [kDown, kUp], ecc: false, captions: ['Knees bent, hips down', 'Lift hips: knees to head in line'], arrows: [{ j: 'pelvis', off: [0, 26], bend: 0 }], props: [{ t: 'mat', x1: -40, x2: 110 }], thumb: 1 };
    const lift = M(spUp, { l1: [-4, -4, -4] });
    I.side_plank_lift = { view: 'front', kf: [spUp, lift], ecc: false, captions: ['Side plank', 'Raise top leg'], arrows: [{ j: 'an1', bend: -0.2 }], props: [{ t: 'mat', x1: -40, x2: 150 }], thumb: 1 };
  })();

  ['calf_raise', 'calf_raise_step', 'sl_calf_raise', 'tib_raise', 'march', 'leg_swings', 'ankle_rocks', 'calf_stretch', 'quad_stretch', 'squat', 'box_squat', 'cross_shoulder', 'sl_rdl_supported', 'sl_rdl'].forEach((k) => { if (I[k] && !I[k].ar) I[k].ar = 1.25; });
  root.ILL = I;
  if (typeof module !== 'undefined' && module.exports) module.exports = I;
})(typeof window !== 'undefined' ? window : globalThis);
