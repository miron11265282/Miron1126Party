// Меню, аркада, свободная игра, герои, настройки и главный цикл
'use strict';
const APP = { scene: 'menu', screen: 'main', paused: false };
const $ui = () => document.getElementById('ui');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MED = ['', '#B87333', '#9AA1AB', '#F2B705'];
const ARCADE_COST = 2;
let SETUP = { n: 1, slots: [{ hero: 0, bot: 0 }, { hero: 1, bot: 2 }, { hero: 2, bot: 2 }, { hero: 3, bot: 2 }], board: 0, turns: 20 };

function heroCanvas(id, size, mood) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const old = g; g = c.getContext('2d'); g.scale(size / 55, size / 55); drawHero(id, 55, 64, 1.2, mood || 0, 0); g = old; return c; }
function screen(html, after) {
  const r = $ui(); r.innerHTML = `<div class="scr"><div class="in">${html}</div></div>`; after && after(r); const f = r.querySelector('[autofocus]') || r.querySelector('button'); f && f.focus({ preventScroll: true });
  r.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { SFX.tick(); APP.goMenu(); });
}
APP.goMenu = function () { APP.scene = 'menu'; MG = null; PT = null; soloInput = false; document.body.classList.remove('play'); document.getElementById('pause').style.display = 'none'; showMain(); };
function hidePlay() { $ui().innerHTML = ''; document.body.classList.add('play'); document.getElementById('pause').style.display = 'block'; }
function statPills() { const lv = level(); return `<div class="stat"><span class="pill">${tr('Уровень', 'Level')} <b>${lv.l}</b></span><span class="pill">${tr('Монеты', 'Coins')} <b>${SV.coins}</b></span></div>`; }

function showMain() {
  APP.screen = 'main';
  screen(`<div class="wall">party</div><div class="logo"><i></i>miron1126</div>${statPills()}
  <h1>Miron1126<br>Party</h1><p class="lead">${tr('Вечеринка на 1–4 игроков за одной клавиатурой: доска, кубик, звёзды и 60 мини-игр.', 'A party for 1–4 players on one keyboard: a board, dice, stars and 60 mini-games.')}</p>
  <div class="menu">
    <button class="big main" id="m-party" autofocus>${tr('Вечеринка', 'Party')} <small>${tr('доска и мини-игры', 'board + mini-games')}</small></button>
    <button class="big" id="m-arc">${tr('Мини-аркада', 'Mini arcade')} <small>${tr('рекорды и медали', 'records & medals')}</small></button>
    <button class="big" id="m-free">${tr('Свободная игра', 'Free play')} <small>${GAMES.length} ${tr('мини-игр', 'games')}</small></button>
    <div style="display:flex;gap:10px"><button class="big" id="m-hero" style="flex:1">${tr('Герои', 'Heroes')}</button><button class="big" id="m-set" style="flex:1">${tr('Настройки', 'Settings')}</button></div>
  </div>`, r => {
    r.querySelector('#m-party').onclick = () => { SFX.ok(); showSetup(); };
    r.querySelector('#m-arc').onclick = () => { SFX.ok(); showGrid('arcade'); };
    r.querySelector('#m-free').onclick = () => { SFX.ok(); showGrid('free'); };
    r.querySelector('#m-hero').onclick = () => { SFX.ok(); showHeroes(); };
    r.querySelector('#m-set').onclick = () => { SFX.ok(); showSettings(); };
  });
}

