// 1.5: режим «Город» — объёмная доска-экономика: покупаешь участки с мини-играми, строишь дома и башни,
// гости платят аренду или бросают вызов в твоей мини-игре. Свои правила, не копия чужих настолок.
let CT = null;
const CI = { TW: 96, TH: 48, X0: 640, Y0: 138 };
const DIST = [
  { w: 'cook', n: ['Кухня', 'Kitchen'] }, { w: 'phone', n: ['Мастерская', 'Workshop'] },
  { w: 'signal', n: ['Архив', 'Archive'] }, { w: 'hub', n: ['Хаб', 'Hub'] },
];
const SPEC = {
  start: { n: ['Старт', 'Start'], d: ['Зарплата +8 за круг', 'Salary +8 per lap'], col: '#F2700C', ic: 'coin' },
  park: { n: ['Парк', 'Park'], d: ['Отдых: +2 и бесплатный ход питомца', 'Rest: +2 coins'], col: '#36C26B', ic: 'heart' },
  build: { n: ['Стройка', 'Builders'], d: ['Построй дом на любом своём участке', 'Build on any lot you own'], col: '#FFC93C', ic: 'screw' },
  taxi: { n: ['Такси', 'Taxi'], d: ['Поезжай на любую клетку впереди', 'Ride to any space ahead'], col: '#F2B705', ic: 'bolt' },
  news: { n: ['Газета', 'News'], d: ['Новость города', 'City news'], col: '#FFFFFF', ic: 'eye' },
  bank: { n: ['Банк', 'Bank'], d: ['Проценты: +10% от монет', 'Interest: +10% of coins'], col: '#0E9F9A', ic: 'coin' },
  luck: { n: ['Лотерея', 'Lottery'], d: ['Повезёт или нет', 'Lucky or not'], col: '#8A4FE0', ic: 'star' },
  road: { n: ['Ремонт дорог', 'Roadworks'], d: ['Плати 1 за каждый свой дом', 'Pay 1 per house you own'], col: '#9AA1AB', ic: 'screw' },
  auct: { n: ['Аукцион', 'Auction'], d: ['Свободный участок со скидкой', 'A free lot at a discount'], col: '#C2399B', ic: 'crown' },
  fair: { n: ['Ярмарка', 'Fair'], d: ['Все играют, победитель забирает банк', 'Everyone plays, the winner takes the pot'], col: '#E5484D', ic: 'star' },
};
// 32 клетки по краю квадрата 9×9
const CITY_SIDES = [['lot', 'lot', 'news', 'lot', 'bank', 'lot', 'luck'], ['lot', 'lot', 'news', 'lot', 'road', 'lot', 'auct'], ['lot', 'lot', 'news', 'lot', 'luck', 'lot', 'fair'], ['lot', 'lot', 'news', 'lot', 'bank', 'lot', 'luck']];
const CORNERS = ['start', 'park', 'build', 'taxi'];
function cityPos(i) { const s = Math.floor(i / 8), k = i % 8; return s === 0 ? [k, 0] : s === 1 ? [8, k] : s === 2 ? [8 - k, 8] : [0, 8 - k]; }
function iso(u, v, z) { return [CI.X0 + (u - v) * CI.TW / 2, CI.Y0 + (u + v) * CI.TH / 2 - (z || 0)]; }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255; const m = c => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f); return '#' + [m(r), m(gg), m(b)].map(c => c.toString(16).padStart(2, '0')).join(''); }
function poly(pts, fill, stroke) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
function isoBox(u, v, w, d, h, col, z0) {
  z0 = z0 || 0; const P = (a, b, c) => iso(a, b, c + z0);
  poly([P(u, v + d, 0), P(u + w, v + d, 0), P(u + w, v + d, h), P(u, v + d, h)], shade(col, -.16));
  poly([P(u + w, v, 0), P(u + w, v + d, 0), P(u + w, v + d, h), P(u + w, v, h)], shade(col, -.3));
  poly([P(u, v, h), P(u + w, v, h), P(u + w, v + d, h), P(u, v + d, h)], col);
}
function isoRoof(u, v, w, d, h, rh, col, z0) {
  z0 = z0 || 0; const P = (a, b, c) => iso(a, b, c + z0);
  poly([P(u, v, h), P(u + w, v, h), P(u + w, v + d / 2, h + rh), P(u, v + d / 2, h + rh)], shade(col, -.05));
  poly([P(u + w, v, h), P(u + w, v + d, h), P(u + w, v + d / 2, h + rh)], shade(col, -.35));
  poly([P(u, v + d, h), P(u + w, v + d, h), P(u + w, v + d / 2, h + rh), P(u, v + d / 2, h + rh)], col);
}
function isoShadow(u, v, rx, a) { const [x, y] = iso(u, v, 0); g.fillStyle = `rgba(21,23,27,${a || .12})`; g.beginPath(); g.ellipse(x, y, rx, rx / 2, 0, 0, 7); g.fill(); }

function buildCity() {
  const tiles = []; let lot = 0;
  for (let i = 0; i < 32; i++) {
    const s = Math.floor(i / 8), k = i % 8; let t = k === 0 ? CORNERS[s] : CITY_SIDES[s][k - 1];
    const [u, v] = cityPos(i); const tile = { i, u, v, t };
    if (t === 'lot') { const d = s, pool = GAMES.filter(gm => gm.world === DIST[d].w && !gm.boss && !gm.noDuel && !gm.season), gm = pool[(lot * 7 + ri(0, 3)) % pool.length];
      Object.assign(tile, { d, gm, price: 8 + d * 4 + (k > 4 ? 3 : 0), owner: -1, lvl: 0, col: WORLDS[DIST[d].w].col, seed: Math.random() }); lot++; }
    tiles.push(tile);
  }
  return tiles;
}
const RENT = [2, 5, 9, 15, 24];
const rentOf = t => { const own = CT.tiles.filter(x => x.t === 'lot' && x.d === t.d), full = own.every(x => x.owner === t.owner); return Math.round(RENT[t.lvl] * (1 + t.d * .25) * (full ? 2 : 1) * (CT.fest === t.d ? 2 : 1)); };
const buildCost = t => Math.round(t.price * .6) + t.lvl * 2;
const worth = p => p.coins + CT.tiles.filter(t => t.owner === p.i).reduce((a, t) => a + t.price + t.lvl * buildCost({ price: t.price, lvl: 0 }), 0);
function startCity(pl, turns) {
  hidePlay(); FX.length = 0;
  CT = { tiles: buildCity(), turn: 1, max: turns || 12, cur: 0, st: 'intro', t: 0, msg: null, cam: { x: 640, y: 330, z: 1 }, day: 0, cars: [], pot: 0, news: [], log: [],
    pl: pl.map((q, i) => ({ i, slot: q.slot, hero: q.hero, bot: q.bot, nick: q.nick, pos: 0, coins: 30, laps: 0, ox: 0, oy: 0, oz: 0, hop: 0, wins: 0, earned: 0, rentPaid: 0, rentGot: 0, built: 0, chal: 0 })) };
  CT.walk = []; for (let i = 0; i < 9; i++) CT.walk.push({ k: Math.random(), sp: (Math.random() < .5 ? -1 : 1) * (.006 + Math.random() * .006), col: pick(['#2D6CDF', '#E5484D', '#17A673', '#FFC93C', '#8A4FE0', '#15171B']), ph: Math.random() * 6 });
  CT.birds = []; for (let i = 0; i < 4; i++) CT.birds.push({ x: Math.random() * W, y: 120 + Math.random() * 160, v: 30 + Math.random() * 30, ph: Math.random() * 6 });
  for (let i = 0; i < 5; i++) CT.cars.push({ k: Math.random(), sp: .03 + Math.random() * .03, col: pick(['#E5484D', '#2D6CDF', '#FFC93C', '#17A673', '#FFFFFF']) });
  APP.scene = 'city'; soloInput = CT.pl.filter(p => !p.bot).length === 1 && !CT.pl[0].bot; MUS.theme(9);
  csay(['Добро пожаловать в Город! Покупай участки с мини-играми, строй дома. Богаче всех в конце — победитель.', 'Welcome to the City! Buy lots with mini-games and build houses. The richest at the end wins.']); cnt('cityGames');
}
function csay(l) { CT.msg = { s: tr(l[0], l[1]), t: 0 }; if (SV.set.voice) speak(CT.msg.s); CT.log.unshift(CT.msg.s); if (CT.log.length > 6) CT.log.pop(); }
const cP = () => CT.pl[CT.cur];
function cgo(st) { CT.st = st; CT.t = 0; CT.sel = 0; }

