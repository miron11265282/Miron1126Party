// 1.3: +74 мини-игры. Новые миры из других проектов и сезонные игры.
Object.assign(WORLDS, {
  tech: { n: ['TechVerse', 'TechVerse'], col: '#0E9F9A', bg: '#DCE7E7' },
  flash: { n: ['FlashLab', 'FlashLab'], col: '#D6336C', bg: '#EEDFE5' },
  shop: { n: ['TechShop', 'TechShop'], col: '#B07D00', bg: '#EFE8D8' },
  numer: { n: ['Нумерология', 'Numerology'], col: '#5B4FE0', bg: '#E2E1F0' },
  season: { n: ['Сезоны', 'Seasons'], col: '#3A86C8', bg: '#DFE8F0' },
});
const LINE_HOW = ['← и → ведут перо. Держись на пунктирной линии: каждая секунда на ней даёт очки. Линия ускоряется.', '← and → steer the pen. Stay on the dashed line: every second on it scores. The line speeds up.'];
const MAZE_HOW = ['Шарик всегда катится вниз. ← и → поворачивают поле. Докати шарик до цели, пока не кончилось время.', 'The ball always rolls down. ← and → rotate the board. Roll the ball to the goal before time runs out.'];
const PHYS_HOW = ['Первое нажатие ставит угол, второе — силу. Попади в центр: 3 очка, рядом — 1–2. Шесть бросков.', 'First press sets the angle, second sets the power. Hit the centre for 3 points, near for 1–2. Six throws.'];
const WORD_HOW = ['Собери слово по буквам по порядку. ← и → выбирают букву, действие берёт. Мышью можно кликать.', 'Build the word letter by letter in order. ← and → pick a letter, action takes it. You can click with the mouse.'];
const MATH_HOW = ['Реши пример в уме. Три ответа: ←, действие и →. Ошибка замораживает на секунду.', 'Solve it in your head. Three answers: ←, action and →. A mistake freezes you for a second.'];
const PAIR_HOW = ['Открывай карточки по две и находи пары. ← и → двигают рамку, действие открывает.', 'Flip two cards at a time and find pairs. ← and → move the frame, action flips.'];
const HIDE_HOW = ['Смотри, под какой крышкой спрятан предмет. Крышки перемешаются — выбери нужную. Шесть раундов.', 'Watch which cover hides the item. They shuffle — pick the right one. Six rounds.'];
const BOSS_HOW = ['Общий босс против всех! ← и → бегать, действие — стрелять. Уворачивайся от его снарядов. Победите босса вместе, а лучший стрелок получит больше.', 'A boss against everyone! ← and → to run, action to shoot. Dodge its shots. Beat the boss together; the best shooter gets more.'];

// ---------- линия ----------
G('t_trace', 'line', 'tech', ['Обведи чип', 'Trace the chip'], LINE_HOW, { item: 'chip', amp: .6, tol: .15 });
G('p_glue', 'line', 'phone', ['Клей по контуру', 'Glue the outline'], LINE_HOW, { item: 'phone', amp: .5, tol: .13, sp: 1.1 });
G('c_cream', 'line', 'cook', ['Крем на торт', 'Cream on the cake'], LINE_HOW, { item: 'pancake', amp: .7, freq: .8, tol: .17 });
G('s_redact', 'line', 'signal', ['Вычеркни строку', 'Redact the line'], LINE_HOW, { item: 'file', amp: .75, zig: 1, tol: .15 });
G('f_contour', 'line', 'flash', ['Контур кадра', 'Frame contour'], LINE_HOW, { item: 'cam', amp: .65, freq: 1.3, tol: .14 });
G('h_route', 'line', 'hub', ['Маршрут сигнала', 'Signal route'], LINE_HOW, { item: 'wave', amp: .8, freq: 1.1, tol: .16, sp: 1.15 });
G('m_road', 'line', 'city', ['Разметка дороги', 'Road marking'], LINE_HOW, { item: 'car', amp: .55, zig: 1, tol: .13, sp: 1.2 });
G('n_fate', 'line', 'numer', ['Линия судьбы', 'Line of fate'], LINE_HOW, { item: 'eye', amp: .85, freq: .9, tol: .15 });
G('sh_tape', 'line', 'shop', ['Скотч на коробку', 'Tape the box'], LINE_HOW, { item: 'box', amp: .45, freq: 1.5, tol: .12, sp: 1.25 });

