// 1.2: цена звезды, растущие цены, ведущий, меняющаяся доска, камера, мини-карта, кубик, подсказки,
// сохранение партии, статистика, «только мини-игры», сюжет
const starCost = p => (p && p.coupon ? Math.ceil(PT.cost / 2) : PT.cost);
const price = it => Math.round(it.cost * (1 + .6 * (PT.turn - 1) / Math.max(1, PT.max)));

// ---------- ведущий ----------
const QUIPS = {
  blue: [['Синяя клетка, синие монеты. Красота.', 'Blue space, blue coins. Lovely.'], ['Ещё немного, и хватит на звезду.', 'A bit more and that’s a star.'], ['Монетки звенят — ведущий доволен.', 'Coins jingle, the host is happy.']],
  red: [['Ой. Это было больно для кошелька.', 'Ouch. That hurt the wallet.'], ['Монеты ушли в банк. Банк говорит спасибо.', 'Coins went to the bank. The bank says thanks.'], ['Красная клетка — не повод грустить. Ну, немного.', 'A red space is no reason to be sad. Well, a little.']],
  star: [['Звезда куплена! Остальные нервно считают монеты.', 'Star bought! Everyone else counts coins nervously.'], ['Ещё одна звезда в коллекцию.', 'Another star for the collection.']],
  item: [['Хитрый ход!', 'Sneaky move!'], ['Предмет в деле. Посмотрим, что будет.', 'Item in play. Let’s see what happens.']],
  round: [['Новый раунд. Кубики отдохнули, можно бросать.', 'New round. The dice are rested.'], ['Кто-то уже прячет монеты под стол?', 'Is someone hiding coins under the table?'], ['Счёт плотный. Всё решат мини-игры.', 'It’s close. Mini-games will decide.'], ['Не забывайте про банк — он копится.', 'Don’t forget the bank, it keeps growing.']],
  last: [['{n} пока на последнем месте. Самое время для чуда.', '{n} is in last place. Time for a miracle.']],
};
function quip(kind, p, force) {
  if (!PT || (!force && Math.random() > .35)) return false;
  let pool = QUIPS[kind]; if (kind === 'round') { const last = [...PT.pl].sort((a, b) => a.stars - b.stars || a.coins - b.coins)[0]; if (Math.random() < .3) { const l = pick(QUIPS.last); say([l[0].replace('{n}', pname(last)), l[1].replace('{n}', pname(last))]); return true; } }
  if (!pool) return false; const l = pick(pool); say(l); speak(tr(l[0], l[1])); return true;
}

// ---------- доска меняется каждые 5 ходов ----------
function boardShift() {
  const P = PT, kind = pick(['bridge', 'conveyor', 'door']); const fork = P.nodes.find(n => n.fork);
  if (kind === 'bridge' && fork) {
    if (fork.next.length > 1) { fork.saved = fork.next[1]; fork.next = [fork.next[0]]; fork.fork = 0; fork.closed = 1; say(['Мост на короткий путь поднят! Обходите кругом.', 'The shortcut bridge is up! Go the long way.']); }
    else { fork.next.push(fork.saved); fork.fork = 1; fork.closed = 0; say(['Мост опустили: короткий путь снова открыт.', 'The bridge is down: the shortcut is open again.']); }
  } else if (kind === 'conveyor') {
    const loop = P.nodes.map((n, i) => i).filter(i => !P.nodes[i].br && i !== 0); const ts = loop.map(i => P.nodes[i].t); const sh = ts.map((t, k) => ts[(k - 2 + ts.length) % ts.length]);
    loop.forEach((i, k) => P.nodes[i].t = sh[k]); P.star = P.nodes.findIndex(n => n.t === 'star'); P.traps = {};
    say(['Конвейер! Все клетки сдвинулись на два шага.', 'Conveyor! Every space moved two steps.']);
  } else {
    const reds = P.nodes.map((n, i) => i).filter(i => P.nodes[i].t === 'red'); const blues = shuffle(P.nodes.map((n, i) => i).filter(i => P.nodes[i].t === 'blue' && !P.nodes[i].br && i !== 0));
    reds.forEach((i, k) => { P.nodes[i].t = 'blue'; if (blues[k] != null) P.nodes[blues[k]].t = 'red'; });
    say(['Двери перекрасились: красные клетки переехали.', 'The doors repainted: red spaces have moved.']);
  }
  P.shiftT = 0; SFX.pop();
}

