// C 組：食材與菜色
import { OL, W, r1, ball, vert, diag, P, L, E, C, G, op, save, eye, rnd, reseed, shadow, at, prawn, leafG, shreds, shroomCap, shroomSlice, plate, steam, sparkle, scallion } from './art-c-lib.mjs';

// ───────── 零件 ─────────
// 香腸：沿路徑的胖管子（先畫深色粗線再疊色）
const tube = (d, w) => L(d, OL, w + 5) + L(d, '#8E1420', w) + L(d, '#D6292F', w - 3.6) + L(d, '#F0524A', w - 8.5, ' transform="translate(-1.2 -1.4)"');
const fat = list => list.map(([x, y]) => E(x, y, 1.7, 1.3, '#FFC9B4', 0, op(.9))).join('');

// 香腸切片（斜切橢圓）
const coin = (x, y, a, k = 1) => at(x, y,
  E(0, 2.6, 9.4, 7.4, '#5E0E14', 2) + E(0, 0, 9.4, 7.4, ball('skin', '#E8503A', '#A81C22', '#6E0E18'), 2) +
  E(0, 0, 6.8, 5, ball('inner', '#FF8E6A', '#C93A32', '#8E2024')) +
  [[-3.4, -1.4, 1.2], [1.6, 1.8, 1.4], [3.4, -1.8, .9], [-1.6, 2.4, .8], [.2, -2.4, .8]].map(([px, py, r]) => C(px, py, r, '#FFD2AE')).join('') +
  L('M-6 3.4Q-1 6.4 5 4', '#FF9A5A', 1.2, op(.8)) + L('M-6 -3Q-2 -6 3.4 -4.8', '#FFF0E0', 1.7, op(.9)), a, k);
const garlic = (x, y, a = 0, k = 1) => at(x, y, P('M-5 1Q-4 -5 2 -4Q6 -2 5 2Q0 5 -5 1Z', vert('garlic', '#FFFFFF', '#F2E6C4'), 1.5) + L('M-2 0q3 -3 5 -1', '#D8C48E', 1), a, k);

// 烏魚子一葉
const roeLobe = () =>
  P('M-6 -25C3 -30 12 -20 12 -4C13 12 10 24 1 26C-9 27 -12 14 -11 0C-11 -13 -12 -21 -6 -25Z', ball('roe', '#FFD766', '#F08A1E', '#A8480E'), 2.6) +
  L('M0 -23Q4 -8 2 6T3 22', '#B4520F', 1.6, op(.8)) + L('M2 -10l6 -5M2 2l-8 -4M3 11l6 -3M1 -17l-6 -3', '#C9640F', 1.1, op(.75)) +
  L('M-7 -17Q-9 -4 -7 10', '#FFF4C2', 3, op(.9)) + C(-6, 15, 1.4, '#FFF4C2');
const roeSlice = (x, y, a = 0, k = 1) => at(x, y,
  P('M-2 -11C5 -11 8 -2 7 4C6 11 -5 12 -7 6C-9 -1 -7 -11 -2 -11Z', '#6E2006', 2, ' transform="translate(1.2 2)"') +
  P('M-2 -11C5 -11 8 -2 7 4C6 11 -5 12 -7 6C-9 -1 -7 -11 -2 -11Z', ball('rslice', '#FFA92E', '#D9520A', '#822404'), 2) +
  P('M-2 -7C2 -7 4.6 -1 4 3C3 7 -2.6 8 -4 4C-5.4 -1 -4.4 -7 -2 -7Z', ball('rcore', '#FFC63A', '#F5820F', '#C4540A')) +
  L('M-1 -4q3 4 1 9', '#B4440A', 1) + C(2, -4, .8, '#FFE27A') + C(-2, 4, .7, '#FFE27A') + L('M-5 -4Q-4.6 -8.6 -1.6 -9.4', '#FFEFC0', 1.9), a, k);
