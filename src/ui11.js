// 1.1: «Кто играет?», профиль, достижения, настройки удобства
const MAX_PROF = 8;
const SOLO_DEF = JSON.parse(JSON.stringify(SOLO));
// один игрок: его клавиши + стрелки, пробел, Enter
function syncSolo() { ['l', 'r', 'a'].forEach(d => { const other = ['l', 'r', 'a'].filter(x => x !== d).flatMap(x => KEYS[0][x]); SOLO[d] = [...new Set(KEYS[0][d].concat(SOLO_DEF[d]))].filter(c => !other.includes(c)); }); }
function applyLook() { syncSolo(); const s = SV.set; document.body.classList.toggle('dark', !!s.dark); document.body.classList.toggle('bigtxt', !!s.big); document.body.classList.toggle('cbm', !!s.cb); }
function profName(p) { return p.nick || tr(HEROES[p.hero].n[0], HEROES[p.hero].n[1]); }
// ник для слота: профиль, гость или бот
function slotNick(i, isBot) {
  if (i === 0 || !slotNick.used) slotNick.used = [];
  if (isBot) { const own = cleanNick(SV.botNicks[i] || ''); if (own) return own; const used = slotNick.used.concat(SV.profiles.map(p => p.nick), SV.botNicks); let n, k = 0; do n = pick(NICKS); while (used.includes(n) && ++k < 40); slotNick.used.push(n); return n; }
  const pr = slotProfile(i); return pr ? pr.nick : cleanNick(SV.nicks[i] || '');
}
// маленький холст со значком
function badgeCanvas(b, size) { const c = document.createElement('canvas'); c.width = c.height = size * 2; const old = g; g = c.getContext('2d'); g.scale(size / 20, size / 20); IT[BADGES[b][0]](20, 20, .9); g = old; c.style.width = c.style.height = size + 'px'; return c; }
function statPills() {
  const pr = curProf(), lv = level();
  return `<div class="stat"><button class="pill me" id="m-me" title="${tr('Профиль', 'Profile')}"><span class="dot" style="background:${NICK_COLS[pr.col]}"></span><b>${esc(profName(pr))}</b></button><span class="pill">${tr('Уровень', 'Level')} <b>${lv.l}</b><i class="xpbar"><i style="width:${Math.round(lv.xp / lv.need * 100)}%"></i></i></span><span class="pill">${tr('Монеты', 'Coins')} <b>${SV.coins}</b></span>${SV.chests ? `<button class="pill chest" id="m-chest">${tr('Сундук', 'Chest')} <b>${SV.chests}</b></button>` : ''}</div>`;
}
function showMain() {
  APP.screen = 'main';
  const got = Object.keys(SV.ach).length, ps = partySaveInfo();
  screen(`<div class="wall">party</div><div class="logo"><i></i>miron1126</div>${statPills()}
  <button class="day" id="m-day">${(() => { const d = dayGame(); return `<i style="background:${WORLDS[d.world].col}"></i><span>${tr('Мини-игра дня', 'Game of the day')}${SV.dayDone === dayKey() ? ' ✓' : ' · +10'}</span><b>${esc(tr(d.name[0], d.name[1]))}</b>`; })()}</button>
  <h1>Miron1126<br>Party</h1>${ps ? '' : `<p class="lead">${tr('Вечеринка на 1–4 игроков за одной клавиатурой: доска, кубик, звёзды и ' + GAMES.filter(g => !g.boss).length + ' мини-игр.', 'A party for 1–4 players on one keyboard: a board, dice, stars and ' + GAMES.filter(g => !g.boss).length + ' mini-games.')}</p>`}
  <div class="menu">
    ${ps ? `<button class="big main" id="m-cont" autofocus>${tr('Продолжить', 'Continue')} <small>${tr(BOARDS[ps.bi].n[0], BOARDS[ps.bi].n[1])} · ${tr('ход ', 'turn ')}${ps.turn}/${ps.max}</small></button>` : ''}
    <button class="big${ps ? '' : ' main'}" id="m-party" ${ps ? '' : 'autofocus'}>${tr('Вечеринка', 'Party')} <small>${tr('доска и мини-игры', 'board + mini-games')}</small></button>
    <button class="big" id="m-arc">${tr('Мини-аркада', 'Mini arcade')} <small>${tr('рекорды и медали', 'records & medals')}</small></button>
    <button class="big" id="m-free">${tr('Свободная игра', 'Free play')} <small>${GAMES.filter(g => !g.boss).length} ${tr('мини-игр', 'games')}</small></button>
    <div class="row4"><button class="big" id="m-story">${tr('Сюжет', 'Story')}</button><button class="big" id="m-prof">${tr('Профиль', 'Profile')}</button><button class="big" id="m-ach">${tr('Награды', 'Awards')} <small>${got}/${ACHS.length}</small></button><button class="big" id="m-hero">${tr('Герои', 'Heroes')}</button><button class="big" id="m-set">${tr('Настройки', 'Settings')}</button></div>
  </div>`, r => {
    r.querySelector('#m-party').onclick = () => { SFX.ok(); showSetup(); };
    const mc = r.querySelector('#m-cont'); if (mc) mc.onclick = () => { SFX.go(); continueParty(); };
    r.querySelector('#m-story').onclick = () => { SFX.ok(); showStory(); };
    r.querySelector('#m-day').onclick = () => { SFX.go(); playDay(); };
    r.querySelector('#m-arc').onclick = () => { SFX.ok(); showGrid('arcade'); };
    r.querySelector('#m-free').onclick = () => { SFX.ok(); showGrid('free'); };
    r.querySelector('#m-prof').onclick = r.querySelector('#m-me').onclick = () => { SFX.ok(); showProfile(); };
    r.querySelector('#m-ach').onclick = () => { SFX.ok(); showAch(); };
    r.querySelector('#m-hero').onclick = () => { SFX.ok(); showHeroes(); };
    r.querySelector('#m-set').onclick = () => { SFX.ok(); showSettings(); };
    const mch = r.querySelector('#m-chest'); if (mch) mch.onclick = () => { showMain(); showChest(); };
  });
}
function useProfile(k) { SV.cur = k; SV.slotProf = SV.slotProf.map((x, j) => (j === 0 ? k : x === k ? -1 : x)); const pr = curProf(); SV.hero = pr.hero; SETUP.slots[0].hero = pr.hero; SETUP.slots.forEach((s, j) => { if (j && s.hero === pr.hero) s.hero = [0, 1, 2, 3, 4, 5, 6, 7].find(h => !SETUP.slots.some(o => o.hero === h)); }); save(); }
function newProfile() { if (SV.profiles.length >= MAX_PROF) return -1; const free = SV.heroes.find(h => !SV.profiles.some(p => p.hero === h)); SV.profiles.push(PROF_DEF('', free == null ? 0 : free)); save(); cnt('profiles'); ACH.check(); return SV.profiles.length - 1; }