// ---------- камера и мини-карта ----------
const CAM_ST = ['roll', 'rolled', 'move', 'fork', 'buyStar', 'land', 'wait'];
function camUpdate(P) {
  const p = curP(), on = SV.set.cam !== false && p && CAM_ST.includes(P.st);
  const z = on ? 1.32 : 1; let tx = 640, ty = 360;
  if (on) { tx = clamp(p.ox, W / 2 / z, W - W / 2 / z); ty = clamp(p.oy - 20, H / 2 / z, H - H / 2 / z); }
  const k = SV.set.calm ? 1 : .07; P.cam.z = lerp(P.cam.z, z, k); P.cam.x = lerp(P.cam.x, tx, k); P.cam.y = lerp(P.cam.y, ty, k);
}
function toScr(x, y) { const c = PT.cam; return { x: (x - c.x) * c.z + W / 2, y: (y - c.y) * c.z + H / 2 }; }
function miniMap(P) {
  if (P.cam.z < 1.06 || P.st === 'end' || P.st === 'stats') return; const a = Math.min(1, (P.cam.z - 1.06) * 8);
  const mx = W - 200, my = 116, s = .15, ox = mx + 90 - 640 * s, oy = my + 52 - 400 * s; g.globalAlpha = a * .95;
  box(mx - 4, my - 6, 188, 116, 16, '#fff', C.line, 1.5);
  for (const n of P.nodes) for (const j of n.next) { const m = P.nodes[j]; line(ox + n.x * s, oy + n.y * s, ox + m.x * s, oy + m.y * s, C.line, 2); }
  P.nodes.forEach(n => { if (n.t === 'star') { circ(ox + n.x * s, oy + n.y * s, 5, '#F2700C'); } else if (n.t === 'bank' || n.t === 'jack') circ(ox + n.x * s, oy + n.y * s, 2.5, n.t === 'bank' ? '#0E9F9A' : '#F2B705'); });
  P.pl.forEach(p => circ(ox + p.ox * s, oy + p.oy * s, 4, PC[p.slot], '#fff', 1.2));
  const c = P.cam, vw = W / c.z, vh = H / c.z; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.strokeRect(ox + (c.x - vw / 2) * s, oy + (c.y - vh / 2) * s, vw * s, vh * s);
  g.globalAlpha = 1;
}

// ---------- объёмный кубик ----------
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function drawDie3D(x, y, s, v, rot, col) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(rot) * .22); const h = s / 2, d = s * .26 * (.8 + .2 * Math.cos(rot * 1.3));
  g.fillStyle = 'rgba(21,23,27,.18)'; g.beginPath(); g.ellipse(4, h + 12, h + 6, 9, 0, 0, 7); g.fill();
  // верх и правый бок
  g.fillStyle = '#F0F1F3'; g.beginPath(); g.moveTo(-h, -h); g.lineTo(-h + d, -h - d); g.lineTo(h + d, -h - d); g.lineTo(h, -h); g.closePath(); g.fill();
  g.fillStyle = '#D5D9DF'; g.beginPath(); g.moveTo(h, -h); g.lineTo(h + d, -h - d); g.lineTo(h + d, h - d); g.lineTo(h, h); g.closePath(); g.fill();
  box(-h, -h, s, s, s * .2, '#fff', col, 4);
  // маленькие точки на боках
  const t2 = 7 - v; g.fillStyle = 'rgba(21,23,27,.35)'; (PIPS[t2 > 0 && t2 < 7 ? t2 : 1] || []).slice(0, 3).forEach(([a, b]) => { g.beginPath(); g.ellipse(a * s * .2 + d * .5, -h - d * .5 + b * d * .18, 3, 1.6, 0, 0, 7); g.fill(); });
  const r = s * .085, q = s * .26; g.fillStyle = v === 1 ? col : C.ink; (PIPS[v] || []).forEach(([a, b]) => { g.beginPath(); g.arc(a * q, b * q, v === 1 ? r * 1.4 : r, 0, 7); g.fill(); });
  g.restore();
}

