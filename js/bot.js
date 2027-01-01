// 電腦幫手：每個幫手顧一到兩張單，看現場狀況決定下一步。也用來測關卡和算星星門檻。
import { COLS, INGS } from './data.js';
import { around, cellAt, facing, partsOf, partKey, dishOf, route, token, needFlip, FUSE, BLAST } from './sim.js';

const FLAT = ['counter', 'board'];
export class Bot {
  /** skill：反應間隔秒數，越小越俐落 */
  constructor(sim, i, crew, { delay = 0.22 } = {}) { Object.assign(this, { sim, i, crew, delay, jobs: [], wait: 0, stuck: 0, lx: 0, ly: 0 }); crew.push(this); }
  get p() { return this.sim.S.players[this.i]; }
  cells(type, ok = () => true) { return this.sim.map.cells.map((c, i) => (c?.type === type && ok(this.sim.S.cells[i], i) ? i : -1)).filter((i) => i >= 0); }
  others(f) { return this.crew.some((b) => b !== this && f(b)); }

  /** 走到檯子前面，做動作 */
  use(at, act) {
    this.target = { at, act }; // 新手提示也讀這個
    const { sim, p } = this, solid = sim.map.solid;
    const goals = new Set(sim.map.cells[at].type === 'table' ? sim.map.tables[sim.map.cells[at].table].cells.flatMap((c) => around(c)).filter((j) => !solid[j]) : around(at).filter((j) => !solid[j]));
    const here = cellAt(p.x, p.y);
    if (goals.has(here)) {
      const to = sim.map.cells[at].type === 'table' ? sim.map.tables[sim.map.cells[at].table].cells.find((c) => around(c).includes(here)) : at;
      const dx = (to % COLS) - (here % COLS), dy = ((to / COLS) | 0) - ((here / COLS) | 0);
      if (facing(p, sim.map) === to && p.fx * dx + p.fy * dy > 0.7) return { [act]: true };
      const cx = (here % COLS) + 0.5, cy = ((here / COLS) | 0) + 0.5; // 先站到格子中間再轉身
      return { x: dx || (cx - p.x) * 2, y: dy || (cy - p.y) * 2 };
    }
    const n = route(solid, here, goals); if (n < 0) return {};
    const dx = (n % COLS) + 0.5 - p.x, dy = ((n / COLS) | 0) + 0.5 - p.y, d = Math.hypot(dx, dy) || 1;
    return { x: dx / d, y: dy / d };
  }
  near(list) {
    const { p } = this; let best = -1, bd = 1e9;
    for (const i of list) { const d = Math.hypot((i % COLS) + 0.5 - p.x, ((i / COLS) | 0) + 0.5 - p.y); if (d < bd) { bd = d; best = i; } }
    return best;
  }

  think(dt) {
    const { p, sim } = this;
    if (p.stun) return {};
    if (p.act) return {}; // 做事中，站著別動
    this.wait -= dt;
    if (this.wait > 0) return {};
    if (sim.S.npc.some((n) => n.k === 'kids' && n.mood === 'in' && Math.hypot(n.x - p.x, n.y - p.y) < 1.2)) { this.wait = this.delay; return { work: true }; }
    const boom = sim.S.npc.find((n) => n.k === 'boom' && n.t > 0.5 && n.t < FUSE && Math.hypot(n.x - p.x, n.y - p.y) < BLAST + 0.1);
    if (boom) return { x: p.x - boom.x || 0.1, y: p.y - boom.y };
    let out = this.plan() || {};
    if (out.grab || out.work) this.wait = this.delay * (0.7 + sim.rng() * 0.6);
    else if (out.x || out.y) { // 卡住就閃一下
      this.stuck = Math.hypot(p.x - this.lx, p.y - this.ly) < 0.02 ? this.stuck + dt : 0;
      if (this.stuck > 0.5) { this.dodge = 0.35; this.side = sim.rng() * 6.28; this.stuck = 0; }
    }
    this.lx = p.x; this.ly = p.y;
    if (this.dodge > 0 && !out.grab && !out.work) { this.dodge -= dt; out = { x: Math.cos(this.side), y: Math.sin(this.side) }; }
    return out;
  }

  plan() {
    const { sim, p } = this, S = sim.S, h = p.hold;
    this.sync();
    const duty = this.duty(); if (duty) return duty;
    if (h) return this.carry(h);
    for (const j of this.jobs) { const a = this.advance(j); if (a) return a; }
    const dirty = this.cells('sink', (c) => c.dirty)[0], sink = this.cells('sink')[0];
    const mine = (key) => !this.others((b) => b.chore === key);
    this.chore = null;
    if (dirty !== undefined && (S.cells[sink].clean < 3) && mine('wash')) { this.chore = 'wash'; return this.use(dirty, 'work'); }
    const t = S.tables.findIndex((q) => q.dirty); if (t >= 0 && mine('pick' + t)) { this.chore = 'pick' + t; return this.use(sim.map.tables[t].cells[0], 'grab'); }
    if (dirty !== undefined && mine('wash')) { this.chore = 'wash'; return this.use(dirty, 'work'); }
    return null;
  }

