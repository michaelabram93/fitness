/* Storage, units, audio, timers helpers, charts, export – shared by the screens. */
(function (root) {
  'use strict';
  const E = root.ENGINE, P = root.PROGRAM;
  const U = {};
  const KEY = 'm60.state.v1';

  // ---------- state ----------
  const DEFAULT = () => ({
    version: 1, created: new Date().toISOString(),
    profile: Object.assign({ name: 'Michael', sex: 'male', age: null, heightCm: null, startWeightKg: null, activity: 'moderate', onboarded: false, screening: null }, root.M60_DEFAULTS || {}),
    settings: { theme: 'auto', units: { weight: 'kg', length: 'cm' }, beeps: true, voice: true, vibrate: true, keepAwake: true, lockAudio: false, autoRest: true, useBar: true, difficulty: 0, restMult: 1 },
    levels: {}, startLevels: {}, moves: [], skips: {}, weekShifts: [], volMods: [], doseMods: [], injuries: [], runAdjust: 0,
    workouts: [], runs: [], tests: [], measurements: [], checkins: [], recoveryLogs: [], suggestions: [], achievements: {}, active: null, lastBackup: null, finalReview: null
  });
  let storageOk = true, mem = null;
  try { const t = '__m60t'; root.localStorage.setItem(t, '1'); root.localStorage.removeItem(t); } catch (e) { storageOk = false; }
  U.storageOk = storageOk;
  U.load = function () {
    let s = null;
    if (storageOk) { try { s = JSON.parse(root.localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; } } else s = mem;
    const d = DEFAULT();
    if (!s) return d;
    const out = Object.assign(d, s); out.profile = Object.assign(d.profile, s.profile || {}); out.settings = Object.assign(DEFAULT().settings, s.settings || {}); out.settings.units = Object.assign({ weight: 'kg', length: 'cm' }, (s.settings || {}).units || {});
    return out;
  };
  U.save = function (s) { s.saved = new Date().toISOString(); if (storageOk) { try { root.localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { U.toast('Could not save – storage may be full. Please back up your data.'); return false; } } mem = JSON.parse(JSON.stringify(s)); return false; };
  U.reset = function () { if (storageOk) root.localStorage.removeItem(KEY); mem = null; };
  U.DEFAULT = DEFAULT;

  // ---------- clock (supports ?date=YYYY-MM-DD for previews/testing) ----------
  const qs = new URLSearchParams(root.location ? root.location.search : '');
  U.simDate = /^\d{4}-\d{2}-\d{2}$/.test(qs.get('date') || '') ? qs.get('date') : null;
  U.today = () => U.simDate || E.D.local();

  // ---------- formatting ----------
  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.mmss = (sec) => { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return m + ':' + String(s).padStart(2, '0'); };
  U.mins = (sec) => Math.max(1, Math.round(sec / 60)) + ' min';
  U.dur = (sec) => { sec = Math.round(sec); if (sec < 60) return sec + ' s'; const m = Math.floor(sec / 60), s = sec % 60; return s ? m + ' min ' + s + ' s' : m + ' min'; };
  U.kgTo = (kg, unit) => { if (kg == null || kg === '' || isNaN(kg)) return '–'; kg = +kg; if (unit === 'lb') return (kg * 2.20462).toFixed(1) + ' lb'; if (unit === 'st') { const lb = kg * 2.20462; const st = Math.floor(lb / 14); return st + ' st ' + (lb - st * 14).toFixed(1) + ' lb'; } return kg.toFixed(1) + ' kg'; };
  U.kgDelta = (kg, unit) => { if (kg == null || isNaN(kg)) return '–'; const sign = kg > 0 ? '+' : kg < 0 ? '−' : ''; const a = Math.abs(kg); return sign + (unit === 'kg' ? a.toFixed(1) + ' kg' : (a * 2.20462).toFixed(1) + ' lb'); };
  U.toKg = (v, unit) => (unit === 'kg' ? +v : +v / 2.20462);
  U.cmTo = (cm, unit) => { if (cm == null || cm === '' || isNaN(cm)) return '–'; return unit === 'in' ? (cm / 2.54).toFixed(1) + ' in' : (+cm).toFixed(1) + ' cm'; };
  U.toCm = (v, unit) => (unit === 'in' ? +v * 2.54 : +v);
  U.doseText = (it) => { const ex = root.EX[it.ex]; const side = ex.perSide ? (ex.mode === 'time' ? ' each side' : ' each side') : ''; return ex.mode === 'time' ? it.dose + ' s' + side : it.dose + (ex.id === 'ytw' || ex.id === 'ytw_hold' ? ' rounds' : ' reps') + side; };

  // ---------- toast & sheet ----------
  U.toast = function (msg, ms) {
    const t = document.getElementById('toast'); if (!t) return; t.textContent = msg; t.classList.add('show');
    clearTimeout(U._tt); U._tt = setTimeout(() => t.classList.remove('show'), ms || 2600);
  };
  U.sheet = function (html, opts) {
    const s = document.getElementById('sheet'); s.innerHTML = `<div class="sheet-back" data-act="sheet-close"></div><div class="sheet-card" role="dialog" aria-modal="true">${opts && opts.noClose ? '' : '<button class="sheet-x" data-act="sheet-close" aria-label="Close">✕</button>'}${html}</div>`;
    s.classList.add('open'); document.body.classList.add('noscroll');
  };
  U.closeSheet = function () { const s = document.getElementById('sheet'); s.classList.remove('open'); s.innerHTML = ''; document.body.classList.remove('noscroll'); };

  // ---------- audio, voice, vibration, wake lock ----------
  let ctx = null;
  U.audioUnlock = function () {
    try { if (!ctx) { const AC = root.AudioContext || root.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx && ctx.state === 'suspended') ctx.resume(); } catch (e) { /* ignore */ }
    try { if (navigator.audioSession) navigator.audioSession.type = 'transient'; } catch (e) { /* ignore */ }
  };
  U.tone = function (freq, dur, delay, vol) {
    if (!ctx) return; try {
      const t0 = ctx.currentTime + (delay || 0); const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.35, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) { /* ignore */ }
  };
  const PATTERNS = { tick: [[880, 0.12, 0]], go: [[660, 0.15, 0], [880, 0.15, 0.18], [1100, 0.3, 0.36]], run: [[660, 0.15, 0], [880, 0.15, 0.18], [1100, 0.3, 0.36]], walk: [[880, 0.3, 0], [550, 0.45, 0.35]], done: [[523, 0.15, 0], [659, 0.15, 0.17], [784, 0.15, 0.34], [1047, 0.5, 0.51]], rest: [[1000, 0.12, 0], [1000, 0.12, 0.2]], half: [[784, 0.25, 0], [988, 0.25, 0], [1175, 0.4, 0.3]] };
  U.cue = function (state, kind, text, vib) {
    const st = state.settings;
    if (st.beeps && PATTERNS[kind]) PATTERNS[kind].forEach((p) => U.tone(p[0], p[1], p[2]));
    if (st.vibrate && navigator.vibrate) { try { navigator.vibrate(vib || (kind === 'tick' ? 80 : [220, 120, 220])); } catch (e) { /* ignore */ } }
    if (st.voice && text && root.speechSynthesis) { try { root.speechSynthesis.cancel(); const u = new root.SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1; root.speechSynthesis.speak(u); } catch (e) { /* ignore */ } }
  };
  let wake = null;
  U.keepAwake = async function (on) {
    try { if (on && 'wakeLock' in navigator) { if (!wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; }
  };
  U.wakeSupported = () => 'wakeLock' in navigator;

  // Build one audio track (WAV) containing every cue for a run so cues can continue with the screen locked.
  U.buildRunAudio = function (timeline, totalSec) {
    const sr = 6000; const n = Math.ceil((totalSec + 2) * sr); const buf = new Uint8Array(44 + n);
    const dv = new DataView(buf.buffer); const w = (o, s) => { for (let i = 0; i < s.length; i++) buf[o + i] = s.charCodeAt(i); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
    buf.fill(128, 44);
    const put = (t, freq, dur, vol) => { const s0 = Math.floor(t * sr), len = Math.floor(dur * sr); for (let i = 0; i < len && s0 + i < n; i++) { const env = Math.min(1, i / (0.01 * sr), (len - i) / (0.03 * sr)); buf[44 + s0 + i] = 128 + Math.round(Math.sin(2 * Math.PI * freq * i / sr) * 100 * (vol || 1) * env); } };
    timeline.forEach((ev) => { (PATTERNS[ev.kind] || []).forEach((p) => put(ev.t + p[2], p[0], p[1])); });
    // faint keep-alive pulse every 20 s so some players don't treat the track as silent
    for (let t = 1; t < totalSec; t += 20) put(t, 200, 0.05, 0.02);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  };

  // ---------- charts (SVG) ----------
  U.lineChart = function (series, o) {
    o = o || {}; const W = 340, H = o.h || 170, pl = 40, pr = 12, pt = 14, pb = 26;
    const pts = series.filter((p) => p.v != null && !isNaN(p.v)).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!pts.length) return `<div class="empty">${U.esc(o.empty || 'No data yet – your chart appears after your first entry.')}</div>`;
    const xs = pts.map((p) => E.D.parse(p.date).getTime()); let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x1 === x0) { x0 -= 86400000 * 3; x1 += 86400000 * 3; }
    const allY = pts.map((p) => p.v).concat((o.avg || []).map((p) => p.v)).concat(o.target != null ? [o.target] : []);
    let y0 = Math.min(...allY), y1 = Math.max(...allY); if (y1 - y0 < (o.minSpan || 1)) { const m = (y0 + y1) / 2; y0 = m - (o.minSpan || 1) / 2; y1 = m + (o.minSpan || 1) / 2; } const padY = (y1 - y0) * 0.12; y0 -= padY; y1 += padY;
    if (o.zero) y0 = Math.min(0, y0);
    const X = (d) => pl + (E.D.parse(d).getTime() - x0) / (x1 - x0) * (W - pl - pr), Y = (v) => pt + (1 - (v - y0) / (y1 - y0)) * (H - pt - pb);
    const fmt = o.fmt || ((v) => (Math.round(v * 10) / 10).toString());
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${U.esc(o.label || 'chart')}">`;
    for (let i = 0; i <= 3; i++) { const v = y0 + (y1 - y0) * i / 3; const y = Y(v); s += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" class="grid"/><text x="${pl - 5}" y="${y + 3}" text-anchor="end" class="ax">${U.esc(fmt(v))}</text>`; }
    if (o.target != null) s += `<line x1="${pl}" x2="${W - pr}" y1="${Y(o.target)}" y2="${Y(o.target)}" class="target"/><text x="${W - pr}" y="${Y(o.target) - 4}" text-anchor="end" class="ax tgt">${U.esc(o.targetLabel || 'target')}</text>`;
    if (o.avg && o.avg.length > 1) s += `<polyline class="avg" points="${o.avg.map((p) => X(p.date) + ',' + Y(p.v)).join(' ')}"/>`;
    if (pts.length > 1) s += `<polyline class="line" points="${pts.map((p) => X(p.date) + ',' + Y(p.v)).join(' ')}"/>`;
    pts.forEach((p) => { s += `<circle cx="${X(p.date)}" cy="${Y(p.v)}" r="3.4" class="dot"><title>${U.esc(E.D.nice(p.date) + ': ' + fmt(p.v))}</title></circle>`; });
    s += `<text x="${pl}" y="${H - 6}" class="ax">${U.esc(E.D.nice(pts[0].date, { weekday: undefined }))}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end" class="ax">${U.esc(E.D.nice(pts[pts.length - 1].date, { weekday: undefined }))}</text>`;
    return s + '</svg>';
  };
  U.barChart = function (bars, o) {
    o = o || {}; const W = 340, H = o.h || 150, pl = 26, pb = 26, pt = 10; const max = Math.max(1, ...bars.map((b) => Math.max(b.v, b.v2 || 0)));
    const bw = (W - pl - 6) / Math.max(1, bars.length);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${U.esc(o.label || 'chart')}">`;
    bars.forEach((b, i) => { const x = pl + i * bw; const h2 = (b.v2 || 0) / max * (H - pb - pt), h = b.v / max * (H - pb - pt);
      if (b.v2 != null) s += `<rect x="${x + 3}" y="${H - pb - h2}" width="${bw - 6}" height="${h2}" class="cb2" rx="3"/>`;
      s += `<rect x="${x + 3}" y="${H - pb - h}" width="${bw - 6}" height="${h}" class="cb" rx="3"/><text x="${x + bw / 2}" y="${H - 9}" text-anchor="middle" class="ax">${U.esc(b.label)}</text>`; });
    s += `<text x="4" y="${pt + 8}" class="ax">${max}</text>`;
    return s + '</svg>';
  };
  U.ring = function (pct, label, sub, col) {
    const r = 30, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct || 0));
    return `<div class="ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="ring-bg"/><circle cx="40" cy="40" r="${r}" class="ring-fg" style="stroke:${col || 'var(--accent)'}" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 40 40)"/><text x="40" y="45" text-anchor="middle" class="ring-t">${U.esc(label)}</text></svg><div class="ring-sub">${U.esc(sub || '')}</div></div>`;
  };

  // ---------- export / backup ----------
  const csvCell = (v) => { if (v == null) return ''; const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  U.csv = (rows) => rows.map((r) => r.map(csvCell).join(',')).join('\n');
  U.download = async function (name, text, type) {
    const blob = new Blob([text], { type: type || 'text/plain' });
    try { const file = new File([blob], name, { type: type || 'text/plain' }); if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/i.test(navigator.userAgent)) { await navigator.share({ files: [file], title: name }); return true; } } catch (e) { if (e && e.name === 'AbortError') return false; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); return true;
  };

  // ---------- photos (IndexedDB, never uploaded) ----------
  U.photos = {
    db() { return new Promise((res, rej) => { if (!root.indexedDB) return rej(new Error('no idb')); const r = root.indexedDB.open('m60-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
    async all() { try { const db = await this.db(); return await new Promise((res) => { const out = []; const tx = db.transaction('p'); tx.objectStore('p').openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { out.push(c.value); c.continue(); } else res(out); }; }); } catch (e) { return []; } },
    async add(rec) { const db = await this.db(); return new Promise((res, rej) => { const tx = db.transaction('p', 'readwrite'); tx.objectStore('p').put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); },
    async del(id) { const db = await this.db(); return new Promise((res) => { const tx = db.transaction('p', 'readwrite'); tx.objectStore('p').delete(id); tx.oncomplete = res; }); }
  };
  U.shrinkImage = function (file, max) {
    return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const sc = Math.min(1, (max || 1080) / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => res(b), 'image/jpeg', 0.82); URL.revokeObjectURL(img.src); }; img.onerror = rej; img.src = URL.createObjectURL(file); });
  };

  // ---------- icons ----------
  const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="${d}"/></svg>`;
  U.icon = {
    home: I('M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'), plan: I('M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5zm2 2v2h2v-2zm4 0v2h2v-2zm4 0v2h2v-2zm-8 4v2h2v-2zm4 0v2h2v-2z'),
    workout: I('M2 10h2V8h2v8H4v-2H2zm4-4h2v12H6zm10 0h2v12h-2zm2 2h2v2h2v4h-2v2h-2zM8 11h8v2H8z'), run: I('M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2a5.1 5.1 0 0 1-4.4-2.4l-1-1.6a2 2 0 0 0-1.7-1c-.3 0-.5 0-.8.1L6 8.3V13h2V9.6z'),
    library: I('M4 3h4v18H4zm6 0h4v18h-4zm5.3 1.2 3.8-1 4.6 17.4-3.9 1z'), progress: I('M3 20h18v2H3zM5 10h3v8H5zm5.5-5h3v13h-3zM16 13h3v5h-3z'),
    menu: I('M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z'), play: I('M8 5v14l11-7z'), pause: I('M6 5h4v14H6zm8 0h4v14h-4z'), next: I('M5 5l9 7-9 7zm11 0h3v14h-3z'), back: I('M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z')
  };

  root.UI = U;
})(typeof window !== 'undefined' ? window : globalThis);
