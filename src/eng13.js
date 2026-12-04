// 1.3: семь новых механик и боссы. Линия, лабиринт с поворотом, физика, слова, счёт, пары, прятки, босс.
const wcol = S => (WORLDS[S.g.world] || WORLDS.studio).col;
const soloMouse = p => soloInput && p.slot === 0 && !p.bot;
// попадание мышью в прямоугольники, которые механика запомнила при рисовании
function mouseHit(p) { if (!soloMouse(p) || !MOUSE.click || !p.hit) return -1; const h = p.hit.find(r => MOUSE.x >= r.x && MOUSE.x <= r.x + r.w && MOUSE.y >= r.y && MOUSE.y <= r.y + r.h); return h ? h.i : -1; }

// 26. Линия: веди перо по линии (обвести деталь)
ENG.line = {
  keys: 'lr', time: 25,
  init(S) { S.ph = [S.rng() * 6, S.rng() * 6, S.rng() * 6]; },
  px(S, t) { const c = S.g, a = c.amp || .6, f = c.freq || 1; let v = Math.sin(t * 1.1 * f + S.ph[0]) * .6 + Math.sin(t * 2.3 * f + S.ph[1]) * .3 + Math.sin(t * .5 + S.ph[2]) * .1; if (c.zig) v = Math.asin(Math.max(-1, Math.min(1, v))) / 1.5708; return v * a; },
  initP(S, p) { p.off = 0; p.x = 0; p.v = 0; p.on = 0; p.trail = []; p.mx0 = MOUSE.x; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; p.off += dt * (c.sp || 1) * (1 + S.t / S.T * .5);
    if (soloMouse(p) && (MOUSE.down || Math.abs(MOUSE.x - p.mx0) > 2)) { p.mx0 = MOUSE.x; p.x = clamp((MOUSE.x - (p.L.x + p.L.w / 2)) / (p.L.w / 2 - 24), -1, 1); }
    else { const want = (k.r ? 1 : 0) - (k.l ? 1 : 0); p.v = lerp(p.v, want * 1.7, .25); p.x = clamp(p.x + p.v * dt, -1, 1); }
    const d = Math.abs(p.x - this.px(S, p.off)); p.on = d < (c.tol || .14); if (p.on) p.sc += dt * 10;
    p.trail.push([p.x, p.off, p.on]); if (p.trail.length > 90) p.trail.shift();
  },
  bot(S, p, sk) { const lead = .12 + (1 - sk) * .25; if (p.bt.e == null || Math.random() < .02) p.bt.e = (Math.random() * 2 - 1) * (1 - sk) * .22; const tx = this.px(S, p.off + lead) + p.bt.e; if (p.x < tx - .04) return { r: 1 }; if (p.x > tx + .04) return { l: 1 }; return {}; },
  fmt(S, p) { return Math.floor(p.sc); },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, hw = L.w / 2 - 24, penY = L.y + L.h - 90, ppu = 160;
    g.globalAlpha = .1; laneItem(c.item, cx, L.y + L.h / 2 - 30, Math.min(5, L.w / 60)); g.globalAlpha = 1;
    g.lineWidth = (c.tol || .14) * hw * 2; g.lineCap = 'round'; g.strokeStyle = dk() ? 'rgba(255,255,255,.08)' : 'rgba(21,23,27,.07)'; g.beginPath();
    for (let y = L.y + 50; y <= L.y + L.h; y += 6) { const t = p.off + (penY - y) / ppu, x = cx + this.px(S, t) * hw; y === L.y + 50 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.lineWidth = 3; g.strokeStyle = wcol(S); g.setLineDash([10, 8]); g.beginPath();
    for (let y = L.y + 50; y <= L.y + L.h; y += 6) { const t = p.off + (penY - y) / ppu, x = cx + this.px(S, t) * hw; y === L.y + 50 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.setLineDash([]);
    for (let i = 1; i < p.trail.length; i++) { const a = p.trail[i - 1], b = p.trail[i]; const ya = penY + (p.off - a[1]) * ppu, yb = penY + (p.off - b[1]) * ppu; if (yb > L.y + L.h) continue; line(cx + a[0] * hw, ya, cx + b[0] * hw, yb, b[2] ? PC[p.slot] : '#E5484D', 5); }
    const x = cx + p.x * hw; circ(x, penY, 13, p.on ? PC[p.slot] : '#fff', p.on ? '#fff' : '#E5484D', 3); line(x, penY - 13, x, penY - 40, inkC(), 4);
  },
  med: [130, 175, 205],
};

// 27. Лабиринт с поворотом поля: шарик катится вниз, поле поворачивают ← →
const MZD = [[0, 1], [-1, 0], [0, -1], [1, 0]];
function mzSlide(m, x, y, d) { const [dx, dy] = MZD[d]; let hit = false; for (;;) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= m.n || ny >= m.n || m.w[ny * m.n + nx]) break; x = nx; y = ny; if (x === m.ex && y === m.ey) hit = true; } return { x, y, hit }; }
function mzSolve(m, x, y) { const seen = new Set([x + ',' + y]), q = [[x, y, []]]; while (q.length) { const [cx, cy, path] = q.shift(); for (let d = 0; d < 4; d++) { const r = mzSlide(m, cx, cy, d); if (r.hit) return path.concat(d); const k = r.x + ',' + r.y; if (!seen.has(k)) { seen.add(k); q.push([r.x, r.y, path.concat(d)]); } } } return null; }
function mzGen(rng, n, dens) {
  for (let tries = 0; tries < 80; tries++) {
    const m = { n, w: [] }; for (let i = 0; i < n * n; i++) m.w.push(rng() < dens);
    m.sx = 0; m.sy = 0; m.w[0] = false; m.ex = n - 1 - Math.floor(rng() * 2); m.ey = n - 1 - Math.floor(rng() * 3); m.w[m.ey * n + m.ex] = false;
    const st = mzSlide(m, 0, 0, 0); m.sx = st.x; m.sy = st.y; if (st.hit) continue;
    const sol = mzSolve(m, m.sx, m.sy); if (sol && sol.length >= 3 && sol.length <= 7) { m.sol = sol; return m; }
  }
  const m = { n, w: Array(n * n).fill(false), sx: 0, sy: n - 1, ex: n - 1, ey: 0 }; m.sol = mzSolve(m, m.sx, m.sy); return m;
}
ENG.maze = {
  keys: 'lr', time: 45,
  init(S) { S.mz = []; S.mzr = mkRng(S.seed + 5); },
  get(S, i) { while (S.mz.length <= i) S.mz.push(mzGen(S.mzr, S.g.n || 7, S.g.dens || .3)); return S.mz[i]; },
  initP(S, p) { p.r = 0; this.reset(S, p); },
  reset(S, p) { const m = this.get(S, p.r); p.m = m; p.x = m.sx; p.y = m.sy; p.d = 0; p.ang = 0; p.mt = 0; p.settle = 0; p.dx = p.x; p.dy = p.y; },
  upd() {},
  updP(S, p, dt, k) {
    if (k.lP) { p.d = (p.d + 1) % 4; p.settle = .2; SFX.tick(); } if (k.rP) { p.d = (p.d + 3) % 4; p.settle = .2; SFX.tick(); }
    const target = -p.d * Math.PI / 2; let da = target - p.ang; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; p.ang += da * Math.min(1, dt * 14);
    p.settle -= dt; p.dx = lerp(p.dx, p.x, .45); p.dy = lerp(p.dy, p.y, .45); if (p.settle > 0) return;
    p.mt -= dt; if (p.mt > 0) return; const m = p.m, [dx, dy] = MZD[p.d], nx = p.x + dx, ny = p.y + dy;
    if (nx >= 0 && ny >= 0 && nx < m.n && ny < m.n && !m.w[ny * m.n + nx]) { p.x = nx; p.y = ny; p.mt = .06; if (p.x === m.ex && p.y === m.ey) { p.sc++; SFX.ok(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, PC[p.slot], 18); p.r++; this.reset(S, p); } }
  },
  bot(S, p, sk) {
    if (p.settle > 0 || p.mt > 0) return {}; const m = p.m, [dx, dy] = MZD[p.d], nx = p.x + dx, ny = p.y + dy; const moving = nx >= 0 && ny >= 0 && nx < m.n && ny < m.n && !m.w[ny * m.n + nx]; if (moving) return {};
    if (!botEvery(p, .35 + (1 - sk) * .6)) return {};
    const sol = mzSolve(m, p.x, p.y); let want = sol ? sol[0] : (p.d + 1) % 4; if (Math.random() > sk + .25) want = Math.floor(Math.random() * 4);
    const diff = (want - p.d + 4) % 4; if (diff === 0) return {}; return diff === 3 ? { r: 1 } : { l: 1 };
  },
  draw() {},
  drawP(S, p, L) {
    const m = p.m, n = m.n, cs = Math.min(L.w - 40, L.h - 200) / n, cx = L.x + L.w / 2, cy = L.y + L.h / 2 + 10, h = cs * n / 2;
    txt(tr('Лабиринт ', 'Maze ') + (p.r + 1), cx, L.y + 26, 15, C.soft, 'center', FT, 600);
    g.save(); g.translate(cx, cy); g.rotate(p.ang); box(-h - 8, -h - 8, h * 2 + 16, h * 2 + 16, 18, wcol(S));
    box(-h, -h, h * 2, h * 2, 10, dk() ? '#1B1E23' : '#fff');
    for (let i = 0; i < n * n; i++) if (m.w[i]) box(-h + (i % n) * cs + 1, -h + Math.floor(i / n) * cs + 1, cs - 2, cs - 2, 6, wcol(S));
    g.save(); g.translate(-h + m.ex * cs + cs / 2, -h + m.ey * cs + cs / 2); g.rotate(-p.ang); laneItem(S.g.goal || 'star', 0, 0, cs / 44); g.restore();
    circ(-h + p.dx * cs + cs / 2, -h + p.dy * cs + cs / 2, cs * .34, PC[p.slot], '#fff', 2.5);
    g.restore();
    txt('↓', cx, cy + h + 40, 22, C.soft, 'center', FD);
  },
  med: [3, 5, 7],
};

