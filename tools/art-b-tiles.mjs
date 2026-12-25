import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf, limb, spark, flame } from './art-b-lib.mjs';

const tiles = {};
const clip = `<clipPath id="@c"><rect x="0" y="4" width="80" height="106" rx="6"/></clipPath>`;
// 立體檯子：檯面 4–74、亮邊、正面 74–110、外輪廓
function tile(name, { top, front, edge = '#F1F7FC', topArt = '', frontArt = '', over = '', defs = '' }) {
  tiles['tile/' + name] = {
    w: 80, h: 112,
    body: `<defs>${clip}${lin('t', top, .5, 1)}${lin('f', front)}${defs}</defs>` + grp(
      rect(0, 4, 80, 72, g('t')) + rect(0, 74, 80, 36, g('f'))
      + rect(3, 7, 74, 3, '#FFFFFF', { opacity: .55, rx: 1.5 }) + rect(3, 9, 3, 56, '#FFFFFF', { opacity: .3, rx: 1.5 })
      + rect(74, 9, 6, 62, O, { opacity: .12 })
      + topArt
      + rect(0, 70, 80, 7, edge) + rect(0, 70, 80, 2, '#FFFFFF', { opacity: .7 })
      + rect(0, 77, 80, 5, O, { opacity: .32 })
      + frontArt + rect(0, 103, 80, 7, O, { opacity: .2 }), { 'clip-path': 'url(#@c)' })
      + line('M2 77.5H78', O, 2)
      + rect(1, 4, 78, 105, 'none', { rx: 6, ...ol(3) }) + over
  };
}
const steelTop = ['#F1F7FC', '#C9D6E2', '#B4C4D4'];
const steelFront = ['#AFC0D1', '#7F93AA'];
const brush = line('M12 20H30M46 58H68M50 16H62M14 62H24', '#FFFFFF', 2, { opacity: .7 });
const doors = rect(6, 84, 32, 22, '#B9C9D9', { rx: 3, ...ol(2) }) + rect(42, 84, 32, 22, '#B9C9D9', { rx: 3, ...ol(2) })
  + line('M32 90V99M48 90V99', O, 5) + line('M32 90V99M48 90V99', '#F1F7FC', 2)
  + line('M10 88H26M46 88H62', '#FFFFFF', 2, { opacity: .7 });

tile('counter', { top: steelTop, front: steelFront, topArt: rect(7, 11, 66, 55, 'none', { rx: 5, stroke: '#8FA3B8', stroke_width: 2, opacity: .7 }) + brush, frontArt: doors });

tile('board', {
  top: steelTop, front: ['#D79B5C', '#8E5629'], edge: '#F6D3A0',
  defs: lin('w', ['#F2C38A', '#DDA262'], 1, 1),
  topArt: rect(7, 14, 61, 54, '#8E5629', { rx: 9, ...ol(2.5) }) + rect(7, 11, 61, 52, g('w'), { rx: 9, ...ol(2.5) })
    + line('M15 20Q28 17 40 21M16 54Q34 58 52 53M20 27H28M46 47H56', '#B9773E', 2, { opacity: .7 })
    + circ(14, 18, 2.5, '#8E5629')
    // 菜刀靠右
    + grp(path('M-5-24H6V9H-9C-9-6-8-18-5-24Z', '#E4EDF5', ol(2.5)) + line('M-4-18C-6-8-6 0-6 6', '#FFFFFF', 2)
      + rect(-1, 9, 8, 20, '#5B3A22', { rx: 3.5, ...ol(2.5) }) + circ(3, 15, 1.3, '#F6D3A0') + circ(3, 23, 1.3, '#F6D3A0'), tf(70, 36, 1, 9)),
  frontArt: rect(8, 84, 64, 20, '#C98647', { rx: 4, ...ol(2) }) + line('M13 89H67', '#F6D3A0', 2, { opacity: .8 })
    + rect(28, 92, 24, 6, '#F1F7FC', { rx: 3, ...ol(2) })
});

