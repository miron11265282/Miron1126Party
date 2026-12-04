// Трейлер Miron1126Party: настоящая игра (боты) + титры, 1920×1080, 30 к/с
const { chromium } = require('playwright'); const { spawn } = require('child_process');
const prev = process.argv[2]; const FPS = 30, BPM = 124, BT = 60 / BPM, DUR = 72 * BT + 3;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('E:', e.message));
  await p.goto('http://localhost:8765/docs/play/index.html'); await p.waitForFunction(() => window.__party); await p.waitForTimeout(800);
  await p.evaluate(([BT]) => {
    document.getElementById('ui').innerHTML = ''; document.getElementById('pause').style.display = 'none'; APP.scene = 'none';
    const HER = [0, 1, 4, 6];
    const CLIPS = ['c_burger', 'p_unscrew', 's_trace', 'c_chop', 'h_keeper', 'p_magnet', 'm_courier', 's_lock', 'c_soup', 'h_coins'];
    const FAST = ['p_parts', 'c_flip', 's_spam', 'st_launch', 'p_tower', 'm_night', 'c_oil', 'h_playlist'];
    let cur = null;
    const startClip = (id, warm) => { PT = null; startMini(GAMES.find(g => g.id === id), [0, 1, 2, 3].map(i => ({ slot: i, hero: HER[i], bot: 1 + (i + id.length) % 3 })), { fast: 1, onEnd: () => {} }); for (let f = 0; f < 60 * 12 && MG && !(MG.phase === 'play' && MG.t > warm); f++) miniUpdate(1 / 60); cur = id; };
    const pill = (s, x, y, col, size) => { g.font = `600 ${size || 22}px ${FT}`; const w = g.measureText(s).width; box(x, y - 24, w + 40, 48, 24, col); txt(s, x + 20, y, size || 22, '#fff', 'left', FT, 600); return w + 40; };
    const big = (s, y, size, col, a) => { g.globalAlpha = a; txt(s, W / 2, y, size, col || C.ink, 'center', FD); g.globalAlpha = 1; };
    window.TR = (t) => {
      const k = t / BT; frameBegin();
      if (k < 8) { // заставка
        APP.screen = 'main'; menuDraw(1 / 30);
        g.globalAlpha = .055; txt('party', -10, 640, 300, C.ink, 'left', FD); g.globalAlpha = 1;
        const a1 = ease(Math.min(1, k / 1.5)); g.globalAlpha = a1; txt('Miron1126', 56 - (1 - a1) * 60, 200, 92, C.ink, 'left', FD); g.globalAlpha = 1;
        if (k > 4) { const a2 = ease(Math.min(1, (k - 4) / 1.2)); g.globalAlpha = a2; txt('Party', 56, 290 + (1 - a2) * 40, 92, C.hot, 'left', FD); g.globalAlpha = 1; }
        if (k > 5.5) { g.globalAlpha = Math.min(1, (k - 5.5) / 1); wrapText('Вечеринка на 1–4 игроков за одной клавиатурой', 60, 380, 520, 24, C.ink2, 34); g.globalAlpha = 1; }
        return;
      }
      if (k < 16) { // доска
        if (!PT) { MG = null; startParty({ board: 1, turns: 20, pl: [0, 1, 2, 3].map(i => ({ slot: i, hero: HER[i], bot: 3 })) }); for (let f = 0; f < 60 * 20 && PT.st !== 'roll'; f++) partyUpdate(1 / 60); PT.msg = null; }
        for (let i = 0; i < 2; i++) { if (APP.scene === 'mini' && MG) miniUpdate(1 / 60); else partyUpdate(1 / 60); }
        if (MG) miniDraw(); else partyDraw();
        const a = Math.min(1, (k - 8) * 2); g.globalAlpha = a; pill(k < 12 ? 'Бросай кубик' : 'Покупай звёзды за 20 монет', 40, 668, C.ink, 26); g.globalAlpha = 1; return;
      }
      if (k < 56) { // монтаж мини-игр
        const i = Math.floor((k - 16) / 4), id = CLIPS[i];
        if (cur !== id) startClip(id, 2.5);
        for (let s = 0; s < 2; s++) if (MG) miniUpdate(1 / 60); if (MG) miniDraw();
        const gm = GAMES.find(x => x.id === id), wd = WORLDS[gm.world];
        const loc = (k - 16) % 4; if (loc < .15) { g.fillStyle = `rgba(255,255,255,${1 - loc / .15})`; g.fillRect(0, 0, W, H); }
        g.fillStyle = 'rgba(21,23,27,.82)'; rr(28, 598, 520, 96, 26); g.fill(); txt(gm.name[0], 56, 632, 28, '#fff', 'left', FD); pill(wd.n[0], 56, 670, wd.col, 17);
        const cap = ['Мини-игра после каждого хода', 'Миры PhoneLogy, Кухни и Signal Lost', 'Все механики разные', '4 игрока на одной клавиатуре', 'Боты трёх уровней'][Math.floor(i / 2)];
        g.globalAlpha = Math.min(1, loc * 3); pill(cap, W - 40 - (g.font = `600 22px ${FT}`, g.measureText(cap).width + 40), 668, C.hot, 22); g.globalAlpha = 1;
        return;
      }
      if (k < 64) { // быстрые кадры
        const i = Math.floor(k - 56), id = FAST[i];
        if (cur !== id) startClip(id, 3);
        for (let s = 0; s < 2; s++) if (MG) miniUpdate(1 / 60); if (MG) miniDraw();
        g.fillStyle = 'rgba(231,233,236,.78)'; g.fillRect(0, 0, W, H);
        const s1 = k < 60 ? '60 мини-игр' : '6 досок · 12 героев'; const sc = 1 + ((k % 1) < .2 ? (1 - (k % 1) / .2) * .06 : 0);
        g.save(); g.translate(W / 2, H / 2); g.scale(sc, sc); txt(s1, 0, 0, 96, C.ink, 'center', FD); g.restore();
        txt(k < 60 ? 'ремонт, кухня, взлом, ритм, гонки, башни, ловкость' : 'вечеринка, мини-аркада и свободная игра', W / 2, H / 2 + 90, 26, C.ink2, 'center', FT, 500);
        return;
      }
      // финал
      MG = null; g.fillStyle = C.ink; g.fillRect(0, 0, W, H);
      g.globalAlpha = .07; txt('party', -10, 650, 300, '#fff', 'left', FD); g.globalAlpha = 1;
      const a = ease(Math.min(1, (k - 64) / 1.5));
      g.globalAlpha = a; txt('Miron1126', 80, 190, 86, '#fff', 'left', FD); txt('Party', 80, 280, 86, C.hot, 'left', FD);
      txt('Играть бесплатно в браузере или скачать для Windows', 84, 370, 26, '#D5D9DF', 'left', FT, 500);
      const links = ['miron11265282.github.io/Miron1126Party', 'github.com/miron11265282', 't.me/miron1126'];
      links.forEach((s, j) => { const aa = ease(clamp((k - 65 - j * .6) / 1, 0, 1)); g.globalAlpha = aa; box(84, 420 + j * 66, 560, 52, 26, j === 0 ? C.hot : '#2E333A'); txt(s, 108, 446 + j * 66, 22, '#fff', 'left', FT, 600); });
      g.globalAlpha = 1; HER.forEach((h, j) => drawHero(h, 860 + j * 110, 520 - Math.abs(Math.sin(t * 4 + j)) * 16, 1.6, 1, t + j));
      starW(1030, 330, 46, C.hot);
    };
  }, [BT]);
  if (prev) { let i = 0; const ts = prev.split(',').map(Number); let f = 0; for (const tt of ts) { while (f / FPS < tt) { await p.evaluate(t => TR(t), f / FPS); f++; } await p.screenshot({ path: `/home/user/tr/prev_${i++}.jpg`, quality: 80 }); } await b.close(); return; }
  const out = '/home/user/tr/Miron1126Party_trailer_16x9.mp4';
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-i', '/home/user/tr/party.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', '' + FPS, '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.floor(DUR * FPS); const t0 = Date.now();
  for (let f = 0; f < N; f++) { await p.evaluate(t => TR(t), f / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 300 == 0) console.log(f, '/', N, ((Date.now() - t0) / 1000 | 0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
