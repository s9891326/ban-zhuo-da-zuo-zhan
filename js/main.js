import { LEVELS, ENDLESS, HALF, DISHES, COOKERS, CHEFS, BADGES, EVENTS, GEAR, GEAR_COST } from './data.js';
import { GOALS } from './goals.js';
import { Sim, walk, facing, pack, parse } from './sim.js';
import { Bot } from './bot.js';
import { Renderer, preload, TOP } from './render.js';
import { Host, Guest, cleanName, cleanCode } from './net.js';
import * as audio from './audio.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const pic = (n, alt = '') => el('img', { src: `assets/${n}.svg`, alt });
const show = (id) => { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; document.body.dataset.screen = id; };
let toastTimer; const toast = (t) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2600); };

// ---------- 存檔 ----------
const save = (() => { let s = {}; try { s = JSON.parse(localStorage.getItem('bz-save')) || {}; } catch { /* 壞掉就重來 */ } return { name: '', chef: 'boss', stars: [], money: [], badges: {}, n: {}, end: 0, gear: {}, wallet: (s.money || []).reduce((a, b) => a + (b || 0), 0), ...s }; })();
const keep = () => { try { localStorage.setItem('bz-save', JSON.stringify(save)); } catch { /* 無痕模式：只留這次 */ } };
const starsOf = (i) => save.stars[i] || 0, sum = () => LEVELS.reduce((s, _, i) => s + starsOf(i), 0);
const open = (i) => i === 0 || starsOf(i - 1) > 0 || i === LEVELS.length && starsOf(2) > 0;
const levelAt = (i) => LEVELS[i] || ENDLESS;
function badge(id) { if (save.badges[id]) return; save.badges[id] = 1; keep(); toast(`成就達成：${BADGES.find((b) => b.id === id).name}`); audio.play('star'); }
const count = (k, by = 1) => { save.n[k] = (save.n[k] || 0) + by; return save.n[k]; };

const G = { role: 'host', roster: [], level: 0, host: null, guest: null, sim: null, S: null, crew: [], me: [], playing: false, paused: false };
const view = new Renderer($('game'));

// ---------- 操作 ----------
const down = new Set(), hit = [{}, {}], stick = { x: 0, y: 0 };
const KEYS = [
  { KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r', KeyJ: 'grab', KeyK: 'work', KeyL: 'dash', Space: 'grab', KeyE: 'work', ShiftLeft: 'dash' },
  { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', Comma: 'grab', Period: 'work', Slash: 'dash', Numpad1: 'grab', Numpad2: 'work', Numpad3: 'dash' },
];
const two = () => G.me.length > 1;
addEventListener('keydown', (e) => {
  if (!G.playing || $('box').open || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) pause(true); return; }
  const k = KEYS.findIndex((m) => m[e.code]); if (k < 0) return; e.preventDefault(); if (e.repeat) return;
  down.add(e.code); const a = KEYS[k][e.code]; if (a.length > 1) hit[two() ? k : 0][a] = true;
});
addEventListener('keyup', (e) => down.delete(e.code));
addEventListener('blur', () => { down.clear(); stick.x = stick.y = 0; });
function read(k) {
  let x = 0, y = 0;
  KEYS.forEach((m, j) => { if (two() && j !== k) return; for (const c of down) { const a = m[c]; if (a === 'l') x--; if (a === 'r') x++; if (a === 'u') y--; if (a === 'd') y++; } });
  if (k === 0 && (stick.x || stick.y)) { x = stick.x; y = stick.y; }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  const h = hit[k]; hit[k] = {}; return { x, y, ...h };
}
(function touch() {
  const mark = () => document.body.classList.add('has-touch'); if (matchMedia('(pointer:coarse)').matches) mark(); addEventListener('touchstart', mark, { once: true, passive: true });
  const pad = $('pad'), nub = pad.firstElementChild; let id = null;
  const steer = (e) => { const r = pad.getBoundingClientRect(); let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = ((e.clientY - r.top) / r.height) * 2 - 1; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } nub.style.transform = `translate(${x * 38}px,${y * 38}px)`; if (m < 0.22) x = y = 0; stick.x = x; stick.y = y; };
  const stop = (e) => { if (e.pointerId !== id) return; id = null; nub.style.transform = ''; stick.x = stick.y = 0; };
  pad.onpointerdown = (e) => { id = e.pointerId; pad.setPointerCapture(id); steer(e); }; pad.onpointermove = (e) => e.pointerId === id && steer(e); pad.onpointerup = pad.onpointercancel = stop;
  for (const b of document.querySelectorAll('[data-act]')) b.onpointerdown = (e) => { e.preventDefault(); hit[0][b.dataset.act] = true; };
})();

