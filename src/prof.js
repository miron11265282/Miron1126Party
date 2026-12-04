// 1.1: профили, ники, значки, рамки, титулы, достижения, уровни, доступность
'use strict';
const NICK_COLS = ['#F2700C', '#2D6CDF', '#17A673', '#C2399B', '#8A4FE0', '#E5484D', '#B07D00', '#15171B'];
// 20 значков рядом с ником (рисуются кодом)
const BADGES = [
  ['star', 'Звезда', 'Star'], ['crown', 'Корона', 'Crown'], ['bolt', 'Молния', 'Bolt'], ['heart', 'Сердце', 'Heart'], ['gem', 'Кристалл', 'Gem'],
  ['flame', 'Огонь', 'Flame'], ['screw', 'Винт', 'Screw'], ['pancake', 'Блин', 'Pancake'], ['lock', 'Замок', 'Lock'], ['note', 'Нота', 'Note'],
  ['leaf', 'Лист', 'Leaf'], ['planet', 'Планета', 'Planet'], ['coin', 'Монета', 'Coin'], ['key', 'Ключ', 'Key'], ['chip', 'Чип', 'Chip'],
  ['cup', 'Кружка', 'Mug'], ['ball', 'Мяч', 'Ball'], ['snow', 'Снежинка', 'Snowflake'], ['eye', 'Глаз', 'Eye'], ['ufo', 'Тарелка', 'Saucer'],
];
IT.crown = (x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); P([[-15, 10], [-15, -6], [-7, 2], [0, -12], [7, 2], [15, -6], [15, 10]], '#F2B705'); g.restore(); };
IT.bolt = (x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); P([[3, -16], [-9, 3], [0, 3], [-3, 16], [9, -3], [0, -3]], '#FFC93C'); g.restore(); };
// рамки карточки игрока
const FRAMES = [['none', 'Без рамки', 'None'], ['thin', 'Тонкая', 'Thin'], ['bold', 'Толстая', 'Bold'], ['dash', 'Пунктир', 'Dashed'], ['double', 'Двойная', 'Double'], ['gold', 'Золотая', 'Gold'], ['dots', 'Точки', 'Dots'], ['neon', 'Сияние', 'Glow']];
function drawFrame(kind, x, y, w, h, r, col) {
  if (!kind || kind === 'none') return; g.save();
  if (kind === 'thin') box(x, y, w, h, r, null, col, 2);
  if (kind === 'bold') box(x, y, w, h, r, null, col, 5);
  if (kind === 'dash') { g.setLineDash([10, 7]); box(x, y, w, h, r, null, col, 3); }
  if (kind === 'double') { box(x, y, w, h, r, null, col, 2); box(x + 5, y + 5, w - 10, h - 10, r - 4, null, col, 2); }
  if (kind === 'gold') box(x, y, w, h, r, null, '#E5A800', 4);
  if (kind === 'dots') { g.setLineDash([2, 8]); g.lineCap = 'round'; box(x, y, w, h, r, null, col, 4); }
  if (kind === 'neon') { g.shadowColor = col; g.shadowBlur = 12; box(x, y, w, h, r, null, col, 3); }
  g.restore();
}
// фильтр грубых слов: корни заменяются звёздочками
const BADW = ['хуй', 'хуе', 'хуё', 'пизд', 'ебат', 'ебан', 'ебал', 'ёба', 'еба', 'бля', 'сука', 'мудак', 'пидор', 'пидар', 'гандон', 'шлюх', 'залуп', 'дроч', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'nigg', 'fag'];
function cleanNick(s) {
  let n = String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
  const low = n.toLowerCase().replace(/ё/g, 'е');
  for (const w of BADW) { const ww = w.replace(/ё/g, 'е'); let i = low.indexOf(ww); while (i >= 0) { n = n.slice(0, i) + '*'.repeat(ww.length) + n.slice(i + ww.length); i = low.indexOf(ww, i + 1); } }
  return n;
}

