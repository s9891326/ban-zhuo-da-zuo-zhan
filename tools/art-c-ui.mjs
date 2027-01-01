// C 組介面圖示與電子花車
import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf, star, spark, flame } from './art-b-lib.mjs';
import { write } from './art-c-things.mjs';
import { eye } from './art-b-face.mjs';

const icon = (name, body, defs = '') => write('ui/' + name, 64, 64, (defs ? `<defs>${defs}</defs>` : '') + body);
const red = lin('a', ['#FF7A70', '#E5383B', '#A3122F']);
const gold = lin('a', ['#FFF08A', '#FFC021', '#E8890C']);
const steel = lin('a', ['#F1F7FC', '#C9D6E2', '#8FA3B8']);
const SKIN = '#FFD3AE';
const happy = (x, y, w) => line(`M${x - w} ${y + 1}Q${x} ${y - w} ${x + w} ${y + 1}`, O, 2.4);
const grin = (x, y, w) => path(`M${x - w} ${y}Q${x} ${y + 2} ${x + w} ${y}Q${x + w * .8} ${y + w * 1.4} ${x} ${y + w * 1.4}T${x - w} ${y}Z`, '#8E2440', ol(2)) + ell(x, y + w, w * .5, w * .28, '#FF7C8A');

function icons() {
  // 遊覽車
  icon('bus', ell(32, 55, 29, 5, O, { opacity: .2 })
    + rect(3, 13, 58, 38, g('a'), { rx: 10, ...ol(3.5) })
    + path('M41 18H54Q58 18 58 24V33H41Z', '#BFEAFF', ol(2.5))
    + [8, 19, 30].map(x => rect(x, 18, 9, 13, '#BFEAFF', { rx: 2.5, ...ol(2.2) }) + line(`M${x + 2.5} 27L${x + 6} 21`, '#FFFFFF', 1.8)).join('')
    + rect(4.5, 36, 55, 5, '#FFF9F2') + path('M5 42Q18 48 30 42T59 42', 'none', { stroke: '#FFD23F', stroke_width: 3 })
    + circ(57, 45, 2.6, '#FFF6C4', ol(1.5)) + line('M10 14.5H48', '#FFFFFF', 2.4, { opacity: .8 })
    + [17, 46].map(x => circ(x, 51, 7.6, '#3E3A66', ol(3)) + circ(x, 51, 3, '#C9D6E2')).join(''),
  lin('a', ['#7FD8FF', '#2F9BDE', '#1D5FB0']));

  // 鞭炮圖示：一串直掛
  const one = (x, y, a) => grp(path('M-5 -11H5V11Q0 14 -5 11Z', g('a'), ol(2.8)) + rect(-5, -7, 10, 3, '#FFD23F') + rect(-5, 5, 10, 3, '#FFD23F') + ell(0, -11, 5, 2.4, '#FFD23F', ol(1.8)) + line('M-2.5 -2V2', '#FFC0B4', 2), tf(x, y, 1, a));
  icon('cracker', line('M32 5V54', O, 6) + line('M32 5V54', '#F6D9A0', 2.5)
    + one(22, 23, 40) + one(42, 27, -40) + one(22, 40, 40) + one(42, 44, -40) + one(32, 49, 0)
    + star(47, 10, 11, 4.6, '#FF8A1F', ol(2)) + star(47, 10, 6, 2.6, '#FFD23F') + line('M33 9Q38 4 44 9', O, 3), red);

  // 兩張小孩笑臉
  const ear = (x, y) => circ(x, y, 4, SKIN, ol(2.5));
  icon('kids',
    // 女孩（後）
    circ(35, 16, 7, '#5B3038', ol(3)) + circ(59, 22, 6, '#5B3038', ol(3))
    + circ(45, 27, 16.5, SKIN, ol(3.5)) + path('M29 25C28 6 62 6 61.5 25Q55 22 53 16Q44 23 32 21Z', '#7A4438', ol(2.8))
    + eye(40, 28, 3.8) + eye(52, 28, 3.8) + ell(35.5, 34, 3.4, 2.2, '#FF7F8A', { opacity: .7 }) + ell(56, 34, 3.4, 2.2, '#FF7F8A', { opacity: .7 }) + grin(46, 33.5, 4)
    + circ(37, 13, 3, '#FF6468', ol(1.8))
    // 男孩（前）
    + ear(6, 44) + ear(38, 44) + circ(22, 43, 17, SKIN, ol(3.5))
    + path('M5 41C3 28 12 24 19 26L18 21L24 25L29 21L29 27C37 28 41 34 39 41L34 34Q28 38 18 33Q13 39 5 41Z', '#3B2A42', ol(2.8))
    + happy(15.5, 45, 4) + happy(29, 45, 4) + ell(11, 50, 3.6, 2.4, '#FF7F8A', { opacity: .7 }) + ell(33.5, 50, 3.6, 2.4, '#FF7F8A', { opacity: .7 }) + grin(22, 49, 5.5)
    + line('M12 31q5 -3 9 -2', '#9C86AC', 2));

  // 打開的工具箱
  icon('shop', ell(32, 58, 29, 4, O, { opacity: .2 })
    // 掀開的蓋子
    + path('M9 29L5 10Q4 5 10 5H54Q60 5 59 10L55 29Z', g('a'), ol(3.5)) + path('M12 25L10 10H54L52 25Z', '#8F0F28') + line('M13 14H51', '#FF9A93', 2)
    // 工具
    + grp(rect(-3.5, -4, 7, 26, '#C98647', { rx: 2, ...ol(2.5) }) + path('M-11 -12H9Q13 -9 11 -3H-11Z', '#C9D6E2', ol(2.5)), tf(19, 22, 1, -18))
    + grp(rect(-3.5, 0, 7, 22, '#C9D6E2', ol(2.5)) + path('M-8 -8C-11 0 -4 5 0 3C4 5 11 0 8 -8L3 -10V-3H-3V-10Z', '#E4EDF5', ol(2.5)), tf(34, 19, 1, 8))
    + grp(rect(-4, 4, 8, 16, '#FFD23F', { rx: 3, ...ol(2.5) }) + rect(-1.8, -11, 3.6, 16, '#C9D6E2', ol(1.8)), tf(48, 20, 1, 24))
    + rect(5, 29, 54, 27, g('a'), { rx: 6, ...ol(3.5) }) + rect(5, 29, 54, 8, '#FF7A70', { rx: 4, ...ol(2.5) })
    + rect(25, 33, 14, 12, '#FFD23F', { rx: 3, ...ol(2.5) }) + circ(32, 39, 2, O) + line('M11 42V50', '#FFC0B8', 3), red);

  // ---------- 家私 ----------
  icon('gear-knife', circ(32, 32, 29, '#FFF6C4', { opacity: .55 })
    // 大菜刀
    + grp(path('M-25 -17H15Q17 -17 17 -15V13H-14Q-23 11 -25 3Z', g('a'), ol(3.8)) + line('M-21 7Q-12 10 13 10', '#FFFFFF', 3) + line('M-18 -11H6', '#FFFFFF', 2.6, { opacity: .8 }) + circ(-18, -9, 2.6, '#8FA3B8', ol(1.6))
      + rect(16, -15, 20, 11, '#8E5629', { rx: 5, ...ol(3.5) }) + circ(23, -9.5, 1.6, '#FFD23F') + circ(30, -9.5, 1.6, '#FFD23F'), tf(29, 35, .98, -40))
    + spark(14, 20, 11, '#FFD23F', ol(1.8)) + spark(53, 47, 9, '#FFD23F', ol(1.8)) + spark(14, 20, 5, '#FFF9F2') + spark(33, 55, 4.5, '#FFF9F2', ol(1.2)), steel);

  const slipper = (x, y, r) => grp(
    path('M0 -24C10 -24 13 -15 11 -5Q9 4 11 12C12 22 6 25 0 25S-12 22 -11 12Q-9 4 -11 -5C-13 -15 -10 -24 0 -24Z', '#2F6FDE', ol(3.5))
    + path('M0 -22C8 -22 11 -15 9 -5Q7 4 9 11C10 19 5 21 0 21S-10 19 -9 11Q-7 4 -9 -5C-11 -15 -8 -22 0 -22Z', '#FFF9F2')
    + line('M0 -12L-9 5M0 -12L9 5', O, 8) + line('M0 -12L-9 5M0 -12L9 5', '#2F6FDE', 4.2) + circ(0, -12, 3, '#2F6FDE', ol(1.8))
    + ell(0, 13, 5, 4, '#D5E6F5'), tf(x, y, 1, r));
  icon('gear-shoes', ell(32, 57, 26, 4, O, { opacity: .18 }) + slipper(20, 33, -16) + slipper(44, 31, 16) + spark(32, 9, 6, '#FFD23F', ol(1.4)));

  const blue = (x, y, s) => grp(path('M0 10C-9 10 -10 0 -5 -5C-4 -1 -2 -1 -2 -1C-6 -10 0 -14 1 -18C4 -11 10 -8 8 1C10 0 10 -2 10 -3C14 5 8 10 0 10Z', '#2F8CFF', ol(2.5)) + path('M0 9C-5 9 -5 3 -2 -1C-1 2 1 1 1 1C0 -4 2 -6 3 -8C6 -2 6 3 5 5C4 8 3 9 0 9Z', '#8FE6FF') + ell(0, 6, 2.4, 2.8, '#FFFFFF'), tf(x, y, s));
  icon('gear-stove', ell(32, 58, 27, 4.5, O, { opacity: .22 })
    + blue(32, 24, 1.5) + blue(17, 30, .95) + blue(47, 30, .95)
    + ell(32, 38, 23, 8, '#6B6F8E', ol(3)) + ell(32, 37, 15, 4.6, '#1B1A2E', ol(2))
    + [20, 26, 32, 38, 44].map((x, i) => blue(x, 35 - (i === 2 ? 2 : 0), .52)).join('')
    + [[10, 36], [54, 36]].map(([x, y]) => rect(x - 4, y - 5, 8, 9, '#C9D6E2', { rx: 2, ...ol(2.2) })).join('')
    + path('M9 40Q32 52 55 40L52 54Q32 60 12 54Z', g('a'), ol(3.5)) + circ(32, 52, 4, '#FF5C5E', ol(2.2)) + line('M15 46Q19 48 23 49', '#FFFFFF', 2.4), lin('a', ['#8B8FA8', '#4C4A6B', '#2B2947']));

  icon('gear-lid', ell(32, 54, 29, 7, O, { opacity: .22 })
    + ell(32, 43, 29, 13, '#8FA3B8', ol(3.5))
    + path('M4 42C6 22 18 16 32 16S58 22 60 42Q46 51 32 51T4 42Z', g('a'), ol(3.5))
    + line('M10 42Q32 52 54 42', '#7C90A8', 2.5) + line('M13 36Q17 24 29 21', '#FFFFFF', 4)
    + rect(27, 11, 10, 9, '#8E5629', ol(2.5)) + ell(32, 10, 11, 6.5, '#C98647', ol(3)) + ell(29, 8, 4, 2, '#F6D3A0')
    + line('M16 14Q12 10 15 5M49 15Q54 11 51 5', '#FFF9F2', 3) + spark(47, 33, 5, '#FFFFFF'), steel);

  const dishAt = y => path(`M8 ${y}C8 ${y + 9} 19 ${y + 13} 32 ${y + 13}S56 ${y + 9} 56 ${y}Z`, '#D5D6EC', ol(2.8)) + ell(32, y, 24, 8.5, '#FFF9F2', ol(2.8)) + line(`M14 ${y + 6.5}Q32 ${y + 13} 50 ${y + 6.5}`, '#2F6FDE', 1.6);
  icon('gear-plates', ell(32, 58, 27, 4.5, O, { opacity: .2 })
    + [43, 35, 27, 19].map(dishAt).join('') + ell(32, 19, 15, 4.8, '#E6E6F6', { stroke: '#2F6FDE', stroke_width: 1.6 }) + line('M13 18Q17 13 27 12', '#FFFFFF', 2.6)
    + spark(53, 11, 8, '#FFD23F', ol(1.6)) + spark(10, 9, 5, '#FFD23F', ol(1.2)));

  const heart = (x, y, s) => grp(path('M0 10C-16 0 -13 -12 -6 -12Q-1 -12 0 -6Q1 -12 6 -12C13 -12 16 0 0 10Z', '#FF4F7A', ol(2.8 / s)) + line('M-8 -6Q-7 -9 -4 -8.5', '#FFD0DC', 2.4), tf(x, y, s));
  icon('gear-mouth',
    path('M5 30Q26 38 47 30C47 50 37 60 26 60S5 50 5 30Z', '#8E2440', ol(3.5))
    + path('M9 33Q26 39.5 43 33L41.5 39Q26 45 10.5 39Z', '#FFF9F2') + line('M20 37v5M32 37v5', '#C9D6E2', 1.4)
    + path('M15 53Q17 44 26 47Q35 44 37 53Q32 58 26 58T15 53Z', '#FF7C8A') + line('M26 48v5', '#E5586A', 1.6)
    + line('M5 30Q26 38 47 30', '#E5383B', 4) + line('M2 27Q3 31 7 33M50 27Q49 31 45 33', O, 2.8)
    + heart(46, 17, 1.15) + heart(20, 14, .68) + spark(59, 41, 4.5, '#FFD23F', ol(1.2)));
}

