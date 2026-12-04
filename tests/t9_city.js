// 1.5: режим «Город» — вся партия ботами + снимки
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  const shot = async n => { await pg.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await pg.waitForTimeout(150); await pg.screenshot({ path: out + '/c_' + n + '.png' }); };
  await pg.evaluate(() => { startCity([0, 1, 2, 3].map(i => ({ slot: i, hero: [0, 13, 15, 20][i], bot: i ? 2 : 0 })), 8); for (let f = 0; f < 40; f++) cityUpdate(1 / 60); cityDraw(); });
  await shot('intro');
  // бот за P1, крутим до середины
  const step = (frames, stopAt) => pg.evaluate(([frames, stopAt]) => { CT.pl[0].bot = 2; let f = 0; for (; f < frames; f++) { if (APP.scene === 'city' && CT) { cityUpdate(1 / 60); if (stopAt && CT.st === stopAt && CT.cur >= 0) break; } else if (MG) { MG.pl.forEach(p => { p.ready = true; }); miniUpdate(1 / 60); } else break; } if (APP.scene === 'city' && CT) cityDraw(); else if (MG) miniDraw(); return [f, APP.scene, CT && CT.st, CT && CT.turn]; }, [frames, stopAt]);
  console.log(JSON.stringify(await step(60 * 60, 'choice'))); await shot('choice');
  const r3 = await pg.evaluate(() => { CT.pl[0].bot = 2; let f = 0; for (; f < 60 * 3000 && !(CT && CT.turn >= 4 && CT.st === 'turn'); f++) { if (APP.scene === 'city') cityUpdate(1 / 60); else if (MG) miniUpdate(1 / 60); else break; } CT.day = .75; cityDraw(); return [f, CT.turn]; });
  console.log(JSON.stringify(r3)); await shot('mid_night');
  await pg.evaluate(() => { CT.day = .25; CT.showLog = 1; MOUSE.x = 700; MOUSE.y = 200; cityDraw(); }); await shot('mid_day');
  const end = await pg.evaluate(() => { let f = 0; for (; f < 60 * 6000 && !(CT && CT.st === 'end'); f++) { if (APP.scene === 'city') cityUpdate(1 / 60); else if (MG) miniUpdate(1 / 60); } if (CT) { for (let k = 0; k < 100; k++) cityUpdate(1 / 60); cityDraw(); } return CT && { f, st: CT.st, turn: CT.turn, worth: CT.ord.map(p => worth(p)), lots: CT.tiles.filter(t => t.owner >= 0).length, houses: CT.tiles.reduce((a, t) => a + (t.lvl || 0), 0), awards: CT.awards.length, chal: CT.pl.reduce((a, p) => a + p.chal, 0) }; });
  await shot('end');
  console.log(JSON.stringify({ end, errs })); await b.close();
})();
// витрина: застроенный город днём и ночью
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  await pg.evaluate(() => { startCity([0, 1, 2, 3].map(i => ({ slot: i, hero: [0, 13, 15, 20][i], bot: 2 })), 8); CT.tiles.forEach((t, i) => { if (t.t === 'lot' && i % 3) { t.owner = i % 4; t.lvl = i % 5; } }); CT.pl.forEach((p, i) => p.pos = [3, 11, 19, 27][i]); CT.st = 'wait'; CT.wt = 999; CT.msg = null; for (let f = 0; f < 90; f++) cityUpdate(1 / 60); });
  await pg.waitForTimeout(300); await pg.screenshot({ path: out + '/c_show_day.png' });
  await pg.evaluate(() => { CT.day = .75; }); await pg.waitForTimeout(300); await pg.screenshot({ path: out + '/c_show_night.png' }); await b.close();
})();
