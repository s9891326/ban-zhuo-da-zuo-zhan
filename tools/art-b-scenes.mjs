import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf, use, def, spark, flame } from './art-b-lib.mjs';

const scenes = {};
let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const R = (a, b) => Math.round(a + rnd() * (b - a));
const speck = (w, h, n, cols, r = 2) => Array.from({ length: n }, () => circ(R(4, w - 4), R(4, h - 4), 1 + rnd() * r, pick(cols), { opacity: .5 })).join('');
const pattern = (id, w, h, body) => `<pattern id="@${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" y="100">${body}</pattern>`;

// farDefs/far：y0–100 遠景；floor：pattern
function bg(name, { sky, floor, fw, fh, far, over = '', defs = '' }) {
  scenes['bg/' + name] = {
    w: 1280, h: 820,
    body: `<defs>${lin('sky', sky)}${pattern('f', fw, fh, floor)}${rad('v', [['#000000', 0, .55], ['#1B1240', .22, 1]], .5, .5, .72)}${defs}</defs>`
      + rect(0, 0, 1280, 100, g('sky')) + far
      + rect(0, 100, 1280, 720, g('f')) + over
      + rect(0, 100, 1280, 720, g('v'))
      + rect(0, 100, 1280, 14, O, { opacity: .28 }) + rect(0, 96, 1280, 6, O, { opacity: .7 })
  };
}
const hill = (y, col, pts) => path(`M0 ${y}${pts}V100H0Z`, col);