// 28. Физика: угол, потом сила, полёт по дуге (катапульта, кольцо, мишень)
ENG.phys = {
  keys: 'a', time: 45,
  initP(S, p) { p.shot = 0; p.res = []; this.next(S, p); },
  next(S, p) { const L = p.L, c = S.g; p.ph = 'aim'; p.pt = 0; p.ball = null; p.tx = L.x + L.w * (.45 + p.rng() * .4); p.ty = L.y + 130 + p.rng() * (L.h * .5); p.wind = c.wind ? (p.rng() * 2 - 1) * 160 : 0; p.bt.plan = null; },
  ox: p => p.L.x + 34, oy: p => p.L.y + p.L.h - 46,
  angOf: (p, t) => .26 + (Math.sin(t * 2.2) * .5 + .5) * 1.05,
  powOf: (p, t) => .25 + (Math.sin(t * 2.6 - 1.57) * .5 + .5) * .75,
  sim(S, p, a, pw) { let x = this.ox(p), y = this.oy(p), vx = Math.cos(a) * pw * 1000, vy = -Math.sin(a) * pw * 1000, best = 1e9; for (let i = 0; i < 240; i++) { vx += p.wind / 60; vy += 900 / 60; x += vx / 60; y += vy / 60; best = Math.min(best, Math.hypot(x - p.tx, y - p.ty)); if (y > p.L.y + p.L.h || x > p.L.x + p.L.w + 20) break; } return best; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, r = c.r || 26; p.pt += dt; if (p.shot >= (c.shots || 6)) { p.fin = 1; return; }
    if (p.ph === 'aim') { p.a = this.angOf(p, p.pt); if (k.aP && p.pt > .2) { p.ph = 'pow'; p.pt = 0; SFX.tick(); } }
    else if (p.ph === 'pow') { p.pw = this.powOf(p, p.pt); if (k.aP && p.pt > .2) { p.ph = 'fly'; p.ball = { x: this.ox(p), y: this.oy(p), vx: Math.cos(p.a) * p.pw * 1000, vy: -Math.sin(p.a) * p.pw * 1000, best: 1e9, tr: [] }; SFX.pop(); } }
    else if (p.ph === 'fly') { const b = p.ball; for (let s = 0; s < 2; s++) { b.vx += p.wind * dt / 2; b.vy += 900 * dt / 2; b.x += b.vx * dt / 2; b.y += b.vy * dt / 2; b.best = Math.min(b.best, Math.hypot(b.x - p.tx, b.y - p.ty)); } b.tr.push([b.x, b.y]); if (b.tr.length > 40) b.tr.shift();
      if (b.best < r * .45 || b.y > p.L.y + p.L.h || b.x > p.L.x + p.L.w + 20 || b.x < p.L.x - 20) { const pts = b.best < r * .45 ? 3 : b.best < r ? 2 : b.best < r * 2 ? 1 : 0; p.sc += pts; p.last = pts; p.res.push(pts); p.shot++; p.ph = 'res'; p.pt = 0; pts ? SFX.ok() : SFX.bad(); floatText(pts ? '+' + pts : tr('мимо', 'miss'), p.tx, p.ty - 40, pts ? PC[p.slot] : '#E5484D'); if (pts === 3) burst(p.tx, p.ty, PC[p.slot], 16); } }
    else if (p.ph === 'res' && p.pt > .7) this.next(S, p);
  },
  bot(S, p, sk) {
    if (p.ph === 'fly' || p.ph === 'res') return {}; if (!p.bt.plan) { let best = [1, .6], bd = 1e9; for (let a = .26; a <= 1.31; a += .05) for (let w = .25; w <= 1; w += .025) { const d = this.sim(S, p, a, w); if (d < bd) { bd = d; best = [a, w]; } } const e = (1 - sk); p.bt.plan = [best[0] + (Math.random() * 2 - 1) * e * .12, best[1] + (Math.random() * 2 - 1) * e * .07]; }
    if (p.ph === 'aim') return Math.abs(this.angOf(p, p.pt) - p.bt.plan[0]) < .03 && p.pt > .25 ? { a: 1 } : {};
    return Math.abs(this.powOf(p, p.pt) - p.bt.plan[1]) < .02 && p.pt > .25 ? { a: 1 } : {};
  },
  fmt(S, p) { return p.sc + ' · ' + Math.min(p.shot + 1, S.g.shots || 6) + '/' + (S.g.shots || 6); },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, r = c.r || 26, ox = this.ox(p), oy = this.oy(p);
    box(L.x, L.y + L.h - 22, L.w, 22, 0, dk() ? '#2B3037' : '#DADDE2');
    if (p.wind) { txt((p.wind > 0 ? '→ ' : '← ') + tr('ветер ', 'wind ') + Math.abs(Math.round(p.wind / 40)), L.x + L.w / 2, L.y + 30, 14, C.soft, 'center', FT, 600); }
    if (c.mode === 'hoop') { line(p.tx + r, p.ty, p.tx + r + 14, p.ty - 50, C.soft, 4); box(p.tx + r + 6, p.ty - 80, 14, 60, 4, dk() ? '#3A4048' : '#C9CDD3'); g.lineWidth = 5; g.strokeStyle = '#E5484D'; g.beginPath(); g.ellipse(p.tx, p.ty, r, r * .3, 0, 0, 7); g.stroke(); }
    else { circ(p.tx, p.ty, r * 2, dk() ? '#2B3037' : '#ECEEF0'); circ(p.tx, p.ty, r, wcol(S)); circ(p.tx, p.ty, r * .45, '#fff'); if (c.tgt) laneItem(c.tgt, p.tx, p.ty, .7); }
    // катапульта
    g.save(); g.translate(ox, oy); box(-16, 6, 32, 14, 4, inkC()); const a = p.ph === 'aim' ? this.angOf(p, p.pt) : p.a; g.rotate(-a); box(0, -5, 46, 10, 5, wcol(S)); g.restore();
    if (p.ph === 'aim' || p.ph === 'pow') { const a2 = p.ph === 'aim' ? this.angOf(p, p.pt) : p.a; g.setLineDash([4, 8]); line(ox, oy, ox + Math.cos(a2) * 110, oy - Math.sin(a2) * 110, C.soft, 2); g.setLineDash([]); laneItem(c.proj || 'ball', ox, oy - 10, .8); }
    if (p.ph === 'pow') { const v = this.powOf(p, p.pt); box(L.x + 12, L.y + 60, 16, L.h - 130, 8, soft2()); box(L.x + 12, L.y + 60 + (L.h - 130) * (1 - v), 16, (L.h - 130) * v, 8, v > .85 ? '#E5484D' : PC[p.slot]); }
    if (p.ball) { p.ball.tr.forEach(([x, y], i) => { g.globalAlpha = i / 40 * .5; circ(x, y, 4, PC[p.slot]); }); g.globalAlpha = 1; laneItem(c.proj || 'ball', p.ball.x, p.ball.y, .8); }
    txt(p.ph === 'aim' ? tr('Действие — угол', 'Action sets angle') : p.ph === 'pow' ? tr('Действие — сила', 'Action sets power') : '', L.x + L.w / 2, L.y + L.h - 60, 14, C.soft, 'center', FT, 600);
    p.res.forEach((v, i) => circ(L.x + L.w - 20 - i * 16, L.y + 26, 6, v === 3 ? C.hot : v ? PC[p.slot] : C.line));
  },
  med: [8, 11, 14],
};

