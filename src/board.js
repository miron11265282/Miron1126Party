// Режим «Вечеринка»: доска, кубик, звёзды, магазин, предметы, дуэли, финал
'use strict';
const BOARDS = [
  { id: 'workshop', n: ['Мастерская', 'Workshop'], world: 'phone', deco: ['screw', 'phone', 'chip', 'battery', 'solder'], shape: t => { const a = t * 6.283; const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), .45), Math.sign(s) * Math.pow(Math.abs(s), .45)]; } },
  { id: 'kitchen', n: ['Кухня', 'Kitchen'], world: 'cook', deco: ['tomato', 'egg', 'pancake', 'pot', 'carrot'], shape: t => { const a = t * 6.283, r = 1 + .12 * Math.sin(a * 3); return [Math.cos(a) * r * .9, Math.sin(a) * r * .95]; } },
  { id: 'archive', n: ['Архив', 'Archive'], world: 'signal', deco: ['folder', 'file', 'lock', 'eye', 'print'], shape: t => { const a = t * 6.283, r = 1 / (Math.abs(Math.cos(a * 1.5)) * .25 + .8); return [Math.cos(a) * r * .95, Math.sin(a) * r * .95]; } },
  { id: 'hub', n: ['Hub', 'Hub'], world: 'hub', deco: ['note', 'star', 'heart', 'ball', 'coin'], shape: t => { const a = t * 6.283; return [Math.cos(a), Math.sin(a) * .85 + .15 * Math.sin(a * 4)]; } },
  { id: 'city', n: ['Город', 'City'], world: 'city', deco: ['car', 'box', 'leaf', 'tag', 'mail'], shape: t => { const a = t * 6.283, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c), Math.abs(s)); return [c / m * .95, s / m * .9 * (1 - .15 * (s > 0 && Math.abs(c) < .4))]; } },
  { id: 'studio', n: ['Студия', 'Studio'], world: 'studio', deco: ['gem', 'planet', 'cup', 'star', 'cable'], shape: t => { const a = t * 6.283; return [Math.sin(a) * .95, Math.sin(a * 2) * .55 + Math.cos(a) * .4]; } },
  { id: 'server', n: ['Сервер', 'Server room'], world: 'hub', col: '#0E9F9A', bg: '#DCE7E7', deco: ['chip', 'cable', 'packet', 'bug', 'wave'], shape: t => { const a = t * 6.283, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), .25), Math.sign(s) * Math.pow(Math.abs(s), .25) * .92]; } },
  { id: 'market', n: ['Ночной рынок', 'Night market'], world: 'city', col: '#C2399B', bg: '#E9E0E8', deco: ['tag', 'coin', 'cup', 'pepper', 'fish'], shape: t => { const a = t * 6.283; return [Math.cos(a) * .97, Math.sin(a) * .78 + .2 * Math.sin(a * 2)]; } },
  { id: 'space', n: ['Космос', 'Space'], world: 'studio', col: '#5B4FE0', bg: '#E0E1EF', deco: ['planet', 'ufo', 'star', 'gem', 'rock'], shape: t => { const a = t * 6.283, r = .9 + .1 * Math.cos(a * 5); return [Math.cos(a) * r, Math.sin(a) * r]; } },
  { id: 'junk', n: ['Свалка', 'Scrapyard'], world: 'phone', col: '#8C6A3F', bg: '#ECE5DA', deco: ['gear', 'screw', 'box', 'deadbat', 'bone'], shape: t => { const a = t * 6.283, r = .92 + .07 * Math.sin(a * 3) + .05 * Math.cos(a * 7); return [Math.cos(a) * r, Math.sin(a) * r]; } },
];
const ITEMS = [
  { id: 'dbl', n: ['Двойной кубик', 'Double die'], d: ['Бросаешь два кубика', 'Roll two dice'], cost: 10, icon: 'gem' },
  { id: 'tri', n: ['Тройной кубик', 'Triple die'], d: ['Бросаешь три кубика', 'Roll three dice'], cost: 18, icon: 'gem' },
  { id: 'lo', n: ['Кубик 1–3', 'Die 1–3'], d: ['Точный короткий ход', 'A short, precise move'], cost: 5, icon: 'box' },
  { id: 'hi', n: ['Кубик 4–6', 'Die 4–6'], d: ['Только большие числа', 'Only big numbers'], cost: 8, icon: 'box' },
  { id: 'mag', n: ['Магнит', 'Magnet'], d: ['Забирает 6 монет у лидера', 'Takes 6 coins from the leader'], cost: 10, icon: 'gear' },
  { id: 'tel', n: ['Телепорт', 'Teleport'], d: ['Переносит на 3 клетки до звезды', 'Puts you 3 spaces before the star'], cost: 25, icon: 'ufo' },
  { id: 'swap', n: ['Обмен', 'Swap'], d: ['Меняет тебя местами со случайным игроком', 'Swap places with a random player'], cost: 12, icon: 'car' },
  { id: 'shield', n: ['Щит', 'Shield'], d: ['Защищает от красной клетки и кражи', 'Blocks one red space or theft'], cost: 8, icon: 'lock' },
  { id: 'boot', n: ['Сапог', 'Boot'], d: ['+3 к следующему броску', '+3 to the next roll'], cost: 6, icon: 'shoe' },
  { id: 'bell', n: ['Колокольчик', 'Bell'], d: ['Награда за мини-игру ×2', 'Mini-game reward ×2'], cost: 9, icon: 'note' },
  { id: 'bag', n: ['Мешок', 'Coin bag'], d: ['Сразу +12 монет', '+12 coins right away'], cost: 0, icon: 'coin', noShop: 1 },
  { id: 'thief', n: ['Вор звезды', 'Star thief'], d: ['Крадёт звезду у лидера', 'Steals a star from the leader'], cost: 60, icon: 'star' },
  { id: 'trap', n: ['Ловушка', 'Trap'], d: ['Ставишь на свою клетку: кто встанет, отдаст тебе 5', 'Set it here: whoever lands pays you 5'], cost: 7, icon: 'bomb' },
  { id: 'glove', n: ['Перчатка', 'Glove'], d: ['Забираешь чужой предмет', 'Take someone’s item'], cost: 9, icon: 'key' },
  { id: 'portal', n: ['Портал', 'Portal'], d: ['Переносит на случайную клетку', 'Moves you to a random space'], cost: 6, icon: 'planet' },
  { id: 'rain', n: ['Дождь монет', 'Coin rain'], d: ['Всем +3, тебе +8', 'Everyone +3, you +8'], cost: 7, icon: 'drop' },
  { id: 'piggy', n: ['Копилка', 'Piggy bank'], d: ['+1 монета за каждый шаг в этот ход', '+1 coin for every step this turn'], cost: 6, icon: 'tag' },
  { id: 'coupon', n: ['Купон', 'Coupon'], d: ['Следующая звезда за полцены', 'Next star at half price'], cost: 8, icon: 'file' },
  { id: 'snail', n: ['Улитка', 'Snail'], d: ['Следующий игрок бросает только 1–3', 'The next player rolls only 1–3'], cost: 5, icon: 'leaf' },
  { id: 'compass', n: ['Компас', 'Compass'], d: ['Звезда переезжает на 6 клеток вперёд от тебя', 'The star moves 6 spaces ahead of you'], cost: 14, icon: 'eye' },
];
const HOST = { start: [['Добро пожаловать! Звезда стоит 20 монет. У кого больше звёзд, тот и победил.', 'Welcome! A star costs 20 coins. Most stars wins.']], finale: [['Последние пять ходов! Синие клетки теперь дают вдвое больше.', 'Final five turns! Blue spaces now pay double.']], star: [['Звезда переехала. Бегите!', 'The star has moved. Run!']] };
let PT = null; // состояние партии

