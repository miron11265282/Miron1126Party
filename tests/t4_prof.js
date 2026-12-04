// 1.1: «Кто играет?», профиль, награды, настройки, клавиши
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.';
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const shot = n => pg.screenshot({ path: out + '/' + n + '.png' });
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party); await pg.waitForTimeout(400);
  await shot('p1_who'); await pg.click('.pcard'); await pg.waitForTimeout(200);
  await pg.fill('#pn', 'Мирон'); await pg.click('#cols .swc:nth-child(3)'); await pg.click('#bdg .bd1:nth-child(3)'); await shot('p2_prof');
  await pg.click('#ok'); await pg.waitForTimeout(200); await shot('p3_main');
  await pg.click('#m-me'); await pg.click('#sw'); await pg.click('.pcard.add'); await pg.fill('#pn', 'Аня'); await pg.click('#ok');
  await pg.click('#m-ach'); await pg.waitForTimeout(200); await shot('p4_ach');
  await pg.click('[data-back]'); await pg.click('#m-set'); await pg.check('[data-s=big]'); await pg.check('[data-s=cb]'); await shot('p5_set');
  await pg.click('[data-t=keys]'); await pg.click('.kb[data-p="0"][data-d="a"]'); await pg.keyboard.press('KeyQ'); await pg.waitForTimeout(100); await shot('p6_keys');
  const keys = await pg.evaluate(() => KEYS[0]);
  await pg.click('[data-back]'); await pg.click('#m-party'); await pg.click('#hn [data-n="2"]'); await pg.waitForTimeout(100); await shot('p7_setup');
  await pg.click('#go'); await pg.waitForTimeout(2500); await shot('p8_board');
  // ускоренная вечеринка ботами: все слоты — боты, кроме проверки итогов профиля
  await pg.evaluate(() => { const P = window.__party.PT; P.pl.forEach(p => p.bot = p.bot || 0); });
  const st = await pg.evaluate(() => ({ profs: SV.profiles.map(p => [p.nick, p.col, p.badge]), slot: SV.slotProf, ach: Object.keys(SV.ach), names: window.__party.PT.pl.map(p => p.nick) }));
  console.log(JSON.stringify({ keys: keys.name, st, errs }));
  await b.close();
})();
