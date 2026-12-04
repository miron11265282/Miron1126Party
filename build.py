#!/usr/bin/env python3
"""Собирает игру в один файл docs/play/index.html (шрифты лежат рядом в docs/play/f)."""
import pathlib
R = pathlib.Path(__file__).parent
ORDER = ['core', 'art', 'mini', 'eng', 'eng13', 'games', 'games13', 'prof', 'board', 'board12', 'party13', 'main', 'ui11', 'hero14', 'city15']
js = '\n'.join((R / 'src' / f'{n}.js').read_text(encoding='utf-8') for n in ORDER)
html = (R / 'src' / 'shell.html').read_text(encoding='utf-8')
html = html.replace('/*FONTS*/', "@import url(f/fonts.css);").replace('/*JS*/', js)
out = R / 'docs' / 'play' / 'index.html'
out.write_text(html, encoding='utf-8')
print(out, len(html) // 1024, 'KB')
