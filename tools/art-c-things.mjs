// C 組：炭烤架、奔跑的小孩、鞭炮特效
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf, spark, flame } from './art-b-lib.mjs';
import { ROOT, OL, W, SKIN, ball, vert, diag, P, L, E, C, G, op, save, skinG, eye, happyEye, blush, shoe, shadow, at, sparkle, reseed, rnd } from './art-c-lib.mjs';

// 寫出用 art-b-lib 畫的檔案（id 裡的 @ 換成前綴）
export function write(key, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
    .replace(/(?<!^<svg[^>]*) stroke-line(join|cap)="round"/g, '')
    .replaceAll('@', key.replace('/', '-') + '-');
  writeFileSync(join(ROOT, key + '.svg'), svg);
}

// ═════════ 炭烤架 ═════════（框架同 art-b-tiles 的 tile()）
function grill() {
  reseed(211);
  const defs = `<clipPath id="@c"><rect x="0" y="4" width="80" height="106" rx="6"/></clipPath>`
    + lin('t', ['#F1F7FC', '#C9D6E2', '#B4C4D4'], .5, 1) + lin('f', ['#6E5A66', '#3B2E40'])
    + rad('h', [['#FF8A1F'], ['#C9341C'], ['#4A1218']], .5, .5, .65);
  // 鐵槽與炭火
  let top = rect(4, 9, 72, 61, '#4A4256', { rx: 7, ...ol(3) }) + line('M9 12.5H70', '#9A92AC', 1.8) + rect(10, 15, 60, 49, g('h'), { rx: 4, ...ol(2.5) });
  const coal = (x, y, r, hot) => {
    const pts = Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + rnd(-.25, .25), k = r * rnd(.85, 1.12); return `${Math.round((x + Math.cos(a) * k) * 10) / 10} ${Math.round((y + Math.sin(a) * k * .85) * 10) / 10}`; });
    return path(`M${pts.join('L')}Z`, hot ? '#FF6A1F' : '#2B1B24', { stroke: hot ? '#8E1A14' : '#E8481C', stroke_width: 1.6 })
      + (hot ? circ(x, y, r * .45, '#FFD23F') : line(`M${x - r * .5} ${y - r * .3}l${r * .6} ${-r * .2}`, '#8A6A74', 1.6));
  };
  [[17, 22, 0], [31, 21, 1], [45, 23, 0], [60, 21, 0], [23, 33, 0], [39, 34, 1], [53, 33, 0], [64, 35, 1], [16, 45, 1], [30, 45, 0], [46, 46, 0], [60, 47, 0], [22, 57, 0], [37, 56, 0], [52, 58, 1], [65, 57, 0]]
    .forEach(([x, y, h]) => { top += coal(x, y, 7, h); });
  // 鐵網：方格
  const mesh = [22, 34, 46, 58].map(x => `M${x} 13V66`).join('') + [29, 40, 51].map(y => `M9 ${y}H71`).join('');
  top += line(mesh, O, 3.6) + line(mesh, '#AEB5C8', 1.6) + line('M12 18H68M12 61H68', O, 5) + line('M12 18H68M12 61H68', '#E4EDF5', 2);
  // 把手
  for (const x of [1.5, 70.5]) top += rect(x, 28, 8, 22, '#C98647', { rx: 3.5, ...ol(2.2) }) + line(`M${x + 2.8} 32V45`, '#F6D3A0', 1.6);
  // 熱氣火星
  top += spark(25, 29, 4.5, '#FFF0A8') + spark(56, 50, 3.5, '#FFF0A8') + circ(35, 40, 1.4, '#FFF0A8');
  // 正面：炭火爐門
  const front = rect(9, 84, 62, 21, '#1C1220', { rx: 6, ...ol(2.2) })
    + [17, 28, 40, 52, 63].map((x, k) => circ(x, 103, 5 + (k % 2), '#E8481C') + circ(x, 103, 2.6, '#FFD23F')).join('')
    + flame(29, 103, .18, false) + flame(52, 103, .16, false)
    + [20, 30, 40, 50, 60].map(x => line(`M${x} 85V104`, O, 4) + line(`M${x} 85V104`, '#8F94A8', 1.6)).join('');
  const body = `<defs>${defs}</defs>` + grp(
    rect(0, 4, 80, 72, g('t')) + rect(0, 74, 80, 36, g('f'))
    + rect(3, 7, 74, 3, '#FFFFFF', { opacity: .55, rx: 1.5 }) + rect(3, 9, 3, 56, '#FFFFFF', { opacity: .3, rx: 1.5 })
    + rect(74, 9, 6, 62, O, { opacity: .12 })
    + top
    + rect(0, 70, 80, 7, '#FFB066') + rect(0, 70, 80, 2, '#FFFFFF', { opacity: .7 })
    + rect(0, 77, 80, 5, O, { opacity: .32 })
    + front + rect(0, 103, 80, 7, O, { opacity: .2 }), { 'clip-path': 'url(#@c)' })
    + line('M2 77.5H78', O, 2)
    + rect(1, 4, 78, 105, 'none', { rx: 6, ...ol(3) });
  write('tile/grill', 80, 112, body);
}