tile('trash', {
  top: ['#4E9E78', '#2F7458'], front: ['#3F9A70', '#1F5A45'], edge: '#8ED9AE',
  topArt: // 掀起的蓋子
    rect(8, 7, 64, 19, '#6FC79A', { rx: 8, ...ol(2.5) }) + rect(14, 11, 52, 9, '#4BA57B', { rx: 4.5 }) + line('M15 11H50', '#C8F5DC', 2)
    + ell(40, 47, 34, 22, '#8ED9AE', ol(2.5)) + ell(40, 49, 28, 17, '#17302E', ol(2))
    + path('M19 52C22 42 30 46 34 43C40 38 45 48 52 44C58 43 62 49 61 55C50 66 30 66 19 52Z', '#3C4A52')
    + path('M25 53Q31 43 40 52Q33 58 25 53Z', '#7FCB52', ol(2)) + path('M45 47L56 45L57 55L47 57Z', '#FFF9F2', ol(2)) + circ(41, 57, 4, '#FF9D4A', ol(2))
    + line('M17 27V33M63 27V33', O, 4),
  frontArt: [14, 27, 53, 66].map(x => line(`M${x} 86V103`, '#17463A', 4) + line(`M${x + 3} 86V103`, '#7CCBA2', 1.5)).join('')
    + circ(40, 94, 9, '#FFF9F2', ol(2)) + line('M36 92H44M37.5 92L38.5 99H41.5L42.5 92M38 89.5H42', '#2F7458', 2)
});

tile('sink', {
  top: steelTop, front: steelFront,
  defs: lin('w', ['#3E9BD8', '#8FDBF5'], 0, 1),
  topArt: rect(7, 17, 66, 50, '#8FA3B8', { rx: 12, ...ol(2.5) }) + rect(11, 22, 58, 42, g('w'), { rx: 9, ...ol(2) })
    + line('M28 41Q34 37 40 41T52 41M34 52Q40 49 46 52', '#FFFFFF', 2, { opacity: .7 })
    + [[16, 56, 6], [23, 60, 4.5], [14, 47, 3.5], [62, 30, 5], [65, 39, 3.5], [56, 27, 3], [31, 61, 3]].map(([x, y, r]) => circ(x, y, r, '#F4FCFF', { stroke: '#7FB8DA', stroke_width: 1.2 }) + circ(x - r * .3, y - r * .3, r * .28, '#FFFFFF')).join('')
    // 水龍頭
    + ell(22, 15, 7, 4, '#C9D6E2', ol(2)) + limb('M22 15V10Q22 8 28 9Q37 12 38 26', 5, '#E4EDF5', 2.5)
    + rect(34, 24, 9, 6, '#C9D6E2', { rx: 2, ...ol(2) }) + line('M38.5 33V38', '#FFFFFF', 3)
    + circ(12, 14, 4, '#E5383B', ol(2)) + circ(62, 14, 4, '#2F6FDE', ol(2)),
  frontArt: doors
});

const slot = (x, y, w, h) => rect(x, y, w, h, '#6E0B20', { rx: 3 }) + line(`M${x + 2} ${y + h}H${x + w - 2}`, '#FF8A8C', 1.5);
tile('crate', {
  top: ['#FF5C5E', '#D81E3A'], front: ['#E5383B', '#A3122F'], edge: '#FF9A93',
  topArt: rect(8, 12, 64, 55, '#7C0E24', { rx: 8, ...ol(2.5) })
    + rect(12, 20, 56, 44, '#B8172F', { rx: 5 })
    + [23, 34, 45, 56].map(x => line(`M${x} 21V63`, '#D9333F', 4)).join('') + line('M13 34H67M13 49H67', '#D9333F', 4)
    + line('M15 15H64', '#FF9A93', 2) + rect(30, 6, 20, 5, '#7C0E24', { rx: 2.5, ...ol(1.8) }),
  frontArt: [6, 24, 42, 60].map(x => slot(x, 86, 14, 7) + slot(x, 97, 14, 7)).join('')
});

