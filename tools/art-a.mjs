// A 組美術產生器：角色、食材、菜色、盤子道具、NPC、客人。用法：node tools/art-a.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

// ───────── 身體零件 ─────────
// 廚師帽：cx 帽中心、top 帽頂、base 帽圈上緣
function toque(cx, top, base, w, tilt = 0) {
  const fill = ball('hat', '#FFFFFF', '#F6F1F4', '#C3C4DE');
  const h = base - top;
  let s = P(`M${cx - w * .72} ${base}C${cx - w * 1.2} ${base - h * .1} ${cx - w * 1.25} ${top + h * .25} ${cx - w * .62} ${top + h * .28}C${cx - w * .55} ${top - h * .06} ${cx + w * .45} ${top - h * .1} ${cx + w * .6} ${top + h * .24}C${cx + w * 1.3} ${top + h * .14} ${cx + w * 1.22} ${base - h * .08} ${cx + w * .72} ${base}Z`, fill, 3.4);
  s += L(`M${cx - w * .4} ${base - 3}Q${cx - w * .55} ${top + h * .55} ${cx - w * .62} ${top + h * .3}M${cx + w * .4} ${base - 3}Q${cx + w * .5} ${top + h * .55} ${cx + w * .6} ${top + h * .28}M${cx} ${base - 3}V${base - h * .35}`, '#B4B2D2', 1.8);
  s += E(cx - w * .5, top + h * .4, w * .2, h * .1, '#FFFFFF');
  s += P(`M${cx - w * .76} ${base - 1}Q${cx} ${base - 5} ${cx + w * .76} ${base - 1}L${cx + w * .74} ${base + 8}Q${cx} ${base + 4} ${cx - w * .74} ${base + 8}Z`, vert('band', '#FFFFFF', '#D9D8EC'), 3);
  return tilt ? G(`rotate(${tilt} ${cx} ${base + 4})`, s) : s;
}
const shoe = (x, y, rx, c1, c2, dir = 0) =>
  E(x + dir * 2, y, rx, 5.4, ball('shoe', c1, c2, '#1E1A3C'), 3.2) + E(x - rx * .35 + dir * 2, y - 2, rx * .3, 1.5, '#FFFFFF', 0, op(.55));
// 藍白拖 + 腳
const slipper = (x, y, rx, dir = 0) =>
  E(x + dir * 2, y + 1.6, rx, 3.9, '#F8FBFF', 2.6) + L(`M${x + dir * 2 - rx + 2} ${y + 2.4}H${x + dir * 2 + rx - 2}`, '#2F6FDE', 2) +
  E(x + dir * 2, y - 2, rx - 2.2, 3.4, skinG(), 1.8) +
  L(`M${x + dir * 3 - rx * .55} ${y - 1}Q${x + dir * 3} ${y - 8} ${x + dir * 3 + rx * .55} ${y - 1}`, '#2F6FDE', 2.8);

// 手臂：從肩膀垂下。sleeve 上臂顏色、cover 袖套（選用）
function arm(sx, sy, hx, hy, w, sleeve, cover) {
  const mx = (sx + hx) / 2 + (hx - sx) * .35, my = (sy + hy) / 2;
  const d = `M${sx} ${sy}Q${r1(mx)} ${r1(my)} ${hx} ${hy}`;
  let s = L(d, OL, w + 5) + L(d, sleeve === 'skin' ? SKIN : sleeve, w);
  if (cover) {
    const d2 = `M${r1(mx - (mx - hx) * .15)} ${r1(my + 1)}Q${r1((mx + hx) / 2)} ${r1((my + hy) / 2 + 2)} ${hx} ${hy - 1}`;
    s += L(d2, OL, w + 4) + L(d2, cover, w + .6) + flowers([[hx - (hx - mx) * .45, hy - 7, 1.7], [hx - (hx - mx) * .1 + 1, hy - 2.5, 1.4]]);
  }
  s += C(hx, hy + 2.5, w * .56, skinG(), 2.6);
  return s;
}
const flowers = list => list.map(([x, y, r]) =>
  [0, 72, 144, 216, 288].map(a => C(x + Math.cos(a / 57.3) * r, y + Math.sin(a / 57.3) * r, r * .72, W)).join('') + C(x, y, r * .6, '#FFD23F')).join('');

// ───────── 六位廚師 ─────────
const chefs = {
  boss: {
    bw: 29, belly: 1, shirt: ['#FFFFFF', '#EFEAF2', '#BFBEDA'], sleeve: '#F1EDF5',
    apron: ['#FF6468', '#E5383B', '#A3122F'], pants: '#4B5478', shoe: ['#8A8FB5', '#3E3A66'],
    hair: '#3B2A3E',
  },
  auntie: {
    bw: 24, shirt: ['#B9E3D6', '#7CC5B4', '#4A8F8C'], sleeve: '#8ACDBC', cover: '#7A5BC4',
    apron: ['#FFB3CC', '#FF7FA8', '#D84A7C'], pants: '#6C5A86', shoe: ['#FF8D93', '#C2334F'],
    hair: '#4A2E3C',
  },
  apprentice: {
    bw: 20.5, shirt: ['#FFFFFF', '#F2F0F6', '#C6C5DF'], sleeve: 'skin', short: '#F2F0F6',
    apron: ['#6FA8FF', '#2F6FDE', '#1D479E'], pants: '#3D4570', shoe: ['#FF9D52', '#D9531E'],
    hair: '#2F2240',
  },
  sister: {
    bw: 19.5, shirt: ['#FFD9CF', '#FF9C8F', '#D9606B'], sleeve: '#FF9C8F',
    apron: ['#FFEB8A', '#FFCB2F', '#D9901B'], pants: '#46658F', shoe: ['#FFFFFF', '#C9D6E2'],
    hair: '#5B2F32',
  },
  grandpa: {
    bw: 22, shirt: ['#FFFFFF', '#F4F2EA', '#C9C6C4'], sleeve: 'skin', tank: 1,
    pants: '#6D7690', hair: '#F4F2FA', slipper: 1,
  },
  kid: {
    bw: 17, shirt: ['#A8D8FF', '#62AEEF', '#3679C4'], sleeve: '#72B8F0',
    apron: ['#FFBE5C', '#FF8A1F', '#CC5A0E'], pants: '#54609A', shoe: ['#FF7378', '#C91F3A'],
    hair: '#53323A', small: 1,
  },
};

function body(id, c, view) {
  const side = view === 'side', back = view === 'back';
  const top = c.small ? 76 : 69, hem = c.small ? 110 : 108;
  const w = side ? c.bw * (c.belly ? .82 : .76) : c.bw;
  const shirt = ball('shirt', ...c.shirt);
  let s = '';
  // 腿腳
  const legX = side ? [-4, 7] : [-w * .42, w * .42];
  legX.forEach((dx, i) => {
    const x = r1(48 + dx);
    s += P(`M${x - 6} ${hem - 8}H${x + 6}L${x + 5} 117H${x - 5}Z`, c.pants, 3);
    s += c.slipper ? slipper(x, 117, side ? 9 : 8.4, side ? 1 : 0)
      : shoe(x, 116.6, side ? 9 : c.small ? 7.6 : 8.6, c.shoe[0], c.shoe[1], side ? 1 : (i ? .5 : -.5));
  });
  // 後手（側面）
  if (side) s += arm(42, top + 9, 36, top + 26, c.small ? 8 : 9.5, c.sleeve === 'skin' ? '#EDB48E' : c.sleeve);
  // 軀幹
  const bulge = c.belly ? (side ? 8 : 6) : 1;
  const torso = side
    ? `M${48 - w + 3} ${top + 3}Q48 ${top - 5} ${48 + w - 4} ${top + 3}C${48 + w + bulge} ${top + 14} ${48 + w + bulge + 1} ${hem - 4} ${48 + w - 4} ${hem}Q48 ${hem + 4} ${48 - w + 1} ${hem}Q${48 - w - 3} ${top + 20} ${48 - w + 3} ${top + 3}Z`
    : `M${48 - w * .72} ${top + 2}Q48 ${top - 5} ${48 + w * .72} ${top + 2}C${48 + w + bulge} ${top + 16} ${48 + w + bulge} ${hem - 8} ${48 + w - 4} ${hem}Q48 ${hem + 5} ${48 - w + 4} ${hem}C${48 - w - bulge} ${hem - 8} ${48 - w - bulge} ${top + 16} ${48 - w * .72} ${top + 2}Z`;
  s += P(torso, shirt, 3.6);
  if (c.tank) { // 汗衫：露肩、羅紋
    if (!side) {
      const sk = skinG();
      s += P(`M${48 - w * .72} ${top + 2}Q${48 - w * .5} ${top + 12} ${48 - w * .9} ${top + 16}Q${48 - w * .98} ${top + 8} ${48 - w * .72} ${top + 2}Z`, sk, 1.8);
      s += P(`M${48 + w * .72} ${top + 2}Q${48 + w * .5} ${top + 12} ${48 + w * .9} ${top + 16}Q${48 + w * .98} ${top + 8} ${48 + w * .72} ${top + 2}Z`, sk, 1.8);
      s += P(back ? `M39 ${top - 1}Q48 ${top + 7} 57 ${top - 1}Z` : `M39 ${top - 1}Q48 ${top + 13} 57 ${top - 1}Z`, sk, 2);
    }
    for (let x = -12; x <= 12; x += 6) s += L(`M${48 + x * (side ? .7 : 1)} ${top + 19}V${hem - 4}`, '#D3D0D6', 1.3);
    s += L(`M${48 - w + 3} ${hem - 4}Q48 ${hem + 1} ${48 + w - 3} ${hem - 4}`, '#7A5034', 3.4);
  }
  // 圍裙
  if (c.apron) {
    const ap = ball('apron', ...c.apron), wy = top + 18, lo = hem + (c.small ? 1 : 2);
    if (back) {
      s += L(`M${48 - w * .5} ${top + 1}L${48 + w * .55} ${wy}M${48 + w * .5} ${top + 1}L${48 - w * .55} ${wy}`, OL, 7);
      s += L(`M${48 - w * .5} ${top + 1}L${48 + w * .55} ${wy}M${48 + w * .5} ${top + 1}L${48 - w * .55} ${wy}`, c.apron[1], 3.6);
      s += P(`M${48 - w - bulge * .5 + 1} ${wy}Q48 ${wy + 5} ${48 + w + bulge * .5 - 1} ${wy}L${48 + w + bulge * .5 - 1} ${wy + 6}Q48 ${wy + 11} ${48 - w - bulge * .5 + 1} ${wy + 6}Z`, ap, 2.2);
      s += P(`M46 ${wy + 6}L39 ${wy + 18}L45 ${wy + 17}L49 ${wy + 8}ZM50 ${wy + 6}L57 ${wy + 18}L51 ${wy + 17}L47 ${wy + 8}Z`, ap, 2);
      s += P(`M48 ${wy + 6}C38 ${wy - 3} 34 ${wy + 12} 48 ${wy + 8}C62 ${wy + 12} 58 ${wy - 3} 48 ${wy + 6}Z`, ap, 2.2) + C(48, wy + 7, 3, ap, 2);
    } else if (side) {
      s += L(`M45 ${top + 1}Q${48 + w - 4} ${top + 8} ${48 + w} ${wy - 2}`, c.apron[1], 3.6);
      s += P(`M${48 + 1} ${wy - 4}Q${48 + w} ${wy - 6} ${48 + w + bulge * .6} ${wy}Q${48 + w + bulge + 3} ${lo - 8} ${48 + w - 1} ${lo}Q${48 + 6} ${lo + 2} ${46} ${lo - 1}Q${43} ${wy + 6} ${49} ${wy - 4}Z`, ap, 2.4);
      s += L(`M46 ${wy + 4}Q36 ${wy + 6} ${48 - w} ${wy + 3}`, c.apron[2], 4);
      s += L(`M${52} ${wy + 9}h${w * .6}`, c.apron[2], 1.8);
    } else {
      const a = c.belly ? 20 : w * .7;
      s += L(`M${48 - a * .55} ${wy - 9}L${48 - w * .55} ${top + 1}M${48 + a * .55} ${wy - 9}L${48 + w * .55} ${top + 1}`, c.apron[1], 3.6);
      s += L(`M${48 - w - bulge * .5 + 2} ${wy + 1}Q48 ${wy + 6} ${48 + w + bulge * .5 - 2} ${wy + 1}`, c.apron[2], 4);
      s += P(`M${48 - a * .62} ${wy - 10}Q48 ${wy - 7} ${48 + a * .62} ${wy - 10}L${48 + a * .7} ${wy}L${48 + a} ${wy + 2}Q${48 + a + 3} ${lo - 7} ${48 + a - 1} ${lo}Q48 ${lo + 5} ${48 - a + 1} ${lo}Q${48 - a - 3} ${lo - 7} ${48 - a} ${wy + 2}L${48 - a * .7} ${wy}Z`, ap, 2.4);
      s += P(`M${48 - a * .52} ${wy + 6}H${48 + a * .52}Q${48 + a * .5} ${wy + 16} 48 ${wy + 16}Q${48 - a * .5} ${wy + 16} ${48 - a * .52} ${wy + 6}Z`, 'none', 1.8);
      s += L(`M${48 - a * .66} ${wy + 1}Q${48 - a * .85} ${wy + 8} ${48 - a * .8} ${lo - 6}`, '#FFFFFF', 2, op(.4));
      if (id === 'auntie') s += flowers([[37, 103, 2], [59, 101, 1.7], [48, 82, 1.6]]);
      if (id === 'boss') s += L(`M55 ${wy + 6}q2 -9 7 -8M55 ${wy + 6}l5 -6`, '#FFD23F', 2.4);
      if (id === 'apprentice') s += P(`M48 ${wy + 2}q6 5 3 9q-3 3 -6 0q-2 -3 1 -5q0 2 2 2q-2 -3 0 -6z`, '#FFD23F', 1.2);
      if (id === 'sister') s += C(48, wy + 11, 3.2, '#58B947', 1.4) + L(`M48 ${wy + 8}q1 -4 4 -4`, '#3D8A34', 1.6);
      if (id === 'kid') s += P(`M43 ${wy + 11}q5 -7 11 0q-5 6 -11 0l-3 3v-6z`, '#FFF9F2', 1.2) + C(51, wy + 10, .9, OL);
    }
  }
  // 領口 / 領巾
  if (id === 'boss' && !back) s += side
    ? P(`M50 ${top - 1}L64 ${top + 1}L59 ${top + 11}Z`, '#E5383B', 2.2)
    : P(`M37 ${top - 1}Q48 ${top + 4} 59 ${top - 1}L49.5 ${top + 9}Z`, '#E5383B', 2.2);
  if (id === 'apprentice' && !back) s += L(side ? `M44 ${top}q10 6 17 2` : `M39 ${top - 1}q9 8 18 0`, '#2F6FDE', 2.6);
  // 前手
  const aw = c.small ? 8 : c.belly ? 11 : 9.5;
  const sl = c.sleeve, hy = c.small ? 98 : 96;
  if (side) {
    s += arm(46, top + 9, 49, hy + 1, aw, sl, c.cover);
    if (c.short) s += L(`M46 ${top + 8}q1 4 1.5 8`, OL, aw + 5) + L(`M46 ${top + 8}q1 4 1.5 8`, c.short, aw + .5);
  } else for (const k of [-1, 1]) {
    const sx = 48 + k * (w * .8), hx = 48 + k * (w + (c.belly ? 7 : 5.5));
    s += arm(r1(sx), top + 9, r1(hx), hy, aw, sl, c.cover);
    if (c.short) { const d = `M${r1(sx)} ${top + 8}Q${r1(sx + k * 5)} ${top + 10} ${r1(sx + k * 6)} ${top + 14}`; s += L(d, OL, aw + 5) + L(d, c.short, aw + .5); }
  }
  return s;
}