// ═════════ 奔跑的小孩 72×96 ═════════（面向右，腳底 y 91、中線 x 36）
// 腿：深色粗線疊膚色，鞋子在末端
const leg = (d, fill) => L(d, OL, 11) + L(d, fill, 6);
const bareArm = (d, hx, hy, sleeve, sd) => L(d, OL, 10) + L(d, SKIN, 5.4) + L(sd, OL, 12) + L(sd, sleeve, 7.4) + C(hx, hy, 4.2, skinG(), 2.4);
const grin = (x, y, w, h) =>
  P(`M${x - w} ${y}Q${x} ${y + 2.4} ${x + w} ${y - 1.6}Q${x + w * .8} ${y + h} ${x + .5} ${y + h}Q${x - w * .8} ${y + h * .9} ${x - w} ${y}Z`, '#8E2440', 2.2) +
  P(`M${x - w * .72} ${y + 1.2}Q${x} ${y + 3} ${x + w * .74} ${y - .4}L${x + w * .64} ${y + 1.8}Q${x} ${y + 4.6} ${x - w * .62} ${y + 3}Z`, '#FFFFFF') +
  E(x + .5, y + h - 2.2, w * .48, h * .2, '#FF7C8A');
const face = () => P('M40 12C56 12 64 24 63 37C64 51 53 59 39 59C24 59 15 49 15 36C15 22 25 12 40 12Z', skinG(), 3.4);
const speed = () => L('M3 55h8M1 66h11M5 77h7', '#FFFFFF', 2.4, op(.85));

function childA() {
  let s = shadow(36, 91, 22, 3.6) + speed();
  // 後腿（往後踢起）、後手
  s += leg('M31 74Q25 84 15 80', '#EDB48E') + E(13.5, 78.5, 5, 7, ball('shoe', '#FF9C8A', '#E5383B', '#8E0E28'), 2.8, ' transform="rotate(40 13.5 78.5)"');
  s += bareArm('M29 62Q18 62 14 52', 13.5, 51, '#F0B030', 'M29 62L23 61.5');
  // 前腿
  s += leg('M42 74Q52 76 50 85', SKIN) + shoe(51, 86.4, 8, '#FF9C8A', '#E5383B', 1);
  // 短褲、上衣
  s += P('M25 68H48L52 78L43 81L37 74L31 81L23 76Z', ball('pants', '#7FA8E8', '#3E63B8', '#25397A'), 2.8);
  s += P('M29 55Q38 51 47 56Q51 64 49 72Q37 76 24 72Q23 62 29 55Z', ball('shirt', '#FFF2A0', '#FFCB2F', '#E09012'), 3.2);
  s += L('M26 63Q37 67 49 63M25 69Q37 73 49 69', '#E5383B', 2.6);
  s += bareArm('M43 61Q54 70 62 62', 63.5, 61, '#FFCB2F', 'M43 61L48 64.5');
  // 頭
  const hair = ball('hair', '#6E5670', '#3B2A42', '#22182E');
  s += face();
  s += P('M16 40C8 22 20 8 34 9L32 2L41 8L46 1L49 9L58 6L56 13C64 18 67 27 63 34L58 25L54 29L49 20Q42 28 31 25L33 21Q26 28 22 28L24 38Q20 36 16 40Z', hair, 3);
  s += L('M24 17q8 -6 16 -4', '#A08CB0', 2);
  s += E(20, 40, 4.6, 5.6, skinG(), 2.8) + L('M19 38q3 1 1 4', '#D98A6C', 1.4);
  s += happyEye(38, 37, 5.4) + happyEye(55, 36, 4.8) + L('M32 29q5 -3 10 -1M52 27q5 -1 8 2', OL, 2.2) + blush(31, 46, 5, 3.2) + blush(60, 44, 3.4, 2.8);
  s += E(49.5, 42, 2.4, 1.7, '#F4A889') + grin(47, 46, 8, 10);
  s += P('M48.4 47.6h3.4v3h-3.4z', '#8E2440');
  // 手上的仙女棒
  s += L('M64 60L68 50', OL, 2.6) + sparkle(68, 47, 5) + C(68, 47, 1.6, '#FFD23F') + C(63, 43, 1, '#FFD23F') + C(70, 55, 1, '#FF8A1F');
  return s;
}

