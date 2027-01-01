// C 組背景：山上茶園、都市頂樓（版型同 art-b-scenes 的 bg()）
import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf } from './art-b-lib.mjs';
import { write } from './art-c-things.mjs';

let seed = 19;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const R = (a, b) => Math.round(a + rnd() * (b - a));
const speck = (w, h, n, cols, r = 2) => Array.from({ length: n }, () => circ(R(4, w - 4), R(4, h - 4), 1 + rnd() * r, pick(cols), { opacity: .5 })).join('');

function bg(name, { sky, floor, fw, fh, far, over = '', defs = '' }) {
  write('bg/' + name, 1280, 820,
    `<defs>${lin('sky', sky)}<pattern id="@f" width="${fw}" height="${fh}" patternUnits="userSpaceOnUse" y="100">${floor}</pattern>${rad('v', [['#000000', 0, .55], ['#1B1240', .2, 1]], .5, .5, .72)}<clipPath id="@far"><rect width="1280" height="100"/></clipPath>${defs}</defs>`
    + rect(0, 0, 1280, 100, g('sky')) + grp(far, { 'clip-path': 'url(#@far)' })
    + rect(0, 100, 1280, 720, g('f')) + over
    + rect(0, 100, 1280, 720, g('v'))
    + rect(0, 100, 1280, 14, O, { opacity: .28 }) + rect(0, 96, 1280, 6, O, { opacity: .7 }));
}
const hill = (col, d) => path(d + 'V100H0Z', col);

function mountain() {
  seed = 19;
  // 壓實的淺土色泥地
  let f = rect(0, 0, 320, 240, '#B59C7C')
    + ell(80, 60, 60, 30, '#BBA383', { opacity: .7 }) + ell(240, 170, 66, 34, '#AD9475', { opacity: .7 }) + ell(230, 50, 34, 16, '#AF9677', { opacity: .6 })
    + speck(320, 240, 120, ['#9C8266', '#CDB89A', '#A68C6E'], 1.4)
    + line('M40 160q14 4 22 14M190 110q10 -6 24 -4M120 215l16 3', '#A08769', 1.5, { opacity: .7 })
    + [[60, 120], [260, 100], [150, 30]].map(([x, y]) => line(`M${x} ${y}l-3 -6M${x} ${y}v-7M${x} ${y}l3 -6`, '#8C9464', 1.6, { opacity: .7 })).join('');
  // 層層山
  let far = hill('#5A6488', 'M0 46Q90 8 190 30T380 22Q450 2 530 28T760 20Q850 -2 940 30T1130 18Q1210 8 1280 30')
    + hill('#465A72', 'M0 56Q120 28 250 50T520 44Q620 22 730 48T1000 42Q1120 22 1280 50')
    + rect(0, 52, 1280, 5, '#C9B8C0', { opacity: .18 });
  // 茶園梯田：一層層弧線與茶叢
  const terrace = (y, base, bush, hi, ph) => {
    const yy = x => y + Math.sin(x / 120 + ph) * 8;
    let d = 'M0 ' + yy(0).toFixed(1), dots = '';
    for (let x = 40; x <= 1280; x += 40) d += `L${x} ${yy(x).toFixed(1)}`;
    for (let x = 4; x < 1280; x += 15) dots += ell(x, yy(x) + 5, 8.5, 6, bush) + ell(x - 2, yy(x) + 3, 4, 2.2, hi);
    return path(d + 'V100H0Z', base) + dots + line(d.replace(/ (\d|\.)+/g, m => ' ' + (Number(m) + 11.5).toFixed(1)), '#B49C78', 1.6, { opacity: .75 });
  };
  far += terrace(56, '#4A6650', '#4E7450', '#6C8E58', 0) + terrace(70, '#415C48', '#476C46', '#668850', 2.2) + terrace(84, '#38503F', '#40633F', '#5E8048', 4.1);
  const house = (x, y, s) => grp(
    rect(-24, -16, 48, 22, '#C9B8A4', ol(2.5)) + path('M-32 -14L-18 -32H18L32 -14Z', '#8A4A48', ol(2.5)) + line('M-14 -28L-20 -17M0 -29V-17M14 -28L20 -17', '#6A3038', 2)
    + rect(-5, -8, 10, 14, '#4A2E3C') + rect(-19, -10, 9, 8, '#FFD27A') + rect(10, -10, 9, 8, '#FFD27A'), tf(x, y, s));
  const pine = (x, y, s) => grp(rect(-2, 0, 4, 10, '#3A2C30') + path('M0 -30L10 -14H5L15 2H-15L-5 -14H-10Z', '#2C4640', ol(2)), tf(x, y, s));
  far += house(190, 66, 1) + house(248, 72, .8) + house(985, 62, .95)
    + pine(150, 64, .9) + pine(292, 70, .8) + pine(1030, 64, 1) + pine(1058, 70, .75) + pine(620, 60, .7) + pine(40, 80, .9) + pine(1240, 78, 1)
    + circ(1150, 22, 11, '#F2D29A') + ell(420, 20, 60, 5, '#D9C6D0', { opacity: .25 }) + ell(800, 34, 80, 5, '#D9C6D0', { opacity: .2 });
  bg('mountain', { sky: ['#47507C', '#B89290'], floor: f, fw: 320, fh: 240, far });
}