const headShape = (d, fill = skinG()) => P(d, fill, 3.6);
const ear = (x, y) => E(x, y, 5, 6.4, skinG(), 3) + L(`M${x - 1} ${y - 2}q3 1 1 4`, '#D98A6C', 1.5);
const nose = (x, y, rx = 3, ry = 2) => E(x, y, rx, ry, '#F4A889');
const sideNose = (x, y, r = 3.6) => {
  const d = `M${x - 2.6} ${y - r}Q${x + r * .7} ${y - r * .8} ${x + r * .55} ${y}Q${x + r * .3} ${y + r * .7} ${x - 1.6} ${y + r * .6}`;
  return P(d, '#FFC9A6') + L(d, OL, 2.4) + C(x - .2, y - r * .35, 1, '#FFEBD3');
};

const heads = {
  boss(view) {
    const hairG = ball('hair', '#6E5568', '#3B2A3E', '#241A30');
    const face = 'M48 23C68 23 77 33 77 47C80 62 69 73 48 73C27 73 16 62 19 47C19 33 28 23 48 23Z';
    let s = '';
    if (view === 'front') {
      s += ear(19, 49) + ear(77, 49) + headShape(face);
      s += P('M20 46Q19 30 31 28Q27 36 26 50Q22 50 20 46ZM76 46Q77 30 65 28Q69 36 70 50Q74 50 76 46Z', hairG, 2);
      s += brow(35, 39, 7, 1, '#3B2A3E', 4) + brow(61, 39, 7, -1, '#3B2A3E', 4);
      s += eye(35.5, 47, 4.8, 5.6) + eye(60.5, 47, 4.8, 5.6) + blush(28, 55) + blush(68, 55);
      s += openMouth(48, 62, 7, 7.5);
      s += P('M48 57C43 52 37 57 31 56C32 65 43 66 48 61C53 66 64 65 65 56C59 57 53 52 48 57Z', hairG, 2);
      s += E(48, 54.5, 5, 3.8, '#F7AE8E', 1.8) + E(46.4, 53, 1.6, 1.1, '#FFE3D0');
      s += E(37, 32, 6, 3, '#FFF4E6', 0, op(.7));
    } else if (view === 'back') {
      s += ear(19, 49) + ear(77, 49) + headShape(face);
      s += P('M20 43Q22 31 34 28H62Q74 31 76 43Q80 62 66 66Q48 71 30 66Q16 62 20 43Z', hairG, 2.6);
      s += L('M32 40q-4 9 -3 18M46 38q-2 12 0 24M64 40q4 9 3 18', '#7E667C', 1.8);
      s += L('M31 71q17 5 34 0', '#E3987A', 2);
    } else {
      s += headShape('M46 23C66 23 74 33 74 46C76 62 68 73 49 73C30 73 20 62 21 47C21 32 29 23 46 23Z');
      s += P('M46 28Q24 28 22 47Q20 62 34 66Q40 62 40 54Q46 52 45 42Q52 36 46 28Z', hairG, 2);
      s += ear(40, 50);
      s += brow(63, 38.5, 6.5, -1, '#3B2A3E', 4) + eye(63, 47.5, 4.4, 5.6) + blush(60, 57, 6);
      s += openMouth(67, 63, 4.6, 6.5) + sideNose(73, 53, 4.6);
      s += P('M74 58C68 54 62 59 54 57C56 66 68 67 72 62C76 64 79 61 74 58Z', hairG, 2);
    }
    return s + toque(48, 5.5, 28, 19.5);
  },
  auntie(view) {
    const hairG = ball('hair', '#7D5563', '#4A2E3C', '#2E1B2A');
    const curl = (x, y, r) => C(x, y, r, hairG, 2.6) + L(`M${x - r * .45} ${y + r * .1}q${r * .1} ${-r * .6} ${r * .6} ${-r * .45}`, '#A97F8B', 1.6);
    const straw = diag('straw', '#FFF0B0', '#F0C562', '#C68A34');
    const hat = () => {
      let h = E(48, 33, 40, 8.5, diag('brim', '#E0AE50', '#A86F28'), 3);
      h += P('M8 33Q28 20 48 6Q68 20 88 33Q70 39 48 39Q26 39 8 33Z', straw, 3.4);
      h += L('M48 8L22 35M48 8L35 38M48 8V39M48 8L61 38M48 8L74 35', '#B57C2C', 1.3, op(.8));
      h += L('M31 20Q48 25 65 20M19 28Q48 36 77 28', '#A06A22', 1.5);
      h += L('M39 14L20 29', '#FFF9DE', 2.6, op(.8)) + C(48, 7.5, 2.4, '#C68A34', 1.8);
      return h;
    };
    let s = '';
    if (view === 'front') {
      for (const [x, y, r] of [[22, 42, 9], [74, 42, 9], [19, 53, 9], [77, 53, 9], [22, 64, 8], [74, 64, 8]]) s += curl(x, y, r);
      s += headShape('M48 27C66 27 74 38 74 50C74 65 63 73 48 73C33 73 22 65 22 50C22 38 30 27 48 27Z');
      s += L('M25 42Q28 62 42 73M71 42Q68 62 54 73', '#E5383B', 2.4);
      for (const [x, y] of [[28, 39], [37, 37], [46, 38], [56, 37], [66, 39]]) s += curl(x, y, 5.6);
      s += eye(36, 53, 5.2, 6.4, -1) + eye(60, 53, 5.2, 6.4, 1) + blush(29, 61) + blush(67, 61);
      s += nose(48, 59, 2.4, 1.7) + openMouth(48, 63, 6, 6.5);
      s += C(21, 62, 2.6, '#FFD23F', 1.6) + C(75, 62, 2.6, '#FFD23F', 1.6);
    } else if (view === 'back') {
      s += headShape('M48 27C66 27 74 38 74 50C74 65 63 73 48 73C33 73 22 65 22 50C22 38 30 27 48 27Z');
      for (const [x, y, r] of [[22, 44, 9], [74, 44, 9], [20, 56, 9], [76, 56, 9], [35, 43, 11], [61, 43, 11], [48, 45, 12], [27, 65, 9], [69, 65, 9], [39, 67, 9], [57, 67, 9], [33, 55, 11], [63, 55, 11], [48, 58, 11]]) s += curl(x, y, r);
    } else {
      for (const [x, y, r] of [[25, 42, 10], [21, 55, 10], [27, 66, 9]]) s += curl(x, y, r);
      s += headShape('M48 27C65 27 73 38 73 50C73 66 63 73 49 73C34 73 25 65 25 50C25 38 32 27 48 27Z');
      for (const [x, y, r] of [[32, 40, 9], [33, 54, 9], [36, 64, 7], [44, 37, 6.5], [55, 37, 5.6], [65, 40, 5]]) s += curl(x, y, r);
      s += L('M46 44Q48 68 62 72', '#E5383B', 2.4);
      s += C(42, 62, 2.8, '#FFD23F', 1.6);
      s += eye(63, 53, 4.6, 6.2, 1) + blush(58, 61) + openMouth(66, 64, 4.2, 5.6) + sideNose(72, 57, 3);
    }
    return s + hat();
  },
  apprentice(view) {
    const hairG = ball('hair', '#64507E', '#2F2240', '#1C1330');
    const towel = vert('towel', '#FFFFFF', '#DCE4F2');
    const face = 'M48 23C66 23 75 34 74 48C73 60 64 73 48 74C32 73 23 60 22 48C21 34 30 23 48 23Z';
    const band = (d, stripes, knot) => P(d, towel, 3) + L(stripes, '#2F6FDE', 2) + knot;
    const knot = (x, y) => P(`M${x} ${y}l12 -10q4 5 -1 9zM${x} ${y}l15 1q0 7 -8 6z`, towel, 2.4) + C(x, y, 4.4, towel, 2.4);
    let s = '';
    if (view === 'front') {
      s += ear(22, 52) + ear(74, 52) + headShape(face);
      s += P('M20 48Q15 29 25 22L20 14L32 17L33 6L45 13L55 5L59 14L73 10L70 20L80 24Q81 36 76 48L71 36Q60 31 54 36L51 30Q46 38 37 37L38 31Q28 34 25 38Z', hairG, 3);
      s += band('M20 30Q48 18 76 30L75 39Q48 28 21 39Z', 'M24 34Q48 24 72 34', knot(75, 32));
      s += brow(36, 42, 6.5, -1.8, OL, 3.2) + brow(60, 42, 6.5, 1.8, OL, 3.2);
      s += eye(36, 52) + eye(60, 52) + blush(29, 61) + blush(67, 61);
      s += nose(48, 59, 2.4, 1.6);
      s += P('M39 63Q48 65 57 63Q55 72 48 72Q41 72 39 63Z', '#8E2440', 2.2) + P('M41 64.4Q48 66 55 64.4L54 66.4Q48 68 42 66.4Z', '#FFFFFF') + E(48, 69.6, 4, 1.8, '#FF7C8A');
    } else if (view === 'back') {
      s += ear(22, 52) + ear(74, 52) + headShape(face);
      s += P('M21 50Q14 30 27 21L22 13L34 16L36 6L47 13L58 5L61 15L74 11L71 22L80 27Q82 40 74 52Q70 66 58 63L53 68L48 62L42 68L37 62Q22 66 21 50Z', hairG, 3);
      s += L('M34 46q5 8 2 14M52 44q3 10 -2 16M64 46q0 7 -5 11', '#6F5A8C', 1.8);
      s += band('M19 30Q48 40 77 30L77 39Q48 50 19 39Z', 'M22 35Q48 45 74 35', '');
      s += P('M44 41l-9 17q6 4 9 -2l5 -13zM52 41l10 16q-5 5 -9 -1l-5 -13z', towel, 2.4) + C(48, 41, 5, towel, 2.4);
    } else {
      s += headShape('M46 23C64 23 73 34 73 47C74 62 66 73 50 74C34 73 23 62 23 48C23 33 30 23 46 23Z');
      s += P('M52 24L56 13L45 17L40 6L33 16L20 13L25 23Q15 30 18 42L12 47L22 50Q20 60 32 64Q36 58 36 52Q46 50 46 40L53 38L57 31L68 35Q68 27 62 24L68 16Z', hairG, 3);
      s += ear(39, 52);
      s += band('M20 33Q45 19 71 29L73 38Q46 29 21 42Z', 'M23 37Q46 24 70 33', knot(21, 37));
      s += brow(63, 43, 6, 1.8, OL, 3.2) + eye(63, 52, 5, 6.8) + blush(58, 61);
      s += P('M62 64Q68 66 73 63Q72 72 67 72Q63 70 62 64Z', '#8E2440', 2.2) + E(67, 69.6, 2.6, 1.6, '#FF7C8A') + sideNose(72, 57, 3);
    }
    return s;
  },
  sister(view) {
    const hairG = ball('hair', '#A0605A', '#5B2F32', '#351B28');
    const green = ball('scarf', '#A4E57C', '#58B947', '#2F7E45');
    const face = 'M48 24C64 24 73 35 73 49C73 63 60 74 48 74C36 74 23 63 23 49C23 35 32 24 48 24Z';
    const tie = (x, y) => E(x, y, 6.5, 4, '#FF6468', 2.4);
    const dot = (l) => l.map(([x, y]) => C(x, y, 1.5, '#FFF9F2')).join('');
    let s = '';
    if (view === 'front') {
      s += P('M52 18C60 2 86 6 88 28C90 46 80 52 84 66C70 62 70 46 70 38C68 26 60 22 52 18Z', hairG, 3.4);
      s += L('M62 14q17 4 17 24q-1 9 1 16', '#B7766C', 2);
      s += P('M19 47C16 24 30 16 48 16C66 16 80 24 77 47L79 62Q72 66 69 58L69 44H27L27 58Q24 66 17 62Z', hairG, 3.4);
      s += ear(23, 54) + ear(73, 54) + headShape(face);
      s += P('M22 50C21 33 32 27 48 27C64 27 75 33 74 50Q68 46 66 38Q56 45 38 43Q42 40 43 36Q32 41 29 40Q27 47 22 50Z', hairG, 2.4);
      s += P('M22 35Q23 14 48 15Q73 14 74 35Q48 24 22 35Z', green, 3) + dot([[33, 24], [44, 20], [56, 22], [66, 26]]) + tie(61, 14);
      s += eye(36, 53, 5.6, 7.2, -1) + eye(60, 53, 5.6, 7.2, 1) + blush(30, 62) + blush(66, 62);
      s += nose(48, 60, 2, 1.4) + openMouth(48, 64, 5, 6);
      s += C(23, 61, 2, '#FFD23F', 1.4) + C(73, 61, 2, '#FFD23F', 1.4);
    } else if (view === 'back') {
      s += ear(23, 54) + ear(73, 54) + headShape(face);
      s += P('M20 48C18 26 30 17 48 17C66 17 78 26 76 48Q80 66 64 68Q48 73 32 68Q16 66 20 48Z', hairG, 3.4);
      s += P('M21 37Q22 14 48 15Q74 14 75 37Q48 47 21 37Z', green, 3) + dot([[31, 28], [48, 21], [62, 34], [66, 23], [33, 37]]);
      s += P('M43 34C32 46 39 58 36 66C39 76 46 80 52 84C51 77 58 74 62 68C54 66 64 54 59 42C57 35 53 33 48 33Z', hairG, 3.4);
      s += L('M44 44q-3 12 1 26M52 44q4 12 -1 24', '#B7766C', 2) + tie(48, 34);
    } else {
      s += P('M38 20C28 4 6 10 7 32C8 48 17 52 11 68C27 64 29 50 27 40C28 28 32 25 40 24Z', hairG, 3.4);
      s += L('M31 14q-18 1 -18 20q1 10 2 16', '#B7766C', 2);
      s += headShape('M47 24C63 24 72 35 72 49C73 63 63 74 50 74C36 73 24 63 24 49C24 35 32 24 47 24Z');
      s += P('M70 36C66 20 54 16 44 16C28 17 18 30 20 48C21 60 28 68 36 66Q38 58 39 52Q48 50 47 40Q58 41 62 32Q65 38 70 36Z', hairG, 3);
      s += ear(40, 53) + C(40, 61, 2, '#FFD23F', 1.4);
      s += P('M22 35Q26 14 48 15Q68 15 71 32Q50 24 22 35Z', green, 3) + dot([[34, 23], [46, 20], [58, 22]]) + tie(33, 18);
      s += eye(62, 53, 5, 7.2, 1) + blush(57, 62) + openMouth(65, 65, 3.8, 5.2) + sideNose(71, 58, 2.8);
    }
    return s;
  },
  grandpa(view) {
    const white = ball('hair', '#FFFFFF', '#EEEBF7', '#B9B5D6');
    const face = 'M48 8C68 8 76 24 76 40C77 57 68 71 48 72C28 71 19 57 20 40C20 24 28 8 48 8Z';
    const glass = (x, y, rx = 9) => E(x, y, rx, 7, '#CDEBFF', 0, op(.35)) + E(x, y, rx, 7, 'none', 0, ' stroke="#9A5B35" stroke-width="2.2"') + L(`M${x - rx + 3} ${y - 2}l3 -3`, '#FFFFFF', 1.6);
    const tuft = (d) => P(d, white, 2.6);
    let s = '';
    if (view === 'front') {
      s += ear(20, 45) + ear(76, 45) + headShape(face);
      s += E(39, 17, 9, 5, '#FFF6EA', 0, op(.85));
      s += L('M45 11q-1 -6 6 -6M50 11q1 -4 6 -3', '#C9C5E0', 2);
      s += L('M39 24q9 -3 18 0M42 29q6 -2 12 0', '#E5A17F', 1.6);
      s += tuft('M22 28Q12 30 15 38Q10 44 17 49Q16 55 24 55Q21 42 26 32Z') + tuft('M74 28Q84 30 81 38Q86 44 79 49Q80 55 72 55Q75 42 70 32Z');
      s += tuft('M27 34Q30 27 40 31Q45 33 42 37Q37 34 33 37Q28 38 27 34Z') + tuft('M69 34Q66 27 56 31Q51 33 54 37Q59 34 63 37Q68 38 69 34Z');
      s += happyEye(36, 46, 4.6) + happyEye(60, 46, 4.6) + blush(28, 54) + blush(68, 54);
      s += tuft('M24 52Q26 62 30 65Q28 72 37 73Q40 79 48 77Q56 79 59 73Q68 72 66 65Q70 62 72 52Q62 62 56 58Q48 55 40 58Q34 62 24 52Z');
      s += L('M36 68q3 4 8 3M60 68q-3 4 -8 3', '#C9C5E0', 1.6);
      s += openMouth(48, 61, 5, 6);
      s += tuft('M48 56C44 52 37 55 33 60C39 64 45 63 48 60C51 63 57 64 63 60C59 55 52 52 48 56Z');
      s += E(48, 53, 4.6, 3.8, '#F5A98B', 1.8) + E(46.6, 51.6, 1.5, 1, '#FFE3D0');
      s += glass(36, 48) + glass(60, 48) + L('M45 47q3 -3 6 0M27 46l-7 -3M69 46l7 -3', '#9A5B35', 2);
    } else if (view === 'back') {
      s += ear(20, 45) + ear(76, 45) + headShape(face);
      s += E(40, 20, 10, 6, '#FFF6EA', 0, op(.85));
      s += L('M46 11q-2 -6 5 -6M51 11q2 -4 6 -2', '#C9C5E0', 2);
      s += tuft('M21 38Q14 45 20 51Q17 58 27 60Q30 67 39 64Q48 70 57 64Q66 67 69 60Q79 58 76 51Q82 45 75 38Q73 50 64 52Q48 57 32 52Q23 50 21 38Z');
      s += L('M28 55q4 4 9 4M68 55q-4 4 -9 4M43 61q5 3 10 0', '#B9B5D6', 1.6);
      s += L('M36 66q12 4 24 0', '#E3987A', 1.8);
      s += L('M20 42l6 3M76 42l-6 3', '#9A5B35', 2.2);
    } else {
      s += headShape('M46 8C66 8 75 24 75 40C76 57 67 72 49 72C31 71 21 57 22 40C22 24 29 8 46 8Z');
      s += E(38, 18, 9, 5, '#FFF6EA', 0, op(.85)) + L('M44 10q-3 -5 3 -6M50 9q0 -4 6 -2', '#C9C5E0', 2);
      s += tuft('M42 30Q28 26 22 36Q16 42 21 48Q17 56 27 58Q30 66 39 62Q34 52 38 44Q46 40 42 30Z');
      s += ear(41, 47);
      s += tuft('M57 33Q64 26 73 33Q75 38 70 37Q65 34 60 37Z') + happyEye(63, 46, 4) + blush(57, 55);
      s += tuft('M42 54Q44 68 52 70Q53 78 63 76Q70 80 73 71Q80 66 76 58Q68 62 60 57Q50 60 42 54Z');
      s += openMouth(70, 63, 3.6, 5) + sideNose(74, 54, 4.6);
      s += tuft('M74 58C68 55 61 58 58 64C66 66 72 64 74 62C79 65 80 59 74 58Z');
      s += glass(63, 48, 7.5) + L('M55.5 47L44 45', '#9A5B35', 2.2);
    }
    return s;
  },
  kid(view) {
    const hairG = ball('hair', '#8E5E58', '#53323A', '#31202C');
    const face = 'M48 34C66 34 74 43 74 54C77 68 66 78 48 78C30 78 19 68 22 54C22 43 30 34 48 34Z';
    let s = '';
    if (view === 'front') {
      s += ear(22, 57) + ear(74, 57) + headShape(face);
      s += P('M22 56Q19 38 36 34H62Q77 38 74 56L69 46L64 50L60 43Q52 50 40 46L41 42Q32 50 27 47Z', hairG, 2.6);
      s += brow(35, 49, 4.5, 0, '#53323A', 2.2) + brow(61, 49, 4.5, 0, '#53323A', 2.2);
      s += eye(36, 59, 6, 7.2) + eye(60, 59, 6, 7.2) + blush(28, 68, 6.4, 4) + blush(68, 68, 6.4, 4);
      s += nose(48, 65, 2, 1.4) + openMouth(48, 68, 5.4, 6.6);
      s += P('M49.6 69h3v2.6h-3z', '#FFFFFF');
      s += E(64, 69, 3.4, 1.4, '#F7E3C8', 1.2, ' transform="rotate(-20 64 69)"');
    } else if (view === 'back') {
      s += ear(22, 57) + ear(74, 57) + headShape(face);
      s += P('M22 54Q20 36 40 34H58Q78 37 74 56Q75 68 62 69L58 73L52 69L46 74L41 69Q22 70 22 54Z', hairG, 2.8);
      s += L('M36 50q2 9 -2 14M52 49q4 10 0 15M64 52q0 6 -4 10', '#A2736A', 1.8);
    } else {
      s += headShape('M47 34C64 34 72 43 72 54C75 69 64 78 49 78C33 78 22 68 24 54C24 43 31 34 47 34Z');
      s += P('M70 46Q68 36 52 34H40Q22 37 22 54Q21 70 34 70Q38 64 37 58Q47 56 46 48Q55 48 58 42Q62 48 70 46Z', hairG, 2.8);
      s += ear(40, 59);
      s += brow(62, 49, 4, 0, '#53323A', 2.2) + eye(62, 59, 5.2, 7) + blush(57, 69, 6.4, 4);
      s += openMouth(65, 69, 4, 5.8) + sideNose(72, 64, 2.6);
    }
    // 太大的廚師帽
    const t = toque(48, 7, 34, 26, view === 'side' ? -9 : view === 'back' ? 4 : -6);
    return s + t;
  },
};

