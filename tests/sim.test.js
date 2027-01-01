import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, ENDLESS, COLS, ROWS, DISHES, INGS } from '../js/data.js';
import { Sim, parse, around, route, pack, GRACE, FLAME } from '../js/sim.js';

const ALL = [...LEVELS, ENDLESS];
const solo = (level = LEVELS[0], o) => new Sim(level, [{ slot: 0, name: 'a', chef: 'boss' }], { rng: () => 0.4, ...o });
/** 把人直接放到檯子前面 */
function stand(sim, at) {
  const p = sim.S.players[0], j = around(at).find((i) => !sim.map.solid[i]);
  Object.assign(p, { x: (j % COLS) + 0.5, y: ((j / COLS) | 0) + 0.5, fx: (at % COLS) - (j % COLS), fy: ((at / COLS) | 0) - ((j / COLS) | 0), act: null });
}
const find = (sim, type, ing) => sim.map.cells.findIndex((c, i) => c?.type === type && (!ing || c.ing === ing) && around(i).some((j) => !sim.map.solid[j]));
const grab = (sim, at) => { stand(sim, at); sim.step(1 / 30, [{ grab: true }]); };
const work = (sim, at, secs) => { stand(sim, at); sim.step(1 / 30, [{ work: true }]); for (let t = 0; t < secs; t += 1 / 30) sim.step(1 / 30, [{}]); };

for (const level of ALL) test(`${level.name}：地圖完整、每個檯子都走得到`, () => {
  assert.equal(level.map.length, ROWS); level.map.forEach((r) => assert.equal(r.length, COLS, r));
  const m = parse(level), types = m.cells.map((c) => c?.type), floor = m.solid.findIndex((s) => !s);
  const near = (i) => around(i).filter((j) => !m.solid[j]);
  m.solid.forEach((s, i) => { if (!s) assert.ok(i === floor || route(m.solid, floor, new Set([i])) >= 0, `地板 ${i} 不連通`); });
  m.cells.forEach((c, i) => { if (c && !['counter', 'prop', 'table'].includes(c.type)) assert.ok(near(i).length, `${c.type} ${i} 走不到`); });
  m.tables.forEach((t) => { assert.equal(t.cells.length, 4); assert.ok(t.cells.some((i) => near(i).length)); });
  for (const need of ['sink', 'trash', 'stand', 'counter']) assert.ok(types.includes(need), need);
  for (const d of level.dishes) for (const p of DISHES[d].parts) {
    if (p.cook) assert.ok(types.includes(p.cook), `${d} 要 ${p.cook}`);
    for (const g of p.ings) { const id = g.replace('*', ''); assert.ok(m.cells.some((c) => c?.ing === id), `${d} 要 ${id}`); if (g !== id) { assert.ok(INGS[id].cut); assert.ok(types.includes('board')); } }
  }
  if (level.events.includes('blackout')) assert.ok(types.includes('generator'));
  if (level.events.includes('flood')) assert.ok(types.includes('drain'));
  if (level.events.includes('gasout')) assert.ok(types.includes('gas') && types.includes('gascrate'));
});

