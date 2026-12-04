// Каркас мини-игры: заставка с правилами → отсчёт → игра → итоги
'use strict';
function mkRng(s) { s = (s >>> 0) || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const ENG = {};      // механики
const GAMES = [];    // мини-игры: {id, eng, name:[ru,en], world, how:[ru,en], ...параметры}
const WORLDS = {
  phone: { n: ['Мастерская', 'Workshop'], col: '#F2700C', bg: '#EDE7E1' },
  cook: { n: ['Кухня', 'Kitchen'], col: '#E5484D', bg: '#EFE6E1' },
  signal: { n: ['Signal Lost', 'Signal Lost'], col: '#17A673', bg: '#DFE6E3' },
  hub: { n: ['Hub', 'Hub'], col: '#2D6CDF', bg: '#E0E5EE' },
  city: { n: ['Город', 'City'], col: '#8A4FE0', bg: '#E6E2EE' },
  studio: { n: ['Студия', 'Studio'], col: '#15171B', bg: '#E7E9EC' },
};
const BOTSK = [1, .5, .72, .9];
let MG = null; // текущая мини-игра

// pl: [{slot, hero, bot (0 = человек, 1–3 = бот), team}]
function startMini(game, pl, opt) {
  const e = ENG[game.eng], seed = (Math.random() * 1e9) | 0;
  const S = { g: game, e, t: 0, T: (opt && opt.trial) ? 10 : game.time || e.time || 30, rec: [], recBest: null, recGain: 0, recT: 0, hist: [], phase: 'intro', pt: 0, seed, rng: mkRng(seed), done: false, opt: opt || {},
    pl: pl.map((q, i) => ({ i, slot: q.slot, hero: q.hero, bot: q.bot, nick: q.nick, team: q.team, sc: 0, out: false, fin: 0, rng: mkRng(seed + 99), bt: { cd: 0 }, ready: !!q.bot })) };
  S.n = S.pl.length; layout(S);
  e.init && e.init(S);
  S.pl.forEach(p => e.initP && e.initP(S, p));
  MG = S; soloInput = S.n === 1 || (S.pl.filter(p => !p.bot).length === 1 && S.pl[0].bot === 0);
  if (!S.opt.trial) { SV.played[game.id] = (SV.played[game.id] || 0) + 1; save(); } S.args = [game, pl, opt];
  return S;
}
function layout(S) {
  const e = S.e, n = S.n, top = 84, bot = 704, gap = 12;
  S.pl.forEach((p, i) => {
    if (e.rows) { const h = (bot - top - gap * (n - 1)) / n, y = top + i * (h + gap); p.box = { x: 20, y, w: W - 40, h }; p.L = { x: 150, y: y + 8, w: W - 190, h: h - 16 }; }
    else { const w0 = n === 1 ? 560 : (W - 40 - gap * (n - 1)) / n, x0 = n === 1 ? (W - w0) / 2 : 20 + i * (w0 + gap); p.box = { x: x0, y: top, w: w0, h: bot - top }; p.L = { x: x0 + 10, y: top + 58, w: w0 - 20, h: bot - top - 68 }; }
  });
  S.A = { x: 20, y: top, w: W - 40, h: bot - top }; // общая арена
}
function miniInp(S, p) { return IN[p.slot]; }
// упрощённый бот: держит направления, сам жмёт действие
function botWant(S) {
  const out = [null, null, null, null];
  for (const p of S.pl) if (p.bot && !p.out) { const r = S.e.bot ? S.e.bot(S, p, BOTSK[p.bot]) : null; out[p.slot] = r || {}; if (r && r.a && p.bt.lastA && !S.e.holdA) out[p.slot].a = false; p.bt.lastA = r && r.a; }
  else if (p.bot) out[p.slot] = {};
  return out;
}
function miniUpdate(dt) {
  const S = MG; if (!S) return; S.pt += dt;
  const bw = botWant(S); readInputs(bw);
  if (S.phase === 'intro') {
    for (const p of S.pl) if (!p.bot && IN[p.slot].aP && S.pt > .4) { p.ready = true; SFX.tick(); }
    if (!S.opt.trial && S.pt > .4 && S.pl.some(p => !p.bot && IN[p.slot].lP && !p.ready)) { const [gm, pl0, op] = S.args; SFX.ok(); cnt('trials'); startMini(gm, pl0, { trial: true, onEnd: () => startMini(gm, pl0, op) }); return; }
    if (MOUSE.click && S.pt > .4) S.pl.forEach(p => { if (!p.bot) p.ready = true; });
    if (S.pl.every(p => p.ready) && S.pt > (S.opt.fast ? .8 : 1.6)) { S.phase = 'count'; S.pt = 0; SFX.go(); }
    return;
  }
  if (S.phase === 'count') { if (S.pt > 1.5) { S.phase = 'play'; S.pt = 0; } return; }
  if (S.phase === 'play') {
    S.t += dt;
    S.e.upd(S, dt); recTick(S, dt);
    for (const p of S.pl) if (!p.out && S.e.updP) S.e.updP(S, p, dt, IN[p.slot]);
    fxUpdate(dt);
    const alive = S.pl.filter(p => !p.out && !p.fin).length;
    if (S.t >= S.T || S.done || alive === 0 || (S.e.lastAlive && S.n > 1 && S.pl.filter(p => !p.out).length <= 1)) finishMini(S);
    return;
  }
  if (S.phase === 'end') { fxUpdate(dt); if (S.pt > 2.6 && (S.pl.some(p => !p.bot && IN[p.slot].aP) || MOUSE.click || S.pt > 6 || S.opt.fast)) { const cb = S.opt.onEnd; MG = null; soloInput = false; cb && cb(S.res, S); } }
}
function finishMini(S) {
  S.phase = 'end'; S.pt = 0; S.e.final && S.e.final(S);
  const low = S.e.low || S.g.low;
  const val = p => (low ? -p.sc : p.sc);
  let ord;
  if (S.opt.coop) { // все вместе против цели
    const sum = S.pl.reduce((a, p) => a + p.sc, 0); S.coopOk = sum >= S.opt.coop; S.res = S.pl.map(p => ({ i: p.i, place: S.coopOk ? 1 : 2, sc: p.sc }));
  } else if (S.opt.teams) { // команды: сравниваем средний счёт (2 на 2 и 1 против 3)
    const tv = [0, 0], tn = [0, 0]; S.pl.forEach(p => { tv[p.team] += val(p); tn[p.team]++; }); tv[0] /= tn[0] || 1; tv[1] /= tn[1] || 1; if (S.opt.vs1) tv[0] *= .9; const wt = Math.abs(tv[0] - tv[1]) < 1e-9 ? -1 : tv[0] > tv[1] ? 0 : 1;
    S.res = S.pl.map(p => ({ i: p.i, place: wt < 0 ? 1 : p.team === wt ? 1 : 2, sc: p.sc })); S.teamWin = wt;
  } else {
    ord = [...S.pl].sort((a, b) => val(b) - val(a));
    S.res = S.pl.map(p => ({ i: p.i, place: 1 + ord.filter(q => val(q) > val(p)).length, sc: p.sc }));
  }
  if (S.opt.trial) { SFX.ok(); return; }
  S.opt.onFinish && S.opt.onFinish(S); ACH.mini(S); SFX.win(); if (!S.opt.arcade) partyMedals(S);
  S.pl.forEach(p => { if (S.res[p.i].place === 1) burst(p.box.x + p.box.w / 2, p.box.y + 60, PC[p.slot], 26, 240); });
  SV.stats.games++; save();
}
// ---------- рисование каркаса ----------
function miniDraw() {
  const S = MG, w = WORLDS[S.g.world] || WORLDS.studio, t = S.pt;
  g.fillStyle = SV.set.dark ? '#1B1E23' : w.bg; g.fillRect(0, 0, W, H);
  // верхняя строка
  txt(tr(S.g.name[0], S.g.name[1]), 28, 42, 26, SV.set.dark ? '#fff' : C.ink, 'left', FD);
  g.font = `800 26px ${FD}`; const tw = g.measureText(tr(S.g.name[0], S.g.name[1])).width;
  g.font = `600 13px ${FT}`; box(44 + tw, 28, g.measureText(tr(w.n[0], w.n[1])).width + 24, 28, 14, w.col); txt(tr(w.n[0], w.n[1]), 44 + tw + 12, 42, 13, '#fff', 'left', FT, 600);
  if (S.tag) { g.font = `600 13px ${FT}`; txt(S.tag, 44 + tw + g.measureText(tr(w.n[0], w.n[1])).width + 40, 42, 13, SV.set.dark ? '#9AA1AB' : C.soft, 'left', FT, 600); }
  if (S.phase === 'play' || S.phase === 'end') {
    const left = Math.max(0, S.T - S.t), tw2 = 160;
    box(W - 20 - tw2, 26, tw2, 32, 16, SV.set.dark ? '#2B3037' : C.card);
    box(W - 20 - tw2, 26, tw2 * (left / S.T), 32, 16, left < 5 ? '#E5484D' : w.col);
    txt(Math.ceil(left) + tr(' с', ' s'), W - 20 - tw2 / 2, 43, 15, left / S.T > .5 ? '#fff' : (SV.set.dark ? '#fff' : C.ink), 'center', FD);
  }
  // площадки игроков
  if (!S.e.shared) for (const p of S.pl) laneFrame(S, p);
  else { box(S.A.x, S.A.y, S.A.w, S.A.h, 22, SV.set.dark ? '#262A31' : C.card); }
  if (S.phase !== 'intro') { S.e.draw(S); if (S.e.drawP) for (const p of S.pl) { g.save(); rr(p.box.x, p.box.y, p.box.w, p.box.h, 20); g.clip(); S.e.drawP(S, p, p.L); g.restore(); } }
  if (S.e.shared) sharedHud(S);
  for (const p of S.pl) if (p.out && !S.e.shared) { g.fillStyle = 'rgba(231,233,236,.7)'; rr(p.box.x, p.box.y + 50, p.box.w, p.box.h - 50, 20); g.fill(); txt(tr('Выбыл', 'Out'), p.box.x + p.box.w / 2, p.box.y + p.box.h / 2, 22, C.soft, 'center', FD); }
  fxDraw();
  if (S.phase === 'intro') introCard(S);
  if (S.phase === 'count') { const n = 3 - Math.floor(S.pt / .5); g.fillStyle = 'rgba(21,23,27,.25)'; g.fillRect(0, 0, W, H); const k = (S.pt % .5) / .5; txt(n > 0 ? n : tr('Старт!', 'Go!'), W / 2, H / 2, 140 - k * 30, '#fff', 'center', FD); }
  if (S.phase === 'end') endCard(S);
}
function laneFrame(S, p) {
  const b = p.box, dk = SV.set.dark;
  box(b.x, b.y, b.w, b.h, 20, dk ? '#262A31' : C.card);
  g.fillStyle = PC[p.slot]; rr(b.x, b.y, b.w, 6, 3); g.fill();
  if (S.e.rows) { drawHero(p.hero, b.x + 40, b.y + b.h / 2 - 6, .8, 0, S.t); txt(fmtSc(S, p), b.x + 86, b.y + b.h / 2, 22, dk ? '#fff' : C.ink, 'left', FD); return; }
  drawHero(p.hero, b.x + 32, b.y + 30, .55, p.fin ? 1 : 0, S.t + p.i);
  if (p.bot) txt((p.nick || tr('Бот', 'Bot')) + ' ' + '★'.repeat(p.bot), b.x + 58, b.y + 30, 14, PC[p.slot], 'left', FT, 600); else drawNick(p, b.x + 58, b.y + 30, 14); playerMark(p.slot, b.x + 18, b.y + 14, 6);
  txt(fmtSc(S, p), b.x + b.w - 16, b.y + 30, 22, dk ? '#fff' : C.ink, 'right', FD);
}
function fmtSc(S, p) { return S.e.fmt ? S.e.fmt(S, p) : String(Math.round(p.sc)); }
function sharedHud(S) {
  const n = S.n; S.pl.forEach((p, i) => { const x = 40 + i * 170, y = 110; box(x, y - 20, 156, 40, 20, 'rgba(255,255,255,.85)'); drawHero(p.hero, x + 22, y - 2, .45, 0, S.t); txt(fmtSc(S, p), x + 140, y, 18, p.out ? C.soft : PC[p.slot], 'right', FD); if (p.out) line(x + 50, y, x + 140, y, C.soft, 2); });
}
function introCard(S) {
  const dk = SV.set.dark, x = 220, y = 110, w = W - 440, h = 500;
  g.fillStyle = 'rgba(21,23,27,.35)'; g.fillRect(0, 0, W, H);
  box(x, y, w, h, 28, dk ? '#22262C' : C.card);
  const wd = WORLDS[S.g.world];
  g.save(); rr(x, y, w, h, 28); g.clip(); g.fillStyle = wd.col; g.fillRect(x, y, w, 10); g.restore();
  txt(tr(S.g.name[0], S.g.name[1]), x + 48, y + 72, 40, dk ? '#fff' : C.ink, 'left', FD);
  wrapText(tr(S.g.how[0], S.g.how[1]), x + 48, y + 130, w - 330, 21, dk ? '#D5D9DF' : C.ink2, 30);
  // иллюстрация: главные предметы игры
  const its = S.g.icons || S.g.good || [S.g.item || 'star'];
  box(x + w - 270, y + 100, 220, 200, 22, dk ? '#2B3037' : '#E7E9EC');
  its.slice(0, 3).forEach((k, i) => IT[k] && IT[k](x + w - 160 + (i - (Math.min(3, its.length) - 1) / 2) * 66, y + 190 + (SV.set.calm ? 0 : Math.sin(S.pt * 3 + i) * 6), its.length > 1 ? 1.5 : 2.4));
  if (Array.isArray(S.g.bad)) S.g.bad.slice(0, 2).forEach((k, i) => { IT[k] && IT[k](x + w - 190 + i * 60, y + 262, .9); });
  // кнопки
  const k = S.e.keys || 'a';
  txt(tr('Управление', 'Controls'), x + 48, y + 330, 15, C.soft, 'left', FT, 600);
  const kn = { a: tr('действие', 'action'), lr: tr('влево / вправо', 'left / right'), lra: tr('влево / вправо + действие', 'left / right + action') }[k];
  txt(kn, x + 48, y + 358, 19, dk ? '#fff' : C.ink, 'left', FT, 600);
  if (S.opt.trial) txt(tr('Пробный раунд: 10 секунд, очки не считаются', 'Practice: 10 seconds, no score'), x + w - 48, y + 358, 15, C.hot, 'right', FT, 600); else if (S.pl.some(p => !p.bot)) txt(tr('← пробный раунд', '← practice round'), x + w - 48, y + 358, 15, C.soft, 'right', FT, 600);
  if (S.opt.coop) txt(tr('Кооп: наберите вместе ', 'Co-op: score together ') + S.opt.coop, x + 48, y + 300, 16, C.hot, 'left', FT, 700); if (S.opt.vs1) txt(tr('1 против 3: ', '1 vs 3: ') + pname(S.pl.find(p => p.team === 0)) + tr(' против всех', ' against everyone'), x + 48, y + 300, 16, C.hot, 'left', FT, 700);
  S.pl.forEach((p, i) => {
    const px = x + 48 + i * 150, py = y + 420;
    box(px, py - 30, 136, 62, 18, p.ready ? PC[p.slot] : (dk ? '#2B3037' : '#E7E9EC'));
    drawHero(p.hero, px + 28, py - 2, .5, p.ready ? 1 : 0, S.pt + i);
    txt(p.bot ? tr('бот', 'bot') : (soloInput ? 'W / ↑ / ' + tr('клик', 'click') : KEYS[p.slot].name), px + 54, py - 8, 13, p.ready ? '#fff' : C.ink2, 'left', FT, 600);
    txt(p.ready ? tr('готов', 'ready') : tr('жми', 'press'), px + 54, py + 12, 13, p.ready ? '#fff' : C.soft, 'left', FT, 500);
  });
}
function endCard(S) {
  const a = Math.min(1, S.pt * 3);
  g.fillStyle = `rgba(21,23,27,${.35 * a})`; g.fillRect(0, 0, W, H);
  const x = 340, y = 150, w = W - 680, h = 420; box(x, y + (1 - ease(a)) * 40, w, h, 28, C.card);
  let title = tr('Итоги', 'Results'); if (S.opt.teams) title = S.teamWin < 0 ? tr('Ничья', 'Draw') : S.opt.vs1 ? (S.teamWin === 0 ? tr('Одиночка победил!', 'The loner wins!') : tr('Тройка победила!', 'The trio wins!')) : tr('Победила команда ', 'Team wins: ') + (S.teamWin + 1); if (S.opt.coop) title = S.coopOk ? tr('Вместе справились!', 'Done together!') : tr('Не хватило очков', 'Not enough points'); if (S.opt.trial) title = tr('Пробный раунд окончен', 'Practice is over'); if (S.g.boss) title = S.bossDead ? tr('Босс повержен!', 'Boss defeated!') : tr('Босс устоял', 'The boss survived');
  txt(title, x + 40, y + 60, 30, C.ink, 'left', FD);
  const ord = [...S.res].sort((a, b) => a.place - b.place);
  ord.forEach((r, k) => {
    const p = S.pl[r.i], yy = y + 120 + k * 62;
    box(x + 30, yy - 26, w - 60, 52, 16, r.place === 1 ? '#FCE3CF' : '#ECEEF0');
    txt(r.place, x + 58, yy, 24, r.place === 1 ? C.hot : C.soft, 'center', FD);
    drawHero(p.hero, x + 110, yy - 4, .55, r.place === 1 ? 1 : r.place === S.n ? -1 : 0, S.pt);
    txt(pname(p) + (p.bot ? '' : ' · P' + (p.slot + 1)), x + 146, yy, 18, C.ink, 'left', FT, 600);
    txt(fmtSc(S, p), x + w - 60, yy, 20, PC[p.slot], 'right', FD);
  });
  if (S.n === 1 && S.medal != null) txt([tr('Без медали', 'No medal'), tr('Бронза', 'Bronze'), tr('Серебро', 'Silver'), tr('Золото', 'Gold')][S.medal] + (S.newRec ? tr(' · новый рекорд!', ' · new record!') : ''), x + 40, y + h - 70, 20, S.medal ? C.hot : C.soft, 'left', FD);
  if (S.pt > 2.6) txt(tr('Нажми действие, чтобы продолжить', 'Press action to continue'), x + w / 2, y + h - 30, 15, C.soft, 'center', FT, 500);
  drawReplay(S, x + w + 20, y + 40);
}
// помощники для механик
function laneItem(name, x, y, s) { (IT[name] || IT.star)(x, y, s); }
function botEvery(p, sec) { p.bt.cd -= 1 / 60; if (p.bt.cd <= 0) { p.bt.cd = sec; return true; } return false; }