for (const [id, c] of Object.entries(chefs))
  for (const view of ['front', 'back', 'side'])
    save(`chef/${id}-${view}`, 96, 128, () =>
      E(48, 121.5, c.bw + 8, 4.5, OL, 0, op(.18)) + body(id, c, view) + heads[id](view));



// ═════════ 食材 64×64 ═════════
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
const fishBody = (sw = 2.4) => {
  const g = vert('fishg', '#5E86B8', '#A9CBE6', '#F4FAFF', '#FFE9C4');
  const fin = vert('fin', '#8FB2DA', '#4C6EA6');
  return P('M17 -2Q29 -16 32 -12Q28 0 32 13Q27 15 17 4Z', fin, sw) + L('M21 -1l8 -7M21 2l8 7M22 1h8', '#E4F1FF', 1) +
    P('M-8 -10Q1 -22 12 -11Z', fin, sw) + P('M-4 10Q2 20 10 10Z', fin, sw) +
    P('M-31 1C-26 -13 2 -17 20 -3Q22 1 20 4C4 17 -24 15 -31 1Z', g, sw) +
    L('M-15 -9Q-9 1 -15 11', '#4C6EA6', 1.8) + L('M-7 -6q4 3 0 6M-1 -8q4 3 0 6M-1 1q4 3 0 6M6 -5q4 3 0 6M-7 2q4 3 0 6M11 -2q4 3 0 6', '#6F93C2', 1.1) +
    L('M-24 -6Q-10 -12 6 -8', '#FFFFFF', 2, op(.9)) +
    C(-22, -2, 4.6, '#FFFFFF', 1.6) + C(-22.6, -1.6, 2.7, OL) + C(-23.6, -2.8, 1, '#FFFFFF') +
    L('M-31 2q4 0 6 3', OL, 1.5) + E(-19, 6, 2.6, 1.6, '#FF8C9A', 0, op(.7));
};
const fishSlice = () => P('M-7 -13Q6 -15 9 0Q8 13 -4 14Q-11 2 -7 -13Z', vert('slice', '#FFFFFF', '#FFF0E8', '#F6CFC4'), 2.2) +
  L('M-7 -12Q-11 2 -4 13', '#5E86B8', 4) + L('M-3 -7q6 5 1 9M-4 3q5 3 2 7', '#EDAFA4', 1.3) + L('M0 -11q5 3 5 8', '#FFFFFF', 1.8);