// ---------- 準備畫面 ----------
const mine = () => ({ name: cleanName(save.name || '總舖師'), chef: save.chef });
function setup() {
  G.role = 'host'; G.guest = null; if (!open(G.level)) G.level = 0;
  G.roster = [{ slot: 0, ...mine(), kind: 'me' }]; show('setup'); draw();
}
const freeSlot = () => [0, 1, 2, 3].find((s) => !G.roster.some((p) => p.slot === s)) ?? -1;
const spareChef = () => Object.keys(CHEFS).find((c) => !G.roster.some((p) => p.chef === c)) || 'kid';
function share() { draw(); G.host?.send({ k: 'room', roster: G.roster.map(({ slot, name, chef, kind }) => ({ slot, name, chef, kind: kind === 'bot' ? 'bot' : 'man' })), level: G.level }); }
function draw() {
  const host = G.role === 'host', focus = document.activeElement?.dataset?.key;
  $('setupTitle').textContent = host ? '選一場辦桌' : '等房主選關、上菜'; $('total').replaceChildren(pic('ui/star'), `${sum()} / ${LEVELS.length * 3}`);
  const cards = [...LEVELS, ENDLESS].map((l, i) => {
    const ok = host ? open(i) : i === G.level, stars = el('span');
    if (i < LEVELS.length) for (let s = 0; s < 3; s++) stars.append(pic(starsOf(i) > s ? 'ui/star' : 'ui/star-off')); else stars.append(save.end ? `最多 ${save.end} 道` : ok ? '看你能撐多久' : '第 3 關過了就開');
    const b = el('button', { className: 'level', disabled: !ok || !host, onclick: () => { G.level = i; share(); } }, el('span', { className: 'pic' }, ...l.dishes.slice(0, 4).map((d) => pic(`dish/${d}`))), el('b', { textContent: (i < LEVELS.length ? `${i + 1}. ` : '') + l.name }), el('small', {}, stars, ok || !host ? '' : pic('ui/lock', '還沒開放')));
    b.dataset.key = 'lv' + i; b.firstChild.style.backgroundImage = `url(assets/bg/${l.theme}.svg)`; b.setAttribute('aria-pressed', String(i === G.level)); if (!ok || !host) b.style.opacity = i === G.level ? 1 : 0.5; return b;
  });
  $('levels').replaceChildren(el('h3', { textContent: '上半場' }), ...cards.slice(0, HALF), el('h3', { textContent: '下半場：烤架、主桌貴客' }), ...cards.slice(HALF, LEVELS.length), el('h3', { textContent: '沒有盡頭' }), cards.at(-1));
  $('shopBtn').replaceChildren(pic('ui/shop'), el('span', { textContent: '家私店' }), pic('ui/coin'), String(save.wallet));
  $('chefs').replaceChildren(...Object.entries(CHEFS).map(([id, c]) => { const b = el('button', { title: c.name, onclick: () => { save.chef = id; keep(); if (host) { G.roster[0].chef = id; share(); } else { G.guest.send({ k: 'chef', chef: id }); draw(); } } }, pic(`chef/${id}-front`, c.name)); b.dataset.key = 'chef' + id; b.setAttribute('aria-pressed', String(save.chef === id)); return b; }));
  $('roster').replaceChildren(...G.roster.map((p) => { const li = el('li', {}, pic(`chef/${p.chef}-front`), el('span', { textContent: p.name }), el('small', { textContent: { me: '你', bot: '電腦', local: '方向鍵', man: p.slot === G.mySlot ? '你' : '' }[p.kind] || '' })); if (host && (p.kind === 'bot' || p.kind === 'local')) li.append(el('button', { textContent: '移除', onclick: () => { G.roster = G.roster.filter((q) => q !== p); share(); } })); return li; }));
  const full = freeSlot() < 0; $('addBot').disabled = full; $('addLocal').disabled = full || G.roster.some((p) => p.kind === 'local');
  document.querySelector('.tools').hidden = $('start').hidden = !host; $('name').disabled = !host;
  $('room').hidden = !host;
  if (host) $('room').replaceChildren(G.host?.code ? el('div', { className: 'code' }, el('b', { textContent: G.host.code }), el('button', { textContent: '複製邀請連結', onclick: invite })) : el('button', { id: 'openRoom', textContent: G.opening ? '開房中…' : '開房間找朋友', disabled: !!G.opening, onclick: openRoom }));
  if (focus) document.querySelector(`[data-key="${focus}"]`)?.focus();
}
function shop() {
  const list = el('div', { className: 'gear' }, ...Object.entries(GEAR).map(([id, g]) => {
    const lv = save.gear[id] || 0, cost = GEAR_COST[lv];
    return el('div', {}, pic('ui/gear-' + id), el('span', { textContent: g.name }, el('small', { textContent: g.text }), el('small', { textContent: '●'.repeat(lv) + '○'.repeat(3 - lv) })),
      el('button', { textContent: cost ? `${cost} 元` : '最好的了', disabled: !cost || save.wallet < cost, onclick: () => { save.wallet -= cost; save.gear[id] = lv + 1; keep(); audio.unlock(); audio.play('fixed'); if (Object.keys(GEAR).every((k) => save.gear[k])) badge('gear'); shop(); draw(); } }));
  }));
  ask(`家私店　${save.wallet} 元`, el('div', {}, el('p', { textContent: '每場賺的錢都會存起來。買了就一直有效，連線時用房主的家私。' }), list), [['好了', () => {}]]);
}
$('shopBtn').onclick = shop;
async function invite() { const url = `${location.origin}${location.pathname}?room=${G.host.code}`; try { await navigator.clipboard.writeText(url); toast('已複製，貼給朋友就能加入'); } catch { ask('邀請連結', el('p', { textContent: url }), [['關閉', () => {}]]); } }
async function openRoom() {
  G.opening = true; draw();
  const h = new Host({
    join: (name, chef) => { if (G.playing) return -1; if (freeSlot() < 0) { const b = G.roster.findIndex((p) => p.kind === 'bot'); if (b < 0) return -1; G.roster.splice(b, 1); } const slot = freeSlot(); G.roster.push({ slot, name, chef, kind: 'net' }); return slot; },
    leave: (slot) => { const p = G.roster.find((q) => q.slot === slot); if (!p) return; toast(`${p.name} 離開了`); if (G.playing) { p.kind = 'bot'; const i = G.sim.S.players.findIndex((q) => q.slot === slot); if (i >= 0) { G.sim.S.players[i].bot = true; new Bot(G.sim, i, G.crew); } } else G.roster = G.roster.filter((q) => q !== p); share(); },
    chef: (slot, id) => { const p = G.roster.find((q) => q.slot === slot); if (p && !G.playing) { p.chef = id; share(); } }, change: () => { audio.play('order'); share(); },
  });
  try { await h.open(); G.host = h; } catch (e) { toast(e.message); }
  G.opening = false; draw();
}
$('addBot').onclick = () => { G.roster.push({ slot: freeSlot(), name: '幫手', chef: spareChef(), kind: 'bot' }); share(); };
$('addLocal').onclick = () => { G.roster.push({ slot: freeSlot(), name: '二號', chef: spareChef(), kind: 'local' }); share(); toast('二號用方向鍵移動，逗號拿放、句號做事、斜線衝刺'); };
$('name').value = save.name; $('name').oninput = () => { save.name = $('name').value.slice(0, 8); keep(); if (G.role === 'host' && G.roster[0]) { G.roster[0].name = mine().name; share(); } };
$('leave').onclick = () => { hangUp(); show('title'); };
function hangUp() { G.host?.close(); G.guest?.close(); G.host = G.guest = null; G.playing = false; audio.stopMusic(); }
$('start').onclick = () => start();
$('go').onclick = () => { audio.unlock(); setup(); };

