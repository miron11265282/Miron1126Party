// 25 механик. Каждая мини-игра — механика + свои предметы, правило и вид.
'use strict';
const dk = () => SV.set.dark;
const inkC = () => dk() ? '#fff' : C.ink;
const soft2 = () => dk() ? '#2B3037' : '#E7E9EC';

// 1. Жми быстрее (с перегревом или чередованием)
ENG.mash = {
  keys: 'a', time: 20,
  initP(S, p) { p.prog = 0; p.heat = 0; p.stall = 0; p.side = 0; p.ang = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; p.heat = Math.max(0, p.heat - dt * (c.cool || 1.2)); p.stall -= dt; p.ang *= .9;
    if (p.fin || p.stall > 0) return;
    let hit = false;
    if (c.alt) { if ((p.side === 0 && k.lP) || (p.side === 1 && k.rP)) { hit = true; p.side ^= 1; } else if (k.lP || k.rP) { p.stall = .25; SFX.bad(); } }
    else if (k.aP) hit = true;
    if (hit) {
      p.prog += 1; p.ang += .6; SFX.tick(); if (c.heat) { p.heat += c.heat; if (p.heat > 1) { p.stall = 1.2; p.heat = .6; SFX.bad(); floatText(tr('Перегрев!', 'Overheat!'), p.L.x + p.L.w / 2, p.L.y + 60, '#E5484D'); } }
      if (p.prog >= c.n) { p.fin = 1; p.ft = S.t; p.sc = c.n + (S.T - S.t); SFX.ok(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, PC[p.slot], 20); }
      else p.sc = p.prog;
    }
  },
  bot(S, p, sk) { const c = S.g; if (c.heat && p.heat > .65 + sk * .2) return {}; const rate = 5 + sk * 6; if (!botEvery(p, 1 / rate * (0.8 + Math.random() * .4))) return {}; return c.alt ? (p.side ? { r: 1 } : { l: 1 }) : { a: 1 }; },
  fmt(S, p) { return p.fin ? p.ft.toFixed(2) + tr(' с', ' s') : Math.floor(p.prog) + '/' + S.g.n; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, k = p.prog / c.n, cx = L.x + L.w / 2;
    box(L.x + 20, L.y + L.h - 40, L.w - 40, 16, 8, soft2()); box(L.x + 20, L.y + L.h - 40, (L.w - 40) * k, 16, 8, PC[p.slot]);
    if (c.heat) { box(L.x + 20, L.y + L.h - 66, L.w - 40, 10, 5, soft2()); box(L.x + 20, L.y + L.h - 66, (L.w - 40) * Math.min(1, p.heat), 10, 5, p.heat > .7 ? '#E5484D' : '#FFC93C'); }
    const y = c.rise ? L.y + L.h - 130 - k * L.h * .42 : L.y + L.h / 2 - 20;
    if (c.base) laneItem(c.base, cx, L.y + L.h - 110, 2.2);
    if (c.rise) { const py = L.y + L.h - 110; box(cx - L.w * .36, py, L.w * .72, 26, 8, dk() ? '#3A4048' : '#D5D9DF'); circ(cx, py + 2, 16, dk() ? '#22262C' : '#B9BEC6'); const top = y + 12; box(cx - 7, top, 14, py - top, 3, '#8C93A0'); for (let ty = top + 6; ty < py; ty += 9) line(cx - 7, ty, cx + 7, ty + 4, '#5F6670', 2); }
    g.save(); g.translate(cx, y); g.rotate(c.spin ? p.prog * .5 : Math.sin(p.ang) * .3); laneItem(c.item, 0, 0, 2.4 + (c.grow ? k * 1.6 : 0)); g.restore();
    if (c.alt) { txt('←', cx - 40, L.y + 40, 30, p.side === 0 ? PC[p.slot] : C.line, 'center', FD); txt('→', cx + 40, L.y + 40, 30, p.side === 1 ? PC[p.slot] : C.line, 'center', FD); }
    if (p.stall > 0) txt('…', cx, y - 60, 30, '#E5484D', 'center', FD);
  },
  med: [20, 30, 34],
};

// 2. Останови вовремя
ENG.stop = {
  keys: 'a', time: 30,
  initP(S, p) { p.r = 0; p.pos = 0; p.dir = 1; p.wait = 0; p.last = null; this.zone(S, p); },
  zone(S, p) { const c = S.g; p.zw = Math.max(.05, (c.zw || .16) - p.r * (c.shrink || 0)); p.zc = .15 + p.rng() * .7; p.sp = (c.sp || .9) + p.r * (c.acc || .2); },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; if (p.fin) return;
    if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) { if (p.r >= (c.rounds || 5)) { p.fin = 1; return; } this.zone(S, p); } return; }
    if (c.mode === 'wave') p.pos = .5 + Math.sin(S.t * p.sp * 3 + p.i) * .5 * Math.sin(S.t * 1.3); else { p.pos += p.dir * p.sp * dt; if (p.pos > 1) { p.pos = 1; p.dir = -1; } if (p.pos < 0) { p.pos = 0; p.dir = 1; } }
    if (k.aP) { const dd = Math.abs(p.pos - p.zc), ok = dd < p.zw / 2, pts = ok ? Math.round(100 - dd / (p.zw / 2) * 50) : 0; p.sc += pts; p.last = pts; p.r++; p.wait = .7; ok ? SFX.ok() : SFX.bad(); floatText(ok ? '+' + pts : tr('мимо', 'miss'), p.L.x + p.L.w / 2, p.L.y + 80, ok ? PC[p.slot] : '#E5484D'); }
  },
  bot(S, p, sk) { if (p.wait > 0 || p.fin) return {}; const err = (1 - sk) * .25 * (p.bt.e ?? (p.bt.e = Math.random() * 2 - 1)); if (Math.abs(p.pos - (p.zc + err * p.zw * 2)) < .02 + (1 - sk) * .03) { p.bt.e = Math.random() * 2 - 1; return { a: 1 }; } return {}; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, x0 = L.x + 30, w = L.w - 60, y = L.y + L.h / 2 + 60, vert = c.vert;
    txt(tr('Раунд ', 'Round ') + Math.min(p.r + 1, c.rounds || 5) + '/' + (c.rounds || 5), L.x + L.w / 2, L.y + 30, 15, C.soft, 'center', FT, 600);
    if (vert) { const yy = L.y + 80, hh = L.h - 140, cx = L.x + L.w / 2; box(cx - 18, yy, 36, hh, 18, soft2()); box(cx - 18, yy + hh * (1 - p.zc - p.zw / 2), 36, hh * p.zw, 8, WORLDS[S.g.world].col); laneItem(c.item, cx, yy + hh * (1 - p.pos), 1.3); return; }
    if (c.scene) laneItem(c.scene, L.x + L.w / 2, L.y + L.h / 2 - 80, 3);
    box(x0, y - 16, w, 32, 16, soft2()); box(x0 + w * (p.zc - p.zw / 2), y - 16, w * p.zw, 32, 8, WORLDS[S.g.world].col);
    box(x0 + w * (p.zc - p.zw / 6), y - 16, w * p.zw / 3, 32, 4, 'rgba(255,255,255,.5)');
    laneItem(c.item, x0 + w * p.pos, y - 34, 1.1); line(x0 + w * p.pos, y - 18, x0 + w * p.pos, y + 18, inkC(), 3);
  },
  med: [250, 350, 430],
};

// 3. Реакция: кто первый нажмёт на сигнал
ENG.react = {
  keys: 'a', time: 45,
  init(S) { S.round = 0; S.wait = 1.5 + S.rng() * 2.5; S.sig = 0; S.fake = false; S.win = -1; S.cool = 0; },
  initP(S, p) { p.lock = false; p.rt = 0; },
  upd(S, dt) {
    const c = S.g;
    if (S.cool > 0) { S.cool -= dt; if (S.cool <= 0) { S.round++; if (S.round >= (c.rounds || 6)) { S.done = true; return; } S.wait = 1.2 + S.rng() * 3; S.sig = 0; S.win = -1; S.pl.forEach(p => p.lock = false); } return; }
    if (!S.sig) { S.wait -= dt; if (S.wait <= 0) { S.fake = c.fake && S.rng() < .3; S.sig = S.t; S.fake ? SFX.pop() : SFX.go(); if (S.fake) S.fakeT = .9; } }
    else if (S.fake) { S.fakeT -= dt; if (S.fakeT <= 0) { S.sig = 0; S.wait = .8 + S.rng() * 2; } }
    else if (S.t - S.sig > 2.5) { S.cool = 1; }
  },
  updP(S, p, dt, k) {
    if (!k.aP || p.lock || S.cool > 0) return;
    if (!S.sig || S.fake) { p.lock = true; p.sc = Math.max(0, p.sc - 1); SFX.bad(); floatText(tr('Рано!', 'Too early!'), p.L.x + p.L.w / 2, p.L.y + 120, '#E5484D'); return; }
    if (S.win < 0) { S.win = p.i; p.sc += 2; p.rt = S.t - S.sig; S.cool = 1.2; SFX.ok(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, PC[p.slot], 18); }
  },
  bot(S, p, sk) { if (!S.sig || S.cool > 0 || p.lock) return {}; if (S.fake) return Math.random() < (1 - sk) * .03 ? { a: 1 } : {}; const need = .5 - sk * .3 + (p.bt.j ?? (p.bt.j = Math.random() * .3)); if (S.t - S.sig > need) { p.bt.j = null; return { a: 1 }; } return {}; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, cy = L.y + L.h / 2 - 30;
    circ(cx, cy, 90, soft2());
    if (S.sig && S.cool <= 0) { circ(cx, cy, 90, S.fake ? '#B9BEC6' : WORLDS[c.world].col); laneItem(S.fake ? c.fakeItem || 'bomb' : c.item, cx, cy, 2.6); }
    else laneItem(c.idle || c.item, cx, cy, 2, 0);
    if (S.win === p.i) txt(Math.round(p.rt * 1000) + tr(' мс', ' ms'), cx, cy + 130, 24, PC[p.slot], 'center', FD);
    if (p.lock) txt(tr('ждёт раунд', 'wait'), cx, cy + 130, 18, '#E5484D', 'center', FT, 600);
    txt(tr('Раунд ', 'Round ') + Math.min(S.round + 1, c.rounds || 6), cx, L.y + 26, 15, C.soft, 'center', FT, 600);
  },
  med: [4, 7, 10],
};