const leafG = () => ball('leaf', '#E4FFAE', '#8FD655', '#3F9440');
const cabbageHead = () =>
  P('M4 36Q2 14 18 14Q10 26 16 44Z', ball('outer', '#B6EC7A', '#58B947', '#2C7A3E'), 2.4) +
  P('M60 36Q62 12 44 13Q54 24 48 46Z', ball('outer'), 2.4) +
  C(32, 33, 25, leafG(), 2.6) +
  P('M9 36C12 52 24 58 33 58C46 58 56 48 56 36C50 46 40 46 34 40C28 50 16 48 9 36Z', ball('outer'), 2.2) +
  P('M14 24C22 10 42 8 50 20C40 18 34 24 33 40C28 28 22 22 14 24Z', ball('inner', '#F8FFD8', '#C4EE82', '#7DC453'), 2) +
  L('M33 40Q34 50 33 56M33 46Q26 44 20 38M34 49Q42 48 48 40M33 34Q38 22 45 19M28 27Q25 20 20 20', '#EEFFC8', 1.7) +
  L('M14 24Q18 14 28 11', '#FFFFFF', 2.6, op(.8));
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
function crabArt(sw = 2.4) {
  const g = ball('crab', '#FFB067', '#F4592E', '#B32430'), tip = vert('claw', '#FF8A4C', '#C9302C');
  let s = '';
  for (const k of [-1, 1]) {
    let h = '';
    for (const d of ['M14 4q11 -2 15 6', 'M13 9q10 2 11 11', 'M9 13q6 4 4 12']) h += L(d, OL, 6.4) + L(d, '#E8502F', 3.2);
    h += L('M13 -5q11 -2 12 -10', OL, 9) + L('M13 -5q11 -2 12 -10', '#F0602F', 5.4);
    h += P('M21 -14C16 -22 21 -30 28 -29L25 -22L31 -24C34 -16 28 -10 21 -14Z', tip, sw) + L('M22 -25l2 2', '#FFD9B8', 1.8);
    s += G(`scale(${k} 1)`, h);
  }
  s += P('M-20 0C-20 -11 -10 -13 -6 -11L-3 -14L0 -11L3 -14L6 -11C10 -13 20 -11 20 0C20 11 10 17 0 17C-10 17 -20 11 -20 0Z', g, sw);
  s += L('M-9 3q4 4 9 2q5 2 9 -2M-6 9q6 3 12 0', '#A8222C', 1.6) + E(-10, -5, 5, 2.6, '#FFD2A8', 0, op(.8));
  s += C(-5, -6, 3, OL) + C(5, -6, 3, OL) + C(-5.8, -7, 1.1, '#FFFFFF') + C(4.2, -7, 1.1, '#FFFFFF');
  return s;
}

const taroCube = (x, y, k = 1) => at(x, y,
  P('M-13 -6L0 -12L13 -6L13 8L0 15L-13 8Z', '#9B7BB8', 2.4) +
  P('M-13 -6L0 0V15L-13 8Z', vert('cubeL', '#DCC6EC', '#B596D0')) + P('M13 -6L0 0V15L13 8Z', vert('cubeR', '#B493CE', '#8A68AC')) +
  P('M-13 -6L0 -12L13 -6L0 0Z', diag('cubeT', '#FBF4FF', '#E2CDF1')) +
  L('M-6 -6l1 1M0 -9l1 1M4 -5l2 1M-1 -3h1M-9 2l1 2M-5 8l1 1M-3 4v1M5 5l1 -2M9 1v2M4 11l1 -1', '#6E3D8E', 1.7) +
  L('M-13 -6L0 0L13 -6M0 0V15', OL, 1.6) + P('M-13 -6L0 -12L13 -6L13 8L0 15L-13 8Z', 'none', 2.4), 0, k);