// ---------- подсказки в первой вечеринке ----------
const TIPS = {
  roll: ['Нажми действие, чтобы бросить кубик. Мышью можно потянуть кубик и отпустить.', 'Press action to roll. With the mouse, drag the die and let go.'],
  itemMenu: ['Предметы используют до броска. Выбери стрелками, действие — применить.', 'Use items before you roll. Pick with arrows, action to use.'],
  fork: ['Развилка: короткий путь часто ближе к звезде.', 'A fork: the shortcut is often closer to the star.'],
  buyStar: ['Звёзды решают победу. Монеты нужны, чтобы их покупать.', 'Stars decide the winner. Coins are for buying them.'],
  shop: ['В лавке до 3 предметов. К финалу цены растут.', 'Up to 3 items in your bag. Prices rise near the end.'],
  duelPick: ['Дуэль: победитель забирает у соперника до 10 монет.', 'Duel: the winner takes up to 10 coins from the rival.'],
};
function partyTips(p) {
  const P = PT; if (!p || p.bot || C_('parties') >= 1 || !TIPS[P.st]) return; P.tipSeen = P.tipSeen || {};
  if (!P.tipSeen[P.st]) { P.tipSeen[P.st] = 1; P.tip = { k: P.st, at: P.t0 = performance.now() }; }
}
function drawTip(P) {
  if (!P.tip || P.st !== P.tip.k || performance.now() - P.tip.at > 9000) return; const s = tr(TIPS[P.tip.k][0], TIPS[P.tip.k][1]);
  g.font = `600 15px ${FT}`; const w = Math.min(760, g.measureText(s).width + 70), x = W / 2 - w / 2, y = H - 200;
  box(x, y, w, 46, 23, '#FFF6EC', C.hot, 2); circ(x + 24, y + 23, 11, C.hot); txt('!', x + 24, y + 24, 14, '#fff', 'center', FD); txt(s, x + 44, y + 24, 15, C.ink, 'left', FT, 600);
}

// ---------- статистика после партии ----------
function drawStats(P) {
  g.fillStyle = 'rgba(21,23,27,.45)'; g.fillRect(0, 0, W, H); const cx = W / 2; box(cx - 470, 90, 940, 540, 28, '#fff');
  txt(tr('Статистика вечеринки', 'Party statistics'), cx, 140, 28, C.ink, 'center', FD);
  const cols = [['steps', tr('Прошёл', 'Walked')], ['earned', tr('Заработал', 'Earned')], ['stolen', tr('Забрал', 'Took')], ['lost', tr('Потерял', 'Lost')], ['wins', tr('Побед', 'Wins')], ['reds', tr('Красных', 'Reds')], ['used', tr('Предметов', 'Items')]];
  const x0 = cx - 430, cw = 92, y0 = 200; cols.forEach((c, j) => txt(c[1], x0 + 250 + j * cw, y0, 13, C.soft, 'center', FT, 600));
  const ord = P.ord || P.pl; const best = {}; cols.forEach(c => best[c[0]] = Math.max(...P.pl.map(p => p[c[0]] || 0)));
  ord.forEach((p, i) => { const y = y0 + 40 + i * 78; box(x0, y - 6, 860, 66, 18, i % 2 ? '#fff' : '#F2F3F5'); drawHeroP(p, x0 + 36, y + 30, .62, i === 0 ? 1 : 0, P.t); txt((i + 1) + '. ' + pname(p), x0 + 72, y + 18, 16, PC[p.slot], 'left', FD); txt(p.stars + '★ · ' + p.coins + '●', x0 + 72, y + 42, 13, C.ink2, 'left', FT, 600);
    cols.forEach((c, j) => { const v = p[c[0]] || 0, top = v > 0 && v === best[c[0]]; if (top) circ(x0 + 250 + j * cw, y + 28, 20, '#FFE7D3'); txt(v, x0 + 250 + j * cw, y + 29, 20, top ? C.hot : C.ink, 'center', FD); }); });
  if (P.t > .6) txt(tr('Действие — в меню · P — фото', 'Action — back to menu · P — photo'), cx, 600, 14, C.soft, 'center', FT, 500);
}