const daikonSlice = (x, y, a = 0, k = 1) => at(x, y,
  E(0, 1.6, 8.6, 8.6, '#AFC4B4', 2) + E(0, 0, 8.6, 8.6, diag('dslice', '#FFFFFF', '#F4FBEA', '#D6E8CC'), 1.8) +
  E(0, 0, 6, 6, 'none', 0, ' stroke="#C6DCC0" stroke-width="1"') + [[-4, -1], [-1, 4], [3, -3], [4, 2]].map(([px, py]) => L(`M${px} ${py}l1 .6`, '#B4CCB0', 1.2)).join(''), a, k);

// 生雞肉色
const raw = () => ball('raw', '#FFF1E6', '#FFC7B0', '#E58A78');
const bone = (x, y, a, k = 1) => at(x, y,
  P('M-3 4V-3C-9 -3 -8 -11 -3 -9C-3 -13 3 -13 3 -9C8 -11 9 -3 3 -3V4Z', vert('bone', '#FFFFFF', '#EBDDC4'), 2), a, k);
const drumRaw = () => bone(0, -15, 0, .9) + P('M-3 -13C3 -15 5 -8 10 -2C17 7 12 17 0 17C-12 17 -17 7 -10 -2C-6 -7 -8 -12 -3 -13Z', raw(), 2.4) +
  L('M-8 2Q-9 9 -3 12', '#FFFFFF', 2.4, op(.85)) + L('M4 8q3 -2 3 -6', '#E89886', 1.3);
const drumCooked = () => bone(0, -14, 0, .8) + P('M-3 -12C3 -14 5 -7 9 -2C15 7 11 15 0 15C-11 15 -15 7 -9 -2C-6 -7 -8 -11 -3 -12Z', ball('drum', '#FFE7A6', '#E9A53E', '#A85E16'), 2.2) +
  L('M-7 2Q-8 8 -3 11', '#FFF6CC', 2.2) + L('M3 6q3 -2 3 -6', '#B8701C', 1.2);

const radishLeaf = (d, c1 = '#B6EC7A') => P(d, ball('rleaf', c1, '#58B947', '#2C7A3E'), 2.4);

// 蛋
const eggShell = () => P('M0 -18C10 -18 16 -4 16 4C16 14 9 19 0 19C-9 19 -16 14 -16 4C-16 -4 -10 -18 0 -18Z', ball('egg', '#FFE3C0', '#D99A5C', '#9A5A2C'), 2.6) +
  E(-6, -7, 4, 6, '#FFF4E4', 0, op(.75) + ' transform="rotate(30 -6 -7)"') + C(7, 5, .9, '#A8682E') + C(3, 11, .7, '#A8682E') + C(9, -2, .6, '#A8682E');

