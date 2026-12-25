// 讓電腦幫手把每一關打很多次，算出 1–4 人的星星門檻。各關同時跑。
// node tools/balance.mjs [每關次數] [--only=1,5] [--write]（--write 會寫 js/goals.js）
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { LEVELS, ENDLESS } from '../js/data.js';
import { Sim } from '../js/sim.js';
import { Bot } from '../js/bot.js';

const ALL = [...LEVELS, ENDLESS];
export function seeded(s) { return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function play(level, n, seed, max = 600) {
  const sim = new Sim(level, Array.from({ length: n }, (_, i) => ({ slot: i, name: 'b' + i, chef: 'boss', bot: true })), { rng: seeded(seed) });
  const crew = []; for (let i = 0; i < n; i++) new Bot(sim, i, crew);
  while (!sim.S.over && sim.S.t < max) { sim.step(1 / 30, crew.map((b) => b.think(1 / 30))); sim.events.length = 0; }
  return sim;
}
function measure(k, runs) {
  return [1, 2, 3, 4].map((n) => {
    const got = Array.from({ length: runs }, (_, s) => play(ALL[k], n, s * 77 + k * 13 + n).S), avg = (q) => got.reduce((s, g) => s + g[q], 0) / runs;
    return { money: avg('money'), served: avg('served'), lost: avg('lost') };
  });
}
if (!isMainThread && workerData?.balance) parentPort.on('message', ({ k, runs }) => parentPort.postMessage({ k, row: measure(k, runs) }));
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const runs = Number(process.argv[2]) || 12, only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',').map(Number);
  const todo = ALL.map((_, k) => k).filter((k) => !only || only.includes(k + 1)), out = [];
  const lanes = Math.min(todo.length, Math.max(1, Math.floor(availableParallelism() / 2)));
  await Promise.all(Array.from({ length: lanes }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { balance: true } });
    const next = () => { const k = todo.pop(); if (k === undefined) { w.terminate(); done(); } else w.postMessage({ k, runs }); };
    w.on('message', (m) => { out[m.k] = m.row; next(); }); w.on('error', fail); next();
  })));
  out.forEach((row, k) => console.log(ALL[k].name.padEnd(8, '　'), row.map((r, i) => `${i + 1}人 ${r.money.toFixed(0)}元 ${r.served.toFixed(1)}道 漏${r.lost.toFixed(1)}`).join(' | ')));
  if (process.argv.includes('--write')) {
    const goals = out.slice(0, LEVELS.length).map((row) => row.map((r) => [0.42, 0.74, 1.04].map((m) => Math.round((r.money * m) / 10) * 10)));
    writeFileSync(new URL('../js/goals.js', import.meta.url), `// tools/balance.mjs 產生。GOALS[關卡][人數-1] = [一星, 二星, 三星]\nexport const GOALS = [\n${goals.map((g) => '  ' + JSON.stringify(g)).join(',\n')},\n];\n`);
  }
}