function buildBoard(def) {
  const N = 34, nodes = [], cx = 640, cy = 400, sx = 520, sy = 245;
  srand(def.id.length * 977 + 13);
  for (let i = 0; i < N; i++) { const [x, y] = def.shape(i / N); nodes.push({ x: cx + x * sx, y: cy + y * sy, t: 'blue', next: [(i + 1) % N] }); }
  // короткий путь через середину
  const a = 3, b = 14, k = 4; const A = nodes[a], B = nodes[b], mid = { x: cx + (srnd() - .5) * 120, y: cy + (srnd() - .5) * 80 };
  const first = nodes.length;
  for (let i = 1; i <= k; i++) { const t = i / (k + 1), q = 1 - t; nodes.push({ x: q * q * A.x + 2 * q * t * mid.x + t * t * B.x, y: q * q * A.y + 2 * q * t * mid.y + t * t * B.y, t: 'blue', next: [nodes.length + 1], br: 1 }); }
  nodes[nodes.length - 1].next = [b]; A.next = [a + 1, first]; A.fork = 1;
  const types = ['red', 'red', 'red', 'red', 'red', 'event', 'event', 'event', 'event', 'item', 'item', 'item', 'shop', 'shop', 'duel', 'duel', 'duel', 'mini', 'bank', 'jack'];
  const free = nodes.map((n, i) => i).filter(i => i !== 0 && i !== a);
  for (const t of types) { const i = free.splice(Math.floor(srnd() * free.length), 1)[0]; nodes[i].t = t; }
  nodes[first + 2].t = 'event';
  return nodes;
}

function startParty(cfg) {
  const def = BOARDS[cfg.board], nodes = buildBoard(def);
  PT = { def, bi: cfg.board, nodes, turn: 1, max: cfg.turns, cur: 0, st: 'intro', t: 0, msg: null, used: new Set(), log: [], cost: cfg.cost || 20, bank: 0, traps: {}, teams: !!cfg.teams && cfg.pl.length === 4, story: cfg.story, cam: { x: 640, y: 400, z: 1 },
    pl: cfg.pl.map((q, i) => ({ i, slot: q.slot, hero: q.hero, bot: q.bot, nick: q.nick, team: q.slot < 2 ? 0 : 1, node: 0, coins: 10, stars: 0, items: [], wins: 0, earned: 0, reds: 0, steps: 0, used: 0, events: 0, stolen: 0, lost: 0, land: 'blue', boost: 0, bell: 0, shield: 0, ox: 0, oy: 0 })) };
  moveStar(true); say([HOST.start[0][0].replace('20', PT.cost), HOST.start[0][1].replace('20', PT.cost)]); APP.scene = 'party'; savePartyNow();
  soloInput = PT.pl.filter(p => !p.bot).length === 1 && !PT.pl[0].bot;
}
function say(l, who) { PT.msg = { s: tr(l[0], l[1]), t: 0, who }; }
function moveStar(first) {
  const nodes = PT.nodes, ok = nodes.map((n, i) => i).filter(i => nodes[i].t === 'blue' && !nodes[i].br && i !== PT.star && i > (first ? 5 : 0) && !PT.pl.some(p => p.node === i));
  if (PT.star != null && nodes[PT.star].t === 'star') nodes[PT.star].t = 'blue';
  PT.star = typeof first === 'number' ? first : pick(ok); nodes[PT.star].t = 'star'; delete PT.traps[PT.star];
}
const curP = () => PT.pl[PT.cur];
const finale = () => PT.max - PT.turn < 5;