// ═════════ 食材 64×64 ═════════
const ings = {
  sausage: () => {
    let s = shadow(32, 60, 25, 3.6);
    const str = 'M21 13C16 0 30 0 32 7C34 0 48 0 43 13';
    s += L(str, OL, 5) + L(str, '#F6E3B0', 2.2);
    for (const [d, hi, dots, ends] of [
      ['M22 17Q11 33 15 50', 'M15 25Q11.5 34 12.5 43', [[19, 30], [14, 38], [19, 46], [20, 22]], [[23.5, 13.5, 35], [15.5, 55, -6]]],
      ['M42 17Q53 33 49 50', 'M43 22Q47.5 29 48 37', [[46, 29], [50, 39], [45, 46], [43, 22]], [[40.5, 13.5, -35], [48.5, 55, 6]]],
    ]) {
      s += tube(d, 17) + fat(dots) + L(hi, '#FFD9CC', 3);
      for (const [x, y, a] of ends) s += at(x, y, P('M-3.4 -2L-1 1H1L3.4 -2L4 3H-4Z', '#F6E3B0', 1.6), a);
    }
    return s + sparkle(32, 33, 5);
  },
  roe: () => shadow(32, 59, 25, 4) + at(22, 33, roeLobe(), -20, 1) + at(43, 33, roeLobe(), 18, 1) +
    P('M27 7Q32 2 37 7L35 12Q32 9 29 12Z', '#B4520F', 2) + sparkle(54, 13, 4),
  chicken: () => {
    let s = shadow(32, 59, 27, 4.5);
    // 脖子
    s += P('M25 14Q24 4 32 4Q40 4 39 14Z', raw(), 2.4) + E(32, 6.5, 4.4, 2.2, '#E58A78', 1.4);
    // 翅膀
    for (const k of [-1, 1]) s += G(`translate(32 0) scale(${k} 1)`, P('M16 20C27 19 31 29 28 38L30 47L23 43L20 47C14 40 12 28 16 20Z', raw(), 2.4) + L('M20 25q6 3 5 12', '#E89886', 1.5));
    // 身體
    s += P('M32 10C48 10 56 23 55 36C54 51 45 58 32 58C19 58 10 51 9 36C8 23 16 10 32 10Z', raw(), 2.8);
    s += L('M32 15V34', '#E89886', 1.6) + L('M18 24Q22 16 29 15', '#FFFFFF', 3.4, op(.9)) + L('M38 16q6 2 9 7', '#FFFFFF', 2, op(.7));
    // 雞腿
    for (const k of [-1, 1]) s += G(`translate(32 0) scale(${k} 1)`,
      at(3.5, 55, bone(0, 0, 0, 1), 215) +
      P('M4 53C0 47 6 44 10 40C12 30 22 26 26 34C30 43 22 52 12 52C10 54 7 57 4 53Z', ball('leg', '#FFF1E6', '#FFBCA4', '#DD7A6C'), 2.4) +
      L('M20 33q5 3 4 9', '#FFFFFF', 2.4, op(.85)));
    for (const [x, y] of [[23, 21], [42, 24], [15, 44], [50, 45]]) s += C(x, y, .8, '#E58A78');
    return s + sparkle(53, 12, 4);
  },
  'chicken-cut': () => {
    const chunk = (x, y, a, k = 1) => at(x, y,
      P('M-13 -2Q-13 -11 -2 -11Q12 -12 13 -1Q13 11 1 11Q-13 12 -13 -2Z', raw(), 2.4) +
      P('M-13 -2Q-13 -11 -2 -11Q12 -12 13 -1Q4 -6 -2 -3Q-8 1 -13 -2Z', ball('cskin', '#FFF6DE', '#FFE0B0', '#E8B070'), 1.8) +
      E(2, 3, 4, 3.2, '#FFF6EA', 1.6) + E(2, 3, 1.8, 1.4, '#C9606A') + L('M-8 -8Q-3 -10 3 -8', '#FFFFFF', 2), a, k);
    return shadow(32, 57, 28, 4.5) + at(21, 24, drumRaw(), -38, 1.05) + chunk(45, 26, 18, 1.05) + chunk(21, 45, -8, 1.05) + chunk(44, 46, 8, 1.15);
  },
  radish: () => {
    let s = shadow(31, 60, 22, 3.5);
    s += radishLeaf('M39 22C34 12 37 3 45 2C47 8 46 16 44 23Z') + radishLeaf('M43 24C48 12 57 8 62 13C58 17 61 22 55 24C55 28 50 28 45 28Z') +
      radishLeaf('M37 22C30 20 24 13 27 7C33 6 36 10 39 16Z', '#D4F79A');
    s += L('M42 22Q42 12 44 7M45 25Q52 18 58 15M39 22Q34 16 30 11', '#E4FFAE', 1.6);
    s += P('M36 18C48 16 55 27 49 36C41 49 28 58 12 60C8 60 6 57 8 54C14 40 24 20 36 18Z', ball('radish', '#FFFFFF', '#F2F6EC', '#BFD0BE'), 2.8);
    s += P('M36 19C47 17 53 26 49 33Q40 33 35 28Q31 23 36 19Z', ball('neck', '#F4FFD8', '#CDEB9A', '#8FC46A'), 0, op(.9));
    s += P('M36 18C48 16 55 27 49 36C41 49 28 58 12 60C8 60 6 57 8 54C14 40 24 20 36 18Z', 'none', 2.8);
    s += L('M22 38q5 1 8 4M17 48q4 1 5 3M38 38q3 2 4 5', '#A9BCA8', 1.4) + L('M29 28Q19 39 14 51', '#FFFFFF', 3.4) + L('M8 58l-4 3', OL, 1.8);
    return s;
  },
  'radish-cut': () => {
    const slice = (x, y) => E(x, y + 5, 18, 12.5, '#C9DCC4', 2.6) + E(x, y, 18, 12.5, diag('rs', '#FFFFFF', '#F7FBF2', '#E2EEDC'), 2.4) +
      E(x, y, 13, 8.6, 'none', 0, ' stroke="#BFD9BE" stroke-width="1.5"') +
      [[-6, -2], [-2, 3], [5, -3], [6, 3], [0, -4], [-8, 2]].map(([a, b]) => L(`M${x + a} ${y + b}l2 1`, '#CFE2CB', 1.3)).join('') +
      L(`M${x - 13} ${y - 5}Q${x - 8} ${y - 10} ${x + 1} ${y - 10.6}`, '#FFFFFF', 2.6);
    return shadow(32, 57, 29, 4.5) + slice(36, 16) + slice(25, 29) + slice(38, 42);
  },
  egg: () => shadow(32, 58, 27, 4.5) + at(42, 27, eggShell(), 22, 1.12) + at(22, 37, eggShell(), -14, 1.15) + sparkle(13, 14, 4),
};

