// Меню, аркада, свободная игра, герои, настройки и главный цикл
'use strict';
const APP = { scene: 'menu', screen: 'main', paused: false };
const $ui = () => document.getElementById('ui');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MED = ['', '#B87333', '#9AA1AB', '#F2B705'];
const ARCADE_COST = 2;
let SETUP = { n: 1, slots: [{ hero: 0, bot: 0 }, { hero: 1, bot: 2 }, { hero: 2, bot: 2 }, { hero: 3, bot: 2 }], board: 0, turns: 20, cost: 20, mode: 'party' };

function heroCanvas(id, size, mood, cos) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const old = g; g = c.getContext('2d'); g.scale(size / 55, size / 55); COS_CUR = cos || null; drawHero(id, 55, 64, 1.2, mood || 0, 0); COS_CUR = null; g = old; return c; }
function screen(html, after) {
  const r = $ui(); r.innerHTML = `<div class="scr"><div class="in">${html}</div></div>`; after && after(r); const f = r.querySelector('[autofocus]') || r.querySelector('button'); f && f.focus({ preventScroll: true });
  r.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { SFX.tick(); APP.goMenu(); });
}
APP.goMenu = function () { APP.scene = 'menu'; MG = null; PT = null; soloInput = false; document.body.classList.remove('play'); document.getElementById('pause').style.display = 'none'; showMain(); };
function hidePlay() { $ui().innerHTML = ''; document.body.classList.add('play'); document.getElementById('pause').style.display = 'block'; }
// ---------- настройка вечеринки ----------
function showSetup() {
  APP.screen = 'setup';
  const own = SV.heroes;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Вечеринка', 'Party')}</h2><span class="sp"></span><span class="lbl">${tr('Людей за клавиатурой', 'Humans')}</span><div class="tabs" id="hn">${[1, 2, 3, 4].map(n => `<button class="tab" data-n="${n}" aria-pressed="${SETUP.n === n}">${n}</button>`).join('')}</div></div>
  <div class="slots" id="slots"></div>
  <p class="lbl" style="margin:16px 0 8px">${tr('Доска', 'Board')}</p><div class="boards" id="bds">${BOARDS.map((b, i) => `<button class="bd" data-b="${i}" aria-pressed="${SETUP.board === i}" style="border-color:${b.col || WORLDS[b.world].col}">${tr(b.n[0], b.n[1])}</button>`).join('')}</div>
  <div class="opts"><span class="lbl">${tr('Режим', 'Mode')}</span><div class="tabs" id="md">${[['party', tr('Обычная', 'Classic')], ['teams', tr('2 на 2', '2 vs 2')], ['minis', tr('Только мини-игры', 'Mini-games only')], ['city', tr('Город', 'City') + ' ✦']].map(m => `<button class="tab" data-m="${m[0]}" aria-pressed="${SETUP.mode === m[0]}">${m[1]}</button>`).join('')}</div>
  <span class="lbl">${tr('Ходов', 'Turns')}</span><div class="tabs" id="tn">${[5, 10, 20, 30].map(n => `<button class="tab" data-t="${n}" aria-pressed="${SETUP.turns === n}" title="${n === 5 ? tr('Быстрая вечеринка', 'Quick party') : ''}">${n}${n === 5 ? ' ⚡' : ''}</button>`).join('')}</div>
  <span class="lbl">${tr('Звезда', 'Star')}</span><div class="tabs" id="sc">${[10, 20, 30].map(n => `<button class="tab" data-c="${n}" aria-pressed="${SETUP.cost === n}">${n}</button>`).join('')}</div></div>
  <div class="opts" style="margin-top:14px"><span class="soft" id="mdh"></span><span class="sp"></span><button class="go" id="go">${tr('Начать', 'Start')}</button></div>`, r => {
    const draw = () => {
      const box = r.querySelector('#slots'); box.innerHTML = '';
      SETUP.slots.forEach((s, i) => {
        const human = i < SETUP.n; s.bot = human ? 0 : (s.bot || 2);
        const d = document.createElement('div'); d.className = 'slot'; d.style.borderTopColor = PC[i];
        d.innerHTML = `<span class="lbl">${human ? 'P' + (i + 1) + ' · ' + KEYS[i].name : tr('Бот', 'Bot')}</span>`;
        const row = document.createElement('div'); row.className = 'row';
        const pv = document.createElement('button'), nx = document.createElement('button'); pv.className = nx.className = 'sq'; pv.textContent = '‹'; nx.textContent = '›'; pv.setAttribute('aria-label', tr('Предыдущий герой', 'Previous hero')); nx.setAttribute('aria-label', tr('Следующий герой', 'Next hero'));
        const cyc = dir => { let h = s.hero; for (let k = 0; k < HEROES.length; k++) { h = (h + dir + HEROES.length) % HEROES.length; if (own.includes(h) && !SETUP.slots.some((o, j) => j !== i && o.hero === h)) break; } s.hero = h; const sp = i < SETUP.n && slotProfile(i); if (sp) { sp.hero = h; save(); } SFX.tick(); draw(); };
        pv.onclick = () => cyc(-1); nx.onclick = () => cyc(1);
        row.append(pv, heroCanvas(s.hero, 60), nx); d.append(row);
        if (human) {
          const pr = slotProfile(i);
          const sel = document.createElement('select'); sel.className = 'nick'; sel.name = 'prof' + i; sel.setAttribute('aria-label', tr('Профиль игрока ', 'Player profile ') + (i + 1));
          SV.profiles.forEach((p, k) => { const o = document.createElement('option'); o.value = k; o.textContent = (p.nick || HEROES[p.hero].n[LANG === 'en' ? 1 : 0]) + ' · ' + tr('ур. ', 'lv ') + levelOf(p.xp).l; sel.append(o); });
          const og = document.createElement('option'); og.value = -1; og.textContent = tr('Гость', 'Guest'); sel.append(og); sel.value = SV.slotProf[i];
          sel.onchange = () => { const v = +sel.value; SV.slotProf.forEach((x, j) => { if (j !== i && x === v && v >= 0) SV.slotProf[j] = -1; }); SV.slotProf[i] = v; const np = slotProfile(i); if (np && !SETUP.slots.some((o, j) => j !== i && o.hero === np.hero)) s.hero = np.hero; save(); SFX.tick(); draw(); };
          sel.onkeydown = e => e.stopPropagation(); d.append(sel);
          if (!pr) {
            const nr = document.createElement('div'); nr.className = 'row';
            const inp = document.createElement('input'); inp.className = 'nick'; inp.maxLength = 14; inp.name = 'nick' + i; inp.autocomplete = 'off'; inp.spellcheck = false;
            inp.placeholder = HEROES[s.hero].n[LANG === 'en' ? 1 : 0] + '…'; inp.value = SV.nicks[i] || ''; inp.setAttribute('aria-label', tr('Ник гостя ', 'Guest nickname ') + (i + 1));
            inp.oninput = () => { SV.nicks[i] = cleanNick(inp.value); save(); };
            inp.onkeydown = e => e.stopPropagation();
            const rb = document.createElement('button'); rb.className = 'sq'; rb.textContent = '?'; rb.title = tr('Случайный ник', 'Random nickname'); rb.setAttribute('aria-label', rb.title);
            rb.onclick = () => { let n; do n = pick(NICKS); while (SV.nicks.includes(n)); SV.nicks[i] = inp.value = n; save(); SFX.tick(); };
            nr.append(inp, rb); d.append(nr);
          }
        } else {
          const nr = document.createElement('div'); nr.className = 'row';
          const inp = document.createElement('input'); inp.className = 'nick'; inp.maxLength = 14; inp.name = 'bot' + i; inp.autocomplete = 'off'; inp.spellcheck = false;
          inp.placeholder = tr('Случайный ник…', 'Random nickname…'); inp.value = SV.botNicks[i] || ''; inp.setAttribute('aria-label', tr('Ник бота ', 'Bot nickname ') + (i + 1));
          inp.oninput = () => { SV.botNicks[i] = cleanNick(inp.value); save(); }; inp.onkeydown = e => e.stopPropagation(); nr.append(inp); d.append(nr);
        }
        if (!human) { const b = document.createElement('button'); b.className = 'who'; b.textContent = tr('Сложность: ', 'Level: ') + ['', tr('лёгкий', 'easy'), tr('средний', 'normal'), tr('сильный', 'hard')][s.bot]; b.onclick = () => { s.bot = s.bot % 3 + 1; SFX.tick(); draw(); }; d.append(b); }
        box.append(d);
      });
    };
    draw();
    r.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { SETUP.n = +b.dataset.n; r.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); draw(); });
    r.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { SETUP.board = +b.dataset.b; r.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); });
    r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { SETUP.turns = +b.dataset.t; r.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); });
    const hint = () => { r.querySelector('#mdh').textContent = { party: tr('Доска, звёзды и мини-игра после каждого раунда.', 'Board, stars and a mini-game after every round.'), teams: tr('P1 и P2 против P3 и P4 всю партию. Побеждает команда с большим числом звёзд.', 'P1 & P2 against P3 & P4 all game. The team with more stars wins.'), minis: tr('Без доски: 10 мини-игр подряд, очки 4 / 2 / 1.', 'No board: 10 mini-games in a row, 4 / 2 / 1 points.'), city: tr('Объёмный город: покупай участки с мини-играми, строй дома и башни. Гость платит аренду или бросает вызов в твоей игре. Побеждает самый богатый.', 'A 3D city: buy lots with mini-games, build houses and towers. Guests pay rent or challenge you in your game. The richest wins.') }[SETUP.mode]; r.querySelectorAll('#tn button, #sc button, #bds button').forEach(b => b.disabled = SETUP.mode === 'minis' || (SETUP.mode === 'city' && !b.dataset.t)); };
    hint();
    r.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { SETUP.mode = b.dataset.m; r.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); hint(); });
    r.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { SETUP.cost = +b.dataset.c; r.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); });
    r.querySelector('#go').onclick = () => { SFX.go(); const pl = SETUP.slots.map((s, i) => ({ slot: i, hero: s.hero, bot: i < SETUP.n ? 0 : s.bot, nick: slotNick(i, i >= SETUP.n) }));
      if (SETUP.mode === 'minis') { startMarathon(pl, 10); return; }
      if (SETUP.mode === 'city') { startCity(pl, Math.min(SETUP.turns, 20)); return; }
      if (SETUP.turns === 5) cnt('quick'); if (SETUP.mode === 'teams') cnt('teamParty');
      hidePlay(); startParty({ board: SETUP.board, turns: SETUP.turns, cost: SETUP.cost, teams: SETUP.mode === 'teams', pl }); };
  });
}

// ---------- аркада и свободная игра ----------
let GRID_F = 'all';
function showGrid(mode) {
  APP.screen = mode; const arc = mode === 'arcade';
  const worlds = ['all', 'fav', ...Object.keys(WORLDS)]; SV.fav = SV.fav || {};
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${arc ? tr('Мини-аркада', 'Mini arcade') : tr('Свободная игра', 'Free play')}</h2><span class="sp"></span>
  ${arc ? `<span class="pill">${tr('Вход', 'Entry')} <b>${ARCADE_COST}</b> · ${tr('у тебя', 'you have')} <b>${SV.coins}</b></span>` : `<span class="lbl">${tr('Игроков', 'Players')}</span><div class="tabs" id="fn">${[1, 2, 3, 4].map(n => `<button class="tab" data-n="${n}" aria-pressed="${SETUP.n === n}">${n}</button>`).join('')}</div>`}</div>
  <div class="tabs" style="margin-bottom:14px">${worlds.map(w => `<button class="tab" data-w="${w}" aria-pressed="${GRID_F === w}">${w === 'all' ? tr('Все', 'All') + ' ' + GAMES.filter(g => !g.boss).length : w === 'fav' ? '♥ ' + tr('Любимые', 'Favourites') : tr(WORLDS[w].n[0], WORLDS[w].n[1])}</button>`).join('')}
  ${arc ? '' : `<span class="lbl" style="margin-left:auto;align-self:center">${tr('X — убрать из вечеринки · F — в любимые', 'X — exclude from party · F — favourite')}</span>`}</div>
  <div class="grid" id="gr"></div>`, r => {
    const fill = () => { const gr = r.querySelector('#gr'); gr.innerHTML = '';
      GAMES.filter(gm => !gm.boss && (GRID_F === 'all' || (GRID_F === 'fav' ? SV.fav[gm.id] : gm.world === GRID_F))).forEach(gm => {
        const b = document.createElement('button'); b.className = 'cab' + (SV.off[gm.id] ? ' off' : ''); const m = SV.med[gm.id] || 0, rec = SV.rec[gm.id];
        b.innerHTML = `<i class="w" style="background:${WORLDS[gm.world].col}"></i><b>${esc(tr(gm.name[0], gm.name[1]))}</b>${m ? `<em style="color:${MED[m]}">●</em>` : ''}<span class="fav${SV.fav[gm.id] ? ' on' : ''}" title="${tr('В любимые', 'Favourite')}">♥</span><span>${arc ? (rec != null ? tr('Рекорд ', 'Best ') + Math.round(rec) : tr('Ещё не играл', 'Not played yet')) : tr(WORLDS[gm.world].n[0], WORLDS[gm.world].n[1]) + (SV.off[gm.id] ? tr(' · выключена', ' · off') : '')}</span>`;
        b.onclick = e => { if (e.target.classList.contains('fav')) { SV.fav[gm.id] ? delete SV.fav[gm.id] : SV.fav[gm.id] = 1; save(); SFX.tick(); fill(); return; } if (arc) playArcade(gm); else playFree(gm); };
        b.onkeydown = e => { if (e.key === 'f' || e.key === 'а') { e.preventDefault(); SV.fav[gm.id] ? delete SV.fav[gm.id] : SV.fav[gm.id] = 1; save(); SFX.tick(); fill(); r.querySelector(`[data-id="${gm.id}"]`)?.focus(); return; } if (!arc && (e.key === 'x' || e.key === 'Delete')) { e.preventDefault(); b.oncontextmenu(e); } };
        b.dataset.id = gm.id;
        b.oncontextmenu = e => { e.preventDefault(); if (arc) return; SV.off[gm.id] = !SV.off[gm.id]; if (!SV.off[gm.id]) delete SV.off[gm.id]; save(); fill(); };
        gr.append(b); }); };
    fill();
    r.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { GRID_F = b.dataset.w; r.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); fill(); });
    r.querySelectorAll('#fn [data-n]').forEach(b => b.onclick = () => { SETUP.n = +b.dataset.n; r.querySelectorAll('#fn [data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  });
}
function playArcade(gm) {
  if (SV.coins < ARCADE_COST) { modal(tr('Не хватает монет', 'Not enough coins'), tr('Монеты дают за вечеринки и медали. Сыграй вечеринку или свободную игру.', 'Coins come from parties and medals. Play a party or free play.')); return; }
  SV.coins -= ARCADE_COST; save(); SFX.coin(); hidePlay(); APP.scene = 'mini';
  SV.slotProf[0] = SV.cur; startMini(gm, [{ slot: 0, hero: curProf().hero, bot: 0, nick: curProf().nick }], { arcade: 1, onFinish: S => {
    const p = S.pl[0], med = gm.med || S.e.med || [1, 2, 3]; let m = 0; med.forEach((v, i) => { if (p.sc >= v) m = i + 1; }); S.medal = m;
    const old = SV.rec[gm.id]; if (old == null || p.sc > old) { SV.rec[gm.id] = p.sc; S.newRec = old != null; }
    const was = SV.med[gm.id] || 0; if (m > was) { SV.med[gm.id] = m; SV.coins += (m - was) * 4; } SV.coins += m; save();
  }, onEnd: () => { APP.goMenu(); showGrid('arcade'); } });
}
function playFree(gm) {
  hidePlay(); APP.scene = 'mini'; const n = SETUP.n;
  const pl = [0, 1, 2, 3].map(i => ({ slot: i, hero: SETUP.slots[i].hero, bot: i < n ? 0 : (SETUP.slots[i].bot || 2), nick: slotNick(i, i >= n) }));
  startMini(gm, n === 1 ? pl : pl, { onFinish: () => { SV.coins += 1; save(); }, onEnd: () => { APP.goMenu(); showGrid('free'); } });
}
function modal(t, s) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box"><h2 style="font-size:26px">${esc(t)}</h2><p>${esc(s)}</p><button class="go" style="align-self:flex-start">${tr('Понятно', 'Got it')}</button></div>`; $ui().querySelector('.in').append(m); const b = m.querySelector('button'); b.focus(); b.onclick = () => m.remove(); }

// ---------- герои ----------
function showHeroes() {
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Герои', 'Heroes')}</h2><span class="sp"></span><span class="pill">${tr('Монеты', 'Coins')} <b>${SV.coins}</b></span></div>
  <p class="lead" style="margin-bottom:18px">${tr('Выбери своего героя для аркады. Новых открывают за монеты.', 'Pick your arcade hero. Unlock new ones with coins.')}</p><div class="scroll"><div class="heroes" id="hs"></div></div>`, r => {
    const fill = () => { const hs = r.querySelector('#hs'); hs.innerHTML = ''; HEROES.forEach((h, i) => { const own = SV.heroes.includes(i); const b = document.createElement('button'); b.className = 'hero'; b.setAttribute('aria-pressed', SV.hero === i);
      b.append(heroCanvas(i, 55, SV.hero === i ? 1 : 0)); const n = document.createElement('span'); n.textContent = tr(h.n[0], h.n[1]); b.append(n); const s = document.createElement('small'); s.textContent = own ? (SV.hero === i ? tr('выбран', 'selected') : tr('открыт', 'unlocked')) : h.custom ? tr('создать в редакторе', 'make in the editor') : HERO_COST[i] + tr(' монет', ' coins'); b.append(s);
      if (!own) b.classList.add('lock');
      b.onclick = () => { if (h.custom && !own) { SFX.ok(); showEditor(); return; } if (own) { SV.hero = curProf().hero = i; SETUP.slots[0].hero = i; ACH.check(); save(); SFX.ok(); fill(); return; } if (SV.coins >= HERO_COST[i]) { SV.coins -= HERO_COST[i]; SV.heroes.push(i); SV.hero = curProf().hero = i; SETUP.slots[0].hero = i; ACH.check(); save(); SFX.star(); showHeroes(); } else { SFX.bad(); modal(tr('Пока не хватает', 'Not yet'), tr('Нужно ', 'You need ') + HERO_COST[i] + tr(' монет. Сейчас: ', ' coins. You have: ') + SV.coins + '.'); } };
      hs.append(b); }); };
    fill();
  });
}

// ---------- пауза ----------
function togglePause() {
  if (APP.scene === 'menu') return; APP.paused = !APP.paused;
  if (APP.paused) { cnt('pauses'); ACH.check(); const r = $ui(); r.innerHTML = `<div class="scr"><div class="in"><div class="modal"><div class="box"><h2>${tr('Пауза', 'Paused')}</h2><button class="big main" id="pc">${tr('Продолжить', 'Resume')}</button><button class="big" id="pm">${tr('Выйти в меню', 'Quit to menu')}</button></div></div></div></div>`; r.querySelector('#pc').focus(); r.querySelector('#pc').onclick = togglePause; r.querySelector('#pm').onclick = () => { APP.paused = false; APP.goMenu(); }; }
  else $ui().innerHTML = '';
}

// ---------- фон меню ----------
const MENU_BG = { t: 0, its: [] };
function menuDraw(dt) {
  MENU_BG.t += dt; const t = MENU_BG.t;
  g.fillStyle = SV.set.dark ? '#15171B' : C.bg; g.fillRect(0, 0, W, H);
  if (APP.screen !== 'main') return;
  // справа — кусочек доски с четырьмя героями
  const pts = []; for (let i = 0; i < 9; i++) pts.push([760 + i * 58, 520 + Math.sin(i * .8) * 36]);
  for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], SV.set.dark ? '#3A4048' : C.line, 10);
  const cols = ['#2D6CDF', '#E5484D', '#2D6CDF', '#8A4FE0', '#2D6CDF', '#FFC93C', '#2D6CDF', '#15171B', '#F2700C'];
  pts.forEach((p, i) => circ(p[0], p[1], i === 8 ? 22 : 14, cols[i], '#fff', 3)); starW(pts[8][0], pts[8][1], 12);
  const hs = SETUP.slots.map(s => s.hero);
  hs.forEach((h, i) => { const k = (t * .25 + i * .11) % 1, idx = Math.floor(k * 8), f = k * 8 - idx, a = pts[idx], b = pts[idx + 1]; const hop = SV.set.calm ? 0 : Math.abs(Math.sin(f * Math.PI)) * 18; drawHero(h, lerp(a[0], b[0], f), lerp(a[1], b[1], f) - 26 - hop, 1, 1, t + i); });
  // кубик
  const dv = 1 + Math.floor(t * 1.2) % 6; g.save(); g.translate(1020, 330); if (!SV.set.calm) g.rotate(Math.sin(t) * .12); box(-60, -60, 120, 120, 26, '#fff', C.hot, 5); txt(dv, 0, 4, 64, C.ink, 'center', FD); g.restore();
}

// ---------- цикл ----------
let last = 0;
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; frameBegin();
  if (APP.paused) { requestAnimationFrame(loop); return; }
  if (APP.scene === 'menu') { readInputs(); menuDraw(dt); }
  else if (APP.scene === 'mini' && MG) { miniUpdate(dt); if (MG) miniDraw(); else if (PT) partyDraw(); else if (CT) cityDraw(); }
  else if (APP.scene === 'city' && CT) { cityUpdate(dt); if (CT && APP.scene === 'city') cityDraw(); else if (MG) miniDraw(); }
  else if (APP.scene === 'party' && PT) { partyUpdate(dt); if (PT && APP.scene === 'party') partyDraw(); else if (MG) miniDraw(); }
  MOUSE.click = false; anyPress = null;
  requestAnimationFrame(loop);
}
function boot() {
  load(); profInit(); document.documentElement.lang = LANG; applyLook();
  SV.hero = curProf().hero; SETUP.slots[0].hero = SV.hero; if (SETUP.slots.slice(1).some(s => s.hero === SV.hero)) SETUP.slots.find((s, i) => i && s.hero === SV.hero).hero = [0, 1, 2, 3, 4, 5].find(h => !SETUP.slots.some(s => s.hero === h));
  initCanvas(); initInput();
  addEventListener('keydown', e => { if (e.code === 'Escape') togglePause(); });
  document.getElementById('pause').onclick = togglePause;
  (SV.profiles.length > 1 || !curProf().nick) ? showWho(true) : showMain(); requestAnimationFrame(loop);
  window.__party = { APP, GAMES, ENG, startMini, startParty, get MG() { return MG; }, get PT() { return PT; }, SV };
}
document.fonts && document.fonts.ready ? document.fonts.ready.then(boot) : addEventListener('load', boot);
