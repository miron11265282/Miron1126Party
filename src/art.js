// Плоские предметы и герои. Всё рисуется кодом, без картинок.
'use strict';
// IT[name](x, y, s) — предмет с центром в x,y и размером s (около 1 = 40px)
const IT = {};
const d = (fn) => (x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); fn(); g.restore(); };
const P = (pts, fill, stroke) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
// --- мастерская PhoneLogy ---
IT.screw = d(() => { circ(0, 0, 14, '#B9BEC6', C.ink, 2.5); line(-8, 0, 8, 0, C.ink, 3); line(0, -8, 0, 8, C.ink, 3); });
IT.phone = d(() => { box(-13, -22, 26, 44, 6, C.ink); box(-10, -18, 20, 33, 3, '#7FB2F0'); circ(0, 18, 2, '#666'); });
IT.cracked = d(() => { box(-13, -22, 26, 44, 6, C.ink); box(-10, -18, 20, 33, 3, '#7FB2F0'); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8, -14); g.lineTo(2, -4); g.lineTo(-3, 4); g.lineTo(7, 12); g.moveTo(2, -4); g.lineTo(9, -10); g.stroke(); });
IT.battery = d(() => { box(-11, -18, 22, 36, 4, '#2E333A'); box(-5, -22, 10, 5, 2, '#2E333A'); box(-7, -2, 14, 16, 2, '#36C26B'); });
IT.deadbat = d(() => { box(-11, -18, 22, 36, 4, '#2E333A'); box(-5, -22, 10, 5, 2, '#2E333A'); box(-7, 9, 14, 5, 2, '#E5484D'); });
IT.chip = d(() => { box(-14, -14, 28, 28, 4, '#2E333A'); box(-7, -7, 14, 14, 2, '#5F6670'); for (let i = -9; i <= 9; i += 6) { line(i, -18, i, -14, '#B9BEC6', 2.5); line(i, 14, i, 18, '#B9BEC6', 2.5); line(-18, i, -14, i, '#B9BEC6', 2.5); line(14, i, 18, i, '#B9BEC6', 2.5); } });
IT.cable = d(() => { g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-16, 10); g.bezierCurveTo(-8, -18, 8, 18, 14, -10); g.stroke(); box(10, -18, 10, 12, 2, '#B9BEC6', C.ink); });
IT.cam = d(() => { box(-14, -14, 28, 28, 8, '#2E333A'); circ(0, 0, 8, '#15171B', '#8C93A0', 3); circ(-3, -3, 2, '#fff'); });
IT.gear = d(() => { g.fillStyle = '#8C93A0'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.fillRect(-4, -17, 8, 8); g.restore(); } circ(0, 0, 12, '#8C93A0'); circ(0, 0, 5, C.bg); });
IT.solder = d(() => { g.rotate(-.6); box(-4, -20, 8, 26, 3, '#F2700C'); box(-2, 6, 4, 10, 1, '#B9BEC6'); P([[-2, 16], [2, 16], [0, 22]], '#8C93A0'); });
IT.spark = d(() => { P([[0, -16], [4, -4], [16, 0], [4, 4], [0, 16], [-4, 4], [-16, 0], [-4, -4]], '#FFC93C'); });
IT.dust = d(() => { circ(-6, 2, 9, '#A39E93'); circ(5, -3, 8, '#B5B0A5'); circ(4, 7, 6, '#9A958A'); });
IT.speaker = d(() => { box(-14, -16, 28, 32, 6, '#2E333A'); circ(0, 0, 9, '#15171B', '#5F6670', 2); circ(0, 0, 3, '#5F6670'); });
// --- кухня ---
IT.tomato = d(() => { circ(0, 3, 15, '#E5484D'); P([[0, -12], [-6, -16], [-2, -10], [-9, -10], [0, -8], [9, -10], [2, -10], [6, -16]], '#2E9E5B'); circ(-5, -2, 3, 'rgba(255,255,255,.5)'); });
IT.egg = d(() => { g.fillStyle = '#FFF8EC'; g.beginPath(); g.ellipse(0, 2, 12, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#D9CDB8'; g.lineWidth = 2; g.stroke(); });
IT.pancake = d(() => { g.fillStyle = '#E8A34A'; g.beginPath(); g.ellipse(0, 0, 18, 8, 0, 0, 7); g.fill(); g.fillStyle = '#F4C477'; g.beginPath(); g.ellipse(0, -2, 15, 5, 0, 0, 7); g.fill(); });
IT.cheese = d(() => { P([[-16, 10], [16, 10], [16, -2], [-16, -12]], '#FFC93C'); circ(-4, 3, 3, '#E5A800'); circ(8, 5, 2, '#E5A800'); });
IT.bun = d(() => { g.fillStyle = '#E09A45'; g.beginPath(); g.arc(0, 4, 17, Math.PI, 0); g.fill(); box(-17, 4, 34, 6, 3, '#C9782D'); [[-7, -4], [3, -8], [8, -2]].forEach(p => circ(p[0], p[1], 1.6, '#FFF3D6')); });
IT.patty = d(() => box(-17, -6, 34, 12, 6, '#7A4A2B'));
IT.lettuce = d(() => { g.fillStyle = '#5CC46A'; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-17 + i * 4.25, i % 2 ? -6 : 2); g.lineTo(17, 6); g.lineTo(-17, 6); g.fill(); });
IT.pepper = d(() => { g.fillStyle = '#E5484D'; g.beginPath(); g.moveTo(-4, -12); g.quadraticCurveTo(16, -6, 6, 16); g.quadraticCurveTo(-12, 4, -4, -12); g.fill(); line(-4, -12, -6, -18, '#2E9E5B', 3); });
IT.carrot = d(() => { P([[-5, -10], [5, -10], [0, 18]], '#F2700C'); P([[-2, -10], [-7, -19], [0, -13], [7, -19], [2, -10]], '#2E9E5B'); });
IT.fish = d(() => { g.fillStyle = '#7FB2F0'; g.beginPath(); g.ellipse(-2, 0, 14, 8, 0, 0, 7); g.fill(); P([[10, 0], [18, -8], [18, 8]], '#7FB2F0'); circ(-9, -2, 2, C.ink); });
IT.bone = d(() => { box(-12, -3, 24, 6, 3, '#EDE6DA'); [[-12, -4], [-12, 4], [12, -4], [12, 4]].forEach(p => circ(p[0], p[1], 5, '#EDE6DA')); });
IT.shoe = d(() => { P([[-14, -8], [-4, -8], [-2, 0], [14, 2], [14, 8], [-14, 8]], '#8C6A4A'); });
IT.pot = d(() => { box(-16, -8, 32, 20, 4, '#5F6670'); box(-19, -11, 38, 5, 2, '#2E333A'); box(-22, -4, 5, 4, 1, '#2E333A'); box(17, -4, 5, 4, 1, '#2E333A'); });
IT.drop = d(() => { g.fillStyle = '#E8A34A'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(10, 2, 0, 10); g.quadraticCurveTo(-10, 2, 0, -12); g.fill(); });
IT.flame = d(() => { g.fillStyle = '#F2700C'; g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(14, 0, 0, 14); g.quadraticCurveTo(-14, 0, 0, -16); g.fill(); g.fillStyle = '#FFC93C'; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(7, 4, 0, 11); g.quadraticCurveTo(-7, 4, 0, -4); g.fill(); });
IT.onion = d(() => { g.fillStyle = '#D9A6E0'; g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(18, 4, 0, 14); g.quadraticCurveTo(-18, 4, 0, -16); g.fill(); line(0, -10, 0, 10, '#B37BBE', 1.5); });
// --- Signal Lost ---
IT.folder = d(() => { box(-16, -10, 14, 6, 2, '#E6B14A'); box(-16, -6, 32, 22, 3, '#F2C462'); });
IT.file = d(() => { P([[-11, -15], [5, -15], [11, -9], [11, 15], [-11, 15]], '#fff', C.ink); for (let i = -5; i <= 9; i += 5) line(-6, i, 6, i, '#8C93A0', 2); });
IT.key = d(() => { circ(-8, 0, 8, null, '#E6B14A', 4); line(0, 0, 16, 0, '#E6B14A', 4); line(12, 0, 12, 6, '#E6B14A', 4); line(16, 0, 16, 5, '#E6B14A', 4); });
IT.lock = d(() => { g.strokeStyle = C.ink2; g.lineWidth = 4; g.beginPath(); g.arc(0, -6, 8, Math.PI, 0); g.stroke(); box(-12, -6, 24, 20, 4, C.ink2); circ(0, 3, 3, '#E7E9EC'); });
IT.bug = d(() => { g.fillStyle = '#E5484D'; g.beginPath(); g.ellipse(0, 2, 10, 13, 0, 0, 7); g.fill(); circ(0, -11, 6, C.ink); for (let i = -1; i <= 1; i++) { line(-9, 2 + i * 6, -16, i * 8, C.ink, 2); line(9, 2 + i * 6, 16, i * 8, C.ink, 2); } line(0, -10, 0, 15, C.ink, 1.5); });
IT.mail = d(() => { box(-16, -11, 32, 22, 3, '#fff', C.ink, 2); g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-16, -11); g.lineTo(0, 3); g.lineTo(16, -11); g.stroke(); });
IT.spam = d(() => { box(-16, -11, 32, 22, 3, '#FFE1E1', '#E5484D', 2); txt('!', 0, 1, 18, '#E5484D', 'center', FD); });
IT.packet = d(() => { box(-12, -12, 24, 24, 5, '#17A673'); txt('01', 0, 1, 11, '#fff', 'center', "'PT Mono',monospace", 400); });
IT.virus = d(() => { circ(0, 0, 10, '#C2399B'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(Math.cos(a) * 10, Math.sin(a) * 10, Math.cos(a) * 16, Math.sin(a) * 16, '#C2399B', 3); circ(Math.cos(a) * 17, Math.sin(a) * 17, 2.5, '#C2399B'); } });
IT.photo = d(() => { box(-15, -12, 30, 24, 2, '#fff', C.ink, 2); P([[-11, 8], [-3, -2], [3, 4], [7, 0], [11, 8]], '#7FB2F0'); circ(6, -6, 3, '#FFC93C'); });
IT.eye = d(() => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, 7); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke(); circ(0, 0, 6, C.ink); circ(2, -2, 2, '#fff'); });
IT.print = d(() => { circ(0, 0, 14, null, '#8C93A0', 2); circ(0, 0, 9, null, '#8C93A0', 2); circ(0, 0, 4, null, '#8C93A0', 2); });
IT.wave = d(() => { g.strokeStyle = '#17A673'; g.lineWidth = 3; g.beginPath(); for (let x = -16; x <= 16; x++) g.lineTo(x, Math.sin(x / 3) * 8); g.stroke(); });
// --- общее ---
IT.coin = d(() => { circ(0, 0, 14, '#FFC93C', '#E5A800', 3); txt('M', 0, 1, 12, '#B07D00', 'center', FD); });
IT.star = d(() => { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } P(pts, '#F2700C'); });
IT.bomb = d(() => { circ(0, 3, 13, C.ink); line(6, -8, 11, -14, '#8C93A0', 3); circ(12, -15, 3, '#F2700C'); });
IT.heart = d(() => { g.fillStyle = '#E5484D'; g.beginPath(); g.moveTo(0, 12); g.bezierCurveTo(-20, -2, -8, -18, 0, -6); g.bezierCurveTo(8, -18, 20, -2, 0, 12); g.fill(); });
IT.rock = d(() => P([[-14, 8], [-10, -8], [2, -13], [13, -4], [12, 10]], '#8C93A0'));
IT.box = d(() => { box(-15, -13, 30, 26, 2, '#C9965F'); line(-15, -4, 15, -4, '#A87841', 2); box(-4, -13, 8, 9, 1, '#E7C79E'); });
IT.ball = d(() => { circ(0, 0, 13, '#fff', C.ink, 2); P([[0, -5], [5, -1], [3, 5], [-3, 5], [-5, -1]], C.ink); });
IT.note = d(() => { circ(-5, 8, 6, C.ink); line(0, 8, 0, -14, C.ink, 3); line(0, -14, 9, -10, C.ink, 3); });
IT.planet = d(() => { circ(0, 0, 11, '#8A4FE0'); g.strokeStyle = '#FFC93C'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 19, 6, -.3, 0, 7); g.stroke(); });
IT.leaf = d(() => { g.fillStyle = '#5CC46A'; g.beginPath(); g.moveTo(-12, 10); g.quadraticCurveTo(-12, -14, 14, -12); g.quadraticCurveTo(12, 12, -12, 10); g.fill(); line(-10, 8, 8, -8, '#3E9A4C', 2); });
IT.snow = d(() => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); line(0, -14, 0, 14, '#7FB2F0', 3); g.restore(); } });
IT.cup = d(() => { box(-11, -10, 22, 22, 4, '#fff', C.ink, 2); g.strokeStyle = C.ink; g.beginPath(); g.arc(13, 1, 5, -1.4, 1.4); g.stroke(); });
IT.gem = d(() => P([[-12, -4], [-6, -12], [6, -12], [12, -4], [0, 13]], '#2D6CDF'));
IT.ufo = d(() => { g.fillStyle = '#B9BEC6'; g.beginPath(); g.ellipse(0, 3, 18, 6, 0, 0, 7); g.fill(); g.fillStyle = '#7FB2F0'; g.beginPath(); g.arc(0, 0, 9, Math.PI, 0); g.fill(); });
IT.car = d(() => { box(-18, -4, 36, 12, 4, '#2D6CDF'); box(-10, -12, 20, 10, 4, '#2D6CDF'); circ(-10, 9, 5, C.ink); circ(10, 9, 5, C.ink); });
IT.tag = d(() => { P([[-14, -9], [8, -9], [16, 0], [8, 9], [-14, 9]], '#F2700C'); circ(8, 0, 2.5, '#fff'); });
const ITEM_NAMES = Object.keys(IT);

