// C 組共用零件（自 art-a.mjs 抄出，畫風一致；art-a 一匯入就會寫檔，所以不能直接 import）
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const OL = '#2A2350', W = '#FFF9F2', SKIN = '#FFD3AE';

// ───────── 基本工具 ─────────
let pre = '', defs = new Map();
const r1 = n => Math.round(n * 10) / 10;
function grad(name, stops, attr, tag) {
  const id = `${pre}-${name}`;
  if (!defs.has(id)) defs.set(id, `<${tag} id="${id}" ${attr}>${stops.map((c, i) =>
    `<stop offset="${r1(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</${tag}>`);
  return `url(#${id})`;
}
// 左上亮、右下暗的球面漸層
const ball = (n, l, m, d) => grad(n, [l, m, d], 'cx=".36" cy=".3" r=".78"', 'radialGradient');
const vert = (n, ...c) => grad(n, c, 'x1="0" y1="0" x2="0" y2="1"', 'linearGradient');
const diag = (n, ...c) => grad(n, c, 'x1="0" y1="0" x2="1" y2="1"', 'linearGradient');

const st = (sw, c = OL) => sw ? ` stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : '';
const P = (d, fill, sw = 0, extra = '') => `<path d="${d}" fill="${fill}"${st(sw)}${extra}/>`;
const L = (d, c = OL, sw = 2, extra = '') => `<path d="${d}" fill="none"${st(sw, c)}${extra}/>`;
const E = (cx, cy, rx, ry, fill, sw = 0, extra = '') =>
  `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}"${st(sw)}${extra}/>`;
const C = (cx, cy, r, fill, sw = 0, extra = '') => E(cx, cy, r, r, fill, sw, extra);
const G = (t, s) => `<g transform="${t}">${s}</g>`;
const op = o => ` opacity="${o}"`;