const knob = (x, c = '#FF5C5E') => circ(x, 96, 6.5, '#C9D6E2', ol(2)) + line(`M${x} 96L${x + 3} 92`, O, 2.5) + circ(x - 2, 94, 1.5, '#FFF') + circ(x, 86, 2, c);
tile('wok', {
  top: ['#6B6F8E', '#454766'], front: ['#4C4A6B', '#2B2947'], edge: '#A9ADC9',
  defs: rad('k', ['#565A70', '#23243A', '#11111F'], .4, .35, .7),
  topArt: [[8, 12], [72, 12], [8, 64], [72, 64]].map(([x, y]) => circ(x, y, 3, '#B9BDD6', ol(1.5))).join('')
    + ell(40, 40, 36, 33, '#1B1A2E', { opacity: .5 })
    + [[13, 20, 27, 30], [67, 20, 53, 30], [13, 60, 27, 50], [67, 60, 53, 50]].map(([a, b, c, d]) => line(`M${a} ${b}L${c} ${d}`, '#FF8A1F', 8)).join('')
    // 兩個耳把
    + rect(1, 29, 14, 18, '#C98647', { rx: 5, ...ol(2.5) }) + rect(65, 29, 14, 18, '#C98647', { rx: 5, ...ol(2.5) })
    + circ(40, 38, 30, '#8A8FA8', ol(3)) + circ(40, 38, 26.5, g('k'), ol(2))
    + line('M19 33Q22 19 37 15', '#E8ECFF', 3.5, { opacity: .85 }) + circ(19, 41, 1.8, '#E8ECFF'),
  frontArt: rect(24, 84, 32, 22, '#151426', { rx: 6, ...ol(2) }) + flame(33, 105, .2, false) + flame(47, 105, .2, false) + flame(40, 106, .26, false)
    + knob(12) + knob(68)
});

tile('pot', {
  top: ['#6FA8F0', '#3B74C8'], front: ['#3E7BD6', '#22498F'], edge: '#BBDCFF',
  defs: lin('s', [['#8FA3B8'], ['#FFFFFF'], ['#C9D6E2'], ['#7C90A8']], 1, 0) + rad('b', ['#FFF0B8', '#F5B548', '#D98A2B'], .4, .35, .7),
  topArt: ell(40, 58, 35, 15, O, { opacity: .35 })
    + limb('M12 35Q1 35 3 45Q5 52 13 50', 4, '#C9D6E2', 2.5) + limb('M68 35Q79 35 77 45Q75 52 67 50', 4, '#C9D6E2', 2.5)
    + path('M11 32V50C11 61 24 69 40 69S69 61 69 50V32Z', g('s'), ol(3))
    + line('M13 49Q18 63 40 64Q62 63 67 49', '#6E829B', 2.5) + line('M19 47V57', '#FFFFFF', 4)
    + ell(40, 34, 30, 24, '#E4EDF5', ol(3)) + ell(40, 35, 25, 19, '#7C90A8', ol(2)) + ell(40, 37, 23, 16, g('b'))
    + line('M24 33Q28 25 38 24', '#FFF9E0', 3) + circ(52, 44, 2.5, '#FFF3C4') + circ(47, 48, 1.6, '#FFF3C4') + circ(29, 45, 1.8, '#FFF3C4'),
  frontArt: rect(24, 85, 32, 20, '#152C5C', { rx: 6, ...ol(2) }) + flame(33, 104, .19, false) + flame(47, 104, .19, false) + flame(40, 105, .24, false)
    + knob(12, '#FFD23F') + knob(68, '#FFD23F')
});