// ---------- лабиринт с поворотом ----------
G('t_packet', 'maze', 'tech', ['Пакет в сети', 'Packet in the net'], MAZE_HOW, { goal: 'packet', n: 7, dens: .3 });
G('p_case', 'maze', 'phone', ['Винт в корпусе', 'Screw in the case'], MAZE_HOW, { goal: 'screw', n: 6, dens: .28 });
G('c_pan', 'maze', 'cook', ['Яйцо на сковороду', 'Egg to the pan'], MAZE_HOW, { goal: 'egg', n: 7, dens: .32 });
G('s_vault', 'maze', 'signal', ['Ключ от сейфа', 'Vault key'], MAZE_HOW, { goal: 'key', n: 8, dens: .3 });
G('h_player', 'maze', 'hub', ['Нота в плеере', 'Note in the player'], MAZE_HOW, { goal: 'note', n: 7, dens: .26 });
G('m_parking', 'maze', 'city', ['Парковка', 'Parking'], MAZE_HOW, { goal: 'car', n: 8, dens: .34 });
G('f_dev', 'maze', 'flash', ['Капля проявителя', 'Developer drop'], MAZE_HOW, { goal: 'drop', n: 6, dens: .3 });
G('sh_vend', 'maze', 'shop', ['Монета в автомате', 'Vending coin'], MAZE_HOW, { goal: 'coin', n: 7, dens: .35 });
G('n_orbit', 'maze', 'numer', ['Путь планеты', 'Planet path'], MAZE_HOW, { goal: 'planet', n: 8, dens: .27 });

// ---------- физика ----------
G('c_plate', 'phys', 'cook', ['Блин на тарелку', 'Pancake to the plate'], PHYS_HOW, { proj: 'pancake', tgt: 'cup', r: 28 });
G('p_toss', 'phys', 'phone', ['Телефон в коробку', 'Phone in the box'], PHYS_HOW, { proj: 'phone', mode: 'hoop', r: 30 });
G('s_bin', 'phys', 'signal', ['Бумага в корзину', 'Paper in the bin'], PHYS_HOW, { proj: 'file', mode: 'hoop', r: 26, wind: 1 });
G('h_hoops', 'phys', 'hub', ['Баскетбол Hub', 'Hub basketball'], PHYS_HOW, { proj: 'ball', mode: 'hoop', r: 26 });
G('m_paper', 'phys', 'city', ['Газета на крыльцо', 'Paper to the porch'], PHYS_HOW, { proj: 'mail', tgt: 'box', r: 26, wind: 1 });
G('t_probe', 'phys', 'tech', ['Запуск зонда', 'Probe launch'], PHYS_HOW, { proj: 'ufo', tgt: 'planet', r: 24, wind: 1 });
G('f_softbox', 'phys', 'flash', ['Мяч в софтбокс', 'Ball in the softbox'], PHYS_HOW, { proj: 'ball', tgt: 'cam', r: 24 });
G('sh_shelf', 'phys', 'shop', ['Посылка на полку', 'Parcel to the shelf'], PHYS_HOW, { proj: 'box', tgt: 'tag', r: 28 });
G('st_mug', 'phys', 'studio', ['Кружка в мойку', 'Mug in the sink'], PHYS_HOW, { proj: 'cup', mode: 'hoop', r: 28, wind: 1 });

