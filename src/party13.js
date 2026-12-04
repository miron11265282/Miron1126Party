// 1.3: голосование, боссы, 1 против 3, кооп, повтор момента, медали в вечеринке, любимые, мини-игра дня
// ---------- какую мини-игру играть после раунда ----------
function beginPartyMini() {
  const P = PT, n = P.pl.length, blue = P.pl.filter(p => p.land === 'blue').length;
  if (P.turn % 5 === 0 && n > 1) { const gm = pick(GAMES.filter(g => g.boss)); say(['Внимание! На доску вышел босс!', 'Look out! A boss is here!']); SFX.bad(); startPartyMini(gm, { boss: 1 }); return; }
  let plan = {};
  if (!P.teams && n === 4 && (blue === 1 || blue === 3) && Math.random() < .5) { const solo = P.pl.find(p => (p.land === 'blue') === (blue === 1)); plan = { vs1: 1, solo }; }
  else if (n > 1 && P.turn % 7 === 3) plan = { coop: 1 };
  const cands = []; const fit = g => !(plan.coop && (ENG[g.eng].shared || ENG[g.eng].low || g.low));
  for (let i = 0; i < 12 && cands.length < 3; i++) { const g = pickGame(n); if (fit(g) && !cands.includes(g)) cands.push(g); }
  if (!cands.length) cands.push(pickGame(n));
  if (plan.coop) { const g0 = cands[0], med = g0.med || ENG[g0.eng].med || [1, 2, 3]; plan.coop = Math.max(1, Math.round(med[0] * n * .85)); }
  const humans = P.pl.filter(p => !p.bot);
  if (SV.set.vote !== false && humans.length && cands.length > 1) { P.vote = { cands, plan, sel: {}, lock: {}, t: 0 }; P.pl.forEach(p => { P.vote.sel[p.i] = 1 % cands.length; }); go('vote'); return; }
  startPartyMini(cands[0], plan);
}
function voteUpdate(P, dt) {
  const V = P.vote; V.t += dt; const n = V.cands.length;
  P.pl.forEach(p => {
    if (V.lock[p.i]) return;
    if (p.bot) { if (V.t > .8 + p.i * .35) { V.sel[p.i] = Math.floor(Math.random() * n); V.lock[p.i] = 1; } return; }
    const k = IN[p.slot]; if (k.lP) { V.sel[p.i] = (V.sel[p.i] + n - 1) % n; SFX.tick(); } if (k.rP) { V.sel[p.i] = (V.sel[p.i] + 1) % n; SFX.tick(); } if (k.aP && V.t > .4) { V.lock[p.i] = 1; SFX.ok(); }
    if (MOUSE.click && p.slot === 0 && V.hit) { const h = V.hit.find(r => MOUSE.x >= r.x && MOUSE.x <= r.x + r.w && MOUSE.y >= r.y && MOUSE.y <= r.y + r.h); if (h) { V.sel[p.i] = h.i; V.lock[p.i] = 1; SFX.ok(); } }
  });
  if (P.pl.every(p => V.lock[p.i]) || V.t > 8) {
    if (V.done == null) { const votes = V.cands.map((c, i) => P.pl.filter(p => V.sel[p.i] === i).length); const mx = Math.max(...votes); V.done = pick(votes.map((v, i) => i).filter(i => votes[i] === mx)); V.dt = 0; SFX.star(); }
    V.dt += dt; if (V.dt > 1.1) { const gm = V.cands[V.done]; const plan = V.plan; P.vote = null; go('mini'); startPartyMini(gm, plan); }
  }
}
function drawVote(P) {
  const V = P.vote; if (!V) return; const cx = W / 2, n = V.cands.length, cw = 250, x0 = cx - (n * cw + (n - 1) * 16) / 2; V.hit = [];
  g.fillStyle = 'rgba(21,23,27,.35)'; g.fillRect(0, 0, W, H); box(cx - 440, 150, 880, 420, 28, '#fff');
  txt(tr('Голосуем за мини-игру', 'Vote for the mini-game'), cx, 200, 26, C.ink, 'center', FD);
  const sub = V.plan.coop ? tr('Кооп: все вместе против цели', 'Co-op: everyone against the goal') : V.plan.vs1 ? pname(V.plan.solo) + tr(' один против всех', ' alone against everyone') : tr('← → выбрать, действие — голос', '← → choose, action to vote');
  txt(sub, cx, 236, 15, V.plan.coop || V.plan.vs1 ? C.hot : C.soft, 'center', FT, 600);
  V.cands.forEach((gm, i) => { const x = x0 + i * (cw + 16), y = 270, win = V.done === i, wd = WORLDS[gm.world]; V.hit.push({ x, y, w: cw, h: 250, i });
    box(x, y, cw, 250, 22, win ? '#FFF1E6' : '#F2F3F5', win ? C.hot : null, 4); g.save(); rr(x, y, cw, 250, 22); g.clip(); g.fillStyle = wd.col; g.fillRect(x, y, cw, 8); g.restore();
    const its = gm.icons || gm.good || gm.pool || gm.load || [gm.item || gm.goal || gm.proj || gm.detail || gm.big || gm.face || gm.scene || gm.base || gm.catcher || 'star'].filter(k => IT[k]); its.slice(0, 2).forEach((k, j) => laneItem(k, x + cw / 2 + (j - (Math.min(2, its.length) - 1) / 2) * 60, y + 80, 1.3));
    wrapText(tr(gm.name[0], gm.name[1]), x + cw / 2, y + 150, cw - 30, 18, C.ink, 22, 'center'); txt(tr(wd.n[0], wd.n[1]), x + cw / 2, y + 196, 12, C.soft, 'center', FT, 600);
    P.pl.forEach((p, k) => { if (V.sel[p.i] !== i) return; const px = x + 30 + k * 34, py = y + 226; circ(px, py, 13, V.lock[p.i] ? PC[p.slot] : '#fff', PC[p.slot], 3); if (V.lock[p.i]) txt('✓', px, py + 1, 13, '#fff', 'center', FD); }); });
  txt(Math.max(0, Math.ceil(8 - V.t)) + tr(' с', ' s'), cx + 400, 200, 16, C.soft, 'right', FD);
}

