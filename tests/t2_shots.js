const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party); await pg.waitForTimeout(600);
  const D = process.argv[2] || '/tmp/claude-0/shots';
  await pg.screenshot({ path: D + '/menu.png' });
  await pg.click('#m-party'); await pg.waitForTimeout(300); await pg.screenshot({ path: D + '/setup.png' });
  await pg.click('[data-back]'); await pg.click('#m-arc'); await pg.waitForTimeout(300); await pg.screenshot({ path: D + '/arcade.png' });
  await pg.click('[data-back]');
  // доска
  await pg.evaluate(() => { document.getElementById('ui').innerHTML = ''; startParty({ board: 0, turns: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: 2 })) }); for (let f = 0; f < 60 * 14; f++) { if (APP.scene === 'mini' && MG) break; partyUpdate(1 / 60); } });
  await pg.waitForTimeout(300); await pg.screenshot({ path: D + '/board.png' });
  for (const id of (process.argv[3] || 'p_unscrew,c_burger,s_trace,c_chop,p_magnet,h_keeper,m_courier,s_lock').split(',')) {
    await pg.evaluate(id => { PT = null; APP.scene = 'mini'; startMini(GAMES.find(g => g.id === id), [0, 1, 2, 3].map(i => ({ slot: i, hero: i + 4, bot: 2 })), { onEnd: () => {} }); }, id);
    if (id === 'p_unscrew') { await pg.waitForTimeout(500); await pg.screenshot({ path: D + '/intro_' + id + '.png' }); }
    await pg.evaluate(() => { for (let f = 0; f < 60 * 9; f++) miniUpdate(1 / 60); });
    await pg.waitForTimeout(150); await pg.screenshot({ path: D + '/g_' + id + '.png' });
  }
  console.log('errors', errs);
  await b.close();
})();