// ---------- слова ----------
G('p_wparts', 'words', 'phone', ['Собери деталь', 'Spell the part'], WORD_HOW, { words: [['ВИНТ', 'SCREW', 'screw'], ['ЧИП', 'CHIP', 'chip'], ['ЭКРАН', 'SCREEN', 'phone'], ['КАМЕРА', 'CAMERA', 'cam'], ['ДИНАМИК', 'SPEAKER', 'speaker'], ['ЗАРЯД', 'CHARGE', 'battery'], ['КАБЕЛЬ', 'CABLE', 'cable']], extra: 1 });
G('c_wrecipe', 'words', 'cook', ['Рецепт по буквам', 'Recipe letters'], WORD_HOW, { words: [['СЫР', 'CHEESE', 'cheese'], ['ЯЙЦО', 'EGG', 'egg'], ['БЛИН', 'PANCAKE', 'pancake'], ['РЫБА', 'FISH', 'fish'], ['ТОМАТ', 'TOMATO', 'tomato'], ['МОРКОВЬ', 'CARROT', 'carrot'], ['ПЕРЕЦ', 'PEPPER', 'pepper']], extra: 2 });
G('s_wpass', 'words', 'signal', ['Пароль из букв', 'Letter password'], WORD_HOW, { words: [['КЛЮЧ', 'KEY', 'key'], ['ФАЙЛ', 'FILE', 'file'], ['ЗАМОК', 'LOCK', 'lock'], ['ПАПКА', 'FOLDER', 'folder'], ['ПИСЬМО', 'LETTER', 'mail'], ['ВИРУС', 'VIRUS', 'virus']], hide: 1, extra: 1 });
G('h_wgame', 'words', 'hub', ['Название игры', 'Game title'], WORD_HOW, { words: [['ИГРА', 'GAME', 'ball'], ['ЗВЕЗДА', 'STAR', 'star'], ['ПРИЗ', 'PRIZE', 'gem'], ['НОТА', 'NOTE', 'note'], ['СЕРДЦЕ', 'HEART', 'heart'], ['МОНЕТА', 'COIN', 'coin']], extra: 1 });
G('m_wsign', 'words', 'city', ['Вывеска', 'Shop sign'], WORD_HOW, { words: [['ПОЧТА', 'MAIL', 'mail'], ['ТАКСИ', 'TAXI', 'car'], ['ПАРК', 'PARK', 'leaf'], ['РЫНОК', 'MARKET', 'tag'], ['КАФЕ', 'CAFE', 'cup']], hide: 1, extra: 2 });
G('t_wterms', 'words', 'tech', ['Термины', 'Tech terms'], WORD_HOW, { words: [['БАЙТ', 'BYTE', 'chip'], ['СЕТЬ', 'NET', 'packet'], ['РОБОТ', 'ROBOT', 'gear'], ['ВОЛНА', 'WAVE', 'wave'], ['ОШИБКА', 'BUG', 'bug']], extra: 2 });
G('f_wphoto', 'words', 'flash', ['Подпись к фото', 'Photo caption'], WORD_HOW, { words: [['КАДР', 'FRAME', 'photo'], ['СВЕТ', 'LIGHT', 'spark'], ['ФОКУС', 'FOCUS', 'eye'], ['ВСПЫШКА', 'FLASH', 'cam'], ['ПЕЧАТЬ', 'PRINT', 'print']], hide: 1 });
G('sh_wprice', 'words', 'shop', ['Ценник', 'Price tag'], WORD_HOW, { words: [['ЧЕК', 'CHECK', 'file'], ['СКИДКА', 'SALE', 'tag'], ['КАССА', 'CASH', 'coin'], ['ТОВАР', 'GOODS', 'box'], ['КОРЗИНА', 'BASKET', 'box']], extra: 1 });
G('n_wnum', 'words', 'numer', ['Число словами', 'Number words'], WORD_HOW, { words: [['ОДИН', 'ONE', 'star'], ['ДВА', 'TWO', 'star'], ['ТРИ', 'THREE', 'star'], ['СЕМЬ', 'SEVEN', 'gem'], ['ДЕВЯТЬ', 'NINE', 'planet'], ['ПЯТЬ', 'FIVE', 'heart']], extra: 2 });