  /** 認領點單、放掉已經不成立的 */
  sync() {
    const { sim } = this, S = sim.S;
    this.jobs = this.jobs.filter((j) => S.tables[j.table].order?.id === j.id);
    const cap = this.crew.length === 1 ? 2 : S.tables.length > 2 * this.crew.length - 1 ? 2 : 1;
    const taken = new Set(this.crew.flatMap((b) => b.jobs.map((j) => j.id)));
    const open = S.tables.map((t, k) => ({ t, k })).filter(({ t }) => t.order && !taken.has(t.order.id)).sort((a, b) => a.t.order.id - b.t.order.id);
    while (this.jobs.length < cap && open.length) { const { t, k } = open.shift(); this.jobs.push({ id: t.order.id, table: k, dish: t.order.dish, cook: {}, prep: {} }); }
    this.jobs.sort((a, b) => a.id - b.id);
  }

  duty() {
    const { sim, p } = this, S = sim.S, h = p.hold, e = S.env, free = (k) => !this.others((b) => b.job === k);
    const fire = this.near(S.cells.map((c, i) => (c?.fire ? i : -1)).filter((i) => i >= 0));
    this.job = null;
    if (fire >= 0) {
      if (h?.k === 'ext') { this.job = 'fire'; return this.use(fire, 'work'); }
      const ext = [...this.cells('stand', (c) => c.item), ...FLAT.flatMap((k) => this.cells(k, (c) => c.item?.k === 'ext'))];
      if (ext.length && free('fire')) { this.job = 'fire'; return h ? this.stash(h) : this.use(this.near(ext), 'grab'); }
    } else if (h?.k === 'ext') return this.use(this.cells('stand', (c) => !c.item)[0] ?? this.freeCounter(), 'grab');
    if (!e.gas && free('gas')) { this.job = 'gas'; if (h?.k === 'gas') return this.use(this.cells('gas')[0], 'grab'); return h ? null : this.use(this.cells('gascrate')[0], 'grab'); }
    if (h?.k === 'gas') return this.use(this.cells('gascrate')[0], 'grab');
    const burnt = this.near(['wok', 'pot', 'steam', 'grill'].flatMap((k) => this.cells(k, (c) => c.burnt && !c.fire)));
    if (burnt >= 0 && !h && free('burnt')) { this.job = 'burnt'; return this.use(burnt, 'work'); }
    if (e.dark && free('dark')) { this.job = 'dark'; return h ? null : this.use(this.cells('generator')[0], 'work'); }
    if (e.flooding && free('flood')) { this.job = 'flood'; return h ? null : this.use(this.cells('drain')[0], 'work'); }
    return null;
  }
  freeCounter() { return this.near(this.cells('counter', (c) => !c.item && !c.fire)); }
  stash(h) { const f = this.freeCounter(); return f < 0 || h.k === 'ing' ? this.use(this.cells('trash')[0], 'grab') : this.use(f, 'grab'); }

