// Ники: ввод в настройке, показ на доске и в мини-игре
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party); await pg.waitForTimeout(400);
  await pg.click('.pcard'); await pg.fill('#pn', 'Мирон<b>'); await pg.click('#ok');
  await pg.click('#m-party'); await pg.click('#hn [data-n="2"]'); await pg.click('.slot:nth-child(2) .sq[title]');
  await pg.screenshot({ path: process.argv[2] + '/nick_setup.png' });
  const v = await pg.evaluate(() => [curProf().nick, ...SV.nicks]);
  await pg.click('#go'); await pg.waitForTimeout(2600);
  await pg.screenshot({ path: process.argv[2] + '/nick_board.png' });
  const names = await pg.evaluate(() => PT.pl.map(p => pname(p)));
  console.log('nicks', JSON.stringify(v), 'board', JSON.stringify(names), 'errors', errs);
  await b.close();
})();