function partyUpdate(dt) {
  const P = PT; P.t += dt; if (P.msg) P.msg.t += dt; fxUpdate(dt);
  const p = curP(), bots = [null, null, null, null];
  if (p && p.bot) { const w = partyBot(p); bots[p.slot] = P.bt ? {} : w; P.bt = !P.bt && (w.l || w.r || w.a); } for (const q of P.pl) if (q.bot && q !== p) bots[q.slot] = {};
  readInputs(bots);
  const k = p ? IN[p.slot] : IN[0]; const click = MOUSE.click;
  const A = k.aP || (click && !(p && p.bot) && P.st !== 'roll') || (!p && P.pl.some(q => !q.bot && IN[q.slot].aP));
  partyTips(p);
  switch (P.st) {
    case 'intro': if (P.t > 2.2 || (P.t > .5 && P.pl.some(q => !q.bot && IN[q.slot].aP))) go('turn'); break;
    case 'turn': if (P.t > .9) { if (p.items.length) { P.sel = 0; go('itemMenu'); } else go('roll'); } break;
    case 'itemMenu': {
      const n = p.items.length + 1; if (k.lP) { P.sel = (P.sel + n - 1) % n; SFX.tick(); } if (k.rP) { P.sel = (P.sel + 1) % n; SFX.tick(); }
      if (A) { if (P.sel === 0) go('roll'); else useItem(p, P.sel - 1); }
      break; }
    case 'roll': if (!p.bot && MOUSE.down && P.t > .25) { if (!P.drag) P.drag = { x: MOUSE.x, y: MOUSE.y }; P.drag.mx = MOUSE.x; P.drag.my = MOUSE.y; }
      if (P.t > .25 && (A || (P.drag && !MOUSE.down))) { if (P.drag) { if (!p.bot) cnt('mouseRolls'); } P.drag = null; const it = P.dice || 'n'; P.rolls = []; const nd = it === 'dbl' ? 2 : it === 'tri' ? 3 : 1, slow = p.slow && it === 'n'; p.slow = 0; for (let i = 0; i < nd; i++) P.rolls.push(it === 'lo' || slow ? ri(1, 3) : it === 'hi' ? ri(4, 6) : ri(1, 6)); P.steps = P.rolls.reduce((a, b) => a + b, 0) + p.boost; p.boost = 0; P.dice = null; SFX.dice(); go('rolled'); } else if (P.t % .08 < dt) SFX.dice(); break;
    case 'rolled': if (P.t > .9) go('move'); break;
    case 'move': if (P.t > .2) { P.t = 0; stepMove(p); } break;
    case 'fork': { if (k.lP || k.rP) { P.fsel ^= 1; SFX.tick(); } if (A) { p.forkTo = P.nodes[p.node].next[P.fsel]; go('move'); } break; }
    case 'buyStar': { if (k.lP || k.rP) { P.bsel ^= 1; SFX.tick(); } if (A) { const sc = starCost(p); if (P.bsel === 0 && p.coins >= sc) { p.coins -= sc; p.coupon = 0; p.stars++; p.bought = (p.bought || 0) + 1; if (!p.bot) cnt('starsBought'); SFX.star(); burst(P.nodes[p.node].x, P.nodes[p.node].y, '#F2700C', 40, 300); quip('star', p, 1) || say(HOST.star[0]); moveStar(); } go(P.steps > 0 ? 'move' : 'land'); } break; }
    case 'land': if (P.t > .35) { landOn(p); } break;
    case 'shop': { const n = P.offer.length + 1; if (k.lP) { P.sel = (P.sel + n - 1) % n; SFX.tick(); } if (k.rP) { P.sel = (P.sel + 1) % n; SFX.tick(); }
      if (A) { if (P.sel < P.offer.length) { const it = P.offer[P.sel]; if (p.coins >= price(it) && p.items.length < 3) { p.coins -= price(it); p.items.push(it.id); SFX.coin(); } else { SFX.bad(); break; } } nextTurn(); } break; }
    case 'duelPick': { const opp = P.pl.filter(q => q !== p); if (k.lP) { P.sel = (P.sel + opp.length - 1) % opp.length; SFX.tick(); } if (k.rP) { P.sel = (P.sel + 1) % opp.length; SFX.tick(); } if (A) startDuel(p, opp[P.sel]); break; }
    case 'wait': if (P.t > (P.wt || 1.3)) { const f = P.after; P.after = null; f ? f() : nextTurn(); } break;
    case 'bonus': if (P.t > 2.6 && (A || P.pl.every(q => q.bot) || P.t > 7)) { P.bi++; if (P.bi >= P.bonus.length) go('end'); else P.t = 0; } break;
    case 'end': if (P.t > 2 && (A || P.t > 12)) { MOUSE.click = false; go('stats'); } break;
    case 'vote': voteUpdate(P, dt); break;
    case 'stats': if (P.t > .6 && (A || P.t > 14)) { MOUSE.click = false; const st = P.story; APP.goMenu(); if (st != null) storyAfter(P); } break;
  }
  for (const q of P.pl) { const n = P.nodes[q.node]; const same = P.pl.filter(o => o.node === q.node), idx = same.indexOf(q); const tx = n.x + (same.length > 1 ? (idx - (same.length - 1) / 2) * 22 : 0), ty = n.y - (same.length > 1 ? idx % 2 * 8 : 0); q.ox = lerp(q.ox || tx, tx, .3); q.oy = lerp(q.oy || ty, ty, .3); }
}
function go(st) { PT.st = st; PT.t = 0; }
function partyBot(p) {
  const P = PT, lv = BOTSK[p.bot];
  if (P.t < .5 + Math.random() * .1) return {};
  switch (P.st) {
    case 'itemMenu': { if (P.sel === 0 && !P.botItem) { P.botItem = 1; const want = p.items.findIndex(id => (id === 'tel' && p.coins >= 20) || id === 'dbl' || id === 'tri' || id === 'mag' || id === 'bag' || (id === 'thief' && P.pl.some(q => q.stars > 0 && q !== p)) || id === 'boot' || id === 'bell' || id === 'rain' || id === 'piggy' || id === 'snail' || id === 'trap' || (id === 'coupon' && p.coins >= P.cost / 2) || (id === 'glove' && P.pl.some(q => q !== p && q.items.length)) || (id === 'compass' && p.coins >= P.cost)); if (want >= 0 && Math.random() < lv + .1) { P.botTarget = want + 1; } else P.botTarget = 0; }
      if (P.sel !== P.botTarget) return { r: 1 }; P.botItem = 0; return { a: 1 }; }
    case 'roll': return P.t > .7 + Math.random() * .6 ? { a: 1 } : {};
    case 'fork': { const want = forkBest(p); if (P.fsel !== want) return { r: 1 }; return { a: 1 }; }
    case 'buyStar': { const ok = p.coins >= starCost(p); if (ok ? P.bsel !== 0 : P.bsel !== 1) return { l: 1 }; return { a: 1 }; }
    case 'shop': { if (P.botPick == null) { const aff = P.offer.map((it, i) => [it, i]).filter(([it]) => price(it) <= p.coins - (p.coins > P.cost + 10 ? P.cost : 0) && p.items.length < 3); P.botPick = aff.length && Math.random() < .8 ? aff[Math.floor(Math.random() * aff.length)][1] : P.offer.length; }
      if (P.sel !== P.botPick) return { r: 1 }; P.botPick = null; return { a: 1 }; }
    case 'duelPick': { const opp = P.pl.filter(q => q !== p); const best = opp.reduce((a, b, i) => b.coins > opp[a].coins ? i : a, 0); if (P.sel !== best) return { r: 1 }; return { a: 1 }; }
  }
  return {};
}
function forkBest(p) { const P = PT, n = P.nodes[p.node]; const dist = s => { let c = 0, i = s; while (i !== P.star && c < 60) { i = P.nodes[i].next[0]; c++; } return c; }; return dist(n.next[0]) <= dist(n.next[1]) ? 0 : 1; }
function useItem(p, idx) {
  const P = PT, id = p.items.splice(idx, 1)[0], it = ITEMS.find(x => x.id === id); p.used++; SFX.pop(); floatText(tr(it.n[0], it.n[1]), p.ox, p.oy - 50, PC[p.slot]);
  if (['dbl', 'tri', 'lo', 'hi'].includes(id)) { P.dice = id; go('roll'); return; }
  if (id === 'boot') p.boost += 3;
  if (id === 'bell') p.bell = 1;
  if (id === 'shield') p.shield = 1;
  if (id === 'bag') { p.coins += 12; SFX.coin(); }
  if (id === 'mag') { const l = P.pl.filter(q => q !== p).sort((a, b) => b.coins - a.coins)[0]; if (l.shield) { l.shield = 0; } else { const v = Math.min(6, l.coins); l.coins -= v; p.coins += v; } }
  if (id === 'tel') { let i = P.star; const prev = P.nodes.map((n, j) => j); for (let s = 0; s < 3; s++) { const j = P.nodes.findIndex(n => n.next.includes(i) && !n.br); if (j >= 0) i = j; } p.node = i; }
  if (id === 'swap') { const o = pick(P.pl.filter(q => q !== p)); [p.node, o.node] = [o.node, p.node]; }
  if (id === 'thief') { const l = P.pl.filter(q => q !== p && q.stars > 0).sort((a, b) => b.stars - a.stars)[0]; if (l && !l.shield) { l.stars--; p.stars++; SFX.star(); } else if (l) l.shield = 0; }
  if (id === 'trap') { if (p.node !== P.star) P.traps[p.node] = p.i; }
  if (id === 'glove') { const o = pick(P.pl.filter(q => q !== p && q.items.length)); if (o && !o.shield && p.items.length < 3) { p.items.push(o.items.splice(ri(0, o.items.length - 1), 1)[0]); } else if (o) o.shield = 0; }
  if (id === 'portal') { p.node = pick(P.nodes.map((n, j) => j).filter(j => !P.nodes[j].br && j !== P.star)); }
  if (id === 'rain') { P.pl.forEach(q => q.coins += 3); p.coins += 5; p.earned += 8; SFX.coin(); }
  if (id === 'piggy') p.piggy = 1;
  if (id === 'coupon') p.coupon = 1;
  if (id === 'snail') { const o = P.pl[(P.cur + 1) % P.pl.length]; if (o !== p) o.slow = 1; }
  if (id === 'compass') { let j = p.node; for (let s = 0; s < 6; s++) j = P.nodes[j].next[0]; for (let s = 0; s < 12 && (P.nodes[j].t !== 'blue' || P.nodes[j].br); s++) j = P.nodes[j].next[0]; if (P.nodes[j].t === 'blue') moveStar(j); }
  quip('item', p);
  P.sel = 0; if (!p.items.length) go('roll');
}
function stepMove(p) {
  const P = PT, n = P.nodes[p.node];
  if (P.steps <= 0) { go('land'); return; }
  if (n.next.length > 1 && p.forkTo == null) { P.fsel = 0; go('fork'); return; }
  p.node = p.forkTo != null ? p.forkTo : n.next[0]; p.forkTo = null; P.steps--; p.steps++; SFX.move(); if (p.piggy) { p.coins++; p.earned++; }
  if (p.node === P.star) { P.bsel = p.coins >= 20 ? 0 : 1; go('buyStar'); }
}
function landOn(p) {
  const P = PT, n = P.nodes[p.node], x = n.x, y = n.y; p.land = n.t === 'red' ? 'red' : 'blue'; p.piggy = 0;
  const wait = (ms, f) => { P.wt = ms; P.after = f; go('wait'); };
  const tr0 = P.traps[p.node]; if (tr0 != null && tr0 !== p.i) { const o = P.pl[tr0], v = Math.min(5, p.coins); delete P.traps[p.node]; if (p.shield) { p.shield = 0; floatText(tr('Щит!', 'Shield!'), x, y - 60, '#17A673'); } else { p.coins -= v; o.coins += v; o.stolen += v; p.lost += v; floatText(tr('Ловушка −', 'Trap −') + v, x, y - 60, '#E5484D'); SFX.bad(); say([`${pname(p)} попадает в ловушку ${pname(o)}!`, `${pname(p)} falls into ${pname(o)}’s trap!`]); if (!o.bot) cnt('trapHits'); } }
  switch (n.t) {
    case 'blue': case 'star': { const v = finale() ? 6 : 3; p.coins += v; p.earned += v; SFX.coin(); floatText('+' + v, x, y - 40, '#2D6CDF'); quip('blue', p); wait(.9); break; }
    case 'red': { if (p.shield) { p.shield = 0; floatText(tr('Щит!', 'Shield!'), x, y - 40, '#17A673'); } else { const v = Math.min(p.coins, finale() ? 6 : 3); p.coins -= v; p.lost += v; P.bank += v; floatText('−' + v + tr(' в банк', ' to bank'), x, y - 40, '#E5484D'); SFX.bad(); quip('red', p); } p.reds++; wait(.9); break; }
    case 'item': { if (p.items.length < 3) { const it = pick(ITEMS.filter(i => i.id !== 'thief')); p.items.push(it.id); say([`${pname(p)} получает: ${it.n[0]}.`, `${pname(p)} gets: ${it.n[1]}.`]); SFX.ok(); } else { p.coins += 5; floatText('+5', x, y - 40, '#2D6CDF'); } wait(1.4); break; }
    case 'event': p.events++; doEvent(p); wait(2.2); break;
    case 'shop': P.offer = shuffle(ITEMS.filter(i => !i.noShop)).slice(0, 3); P.sel = 0; P.botPick = null; go('shop'); break;
    case 'duel': if (p.coins < 1 && P.pl.every(q => q === p || q.coins < 1)) { wait(.6); break; } P.sel = 0; go('duelPick'); break;
    case 'mini': { p.coins += 5; say(['Бонусная клетка: +5 монет.', 'Bonus space: +5 coins.']); wait(1.2); break; }
    case 'bank': { const v = P.bank; if (v > 0) { p.coins += v; p.earned += v; P.bank = 0; SFX.star(); burst(x, y, '#0E9F9A', 30, 260); say([`${pname(p)} срывает банк: +${v}!`, `${pname(p)} breaks the bank: +${v}!`]); if (!p.bot) cnt('bankBreak'); } else { p.coins += 2; say(['Банк пуст. Утешительные 2 монеты.', 'The bank is empty. 2 coins for comfort.']); } wait(1.6); break; }
    case 'jack': { const r = Math.random(); if (r < .25) { p.stars++; say([`ДЖЕКПОТ! ${pname(p)} получает звезду!`, `JACKPOT! ${pname(p)} wins a star!`]); SFX.star(); if (!p.bot) cnt('jackpot'); } else if (r < .75) { p.coins += 15; p.earned += 15; say(['Джекпот: +15 монет.', 'Jackpot: +15 coins.']); SFX.coin(); } else say(['Джекпот пустой. В другой раз!', 'The jackpot is empty. Next time!']); burst(x, y, '#F2B705', 40, 300); n.t = 'blue'; const fr = P.nodes.map((m, j) => j).filter(j => P.nodes[j].t === 'blue' && !P.nodes[j].br && j !== p.node); P.nodes[pick(fr)].t = 'jack'; wait(2); break; }
    default: wait(.5);
  }
}
const EVENTS = [
  [p => { PT.pl.forEach(q => q.coins += 5); }, ['Праздник в мастерской: всем +5 монет.', 'Workshop party: +5 coins for everyone.']],
  [p => { p.coins += 10; p.earned += 10; }, ['Клиент оставил чаевые: +10.', 'A customer tipped you: +10.']],
  [p => { p.coins = Math.max(0, p.coins - 8); }, ['Сгорела плата. Минус 8 монет.', 'A board burnt out. Minus 8 coins.']],
  [p => { moveStar(); }, ['Звезда переехала!', 'The star moved!']],
  [p => { const o = pick(PT.pl.filter(q => q !== p)); const t = p.coins; p.coins = o.coins; o.coins = t; }, ['Кошельки перепутались: монеты меняются местами.', 'Wallets mixed up: coins swap.']],
  [p => { PT.bank += 10; }, ['Город платит налог: в банк +10.', 'The city pays tax: +10 to the bank.']],
  [p => { const v = Math.floor(PT.bank / 2); p.coins += v; PT.bank -= v; }, ['Нашёл ключ от банка: половина банка твоя.', 'Found the bank key: half the bank is yours.']],
  [p => { const pool = PT.pl.reduce((a, q) => a + q.coins, 0); const each = Math.floor(pool / PT.pl.length); PT.pl.forEach(q => q.coins = each); }, ['Налоговая! Монеты делятся поровну.', 'Tax office! Coins are split evenly.']],
  [p => { for (let i = 0; i < 3; i++) { const j = PT.nodes.findIndex(n => n.next.includes(p.node) && !n.br); if (j >= 0) p.node = j; } }, ['Сквозняк уносит на 3 клетки назад.', 'A draught blows you 3 spaces back.']],
  [p => { if (p.items.length < 3) p.items.push(pick(['dbl', 'boot', 'shield', 'mag'])); }, ['Находка под столом: предмет!', 'Found under the desk: an item!']],
];
function doEvent(p) { const e = pick(EVENTS); e[0](p); say(e[1]); SFX.pop(); }
function nextTurn() {
  const P = PT; P.cur++; MOUSE.click = false;
  if (P.cur >= P.pl.length) { P.cur = -1; beginPartyMini(); return; }
  go('turn');
}
function pickGame(n) {
  const ok = g => !g.boss && inSeason(g) && !SV.off[g.id] && (n > 2 || !g.noDuel); let pool = GAMES.filter(g => ok(g) && !PT.used.has(g.id)); if (!pool.length) { PT.used.clear(); pool = GAMES.filter(ok); }
  const fav = pool.filter(g => SV.fav && SV.fav[g.id]); const gm = fav.length && Math.random() < .3 ? pick(fav) : pick(pool.length ? pool : GAMES.filter(g => !g.boss)); PT.used.add(gm.id); return gm;
}
function startPartyMini(gm, plan) {
  const P = PT; plan = plan || {}; const blue = P.pl.filter(p => p.land === 'blue').length;
  const teams = !plan.coop && !plan.boss && (P.teams || !!plan.vs1 || (P.pl.length === 4 && blue === 2));
  gm = gm || pickGame(P.pl.length); APP.scene = 'mini';
  startMini(gm, P.pl.map(p => ({ slot: p.slot, hero: p.hero, bot: p.bot, nick: p.nick, team: P.teams ? p.team : plan.vs1 ? (p === plan.solo ? 0 : 1) : p.land === 'blue' ? 0 : 1 })), { teams, vs1: !!plan.vs1 && !P.teams, coop: plan.coop, onEnd: (res, S) => {
    APP.scene = 'party';
    const give = (p, v) => { if (p.bell && v > 0) { v *= 2; p.bell = 0; } p.coins = Math.max(0, p.coins + v); if (v > 0) p.earned += v; if (v) floatText((v > 0 ? '+' : '−') + Math.abs(v), p.ox, p.oy - 40, v > 0 ? PC[p.slot] : '#E5484D'); };
    if (plan.boss) { const top = Math.max(...S.pl.map(q => q.sc)); S.pl.forEach(q => { const p = P.pl[q.i]; if (S.bossDead) { give(p, 5 + (q.sc === top && top > 0 ? 5 : 0)); if (q.sc === top) p.wins++; } else give(p, -3); }); say(S.bossDead ? ['Босс повержен! Всем +5, лучшему стрелку ещё +5.', 'Boss defeated! +5 for all, +5 more for the top shooter.'] : ['Босс устоял и забрал по 3 монеты.', 'The boss held on and took 3 coins from each.']); if (S.bossDead && S.pl.some(q => !q.bot)) cnt('bosses'); }
    else if (plan.coop) { res.forEach(r => give(P.pl[r.i], S.coopOk ? 6 : 0)); say(S.coopOk ? ['Кооп удался: всем по 6 монет!', 'Co-op success: 6 coins each!'] : ['Кооп не удался. В другой раз!', 'Co-op failed. Next time!']); if (S.coopOk && S.pl.some(q => !q.bot)) cnt('coopWins'); }
    else res.forEach(r => { const p = P.pl[r.i]; const v = plan.vs1 && !P.teams ? (r.place === 1 ? (p === plan.solo ? 15 : 5) : 0) : teams ? (r.place === 1 ? 10 : 0) : [0, 10, 5, 2, 0][r.place] || 0; give(p, v); if (r.place === 1) p.wins++; });
    P.turn++; if (P.turn > P.max) { startBonus(); return; }
    if (finale() && !P.fin) { P.fin = 1; say(HOST.finale[0]); } else if ((P.turn - 1) % 5 === 0) boardShift(); else if (!plan.boss && !plan.coop) quip('round');
    P.cur = 0; go('turn'); savePartyNow();
  } });
}
function startDuel(p, o) {
  const P = PT, gm = pickGame(2); APP.scene = 'mini';
  startMini(gm, [p, o].map(q => ({ slot: q.slot, hero: q.hero, bot: q.bot, nick: q.nick })), { onEnd: res => {
    APP.scene = 'party'; const w = res[0].place < res[1].place ? p : res[1].place < res[0].place ? o : null;
    if (w && !w.bot) cnt('duelWins'); if (w) { const l = w === p ? o : p; const v = Math.min(10, l.coins); l.coins -= v; w.coins += v; w.stolen += v; l.lost += v; say([`Дуэль: ${pname(w)} забирает ${v} монет.`, `Duel: ${pname(w)} takes ${v} coins.`]); } else say(['Дуэль вничью.', 'The duel is a draw.']);
    P.wt = 1.6; P.after = null; go('wait');
  } });
}
function startBonus() {
  const P = PT, kinds = [
    ['wins', ['Мастер мини-игр', 'Mini-game master'], ['больше всех побед', 'most wins']],
    ['earned', ['Богач', 'Moneybags'], ['больше всех заработал', 'earned the most']],
    ['reds', ['Невезунчик', 'Unlucky'], ['чаще всех на красных', 'most red spaces']],
    ['steps', ['Путешественник', 'Traveller'], ['прошёл больше всех', 'walked the most']],
    ['used', ['Изобретатель', 'Inventor'], ['использовал больше предметов', 'used the most items']],
    ['events', ['Любопытный', 'Curious'], ['чаще попадал на события', 'hit the most events']],
  ];
  P.bonus = shuffle(kinds).slice(0, 3).map(k => { const mx = Math.max(...P.pl.map(p => p[k[0]])); const w = P.pl.filter(p => p[k[0]] === mx && mx > 0); w.forEach(p => { p.stars++; p.bonusGot = 1; }); return { k, w }; });
  P.bi = 0; go('bonus'); SFX.star();
}
function partyFinish() {
  const P = PT, ts = t => P.pl.filter(q => q.team === t).reduce((a, q) => a + q.stars * 1000 + q.coins, 0), ord = [...P.pl].sort((a, b) => (P.teams ? ts(b.team) - ts(a.team) : 0) || b.stars - a.stars || b.coins - a.coins); clearPartySave();
  const human = P.pl.filter(p => !p.bot); SV.stats.parties++; if (human.includes(ord[0])) SV.stats.wins++;
  SV.coins += 10 + human.reduce((a, p) => a + Math.floor(p.coins / 4), 0); P.ord = ord; ACH.party(P); save(); return ord;
}

