// Miron1126Party — ядро: экран, ввод 1–4 игроков, звук, сохранение, языки
'use strict';
const W = 1280, H = 720;
const C = { bg:'#E7E9EC', card:'#F5F6F7', ink:'#15171B', ink2:'#2E333A', soft:'#5F6670', line:'#C9CDD3', hot:'#F2700C', hot2:'#FFB070', dark:'#22262C' };
const PC = ['#F2700C', '#2D6CDF', '#17A673', '#C2399B']; // цвета игроков
const PCL = ['#FCD9BC', '#C9DAF8', '#BDEBD9', '#F1C6E4'];
const FD = "'Unbounded','Golos Text',system-ui,sans-serif", FT = "'Golos Text',system-ui,sans-serif";

// ---------- языки ----------
let LANG = 'ru';
const tr = (ru, en) => (LANG === 'en' && en) ? en : ru;

// ---------- случайность ----------
let SEED = 1;
const rnd = () => Math.random();
function srand(s) { SEED = s >>> 0 || 1; }
function srnd() { SEED ^= SEED << 13; SEED >>>= 0; SEED ^= SEED >> 17; SEED ^= SEED << 5; SEED >>>= 0; return SEED / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ease = t => 1 - Math.pow(1 - t, 3);

// ---------- сохранение ----------
const SKEY = 'miron1126party1';
const SAVE_DEF = () => ({ v: 1, coins: 30, xp: 0, rec: {}, med: {}, played: {}, hero: 0, heroes: [0, 1, 2, 3, 4, 5],
  nicks: ['', '', '', ''], set: { lang: 'ru', vol: 0.6, music: 0.35, calm: false, dark: false, big: false, cb: false, turns: 20, bots: 2 }, stats: { parties: 0, wins: 0, games: 0 }, off: {} });
let SV = SAVE_DEF();
function load() {
  try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s && s.v === 1) { const d = SAVE_DEF(); SV = Object.assign(d, s); SV.set = Object.assign(d.set, s.set || {}); SV.stats = Object.assign(d.stats, s.stats || {}); } } catch (e) {}
  LANG = SV.set.lang;
}
function save() { try { localStorage.setItem(SKEY, JSON.stringify(SV)); } catch (e) {} }
let level = () => { let xp = SV.xp, l = 1, need = 100; while (xp >= need && l < 100) { xp -= need; l++; need = 100 + l * 20; } return { l, xp, need }; };

// ---------- холст ----------
let cv, g, SC = 1, DPR = 1;
function initCanvas() {
  cv = document.getElementById('cv'); g = cv.getContext('2d');
  const fit = () => {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    const vw = window.innerWidth, vh = window.innerHeight;
    SC = Math.min(vw / W, vh / H);
    cv.style.width = (W * SC) + 'px'; cv.style.height = (H * SC) + 'px';
    cv.width = Math.round(W * SC * DPR); cv.height = Math.round(H * SC * DPR);
    document.documentElement.style.setProperty('--sc', SC);
  };
  addEventListener('resize', fit); fit();
}
function frameBegin() { g.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0); }

