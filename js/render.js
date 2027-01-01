// 畫廚房。只讀狀態，不改規則。邏輯座標 1280×848，上面 128 是菜單列，下面每格 80。
import { COLS, ROWS, INGS, DISHES, CHEFS, EVENTS } from './data.js';
import { parse, partsOf, dishOf, needFlip, FUSE, BLAST, SHOW_AT } from './sim.js';

export const W = 1280, H = 848, T = 80, TOP = 128;
const INK = '#2A2350', COLORS = ['#FFC93C', '#5BD1FF', '#8FE36B', '#FF8FC0'];
export const TABLE_COLORS = ['#E5383B', '#2F6FDE', '#2F9E5B', '#8A4FD1'];
const img = {}, waiting = [];
/** SVG 先轉成兩倍大的點陣圖，每格重畫才不會卡；缺圖就給一張空白，不讓畫面停住 */
function raster(i) {
  const c = document.createElement('canvas'), w = i?.naturalWidth || 40, h = i?.naturalHeight || 40; c.width = w * 2; c.height = h * 2;
  if (i) c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c;
}
const wide = (i) => i.naturalWidth || i.width, tall = (i) => i.naturalHeight || i.height;
export function art(name) {
  if (!img[name]) { const i = (img[name] = new Image()); i.src = `assets/${name}.svg`; waiting.push(i.decode().then(() => { img[name] = raster(i); }, () => { console.warn('缺圖', name); img[name] = raster(null); })); }
  return img[name];
}
export function preload() {
  for (const c of Object.keys(CHEFS)) for (const v of ['front', 'back', 'side']) art(`chef/${c}-${v}`);
  for (const [id, g] of Object.entries(INGS)) { art(`ing/${id}`); if (g.cut) art(`ing/${id}-cut`); }
  for (const d of Object.keys(DISHES)) art(`dish/${d}`);
  for (const n of ['counter', 'board', 'trash', 'sink', 'crate', 'wok', 'pot', 'steam', 'grill', 'stand', 'gascrate', 'gas', 'generator', 'drain', 'prop', 'table']) art(`tile/${n}`);
  for (const n of ['item/plate', 'item/plate-dirty', 'item/extinguisher', 'item/gas', 'npc/cat-run', 'npc/mla-front', 'npc/mla-side', 'fx/fire', 'fx/smoke', 'fx/water', 'fx/spark', 'fx/cracker', 'fx/boom', 'npc/child-a', 'npc/child-b', 'ui/crown', 'ui/coin', 'ui/star', 'ui/star-off', ...Object.keys(EVENTS).map((e) => `ui/${e}`)]) art(n);
  for (let i = 1; i <= 8; i++) art(`guest/0${i}`);
  return Promise.all(waiting);
}
const ingArt = (tk) => art(`ing/${tk.replace('*', '')}${tk.endsWith('*') ? '-cut' : ''}`);