// 29. Слова: собери слово из букв
ENG.words = {
  keys: 'lra', time: 45,
  initP(S, p) { p.wi = 0; p.lock = 0; this.word(S, p); },
  word(S, p) { const c = S.g, list = c.words, w = list[Math.floor(p.rng() * list.length)]; p.w = (LANG === 'en' ? w[1] : w[0]).toUpperCase(); p.icon = w[2]; p.got = 0;
    const ab = LANG === 'en' ? 'ABCDEFGHIKLMNOPRSTU' : 'АБВГДЕИКЛМНОПРСТУ'; const ls = p.w.split(''); for (let i = 0; i < (c.extra || 0); i++) ls.push(ab[Math.floor(p.rng() * ab.length)]);
    p.ls = shuffle(ls).map(ch => ({ ch, used: false })); p.cur = 0; },
  upd() {},
  updP(S, p, dt, k) {
    p.lock -= dt; if (p.lock > 0) return; const n = p.ls.length; const mh = mouseHit(p); if (mh >= 0) p.cur = mh;
    if (k.lP) { p.cur = (p.cur + n - 1) % n; SFX.tick(); } if (k.rP) { p.cur = (p.cur + 1) % n; SFX.tick(); }
    if (k.aP || mh >= 0) { const L2 = p.ls[p.cur]; if (!L2.used && L2.ch === p.w[p.got]) { L2.used = true; p.got++; SFX.tick(); if (p.got >= p.w.length) { p.sc++; SFX.ok(); burst(p.L.x + p.L.w / 2, p.L.y + 120, PC[p.slot], 14); this.word(S, p); } else { const nx = p.ls.findIndex(l => !l.used); if (nx >= 0 && p.ls[p.cur].used) p.cur = nx; } } else { p.lock = .6; SFX.bad(); } }
  },
  bot(S, p, sk) {
    if (p.lock > 0) return {}; if (!botEvery(p, .42 - sk * .26)) return {}; const need = p.w[p.got], n = p.ls.length; let t = -1, bd = 99;
    p.ls.forEach((l, i) => { if (!l.used && l.ch === need) { const d = Math.min((i - p.cur + n) % n, (p.cur - i + n) % n); if (d < bd) { bd = d; t = i; } } });
    if (t === p.cur) return Math.random() < .1 * (1 - sk) ? { r: 1 } : { a: 1 }; return (t - p.cur + n) % n <= n / 2 ? { r: 1 } : { l: 1 };
  },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2; laneItem(p.icon || c.item || 'star', cx, L.y + 70, 1.4);
    const bw = Math.min(30, (L.w - 20) / p.w.length); p.w.split('').forEach((ch, i) => { const x = cx + (i - (p.w.length - 1) / 2) * bw; line(x - bw * .38, L.y + 150, x + bw * .38, L.y + 150, C.line, 3); if (i < p.got || !c.hide) txt(ch, x, L.y + 132, Math.min(24, bw * .8), i < p.got ? PC[p.slot] : (dk() ? '#555' : '#C9CDD3'), 'center', FD); });
    const cols = 4, cs = Math.min(62, (L.w - 20) / cols), x0 = cx - cs * cols / 2, y0 = L.y + 200; p.hit = [];
    p.ls.forEach((l, i) => { const x = x0 + (i % cols) * cs, y = y0 + Math.floor(i / cols) * cs; p.hit.push({ x: x + 3, y: y + 3, w: cs - 6, h: cs - 6, i }); box(x + 3, y + 3, cs - 6, cs - 6, 14, l.used ? 'transparent' : i === p.cur ? PC[p.slot] : soft2()); if (!l.used) txt(l.ch, x + cs / 2, y + cs / 2 + 1, cs * .42, i === p.cur ? '#fff' : inkC(), 'center', FD); });
    if (p.lock > 0) txt('✕', cx, L.y + L.h - 40, 30, '#E5484D', 'center', FD);
  },
  med: [3, 5, 7],
};