// ---------- рисование ----------
function partyDraw() {
  const P = PT, w = WORLDS[P.def.world], dkk = SV.set.dark;
  g.fillStyle = dkk ? '#1B1E23' : (P.def.bg || w.bg); g.fillRect(0, 0, W, H);
  // стол: сетка резательного коврика
  g.strokeStyle = dkk ? 'rgba(255,255,255,.04)' : 'rgba(21,23,27,.05)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 40) line(x, 0, x, H, g.strokeStyle, 1); for (let y = 0; y < H; y += 40) line(0, y, W, y, g.strokeStyle, 1);
  camUpdate(P); const cam = P.cam; g.save(); g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
  // декор в центре доски
  P.def.deco.forEach((k, i) => { g.globalAlpha = .1; IT[k](640 + (i - 2) * 92, 400 + (i % 2 ? 26 : -26), 1.8); g.globalAlpha = 1; });
  // дорожки
  for (const n of P.nodes) for (const j of n.next) { const m = P.nodes[j]; line(n.x, n.y, m.x, m.y, dkk ? '#3A4048' : C.line, 10); }
  for (const n of P.nodes) for (const j of n.next) { const m = P.nodes[j]; g.setLineDash([2, 12]); line(n.x, n.y, m.x, m.y, dkk ? '#555' : '#fff', 4); g.setLineDash([]); }
  // клетки
  const TC = { blue: '#2D6CDF', red: '#E5484D', event: '#8A4FE0', item: '#17A673', shop: '#FFC93C', duel: '#15171B', star: '#F2700C', mini: '#C2399B', bank: '#0E9F9A', jack: '#F2B705' };
  P.nodes.forEach((n, i) => {
    const r = n.t === 'star' ? 24 : 15; circ(n.x, n.y + 3, r, 'rgba(21,23,27,.15)'); circ(n.x, n.y, r, TC[n.t], '#fff', 3);
    const ic = Object.assign({ event: '?', item: '+', duel: '⚔', shop: '$', mini: '★', jack: '7' }, SV.set.cb ? { blue: '+', red: '−' } : {})[n.t]; if (ic) txt(ic, n.x, n.y + 1, 14, n.t === 'shop' || n.t === 'jack' ? C.ink : '#fff', 'center', FD);
    if (n.t === 'bank') { IT.coin(n.x, n.y, .42); const lb = tr('банк ', 'bank ') + P.bank; g.font = `700 12px ${FT}`; const bw = g.measureText(lb).width + 14; box(n.x - bw / 2, n.y + 18, bw, 20, 10, '#0E9F9A'); txt(lb, n.x, n.y + 28, 12, '#fff', 'center', FT, 700); }
    if (n.t === 'jack' && !SV.set.calm) { g.globalAlpha = .35 + .25 * Math.sin(P.t * 7); circ(n.x, n.y, 21, null, '#F2B705', 3); g.globalAlpha = 1; }
    if (P.traps[i] != null) { const o = P.pl[P.traps[i]]; circ(n.x + 14, n.y - 14, 10, '#fff', PC[o.slot], 2); IT.bomb(n.x + 14, n.y - 14, .32); }
    if (n.t === 'star') { starW(n.x, n.y, 13); if (!SV.set.calm) { g.globalAlpha = .3 + .2 * Math.sin(P.t * 4); circ(n.x, n.y, 30 + 4 * Math.sin(P.t * 4), null, '#F2700C', 3); g.globalAlpha = 1; } }
    if (n.fork && P.st === 'fork' && curP().node === i) { n.next.forEach((j, k) => { const m = P.nodes[j]; const sel = k === P.fsel; circ(m.x, m.y, 22, null, sel ? PC[curP().slot] : C.soft, sel ? 5 : 2); }); }
  });
  // фишки
  const ord = [...P.pl].sort((a, b) => a.oy - b.oy);
  for (const p of ord) { const me = p === curP(); if (me && !SV.set.calm) circ(p.ox, p.oy + 2, 26 + Math.sin(P.t * 6) * 3, null, PC[p.slot], 3); drawHeroP(p, p.ox, p.oy - 22, .7, 0, P.t + p.i); const cz = profOfP(p) && cosOf(profOfP(p)); drawToken(cz ? cz.token : 'circle', p.ox, p.oy + 6, PC[p.slot]); playerMark(p.slot, p.ox, p.oy + 6, 5); if (cz && cz.pet) drawPet(cz.pet, p.ox + 24, p.oy + 2, P.t + p.i); }
  for (const p of ord) { g.globalAlpha = .92; g.font = `600 12px ${FT}`; const nw = g.measureText(pname(p)).width + 14; box(p.ox - nw / 2, p.oy - 66, nw, 20, 10, '#fff'); g.globalAlpha = 1; txt(pname(p), p.ox, p.oy - 56, 12, PC[p.slot], 'center', FT, 600); }
  fxDraw(); g.restore();
  partyHud(); miniMap(P); partyPanels();
}
function partyHud() {
  const P = PT; const pos = [[16, 16], [W - 276, 16], [16, H - 92], [W - 276, H - 92]];
  P.pl.forEach((p, i) => { const [x, y] = pos[i], me = p === curP();
    box(x, y, 260, 76, 20, me ? '#fff' : 'rgba(245,246,247,.92)', me ? PC[p.slot] : null, 3); const pf = !p.bot && slotProfile(p.slot); if (pf) drawFrame(pf.frame, x + 3, y + 3, 254, 70, 17, NICK_COLS[pf.col]); drawHeroP(p, x + 38, y + 38, .62, 0, P.t + i); playerMark(p.slot, x + 16, y + 14, 6);
    if (p.bot) txt(pname(p), x + 72, y + 22, 14, C.ink2, 'left', FT, 600); else drawNick(p, x + 72, y + 22, 14);
    IT.star(x + 84, y + 50, .7); txt(p.stars, x + 100, y + 51, 20, C.ink, 'left', FD); IT.coin(x + 150, y + 50, .6); txt(p.coins, x + 164, y + 51, 20, C.ink, 'left', FD);
    p.items.forEach((id, k) => { const it = ITEMS.find(z => z.id === id); box(x + 212 - k * 0, y + 8 + k * 21, 38, 19, 9, '#ECEEF0'); IT[it.icon](x + 231, y + 17.5 + k * 21, .4); });
    if (pf && pf.cos && pf.cos.stickers) pf.cos.stickers.forEach((sk, k) => { if (IT[sk]) IT[sk](x + 248 - k * 16, i < 2 ? y + 70 : y + 6, .32); });
    if (pf && pf.title) txt('«' + pf.title + '»', x + 130, i < 2 ? y + 90 : y - 10, 12, C.ink2, 'center', FT, 600);
    g.font = `600 ${SV.set.big ? 17 : 14}px ${FT}`; const nw = g.measureText(pname(p)).width + (pf && pf.badge >= 0 ? (SV.set.big ? 21 : 18) : 0); txt(p.bot ? tr('бот', 'bot') + ' ' + p.bot : 'P' + (p.slot + 1), x + 78 + nw, y + 22, 11, p.bot ? C.soft : PC[p.slot], 'left', FT, 600);
  });
  // ход
  box(W / 2 - 120, 14, 240, 40, 20, finale() ? C.hot : C.ink); txt(tr('Ход ', 'Turn ') + Math.min(P.turn, P.max) + ' / ' + P.max, W / 2, 34, 16, '#fff', 'center', FD);
}
function panel(x, y, w, h) { box(x, y, w, h, 24, '#fff'); }
function partyPanels() {
  const P = PT, p = curP(), cx = W / 2;
  if (P.msg && P.msg.t < 4.5) { const a = Math.min(1, P.msg.t * 4, (4.5 - P.msg.t) * 3); g.globalAlpha = a; const bg = SV.set.big; box(cx - 330, 66, 660, bg ? 74 : 56, 28, C.ink); drawHero(10, cx - 296, bg ? 100 : 92, .5, 1, P.t); wrapText(P.msg.s, cx - 262, bg ? 90 : 94, 570, 16, '#fff', 20); g.globalAlpha = 1; }
  if (P.st === 'intro') { panel(cx - 300, 240, 600, 200); txt(tr(P.def.n[0], P.def.n[1]), cx, 300, 40, C.ink, 'center', FD); txt(P.max + tr(' ходов · звезда стоит ', ' turns · a star costs ') + P.cost + tr(' монет', ' coins') + (P.teams ? tr(' · 2 на 2', ' · 2 vs 2') : ''), cx, 352, 18, C.ink2, 'center', FT, 500); txt(tr('Нажми действие, чтобы начать', 'Press action to start'), cx, 396, 15, C.soft, 'center', FT, 500); }
  if (P.st === 'vote') drawVote(P);
  if (!p && !['bonus', 'end', 'stats'].includes(P.st)) return;
  const name = p ? pname(p) : '', sp = p ? toScr(p.ox, p.oy) : { x: 0, y: 0 };
  if (P.st === 'turn') { if (P.spoke !== P.turn * 10 + P.cur) { P.spoke = P.turn * 10 + P.cur; speak(tr('Ходит ', '') + name + tr('', '’s turn')); } const a = ease(Math.min(1, P.t * 3)); box(cx - 200, 300 - (1 - a) * 30, 400, 90, 26, PC[p.slot]); txt(tr('Ходит ', '') + name + tr('', '’s turn'), cx, 345 - (1 - a) * 30, 28, '#fff', 'center', FD); }
  if (P.st === 'itemMenu') { const opts = [{ n: [tr('Бросить кубик', 'Roll the die'), ''], icon: 'box' }, ...p.items.map(id => { const it = ITEMS.find(z => z.id === id); return { n: [tr(it.n[0], it.n[1]), tr(it.d[0], it.d[1])], icon: it.icon }; })];
    panel(cx - 360, 250, 720, 220); txt(name + tr(': бросить или взять предмет?', ': roll or use an item?'), cx, 286, 20, C.ink, 'center', FD);
    opts.forEach((o, i) => { const x = cx - (opts.length * 170) / 2 + i * 170 + 5, sel = i === P.sel; box(x, 316, 160, 130, 18, sel ? PC[p.slot] : '#ECEEF0'); IT[o.icon](x + 80, 356, 1.1); txt(o.n[0], x + 80, 396, 14, sel ? '#fff' : C.ink, 'center', FT, 600); if (o.n[1]) wrapText(o.n[1], x + 80, 418, 140, 11, sel ? '#fff' : C.soft, 14, 'center'); }); }
  if (P.st === 'roll' || P.st === 'rolled') { const rolling = P.st === 'roll'; const vals = rolling ? [1 + Math.floor(P.t * 14) % 6] : P.rolls; const dice = rolling && P.dice ? (P.dice === 'dbl' ? 2 : P.dice === 'tri' ? 3 : 1) : vals.length;
    for (let i = 0; i < dice; i++) { const v = rolling ? 1 + Math.floor(P.t * 14 + i * 2.3) % 6 : vals[i]; let dx = cx - (dice - 1) * 55 + i * 110, dy = sp.y - 130 < 90 ? sp.y + 130 : sp.y - 130; if (P.drag && rolling) { dx += (P.drag.mx - P.drag.x) * .5; dy += (P.drag.my - P.drag.y) * .5; } const bob = rolling && !SV.set.calm ? Math.sin(P.t * 20 + i) * 6 : 0;
      drawDie3D(dx, dy + bob, 84, v, rolling && !SV.set.calm ? P.t * (P.drag ? 14 : 8) + i : (P.st === 'rolled' ? Math.max(0, .5 - P.t) * 6 : 0), PC[p.slot]); }
    const hy = (sp.y - 130 < 90 ? sp.y + 130 : sp.y - 130) + 74; if (rolling) { const hint = p.bot ? tr('Бот бросает…', 'Bot is rolling…') : tr('Действие — бросить. Или потяни кубик мышью', 'Action to roll, or drag the die with the mouse'); g.font = `600 15px ${FT}`; const tw = g.measureText(hint).width; box(cx - tw / 2 - 16, hy - 16, tw + 32, 32, 16, '#fff'); txt(hint, cx, hy, 15, C.ink2, 'center', FT, 600); } else if (P.steps && dice > 1) txt('= ' + P.steps, cx, hy, 26, PC[p.slot], 'center', FD); }
  if (P.st === 'move' || P.st === 'fork') txt(P.steps, sp.x, sp.y - 78 * P.cam.z, 30, PC[p.slot], 'center', FD);
  if (P.st === 'fork') { panel(cx - 220, H - 160, 440, 64); txt(tr('Развилка: ← → выбрать, действие — идти', 'Fork: ← → choose, action to go'), cx, H - 128, 16, C.ink, 'center', FT, 600); }
  if (P.st === 'buyStar') { panel(cx - 260, 250, 520, 220); IT.star(cx, 300, 2); txt(tr('Купить звезду за ', 'Buy a star for ') + starCost(p) + '?', cx, 360, 22, C.ink, 'center', FD);
    [tr('Купить', 'Buy'), tr('Пропустить', 'Skip')].forEach((s, i) => { const sel = i === P.bsel, dis = i === 0 && p.coins < starCost(p); box(cx - 210 + i * 220, 395, 200, 50, 25, sel ? (dis ? C.line : PC[p.slot]) : '#ECEEF0'); txt(dis ? tr('Мало монет', 'Not enough') : s, cx - 110 + i * 220, 420, 16, sel ? '#fff' : C.ink, 'center', FT, 600); }); }
  if (P.st === 'shop') { panel(cx - 400, 220, 800, 280); txt(tr('Лавка Петровича', 'Petrovich’s shop') + ' · ' + p.coins + tr(' монет', ' coins'), cx, 258, 20, C.ink, 'center', FD);
    [...P.offer, null].forEach((it, i) => { const x = cx - 380 + i * 190, sel = i === P.sel; box(x, 286, 180, 190, 18, sel ? PC[p.slot] : '#ECEEF0'); if (!it) { txt(tr('Уйти', 'Leave'), x + 90, 380, 18, sel ? '#fff' : C.ink, 'center', FD); return; }
      IT[it.icon](x + 90, 326, 1.2); txt(tr(it.n[0], it.n[1]), x + 90, 372, 14, sel ? '#fff' : C.ink, 'center', FT, 600); wrapText(tr(it.d[0], it.d[1]), x + 90, 398, 160, 12, sel ? '#fff' : C.soft, 15, 'center'); txt(price(it) + ' ●', x + 90, 452, 18, sel ? '#fff' : (p.coins >= price(it) ? C.ink : '#E5484D'), 'center', FD); }); }
  if (P.st === 'duelPick') { const opp = P.pl.filter(q => q !== p); panel(cx - 300, 250, 600, 220); txt(tr('Дуэль! С кем?', 'Duel! Against whom?'), cx, 290, 24, C.ink, 'center', FD); txt(tr('Победитель заберёт до 10 монет', 'The winner takes up to 10 coins'), cx, 322, 15, C.soft, 'center', FT, 500);
    opp.forEach((o, i) => { const x = cx - (opp.length * 150) / 2 + i * 150 + 5, sel = i === P.sel; box(x, 345, 140, 105, 18, sel ? PC[o.slot] : '#ECEEF0'); drawHeroP(o, x + 70, 385, .7, 0, P.t); txt(o.coins + ' ●', x + 70, 432, 15, sel ? '#fff' : C.ink, 'center', FD); }); }
  if (P.st === 'bonus') { const b = P.bonus[P.bi]; panel(cx - 320, 210, 640, 300); txt(tr('Бонусные звёзды', 'Bonus stars') + ' ' + (P.bi + 1) + '/3', cx, 250, 16, C.soft, 'center', FT, 600); txt(tr(b.k[1][0], b.k[1][1]), cx, 296, 32, C.ink, 'center', FD); txt(tr(b.k[2][0], b.k[2][1]), cx, 336, 16, C.ink2, 'center', FT, 500);
    if (P.t > 1) b.w.forEach((p, i) => { const x = cx + (i - (b.w.length - 1) / 2) * 120; drawHeroP(p, x, 420, 1, 1, P.t); IT.star(x + 34, 380, .8); }); if (P.t > 1 && !b.w.length) txt(tr('Никто', 'Nobody'), cx, 420, 22, C.soft, 'center', FD); }
  if (P.st === 'end') { if (!P.ord) P.ord = partyFinish(); g.fillStyle = 'rgba(21,23,27,.4)'; g.fillRect(0, 0, W, H); panel(cx - 380, 120, 760, 480);
    const w = P.ord[0]; txt(P.teams ? tr('Победила команда', 'Winning team') : tr('Победитель', 'Winner'), cx, 170, 18, C.soft, 'center', FT, 600); txt(P.teams ? P.pl.filter(q => q.team === w.team).map(pname).join(' + ') : pname(w), cx, 214, P.teams ? 32 : 40, PC[w.slot], 'center', FD);
    const podium = [[1, 0, 140], [0, -1, 100], [2, 1, 70], [3, 2, 40]]; P.ord.forEach((p, i) => { const pl = [0, -1, 1, 2][i], x = cx + pl * 170, hh = [150, 110, 80, 50][i]; box(x - 70, 560 - hh, 140, hh, 14, i === 0 ? C.hot : '#ECEEF0'); txt(i + 1, x, 560 - hh + 30, 30, i === 0 ? '#fff' : C.soft, 'center', FD); drawHeroP(p, x, 560 - hh - 40, 1.2, i === 0 ? 1 : i === P.ord.length - 1 ? -1 : 0, P.t);
      txt(p.stars + '★  ' + p.coins + '●', x, 560 - hh + 64, 14, i === 0 ? '#fff' : C.ink2, 'center', FT, 600); });
    if (P.t > 2) txt(tr('Действие — статистика · P — фото', 'Action — statistics · P — photo'), cx, 584, 14, C.soft, 'center', FT, 500); }
  if (P.st === 'stats') drawStats(P);
  drawTip(P);
}