// ---------- профили ----------
const PROF_DEF = (nick, hero) => ({ nick: nick || '', hero: hero || 0, col: 0, badge: -1, frame: 'none', title: '', xp: 0, lvl: 1, st: { parties: 0, wins: 0, games: 0, gwins: 0 }, fav: {} });
function profInit() {
  if (!Array.isArray(SV.profiles) || !SV.profiles.length) { SV.profiles = [Object.assign(PROF_DEF(SV.nicks && SV.nicks[0], SV.hero), { xp: SV.xp || 0 })]; SV.cur = 0; }
  SV.profiles.forEach(p => { const d = PROF_DEF(); for (const k in d) if (p[k] == null) p[k] = d[k]; });
  if (SV.cur == null || !SV.profiles[SV.cur]) SV.cur = 0;
  SV.slotProf = SV.slotProf || [SV.cur, -1, -1, -1]; SV.botNicks = SV.botNicks || ['', '', '', ''];
  SV.ach = SV.ach || {}; SV.cnt = SV.cnt || {}; SV.titles = SV.titles || []; SV.frames = SV.frames || ['none', 'thin']; SV.badges = SV.badges || [0, 1, 2, 3];
  SV.own = SV.own || {}; SV.chests = SV.chests || 0; if (typeof applyCustom === 'function') { applyCustom(); SV.profiles.forEach(cosOf); }
  SV.keys = SV.keys || null; SV.pads = SV.pads || [-1, -1, -1, -1];
  if (SV.keys) SV.keys.forEach((k, i) => { if (k && KEYS[i]) Object.assign(KEYS[i], k); });
}
const curProf = () => SV.profiles[SV.cur];
function slotProfile(slot) { const i = SV.slotProf[slot]; return i >= 0 ? SV.profiles[i] : null; }
function levelOf(xp) { let l = 1, need = 100; while (xp >= need && l < 100) { xp -= need; l++; need = 100 + l * 20; } return { l, xp, need }; }
level = () => levelOf(curProf().xp); // переопределяет общий уровень на уровень профиля
// награды уровней: каждые 5 уровней что-то новое
const LVL_REW = {};
[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100].forEach((l, i) => {
  LVL_REW[l] = i % 3 === 0 ? { t: 'badge', v: 4 + Math.floor(i / 3) * 2 } : i % 3 === 1 ? { t: 'frame', v: FRAMES[Math.min(7, 2 + Math.floor(i / 3))][0] } : { t: 'title', v: ['Новичок вечеринок', 'Завсегдатай', 'Душа компании', 'Мастер доски', 'Ветеран', 'Легенда вечеринок', 'Хозяин стола'][Math.floor(i / 3)] };
});
function addXP(prof, n) {
  if (!prof) return; const before = levelOf(prof.xp).l; prof.xp += n; const after = levelOf(prof.xp).l; prof.lvl = after;
  for (let l = before + 1; l <= after; l++) {
    SV.coins += 5; let extra = '';
    const r = LVL_REW[l]; if (r) { if (r.t === 'badge') { [r.v, r.v + 1].forEach(b => { if (b < BADGES.length && !SV.badges.includes(b)) SV.badges.push(b); }); extra = tr(' · новые значки', ' · new badges'); } if (r.t === 'frame' && !SV.frames.includes(r.v)) { SV.frames.push(r.v); extra = tr(' · новая рамка', ' · new frame'); } if (r.t === 'title' && !SV.titles.includes(r.v)) { SV.titles.push(r.v); extra = tr(' · титул «', ' · title “') + r.v + tr('»', '”'); } }
    toast(tr('Уровень ', 'Level ') + l + (prof.nick ? ' · ' + prof.nick : ''), '+5 ' + tr('монет', 'coins') + extra);
  }
  ACH.check();
}

// ---------- тосты (уведомления) ----------
function toast(title, sub) {
  let box2 = document.getElementById('toasts'); if (!box2) { box2 = document.createElement('div'); box2.id = 'toasts'; box2.setAttribute('aria-live', 'polite'); document.body.append(box2); }
  const d = document.createElement('div'); d.className = 'toast'; const b = document.createElement('b'); b.textContent = title; d.append(b); if (sub) { const s = document.createElement('span'); s.textContent = sub; d.append(s); }
  box2.append(d); setTimeout(() => d.classList.add('out'), 3600); setTimeout(() => d.remove(), 4100);
}