function cityUpdate(dt) {
  if (!CT) { APP.scene = 'menu'; return; } const T = CT; T.t += dt; if (T.msg) T.msg.t += dt; fxUpdate(dt); T.day += dt * .004;
  T.cars.forEach(c => c.k = (c.k + c.sp * dt) % 1); T.walk.forEach(w => w.k = (w.k + w.sp * dt + 1) % 1); T.birds.forEach(b => { b.x += b.v * dt; if (b.x > W + 80) { b.x = -80; b.y = 100 + Math.random() * 180; } });
  // быстрее, пока ходят только боты: держи пробел
  if (held.has('Space') && p && p.bot) T.t += dt * 2;
  const p = cP(), bots = [null, null, null, null];
  if (p && p.bot) { const w = cityBot(p); bots[p.slot] = T.bt ? {} : w; T.bt = !T.bt && (w.l || w.r || w.a); } for (const q of T.pl) if (q.bot && q !== p) bots[q.slot] = {};
  readInputs(bots);
  const k = p ? IN[p.slot] : IN[0]; let A = k.aP || (MOUSE.click && !(p && p.bot) && T.st !== 'roll');
  if (MOUSE.click && T.hit && !(p && p.bot)) { const h = T.hit.find(r => MOUSE.x >= r.x && MOUSE.x <= r.x + r.w && MOUSE.y >= r.y && MOUSE.y <= r.y + r.h); if (h) { T.sel = h.i; A = true; } else if (T.opts) A = false; }
  const nav = n => { if (k.lP) { T.sel = (T.sel + n - 1) % n; SFX.tick(); } if (k.rP) { T.sel = (T.sel + 1) % n; SFX.tick(); } };
  switch (T.st) {
    case 'intro': if (T.t > 2.5 || (T.t > .5 && T.pl.some(q => !q.bot && IN[q.slot].aP))) cgo('turn'); break;
    case 'turn': if (T.t > .8) cgo('roll'); break;
    case 'roll': if (T.t > .3 && A) { T.r = [ri(1, 6), ri(1, 6)]; T.steps = T.r[0] + T.r[1]; T.dbl = T.r[0] === T.r[1]; SFX.dice(); cgo('rolled'); } else if (T.t % .09 < dt) SFX.dice(); break;
    case 'rolled': if (T.t > .9) cgo('move'); break;
    case 'move': if (T.t > .22) { T.t = 0; p.pos = (p.pos + 1) % 32; p.hop = 1; SFX.tick(); T.steps--; if (p.pos === 0) { p.coins += 8; p.earned += 8; p.laps++; floatText('+8', p.ox, p.oy - 70, PC[p.slot]); SFX.coin(); }
      if (T.steps <= 0) cgo('land'); } break;
    case 'land': if (!T.dust) { T.dust = 1; const [x, y] = [p.ox, p.oy]; burst(x, y, '#C9CDD3', 10, 90); } if (T.t > .35) { T.dust = 0; cityLand(p); } break;
    case 'choice': if (T.opts) { nav(T.opts.length); if (A && T.t > .25) { const o = T.opts[T.sel]; T.opts = null; T.hit = null; o.f(); } } break;
    case 'taxi': nav(8); if (A && T.t > .25) { p.pos = (p.pos + T.sel + 1) % 32; if (p.pos < T.sel + 1) { p.coins += 8; p.laps++; } SFX.whoosh && SFX.whoosh(); p.hop = 1; cgo('land'); } break;
    case 'wait': if (T.t > (T.wt || 1.4)) { const f = T.after; T.after = null; f ? f() : cityNext(); } break;
    case 'end': if (T.t > 2 && (A || T.t > 14 || T.pl.every(q => q.bot))) { MOUSE.click = false; APP.goMenu(); } break;
  }
  // плавное положение героев
  T.pl.forEach(q => { const tl = T.tiles[q.pos]; const same = T.pl.filter(o => o.pos === q.pos), idx = same.indexOf(q), off = same.length > 1 ? (idx - (same.length - 1) / 2) * .22 : 0;
    const [x, y] = iso(tl.u + .5 + off, tl.v + .5 - off, 10); q.ox = lerp(q.ox || x, x, .25); q.oy = lerp(q.oy || y, y, .25); q.hop = Math.max(0, q.hop - dt * 4.5); });
  // камера: чуть ближе к тому, кто ходит
  const fx = p ? lerp(640, p.ox, .35) : 640, fy = p ? lerp(330, p.oy, .3) : 330; T.cam.x = lerp(T.cam.x, fx, .05); T.cam.y = lerp(T.cam.y, fy, .05); T.cam.z = lerp(T.cam.z, p && !SV.set.calm && SV.set.cam !== false ? 1.08 : 1, .04);
}
function cityWait(wt, f) { CT.wt = wt || 1.4; CT.after = f || null; cgo('wait'); }
function ask(opts) { CT.opts = opts; cgo('choice'); }
function cityLand(p) {
  const T = CT, tl = T.tiles[p.pos], me = pname(p);
  if (tl.t === 'lot') {
    if (tl.owner < 0) { if (p.coins >= tl.price) return ask([{ n: [tr('Купить за ', 'Buy for ') + tl.price, tr('«', '“') + tr(tl.gm.name[0], tl.gm.name[1]) + tr('» станет твоей', '” becomes yours')], f: () => cityBuy(p, tl, tl.price) }, { n: [tr('Пропустить', 'Skip'), tr('участок останется свободным', 'the lot stays free')], f: () => cityNext() }]);
      csay([`${me}: на «${tl.gm.name[0]}» пока не хватает.`, `${me} can’t afford “${tl.gm.name[1]}” yet.`]); return cityWait(1.4); }
    if (tl.owner === p.i) { if (tl.lvl < 4 && p.coins >= buildCost(tl)) return ask([{ n: [(tl.lvl < 3 ? tr('Построить дом за ', 'Build a house for ') : tr('Построить башню за ', 'Build a tower for ')) + buildCost(tl), tr('аренда станет ', 'rent becomes ') + Math.round(RENT[tl.lvl + 1] * (1 + tl.d * .25))], f: () => cityBuild(p, tl) }, { n: [tr('Не строить', 'Don’t build'), ''], f: () => cityNext() }]);
      csay([`${me} у себя дома. Тишина и уют.`, `${me} is home. Peace and quiet.`]); return cityWait(1.2); }
    const o = T.pl[tl.owner], r = rentOf(tl);
    return ask([{ n: [tr('Заплатить ', 'Pay ') + r, tr('хозяину: ', 'to ') + pname(o)], f: () => { cityPay(p, o, r); cityWait(1.4); } },
      { n: [tr('Вызов!', 'Challenge!'), tr('Сыграть «', 'Play “') + tr(tl.gm.name[0], tl.gm.name[1]) + tr('». Победа — бесплатно и +3, проигрыш — платишь вдвое', '”. Win: free and +3. Lose: pay double')], f: () => cityChallenge(p, o, tl, r) }]);
  }
  const s = tl.t;
  if (s === 'start') { p.coins += 4; csay([`${me} точно на старте: ещё +4.`, `${me} lands right on start: +4 more.`]); SFX.coin(); return cityWait(1.3); }
  if (s === 'park') { p.coins += 2; csay([`${me} гуляет в парке. +2 монеты на мороженое.`, `${me} walks in the park. +2 coins for ice cream.`]); return cityWait(1.3); }
  if (s === 'bank') { const v = Math.min(10, Math.max(1, Math.floor(p.coins / 10))); p.coins += v; p.earned += v; csay([`Банк платит ${me} проценты: +${v}.`, `The bank pays ${me} interest: +${v}.`]); SFX.coin(); return cityWait(1.4); }
  if (s === 'road') { const n = T.tiles.filter(t => t.owner === p.i).reduce((a, t) => a + t.lvl, 0), v = Math.min(p.coins, Math.max(1, n)); p.coins -= v; T.pot += v; csay([`Ремонт дорог: ${me} платит ${v}. Деньги идут на ярмарку.`, `Roadworks: ${me} pays ${v}. It goes to the fair pot.`]); SFX.bad(); return cityWait(1.5); }
  if (s === 'luck') { const r = Math.random(); if (r < .4) { const v = ri(3, 9); p.coins += v; csay([`Лотерея! ${me} выигрывает ${v}.`, `Lottery! ${me} wins ${v}.`]); SFX.star(); } else if (r < .7) { const v = Math.min(p.coins, ri(2, 5)); p.coins -= v; T.pot += v; csay([`Билет пустой. ${me} теряет ${v}.`, `Blank ticket. ${me} loses ${v}.`]); SFX.bad(); } else { const own = T.tiles.filter(t => t.owner === p.i && t.lvl < 4); if (own.length) { const t = pick(own); t.lvl++; p.built++; csay([`Приз: бесплатный дом для ${me}!`, `Prize: a free house for ${me}!`]); cityBuildFx(t); } else { p.coins += 5; csay([`Утешительный приз: +5.`, `Consolation prize: +5.`]); } } return cityWait(1.6); }
  if (s === 'news') return cityNews(p);
  if (s === 'build') { const own = T.tiles.filter(t => t.owner === p.i && t.lvl < 4 && p.coins >= buildCost(t)); if (!own.length) { csay([`На стройке пусто: ${me} нечего строить.`, `Nothing for ${me} to build.`]); return cityWait(1.3); }
    return ask(own.slice(0, 4).map(t => ({ n: [tr(t.gm.name[0], t.gm.name[1]), tr('дом за ', 'house for ') + buildCost(t)], f: () => cityBuild(p, t) })).concat([{ n: [tr('Не строить', 'Skip'), ''], f: () => cityNext() }])); }
  if (s === 'taxi') { csay([`${me} ловит такси. Куда едем?`, `${me} hails a taxi. Where to?`]); return cgo('taxi'); }
  if (s === 'auct') { const free = T.tiles.filter(t => t.t === 'lot' && t.owner < 0); if (!free.length) { p.coins += 3; csay(['Все участки проданы. Аукцион платит 3 за визит.', 'Every lot is sold. The auction pays 3 for coming.']); return cityWait(1.4); }
    const t = free.sort((a, b) => b.price - a.price)[0], pr = Math.ceil(t.price * .6); if (p.coins < pr) { csay([`Аукцион: ${me} не хватает на «${t.gm.name[0]}».`, `Auction: ${me} can’t afford “${t.gm.name[1]}”.`]); return cityWait(1.4); }
    return ask([{ n: [tr('Купить за ', 'Buy for ') + pr, tr('«', '“') + tr(t.gm.name[0], t.gm.name[1]) + tr('», скидка 40%', '”, 40% off')], f: () => cityBuy(p, t, pr) }, { n: [tr('Пропустить', 'Skip'), ''], f: () => cityNext() }]); }
  if (s === 'fair') { const fee = Math.min(3, p.coins); T.pl.forEach(q => { const v = Math.min(3, q.coins); q.coins -= v; T.pot += v; }); csay([`Ярмарка! Все сдают по 3, в банке ${T.pot}. Победитель забирает всё.`, `Fair! Everyone pays 3, the pot is ${T.pot}. The winner takes it all.`]); void fee;
    return cityWait(1.8, () => cityMini({ fair: 1 })); }
  cityWait(1);
}
function cityBuy(p, tl, pr) { p.coins -= pr; tl.owner = p.i; tl.lvl = 0; SFX.star(); const [x, y] = iso(tl.u + .5, tl.v + .5, 20); burst(x, y, PC[p.slot], 36, 260); if (!p.bot) cnt('cityLots');
  const full = CT.tiles.filter(x => x.t === 'lot' && x.d === tl.d).every(x => x.owner === p.i);
  csay(full ? [`${pname(p)} собирает весь квартал «${DIST[tl.d].n[0]}»! Аренда вдвое.`, `${pname(p)} owns the whole ${DIST[tl.d].n[1]} block! Double rent.`] : [`${pname(p)} покупает «${tl.gm.name[0]}».`, `${pname(p)} buys “${tl.gm.name[1]}”.`]); cityWait(1.5); }