const bricks = [0, 1, 2].map(r => Array.from({ length: 5 }, (_, i) => rect(i * 20 - (r % 2 ? 10 : 0), 82 + r * 9, 19, 8, (i + r) % 2 ? '#C85A3C' : '#B54A32', { rx: 1.5 })).join('')).join('');
tile('steam', {
  top: ['#D2704A', '#A9482F'], front: ['#E8B48F', '#C78E6C'], edge: '#FFD0AA',
  defs: rad('r', ['#FBE0A0', '#E3B25C', '#B97F35'], .4, .35, .7),
  topArt: ell(41, 43, 36, 33, O, { opacity: .35 })
    + circ(40, 39, 34, '#B9772F', ol(3)) + circ(40, 37, 33, '#E9B660', ol(2)) + circ(40, 37, 27, '#8E5629', ol(1.5)) + circ(40, 37, 25, g('r'))
    // 竹編
    + grp([-16, -8, 0, 8, 16].map(d => line(`M${40 + d} 12V62M15 ${37 + d}H65`, '#A86C28', 1.6)).join('')
      + [-16, 0, 16].map(a => [-16, 0, 16].map(b => rect(37 + a, 34 + b, 6, 6, '#FBE3AC', { rx: 1 })).join('')).join('')
      + [-8, 8].map(a => [-8, 8].map(b => rect(37 + a, 34 + b, 6, 6, '#FBE3AC', { rx: 1 })).join('')).join(''), { 'clip-path': 'url(#@n)' })
    + [0, 45, 90, 135, 180, 225, 270, 315].map(a => grp(rect(-4, -34, 8, 7, '#8E5629', { rx: 2 }), tf(40, 37, 1, a + 22))).join('')
    + line('M13 29Q18 12 36 7', '#FFF1C8', 3),
  frontArt: bricks + rect(27, 86, 26, 20, '#3A1D22', { rx: 8, ...ol(2) }) + flame(35, 105, .18, false) + flame(45, 105, .18, false) + flame(40, 106, .23, false)
});
tiles['tile/steam'].body = tiles['tile/steam'].body.replace('<defs>', '<defs><clipPath id="@n"><circle cx="40" cy="37" r="25"/></clipPath>');

const hazard = (y, h) => rect(0, y, 80, h, '#FFD23F') + Array.from({ length: 7 }, (_, i) => path(`M${i * 14 - 6} ${y}h7l-${h} ${h}h-7Z`, O)).join('');
tile('stand', {
  top: ['#FF6B5E', '#C9202F'], front: ['#D92F35', '#8F1027'], edge: '#FFB0A6',
  topArt: rect(8, 12, 64, 55, '#FFF9F2', { rx: 9, ...ol(2.5) }) + rect(13, 17, 54, 45, '#FFE4DC', { rx: 6 })
    + ell(40, 42, 22, 18, '#B8172F', ol(2.5)) + ell(40, 44, 16, 12, '#7C0E24')
    + line('M22 38Q26 27 38 25', '#FF9A93', 3) + [[15, 19], [65, 19], [15, 60], [65, 60]].map(([x, y]) => circ(x, y, 2.5, '#C9202F', ol(1.2))).join(''),
  frontArt: rect(9, 84, 9, 24, '#B8172F', ol(2)) + rect(62, 84, 9, 24, '#B8172F', ol(2))
    + rect(28, 84, 24, 22, '#FFF9F2', { rx: 4, ...ol(2) })
    // 滅火器圖示
    + rect(35, 91, 10, 13, '#E5383B', { rx: 3, ...ol(1.6) }) + line('M40 91V87M40 87H45M40 88Q33 88 33 96', O, 2)
});