async function join(code) {
  audio.unlock(); code = cleanCode(code); if (code.length !== 5) return toast('房號是 5 個字');
  toast('連線中…'); hangUp();
  const g = new Guest({
    room: (d) => { if (!Array.isArray(d.roster)) return; G.roster = d.roster.filter((p) => CHEFS[p.chef]).map((p) => ({ slot: p.slot, name: cleanName(p.name), chef: p.chef, kind: p.kind === 'bot' ? 'bot' : 'man' })); if (levelAt(d.level)) G.level = d.level; if (!G.playing) draw(); },
    start: (d) => begin(d.level, null), snap: (S, e) => { if (!G.playing) return; G.S = S; e.forEach(react); }, back: () => { $('box').close(); G.playing = false; audio.stopMusic(); show('setup'); draw(); },
    pause: (d) => freeze(d.on === true, true), lost: () => { hangUp(); show('title'); ask('房主離線了', el('p', { textContent: '這間房間已經關閉。' }), [['知道了', () => {}]]); },
  });
  try { G.mySlot = await g.join(code, mine().name, save.chef); G.guest = g; G.role = 'guest'; show('setup'); draw(); toast('加入了，等房主上菜'); } catch (e) { toast(e.message); }
}
$('joinForm').onsubmit = (e) => { e.preventDefault(); join($('code').value); };