// 4. Лови нужное, не лови лишнее
ENG.catch = {
  keys: 'lr', time: 30,
  initP(S, p) { p.x = .5; p.items = []; p.next = .3; p.stun = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, sp = (c.speed || 1) * (1 + S.t / 40);
    p.stun -= dt; if (p.stun <= 0) p.x = clamp(p.x + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dt * 1.25, .06, .94);
    p.next -= dt; if (p.next <= 0) { p.next = (c.every || .55) / Math.sqrt(sp); const bad = p.rng() < (c.badRate || .3); p.items.push({ x: .08 + p.rng() * .84, y: -.05, bad, k: bad ? c.bad[Math.floor(p.rng() * c.bad.length)] : c.good[Math.floor(p.rng() * c.good.length)], v: .32 + p.rng() * .2, r: p.rng() * 6 }); }
    for (let i = p.items.length - 1; i >= 0; i--) { const it = p.items[i]; it.y += it.v * sp * dt; if (c.wobble) it.x = clamp(it.x + Math.sin(S.t * 3 + it.r) * dt * .15, .05, .95);
      if (it.y > .86 && it.y < .95 && Math.abs(it.x - p.x) < .11) { p.items.splice(i, 1); if (it.bad) { p.sc = Math.max(0, p.sc - 2); p.stun = .5; SFX.bad(); floatText('−2', p.L.x + it.x * p.L.w, p.L.y + p.L.h * .8, '#E5484D'); } else { p.sc++; SFX.coin(); floatText('+1', p.L.x + it.x * p.L.w, p.L.y + p.L.h * .8, PC[p.slot]); } continue; }
      if (it.y > 1.05) p.items.splice(i, 1); }
  },
  bot(S, p, sk) {
    let best = null, bs = 1e9; for (const it of p.items) { if (it.y > .9) continue; const tt = (.9 - it.y), dx = Math.abs(it.x - p.x), sc = it.bad ? 1e9 : tt + dx * .6; if (sc < bs && dx / 1.25 < tt / (it.v * (S.g.speed || 1)) + .2) { bs = sc; best = it; } }
    let tx = best ? best.x : .5; for (const it of p.items) if (it.bad && it.y > .6 && Math.abs(it.x - p.x) < .14) tx = p.x + (it.x > p.x ? -.3 : .3);
    if (Math.random() > sk) return p.bt.prev || {}; const d = tx - p.x; return p.bt.prev = Math.abs(d) < .03 ? {} : d > 0 ? { r: 1 } : { l: 1 };
  },
  draw() {},
  drawP(S, p, L) {
    const c = S.g; for (const it of p.items) laneItem(it.k, L.x + it.x * L.w, L.y + it.y * L.h, 1.05);
    const px = L.x + p.x * L.w, py = L.y + L.h * .92; laneItem(c.catcher || 'pot', px, py, 1.6); if (p.stun > 0) txt('✕', px, py - 34, 20, '#E5484D', 'center', FD);
  },
  med: [18, 28, 36],
};

// 5. Уворачивайся: последний оставшийся
ENG.dodge = {
  keys: 'lr', time: 40, lastAlive: true,
  initP(S, p) { p.x = .5; p.hz = []; p.next = .5; p.lives = S.g.lives || 1; p.inv = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, sp = (c.speed || 1) * (1 + S.t / 18); p.inv -= dt;
    p.x = clamp(p.x + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dt * 1.3, .06, .94); p.sc = S.t;
    p.next -= dt; if (p.next <= 0) { p.next = (c.every || .45) / sp; const wide = c.wide && p.rng() < .25; p.hz.push({ x: .05 + p.rng() * .9, y: -.05, w: wide ? .3 : .08, v: .4 + p.rng() * .3, k: c.hazard[Math.floor(p.rng() * c.hazard.length)], s: p.rng() < .2 && c.sway }); }
    for (let i = p.hz.length - 1; i >= 0; i--) { const h = p.hz[i]; h.y += h.v * sp * dt; if (h.s) h.x += Math.sin(S.t * 4 + i) * dt * .3;
      if (p.inv <= 0 && h.y > .86 && h.y < .96 && Math.abs(h.x - p.x) < h.w / 2 + .04) { p.hz.splice(i, 1); p.lives--; p.inv = 1; SFX.hit(); if (p.lives <= 0) { p.out = true; p.sc = S.t; } continue; }
      if (h.y > 1.1) p.hz.splice(i, 1); }
  },
  bot(S, p, sk) {
    let danger = 0, dirs = 0; for (const h of p.hz) if (h.y > .45 && h.y < .92 && Math.abs(h.x - p.x) < h.w / 2 + .1) { danger = 1; dirs += h.x > p.x ? -1 : 1; }
    if (Math.random() > sk * 1.05) return p.bt.prev || {}; if (!danger) { const d = .5 - p.x; return p.bt.prev = Math.abs(d) < .1 ? {} : d > 0 ? { r: 1 } : { l: 1 }; }
    if (p.x < .12) dirs = 1; if (p.x > .88) dirs = -1; return p.bt.prev = dirs >= 0 ? { r: 1 } : { l: 1 };
  },
  fmt(S, p) { return S.g.lives > 1 ? '♥'.repeat(Math.max(0, p.lives)) : p.sc.toFixed(1); },
  final(S) { S.pl.forEach(p => { if (!p.out) p.sc = S.t + 5; }); },
  draw() {},
  drawP(S, p, L) {
    for (const h of p.hz) { if (h.w > .1) { box(L.x + (h.x - h.w / 2) * L.w, L.y + h.y * L.h - 10, h.w * L.w, 20, 10, '#5F6670'); } else laneItem(h.k, L.x + h.x * L.w, L.y + h.y * L.h, 1); }
    if (p.inv > 0 && Math.floor(p.inv * 10) % 2) return; drawHero(p.hero, L.x + p.x * L.w, L.y + L.h * .9, .7, 0, S.t);
  },
  med: [15, 25, 35],
};

// 6. Бег с прыжками (полосы по горизонтали)
ENG.run = {
  keys: 'a', time: 30, rows: true,
  initP(S, p) { p.d = 0; p.vy = 0; p.y = 0; p.obs = []; p.nx = 2; p.stun = 0; p.jumps = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, sp = (c.speed || 1) * (240 + S.t * 6);
    if (p.stun > 0) p.stun -= dt; else p.d += sp * dt;
    const ground = p.y >= 0;
    if (k.aP && (ground || (c.double && p.jumps < 2))) { p.vy = -(c.jump || 620); p.jumps++; SFX.pop(); }
    p.vy += 1900 * dt; p.y = Math.min(0, p.y + p.vy * dt); if (p.y >= 0) { p.vy = 0; p.jumps = 0; }
    while (p.nx * 100 < p.d + 1400) { p.nx += 2.6 + p.rng() * 3.2; p.obs.push({ x: p.nx * 100, k: c.obs[Math.floor(p.rng() * c.obs.length)], hi: c.high && p.rng() < .3 }); }
    for (const o of p.obs) { const dx = o.x - p.d - 60; if (!o.hit && dx > -20 && dx < 20) { const hitIt = o.hi ? p.y < -30 && p.y > -120 : p.y > -36; if (hitIt) { o.hit = 1; p.stun = .7; SFX.hit(); } } }
    p.obs = p.obs.filter(o => o.x - p.d > -200); p.sc = Math.floor(p.d / 100);
  },
  bot(S, p, sk) { if (p.y < 0 || p.stun > 0) return {}; const sp = 240 + S.t * 6; for (const o of p.obs) { const dx = o.x - p.d - 60; if (o.hi) continue; const want = 70 + sp * .12 + (1 - sk) * (Math.random() * 90 - 30); if (dx > 0 && dx < want) { if (o.bd == null) o.bd = Math.random() < sk + .12 ? 1 : 0; return o.bd ? { a: 1 } : {}; } } return {}; },
  fmt(S, p) { return p.sc + tr(' м', ' m'); },
  draw() {},
  drawP(S, p, L) {
    const gy = L.y + L.h - 14; line(L.x, gy, L.x + L.w, gy, C.line, 3);
    for (let i = 0; i < 12; i++) { const x = L.x + ((i * 140 - p.d * .5) % (L.w + 140) + L.w + 140) % (L.w + 140); line(x, gy + 6, x + 30, gy + 6, C.line, 2); }
    for (const o of p.obs) { const x = L.x + 60 + o.x - p.d; if (x > L.x - 30 && x < L.x + L.w + 30) laneItem(o.k, x, o.hi ? gy - 80 : gy - 18, 1.15); }
    g.save(); if (p.stun > 0) g.globalAlpha = .5; drawHero(p.hero, L.x + 60, gy - 26 * Math.min(1.3, L.h / 110) + p.y, .62 * Math.min(1.3, L.h / 110), 0, S.t * 2); g.restore();
  },
  med: [60, 85, 105],
};