tile('gascrate', {
  top: ['#8B8FA3', '#5C6078'], front: ['#3F4159', '#2B2D43'], edge: '#FFD23F',
  topArt: rect(7, 11, 66, 56, '#454760', { rx: 6, ...ol(2.5) })
    + line('M9 27L25 11M9 45L43 11M9 63L61 11M23 67L71 19M41 67L71 37M59 67L71 55M25 67L9 51M43 67L9 33M61 67L9 15M71 59L23 11M71 41L41 11M71 23L59 11', '#8388A3', 1.6)
    + ell(40, 40, 25, 21, '#2F3046', { stroke: '#FFD23F', stroke_width: 3.5 })
    + rect(5, 8, 70, 62, 'none', { rx: 8, stroke: O, stroke_width: 7 }) + rect(5, 8, 70, 62, 'none', { rx: 8, stroke: '#C9D0E0', stroke_width: 3 }),
  frontArt: [20, 40, 60].map(x => path(`M${x - 8} 110V94Q${x - 8} 88 ${x} 88T${x + 8} 94V110Z`, '#F08A2C', ol(2)) + rect(x - 4, 84, 8, 5, '#C9D6E2', ol(1.5)) + line(`M${x - 4} 93V108`, '#FFC27A', 2)).join('')
    + [6, 30, 50, 74].map(x => line(`M${x} 80V110`, O, 5) + line(`M${x} 80V110`, '#C9D0E0', 2)).join('')
    + line('M0 99H80', O, 5) + line('M0 99H80', '#C9D0E0', 2)
});

tile('gas', {
  top: steelTop, front: steelFront,
  defs: lin('cy', [['#C9560F'], ['#FFB055'], ['#FF8A1F'], ['#B8480C']], 1, 0),
  topArt: ell(33, 60, 25, 9, O, { opacity: .3 })
    + path('M11 29V53Q11 66 32 66T53 53V29Z', g('cy'), ol(3)) + line('M13 48Q32 56 51 48', '#8F3A0A', 2.5)
    + ell(32, 29, 21, 11, '#FFA04A', ol(3)) + line('M19 37V52', '#FFE0B8', 4)
    + path('M19 27V18Q32 12 45 18V27', 'none', ol(5)) + line('M19 27V18Q32 12 45 18V27', '#E4EDF5', 1.8)
    + rect(27, 19, 10, 10, '#C9D6E2', { rx: 2, ...ol(2) }) + circ(32, 18, 5, '#E5383B', ol(2))
    + limb('M37 23Q55 20 55 40Q56 66 72 66L80 66', 4.5, '#3D3D55', 2)
    // 壓力錶
    + circ(65, 27, 12, '#FFF9F2', ol(3)) + line('M58 29A8 8 0 0 1 62 20', '#58B947', 2.5) + line('M68 20A8 8 0 0 1 73 29', '#E5383B', 2.5)
    + line('M65 28L69 22', O, 2) + circ(65, 28, 2, O) + line('M65 39V46', O, 5),
  frontArt: rect(6, 85, 68, 20, '#64788F', { rx: 4, ...ol(2) }) + limb('M80 94H62Q52 94 40 94H24', 5, '#3D3D55', 2)
    + circ(20, 94, 7, '#E5383B', ol(2)) + line('M16 90L24 98M24 90L16 98', '#FFF9F2', 2)
});

tile('generator', {
  top: ['#FFD23F', '#E89B12'], front: ['#F0A71C', '#B86E0C'], edge: '#FFEC9E',
  topArt: rect(7, 11, 45, 27, '#FFDF62', { rx: 9, ...ol(2.5) }) + circ(20, 24, 8, '#3D3D55', ol(2)) + circ(20, 24, 3, '#C9D6E2') + line('M33 17H46M33 23H46M33 29H46', '#C47F0C', 3)
    + rect(10, 43, 60, 24, '#4C4A6B', { rx: 6, ...ol(2.5) })
    + circ(22, 55, 6, '#FF4B4B', ol(2)) + circ(20, 53, 2, '#FFD0D0') + circ(39, 55, 6, '#6BE35A', ol(2)) + circ(37, 53, 2, '#E2FFD8')
    + rect(50, 49, 15, 12, '#C9D6E2', { rx: 2, ...ol(1.8) }) + line('M54 53V57M61 53V57', O, 2.5)
    // 拉繩
    + circ(65, 25, 11, '#C9D6E2', ol(2.5)) + circ(65, 25, 4, '#8FA3B8', ol(1.5)) + line('M65 25Q70 36 62 41', O, 3) + rect(52, 36, 15, 8, '#E5383B', { rx: 4, ...ol(2) }),
  frontArt: rect(7, 84, 40, 21, '#3D3D55', { rx: 4, ...ol(2) }) + line('M12 89H42M12 94.5H42M12 100H42', '#8388A3', 2.5)
    + path('M63 82L54 96H61L58 108L71 91H63L68 82Z', '#FFF9F2', ol(2))
});

