// 1.4: герои, магазин, сундук, редактор, коллекция, радио, фишки/питомцы на доске, фото
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 }, acceptDownloads: true }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  await pg.evaluate(() => { SV.coins = 5000; SV.chests = 3; curProf().nick = 'Мирон'; save(); APP.goMenu(); });
  const shot = async n => { await pg.evaluate(() => document.querySelectorAll('.toast').forEach(t => t.remove())); await pg.waitForTimeout(250); await pg.screenshot({ path: out + '/l_' + n + '.png' }); };
  await shot('main');
  await pg.evaluate(() => showHeroes()); await shot('heroes');
  await pg.evaluate(() => showShop('hat')); await pg.locator('.shopi').nth(2).click(); await shot('shop_hat');
  for (const k of ['wear', 'pet', 'token', 'sticker']) { await pg.evaluate(k => showShop(k), k); await pg.locator('.shopi').nth(1).click(); }
  await shot('shop_sticker');
  await pg.evaluate(() => showShop('pet')); await shot('shop_pet');
  await pg.click('#ch'); await shot('chest');
  await pg.evaluate(() => showEditor()); await pg.locator('[data-hat="mohawk"]').click(); await pg.locator('[data-e="body"]').nth(4).click(); await pg.fill('#en', 'Мирончик'); await shot('editor'); await pg.click('#eok');
  await shot('profile');
  await pg.evaluate(() => showCollection()); await shot('collection');
  await pg.evaluate(() => showSettings('radio')); await shot('radio');
  const cos = await pg.evaluate(() => JSON.stringify(curProf().cos) + ' hero=' + curProf().hero + ' ' + HEROES[curProf().hero].n[0]);
  // доска с фишкой, питомцем и наклейками; своим цветом
  await pg.evaluate(() => { curProf().pcol = '#00A3FF'; APP.goMenu(); hidePlay(); SV.slotProf = [SV.cur, -1, -1, -1]; startParty({ board: 3, turns: 10, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i ? 6 + i : curProf().hero, bot: i ? 2 : 0 })) }); for (let f = 0; f < 30; f++) partyUpdate(1 / 60); partyDraw(); });
  await shot('board');
  // весь конец вечеринки ботами + фото
  const end = await pg.evaluate(() => { PT.pl[0].bot = 1; PT.max = 2; let f = 0; for (; f < 60 * 900 && APP.scene !== 'menu' && !(PT && PT.st === 'end'); f++) { if (APP.scene === 'party' && PT) partyUpdate(1 / 60); else if (MG) miniUpdate(1 / 60); } if (PT) { for (let k = 0; k < 200; k++) partyUpdate(1 / 60); partyDraw(); } return [f, PT && PT.st, SV.chests]; });
  await shot('end');
  const dl = pg.waitForEvent('download', { timeout: 5000 }).catch(() => null); await pg.keyboard.press('KeyP'); const d = await dl;
  // все герои рисуются
  const heroes = await pg.evaluate(() => { const c = document.createElement('canvas'); let bad = 0; HEROES.forEach((h, i) => { try { heroCanvas(i, 50, 1); heroCanvas(i, 50, -1); } catch (e) { bad++; } }); return HEROES.length + ' bad=' + bad; });
  console.log(JSON.stringify({ cos, end, photo: !!d, heroes, ach: Object.keys(SV_ach = await pg.evaluate(() => SV.ach)).filter(k => k[0] === 'c' && k.length === 2), errs }));
  await b.close();
})();
