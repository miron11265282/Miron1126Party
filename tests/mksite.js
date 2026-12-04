// Делает скриншоты и страницу docs/index.html из списка мини-игр
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party); await pg.waitForTimeout(500);
  const D = path.join(__dirname, '../docs/img');
  const shot = async n => { await pg.waitForTimeout(120); const buf = await pg.screenshot({ type: 'jpeg', quality: 82 }); fs.writeFileSync(path.join(D, n + '.jpg'), buf); };
  await pg.evaluate(() => { curProf().nick = 'Мирон'; curProf().col = 0; curProf().badge = 1; curProf().title = 'Душа компании'; SV.titles.push('Душа компании'); curProf().xp = 2600; curProf().st = { parties: 14, wins: 6, games: 140, gwins: 52 }; curProf().fav = { c_burger: 9 }; ['p1', 'w1', 'nk', 'col', 'bdg', 'm1', 'm10'].forEach(id => SV.ach[id] = 1); showMain(); });
  await pg.waitForTimeout(300); await shot('menu');
  await pg.evaluate(() => showProfile()); await shot('profile');
  await pg.evaluate(() => showAch()); await shot('awards');
  await pg.evaluate(() => { document.getElementById('ui').innerHTML = ''; SV.set.cam = true; startParty({ board: 8, turns: 10, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: [0, 1, 4, 6][i], bot: 2, nick: ['Мирон', 'Аня', 'Олег', 'Петрович'][i] })) }); for (let f = 0; f < 60 * 60 * 3 && !(PT.st === 'move' && PT.turn > 1); f++) { if (APP.scene === 'mini' && MG) miniUpdate(1 / 60); else partyUpdate(1 / 60); } for (let f = 0; f < 50; f++) { partyUpdate(1 / 60); partyDraw(); } APP.scene = 'party'; MG = null; partyDraw(); APP.scene = 'none'; });
  await shot('board12');
  await pg.evaluate(() => { APP.scene = 'party'; for (let f = 0; f < 60 * 60 * 40 && !(PT.st === 'stats' && PT.t > 1); f++) { if (APP.scene === 'mini' && MG) miniUpdate(1 / 60); else if (PT) partyUpdate(1 / 60); if (PT && PT.st === 'end' && !PT.ord) partyDraw(); } partyDraw(); APP.scene = 'none'; });
  await shot('stats');
  await pg.evaluate(() => { document.getElementById('ui').innerHTML = ''; startParty({ board: 1, turns: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: [0, 1, 4, 6][i], bot: 2 })) }); for (let f = 0; f < 60 * 30; f++) { partyUpdate(1 / 60); if (PT.st === 'roll' && PT.cur === 1) break; } for (let f = 0; f < 20; f++) partyUpdate(1 / 60); });
  await shot('board');
  for (const id of ['c_burger', 'p_unscrew', 's_trace', 'c_chop', 'p_magnet', 'm_courier']) {
    await pg.evaluate(id => { PT = null; APP.scene = 'mini'; startMini(GAMES.find(g => g.id === id), [0, 1, 2, 3].map(i => ({ slot: i, hero: [0, 1, 4, 6][i], bot: 1 + i % 3 })), { onEnd: () => {} }); for (let f = 0; f < 60 * 7.5; f++) miniUpdate(1 / 60); }, id);
    await shot('g_' + id);
  }
  const games = await pg.evaluate(() => GAMES.filter(g => !g.boss).map(g => ({ id: g.id, w: g.world, n: g.name[0], h: g.how[0] })));
  const worlds = await pg.evaluate(() => WORLDS);
  await b.close();
  const by = {}; games.forEach(g => (by[g.w] = by[g.w] || []).push(g));
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const list = Object.keys(worlds).map(w => `<section class="w"><h3><i style="background:${worlds[w].col}"></i>${worlds[w].n[0]} <span>${by[w].length}</span></h3><ul>${by[w].map(g => `<li><b>${esc(g.n)}</b><span>${esc(g.h)}</span></li>`).join('')}</ul></section>`).join('');
  const html = fs.readFileSync(path.join(__dirname, 'site.tpl.html'), 'utf8').replace('<!--LIST-->', list).replace(/<!--N-->/g, games.length);
  fs.writeFileSync(path.join(__dirname, '../docs/index.html'), html); console.log('site ok', games.length);
})();