// ---------- 開打 ----------
function start() {
  audio.unlock(); const roster = [...G.roster].sort((a, b) => a.slot - b.slot), sim = new Sim(levelAt(G.level), roster.map((p) => ({ ...p, bot: p.kind === 'bot' })), { gear: save.gear });
  G.order = roster; G.crew = []; roster.forEach((p, i) => { if (p.kind === 'bot') new Bot(sim, i, G.crew, { delay: 0.35 }); });
  G.host?.send({ k: 'start', level: G.level }); begin(G.level, sim);
}
function begin(level, sim) {
  G.level = level; G.sim = sim; G.S = sim?.S || null; G.map = parse(levelAt(level)); G.playing = true; G.paused = false; G.ended = false; G.acc = 0; G.sendIn = 0; G.queue = []; G.ghost = null; G.reached = 0;
  G.me = sim ? G.order.map((p, i) => (p.kind === 'me' || p.kind === 'local' ? i : -1)).filter((i) => i >= 0) : [];
  // 前兩關第一次玩：借電腦幫手的腦袋當教練
  G.coach = sim && G.me.length === 1 && level < 2 && !starsOf(level) ? new Bot(sim, G.me[0], []) : null;
  view.level(levelAt(level)); if (levelAt(level).note) view.note(levelAt(level).note); G.shows = 0; hit[0] = {}; hit[1] = {}; down.clear(); $('box').close(); show('play'); audio.startMusic(); G.last = performance.now();
}
function loop(now) { requestAnimationFrame(loop); frame(now); }
function frame(now) {
  if (!G.playing) return;
  const dt = Math.min(0.1, (now - G.last) / 1000); G.last = now;
  if (G.sim) {
    if (!G.paused && !G.sim.S.over) for (G.acc += dt; G.acc >= 1 / 60; G.acc -= 1 / 60) { G.sim.step(1 / 60, inputs()); G.queue.push(...G.sim.events); G.sim.events.forEach(react); G.sim.events = []; }
    if (G.host && (G.sendIn -= dt) <= 0 && (!G.sentOver || !G.sim.S.over)) { G.sendIn = 1 / 15; G.host.snap({ k: 'snap', s: pack(G.sim.S), e: G.queue }); G.queue = []; G.sentOver = G.sim.S.over; } else if (!G.host) G.queue = [];
  } else if (G.S) { const i = G.S.players.findIndex((p) => p.slot === G.mySlot); G.me = i < 0 ? [] : [i]; if (i >= 0 && !G.paused) ghost(i, dt); }
  if (!G.S) return;
  const S = G.S, exact = {}; if (G.ghost && G.me.length) exact[G.me[0]] = G.ghost; else for (const i of G.sim ? S.players.keys() : []) exact[i] = S.players[i];
  const focus = G.me.map((i) => ({ at: facing(exact[i] || S.players[i], G.map), color: ['#FFC93C', '#5BD1FF', '#8FE36B', '#FF8FC0'][S.players[i].slot % 4] }));
  const goals = GOALS[G.level]?.[S.players.length - 1];
  view.draw(S, G.paused ? 0 : dt, { me: G.me, exact, focus, goals, hint: coach() });
  if (goals) { const n = goals.filter((v) => S.money >= v).length; if (n > G.reached) { G.reached = n; audio.play('star'); } }
  if (S.left !== null) audio.hurry(S.left < 30);
  for (const i of G.me) { const a = S.players[i].act; if (a && (G.beat = (G.beat || 0) + dt) > 0.17) { G.beat = 0; const p = S.players[i]; audio.play(p.hold?.k === 'ext' ? 'spray' : G.map.cells[a.at]?.type === 'sink' ? 'wash' : 'chop'); } }
  if (S.over && !G.ended) { G.ended = true; setTimeout(result, 900); }
}
function inputs() {
  const S = G.sim.S; let k = 0;
  return G.order.map((p, i) => { if (S.players[i].bot) return G.crew.find((b) => b.i === i)?.think(1 / 60) || {}; return p.kind === 'net' ? G.host?.take(p.slot) || {} : read(k++); });
}
/** 客人端：先走自己的，再慢慢對齊房主的位置 */
function ghost(i, dt) {
  const p = G.S.players[i], inp = read(0); G.guest.input(inp);
  const q = (G.ghost ??= { x: p.x, y: p.y, fx: p.fx, fy: p.fy, dash: 0, cool: 0 }); q.hold = p.hold; q.stun = p.stun; q.cool = Math.max(0, q.cool - dt);
  if (inp.dash && !q.cool && !q.stun) { q.dash = 0.17; q.cool = 0.75; }
  walk(q, inp.x, inp.y, dt, G.map, G.S.env);
  const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy), still = !inp.x && !inp.y;
  if (d > 2.2) { q.x = p.x; q.y = p.y; } else if (still || d > 0.9) { const f = 1 - Math.exp(-dt * (still ? 7 : 5)); q.x += dx * f; q.y += dy * f; }
}
const key = (a) => (document.body.classList.contains('has-touch') ? `「${a === 'grab' ? '拿放' : '做事'}」` : a === 'grab' ? '空白鍵' : 'E 鍵');
function coach() {
  const c = G.coach; if (!c || G.paused || G.S.over || G.S.served >= 4) return null;
  if (c.p.act) return null; c.target = null; c.plan(); const t = c.target; if (!t) return null;
  const type = G.map.cells[t.at].type, h = c.p.hold, words = { crate: '拿食材', board: h ? '放到砧板上' : t.act === 'work' ? '切菜' : '拿起切好的料', sink: t.act === 'work' ? '洗盤子' : h ? '放進水槽' : '拿一個乾淨盤子', table: h ? '端給點菜的那一桌' : '把髒盤子收走', trash: '丟掉' }[type] || (h?.k === 'plate' ? '盛起來' : t.act === 'work' ? '清掉焦鍋' : h ? '放下去' : '拿起來');
  let xy; if (type === 'table') { const q = G.map.tables[G.map.cells[t.at].table]; xy = [q.x * 80 + 80, TOP + q.y * 80 - 40]; }
  return { at: t.at, xy, text: `走到箭頭那裡，按${key(t.act)}${words}` };
}
function react(e) {
  const S = G.S; if (!S) return; const mineE = G.me.includes(e.p), p = S.players[e.p], px = p ? p.x * 80 : 0, py = p ? TOP + p.y * 80 - 90 : 0;
  if (!['take', 'put', 'no', 'dash', 'trash', 'cut', 'clean'].includes(e.k) || mineE) audio.play(e.k === 'ate' ? '' : e.k);
  if (e.k === 'no' && mineE && e.why) view.pop(px, py, e.why, '#fff', 23);
  if (e.k === 'serve') { const [x, y] = view.center(e.at); view.pop(x, y - 40, `+${e.pay}`, '#FFD23F', e.vip ? 52 : 40); if (e.vip && count('vip') >= 15) badge('vip'); view.spark(x, y, 10); if (e.combo > 1) view.pop(x, y - 88, `照順序 ×${Math.min(4, e.combo)}`, '#fff', 24); if (e.combo >= 6) badge('combo6'); if (e.combo >= 15) badge('combo15'); badge('first'); const n = count('served'); if (n >= 100) badge('serve100'); if (n >= 500) badge('serve500'); }
  if (e.k === 'lost') view.pop(G.map.tables[e.table].x * 80 + 80, TOP + G.map.tables[e.table].y * 80, `-${e.cost}`, '#FF7B7B', 34);
  if (e.k === 'event' && EVENTS[e.what]) { view.shout(e.what); if (e.what === 'show') { badge('show'); if (++G.shows >= 3) badge('show2'); audio.play('show'); } }
  if (e.k === 'fire') badge('burn');
  if (e.k === 'fixed') { view.pop(px, py, { fire: '滅火了！', blackout: '電來了！', flood: '水通了！', gasout: '瓦斯換好了！' }[e.what], '#8FE36B', 28); if (mineE) { if (e.what === 'fire' && count('fires') >= 5) badge('fire'); if (e.what === 'gasout' && count('gas') >= 5) badge('gas'); if ((e.what === 'blackout' || e.what === 'flood') && count('fixed') >= 10) badge('fix'); } }
  if (!mineE) return;
  if (e.k === 'clean' && count('washed') >= 60) badge('wash');
  if (e.k === 'rescue') { badge('cat'); view.pop(px, py, '搶回來了！', '#8FE36B', 26); }
  if (e.k === 'flip' && count('flip') >= 30) badge('flip');
  if (e.k === 'hush') { view.pop(px, py, '乖乖坐好！', '#8FE36B', 26); if (count('hush') >= 12) badge('hush'); }
  if (e.k === 'blasted' && count('boom') >= 5) badge('boom');
  if (e.k === 'shake' && count('shaken') >= 10) badge('mla');
}