function cityBuildFx(t) { const [x, y] = iso(t.u + .5, t.v + .5, 30); burst(x, y, '#C9CDD3', 26, 180); t.grow = 0; SFX.chest ? SFX.chest() : SFX.ok(); }
function cityBuild(p, t) { p.coins -= buildCost(t); t.lvl++; p.built++; if (!p.bot) cnt('cityHouses'); cityBuildFx(t); csay(t.lvl === 4 ? [`${pname(p)} строит башню «${t.gm.name[0]}»!`, `${pname(p)} builds the “${t.gm.name[1]}” tower!`] : [`${pname(p)} строит дом. Аренда растёт.`, `${pname(p)} builds a house. Rent goes up.`]); cityWait(1.5); }
function cityPay(p, o, r) { while (p.coins < r) { const mine = CT.tiles.filter(t => t.owner === p.i).sort((a, b) => a.price - b.price)[0]; if (!mine) break; p.coins += Math.ceil((mine.price + mine.lvl * buildCost({ price: mine.price, lvl: 0 })) / 2); mine.owner = -1; mine.lvl = 0; floatText(tr('продано', 'sold'), p.ox, p.oy - 90, C.soft); p.sold = (p.sold || 0) + 1; }
  const v = Math.min(p.coins, r); p.coins -= v; o.coins += v; o.earned += v; o.rentGot += v; p.rentPaid += v; floatText('−' + v, p.ox, p.oy - 70, '#E5484D'); floatText('+' + v, o.ox, o.oy - 70, PC[o.slot]); SFX.coin();
  csay(v < r ? [`${pname(p)} отдаёт последние ${v} монет.`, `${pname(p)} hands over the last ${v} coins.`] : [`${pname(p)} платит ${pname(o)} ${v} монет аренды.`, `${pname(p)} pays ${pname(o)} ${v} rent.`]); }