// 30. Счёт в уме: три ответа на ←, ↑ и →
ENG.math = {
  keys: 'lra', time: 30,
  initP(S, p) { p.lock = 0; p.q = null; this.ask(S, p); },
  ask(S, p) {
    const c = S.g, R = () => p.rng(), I = (a, b) => a + Math.floor(R() * (b - a + 1)); let q, a, opts = null; const lv = 1 + Math.floor(p.sc / 4);
    switch (c.op) {
      case 'sub': { const x = I(10, 20 + lv * 10), y = I(2, x - 1); q = x + ' − ' + y; a = x - y; break; }
      case 'mul': { const x = I(2, 5 + lv), y = I(2, 9); q = x + ' × ' + y; a = x * y; break; }
      case 'change': { const pr = I(11, 99); q = tr('Сдача с 100, цена ', 'Change from 100, price ') + pr; a = 100 - pr; break; }
      case 'chain': { const s = I(3, 12), x = I(2, 9), y = I(1, s + x - 1); q = s + ' + ' + x + ' − ' + y; a = s + x - y; break; }
      case 'seq': { const s = I(1, 20), d = I(2, 5 + lv); q = [s, s + d, s + 2 * d].join(', ') + ', ?'; a = s + 3 * d; break; }
      case 'digits': { const x = I(10, 99 + lv * 100); q = tr('Сумма цифр ', 'Digit sum of ') + x; a = String(x).split('').reduce((u, v) => u + +v, 0); break; }
      case 'double': { const x = I(2, 25) * 2; if (R() < .5) { q = x + ' × 2'; a = x * 2; } else { q = x + ' ÷ 2'; a = x / 2; } break; }
      case 'cmp': { const x = I(2, 9), y = I(2, 9), u = I(4, 30), v = I(2, 9); const L1 = x * y, R1 = u + v; q = x + '×' + y + '  ?  ' + u + '+' + v; a = L1 < R1 ? 0 : L1 === R1 ? 1 : 2; opts = ['<', '=', '>']; break; }
      default: { const x = I(2, 10 + lv * 5), y = I(2, 10 + lv * 5); if (c.op === 'mix' && R() < .5) { q = x + ' × ' + Math.min(y, 9); a = x * Math.min(y, 9); } else { q = x + ' + ' + y; a = x + y; } }
    }
    if (!opts) { const set = new Set([a]); while (set.size < 3) { const d = I(1, Math.max(3, Math.round(Math.abs(a) * .2))) * (R() < .5 ? -1 : 1); if (a + d >= 0) set.add(a + d); } opts = shuffle([...set]); a = opts.indexOf(a); }
    p.q = q; p.opts = opts; p.ans = a; p.qt = 0;
  },
  upd() {},
  updP(S, p, dt, k) {
    p.lock -= dt; p.qt += dt; if (p.lock > 0) return; const mh = mouseHit(p); const b = mh >= 0 ? mh : k.lP ? 0 : k.aP ? 1 : k.rP ? 2 : -1; if (b < 0) return;
    p.pick = b; if (b === p.ans) { p.sc++; SFX.ok(); this.ask(S, p); } else { p.lock = .8; SFX.bad(); }
  },
  bot(S, p, sk) { if (p.lock > 0 || p.qt < 2.2 - sk * 1.4 + Math.random() * .4) return {}; if (!botEvery(p, .2)) return {}; const b = Math.random() < .62 + sk * .36 ? p.ans : Math.floor(Math.random() * 3); return [{ l: 1 }, { a: 1 }, { r: 1 }][b]; },
  draw() {},
  drawP(S, p, L) {
    const cx = L.x + L.w / 2, q = String(p.q); const fs = Math.min(34, (L.w - 20) / Math.max(4, q.length) * 1.7);
    box(L.x + 14, L.y + 60, L.w - 28, 140, 20, soft2()); wrapText(q, cx, L.y + 120, L.w - 50, fs, inkC(), fs * 1.15, 'center');
    p.hit = []; const bw = (L.w - 40) / 3;
    p.opts.forEach((o, i) => { const x = L.x + 14 + i * (bw + 6), y = L.y + 240; p.hit.push({ x, y, w: bw, h: 90, i }); box(x, y, bw, 90, 18, p.lock > 0 && p.pick === i ? '#E5484D' : PC[p.slot]); txt(o, x + bw / 2, y + 40, Math.min(30, bw * .3), '#fff', 'center', FD); txt(['←', '↑', '→'][i], x + bw / 2, y + 74, 13, 'rgba(255,255,255,.8)', 'center', FT, 600); });
  },
  med: [8, 12, 16],
};

