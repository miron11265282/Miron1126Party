// 1.4: +12 героев и свой герой, анимации, одежда, питомцы, фишки, цвет, наклейки, магазин, сундуки, коллекция,
// музыка досок, радио, фото итогов
HEROES.push(
  { n: ['Шеф Бруно', 'Chef Bruno'], body: '#E5484D', skin: '#E9B994', hair: '#5F4B3A', hat: 'chef', shape: 'square', from: 'cook' },
  { n: ['Детектив Сорока', 'Detective Magpie'], body: '#5F4B3A', skin: '#F3C9A6', hair: '#2E333A', hat: 'fedora', shape: 'tall', from: 'signal' },
  { n: ['Хабик', 'Hubby'], body: '#2D6CDF', skin: '#CFE3FF', hair: '#15171B', hat: 'antenna', shape: 'round', from: 'hub' },
  { n: ['Техна', 'Techna'], body: '#0E9F9A', skin: '#F6D3B5', hair: '#15171B', hat: 'visor', shape: 'round', from: 'tech' },
  { n: ['Вспышка', 'Flash'], body: '#D6336C', skin: '#F3C9A6', hair: '#2E333A', hat: 'beret', shape: 'tall', from: 'flash' },
  { n: ['Кассир Лёва', 'Cashier Leo'], body: '#B07D00', skin: '#E9B994', hair: '#8C4A2F', hat: 'cap', shape: 'square', from: 'shop' },
  { n: ['Зара', 'Zara'], body: '#5B4FE0', skin: '#8C5A3C', hair: '#15171B', hat: 'band', shape: 'round', from: 'numer' },
  { n: ['Космонавт Юра', 'Astro Yura'], body: '#FFFFFF', skin: '#F3C9A6', hair: '#E09A45', hat: 'helmet', shape: 'round' },
  { n: ['Рокер Макс', 'Rocker Max'], body: '#15171B', skin: '#F6D3B5', hair: '#E5484D', hat: 'mohawk', shape: 'tall' },
  { n: ['Бабушка Нина', 'Granny Nina'], body: '#C2399B', skin: '#F3C9A6', hair: '#DDE1E6', hat: 'kerchief', shape: 'round' },
  { n: ['Робот Болт', 'Bolt the robot'], body: '#9AA1AB', skin: '#DDE1E6', hair: '#F2700C', hat: 'antenna', shape: 'square' },
  { n: ['Лиса Фокси', 'Foxy'], body: '#F2700C', skin: '#FFE7A8', hair: '#C45A0A', hat: 'ears', shape: 'tall' },
  { n: ['Свой герой', 'My hero'], body: '#2D6CDF', skin: '#F3C9A6', hair: '#2E333A', hat: 'cap', shape: 'round', custom: 1 },
);
HERO_COST.push(150, 150, 150, 180, 180, 180, 200, 250, 250, 300, 350, 400, 0);
const CUSTOM_ID = HEROES.length - 1;
const HFREE = 6; // первые 6 открыты сразу

// новые причёски и шапки героев
Object.assign(HAT_EXT, {
  fedora: (h, hy) => { box(-20, hy - 12, 40, 5, 2, h.hair); box(-12, hy - 26, 24, 16, 5, h.hair); box(-12, hy - 15, 24, 3, 1, '#C9A06A'); },
  visor: (h, hy) => { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 2, 15.5, Math.PI, 0); g.fill(); box(-15, hy - 4, 30, 7, 3, '#7FF0C8'); },
  beret: (h, hy) => { g.fillStyle = h.hair; g.beginPath(); g.ellipse(-3, hy - 12, 17, 8, -.2, 0, 7); g.fill(); circ(-3, hy - 20, 2.5, h.hair); },
  band: (h, hy) => { g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 2, 15.5, Math.PI, 0); g.fill(); box(-15, hy - 8, 30, 5, 2, '#FFC93C'); starW(0, hy - 6, 4, '#fff'); },
  helmet: (h, hy) => { g.globalAlpha = .35; circ(0, hy, 21, '#BFE3FF'); g.globalAlpha = 1; g.strokeStyle = '#C9CDD3'; g.lineWidth = 3; g.beginPath(); g.arc(0, hy, 21, 0, 7); g.stroke(); g.fillStyle = h.hair; g.beginPath(); g.arc(0, hy - 2, 15, Math.PI, 0); g.fill(); },
  mohawk: (h, hy) => { P([[-4, hy - 12], [-3, hy - 30], [3, hy - 26], [4, hy - 12]], h.hair); g.fillStyle = '#2E333A'; g.fillRect(-15, hy - 4, 3, 6); g.fillRect(12, hy - 4, 3, 6); },
  kerchief: (h, hy) => { g.fillStyle = h.body; g.beginPath(); g.arc(0, hy - 1, 16.5, Math.PI * .95, Math.PI * 2.05); g.fill(); P([[-6, hy + 14], [6, hy + 14], [0, hy + 22]], h.body); g.fillStyle = h.hair; g.fillRect(-14, hy - 1, 3, 6); g.fillRect(11, hy - 1, 3, 6); },
});