test('切菜、下鍋、裝盤、端對桌', () => {
  const sim = solo(), S = sim.S, p = S.players[0], board = find(sim, 'board'), wok = find(sim, 'wok');
  grab(sim, find(sim, 'crate', 'cabbage')); assert.equal(p.hold.id, 'cabbage');
  grab(sim, wok); assert.ok(p.hold, '沒切過不能下鍋');
  grab(sim, board); work(sim, board, 2); assert.equal(S.cells[board].item.cut, 1);
  grab(sim, board); grab(sim, wok); assert.deepEqual(S.cells[wok].on, ['cabbage*']);
  for (let i = 0; i < 200; i++) sim.step(1 / 30, [{}]);
  grab(sim, find(sim, 'sink')); grab(sim, wok); assert.deepEqual(p.hold.on, ['wok:cabbage*']);
  S.tables[0].order = { id: 99, dish: 'shrimp', left: 50, max: 50 }; S.tables[1].order = { id: 100, dish: 'cabbage', left: 50, max: 50 };
  const at = (k) => sim.map.tables[k].cells.find((i) => around(i).some((j) => !sim.map.solid[j]));
  grab(sim, at(0)); assert.ok(p.hold, '不是這桌點的'); assert.equal(S.money, 0);
  grab(sim, at(1)); assert.equal(p.hold, null); assert.ok(S.money >= 35); assert.equal(S.served, 1);
});
test('放太久會焦、會起火，滅火器能滅', () => {
  const sim = solo(), S = sim.S, pot = find(sim, 'pot');
  grab(sim, find(sim, 'crate', 'shrimp')); grab(sim, pot);
  for (let t = 0; t < 7 + GRACE + 0.5; t += 1 / 30) sim.step(1 / 30, [{}]); assert.ok(S.cells[pot].burnt);
  for (let t = 0; t < FLAME; t += 1 / 30) sim.step(1 / 30, [{}]); assert.ok(S.cells[pot].fire);
  grab(sim, find(sim, 'stand')); assert.equal(S.players[0].hold.k, 'ext');
  work(sim, pot, 1.5); assert.equal(S.cells[pot].fire, 0);
});
test('停電、淹水、瓦斯都修得好', () => {
  const sim = solo(LEVELS[11]), e = sim.S.env; sim.nextEvent = 1e9;
  sim.trigger('blackout'); work(sim, find(sim, 'generator'), 3); assert.equal(e.dark, false);
  sim.trigger('flood'); work(sim, find(sim, 'drain'), 3.2); assert.equal(e.flooding, false);
  const s2 = solo(LEVELS[10]); s2.trigger('gasout'); grab(s2, find(s2, 'gascrate')); grab(s2, find(s2, 'gas')); assert.equal(s2.S.env.gas, true); assert.equal(s2.S.players[0].hold, null);
});
test('盤子總數不會變', async () => {
  const { play } = await import('../tools/balance.mjs');
  for (const k of [1, 5, 9, 11, 13, 15, 17]) {
    const sim = play(LEVELS[k], 3, 5), S = sim.S, n = (it) => (it?.k === 'plate' ? 1 : it?.k === 'dirty' ? it.n : 0);
    const total = S.cells.reduce((s, c) => s + n(c?.item) + (c?.clean || 0) + (c?.dirty || 0), 0) + S.tables.reduce((s, t) => s + t.dirty + (t.eat > 0 ? 1 : 0), 0) + S.players.reduce((s, p) => s + n(p.hold), 0) + S.npc.reduce((s, q) => s + n(q.hold), 0);
    assert.equal(total, LEVELS[k].plates, LEVELS[k].name);
  }
});
test('烤架要翻面，不翻會焦', () => {
  const sim = solo(LEVELS[12]), S = sim.S, grill = find(sim, 'grill'), c = S.cells[grill]; sim.nextEvent = 1e9;
  grab(sim, find(sim, 'crate', 'sausage')); grab(sim, grill);
  work(sim, grill, 0.5); assert.equal(c.on.length, 1, '太早按不會倒掉');
  for (let t = 0; t < 5; t += 1 / 30) sim.step(1 / 30, [{}]); assert.equal(c.prog, 0.5);
  work(sim, grill, 1); assert.ok(c.turn);
  for (let t = 0; t < 4.2; t += 1 / 30) sim.step(1 / 30, [{}]); assert.equal(c.prog, 1);
  grab(sim, find(sim, 'sink')); grab(sim, grill); assert.deepEqual(S.players[0].hold.on, ['grill:sausage']); assert.equal(c.turn, false);
  S.players[0].hold = null; grab(sim, find(sim, 'crate', 'sausage')); grab(sim, grill);
  for (let t = 0; t < 4 + GRACE + 0.5; t += 1 / 30) sim.step(1 / 30, [{}]); assert.ok(c.burnt);
});
test('連出 6 道叫來花車，客人不催、小費加倍', () => {
  const sim = solo(), S = sim.S, at = sim.map.tables[0].cells.find((i) => around(i).some((j) => !sim.map.solid[j])); sim.nextOrder = 1e9;
  const give = () => { S.tables[0].eat = 0; S.tables[0].order = { id: 1, dish: 'shrimp', left: 50, max: 50 }; S.players[0].hold = { k: 'plate', on: ['pot:shrimp'] }; const m = S.money; grab(sim, at); return S.money - m; };
  for (let i = 0; i < 6; i++) { assert.equal(S.env.show, 0); give(); } assert.ok(S.env.show > 11);
  assert.equal(give(), 30 + 12 * 8); S.tables[0].order = { id: 2, dish: 'shrimp', left: 50, max: 50 }; sim.step(1, [{}]); assert.equal(S.tables[0].order.left, 50);
});
test('遊覽車、囝仔、鞭炮', () => {
  const sim = solo(LEVELS[15]), S = sim.S, p = S.players[0]; sim.nextEvent = sim.nextOrder = 1e9;
  sim.trigger('bus'); assert.ok(S.tables.every((t) => t.order));
  sim.trigger('kids'); const kid = S.npc[0]; Object.assign(kid, { x: p.x + 1, y: p.y }); sim.step(1 / 30, [{ work: true }]); assert.equal(kid.mood, 'out');
  S.npc = []; sim.trigger('cracker'); S.npc.forEach((n) => { n.x = p.x; n.y = p.y; }); let hurt = false; for (let t = 0; t < 7; t += 1 / 30) { sim.step(1 / 30, [{}]); hurt ||= p.stun > 0; } assert.ok(hurt); assert.equal(S.npc.length, 0);
});
test('主桌每五張單來一次；家私有效果', () => {
  const sim = solo(LEVELS[13], { gear: { plates: 2, lid: 1, shoes: 3 } }), S = sim.S;
  const got = Array.from({ length: 10 }, () => { sim.order(S.tables[0]); return S.tables[0].order.vip; }); assert.deepEqual(got.map(Number), [0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  assert.equal(S.cells[find(sim, 'sink')].clean, LEVELS[13].plates + 2); assert.equal(S.env.grace, GRACE + 2); assert.ok(S.env.run > 1.1);
});
test('快照可以還原', () => { const sim = solo(); sim.step(1 / 30, [{ x: 1 }]); assert.equal(JSON.parse(pack(sim.S)).players[0].name, 'a'); });