// 7. Сосчитай
ENG.count = {
  keys: 'lra', time: 50,
  init(S) { S.round = 0; S.newRound = () => { const c = S.g; S.ph = 'show'; S.pt2 = 0; S.items = []; S.ans = 4 + Math.floor(S.rng() * (5 + S.round * 3)); const dis = c.dis ? 3 + Math.floor(S.rng() * 6) : 0; for (let i = 0; i < S.ans + dis; i++) S.items.push({ k: i < S.ans ? c.item : c.dis[Math.floor(S.rng() * c.dis.length)], x: .1 + S.rng() * .8, y: .1 + S.rng() * .8, vx: c.move ? S.rng() - .5 : 0, vy: c.move ? S.rng() - .5 : 0 }); S.pl.forEach(p => { p.g = 5; p.lock = 0; }); }; S.newRound(); },
  upd(S, dt) {
    S.pt2 += dt; for (const it of S.items) { it.x += it.vx * dt * .3; it.y += it.vy * dt * .3; if (it.x < .05 || it.x > .95) it.vx *= -1; if (it.y < .05 || it.y > .95) it.vy *= -1; }
    if (S.ph === 'show' && S.pt2 > (S.g.show || 3.2)) { S.ph = 'guess'; S.pt2 = 0; }
    if (S.ph === 'guess' && (S.pt2 > 7 || S.pl.every(p => p.lock))) { S.ph = 'reveal'; S.pt2 = 0; S.pl.forEach(p => { const d = Math.abs(p.g - S.ans), pts = d === 0 ? 3 : d === 1 ? 1 : 0; p.sc += pts; p.last = pts; }); SFX.ok(); }
    if (S.ph === 'reveal' && S.pt2 > 2) { S.round++; if (S.round >= 3) S.done = true; else S.newRound(); }
  },
  updP(S, p, dt, k) { if (S.ph !== 'guess' || p.lock) return; if (k.lP) { p.g = Math.max(0, p.g - 1); SFX.tick(); } if (k.rP) { p.g++; SFX.tick(); } if (k.aP) { p.lock = 1; SFX.pop(); } },
  bot(S, p, sk) { if (S.ph !== 'guess' || p.lock) return {}; if (p.bt.t == null) p.bt.t = S.ans + (Math.random() < sk ? 0 : Math.random() < .5 ? -1 : 1) * (1 + (Math.random() < .3 ? 1 : 0)); if (!botEvery(p, .18)) return {}; if (p.g < p.bt.t) return { r: 1 }; if (p.g > p.bt.t) return { l: 1 }; p.bt.t = null; return { a: 1 }; },
  draw(S) {
    const A = { x: 300, y: 150, w: 680, h: 300 }; if (S.ph === 'show') { box(A.x - 20, A.y - 20, A.w + 40, A.h + 40, 24, dk() ? '#2B3037' : '#fff'); for (const it of S.items) laneItem(it.k, A.x + it.x * A.w, A.y + it.y * A.h, 1.1); }
  },
  drawP(S, p, L) {
    if (S.ph === 'show') return; const cx = L.x + L.w / 2, cy = L.y + L.h / 2;
    laneItem(S.g.item, cx, cy - 120, 1.6); txt(tr('Сколько?', 'How many?'), cx, cy - 70, 18, C.soft, 'center', FT, 600);
    box(cx - 70, cy - 40, 140, 100, 24, p.lock ? PC[p.slot] : soft2()); txt(p.g, cx, cy + 10, 52, p.lock ? '#fff' : inkC(), 'center', FD);
    if (S.ph === 'reveal') txt(tr('Ответ: ', 'Answer: ') + S.ans + '  +' + p.last, cx, cy + 110, 20, PC[p.slot], 'center', FD);
  },
  med: [4, 7, 9],
};

// 8. Повтори последовательность
ENG.simon = {
  keys: 'lra', time: 80, lastAlive: false,
  init(S) { S.seq = []; S.add = () => { S.seq.push(Math.floor(S.rng() * 3)); S.ph = 'show'; S.pt2 = 0; S.pl.forEach(p => { if (!p.out) { p.pos = 0; p.okR = 0; } }); }; S.add(); },
  upd(S, dt) {
    S.pt2 += dt; const step = S.g.fast ? .42 : .6;
    if (S.ph === 'show') { const i = Math.floor(S.pt2 / step); S.lit = (S.pt2 % step < step * .7) ? S.seq[i] : -1; if (S.pt2 % step < dt && i < S.seq.length) AU.tone([392, 523, 659][S.seq[i]], .2, 'triangle', .1); if (i >= S.seq.length) { S.ph = 'input'; S.pt2 = 0; S.lit = -1; } }
    if (S.ph === 'input' && (S.pl.every(p => p.out || p.okR) || S.pt2 > 3 + S.seq.length * 1.2)) { S.pl.forEach(p => { if (!p.out && !p.okR) { p.out = true; } }); if (S.pl.every(p => p.out)) { S.done = true; return; } S.add(); }
  },
  updP(S, p, dt, k) { if (S.ph !== 'input' || p.okR) return; const b = k.lP ? 0 : k.aP ? 1 : k.rP ? 2 : -1; if (b < 0) return; p.flash = b; p.ft = .15; if (S.seq[p.pos] === b) { p.pos++; AU.tone([392, 523, 659][b], .12, 'triangle', .08); if (p.pos >= S.seq.length) { p.okR = 1; p.sc = S.seq.length; } } else { p.out = true; SFX.bad(); } },
  bot(S, p, sk) { if (S.ph !== 'input' || p.okR) return {}; if (!botEvery(p, .3)) return {}; const lim = 3 + sk * 9 + Math.random() * 2; const b = S.seq.length > lim && Math.random() < .3 ? (S.seq[p.pos] + 1) % 3 : S.seq[p.pos]; return [{ l: 1 }, { a: 1 }, { r: 1 }][b]; },
  draw() {},
  drawP(S, p, L) {
    const its = S.g.icons, cx = L.x + L.w / 2, cy = L.y + L.h / 2; p.ft = (p.ft || 0) - 1 / 60;
    txt(tr('Длина ', 'Length ') + S.seq.length, cx, L.y + 26, 16, C.soft, 'center', FT, 600);
    [-1, 0, 1].forEach((o, b) => { const x = cx + o * Math.min(110, L.w / 3.2), on = S.lit === b || (p.ft > 0 && p.flash === b); circ(x, cy, Math.min(48, L.w / 7), on ? WORLDS[S.g.world].col : soft2()); laneItem(its[b], x, cy, on ? 1.5 : 1.2); txt(['←', '↑', '→'][b], x, cy + 70, 18, C.soft, 'center', FD); });
    if (S.ph === 'input' && !p.out) txt(p.okR ? '✓' : p.pos + '/' + S.seq.length, cx, cy + 130, 24, PC[p.slot], 'center', FD);
  },
  med: [6, 9, 12],
};

// 9. Брось в цель (цель движется, снаряд летит не сразу)
ENG.throw = {
  keys: 'a', time: 35,
  initP(S, p) { p.ax = .5; p.shots = []; p.left = S.g.shots || 6; p.cool = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; p.ax = .5 + Math.sin(S.t * (c.aim || 2.2) + p.i * .7) * .45; p.cool -= dt;
    p.tx = .5 + Math.sin(S.t * (c.tsp || 1) * 1.3) * .38 * (c.still ? 0 : 1);
    if (k.aP && p.left > 0 && p.cool <= 0) { p.shots.push({ x: p.ax, t: 0 }); p.left--; p.cool = .35; SFX.pop(); }
    for (const s of p.shots) { if (s.done) continue; s.t += dt / (c.fly || .7); if (s.t >= 1) { s.done = 1; const d = Math.abs(s.x - p.tx), pts = d < .05 ? 3 : d < .11 ? 2 : d < .18 ? 1 : 0; p.sc += pts; s.pts = pts; pts ? SFX.ok() : SFX.bad(); floatText(pts ? '+' + pts : tr('мимо', 'miss'), p.L.x + s.x * p.L.w, p.L.y + 100, pts ? PC[p.slot] : '#E5484D'); } }
    if (p.left <= 0 && p.shots.every(s => s.done)) p.fin = 1;
  },
  bot(S, p, sk) { if (p.cool > 0 || p.left <= 0) return {}; const c = S.g, fut = .5 + Math.sin((S.t + (c.fly || .7)) * (c.tsp || 1) * 1.3) * .38 * (c.still ? 0 : 1); const tol = .02 + (1 - sk) * .12; return Math.abs(p.ax - fut) < tol && Math.random() < .5 ? { a: 1 } : {}; },
  fmt(S, p) { return p.sc + ' · ' + p.left; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, ty = L.y + 90; laneItem(c.target, L.x + p.tx * L.w, ty, 1.8);
    g.setLineDash([4, 8]); line(L.x + p.ax * L.w, L.y + L.h - 60, L.x + p.ax * L.w, ty + 40, C.line, 2); g.setLineDash([]);
    for (const s of p.shots) if (!s.done) laneItem(c.item, L.x + s.x * L.w, L.y + L.h - 60 - (L.h - 150) * s.t, 1.1 - s.t * .3);
    laneItem(c.item, L.x + p.ax * L.w, L.y + L.h - 50, 1.3);
  },
  med: [8, 12, 15],
};