// ═════════ 菜 80×80 ═════════
const parsley = (x, y, k = 1) => at(x, y, [[-3, 0], [2, -2], [2, 3]].map(([a, b]) => C(a, b, 3, leafG(), 1.2)).join('') + C(0, 0, 1.4, '#C9F085'), 0, k);

// 湯碗（白瓷或彩色）
function soupBowl(bowl, trim, trim2, broth) {
  return E(40, 63, 33, 15, OL, 0, op(.18)) +
    P('M3 40C3 59 18 69 26 70L27 75Q40 79 53 75L54 70C62 69 77 59 77 40Z', vert('bowl', ...bowl), 2.8) +
    L('M9 53Q20 64 40 65Q60 64 71 53', trim, 3) + L('M14 58q4 -3 7 2q3 -3 7 3M52 63q4 -5 7 -2q2 -4 6 -4', trim2, 1.5) + L('M8 48Q10 57 18 63', '#FFFFFF', 3, op(.9)) +
    E(40, 40, 37, 23, diag('lip', '#FFFFFF', '#F4F2FA', '#CFD0EA'), 2.8) + E(40, 40, 33.5, 20, 'none', 0, ` stroke="${trim}" stroke-width="1.6"`) +
    E(40, 40.5, 31, 18, broth, 2);
}

