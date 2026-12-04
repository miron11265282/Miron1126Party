# Музыка трейлера Miron1126Party: бодрый фанк-поп, свой синтез (CC0)
import numpy as np, sys
from scipy.io import wavfile
import music as M
SR = M.SR
bpm = 124; b = 60 / bpm; total = 72 * b + 3.0
m = M.Mix(total); B = lambda k: k * b
prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]
roots = [36, 33, 29, 31]
# 0–8: заставка — колокольчики и «вжух»
for k, nn in enumerate([72, 76, 79, 84, 79, 76, 79, 83]): m.add(M.bell(nn, 1.2, 3.0, 1.5), B(k * 0.5), 0.35, -0.4 + 0.1 * k, 0.5)
m.add(M.riser(B(4), 300, 5000), B(4), 0.35, 0, 0.3); m.add(M.revcym(B(1)), B(7), 0.4)
# 8–56: основной грув
for bar in range(12):
    s0 = 8 + bar * 4; ch = prog[bar % 4]; r = roots[bar % 4]
    m.add(M.pad(ch, B(4), 2400, 0.12, att=0.02, rel=0.3), B(s0), 0.28, 0, 0.4)
    for k in range(4):
        m.add(M.kick(1.0, 50, 0.4), B(s0 + k), 0.85 if k in (0, 2) else 0.55)
        if k in (1, 3): m.add(M.clap(), B(s0 + k), 0.6, 0, 0.35)
        m.add(M.hat(0.05), B(s0 + k + 0.5), 0.3, 0.3)
        m.add(M.hat(0.03), B(s0 + k + 0.75), 0.15, -0.3)
    for k, off in enumerate([0, 0.75, 1.5, 2, 2.75, 3.5]):
        m.add(M.bass(r + (12 if k in (2, 5) else 0), B(0.4), 900, 'sq' if False else 'saw'), B(s0 + off), 0.55)
    mel = [ch[3] + 12, ch[2] + 12, ch[1] + 12, ch[2] + 12, ch[3] + 12, ch[3] + 14, ch[2] + 12, ch[0] + 12]
    for k, nn in enumerate(mel):
        if (bar % 2 == 1 and k > 5): continue
        m.add(M.pluck(nn, 0.22, 5500, 'sq'), B(s0 + k * 0.5), 0.22, 0.5 * np.sin(k), 0.45)
    if bar % 4 == 3: m.add(M.whoosh(0.6), B(s0 + 4) - 0.45, 0.3, 0, 0.2)
# 56–64: подъём
m.add(M.riser(B(8), 200, 9000), B(56), 0.5, 0, 0.3)
for k in range(16): m.add(M.snare(0.15, 230), B(56 + k * 0.5), 0.12 + 0.35 * k / 16, 0, 0.3)
for k in range(8): m.add(M.kick(0.9, 50, 0.4), B(56 + k), 0.7)
for k in range(8): m.add(M.pluck(prog[k % 4][3] + 12, 0.3, 6000, 'sq'), B(56 + k), 0.25, 0, 0.5)
# 64–72: финал — аккорд и колокольчики
m.add(M.boom(3.0, 46), B(64), 0.9, 0, 0.4)
for j, nn in enumerate([48, 60, 64, 67, 71, 74]): m.add(M.piano(nn, 4.0, 0.9), B(64) + j * 0.04, 0.7, -0.4 + 0.16 * j, 0.5)
for k, nn in enumerate([84, 83, 79, 76, 79, 84]): m.add(M.bell(nn, 1.5, 3.0, 1.2), B(65 + k), 0.3, 0.3, 0.6)
out = m.render()
wavfile.write(sys.argv[1], SR, (out * 32767).astype(np.int16))
print('ok', total)