// ---------- «Кто играет?» ----------
function showWho(start) {
  APP.screen = 'who';
  screen(`<div class="top">${start ? '' : `<button class="back" data-back>← ${tr('Меню', 'Menu')}</button>`}<h2>${tr('Кто играет?', 'Who is playing?')}</h2><span class="sp"></span><span class="lbl">${SV.profiles.length} / ${MAX_PROF}</span></div>
  <div class="profs" id="pp"></div>`, r => {
    const box2 = r.querySelector('#pp');
    SV.profiles.forEach((p, k) => {
      const b = document.createElement('button'); b.className = 'pcard'; b.setAttribute('aria-pressed', k === SV.cur); b.style.setProperty('--c', NICK_COLS[p.col]);
      b.append(heroCanvas(p.hero, 70, 1)); const n = document.createElement('b'); n.textContent = profName(p); b.append(n);
      const s = document.createElement('small'); s.textContent = tr('Уровень ', 'Level ') + levelOf(p.xp).l + (p.title ? ' · ' + p.title : ''); b.append(s);
      b.onclick = () => { useProfile(k); SFX.ok(); p.nick ? showMain() : showProfile(true); };
      box2.append(b);
    });
    if (SV.profiles.length < MAX_PROF) { const b = document.createElement('button'); b.className = 'pcard add'; b.innerHTML = `<span class="plus">+</span><b>${tr('Новый игрок', 'New player')}</b><small>${tr('свой ник и герой', 'own nickname & hero')}</small>`; b.onclick = () => { const k = newProfile(); useProfile(k); SFX.ok(); showProfile(true); }; box2.append(b); }
    const f = box2.querySelector('[aria-pressed=true]'); f && f.focus({ preventScroll: true });
  });
}

