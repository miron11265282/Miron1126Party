// 1.3: голосование, босс, 1 против 3, кооп, пробный раунд, мини-игра дня
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || '.'; const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  const run = (turn, lands) => pg.evaluate(([turn, lands]) => { APP.goMenu(); hidePlay(); startParty({ board: 0, turns: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: i ? 2 : 0 })) }); PT.turn = turn; PT.pl.forEach((p, i) => p.land = lands[i]); PT.cur = -1; beginPartyMini();
    const st0 = PT.st; for (let f = 0; f < 60 * 11 && PT.st === 'vote'; f++) { partyUpdate(1 / 60); if (f === 120) partyDraw(); }
    const S = MG; const info = { st0, game: S && S.g.id, boss: S && !!S.g.boss, vs1: S && !!S.opt.vs1, coop: S && S.opt.coop, teams: S && S.opt.teams };
    PT.pl[0].bot = 1; S && S.pl.forEach(p => { p.bot = p.bot || 1; p.ready = true; });
    for (let f = 0; f < 60 * 120 && APP.scene === 'mini'; f++) { if (MG) miniUpdate(1 / 60); }
    info.after = PT.st; info.turn = PT.turn; return info; }, [turn, lands]);
  console.log(JSON.stringify(await run(5, ['blue', 'red', 'red', 'red'])));
  console.log(JSON.stringify(await run(2, ['blue', 'red', 'red', 'red'])));
  console.log(JSON.stringify(await run(3, ['blue', 'blue', 'red', 'red'])));
  // кадр голосования
  await pg.evaluate(() => { APP.goMenu(); hidePlay(); startParty({ board: 0, turns: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: i ? 2 : 0 })) }); PT.cur = -1; beginPartyMini(); for (let f = 0; f < 100; f++) partyUpdate(1 / 60); });
  await pg.waitForTimeout(200); await pg.screenshot({ path: out + '/v_vote.png' });
  // пробный раунд: ← на заставке
  const trial = await pg.evaluate(() => { APP.goMenu(); hidePlay(); APP.scene = 'mini'; startMini(GAMES.find(g => g.id === 'p_unscrew'), [{ slot: 0, hero: 0, bot: 0 }], {}); for (let f = 0; f < 40; f++) miniUpdate(1 / 60); held.add('KeyA'); miniUpdate(1 / 60); held.delete('KeyA'); return [MG.opt.trial, MG.T]; });
  await pg.evaluate(() => { APP.goMenu(); }); await pg.click('#m-day'); await pg.waitForTimeout(500); const day = await pg.evaluate(() => MG && MG.g.id);
  console.log(JSON.stringify({ trial, day, errs })); await b.close();
})();