function rooftop() {
  seed = 37;
  // 灰綠色防水漆
  let f = rect(0, 0, 320, 320, '#8A9F92')
    + ell(90, 90, 66, 40, '#91A699', { opacity: .6 }) + ell(240, 230, 60, 38, '#839889', { opacity: .6 })
    + speck(320, 320, 130, ['#768C80', '#A0B3A6', '#7F9488'], 1.3)
    + line('M0 1H320M1 0V320', '#788E82', 2.5) + line('M3 3.5H320M3.5 3V320', '#A2B5A8', 1.2)
    + line('M200 70l14 10l-2 16l16 10M60 230l12 -4l14 8', '#778D81', 1.3);
  let far = '';
  // 遠近兩排樓
  const row = (base, minT, maxT, col, winC, w0, w1) => {
    let x = -20, s = '';
    while (x < 1290) {
      const w = R(w0, w1), t = R(minT, maxT);
      s += rect(x, t, w, base - t, col) + rect(x, t, w, 3, '#FFFFFF', { opacity: .1 });
      for (let yy = t + 9; yy < base - 8; yy += 14) for (let xx = x + 8; xx < x + w - 10; xx += 17) if (rnd() > .62) s += rect(xx, yy, 7, 6, winC, { opacity: .8 });
      x += w + R(0, 8);
    }
    return s;
  };
  far += circ(900, 58, 22, '#FFC98A', { opacity: .9 }) + ell(300, 24, 90, 6, '#E0A0A0', { opacity: .3 }) + ell(1040, 36, 100, 6, '#E0A0A0', { opacity: .25 })
    + row(100, 30, 60, '#6A5680', '#D9A878', 50, 100)
    + row(100, 52, 80, '#433A62', '#F2C274', 70, 140);
  // 水塔：不鏽鋼桶
  const tank = (x, y, s) => grp(
    line('M-16 14V34M16 14V34M-16 30L16 18M-16 18L16 30', '#231E40', 3)
    + rect(-22, -22, 44, 38, '#8C97B4', { rx: 9, ...ol(2.5) }) + rect(-15, -20, 7, 34, '#C4CCE0') + rect(11, -20, 7, 34, '#6A7494')
    + line('M-22 -10H22M-22 4H22', '#5A6282', 2) + ell(0, -22, 16, 5, '#B4BDD6', ol(2)) + rect(-4, -31, 8, 6, '#6A7494', ol(2)), tf(x, y, s));
  far += tank(130, 56, 1) + tank(182, 60, .82) + tank(1110, 52, 1.05) + tank(700, 64, .75);
  // 晾衣繩
  const pole = x => line(`M${x} 30V100M${x - 10} 34H${x + 10}`, '#231E40', 4);
  const wash = (x1, x2, y) => {
    let s = line(`M${x1} ${y}Q${(x1 + x2) / 2} ${y + 16} ${x2} ${y}`, '#1C1836', 2);
    const cols = ['#C96A6E', '#E4DCD0', '#5E86B8', '#D9A85A', '#7AA88A'];
    for (let i = 1; i < 6; i++) {
      const t = i / 6, x = x1 + (x2 - x1) * t, yy = y + 32 * t * (1 - t) - 1;
      s += i % 2 ? path(`M${x - 9} ${yy}L${x - 18} ${yy + 9}L${x - 13} ${yy + 14}L${x - 9} ${yy + 10}V${yy + 28}H${x + 9}V${yy + 10}L${x + 13} ${yy + 14}L${x + 18} ${yy + 9}L${x + 9} ${yy}Q${x} ${yy + 6} ${x - 9} ${yy}Z`, cols[i % 5], ol(2))
        : rect(x - 11, yy, 22, 30, cols[(i + 1) % 5], { rx: 2, ...ol(2) }) + line(`M${x - 11} ${yy + 23}H${x + 11}`, '#FFF9F2', 2, { opacity: .6 });
    }
    return s;
  };
  far += pole(310) + pole(540) + wash(310, 540, 38) + pole(780) + pole(990) + wash(780, 990, 40)
    // 女兒牆
    + rect(0, 86, 1280, 14, '#6E6878') + line('M0 87H1280', '#A49CAC', 2) + Array.from({ length: 16 }, (_, i) => line(`M${i * 84 + 30} 89V100`, '#565064', 2)).join('');
  bg('rooftop', { sky: ['#433C72', '#E0937E'], floor: f, fw: 320, fh: 320, far });
}

export function scenes() { mountain(); rooftop(); }
