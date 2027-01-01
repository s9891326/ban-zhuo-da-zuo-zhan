// 玩家直連的房間（PeerJS，公開伺服器只負責介紹雙方認識）。房主的瀏覽器跑廚房，客人送操作、收快照。
import { CHEFS } from './data.js';

const PREFIX = 'banzhuo-v2-';
const LETTERS = 'ACDEFHJKMNPRTUVWXY23456789';
export const cleanName = (n) => String(n ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 8) || '幫廚';
export const cleanCode = (s) => String(s ?? '').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const roomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => LETTERS[b % LETTERS.length]).join('');
const EXPLAIN = {
  'peer-unavailable': '找不到這個房間，請確認房號，或請房主重新開房。', network: '連不上配對伺服器，請檢查網路後再試一次。',
  'server-error': '配對伺服器暫時沒有回應，請稍後再試。', 'browser-incompatible': '這個瀏覽器不支援連線，請改用新版 Chrome、Edge、Firefox 或 Safari。',
};
const explain = (e) => EXPLAIN[e?.type] || '連線失敗，請再試一次。';
const num = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);

export class Host {
  /** on: join(name, chef) → slot 或 -1、leave(slot)、chef(slot, id)、change() */
  constructor(on) { this.on = on; this.links = new Map(); this.inputs = {}; }
  open(tries = 3) {
    return new Promise((resolve, reject) => {
      if (!window.Peer) return reject(new Error('連線元件沒有載入，請重新整理。'));
      const code = roomCode(), peer = (this.peer = new window.Peer(PREFIX + code));
      let opened = false;
      const timer = setTimeout(() => { if (!opened) { peer.destroy(); reject(new Error('配對伺服器沒有回應，請稍後再試。')); } }, 15000);
      peer.on('open', () => { clearTimeout(timer); opened = true; this.code = code; resolve(code); });
      peer.on('error', (e) => {
        if (opened) return;
        clearTimeout(timer); peer.destroy();
        if (e.type === 'unavailable-id' && tries > 1) this.open(tries - 1).then(resolve, reject); else reject(new Error(explain(e)));
      });
      peer.on('disconnected', () => { if (opened && !peer.destroyed) setTimeout(() => !peer.destroyed && peer.reconnect(), 1500); });
      peer.on('connection', (conn) => this.accept(conn));
    });
  }
  accept(conn) {
    let slot = -1;
    conn.on('data', (d) => {
      if (!d || typeof d !== 'object') return;
      if (d.k === 'hello' && slot < 0) {
        slot = this.on.join(cleanName(d.name), CHEFS[d.chef] ? d.chef : 'kid');
        if (slot < 0) { conn.send({ k: 'full' }); setTimeout(() => conn.close(), 400); return; }
        this.links.set(slot, conn); this.inputs[slot] = { x: 0, y: 0, g: 0, w: 0, d: 0, n: [0, 0, 0] };
        conn.send({ k: 'you', slot }); this.on.change();
      } else if (slot < 0) return;
      else if (d.k === 'in') { // g/w/d 是累計按了幾次，漏了一則也不會少按
        const i = this.inputs[slot]; i.x = num(d.x); i.y = num(d.y);
        for (const q of ['g', 'w', 'd']) if (Number.isInteger(d[q]) && d[q] > i[q]) i[q] = Math.min(d[q], i[q] + 3);
      } else if (d.k === 'chef' && CHEFS[d.chef]) this.on.chef(slot, d.chef);
    });
    const gone = () => { if (slot < 0 || this.links.get(slot) !== conn) return; this.links.delete(slot); delete this.inputs[slot]; this.on.leave(slot); };
    conn.on('close', gone); conn.on('error', gone);
    conn.on('iceStateChanged', (s) => { if (s === 'failed' || s === 'closed') gone(); });
  }
  take(slot) {
    const i = this.inputs[slot]; if (!i) return {};
    const hit = (q, k) => { if (i.n[k] < i[q]) { i.n[k]++; return true; } return false; };
    return { x: i.x, y: i.y, grab: hit('g', 0), work: hit('w', 1), dash: hit('d', 2) };
  }
  send(msg) { for (const c of this.links.values()) if (c.open) c.send(msg); }
  /** 對方塞車時跳過純快照，延遲才不會越積越多 */
  snap(msg) { for (const c of this.links.values()) if (c.open && !((c.dataChannel?.bufferedAmount || 0) > 60000 && !msg.e.length)) c.send(msg); }
  close() { this.links.clear(); this.peer?.destroy(); }
}

export class Guest {
  /** on: room(d)、start(d)、snap(state, events)、back()、pause(on)、lost() */
  constructor(on) { this.on = on; this.done = false; this.count = { g: 0, w: 0, d: 0 }; this.last = ''; }
  join(code, name, chef) {
    return new Promise((resolve, reject) => {
      if (!window.Peer) return reject(new Error('連線元件沒有載入，請重新整理。'));
      const peer = (this.peer = new window.Peer());
      const fail = (msg) => { clearTimeout(timer); this.close(); reject(new Error(msg)); };
      const timer = setTimeout(() => fail('連線逾時。有些公司或學校網路會擋住玩家直連，可以改用手機熱點試試。'), 20000);
      peer.on('error', (e) => { if (!this.slotted) fail(explain(e)); });
      peer.on('open', () => {
        const conn = (this.conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' }));
        conn.on('open', () => conn.send({ k: 'hello', name, chef }));
        conn.on('data', (d) => {
          if (!d || typeof d !== 'object') return;
          if (d.k === 'full') fail('房間已滿，或正在出菜。請稍後再加入。');
          else if (d.k === 'you') { clearTimeout(timer); this.slotted = true; resolve(d.slot); }
          else if (d.k === 'snap') { try { this.on.snap(JSON.parse(d.s), d.e || []); } catch { /* 壞掉的快照就等下一張 */ } }
          else if (['room', 'start', 'back', 'pause'].includes(d.k)) this.on[d.k](d);
        });
        const lost = () => { if (this.done) return; if (!this.slotted) return fail('房主關閉了連線。'); this.close(); this.on.lost(); };
        conn.on('close', lost); conn.on('iceStateChanged', (s) => { if (s === 'failed' || s === 'closed') lost(); });
      });
    });
  }
  send(msg) { if (this.conn?.open) this.conn.send(msg); }
  input(i) {
    if (i.grab) this.count.g++; if (i.work) this.count.w++; if (i.dash) this.count.d++;
    const m = { k: 'in', x: Math.round((i.x || 0) * 20) / 20, y: Math.round((i.y || 0) * 20) / 20, ...this.count }, key = JSON.stringify(m);
    if (key !== this.last) { this.last = key; this.send(m); }
  }
  close() { this.done = true; this.peer?.destroy(); }
}