// ---------- 暫停與結算 ----------
function pause(on) { if (G.S?.over || !G.playing) return; if (G.role === 'host') { freeze(on); G.host?.send({ k: 'pause', on }); } else ask('暫停', el('p', { textContent: '其他人還在出菜，廚房不會停。' }), [['繼續', () => {}], ['離開房間', () => { hangUp(); show('title'); }]]); }
function freeze(on, remote) {
  G.paused = on; if (!on) { $('box').close(); G.last = performance.now(); return; }
  if (remote) return ask('房主暫停了', el('p', { textContent: '等一下就繼續。' }), [['離開房間', () => { hangUp(); show('title'); }]], true);
  ask('暫停', recipes(levelAt(G.level).dishes), [['繼續', () => pause(false)], ['重來', () => { G.host?.send({ k: 'pause', on: false }); start(); }], ['換一關', back], [audio.isMuted() ? '開聲音' : '關聲音', () => { audio.toggleMute(); freeze(true); }]], true);
}
function back() { G.playing = false; audio.stopMusic(); G.host?.send({ k: 'back' }); show('setup'); share(); }
function recipes(dishes) {
  const t = el('table'); for (const d of dishes) { const r = el('tr', {}, el('td', {}, Object.assign(pic(`dish/${d}`), { width: 46 })), el('td', { textContent: DISHES[d].name })), c = el('td'); DISHES[d].parts.forEach((p, i) => { if (i) c.append('　加　'); for (const g of p.ings) c.append(Object.assign(pic(`ing/${g.replace('*', '')}${g.endsWith('*') ? '-cut' : ''}`), { width: 34 })); c.append(p.cook ? ` ${COOKERS[p.cook]}` : ' 直接上盤'); }); r.append(c); t.append(r); } return t;
}
function result() {
  if (!G.playing) return; const S = G.S, goals = GOALS[G.level]?.[S.players.length - 1], n = goals ? goals.filter((v) => S.money >= v).length : 0, host = G.role === 'host'; audio.stopMusic(); audio.play('over');
  const body = [];
  if (goals) {
    const first = !starsOf(G.level); if (n > starsOf(G.level)) save.stars[G.level] = n; save.money[G.level] = Math.max(save.money[G.level] || 0, S.money);
    body.push(el('div', { className: 'won' }, ...[0, 1, 2].map((i) => Object.assign(pic(n > i ? 'ui/star' : 'ui/star-off'), { className: n > i ? 'on' : '' }))));
    if (n && !S.lost) badge('nolost'); if (n && (G.role === 'guest' || G.roster.some((p) => p.kind === 'net'))) badge('team'); if (sum() >= 18) badge('half'); if (sum() >= 36) badge('all'); if (sum() >= LEVELS.length * 3) badge('tour');
    body.push(el('p', { className: 'money', textContent: `${S.money} 元` }), el('p', { className: 'center', textContent: n === 0 ? `還差 ${goals[0] - S.money} 元就過關` : n < 3 ? `再 ${goals[n] - S.money} 元就 ${n + 1} 星` : first ? '第一次就滿星，賓主盡歡！' : '賓主盡歡！' }));
  } else { save.end = Math.max(save.end, S.served); if (S.served >= 20) badge('end20'); if (S.served >= 50) badge('end50'); body.push(el('p', { className: 'money', textContent: `端出 ${S.served} 道` }), el('p', { className: 'center', textContent: `賺了 ${S.money} 元，你的最高紀錄是 ${save.end} 道` })); }
  save.wallet += S.money; keep(); body.push(el('p', { className: 'center', textContent: `出菜 ${S.served} 道　小費 ${S.tips} 元　最長連段 ${S.best}　氣走 ${S.lost} 桌` }), el('p', { className: 'center', textContent: `錢包現在有 ${save.wallet} 元，可以去家私店添購` }));
  const next = G.level + 1 < LEVELS.length && n > 0;
  ask(goals ? (n ? '收桌，辛苦了' : '這桌辦砸了') : '收攤', el('div', {}, ...body), host ? [...(next ? [['下一關', () => { G.level++; G.playing = false; share(); start(); }]] : []), [n || !goals ? '再玩一次' : '重來', start], ['選關', back], ['家私店', () => { back(); shop(); }]] : [['等房主繼續', () => {}, true], ['離開房間', () => { hangUp(); show('title'); }]], true);
}
/** 對話框。btns: [文字, 動作, 停用] */
function ask(title, body, btns, lock) {
  const b = $('box'); b.oncancel = (e) => { if (lock) { e.preventDefault(); if (G.paused && G.role === 'host') pause(false); } };
  b.replaceChildren(el('div', { className: 'in' }, el('h2', { textContent: title }), body, el('div', { className: 'row' }, ...btns.map(([t, f, off], i) => el('button', { textContent: t, disabled: !!off, className: i === 0 && !off ? 'big' : '', onclick: () => { b.close(); f(); } }))))); if (!b.open) b.showModal();
}
$('pauseBtn').append(pic('ui/pause')); $('pauseBtn').onclick = () => pause(true);
addEventListener('pagehide', () => { G.host?.close(); G.guest?.close(); }); // 關分頁時馬上通知對方
document.addEventListener('visibilitychange', () => { if (document.hidden && G.playing && G.role === 'host' && !G.paused) pause(true); });
$('howBtn').onclick = () => ask('怎麼玩', el('div', {}, el('ol', {}, ...['看桌上的泡泡：幾號桌要什麼菜、怎麼做，上面的單子都有畫。', '拿料，要切的先放砧板切，再下對的鍋。', '熟了拿盤子去盛，端到同一個號碼的桌子。放太久會焦，再放會起火。', '照點菜的順序出菜，小費最多變 4 倍。連續 6 道會叫來電子花車：客人忘記催，小費再加倍。', '烤架烤到一半要按「做事」翻面，不翻會焦。', '戴皇冠的金色泡泡是主桌貴客，付得多但沒耐心。', '吃完記得收髒盤子來洗，不然沒盤子裝菜。'].map((t) => el('li', { textContent: t }))),
  el('table', {}, ...[['', '單人', '同鍵盤第二人'], ['移動', 'WASD 或方向鍵', '方向鍵'], ['拿起、放下', '空白鍵或 J', '，'], ['切菜、洗碗、修理', 'E 或 K', '。'], ['衝刺', '左 Shift 或 L', '／']].map((r) => el('tr', {}, ...r.map((c) => el('td', { textContent: c }))))), el('p', { textContent: '手機把畫面橫過來，左邊搖桿、右邊三個按鈕。' })), [['知道了', () => {}]]);