// 31. Память пар
ENG.pairs = {
  keys: 'lra', time: 50,
  initP(S, p) { const c = S.g, n = c.n || 6; const deck = []; c.pool.slice(0, n).forEach(k => deck.push(k, k)); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(p.rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } p.cards = deck.map(k => ({ k, open: !!c.peek, done: false })); p.cur = 0; p.sel = []; p.wait = c.peek ? 1.6 : 0; p.peek = !!c.peek; p.pairs = 0; p.mem = {}; },
  upd() {},
  updP(S, p, dt, k) {
    if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) { if (p.peek) { p.peek = false; p.cards.forEach(c2 => c2.open = false); } else if (p.sel.length === 2) { p.sel.forEach(i => p.cards[i].open = false); p.sel = []; } } return; }
    const n = p.cards.length, mh = mouseHit(p); if (mh >= 0) p.cur = mh;
    if (k.lP) { p.cur = (p.cur + n - 1) % n; SFX.tick(); } if (k.rP) { p.cur = (p.cur + 1) % n; SFX.tick(); }
    if (k.aP || mh >= 0) { const cd = p.cards[p.cur]; if (cd.open || cd.done) return; cd.open = true; p.sel.push(p.cur); SFX.pop();
      p.mem[p.cur] = cd.k;
      if (p.sel.length === 2) { const [a, b] = p.sel; if (p.cards[a].k === p.cards[b].k) { p.cards[a].done = p.cards[b].done = true; p.sel = []; p.pairs++; SFX.ok(); p.sc = p.pairs; if (p.pairs * 2 >= n) { p.fin = 1; p.sc = p.pairs + Math.max(0, S.T - S.t) / 100; } } else p.wait = .7; } }
  },
  bot(S, p, sk) {
    if (p.wait > 0) return {}; if (!botEvery(p, .3 - sk * .15)) return {}; const n = p.cards.length;
    if (p.bt.t == null || p.cards[p.bt.t].open || p.cards[p.bt.t].done) {
      const known = {}; Object.entries(p.mem).forEach(([i, k]) => { i = +i; if (!p.cards[i].done && Math.random() < .5 + sk * .5) (known[k] = known[k] || []).push(i); });
      let t = -1; if (p.sel.length === 1) { const k0 = p.cards[p.sel[0]].k; const m = (known[k0] || []).find(i => i !== p.sel[0]); if (m != null) t = m; }
      if (t < 0 && p.sel.length === 0) { const pr = Object.values(known).find(a => a.length >= 2); if (pr) t = pr[0]; }
      if (t < 0) { const un = p.cards.map((c2, i) => i).filter(i => !p.cards[i].done && !p.cards[i].open && p.mem[i] == null); const any = p.cards.map((c2, i) => i).filter(i => !p.cards[i].done && !p.cards[i].open); t = pick(un.length ? un : any); }
      p.bt.t = t;
    }
    if (p.bt.t === p.cur) { const t = p.bt.t; p.bt.t = null; return { a: 1, _t: t }; } return (p.bt.t - p.cur + n) % n <= n / 2 ? { r: 1 } : { l: 1 };
  },
  fmt(S, p) { return p.pairs + '/' + p.cards.length / 2; },
  draw() {},
  drawP(S, p, L) {
    const n = p.cards.length, cols = 4, rows = Math.ceil(n / cols), cs = Math.min(66, (L.w - 20) / cols, (L.h - 100) / rows), x0 = L.x + (L.w - cs * cols) / 2, y0 = L.y + 70; p.hit = [];
    p.cards.forEach((cd, i) => { const x = x0 + (i % cols) * cs, y = y0 + Math.floor(i / cols) * cs; p.hit.push({ x: x + 3, y: y + 3, w: cs - 6, h: cs - 6, i });
      if (cd.done) { box(x + 3, y + 3, cs - 6, cs - 6, 12, 'transparent', PC[p.slot], 2); g.globalAlpha = .5; laneItem(cd.k, x + cs / 2, y + cs / 2, cs / 70); g.globalAlpha = 1; return; }
      box(x + 3, y + 3, cs - 6, cs - 6, 12, cd.open ? '#fff' : wcol(S), i === p.cur ? PC[p.slot] : null, 4);
      if (cd.open) laneItem(cd.k, x + cs / 2, y + cs / 2, cs / 70); else txt('?', x + cs / 2, y + cs / 2 + 1, cs * .36, 'rgba(255,255,255,.75)', 'center', FD); });
    if (p.peek) txt(tr('Запоминай!', 'Remember!'), L.x + L.w / 2, L.y + 40, 16, C.hot, 'center', FD);
  },
  med: [4, 6, 6.15],
};

