// 廚房規則：純計算，不碰畫面。房主跑這個，客人只收 S（可直接轉 JSON）。
import { COLS, ROWS, INGS, DISHES, LEGEND } from './data.js';

export const SPEED = 4.7, R = 0.3, EAT = 7, CHOP = 1.7, WASH = 1.5, GRACE = 8, FLAME = 6, SHOVE = 1.35, SHOW = 12, SHOW_AT = 6, FUSE = 2.4, BLAST = 1.35;
const COOKER = new Set(['wok', 'pot', 'steam', 'grill']);
const FLAT = new Set(['counter', 'board']);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const token = (it) => it.id + (it.cut >= 1 ? '*' : '');
const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
const inside = (a, b) => { const left = [...b]; return a.every((x) => { const i = left.indexOf(x); if (i < 0) return false; left.splice(i, 1); return true; }); };

/** 烤架烤到一半、等人翻面 */
export const needFlip = (type, c) => type === 'grill' && c.on.length > 0 && !c.burnt && !c.turn && c.prog >= 0.5;

/** 地圖文字 → 格子與圓桌 */
export function parse(level) {
  const cells = [], tables = [], seen = {};
  level.map.forEach((row, y) => [...row].forEach((ch, x) => {
    const i = y * COLS + x;
    if (/[1-4]/.test(ch)) {
      cells[i] = { type: 'table', table: Number(ch) - 1 };
      if (!seen[ch]) { seen[ch] = true; tables[ch - 1] = { x, y, cells: [] }; }
      const t = tables[ch - 1]; t.x = Math.min(t.x, x); t.y = Math.min(t.y, y); t.cells.push(i);
    } else if (ch === '.') cells[i] = null;
    else if (INGS[LEGEND[ch]]) cells[i] = { type: 'crate', ing: LEGEND[ch] };
    else cells[i] = { type: LEGEND[ch] };
  }));
  const solid = cells.map((c) => !!c);
  const drain = cells.findIndex((c) => c?.type === 'drain');
  return { cells, tables, solid, flow: drain < 0 ? null : flowFrom(solid, drain) };
}
function flowFrom(solid, start) {
  const d = Array(COLS * ROWS).fill(Infinity); d[start] = 0;
  for (const q = [start]; q.length;) { const i = q.shift(); for (const j of around(i)) if (!solid[j] && d[j] === Infinity) { d[j] = d[i] + 1; q.push(j); } }
  return d;
}
export function around(i) {
  const x = i % COLS, y = (i / COLS) | 0, out = [];
  if (x > 0) out.push(i - 1); if (x < COLS - 1) out.push(i + 1); if (y > 0) out.push(i - COLS); if (y < ROWS - 1) out.push(i + COLS);
  return out;
}
export const cellAt = (x, y) => clamp(Math.floor(y), 0, ROWS - 1) * COLS + clamp(Math.floor(x), 0, COLS - 1);