// 10. Башня: роняй и ровняй
ENG.stack = {
  keys: 'a', time: 45,
  initP(S, p) { p.tower = [{ x: .5, w: .5 }]; p.cur = { x: 0, w: .5, d: 1 }; p.fall = null; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; if (p.fin) return; const sp = (c.sp || .7) + p.tower.length * .05;
    p.cur.x += p.cur.d * sp * dt; if (p.cur.x + p.cur.w / 2 > 1) { p.cur.d = -1; } if (p.cur.x - p.cur.w / 2 < 0) p.cur.d = 1;
    if (k.aP) { const top = p.tower[p.tower.length - 1], l = Math.max(top.x - top.w / 2, p.cur.x - p.cur.w / 2), r = Math.min(top.x + top.w / 2, p.cur.x + p.cur.w / 2);
      if (r - l <= .01) { p.fin = 1; SFX.bad(); return; } const perfect = Math.abs(p.cur.x - top.x) < .008;
      const nw = perfect ? top.w : r - l, nx = perfect ? top.x : (l + r) / 2; p.tower.push({ x: nx, w: nw }); p.sc = p.tower.length - 1; perfect ? SFX.ok() : SFX.pop(); if (perfect) floatText(tr('ровно!', 'perfect!'), p.L.x + p.L.w / 2, p.L.y + 60, PC[p.slot]);
      p.cur = { x: p.rng() < .5 ? nw / 2 : 1 - nw / 2, w: nw, d: p.rng() < .5 ? 1 : -1 }; }
  },
  bot(S, p, sk) { const top = p.tower[p.tower.length - 1]; if (p.bt.off == null) p.bt.off = (Math.random() - .5) * (1 - sk) * .2; const tol = .01; if (Math.abs(p.cur.x - (top.x + p.bt.off)) < tol) { p.bt.off = null; return { a: 1 }; } return {}; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, bh = 30, base = L.y + L.h - 20, off = Math.max(0, p.tower.length - 12) * bh;
    p.tower.forEach((b, i) => { const y = base - i * bh + off; if (y < L.y - 40) return; layerDraw(c, i, L.x + (b.x - b.w / 2) * L.w, y - bh, b.w * L.w, bh - 3); });
    if (!p.fin) layerDraw(c, p.tower.length, L.x + (p.cur.x - p.cur.w / 2) * L.w, base - p.tower.length * bh + off - bh - 30, p.cur.w * L.w, bh - 3);
  },
  med: [10, 16, 22],
};
function layerDraw(c, i, x, y, w, h) {
  const pal = c.pal || ['#F2700C', '#2E333A']; const col = pal[i % pal.length];
  box(x, y, w, h, c.round ? h / 2 : 6, col);
  if (c.detail === 'phone') { box(x + 6, y + 5, w - 12, h - 10, 3, '#7FB2F0'); }
  if (c.detail === 'server') { for (let k = 0; k < 3; k++) circ(x + 12 + k * 10, y + h / 2, 2.5, k === 0 ? '#36C26B' : '#5F6670'); line(x + w * .5, y + h / 2, x + w - 10, y + h / 2, '#5F6670', 2); }
  if (c.detail === 'book') { line(x + 8, y + 4, x + 8, y + h - 4, 'rgba(255,255,255,.6)', 3); }
}

// 11. Гонка: жми влево-вправо по очереди
ENG.alt = {
  keys: 'lr', time: 30, rows: true,
  initP(S, p) { p.d = 0; p.side = 0; p.v = 0; p.trip = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; p.trip -= dt; if (p.fin) return;
    if (p.trip <= 0) { if ((p.side === 0 && k.lP) || (p.side === 1 && k.rP)) { p.v += c.boost || 26; p.side ^= 1; SFX.tick(); } else if (k.lP || k.rP) { p.trip = .3; p.v *= .5; } }
    p.v *= Math.pow(c.drag || .25, dt); p.d += p.v * dt; const goal = c.goal || 1000;
    if (p.d >= goal) { p.fin = S.t; p.sc = 1000 - S.t * 10; SFX.ok(); } else p.sc = p.d / goal * 100;
  },
  bot(S, p, sk) { if (!botEvery(p, 1 / (5 + sk * 6) * (0.85 + Math.random() * .3))) return {}; if (Math.random() > sk + .25) return p.side ? { l: 1 } : { r: 1 }; return p.side ? { r: 1 } : { l: 1 }; },
  fmt(S, p) { return p.fin ? p.fin.toFixed(1) + tr(' с', ' s') : Math.floor(p.sc) + '%'; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, k = Math.min(1, p.d / (c.goal || 1000)), x = L.x + 30 + k * (L.w - 80), y = L.y + L.h - 14;
    line(L.x, y, L.x + L.w, y, C.line, 3); g.setLineDash([10, 10]); line(L.x + L.w - 40, L.y, L.x + L.w - 40, y, C.ink2, 3); g.setLineDash([]);
    laneItem(c.ride || 'car', x, y - 16, 1.2); if (c.rider !== false) drawHero(p.hero, x, y - 46, .45, p.fin ? 1 : 0, S.t * 3);
    txt(p.side ? '→' : '←', L.x + 20, L.y + 20, 20, PC[p.slot], 'left', FD);
  },
  med: [50, 70, 80],
};

// 12. Баланс: удержи поднос
ENG.balance = {
  keys: 'lr', time: 35, lastAlive: true,
  initP(S, p) { p.a = 0; p.v = 0; p.wind = 0; },
  upd(S, dt) { S.gust = Math.sin(S.t * .9) * .6 + Math.sin(S.t * 2.3 + 1) * .4; },
  updP(S, p, dt, k) {
    const c = S.g, lvl = 1 + S.t / 9; p.v += (Math.sin(p.a) * 4.5 + S.gust * (c.wind || .8) * lvl * 1.1 + (Math.random() - .5) * 5 * lvl) * dt;
    p.v += ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dt * 4.2; p.v *= .985; p.a += p.v * dt; p.sc = S.t;
    if (Math.abs(p.a) > (c.lim || .75)) { p.out = true; SFX.hit(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, '#E5484D', 14); }
  },
  bot(S, p, sk) { p.bt.rt = (p.bt.rt || 0) - 1 / 60; if (p.bt.rt > 0) return p.bt.prev || {}; p.bt.rt = .06 + (1 - sk) * .32 * Math.random(); const want = -(p.a * 2 + p.v * (0.6 + sk * .4)) + (Math.random() - .5) * (1 - sk) * 1.2; return p.bt.prev = Math.abs(want) < .05 ? {} : want > 0 ? { r: 1 } : { l: 1 }; },
  fmt(S, p) { return p.sc.toFixed(1); },
  final(S) { S.pl.forEach(p => { if (!p.out) p.sc = S.T + 1; }); },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, cy = L.y + L.h * .62; drawHero(p.hero, cx, cy + 70, 1, Math.abs(p.a) > .5 ? -1 : 0, S.t);
    g.save(); g.translate(cx, cy); g.rotate(p.a); box(-L.w * .38, -6, L.w * .76, 12, 6, c.tray || C.ink2);
    (c.load || ['cup']).forEach((k, i, a) => laneItem(k, (i - (a.length - 1) / 2) * 40, -26 - (c.pile ? i * 26 : 0) + (c.pile ? (a.length - 1) * 0 : 0), 1));
    g.restore(); txt('↔ ' + Math.round(Math.abs(p.a) / (c.lim || .75) * 100) + '%', cx, L.y + 30, 16, Math.abs(p.a) > .5 ? '#E5484D' : C.soft, 'center', FT, 600);
  },
  med: [15, 25, 34],
};