// ---------- профиль ----------
function showProfile(fresh) {
  APP.screen = 'prof';
  const p = curProf(), lv = levelOf(p.xp), st = p.st;
  const favId = Object.keys(p.fav).sort((a, b) => p.fav[b] - p.fav[a])[0]; const fav = favId && GAMES.find(x => x.id === favId);
  const pct = st.parties ? Math.round(st.wins / st.parties * 100) : 0, gpct = st.games ? Math.round(st.gwins / st.games * 100) : 0;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Профиль', 'Profile')}</h2><span class="sp"></span><button class="who" id="sw">${tr('Сменить игрока', 'Switch player')}</button></div>
  <div class="prof">
    <div class="pleft">
      <div class="pav" style="--c:${NICK_COLS[p.col]}"><span id="hc"></span><button class="sq" id="hp" aria-label="${tr('Предыдущий герой', 'Previous hero')}">‹</button><button class="sq" id="hn2" aria-label="${tr('Следующий герой', 'Next hero')}">›</button></div>
      <label class="lbl" for="pn">${tr('Ник', 'Nickname')}</label><input class="nick wide" id="pn" maxlength="14" autocomplete="off" spellcheck="false" value="${esc(p.nick)}" placeholder="${esc(tr(HEROES[p.hero].n[0], HEROES[p.hero].n[1]))}…" ${fresh ? 'autofocus' : ''}>
      <div class="lvl"><b>${tr('Уровень', 'Level')} ${lv.l}</b><span>${lv.l >= 100 ? tr('максимум', 'max') : lv.xp + ' / ' + lv.need + ' XP'}</span><i class="xpbar"><i style="width:${lv.l >= 100 ? 100 : Math.round(lv.xp / lv.need * 100)}%"></i></i></div>
      <div class="pst"><div><b>${st.parties}</b><span>${tr('вечеринок', 'parties')}</span></div><div><b>${pct}%</b><span>${tr('побед', 'wins')}</span></div><div><b>${st.games}</b><span>${tr('мини-игр', 'mini-games')}</span></div><div><b>${gpct}%</b><span>${tr('первых мест', 'first places')}</span></div></div>
      <p class="fav">${tr('Любимая мини-игра: ', 'Favourite mini-game: ')}<b>${fav ? esc(tr(fav.name[0], fav.name[1])) : '—'}</b></p>
    </div>
    <div class="pright">
      <p class="lbl">${tr('Цвет ника', 'Nickname colour')}</p><div class="sw" id="cols"></div>
      <p class="lbl">${tr('Значок', 'Badge')} <span class="soft">${tr('новые — за уровни', 'more with levels')}</span></p><div class="bdg" id="bdg"></div>
      <p class="lbl">${tr('Рамка карточки', 'Card frame')}</p><div class="tabs wrap" id="frm"></div>
      <p class="lbl">${tr('Титул', 'Title')} <span class="soft">${tr('за достижения и уровни', 'from awards and levels')}</span></p><select class="nick wide" id="ttl"></select>
      <p class="lbl">${tr('Вид на доске', 'Look on the board')} <span class="soft">${tr('шапки, одежда, питомцы, фишки', 'hats, outfits, pets, tokens')}</span></p>
      <div class="pbtn" style="margin-top:0;flex-wrap:wrap"><button class="who" id="p-shop">${tr('Магазин', 'Shop')}${SV.chests ? ' · ' + tr('сундуков: ', 'chests: ') + SV.chests : ''}</button><button class="who" id="p-ed">${tr('Редактор героя', 'Hero editor')}</button><button class="who" id="p-col">${tr('Коллекция', 'Collection')}</button><label class="pcol">${tr('Цвет игрока', 'Player colour')} <input type="color" id="pcol" value="${p.pcol || PC_DEF[0]}"></label>${p.pcol ? `<button class="who" id="pcr">${tr('Сбросить', 'Reset')}</button>` : ''}</div>
      <div class="pbtn"><button class="go" id="ok">${tr('Готово', 'Done')}</button>${SV.profiles.length > 1 ? `<button class="who danger" id="del">${tr('Удалить профиль', 'Delete profile')}</button>` : ''}</div>
    </div>
  </div>`, r => {
    const hc = r.querySelector('#hc'); const redrawHero = () => { hc.innerHTML = ''; hc.append(heroCanvas(p.hero, 110, 1, cosOf(p))); };
    redrawHero();
    const cyc = d => { let h = p.hero; for (let k = 0; k < HEROES.length; k++) { h = (h + d + HEROES.length) % HEROES.length; if (SV.heroes.includes(h)) break; } p.hero = h; SV.hero = h; SETUP.slots[0].hero = h; save(); SFX.tick(); redrawHero(); };
    r.querySelector('#hp').onclick = () => cyc(-1); r.querySelector('#hn2').onclick = () => cyc(1);
    const pn = r.querySelector('#pn'); pn.onkeydown = e => e.stopPropagation();
    pn.oninput = () => { p.nick = cleanNick(pn.value); save(); }; pn.onchange = () => { pn.value = p.nick; if (p.nick) { cnt('named'); ACH.check(); } };
    const cols = r.querySelector('#cols');
    NICK_COLS.forEach((c, k) => { const b = document.createElement('button'); b.className = 'swc'; b.style.background = c; b.setAttribute('aria-pressed', p.col === k); b.setAttribute('aria-label', tr('Цвет ', 'Colour ') + (k + 1)); b.onclick = () => { p.col = k; save(); SFX.tick(); cols.querySelectorAll('.swc').forEach((x, j) => x.setAttribute('aria-pressed', j === k)); r.querySelector('.pav').style.setProperty('--c', c); }; cols.append(b); });
    const bdg = r.querySelector('#bdg');
    const fillB = () => { bdg.innerHTML = ''; const none = document.createElement('button'); none.className = 'bd1'; none.textContent = '∅'; none.title = tr('Без значка', 'No badge'); none.setAttribute('aria-pressed', p.badge < 0); none.onclick = () => { p.badge = -1; save(); fillB(); }; bdg.append(none);
      BADGES.forEach((b, k) => { const own = SV.badges.includes(k); const e = document.createElement('button'); e.className = 'bd1'; e.title = tr(b[1], b[2]) + (own ? '' : tr(' — закрыт', ' — locked')); e.setAttribute('aria-label', e.title); e.setAttribute('aria-pressed', p.badge === k); e.disabled = !own; e.append(badgeCanvas(k, 26)); e.onclick = () => { p.badge = k; save(); SFX.tick(); fillB(); }; bdg.append(e); }); };
    fillB();
    const frm = r.querySelector('#frm');
    const fillF = () => { frm.innerHTML = ''; FRAMES.forEach(f => { const own = SV.frames.includes(f[0]); const b = document.createElement('button'); b.className = 'tab'; b.textContent = tr(f[1], f[2]); b.disabled = !own; b.setAttribute('aria-pressed', p.frame === f[0]); b.onclick = () => { p.frame = f[0]; save(); SFX.tick(); fillF(); }; frm.append(b); }); };
    fillF();
    const ttl = r.querySelector('#ttl'); ttl.setAttribute('aria-label', tr('Титул', 'Title')); ttl.onkeydown = e => e.stopPropagation();
    [''].concat(SV.titles).forEach(t => { const o = document.createElement('option'); o.value = t; o.textContent = t || tr('Без титула', 'No title'); ttl.append(o); }); ttl.value = p.title;
    ttl.onchange = () => { p.title = ttl.value; save(); SFX.tick(); };
    r.querySelector('#ok').onclick = () => { if (!p.nick) { pn.focus(); pn.classList.add('need'); SFX.bad(); return; } SFX.ok(); showMain(); };
    r.querySelector('#sw').onclick = () => { SFX.tick(); showWho(); };
    r.querySelector('#p-shop').onclick = () => { SFX.ok(); showShop(); }; r.querySelector('#p-ed').onclick = () => { SFX.ok(); showEditor(); }; r.querySelector('#p-col').onclick = () => { SFX.ok(); showCollection(); };
    const pc = r.querySelector('#pcol'); pc.onchange = () => { p.pcol = pc.value; cnt('pcol'); save(); ACH.check(); SFX.tick(); showProfile(); }; const pcr = r.querySelector('#pcr'); if (pcr) pcr.onclick = () => { p.pcol = ''; save(); showProfile(); };
    const del = r.querySelector('#del'); if (del) del.onclick = () => {
      if (!del.dataset.sure) { del.dataset.sure = 1; del.textContent = tr('Точно? Ещё раз', 'Sure? Click again'); return; }
      const k = SV.cur; SV.profiles.splice(k, 1); SV.slotProf = SV.slotProf.map(x => (x === k ? -1 : x > k ? x - 1 : x)); SV.cur = 0; useProfile(0); SFX.bad(); showWho();
    };
  });
}

// ---------- достижения ----------
function showAch() {
  APP.screen = 'ach';
  const got = ACHS.filter(a => SV.ach[a.id]).length;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Награды', 'Awards')}</h2><span class="sp"></span><span class="pill">${tr('Открыто', 'Unlocked')} <b>${got} / ${ACHS.length}</b></span></div>
  <div class="tabs" id="af" style="margin-bottom:14px"><button class="tab" data-f="all" aria-pressed="true">${tr('Все', 'All')}</button><button class="tab" data-f="got" aria-pressed="false">${tr('Открытые', 'Unlocked')}</button><button class="tab" data-f="left" aria-pressed="false">${tr('Осталось', 'Remaining')}</button></div>
  <div class="scroll"><div class="achs" id="al"></div></div>`, r => {
    const al = r.querySelector('#al');
    const fill = f => { al.innerHTML = ''; ACHS.forEach(a => { const ok = !!SV.ach[a.id]; if (f === 'got' && !ok) return; if (f === 'left' && ok) return;
      const d = document.createElement('div'); d.className = 'ach' + (ok ? ' ok' : '');
      const secret = a.hidden && !ok; const t = document.createElement('b'); t.textContent = secret ? '???' : tr(a.n[0], a.n[1]); const s = document.createElement('span'); s.textContent = secret ? tr('Скрытое достижение', 'Hidden achievement') : tr(a.d[0], a.d[1]);
      d.append(t, s); if (a.title && !secret) { const e = document.createElement('em'); e.textContent = tr('титул «', 'title “') + a.title + tr('»', '”'); d.append(e); } al.append(d); }); };
    fill('all');
    r.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { r.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); SFX.tick(); fill(b.dataset.f); });
  });
}