  /** 這張單的鍋：已認領的、裡面剛好有現成的、或空鍋 */
  pan(j, k, part) {
    const { sim } = this, used = new Set(this.crew.flatMap((b) => b.jobs.flatMap((q) => Object.values(q.cook))));
    const cur = j.cook[k];
    if (cur !== undefined) { const c = sim.S.cells[cur]; if (!c.burnt && !c.fire && c.on.every((g) => part.ings.includes(g))) return cur; delete j.cook[k]; }
    const ok = this.cells(part.cook, (c, i) => !used.has(i) && !c.burnt && !c.fire && c.on.every((g) => part.ings.includes(g)));
    ok.sort((a, b) => sim.S.cells[b].on.length - sim.S.cells[a].on.length);
    if (ok.length) j.cook[k] = ok[0];
    return j.cook[k];
  }
  /** 空手時，這張單下一步做什麼 */
  advance(j) {
    const { sim } = this, S = sim.S, parts = partsOf(j.dish);
    const placed = this.near([...FLAT.flatMap((k) => this.cells(k, (c) => c.item?.k === 'plate' && c.item.on.length && dishOf(c.item.on, sim.level.dishes) === j.dish))]);
    if (placed >= 0) return this.use(placed, 'grab');
    let ready = true;
    for (const [k, part] of parts.entries()) {
      if (!part.cook) { // 生食：切好放在砧板上等
        const tk = part.ings[0], at = j.prep[k];
        const it = at !== undefined ? S.cells[at].item : null;
        if (it?.k === 'ing' && token(it) === tk) continue;
        ready = false; delete j.prep[k];
        const a = this.fetch(j, tk, (b) => { j.prep[k] = b; }); if (a) return a; continue;
      }
      const at = this.pan(j, k, part); if (at === undefined) { ready = false; continue; }
      const c = S.cells[at], left = [...part.ings]; for (const g of c.on) left.splice(left.indexOf(g), 1);
      if (left.length) { ready = false; const a = this.fetch(j, left[0], null); if (a) return a; } else if (needFlip(part.cook, c)) return this.use(at, 'work'); else if (c.prog < 0.72) ready = false;
    }
    if (!ready) return null;
    const sink = this.cells('sink')[0], sc = S.cells[sink];
    if (sc.clean) return this.use(sink, 'grab');
    if (sc.dirty) return this.use(sink, 'work');
    const spare = this.near(FLAT.flatMap((k) => this.cells(k, (c) => c.item?.k === 'plate' && !c.item.on.length))); if (spare >= 0) return this.use(spare, 'grab');
    return null;
  }
  /** 拿一樣料；要切的先切 */
  fetch(j, tk, keep) {
    const { sim } = this, S = sim.S, id = tk.replace('*', ''), claimed = new Set(this.crew.flatMap((b) => b.jobs.flatMap((q) => Object.values(q.prep))));
    this.want = { j: j.id, tk, keep };
    if (tk.endsWith('*')) {
      const mineB = (c, i) => c.item?.k === 'ing' && c.item.id === id && !claimed.has(i) && !this.others((b) => b.cutting === i);
      const cut = this.near(FLAT.flatMap((k) => this.cells(k, (c, i) => mineB(c, i) && c.item.cut >= 1)));
      if (cut >= 0) { if (keep && sim.map.cells[cut].type === 'counter') { keep(cut); return null; } this.cutting = -1; return this.use(cut, 'grab'); }
      const half = this.near(this.cells('board', mineB)); if (half >= 0) { this.cutting = half; return this.use(half, 'work'); }
      if (!this.cells('board', (c) => !c.item).length) return null;
    }
    return this.use(this.near(this.cells('crate', (c, i) => sim.map.cells[i].ing === id)), 'grab');
  }

  /** 手上有東西時 */
  carry(h) {
    const { sim } = this, S = sim.S;
    if (h.k === 'dirty') return this.use(this.cells('sink')[0], 'grab');
    if (h.k === 'ing') {
      const tk = token(h), need = INGS[h.id].cut && !(h.cut >= 1);
      for (const j of this.jobs) for (const [k, part] of partsOf(j.dish).entries()) {
        if (!part.cook) continue;
        const at = this.pan(j, k, part); if (at === undefined) continue;
        const left = [...part.ings]; for (const g of S.cells[at].on) left.splice(left.indexOf(g), 1);
        if (left.includes(tk)) return this.use(at, 'grab');
      }
      // 冷盤的生食：切好先移到檯子上，砧板才不會被佔住
      if (!need) for (const j of this.jobs) for (const [k, part] of partsOf(j.dish).entries()) if (!part.cook && j.prep[k] === undefined && part.ings[0] === tk) {
        const f = this.freeCounter(); if (f >= 0) { const a = this.use(f, 'grab'); if (a.grab) j.prep[k] = f; return a; }
      }
      if (need) { const b = this.near(this.cells('board', (c) => !c.item && !c.fire)); if (b >= 0) { this.cutting = b; return this.use(b, 'grab'); } return {}; }
      const f = this.jobs.length ? this.freeCounter() : -1; return f >= 0 && h.cut >= 1 ? this.use(f, 'grab') : this.use(this.cells('trash')[0], 'grab');
    }
    if (h.k === 'plate') {
      const dish = dishOf(h.on, sim.level.dishes);
      const to = S.tables.map((t, k) => ({ t, k })).filter(({ t }) => t.order?.dish === dish).sort((a, b) => a.t.order.id - b.t.order.id)[0];
      for (const j of this.jobs) {
        const parts = partsOf(j.dish), keys = parts.map(partKey); if (!h.on.every((o) => keys.includes(o)) || h.on.length === keys.length) continue;
        let ok = true, step = null;
        for (const [k, part] of parts.entries()) {
          if (h.on.includes(partKey(part))) continue;
          if (part.cook) { const at = j.cook[k]; if (at === undefined || S.cells[at].burnt || S.cells[at].fire || S.cells[at].on.length < part.ings.length || needFlip(part.cook, S.cells[at])) { ok = false; break; } step ??= S.cells[at].prog >= 1 ? this.use(at, 'grab') : this.approach(at); } else { const at = j.prep[k]; if (at === undefined || S.cells[at].item?.k !== 'ing') { ok = false; break; } step ??= this.use(at, 'grab'); }
        }
        if (ok && step) return step;
      }
      if (to) return this.use(sim.map.tables[to.k].cells[0], 'grab');
      if (h.on.length) return this.use(this.cells('trash')[0], 'grab');
      return this.use(this.cells('sink')[0], 'grab');
    }
    return this.stash(h);
  }
  approach(at) { const a = this.use(at, 'grab'); return a.grab ? {} : a; }
}
