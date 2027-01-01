// 合成音效和背景音樂，沒有音檔。
let ac, master, music, timer, step = 0, noiseBuf;
let muted = localStorage.getItem('bz-muted') === '1';
const LOUD = 0.3;
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : LOUD; master.connect(ac.destination);
  music = ac.createGain(); music.gain.value = 0.3; music.connect(master);
}
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; localStorage.setItem('bz-muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : LOUD; return muted; }
function tone(type, from, to, dur, vol, out = master, at = ac.currentTime) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + dur);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.02);
}
function noise(dur, vol, freq, out = master, at = ac.currentTime) {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + dur);
}
const seq = (type, fs, gap, dur, vol) => fs.forEach((f, i) => tone(type, f, f, dur, vol, master, ac.currentTime + i * gap));
const SFX = {
  take: () => tone('sine', 420, 640, 0.08, 0.3), put: () => { tone('sine', 300, 180, 0.09, 0.4); noise(0.04, 0.2, 900); },
  chop: () => { noise(0.05, 0.6, 1400); tone('triangle', 240, 120, 0.05, 0.3); }, cut: () => seq('triangle', [660, 880], 0.06, 0.1, 0.3),
  dash: () => noise(0.14, 0.3, 700), no: () => tone('square', 170, 140, 0.12, 0.12), done: () => seq('triangle', [784, 1047], 0.1, 0.22, 0.35),
  beep: () => tone('square', 980, 980, 0.07, 0.12), burnt: () => noise(0.6, 0.5, 2600), fire: () => { noise(0.8, 0.9, 500); tone('sawtooth', 200, 90, 0.4, 0.2); },
  spray: () => noise(0.16, 0.35, 3800), wash: () => noise(0.09, 0.2, 2200), clean: () => tone('sine', 1200, 1600, 0.12, 0.25), trash: () => noise(0.18, 0.5, 400),
  serve: () => { seq('triangle', [523, 659, 784, 1047], 0.06, 0.2, 0.35); noise(0.05, 0.2, 5000); }, order: () => seq('sine', [880, 1175], 0.12, 0.25, 0.3),
  lost: () => seq('sawtooth', [330, 262, 196], 0.14, 0.24, 0.18), event: () => seq('square', [440, 554, 440, 554], 0.1, 0.12, 0.14), fixed: () => seq('sine', [523, 784, 1047], 0.08, 0.2, 0.32),
  steal: () => tone('sawtooth', 520, 900, 0.3, 0.15), scare: () => tone('sawtooth', 900, 420, 0.22, 0.15), rescue: () => seq('sine', [660, 990], 0.08, 0.16, 0.3), shake: () => seq('square', [300, 360, 300, 360], 0.12, 0.1, 0.1),
  ping: () => seq('triangle', [698, 932], 0.07, 0.14, 0.32), flip: () => { noise(0.22, 0.5, 3200); tone('sine', 380, 760, 0.12, 0.25); }, bump: () => tone('sine', 300, 120, 0.18, 0.4), hush: () => seq('sine', [784, 659], 0.1, 0.16, 0.3),
  boom: () => { for (let i = 0; i < 5; i++) noise(0.09, 0.8, 900 + i * 300, master, ac.currentTime + i * 0.055); tone('triangle', 160, 50, 0.3, 0.5); }, show: () => seq('square', [523, 659, 784, 1047, 784, 1047, 1319], 0.1, 0.2, 0.16),
  over: () => seq('triangle', [523, 523, 523, 698, 880], 0.14, 0.3, 0.35), star: () => seq('triangle', [880, 1319], 0.08, 0.35, 0.4),
};
export const play = (n) => { if (ac && !muted && SFX[n]) SFX[n](); };
// 原創：辦桌 nakashi 風的小進行曲，最後三十秒會加快
const BASS = [0, 7, 0, 7, 5, 0, 7, 0], TUNE = [12, null, 16, 19, 21, 19, 16, null, 17, null, 21, 24, 21, 19, 16, 14, 12, null, 14, 16, 19, null, 16, 14, 12, 14, 16, 12, 9, null, 12, null];
let tempo = 0.15;
export const hurry = (on) => { tempo = on ? 0.115 : 0.15; };
export function startMusic() {
  if (!ac || timer) return; let next = ac.currentTime + 0.05; const hz = (n) => 196 * 2 ** (n / 12);
  timer = setInterval(() => {
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const b = step % 32, root = BASS[(step >> 3) % 8];
      if (b % 4 === 0) tone('triangle', hz(root) / 2, hz(root) / 2, 0.16, 0.7, music, next);
      if (b % 4 === 2) { for (const c of [0, 4, 7]) tone('triangle', hz(root + c), hz(root + c), 0.08, 0.16, music, next); noise(0.04, 0.2, 5000, music, next); }
      const n = TUNE[(step + ((step >> 5) % 2 ? 8 : 0)) % 32]; if (n !== null && (step >> 6) % 3 !== 2) tone('square', hz(n), hz(n), 0.13, 0.09, music, next);
      step++; next += tempo;
    }
  }, 80);
}
export function stopMusic() { clearInterval(timer); timer = null; hurry(false); }