function cityChallenge(p, o, tl, r) {
  csay([`Вызов! ${pname(p)} против ${pname(o)} в «${tl.gm.name[0]}».`, `Challenge! ${pname(p)} vs ${pname(o)} in “${tl.gm.name[1]}”.`]); p.chal++;
  cityWait(1.4, () => { APP.scene = 'mini'; startMini(tl.gm, [p, o].map(q => ({ slot: q.slot, hero: q.hero, bot: q.bot, nick: q.nick })), { onEnd: res => {
    if (!CT) return; APP.scene = 'city'; const win = res[0].place < res[1].place;
    if (win) { p.coins += 3; if (!p.bot) cnt('cityChal'); csay([`${pname(p)} выигрывает вызов: бесплатно и +3!`, `${pname(p)} wins the challenge: free and +3!`]); SFX.star(); } else cityPay(p, o, r * 2);
    cityWait(1.6);
  } }); });
}
const CNEWS = [
  [p => { const d = ri(0, 3); CT.fest = d; return [`Фестиваль в квартале «${DIST[d].n[0]}»: аренда там вдвое до конца круга.`, `Festival in the ${DIST[d].n[1]} block: double rent there this round.`]; }],
  [p => { CT.pl.forEach(q => q.coins += 3); return ['День города! Всем по 3 монеты.', 'City Day! 3 coins for everyone.']; }],
  [p => { CT.pl.forEach(q => { const v = Math.min(2, q.coins); q.coins -= v; CT.pot += v; }); return ['Ливень: все платят 2 за такси. Деньги — на ярмарку.', 'Downpour: everyone pays 2 for a taxi. It goes to the fair pot.']; }],
  [p => { p.coins += 6; return [`${pname(p)} нашёл кошелёк и вернул хозяину. Награда +6.`, `${pname(p)} returned a lost wallet. Reward +6.`]; }],
  [p => { const rich = [...CT.pl].sort((a, b) => b.coins - a.coins)[0], v = Math.min(5, rich.coins); rich.coins -= v; CT.pot += v; return [`Налог на богатство: ${pname(rich)} платит ${v}.`, `Wealth tax: ${pname(rich)} pays ${v}.`]; }],
  [p => { const poor = [...CT.pl].sort((a, b) => a.coins - b.coins)[0]; poor.coins += 5; return [`Помощь от мэрии: ${pname(poor)} получает 5.`, `Help from the mayor: ${pname(poor)} gets 5.`]; }],
  [p => { const own = CT.tiles.filter(t => t.owner >= 0 && t.lvl > 0); if (!own.length) { p.coins += 2; return ['Тихий день. +2 за чтение газеты.', 'A quiet day. +2 for reading the paper.']; } const t = pick(own); t.lvl--; return [`Ураган сносит дом у «${t.gm.name[0]}».`, `A storm knocks down a house at “${t.gm.name[1]}”.`]; }],
  [p => { p.pos = 0; p.coins += 8; p.laps++; return [`${pname(p)} едет на метро прямо на старт: +8.`, `${pname(p)} takes the metro to start: +8.`]; }],
];
function cityNews(p) { const e = pick(CNEWS), l = e[0](p); CT.news.unshift(tr(l[0], l[1])); csay(l); SFX.pop(); cityWait(1.9); }
function cityNext() {
  const T = CT; if (T.dbl && T.st !== 'end' && !T.dblDone) { T.dblDone = 1; csay([`Дубль! ${pname(cP())} ходит ещё раз.`, `Doubles! ${pname(cP())} goes again.`]); return cityWait(1, () => cgo('roll')); }
  T.dblDone = 0; T.dbl = 0; T.cur++; MOUSE.click = false;
  if (T.cur >= T.pl.length) { T.cur = -1; cityMini({}); return; }
  cgo('turn');
}
function cityMini(plan) {
  const T = CT, ok = gm => !gm.boss && inSeason(gm) && !SV.off[gm.id]; const gm = pick(GAMES.filter(ok)); APP.scene = 'mini';
  startMini(gm, T.pl.map(p => ({ slot: p.slot, hero: p.hero, bot: p.bot, nick: p.nick })), { onEnd: res => {
    if (!CT) return; APP.scene = 'city';
    if (plan.fair) { const w = res.filter(r => r.place === 1).map(r => T.pl[r.i]), v = Math.floor(T.pot / Math.max(1, w.length)); w.forEach(p => { p.coins += v; p.earned += v; p.wins++; }); T.pot -= v * w.length; csay([`Ярмарку выигрывает ${w.map(pname).join(' и ')}: +${v}.`, `${w.map(pname).join(' & ')} wins the fair: +${v}.`]); SFX.star(); return cityWait(1.8); }
    res.forEach(r => { const p = T.pl[r.i], v = [0, 10, 5, 2, 0][r.place] || 0; p.coins += v; p.earned += v; if (r.place === 1) p.wins++; if (v) floatText('+' + v, p.ox, p.oy - 70, PC[p.slot]); });
    T.fest = null; T.turn++; if (T.turn > T.max) return cityEnd();
    csay([`Круг ${T.turn} из ${T.max}. Город растёт!`, `Round ${T.turn} of ${T.max}. The city grows!`]); T.cur = 0; cgo('turn');
  } });
}
function cityEnd() {
  const T = CT; const AW = [['rentGot', ['Рантье', 'Landlord'], ['больше всех собрал аренды', 'collected the most rent']], ['built', ['Строитель', 'Builder'], ['построил больше всех домов', 'built the most houses']], ['chal', ['Смельчак', 'Daredevil'], ['чаще всех бросал вызов', 'challenged the most']], ['wins', ['Игрок', 'Gamer'], ['больше всех побед в мини-играх', 'most mini-game wins']]];
  T.awards = AW.map(a => { const mx = Math.max(...T.pl.map(p => p[a[0]])); const w = mx > 0 ? T.pl.filter(p => p[a[0]] === mx) : []; w.forEach(p => p.coins += 10); return { a, w }; }).filter(x => x.w.length);
  T.ord = [...T.pl].sort((a, b) => worth(b) - worth(a)); cgo('end'); SFX.star();
  const hum = T.pl.filter(p => !p.bot); SV.coins += 10 + hum.reduce((a, p) => a + Math.floor(worth(p) / 10), 0); if (hum.length) { SV.chests = (SV.chests || 0) + 1 + (!T.ord[0].bot ? 1 : 0); cnt('chests0'); } if (hum.includes(T.ord[0])) cnt('cityWins');
  ACH.check(); save();
}