// 32. Прятки: следи, под какой крышкой спрятан предмет
ENG.hide = {
  keys: 'lra', time: 70,
  initP(S, p) { p.r = 0; this.round(S, p); },
  round(S, p) { const c = S.g, n = c.cups || 3; p.n = n; p.pos = []; for (let i = 0; i < n; i++) p.pos.push(i); p.at = Math.floor(p.rng() * n); p.ph = 'show'; p.pt = 0; p.cur = Math.floor(n / 2);
    const k = (c.swaps || 4) + p.r; p.sw = []; for (let i = 0; i < k; i++) { const a = Math.floor(p.rng() * n); let b = Math.floor(p.rng() * (n - 1)); if (b >= a) b++; p.sw.push([a, b]); } p.si = 0; p.dur = Math.max(.16, (c.speed || .42) - p.r * .03); p.bt.guess = null; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; if (p.r >= (c.rounds || 6)) { p.fin = 1; return; } p.pt += dt;
    if (p.ph === 'show' && p.pt > 1.1) { p.ph = 'swap'; p.pt = 0; }
    else if (p.ph === 'swap' && p.pt > p.dur) { const [a, b] = p.sw[p.si]; const ia = p.pos.indexOf(a), ib = p.pos.indexOf(b); [p.pos[ia], p.pos[ib]] = [p.pos[ib], p.pos[ia]]; p.si++; p.pt = 0; SFX.tick(); if (p.si >= p.sw.length) { p.ph = 'pick'; p.pt = 0; } }
    else if (p.ph === 'pick') { const mh = mouseHit(p); if (mh >= 0) p.cur = mh; if (k.lP) { p.cur = (p.cur + p.n - 1) % p.n; SFX.tick(); } if (k.rP) { p.cur = (p.cur + 1) % p.n; SFX.tick(); }
      if (k.aP || mh >= 0 || p.pt > 5) { const ok = p.pos[p.cur] === p.at; if (ok) { p.sc++; SFX.ok(); } else SFX.bad(); p.ok = ok; p.ph = 'reveal'; p.pt = 0; } }
    else if (p.ph === 'reveal' && p.pt > .9) { p.r++; if (p.r < (c.rounds || 6)) this.round(S, p); }
  },
  bot(S, p, sk) {
    if (p.ph !== 'pick' || p.pt < .4) return {}; if (p.bt.guess == null) { const right = p.pos.indexOf(p.at); p.bt.guess = Math.random() < .5 + sk * .45 - p.r * .03 ? right : Math.floor(Math.random() * p.n); }
    if (!botEvery(p, .18)) return {}; if (p.cur === p.bt.guess) return { a: 1 }; return p.cur < p.bt.guess ? { r: 1 } : { l: 1 };
  },
  fmt(S, p) { return p.sc + '/' + (S.g.rounds || 6); },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, n = p.n, cw = Math.min(80, (L.w - 20) / n), cy = L.y + L.h / 2 + 20; p.hit = [];
    txt(tr('Раунд ', 'Round ') + Math.min(p.r + 1, c.rounds || 6) + '/' + (c.rounds || 6), L.x + L.w / 2, L.y + 30, 15, C.soft, 'center', FT, 600);
    // позиция каждой крышки (с анимацией обмена)
    const slotX = s => L.x + L.w / 2 + (s - (n - 1) / 2) * cw;
    for (let cup = 0; cup < n; cup++) {
      let s = p.pos.indexOf(cup), x = slotX(s), y = cy;
      if (p.ph === 'swap' && p.si < p.sw.length) { const [a, b] = p.sw[p.si]; if (cup === a || cup === b) { const o = cup === a ? b : a, so = p.pos.indexOf(o), k = ease(Math.min(1, p.pt / p.dur)); x = lerp(slotX(s), slotX(so), k); y = cy + Math.sin(k * Math.PI) * (cup === a ? -40 : 40); } }
      const lift = (p.ph === 'show' && p.pt < 1) || p.ph === 'reveal' ? 46 : 0;
      if (cup === p.at && lift) laneItem(c.item || 'star', x, cy + 8, cw / 70);
      const sel = p.ph === 'pick' && p.cur === s; if (p.ph === 'pick' || p.ph === 'reveal') p.hit.push({ x: slotX(s) - cw / 2, y: cy - 60, w: cw, h: 100, i: s });
      g.save(); g.translate(x, y - lift); g.fillStyle = sel ? PC[p.slot] : wcol(S); g.beginPath(); g.moveTo(-cw * .38, 26); g.lineTo(-cw * .28, -30); g.quadraticCurveTo(0, -40, cw * .28, -30); g.lineTo(cw * .38, 26); g.closePath(); g.fill(); box(-cw * .42, 20, cw * .84, 10, 5, 'rgba(21,23,27,.25)'); g.restore();
    }
    if (p.ph === 'reveal') txt(p.ok ? tr('Нашёл!', 'Found!') : tr('Мимо', 'Missed'), L.x + L.w / 2, cy + 110, 20, p.ok ? PC[p.slot] : '#E5484D', 'center', FD);
    if (p.ph === 'pick') txt(tr('Где он?', 'Where is it?'), L.x + L.w / 2, cy + 110, 18, C.ink2, 'center', FT, 600);
  },
  med: [3, 4, 6],
};