// ---------- рисование ----------
function rr(x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function box(x, y, w, h, r, fill, stroke, lw) { rr(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
function circ(x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
function txt(s, x, y, size, col, al, font, wt) { if (SV.set.big && size < 26) size = Math.round(size * 1.18); g.font = `${wt || (font === FD ? 800 : 600)} ${size}px ${font || FT}`; g.fillStyle = col || C.ink; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function line(x1, y1, x2, y2, col, lw) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = col; g.lineWidth = lw || 2; g.stroke(); }
function shadow(x, y, w, h) { g.fillStyle = 'rgba(21,23,27,.10)'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); }
function wrapText(s, x, y, maxW, size, col, lh, al) {
  const big = SV.set.big && size < 26; if (big) lh = Math.round(lh * 1.18);
  g.font = `500 ${big ? Math.round(size * 1.18) : size}px ${FT}`; const words = s.split(' '); let ln = '', yy = y;
  for (const w of words) { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > maxW && ln) { txt(ln, x, yy, size, col, al, FT, 500); ln = w; yy += lh; } else ln = t; }
  if (ln) txt(ln, x, yy, size, col, al, FT, 500); return yy;
}

// ---------- ввод: у каждого игрока три клавиши (влево, вправо, действие) ----------
const KEYS = [
  { l: ['KeyA'], r: ['KeyD'], a: ['KeyW', 'KeyS'], name: 'A D W' },
  { l: ['KeyJ'], r: ['KeyL'], a: ['KeyI', 'KeyK'], name: 'J L I' },
  { l: ['ArrowLeft'], r: ['ArrowRight'], a: ['ArrowUp', 'ArrowDown'], name: '← → ↑' },
  { l: ['Numpad4'], r: ['Numpad6'], a: ['Numpad8', 'Numpad5'], name: '4 6 8' },
];
const SOLO = { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], a: ['KeyW', 'ArrowUp', 'Space', 'KeyS', 'ArrowDown', 'Enter'] };
const held = new Set(); let anyPress = null;
const IN = [0, 1, 2, 3].map(() => ({ l: 0, r: 0, a: 0, lP: 0, rP: 0, aP: 0, pl: 0, pr: 0, pa: 0 }));
let soloInput = false; const padPrev = [{}, {}, {}, {}];
function keyOf(code) { return held.has(code); }
function readInputs(bots) {
  for (let i = 0; i < 4; i++) {
    const k = soloInput && i === 0 ? SOLO : KEYS[i], s = IN[i];
    let l = k.l.some(keyOf), r = k.r.some(keyOf), a = k.a.some(keyOf);
    // мышь / касание — для игрока 1
    if (i === 0) { if (MOUSE.down) a = true; if (TOUCH.l) l = true; if (TOUCH.r) r = true; if (TOUCH.a) a = true; }
    const gp = navigator.getGamepads ? navigator.getGamepads()[SV.pads && SV.pads[i] >= 0 ? SV.pads[i] : i] : null;
    if (gp) { const ax = gp.axes[0] || 0; if (ax < -.5 || (gp.buttons[14] && gp.buttons[14].pressed)) l = true; if (ax > .5 || (gp.buttons[15] && gp.buttons[15].pressed)) r = true; if (gp.buttons[0] && gp.buttons[0].pressed) a = true; }
    if (bots && bots[i]) { const b = bots[i]; l = !!b.l; r = !!b.r; a = !!b.a; }
    s.lP = l && !s.l; s.rP = r && !s.r; s.aP = a && !s.a; s.l = l; s.r = r; s.a = a;
  }
}
const MOUSE = { x: 0, y: 0, down: false, click: false };
const TOUCH = { l: false, r: false, a: false };
function initInput() {
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code) && !e.target.closest('input')) { if (e.code !== 'Tab' || APP.scene !== 'menu') e.preventDefault(); }
    if (!held.has(e.code)) anyPress = e.code; held.add(e.code); AU.unlock();
  });
  addEventListener('keyup', e => held.delete(e.code));
  addEventListener('blur', () => held.clear());
  const pos = e => { const r = cv.getBoundingClientRect(); MOUSE.x = (e.clientX - r.left) / SC; MOUSE.y = (e.clientY - r.top) / SC; };
  addEventListener('pointerdown', e => { AU.unlock(); if (e.target === cv) { pos(e); MOUSE.down = true; MOUSE.click = true; } });
  addEventListener('pointermove', e => { if (e.target === cv) pos(e); });
  addEventListener('pointerup', () => { MOUSE.down = false; });
  document.querySelectorAll('[data-touch]').forEach(b => {
    const k = b.dataset.touch;
    b.addEventListener('pointerdown', e => { e.preventDefault(); TOUCH[k] = true; AU.unlock(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => b.addEventListener(t, () => TOUCH[k] = false));
  });
}

// ---------- звук: всё синтезируется ----------
const AU = {
  ctx: null, master: null, ok: false,
  unlock() { if (this.ok) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.master = this.ctx.createGain(); this.master.gain.value = SV.set.vol; this.master.connect(this.ctx.destination); this.ok = true; MUS.start(); } catch (e) {} },
  vol(v) { if (this.master) this.master.gain.value = v; },
  tone(f, d, type, v, slide, delay) {
    if (!this.ok) return; const t = this.ctx.currentTime + (delay || 0), o = this.ctx.createOscillator(), gn = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(v || .2, t + .008); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn); gn.connect(this.master); o.start(t); o.stop(t + d + .02);
  },
  noise(d, v, hp) {
    if (!this.ok) return; const t = this.ctx.currentTime, n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), da = b.getChannelData(0);
    for (let i = 0; i < n; i++) da[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), gn = this.ctx.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp || 800; gn.gain.value = v || .15;
    s.connect(f); f.connect(gn); gn.connect(this.master); s.start(t);
  },
};
const SFX = {
  tick: () => AU.tone(1400, .04, 'square', .05),
  move: () => AU.tone(520, .07, 'triangle', .12, 700),
  ok: () => { AU.tone(660, .09, 'triangle', .16); AU.tone(990, .14, 'triangle', .14, 0, .07); },
  bad: () => AU.tone(220, .22, 'sawtooth', .09, 110),
  coin: () => { AU.tone(1320, .06, 'square', .07); AU.tone(1760, .12, 'square', .07, 0, .05); },
  hit: () => AU.noise(.08, .18, 1200),
  pop: () => AU.tone(300, .08, 'sine', .2, 900),
  win: () => [523, 659, 784, 1047].forEach((f, i) => AU.tone(f, .22, 'triangle', .15, 0, i * .11)),
  go: () => { AU.tone(440, .12, 'square', .08); AU.tone(880, .25, 'square', .08, 0, .5); },
  star: () => [784, 988, 1175, 1568].forEach((f, i) => AU.tone(f, .3, 'sine', .14, 0, i * .08)),
  dice: () => AU.noise(.05, .12, 2500),
};
// музыка: тихая петля, сочинённая аккордами в коде
const MUS = {
  on: false, t: 0, step: 0, timer: null,
  prog: [[220, 277, 330], [196, 247, 294], [174.6, 220, 262], [196, 247, 294]],
  start() {
    if (this.timer || !AU.ok) return;
    this.timer = setInterval(() => {
      if (SV.set.music <= 0) return; const ch = this.prog[Math.floor(this.step / 8) % 4], s = this.step % 8, v = SV.set.music * .05;
      if (s === 0) ch.forEach(f => AU.tone(f, 1.6, 'sine', v));
      if (s % 2 === 0) AU.tone(ch[0] / 2, .25, 'triangle', v * 1.4);
      if ([1, 3, 6].includes(s)) AU.tone(ch[(s + this.step / 8 | 0) % 3] * 2, .18, 'triangle', v * .7);
      this.step++;
    }, 250);
  },
};

// ---------- частицы и всплывающие подписи ----------
const FX = [];
function burst(x, y, col, n, sp) { if (SV.set.calm) n = Math.min(n, 4); for (let i = 0; i < n; i++) { const a = rnd() * 7, v = (sp || 160) * (.4 + rnd()); FX.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: .5 + rnd() * .4, col, r: 3 + rnd() * 4 }); } }
function floatText(s, x, y, col) { FX.push({ x, y, vx: 0, vy: -50, t: 0, life: .9, col, text: s }); }
function fxUpdate(dt) { for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) p.vy += 400 * dt; if (p.t > p.life) FX.splice(i, 1); } }
function fxDraw() { for (const p of FX) { g.globalAlpha = 1 - p.t / p.life; if (p.text) txt(p.text, p.x, p.y, 22, p.col, 'center', FD); else { g.fillStyle = p.col; g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } } g.globalAlpha = 1; }