// ---------- сохранение партии ----------
const PSAVE = () => SKEY + '_party';
function savePartyNow() {
  const P = PT; if (!P) return; try {
    const o = Object.assign({}, P, { def: null, used: [...P.used], msg: null, st: 'turn', cur: 0, t: 0, tip: null, drag: null, after: null, ord: null, v: 1, at: Date.now() });
    localStorage.setItem(PSAVE(), JSON.stringify(o));
  } catch (e) {}
}
function clearPartySave() { try { localStorage.removeItem(PSAVE()); } catch (e) {} }
function partySaveInfo() { try { const o = JSON.parse(localStorage.getItem(PSAVE()) || 'null'); return o && BOARDS[o.bi] ? o : null; } catch (e) { return null; } }
function continueParty() {
  const o = partySaveInfo(); if (!o) return; hidePlay();
  PT = Object.assign(o, { def: BOARDS[o.bi], used: new Set(o.used), cam: { x: 640, y: 360, z: 1 } }); APP.scene = 'party';
  soloInput = PT.pl.filter(p => !p.bot).length === 1 && !PT.pl[0].bot; say(['С возвращением! Продолжаем с хода ' + PT.turn + '.', 'Welcome back! We continue from turn ' + PT.turn + '.']);
}

// ---------- только мини-игры: 10 подряд ----------
let MAR = null;
function startMarathon(pl, n) {
  MAR = { pl, n: n || 10, i: 0, pts: pl.map(() => 0), wins: pl.map(() => 0), used: new Set() }; hidePlay(); marNext();
}
function marNext() {
  const M = MAR; if (M.i >= M.n) { marEnd(); return; }
  const pool = GAMES.filter(gm => !M.used.has(gm.id) && !SV.off[gm.id]); const gm = pick(pool.length ? pool : GAMES); M.used.add(gm.id);
  APP.scene = 'mini'; startMini(gm, M.pl, { onEnd: res => { res.forEach(r => { M.pts[r.i] += [0, 4, 2, 1, 0][r.place] || 0; if (r.place === 1) M.wins[r.i]++; }); M.i++; marNext(); } });
  MG && (MG.tag = tr('Игра ', 'Game ') + (M.i + 1) + ' / ' + M.n);
}
function marEnd() {
  const M = MAR; const ord = M.pl.map((p, i) => ({ p, i, pts: M.pts[i], w: M.wins[i] })).sort((a, b) => b.pts - a.pts || b.w - a.w);
  if (M.pl.some(p => !p.bot)) { cnt('marathons'); if (!ord[0].p.bot) cnt('marathonWins'); ACH.check(); save(); }
  APP.goMenu(); APP.screen = 'mar';
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Итоги: только мини-игры', 'Results: mini-games only')}</h2></div>
  <div class="marres">${ord.map((o, k) => `<div class="mr${k === 0 ? ' win' : ''}" style="border-left-color:${PC[o.p.slot]}"><b>${k + 1}</b><span class="hc" data-h="${o.p.hero}"></span><span class="nm">${esc(pname(o.p))}</span><span class="pt">${o.pts} ${tr('очк.', 'pts')}</span><span class="soft">${o.w} ${tr('побед', 'wins')}</span></div>`).join('')}</div>
  <div style="display:flex;gap:12px;margin-top:22px"><button class="go" id="again">${tr('Ещё 10 игр', '10 more games')}</button></div>`, r => {
    r.querySelectorAll('.hc').forEach(e => e.append(heroCanvas(+e.dataset.h, 44, 1)));
    r.querySelector('#again').onclick = () => { SFX.go(); startMarathon(M.pl, M.n); };
  });
}

// ---------- сюжет на одного: 6 глав ----------
const STORY = [
  { b: 0, lv: 1, n: ['Первый винт', 'The first screw'], d: ['Петрович открывает вечеринку в мастерской. Собери больше звёзд, чем трое соседей по столу.', 'Petrovich opens the party in the workshop. Collect more stars than your three tablemates.'] },
  { b: 1, lv: 1, n: ['Горячая кухня', 'Hot kitchen'], d: ['Шеф обещал первый блин тому, кто наберёт больше звёзд. Блин уже шипит.', 'The chef promised the first pancake to whoever has the most stars. It’s already sizzling.'] },
  { b: 2, lv: 2, n: ['Стёртые файлы', 'Erased files'], d: ['В архиве пропали звёзды. Найди их раньше, чем это сделают другие.', 'Stars went missing in the archive. Find them before anyone else does.'] },
  { b: 4, lv: 2, n: ['Шумный город', 'Noisy city'], d: ['Курьеры, пробки и банк на углу. Город не прощает медленных.', 'Couriers, traffic and a bank on the corner. The city doesn’t forgive the slow.'] },
  { b: 3, lv: 3, n: ['Сигнал из Hub', 'A signal from Hub'], d: ['Hub зовёт лучших игроков. Соперники теперь играют всерьёз.', 'Hub calls the best players. Rivals now play for real.'] },
  { b: 5, lv: 3, n: ['Финал в студии', 'Studio finale'], d: ['Последняя глава. Обыграй чемпионов студии и стань хозяином стола.', 'The last chapter. Beat the studio champions and own the table.'] },
];
function storyState() { SV.story = SV.story || { ch: 0, done: {} }; return SV.story; }
function showStory(note) {
  APP.screen = 'story'; const st = storyState();
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Сюжет', 'Story')}</h2><span class="sp"></span><span class="pill">${tr('Глав пройдено', 'Chapters done')} <b>${Object.keys(st.done).length} / 6</b></span></div>
  ${note ? `<p class="note">${esc(note)}</p>` : `<p class="lead" style="margin-bottom:14px">${tr('Ты против трёх ботов. Победи на доске, чтобы открыть следующую главу.', 'You against three bots. Win the board to unlock the next chapter.')}</p>`}
  <div class="chs">${STORY.map((c, i) => { const open = i <= st.ch, done = st.done[i]; const b = BOARDS[c.b]; return `<button class="ch${done ? ' done' : ''}" data-c="${i}" ${open ? '' : 'disabled'} style="--c:${b.col || WORLDS[b.world].col}"><span class="lbl">${tr('Глава ', 'Chapter ')}${i + 1} · ${tr(b.n[0], b.n[1])}</span><b>${tr(c.n[0], c.n[1])}</b><span>${open ? tr(c.d[0], c.d[1]) : tr('Пройди прошлую главу', 'Finish the previous chapter')}</span><em>${done ? tr('пройдено ✓', 'done ✓') : open ? tr('играть', 'play') : '🔒'}</em></button>`; }).join('')}</div>`, r => {
    r.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { SFX.go(); storyStart(+b.dataset.c); });
  });
}
function storyStart(c) {
  const ch = STORY[c], me = curProf(); SV.slotProf[0] = SV.cur; const heroes = [me.hero]; while (heroes.length < 4) { const h = ri(0, 23); if (!heroes.includes(h)) heroes.push(h); }
  slotNick.used = []; hidePlay();
  startParty({ board: ch.b, turns: 10, cost: 20, story: c, pl: heroes.map((h, i) => ({ slot: i, hero: h, bot: i ? ch.lv : 0, nick: i ? slotNick(i, true) : me.nick })) });
}
function storyAfter(P) {
  const st = storyState(), c = P.story, won = P.ord && !P.ord[0].bot; let note;
  if (won) { st.done[c] = 1; st.ch = Math.max(st.ch, c + 1); SV.coins += 30; cnt('storyCh'); if (Object.keys(st.done).length >= 6) cnt('storyDone'); ACH.check(); save(); note = tr('Глава пройдена! +30 монет.', 'Chapter complete! +30 coins.') + (c < 5 ? tr(' Открыта следующая глава.', ' Next chapter unlocked.') : tr(' Сюжет пройден!', ' Story complete!')); toast(tr('Сюжет', 'Story'), note); }
  else note = tr('Не в этот раз. Попробуй главу ещё раз.', 'Not this time. Try the chapter again.');
  showStory(note);
}