/** 走路。客人端也用同一支先預測自己的位置。 */
export function walk(p, dx, dy, dt, map, env) {
  const m = Math.hypot(dx, dy);
  if (m > 1) { dx /= m; dy /= m; }
  if (m > 0.2 && !(p.dash > 0)) { const k = Math.hypot(dx, dy); p.fx = dx / k; p.fy = dy / k; }
  let v = SPEED * (env.run || 1);
  if (p.hold?.k === 'gas') v *= 0.68;
  if (map.flow && env.flood > 0 && map.flow[cellAt(p.x, p.y)] <= env.flood) v *= 0.52;
  let vx = dx * v, vy = dy * v;
  if (p.dash > 0) { vx = p.fx * 11; vy = p.fy * 11; p.dash -= dt; }
  if (p.stun > 0) { vx = 0; vy = 0; }
  if (env.wind) vx += env.wind * SHOVE;
  push(p, vx * dt, vy * dt, map);
}
function push(p, ax, ay, map) {
  p.x += ax; settle(p, map); p.y += ay; settle(p, map);
}
function settle(p, map) {
  p.x = clamp(p.x, R, COLS - R); p.y = clamp(p.y, R, ROWS - R);
  const cx = Math.floor(p.x), cy = Math.floor(p.y);
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || !map.solid[y * COLS + x]) continue;
    const nx = clamp(p.x, x, x + 1), ny = clamp(p.y, y, y + 1), ox = p.x - nx, oy = p.y - ny, d = Math.hypot(ox, oy);
    if (d >= R) continue;
    if (d > 1e-6) { p.x = nx + (ox / d) * R; p.y = ny + (oy / d) * R; }
    else { // 整個人陷在檯子裡：往最近的邊推出去
      const e = [[p.x - x, -1, 0], [x + 1 - p.x, 1, 0], [p.y - y, 0, -1], [y + 1 - p.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      p.x += e[1] * (e[0] + R); p.y += e[2] * (e[0] + R);
    }
  }
}
/** 面前的檯子 */
export function facing(p, map) {
  let best = -1, top = -9;
  const cx = Math.floor(p.x), cy = Math.floor(p.y);
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS || !map.solid[y * COLS + x]) continue;
    const ox = clamp(p.x, x + 0.15, x + 0.85) - p.x, oy = clamp(p.y, y + 0.15, y + 0.85) - p.y, d = Math.hypot(ox, oy);
    if (d > 0.95) continue;
    const dot = d < 1e-6 ? 1 : (ox * p.fx + oy * p.fy) / d, score = dot - d * 0.8;
    if (dot > 0.45 && score > top) { top = score; best = y * COLS + x; }
  }
  return best;
}

export const partsOf = (dish) => DISHES[dish].parts;
/** 盤子上的東西 → 菜名（沒湊齊就是 null） */
export function dishOf(on, dishes) {
  return dishes.find((d) => { const ps = partsOf(d); return ps.length === on.length && same(on, ps.map(partKey)); }) || null;
}
export const partKey = (p) => (p.cook || 'raw') + ':' + [...p.ings].sort().join('+');
const plateOk = (on, dishes) => dishes.some((d) => inside(on, partsOf(d).map(partKey)));