tile('drain', {
  top: ['#A9ADB6', '#868B97'], front: ['#7B7F8C', '#565A69'], edge: '#D3D6DE',
  topArt: rect(7, 11, 66, 56, '#4C4F62', { rx: 7, ...ol(3) }) + rect(12, 16, 56, 46, '#14182C', { rx: 3 })
    + path('M14 56Q26 50 40 55T66 54V60H14Z', '#2E7FB8') + line('M20 56H30M46 58H58', '#9FE0FF', 2)
    + [17, 28, 39, 50, 61].map(x => rect(x - 1, 15, 6, 48, '#9298A8', { rx: 2, ...ol(1.8) }) + line(`M${x + 1} 19V58`, '#E3E6EE', 1.5)).join('')
    + rect(12, 36, 56, 6, '#9298A8', ol(1.8))
    + path('M52 24Q62 16 66 27Q58 34 52 24Z', '#58B947', ol(1.8)) + path('M15 40Q22 34 26 43Q19 48 15 40Z', '#B98A3A', ol(1.8)),
  frontArt: [3, 29, 55].map(x => rect(x, 84, 23, 18, '#8F94A2', { rx: 2, ...ol(1.8) })).join('') + line('M8 88H18M34 88H44', '#C6CAD4', 2)
});

tile('prop', {
  top: ['#D9DCE3', '#B7BCC9'], front: ['#A9AEBB', '#80859A'], edge: '#ECEEF3',
  topArt: // 棚柱
    ell(31, 58, 24, 8, O, { opacity: .25 }) + rect(17, 4, 11, 52, '#C9D6E2', ol(2.5)) + rect(19, 4, 3, 52, '#FFFFFF')
    + rect(14, 4, 17, 13, '#E5383B', ol(2.5)) + rect(19.5, 5, 6, 11, '#FFF9F2')
    // 沙包
    + [[21, 62, 15, 8, -6], [38, 58, 13, 8, 12], [24, 50, 13, 7, 8]].map(([x, y, a, b, r]) => grp(ell(0, 0, a, b, '#D9B77C', ol(2.5)) + line(`M${-a + 6} -3Q0 ${-b + 2} ${a - 8} -3`, '#F6DFB0', 2.5) + line('M-4 2L4 3', '#9C7A45', 1.8), tf(x, y, 1, r))).join('')
    // 金桔
    + path('M47 52H73L69 69H51Z', '#C85A3C', ol(2.5)) + rect(45, 49, 30, 7, '#E0724A', { rx: 2, ...ol(2) })
    + [[52, 39, 11], [68, 39, 10], [60, 27, 13]].map(([x, y, r]) => circ(x, y, r, '#3F9A3C', ol(2.5))).join('')
    + [[52, 39, 8], [68, 39, 7], [60, 27, 10]].map(([x, y, r]) => circ(x, y, r, '#58B947')).join('')
    + [[56, 23], [65, 30], [50, 36], [60, 40], [70, 43], [55, 46]].map(([x, y]) => circ(x, y, 3.6, '#FF9A1F', ol(1.3)) + circ(x - 1, y - 1.2, 1, '#FFE7A8')).join(''),
  frontArt: [3, 29, 55].map(x => rect(x, 84, 23, 18, '#B9BDC9', { rx: 2, ...ol(1.8) })).join('')
});