const dishes = {
  sausage: () => {
    let s = plate() + E(40, 50, 26, 13, '#F2D9A0', 0, op(.45));
    s += at(40, 33, leafG() && P('M-22 4Q-20 -9 -8 -6Q0 -13 9 -6Q21 -8 22 5Q8 12 -6 9Q-18 12 -22 4Z', ball('bed', '#DDFC9C', '#79C84A', '#3E8E3C'), 2));
    for (const [x, y, a] of [[24, 37, -30], [38, 33, -22], [52, 35, -14]]) s += coin(x, y, a, 1.02);
    for (const [x, y, a] of [[20, 51, -34], [33, 52, -26], [46, 53, -18], [59, 49, -10]]) s += coin(x, y, a, 1.08);
    for (const [x, y, a] of [[30, 44, 20], [46, 43, -30], [60, 60, 40]]) s += garlic(x, y, a, 1.05);
    s += garlic(22, 61, -20, 1) + garlic(39, 63, 10, 1);
    return s + sparkle(27, 29, 3.5) + sparkle(58, 46, 3) + steam([[16, 31], [64, 28]]);
  },
  roe: () => {
    let s = plate();
    // 兩排扇形：每片烏魚子斜疊在蘿蔔片上，夾蒜苗
    const leek = (x, y, a) => at(x, y, E(0, 0, 2.6, 7, '#7CC84A', 1.4) + L('M0 -4V4', '#E4FFB8', 1.4), a);
    for (const [x, y, a] of [[20, 37, -14], [38, 33, 0], [56, 37, 14]]) s += daikonSlice(x - 3, y, 0, 1) + roeSlice(x + 6.5, y, a + 10, .9);
    s += leek(40, 45, 70) + leek(47, 44, 55) + leek(33, 46, 95);
    for (const [x, y, a] of [[19, 52, -14], [38, 56, 0], [57, 52, 14]]) s += daikonSlice(x - 3, y, 0, 1.08) + roeSlice(x + 7, y, a + 10, 1);
    return s + sparkle(22, 30, 3.5) + sparkle(59, 60, 3);
  },
  threecup: () => {
    reseed(131);
    const clay = ball('clay', '#6A6178', '#2E2738', '#141020');
    let s = E(40, 67, 35, 11, OL, 0, op(.2));
    // 兩耳
    for (const x of [6, 74]) s += E(x, 43, 6, 8, clay, 2.6);
    s += P('M7 40C7 62 20 74 40 74S73 62 73 40Z', clay, 2.8);
    s += L('M12 52Q18 66 33 69', '#9A90AE', 3) + L('M56 68q8 -4 11 -10', '#5A5170', 2);
    s += E(40, 40, 35, 21, ball('potlip', '#7C728C', '#3A3246', '#1C1628'), 2.8) + E(40, 40.5, 29, 16.5, ball('sauce', '#B4561C', '#6E280E', '#34100A'), 2);
    const meat = (x, y, a, k) => at(x, y,
      P('M-9 0Q-10 -8 -1 -8Q9 -9 10 0Q9 8 0 8Q-9 8 -9 0Z', ball('soy', '#FFB862', '#B8561A', '#63240C'), 2) +
      L('M-6 -3Q-3 -6 2 -5', '#FFF0C8', 2.2) + C(4, 2, 1.1, '#FFD890'), a, k);
    s += meat(27, 34, -20, 1) + meat(43, 30, 15, 1) + meat(55, 37, 30, 1) + meat(21, 44, 10, .95) + meat(36, 43, -8, 1.15) + meat(51, 47, -25, 1.05) + meat(33, 51, 12, .9);
    const basil = (x, y, a, k) => at(x, y, P('M-9 0Q-3 -8 9 -2Q4 7 -9 0Z', ball('basil', '#8FD655', '#2F8A3A', '#14502A'), 1.7) + L('M-7 0Q0 -1 7 -2', '#B8EE6E', 1), a, k);
    s += basil(22, 30, 30, 1) + basil(47, 39, -40, 1.05) + basil(59, 45, 25, .95) + basil(44, 53, -10, .95) + basil(35, 27, -15, .9);
    s += E(29, 43, 3.4, 2.6, '#FFE9B8', 1.2) + E(53, 30, 3, 2.2, '#FFE9B8', 1.2) + L('M44 47l6 -3M22 38l5 2', '#FF5346', 2.6);
    s += L('M12 34Q20 22 36 21', '#B8AECB', 2.4);
    return s + sparkle(33, 38, 3.5) + sparkle(58, 33, 3) + steam([[24, 22], [41, 18], [58, 22]]);
  },
  chickensoup: () => {
    reseed(139);
    const broth = ball('broth', '#FFF09A', '#F5B72E', '#C9780E');
    let s = soupBowl(['#FFFFFF', '#ECECF8', '#B4B7D8'], '#D81E3A', '#E5383B', broth);
    s += E(40, 42, 24, 12, 'none', 0, ' stroke="#FFF6B8" stroke-width="1.6" opacity=".8"');
    s += at(25, 36, shroomCap(), -16, .7) + at(56, 44, shroomCap(), 14, .7) + at(30, 48, shroomCap(), 6, .52);
    s += at(46, 36, drumCooked(), 42, 1.08);
    for (const [x, y] of [[38, 50], [58, 33], [19, 45]]) s += E(x, y, 2.6, 1.7, '#E5383B', 1);
    for (const [x, y] of [[33, 29], [47, 52], [63, 41]]) s += scallion(x, y, rnd(0, 90));
    s += L('M16 37Q21 29 31 27', '#FFFBE0', 2.4) + E(20, 50, 3, 1.6, '#FFF6B8') + C(52, 52, 1.6, '#FFF6B8');
    return s + sparkle(17, 35, 3) + steam([[24, 22], [39, 17], [57, 23]]);
  },
  radishegg: () => {
    reseed(151);
    let s = plate();
    const egg = ball('omelet', '#FFF08A', '#FFC52E', '#E08A12');
    const crust = ball('crust', '#F5B02E', '#D9801A', '#A8560E');
    const cx = 40, cy = 43, rx = 28, ry = 18;
    const pt = (deg, dx = 0, dy = 0) => `${r1(cx + dx + Math.cos(deg / 57.2958) * rx)} ${r1(cy + dy + Math.sin(deg / 57.2958) * ry)}`;
    // 六片扇形，各自往外推開一點，遠的先畫
    const order = [240, 180, 300, 120, 0, 60];
    for (const a of order) {
      const mid = a + 30, pull = a === 60 ? 4.6 : 1.9;
      const dx = Math.cos(mid / 57.2958) * pull, dy = Math.sin(mid / 57.2958) * pull * .75;
      const wedge = oy => `M${r1(cx + dx)} ${r1(cy + dy + oy)}L${pt(a, dx, dy + oy)}A${rx} ${ry} 0 0 1 ${pt(a + 60, dx, dy + oy)}Z`;
      s += P(wedge(5), crust, 2) + P(wedge(0), egg, 2);
      const px = cx + dx + Math.cos(mid / 57.2958) * 17, py = cy + dy + Math.sin(mid / 57.2958) * 11;
      s += E(px + rnd(-3, 3), py + rnd(-1, 2), 4.6, 2.8, '#C9701C', 0, op(.55));
      for (let i = 0; i < 3; i++) {
        const x = px + rnd(-6, 6), y = py + rnd(-3.5, 3.5);
        s += E(x, y, 2, 1.5, i === 2 ? '#58B947' : '#FFF3C0', .9);
      }
      s += L(`M${r1(px - 6)} ${r1(py - 3)}q4 -3 8 -1`, '#FFFBD0', 1.8);
    }
    return s + scallion(15, 55, 20) + scallion(66, 35, -30) + sparkle(27, 31, 4) + sparkle(56, 55, 3) + steam([[15, 29], [65, 27]]);
  },
  steamegg: () => {
    reseed(163);
    const custard = ball('custard', '#FFF9C8', '#FFE680', '#F2C24A');
    let s = soupBowl(['#9FD8F0', '#4FA3D8', '#2B66A8'], '#2F6FDE', '#E4F6FF', custard);
    s += E(34, 45, 18, 7, '#FFFBDA', 0, op(.6));
    s += at(41, 38, prawn(2.4, false), -18, 1.22);
    s += parsley(23, 45, .8) + E(57, 48, 3, 2.2, '#58B947', 1.2) + scallion(52, 52) + scallion(20, 35, 40) + scallion(62, 37, -20);
    s += L('M15 38Q19 29 31 26', '#FFFFFF', 3) + C(30, 52, 1.8, '#FFFFFF');
    return s + sparkle(57, 31, 3.5) + steam([[22, 23], [60, 22]]);
  },
  tangyuan: () => {
    const broth = ball('sweet', '#E9D4FF', '#B993E0', '#7E57B0');
    let s = soupBowl(['#FF7A72', '#E5383B', '#A3122F'], '#E5383B', '#FFD23F', broth);
    const ballT = (x, y, r, pink) => E(x + 1, y + r * .7, r, r * .45, '#4A2A6E', 0, op(.3)) +
      C(x, y, r, pink ? ball('pinkball', '#FFC4CC', '#FF5C7A', '#C21F48') : ball('whiteball', '#FFFFFF', '#FBF6FF', '#CDBEE4'), 2) + E(x - r * .34, y - r * .4, r * .3, r * .2, '#FFFFFF');
    const cube = (x, y, k) => at(x, y, P('M-6 -3L0 -6L6 -3V4L0 7L-6 4Z', '#A77BC4', 1.8) + P('M-6 -3L0 -6L6 -3L0 0Z', '#F1E2FA') + L('M-6 -3L0 0L6 -3M0 0V7', OL, 1) + L('M-3 2v1M3 3v1', '#6E3D8E', 1.4), 0, k);
    s += cube(24, 36, 1) + cube(57, 45, 1) + cube(43, 30, .85);
    s += ballT(33, 34, 7, false) + ballT(51, 35, 7, true) + ballT(25, 46, 7.4, true) + ballT(41, 44, 8, false) + ballT(36, 53, 5.6, true) + ballT(52, 51, 5.6, false);
    s += L('M14 38Q18 30 28 27', '#F6ECFF', 2.4) + C(64, 39, 1.6, '#F6ECFF') + C(17, 48, 1.4, '#F6ECFF');
    return s + sparkle(61, 31, 3) + steam([[26, 21], [41, 17], [56, 21]]);
  },
  platter: () => {
    reseed(173);
    // 特大紅邊金線拼盤
    let s = E(40, 60, 38, 19, OL, 0, op(.18));
    s += P('M1 44C1 63 18 78 40 78S79 63 79 44Z', vert('punder', '#D81E3A', '#A3122F', '#6E0B20'), 2.6);
    s += E(40, 44, 39, 31, ball('prim', '#FF7A72', '#E5383B', '#B01830'), 2.6) + E(40, 44, 35.4, 27.6, 'none', 0, ' stroke="#FFD23F" stroke-width="2"');
    s += E(40, 44.5, 32, 24.6, diag('pwell', '#E6E4F2', '#FFFDF8', '#FFFFFF'), 1.8);
    s += L('M40 44L40 20M40 44L9 38M40 44L71 38M40 44L21 64M40 44L59 64', '#F2C24A', 2);
    // 後左：香腸
    s += coin(19, 33, -34, .78) + coin(26, 28, -24, .78) + coin(32, 35, -20, .8);
    // 後右：烏魚子與蘿蔔
    s += daikonSlice(49, 30, 16, .8) + roeSlice(54, 31, 16, .9) + daikonSlice(59, 33, 20, .75) + roeSlice(64, 37, 20, .8);
    // 左前：鮮蝦
    s += at(19, 47, prawn(2, false), -40, .6) + at(22, 56, prawn(2, false), -70, .6);
    // 右前：菜脯蛋
    for (const [x, y, a] of [[60, 47, -20], [62, 56, 40]]) s += at(x, y, P('M-10 3Q-5 -9 9 -5L4 7Z', ball('pegg', '#FFF08A', '#FFC52E', '#E08A12'), 1.8) + C(-1, 0, 1.2, '#58B947') + C(3, -2, 1.2, '#FFF6C4'), a);
    // 正前：涼拌菜絲
    s += shreds(40, 61, 9, 4, 11, ['#D9F79A', '#FFFFE4', '#A8E264', '#FF9F45'], 1.8, '#3E8E3C');
    // 中央番茄花
    s += [0, 72, 144, 216, 288].map(a => E(40 + Math.cos((a - 90) / 57.3) * 6, 45 + Math.sin((a - 90) / 57.3) * 4.6, 4.6, 3.8, ball('petal', '#FF9C8A', '#E5383B', '#A3122F'), 1.5)).join('') + C(40, 45, 3.6, ball('core', '#FFF6B8', '#FFD23F', '#E89B12'), 1.5);
    s += parsley(40, 22, .8) + L('M6 38Q12 22 30 16', '#FFB4AC', 2.4);
    return s + sparkle(12, 27, 4) + sparkle(67, 25, 3.5) + sparkle(49, 56, 3);
  },
};

export function food() {
  for (const [id, f] of Object.entries(ings)) save(`ing/${id}`, 64, 64, () => (reseed(11), f()));
  for (const [id, f] of Object.entries(dishes)) save(`dish/${id}`, 80, 80, f);
}