// ---------- повтор лучшего момента ----------
const REC_W = 300, REC_H = 169;
function recTick(S, dt) {
  if (SV.set.replay === false || S.opt.trial) return; S.recT += dt; if (S.recT < .1) return; S.recT = 0;
  const c = document.createElement('canvas'); c.width = REC_W; c.height = REC_H; c.getContext('2d').drawImage(cv, 0, 0, REC_W, REC_H);
  S.rec.push(c); if (S.rec.length > 30) S.rec.shift();
  // прирост лучшего игрока за последние 1,5 секунды
  S.hist.push(S.pl.map(p => p.sc)); if (S.hist.length > 15) S.hist.shift();
  const old = S.hist[0], gain = Math.max(...S.pl.map((p, i) => Math.abs(p.sc - old[i]) / (Math.abs(old[i]) + 3)));
  if (gain > S.recGain && S.rec.length >= 15) { S.recGain = gain; S.recBest = S.rec.slice(); S.recLate = 8; }
  if (S.recLate > 0) { S.recLate--; if (S.recBest) S.recBest.push(c); if (S.recBest.length > 36) S.recBest.shift(); }
}
function drawReplay(S, x, y) {
  if (SV.set.replay === false || S.opt.trial) return; const fr = S.recBest || S.rec; if (fr.length < 10) return;
  const i = Math.floor(S.pt * 6) % fr.length; box(x - 6, y - 34, REC_W + 12, REC_H + 46, 18, C.card);
  txt(tr('Лучший момент', 'Best moment'), x + 4, y - 16, 14, C.ink, 'left', FD); txt(tr('повтор ×0,6', 'replay ×0.6'), x + REC_W - 4, y - 16, 12, C.soft, 'right', FT, 600);
  g.save(); rr(x, y, REC_W, REC_H, 12); g.clip(); g.drawImage(fr[i], x, y, REC_W, REC_H); g.restore(); circ(x + 14, y + 14, 5, '#E5484D');
}

// ---------- медали и в вечеринке, не только в аркаде ----------
const MED_N = () => [tr('Без медали', 'No medal'), tr('Бронза', 'Bronze'), tr('Серебро', 'Silver'), tr('Золото', 'Gold')];
function partyMedals(S) {
  if (S.opt.trial) return; const med = S.g.med || S.e.med || [1, 2, 3], low = S.e.low || S.g.low;
  S.pl.forEach(p => { if (p.bot) return; let m = 0; med.forEach((v, i) => { if (low ? p.sc <= v && p.sc > 0 : p.sc >= v) m = i + 1; }); const was = SV.med[S.g.id] || 0;
    if (m > was) { SV.med[S.g.id] = m; SV.coins += (m - was) * 2; toast(tr('Медаль: ', 'Medal: ') + MED_N()[m], tr(S.g.name[0], S.g.name[1]) + ' · ' + pname(p)); } });
  save();
}

// ---------- мини-игра дня ----------
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dayGame() { const k = dayKey(); let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const pool = GAMES.filter(g => !g.boss && inSeason(g)); return pool[h % pool.length]; }
function playDay() {
  const gm = dayGame(); hidePlay(); APP.scene = 'mini'; SV.slotProf[0] = SV.cur;
  startMini(gm, [{ slot: 0, hero: curProf().hero, bot: 0, nick: curProf().nick }], { arcade: 1, onFinish: S => {
    const p = S.pl[0], med = gm.med || S.e.med || [1, 2, 3]; let m = 0; med.forEach((v, i) => { if (p.sc >= v) m = i + 1; }); S.medal = m;
    const old = SV.rec[gm.id]; if (old == null || p.sc > old) { SV.rec[gm.id] = p.sc; S.newRec = old != null; }
    const was = SV.med[gm.id] || 0; if (m > was) SV.med[gm.id] = m;
    if (SV.dayDone !== dayKey()) { SV.dayDone = dayKey(); SV.coins += 10; cnt('dayGames'); toast(tr('Мини-игра дня', 'Game of the day'), tr('+10 монет. Завтра будет новая.', '+10 coins. A new one tomorrow.')); }
    save();
  }, onEnd: () => APP.goMenu() });
}