// 三合院稻埕：紅磚
{
  let f = rect(0, 0, 240, 120, '#A8705C');
  for (let r = 0; r < 4; r++) for (let i = -1; i < 4; i++) {
    const x = i * 80 + (r % 2 ? 40 : 0), c = ['#B87A63', '#B4745E', '#BC8069', '#B1725D'][((i + 4) % 3 + r) % 4];
    f += rect(x + 2, r * 30 + 2, 77, 27, c, { rx: 3 }) + line(`M${x + 5} ${r * 30 + 5}H${x + 70}`, '#C99079', 1.5, { opacity: .6 });
  }
  f += speck(240, 120, 30, ['#8E5A49', '#D2A08A']);
  const roof = (x, w, y) => rect(x + 10, y + 16, w - 20, 80 - y + 10, '#8A5A55')
    + [.18, .72].map(k => rect(x + w * k, y + 30, w * .1, 40, '#43304C', { rx: 3 }) ).join('')
    + rect(x + w * .44, y + 28, w * .12, 70, '#5A2A38') + rect(x + w * .44 - 7, y + 30, 5, 36, '#A33B45') + rect(x + w * .56 + 2, y + 30, 5, 36, '#A33B45')
    + path(`M${x - 8} ${y + 24}Q${x + 14} ${y + 20} ${x + 26} ${y}H${x + w - 26}Q${x + w - 14} ${y + 20} ${x + w + 8} ${y + 24}Z`, '#7E3B42', ol(2.5))
    + Array.from({ length: Math.floor((w - 40) / 18) }, (_, i) => line(`M${x + 30 + i * 18} ${y + 3}L${x + 24 + i * 18} ${y + 21}`, '#5E2A34', 3)).join('')
    + line(`M${x + 16} ${y - 8}Q${x + 28} ${y + 2} ${x + 44} ${y}H${x + w - 44}Q${x + w - 28} ${y + 2} ${x + w - 16} ${y - 8}`, '#5E2A34', 6);
  const paddy = (x, w) => rect(x, 56, w, 44, '#566E58') + Array.from({ length: 4 }, (_, r) => line(`M${x} ${66 + r * 10}${'q10 -5 20 0'.repeat(Math.floor(w / 20))}`, r % 2 ? '#7C9460' : '#A09A58', 3)).join('');
  bg('farm', {
    sky: ['#4A4670', '#A8796F'], floor: f, fw: 240, fh: 120,
    far: hill(52, '#4C5570', 'Q120 20 260 46T520 40T800 50T1060 34T1280 48')
      + paddy(0, 340) + paddy(940, 340) + roof(330, 130, 36) + roof(820, 130, 36) + roof(465, 350, 22)
      + [60, 250, 1010, 1210].map(x => circ(x, 50, 18, '#3E5A4C') + circ(x + 16, 56, 14, '#47654F') + rect(x + 2, 62, 6, 22, '#4A3540')).join('')
  });
}
// 廟埕：灰石板
{
  let f = rect(0, 0, 320, 200, '#77767F');
  [[0, 0, 110, 100], [110, 0, 130, 100], [240, 0, 80, 100], [0, 100, 70, 100], [70, 100, 140, 100], [210, 100, 110, 100]].forEach(([x, y, w, h], i) => {
    f += rect(x + 2, y + 2, w - 3, h - 3, ['#908E96', '#8B8A93', '#949199'][i % 3], { rx: 6 }) + line(`M${x + 8} ${y + 7}H${x + w - 10}`, '#A6A4AC', 2, { opacity: .7 });
  });
  f += speck(320, 200, 60, ['#6C6B75', '#AFADB5'], 1.5) + line('M150 30l14 18l-4 16M40 150l20 6l8 14', '#73727B', 1.5);
  const swallow = (x, w, y) => path(`M${x} ${y - 14}Q${x + 30} ${y + 8} ${x + 70} ${y + 8}H${x + w - 70}Q${x + w - 30} ${y + 8} ${x + w} ${y - 14}Q${x + w - 14} ${y + 14} ${x + w - 40} ${y + 22}H${x + 40}Q${x + 14} ${y + 14} ${x} ${y - 14}Z`, '#A3483E', ol(2.5))
    + line(`M${x + 50} ${y + 16}H${x + w - 50}`, '#D89A4A', 3);
  const lantern = (x, y) => line(`M${x} ${y - 14}V${y - 9}`, O, 2) + ell(x, y, 11, 10, '#C9413C', ol(2)) + ell(x - 3, y - 2, 4, 6, '#F08A5C', { opacity: .7 }) + rect(x - 6, y - 12, 12, 4, '#D9A441') + rect(x - 6, y + 8, 12, 4, '#D9A441') + line(`M${x} ${y + 12}v7`, '#D9A441', 2);
  bg('temple', {
    sky: ['#2E3157', '#6E5A78'], floor: f, fw: 320, fh: 200,
    far: rect(0, 62, 1280, 38, '#4A3F55') + Array.from({ length: 32 }, (_, i) => line(`M${i * 42} 68V100`, '#5C4E66', 3)).join('')
      + rect(400, 50, 480, 50, '#7A3F42') + [430, 520, 750, 840].map(x => rect(x, 52, 14, 48, '#B4544A', ol(2))).join('')
      + rect(590, 58, 100, 42, '#43263A') + line('M640 58V100', '#D89A4A', 2)
      + swallow(350, 580, 30) + swallow(490, 300, 10)
      + circ(640, 9, 7, '#E8B85A') + [470, 560, 720, 810].map(x => lantern(x, 70)).join('')
      + line('M0 36Q180 66 380 40M900 40Q1090 66 1280 36', '#2A2350', 2)
      + [60, 140, 220, 300].map((x, i) => lantern(x, [58, 66, 66, 58][i]) + lantern(1280 - x, [58, 66, 66, 58][i])).join('')
  });
}
// 漁港：水泥地
{
  let f = rect(0, 0, 320, 240, '#98A0A6') + speck(320, 240, 140, ['#848C94', '#B0B7BC', '#8A9298'], 1.8)
    + line('M0 1H320M1 0V240', '#7F878F', 3) + line('M3 4H320M4 3V240', '#AEB5BA', 1.5)
    + ell(210, 150, 40, 20, '#8D959C', { opacity: .6 }) + line('M80 90l18 8l6 16l14 6', '#7F878F', 1.5);
  const boat = (x, y, c, s = 1) => grp(
    path('M-62 0H62Q54 24 36 26H-44Q-56 18-62 0Z', c, ol(2.5)) + line('M-56 8H56', '#FFF2DC', 4)
    + rect(-24, -20, 40, 20, '#D9D3C8', ol(2.5)) + rect(-18, -15, 10, 9, '#3C5A78') + rect(-2, -15, 10, 9, '#3C5A78')
    + line('M26 0V-40M26-38L52-6M-40 0V-26', O, 2.5) + path('M26-40L42-35L26-29Z', '#D8544A') + circ(-46, 9, 5, 'none', { stroke: '#2A2350', stroke_width: 3 }), tf(x, y, s));
  bg('harbor', {
    sky: ['#56659A', '#D9A08A'], floor: f, fw: 320, fh: 240,
    far: hill(46, '#596084', 'Q90 22 180 38T360 46H1000Q1090 18 1180 34T1280 30')
      + rect(0, 46, 1280, 54, '#3F6B8E') + Array.from({ length: 70 }, (_, i) => line(`M${R(0, 1260)} ${R(52, 94)}h${R(10, 34)}`, pick(['#6E9AB4', '#5A86A6', '#C79A90']), 2)).join('')
      + circ(640, 38, 16, '#F6C28A') + boat(170, 68, '#B8544C') + boat(430, 54, '#3F7A74', .65) + boat(850, 56, '#4A62A0', .7) + boat(1100, 68, '#3F7A74')
      + rect(0, 88, 1280, 12, '#6B6F7A') + Array.from({ length: 13 }, (_, i) => rect(40 + i * 100, 80, 14, 14, '#43445A', { rx: 4 })).join('')
  });
}
// 活動中心：淺綠磨石子
{
  let f = rect(0, 0, 240, 240, '#9DB5A4') + speck(240, 240, 190, ['#7E9A8A', '#C4D6C8', '#B98F80', '#E4E8DC', '#6F8A80'], 2)
    + line('M0 0H240M0 0V240', '#B9A56C', 2.5, { opacity: .7 });
  const curtain = (x, w) => rect(x, 8, w, 92, '#8C2F45') + Array.from({ length: Math.floor(w / 36) }, (_, i) => rect(x + i * 36 + 4, 8, 13, 92, '#6E2038', { rx: 6 }) + line(`M${x + i * 36 + 25} 16V92`, '#A8455A', 4)).join('');
  bg('hall', {
    sky: ['#4A4258', '#6A5A6C'], floor: f, fw: 240, fh: 240,
    far: rect(0, 0, 1280, 100, '#8C7E78') + [40, 130, 1070, 1160].map(x => rect(x, 24, 70, 44, '#4E6478', { rx: 3, ...ol(3) }) + line(`M${x + 35} 24V68M${x} 46H${x + 70}`, '#B7A89A', 3)).join('')
      + rect(236, 0, 808, 100, '#4A2638') + curtain(252, 776)
      + path('M520 8H760V70Q640 56 520 70Z', '#4A2C4C') + curtain(236, 108) + curtain(936, 108)
      + path('M236 0H1044V14' + 'q-33.7 18-67.3 0'.repeat(12) + 'Z', '#A8384C', ol(2.5)) + line('M240 10H1040', '#D9A441', 3)
      + [344, 936].map(x => line(`M${x - 8} 56Q${x} 66 ${x + 8} 56`, '#D9A441', 5)).join('')
      + rect(0, 84, 1280, 16, '#7A5240') + line('M0 85H1280', '#B08466', 2)
  });
}
// 封街夜晚：柏油
{
  let f = rect(0, 0, 300, 300, '#57596C') + speck(300, 300, 240, ['#46485A', '#6A6D80', '#77798A', '#4C4E62'], 1.8)
    + ell(90, 200, 60, 34, '#525468', { opacity: .8 }) + line('M200 60l10 22l-6 20l12 18', '#484A5C', 2);
  const bulbs = (x1, x2, y, sag) => {
    let s = line(`M${x1} ${y}Q${(x1 + x2) / 2} ${y + sag * 2} ${x2} ${y}`, '#191632', 2);
    for (let i = 1; i < 8; i++) { const t = i / 8, x = x1 + (x2 - x1) * t, yy = y + 4 * sag * t * (1 - t) + 6; s += use('bulb', x, yy); }
    return s;
  };
  let houses = '', x = 0;
  const widths = [150, 120, 170, 130, 160, 140, 150, 130, 130];
  widths.forEach((w, i) => {
    const top = R(8, 30), c = ['#3B3560', '#453A62', '#34406A', '#4A3656'][i % 4];
    houses += rect(x, top, w, 100 - top, c, ol(2)) + rect(x, top, w, 7, '#27234A');
    for (let k = 0; k < 3; k++) houses += rect(x + 14 + k * (w - 28) / 3, top + 14, (w - 28) / 3 - 9, 20, rnd() > .5 ? '#C99A5E' : '#22203F', { rx: 2 }) ;
    houses += path(`M${x + 6} 68H${x + w - 6}L${x + w} 80H${x}Z`, ['#7E3A4A', '#2F5A70', '#5A4A7A'][i % 3]) + rect(x + 16, 80, w - 32, 20, '#1F1B3C');
    x += w;
  });
  bg('street', {
    sky: ['#141233', '#33285A'], floor: f, fw: 300, fh: 300,
    defs: def('bulb', circ(0, 0, 9, '#FFD27A', { opacity: .22 }) + circ(0, 0, 4, '#FFE9AE') + rect(-2, -7, 4, 3, '#191632')),
    far: houses + bulbs(0, 320, 28, 14) + bulbs(320, 640, 28, 14) + bulbs(640, 960, 28, 14) + bulbs(960, 1280, 28, 14),
    over: line('M0 794H1280', '#C9A23F', 8, { opacity: .3 })
  });
}