function save(path, w, h, fn) {
  pre = path.replace(/\//g, '-'); defs = new Map();
  const body = fn();
  const d = defs.size ? `<defs>${[...defs.values()].join('')}</defs>` : '';
  const file = join(ROOT, `${path}.svg`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${d}${body}</svg>\n`);
}

// ───────── 臉部零件 ─────────
const skinG = (n = 'skin', c = SKIN) => ball(n, '#FFEBD3', c, '#F2AC86');

function eye(x, y, rx = 5.6, ry = 7, lash = 0) {
  let s = E(x, y, rx, ry, vert('iris', '#1B1440', '#3A2350', '#A5603F'));
  s += E(x, y + ry * .5, rx * .62, ry * .3, '#E79B62', 0, op(.75));
  s += C(x - rx * .32, y - ry * .38, rx * .44, '#FFFFFF');
  s += C(x + rx * .38, y + ry * .34, rx * .22, '#FFFFFF');
  s += L(`M${r1(x - rx - .4)} ${r1(y - ry * .45)}Q${x} ${r1(y - ry - 2.2)} ${r1(x + rx + .4)} ${r1(y - ry * .45)}`, OL, 2.2);
  if (lash) s += L(`M${r1(x + lash * rx)} ${r1(y - ry * .5)}l${lash * 3.4} -2.6`, OL, 2);
  return s;
}
const happyEye = (x, y, w = 5.5) => L(`M${x - w} ${y + 1}Q${x} ${y - 7} ${x + w} ${y + 1}`, OL, 2.6);
const blush = (x, y, rx = 5.6, ry = 3.4) =>
  E(x, y, rx, ry, '#FF7F8E', 0, op(.55)) + L(`M${x - 2} ${y - 1}l-1.2 2.4M${x + 1.6} ${y - 1}l-1.2 2.4`, '#E8566E', .9, op(.7));
const openMouth = (x, y, w = 6, h = 7) =>
  P(`M${x - w} ${y}Q${x} ${y + 1.6} ${x + w} ${y}Q${x + w * .8} ${y + h} ${x} ${y + h}Q${x - w * .8} ${y + h} ${x - w} ${y}Z`, '#8E2440', 2) +
  E(x, y + h - 2.1, w * .52, h * .22, '#FF7C8A');
const smile = (x, y, w = 5) => L(`M${x - w} ${y}Q${x} ${y + w * 1.1} ${x + w} ${y}`, OL, 2.2);
const brow = (x, y, dx, dy, c, sw = 2.6) => L(`M${x - dx} ${y + dy}Q${x} ${y - 2.4} ${x + dx} ${y - dy}`, c, sw);

const shoe = (x, y, rx, c1, c2, dir = 0) =>
  E(x + dir * 2, y, rx, 5.4, ball('shoe', c1, c2, '#1E1A3C'), 3.2) + E(x - rx * .35 + dir * 2, y - 2, rx * .3, 1.5, '#FFFFFF', 0, op(.55));
// 藍白拖 + 腳
const slipper = (x, y, rx, dir = 0) =>
  E(x + dir * 2, y + 1.6, rx, 3.9, '#F8FBFF', 2.6) + L(`M${x + dir * 2 - rx + 2} ${y + 2.4}H${x + dir * 2 + rx - 2}`, '#2F6FDE', 2) +
  E(x + dir * 2, y - 2, rx - 2.2, 3.4, skinG(), 1.8) +
  L(`M${x + dir * 3 - rx * .55} ${y - 1}Q${x + dir * 3} ${y - 8} ${x + dir * 3 + rx * .55} ${y - 1}`, '#2F6FDE', 2.8);

let seed = 7;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const shadow = (cx, cy, rx, ry = 4) => E(cx, cy, rx, ry, OL, 0, op(.18));
const rot = (deg, x, y, s) => G(`rotate(${deg} ${x} ${y})`, s);
const at = (x, y, s, d = 0, k = 1) => G(`translate(${r1(x)} ${r1(y)}) rotate(${d}) scale(${k})`, s);

// 蝦子（原點置中，約 30×28），蜷成 C 形
function prawn(sw = 2.4, whisker = true) {
  const g = ball('prawn', '#FFD2B0', '#FF8456', '#D9422C');
  let s = '';
  if (whisker) s += L('M9 -8Q14 -19 2 -18M11 -5Q19 -12 16 -20', '#E5603F', 1.4);
  s += P('M-3 11L-14 8Q-13 14 -15 19Q-8 19 -4 16Q-2 19 3 19Q3 14 0 11Z', g, sw);
  s += P('M14 -3C12 -15 -8 -18 -14 -5C-18 5 -10 15 1 14L1 6C-4 7 -8 3 -6 -2C-3 -7 3 -5 4 1Q12 5 14 -3Z', g, sw);
  s += L('M5 -10Q1 -8 1 -4M-4 -12Q-5 -8 -4 -5M-12 -7Q-9 -5 -6 -3M-14 2Q-10 1 -6 1M-9 10Q-7 6 -4 5', '#C9382A', 1.3);
  s += L('M-10 -8Q-4 -14 5 -12', '#FFF0E4', 2, op(.85));
  s += L('M-9 18l2 -4M-3 17l-1 -4', '#B8321F', 1.1);
  s += C(9, -3.5, 2.6, OL) + C(8.2, -4.4, .9, '#FFFFFF');
  return s;
}
const leafG = () => ball('leaf', '#E4FFAE', '#8FD655', '#3F9440');
// 細絲堆
function shreds(cx, cy, rx, ry, n, cols, sw = 3.2, edge = OL) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28), k = Math.sqrt(rnd()), x = cx + Math.cos(a) * k * rx, y = cy + Math.sin(a) * k * ry;
    const t = rnd(-.7, .7), l = rnd(6, 10), dx = Math.cos(t) * l, dy = Math.sin(t) * l;
    const d = `M${r1(x - dx)} ${r1(y - dy)}q${r1(dx)} ${r1(dy - rnd(3, 7))} ${r1(dx * 2)} ${r1(dy * 2)}`;
    s += L(d, edge, sw + 2) + L(d, cols[i % cols.length], sw);
  }
  return s;
}
const shroomCap = () =>
  P('M-7 4Q-8 17 -1 17Q8 17 6 4Z', vert('stem', '#FFF6DF', '#D9BC8C'), 2.2) +
  P('M-18 3C-18 -20 18 -20 18 3Q10 10 0 9Q-12 10 -18 3Z', ball('cap', '#C68B5E', '#8A5236', '#4E2A24'), 2.4) +
  L('M-5 -9l5 4l5 -4M0 -5v7M-12 -2l5 2M12 -2l-5 2', '#F3D9B0', 2) + E(-9, -8, 4, 2, '#E8C09A', 0, op(.7));
const shroomSlice = () =>
  P('M-13 -2C-12 -15 12 -15 13 -2Q10 2 5 1L4 11Q0 13 -4 11L-5 1Q-10 2 -13 -2Z', vert('sslice', '#E7C79A', '#FFF1D6', '#EBD2A6'), 2.2) +
  L('M-12 -3C-11 -13 11 -13 12 -3', '#7A452E', 3.4) + L('M-6 -3v3M-2 -5v5M2 -5v5M6 -3v3M0 3v7', '#C9A170', 1.1);
function plate() {
  return E(40, 56, 34, 20, OL, 0, op(.18)) +
    P('M2 46C2 62 19 76 40 76S78 62 78 46Z', vert('under', '#E3E4F4', '#C4C6E0', '#9FA2C6'), 2.6) +
    E(40, 46, 38, 27, diag('rim', '#FFFFFF', '#F6F4FA', '#D5D6EC'), 2.6) +
    E(40, 46, 34, 23.4, 'none', 0, ' stroke="#2F6FDE" stroke-width="1.5"') +
    E(40, 47, 29, 19.6, diag('well', '#D9DAEE', '#F7F6FC', '#FFFFFF')) +
    L('M7 40Q14 24 34 21', '#FFFFFF', 3) + L('M70 58Q62 68 48 70', '#FFFFFF', 2);
}
const steam = (list) => list.map(([x, y]) => L(`M${x} ${y}q-5 -5 0 -9t0 -9`, '#FFFFFF', 3, op(.75))).join('');
const sparkle = (x, y, r = 4) => P(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, '#FFFFFF');
const scallion = (x, y, a = 0) => at(x, y, E(0, 0, 2.6, 1.7, '#58B947', 1) + E(0, 0, 1, .6, '#E4FFAE'), a);
const threads = (cx, cy, rx, ry, n) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = cx + rnd(-rx, rx), y = cy + rnd(-ry, ry);
    const d = `M${r1(x)} ${r1(y)}q${r1(rnd(-5, 5))} ${r1(rnd(-6, 1))} ${r1(rnd(-7, 7))} ${r1(rnd(-4, 4))}`;
    s += L(d, '#2E7A3A', 2.6) + L(d, i % 3 ? '#B8EE6E' : '#F4FFE0', 1.3);
  }
  return s;
};
export const reseed = n => { seed = n; };
export { ROOT, OL, W, SKIN, r1, grad, ball, vert, diag, st, P, L, E, C, G, op, save, skinG, eye, happyEye, blush, openMouth, smile, brow, shoe, rnd, shadow, rot, at, prawn, leafG, shreds, shroomCap, shroomSlice, plate, steam, sparkle, scallion, threads };