export class Renderer {
  constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.dark = document.createElement('canvas'); this.dark.width = W / 2; this.dark.height = H / 2; this.reset(); }
  reset() { this.fx = []; this.pos = {}; this.banner = null; this.t = 0; this.shade = 0; }
  level(level) { this.lv = level; this.map = parse(level); this.reset(); art(`bg/${level.theme}`); }
  size() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (w && (this.cv.width !== w || this.cv.height !== h)) { this.cv.width = w; this.cv.height = h; }
    this.k = this.cv.width / W;
  }
  pop(x, y, text, color = '#fff', size = 30) { this.fx.push({ k: 'text', x, y, text, color, size, t: 0, life: 1.3 }); }
  spark(x, y, n = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 120; this.fx.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: 0.6, s: 16 + Math.random() * 16 }); } }
  shout(what) { this.banner = { ...EVENTS[what], icon: `ui/${what}`, t: 0, life: 2.4 }; }
  note([icon, name, tip]) { art(icon); this.banner = { icon, name, tip, t: 0, life: 4.5 }; }
  center(i) { return [((i % COLS) + 0.5) * T, TOP + (((i / COLS) | 0) + 0.08) * T]; }

  /** o: { me:[座位…], goals, hint:{at,act,text}, exact:{座位:位置} } */
  draw(S, dt, o = {}) {
    const g = this.g; this.size(); this.t += dt; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.lineJoin = 'round';
    g.drawImage(art(`bg/${this.lv.theme}`), 0, 0, W, H);
    this.water(S);
    // 平滑其他人的位置
    const seen = (id, q) => { const p = (this.pos[id] ??= { x: q.x, y: q.y }), f = Math.hypot(q.x - p.x, q.y - p.y) > 2 ? 1 : 1 - Math.exp(-dt * 16); p.x += (q.x - p.x) * f; p.y += (q.y - p.y) * f; return p; };
    const list = [];
    this.map.cells.forEach((c, i) => { if (c && c.type !== 'table') list.push({ y: (((i / COLS) | 0) + 1) * T - 1, f: () => this.cell(S, c, S.cells[i], i, o) }); });
    this.map.tables.forEach((t, k) => list.push({ y: (t.y + 2) * T - 1, f: () => this.table(S.tables[k], t, k, S.env.show > 0) }));
    S.players.forEach((p, i) => { const q = o.exact?.[i] || seen('p' + i, p); list.push({ y: q.y * T + 14, f: () => this.chef(p, q, i, o, S) }); });
    for (const n of S.npc) { const q = seen('n' + n.id, n); list.push({ y: q.y * T + 14, f: () => this.npc(n, q) }); }
    list.sort((a, b) => a.y - b.y).forEach((e) => e.f());
    this.map.tables.forEach((t, k) => this.bubble(S.tables[k], t, k));
    S.cells.forEach((c, i) => c && this.over(S, c, i));
    this.night(S, dt); this.weather(S);
    this.hud(S, o); this.effects(dt);
  }
  water(S) {
    if (!this.map.flow || S.env.flood <= 0.05) return; const g = this.g;
    this.map.flow.forEach((d, i) => { if (d > S.env.flood || !d) return; g.globalAlpha = Math.min(1, S.env.flood - d + 0.3) * 0.85; g.drawImage(art('fx/water'), (i % COLS) * T, TOP + ((i / COLS) | 0) * T + Math.sin(this.t * 2 + i) * 1.5, T, T); });
    g.globalAlpha = 1;
  }
  item(it, x, y, s = 1) {
    const g = this.g, d = (n, w, h = w) => g.drawImage(art(n), x - (w * s) / 2, y - (h * s) / 2, w * s, h * s);
    if (!it) return;
    if (it.k === 'ing') d(`ing/${it.id}${it.cut >= 1 ? '-cut' : ''}`, 52);
    else if (it.k === 'ext') d('item/extinguisher', 54);
    else if (it.k === 'gas') d('item/gas', 52, 65);
    else if (it.k === 'dirty') for (let i = 0; i < it.n; i++) g.drawImage(art('item/plate-dirty'), x - 32 * s, y - 32 * s - i * 7, 64 * s, 64 * s);
    else if (it.k === 'plate') {
      const dish = dishOf(it.on, this.lv.dishes);
      if (dish) return d(`dish/${dish}`, 68);
      d('item/plate', 66);
      it.on.forEach((on, i) => { const [how, what] = on.split(':'); const w = how === 'raw' ? null : this.lv.dishes.find((q) => partsOf(q).length === 1 && partsOf(q)[0].ings.slice().sort().join('+') === what); const a = w ? art(`dish/${w}`) : ingArt(what.split('+')[0]); g.drawImage(a, x - 20 * s + (i - (it.on.length - 1) / 2) * 24, y - 20 * s, 40 * s, 40 * s); });
    }
  }
  cell(S, c, st, i, o) {
    const g = this.g, x = (i % COLS) * T, y = TOP + ((i / COLS) | 0) * T - 32, cx = x + 40, cy = y + 38;
    g.drawImage(art(`tile/${c.type}`), x, y, T, 112);
    if (c.type === 'crate') this.item({ k: 'ing', id: c.ing }, cx, cy - 2, 1.08);
    if (c.type === 'gascrate') this.item({ k: 'gas' }, cx, cy - 6, 0.85);
    if (c.type === 'sink') { for (let k = 0; k < st.clean; k++) g.drawImage(art('item/plate'), x + 2, y + 12 - k * 5, 46, 46); for (let k = 0; k < st.dirty; k++) g.drawImage(art('item/plate-dirty'), x + 34, y + 18 - k * 5, 44, 44); }
    if (c.type === 'generator' && S.env.dark) { g.fillStyle = Math.sin(this.t * 8) > 0 ? '#FF4B4B' : '#7a1020'; g.beginPath(); g.arc(x + 64, y + 14, 6, 0, 7); g.fill(); }
    if (st.on?.length) {
      const dish = st.prog >= 1 && !st.burnt && Object.keys(DISHES).find((d) => partsOf(d).length === 1 && partsOf(d)[0].cook === c.type && partsOf(d)[0].ings.slice().sort().join() === [...st.on].sort().join());
      const wob = S.env.gas && !st.burnt ? Math.sin(this.t * 14 + i) * 1.2 : 0;
      if (st.burnt) g.filter = 'brightness(.28)';
      if (dish) g.drawImage(art(`dish/${dish}`), cx - 27, cy - 28 + wob, 54, 54); else st.on.forEach((tk, k) => { const n = st.on.length, w = n > 1 ? 32 : 40; g.drawImage(ingArt(tk), cx - w / 2 + (k - (n - 1) / 2) * 17, cy - w / 2 + (k % 2) * 7 + wob, w, w); });
      g.filter = 'none';
      if (S.env.gas && !st.burnt && !st.fire) { g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 3; k++) { const u = (this.t * 0.7 + k / 3 + i * 0.13) % 1; g.globalAlpha = 0.5 * (1 - u); g.beginPath(); g.arc(cx + Math.sin(u * 5 + k * 2) * 10, cy - 14 - u * 34, 5 + u * 8, 0, 7); g.fill(); } g.globalAlpha = 1; }
      if (st.burnt) { const u = (this.t * 0.6 + i * 0.1) % 1; g.globalAlpha = 1 - u; g.drawImage(art('fx/smoke'), cx - 24, cy - 40 - u * 26, 48, 48); g.globalAlpha = 1; }
    }
    if (st.item) this.item(st.item, cx, cy - 2);
    const target = o.focus?.find((f) => f.at === i);
    if (target) { g.strokeStyle = target.color; g.lineWidth = 5; g.beginPath(); g.roundRect(x + 3, y + 3, T - 6, 72, 12); g.stroke(); }
  }
  bar(x, y, v, color, w = 58) {
    const g = this.g; g.fillStyle = INK; g.beginPath(); g.roundRect(x - w / 2 - 3, y - 8, w + 6, 16, 8); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2, y - 5, w, 10, 5); g.fill();
    if (v > 0.02) { g.fillStyle = color; g.beginPath(); g.roundRect(x - w / 2, y - 5, Math.max(10, w * Math.min(1, v)), 10, 5); g.fill(); }
  }
  over(S, c, i) { // 疊在所有人上面的進度條、火
    const g = this.g, [x, y] = this.center(i);
    if (c.fire) { const s = 0.8 + c.fire * 0.35 + Math.sin(this.t * 13 + i) * 0.05; g.drawImage(art('fx/fire'), x - 40 * s, y + 26 - 96 * s, 80 * s, 96 * s); return; }
    if (c.on?.length && !c.burnt) {
      const flip = needFlip(this.map.cells[i].type, c);
      if (c.prog < 1) this.bar(x, y - 44, c.prog, S.env.gas ? '#58B947' : '#9aa');
      if (flip) { const hot = c.over > S.env.grace - 3.5; g.fillStyle = hot && Math.sin(this.t * 16) < 0 ? '#E5383B' : '#FF8A1F'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 32, y - 30 + Math.sin(this.t * 6) * 3, 64, 30, 10); g.fill(); g.stroke(); this.text('翻面', x, y - 14 + Math.sin(this.t * 6) * 3, 22, '#fff', null); }
      else if (c.prog >= 1) { const hot = c.over > S.env.grace - 3.5; if (hot && Math.sin(this.t * 16) < 0) return; g.fillStyle = hot ? '#E5383B' : '#2F9E5B'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x + 24, y - 34, 15, 0, 7); g.fill(); g.stroke(); this.text(hot ? '!' : '✓', x + 24, y - 33, 20, '#fff', null); }
    }
    if (c.item?.k === 'ing' && c.item.cut > 0 && c.item.cut < 1) this.bar(x, y - 40, c.item.cut, '#FFC93C');
    if (c.w > 0) this.bar(x, y - 44, c.w, '#5BD1FF');
  }
  table(t, at, k, show) {
    const g = this.g, x = at.x * T, y = TOP + at.y * T, jump = t.eat > 0 || show ? Math.abs(Math.sin(this.t * 6)) * 4 : 0;
    [[8, -42], [50, -54], [92, -42]].forEach(([dx, dy], n) => { const id = 1 + ((k * 3 + n) % 8); g.drawImage(art(`guest/0${id}`), x + dx, y + dy - jump * (n % 2 ? 1 : 0.6) + (t.mad ? Math.sin(this.t * 30) * 2 : 0), 58, 62); });
    g.drawImage(art('tile/table'), x, y - 22, 160, 190);
    if (t.dish) g.drawImage(art(`dish/${t.dish}`), x + 42, y + 6, 76, 76);
    for (let n = 0; n < t.dirty; n++) g.drawImage(art('item/plate-dirty'), x + 46, y + 14 - n * 7, 66, 66);
    g.fillStyle = TABLE_COLORS[k]; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(x + 80, y + 112, 19, 0, 7); g.fill(); g.stroke(); this.text(String(k + 1), x + 80, y + 113, 24, '#fff', null);
  }
  bubble(t, at, k) {
    const g = this.g, x = at.x * T + 80, y = Math.max(TOP + 44, TOP + at.y * T - 28);
    if (t.mad) return this.text('不等了！', x, y, 26, '#fff', '#E5383B');
    if (!t.order) return;
    const r = t.order.left / t.order.max, bob = Math.sin(this.t * 3 + k) * 2, shake = r < 0.25 ? Math.sin(this.t * 40) * 2 : 0;
    g.save(); g.translate(x + shake, y + bob); g.fillStyle = t.order.vip ? '#FFD23F' : '#fff'; g.strokeStyle = r < 0.25 ? '#E5383B' : INK; g.lineWidth = 4;
    g.beginPath(); g.roundRect(-38, -38, 76, 76, 20); g.fill(); g.stroke(); g.fillStyle = t.order.vip ? '#FFD23F' : '#fff'; g.beginPath(); g.moveTo(-9, 36); g.lineTo(0, 50); g.lineTo(9, 36); g.fill();
    g.drawImage(art(`dish/${t.order.dish}`), -32, -37, 64, 64); this.bar(0, 28, r, r > 0.5 ? '#58B947' : r > 0.25 ? '#FFC93C' : '#E5383B', 54); if (t.order.vip) g.drawImage(art('ui/crown'), 16, -56, 36, 36); g.restore();
  }
  chef(p, q, i, o, S) {
    const g = this.g, x = q.x * T, y = TOP + q.y * T + 16, fx = o.exact?.[i]?.fx ?? p.fx, fy = o.exact?.[i]?.fy ?? p.fy;
    const side = Math.abs(fx) > Math.abs(fy) * 1.05, view = side ? 'side' : fy < 0 ? 'back' : 'front';
    const run = p.mv ? Math.abs(Math.sin(this.t * 13 + i)) * 6 : 0, tilt = p.mv ? Math.sin(this.t * 13 + i) * 0.05 : 0, work = p.act ? Math.abs(Math.sin(this.t * 16)) * 4 : 0;
    g.fillStyle = 'rgba(42,35,80,.28)'; g.beginPath(); g.ellipse(x, y, 27, 9, 0, 0, 7); g.fill();
    g.strokeStyle = COLORS[p.slot % 4]; g.lineWidth = o.me?.includes(i) ? 5 : 2.5; g.beginPath(); g.ellipse(x, y, 31, 12, 0, 0, 7); g.stroke();
    const hold = () => {
      if (!p.hold) return; const hx = side ? Math.sign(fx) * 25 : 0, hy = -34 - run * 0.6 + (view === 'back' ? -8 : 0); this.item(p.hold, hx, hy, 0.92);
      if (view !== 'back') { g.fillStyle = CHEFS[p.chef]?.skin || '#FFD3AE'; g.strokeStyle = INK; g.lineWidth = 3; for (const s of side ? [0] : [-24, 24]) { g.beginPath(); g.arc(hx + s, hy + 12, 7, 0, 7); g.fill(); g.stroke(); } }
    };
    g.save(); g.translate(x + (p.stun ? Math.sin(this.t * 40) * 2 : 0), y); if (view === 'back') hold();
    g.save(); g.rotate(tilt); if (side && fx < 0) g.scale(-1, 1); if (p.dash > 0) g.scale(1.12, 0.9);
    g.drawImage(art(`chef/${p.chef}-${view}`), -41, -104 - run + work, 82, 109); g.restore(); if (view !== 'back') hold(); g.restore();
    if (p.act && p.hold?.k === 'ext') { g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 9; k++) { const u = (this.t * 3 + k / 9) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.arc(x + fx * (30 + u * 90) + Math.sin(k * 7) * u * 26, y - 40 + fy * (20 + u * 80) + Math.cos(k * 5) * u * 20, 6 + u * 16, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const at = p.act?.at; if (p.act && p.hold?.k !== 'ext' && at >= 0 && !S.cells[at].item && !S.cells[at].dirty) this.bar(x, y - 122, p.act.t, '#FFC93C');
    if (p.stun) this.text({ kids: '唉唷！', boom: '嚇死人！' }[p.why] || '拜託拜託！', x, y - 128, 22, '#fff', '#E5383B');
    else if (S.players.length > 1) this.text(p.name, x, y - 116, 17, '#fff', INK);
  }
  npc(n, q) {
    const g = this.g, x = q.x * T, y = TOP + q.y * T + 16;
    if (n.k === 'boom') {
      if (n.t < 0) return; const u = n.t / FUSE;
      if (u >= 1) { const s = 150 + (n.t - FUSE) * 240; g.globalAlpha = Math.max(0, 1 - (n.t - FUSE) / 0.45); g.drawImage(art('fx/boom'), x - s / 2, y - 16 - s / 2, s, s); g.globalAlpha = 1; return; }
      g.fillStyle = `rgba(229,56,59,${0.12 + 0.2 * u})`; g.strokeStyle = '#E5383B'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 16, BLAST * T, BLAST * T * 0.9, 0, 0, 7); g.fill(); g.stroke();
      g.drawImage(art('fx/cracker'), x - 30 + Math.sin(this.t * 40) * 2 * u, y - 48, 60, 60); return;
    } g.fillStyle = 'rgba(42,35,80,.28)'; g.beginPath(); g.ellipse(x, y, 28, 9, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); if (n.fx < 0) g.scale(-1, 1);
    if (n.k === 'kids') { g.rotate(Math.sin(this.t * 16 + n.id) * 0.09); g.drawImage(art(n.look ? 'npc/child-b' : 'npc/child-a'), -34, -86 - Math.abs(Math.sin(this.t * 13 + n.id)) * 9, 68, 91); } else if (n.k === 'cat') { g.rotate(Math.sin(this.t * 18) * 0.08); g.drawImage(art('npc/cat-run'), -46, -62 - Math.abs(Math.sin(this.t * 14)) * 6, 92, 66); if (n.hold) this.item(n.hold, 40, -30, 0.7); } else { g.rotate(Math.sin(this.t * 9) * 0.05); g.drawImage(art(n.w > 0 ? 'npc/mla-side' : 'npc/mla-side'), -42, -106, 84, 112); }
    g.restore();
  }
  night(S, dt) {
    this.shade += ((S.env.dark ? 1 : 0) - this.shade) * Math.min(1, dt * 6); if (this.shade < 0.02) return;
    const c = this.dark.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = `rgba(12,10,38,${0.94 * this.shade})`; c.fillRect(0, 0, W / 2, H / 2); c.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => { const q = c.createRadialGradient(x / 2, y / 2, r / 8, x / 2, y / 2, r / 2); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(0.6, `rgba(0,0,0,${a * 0.75})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, W / 2, H / 2); };
    S.players.forEach((p, i) => { const q = this.pos['p' + i] || p; hole(q.x * T, TOP + q.y * T - 24, 185); });
    S.cells.forEach((s, i) => { if (s?.fire) hole(...this.center(i), 220); else if (this.map.cells[i]?.type === 'generator') hole(...this.center(i), 90, 0.8); else if (s?.on?.length) hole(...this.center(i), 75, 0.6); });
    this.g.drawImage(this.dark, 0, 0, W, H);
  }
  weather(S) {
    const g = this.g;
    if (S.env.show > 0) { // 花車：彩色燈光掃過全場
      const a = Math.min(1, S.env.show); g.save(); g.globalCompositeOperation = 'screen';
      ['#FF4FA3', '#3FC8FF', '#FFD23F', '#7CFF6B'].forEach((c, i) => { const x = W * (0.15 + i * 0.23), e = x + Math.sin(this.t * 1.7 + i * 1.9) * 330; const q = g.createLinearGradient(0, TOP, 0, H); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); g.globalAlpha = 0.3 * a; g.fillStyle = q; g.beginPath(); g.moveTo(x - 16, TOP - 30); g.lineTo(x + 16, TOP - 30); g.lineTo(e + 130, H); g.lineTo(e - 130, H); g.fill(); });
      g.restore(); g.globalAlpha = a;
      for (let i = 0; i < 46; i++) { g.fillStyle = ['#FF4FA3', '#3FC8FF', '#FFD23F', '#fff'][i % 4]; const y = TOP + ((i * 173 + this.t * (90 + (i % 5) * 24)) % (H - TOP)), x = (i * 311) % W + Math.sin(this.t * 2 + i) * 18; g.fillRect(x, y, 9 * Math.abs(Math.cos(this.t * 4 + i)) + 2, 7); } g.globalAlpha = 1;
    }
    if (S.env.flooding) { g.strokeStyle = 'rgba(200,225,255,.4)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 70; i++) { const x = (i * 137 + this.t * 160) % (W + 80), y = (i * 211 + this.t * 1100) % H; g.moveTo(x, y); g.lineTo(x - 7, y + 26); } g.stroke(); }
    if (S.env.wind) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 16; i++) { const u = (this.t * 0.9 + i * 0.37) % 1.3, x = S.env.wind > 0 ? u * W - 150 : W - u * W + 150, y = TOP + 30 + ((i * 97) % (ROWS * T - 60)); g.moveTo(x, y); g.quadraticCurveTo(x + 50 * S.env.wind, y - 14, x + 110 * S.env.wind, y); } g.stroke(); g.lineCap = 'butt'; }
  }
  text(s, x, y, size, color, edge, align = 'center') {
    const g = this.g; g.font = `${size}px Huninn, "Microsoft JhengHei", sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    if (edge) { g.strokeStyle = edge; g.lineWidth = size * 0.28; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y);
  }
  hud(S, o) {
    const g = this.g, open = S.tables.map((t, k) => ({ t, k })).filter((q) => q.t.order).sort((a, b) => a.t.order.id - b.t.order.id);
    open.forEach(({ t, k }, n) => {
      const x = 10 + n * 212, r = t.order.left / t.order.max, parts = partsOf(t.order.dish);
      g.fillStyle = t.order.vip ? '#FFE48A' : '#FFF9F2'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(x, 6, 204, 88, 12); g.fill(); g.stroke();
      g.fillStyle = TABLE_COLORS[k]; g.beginPath(); g.roundRect(x + 2, 8, 30, 84, [10, 0, 0, 10]); g.fill(); this.text(String(k + 1), x + 17, 48, 26, '#fff', null); if (t.order.vip) g.drawImage(art('ui/crown'), x + 3, 10, 28, 28);
      g.drawImage(art(`dish/${t.order.dish}`), x + 34, 10, 58, 58);
      if (parts.length === 1) { this.steps(parts[0], x + 94, 27, parts[0].ings.length > 2 ? 33 : 38); this.cookIcon(parts[0].cook, x + 134, 58, 28); } else if (parts.length > 2) parts.forEach((p, j) => { const cx = x + 112 + j * 34; this.steps(p, cx - 16, p.cook ? 25 : 40, 32); if (p.cook) this.top(p.cook, cx - 14, 43, 28, 27); });
      else parts.forEach((p, j) => { this.steps(p, x + 96, 22 + j * 30, 26); if (p.cook) this.cookIcon(p.cook, x + 134, 22 + j * 30, 24); });
      this.bar(x + 118, 82, r, r > 0.5 ? '#58B947' : r > 0.25 ? '#FFC93C' : '#E5383B', 156);
    });
    // 錢和時間
    const x = W - 416; g.fillStyle = 'rgba(42,35,80,.86)'; g.beginPath(); g.roundRect(x, 6, 330, 88, 16); g.fill();
    g.drawImage(art('ui/coin'), x + 12, 14, 38, 38); this.text(String(S.money), x + 56, 34, 34, '#fff', null, 'left');
    if (S.env.show > 0) this.text(`花車！小費加倍 ${Math.ceil(S.env.show)}`, x + 16, 74, 19, '#FF9BD0', null, 'left');
    else if (S.combo > 1) this.text(`小費×${Math.min(4, S.combo)}　再 ${SHOW_AT - (S.combo % SHOW_AT)} 道花車`, x + 16, 74, 19, '#FFD23F', null, 'left');
    else if (o.goals) { const n = o.goals.findIndex((v) => S.money < v); this.text(n < 0 ? '三星達成！' : `再 ${o.goals[n] - S.money} 元 ${n + 1} 星`, x + 16, 74, 19, '#CFE1FF', null, 'left'); }
    if (o.goals) for (let i = 0; i < 3; i++) g.drawImage(art(S.money >= o.goals[i] ? 'ui/star' : 'ui/star-off'), x + 222 + i * 33, 56, 32, 32);
    if (S.left !== null) { const s = Math.ceil(S.left), low = s <= 30; this.text(`${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`, x + 270, 33, 38, low && Math.sin(this.t * 10) > 0 ? '#FF7B7B' : '#fff', null); } else this.text(`氣走 ${S.lost}/5`, x + 262, 34, 26, S.lost > 2 ? '#FF7B7B' : '#fff', null);
    if (o.hint && !this.banner) {
      const [hx, hy] = o.hint.xy || this.center(o.hint.at), b = Math.abs(Math.sin(this.t * 5)) * 12; g.fillStyle = '#FFD23F'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(hx, hy - 34 - b); g.lineTo(hx - 17, hy - 60 - b); g.lineTo(hx - 7, hy - 60 - b); g.lineTo(hx - 7, hy - 84 - b); g.lineTo(hx + 7, hy - 84 - b); g.lineTo(hx + 7, hy - 60 - b); g.lineTo(hx + 17, hy - 60 - b); g.closePath(); g.fill(); g.stroke();
      this.text(o.hint.text, W / 2, H - 34, 28, '#fff', INK);
    }
    const b = this.banner; if (b) { b.t += 1 / 60; const a = b.t < 0.2 ? b.t / 0.2 : b.t > b.life ? Math.max(0, 1 - (b.t - b.life) / 0.3) : 1; g.globalAlpha = a; g.fillStyle = 'rgba(42,35,80,.9)'; g.beginPath(); g.roundRect(330, H - 92, 620, 82, 20); g.fill(); const im = art(b.icon), ratio = wide(im) / tall(im) || 1, iw = Math.min(84, 72 * ratio), ih = iw / ratio; g.drawImage(im, 380 - iw / 2, H - 51 - ih / 2, iw, ih); this.text(b.name, 432, H - 66, 34, '#FFD23F', null, 'left'); this.text(b.tip, 432, H - 31, 23, '#fff', null, 'left'); g.globalAlpha = 1; if (b.t > b.life + 0.3) this.banner = null; }
  }
  steps(p, x, y, s) { p.ings.forEach((tk, j) => this.g.drawImage(ingArt(tk), x + j * (s + 3), y - s / 2, s, s)); }
  cookIcon(cook, x, y, s) { const g = this.g; this.text('↓', x - 22, y, 20, INK, null); this.top(cook, x - s / 2, y - s / 2, s * 1.15, s * 1.1); }
  top(cook, x, y, w, h) { const i = art(`tile/${cook}`), k = wide(i) / 80; if (k) this.g.drawImage(i, 0, 0, 80 * k, 76 * k, x, y, w, h); } // 只畫檯面
  effects(dt) {
    const g = this.g; this.fx = this.fx.filter((f) => (f.t += dt) < f.life);
    for (const f of this.fx) { const u = f.t / f.life; g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1; if (f.k === 'text') this.text(f.text, f.x, f.y - 50 * Math.min(1, u * 1.5), f.size, f.color, INK); else { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; g.drawImage(art('fx/spark'), f.x - f.s / 2, f.y - f.s / 2, f.s, f.s); } }
    g.globalAlpha = 1;
  }
}