// ---------- настройка вечеринки ----------
function showSetup() {
  APP.screen = 'setup';
  const own = SV.heroes;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Вечеринка', 'Party')}</h2><span class="sp"></span><span class="lbl">${tr('Людей за клавиатурой', 'Humans')}</span><div class="tabs" id="hn">${[1, 2, 3, 4].map(n => `<button class="tab" data-n="${n}" aria-pressed="${SETUP.n === n}">${n}</button>`).join('')}</div></div>
  <div class="slots" id="slots"></div>
  <p class="lbl" style="margin:20px 0 8px">${tr('Доска', 'Board')}</p><div class="boards" id="bds">${BOARDS.map((b, i) => `<button class="bd" data-b="${i}" aria-pressed="${SETUP.board === i}" style="border-color:${WORLDS[b.world].col}">${tr(b.n[0], b.n[1])}</button>`).join('')}</div>
  <div style="display:flex;align-items:center;gap:14px;margin-top:22px"><span class="lbl">${tr('Ходов', 'Turns')}</span><div class="tabs" id="tn">${[10, 20, 30].map(n => `<button class="tab" data-t="${n}" aria-pressed="${SETUP.turns === n}">${n}</button>`).join('')}</div><span class="sp"></span><button class="go" id="go">${tr('Начать вечеринку', 'Start the party')}</button></div>`, r => {
    const draw = () => {
      const box = r.querySelector('#slots'); box.innerHTML = '';
      SETUP.slots.forEach((s, i) => {
        const human = i < SETUP.n; s.bot = human ? 0 : (s.bot || 2);
        const d = document.createElement('div'); d.className = 'slot'; d.style.borderTopColor = PC[i];
        d.innerHTML = `<span class="lbl">${human ? 'P' + (i + 1) + ' · ' + KEYS[i].name : tr('Бот', 'Bot')}</span>`;
        const row = document.createElement('div'); row.className = 'row';
        const pv = document.createElement('button'), nx = document.createElement('button'); pv.className = nx.className = 'sq'; pv.textContent = '‹'; nx.textContent = '›'; pv.setAttribute('aria-label', tr('Предыдущий герой', 'Previous hero')); nx.setAttribute('aria-label', tr('Следующий герой', 'Next hero'));
        const cyc = dir => { let h = s.hero; for (let k = 0; k < 12; k++) { h = (h + dir + 12) % 12; if (own.includes(h) && !SETUP.slots.some((o, j) => j !== i && o.hero === h)) break; } s.hero = h; SFX.tick(); draw(); };
        pv.onclick = () => cyc(-1); nx.onclick = () => cyc(1);
        row.append(pv, heroCanvas(s.hero, 60), nx); d.append(row);
        if (human) {
          const nr = document.createElement('div'); nr.className = 'row';
          const inp = document.createElement('input'); inp.className = 'nick'; inp.maxLength = 14; inp.name = 'nick' + i; inp.autocomplete = 'off'; inp.spellcheck = false;
          inp.placeholder = HEROES[s.hero].n[LANG === 'en' ? 1 : 0] + '…'; inp.value = SV.nicks[i] || ''; inp.setAttribute('aria-label', tr('Ник игрока ', 'Player nickname ') + (i + 1));
          inp.oninput = () => { SV.nicks[i] = cleanNick(inp.value); save(); };
          inp.onkeydown = e => e.stopPropagation();
          const rb = document.createElement('button'); rb.className = 'sq'; rb.textContent = '?'; rb.title = tr('Случайный ник', 'Random nickname'); rb.setAttribute('aria-label', rb.title);
          rb.onclick = () => { let n; do n = pick(NICKS); while (SV.nicks.includes(n)); SV.nicks[i] = inp.value = n; save(); SFX.tick(); };
          nr.append(inp, rb); d.append(nr);
        } else { const nm = document.createElement('b'); nm.textContent = HEROES[s.hero].n[LANG === 'en' ? 1 : 0]; d.append(nm); }
        if (!human) { const b = document.createElement('button'); b.className = 'who'; b.textContent = tr('Сложность: ', 'Level: ') + ['', tr('лёгкий', 'easy'), tr('средний', 'normal'), tr('сильный', 'hard')][s.bot]; b.onclick = () => { s.bot = s.bot % 3 + 1; SFX.tick(); draw(); }; d.append(b); }
        box.append(d);
      });
    };
    draw();
    r.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { SETUP.n = +b.dataset.n; r.querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); draw(); });
    r.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { SETUP.board = +b.dataset.b; r.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); });
    r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { SETUP.turns = +b.dataset.t; r.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); });
    r.querySelector('#go').onclick = () => { SFX.go(); hidePlay(); startParty({ board: SETUP.board, turns: SETUP.turns, pl: SETUP.slots.map((s, i) => ({ slot: i, hero: s.hero, bot: i < SETUP.n ? 0 : s.bot, nick: i < SETUP.n ? cleanNick(SV.nicks[i]) : '' })) }); };
  });
}

// ---------- аркада и свободная игра ----------
let GRID_F = 'all';
function showGrid(mode) {
  APP.screen = mode; const arc = mode === 'arcade';
  const worlds = ['all', ...Object.keys(WORLDS)];
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${arc ? tr('Мини-аркада', 'Mini arcade') : tr('Свободная игра', 'Free play')}</h2><span class="sp"></span>
  ${arc ? `<span class="pill">${tr('Вход', 'Entry')} <b>${ARCADE_COST}</b> · ${tr('у тебя', 'you have')} <b>${SV.coins}</b></span>` : `<span class="lbl">${tr('Игроков', 'Players')}</span><div class="tabs" id="fn">${[1, 2, 3, 4].map(n => `<button class="tab" data-n="${n}" aria-pressed="${SETUP.n === n}">${n}</button>`).join('')}</div>`}</div>
  <div class="tabs" style="margin-bottom:14px">${worlds.map(w => `<button class="tab" data-w="${w}" aria-pressed="${GRID_F === w}">${w === 'all' ? tr('Все', 'All') : tr(WORLDS[w].n[0], WORLDS[w].n[1])}</button>`).join('')}
  ${arc ? '' : `<span class="lbl" style="margin-left:auto;align-self:center">${tr('Правый клик или X — убрать из вечеринки', 'Right click or X — exclude from party')}</span>`}</div>
  <div class="grid" id="gr"></div>`, r => {
    const fill = () => { const gr = r.querySelector('#gr'); gr.innerHTML = '';
      GAMES.filter(gm => GRID_F === 'all' || gm.world === GRID_F).forEach(gm => {
        const b = document.createElement('button'); b.className = 'cab' + (SV.off[gm.id] ? ' off' : ''); const m = SV.med[gm.id] || 0, rec = SV.rec[gm.id];
        b.innerHTML = `<i class="w" style="background:${WORLDS[gm.world].col}"></i><b>${esc(tr(gm.name[0], gm.name[1]))}</b>${m ? `<em style="color:${MED[m]}">●</em>` : ''}<span>${arc ? (rec != null ? tr('Рекорд ', 'Best ') + Math.round(rec) : tr('Ещё не играл', 'Not played yet')) : tr(WORLDS[gm.world].n[0], WORLDS[gm.world].n[1]) + (SV.off[gm.id] ? tr(' · выключена', ' · off') : '')}</span>`;
        b.onclick = () => { if (arc) playArcade(gm); else playFree(gm); };
        b.onkeydown = e => { if (!arc && (e.key === 'x' || e.key === 'Delete')) { e.preventDefault(); b.oncontextmenu(e); } };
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
  startMini(gm, [{ slot: 0, hero: SV.hero, bot: 0, nick: cleanNick(SV.nicks[0]) }], { arcade: 1, onFinish: S => {
    const p = S.pl[0], med = gm.med || S.e.med || [1, 2, 3]; let m = 0; med.forEach((v, i) => { if (p.sc >= v) m = i + 1; }); S.medal = m;
    const old = SV.rec[gm.id]; if (old == null || p.sc > old) { SV.rec[gm.id] = p.sc; S.newRec = old != null; }
    const was = SV.med[gm.id] || 0; if (m > was) { SV.med[gm.id] = m; SV.coins += (m - was) * 4; } SV.coins += m; SV.xp += 20 + m * 10; save();
  }, onEnd: () => { APP.goMenu(); showGrid('arcade'); } });
}
function playFree(gm) {
  hidePlay(); APP.scene = 'mini'; const n = SETUP.n;
  const pl = [0, 1, 2, 3].map(i => ({ slot: i, hero: SETUP.slots[i].hero, bot: i < n ? 0 : (SETUP.slots[i].bot || 2), nick: i < n ? cleanNick(SV.nicks[i]) : '' }));
  startMini(gm, n === 1 ? pl : pl, { onFinish: () => { SV.xp += 10; SV.coins += 1; save(); }, onEnd: () => { APP.goMenu(); showGrid('free'); } });
}
function modal(t, s) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box"><h2 style="font-size:26px">${esc(t)}</h2><p>${esc(s)}</p><button class="go" style="align-self:flex-start">${tr('Понятно', 'Got it')}</button></div>`; $ui().querySelector('.in').append(m); const b = m.querySelector('button'); b.focus(); b.onclick = () => m.remove(); }

// ---------- герои ----------
function showHeroes() {
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Герои', 'Heroes')}</h2><span class="sp"></span><span class="pill">${tr('Монеты', 'Coins')} <b>${SV.coins}</b></span></div>
  <p class="lead" style="margin-bottom:18px">${tr('Выбери своего героя для аркады. Новых открывают за монеты.', 'Pick your arcade hero. Unlock new ones with coins.')}</p><div class="heroes" id="hs"></div>`, r => {
    const fill = () => { const hs = r.querySelector('#hs'); hs.innerHTML = ''; HEROES.forEach((h, i) => { const own = SV.heroes.includes(i); const b = document.createElement('button'); b.className = 'hero'; b.setAttribute('aria-pressed', SV.hero === i);
      b.append(heroCanvas(i, 55, SV.hero === i ? 1 : 0)); const n = document.createElement('span'); n.textContent = tr(h.n[0], h.n[1]); b.append(n); const s = document.createElement('small'); s.textContent = own ? (SV.hero === i ? tr('выбран', 'selected') : tr('открыт', 'unlocked')) : HERO_COST[i] + tr(' монет', ' coins'); b.append(s);
      if (!own) b.style.opacity = .6;
      b.onclick = () => { if (own) { SV.hero = i; SETUP.slots[0].hero = i; save(); SFX.ok(); fill(); return; } if (SV.coins >= HERO_COST[i]) { SV.coins -= HERO_COST[i]; SV.heroes.push(i); SV.hero = i; save(); SFX.star(); showHeroes(); } else { SFX.bad(); modal(tr('Пока не хватает', 'Not yet'), tr('Нужно ', 'You need ') + HERO_COST[i] + tr(' монет. Сейчас: ', ' coins. You have: ') + SV.coins + '.'); } };
      hs.append(b); }); };
    fill();
  });
}

// ---------- настройки ----------
function showSettings() {
  const s = SV.set;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Настройки', 'Settings')}</h2></div>
  <div class="set">
    <label>${tr('Язык', 'Language')}<span class="tabs"><button class="tab" data-l="ru" aria-pressed="${LANG === 'ru'}">RU</button><button class="tab" data-l="en" aria-pressed="${LANG === 'en'}">EN</button></span></label>
    <label>${tr('Тёмная тема', 'Dark theme')}<input type="checkbox" id="dk" ${s.dark ? 'checked' : ''}></label>
    <label>${tr('Звуки', 'Sounds')}<input type="range" id="vol" min="0" max="1" step=".05" value="${s.vol}"></label>
    <label>${tr('Музыка', 'Music')}<input type="range" id="mus" min="0" max="1" step=".05" value="${s.music}"></label>
    <label>${tr('Меньше движения', 'Reduce motion')}<input type="checkbox" id="calm" ${s.calm ? 'checked' : ''}></label>
    <label>${tr('Сбросить прогресс', 'Reset progress')}<button class="who" id="rst">${tr('Сбросить', 'Reset')}</button></label>
  </div>
  <p class="lbl" style="margin:24px 0 0">${tr('Клавиши: у каждого игрока влево, вправо и действие. Геймпады подключаются сами.', 'Keys: each player has left, right and action. Gamepads work automatically.')}</p>
  <div class="keys">${KEYS.map((k, i) => `<div style="border-color:${PC[i]}"><b>P${i + 1}</b><kbd>${k.name.split(' ').join('</kbd> <kbd>')}</kbd></div>`).join('')}</div>`, r => {
    r.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { s.lang = LANG = b.dataset.l; document.documentElement.lang = LANG; save(); showSettings(); });
    r.querySelector('#dk').onchange = e => { s.dark = e.target.checked; document.body.classList.toggle('dark', s.dark); save(); };
    r.querySelector('#calm').onchange = e => { s.calm = e.target.checked; save(); };
    r.querySelector('#vol').oninput = e => { s.vol = +e.target.value; AU.vol(s.vol); save(); };
    r.querySelector('#mus').oninput = e => { s.music = +e.target.value; save(); };
    r.querySelector('#rst').onclick = () => { if (r.querySelector('#rst').dataset.sure) { localStorage.removeItem(SKEY); SV = SAVE_DEF(); LANG = 'ru'; save(); APP.goMenu(); } else { r.querySelector('#rst').dataset.sure = 1; r.querySelector('#rst').textContent = tr('Точно? Ещё раз', 'Sure? Click again'); } };
  });
}

// ---------- пауза ----------
function togglePause() {
  if (APP.scene === 'menu') return; APP.paused = !APP.paused;
  if (APP.paused) { const r = $ui(); r.innerHTML = `<div class="scr"><div class="in"><div class="modal"><div class="box"><h2>${tr('Пауза', 'Paused')}</h2><button class="big main" id="pc">${tr('Продолжить', 'Resume')}</button><button class="big" id="pm">${tr('Выйти в меню', 'Quit to menu')}</button></div></div></div></div>`; r.querySelector('#pc').focus(); r.querySelector('#pc').onclick = togglePause; r.querySelector('#pm').onclick = () => { APP.paused = false; APP.goMenu(); }; }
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
  else if (APP.scene === 'mini' && MG) { miniUpdate(dt); if (MG) miniDraw(); else if (PT) partyDraw(); }
  else if (APP.scene === 'party' && PT) { partyUpdate(dt); if (PT && APP.scene === 'party') partyDraw(); else if (MG) miniDraw(); }
  MOUSE.click = false; anyPress = null;
  requestAnimationFrame(loop);
}
function boot() {
  load(); document.documentElement.lang = LANG; document.body.classList.toggle('dark', SV.set.dark);
  SETUP.slots[0].hero = SV.hero; if (SETUP.slots.slice(1).some(s => s.hero === SV.hero)) SETUP.slots.find((s, i) => i && s.hero === SV.hero).hero = [0, 1, 2, 3, 4, 5].find(h => !SETUP.slots.some(s => s.hero === h));
  initCanvas(); initInput();
  addEventListener('keydown', e => { if (e.code === 'Escape') togglePause(); });
  document.getElementById('pause').onclick = togglePause;
  showMain(); requestAnimationFrame(loop);
  window.__party = { APP, GAMES, ENG, startMini, startParty, get MG() { return MG; }, get PT() { return PT; }, SV };
}
document.fonts && document.fonts.ready ? document.fonts.ready.then(boot) : addEventListener('load', boot);