// свои анимации победы и проигрыша у каждого героя
const WIN_A = ['jump', 'spin', 'wave', 'flip'], LOSE_A = ['slump', 'shake', 'droop'];
function heroAnim(h, id, mood, t) {
  if (!mood || SV.set.calm) return; if (mood > 0) { const a = h.win || WIN_A[id % 4];
    if (a === 'jump') g.translate(0, -Math.abs(Math.sin(t * 5)) * 7); if (a === 'spin') g.rotate(Math.sin(t * 4) * .2); if (a === 'wave') g.translate(Math.sin(t * 7) * 3, -Math.abs(Math.sin(t * 7)) * 2); if (a === 'flip') g.scale(1 + Math.sin(t * 6) * .07, 1 - Math.sin(t * 6) * .07); }
  else { const a = h.lose || LOSE_A[id % 3]; if (a === 'slump') { g.translate(0, 3); g.rotate(.09); } if (a === 'shake') g.translate(Math.sin(t * 28) * 1.6, 0); if (a === 'droop') { g.translate(0, 2); g.scale(1, .94); } }
}

// ---------- косметика ----------
const COS = {
  hat: [['party', 'Колпак', 'Party hat', 30], ['crown', 'Корона', 'Crown', 120], ['tophat', 'Цилиндр', 'Top hat', 60], ['flower', 'Цветок', 'Flower', 30], ['headset', 'Наушники', 'Headset', 50], ['santa', 'Шапка Деда Мороза', 'Santa hat', 60], ['horns', 'Рожки', 'Horns', 50], ['halo', 'Нимб', 'Halo', 90], ['beanie', 'Шапка', 'Beanie', 40], ['bow', 'Бант', 'Bow', 30], ['wizard', 'Колпак мага', 'Wizard hat', 80], ['sprout', 'Росток', 'Sprout', 40]],
  wear: [['scarf', 'Шарф', 'Scarf', 30], ['tie', 'Галстук', 'Tie', 30], ['cape', 'Плащ', 'Cape', 80], ['bowtie', 'Бабочка', 'Bow tie', 40], ['medal', 'Медаль', 'Medal', 70], ['backpack', 'Рюкзак', 'Backpack', 50], ['apron', 'Фартук', 'Apron', 40], ['stripe', 'Полоска', 'Stripe', 30]],
  pet: [['cat', 'Котик', 'Kitty', 80], ['dog', 'Пёсик', 'Puppy', 80], ['robot', 'Робот', 'Robot', 100], ['bird', 'Птичка', 'Birdie', 70], ['slime', 'Слизень', 'Slime', 60], ['fish', 'Рыбка', 'Fish', 60]],
  token: [['circle', 'Кружок', 'Circle', 0], ['cube', 'Кубик', 'Cube', 30], ['star', 'Звезда', 'Star', 50], ['diamond', 'Ромб', 'Diamond', 30], ['heart', 'Сердце', 'Heart', 40], ['hex', 'Шестигранник', 'Hexagon', 40]],
  sticker: [['star', 'Звезда', 'Star', 15], ['heart', 'Сердце', 'Heart', 15], ['bolt', 'Молния', 'Bolt', 15], ['crown', 'Корона', 'Crown', 25], ['note', 'Нота', 'Note', 15], ['gem', 'Кристалл', 'Gem', 20], ['planet', 'Планета', 'Planet', 20], ['ufo', 'Тарелка', 'Saucer', 25], ['pancake', 'Блин', 'Pancake', 15], ['screw', 'Винт', 'Screw', 15], ['eye', 'Глаз', 'Eye', 20], ['snow', 'Снежинка', 'Snowflake', 15]],
};
const COS_T = { hat: ['Шапки', 'Hats'], wear: ['Одежда', 'Outfits'], pet: ['Питомцы', 'Pets'], token: ['Фишки', 'Tokens'], sticker: ['Наклейки', 'Stickers'] };
const owns = (k, id) => (k === 'token' && id === 'circle') || !!SV.own[k + ':' + id];
function cosOf(pr) { pr.cos = pr.cos || {}; const c = pr.cos; c.token = c.token || 'circle'; c.stickers = c.stickers || []; return c; }
function drawCos(c, hy, bw, bh, t) {
  const by = 26 - bh;
  if (c.wear === 'cape') { g.fillStyle = '#E5484D'; g.beginPath(); g.moveTo(-bw / 2, by + 2); g.lineTo(bw / 2, by + 2); g.lineTo(bw / 2 + 6, 27); g.lineTo(-bw / 2 - 6, 27); g.closePath(); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1; }
  if (c.wear === 'scarf') { box(-bw / 2 - 1, by - 1, bw + 2, 7, 3, '#E5484D'); box(bw / 2 - 9, by + 3, 6, 13, 3, '#E5484D'); }
  if (c.wear === 'tie') P([[-3, by], [3, by], [4, by + 14], [0, by + 18], [-4, by + 14]], '#2D6CDF');
  if (c.wear === 'bowtie') { P([[0, by + 3], [-9, by - 2], [-9, by + 8]], '#E5484D'); P([[0, by + 3], [9, by - 2], [9, by + 8]], '#E5484D'); circ(0, by + 3, 2.5, '#B5272C'); }
  if (c.wear === 'medal') { line(-6, by, 0, by + 10, '#2D6CDF', 3); line(6, by, 0, by + 10, '#2D6CDF', 3); circ(0, by + 13, 5, '#F2B705', '#fff', 1.5); }
  if (c.wear === 'backpack') { box(bw / 2 - 4, by + 3, 9, 16, 3, '#17A673'); }
  if (c.wear === 'apron') { box(-bw / 2 + 5, by + 4, bw - 10, bh - 6, 4, '#fff', C.line, 1); }
  if (c.wear === 'stripe') box(-bw / 2, by + bh / 2 - 3, bw, 6, 0, 'rgba(255,255,255,.7)');
  const top = hy - 15;
  if (c.hat === 'party') { P([[-10, top + 4], [10, top + 4], [0, top - 22]], '#8A4FE0'); circ(0, top - 22, 3.5, '#FFC93C'); line(-6, top - 4, 6, top - 8, '#FFC93C', 2); }
  if (c.hat === 'crown') { P([[-12, top + 4], [-12, top - 8], [-6, top - 2], [0, top - 13], [6, top - 2], [12, top - 8], [12, top + 4]], '#F2B705'); circ(0, top - 4, 2, '#E5484D'); }
  if (c.hat === 'tophat') { box(-15, top + 1, 30, 4, 2, C.ink); box(-9, top - 18, 18, 20, 3, C.ink); box(-9, top - 3, 18, 3, 0, '#E5484D'); }
  if (c.hat === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 1.257; circ(9 + Math.cos(a) * 4, top + 3 + Math.sin(a) * 4, 3.5, '#FF8FB1'); } circ(9, top + 3, 2.5, '#FFC93C'); }
  if (c.hat === 'headset') { g.strokeStyle = C.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, hy, 17, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); box(-19, hy - 4, 6, 11, 3, C.ink); box(13, hy - 4, 6, 11, 3, C.ink); }
  if (c.hat === 'santa') { P([[-15, top + 4], [15, top + 4], [10, top - 14]], '#E5484D'); box(-16, top + 1, 32, 6, 3, '#fff'); circ(12, top - 14, 4, '#fff'); }
  if (c.hat === 'horns') { P([[-11, top + 4], [-15, top - 10], [-6, top + 2]], '#E5484D'); P([[11, top + 4], [15, top - 10], [6, top + 2]], '#E5484D'); }
  if (c.hat === 'halo') { g.strokeStyle = '#F2B705'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, top - 10 + Math.sin(t * 3) * 1.5, 12, 4, 0, 0, 7); g.stroke(); }
  if (c.hat === 'beanie') { g.fillStyle = '#2D6CDF'; g.beginPath(); g.arc(0, hy - 3, 16, Math.PI, 0); g.fill(); box(-16, hy - 6, 32, 5, 2, '#1E4FA8'); circ(0, hy - 20, 4, '#fff'); }
  if (c.hat === 'bow') { P([[0, top + 2], [-10, top - 4], [-10, top + 7]], '#FF5C8A'); P([[0, top + 2], [10, top - 4], [10, top + 7]], '#FF5C8A'); circ(0, top + 2, 2.5, '#C2185B'); }
  if (c.hat === 'wizard') { P([[-14, top + 4], [14, top + 4], [3, top - 26]], '#5B4FE0'); starW(0, top - 6, 4, '#FFC93C'); }
  if (c.hat === 'sprout') { line(0, top + 2, 0, top - 10, '#17A673', 2.5); g.fillStyle = '#36C26B'; g.beginPath(); g.ellipse(-5, top - 11, 5, 3, -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(5, top - 12, 5, 3, .5, 0, 7); g.fill(); }
}
function drawPet(kind, x, y, t) {
  if (!kind) return; const b = SV.set.calm ? 0 : Math.abs(Math.sin(t * 5)) * 3; g.save(); g.translate(x, y - b);
  if (kind === 'cat' || kind === 'dog') { const c = kind === 'cat' ? '#F2A65A' : '#B07D50'; circ(0, 0, 8, c); if (kind === 'cat') { P([[-7, -4], [-5, -12], [-1, -6]], c); P([[7, -4], [5, -12], [1, -6]], c); } else { g.fillStyle = '#7A4A2B'; g.beginPath(); g.ellipse(-7, -2, 3, 6, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(7, -2, 3, 6, -.3, 0, 7); g.fill(); } circ(-3, -1, 1.3, C.ink); circ(3, -1, 1.3, C.ink); circ(0, 2, 1.2, '#E5484D'); }
  if (kind === 'robot') { box(-7, -8, 14, 13, 3, '#9AA1AB'); circ(-3, -2, 1.6, '#7FF0C8'); circ(3, -2, 1.6, '#7FF0C8'); line(0, -8, 0, -13, C.ink2, 1.5); circ(0, -14, 2, '#F2700C'); }
  if (kind === 'bird') { circ(0, 0, 7, '#FFC93C'); P([[6, 0], [11, 1], [6, 3]], '#F2700C'); circ(2, -2, 1.3, C.ink); }
  if (kind === 'slime') { g.fillStyle = '#36C26B'; g.beginPath(); g.ellipse(0, 2, 9, 7 + Math.sin(t * 6), 0, Math.PI, 0); g.lineTo(9, 4); g.lineTo(-9, 4); g.fill(); circ(-3, -1, 1.3, C.ink); circ(3, -1, 1.3, C.ink); }
  if (kind === 'fish') { g.globalAlpha = .4; circ(0, 0, 10, '#BFE3FF'); g.globalAlpha = 1; g.fillStyle = '#F2700C'; g.beginPath(); g.ellipse(0, 0, 6, 4, 0, 0, 7); g.fill(); P([[-5, 0], [-9, -3], [-9, 3]], '#F2700C'); }
  g.restore();
}
function drawToken(kind, x, y, col) {
  g.save(); g.translate(x, y); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); const r = 7;
  if (kind === 'cube') g.rect(-r, -r, 2 * r, 2 * r); else if (kind === 'diamond') { g.moveTo(0, -r - 2); g.lineTo(r + 1, 0); g.lineTo(0, r + 2); g.lineTo(-r - 1, 0); g.closePath(); }
  else if (kind === 'star') { for (let i = 0; i < 10; i++) { const rr2 = i % 2 ? r * .5 : r + 2, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath(); }
  else if (kind === 'heart') { g.moveTo(0, r); g.bezierCurveTo(-r * 2, -1, -r, -r * 1.6, 0, -r * .5); g.bezierCurveTo(r, -r * 1.6, r * 2, -1, 0, r); }
  else if (kind === 'hex') { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(Math.cos(a) * (r + 1), Math.sin(a) * (r + 1)); } g.closePath(); }
  else g.arc(0, 0, r - 1, 0, 7);
  g.fill(); g.stroke(); g.restore();
}
const profOfP = p => (p && !p.bot ? slotProfile(p.slot) : null);
function drawHeroP(p, x, y, s, mood, t) { const pr = profOfP(p); COS_CUR = pr ? cosOf(pr) : null; drawHero(p.hero, x, y, s, mood, t); COS_CUR = null; }

