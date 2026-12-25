// 共用零件。id 裡的 @ 由產生器換成「資料夾-檔名-」。
export const O = '#2A2350';
const n = v => Math.round(v * 10) / 10;
const stops = cs => cs.map((c, i) => {
  const [col, op, at] = Array.isArray(c) ? c : [c];
  return `<stop offset="${at ?? Math.round(i / (cs.length - 1) * 100) / 100}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`;
}).join('');
export const lin = (id, cs, x2 = 0, y2 = 1) => `<linearGradient id="@${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(cs)}</linearGradient>`;
export const rad = (id, cs, cx = .35, cy = .3, r = .75) => `<radialGradient id="@${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(cs)}</radialGradient>`;
export const g = id => `url(#@${id})`;
const at = o => Object.entries(o).map(([k, v]) => ` ${k.replace(/_/g, '-')}="${v}"`).join('');
export const rect = (x, y, w, h, fill, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${at(o)}/>`;
export const circ = (cx, cy, r, fill, o = {}) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${at(o)}/>`;
export const ell = (cx, cy, rx, ry, fill, o = {}) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${at(o)}/>`;
export const path = (d, fill, o = {}) => `<path d="${d}" fill="${fill}"${at(o)}/>`;
export const line = (d, stroke, w, o = {}) => path(d, 'none', { stroke, stroke_width: w, stroke_linecap: 'round', stroke_linejoin: 'round', ...o });
export const ol = (w = 2.5) => ({ stroke: O, stroke_width: w, stroke_linejoin: 'round', stroke_linecap: 'round' });
export const grp = (body, o = {}) => `<g${at(o)}>${body}</g>`;
export const tf = (x, y, s = 1, r = 0) => ({ transform: `translate(${n(x)} ${n(y)})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}` });
export const use = (id, x, y, s = 1, o = {}) => `<use href="#@${id}" ${at({ ...tf(x, y, s), ...o }).trim()}/>`;
export const def = (id, body) => `<g id="@${id}">${body}</g>`;
// 香腸手臂／腿：先畫深色粗線，再疊顏色
export const limb = (d, w, col, o = 4) => line(d, O, w + o * 2) + line(d, col, w);
export const star = (cx, cy, R, r, fill, o = {}) => path('M' + Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R;
  return `${n(cx + Math.cos(a) * k)} ${n(cy + Math.sin(a) * k)}`;
}).join('L') + 'Z', fill, o);
export const spark = (x, y, r, fill = '#FFF9F2', o = {}) => path(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, fill, o);
export const flame = (x, y, s, body = true) => grp(
  path('M0 0C-22 0-34-14-30-32C-27-46-16-48-17-64C-6-58-2-50-3-42C4-52 2-68-4-78C16-70 27-52 24-36C29-39 31-45 30-51C42-32 36 0 0 0Z', '#FF8A1F', body ? ol(3 / s) : {})
  + path('M0-3C-15-3-21-14-17-26C-13-34-7-36-6-46C3-38 5-30 4-24C8-27 11-32 11-37C22-22 19-3 0-3Z', '#FFD23F')
  + path('M1-5C-7-5-10-11-7-18L1-28C5-20 10-16 9-11C8-7 5-5 1-5Z', '#FFF6C4'), tf(x, y, s));