// ---------- настройки ----------
const codeName = c => c.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ').replace('ArrowLeft', '←').replace('ArrowRight', '→').replace('ArrowUp', '↑').replace('ArrowDown', '↓').replace('Space', tr('Пробел', 'Space'));
const KEYS_DEF = KEYS.map(k => JSON.parse(JSON.stringify(k)));
function keyLabel(k) { return [k.l[0], k.r[0], k.a[0]].map(codeName).join(' '); }
function saveKeys() { syncSolo(); KEYS.forEach(k => k.name = keyLabel(k)); SV.keys = KEYS.map(k => ({ l: k.l, r: k.r, a: k.a, name: k.name })); save(); }
function showSettings(tab) {
  APP.screen = 'set'; const s = SV.set; tab = tab || 'main';
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  const body = tab === 'radio' ? radioBody() : tab === 'main' ? `<div class="set">
    <label>${tr('Язык', 'Language')}<span class="tabs"><button class="tab" data-l="ru" aria-pressed="${LANG === 'ru'}">RU</button><button class="tab" data-l="en" aria-pressed="${LANG === 'en'}">EN</button></span></label>
    <label>${tr('Тёмная тема', 'Dark theme')}<input type="checkbox" data-s="dark" ${s.dark ? 'checked' : ''}></label>
    <label>${tr('Звуки', 'Sounds')}<input type="range" id="vol" min="0" max="1" step=".05" value="${s.vol}"></label>
    <label>${tr('Музыка', 'Music')}<input type="range" id="mus" min="0" max="1" step=".05" value="${s.music}"></label>
    <label>${tr('Крупный текст', 'Large text')}<input type="checkbox" data-s="big" ${s.big ? 'checked' : ''}></label>
    <label>${tr('Для дальтоников: фигуры и знаки', 'Colour-blind: shapes & signs')}<input type="checkbox" data-s="cb" ${s.cb ? 'checked' : ''}></label>
    <label>${tr('Ведущий читает вслух', 'Host reads aloud')}<input type="checkbox" data-s="voice" ${s.voice ? 'checked' : ''}></label>
    <label>${tr('Голосование за мини-игру', 'Vote for the mini-game')}<input type="checkbox" data-s="vote" ${s.vote !== false ? 'checked' : ''}></label>
    <label>${tr('Повтор лучшего момента', 'Best moment replay')}<input type="checkbox" data-s="replay" ${s.replay !== false ? 'checked' : ''}></label>
    <label>${tr('Камера следит за игроком', 'Camera follows the player')}<input type="checkbox" data-s="cam" ${s.cam !== false ? 'checked' : ''}></label>
    <label>${tr('Меньше движения', 'Reduce motion')}<input type="checkbox" data-s="calm" ${s.calm ? 'checked' : ''}></label>
    <label>${tr('Сбросить весь прогресс', 'Reset all progress')}<button class="who" id="rst">${tr('Сбросить', 'Reset')}</button></label>
  </div>` : `<p class="lead" style="margin-bottom:14px">${tr('Нажми на кнопку и затем на нужную клавишу. Esc — отмена.', 'Click a button, then press the key you want. Esc cancels.')}</p>
  <div class="rebind">${KEYS.map((k, i) => `<div style="border-top-color:${PC[i]}"><b>P${i + 1}</b>${['l', 'r', 'a'].map(d => `<span class="lbl">${{ l: tr('Влево', 'Left'), r: tr('Вправо', 'Right'), a: tr('Действие', 'Action') }[d]}</span><button class="kb" data-p="${i}" data-d="${d}">${codeName(k[d][0])}</button>`).join('')}
    <span class="lbl">${tr('Геймпад', 'Gamepad')}</span><select class="nick" data-pad="${i}" aria-label="${tr('Геймпад игрока ', 'Gamepad for player ')}${i + 1}"><option value="-1">${tr('Авто', 'Auto')} (${i + 1})</option>${[0, 1, 2, 3].map(j => `<option value="${j}" ${SV.pads[i] === j ? 'selected' : ''}>${tr('Геймпад ', 'Gamepad ')}${j + 1}${pads.some(p => p.index === j) ? ' ✓' : ''}</option>`).join('')}</select></div>`).join('')}</div>
  <div style="display:flex;gap:12px;margin-top:18px;align-items:center"><button class="who" id="kdef">${tr('Вернуть клавиши как было', 'Restore default keys')}</button><span class="soft">${tr('Подключено геймпадов: ', 'Gamepads connected: ')}${pads.length}</span></div>`;
  screen(`<div class="top"><button class="back" data-back>← ${tr('Меню', 'Menu')}</button><h2>${tr('Настройки', 'Settings')}</h2><span class="sp"></span><div class="tabs"><button class="tab" data-t="main" aria-pressed="${tab === 'main'}">${tr('Общие', 'General')}</button><button class="tab" data-t="keys" aria-pressed="${tab === 'keys'}">${tr('Клавиши и геймпады', 'Keys & gamepads')}</button><button class="tab" data-t="radio" aria-pressed="${tab === 'radio'}">${tr('Радио', 'Radio')}</button></div></div>${body}`, r => {
    r.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { SFX.tick(); showSettings(b.dataset.t); });
    if (tab === 'radio') radioWire(r);
    else if (tab === 'main') {
      r.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (LANG !== b.dataset.l) cnt('lang'); s.lang = LANG = b.dataset.l; document.documentElement.lang = LANG; ACH.check(); save(); showSettings(); });
      r.querySelectorAll('[data-s]').forEach(c => c.onchange = () => { s[c.dataset.s] = c.checked; applyLook(); save(); if (c.dataset.s === 'voice' && c.checked) speak(tr('Привет! Я ведущий вечеринки.', 'Hi! I am the party host.')); });
      r.querySelector('#vol').oninput = e => { s.vol = +e.target.value; AU.vol(s.vol); save(); };
      r.querySelector('#mus').oninput = e => { s.music = +e.target.value; save(); };
      const rst = r.querySelector('#rst'); rst.onclick = () => { if (rst.dataset.sure) { localStorage.removeItem(SKEY); SV = SAVE_DEF(); LANG = 'ru'; profInit(); KEYS.forEach((k, i) => Object.assign(k, JSON.parse(JSON.stringify(KEYS_DEF[i])))); save(); applyLook(); APP.goMenu(); } else { rst.dataset.sure = 1; rst.textContent = tr('Точно? Ещё раз', 'Sure? Click again'); } };
    } else {
      r.querySelectorAll('.kb').forEach(b => b.onclick = () => {
        r.querySelectorAll('.kb').forEach(x => x.classList.remove('wait')); b.classList.add('wait'); b.textContent = '…';
        const h = e => { e.preventDefault(); e.stopPropagation(); removeEventListener('keydown', h, true); if (e.code !== 'Escape') { const i = +b.dataset.p, d = b.dataset.d;
          KEYS.forEach((k, j) => ['l', 'r', 'a'].forEach(dd => { if ((j !== i || dd !== d) && k[dd].includes(e.code)) { k[dd] = k[dd].filter(c => c !== e.code); if (!k[dd].length) k[dd] = [KEYS[i][d][0]]; } }));
          KEYS[i][d] = [e.code].concat(KEYS[i][d].slice(1).filter(c => c !== e.code)); saveKeys(); cnt('rebind'); ACH.check(); SFX.ok(); }
          showSettings('keys'); };
        addEventListener('keydown', h, true);
      });
      r.querySelectorAll('[data-pad]').forEach(sl => { sl.onkeydown = e => e.stopPropagation(); sl.onchange = () => { SV.pads[+sl.dataset.pad] = +sl.value; save(); SFX.tick(); }; });
      r.querySelector('#kdef').onclick = () => { KEYS.forEach((k, i) => Object.assign(k, JSON.parse(JSON.stringify(KEYS_DEF[i])))); SV.keys = null; SV.pads = [-1, -1, -1, -1]; syncSolo(); save(); SFX.ok(); showSettings('keys'); };
    }
  });
}