export class Sim {
  constructor(level, players, { rng = Math.random, pace, gear = {} } = {}) {
    const lv = (k) => clamp(Math.floor(gear[k]) || 0, 0, 3);
    this.fast = { chop: 1 + lv('knife') * 0.15, cook: 1 + lv('stove') * 0.08, tip: 1 + lv('mouth') * 0.15 };
    this.level = level; this.rng = rng; this.map = parse(level); this.n = players.length;
    // 人少就點得慢、等得久
    this.pace = pace ?? [0, 1, 0.72, 0.56, 0.47][this.n];
    this.events = []; this.seen = {}; this.seq = 0; this.orders = 0; this.nextOrder = 2; this.nextEvent = 24 + rng() * 6; this.bag = [];
    this.cooks = level.dishes.flatMap((d) => partsOf(d).filter((p) => p.cook));
    this.S = {
      t: 0, left: level.endless ? null : level.secs, money: 0, tips: 0, combo: 0, best: 0, served: 0, lost: 0, over: false,
      env: { flood: 0, flooding: false, dark: false, gas: true, wind: 0, windT: 0, show: 0, run: 1 + lv('shoes') * 0.05, grace: GRACE + lv('lid') * 2 }, npc: [],
      cells: this.map.cells.map((c) => {
        if (!c) return null;
        if (COOKER.has(c.type)) return { on: [], prog: 0, over: 0, burnt: false, turn: false, fire: 0 };
        if (c.type === 'sink') return { clean: level.plates + lv('plates'), dirty: 0, w: 0, fire: 0 };
        if (c.type === 'stand') return { item: { k: 'ext' }, fire: 0 };
        return { item: null, w: 0, fire: 0 };
      }),
      tables: this.map.tables.map(() => ({ order: null, eat: 0, dish: null, dirty: 0, mad: 0 })),
      players: [],
    };
    const spots = this.spawns();
    this.S.players = players.map((p, i) => ({ ...spots[i], slot: p.slot, name: p.name, chef: p.chef, bot: !!p.bot, fx: 0, fy: 1, hold: null, act: null, dash: 0, cool: 0, stun: 0, safe: 0, mv: false }));
    this.stats = players.map(() => ({ served: 0, washed: 0, fixed: 0, gas: 0, fires: 0, cat: 0, shaken: 0, chopped: 0 }));
    this.burned = false;
  }
  spawns() {
    const free = this.map.solid.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0 && around(i).filter((j) => !this.map.solid[j]).length >= 3);
    const mid = free.sort((a, b) => Math.hypot((a % COLS) - 6, ((a / COLS) | 0) - 4) - Math.hypot((b % COLS) - 6, ((b / COLS) | 0) - 4));
    const out = [];
    for (const i of mid) { const s = { x: (i % COLS) + 0.5, y: ((i / COLS) | 0) + 0.5 }; if (out.every((o) => Math.hypot(o.x - s.x, o.y - s.y) >= 1)) out.push(s); if (out.length === 4) break; }
    return out;
  }
  say(k, d = {}) { this.events.push({ k, ...d }); }
  type(i) { return this.map.cells[i]?.type; }

  /** ins[i] = { x, y, grab, work, dash }，後三個是這一格新按下的 */
  step(dt, ins) {
    const S = this.S; if (S.over) return;
    S.t += dt;
    S.players.forEach((p, i) => this.player(p, i, ins[i] || {}, dt));
    for (let a = 0; a < S.players.length; a++) for (let b = a + 1; b < S.players.length; b++) {
      const p = S.players[a], q = S.players[b], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, o = 0.55 - d;
      if (o > 0) { push(p, (-dx / d) * o * 0.5, (-dy / d) * o * 0.5, this.map); push(q, (dx / d) * o * 0.5, (dy / d) * o * 0.5, this.map); }
    }
    this.cook(dt); this.tables(dt); this.env(dt); this.npcs(dt);
    if (S.left !== null) { S.left -= dt; if (S.left <= 0) { S.left = 0; this.finish(); } } else if (S.lost >= 5) this.finish();
  }
  finish() { this.S.over = true; this.say('over'); }

  player(p, i, inp, dt) {
    const S = this.S, x = Number(inp.x) || 0, y = Number(inp.y) || 0;
    p.stun = Math.max(0, p.stun - dt); p.safe = Math.max(0, p.safe - dt); p.cool = Math.max(0, p.cool - dt);
    p.mv = Math.hypot(x, y) > 0.2 && !p.stun;
    if (inp.dash && !p.cool && !p.stun) { if (p.mv) { const m = Math.hypot(x, y); p.fx = x / m; p.fy = y / m; } p.dash = 0.17; p.cool = 0.75; this.say('dash', { p: i }); }
    walk(p, x, y, dt, this.map, S.env);
    if (p.stun) { p.act = null; return; }
    const at = facing(p, this.map);
    if (inp.grab) { p.act = null; this.grab(p, i, at); }
    const kids = inp.work ? S.npc.filter((n) => n.k === 'kids' && n.mood === 'in' && Math.hypot(n.x - p.x, n.y - p.y) < 1.4) : [];
    if (kids.length) { for (const n of kids) { n.mood = 'out'; n.exit = this.door().i; this.say('hush', { p: i }); } } else if (inp.work) p.act = this.canWork(p, at) ? { at, t: 0 } : (this.no(p, i, at), null);
    if (p.act) {
      if (p.mv || p.act.at !== at || !this.canWork(p, at)) p.act = null;
      else this.work(p, i, at, dt);
    }
  }
  no(p, i, at) { if (at >= 0) this.say('no', { p: i, why: p.hold && this.type(at) !== 'counter' ? '先放下手上的東西' : this.type(at) === 'grill' && this.S.cells[at].on.length ? '還不用翻面' : '' }); }

  // ---------- 拿放 ----------
  grab(p, i, at) {
    if (at < 0) return;
    const S = this.S, c = S.cells[at], type = this.type(at), h = p.hold, bad = (why) => this.say('no', { p: i, why });
    if (c.fire) return bad('著火了！快拿滅火器');
    const take = (it) => { p.hold = it; this.say('take', { p: i }); }, put = () => { p.hold = null; this.say('put', { p: i, at }); };
    if (type === 'table') {
      const t = S.tables[this.map.cells[at].table];
      if (h?.k === 'plate' && h.on.length) return this.serve(p, i, t, at);
      if (!h && t.dirty) { take({ k: 'dirty', n: t.dirty }); t.dirty = 0; return; }
      if (h?.k === 'dirty' && t.dirty) { h.n += t.dirty; t.dirty = 0; this.say('take', { p: i }); return; }
      return;
    }
    if (type === 'crate') {
      const ing = this.map.cells[at].ing;
      if (!h) return take({ k: 'ing', id: ing, cut: 0 });
      if (h.k === 'ing' && h.id === ing && !h.cut) return put();
      return bad('手上已經有東西了');
    }
    if (type === 'gascrate') { if (!h) return take({ k: 'gas' }); if (h.k === 'gas') return put(); return bad('手上已經有東西了'); }
    if (type === 'gas') { if (h?.k !== 'gas') return bad('這裡接瓦斯桶'); if (S.env.gas) return bad('瓦斯還有，不用換'); put(); S.env.gas = true; this.stats[i].gas++; this.say('fixed', { p: i, what: 'gasout' }); return; }
    if (type === 'stand') { if (!h && c.item) { take(c.item); c.item = null; } else if (h?.k === 'ext' && !c.item) { c.item = h; put(); } else bad('這裡只放滅火器'); return; }
    if (type === 'trash') {
      if (h?.k === 'ing') { put(); this.say('trash'); } else if (h?.k === 'plate' && h.on.length) { h.on = []; this.say('trash'); } else if (h) bad('這個不能丟'); return;
    }
    if (type === 'sink') {
      if (!h) { if (c.clean) { c.clean--; return take({ k: 'plate', on: [] }); } return bad(c.dirty ? '按「做事」洗盤子' : '沒有盤子了，去收桌'); }
      if (h.k === 'dirty') { c.dirty += h.n; return put(); }
      if (h.k === 'plate' && !h.on.length) { c.clean++; return put(); }
      return bad('水槽只放盤子');
    }
    if (COOKER.has(type)) {
      if (!h) return bad(c.burnt ? '燒焦了，按「做事」清掉' : c.on.length ? '拿盤子來盛' : '先放料下去');
      if (h.k === 'ing') {
        if (c.burnt) return bad('先把焦鍋清掉');
        const next = [...c.on, token(h)];
        if (!this.cooks.some((r) => r.cook === type && inside(next, r.ings))) return bad(INGS[h.id].cut && !(h.cut >= 1) && this.cooks.some((r) => r.cook === type && inside([...c.on, h.id + '*'], r.ings)) ? '要先切過' : '這鍋不能放這個');
        c.on = next; c.prog = c.prog * (next.length - 1) / next.length; c.over = 0; return put();
      }
      if (h.k === 'plate') {
        const r = this.ready(type, c); if (!r) return bad(needFlip(type, c) ? '先按「做事」翻面' : c.on.length ? '還沒好' : '鍋子是空的');
        const on = [...h.on, partKey(r)]; if (!plateOk(on, this.level.dishes)) return bad('盤子上不能加這個');
        h.on = on; Object.assign(c, { on: [], prog: 0, over: 0, turn: false }); this.say('take', { p: i }); return;
      }
      return bad('這個不能下鍋');
    }
    if (FLAT.has(type)) {
      const it = c.item;
      if (!h) { if (it) { take(it); c.item = null; } return; }
      if (!it) { c.item = h; return put(); }
      const plate = h.k === 'plate' ? h : it.k === 'plate' ? it : null, food = h.k === 'ing' ? h : it.k === 'ing' ? it : null;
      if (plate && food) {
        const on = [...plate.on, 'raw:' + token(food)];
        if (!plateOk(on, this.level.dishes)) return bad(INGS[food.id].cut && !(food.cut >= 1) ? '要先切過' : '這個要先下鍋');
        plate.on = on; if (food === h) put(); else { c.item = null; this.say('take', { p: i }); } return;
      }
      if (h.k === 'dirty' && it.k === 'dirty') { it.n += h.n; return put(); }
      return bad('這裡放滿了');
    }
  }
  /** 鍋裡是不是煮好的一份菜 */
  ready(type, c) { return !c.burnt && c.prog >= 1 ? this.recipe(type, c) : null; }
  recipe(type, c) { return this.cooks.find((r) => r.cook === type && same(r.ings, c.on)); }

  serve(p, i, t, at) {
    const S = this.S, dish = dishOf(p.hold.on, this.level.dishes);
    if (!t.order) return this.say('no', { p: i, why: '這桌還沒點菜' });
    if (dish !== t.order.dish) return this.say('no', { p: i, why: dish ? `這桌要的是${DISHES[t.order.dish].name}` : '這盤還沒湊齊' });
    const first = Math.min(...S.tables.filter((q) => q.order).map((q) => q.order.id)) === t.order.id;
    S.combo = first ? S.combo + 1 : 0; S.best = Math.max(S.best, S.combo);
    const mult = clamp(S.combo, 1, 4) * (S.env.show > 0 ? 2 : 1), vip = !!t.order.vip;
    const tip = Math.ceil((t.order.left / t.order.max) * 12 * this.fast.tip) * mult, pay = Math.round(DISHES[dish].price * (vip ? 1.6 : 1)) + tip;
    S.money += pay; S.tips += tip; S.served++; this.stats[i].served++;
    t.order = null; t.dish = dish; t.eat = EAT; p.hold = null;
    this.say('serve', { p: i, at, pay, combo: S.combo, dish, vip });
    if (first && S.combo % SHOW_AT === 0) { S.env.show = SHOW; this.say('event', { what: 'show' }); }
  }

  // ---------- 做事 ----------
  canWork(p, at) {
    if (p.hold?.k === 'ext') return true;
    if (at < 0 || p.hold) return false;
    const c = this.S.cells[at], type = this.type(at), e = this.S.env;
    if (c.fire) return false;
    if (type === 'board') return c.item?.k === 'ing' && INGS[c.item.id].cut && c.item.cut < 1;
    if (type === 'sink') return c.dirty > 0;
    if (type === 'grill' && !c.burnt && this.recipe(type, c)) return needFlip(type, c);
    if (COOKER.has(type)) return c.burnt || (c.on.length > 0 && !this.ready(type, c));
    if (type === 'generator') return e.dark;
    if (type === 'drain') return e.flooding;
    return false;
  }
  work(p, i, at, dt) {
    const S = this.S, type = this.type(at), c = S.cells[at], a = p.act;
    if (p.hold?.k === 'ext') {
      a.t += dt; const px = p.x + p.fx, py = p.y + p.fy;
      S.cells.forEach((q, j) => {
        if (!q?.fire || Math.hypot((j % COLS) + 0.5 - px, ((j / COLS) | 0) + 0.5 - py) > 1.25) return;
        q.fire -= dt * 1.1; if (q.fire <= 0) { q.fire = 0; this.stats[i].fires++; this.say('fixed', { p: i, what: 'fire' }); }
      });
      if (a.t > 1.4) p.act = null;
      return;
    }
    const run = (secs) => { a.t += dt / secs; return a.t >= 1; };
    if (type === 'board') { c.item.cut = Math.min(1, c.item.cut + (dt / CHOP) * this.fast.chop); a.t = c.item.cut; if (c.item.cut >= 1) { p.act = null; this.stats[i].chopped++; this.say('cut', { p: i }); } }
    else if (type === 'sink') { c.w += dt / WASH; a.t = c.w; if (c.w >= 1) { c.w = 0; c.dirty--; c.clean++; this.stats[i].washed++; this.say('clean', { p: i }); if (!c.dirty) p.act = null; } }
    else if (needFlip(type, c)) { if (run(0.6)) { c.turn = true; c.over = 0; p.act = null; this.say('flip', { p: i }); } }
    else if (COOKER.has(type)) { if (run(c.burnt ? 1.6 : 1.1)) { Object.assign(c, { on: [], prog: 0, over: 0, burnt: false, turn: false }); p.act = null; this.say('trash'); } }
    else if (type === 'generator') { if (run(2.4)) { S.env.dark = false; p.act = null; this.stats[i].fixed++; this.say('fixed', { p: i, what: 'blackout' }); } }
    else if (type === 'drain') { if (run(2.8)) { S.env.flooding = false; p.act = null; this.stats[i].fixed++; this.say('fixed', { p: i, what: 'flood' }); } }
  }

  cook(dt) {
    const S = this.S, grace = S.env.grace;
    S.cells.forEach((c, i) => {
      if (!c) return;
      const type = this.type(i);
      if (COOKER.has(type) && c.on.length && !c.burnt && !c.fire && S.env.gas) {
        const r = this.recipe(type, c);
        if (c.prog < 1 && !needFlip(type, c)) {
          const time = (r?.time ?? 8) / this.fast.cook; c.prog = Math.min(type === 'grill' && !c.turn ? 0.5 : 1, c.prog + dt / time); if (needFlip(type, c)) this.say('ping', { at: i }); if (c.prog >= 1 && r) this.say('done', { at: i });
        } else if (r) {
          const b = c.over; c.over += dt;
          if (c.over >= grace) { c.burnt = true; c.over = 0; this.say('burnt', { at: i }); } else if (c.over > grace - 3.5 && Math.floor(c.over * 2) !== Math.floor(b * 2)) this.say('beep', { at: i });
        }
      } else if (c.burnt && !c.fire && S.env.gas) { c.over += dt; if (c.over >= FLAME) { c.fire = 1; c.spread = 0; c.over = 0; this.burned = true; this.say('fire', { at: i }); } }
      if (c.fire > 0) {
        c.fire = Math.min(1, c.fire + dt * 0.25); c.spread = (c.spread || 0) + dt;
        if (c.item?.k === 'ing') c.item = null;
        if (c.spread > 8) { c.spread = 0; const to = around(i).filter((j) => S.cells[j] && !S.cells[j].fire && !['table', 'stand', 'prop', 'crate', 'sink'].includes(this.type(j))); if (to.length) { const j = to[Math.floor(this.rng() * to.length)]; S.cells[j].fire = 1; S.cells[j].spread = 0; this.say('fire', { at: j }); } }
      }
    });
  }

  tables(dt) {
    const S = this.S;
    S.tables.forEach((t, k) => {
      t.mad = Math.max(0, t.mad - dt);
      if (t.eat > 0) { t.eat -= dt; if (t.eat <= 0) { t.eat = 0; t.dish = null; t.dirty++; this.say('ate', { table: k }); } }
      if (t.order && !(S.env.show > 0)) { t.order.left -= dt; if (t.order.left <= 0) { const cost = t.order.vip ? 30 : 15; t.order = null; t.mad = 3; S.lost++; S.combo = 0; S.money = Math.max(0, S.money - cost); this.say('lost', { table: k, cost }); } }
    });
    this.nextOrder -= dt;
    if (this.nextOrder > 0) return;
    const free = this.free(), open = S.tables.filter((t) => t.order);
    if (!free.length) { this.nextOrder = 0.5; return; }
    const { work, rush } = this.order(free[Math.floor(this.rng() * free.length)]);
    this.nextOrder = (7 + work * 0.62) * this.pace * rush * (open.length ? 1 : 0.6);
  }
  free() { return this.S.tables.filter((t) => !t.order && !t.eat && !t.mad); }
  order(t, calm = 1) {
    const S = this.S;
    if (!this.bag.length) this.bag = [...this.level.dishes].sort(() => this.rng() - 0.5);
    const dish = this.bag.pop();
    // 無限模式越久越快
    const rush = this.level.endless ? Math.max(0.5, 1 - S.t / 900) : 1;
    const work = partsOf(dish).reduce((s, p) => s + (p.time || 0) + p.ings.length * 5 + p.ings.filter((g) => g.endsWith('*')).length * 3, 0);
    const max = (38 + work * 1.35) * (0.62 + this.pace * 0.5) * rush * calm;
    const vip = !!this.level.vip && ++this.orders % 5 === 0, left = vip ? max * 0.85 : max;
    t.order = { id: ++this.seq, dish, left, max: left, vip };
    this.say('order', { table: S.tables.indexOf(t), dish, vip });
    return { work, rush };
  }

  // ---------- 突發狀況 ----------
  env(dt) {
    const S = this.S, e = S.env;
    e.flood = clamp(e.flood + (e.flooding ? dt * 0.75 : -dt * 2.2), 0, 8);
    if (e.windT > 0) { e.windT -= dt; if (e.windT <= 0) { e.wind = 0; e.windT = 0; } }
    e.show = Math.max(0, e.show - dt);
    if (!this.level.events.length) return;
    this.nextEvent -= dt; if (this.nextEvent > 0) return;
    this.nextEvent = (24 + this.rng() * 10) * (this.n === 1 ? 1.25 : 1);
    if (S.left !== null && S.left < 14) return;
    const busy = { blackout: e.dark, flood: e.flooding, gasout: !e.gas, wind: e.wind, cat: S.npc.some((n) => n.k === 'cat'), mla: S.npc.some((n) => n.k === 'mla'), kids: S.npc.some((n) => n.k === 'kids'), cracker: S.npc.some((n) => n.k === 'boom'), bus: this.free().length < 2 };
    const can = this.level.events.filter((k) => !busy[k] && k !== this.lastEvent);
    const k = can[Math.floor(this.rng() * can.length)] || this.level.events.find((q) => !busy[q]);
    if (k) this.trigger(k);
  }
  trigger(k) {
    const S = this.S, e = S.env; this.lastEvent = k;
    if (k === 'blackout') e.dark = true;
    else if (k === 'flood') e.flooding = true;
    else if (k === 'gasout') e.gas = false;
    else if (k === 'wind') { e.wind = this.rng() < 0.5 ? -1 : 1; e.windT = 9; }
    else if (k === 'bus') this.free().forEach((t) => this.order(t, 1.35));
    else if (k === 'kids') for (let i = 0; i < 3; i++) { const d = this.door(); S.npc.push({ k, id: ++this.seq, x: d.x, y: d.y, fx: 1, t: 0, mood: 'in', look: i % 2 }); }
    else if (k === 'cracker') for (let i = 0; i < 5; i++) { const c = this.spot(); S.npc.push({ k: 'boom', id: ++this.seq, x: (c % COLS) + 0.5, y: ((c / COLS) | 0) + 0.5, fx: 1, t: -i * 0.6 }); }
    else { const door = this.door(); S.npc.push({ k, id: ++this.seq, x: door.x, y: door.y, fx: 1, t: 0, hold: null, mood: 'in', hands: 0 }); }
    this.say('event', { what: k });
  }
  spot() { const f = this.map.solid.flatMap((s, i) => (s ? [] : [i])); return f[Math.floor(this.rng() * f.length)]; }
  door() {
    const edge = this.map.solid.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0 && (i % COLS === 0 || i % COLS === COLS - 1 || i < COLS || i >= COLS * (ROWS - 1)));
    const i = edge[Math.floor(this.rng() * edge.length)]; return { x: (i % COLS) + 0.5, y: ((i / COLS) | 0) + 0.5, i };
  }
  go(n, goals, v, dt) { // 往目標格走一步，到了回 true
    const from = cellAt(n.x, n.y); if (goals.has(from)) return true;
    const next = route(this.map.solid, from, goals); if (next < 0) return false;
    const tx = (next % COLS) + 0.5, ty = ((next / COLS) | 0) + 0.5, d = Math.hypot(tx - n.x, ty - n.y) || 1, s = Math.min(d, v * dt);
    n.x += ((tx - n.x) / d) * s; n.y += ((ty - n.y) / d) * s; if (Math.abs(tx - n.x) > 0.05) n.fx = Math.sign(tx - n.x);
    return false;
  }
  npcs(dt) {
    const S = this.S;
    for (const n of S.npc) {
      n.t += dt;
      const near = S.players.map((p, i) => ({ p, i, d: Math.hypot(p.x - n.x, p.y - n.y) })).sort((a, b) => a.d - b.d)[0];
      if (n.k === 'cat') {
        if (n.mood === 'in') {
          if (near.d < 1.25) { n.mood = 'out'; n.exit = this.door().i; this.say('scare', { p: near.i }); continue; }
          const food = S.cells.map((c, i) => (c?.item && FLAT.has(this.type(i)) && (c.item.k === 'ing' || (c.item.k === 'plate' && c.item.on.length)) ? i : -1)).filter((i) => i >= 0);
          if (!food.length) { if (n.t > 14) { n.mood = 'out'; n.exit = this.door().i; } n.w = 0; continue; }
          const goals = new Map(); for (const f of food) for (const j of around(f)) if (!this.map.solid[j]) goals.set(j, f);
          if (this.go(n, goals, 2.7, dt)) { n.w = (n.w || 0) + dt; if (n.w > 1.1) { const f = goals.get(cellAt(n.x, n.y)), c = S.cells[f]; n.hold = c.item; c.item = null; n.mood = 'out'; n.exit = this.door().i; this.say('steal', { at: f }); } } else n.w = 0;
        } else {
          if (n.hold && near.d < 0.85) {
            const spot = S.cells.findIndex((c, i) => c && !c.item && this.type(i) === 'counter' && !c.fire);
            if (!near.p.hold) { near.p.hold = n.hold; n.hold = null; } else if (spot >= 0) { S.cells[spot].item = n.hold; n.hold = null; }
            if (!n.hold) { this.stats[near.i].cat++; this.say('rescue', { p: near.i }); }
          }
          if (this.go(n, new Set([n.exit]), n.hold ? 4.1 : 5, dt)) n.gone = true;
          if (n.t > 40) n.gone = true;
        }
        if (n.gone && n.hold?.k === 'plate') { const s = S.cells.findIndex((c, i) => this.type(i) === 'sink'); S.cells[s].dirty++; } // 盤子不能永遠不見
      } else if (n.k === 'kids') {
        if (n.mood === 'out') { if (this.go(n, new Set([n.exit]), 5, dt) || n.t > 40) n.gone = true; continue; }
        if (n.t > 15) { n.mood = 'out'; n.exit = this.door().i; continue; }
        if (n.goal === undefined || this.go(n, new Set([n.goal]), 3.5, dt)) n.goal = this.spot();
        if (near.d < 0.62 && !near.p.safe && !near.p.stun) { Object.assign(near.p, { stun: 0.6, safe: 2.5, dash: 0, why: 'kids' }); this.say('bump', { p: near.i }); }
      } else if (n.k === 'boom') {
        if (n.t > FUSE + 0.45) n.gone = true;
        if (n.t < FUSE || n.done) continue;
        n.done = true; this.say('boom', { x: n.x, y: n.y });
        S.players.forEach((p, i) => { if (!p.safe && Math.hypot(p.x - n.x, p.y - n.y) < BLAST) { Object.assign(p, { stun: 1, safe: 2.5, dash: 0, why: 'boom' }); this.say('blasted', { p: i }); } });
        for (const q of S.npc) if (q.mood === 'in' && Math.hypot(q.x - n.x, q.y - n.y) < 2.4) { q.mood = 'out'; q.exit = this.door().i; }
      } else if (n.k === 'mla') {
        if (n.mood === 'in' && (n.t > 20 || n.hands >= 4)) { n.mood = 'out'; n.exit = this.door().i; }
        if (n.mood === 'out') { if (this.go(n, new Set([n.exit]), 2.6, dt) || n.t > 40) n.gone = true; continue; }
        if (n.w > 0) { n.w -= dt; continue; }
        const prey = S.players.map((p, i) => ({ p, i, d: Math.hypot(p.x - n.x, p.y - n.y) })).filter((q) => !q.p.safe).sort((a, b) => a.d - b.d)[0];
        if (!prey) continue;
        if (prey.d < 0.8) { prey.p.stun = 1.5; prey.p.why = 'mla'; prey.p.safe = 7; prey.p.dash = 0; n.w = 1.5; n.hands++; n.fx = Math.sign(prey.p.x - n.x) || 1; this.stats[prey.i].shaken++; this.say('shake', { p: prey.i }); } else this.go(n, new Set([cellAt(prey.p.x, prey.p.y)]), 2.15, dt);
      }
    }
    S.npc = S.npc.filter((n) => !n.gone);
  }
}

/** 從 from 走到任一目標的下一格（BFS），走不到回 -1 */
export function route(solid, from, goals) {
  const prev = new Map([[from, -1]]);
  for (const q = [from]; q.length;) {
    const i = q.shift();
    if (goals.has(i)) { let k = i; while (prev.get(k) !== from && prev.get(k) !== -1) k = prev.get(k); return k; }
    for (const j of around(i)) if (!solid[j] && !prev.has(j)) { prev.set(j, i); q.push(j); }
  }
  return -1;
}

// 快照：小數縮到兩位，省流量
export const pack = (S) => JSON.stringify(S, (_k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