// свой цвет игрока
const PC_DEF = PC.slice();
function applyColors(pl) { PC.splice(0, 4, ...PC_DEF); (pl || []).forEach(q => { if (q.bot) return; const pr = slotProfile(q.slot); const c = pr && pr.pcol; if (c && !PC.some((x, i) => i !== q.slot && x.toLowerCase() === c.toLowerCase())) PC[q.slot] = c; }); }
const _startMini14 = startMini; startMini = function (gm, pl, opt) { applyColors(pl); return _startMini14(gm, pl, opt); };
const _startParty14 = startParty; startParty = function (cfg) { applyColors(cfg.pl); MUS.theme(cfg.board + 1); return _startParty14(cfg); };
const _goMenu14 = APP.goMenu; APP.goMenu = function () { PC.splice(0, 4, ...PC_DEF); MUS.theme(0); return _goMenu14(); };

// свой герой: из частей
function applyCustom() { const c = SV.custom; if (!c) return; Object.assign(HEROES[CUSTOM_ID], c, { n: [c.name || 'Свой герой', c.name || 'My hero'], custom: 1 }); }

// ---------- сундуки после вечеринки ----------
const _party14 = ACH.party.bind(ACH); ACH.party = function (P) { if (P.pl.some(p => !p.bot)) { SV.chests = (SV.chests || 0) + 1 + (P.ord && !P.ord[0].bot ? 1 : 0); } return _party14(P); };
function openChest() {
  if (!SV.chests) return null; SV.chests--; const pool = []; Object.keys(COS).forEach(k => COS[k].forEach(it => { if (!owns(k, it[0])) pool.push([k, it]); }));
  let r; if (pool.length && Math.random() < .75) { const w = pool.map(([k, it]) => 1 / (it[3] + 20)); let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (x > w[i]) { x -= w[i]; i++; } const [k, it] = pool[Math.min(i, pool.length - 1)]; SV.own[k + ':' + it[0]] = 1; r = { k, it }; cnt('chestItems'); }
  else { const v = 15 + ri(0, 3) * 5; SV.coins += v; r = { coins: v }; }
  cnt('chests'); SFX.star(); save(); return r;
}
function cosName(k, it) { return tr(COS_T[k][0], COS_T[k][1]).replace(/и$|ы$/, '') + ': ' + tr(it[1], it[2]); }
function showChest() {
  const r = openChest(); if (!r) return;
  const c = document.createElement('canvas'); c.width = c.height = 240; const old = g; g = c.getContext('2d'); g.scale(1.2, 1.2); cosPreview(r.k, r.it && r.it[0], 100, 100, 1.8); if (r.coins) IT.coin(100, 100, 3); g = old;
  modal(tr('Сундук открыт!', 'Chest opened!'), r.coins ? '+' + r.coins + tr(' монет', ' coins') : tr('Новое: ', 'New: ') + cosName(r.k, r.it) + tr('. Надень в магазине профиля.', '. Equip it in the profile shop.'));
  const box2 = document.querySelector('.modal .box'); if (box2) { c.style.cssText = 'width:120px;height:120px;align-self:center'; box2.insertBefore(c, box2.children[1]); }
}
// маленький рисунок вещи
function cosPreview(k, id, x, y, s) {
  if (k === 'hat' || k === 'wear') { COS_CUR = { [k]: id }; drawHero(curProf().hero, x, y + 10, s); COS_CUR = null; }
  if (k === 'pet') { g.save(); g.translate(x, y); g.scale(s * 3.4, s * 3.4); drawPet(id, 0, 0, 0); g.restore(); }
  if (k === 'token') { g.save(); g.translate(x, y); g.scale(s * 3.4, s * 3.4); drawToken(id, 0, 0, PC[0]); g.restore(); }
  if (k === 'sticker') (IT[id] || IT.star)(x, y, s * 1.7);
}
function cosCanvas(k, id, size) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const old = g; g = c.getContext('2d'); g.scale(size / 50, size / 50); cosPreview(k, id, 50, 50, 1.1); g = old; c.style.width = c.style.height = size + 'px'; return c; }