// ---------- боты ----------
function cityBot(p) {
  const T = CT; if (T.t < .55 + Math.random() * .15) return {};
  if (T.st === 'roll') return T.t > .8 ? { a: 1 } : {};
  if (T.st === 'choice' && T.opts) { if (T.botPick == null) { const lv = BOTSK[p.bot] || .5; const o = T.opts; let want = 0;
      if (o.length === 2 && /Вызов|Challenge/.test(o[1].n[0])) want = Math.random() < lv * .6 ? 1 : 0;
      else if (o.length === 2 && /Пропустить|Skip|Не строить|Don’t/.test(o[1].n[0])) want = p.coins > 12 || Math.random() < .5 ? 0 : 1;
      T.botPick = want; }
    if (T.sel !== T.botPick) return { r: 1 }; T.botPick = null; return { a: 1 }; }
  if (T.st === 'taxi') { if (T.botTaxi == null) { let best = 0; for (let i = 0; i < 8; i++) { const t = T.tiles[(p.pos + i + 1) % 32]; if (t.t === 'lot' && t.owner < 0 && t.price <= p.coins) { best = i; break; } } T.botTaxi = best; } if (T.sel !== T.botTaxi) return { r: 1 }; T.botTaxi = null; return { a: 1 }; }
  return {};
}