// 33. Босс: общий враг для всех (раз в 5 ходов)
ENG.boss = {
  keys: 'lra', time: 45, shared: true,
  init(S) { const A = S.A; S.boss = { x: A.x + A.w / 2, y: A.y + 190, hp: 22 * S.n + 10, max: 22 * S.n + 10, hit: 0, t: 0 }; S.shots = []; S.bul = []; S.pl.forEach((p, i) => { p.x = A.x + A.w * (.2 + i * .2); p.stun = 0; p.cd = 0; }); },
  upd(S, dt) {
    const A = S.A, B = S.boss, c = S.g; B.t += dt; B.x = A.x + A.w / 2 + Math.sin(B.t * .9) * (A.w / 2 - 140) * (1 - .3 * Math.cos(B.t * .37)); B.hit -= dt;
    const rate = (c.rate || 1) * (1 + (1 - B.hp / B.max) * 1.2) * (S.n / 4 * .6 + .4);
    if (Math.random() < dt * 2.2 * rate) { const t = pick(S.pl); S.shots.push({ x: B.x, y: B.y + 40, vx: (t.x - B.x) / 1.6 + (Math.random() - .5) * 120, vy: 260 + Math.random() * 120 }); }
    for (let i = S.shots.length - 1; i >= 0; i--) { const s = S.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > A.y + A.h) { S.shots.splice(i, 1); continue; } for (const p of S.pl) if (p.stun <= 0 && Math.abs(s.x - p.x) < 26 && Math.abs(s.y - (A.y + A.h - 50)) < 30) { p.stun = 1.1; p.sc = Math.max(0, p.sc - 2); SFX.bad(); S.shots.splice(i, 1); break; } }
    for (let i = S.bul.length - 1; i >= 0; i--) { const b = S.bul[i]; b.y -= 620 * dt; if (b.y < A.y + 90) { S.bul.splice(i, 1); continue; } if (Math.hypot(b.x - B.x, b.y - B.y) < 70) { S.bul.splice(i, 1); B.hp--; B.hit = .12; S.pl[b.o].sc++; SFX.hit(); if (B.hp <= 0) { S.bossDead = true; S.done = true; burst(B.x, B.y, C.hot, 60, 400); SFX.star(); } } }
  },
  updP(S, p, dt, k) {
    const A = S.A; p.stun -= dt; p.cd -= dt; if (p.stun > 0) return;
    p.x = clamp(p.x + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 380 * dt, A.x + 30, A.x + A.w - 30);
    if (soloMouse(p) && MOUSE.down) p.x = clamp(lerp(p.x, MOUSE.x, .2), A.x + 30, A.x + A.w - 30);
    if ((k.aP || (k.a && S.g.auto)) && p.cd <= 0) { S.bul.push({ x: p.x, y: A.y + A.h - 80, o: p.i }); p.cd = .32; SFX.tick(); }
  },
  bot(S, p, sk) {
    if (p.stun > 0) return {}; const A = S.A, B = S.boss; let tx = B.x + (p.i - 1.5) * 30;
    const danger = S.shots.find(s => Math.abs(s.x + s.vx * .3 - p.x) < 40 && s.y > A.y + A.h - 260); if (danger && Math.random() < sk) tx = p.x + (danger.x < p.x ? 120 : -120);
    const o = {}; if (p.x < tx - 14) o.r = 1; else if (p.x > tx + 14) o.l = 1; if (Math.abs(p.x - B.x) < 80 && p.cd <= 0 && Math.random() < .3 + sk * .6) o.a = 1; return o;
  },
  draw(S) {
    const A = S.A, B = S.boss, c = S.g;
    box(A.x + 200, A.y + 66, A.w - 400, 22, 11, soft2()); box(A.x + 200, A.y + 66, (A.w - 400) * Math.max(0, B.hp / B.max), 22, 11, '#E5484D'); txt(tr(c.bn[0], c.bn[1]) + ' · ' + Math.max(0, B.hp), A.x + A.w / 2, A.y + 78, 13, '#fff', 'center', FT, 700);
    if (B.hp > 0) { g.save(); g.translate(B.x, B.y + (SV.set.calm ? 0 : Math.sin(B.t * 3) * 6)); circ(0, 6, 72, 'rgba(21,23,27,.15)'); circ(0, 0, 68, B.hit > 0 ? '#fff' : (c.bcol || '#15171B')); laneItem(c.face || 'bug', 0, -6, 2.6); circ(-24, 30, 7, '#fff'); circ(24, 30, 7, '#fff'); circ(-24 + Math.sin(B.t) * 2, 31, 3, C.ink); circ(24 + Math.sin(B.t) * 2, 31, 3, C.ink); g.restore(); }
    for (const s of S.shots) laneItem(c.shot || 'spark', s.x, s.y, .7);
    for (const b of S.bul) { const p = S.pl[b.o]; circ(b.x, b.y, 7, PC[p.slot], '#fff', 2); }
    line(A.x + 20, A.y + A.h - 24, A.x + A.w - 20, A.y + A.h - 24, C.line, 4);
    for (const p of S.pl) { g.globalAlpha = p.stun > 0 ? .45 : 1; drawHero(p.hero, p.x, A.y + A.h - 60, .8, p.stun > 0 ? -1 : 0, S.t + p.i); g.globalAlpha = 1; circ(p.x, A.y + A.h - 18, 6, PC[p.slot]); }
    if (S.bossDead) txt(tr('Босс повержен!', 'Boss defeated!'), A.x + A.w / 2, A.y + A.h / 2, 44, C.hot, 'center', FD);
  },
  fmt(S, p) { return Math.round(p.sc); },
  med: [8, 14, 20],
};