// ---------- счёт в уме ----------
G('n_digits', 'math', 'numer', ['Сумма цифр', 'Digit sum'], MATH_HOW, { op: 'digits', item: 'gem' });
G('sh_change', 'math', 'shop', ['Сдача', 'Change'], MATH_HOW, { op: 'change', item: 'coin' });
G('c_portions', 'math', 'cook', ['Порции', 'Portions'], MATH_HOW, { op: 'mul', item: 'pot' });
G('p_volts', 'math', 'phone', ['Вольты', 'Volts'], MATH_HOW, { op: 'add', item: 'battery' });
G('t_compare', 'math', 'tech', ['Больше или меньше', 'Bigger or smaller'], ['Что больше: левый пример или правый? ← — меньше, действие — равно, → — больше.', 'Which is bigger, left or right? ← less, action equal, → greater.'], { op: 'cmp', item: 'chip' });
G('h_score', 'math', 'hub', ['Подсчёт очков', 'Score count'], MATH_HOW, { op: 'mix', item: 'star' });
G('m_bus', 'math', 'city', ['Пассажиры', 'Passengers'], ['В автобусе были люди, кто-то вошёл, кто-то вышел. Сколько теперь? ←, действие или →.', 'People were on the bus, some got on, some got off. How many now? ←, action or →.'], { op: 'chain', item: 'car' });
G('s_seq', 'math', 'signal', ['Следующее число', 'Next number'], ['Шифр — это ряд чисел. Найди следующее. ←, действие или →.', 'The cipher is a number series. Find the next one. ←, action or →.'], { op: 'seq', item: 'lock' });
G('f_iso', 'math', 'flash', ['Выдержка', 'Exposure'], MATH_HOW, { op: 'double', item: 'cam' });

// ---------- пары ----------
G('p_pairs', 'pairs', 'phone', ['Пары деталей', 'Part pairs'], PAIR_HOW, { pool: ['screw', 'chip', 'battery', 'cam', 'speaker', 'phone'] });
G('c_pairs', 'pairs', 'cook', ['Пары продуктов', 'Food pairs'], PAIR_HOW, { pool: ['tomato', 'egg', 'pancake', 'cheese', 'carrot', 'fish', 'pepper', 'onion'], n: 8 });
G('s_pairs', 'pairs', 'signal', ['Улики парами', 'Clue pairs'], PAIR_HOW, { pool: ['folder', 'file', 'key', 'lock', 'eye', 'mail'], peek: 1 });
G('h_pairs', 'pairs', 'hub', ['Значки Hub', 'Hub badges'], PAIR_HOW, { pool: ['note', 'star', 'heart', 'ball', 'coin', 'gem'] });
G('m_pairs', 'pairs', 'city', ['Пары на рынке', 'Market pairs'], PAIR_HOW, { pool: ['car', 'box', 'leaf', 'tag', 'mail', 'cup', 'shoe', 'snow'], n: 8, peek: 1 });
G('t_pairs', 'pairs', 'tech', ['Пары схем', 'Circuit pairs'], PAIR_HOW, { pool: ['chip', 'cable', 'packet', 'bug', 'wave', 'gear'] });
G('f_pairs', 'pairs', 'flash', ['Пары снимков', 'Photo pairs'], PAIR_HOW, { pool: ['cam', 'photo', 'print', 'eye', 'spark', 'drop'], peek: 1 });
G('sh_pairs', 'pairs', 'shop', ['Пары товаров', 'Goods pairs'], PAIR_HOW, { pool: ['tag', 'coin', 'box', 'phone', 'cup', 'gem', 'battery', 'speaker'], n: 8 });
G('n_pairs', 'pairs', 'numer', ['Знаки судьбы', 'Signs of fate'], PAIR_HOW, { pool: ['star', 'planet', 'gem', 'heart', 'leaf', 'snow'] });

// ---------- прятки ----------
G('s_hide', 'hide', 'signal', ['Где флешка?', 'Where is the drive?'], HIDE_HOW, { item: 'key', cups: 3, swaps: 4 });
G('c_hide', 'hide', 'cook', ['Под какой кастрюлей?', 'Under which pot?'], HIDE_HOW, { item: 'egg', cups: 3, swaps: 5, speed: .38 });
G('p_hide', 'hide', 'phone', ['Наперстки с винтом', 'Screw shell game'], HIDE_HOW, { item: 'screw', cups: 4, swaps: 4 });
G('h_hide', 'hide', 'hub', ['Где звезда?', 'Where is the star?'], HIDE_HOW, { item: 'star', cups: 3, swaps: 6, speed: .34 });
G('m_hide', 'hide', 'city', ['Посылка в фургоне', 'Parcel in the van'], HIDE_HOW, { item: 'box', cups: 4, swaps: 5, speed: .4 });
G('t_hide', 'hide', 'tech', ['Где жук?', 'Where is the bug?'], HIDE_HOW, { item: 'bug', cups: 5, swaps: 4, speed: .45 });
G('f_hide', 'hide', 'flash', ['Где плёнка?', 'Where is the film?'], HIDE_HOW, { item: 'photo', cups: 4, swaps: 6, speed: .36 });
G('sh_hide', 'hide', 'shop', ['Где скидка?', 'Where is the deal?'], HIDE_HOW, { item: 'tag', cups: 3, swaps: 7, speed: .32 });
G('n_hide', 'hide', 'numer', ['Счастливый камень', 'Lucky stone'], HIDE_HOW, { item: 'gem', cups: 5, swaps: 5, speed: .4 });