// 13. Держи и отпусти точно
ENG.hold = {
  keys: 'a', time: 40, holdA: true,
  initP(S, p) { p.r = 0; p.lv = 0; p.st = 'wait'; p.tg = .4 + p.rng() * .5; p.w = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; if (p.fin) return;
    if (p.st === 'show') { p.w -= dt; if (p.w <= 0) { p.r++; if (p.r >= (c.rounds || 4)) { p.fin = 1; return; } p.lv = 0; p.tg = .35 + p.rng() * .55; p.st = 'wait'; } return; }
    if (k.a) { p.st = 'fill'; p.lv += dt * (c.rate || .35) * (1 + p.lv * (c.accel || 1.2)); if (p.lv > 1.05) { p.st = 'show'; p.w = 1; p.last = 0; SFX.bad(); floatText(tr('Перелил!', 'Overflow!'), p.L.x + p.L.w / 2, p.L.y + 80, '#E5484D'); } }
    else if (p.st === 'fill') { const d = Math.abs(p.lv - p.tg), pts = d < .02 ? 100 : Math.max(0, Math.round(100 - d * 600)); p.sc += pts; p.last = pts; p.st = 'show'; p.w = 1; pts ? SFX.ok() : SFX.bad(); floatText('+' + pts, p.L.x + p.L.w / 2, p.L.y + 80, PC[p.slot]); }
  },
  bot(S, p, sk) { if (p.st === 'show' || p.fin) return {}; if (p.bt.stop == null) p.bt.stop = p.tg - .015 + (Math.random() - .5) * (1 - sk) * .25; if (p.lv < p.bt.stop) return { a: 1 }; p.bt.stop = null; return {}; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, bw = Math.min(150, L.w * .6), bh = L.h * .62, by = L.y + 60;
    box(cx - bw / 2, by, bw, bh, 18, null, inkC(), 3);
    const hide = c.blind && p.st === 'fill' && p.lv > .5; const fl = hide ? 0 : Math.min(1, p.lv);
    if (!hide) { g.save(); rr(cx - bw / 2, by, bw, bh, 18); g.clip(); g.fillStyle = c.liquid || '#E8A34A'; g.fillRect(cx - bw / 2, by + bh * (1 - fl), bw, bh * fl); g.restore(); }
    else txt('?', cx, by + bh / 2, 60, C.soft, 'center', FD);
    const ty = by + bh * (1 - p.tg); line(cx - bw / 2 - 16, ty, cx + bw / 2 + 16, ty, WORLDS[c.world].col, 4); laneItem(c.item, cx + bw / 2 + 34, ty, .9);
    txt(tr('Раунд ', 'Round ') + Math.min(p.r + 1, c.rounds || 4), cx, L.y + 26, 15, C.soft, 'center', FT, 600);
  },
  med: [220, 300, 360],
};

// 14. Найди такой же (или лишний)
ENG.find = {
  keys: 'lra', time: 30,
  initP(S, p) { p.cur = 0; p.lock = 0; this.round(S, p); },
  round(S, p) { const c = S.g, n = c.n || 9, pool = shuffle([...c.pool]); p.target = pool[0]; p.grid = []; const pos = Math.floor(p.rng() * n); for (let i = 0; i < n; i++) p.grid.push(i === pos ? (c.odd ? pool[1] : pool[0]) : (c.odd ? pool[0] : pool[1 + Math.floor(p.rng() * (pool.length - 1))])); p.ans = pos; },
  upd() {},
  updP(S, p, dt, k) {
    p.lock -= dt; if (p.lock > 0) return; const n = p.grid.length;
    if (k.lP) { p.cur = (p.cur + n - 1) % n; SFX.tick(); } if (k.rP) { p.cur = (p.cur + 1) % n; SFX.tick(); }
    if (k.aP) { if (p.cur === p.ans) { p.sc++; SFX.ok(); this.round(S, p); } else { p.lock = 1; SFX.bad(); } }
  },
  bot(S, p, sk) { if (p.lock > 0) return {}; if (!botEvery(p, .32 - sk * .2)) return {}; const n = p.grid.length; if (p.cur === p.ans) return Math.random() < .7 ? { a: 1 } : {}; const fw = (p.ans - p.cur + n) % n; if (Math.random() > sk + .2) return { a: 1 }; return fw <= n / 2 ? { r: 1 } : { l: 1 }; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, n = p.grid.length, cols = 3, cs = Math.min(84, (L.w - 20) / cols), x0 = L.x + (L.w - cs * cols) / 2, y0 = L.y + 120;
    if (!c.odd) { txt(tr('Найди:', 'Find:'), L.x + L.w / 2 - 30, L.y + 50, 16, C.soft, 'right', FT, 600); laneItem(p.target, L.x + L.w / 2 + 10, L.y + 50, 1.2); } else txt(tr('Найди лишний', 'Find the odd one'), L.x + L.w / 2, L.y + 50, 16, C.soft, 'center', FT, 600);
    p.grid.forEach((k, i) => { const x = x0 + (i % cols) * cs, y = y0 + Math.floor(i / cols) * cs; box(x + 4, y + 4, cs - 8, cs - 8, 14, i === p.cur ? PC[p.slot] : soft2()); g.save(); if (c.odd && c.rot && i !== p.ans) {} laneItem(k, x + cs / 2, y + cs / 2, cs / 60); g.restore(); });
    if (p.lock > 0) txt('✕', L.x + L.w / 2, L.y + L.h - 40, 30, '#E5484D', 'center', FD);
  },
  med: [8, 13, 17],
};

// 15. Сортируй: влево или вправо
ENG.sort = {
  keys: 'lr', time: 30,
  initP(S, p) { p.q = []; p.stun = 0; for (let i = 0; i < 4; i++) this.add(S, p); p.anim = 0; p.adir = 0; },
  add(S, p) { const c = S.g, left = p.rng() < .5, set = left ? c.left : c.right; p.q.push({ k: set[Math.floor(p.rng() * set.length)], side: left ? 0 : 1 }); },
  upd() {},
  updP(S, p, dt, k) {
    p.stun -= dt; p.anim = Math.max(0, p.anim - dt * 5); if (p.stun > 0) return;
    const pick = k.lP ? 0 : k.rP ? 1 : -1; if (pick < 0) return; const it = p.q.shift(); this.add(S, p); p.anim = 1; p.adir = pick; p.lastK = it.k;
    if (it.side === pick) { p.sc++; SFX.tick(); } else { p.sc = Math.max(0, p.sc - 1); p.stun = .6; SFX.bad(); }
  },
  bot(S, p, sk) { if (p.stun > 0 || !botEvery(p, .5 - sk * .32)) return {}; const s = Math.random() < sk + .05 ? p.q[0].side : 1 - p.q[0].side; return s ? { r: 1 } : { l: 1 }; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2;
    [0, 1].forEach(s => { const x = s ? L.x + L.w - 70 : L.x + 70, y = L.y + L.h - 80; box(x - 54, y - 40, 108, 90, 18, soft2()); txt(tr(c.ln[s][0], c.ln[s][1]), x, y + 30, 14, C.ink2, 'center', FT, 600); laneItem((s ? c.right : c.left)[0], x, y - 8, .9); });
    p.q.slice(0, 4).forEach((it, i) => laneItem(it.k, cx, L.y + 260 - i * 60, i ? .9 - i * .1 : 1.6));
    if (p.anim > 0) laneItem(p.lastK, cx + (p.adir ? 1 : -1) * (1 - p.anim) * (L.w / 2 - 70), L.y + 260 + (1 - p.anim) * 180, 1.4);
  },
  med: [25, 38, 48],
};

// 16. Шлейфы: поворачивай, не врежься (общая арена)
ENG.tron = {
  keys: 'lr', time: 60, shared: true, lastAlive: true,
  init(S) { S.gs = 10; S.gw = Math.floor((W - 40) / S.gs); S.gh = Math.floor((S.A.h - 64) / S.gs); S.grid = new Uint8Array(S.gw * S.gh); S.acc = 0;
    const st = [[.2, .3, 0], [.8, .7, 2], [.8, .3, 2], [.2, .7, 0]]; S.pl.forEach((p, i) => { const s = st[i]; p.x = Math.floor(S.gw * s[0]); p.y = Math.floor(S.gh * s[1]); p.d = s[2]; p.trail = []; }); },
  upd(S, dt) {
    S.acc += dt; const step = 1 / (S.g.sp || 14) * (1 - Math.min(.4, S.t / 120));
    while (S.acc > step) { S.acc -= step;
      for (const p of S.pl) { if (p.out) continue; const k = IN[p.slot]; if (p.qd != null) { p.d = p.qd; p.qd = null; }
        const dx = [1, 0, -1, 0][p.d], dy = [0, 1, 0, -1][p.d]; p.x += dx; p.y += dy;
        if (p.x < 0 || p.y < 0 || p.x >= S.gw || p.y >= S.gh || S.grid[p.y * S.gw + p.x]) { p.out = true; p.sc = S.t; SFX.hit(); burst(S.A.x + p.x * S.gs, S.A.y + p.y * S.gs, PC[p.slot], 20); continue; }
        S.grid[p.y * S.gw + p.x] = p.slot + 1; p.sc = S.t; }
      if (S.g.holes && Math.random() < .02) { const x = Math.floor(Math.random() * S.gw), y = Math.floor(Math.random() * S.gh); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const xx = x + a, yy = y + b; if (xx >= 0 && yy >= 0 && xx < S.gw && yy < S.gh) S.grid[yy * S.gw + xx] = 0; } }
    }
  },
  updP(S, p, dt, k) { if (k.lP) p.qd = ((p.qd ?? p.d) + 3) % 4; if (k.rP) p.qd = ((p.qd ?? p.d) + 1) % 4; },
  bot(S, p, sk) {
    const free = (d, n) => { let x = p.x, y = p.y, c = 0; for (let i = 0; i < n; i++) { x += [1, 0, -1, 0][d]; y += [0, 1, 0, -1][d]; if (x < 0 || y < 0 || x >= S.gw || y >= S.gh || S.grid[y * S.gw + x]) break; c++; } return c; };
    if (p.qd != null) return {}; const look = 3 + Math.floor(sk * 10), f = free(p.d, look); if (f >= look && Math.random() > .02) return {};
    if (Math.random() > sk + .15) return {}; const l = free((p.d + 3) % 4, 30), r = free((p.d + 1) % 4, 30); if (Math.max(l, r) <= f) return {}; return l > r ? { l: 1 } : { r: 1 };
  },
  fmt(S, p) { return p.out ? p.sc.toFixed(1) : '●'; },
  final(S) { S.pl.forEach(p => { if (!p.out) p.sc = S.t + 10; }); },
  draw(S) {
    const gs = S.gs, ox = S.A.x, oy = S.A.y + 56;
    for (let y = 0; y < S.gh; y++) for (let x = 0; x < S.gw; x++) { const v = S.grid[y * S.gw + x]; if (v) { g.fillStyle = PC[v - 1]; g.fillRect(ox + x * gs, oy + y * gs, gs - 1, gs - 1); } }
    for (const p of S.pl) if (!p.out) { circ(ox + p.x * gs + gs / 2, oy + p.y * gs + gs / 2, 9, PC[p.slot], '#fff', 3); if (S.g.item) laneItem(S.g.item, ox + p.x * gs + gs / 2, oy + p.y * gs - 14, .6); }
  },
  med: [12, 20, 30],
};