// ---------- рисование ----------
function skyCol() { const d = (Math.sin(CT.day * 6.283) + 1) / 2; return d; } // 1 — день, 0 — ночь
function cityDraw() {
  const T = CT, day = .55 + skyCol() * .45, night = 1 - day;
  g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
  // мягкая сетка студии
  g.strokeStyle = 'rgba(21,23,27,.05)'; g.lineWidth = 1; for (let x = 0; x < W; x += 40) line(x, 0, x, H, 'rgba(21,23,27,.05)', 1); for (let y = 0; y < H; y += 40) line(0, y, W, y, 'rgba(21,23,27,.05)', 1);
  g.save(); g.translate(640, 360); g.scale(T.cam.z, T.cam.z); g.translate(-T.cam.x, -T.cam.y + 20);
  // плита города
  const S = (u, v, z) => iso(u, v, z); poly([S(-.4, 9.4, 0), S(9.4, 9.4, 0), S(9.4, 9.4, -26), S(-.4, 9.4, -26)], '#B9BEC6'); poly([S(9.4, -.4, 0), S(9.4, 9.4, 0), S(9.4, 9.4, -26), S(9.4, -.4, -26)], '#A3A9B2');
  poly([S(-.4, -.4, 0), S(9.4, -.4, 0), S(9.4, 9.4, 0), S(-.4, 9.4, 0)], '#D5D9DF');
  // зелёный двор и дорога внутри
  poly([S(1.15, 1.15, 1), S(7.85, 1.15, 1), S(7.85, 7.85, 1), S(1.15, 7.85, 1)], '#4D5560'); poly([S(1.65, 1.65, 2), S(7.35, 1.65, 2), S(7.35, 7.35, 2), S(1.65, 7.35, 2)], '#9ED39A');
  for (let i = 0; i < 24; i++) { const k = i / 24, [u, v] = ringUV(k, 1.4, 7.6); const a = iso(u, v, 2); circ(a[0], a[1], 1.4, 'rgba(255,255,255,.7)'); }
  // объекты, отсортированные по глубине
  const items = [];
  T.tiles.forEach(t => items.push({ z: t.u + t.v, f: () => drawCityTile(t, night) }));
  T.cars.forEach(c => { const [u, v] = ringUV(c.k, 1.4, 7.6); items.push({ z: u + v + .2, f: () => drawCar(u, v, c.col, c.k, night) }); });
  T.walk.forEach(w => { const [u, v] = ringUV(w.k, 1.05, 7.95); items.push({ z: u + v + .1, f: () => drawWalker(u, v, w, night) }); });
  [[1.05, 1.05], [7.95, 1.05], [7.95, 7.95], [1.05, 7.95], [4.5, 1.05], [7.95, 4.5], [4.5, 7.95], [1.05, 4.5]].forEach(([u, v]) => items.push({ z: u + v + .05, f: () => drawLamp(u, v, night) }));
  CITY_DECOR.forEach(d => items.push({ z: d[0] + d[1], f: () => d[2](d[0], d[1], night) }));
  T.pl.forEach(p => { const tl = T.tiles[p.pos]; items.push({ z: tl.u + tl.v + .6 + p.i * .01, f: () => drawCityHero(p) }); });
  items.sort((a, b) => a.z - b.z).forEach(o => o.f());
  // облака и их тени
  for (let i = 0; i < 3; i++) { const u = ((T.t * .05 + i * .37) % 1.4) * 12 - 3, v = 2 + i * 2.2; isoShadow(u, v, 46, .06); const [x, y] = iso(u, v, 250 + i * 30); g.globalAlpha = .8; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x, y, 40, 14, 0, 0, 7); g.ellipse(x + 26, y - 6, 26, 12, 0, 0, 7); g.ellipse(x - 24, y - 4, 22, 10, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  fxDraw(); g.restore();
  T.birds.forEach(b => { const f = Math.sin(T.t * 9 + b.ph) * 5; g.strokeStyle = 'rgba(21,23,27,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x - 8, b.y - f); g.lineTo(b.x, b.y); g.lineTo(b.x + 8, b.y - f); g.stroke(); });
  if (night > .2) { g.fillStyle = `rgba(21,30,60,${(night - .2) * 1.1})`; g.fillRect(0, 0, W, H); }
  cityHud(); cityPanels(); cityTip();
  if (T.showLog) { box(W - 420, 110, 400, 40 + T.log.length * 30, 18, 'rgba(255,255,255,.96)'); txt(tr('Журнал (L)', 'Log (L)'), W - 400, 132, 14, C.ink, 'left', FD); T.log.forEach((s, i) => { g.save(); rr(W - 410, 146 + i * 30, 380, 28, 4); g.clip(); txt(s, W - 400, 160 + i * 30, 12, C.ink2, 'left', FT, 500); g.restore(); }); }
}
// подсказка клетки под мышью
function cityTip() {
  const T = CT; if (!['turn', 'roll', 'wait', 'intro'].includes(T.st) || T.opts) return;
  const wx = (MOUSE.x - 640) / T.cam.z + T.cam.x, wy = (MOUSE.y - 360) / T.cam.z + T.cam.y - 20 + 8, a = (wx - CI.X0) / (CI.TW / 2), b = (wy - CI.Y0) / (CI.TH / 2), u = (a + b) / 2, v = (b - a) / 2;
  const t = T.tiles.find(t => Math.floor(u) === t.u && Math.floor(v) === t.v); if (!t) return;
  const l1 = t.t === 'lot' ? tr(t.gm.name[0], t.gm.name[1]) : tr(SPEC[t.t].n[0], SPEC[t.t].n[1]);
  const l2 = t.t === 'lot' ? (t.owner >= 0 ? pname(T.pl[t.owner]) + tr(' · аренда ', ' · rent ') + rentOf(t) + tr(' · домов ', ' · houses ') + t.lvl : tr('свободен · цена ', 'free · price ') + t.price + ' · ' + tr(DIST[t.d].n[0], DIST[t.d].n[1])) : tr(SPEC[t.t].d[0], SPEC[t.t].d[1]);
  g.font = `600 12px ${FT}`; const w = Math.max(g.measureText(l2).width, l1.length * 9) + 28, x = Math.min(W - w - 10, MOUSE.x + 16), y = Math.max(10, MOUSE.y - 60);
  box(x, y, w, 50, 12, C.ink); txt(l1, x + 14, y + 17, 13, '#fff', 'left', FD); txt(l2, x + 14, y + 36, 12, '#C9CDD3', 'left', FT, 600);
}
addEventListener('keydown', e => { if (e.code === 'KeyL' && APP.scene === 'city' && CT) CT.showLog = !CT.showLog; });
function ringUV(k, a, b) { const L = (b - a) * 4, s = k * L, side = Math.floor(s / (b - a)), f = s % (b - a); return side === 0 ? [a + f, a] : side === 1 ? [b, a + f] : side === 2 ? [b - f, b] : [a, b - f]; }
function drawCar(u, v, col, k, night) { const along = Math.floor(k * 4) % 2 === 0; isoShadow(u, v, 10, .15); if (along) isoBox(u - .17, v - .08, .34, .16, 8, col, 2); else isoBox(u - .08, v - .17, .16, .34, 8, col, 2); const [x, y] = iso(u, v, 14); box(x - 4, y - 3, 8, 5, 2, 'rgba(180,220,255,.9)'); if (night > .35) circ(x, y + 6, 3, 'rgba(255,230,140,.8)'); }
const CITY_DECOR = [
  [4.5, 4.5, (u, v, n) => { isoShadow(u, v, 70, .1); isoBox(u - 1, v - 1, 2, 2, 18, '#ECEEF0', 2); isoBox(u - .7, v - .7, 1.4, 1.4, 70, '#F5F6F7', 20); isoRoof(u - .7, v - .7, 1.4, 1.4, 70, 26, '#F2700C', 20); const [x, y] = iso(u + .72, v, 72); circ(x, y, 11, '#fff', C.ink, 2); const a = CT.t * .4; line(x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7, C.ink, 2); line(x, y, x + Math.cos(a * 12) * 9, y + Math.sin(a * 12) * 9, C.hot, 1.5); winRow(u - .7, v + .7, 1.4, 60, n, 3, 34); }],
  [2.6, 2.6, (u, v, n) => tree(u, v, 1)], [6.4, 2.4, (u, v, n) => tree(u, v, .8)], [2.4, 6.5, (u, v, n) => tree(u, v, .9)], [6.6, 6.4, (u, v, n) => tree(u, v, 1.1)], [3.2, 5.9, (u, v, n) => tree(u, v, .7)], [5.9, 3.1, (u, v, n) => tree(u, v, .75)],
  [5.9, 5.6, (u, v, n) => { isoShadow(u, v, 22, .12); const [x, y] = iso(u, v, 4); g.fillStyle = '#C9CDD3'; g.beginPath(); g.ellipse(x, y, 22, 11, 0, 0, 7); g.fill(); g.fillStyle = '#8EC9F0'; g.beginPath(); g.ellipse(x, y - 2, 17, 8, 0, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { const t = (CT.t * 1.6 + i / 5) % 1; circ(x + Math.cos(i * 1.3) * 8 * t, y - 10 - Math.sin(t * Math.PI) * 18, 2, 'rgba(255,255,255,.9)'); } }],
];
function drawWalker(u, v, w, night) { const [x, y] = iso(u, v, 2), b = Math.abs(Math.sin(CT.t * 8 + w.ph)) * 2; g.fillStyle = 'rgba(21,23,27,.15)'; g.beginPath(); g.ellipse(x, y, 4, 2, 0, 0, 7); g.fill(); box(x - 2.5, y - 11 - b, 5, 8, 2, w.col); circ(x, y - 14 - b, 3, '#F3C9A6'); }
function drawLamp(u, v, night) { const [x, y] = iso(u, v, 0); line(x, y, x, y - 30, '#2E333A', 2); circ(x, y - 31, 3.5, night > .35 ? '#FFE39A' : '#DDE1E6'); if (night > .35) { g.fillStyle = 'rgba(255,220,140,.22)'; g.beginPath(); g.ellipse(x, y, 22, 11, 0, 0, 7); g.fill(); } }
function tree(u, v, s) { isoShadow(u, v, 18 * s, .12); const [x, y] = iso(u, v, 0); box(x - 3, y - 18 * s, 6, 18 * s, 2, '#8C5A3C'); const sw = SV.set.calm ? 0 : Math.sin(CT.t * 1.5 + u) * 2; circ(x + sw, y - 30 * s, 16 * s, '#36A85A'); circ(x + sw - 6 * s, y - 36 * s, 9 * s, '#57C477'); }
function winRow(u, v, w, h, n, cnt2, z0) { for (let r = 0; r < 2; r++) for (let i = 0; i < cnt2; i++) { const a = iso(u + (i + .5) * w / cnt2, v, z0 + h * .3 + r * h * .3); const lit = n > .35 && (i * 7 + r * 3) % 5 !== 0; box(a[0] - 4, a[1] - 5, 8, 9, 1, lit ? '#FFD98A' : 'rgba(21,23,27,.35)'); } }
function drawCityTile(t, night) {
  const T = CT, own = t.owner >= 0 ? T.pl[t.owner] : null, cur = cP(), here = cur && cur.pos === t.i;
  const base = t.t === 'lot' ? (own ? shade(PC[own.slot], .62) : shade(t.col, .72)) : t.t === 'start' ? '#FFE2C8' : '#F5F6F7';
  isoBox(t.u + .04, t.v + .04, .92, .92, 8, here ? shade(base, -.05) : base);
  if (t.t === 'lot') { const a = iso(t.u + .04, t.v + .04, 8), b = iso(t.u + .96, t.v + .04, 8), c = iso(t.u + .96, t.v + .26, 8), d = iso(t.u + .04, t.v + .26, 8); poly([a, b, c, d], t.col); }
  if (own) { const pts = [iso(t.u + .1, t.v + .1, 9), iso(t.u + .9, t.v + .1, 9), iso(t.u + .9, t.v + .9, 9), iso(t.u + .1, t.v + .9, 9)]; g.lineWidth = 3; g.strokeStyle = PC[own.slot]; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke(); }
  const [cx, cy] = iso(t.u + .3, t.v + .3, 9);
  if (t.t !== 'lot') { const sp = SPEC[t.t]; circ(cx, cy, 13, sp.col === '#FFFFFF' ? '#15171B' : sp.col); (IT[sp.ic] || IT.star)(cx, cy, .5); return; }
  // здания на участке
  if (!own) { const [x, y] = iso(t.u + .62, t.v + .62, 9); line(x, y, x, y - 22, '#5F6670', 2); box(x, y - 22, 16, 10, 2, '#fff', C.line, 1); txt(t.price, x + 8, y - 17, 8, C.ink, 'center', FD); return; }
  const gr = t.grow == null ? 1 : (t.grow = Math.min(1, t.grow + .03)), col = PC[own.slot];
  if (t.lvl >= 4) { const h = 70 * ease(gr); isoBox(t.u + .22, t.v + .22, .56, .56, h, shade(col, .55), 9); winRow(t.u + .22, t.v + .78, .56, h, night, 2, 9); const [x, y] = iso(t.u + .5, t.v + .5, 9 + h + 10); circ(x, y, 12, '#fff', col, 3); laneItem((t.gm.icons || t.gm.good || [t.gm.item || 'star']).filter(k => IT[k])[0] || 'star', x, y, .45); return; }
  const spots = [[.12, .52], [.52, .52], [.52, .12]].slice(0, Math.max(1, t.lvl));
  if (!t.lvl) { const [x, y] = iso(t.u + .55, t.v + .55, 9); line(x, y, x, y - 26, '#2E333A', 2); P([[x, y - 26], [x + 16, y - 21], [x, y - 16]], col); return; }
  spots.forEach(([a, b], k) => { const h = 16 * ease(gr); isoBox(t.u + a, t.v + b, .34, .34, h, '#F5F6F7', 9); isoRoof(t.u + a, t.v + b, .34, .34, h, 10, col, 9); const w = iso(t.u + a + .17, t.v + b + .34, 9 + h * .55); box(w[0] - 3, w[1] - 3, 6, 6, 1, night > .35 ? '#FFD98A' : '#9FB7CF'); if (k === 0 && !SV.set.calm) { const [sx, sy] = iso(t.u + a + .1, t.v + b + .17, 9 + h + 10); for (let j = 0; j < 3; j++) { const q = (CT.t * .5 + j / 3 + t.seed) % 1; g.fillStyle = `rgba(255,255,255,${.6 * (1 - q)})`; g.beginPath(); g.arc(sx + q * 8, sy - q * 22, 2.5 + q * 4, 0, 7); g.fill(); } } });
}
function drawCityHero(p) {
  const T = CT, hop = Math.sin(p.hop * Math.PI) * 26; g.fillStyle = 'rgba(21,23,27,.18)'; g.beginPath(); g.ellipse(p.ox, p.oy + 4, 16, 7, 0, 0, 7); g.fill();
  if (p === cP() && !SV.set.calm) { g.strokeStyle = PC[p.slot]; g.lineWidth = 3; g.beginPath(); g.ellipse(p.ox, p.oy + 4, 24 + Math.sin(T.t * 6) * 2, 11, 0, 0, 7); g.stroke(); }
  drawHeroP(p, p.ox, p.oy - 26 - hop, .62, 0, T.t + p.i); playerMark(p.slot, p.ox + 16, p.oy - 60 - hop, 5);
}
function cityHud() {
  const T = CT, pos = [[16, 16], [W - 276, 16], [16, H - 92], [W - 276, H - 92]];
  T.pl.forEach((p, i) => { const [x, y] = pos[i], me = p === cP(); box(x, y, 260, 76, 20, me ? '#fff' : 'rgba(245,246,247,.92)', me ? PC[p.slot] : null, 3); drawHeroP(p, x + 38, y + 38, .62, 0, T.t + i);
    if (p.bot) txt(pname(p), x + 72, y + 22, 14, C.ink2, 'left', FT, 600); else drawNick(p, x + 72, y + 22, 14);
    IT.coin(x + 84, y + 50, .6); txt(p.coins, x + 98, y + 51, 20, C.ink, 'left', FD); const lots = T.tiles.filter(t => t.owner === p.i); txt(lots.length + tr(' уч.', ' lots'), x + 150, y + 51, 13, C.soft, 'left', FT, 600); txt('≈' + worth(p), x + 250, y + 22, 12, C.soft, 'right', FT, 600); });
  box(W / 2 - 130, 14, 260, 40, 20, T.turn >= T.max ? C.hot : C.ink); txt(tr('Город · круг ', 'City · round ') + Math.min(T.turn, T.max) + ' / ' + T.max, W / 2, 34, 15, '#fff', 'center', FD);
  if (T.pot) { box(W / 2 - 70, 60, 140, 28, 14, '#fff'); txt(tr('Ярмарка: ', 'Fair pot: ') + T.pot, W / 2, 74, 12, C.ink2, 'center', FT, 600); }
}
function cityPanels() {
  const T = CT, p = cP(), cx = W / 2;
  if (T.msg && T.msg.t < 5) { const a = Math.min(1, T.msg.t * 4, (5 - T.msg.t) * 3); g.globalAlpha = a; box(cx - 340, H - 150, 680, 56, 28, C.ink); drawHero(10, cx - 306, H - 120, .5, 1, T.t); wrapText(T.msg.s, cx - 272, H - 124, 580, 15, '#fff', 19); g.globalAlpha = 1; }
  if (T.st === 'intro') { panel(cx - 320, 230, 640, 220); txt(tr('Город', 'The City'), cx, 290, 44, C.ink, 'center', FD); wrapText(tr('Покупай участки с мини-играми и строй дома. Гость платит аренду или бросает вызов в твоей игре. Богаче всех через ', 'Buy lots with mini-games and build houses. Guests pay rent or challenge you in your game. Richest after ') + T.max + tr(' кругов — победитель.', ' rounds wins.'), cx, 350, 540, 16, C.ink2, 24, 'center'); return; }
  if (!p && T.st !== 'end') return;
  if (T.st === 'turn') { const a = ease(Math.min(1, T.t * 3)); box(cx - 200, 300 - (1 - a) * 30, 400, 90, 26, PC[p.slot]); txt(tr('Ходит ', '') + pname(p) + tr('', '’s turn'), cx, 345 - (1 - a) * 30, 28, '#fff', 'center', FD); }
  if (T.st === 'roll' || T.st === 'rolled') { const rl = T.st === 'roll'; [0, 1].forEach(i => { const v = rl ? 1 + Math.floor(T.t * 13 + i * 3) % 6 : T.r[i]; drawDie3D(cx - 55 + i * 110, 250 + (rl && !SV.set.calm ? Math.sin(T.t * 18 + i) * 6 : 0), 80, v, rl && !SV.set.calm ? T.t * 8 + i : 0, PC[p.slot]); });
    if (rl) { const s = p.bot ? tr('Бот бросает…', 'Bot is rolling…') : tr('Действие — бросить два кубика', 'Action — roll two dice'); box(cx - 170, 316, 340, 32, 16, '#fff'); txt(s, cx, 332, 14, C.ink2, 'center', FT, 600); } else txt('= ' + T.steps + (T.dbl ? tr('  дубль!', '  doubles!') : ''), cx, 330, 24, PC[p.slot], 'center', FD); }
  if (T.st === 'choice' && T.opts) { const n = T.opts.length, cw = n > 2 ? 200 : 260, w = n * cw + (n - 1) * 14, x0 = cx - w / 2, y = 470; T.hit = [];
    const tl = T.tiles[p.pos]; panel(x0 - 20, y - 70, w + 40, 230); txt(tl.t === 'lot' ? tr(tl.gm.name[0], tl.gm.name[1]) + ' · ' + tr(DIST[tl.d].n[0], DIST[tl.d].n[1]) : tr(SPEC[tl.t].n[0], SPEC[tl.t].n[1]), cx, y - 40, 18, C.ink, 'center', FD);
    if (tl.t === 'lot') txt(tr('аренда ', 'rent ') + rentOf(tl) + (tl.owner >= 0 ? tr(' · хозяин ', ' · owner ') + pname(T.pl[tl.owner]) : '') + tr(' · дома: ', ' · houses: ') + tl.lvl, cx, y - 16, 12, C.soft, 'center', FT, 600);
    T.opts.forEach((o, i) => { const x = x0 + i * (cw + 14), sel = i === T.sel; T.hit.push({ x, y, w: cw, h: 140, i }); box(x, y, cw, 140, 20, sel ? PC[p.slot] : '#ECEEF0'); txt(o.n[0], x + cw / 2, y + 40, 17, sel ? '#fff' : C.ink, 'center', FD); if (o.n[1]) wrapText(o.n[1], x + cw / 2, y + 74, cw - 24, 12, sel ? '#fff' : C.soft, 16, 'center'); }); }
  else T.hit = null;
  if (T.st === 'taxi') { T.hit = []; for (let i = 0; i < 8; i++) { const t = T.tiles[(p.pos + i + 1) % 32], [x, y] = iso(t.u + .5, t.v + .5, 40); const sx = (x - T.cam.x) * T.cam.z + 640, sy = (y - T.cam.y + 20) * T.cam.z + 360; circ(sx, sy, i === T.sel ? 20 : 13, i === T.sel ? PC[p.slot] : '#fff', PC[p.slot], 3); txt(i + 1, sx, sy + 1, 12, i === T.sel ? '#fff' : C.ink, 'center', FD); T.hit.push({ x: sx - 20, y: sy - 20, w: 40, h: 40, i }); }
    const t = T.tiles[(p.pos + T.sel + 1) % 32]; box(cx - 220, 600, 440, 44, 22, '#fff'); txt(tr('Такси → ', 'Taxi → ') + (t.t === 'lot' ? tr(t.gm.name[0], t.gm.name[1]) : tr(SPEC[t.t].n[0], SPEC[t.t].n[1])), cx, 622, 15, C.ink, 'center', FD); }
  if (T.st === 'end') { g.fillStyle = 'rgba(21,23,27,.4)'; g.fillRect(0, 0, W, H); panel(cx - 380, 110, 760, 500); const w = T.ord[0];
    txt(tr('Самый богатый в городе', 'Richest in the city'), cx, 160, 18, C.soft, 'center', FT, 600); txt(pname(w), cx, 204, 40, PC[w.slot], 'center', FD);
    T.ord.forEach((q, i) => { const pl = [0, -1, 1, 2][i], x = cx + pl * 170, hh = [150, 110, 80, 50][i]; box(x - 70, 560 - hh, 140, hh, 14, i === 0 ? C.hot : '#ECEEF0'); txt(i + 1, x, 560 - hh + 30, 30, i === 0 ? '#fff' : C.soft, 'center', FD); drawHeroP(q, x, 560 - hh - 40, 1.2, i === 0 ? 1 : i === T.ord.length - 1 ? -1 : 0, T.t); txt('≈' + worth(q), x, 560 - hh + 64, 14, i === 0 ? '#fff' : C.ink2, 'center', FT, 600); });
    (T.awards || []).forEach((x, i) => { const bx = cx - 360 + i * 182; box(bx, 236, 172, 46, 14, '#F5F6F7'); txt(tr(x.a[1][0], x.a[1][1]) + ' +10', bx + 86, 252, 12, C.ink, 'center', FD); txt(x.w.map(pname).join(', '), bx + 86, 270, 11, C.soft, 'center', FT, 600); });
    if (!SV.set.calm && T.t < 3 && Math.random() < .5) burst(W / 2 + (Math.random() - .5) * 600, 120, pick(PC), 3, 200);
    if (T.t > 2) txt(tr('Действие — в меню · P — фото', 'Action — menu · P — photo'), cx, 590, 14, C.soft, 'center', FT, 500); }
}
// сцена «Город» в общем цикле
const _goMenu15 = APP.goMenu; APP.goMenu = function () { CT = null; return _goMenu15(); };
addEventListener('keydown', e => { if (e.code === 'KeyP' && APP.scene === 'city' && CT && CT.st === 'end') savePhoto(); });
A('ct1', ['Первый участок', 'First lot'], ['Купить участок в Городе', 'Buy a lot in the City'], () => C_('cityLots') >= 1);
A('ct2', ['Застройщик', 'Developer'], ['Построить 10 домов в Городе', 'Build 10 houses in the City'], () => C_('cityHouses') >= 10);
A('ct3', ['Мэр', 'Mayor'], ['Выиграть партию в Городе', 'Win a City game'], () => C_('cityWins') >= 1);
A('ct4', ['Смельчак', 'Daredevil'], ['Выиграть 3 вызова в Городе', 'Win 3 City challenges'], () => C_('cityChal') >= 3);