const ings = {
  shrimp: () => shadow(32, 59, 24) + at(29.5, 33, prawn(2), 0, 1.45),
  fish: () => shadow(32, 54, 27) + at(31.5, 33, fishBody(2.4), -14, .93),
  'fish-cut': () => shadow(32, 56, 27) + at(17, 33, fishSlice(), -14, 1.25) + at(32, 33, fishSlice(), -6, 1.3) + at(48, 34, fishSlice(), 4, 1.35),
  pork: () => {
    let s = shadow(32, 57, 27, 5);
    const front = 'M4 25L44 32V57L4 48Z', side = 'M44 32L60 18V42L44 57Z';
    s += P(front, '#F08A8E') + P(side, '#C95F6C');
    for (const [dy, c, c2, w] of [[5, '#FFF4E8', '#E8CFC4', 5], [13.5, '#FFF4E8', '#E8CFC4', 4]]) {
      s += L(`M5 ${25 + dy}q10 0 19 4.5t19 2.5`, c, w) + L(`M45 ${32 + dy}L59 ${19 + dy}`, c2, w);
    }
    s += L('M6 45L43 54', '#E0606C', 3);
    s += P('M4 25L20 11L60 18L44 32Z', diag('skinpork', '#FFD49A', '#E59A55', '#B9662F'), 0);
    s += L('M14 22l12 -9M26 25l12 -10M38 27l12 -9', '#A8572A', 1.6) + L('M12 21l9 -7', '#FFF1D0', 2.6);
    s += P('M4 25L20 11L60 18V42L44 57L4 48Z', 'none', 2.6) + L('M4 25L44 32L60 18M44 32V57', OL, 2);
    return s;
  },
  'pork-cut': () => (seed = 11, shadow(32, 56, 27, 5) + shreds(32, 44, 20, 9, 9, ['#E86B78', '#FFA9A6', '#F48A90'], 4) +
    shreds(32, 33, 18, 9, 8, ['#FF9C9C', '#FFF0E4', '#EE7480'], 4) + shreds(32, 23, 9, 5, 4, ['#FFB4AE', '#E86B78'], 4)),
  cabbage: () => shadow(32, 59, 24) + cabbageHead(),
  'cabbage-cut': () => (seed = 23, shadow(32, 56, 28, 5) + shreds(32, 43, 20, 9, 11, ['#7FCB4C', '#B8E873', '#5DB548'], 3.6) +
    shreds(32, 32, 18, 9, 10, ['#C9F085', '#EFFFC4', '#8FD655'], 3.6) + shreds(32, 22, 10, 5, 5, ['#F6FFD9', '#B8E873'], 3.6)),
  taro: () => shadow(33, 58, 24, 5) +
    P('M34 6C52 6 62 24 58 40C54 56 34 62 20 56C4 50 4 32 12 20C18 11 25 6 34 6Z', ball('taro', '#D7A87A', '#97664A', '#573531'), 2.8) +
    L('M14 22Q30 30 55 21M8 35Q30 45 59 34M11 47Q30 55 52 47', '#5E382F', 2.2) +
    L('M18 27l-2 5M30 29l-1 5M45 27l2 4M22 42l-1 4M38 43l1 5M50 40l2 3M27 14l-2 4M40 13l2 5', '#E9C49A', 1.4) +
    P('M27 8Q27 1 34 3Q38 0 40 7Q34 11 27 8Z', ball('bud', '#FFD6EC', '#C882B4', '#8A4A82'), 2.2) + E(19, 20, 5, 3, '#F5D7B4', 0, op(.7) + ' transform="rotate(-40 19 20)"'),
  'taro-cut': () => shadow(32, 57, 28, 5) + taroCube(32, 18, 1) + taroCube(18, 41, 1.08) + taroCube(46, 42, 1.08),
  rice: () => {
    let s = shadow(32, 59, 25, 4.5);
    const sack = ball('sack', '#FFF9E8', '#EBD9B0', '#B99A66');
    s += P('M13 20Q4 36 5 50Q6 60 18 60H47Q59 60 59 50Q60 36 51 20Z', sack, 2.8);
    s += E(32, 19, 21, 9, '#C9AD78', 2.6) + E(32, 19, 17, 6.6, '#FFFDF4');
    s += P('M16 20Q22 4 32 7Q42 4 48 20Q32 27 16 20Z', ball('grain', '#FFFFFF', '#FBF7EA', '#D8CFB8'), 2);
    for (const [x, y, a] of [[24, 14, 30], [30, 11, -20], [37, 13, 45], [28, 19, -40], [35, 19, 10], [41, 18, -30], [21, 19, 60], [32, 15, 80]])
      s += E(x, y, 2.6, 1.3, '#FFFFFF', .9, ` transform="rotate(${a} ${x} ${y})"`);
    s += L('M11 24Q32 34 53 24', '#A88A55', 2) + C(32, 44, 11.5, '#E5383B', 2.2) + C(32, 44, 8.2, 'none', 0, ' stroke="#FFD23F" stroke-width="1.4"');
    s += L('M32 51V39M32 41q-5 0 -5 -4q5 0 5 4q0 -4 5 -4q0 4 -5 4M32 46q-5 0 -5 -4q5 0 5 4q0 -4 5 -4q0 4 -5 4', '#FFF2B8', 1.6);
    s += L('M10 40q-2 8 1 13', '#FFFFFF', 2.6, op(.7));
    return s;
  },
  mushroom: () => shadow(32, 57, 27) + at(42, 24, shroomCap(), 16, 1.12) + at(24, 39, shroomCap(), -10, 1.28),
  'mushroom-cut': () => shadow(32, 56, 27) + at(21, 20, shroomSlice(), -22, 1.3) + at(45, 27, shroomSlice(), 18, 1.3) + at(27, 45, shroomSlice(), 4, 1.4),
  crab: () => shadow(32, 58, 27) + at(32, 37, crabArt(2.4), 0, .9),
};

// ═════════ 盤子與菜 80×80 ═════════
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
const boiled = () => prawn(2.2, false);