// 17. Вратари: защищай свою сторону
ENG.keeper = {
  keys: 'lr', time: 45, shared: true, lastAlive: true,
  init(S) { S.c = { x: W / 2, y: 84 + 345, s: 268 }; S.balls = []; S.nb = 1; S.pl.forEach(p => { p.pos = .5; p.lives = S.g.lives || 5; p.sc = p.lives; }); },
  upd(S, dt) {
    const c = S.c, half = c.s; S.nb -= dt; if (S.nb <= 0 && S.balls.length < (S.g.maxb || 3)) { S.nb = 3; const a = Math.random() * 7; S.balls.push({ x: c.x, y: c.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, k: pick(S.g.balls) }); }
    for (const b of S.balls) { const sp = 1 + S.t / 50; b.x += b.vx * dt * sp; b.y += b.vy * dt * sp;
      const sides = [['y', -1], ['x', 1], ['y', 1], ['x', -1]]; // верх, право, низ, лево
      for (let si = 0; si < 4; si++) { const [ax, sg] = sides[si], v = ax === 'x' ? b.x - c.x : b.y - c.y; if (v * sg < half - 14) continue;
        const p = S.pl.find(q => q.side === si && !q.out); const along = ax === 'x' ? (b.y - (c.y - half)) / (2 * half) : (b.x - (c.x - half)) / (2 * half);
        if (p && Math.abs(along - p.pos) > .13) { p.lives--; p.sc = p.lives; SFX.hit(); burst(b.x, b.y, PC[p.slot], 14); if (p.lives <= 0) p.out = true; b.dead = 1; break; }
        if (ax === 'x') { b.vx = -Math.abs(b.vx) * sg; b.x = c.x + (half - 15) * sg; } else { b.vy = -Math.abs(b.vy) * sg; b.y = c.y + (half - 15) * sg; } if (p) { b.vx += (Math.random() - .5) * 80; b.vy += (Math.random() - .5) * 80; SFX.tick(); } }
    }
    S.balls = S.balls.filter(b => !b.dead);
  },
  initP(S, p) { p.side = p.i; },
  updP(S, p, dt, k) { const dir = (p.side === 0 || p.side === 1) ? 1 : -1; p.pos = clamp(p.pos + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dir * dt * 1.4, .1, .9); },
  bot(S, p, sk) { const c = S.c; let t = .5, bd = 1e9; for (const b of S.balls) { const d = [c.y - c.s - b.y, c.x + c.s - b.x, c.y + c.s - b.y, c.x - c.s - b.x][p.side]; const ad = Math.abs(d); if (ad < bd) { bd = ad; t = (p.side % 2 ? (b.y - (c.y - c.s)) : (b.x - (c.x - c.s))) / (2 * c.s); } }
    if (Math.random() > sk + .05) return p.bt.prev || {}; const dir = (p.side === 0 || p.side === 1) ? 1 : -1, d = (t - p.pos) * dir; return p.bt.prev = Math.abs(d) < .03 ? {} : d > 0 ? { r: 1 } : { l: 1 }; },
  fmt(S, p) { return '♥'.repeat(Math.max(0, p.lives)); },
  draw(S) {
    const c = S.c, s = c.s; box(c.x - s, c.y - s, 2 * s, 2 * s, 12, dk() ? '#1F2328' : '#fff');
    for (let si = 0; si < 4; si++) { const p = S.pl.find(q => q.side === si); const col = p ? (p.out ? C.line : PC[p.slot]) : C.ink2;
      const seg = (a, b, lw) => { const pt = t => [[c.x - s + 2 * s * t, c.y - s], [c.x + s, c.y - s + 2 * s * t], [c.x - s + 2 * s * t, c.y + s], [c.x - s, c.y - s + 2 * s * t]][si]; const A = pt(a), B = pt(b); line(A[0], A[1], B[0], B[1], col, lw); };
      if (!p) seg(0, 1, 8); else { seg(0, 1, 2); if (!p.out) seg(p.pos - .12, p.pos + .12, 14); } }
    for (const b of S.balls) laneItem(b.k, b.x, b.y, .9);
  },
  med: [2, 3, 4],
};

// 18. Крюк: качается, бросай и тащи добычу
ENG.claw = {
  keys: 'a', time: 35,
  initP(S, p) { p.ang = 0; p.st = 'swing'; p.len = 40; p.got = null; p.items = []; for (let i = 0; i < 9; i++) this.spawn(S, p); },
  spawn(S, p) { const c = S.g, r = p.rng(), it = r < .18 ? { k: c.big, v: 5, wt: 2.5, s: 1.6 } : r < .3 ? { k: c.bad, v: -3, wt: 1, s: 1.1 } : r < .55 ? { k: c.junk, v: 1, wt: 1.8, s: 1.3 } : { k: c.small, v: 2, wt: 1, s: 1 }; for (let k = 0; k < 30; k++) { it.x = .1 + p.rng() * .8; it.y = .36 + p.rng() * .56; if (p.items.every(o => Math.hypot((o.x - it.x) * p.L.w, (o.y - it.y) * p.L.h) > 34 * (o.s + it.s))) break; } p.items.push(it); },
  upd() {},
  updP(S, p, dt, k) {
    const L = p.L, ox = L.x + L.w / 2, oy = L.y + 20, max = L.h + L.w * .3;
    if (p.st === 'swing') { p.ang = Math.sin(S.t * 1.9 + p.i) * 1.1; if (k.aP) { p.st = 'out'; SFX.pop(); } }
    else if (p.st === 'out') { p.len += 520 * dt; const hx = ox + Math.sin(p.ang) * p.len, hy = oy + Math.cos(p.ang) * p.len;
      for (const it of p.items) { const ix = L.x + it.x * L.w, iy = L.y + it.y * L.h; if (Math.hypot(ix - hx, iy - hy) < 22 * it.s) { p.got = it; p.items.splice(p.items.indexOf(it), 1); p.st = 'in'; break; } }
      if (p.len > max || hx < L.x || hx > L.x + L.w || hy > L.y + L.h) p.st = 'in'; }
    else if (p.st === 'in') { p.len -= 520 / (p.got ? p.got.wt : 1) * dt; if (p.len <= 40) { p.len = 40; p.st = 'swing'; if (p.got) { p.sc += p.got.v; p.got.v > 0 ? SFX.coin() : SFX.bad(); floatText((p.got.v > 0 ? '+' : '') + p.got.v, ox, oy + 50, p.got.v > 0 ? PC[p.slot] : '#E5484D'); p.got = null; this.spawn(S, p); } } }
  },
  bot(S, p, sk) { if (p.st !== 'swing') return {}; const L = p.L, ox = L.x + L.w / 2, oy = L.y + 20; for (const it of p.items) { if (it.v < (sk > .7 ? 2 : 1)) continue; const a = Math.atan2(L.x + it.x * L.w - ox, L.y + it.y * L.h - oy); if (Math.abs(a - p.ang) < .04 + (1 - sk) * .08) return { a: 1 }; } return {}; },
  draw() {},
  drawP(S, p, L) {
    const ox = L.x + L.w / 2, oy = L.y + 20; for (const it of p.items) laneItem(it.k, L.x + it.x * L.w, L.y + it.y * L.h, it.s);
    const hx = ox + Math.sin(p.ang) * p.len, hy = oy + Math.cos(p.ang) * p.len; line(ox, oy, hx, hy, inkC(), 3); box(ox - 20, oy - 14, 40, 16, 6, C.ink2);
    g.save(); g.translate(hx, hy); g.rotate(-p.ang); g.strokeStyle = PC[p.slot]; g.lineWidth = 4; g.beginPath(); g.arc(0, 6, 10, 0, Math.PI); g.stroke(); g.restore(); if (p.got) laneItem(p.got.k, hx, hy + 18, p.got.s);
  },
  med: [16, 26, 34],
};