function childB() {
  let s = shadow(36, 91, 22, 3.6) + speed();
  const hair = ball('hair', '#8E5E58', '#53323A', '#31202C');
  const tail = (d) => P(d, hair, 3);
  // 雙馬尾往後飛
  s += tail('M24 20C14 8 2 14 5 24C-1 30 4 38 11 34C12 40 20 38 20 32C26 32 28 26 24 20Z');
  s += leg('M31 75Q24 85 15 81', '#EDB48E') + E(13.5, 79.5, 5, 7, ball('shoe', '#FFB4D0', '#F0508A', '#A81E58'), 2.8, ' transform="rotate(40 13.5 79.5)"');
  s += bareArm('M30 61Q20 60 16 50', 15.5, 49, '#F0508A', 'M30 61L24 60');
  s += leg('M42 76Q51 78 50 85', SKIN) + shoe(51, 86.4, 8, '#FFB4D0', '#F0508A', 1);
  // 洋裝
  s += P('M30 55Q38 51 46 55Q49 62 54 78Q46 84 38 79Q30 85 20 76Q26 64 30 55Z', ball('dress', '#FF9C9C', '#E5383B', '#A3122F'), 3.2);
  s += [[28, 72], [38, 75], [47, 73], [34, 65], [44, 64]].map(([x, y]) => C(x, y, 1.6, W)).join('');
  s += P('M32 55Q36 62 38 56Q41 62 45 55Z', W, 1.8);
  s += bareArm('M43 60Q54 68 62 58', 63.5, 56.5, '#E5383B', 'M43 60L48 63.5');
  // 頭
  s += face();
  s += P('M15 40C10 20 22 8 40 9C56 8 68 20 64 36Q58 30 57 24Q48 30 34 24Q28 30 26 28Q24 36 22 44Q17 44 15 40Z', hair, 3);
  s += L('M25 17q9 -7 20 -4', '#B98A84', 2.2);
  // 前側那條馬尾（在耳後、往後甩）
  s += tail('M21 36C10 32 3 40 8 46C4 53 11 58 17 53C20 58 27 53 24 47C29 44 28 38 21 36Z');
  for (const [x, y] of [[23, 23], [22, 39]]) s += C(x, y, 4, '#FFD23F', 2) + C(x - 1.2, y - 1.2, 1.2, '#FFF6C4');
  s += eye(39, 36, 4.8, 6.2, -1) + eye(55, 35, 4.2, 5.8, 1) + blush(32, 46, 5, 3.2) + blush(60, 44, 3.2, 2.8);
  s += E(50, 42.5, 2.2, 1.5, '#F4A889') + grin(47, 46.5, 7.4, 9.6);
  // 棒棒糖
  s += L('M63 56L66 44', OL, 4) + L('M63 56L66 44', W, 1.8) + C(66.5, 40, 6, ball('candy', '#FFF6C4', '#FF9C2E', '#E5383B'), 2.2) + L('M63 40q2 -4 5 -2q2 3 -1 4q-2 0 -1 -2', W, 1.3);
  return s;
}