// ---------- достижения: 80, часть скрытых ----------
const cnt = (k, v = 1) => { SV.cnt[k] = (SV.cnt[k] || 0) + v; };
const C_ = k => SV.cnt[k] || 0;
const ACHS = [];
const A = (id, n, d, test, o) => ACHS.push(Object.assign({ id, n, d, test }, o || {}));
[[1, 'Первая вечеринка', 'First party'], [5, 'Тусовщик', 'Party-goer'], [10, 'Без вечеринки ни дня', 'Party every day'], [25, 'Хозяин вечеринок', 'Party host'], [50, 'Полсотни вечеринок', 'Fifty parties']].forEach(([v, r, e], i) => A('pt' + v, [r, e], ['Сыграть вечеринок: ' + v, 'Play parties: ' + v], () => C_('parties') >= v));
[[1, 'Первая победа', 'First win'], [5, 'Пять звёздных вечеров', 'Five wins'], [10, 'Чемпион стола', 'Table champion'], [25, 'Непобедимый', 'Unbeatable']].forEach(([v, r, e]) => A('pw' + v, [r, e], ['Выиграть вечеринок: ' + v, 'Win parties: ' + v], () => C_('pwins') >= v, v === 10 ? { title: 'Чемпион стола' } : {}));
[[3, 'Звездочёт'], [5, 'Созвездие'], [8, 'Галактика']].forEach(([v, r]) => A('ps' + v, [r, r], ['Собрать звёзд за одну вечеринку: ' + v, 'Stars in one party: ' + v], () => C_('maxStars') >= v, v === 8 ? { title: 'Звездочёт' } : {}));
[[50, 'Кошелёк'], [100, 'Копилка'], [200, 'Сейф']].forEach(([v, r]) => A('pc' + v, [r, r], ['Монет в конце вечеринки: ' + v, 'Coins at party end: ' + v], () => C_('maxCoins') >= v));
[[1, 'Первая звезда'], [10, 'Коллекционер звёзд'], [50, 'Звёздный магнат']].forEach(([v, r]) => A('bs' + v, [r, r], ['Купить звёзд всего: ' + v, 'Buy stars in total: ' + v], () => C_('starsBought') >= v));
A('it10', ['Изобретатель', 'Inventor'], ['Использовать 10 предметов', 'Use 10 items'], () => C_('items') >= 10);
A('it50', ['Кладовщик', 'Quartermaster'], ['Использовать 50 предметов', 'Use 50 items'], () => C_('items') >= 50, { title: 'Кладовщик' });
A('du1', ['Дуэлянт', 'Duellist'], ['Выиграть дуэль', 'Win a duel'], () => C_('duelWins') >= 1);
A('du10', ['Мастер дуэлей', 'Duel master'], ['Выиграть 10 дуэлей', 'Win 10 duels'], () => C_('duelWins') >= 10, { title: 'Мастер дуэлей' });
A('tm1', ['Командный игрок', 'Team player'], ['Выиграть мини-игру 2 на 2', 'Win a 2v2 mini-game'], () => C_('teamWins') >= 1);
A('bon', ['Бонусная звезда', 'Bonus star'], ['Получить бонусную звезду', 'Get a bonus star'], () => C_('bonus') >= 1);
A('red20', ['Красная полоса', 'Red streak'], ['Встать на красную клетку 20 раз', 'Land on red 20 times'], () => C_('reds') >= 20, { hidden: 1 });
[[10, 'Разминка'], [50, 'В ритме'], [100, 'Сотня'], [250, 'Марафонец'], [500, 'Неутомимый']].forEach(([v, r]) => A('mg' + v, [r, r], ['Сыграть мини-игр: ' + v, 'Play mini-games: ' + v], () => C_('games') >= v));
[[10, 'Ловкие руки'], [50, 'Быстрые пальцы'], [100, 'Король мини-игр']].forEach(([v, r]) => A('mw' + v, [r, r], ['Выиграть мини-игр: ' + v, 'Win mini-games: ' + v], () => C_('gwins') >= v, v === 100 ? { title: 'Король мини-игр' } : {}));
Object.keys(WORLDS).forEach(w => A('w_' + w, ['Мир: ' + WORLDS[w].n[0], 'World: ' + WORLDS[w].n[1]], ['Сыграть все игры мира ' + WORLDS[w].n[0], 'Play every game of ' + WORLDS[w].n[1]], () => GAMES.filter(g2 => g2.world === w).every(g2 => SV.played[g2.id])));
A('all', ['Всё перепробовал', 'Tried everything'], ['Сыграть каждую мини-игру', 'Play every mini-game'], () => GAMES.every(g2 => SV.played[g2.id]), { title: 'Знаток' });
const medN = m => Object.values(SV.med).filter(v => v >= m).length;
[[1, 1, 'Бронза'], [1, 10, 'Бронзовая полка'], [1, 30, 'Бронзовый век'], [2, 1, 'Серебро'], [2, 10, 'Серебряная полка'], [2, 30, 'Серебряный век'], [3, 1, 'Золото'], [3, 10, 'Золотая полка'], [3, 30, 'Золотой век'], [3, 60, 'Всё в золоте']].forEach(([m, v, r]) => A('md' + m + '_' + v, [r, r], [['', 'Бронза', 'Серебро', 'Золото'][m] + ' в аркаде: ' + v + ' игр', ['', 'Bronze', 'Silver', 'Gold'][m] + ' in arcade: ' + v], () => medN(m) >= v, v === 60 ? { title: 'Золотые руки' } : {}));
A('ar10', ['Завсегдатай аркады', 'Arcade regular'], ['Сыграть в аркаде 10 раз', 'Play arcade 10 times'], () => C_('arcade') >= 10);
A('ar50', ['Житель аркады', 'Arcade resident'], ['Сыграть в аркаде 50 раз', 'Play arcade 50 times'], () => C_('arcade') >= 50);
// особые (часть скрытые): проверяются по итогам мини-игры
const SP = [
  ['p_unscrew', 'Шустрая отвёртка', 'Открутить винт быстрее 6 секунд', p => p.fin && p.ft < 6],
  ['c_burger', 'Небоскрёб', 'Бургер-башня из 25 слоёв', p => p.sc >= 25],
  ['s_trace', 'Последний сигнал', 'Остаться последним в «Трассировке»', (p, S) => !p.out && S.n > 1],
  ['c_chop', 'Комбо-шеф', 'Серия 30 в «Нарезке в ритм»', p => p.combo >= 30 || p.maxc >= 30],
  ['h_cards', 'Чтец карт', 'Серия 8 в «Картах»', p => p.best >= 8],
  ['p_overclock', 'Разгон без страха', 'Забрать 25 очков за раз в «Разгоне»', p => p.bestPot >= 25],
  ['s_lock', 'Медвежатник', 'Вскрыть 5 замков подряд', p => p.locks >= 5],
  ['h_keeper', 'Стена', 'Не пропустить ни одного мяча в «Вратарях»', (p, S) => p.lives === (S.g.lives || 5)],
  ['p_short', 'Изолятор', 'Пережить «Короткое замыкание» до конца', p => !p.out],
  ['c_soup', 'Полная кастрюля', 'Поймать 30 продуктов', p => p.sc >= 30],
];
SP.forEach(([gid, n, d, f], i) => A('sp_' + gid, [n, n], [d, d], () => !!SV.ach['sp_' + gid], { hidden: i % 2, game: gid, fn: f }));
[[5, 'Пятый уровень'], [10, 'Десятый уровень'], [25, 'Четверть пути'], [50, 'Половина пути'], [100, 'Сотый уровень']].forEach(([v, r]) => A('lv' + v, [r, r], ['Достичь уровня ' + v, 'Reach level ' + v], () => SV.profiles.some(p => levelOf(p.xp).l >= v), v === 100 ? { title: 'Сотня' } : {}));
A('h1', ['Новое лицо', 'New face'], ['Открыть героя', 'Unlock a hero'], () => SV.heroes.length > 6);
A('h12', ['Вся компания', 'Whole crew'], ['Открыть всех героев', 'Unlock every hero'], () => SV.heroes.length >= HEROES.length);
A('nk', ['Меня зовут…', 'My name is…'], ['Задать себе ник', 'Set a nickname'], () => SV.profiles.some(p => p.nick));
A('pr3', ['Семейный компьютер', 'Family computer'], ['Создать 3 профиля', 'Create 3 profiles'], () => SV.profiles.length >= 3);
A('col', ['Свой цвет', 'My colour'], ['Сменить цвет ника', 'Change the nickname colour'], () => SV.profiles.some(p => p.col));
A('bdg', ['Со значком', 'Badge on'], ['Поставить значок у ника', 'Put a badge by your nickname'], () => SV.profiles.some(p => p.badge >= 0));
A('night', ['Полуночник', 'Night owl'], ['Сыграть вечеринку между полуночью и пятью утра', 'Play a party between midnight and 5 am'], () => C_('night') >= 1, { hidden: 1 });
A('four', ['Полный стол', 'Full table'], ['Вечеринка вчетвером без ботов', 'A party with four humans'], () => C_('four') >= 1, { hidden: 1 });
A('lose5', ['Не мой день', 'Not my day'], ['Проиграть 5 вечеринок подряд', 'Lose 5 parties in a row'], () => C_('loseRow') >= 5, { hidden: 1 });
A('zero', ['Пустые карманы', 'Empty pockets'], ['Закончить вечеринку с нулём монет', 'End a party with zero coins'], () => C_('zeroEnd') >= 1, { hidden: 1 });
A('nostar', ['Победа без звёзд', 'Starless win'], ['Победить, не купив ни одной звезды', 'Win without buying a star'], () => C_('starlessWin') >= 1, { hidden: 1 });
A('pause', ['Минутку…', 'One moment…'], ['Поставить паузу 10 раз', 'Pause 10 times'], () => C_('pauses') >= 10, { hidden: 1 });
A('lang', ['Полиглот', 'Polyglot'], ['Сменить язык игры', 'Switch the game language'], () => C_('lang') >= 1, { hidden: 1 });
const ACH = {
  check() { for (const a of ACHS) if (!SV.ach[a.id] && a.test()) this.give(a); },
  give(a) { SV.ach[a.id] = Date.now(); if (a.title && !SV.titles.includes(a.title)) SV.titles.push(a.title); save(); toast(tr('Достижение: ', 'Achievement: ') + tr(a.n[0], a.n[1]), tr(a.d[0], a.d[1]) + (a.title ? tr(' · титул «', ' · title “') + a.title + tr('»', '”') : '')); SFX.star(); },
  // итог мини-игры: счётчики, особые достижения, опыт профилей
  mini(S) {
    const humans = S.pl.filter(p => !p.bot); if (!humans.length) return;
    cnt('games');
    humans.forEach(p => { const pr = slotProfile(p.slot); const r = S.res && S.res[p.i]; if (r && r.place === 1) { cnt('gwins'); if (S.opt.teams) cnt('teamWins'); if (pr) pr.st.gwins++; } if (pr) { pr.st.games++; pr.fav[S.g.id] = (pr.fav[S.g.id] || 0) + 1; addXP(pr, 10 + (r && r.place === 1 ? 10 : 0)); }
      for (const a of ACHS) if (a.game === S.g.id && !SV.ach[a.id]) { try { if (a.fn(p, S)) this.give(a); } catch (e) {} } });
    if (S.opt.arcade) cnt('arcade'); this.check(); save();
  },
  party(P) {
    const humans = P.pl.filter(p => !p.bot); if (!humans.length) return; const w = P.ord[0];
    cnt('parties'); const won = humans.includes(w); if (won) { cnt('pwins'); SV.cnt.loseRow = 0; if (!w.bought) cnt('starlessWin'); } else cnt('loseRow');
    humans.forEach(p => { SV.cnt.maxStars = Math.max(C_('maxStars'), p.stars); SV.cnt.maxCoins = Math.max(C_('maxCoins'), p.coins); if (p.coins === 0) cnt('zeroEnd'); cnt('reds', p.reds); cnt('items', p.used); if (p.bonusGot) cnt('bonus');
      const pr = slotProfile(p.slot); if (pr) { pr.st.parties++; if (p === w) pr.st.wins++; addXP(pr, 80 + P.max * 4 + (p === w ? 60 : 0)); } });
    const h = new Date().getHours(); if (h < 5) cnt('night'); if (humans.length === 4) cnt('four');
    this.check(); save();
  },
};