// ---------- боссы (раз в 5 ходов) ----------
G('b_glitch', 'boss', 'tech', ['Босс: Глюк', 'Boss: Glitch'], BOSS_HOW, { boss: 1, bn: ['Глюк', 'Glitch'], face: 'bug', shot: 'spark', bcol: '#0E9F9A' });
G('b_chef', 'boss', 'cook', ['Босс: Робошеф', 'Boss: Robochef'], BOSS_HOW, { boss: 1, bn: ['Робошеф', 'Robochef'], face: 'pot', shot: 'egg', bcol: '#E5484D' });
G('b_virus', 'boss', 'signal', ['Босс: Вирус', 'Boss: Virus'], BOSS_HOW, { boss: 1, bn: ['Вирус', 'Virus'], face: 'virus', shot: 'spam', bcol: '#17A673', rate: 1.15 });
G('b_vacuum', 'boss', 'city', ['Босс: Пылесос', 'Boss: Vacuum'], BOSS_HOW, { boss: 1, bn: ['Пылесос', 'Vacuum'], face: 'gear', shot: 'dust', bcol: '#8A4FE0' });
G('b_shadow', 'boss', 'studio', ['Босс: Тень', 'Boss: Shadow'], BOSS_HOW, { boss: 1, bn: ['Тень', 'Shadow'], face: 'eye', shot: 'bomb', bcol: '#15171B', rate: 1.25 });

// ---------- сезонные: Новый год, Хэллоуин, лето ----------
G('ny_snowball', 'phys', 'season', ['Снежки', 'Snowballs'], PHYS_HOW, { proj: 'snow', tgt: 'gem', r: 26, wind: 1, season: 'ny' });
G('ny_gifts', 'catch', 'season', ['Подарки под ёлкой', 'Gifts under the tree'], ['Лови подарки в мешок. Бомбы-хлопушки не лови.', 'Catch gifts in the sack. Avoid the poppers.'], { good: ['box', 'gem', 'star'], bad: ['bomb'], catcher: 'box', season: 'ny' });
G('hw_ghosts', 'whack', 'season', ['Призраки', 'Ghosts'], ['Глаза светятся в темноте. Бей их клавишей своего окна. Сердечко не трогай.', 'Eyes glow in the dark. Hit them with that window’s key. Leave the heart alone.'], { good: ['eye'], bad: ['heart'], season: 'hw' });
G('hw_candy', 'hide', 'season', ['Где конфета?', 'Where is the candy?'], HIDE_HOW, { item: 'gem', cups: 4, swaps: 5, season: 'hw' });
G('sum_ice', 'balance', 'season', ['Мороженое не тает', 'Ice cream run'], ['Неси три стаканчика. ← и → выравнивают поднос. Сильный наклон — всё падает.', 'Carry three cups. ← and → level the tray. Tilt too far and it all falls.'], { load: ['cup', 'cup', 'cup'], icons: ['cup'], season: 'sum' });
G('sum_beach', 'phys', 'season', ['Пляжный мяч', 'Beach ball'], PHYS_HOW, { proj: 'ball', mode: 'hoop', r: 30, wind: 1, season: 'sum' });

// сейчас сезон этой игры?
function inSeason(gm) { if (!gm.season) return true; const m = new Date().getMonth(); return gm.season === 'ny' ? (m === 11 || m === 0) : gm.season === 'hw' ? (m === 9 || m === 10) : (m >= 5 && m <= 7); }