// ═════════ 電子花車 160×100 ═════════
function show() {
  const defs = lin('stage', ['#7A3CB8', '#3E2270']) + lin('truck', ['#FF7A70', '#E5383B', '#A3122F']) + lin('floor', ['#FF9ACB', '#C93C86'])
    + lin('dress', ['#9FF0FF', '#3FA8E8', '#6A4FD0'], .6, 1) + rad('glow', [['#FFF6C4', .85], ['#FF8AD8', 0]], .5, .5, .5) + lin('cab', ['#8FC4FF', '#2F6FDE', '#1D479E']);
  let s = `<defs>${defs}</defs>` + ell(80, 95, 76, 5, O, { opacity: .25 });
  // 舞台背板（拱形）與布幕
  s += path('M8 70V28Q8 16 22 15Q36 1 64 2T106 15Q120 16 120 28V70Z', g('stage'), ol(3.5));
  s += [18, 34, 94, 110].map(x => line(`M${x} 24Q${x - 4} 46 ${x} 68`, '#9A5AD8', 5)).join('');
  s += ell(64, 40, 36, 32, g('glow'));
  // 放射彩帶
  s += [-70, -40, 40, 70].map(a => grp(path('M-3 0L0 -34L3 0Z', '#FFD23F', { opacity: .45 }), tf(64, 62, 1, a))).join('');
  // 霓虹燈框
  const neon = 'M13 66V29Q13 21 24 20Q38 7 64 7T104 20Q115 21 115 29V66';
  s += line(neon, '#FF4FA8', 4) + line(neon, '#FFD0EA', 1.4);
  const cols = ['#FFD23F', '#58E0FF', '#FF6468', '#8CF06A'];
  const bulbs = [[13, 62], [13, 50], [13, 38], [15, 25], [26, 18], [36, 11], [49, 8], [64, 7], [79, 8], [92, 11], [102, 18], [113, 25], [115, 38], [115, 50], [115, 62]];
  s += bulbs.map(([x, y], i) => circ(x, y, 5, cols[i % 4], { opacity: .35 }) + circ(x, y, 2.8, cols[i % 4], ol(1.3)) + circ(x - .9, y - .9, .8, '#FFFFFF')).join('');
  s += star(30, 31, 6, 2.6, '#FFD23F', ol(1.4)) + star(99, 33, 5, 2.2, '#58E0FF', ol(1.3)) + spark(39, 47, 4, '#FFF9F2') + spark(94, 51, 3.4, '#FFF9F2') + spark(88, 22, 3, '#FFF9F2');
  // 歌手：端莊的亮片長洋裝
  const hair = '#3B2436';
  s += path('M50 30C47 12 58 10 64 10S81 12 78 30Q82 44 74 45H54Q46 44 50 30Z', hair, ol(2.5));
  s += path('M56 42Q64 39 72 42Q74 50 70 56Q74 66 80 73H48Q54 66 58 56Q54 50 56 42Z', g('dress'), ol(2.5));
  s += [[60, 47], [67, 50], [62, 56], [68, 61], [57, 66], [64, 69], [73, 69], [65, 44], [53, 71]].map(([x, y], i) => i % 3 ? circ(x, y, 1, '#FFF9F2') : spark(x, y, 2.6, '#FFF9F2')).join('');
  // 手臂
  s += line('M72 45Q82 44 85 33', O, 6) + line('M72 45Q82 44 85 33', SKIN, 3.2) + circ(85.5, 32, 2.8, SKIN, ol(1.6));
  s += line('M56 45Q50 56 59 49', O, 6) + line('M56 45Q50 56 59 49', SKIN, 3.2);
  // 臉
  s += circ(64, 27, 13, SKIN, ol(2.5)) + path('M51 27C49 10 79 10 77 27Q70 25 68 19Q62 25 51 27Z', hair, ol(2));
  s += line('M55 18Q59 14 66 14', '#8E6A86', 1.6) + circ(74, 16, 3.4, '#FF6468', ol(1.5)) + circ(74, 16, 1.2, '#FFD23F');
  s += happy(59, 28, 3) + happy(69, 28, 3) + ell(55.5, 32, 2.8, 1.8, '#FF7F8A', { opacity: .7 }) + ell(72.5, 32, 2.8, 1.8, '#FF7F8A', { opacity: .7 }) + grin(64, 32.5, 3.2);
  s += circ(51.5, 32, 1.6, '#FFD23F', ol(1)) + circ(76.5, 32, 1.6, '#FFD23F', ol(1));
  // 麥克風（拿在下巴下方）
  s += line('M59 50L62 45', O, 4.6) + circ(63, 43.5, 3.4, '#C9D6E2', ol(1.8)) + circ(59.5, 48, 3.2, SKIN, ol(1.6));
  // 音符
  const note = (x, y, c) => line(`M${x} ${y}v-11l6 2`, O, 4) + line(`M${x} ${y}v-11l6 2`, c, 1.8) + ell(x - 2.4, y, 3.2, 2.6, c, ol(1.4));
  s += note(31, 52, '#8CF06A') + note(100, 49, '#FFD23F');
  // 舞台地板與喇叭
  s += path('M6 68H122L126 76H2Z', g('floor'), ol(2.5)) + line('M9 71H118', '#FFD0EA', 1.4);
  for (const x of [16, 100]) s += rect(x, 54, 14, 19, '#2E2A4A', { rx: 3, ...ol(2.2) }) + circ(x + 7, 60, 3.2, '#6D6A92', ol(1.2)) + circ(x + 7, 68, 4, '#6D6A92', ol(1.2));
  // 車身：側板
  s += rect(3, 76, 122, 13, g('truck'), { rx: 3, ...ol(3) }) + line('M7 79H120', '#FFC0B8', 1.6);
  s += [14, 27, 40, 53, 66, 79, 92, 105, 116].map((x, i) => circ(x, 83.5, 2.6, cols[i % 4], ol(1.2))).join('');
  // 車頭
  s += path('M124 89V52Q124 47 130 47H142Q149 47 152 55L157 68V89Z', g('cab'), ol(3.5));
  s += path('M130 53H141Q146 53 148 58L151 67H130Z', '#BFEAFF', ol(2.2)) + line('M134 63L142 55', '#FFFFFF', 2.4);
  s += rect(128, 74, 27, 4, '#FFF9F2') + circ(154, 82, 3, '#FFF6C4', ol(1.5)) + rect(132, 42, 12, 6, '#FFD23F', { rx: 3, ...ol(1.8) });
  // 輪子
  for (const x of [24, 98, 141]) s += circ(x, 89, 8.4, '#2E2A4A', ol(2.8)) + circ(x, 89, 3.6, '#C9D6E2', ol(1.2));
  write('ui/show', 160, 100, s);
}

export function ui() { icons(); show(); }