// ---------- 圓桌 ----------
{
  const bowl = (x, y) => ell(x, y + 2, 9, 6, O, { opacity: .25 }) + ell(x, y, 8.5, 6.5, '#FFF9F2', ol(2)) + ell(x, y - 1, 5, 3.3, '#D5E6F5') + line(`M${x + 9} ${y - 6}l5 11M${x + 12} ${y - 7}l4 10`, '#8E5629', 1.8);
  const bottle = (x, y, c, l) => ell(x + 2, y + 1, 7, 3.5, O, { opacity: .3 }) + path(`M${x - 5} ${y - 16}Q${x - 5} ${y - 21} ${x - 2.5} ${y - 23}V${y - 29}H${x + 2.5}V${y - 23}Q${x + 5} ${y - 21} ${x + 5} ${y - 16}V${y}Q${x} ${y + 3} ${x - 5} ${y}Z`, c, ol(2)) + rect(x - 5, y - 13, 10, 7, l) + rect(x - 3, y - 32, 6, 4, '#E5383B', ol(1.5)) + line(`M${x - 2.5} ${y - 19}V${y - 3}`, '#FFFFFF', 1.8, { opacity: .7 });
  const chair = x => grp(
    line('M-19 26L-23 58M19 26L23 58M-10 28V52M10 28V52', O, 9) + line('M-19 26L-23 58M19 26L23 58M-10 28V52M10 28V52', '#C9202F', 4.5)
    + ell(0, 28, 24, 9, '#E5383B', ol(3)) + line('M-16 27Q0 33 16 27', '#FF8A80', 2)
    + path('M-20 26L-22-2Q-22-12 0-12T22-2L20 26H13V8Q13 3 0 3T-13 8V26Z', '#E5383B', ol(3))
    + line('M-17-3Q-8-8 8-7', '#FFB0A6', 2.5), tf(x, 128));
  tiles['tile/table'] = {
    w: 160, h: 190,
    body: `<defs>${lin('d', ['#D81E3A', '#C01835', '#8F0F28'])}${rad('t', ['#FF5566', '#D81E3A', '#B81532'], .4, .3, .8)}</defs>`
      + ell(80, 154, 76, 22, O, { opacity: .22 })
      + path('M6 72L4 134Q14 146 27 139Q42 154 56 146Q68 154 80 148Q94 156 106 147Q120 154 133 139Q146 146 156 134L154 72Z', g('d'), ol(4))
      + line('M16 100L13 136M40 122L36 144M80 132V146M120 122L124 144M144 100L147 136', '#8A0C24', 3.5) + line('M25 112L22 134M62 130L60 143M101 130L103 143M136 112L139 133', '#F04A5C', 3)
      + ell(80, 72, 74, 58, g('t'), ol(4))
      + ell(80, 72, 68, 52, 'none', { stroke: '#FFD23F', stroke_width: 1.6, opacity: .8 })
      + ell(80, 71, 40, 36, O, { opacity: .2 }) + circ(80, 68, 37, '#BFE4EC', ol(2.5)) + circ(80, 68, 33, '#DDF3F6')
      + circ(80, 68, 26, 'none', { stroke: '#9CCBD6', stroke_width: 2 }) + circ(80, 68, 6, '#C9D6E2', ol(1.5)) + line('M52 60Q58 42 76 37M104 82Q99 93 88 98', '#FFFFFF', 3)
      + bowl(22, 74) + bowl(50, 112) + bowl(110, 112) + bowl(137, 76) + bowl(80, 22)
      + bottle(36, 46, '#F59B23', '#FFF9F2') + bottle(124, 47, '#3B2A2A', '#E5383B') + bottle(134, 53, '#58B947', '#FFF9F2')
      + chair(40) + chair(120)
  };
}
export { tiles };