// ---------- голос ведущего ----------
function speak(s) {
  if (!SV.set.voice || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = LANG === 'en' ? 'en-US' : 'ru-RU'; u.rate = 1.05; u.volume = Math.min(1, SV.set.vol + .2); speechSynthesis.speak(u); } catch (e) {}
}

// ---------- значок и ник на холсте ----------
function drawNick(p, x, y, size, al) {
  const pr = !p.bot ? slotProfile(p.slot) : null; const name = pname(p); const col = pr ? NICK_COLS[pr.col] : C.ink2;
  g.font = `600 ${size}px ${FT}`; const w = g.measureText(name).width; const bw = pr && pr.badge >= 0 ? size + 4 : 0;
  let x0 = al === 'center' ? x - (w + bw) / 2 : x;
  if (bw) { const k = BADGES[pr.badge][0]; IT[k] && IT[k](x0 + size / 2, y, size / 34); x0 += bw; }
  txt(name, x0, y, size, col, 'left', FT, 600); return w + bw;
}

// ---------- режим для дальтоников: фигуры игроков ----------
const PSHAPE = ['●', '■', '▲', '◆'];
function playerMark(slot, x, y, r) {
  if (!SV.set.cb) return; g.save(); g.fillStyle = '#fff'; g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath();
  if (slot === 0) g.arc(x, y, r, 0, 7); if (slot === 1) g.rect(x - r, y - r, 2 * r, 2 * r);
  if (slot === 2) { g.moveTo(x, y - r); g.lineTo(x + r, y + r); g.lineTo(x - r, y + r); g.closePath(); }
  if (slot === 3) { g.moveTo(x, y - r * 1.2); g.lineTo(x + r, y); g.lineTo(x, y + r * 1.2); g.lineTo(x - r, y); g.closePath(); }
  g.fill(); g.stroke(); g.restore();
}