// ---------- герои: 12 своих персонажей, плоские фигуры ----------
const HEROES = [
  { n: ['Мирон', 'Miron'], body: '#F2700C', skin: '#F3C9A6', hair: '#2E333A', hat: 'cap', shape: 'round' },
  { n: ['Аня', 'Anya'], body: '#2D6CDF', skin: '#F6D3B5', hair: '#8C4A2F', hat: 'bun', shape: 'round' },
  { n: ['Петрович', 'Petrovich'], body: '#17A673', skin: '#E9B994', hair: '#B9BEC6', hat: 'bald', shape: 'square' },
  { n: ['Олег', 'Oleg'], body: '#C2399B', skin: '#D9A07A', hair: '#15171B', hat: 'hood', shape: 'tall' },
  { n: ['Шеф Лора', 'Chef Lora'], body: '#FFFFFF', skin: '#F3C9A6', hair: '#E09A45', hat: 'chef', shape: 'round' },
  { n: ['Бит', 'Bit'], body: '#5F6670', skin: '#B9D7F5', hair: '#2D6CDF', hat: 'antenna', shape: 'square' },
  { n: ['Ниа', 'Nia'], body: '#8A4FE0', skin: '#8C5A3C', hair: '#15171B', hat: 'puffs', shape: 'round' },
  { n: ['Гоша', 'Gosha'], body: '#E5484D', skin: '#F6D3B5', hair: '#E6B14A', hat: 'spiky', shape: 'tall' },
  { n: ['Тень', 'Shade'], body: '#22262C', skin: '#DDE1E6', hair: '#22262C', hat: 'hood', shape: 'tall' },
  { n: ['Вера', 'Vera'], body: '#FFC93C', skin: '#F3C9A6', hair: '#C2399B', hat: 'bob', shape: 'round' },
  { n: ['Дед Вольт', 'Grandpa Volt'], body: '#7A4A2B', skin: '#E9B994', hair: '#FFFFFF', hat: 'beard', shape: 'square' },
  { n: ['Пиксель', 'Pixel'], body: '#36C26B', skin: '#FFE7A8', hair: '#F2700C', hat: 'ears', shape: 'round' },
];
const HERO_COST = [0, 0, 0, 0, 0, 0, 120, 150, 200, 250, 300, 400];
function drawHero(id, x, y, s = 1, mood = 0, t = 0) {
  const h = HEROES[id % HEROES.length] || HEROES[0]; g.save(); g.translate(x, y); g.scale(s, s); heroAnim(h, id, mood, t);
  const bob = SV.set.calm ? 0 : Math.sin(t * 6) * 1.5;
  shadow(0, 26, 20, 5);
  // тело
  const bw = h.shape === 'square' ? 34 : h.shape === 'tall' ? 26 : 32, bh = h.shape === 'tall' ? 30 : 24;
  box(-bw / 2, 26 - bh, bw, bh, h.shape === 'square' ? 6 : 12, h.body, h.body === '#FFFFFF' ? C.line : null);
  g.translate(0, bob);
  // голова
  const hy = 26 - bh - 14;
  if (h.hat === 'hood') { circ(0, hy, 19, h.body); }
  if (h.hat === 'puffs') { circ(-15, hy - 10, 9, h.hair); circ(15, hy - 10, 9, h.hair); }
  if (h.hat === 'ears') { P([[-14, hy - 8], [-12, hy - 26], [-2, hy - 14]], h.hair); P([[14, hy - 8], [12, hy - 26], [2, hy - 14]], h.hair); }
  circ(0, hy, 15, h.skin);
  if (h.hat === 'cap') { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 2, 15, Math.PI, 0); g.fill(); box(0, hy - 5, 20, 4, 2, h.hair); }
  if (h.hat === 'bun') { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 2, 15.5, Math.PI * 1.05, -0.05); g.fill(); circ(0, hy - 18, 7, h.hair); }
  if (h.hat === 'bald') { g.fillStyle = h.hair; g.fillRect(-15, hy - 2, 4, 7); g.fillRect(11, hy - 2, 4, 7); }
  if (h.hat === 'chef') { box(-11, hy - 30, 22, 18, 6, '#fff', C.line, 1.5); circ(-7, hy - 30, 7, '#fff'); circ(7, hy - 30, 7, '#fff'); }
  if (h.hat === 'antenna') { line(0, hy - 15, 0, hy - 26, C.ink2, 2); circ(0, hy - 27, 3.5, '#F2700C'); box(-15, hy - 10, 30, 6, 3, h.hair); }
  if (h.hat === 'spiky') { P([[-14, hy - 4], [-10, hy - 20], [-4, hy - 10], [0, hy - 24], [5, hy - 10], [11, hy - 20], [14, hy - 4]], h.hair); }
  if (h.hat === 'bob') { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 1, 16.5, Math.PI * .9, Math.PI * 2.1); g.fill(); g.fillRect(-16.5, hy - 2, 6, 14); g.fillRect(10.5, hy - 2, 6, 14); }
  if (h.hat === 'beard') { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy + 4, 13, 0.1, Math.PI - 0.1); g.fill(); }
  if (HAT_EXT[h.hat]) HAT_EXT[h.hat](h, hy);
  if (h.hat === 'puffs' || h.hat === 'ears') { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 3, 15.2, Math.PI * 1.1, -0.1); g.fill(); }
  // лицо: глаза — точки, рот зависит от настроения (1 радость, -1 грусть)
  const ex = h.hat === 'antenna' ? 6 : 5.5, ey = hy + 1;
  if (h.hat === 'antenna') { box(-11, ey - 4, 22, 8, 4, C.ink); circ(-ex, ey, 2, '#7FF0C8'); circ(ex, ey, 2, '#7FF0C8'); }
  else { circ(-ex, ey, 2.2, C.ink); circ(ex, ey, 2.2, C.ink); }
  g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath();
  if (mood > 0) g.arc(0, ey + 4, 5, 0.2, Math.PI - 0.2); else if (mood < 0) g.arc(0, ey + 10, 4.5, Math.PI + 0.3, -0.3); else { g.moveTo(-3, ey + 7); g.lineTo(3, ey + 7); }
  if (h.hat !== 'beard') g.stroke();
  if (COS_CUR) drawCos(COS_CUR, hy, bw, bh, t);
  g.restore();
}
const HAT_EXT = {}; let COS_CUR = null;

function starW(x, y, r, col) { const pts = []; for (let i = 0; i < 10; i++) { const rr2 = i % 2 ? r * .42 : r, a = -Math.PI / 2 + i * Math.PI / 5; pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2]); } P(pts, col || '#fff'); }

// ники: свой ник игрока или имя героя
function pname(p) { return (p && p.nick) || HEROES[p.hero].n[LANG === 'en' ? 1 : 0]; }
const NICKS = ['Винтик', 'Паяльник', 'Блинчик', 'Шифровка', 'Кубик', 'Звездочёт', 'Тостер', 'Байт', 'Пельмень', 'Отвёртка', 'Сигнал', 'Ракета', 'Шестерёнка', 'Котлета', 'Пиксель', 'Модем', 'Зефир', 'Флешка', 'Чайник', 'Компот', 'Лапша', 'Батарейка', 'Капибара', 'Ёжик', 'Енот', 'Турбо', 'Мармелад', 'Хакер', 'Сырник', 'Динамо'];
