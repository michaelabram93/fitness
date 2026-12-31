/* Michael's 60-Day Fitness Challenge — original vector figure rig for exercise illustrations.
   All drawings are generated in code (no external images). */
(function (root) {
  'use strict';
  const L = { head: 10.5, neck: 6, tl: 22, tu: 28, upper: 30, fore: 25, hand: 8, thigh: 42, shin: 42, ankle: 7 };
  const W = { tl: 23, tu: 27, upper: 11, fore: 9.5, hand: 7.5, thigh: 16, shin: 12, foot: 7, neck: 9 };
  const COL = { near: '#2f4157', far: '#8d9db0', prim: '#ff5a36', sec: '#ffb547', arrow: '#2563eb',
    prop: '#cfd8e2', propLine: '#9fb0c2', floor: '#b9c5d1', mat: '#e3eaf2', towel: '#14b8a6', eye: '#ffffff' };
  const D2R = Math.PI / 180;
  const add = (p, a, l) => [p[0] + Math.cos(a * D2R) * l, p[1] + Math.sin(a * D2R) * l];
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / D2R;
  const rot = (p, a, v) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [p[0] + v[0] * c - v[1] * s, p[1] + v[0] * s + v[1] * c]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpA = (a, b, t) => { const d = ((((b - a) % 360) + 540) % 360) - 180; return a + d * t; };
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const P = (p) => f(p[0]) + ',' + f(p[1]);

  function ik2(Pt, T, l1, l2, s) {
    const dx = T[0] - Pt[0], dy = T[1] - Pt[1];
    const d = Math.hypot(dx, dy);
    const dd = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, d));
    const a = Math.atan2(dy, dx);
    const cosA = (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd);
    const A = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const M = [Pt[0] + l1 * Math.cos(a + s * A), Pt[1] + l1 * Math.sin(a + s * A)];
    const ea = Math.atan2(T[1] - M[1], T[0] - M[0]);
    return [M, [M[0] + l2 * Math.cos(ea), M[1] + l2 * Math.sin(ea)]];
  }

  function footPts(J, i, an, fa, fs, view) {
    J['an' + i] = an; J['fa' + i] = fa; J['fs' + i] = fs;
    if (view === 'side') {
      J['heel' + i] = rot(an, fa, [-5 * fs, 7]);
      J['ball' + i] = rot(an, fa, [12 * fs, 7]);
      J['toe' + i] = rot(an, fa, [17 * fs, 6]);
    } else {
      const kdir = ang(J['kn' + i], an);
      J['toe' + i] = add(an, kdir, 7 * fs + 2);
      J['heel' + i] = an; J['ball' + i] = J['toe' + i];
    }
  }

  function solve(p, view) {
    view = view || 'side';
    const J = {}; const sc = p.sc || {};
    J.pelvis = (p.root || [0, 0]).slice();
    const tl = p.tl == null ? -90 : p.tl, tu = p.tu == null ? tl : p.tu;
    J.waist = add(J.pelvis, tl, L.tl);
    J.neck = add(J.waist, tu, L.tu);
    const hd = p.hd == null ? tu : p.hd;
    J.head = add(J.neck, hd, L.neck + L.head);
    J.hdA = hd; J.tlA = tl; J.tuA = tu;
    let shb = add(J.waist, tu, L.tu * 0.84 + (p.shr || 0));
    if (p.shp) shb = add(shb, tu + 90, p.shp);
    if (view === 'side') { J.sh1 = shb; J.sh2 = shb.slice(); J.hip1 = J.pelvis.slice(); J.hip2 = J.pelvis.slice(); }
    else { J.sh1 = add(shb, tu + 90, 18); J.sh2 = add(shb, tu - 90, 18); J.hip1 = add(J.pelvis, tl + 90, 10.5); J.hip2 = add(J.pelvis, tl - 90, 10.5); }
    const ik = p.ik || {};
    const fkArm = (i) => {
      const a = p['a' + i] || [90, 90]; const s = sc['a' + i] || [1, 1, 1];
      const el = add(J['sh' + i], a[0], L.upper * s[0]);
      const wr = add(el, a[1], L.fore * (s[1] == null ? 1 : s[1]));
      J['el' + i] = el; J['wr' + i] = wr;
      J['hd' + i] = add(wr, a[2] == null ? a[1] : a[2], L.hand * (s[2] == null ? 1 : s[2]));
    };
    const fkLeg = (i) => {
      const l = p['l' + i] || [90, 90, 0]; const s = sc['l' + i] || [1, 1, 1];
      const kn = add(J['hip' + i], l[0], L.thigh * s[0]);
      const an = add(kn, l[1], L.shin * (s[1] == null ? 1 : s[1]));
      J['kn' + i] = kn;
      footPts(J, i, an, l[2] == null ? (view === 'side' ? 0 : 90) : l[2], s[2] == null ? 1 : s[2], view);
    };
    for (const i of [1, 2]) { if (!ik['a' + i]) fkArm(i); if (!ik['l' + i]) fkLeg(i); }
    if (p.anchor && J[p.anchor.j]) {
      const c = J[p.anchor.j]; const dx = p.anchor.p[0] - c[0], dy = p.anchor.p[1] - c[1];
      for (const k in J) if (Array.isArray(J[k]) && J[k].length === 2) J[k] = [J[k][0] + dx, J[k][1] + dy];
    }
    for (const i of [1, 2]) {
      const A = ik['a' + i];
      if (A) {
        const s = sc['a' + i] || [1, 1, 1]; const a = p['a' + i] || [];
        const r = ik2(J['sh' + i], A.t, L.upper * s[0], L.fore * (s[1] == null ? 1 : s[1]), A.s == null ? 1 : A.s);
        J['el' + i] = r[0]; J['wr' + i] = r[1];
        J['hd' + i] = add(r[1], a[2] == null ? ang(r[0], r[1]) : a[2], L.hand);
      }
      const G = ik['l' + i];
      if (G) {
        const s = sc['l' + i] || [1, 1, 1]; const l = p['l' + i] || [];
        const r = ik2(J['hip' + i], G.t, L.thigh * s[0], L.shin * (s[1] == null ? 1 : s[1]), G.s == null ? -1 : G.s);
        J['kn' + i] = r[0];
        footPts(J, i, r[1], l[2] == null ? (view === 'side' ? 0 : 90) : l[2], s[2] == null ? 1 : s[2], view);
      }
    }
    return J;
  }

  function lerpPose(a, b, t) {
    if (t <= 0) return a; if (t >= 1) return b;
    const o = { root: [lerp(a.root[0], b.root[0], t), lerp(a.root[1], b.root[1], t)] };
    for (const k of ['shr', 'shp']) if (a[k] != null || b[k] != null) o[k] = lerp(a[k] || 0, b[k] || 0, t);
    for (const k of ['tl', 'tu', 'hd']) {
      const A = a[k] == null ? (k === 'hd' ? (a.tu == null ? a.tl : a.tu) : (k === 'tu' ? a.tl : -90)) : a[k];
      const B = b[k] == null ? (k === 'hd' ? (b.tu == null ? b.tl : b.tu) : (k === 'tu' ? b.tl : -90)) : b[k];
      o[k] = lerpA(A == null ? -90 : A, B == null ? -90 : B, t);
    }
    for (const k of ['a1', 'a2', 'l1', 'l2']) {
      const A = a[k], B = b[k];
      if (A || B) { const AA = A || B, BB = B || A; const n = Math.max(AA.length, BB.length); o[k] = []; for (let i = 0; i < n; i++) { const x = AA[i], y = BB[i]; o[k][i] = (x == null || y == null) ? (x == null ? y : x) : lerpA(x, y, t); } }
    }
    if (a.ik || b.ik) {
      o.ik = {}; const keys = new Set(Object.keys(a.ik || {}).concat(Object.keys(b.ik || {})));
      keys.forEach((k) => { const A = (a.ik || {})[k], B = (b.ik || {})[k];
        if (A && B) o.ik[k] = { t: [lerp(A.t[0], B.t[0], t), lerp(A.t[1], B.t[1], t)], s: A.s };
        else if (t < 0.5 && A) o.ik[k] = A; else if (t >= 0.5 && B) o.ik[k] = B; });
    }
    if (a.anchor) { const B = b.anchor && b.anchor.j === a.anchor.j ? b.anchor : a.anchor; o.anchor = { j: a.anchor.j, p: [lerp(a.anchor.p[0], B.p[0], t), lerp(a.anchor.p[1], B.p[1], t)] }; }
    if (a.sc || b.sc) {
      o.sc = {}; for (const k of ['a1', 'a2', 'l1', 'l2']) { const A = (a.sc || {})[k] || [1, 1, 1], B = (b.sc || {})[k] || [1, 1, 1]; o.sc[k] = [0, 1, 2].map((i) => lerp(A[i] == null ? 1 : A[i], B[i] == null ? 1 : B[i], t)); }
    }
    return o;
  }

  // ---------- muscle overlays ----------
  // side view: [segment, side(+1 anterior/-1 posterior/0 centre), t0, t1, widthFactor]
  const SIDE = {
    chest: [['tu', 1, 0.4, 0.92, 0.5]], abs: [['tl', 1, 0.08, 1, 0.5], ['tu', 1, 0.02, 0.3, 0.5]],
    obliques: [['tl', 0, 0.12, 0.95, 0.42]], core: [['tl', 0, 0.05, 1, 0.75], ['tu', 1, 0, 0.25, 0.45]],
    lowerback: [['tl', -1, 0.05, 1, 0.48]], upperback: [['tu', -1, 0.4, 0.98, 0.5]], lats: [['tu', -1, 0.04, 0.7, 0.55]],
    traps: [['tu', -1, 0.78, 1, 0.5]], serratus: [['tu', 0, 0.25, 0.6, 0.32]],
    biceps: [['up', 1, 0.15, 0.9, 0.55]], triceps: [['up', -1, 0.1, 0.92, 0.55]], forearms: [['fo', 0, 0.05, 0.95, 0.8]],
    grip: [['fo', 0, 0.05, 0.95, 0.8], ['hd', 0, 0, 1, 0.9]],
    quads: [['th', 1, 0.12, 0.9, 0.55]], hamstrings: [['th', -1, 0.12, 0.92, 0.55]], adductors: [['th', 0, 0.12, 0.55, 0.35]],
    hipflexors: [['th', 1, 0.0, 0.25, 0.5]], calves: [['sh', -1, 0.08, 0.62, 0.6]], achilles: [['sh', -1, 0.66, 0.98, 0.35]],
    tibialis: [['sh', 1, 0.1, 0.75, 0.5]], neck: [['nk', 0, 0, 1, 0.7]]
  };
  const SIDE_CIRCLES = { shoulders: 'sh', reardelts: 'shp', glutes: 'glute', gluteMed: 'gmed' };

  function segOverlay(p, q, w, side, t0, t1, wf, normAng, col, op) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < 1) return '';
    const ow = w * wf; const inset = Math.min(0.45, (ow / 2) / len);
    const a = p.slice(), b = q.slice();
    const s0 = Math.max(t0, inset), s1 = Math.min(t1, 1 - inset); if (s1 <= s0) return '';
    let A = [lerp(a[0], b[0], s0), lerp(a[1], b[1], s0)], B = [lerp(a[0], b[0], s1), lerp(a[1], b[1], s1)];
    if (side) { const off = (w - ow) / 2 * side; A = add(A, normAng, off); B = add(B, normAng, off); }
    return `<line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${col}" stroke-width="${f(ow)}" stroke-linecap="round" opacity="${op}"/>`;
  }

  function line(p, q, w, col, extra) { return `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${extra || ''}/>`; }

  function musclesFor(list, seg, side) { // returns overlay specs for a segment key
    const out = [];
    for (const m of list) { const map = SIDE[m.k]; if (!map) continue; for (const e of map) if (e[0] === seg) out.push({ e, col: m.c, op: m.o }); }
    return out;
  }

  function drawSide(J, mus, far) {
    // mus: [{k, c, o}]
    let s = '';
    const segDraw = (key, p, q, w, col, normAng, op) => {
      s += line(p, q, w, col);
      for (const m of musclesFor(mus, key)) s += segOverlay(p, q, w, m.e[1], m.e[2], m.e[3], m.e[4], normAng, m.col, (op || 1) * m.op);
    };
    const limbArm = (i, col, op) => {
      segDraw('up', J['sh' + i], J['el' + i], W.upper, col, ang(J['sh' + i], J['el' + i]) - 90, op);
      segDraw('fo', J['el' + i], J['wr' + i], W.fore, col, ang(J['el' + i], J['wr' + i]) - 90, op);
      segDraw('hd', J['wr' + i], J['hd' + i], W.hand, col, 0, op);
    };
    const limbLeg = (i, col, op) => {
      segDraw('th', J['hip' + i], J['kn' + i], W.thigh, col, ang(J['hip' + i], J['kn' + i]) - 90, op);
      segDraw('sh', J['kn' + i], J['an' + i], W.shin, col, ang(J['kn' + i], J['an' + i]) - 90, op);
      const fa = J['fa' + i], fs = J['fs' + i];
      s += line(rot(J['an' + i], fa, [-4 * fs, 3.6]), rot(J['an' + i], fa, [15 * fs, 3.6]), W.foot, col);
    };
    limbArm(2, COL.far, 0.7); limbLeg(2, COL.far, 0.7);
    // torso
    segDraw('tl', J.pelvis, J.waist, W.tl, COL.near, J.tlA + 90);
    segDraw('tu', J.waist, J.neck, W.tu, COL.near, J.tuA + 90);
    segDraw('nk', J.neck, add(J.neck, J.hdA, L.neck), W.neck, COL.near, J.hdA + 90);
    // circles
    for (const m of mus) {
      const kind = SIDE_CIRCLES[m.k]; if (!kind) continue;
      let c, r;
      if (kind === 'sh') { c = J.sh1; r = 7.5; }
      else if (kind === 'shp') { c = add(J.sh1, J.tuA - 90, 4); r = 6; }
      else if (kind === 'glute') { c = add(add(J.pelvis, J.tlA - 90, 6.5), J.tlA, 1); r = 9.5; }
      else { c = add(J.pelvis, J.tlA, 7); r = 7; }
      s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${r}" fill="${m.c}" opacity="${m.o}"/>`;
    }
    s += `<circle cx="${f(J.head[0])}" cy="${f(J.head[1])}" r="${L.head}" fill="${COL.near}"/>`;
    const eye = add(add(J.head, J.hdA + 90, 5.2), J.hdA, 1.5);
    s += `<circle cx="${f(eye[0])}" cy="${f(eye[1])}" r="1.6" fill="${COL.eye}" opacity="0.9"/>`;
    limbLeg(1, COL.near, 1); limbArm(1, COL.near, 1);
    return s;
  }

  // front/back view overlays: ellipses in torso frame (u along segment 0..1, v perpendicular toward side 1)
  const FRONT = {
    chest: [['tu', 0.62, 8.5, 8.5, 6.5, 1], ['tu', 0.62, -8.5, 8.5, 6.5, 1]],
    abs: [['tl', 0.55, 0, 6.5, 12, 0], ['tu', 0.18, 0, 6, 6, 0]],
    obliques: [['tl', 0.5, 11.5, 4.2, 10, 0], ['tl', 0.5, -11.5, 4.2, 10, 0]],
    core: [['tl', 0.55, 0, 6.5, 12, 0], ['tl', 0.5, 11.5, 4.2, 10, 0], ['tl', 0.5, -11.5, 4.2, 10, 0]],
    serratus: [['tu', 0.36, 14, 3.4, 6, 0], ['tu', 0.36, -14, 3.4, 6, 0]],
    hipflexors: [['tl', 0.06, 7, 4.5, 4.5, 0], ['tl', 0.06, -7, 4.5, 4.5, 0]],
    traps: [['tu', 0.98, 9, 7, 3.2, 0], ['tu', 0.98, -9, 7, 3.2, 0]]
  };
  const BACK = {
    upperback: [['tu', 0.62, 0, 8.5, 10, 0]], traps: [['tu', 0.95, 0, 12, 5, 0]],
    lats: [['tu', 0.32, 12.5, 5.5, 11, 0], ['tu', 0.32, -12.5, 5.5, 11, 0]],
    lowerback: [['tl', 0.55, 4.5, 3.6, 11, 0], ['tl', 0.55, -4.5, 3.6, 11, 0]],
    core: [['tl', 0.55, 4.5, 3.6, 11, 0], ['tl', 0.55, -4.5, 3.6, 11, 0]],
    glutes: [['tl', -0.15, 7, 8, 8, 0], ['tl', -0.15, -7, 8, 8, 0]],
    gluteMed: [['tl', 0.1, 11, 4.5, 4.5, 0], ['tl', 0.1, -11, 4.5, 4.5, 0]]
  };
  const LIMB_F = { biceps: ['up', 0.15, 0.9, 0.75], forearms: ['fo', 0.05, 0.95, 0.8], grip: ['fo', 0.05, 0.95, 0.8], quads: ['th', 0.1, 0.88, 0.8], adductors: ['th', 0.08, 0.6, 0.4, 'in'], tibialis: ['sh', 0.1, 0.72, 0.5], hipflexors: ['th', 0, 0.22, 0.6] };
  const LIMB_B = { triceps: ['up', 0.1, 0.9, 0.75], forearms: ['fo', 0.05, 0.95, 0.8], grip: ['fo', 0.05, 0.95, 0.8], hamstrings: ['th', 0.12, 0.9, 0.8], calves: ['sh', 0.06, 0.6, 0.85], achilles: ['sh', 0.65, 0.97, 0.35], adductors: ['th', 0.08, 0.6, 0.4, 'in'] };
  const CIRC_F = { shoulders: 7.5, gluteMed: 0 };
  const CIRC_B = { shoulders: 7.5, reardelts: 7 };

  function drawFront(J, mus, back) {
    let s = '';
    const torsoFrame = (seg) => seg === 'tu' ? [J.waist, J.neck, J.tuA] : [J.pelvis, J.waist, J.tlA];
    const ell = (seg, u, v, rx, ry, col, op) => {
      const [a, b, A] = torsoFrame(seg);
      const c = add([lerp(a[0], b[0], u), lerp(a[1], b[1], u)], A + 90, v);
      return `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${rx}" ry="${ry}" transform="rotate(${f(A + 90)} ${f(c[0])} ${f(c[1])})" fill="${col}" opacity="${op}"/>`;
    };
    const limbMap = back ? LIMB_B : LIMB_F;
    const limbSeg = (key, p, q, w, col, side) => {
      s += line(p, q, w, col);
      for (const m of mus) {
        const e = limbMap[m.k]; if (!e || e[0] !== key) continue;
        let sd = 0;
        if (e[4] === 'in') { const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const nA = ang(p, q) - 90; const tp = add(mid, nA, 3); sd = Math.hypot(tp[0] - J.pelvis[0], tp[1] - J.pelvis[1]) < Math.hypot(mid[0] - J.pelvis[0], mid[1] - J.pelvis[1]) ? 1 : -1; }
        s += segOverlay(p, q, w, sd, e[1], e[2], e[3], ang(p, q) - 90, m.c, m.o);
      }
    };
    const leg = (i) => {
      limbSeg('th', J['hip' + i], J['kn' + i], W.thigh, COL.near, i);
      limbSeg('sh', J['kn' + i], J['an' + i], W.shin, COL.near, i);
      s += line(J['an' + i], J['toe' + i], W.foot + 1.5, COL.near);
    };
    const arm = (i) => {
      limbSeg('up', J['sh' + i], J['el' + i], W.upper, COL.near, i);
      limbSeg('fo', J['el' + i], J['wr' + i], W.fore, COL.near, i);
      s += line(J['wr' + i], J['hd' + i], W.hand, COL.near);
    };
    leg(2); leg(1);
    // torso polygon
    const H1 = add(J.pelvis, J.tlA + 90, 13), H2 = add(J.pelvis, J.tlA - 90, 13);
    const W1 = add(J.waist, J.tuA + 90, 12.5), W2 = add(J.waist, J.tuA - 90, 12.5);
    const nb = add(J.waist, J.tuA, L.tu * 0.86);
    const S1 = add(nb, J.tuA + 90, 19), S2 = add(nb, J.tuA - 90, 19);
    const T1 = add(J.neck, J.tuA + 90, 7), T2 = add(J.neck, J.tuA - 90, 7);
    s += `<path d="M${P(H1)} L${P(W1)} L${P(S1)} L${P(T1)} L${P(T2)} L${P(S2)} L${P(W2)} L${P(H2)} Z" fill="${COL.near}" stroke="${COL.near}" stroke-width="7" stroke-linejoin="round"/>`;
    const map = back ? BACK : FRONT;
    for (const m of mus) { const list = map[m.k]; if (list) for (const e of list) s += ell(e[0], e[1], e[2], e[3], e[4], m.c, m.o); }
    const circ = back ? CIRC_B : CIRC_F;
    for (const m of mus) {
      if (m.k === 'gluteMed' && !back) { for (const i of [1, 2]) { const c = add(J['hip' + i], J.tlA + (i === 1 ? 90 : -90), 3.5); s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="5.5" fill="${m.c}" opacity="${m.o}"/>`; } continue; }
      if (circ[m.k]) for (const i of [1, 2]) s += `<circle cx="${f(J['sh' + i][0])}" cy="${f(J['sh' + i][1])}" r="${circ[m.k]}" fill="${m.c}" opacity="${m.o}"/>`;
    }
    s += line(J.neck, add(J.neck, J.hdA, L.neck), W.neck, COL.near);
    s += `<circle cx="${f(J.head[0])}" cy="${f(J.head[1])}" r="${L.head}" fill="${COL.near}"/>`;
    arm(2); arm(1);
    return s;
  }

  function muscleList(ms) {
    const out = [];
    (ms && ms.p || []).forEach((k) => out.push({ k, c: COL.prim, o: 0.95 }));
    (ms && ms.s || []).forEach((k) => { if (!out.some((m) => m.k === k)) out.push({ k, c: COL.sec, o: 0.9 }); });
    // expand umbrella groups for drawing
    const exp = { upperback: ['upperback'], core: ['core'] };
    return out.filter((m) => exp[m.k] || true);
  }

  function figureSvg(pose, view, ms) {
    const J = solve(pose, view);
    const mus = muscleList(ms);
    return { J, svg: view === 'side' ? drawSide(J, mus) : drawFront(J, mus, view === 'back') };
  }

  // ---------- props ----------
  function propSvg(pr) {
    switch (pr.t) {
      case 'wall': return `<rect x="${f(pr.x)}" y="${f(pr.y1 == null ? -260 : pr.y1)}" width="${pr.w || 7}" height="${f((pr.y2 || 0) - (pr.y1 == null ? -260 : pr.y1))}" fill="${COL.prop}" stroke="${COL.propLine}" stroke-width="1"/>`;
      case 'step': return `<rect x="${f(pr.x)}" y="${f(-pr.h)}" width="${f(pr.w)}" height="${f(pr.h)}" rx="2" fill="${COL.prop}" stroke="${COL.propLine}" stroke-width="1.2"/>`;
      case 'stairs': { let s = ''; for (let k = 0; k < (pr.n || 3); k++) s += `<rect x="${f(pr.x + k * (pr.d || 26) * (pr.dir || 1) - (pr.dir === -1 ? (pr.d || 26) : 0))}" y="${f(-(k + 1) * (pr.h || 18))}" width="${f(pr.d || 26)}" height="${f((k + 1) * (pr.h || 18))}" fill="${COL.prop}" stroke="${COL.propLine}" stroke-width="1.2"/>`; return s; }
      case 'worktop': return `<rect x="${f(pr.x)}" y="${f(-pr.h)}" width="${f(pr.w || 40)}" height="${f(pr.h)}" fill="${COL.prop}" stroke="${COL.propLine}" stroke-width="1.2"/><rect x="${f(pr.x - 3)}" y="${f(-pr.h - 4)}" width="${f((pr.w || 40) + 6)}" height="5" fill="${COL.propLine}"/>`;
      case 'chair': { const d = pr.dir || 1, x = pr.x, h = pr.h || 44, w = 34; const bx = d === 1 ? x : x + w - 4;
        return `<rect x="${f(x)}" y="${f(-h)}" width="${w}" height="5" rx="2" fill="${COL.propLine}"/><rect x="${f(x + 2)}" y="${f(-h + 4)}" width="3.5" height="${f(h - 4)}" fill="${COL.propLine}"/><rect x="${f(x + w - 5.5)}" y="${f(-h + 4)}" width="3.5" height="${f(h - 4)}" fill="${COL.propLine}"/>` + (pr.back === false ? '' : `<rect x="${f(bx)}" y="${f(-h - 40)}" width="4" height="42" rx="2" fill="${COL.propLine}"/>`); }
      case 'bar': return `<rect x="${f(pr.x - 30)}" y="${f(pr.y - 7)}" width="60" height="3" rx="1.5" fill="${COL.prop}"/><rect x="${f(pr.x - 7)}" y="${f(pr.y - 9)}" width="14" height="6" rx="2" fill="${COL.propLine}"/><circle cx="${f(pr.x)}" cy="${f(pr.y)}" r="4.4" fill="#475569"/>`;
      case 'door': return `<rect x="${f(pr.x)}" y="${f(-230)}" width="7" height="230" fill="${COL.prop}" stroke="${COL.propLine}" stroke-width="1"/>`;
      case 'mat': return `<rect x="${f(pr.x1)}" y="-3" width="${f(pr.x2 - pr.x1)}" height="3" rx="1.5" fill="#9cc9c2" opacity="0.8"/>`;
      case 'matTop': return `<rect x="${f(pr.x1)}" y="${f(pr.y1)}" width="${f(pr.x2 - pr.x1)}" height="${f(pr.y2 - pr.y1)}" rx="6" fill="#d7ece8" stroke="#9cc9c2" stroke-width="1.5"/>`;
      case 'towel': return `<line x1="${f(pr.a[0])}" y1="${f(pr.a[1])}" x2="${f(pr.b[0])}" y2="${f(pr.b[1])}" stroke="${COL.towel}" stroke-width="4" stroke-linecap="round"/>`;
      case 'text': return `<text x="${f(pr.x)}" y="${f(pr.y)}" font-size="${pr.size || 13}" font-weight="700" fill="${pr.c || '#334155'}" text-anchor="middle" font-family="system-ui,Segoe UI,Arial">${pr.s}</text>`;
      case 'circ': { const r = pr.r || 9; return `<g fill="none" stroke="${COL.arrow}" stroke-width="2.6" stroke-linecap="round"><path d="M${f(pr.x + r)},${f(pr.y)} A${r},${r} 0 1 1 ${f(pr.x)},${f(pr.y - r)}"/><path d="M${f(pr.x - 4)},${f(pr.y - r - 4)} L${f(pr.x)},${f(pr.y - r)} L${f(pr.x - 4)},${f(pr.y - r + 4)}"/></g>`; }
      case 'dot': return `<circle cx="${f(pr.x)}" cy="${f(pr.y)}" r="${pr.r || 3}" fill="${pr.c || COL.arrow}"/>`;
      default: return '';
    }
  }

  function arrowSvg(p0, p1, bend, col, dashed) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const len = Math.hypot(dx, dy);
    if (len < 5) return '';
    const nx = -dy / len, ny = dx / len;
    const c = [(p0[0] + p1[0]) / 2 + nx * len * bend, (p0[1] + p1[1]) / 2 + ny * len * bend];
    const a = Math.atan2(p1[1] - c[1], p1[0] - c[0]); const h = 7.5;
    const end = [p1[0] - Math.cos(a) * 2, p1[1] - Math.sin(a) * 2];
    const l = [p1[0] - h * Math.cos(a - 0.5), p1[1] - h * Math.sin(a - 0.5)], r = [p1[0] - h * Math.cos(a + 0.5), p1[1] - h * Math.sin(a + 0.5)];
    return `<g opacity="${dashed ? 0.55 : 0.95}"><path d="M${P(p0)} Q${P(c)} ${P(end)}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"${dashed ? ' stroke-dasharray="5 5"' : ''}/><path d="M${P(l)} L${P(p1)} L${P(r)}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  function insetSvg(kind, box) {
    // small grip / hand placement diagram in the top-right corner
    const x = box[0] + box[2] - 66, y = box[1] + 6, w = 60, h = 42;
    let s = `<g><rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="8" fill="#ffffff" stroke="#cbd5e1"/>`;
    const palm = (cx, cy, away) => `<rect x="${f(cx - 5)}" y="${f(cy - 7)}" width="10" height="13" rx="4" fill="${away ? '#2f4157' : '#ffb547'}"/>` + `<rect x="${f(cx - 4.5)}" y="${f(cy - 13)}" width="9" height="7" rx="3" fill="${away ? '#2f4157' : '#ffb547'}"/>`;
    if (kind === 'grip-chin' || kind === 'grip-pull') {
      s += `<line x1="${f(x + 6)}" y1="${f(y + 15)}" x2="${f(x + w - 6)}" y2="${f(y + 15)}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/>`;
      const away = kind === 'grip-pull';
      s += palm(x + 18, y + 24, away) + palm(x + w - 18, y + 24, away);
      s += `<text x="${f(x + w / 2)}" y="${f(y + h - 3)}" font-size="7.5" text-anchor="middle" fill="#334155" font-family="system-ui,Arial">${away ? 'palms away' : 'palms facing you'}</text>`;
    } else if (kind === 'hands-close' || kind === 'hands-wide') {
      const gap = kind === 'hands-close' ? 6 : 24;
      s += palm(x + w / 2 - gap - 5, y + 20, true) + palm(x + w / 2 + gap + 5, y + 20, true);
      s += `<text x="${f(x + w / 2)}" y="${f(y + h - 3)}" font-size="7.5" text-anchor="middle" fill="#334155" font-family="system-ui,Arial">${kind === 'hands-close' ? 'hands close' : 'shoulder width'}</text>`;
    }
    return s + '</g>';
  }

  // ---------- illustration assembly ----------
  function kfPoses(ill) { return ill.kf; }

  function bbox(ill) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const addPt = (p, r) => { x0 = Math.min(x0, p[0] - r); y0 = Math.min(y0, p[1] - r); x1 = Math.max(x1, p[0] + r); y1 = Math.max(y1, p[1] + r); };
    const view = ill.view || 'side';
    ill.kf.forEach((pose) => { const J = solve(pose, view); for (const k in J) if (Array.isArray(J[k]) && J[k].length === 2) addPt(J[k], k === 'head' ? L.head + 2 : 9); });
    (ill.fit || []).forEach((p) => addPt(p, 2));
    if (ill.floor !== false && view !== 'back' && !ill.top) { if (y1 > -60) y1 = Math.max(y1, 4); }
    const pad = ill.pad == null ? 12 : ill.pad; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    const ar = ill.ar || 1.5; let w = x1 - x0, h = y1 - y0;
    const grounded = ill.floor !== false && view !== 'back' && !ill.top && y1 > -60;
    if (grounded) y1 = Math.min(y1, 9);
    h = y1 - y0;
    if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; }
    else { const nh = w / ar; if (grounded) y0 -= (nh - h); else y0 -= (nh - h) / 2; h = nh; }
    return [x0, y0, w, h];
  }

  function frameSvg(ill, pose, opts) {
    opts = opts || {};
    const view = ill.view || 'side';
    const box = opts.box || bbox(ill);
    const fig = figureSvg(pose, view, opts.muscles === false ? null : ill.ms);
    let s = '';
    if (ill.floor !== false && view !== 'back' && !ill.top) {
      s += `<rect x="${f(box[0])}" y="0" width="${f(box[2])}" height="${f(Math.max(0, box[1] + box[3]))}" fill="#e9eef4"/>`;
      s += `<line x1="${f(box[0])}" y1="0" x2="${f(box[0] + box[2])}" y2="0" stroke="${COL.floor}" stroke-width="2"/>`;
    }
    const J0 = ill._J0 || (ill._J0 = solve(ill.kf[0], view));
    const props = typeof ill.props === 'function' ? ill.props(fig.J, J0) : (ill.props || []);
    let front = '';
    props.forEach((pr) => { if (pr.front) front += propSvg(pr); else s += propSvg(pr); });
    s += fig.svg + front;
    if (opts.arrows) opts.arrows.forEach((a) => { s += arrowSvg(a[0], a[1], a[2] || 0, COL.arrow, a[3]); });
    if (ill.inset && opts.inset !== false) s += insetSvg(ill.inset, box);
    if (opts.caption) s += `<text x="${f(box[0] + 8)}" y="${f(box[1] + 16)}" font-size="12" font-weight="700" fill="#475569" font-family="system-ui,Segoe UI,Arial">${opts.caption}</text>`;
    return { svg: s, box, J: fig.J };
  }

  function arrowsFor(ill, from, to, dashed) {
    const view = ill.view || 'side';
    const Ja = solve(ill.kf[from], view), Jb = solve(ill.kf[to], view);
    return (ill.arrows || []).filter((a) => (a.k == null ? true : a.k === from || (a.k2 != null && a.k2 === to))).map((a) => {
      const pa = Ja[a.j], pb = Jb[a.j]; if (!pa || !pb) return null;
      const off = a.off || [0, 0];
      return [[pa[0] + off[0], pa[1] + off[1]], [pb[0] + off[0], pb[1] + off[1]], a.bend == null ? 0.2 : a.bend, dashed];
    }).filter(Boolean);
  }

  function wrap(inner, box, cls, label) {
    return `<svg class="${cls || 'fig'}" viewBox="${f(box[0])} ${f(box[1])} ${f(box[2])} ${f(box[3])}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${(label || '').replace(/"/g, '')}">${inner}</svg>`;
  }

  // Static panels (start / finish ...)
  function panels(ex, opts) {
    const ill = ex.ill; if (!ill) return '';
    opts = opts || {};
    const idx = ill.panels || [0, ill.kf.length - 1];
    const caps = ill.captions || (idx.length === 2 ? ['Start', 'Finish'] : idx.map((_, i) => 'Step ' + (i + 1)));
    const box = bbox(ill);
    return idx.map((k, n) => {
      let arrows = [];
      if (n < idx.length - 1) arrows = arrowsFor(ill, k, idx[n + 1], false);
      else if (idx.length === 2 && ill.returnArrow !== false) arrows = arrowsFor(ill, idx[n], idx[0], true).map((a) => [a[0], a[1], a[2], true]);
      const fr = frameSvg(ill, ill.kf[k], { box, arrows });
      return `<figure class="ill-panel">${wrap(fr.svg, box, 'fig', ex.name + ' — ' + caps[n])}<figcaption>${caps[n]}</figcaption></figure>`;
    }).join('');
  }

  function stillSvg(ex, k) {
    const ill = ex.ill; if (!ill) return '';
    const box = bbox(ill); const kk = k == null ? (ill.thumb == null ? (ill.panels ? ill.panels[ill.panels.length - 1] : ill.kf.length - 1) : ill.thumb) : k;
    const fr = frameSvg(ill, ill.kf[kk], { box, inset: false });
    return wrap(fr.svg, box, 'fig', ex.name);
  }

  // timeline from tempo
  function seqFor(ill, tempo) {
    if (ill.seq) return ill.seq;
    const n = ill.kf.length;
    if (n === 1) return [[0, 1.5]];
    if (n === 2) {
      let e = 2, pz = 0.4, c = 1.2;
      if (tempo && /^\d/.test(tempo)) { const t = tempo.split('-').map(Number); e = t[0] || 1.5; pz = Math.max(0.25, t[1] || 0); c = Math.max(0.8, t[2] || 1); }
      if (ill.ecc === false) return [[0, 0.6], [1, c], [1, Math.max(0.4, pz)], [0, e]];
      return [[0, 0.6], [1, e], [1, pz], [0, c]];
    }
    const out = [[0, 0.6]]; for (let i = 1; i < n; i++) out.push([i, 1.2], [i, 0.3]); out.push([0, 1.2]); return out;
  }

  const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);

  function poseAt(ill, seq, t) {
    let total = 0; seq.forEach((s) => { total += s[1]; });
    let tt = total > 0 ? t % total : 0; let prev = seq[0][0];
    for (let i = 0; i < seq.length; i++) {
      const [k, d] = seq[i];
      if (tt <= d || i === seq.length - 1) { const u = d > 0 ? Math.min(1, tt / d) : 1; return prev === k ? ill.kf[k] : lerpPose(ill.kf[prev], ill.kf[k], ease(u)); }
      tt -= d; prev = k;
    }
    return ill.kf[0];
  }

  function mount(el, ex, opts) {
    opts = opts || {};
    const ill = ex.ill; if (!el || !ill) return { stop() {} };
    const box = bbox(ill); const seq = seqFor(ill, ex.tempo);
    const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const arrows = arrowsFor(ill, 0, (ill.panels || [0, ill.kf.length - 1])[1] || 0, false).map((a) => [a[0], a[1], a[2], true]);
    let raf = 0, last = 0, t0 = null, stopped = false;
    const draw = (pose) => { const fr = frameSvg(ill, pose, { box, arrows: opts.arrows === false ? [] : arrows }); el.innerHTML = wrap(fr.svg, box, 'fig anim', ex.name + ' animation'); };
    if (reduce || opts.still) { draw(ill.kf[ill.thumb == null ? ill.kf.length - 1 : ill.thumb]); return { stop() {} }; }
    const tick = (ts) => {
      if (stopped) return;
      if (t0 == null) t0 = ts;
      if (ts - last > 33) { last = ts; draw(poseAt(ill, seq, (ts - t0) / 1000 * (opts.speed || 1))); }
      raf = root.requestAnimationFrame(tick);
    };
    raf = root.requestAnimationFrame(tick);
    return { stop() { stopped = true; root.cancelAnimationFrame(raf); } };
  }

  // anatomical muscle map: front + back standing figures
  function muscleMap(ms) {
    const stand = { root: [0, -91], tl: -90, tu: -90, hd: -90, a1: [100, 96], a2: [80, 84], l1: [93, 91], l2: [87, 89] };
    const fr = figureSvg(stand, 'front', ms), bk = figureSvg(stand, 'back', ms);
    const box = [-46, -176, 92, 186];
    const head = (J) => '';
    const lab = (t, x) => `<text x="${x}" y="19" font-size="10" text-anchor="middle" fill="#64748b" font-family="system-ui,Arial">${t}</text>`;
    return `<svg class="musclemap" viewBox="-48 -178 196 202" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Muscles worked"><g>${fr.svg}${head(fr.J)}</g><g transform="translate(100,0)">${bk.svg}</g>${lab('Front', 0)}${lab('Back', 100)}</svg>`;
  }

  // running / walking figure for the run screen
  const RUN = (() => {
    const base = (o) => Object.assign({ root: [0, -88], tl: -80, tu: -78, hd: -85 }, o);
    const run = [
      base({ root: [0, -90], a1: [55, -20], a2: [125, 60], l1: [62, 95, 5], l2: [128, 175, 120] }),
      base({ root: [0, -86], a1: [90, 10], a2: [95, 15], l1: [88, 100, 0], l2: [110, 205, 150] }),
      base({ root: [0, -92], a1: [125, 60], a2: [55, -20], l1: [128, 175, 120], l2: [62, 95, 5] }),
      base({ root: [0, -86], a1: [95, 15], a2: [90, 10], l1: [110, 205, 150], l2: [88, 100, 0] })
    ];
    const wb = (o) => Object.assign({ root: [0, -90], tl: -88, tu: -88, hd: -88 }, o);
    const walk = [
      wb({ a1: [70, 60], a2: [112, 100], l1: [72, 92, 0], l2: [110, 110, 40] }),
      wb({ root: [0, -91.5], a1: [90, 85], a2: [90, 95], l1: [90, 92, 0], l2: [95, 125, 30] }),
      wb({ a1: [112, 100], a2: [70, 60], l1: [110, 110, 40], l2: [72, 92, 0] }),
      wb({ root: [0, -91.5], a1: [90, 95], a2: [90, 85], l1: [95, 125, 30], l2: [90, 92, 0] })
    ];
    return { run, walk };
  })();

  function mover(el, mode) {
    let raf = 0, t0 = null, cur = mode || 'walk', stopped = false, last = 0;
    const box = [-60, -185, 130, 195];
    const draw = (pose) => { const fig = figureSvg(pose, 'side', null); const body = fig.svg.split(COL.far).join('rgba(255,255,255,0.55)').split(COL.near).join('#ffffff'); el.innerHTML = `<svg class="fig mover" viewBox="${box.join(' ')}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><line x1="-60" y1="0" x2="70" y2="0" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>${body}</svg>`; };
    const tick = (ts) => {
      if (stopped) return; if (t0 == null) t0 = ts;
      if (ts - last > 33) {
        last = ts;
        if (cur === 'still') draw(RUN.walk[1]);
        else { const frames = RUN[cur]; const per = cur === 'run' ? 0.17 : 0.3; const t = (ts - t0) / 1000 / per; const i = Math.floor(t) % 4; const u = t - Math.floor(t); draw(lerpPose(frames[i], frames[(i + 1) % 4], u)); }
      }
      raf = root.requestAnimationFrame(tick);
    };
    raf = root.requestAnimationFrame(tick);
    return { set(m) { cur = m; }, stop() { stopped = true; root.cancelAnimationFrame(raf); } };
  }

  const Fig = { L, W, COL, solve, lerpPose, panels, stillSvg, mount, muscleMap, frameSvg, bbox, wrap, mover, seqFor, poseAt, arrowsFor, add, ang };
  root.Fig = Fig;
  if (typeof module !== 'undefined' && module.exports) module.exports = Fig;
})(typeof window !== 'undefined' ? window : globalThis);