$('badgeBtn').onclick = () => ask(`成就 ${Object.keys(save.badges).length} / ${BADGES.length}`, el('div', { className: 'badges' }, ...BADGES.map((b) => el('div', { className: save.badges[b.id] ? '' : 'off' }, pic(b.icon), el('span', { textContent: b.name }, el('small', { textContent: b.text }))))), [['關閉', () => {}]]);
const muteText = () => { $('muteBtn').textContent = audio.isMuted() ? '聲音：關' : '聲音：開'; }; $('muteBtn').onclick = () => { audio.unlock(); audio.toggleMute(); muteText(); }; muteText();

show('title'); preload(); requestAnimationFrame(loop);
const code = new URLSearchParams(location.search).get('room'); if (code) { $('code').value = cleanCode(code); toast('按「加入朋友」就進房間'); }
window.__bz = { G, save, start, setup, view, Bot, frame, share,
  /** 自動測試：你的角色也交給電腦，快轉 secs 秒 */
  run(secs) { G.order.forEach((p, i) => { if (!G.crew.some((b) => b.i === i)) { G.sim.S.players[i].bot = true; new Bot(G.sim, i, G.crew); } }); let t = performance.now(); G.last = t; for (let k = 0; k < secs * 20; k++) frame((t += 50)); G.last = performance.now(); } }; // 測試用