// 19. Арена: собирай монеты, толкайся
ENG.arena = {
  keys: 'lra', time: 30, shared: true,
  init(S) { S.coins = []; for (let i = 0; i < 8; i++) this.coin(S); const st = [[.2, .25], [.8, .25], [.2, .8], [.8, .8]]; S.pl.forEach((p, i) => { p.x = S.A.x + S.A.w * st[i][0]; p.y = S.A.y + S.A.h * st[i][1]; p.a = i < 2 ? Math.PI / 2 : -Math.PI / 2; p.vx = 0; p.vy = 0; p.dash = 0; }); },
  coin(S) { const bad = S.g.bad && Math.random() < .2; S.coins.push({ x: S.A.x + 60 + Math.random() * (S.A.w - 120), y: S.A.y + 120 + Math.random() * (S.A.h - 160), k: bad ? S.g.bad : pick(S.g.good), bad }); },
  upd(S, dt) {
    for (const p of S.pl) { const k = IN[p.slot]; p.a += ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dt * 3.6; p.dash -= dt; let sp = S.g.sp || 230; if (k.aP && p.dash <= -1) { p.dash = .25; SFX.pop(); } if (p.dash > 0) sp *= 2.6;
      p.vx = lerp(p.vx, Math.cos(p.a) * sp, .15); p.vy = lerp(p.vy, Math.sin(p.a) * sp, .15); p.x = clamp(p.x + p.vx * dt, S.A.x + 20, S.A.x + S.A.w - 20); p.y = clamp(p.y + p.vy * dt, S.A.y + 70, S.A.y + S.A.h - 20);
      if (p.x <= S.A.x + 20 || p.x >= S.A.x + S.A.w - 20) p.a = Math.PI - p.a; if (p.y <= S.A.y + 70 || p.y >= S.A.y + S.A.h - 20) p.a = -p.a;
      for (let i = S.coins.length - 1; i >= 0; i--) { const c = S.coins[i]; if (Math.hypot(c.x - p.x, c.y - p.y) < 30) { S.coins.splice(i, 1); this.coin(S); if (c.bad) { p.sc = Math.max(0, p.sc - 3); SFX.bad(); } else { p.sc++; SFX.coin(); } } } }
    for (const a of S.pl) for (const b of S.pl) if (a.i < b.i) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 36 && d > 0) { const f = (a.dash > 0 || b.dash > 0) ? 420 : 160; a.vx -= dx / d * f; a.vy -= dy / d * f; b.vx += dx / d * f; b.vy += dy / d * f; if (a.dash > 0 && b.sc > 0) { b.sc--; a.sc++; } if (b.dash > 0 && a.sc > 0) { a.sc--; b.sc++; } SFX.hit(); } }
  },
  bot(S, p, sk) { let best = null, bd = 1e9; for (const c of S.coins) { if (c.bad) continue; const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; best = c; } } if (!best) return {}; let da = Math.atan2(best.y - p.y, best.x - p.x) - p.a; while (da > Math.PI) da -= 7 - .7168; while (da < -Math.PI) da += 6.2832; if (Math.random() > sk + .1) return p.bt.prev || {}; return p.bt.prev = Math.abs(da) < .15 ? (bd > 200 && sk > .8 && Math.random() < .05 ? { a: 1 } : {}) : da > 0 ? { r: 1 } : { l: 1 }; },
  draw(S) { for (const c of S.coins) laneItem(c.k, c.x, c.y, 1); for (const p of S.pl) { g.save(); g.translate(p.x, p.y); circ(0, 0, 20, PC[p.slot]); line(0, 0, Math.cos(p.a) * 26, Math.sin(p.a) * 26, '#fff', 4); g.restore(); drawHero(p.hero, p.x, p.y - 30, .4, 0, S.t); } },
  med: [12, 18, 24],
};

// 20. Ритм: три дорожки
ENG.rhythm = {
  keys: 'lra', time: 32,
  init(S) { const bpm = S.g.bpm || 110, beat = 60 / bpm; S.notes = []; let t = 2; while (t < S.T - 1) { const r = S.rng(); S.notes.push({ t, c: Math.floor(S.rng() * 3) }); if (S.g.chords && r < .15) S.notes.push({ t, c: (S.notes[S.notes.length - 1].c + 1) % 3 }); t += beat * (r < .3 ? .5 : r < .8 ? 1 : 2); } },
  initP(S, p) { p.hit = new Set(); p.combo = 0; p.flash = [0, 0, 0]; },
  upd(S, dt) { for (const n of S.notes) if (!n.snd && S.t >= n.t) { n.snd = 1; AU.tone([392, 494, 587][n.c] * (S.g.oct || 1), .12, 'triangle', .05); } },
  updP(S, p, dt, k) {
    p.flash = p.flash.map(f => Math.max(0, f - dt * 4)); const keys = [k.lP, k.aP, k.rP];
    keys.forEach((pr, c) => { if (!pr) return; p.flash[c] = 1; let best = -1, bd = .16; S.notes.forEach((n, i) => { if (n.c === c && !p.hit.has(i) && Math.abs(n.t - S.t) < bd) { bd = Math.abs(n.t - S.t); best = i; } });
      if (best >= 0) { p.hit.add(best); p.combo++; p.maxc = Math.max(p.maxc || 0, p.combo); p.sc += bd < .06 ? 3 : 2; if (p.combo % 10 === 0) floatText('×' + p.combo, p.L.x + p.L.w / 2, p.L.y + p.L.h - 140, PC[p.slot]); } else { p.combo = 0; p.sc = Math.max(0, p.sc - 1); } });
    S.notes.forEach((n, i) => { if (!p.hit.has(i) && S.t - n.t > .2 && !n['m' + p.i]) { n['m' + p.i] = 1; p.combo = 0; } });
  },
  bot(S, p, sk) { const out = {}; S.notes.forEach((n, i) => { if (p.hit.has(i) || n['b' + p.i]) return; const dt = n.t - S.t; if (dt < .03 && dt > -.05) { n['b' + p.i] = 1; if (Math.random() < sk + .05) out[['l', 'a', 'r'][n.c]] = 1; } }); return out; },
  draw() {},
  drawP(S, p, L) {
    const hy = L.y + L.h - 70, cw = L.w / 3, sp = (L.h - 100) / 1.6;
    for (let c = 0; c < 3; c++) { const x = L.x + cw * c + cw / 2; line(x, L.y, x, hy + 40, soft2(), 2); circ(x, hy, 26, p.flash[c] > 0 ? PC[p.slot] : null, C.line, 3); txt(['←', '↑', '→'][c], x, hy + 50, 16, C.soft, 'center', FD); }
    S.notes.forEach((n, i) => { const dt = n.t - S.t; if (dt > 1.6 || dt < -.25 || p.hit.has(i)) return; laneItem(S.g.icons[n.c], L.x + cw * n.c + cw / 2, hy - dt * sp, .95); });
    if (p.combo > 2) txt('×' + p.combo, L.x + L.w / 2, L.y + 30, 18, PC[p.slot], 'center', FD);
  },
  med: [70, 110, 140],
};

// 21. Бей по лункам (три окна)
ENG.whack = {
  keys: 'lra', time: 30,
  initP(S, p) { p.holes = [null, null, null]; p.next = .6; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, sp = 1 + S.t / 25; p.next -= dt;
    if (p.next <= 0) { p.next = (c.every || .75) / sp; const h = Math.floor(p.rng() * 3); if (!p.holes[h]) { const bad = p.rng() < (c.badRate || .28); p.holes[h] = { k: bad ? pick(c.bad) : pick(c.good), bad, t: 0, life: (c.life || 1.1) / Math.sqrt(sp) }; } }
    p.holes.forEach((o, i) => { if (o) { o.t += dt; if (o.t > o.life) p.holes[i] = null; } });
    [k.lP, k.aP, k.rP].forEach((pr, i) => { if (!pr) return; const o = p.holes[i]; if (!o) { p.sc = Math.max(0, p.sc - 1); return; } p.holes[i] = null; if (o.bad) { p.sc = Math.max(0, p.sc - 2); SFX.bad(); } else { p.sc++; SFX.hit(); burst(p.L.x + p.L.w * (i + .5) / 3, p.L.y + p.L.h * .55, PC[p.slot], 8); } });
  },
  bot(S, p, sk) { const out = {}; p.holes.forEach((o, i) => { if (o && !o.bad && o.t > .3 - sk * .2 && Math.random() < sk * .25) out[['l', 'a', 'r'][i]] = 1; if (o && o.bad && Math.random() < (1 - sk) * .02) out[['l', 'a', 'r'][i]] = 1; }); return out; },
  draw() {},
  drawP(S, p, L) {
    const cw = L.w / 3, y = L.y + L.h * .55;
    for (let i = 0; i < 3; i++) { const x = L.x + cw * i + cw / 2; const o = p.holes[i]; if (o) { const up = Math.min(1, o.t * 8, (o.life - o.t) * 8); g.save(); g.beginPath(); g.rect(x - cw / 2, y - 120, cw, 112); g.clip(); laneItem(o.k, x, y - 10 - up * 50, 1.3); g.restore(); }
      g.fillStyle = S.g.hole || C.ink2; g.beginPath(); g.ellipse(x, y, Math.min(44, cw * .4), 12, 0, 0, 7); g.fill(); txt(['←', '↑', '→'][i], x, y + 40, 18, C.soft, 'center', FD); }
  },
  med: [18, 26, 32],
};

