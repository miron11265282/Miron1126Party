// 1.3: кадры новых механик посреди игры
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  for (const id of ['t_trace', 's_vault', 'h_hoops', 'p_wparts', 't_compare', 'c_pairs', 'h_hide', 'b_glitch']) {
    await pg.evaluate(id => { document.getElementById('ui').innerHTML = ''; APP.scene = 'mini'; startMini(GAMES.find(g => g.id === id), [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: 1 + i % 3 })), { onEnd: () => {} }); for (let f = 0; f < 60 * 9; f++) miniUpdate(1 / 60); miniDraw(); APP.scene = 'none'; }, id);
    await pg.screenshot({ path: out + '/n_' + id + '.png' });
  }
  console.log(errs); await b.close();
})();