// ---------- магазин косметики (за монеты игры, без доната) ----------
function showShop(tab) {
  APP.screen = 'shop'; tab = tab || 'hat'; const pr = curProf(), c = cosOf(pr);
  screen(`<div class="top"><button class="back" id="sb">← ${tr('Профиль', 'Profile')}</button><h2>${tr('Магазин', 'Shop')}</h2><span class="sp"></span><span class="pill">${tr('Монеты', 'Coins')} <b>${SV.coins}</b></span>${SV.chests ? `<button class="pill chest" id="ch">${tr("Открыть сундук", "Open chest")} <b>${SV.chests}</b></button>` : ''}</div>
  <div class="tabs" style="margin-bottom:14px">${Object.keys(COS).map(k => `<button class="tab" data-k="${k}" aria-pressed="${k === tab}">${tr(COS_T[k][0], COS_T[k][1])}</button>`).join('')}<span class="soft" style="align-self:center;margin-left:12px">${tr('Только монеты из игры. Сундуки дают за каждую вечеринку.', 'Game coins only. You get chests after each party.')}</span></div>
  <div class="shopg" id="sg"></div>`, r => {
    r.querySelector('#sb').onclick = () => { SFX.tick(); showProfile(); };
    const chb = r.querySelector('#ch'); if (chb) chb.onclick = () => { showChest(); };
    r.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { SFX.tick(); showShop(b.dataset.k); });
    const sg = r.querySelector('#sg');
    COS[tab].forEach(it => { const own = owns(tab, it[0]); const on = tab === 'sticker' ? c.stickers.includes(it[0]) : c[tab] === it[0];
      const b = document.createElement('button'); b.className = 'shopi' + (on ? ' on' : ''); b.append(cosCanvas(tab, it[0], 70));
      const n = document.createElement('b'); n.textContent = tr(it[1], it[2]); const s = document.createElement('span'); s.textContent = on ? tr('надето', 'equipped') : own ? tr('надеть', 'equip') : it[3] + tr(' монет', ' coins'); b.append(n, s);
      b.onclick = () => {
        if (!own) { if (SV.coins < it[3]) { SFX.bad(); s.textContent = tr('не хватает монет', 'not enough coins'); return; } SV.coins -= it[3]; SV.own[tab + ':' + it[0]] = 1; cnt('bought'); SFX.coin(); }
        if (tab === 'sticker') { const i = c.stickers.indexOf(it[0]); if (i >= 0) c.stickers.splice(i, 1); else { c.stickers.push(it[0]); if (c.stickers.length > 3) c.stickers.shift(); } }
        else if (own) c[tab] = on && tab !== 'token' ? '' : it[0]; else c[tab] = it[0];
        save(); ACH.check(); showShop(tab); };
      sg.append(b); });
  });
}