// ═════════ 特效 ═════════
function cracker() {
  let s = '';
  const red = ball('paper', '#FF8A7A', '#E5383B', '#8E0E24');
  const one = (x, y, a) => at(x, y,
    P('M-4.6 -10H4.6V10Q0 13 -4.6 10Z', red, 2.2) + P('M-4.6 -7H4.6V-4H-4.6ZM-4.6 5H4.6V8H-4.6Z', '#FFD23F') +
    E(0, -10, 4.6, 2.2, '#FFD23F', 1.6) + L('M-2.4 -2V2', '#FFC0B4', 1.8), a);
  // 中央引線，鞭炮左右交錯
  s += L('M16 60Q30 44 34 28Q38 18 46 14', OL, 5) + L('M16 60Q30 44 34 28Q38 18 46 14', '#F6D9A0', 2.4);
  for (const [x, y, a] of [[12, 49, 52], [28, 55, -38], [19, 37, 58], [38, 43, -50], [24, 24, 66], [45, 30, -62]]) s += one(x, y, a);
  // 引信火花
  const star = (r1, r2) => 'M' + Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, k = i % 2 ? r2 : r1 * (i % 4 ? .75 : 1); return `${(49 + Math.cos(a) * k).toFixed(1)} ${(13 + Math.sin(a) * k).toFixed(1)}`; }).join('L') + 'Z';
  s += P(star(13, 5.4), '#FF8A1F', 2) + P(star(8.4, 3.6), '#FFD23F') + C(49, 13, 2.8, '#FFF9F2');
  s += C(59, 28, 1.8, '#FFD23F', 1) + C(35, 7, 1.5, '#FFD23F', 1) + C(60, 5, 1.2, '#FF8A1F', .8);
  return s;
}

function boom() {
  const burst = (n, R, r, rot, fill, sw) => {
    const d = 'M' + Array.from({ length: n * 2 }, (_, i) => {
      const a = rot + i * Math.PI / n, k = i % 2 ? r : R * (i % 4 ? .82 : 1);
      return `${(48 + Math.cos(a) * k).toFixed(1)} ${(48 + Math.sin(a) * k).toFixed(1)}`;
    }).join('L') + 'Z';
    return P(d, fill, sw);
  };
  let s = C(48, 48, 46, ball('halo', '#FFF6C4', '#FFD23F', '#FF8A1F'), 0, op(.3));
  s += burst(12, 45, 25, .1, ball('outer', '#FF7A62', '#E5383B', '#A3122F'), 3);
  s += burst(11, 33, 18, .35, ball('mid', '#FFD23F', '#FF9A1F', '#F06A14'), 2);
  s += burst(9, 22, 11, -.1, ball('core', '#FFFFFF', '#FFF08A', '#FFC021'), 0);
  // 紅紙碎片
  for (const [x, y, a, c] of [[14, 16, 30, '#E5383B'], [82, 20, -40, '#FFD23F'], [88, 58, 15, '#E5383B'], [72, 84, 55, '#FF6468'], [22, 82, -25, '#E5383B'], [7, 52, 70, '#FFD23F'], [48, 7, -10, '#FF6468'], [60, 16, 45, '#E5383B'], [35, 88, 20, '#FFD23F']])
    s += at(x, y, P('M-5 -2.6L4 -3.6L5 2.4L-4 3.4Z', c, 1.6), a);
  for (const [x, y, r] of [[27, 12, 2.4], [90, 39, 2], [54, 90, 2.2], [10, 69, 1.8], [78, 72, 1.6]]) s += C(x, y, r, '#FFD23F', 1.2);
  return s + sparkle(33, 36, 7) + sparkle(64, 61, 5) + sparkle(70, 30, 4);
}

export function things() {
  grill();
  save('npc/child-a', 72, 96, childA);
  save('npc/child-b', 72, 96, childB);
  save('fx/cracker', 64, 64, cracker);
  save('fx/boom', 96, 96, boom);
}