// 22. Рискни: копи или забирай
ENG.risk = {
  keys: 'lra', time: 60,
  initP(S, p) { p.r = 0; p.pot = 0; p.st = 'go'; p.w = 0; p.bust = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; if (p.fin) return; if (p.w > 0) { p.w -= dt; if (p.w <= 0) { p.r++; p.pot = 0; p.st = 'go'; if (p.r >= (c.rounds || 5)) p.fin = 1; } return; }
    if (k.aP) { const risk = Math.min(.85, Math.pow(p.pot / (c.cap || 30), 2) * .75 + .02); if (p.rng() < risk) { p.pot = 0; p.st = 'bust'; p.w = 1.1; SFX.hit(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, '#E5484D', 18); } else { p.pot += 1 + Math.floor(p.rng() * 4); SFX.tick(); } }
    if ((k.rP || k.lP) && p.pot > 0) { p.bestPot = Math.max(p.bestPot || 0, p.pot); p.sc += p.pot; p.st = 'bank'; p.w = .9; SFX.coin(); floatText('+' + p.pot, p.L.x + p.L.w / 2, p.L.y + 90, PC[p.slot]); }
  },
  bot(S, p, sk) { if (p.w > 0 || p.fin) return {}; if (!botEvery(p, .3)) return {}; const stop = (S.g.cap || 30) * (.25 + (p.bt.greed ?? (p.bt.greed = Math.random() * .3)) + (1 - sk) * .15); if (p.pot >= stop) { p.bt.greed = null; return { r: 1 }; } return { a: 1 }; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, cy = L.y + L.h / 2 - 20, k = Math.min(1, p.pot / (c.cap || 30));
    txt(tr('Попытка ', 'Try ') + Math.min(p.r + 1, c.rounds || 5) + '/' + (c.rounds || 5), cx, L.y + 26, 15, C.soft, 'center', FT, 600);
    if (p.st === 'bust') { laneItem(c.boom || 'spark', cx, cy, 3); txt(tr('Сгорело', 'Busted'), cx, cy + 90, 22, '#E5484D', 'center', FD); return; }
    g.save(); g.translate(cx, cy); const s = 1.6 + k * 2.2 + (SV.set.calm ? 0 : Math.sin(S.t * 20) * k * .1); laneItem(c.item, 0, 0, s); g.restore();
    txt(p.pot, cx, cy + 110, 36, PC[p.slot], 'center', FD); box(L.x + 20, L.y + L.h - 40, L.w - 40, 12, 6, soft2()); box(L.x + 20, L.y + L.h - 40, (L.w - 40) * k, 12, 6, k > .6 ? '#E5484D' : '#FFC93C');
    txt(tr('↑ ещё   ← → забрать', '↑ more   ← → bank'), cx, L.y + L.h - 64, 13, C.soft, 'center', FT, 500);
  },
  med: [30, 45, 60],
};

// 23. Больше или меньше
ENG.hilo = {
  keys: 'lr', time: 40,
  init(S) { S.seq = []; for (let i = 0; i < 60; i++) S.seq.push(1 + Math.floor(S.rng() * (S.g.max || 13))); },
  initP(S, p) { p.pos = 0; p.st = 0; p.w = 0; p.ok = null; },
  upd() {},
  updP(S, p, dt, k) {
    if (p.w > 0) { p.w -= dt; return; } const a = S.seq[p.pos], b = S.seq[p.pos + 1]; let pickk = k.lP ? -1 : k.rP ? 1 : 0; if (!pickk) return;
    const ok = b === a || (pickk > 0 ? b > a : b < a); p.pos++; p.ok = ok; p.w = .45; if (ok) { p.st++; p.best = Math.max(p.best || 0, p.st); p.sc += p.st; SFX.ok(); } else { p.st = 0; SFX.bad(); }
  },
  bot(S, p, sk) { if (p.w > 0 || !botEvery(p, .6 - sk * .3)) return {}; const a = S.seq[p.pos], mid = ((S.g.max || 13) + 1) / 2, smart = a < mid ? 1 : -1; const v = Math.random() < sk ? smart : -smart; return v > 0 ? { r: 1 } : { l: 1 }; },
  draw() {},
  drawP(S, p, L) {
    const c = S.g, cx = L.x + L.w / 2, cy = L.y + L.h / 2 - 30, v = S.seq[p.pos];
    box(cx - 70, cy - 90, 140, 180, 20, '#fff', C.line, 2); txt(c.label ? c.label(v) : v, cx, cy - 10, 64, C.ink, 'center', FD); laneItem(c.item, cx, cy + 56, 1);
    if (p.w > 0) txt(p.ok ? '✓' : '✕', cx, cy - 130, 34, p.ok ? '#17A673' : '#E5484D', 'center', FD);
    txt(tr('← меньше   больше →', '← lower   higher →'), cx, cy + 140, 15, C.soft, 'center', FT, 500); if (p.st > 1) txt(tr('серия ', 'streak ') + p.st, cx, L.y + 26, 16, PC[p.slot], 'center', FD);
  },
  med: [30, 55, 80],
};

// 24. Лабиринт-коридор: веди змейкой вниз, выбирай проход
ENG.gates = {
  keys: 'lr', time: 30,
  initP(S, p) { p.x = .5; p.d = 0; p.gates = []; p.nx = 300; p.stun = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g, sp = (c.speed || 1) * (220 + S.t * 7); p.stun -= dt; if (p.stun <= 0) p.d += sp * dt;
    p.x = clamp(p.x + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * dt * 1.5, .06, .94);
    while (p.nx < p.d + 900) { const gp = .12 + p.rng() * .76, gw = Math.max(.16, .3 - S.t * .003); p.gates.push({ y: p.nx, gp, gw, coin: p.rng() < .5 }); p.nx += 200 + p.rng() * 120; }
    for (const gt of p.gates) { const dy = gt.y - p.d; if (!gt.passed && dy < 0) { gt.passed = 1; if (Math.abs(p.x - gt.gp) > gt.gw / 2) { p.stun = .8; SFX.hit(); } else { p.sc++; if (gt.coin) p.sc++; SFX.tick(); } } }
    p.gates = p.gates.filter(gt => gt.y - p.d > -100);
  },
  bot(S, p, sk) { const nxt = p.gates.find(gt => !gt.passed); if (!nxt) return {}; if (Math.random() > sk + .1) return p.bt.prev || {}; if (nxt.be == null) nxt.be = Math.random() < sk + .1 ? 0 : (Math.random() < .5 ? -1 : 1) * nxt.gw * .8; const d = nxt.gp + nxt.be - p.x; return p.bt.prev = Math.abs(d) < .04 ? {} : d > 0 ? { r: 1 } : { l: 1 }; },
  draw() {},
  drawP(S, p, L) {
    const py = L.y + L.h - 90; for (const gt of p.gates) { const y = py - (gt.y - p.d) * .9; if (y < L.y - 20 || y > L.y + L.h + 20) continue; const a = L.x + (gt.gp - gt.gw / 2) * L.w, b = L.x + (gt.gp + gt.gw / 2) * L.w; box(L.x, y - 8, a - L.x, 16, 8, S.g.wall || C.ink2); box(b, y - 8, L.x + L.w - b, 16, 8, S.g.wall || C.ink2); if (gt.coin && !gt.passed) laneItem(S.g.item || 'coin', (a + b) / 2, y, .8); }
    g.save(); if (p.stun > 0) g.globalAlpha = .5; laneItem(S.g.rider || 'ufo', L.x + p.x * L.w, py, 1.3); g.restore();
  },
  med: [14, 22, 28],
};

// 25. Взлом замка: поймай все штифты по очереди
ENG.pick = {
  keys: 'a', time: 40,
  initP(S, p) { p.pins = []; p.cur = 0; p.ang = 0; p.dir = 1; p.lock = 0; p.locks = 0; this.newLock(S, p); },
  newLock(S, p) { const n = (S.g.pins || 3) + Math.min(3, p.locks); p.pins = []; for (let i = 0; i < n; i++) p.pins.push(p.rng() * 6.283); p.cur = 0; },
  upd() {},
  updP(S, p, dt, k) {
    const c = S.g; p.lock -= dt; if (p.lock > 0) return; p.ang += p.dir * (c.sp || 2.4) * (1 + p.locks * .12) * dt;
    if (k.aP) { const t = p.pins[p.cur]; let d = Math.abs(((p.ang - t) % 6.283 + 9.42) % 6.283 - 3.14); if (d < .22) { p.cur++; p.dir *= -1; SFX.tick(); if (p.cur >= p.pins.length) { p.locks++; p.sc += p.pins.length; SFX.ok(); burst(p.L.x + p.L.w / 2, p.L.y + p.L.h / 2, PC[p.slot], 16); this.newLock(S, p); } } else { p.cur = 0; p.lock = .6; SFX.bad(); } }
  },
  bot(S, p, sk) { if (p.lock > 0) return {}; const t = p.pins[p.cur]; const d = Math.abs(((p.ang - t) % 6.283 + 9.42) % 6.283 - 3.14); return d < .05 + (1 - sk) * .25 && Math.random() < .5 + sk * .3 ? { a: 1 } : {}; },
  draw() {},
  drawP(S, p, L) {
    const cx = L.x + L.w / 2, cy = L.y + L.h / 2 - 20, R = Math.min(110, L.w * .38);
    circ(cx, cy, R, null, soft2(), 22); p.pins.forEach((a, i) => { if (i < p.cur) return; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; circ(x, y, i === p.cur ? 14 : 8, i === p.cur ? WORLDS[S.g.world].col : C.line); });
    line(cx, cy, cx + Math.cos(p.ang) * (R + 18), cy + Math.sin(p.ang) * (R + 18), p.lock > 0 ? '#E5484D' : inkC(), 4); laneItem(S.g.item || 'lock', cx, cy, 1.6);
    txt(tr('Замков: ', 'Locks: ') + p.locks, cx, L.y + L.h - 40, 18, PC[p.slot], 'center', FD);
  },
  med: [10, 16, 22],
};
