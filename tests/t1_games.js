// Прогон всех мини-игр ботами (1, 2 и 4 игрока) + вечеринки целиком
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|TUNNEL/.test(m.text())) errs.push(m.text()); });
  await pg.goto('http://localhost:8765/docs/play/index.html'); await pg.waitForFunction(() => window.__party);
  const res = await pg.evaluate(() => {
    const out = []; const P = window.__party;
    for (const gm of P.GAMES) for (const n of [4, 2, 1]) {
      let done = null; APP.scene = 'mini';
      startMini(gm, [0, 1, 2, 3].slice(0, n).map(i => ({ slot: i, hero: i, bot: 1 + (i % 3) })), { fast: 1, onEnd: r => done = r });
      let f = 0; for (; f < 60 * 140 && !done; f++) { miniUpdate(1 / 60); if (f % 7 === 0 && MG) miniDraw(); }
      out.push({ id: gm.id, n, f, ok: !!done, sc: done ? done.map(r => Math.round(r.sc)) : null });
    }
    return out;
  });
  const bad = res.filter(r => !r.ok); const zero = res.filter(r => r.ok && r.sc.every(s => s === 0));
  console.log('games', res.length / 3, 'runs', res.length, 'not finished', bad.length, 'all-zero', zero.map(r => r.id + ':' + r.n).join(' '));
  bad.forEach(r => console.log('NOT FINISHED', r.id, r.n));
  console.log(res.filter(r => r.n === 4).map(r => r.id + ' ' + r.sc.join('/') + ' ' + (r.f / 60).toFixed(0) + 's').join('\n'));
  // вечеринка: 4 бота, 10 ходов
  const party = await pg.evaluate(() => {
    startParty({ board: 1, turns: 10, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: i, bot: 1 + (i % 3) })) });
    let f = 0; for (; f < 60 * 60 * 40; f++) { if (APP.scene === 'mini' && MG) miniUpdate(1 / 60); else if (PT) partyUpdate(1 / 60); if (f % 9 === 0) { if (MG) miniDraw(); else if (PT) partyDraw(); } if (PT && PT.st === 'end' && PT.t > 1) { partyDraw(); break; } }
    return { f, st: PT && PT.st, turn: PT && PT.turn, pl: PT && PT.pl.map(p => [p.stars, p.coins, p.wins, p.items.length]) };
  });
  console.log('party', JSON.stringify(party));
  console.log('errors', errs.length, [...new Set(errs)].slice(0, 10).join('\n'));
  await b.close();
})();