const dishes = {
  shrimp: () => {
    let s = plate();
    const pos = [[-90, 0], [-38, 0], [14, 0], [62, 0], [118, 0], [166, 0], [218, 0]];
    pos.sort((a, b) => Math.sin(a[0] / 57.3) - Math.sin(b[0] / 57.3));
    for (const [a] of pos) s += at(40 + Math.cos(a / 57.3) * 21, 43 + Math.sin(a / 57.3) * 13.5, boiled(), a + 90, .66);
    s += E(40, 43, 10, 7, '#F6F4FA', 2) + E(40, 43, 7.4, 4.8, ball('soy', '#A8603A', '#6E321E', '#3E1A14')) + scallion(38, 42) + scallion(43, 44, 30) + E(36, 41, 2, 1, '#FFFFFF', 0, op(.7));
    return s + sparkle(19, 30) + sparkle(62, 34, 3);
  },
  cabbage: () => {
    seed = 31; let s = plate() + E(40, 51, 25, 12, '#E8D77A', 0, op(.6));
    const leaf = (x, y, a, k) => at(x, y, P('M-11 2Q-13 -8 -3 -7Q2 -13 8 -6Q15 -2 9 5Q3 10 -4 7Q-10 9 -11 2Z', ball(rnd() > .5 ? 'veg1' : 'veg2', '#F2FFC0', rnd() > .5 ? '#A6DF5C' : '#A6DF5C', '#4FA23E'), 2) + L('M-7 3Q0 -2 8 -3M0 0q0 -4 -3 -5', '#F6FFD6', 1.5), a, k);
    for (const [x, y, a, k] of [[23, 45, -20, 1], [57, 45, 25, 1], [40, 37, 5, 1.05], [31, 53, 15, 1.05], [50, 54, -15, 1.05], [28, 39, 40, .9], [52, 37, -35, .9], [40, 49, -5, 1.15], [33, 33, -15, .9], [48, 30, 20, .85], [40, 25, 0, .8]]) s += leaf(x, y, a, k);
    for (const [x, y, a] of [[29, 45, -30], [51, 47, 40], [41, 31, 10], [44, 57, -10]]) s += at(x, y, P('M-5 -2L5 -1L3 3L-4 2Z', '#FF8A1F', 1.3), a);
    for (const [x, y] of [[36, 42], [55, 40], [24, 50], [46, 42]]) s += E(x, y, 2.4, 1.7, '#FFF3C4', 1);
    s += L('M33 27l5 3M56 52l4 -3', '#E5383B', 3);
    return s + sparkle(30, 33, 3.5) + sparkle(55, 50, 3) + steam([[18, 30], [62, 28]]);
  },
  fish: () => {
    seed = 41; let s = plate() + E(40, 50, 28, 14, ball('sauce', '#E9A94C', '#B8702E', '#8A4A20'), 0, op(.85));
    let f = P('M22 -1Q33 -15 36 -9Q32 0 36 10Q30 13 22 4Z', vert('ftail', '#7FA3CF', '#44639A'), 2.2);
    f += P('M-33 2C-27 -14 6 -17 25 -2V5C6 18 -26 16 -33 2Z', vert('steamfish', '#7C9CC4', '#D5E6F4', '#FFF8EC'), 2.4);
    for (const x of [-12, -3, 6, 15]) f += P(`M${x} -11Q${x + 8} -2 ${x + 1} 12Q${x - 3} 2 ${x} -11Z`, '#FFFDF8', 1.8) + L(`M${x + 1} -7Q${x + 4} 0 ${x + 1} 8`, '#F3C4B6', 1.2);
    f += C(-24, -1, 3.6, '#FFFFFF', 1.5) + C(-24.4, -.8, 1.8, OL) + L('M-17 -8Q-12 1 -17 10', '#557AAD', 1.6) + L('M-33 3l6 2', OL, 1.4);
    s += at(39, 44, f, -6, 1);
    s += threads(43, 38, 15, 5, 16);
    s += L('M34 35l6 -3M45 41l6 -1M38 44l4 3', '#E5383B', 2.4) + L('M20 39Q28 33 36 33', '#FFFFFF', 1.8, op(.8));
    return s + sparkle(26, 52, 3.5) + sparkle(60, 44, 3) + steam([[22, 26], [58, 24]]);
  },
  taroball: () => {
    seed = 53; let s = plate();
    s += P('M9 48Q14 34 26 38Q30 28 42 34Q56 26 60 38Q74 40 70 52Q62 66 40 64Q16 66 9 48Z', ball('lettuce', '#DDFC9C', '#79C84A', '#3E8E3C'), 2) + L('M16 48q10 8 24 8t24 -8', '#D4F7A0', 1.6);
    const b = (x, y, r) => {
      let t = E(x + 1, y + r * .75, r * .95, r * .45, '#7A3E10', 0, op(.3)) + C(x, y, r, ball('fry', '#FFE784', '#F2A62E', '#B05E16'), 2.2);
      for (let i = 0; i < 9; i++) { const a = rnd(0, 6.28), k = rnd(.2, .8); t += L(`M${r1(x + Math.cos(a) * r * k)} ${r1(y + Math.sin(a) * r * k)}l${r1(rnd(-2, 2))} ${r1(rnd(-2, 1))}`, i % 2 ? '#FFF0A8' : '#C8701C', 1.6); }
      return t + E(x - r * .35, y - r * .45, r * .28, r * .16, '#FFFBE0');
    };
    for (const [x, y, r] of [[28, 37, 10], [50, 36, 10], [21, 49, 10.5], [59, 48, 10.5], [40, 51, 11.5], [39, 32, 10], [30, 45, 10], [50, 46, 10.5], [40, 24, 10]]) s += b(x, y, r);
    return s + sparkle(34, 19, 4) + sparkle(62, 41, 3) + steam([[18, 30], [63, 28]]);
  },
  knuckle: () => {
    seed = 61; let s = plate() + E(40, 49, 29, 16, ball('braise', '#C9702E', '#8E3E18', '#56200F'));
    for (const [x, a] of [[14, -40], [66, 40], [25, -15], [55, 15]]) s += at(x, x === 14 || x === 66 ? 47 : 33, P('M-4 6Q-9 -9 0 -11Q9 -9 4 6Z', leafG(), 1.8) + P('M-3 7Q-3 0 0 -2Q3 0 3 7Z', '#F4FFE0', 1.4), a);
    const chunk = (x, y, a, k) => at(x, y,
      P('M-13 0Q-14 -11 -2 -11Q12 -12 13 0Q13 11 0 11Q-13 11 -13 0Z', ball('meat', '#F0A25A', '#A84A20', '#5A1E12'), 2.3) +
      P('M-11 -2Q-9 -11 1 -10Q11 -10 11 -2Q3 -6 -2 -3Q-7 0 -11 -2Z', ball('rind', '#FFCB72', '#D2742A', '#8E3A16'), 1.6) +
      E(3, 3, 3.4, 2.8, '#F7DDBA', 1.5) + E(3, 3, 1.4, 1.1, '#B98560') + L('M-8 -6Q-4 -9 1 -8', '#FFF2D0', 2) + L('M-8 5q3 3 6 3', '#D98A55', 1.3), a, k);
    s += chunk(31, 37, -15, 1) + chunk(51, 39, 20, 1) + chunk(27, 51, 10, 1.05) + chunk(52, 53, -12, 1.05) + chunk(40, 44, 4, 1.15);
    s += at(41, 27, shroomCap(), -8, .55) + at(17, 55, shroomCap(), -20, .5) + at(64, 56, shroomCap(), 22, .5);
    s += scallion(36, 52) + scallion(46, 37, 40) + scallion(42, 58, -30);
    return s + sparkle(33, 36, 4) + sparkle(56, 49, 3) + steam([[18, 30], [62, 28]]);
  },
  ricecake: () => {
    seed = 71; let s = plate();
    s += P('M11 49Q14 27 40 25Q66 27 69 49Q66 66 40 66Q14 66 11 49Z', ball('sticky', '#FFD98A', '#D58A34', '#8A4A1C'), 2.4);
    for (let i = 0; i < 46; i++) {
      const a = rnd(0, 6.28), k = Math.sqrt(rnd()), x = r1(40 + Math.cos(a) * k * 25), y = r1(47 + Math.sin(a) * k * 16);
      s += E(x, y, 2.3, 1.2, i % 3 ? '#F4BC62' : '#FFE5AC', 0, ` transform="rotate(${Math.round(rnd(0, 180))} ${x} ${y})"`);
    }
    for (const [x, y] of [[18, 52], [60, 55], [30, 61], [52, 62], [64, 44]]) s += at(x, y, shroomSlice(), rnd(-30, 30), .32);
    s += at(40, 39, crabArt(2.6), 0, .72) + scallion(20, 44) + scallion(46, 62, 40) + scallion(58, 49, -20);
    return s + sparkle(31, 36, 4) + sparkle(54, 57, 3) + steam([[14, 28], [66, 28]]);
  },
  salad: () => {
    seed = 83; let s = plate();
    for (const [x, y, a] of [[15, 45, -75], [65, 45, 75], [22, 58, -120], [58, 58, 120]]) s += at(x, y, E(0, 0, 6.5, 8, '#E9FFD0', 1.8) + E(0, 0, 4, 5.4, '#9FD86A') + L('M0 -4V4M-3 0H3', '#F4FFE0', 1.2), a);
    s += shreds(40, 45, 17, 8, 22, ['#D9F79A', '#FFFFE4', '#A8E264', '#FF9F45'], 2, '#3E8E3C');
    for (const [x, y, a] of [[26, 38, -35], [54, 38, 40], [40, 31, 0], [28, 52, -100], [52, 52, 105]]) s += at(x, y, boiled(), a, .64);
    const z = 'M19 42L29 49L33 38L41 51L47 39L52 50L62 42';
    s += L(z, '#E0B84A', 4.6) + L(z, '#FFF3B8', 2.8) + L('M24 46l4 2M41 48l2 2', '#FFFFFF', 1.4);
    for (const [x, y] of [[40, 57], [40, 43]]) s += C(x, y, 5, ball('tomato', '#FF9C8A', '#E5383B', '#A3122F'), 1.8) + E(x - 1.6, y - 2, 1.6, 1, '#FFFFFF') + L(`M${x - 2} ${y - 4}l2 1l2 -1`, '#3D8A34', 1.6);
    return s + sparkle(20, 33, 3.5) + sparkle(61, 33, 3);
  },
  wall: () => {
    let s = plate();
    const jar = ball('jar', '#D9914E', '#8E4A26', '#46201A');
    s += E(40, 62, 25, 7, '#46201A', 0, op(.35));
    s += P('M23 29C8 38 10 60 26 66Q40 70 54 66C70 60 72 38 57 29Z', jar, 2.8);
    s += L('M16 43Q14 54 23 60', '#FFD2A0', 3, op(.8));
    s += P('M13 47Q40 58 67 47L66 53Q40 64 14 53Z', vert('jarband', '#FF6468', '#C21F38'), 2);
    s += C(40, 55, 7, '#FFD23F', 2) + C(40, 55, 3.6, 'none', 0, ' stroke="#C9302C" stroke-width="1.6"') + L('M40 49v12M34 55h12', '#C9302C', 1.2);
    s += E(40, 29, 23, 10.5, ball('lip', '#F0B06A', '#A75A2C', '#6A3020'), 2.8) + E(40, 29, 18.5, 7.6, ball('broth', '#FFD466', '#E58E1E', '#A4520E'), 2);
    s += E(31, 28, 5.6, 4.2, '#FFF7E6', 1.8) + C(31.6, 28.4, 2.2, '#FFB62E');
    s += at(47, 27, shroomCap(), 10, .42) + at(41, 33, P('M-6 0Q-4 -5 2 -4Q8 -2 5 2Q0 5 -6 0Z', '#C9622E', 1.6) + L('M-3 -1l5 -1', '#FFD9A8', 1.2), -6);
    s += C(40, 25, 3, '#F5DFC0', 1.4) + C(53, 31, 2.6, '#E5383B', 1.3) + E(24, 31, 3, 2, '#8FD655', 1.3);
    s += L('M20 27Q26 21 36 20', '#FFE3BC', 2.2);
    return s + sparkle(58, 38, 3.5) + steam([[30, 22], [42, 20], [54, 23]]);
  },
  porkmush: () => {
    seed = 97; let s = plate() + E(40, 50, 25, 12, '#A8561F', 0, op(.45));
    s += shreds(40, 50, 19, 8, 14, ['#C97A45', '#E8A066', '#A85C34'], 3.4, '#4E2A24');
    for (const [x, y, a] of [[24, 46, -30], [56, 45, 30], [40, 55, 5]]) s += at(x, y, shroomSlice(), a, .68);
    s += shreds(40, 39, 14, 7, 10, ['#E8A066', '#F6BE86', '#C97A45'], 3.4, '#4E2A24');
    for (const [x, y, a] of [[33, 40, 20], [48, 36, -25], [40, 28, 0]]) s += at(x, y, shroomSlice(), a, .64);
    for (const [x, y, a] of [[28, 36, 40], [52, 51, -30], [44, 44, 70], [33, 56, -10], [56, 37, 15], [36, 31, -40]]) s += at(x, y, P('M-5 -1.6H5L4 1.8H-4Z', '#6CC94E', 1.4), a);
    s += L('M24 55l6 -1M48 30l5 3M45 52l3 -4', '#E5383B', 2.6);
    return s + sparkle(30, 43, 3.5) + sparkle(53, 41, 3) + steam([[17, 31], [62, 28]]);
  },
  congee: () => {
    seed = 101;
    let s = E(40, 62, 33, 16, OL, 0, op(.18));
    s += P('M3 39C3 58 18 69 26 70L27 75Q40 79 53 75L54 70C62 69 77 58 77 39Z', vert('bowl', '#FFFFFF', '#E6E6F6', '#AFB2D4'), 2.8);
    s += L('M9 52Q20 64 40 65Q60 64 71 52', '#2F6FDE', 2.4) + L('M16 56q4 -3 7 2q3 -3 7 3M50 61q4 -5 7 -2q3 -5 7 -4', '#2F6FDE', 1.4) + L('M8 47Q10 56 18 62', '#FFFFFF', 3);
    s += E(40, 39, 37, 23, diag('lip2', '#FFFFFF', '#F1F0FA', '#CFD0EA'), 2.8) + E(40, 39.5, 31.5, 18.4, ball('porridge', '#FFFDF0', '#FBEFC8', '#E2C68A'), 2);
    for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), k = Math.sqrt(rnd()); s += E(40 + Math.cos(a) * k * 26, 40 + Math.sin(a) * k * 14, 2, 1.2, i % 2 ? '#FFFFFF' : '#EBD59C'); }
    s += at(28, 37, boiled(), -30, .55) + at(52, 40, boiled(), 55, .55);
    s += E(42, 32, 7, 5, '#FFFFFF', 1.8) + C(43, 32.4, 3.2, ball('yolk', '#FFE784', '#FFB62E', '#E07C10'));
    for (const [x, y] of [[36, 48], [44, 46], [39, 43], [56, 31], [22, 46], [50, 52]]) s += scallion(x, y, rnd(0, 90));
    s += E(20, 38, 4, 2.6, '#FF9F45', 1.2) + E(62, 46, 4, 2.6, '#E7C79A', 1.2) + L('M12 34Q18 24 34 21', '#FFFFFF', 2.6);
    return s + sparkle(58, 49, 3) + steam([[28, 24], [42, 19], [56, 24]]);
  },
};