// ---------- редактор своего героя ----------
const ED_COL = ['#F2700C', '#2D6CDF', '#17A673', '#C2399B', '#8A4FE0', '#E5484D', '#FFC93C', '#15171B', '#FFFFFF', '#0E9F9A'];
const ED_SKIN = ['#FFE7A8', '#F6D3B5', '#F3C9A6', '#E9B994', '#D9A07A', '#8C5A3C', '#5A3A28', '#B9D7F5', '#CFE3FF', '#36C26B'];
const ED_HAIR = ['#15171B', '#2E333A', '#8C4A2F', '#E09A45', '#E6B14A', '#DDE1E6', '#E5484D', '#2D6CDF', '#C2399B', '#36C26B'];
const ED_HAT = ['cap', 'bun', 'bald', 'hood', 'chef', 'antenna', 'puffs', 'spiky', 'bob', 'beard', 'ears', 'fedora', 'visor', 'beret', 'band', 'helmet', 'mohawk', 'kerchief'];
function showEditor() {
  APP.screen = 'editor'; const c = SV.custom = SV.custom || { body: '#2D6CDF', skin: '#F3C9A6', hair: '#2E333A', hat: 'cap', shape: 'round', name: '' };
  const row = (key, list, lab) => `<p class="lbl">${lab}</p><div class="sw">${list.map(v => `<button class="swc" data-e="${key}" data-v="${v}" style="background:${v}" aria-pressed="${c[key] === v}" aria-label="${lab} ${v}"></button>`).join('')}</div>`;
  screen(`<div class="top"><button class="back" id="eb">← ${tr('Профиль', 'Profile')}</button><h2>${tr('Редактор героя', 'Hero editor')}</h2></div>
  <div class="prof"><div class="pleft"><div class="pav" style="--c:${c.body}"><span id="hc"></span></div><label class="lbl" for="en">${tr('Имя героя', 'Hero name')}</label><input class="nick wide" id="en" maxlength="14" value="${esc(c.name || '')}" placeholder="${tr('Свой герой', 'My hero')}"><button class="go" id="eok" style="margin-top:12px">${tr('Сохранить и выбрать', 'Save and pick')}</button></div>
  <div class="pright">${row('body', ED_COL, tr('Одежда', 'Body'))}${row('skin', ED_SKIN, tr('Кожа', 'Skin'))}${row('hair', ED_HAIR, tr('Волосы', 'Hair'))}
  <p class="lbl">${tr('Причёска или шапка', 'Hair or hat')}</p><div class="tabs wrap">${ED_HAT.map(h => `<button class="tab" data-hat="${h}" aria-pressed="${c.hat === h}">${h}</button>`).join('')}</div>
  <p class="lbl">${tr('Фигура', 'Shape')}</p><div class="tabs">${[['round', tr('Круглая', 'Round')], ['square', tr('Квадратная', 'Square')], ['tall', tr('Высокая', 'Tall')]].map(s => `<button class="tab" data-sh="${s[0]}" aria-pressed="${c.shape === s[0]}">${s[1]}</button>`).join('')}</div></div></div>`, r => {
    const hc = r.querySelector('#hc'); const draw = () => { applyCustom(); hc.innerHTML = ''; hc.append(heroCanvas(CUSTOM_ID, 110, 1)); };
    draw();
    r.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { c[b.dataset.e] = b.dataset.v; r.querySelectorAll(`[data-e="${b.dataset.e}"]`).forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); draw(); });
    r.querySelectorAll('[data-hat]').forEach(b => b.onclick = () => { c.hat = b.dataset.hat; r.querySelectorAll('[data-hat]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); draw(); });
    r.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { c.shape = b.dataset.sh; r.querySelectorAll('[data-sh]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); draw(); });
    const en = r.querySelector('#en'); en.onkeydown = e => e.stopPropagation(); en.oninput = () => { c.name = cleanNick(en.value); };
    r.querySelector('#eok').onclick = () => { applyCustom(); if (!SV.heroes.includes(CUSTOM_ID)) SV.heroes.push(CUSTOM_ID); curProf().hero = SV.hero = SETUP.slots[0].hero = CUSTOM_ID; cnt('custom'); save(); ACH.check(); SFX.star(); showProfile(); };
    r.querySelector('#eb').onclick = () => { SFX.tick(); showProfile(); };
  });
}

// ---------- коллекция ----------
function showCollection() {
  APP.screen = 'coll'; const sec = [];
  sec.push([tr('Герои', 'Heroes'), HEROES.length, SV.heroes.length]);
  Object.keys(COS).forEach(k => sec.push([tr(COS_T[k][0], COS_T[k][1]), COS[k].length, COS[k].filter(it => owns(k, it[0])).length, k]));
  sec.push([tr('Значки', 'Badges'), BADGES.length, SV.badges.length], [tr('Рамки', 'Frames'), FRAMES.length, SV.frames.length], [tr('Достижения', 'Achievements'), ACHS.length, Object.keys(SV.ach).length], [tr('Золотые медали', 'Gold medals'), GAMES.filter(g => !g.boss).length, Object.values(SV.med).filter(m => m >= 3).length]);
  const all = sec.reduce((a, s) => a + s[1], 0), got = sec.reduce((a, s) => a + s[2], 0);
  screen(`<div class="top"><button class="back" id="cb2">← ${tr('Профиль', 'Profile')}</button><h2>${tr('Коллекция', 'Collection')}</h2><span class="sp"></span><span class="pill">${tr('Собрано', 'Collected')} <b>${Math.round(got / all * 100)}%</b></span></div>
  <div class="scroll"><div class="coll">${sec.map(s => `<div class="cs"><b>${s[0]}</b><span>${s[2]} / ${s[1]}</span><i class="xpbar"><i style="width:${Math.round(s[2] / s[1] * 100)}%"></i></i>${s[3] ? `<div class="ci" data-k="${s[3]}"></div>` : ''}</div>`).join('')}</div>
  <p class="lbl" style="margin-top:16px">${tr('Герои', 'Heroes')}</p><div class="heroes small" id="ch2"></div></div>`, r => {
    r.querySelector('#cb2').onclick = () => { SFX.tick(); showProfile(); };
    r.querySelectorAll('.ci').forEach(d => { const k = d.dataset.k; COS[k].forEach(it => { const cv2 = cosCanvas(k, it[0], 34); if (!owns(k, it[0])) cv2.style.opacity = .2; cv2.title = tr(it[1], it[2]); d.append(cv2); }); });
    const ch = r.querySelector('#ch2'); HEROES.forEach((h, i) => { const d = document.createElement('div'); d.className = 'hero'; const cv2 = heroCanvas(i, 40, 0); if (!SV.heroes.includes(i)) cv2.style.opacity = .25; d.append(cv2); const n = document.createElement('small'); n.textContent = tr(h.n[0], h.n[1]); d.append(n); ch.append(d); });
  });
}

// ---------- музыка для каждой доски ----------
MUS.themes = [
  { prog: [[220, 277, 330], [196, 247, 294], [174.6, 220, 262], [196, 247, 294]], ms: 250 },
  { prog: [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]], ms: 230 },
  { prog: [[293.7, 370, 440], [246.9, 293.7, 370], [196, 246.9, 293.7], [220, 277.2, 329.6]], ms: 210 },
  { prog: [[220, 261.6, 329.6], [174.6, 220, 261.6], [164.8, 207.7, 246.9], [220, 261.6, 329.6]], ms: 280 },
  { prog: [[196, 246.9, 293.7], [261.6, 329.6, 392], [220, 277.2, 329.6], [293.7, 370, 440]], ms: 220 },
  { prog: [[246.9, 311.1, 370], [207.7, 246.9, 311.1], [185, 233.1, 277.2], [220, 277.2, 329.6]], ms: 240 },
  { prog: [[233.1, 293.7, 349.2], [207.7, 261.6, 311.1], [196, 246.9, 293.7], [174.6, 220, 261.6]], ms: 260 },
  { prog: [[164.8, 207.7, 246.9], [146.8, 185, 220], [130.8, 164.8, 196], [146.8, 185, 220]], ms: 270 },
  { prog: [[277.2, 349.2, 415.3], [246.9, 311.1, 370], [220, 277.2, 329.6], [246.9, 311.1, 370]], ms: 200 },
  { prog: [[130.8, 164.8, 196], [146.8, 174.6, 220], [164.8, 196, 246.9], [146.8, 174.6, 220]], ms: 300 },
  { prog: [[196, 233.1, 293.7], [174.6, 207.7, 261.6], [155.6, 196, 233.1], [174.6, 207.7, 261.6]], ms: 290 },
];
MUS.theme = function (i) { const th = this.themes[i % this.themes.length]; if (this.cur === i) return; this.cur = i; this.prog = th.prog; if (this.timer) { clearInterval(this.timer); this.timer = null; const ms = th.ms; this._ms = ms; this.start(); } else this._ms = th.ms; };
(function () { const st = MUS.start.bind(MUS); MUS.start = function () { if (this.timer || !AU.ok) return; const self = this; this.timer = setInterval(() => { if (RADIO.on()) return; if (SV.set.music <= 0) return; const ch = self.prog[Math.floor(self.step / 8) % 4], s = self.step % 8, v = SV.set.music * .05; if (s === 0) ch.forEach(f => AU.tone(f, 1.6, 'sine', v)); if (s % 2 === 0) AU.tone(ch[0] / 2, .25, 'triangle', v * 1.4); if ([1, 3, 6].includes(s)) AU.tone(ch[(s + self.step / 8 | 0) % 3] * 2, .18, 'triangle', v * .7); if (self.cur > 0 && s === 5) AU.tone(ch[2] * 2, .1, 'square', v * .35); self.step++; }, this._ms || 250); }; void st; })();

// ---------- радио со своими mp3 (хранится только на этом компьютере) ----------
const RADIO = {
  db: null, list: [], el: null, i: 0,
  on() { return !!SV.set.radio && this.list.length > 0; },
  open() { return new Promise(res => { if (this.db) return res(this.db); if (!window.indexedDB) return res(null); const q = indexedDB.open('miron1126party-radio', 1); q.onupgradeneeded = () => q.result.createObjectStore('t', { keyPath: 'id', autoIncrement: true }); q.onsuccess = () => res(this.db = q.result); q.onerror = () => res(null); }); },
  async load() { const db = await this.open(); if (!db) return []; return new Promise(res => { const out = []; const tx = db.transaction('t').objectStore('t').openCursor(); tx.onsuccess = e => { const c = e.target.result; if (c) { out.push({ id: c.value.id, name: c.value.name }); c.continue(); } else res(this.list = out); }; tx.onerror = () => res([]); }); },
  async add(files) { const db = await this.open(); if (!db) return; for (const f of files) await new Promise(res => { const tx = db.transaction('t', 'readwrite'); tx.objectStore('t').add({ name: f.name.replace(/\.[^.]+$/, ''), blob: f }); tx.oncomplete = res; tx.onerror = res; }); await this.load(); },
  async del(id) { const db = await this.open(); if (!db) return; await new Promise(res => { const tx = db.transaction('t', 'readwrite'); tx.objectStore('t').delete(id); tx.oncomplete = res; }); await this.load(); },
  async play() { if (!this.on()) { this.stop(); return; } const db = await this.open(); const t = this.list[this.i % this.list.length]; const blob = await new Promise(res => { const q = db.transaction('t').objectStore('t').get(t.id); q.onsuccess = () => res(q.result && q.result.blob); q.onerror = () => res(null); }); if (!blob) return;
    if (!this.el) { this.el = new Audio(); this.el.onended = () => { this.i++; this.play(); }; } if (this.url) URL.revokeObjectURL(this.url); this.url = URL.createObjectURL(blob); this.el.src = this.url; this.el.volume = Math.min(1, SV.set.music * 1.4); this.el.play().catch(() => {}); this.now = t.name; },
  stop() { if (this.el) this.el.pause(); this.now = null; },
};
RADIO.load().then(() => { if (RADIO.on()) addEventListener('pointerdown', () => RADIO.el || RADIO.play(), { once: true }); });

// ---------- фото итогов вечеринки ----------
function savePhoto() {
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, 1280, 720);
  x.fillStyle = 'rgba(21,23,27,.85)'; x.fillRect(0, 680, 1280, 40); x.fillStyle = '#fff'; x.font = `700 18px ${FT}`; x.textBaseline = 'middle'; x.fillText('Miron1126Party · ' + new Date().toLocaleDateString(LANG === 'en' ? 'en-GB' : 'ru-RU'), 20, 700);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Miron1126Party-' + Date.now() + '.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
  cnt('photos'); SFX.ok(); toast(tr('Фото сохранено', 'Photo saved'), tr('Картинка в папке загрузок', 'The picture is in your downloads'));
}
addEventListener('keydown', e => { if (e.code === 'KeyP' && APP.scene === 'party' && PT && ['end', 'stats'].includes(PT.st)) savePhoto(); });

// больше звуков
Object.assign(SFX, {
  chest: () => { AU.tone(523, .1, 'triangle', .14); AU.tone(659, .1, 'triangle', .14, 0, .1); AU.tone(784, .1, 'triangle', .14, 0, .2); AU.tone(1047, .25, 'triangle', .16, 0, .3); },
  roar: () => { AU.tone(110, .5, 'sawtooth', .12, 70); AU.tone(90, .5, 'square', .06, 60, .1); },
  whoosh: () => AU.tone(900, .18, 'sine', .06, 200),
});

// ---------- вкладка «Радио» в настройках ----------
function radioBody() {
  return `<p class="lead" style="margin-bottom:14px">${tr('Добавь свои mp3. Они хранятся только в этом браузере или приложении и никуда не отправляются.', 'Add your own mp3 files. They stay in this browser or app and are never uploaded.')}</p>
  <div class="set"><label>${tr('Играть моё радио вместо музыки', 'Play my radio instead of the music')}<input type="checkbox" id="ron" ${SV.set.radio ? 'checked' : ''}></label>
  <label>${tr('Добавить песни', 'Add songs')}<input type="file" id="rf" accept="audio/*" multiple></label></div>
  <div class="rlist" id="rl"><p class="soft">${tr('Загрузка…', 'Loading…')}</p></div>
  <div class="pbtn"><button class="who" id="rnext">${tr('Следующая', 'Next')}</button><span class="soft" id="rnow"></span></div>`;
}
function radioWire(r) {
  const rl = r.querySelector('#rl'), now = r.querySelector('#rnow');
  const fill = () => { rl.innerHTML = ''; if (!RADIO.list.length) { rl.innerHTML = `<p class="soft">${tr('Пока пусто. Добавь mp3 кнопкой выше.', 'Empty for now. Add mp3 files above.')}</p>`; }
    RADIO.list.forEach((t, i) => { const d = document.createElement('div'); d.className = 'rrow'; const n = document.createElement('span'); n.textContent = (i + 1) + '. ' + t.name; const b = document.createElement('button'); b.className = 'who'; b.textContent = tr('Убрать', 'Remove'); b.onclick = async () => { await RADIO.del(t.id); fill(); }; d.append(n, b); rl.append(d); });
    now.textContent = RADIO.now ? tr('Сейчас: ', 'Now: ') + RADIO.now : ''; };
  RADIO.load().then(fill);
  r.querySelector('#ron').onchange = e => { SV.set.radio = e.target.checked; save(); if (RADIO.on()) RADIO.play().then(fill); else { RADIO.stop(); fill(); } };
  r.querySelector('#rf').onchange = async e => { await RADIO.add([...e.target.files]); cnt('radioSongs', e.target.files.length); ACH.check(); SFX.ok(); fill(); };
  r.querySelector('#rnext').onclick = () => { RADIO.i++; RADIO.play().then(fill); };
}

// ---------- новые достижения 1.4 ----------
A('c1', ['Первый сундук', 'First chest'], ['Открыть сундук', 'Open a chest'], () => C_('chests') >= 1);
A('c2', ['Кладоискатель', 'Treasure hunter'], ['Открыть 20 сундуков', 'Open 20 chests'], () => C_('chests') >= 20);
A('c3', ['Модник', 'Fashionista'], ['Купить 5 вещей в магазине', 'Buy 5 items in the shop'], () => C_('bought') >= 5);
A('c4', ['Свой стиль', 'My own style'], ['Создать своего героя', 'Make your own hero'], () => C_('custom') >= 1);
A('c5', ['Фотограф', 'Photographer'], ['Сохранить фото итогов', 'Save a results photo'], () => C_('photos') >= 1);
A('c6', ['Диджей', 'DJ'], ['Добавить песню на радио', 'Add a song to the radio'], () => C_('radioSongs') >= 1);
A('c7', ['Свой цвет', 'My colour'], ['Выбрать свой цвет игрока', 'Pick your player colour'], () => C_('pcol') >= 1);
A('c8', ['Полный шкаф', 'Full wardrobe'], ['Собрать все вещи', 'Collect every item'], () => Object.keys(COS).every(k => COS[k].every(it => owns(k, it[0]))));