// ---------- 特效 ----------
scenes['fx/fire'] = {
  w: 80, h: 96,
  body: `<defs>${rad('h', [['#FFD23F', .8], ['#FF8A1F', 0]], .5, .6, .5)}</defs>` + ell(40, 66, 40, 30, g('h')) + flame(40, 90, 1.02)
    + flame(16, 91, .34) + flame(65, 91, .38) + circ(13, 40, 2.5, '#FFD23F') + circ(68, 30, 2, '#FF8A1F') + circ(58, 10, 1.6, '#FFD23F')
};
scenes['fx/smoke'] = {
  w: 64, h: 64,
  body: `<defs>${rad('s', ['#8B8797', '#4A465C', '#26233A'], .35, .3, .8)}</defs>`
    + path('M14 54C3 54 1 40 11 36C6 26 17 17 26 22C26 8 46 4 50 18C62 17 66 34 55 39C62 48 52 59 42 53C36 62 20 62 14 54Z', g('s'), { ...ol(3), opacity: .92 })
    + line('M16 30Q18 25 23 26M31 17Q35 10 43 13M52 24Q56 26 56 30', '#C4C0CE', 3) + line('M13 46Q16 50 22 49M44 49Q52 48 54 42', '#2E2A44', 2.5)
    + circ(8, 14, 4, '#4A465C', { opacity: .7 }) + circ(57, 8, 3, '#5A566C', { opacity: .6 })
};
// 四方連續：滿版底色，波紋都留在格內
scenes['fx/water'] = {
  w: 80, h: 80,
  body: grp(rect(0, 0, 80, 80, '#4FA8DC')
    + ell(22, 22, 15, 7, '#3E93CC') + ell(58, 58, 17, 8, '#3E93CC') + ell(61, 20, 10, 5, '#6FC0EA')
    + line('M10 20Q18 14 28 18M46 54Q56 48 68 53M12 56Q18 60 26 58M50 16Q58 13 66 17M30 72Q36 68 44 71M32 40Q40 36 48 40', '#BFE9FF', 2.5)
    + ell(20, 66, 4, 2, 'none', { stroke: '#D8F3FF', stroke_width: 1.5 }) + ell(66, 37, 6, 3, 'none', { stroke: '#D8F3FF', stroke_width: 1.5 })
    + spark(27, 17, 4) + spark(63, 51, 3) + circ(40, 8, 1.6, '#FFF9F2') + circ(8, 40, 1.4, '#FFF9F2'), { opacity: .75 })
};
scenes['fx/spark'] = {
  w: 64, h: 64,
  body: `<defs>${rad('h', [['#FFF6C4', .9], ['#FFD23F', 0]], .5, .5, .5)}</defs>` + circ(32, 32, 30, g('h'))
    + spark(30, 34, 27, '#FFD23F', { stroke: '#C9710C', stroke_width: 2, stroke_linejoin: 'round' }) + spark(30, 34, 16, '#FFF6C4')
    + spark(51, 13, 11, '#FFD23F', { stroke: '#C9710C', stroke_width: 1.5 }) + spark(12, 52, 8, '#FFF6C4') + circ(52, 49, 2.5, '#FFD23F') + circ(10, 17, 2, '#FFF6C4')
};
export { scenes };