// ═════════ 道具 ═════════
const dirt = () => {
  let s = P('M18 46Q20 37 32 39Q40 34 48 41Q62 40 60 49Q56 58 46 55Q36 63 28 56Q16 56 18 46Z', ball('gravy', '#C9853C', '#96541F', '#6A3614'), 0, op(.9));
  s += L('M14 41q6 -8 16 -9M50 60q9 -1 13 -8M24 62q6 3 12 2', '#A8652A', 2.4, op(.8));
  s += at(27, 48, P('M-7 1Q-6 -7 2 -5Q9 -3 5 3Q-2 7 -7 1Z', '#8DB84A', 1.6) + L('M-4 1l7 -3', '#C9E88A', 1.1), -15);
  s += at(52, 46, P('M-5 -3q9 -2 10 6q-4 -3 -7 0q-4 0 -3 -6z', '#F28A5C', 1.6), 10);
  s += L('M38 49l12 7M39 53l9 -2', '#FFF3D6', 2.6) + C(38, 49, 1.8, '#FFF3D6', 1) + C(50, 56, 1.8, '#FFF3D6', 1);
  for (const [x, y, c] of [[36, 42, '#58B947'], [44, 61, '#E5383B'], [62, 42, '#58B947'], [20, 56, '#F6E3B0'], [46, 40, '#F6E3B0'], [33, 58, '#58B947']]) s += E(x, y, 2.4, 1.6, c, 1);
  return s;
};
const items = {
  plate: [80, 80, () => plate() + sparkle(22, 36, 5) + sparkle(56, 57, 3.5)],
  'plate-dirty': [80, 80, () => plate() + dirt()],
  extinguisher: [64, 64, () => {
    const red = grad('red', ['#C8172F', '#FF6A64', '#E5383B', '#8E0E28'], 'x1="0" y1="0" x2="1" y2="0"', 'linearGradient');
    let s = shadow(31, 61, 18, 3);
    s += P('M17 27Q17 17 31 17Q45 17 45 27V56Q45 61 31 61Q17 61 17 56Z', red, 2.8);
    s += L('M22 27V52', '#FFFFFF', 3, op(.65));
    s += P('M18 33Q31 37 44 33V47Q31 51 18 47Z', '#FFF9F2', 1.8) + P('M31 36q6 5 4 9q-4 4 -8 0q-2 -3 1 -6q0 3 2 3q-1 -3 1 -6z', '#FF8A1F', 1.3);
    s += P('M24 12H38V18H24Z', vert('metal', '#F1F7FC', '#8FA3B8'), 2.4);
    s += P('M22 7L42 3L44 7L33 10V13H28V9L22 11Z', '#3E3A66', 2.2);
    s += L('M38 15C52 14 55 26 52 40', OL, 6.6) + L('M38 15C52 14 55 26 52 40', '#4B5478', 3.2);
    s += P('M48 38H57L60 50H46Z', vert('nozzle', '#6D7690', '#2F3354'), 2.4) + C(23, 15, 4.2, '#FFFFFF', 2) + L('M23 15l2 -2', '#E5383B', 1.4);
    return s;
  }],
  gas: [64, 80, () => {
    const steel = grad('tank', ['#5F7590', '#F1F7FC', '#C9D6E2', '#8FA3B8', '#5F7590'], 'x1="0" y1="0" x2="1" y2="0"', 'linearGradient');
    let s = shadow(32, 76, 27, 4);
    s += P('M14 68H50V74Q50 77 32 77Q14 77 14 74Z', '#6D7F99', 2.8);
    s += P('M8 34Q8 17 32 17Q56 17 56 34V60Q56 72 32 72Q8 72 8 60Z', steel, 3);
    s += L('M8 35Q32 43 56 35M8 58Q32 66 56 58', '#4F6480', 2) + L('M16 32V62', '#FFFFFF', 3.6, op(.85));
    s += P('M17 19V10Q17 6 23 6H41Q47 6 47 10V19L43 20V12H36V19H28V12H21V20Z', steel, 2.6);
    s += P('M28 12H36V19H28Z', '#FFD23F', 1.8) + E(32, 10, 6, 3, '#E5383B', 2);
    s += P('M32 42q10 10 7 16q-7 7 -14 0q-3 -6 3 -11q0 5 3 5q-2 -5 1 -10z', vert('flame', '#FFD23F', '#FF8A1F', '#E5383B'), 2);
    return s;
  }],
};

// ═════════ NPC ═════════
function cat() {
  const fur = ball('fur', '#FFD089', '#FF9A33', '#D96412'), belly = vert('belly', '#FFF9F2', '#FFE3C2');
  const leg = (d) => L(d, OL, 13) + L(d, '#F0851F', 7.5);
  let s = shadow(48, 68, 34, 3.5);
  s += L('M22 40C6 40 4 24 14 13', OL, 14) + L('M22 40C6 40 4 24 14 13', '#FF9A33', 8.4) + L('M7 30l7 -2M9 21l7 3', '#C9540E', 3) + L('M13 15L14 13', '#FFF0D8', 8.4);
  s += leg('M30 48Q22 58 10 58') + leg('M62 48Q72 58 82 56');
  s += P('M17 40C18 27 36 26 50 29C66 27 74 36 72 46C68 58 50 56 40 55C24 57 16 52 17 40Z', fur, 3.4);
  s += P('M30 51Q46 45 62 51Q48 57 30 51Z', belly);
  s += L('M31 30q4 7 1 12M41 29q4 6 2 11M51 30q3 5 1 9', '#C9540E', 3.4);
  s += leg('M34 52Q34 63 22 65') + leg('M62 52Q70 62 78 66') + C(21, 65, 3.6, '#FFF9F2') + C(79, 66, 3.6, '#FFF9F2') + C(10, 58, 3.4, '#FFF9F2') + C(83, 56, 3.4, '#FFF9F2');
  s += P('M57 22L58 3L72 13ZM80 13L93 5L93 26Z', fur, 3.2) + P('M61 17L61.5 9L68 14ZM83 14L89 10L89.5 20Z', '#FF8C9A');
  s += E(75, 29, 21, 18.5, fur, 3.4);
  s += E(79, 37, 12, 8, belly);
  s += L('M72 12v7M78 12l-1 7M66 14l3 6', '#C9540E', 2.8);
  s += eye(68, 27, 4.6, 6) + eye(85, 27, 4.4, 6) + blush(62, 36, 4.4, 2.6) + blush(92, 36, 3.6, 2.6);
  s += P('M76 33h5l-2.5 3z', '#FF6E80', 1.2) + L('M73 37q3 3 5.5 -1q2.5 4 6 1', OL, 1.8);
  // 偷到的魚
  s += at(79, 44, P('M-9 0C-5 -7 6 -6 10 0C6 6 -5 7 -9 0ZM9 0L17 -6V6Z', vert('loot', '#7FA3CF', '#EAF5FF'), 2) + C(-4, -1, 1.5, OL), 10, .95);
  s += L('M62 34l-9 -2M62 38l-8 2M93 34l5 -2', OL, 1.3) + L('M3 52h9M2 62h6', '#FFF9F2', 2.4);
  return s;
}

const openHand = () => P('M0 -4L3 -5Q7 -12 11.5 -10Q13 -8 10 -4L19 -2.5Q23 -.5 21.5 2.5Q20 6 15 6.5L5 7Q-1 7 -1 2Z', skinG(), 2.6) + L('M9 .4L21 1M9 3.6L18 4', '#D98A6C', 1.3);
function mla(view) {
  const side = view === 'side';
  const suit = ball('suit', '#6D7FC4', '#394A8C', '#222C5E'), hair = ball('slick', '#6C6494', '#2A2350', '#171130');
  const red = vert('sash', '#FF6468', '#E5383B', '#A3122F');
  let s = shadow(48, 121.5, 32, 4.5);
  for (const x of side ? [44, 56] : [38, 58]) s += P(`M${x - 6} 100H${x + 6}L${x + 5} 117H${x - 5}Z`, '#2F3A74', 3) + shoe(x, 116.6, side ? 9.5 : 8.8, '#7A6A8C', '#2A1F3E', side ? 1 : 0);
  if (side) s += arm(42, 79, 34, 96, 9, '#2F3A74');
  s += P(side ? 'M33 74Q48 65 62 74C70 84 70 100 67 109Q48 114 31 108Q27 88 33 74Z' : 'M30 73Q48 65 66 73C76 82 75 100 71 108Q48 115 25 108C21 100 20 82 30 73Z', suit, 3.6);
  if (!side) {
    s += P('M38 70L48 92L58 70Z', '#FFF9F2', 2) + P('M45.5 73H50.5L53 87L48 92L43 87Z', '#FFD23F', 1.8);
    s += P('M38 70L32 80L39 82L48 96L40 71ZM58 70L64 80L57 82L48 96L56 71Z', '#46579E', 1.8);
    s += C(48, 100, 2, '#FFD23F', 1.2);
    s += P('M27 77L38 71L71 101L68 109L58 108Z', red, 2.6) + L('M33 76L65 105', '#FFD23F', 1.6);
    const fx = 31, fy = 77; s += flowers([[fx + 36, fy + 4, 3]]);
    s += P('M62 100l-4 14l5 -3l3 5l3 -12z', red, 2);
    s += arm(31, 81, 22, 99, 10, '#394A8C');
    // 伸手握手：手臂朝前（縮短透視）
    s += L('M66 80Q72 93 76 91', OL, 15) + L('M66 80Q72 93 76 91', '#4A5CA6', 10);
    s += L('M75 86l2 10', '#FFF9F2', 3.6) + at(76.5, 91, openHand(), 14, .84);
  } else {
    s += P('M48 69L64 76L57 90Z', '#FFF9F2', 2) + L('M56 75l4 12', '#FFD23F', 3.4);
    s += P('M37 72L49 69L68 99L67 108L58 106Z', red, 2.6) + L('M43 72L65 104', '#FFD23F', 1.6);
    s += flowers([[62, 80, 2.8]]);
    s += L('M46 81Q55 97 74 91', OL, 15) + L('M46 81Q55 97 74 91', '#4A5CA6', 10);
    s += L('M71 86.5l2 10', '#FFF9F2', 3.4) + at(73, 90, openHand(), 6, .96);
  }
  // 頭
  if (!side) {
    s += ear(20, 45) + ear(76, 45) + headShape('M48 14C69 14 76 28 76 43C76 60 63 72 48 72C33 72 20 60 20 43C20 28 27 14 48 14Z');
    s += P('M20 44C12 16 30 6 48 7C58 2 80 8 79 24Q81 34 76 44Q74 30 66 25Q50 34 32 22Q24 30 20 44Z', hair, 3.2);
    s += L('M34 19Q48 27 66 19M34 13Q50 18 68 13M26 24Q26 17 31 14', '#9C93C8', 1.8) + L('M55 9q9 0 13 5', '#FFFFFF', 2.4, op(.8));
    s += brow(35, 35, 7, 1, OL, 3) + brow(61, 35, 7, -1, OL, 3) + happyEye(35, 45, 6) + happyEye(61, 45, 6) + blush(28, 53) + blush(68, 53);
    s += E(48, 50, 3.4, 2.6, '#F4A889', 1.4);
    s += P('M32 55Q48 60 64 55Q61 69 48 69Q35 69 32 55Z', '#8E2440', 2.4) + P('M34 56.4Q48 61 62 56.4L60 61Q48 65 36 61Z', '#FFFFFF') + L('M42 59v4M48 60v4M54 59v4', '#C9D6E2', 1) + E(48, 66.6, 6, 2, '#FF7C8A');
    s += sparkle(58, 60, 4.5) + sparkle(84, 62, 5) + sparkle(12, 30, 4);
  } else {
    s += headShape('M46 14C66 14 75 28 75 43C76 61 64 72 49 72C34 71 22 60 22 43C22 28 29 14 46 14Z');
    s += P('M24 56C10 40 16 10 40 9C52 2 82 6 80 26Q76 22 68 24Q58 30 50 26Q50 36 42 38Q48 48 36 50Q36 60 24 56Z', hair, 3.2);
    s += L('M26 24Q42 12 66 14M24 36Q34 24 52 18M22 46Q28 38 36 34', '#9C93C8', 1.8) + L('M50 9q14 -2 23 8', '#FFFFFF', 2.4, op(.8));
    s += ear(40, 47) + brow(63, 35, 6.5, -1, OL, 3) + happyEye(63, 45, 5) + blush(58, 53);
    s += P('M54 56Q64 61 74 55Q73 68 64 68Q56 67 54 56Z', '#8E2440', 2.4) + P('M56 57.6Q64 62 73 57L72 61.5Q64 65 58 61.5Z', '#FFFFFF') + E(64, 66, 4, 1.6, '#FF7C8A');
    s += sideNose(74, 50, 4) + sparkle(70, 61, 4) + sparkle(89, 74, 5);
  }
  return s;
}

