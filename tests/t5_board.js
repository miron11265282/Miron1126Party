// 1.2: все доски, 2 на 2, предметы, сохранение, «только мини-игры», сюжет
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  const run = cfg => pg.evaluate(cfg => {
    document.getElementById('ui').innerHTML = ''; startParty(Object.assign({ pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: 1 + i % 3 })) }, cfg));
    PT.pl.forEach(p => p.items = ['trap', 'glove', 'rain']); let f = 0, shifts = 0, last = 1;
    for (; f < 60 * 60 * 30; f++) { if (APP.scene === 'mini' && MG) miniUpdate(1 / 60); else if (PT) partyUpdate(1 / 60); if (f % 9 === 0) { if (MG) miniDraw(); else if (PT) partyDraw(); } if (PT && PT.st === 'stats' && PT.t > 1) { partyDraw(); break; } }
    return { b: cfg.board, f, st: PT && PT.st, turn: PT && PT.turn, bank: PT && PT.bank, stars: PT && PT.pl.map(p => p.stars), team: PT && PT.teams, ord: PT && PT.ord && PT.ord.map(p => p.slot) };
  }, cfg);
  for (let bd = 6; bd < 10; bd++) console.log(JSON.stringify(await run({ board: bd, turns: 5, cost: 10 })));
  console.log(JSON.stringify(await run({ board: 1, turns: 10, cost: 30, teams: true })));
  await pg.screenshot({ path: out + '/b_stats.png' });
  // кадры: камера, кубик, мини-карта
  await pg.evaluate(() => { APP.goMenu(); hidePlay(); startParty({ board: 8, turns: 10, cost: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: i ? 2 : 0, nick: i ? '' : 'Мирон' })) }); });
  await pg.waitForTimeout(2600); await pg.keyboard.press('KeyW'); await pg.waitForTimeout(1300); await pg.screenshot({ path: out + '/b_roll.png' });
  await pg.keyboard.press('KeyW'); await pg.waitForTimeout(1500); await pg.screenshot({ path: out + '/b_move.png' });
  const saved = await pg.evaluate(() => !!partySaveInfo());
  await pg.evaluate(() => APP.goMenu()); await pg.waitForTimeout(300); await pg.screenshot({ path: out + '/b_menu.png' });
  await pg.click('#m-cont'); await pg.waitForTimeout(800); const cont = await pg.evaluate(() => PT && PT.def.id);
  await pg.evaluate(() => APP.goMenu()); await pg.click('#m-party'); await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/b_setup.png' });
  // только мини-игры ботами
  const mar = await pg.evaluate(() => { APP.goMenu(); startMarathon([0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: 1 + i % 3 })), 3); let f = 0; for (; f < 60 * 60 * 10 && APP.scene === 'mini'; f++) { if (MG) miniUpdate(1 / 60); if (f % 30 === 0 && MG) miniDraw(); } return { f, screen: APP.screen, pts: MAR.pts }; });
  await pg.waitForTimeout(300); await pg.screenshot({ path: out + '/b_mar.png' });
  await pg.evaluate(() => { APP.goMenu(); showStory(); }); await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/b_story.png' });
  await pg.click('[data-c="0"]'); await pg.waitForTimeout(500); const story = await pg.evaluate(() => PT && [PT.story, PT.pl.map(p => p.bot)]);
  console.log(JSON.stringify({ saved, cont, mar, story, errs }));
  await b.close();
})();