// ═════════ 客人 60×64 ═════════
// 頭心 (30,28)，身體底部在 y64 平切
function guest(o) {
  const cloth = ball('cloth', ...o.cloth), hair = ball('ghair', ...o.hair);
  const k = o.child ? .9 : 1;
  let s = o.back ? o.back(hair) : '';
  s += P(o.child ? 'M12 64Q12 48 22 46Q30 43 38 46Q48 48 48 64Z' : 'M5 64Q5 46 19 43Q30 39 41 43Q55 46 55 64Z', cloth, 3);
  s += o.wear || '';
  for (const x of o.child ? [17, 43] : [12, 48]) s += C(x, 60, 4.4, skinG(), 2.2);
  let h = E(10.5, 30, 3.6, 4.6, skinG(), 2.4) + E(49.5, 30, 3.6, 4.6, skinG(), 2.4);
  h += P('M30 8C44 8 50 17 50 27C50 40 41 46 30 46C19 46 10 40 10 27C10 17 16 8 30 8Z', skinG(), 3);
  h += o.front(hair);
  h += o.happy ? happyEye(21.5, 30, 3.8) + happyEye(38.5, 30, 3.8) : eye(21.5, 30, 3.6, 4.6, o.lash ? -1 : 0) + eye(38.5, 30, 3.6, 4.6, o.lash ? 1 : 0);
  h += blush(16, 36, 3.8, 2.3) + blush(44, 36, 3.8, 2.3) + E(30, 34, 1.6, 1.1, '#F4A889');
  h += o.mouth || openMouth(30, 37, 4.4, 5);
  h += o.extra ? o.extra(hair) : '';
  return s + (k < 1 ? G(`translate(${30 * (1 - k)} ${46 * (1 - k)}) scale(${k})`, h) : h);
}
const gray = ['#FFFFFF', '#E6E3F0', '#ACA8C8'], dark = ['#66527A', '#322440', '#1C1330'], brown = ['#B5774E', '#7A4430', '#4A2624'];
const guests = {
  '01': { // 阿公
    cloth: ['#9BD0B0', '#4E9C7C', '#2C6A5C'], hair: gray, happy: 1,
    wear: P('M23 42L30 52L37 42Z', '#FFF9F2', 2) + L('M30 52V64', OL, 1.6) + C(33, 56, 1.4, '#FFD23F', .8),
    front: h => P('M11 30Q5 24 10 20Q8 14 16 13Q14 20 16 26ZM49 30Q55 24 50 20Q52 14 44 13Q46 20 44 26Z', h, 2.2) + L('M25 15q5 -2 10 0', '#E5A17F', 1.4) + E(23, 13, 4, 2, '#FFF6EA') +
      P('M15 24q5 -5 11 -1q-5 0 -11 1zM45 24q-5 -5 -11 -1q5 0 11 1z', h, 1.8),
    extra: h => P('M30 36C26 33 21 35 19 39Q25 42 30 39Q35 42 41 39C39 35 34 33 30 36Z', h, 1.8) },
  '02': { // 阿嬤
    cloth: ['#D7B2F0', '#9A62C4', '#64388E'], hair: ['#FFFFFF', '#D8D4EA', '#9C96BE'], happy: 1,
    back: h => C(30, 8.6, 6.8, h, 2.6),
    wear: flowers([[14, 54, 2], [46, 53, 2], [30, 58, 2], [22, 62, 1.6]]) + L('M22 44Q30 52 38 44', '#FFD23F', 2),
    front: h => P('M10 30C7 13 18 7 30 8C43 7 53 13 50 30Q45 25 45 19Q36 22 30 15Q24 22 15 19Q15 25 10 30Z', h, 2.6) + L('M17 14q5 -4 9 -3', '#FFFFFF', 1.8) + C(36, 7, 2.2, '#58B947', 1.4),
    extra: () => ['21.5', '38.5'].map(x => C(+x, 30, 6, 'none', 0, ' stroke="#C9902F" stroke-width="1.6"')).join('') + L('M27.5 29q2.5 -2 5 0', '#C9902F', 1.4) + C(10, 35, 1.8, '#5FD6B0', 1.2) + C(50, 35, 1.8, '#5FD6B0', 1.2) },
  '03': { // 媽媽
    cloth: ['#FFC4B4', '#FF7F6E', '#C9454F'], hair: brown, lash: 1,
    back: h => P('M10 18Q2 36 7 48Q14 52 20 46H40Q46 52 53 48Q58 36 50 18Z', h, 2.8),
    wear: L('M21 43Q30 54 39 43', '#FFF9F2', 2.4),
    front: h => P('M9 32C5 12 18 6 30 7C43 6 55 12 51 32Q45 26 44 17Q34 26 17 22Q14 27 9 32Z', h, 2.6) + L('M18 13q7 -5 16 -3', '#D9A07A', 1.8) + P('M42 12l7 -3v7zM42 12l-4 6h7z', '#FF6468', 1.6),
    extra: () => C(10, 36, 1.8, '#FFD23F', 1.1) + C(50, 36, 1.8, '#FFD23F', 1.1) },
  '04': { // 爸爸
    cloth: ['#A9D4FF', '#4E90E0', '#2F5CAE'], hair: dark,
    wear: P('M22 42L30 47L38 42L40 49L32 49L30 47L28 49L20 49Z', '#FFF9F2', 2) + L('M30 48V64', '#2F5CAE', 1.6) + C(33, 54, 1.2, '#FFF9F2') + C(33, 60, 1.2, '#FFF9F2'),
    front: h => P('M10 27C7 9 22 5 32 7C46 4 55 14 50 28Q46 22 45 17Q32 21 22 15Q14 19 10 27Z', h, 2.6) + L('M22 11q7 -3 15 0', '#8C78A8', 1.6) + brow(21.5, 22.5, 4, .5, OL, 2.2) + brow(38.5, 22.5, 4, -.5, OL, 2.2),
    extra: () => L('M24 44.4l2 1M30 45v1M36 44.4l-2 1', '#B98A7A', 1) },
  '05': { // 小女孩
    cloth: ['#FFD6E6', '#FF86B4', '#D4477F'], hair: dark, child: 1, lash: 1,
    back: h => C(9, 27, 7.4, h, 2.6) + C(51, 27, 7.4, h, 2.6),
    wear: P('M22 45Q26 52 30 47Q34 52 38 45Z', '#FFF9F2', 1.8) + C(30, 56, 2.6, '#FFD23F', 1.3),
    front: h => P('M10 29C8 13 18 7 30 7C42 7 52 13 50 29Q46 22 44 19L38 22L36 18L30 22L25 18L21 22L16 20Q13 23 10 29Z', h, 2.6) + L('M18 13q6 -4 13 -3', '#8C78A8', 1.6) + C(11, 20, 3.2, '#E5383B', 1.6) + C(49, 20, 3.2, '#E5383B', 1.6) },
  '06': { // 小男孩
    cloth: ['#FFE98A', '#FFC12E', '#D9861B'], hair: dark, child: 1,
    wear: L('M23 45Q30 51 37 45', '#E5383B', 2.6) + P('M30 53l2 4h4l-3 3l1 4l-4 -2l-4 2l1 -4l-3 -3h4z', '#E5383B', 1.2),
    front: h => P('M10 28C7 11 20 6 28 9L27 3L35 8L40 5L40 10C50 12 53 20 50 29Q47 22 43 19Q34 23 24 18Q15 20 10 28Z', h, 2.6) + L('M17 14q6 -4 12 -3', '#8C78A8', 1.6),
    mouth: openMouth(30, 36.5, 5.4, 7) + P('M31 37h3v2.4h-3z', '#FFFFFF') },
  '07': { // 時髦阿姨
    cloth: ['#8FF0E0', '#20B8B0', '#127A86'], hair: ['#FF9C7A', '#D9483E', '#8E2238'], lash: 1,
    back: h => [[14, 15, 9.5], [30, 11, 9.5], [46, 15, 9.5], [10.5, 28, 8.5], [49.5, 28, 8.5], [12, 40, 6.5], [48, 40, 6.5]].map(([x, y, r]) => C(x, y, r, h, 2.6)).join(''),
    wear: [22, 26, 30, 34, 38].map((x, i) => C(x, [47, 50, 51, 50, 47][i], 2.2, '#FFF9F2', 1.2)).join(''),
    front: h => P('M10 28C8 14 18 8 30 8C42 8 52 14 50 28Q44 15 36 17Q30 24 16 20Q12 23 10 28Z', h, 2.4) + L('M16 13q8 -6 18 -3', '#FFC4A8', 1.8),
    mouth: P('M24.5 38Q30 36 35.5 38Q34 45 30 45Q26 45 24.5 38Z', '#C21F38', 1.8) + E(30, 42.6, 2.6, 1.2, '#FF8C9A'),
    extra: () => C(10, 37, 3, 'none', 0, ' stroke="#FFD23F" stroke-width="2"') + C(50, 37, 3, 'none', 0, ' stroke="#FFD23F" stroke-width="2"') + L('M16.5 25q5 -3 10 0M33.5 25q5 -3 10 0', '#20B8B0', 1.6) },
  '08': { // 戴棒球帽的叔叔
    cloth: ['#FFFFFF', '#EDEBF4', '#BBB9D6'], hair: dark, happy: 1,
    wear: P('M5 64Q5 47 18 43L22 64ZM55 64Q55 47 42 43L38 64Z', '#8E5629', 2.4) + L('M23 43Q30 49 37 43', '#8FA3B8', 2),
    front: h => P('M10 24L16 22V33L11 30ZM50 24L44 22V33L49 30Z', h, 1.8) +
      P('M10 23C9 8 19 3 30 3C41 3 51 8 50 23Q30 17 10 23Z', ball('capred', '#FF7A72', '#E5383B', '#A3122F'), 2.8) +
      P('M14 21Q30 14 46 21Q48 26 42 26Q30 22 18 26Q12 26 14 21Z', ball('capblue', '#7FB0FF', '#2F6FDE', '#1D479E'), 2.4) +
      C(30, 10, 4.2, '#FFF9F2', 1.6) + C(30, 3.6, 1.8, '#2F6FDE', 1.2),
    extra: () => L('M19 42.6l1 1.4M24 44.6l.6 1.4M36 44.6l-.6 1.4M41 42.6l-1 1.4', '#8A6A80', 1.3) },
};

for (const [id, f] of Object.entries(ings)) save(`ing/${id}`, 64, 64, f);
for (const [id, f] of Object.entries(dishes)) save(`dish/${id}`, 80, 80, f);
for (const [id, [w, h, f]] of Object.entries(items)) save(`item/${id}`, w, h, f);
save('npc/cat-run', 100, 72, cat);
save('npc/mla-front', 96, 128, () => mla('front'));
save('npc/mla-side', 96, 128, () => mla('side'));
for (const [id, o] of Object.entries(guests)) save(`guest/${id}`, 60, 64, () => guest(o));
