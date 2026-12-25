import { O, lin, rad, g, rect, circ, ell, path, line, ol, grp, tf, limb, star, spark, flame } from './art-b-lib.mjs';
import { bossHead, eye } from './art-b-face.mjs';
import { hero } from './art-b-hero.mjs';

const ui = { 'ui/hero': hero };
const icon = (name, body, defs = '') => ui['ui/' + name] = { w: 64, h: 64, body: (defs ? `<defs>${defs}</defs>` : '') + body };
const gold = lin('a', ['#FFF08A', '#FFC021', '#E8890C']);
const red = lin('a', ['#FF7A70', '#E5383B', '#A3122F']);
const steel = lin('a', ['#F1F7FC', '#C9D6E2', '#8FA3B8']);
const o = ol(3.5);

const starShape = (c, hi) => star(32, 34, 29, 14, c, { ...ol(4) }) + line('M27 22L31 13', hi, 4) + line('M15 28H22', hi, 4);
icon('star', starShape(g('a'), '#FFFBE0'), gold);
icon('star-off', starShape(g('a'), '#E4E6EE'), lin('a', ['#C4C6D2', '#9A9CAC', '#777A8E']));
icon('coin', circ(32, 33, 28, '#C9710C', ol(4)) + circ(32, 30, 27, g('a'), ol(3)) + circ(32, 30, 19, 'none', { stroke: '#D98A0C', stroke_width: 3 })
  + rect(24, 22, 16, 16, '#B8660A', { rx: 2, ...ol(3) }) + line('M27 36H38V26', '#FFE27A', 2) + line('M14 24Q18 12 30 9', '#FFFBE0', 4) + spark(50, 14, 8, '#FFF9F2'), gold);
icon('lock', path('M18 30V21C18 2 46 2 46 21V30', 'none', { stroke: O, stroke_width: 13 }) + line('M18 30V21C18 2 46 2 46 21V30', '#C9D6E2', 6)
  + rect(9, 27, 46, 33, g('a'), { rx: 9, ...ol(4) }) + circ(32, 40, 6, O) + line('M32 42V50', O, 6) + line('M15 34Q16 31 21 31', '#FFFBE0', 4), gold);
icon('trophy', path('M17 12H6Q4 32 21 34M47 12H58Q60 32 43 34', 'none', { stroke: O, stroke_width: 10 }) + line('M17 12H6Q4 32 21 34M47 12H58Q60 32 43 34', '#FFC021', 4)
  + rect(27, 38, 10, 14, '#E8890C', o) + rect(16, 49, 32, 11, '#8E5629', { rx: 3, ...o }) + line('M22 54H42', '#FFD23F', 3)
  + path('M14 5H50V22Q48 41 32 42T14 22Z', g('a'), ol(4)) + line('M20 11V22Q21 30 25 33', '#FFFBE0', 4) + star(33, 21, 9, 4, '#FFF9F2'), gold);
const speaker = path('M7 23H18L33 9V55L18 41H7Z', g('a'), ol(4)) + line('M12 28H18L28 19', '#FFFFFF', 3);
icon('sound', speaker + [['M41 23Q48 32 41 41'], ['M48 14Q62 32 48 50']].map(([d]) => line(d, O, 10) + line(d, '#FFD23F', 4)).join(''), steel);
icon('mute', speaker + line('M41 23L58 41M58 23L41 41', O, 12) + line('M41 23L58 41M58 23L41 41', '#E5383B', 5.5), steel);
icon('home', rect(43, 8, 9, 18, '#8E5629', o) + rect(12, 28, 40, 31, '#FFF9F2', { rx: 3, ...ol(4) }) + rect(25, 39, 14, 20, '#C98647', o) + circ(35, 49, 1.8, O)
  + path('M3 32L32 5L61 32L54 39L32 19L10 39Z', g('a'), ol(4)) + line('M12 29L32 11', '#FFC0B8', 3), red);
icon('pause', circ(32, 32, 28, g('a'), ol(4)) + rect(19, 18, 10, 28, '#FFF9F2', { rx: 4, ...o }) + rect(35, 18, 10, 28, '#FFF9F2', { rx: 4, ...o }) + line('M11 25Q15 13 27 9', '#FFC0B8', 3.5), red);
icon('crown', path('M8 48L4 16L21 30L32 8L43 30L60 16L56 48Z', g('a'), ol(4)) + rect(8, 45, 48, 13, '#E8890C', { rx: 4, ...ol(4) })
  + [[4, 16], [32, 8], [60, 16]].map(([x, y]) => circ(x === 4 ? 6 : x === 60 ? 58 : x, y, 5, '#FFD23F', ol(2.5))).join('')
  + circ(32, 40, 6, '#E5383B', ol(2.5)) + circ(17, 51.5, 3, '#58D6FF') + circ(32, 51.5, 3, '#E5383B') + circ(47, 51.5, 3, '#58D6FF') + line('M13 36L12 28', '#FFFBE0', 3), gold);

const mitt = (x, y, r = 0, s = 1) => grp(path('M-10 -4Q-12 -14 -2 -13H8Q16 -12 14 0Q13 14 0 14T-12 6Z', '#FFD3AE', ol(3.5)) + line('M-4 -3H12M-4 4H11', '#D98F6A', 2), tf(x, y, s, r));
icon('knife', grp(path('M-25 -15H17V11H-6Q-22 6-25 -15Z', g('a'), ol(4)) + line('M-18 -9H12', '#FFFFFF', 3.5) + rect(16, -14, 18, 12, '#8E5629', { rx: 5, ...ol(3.5) }) + circ(28, -8, 2, '#FFD23F'), tf(29, 29, 1, -35))
  + mitt(49, 21, -35) + line('M8 50L4 55M18 54L17 61M28 53L31 59', O, 3.5), steel);
icon('hand', ell(32, 55, 25, 7, '#C9D6E2', o) + ell(32, 53, 14, 3.5, '#F1F7FC')
  + path('M18 29V14Q18 7 23.5 7T29 14V9Q29 3 34.5 3T40 9V13Q40 8 45 8T50 14V34Q50 47 35 47Q23 47 15 36L8 26Q7 19 14 21Z', '#FFD3AE', ol(4))
  + line('M29 14V25M40 12V25', O, 2.5) + line('M22 13V24', '#FFF0E0', 3) + line('M57 28V44M57 44L52 38M57 44L62 38', O, 7) + line('M57 28V44M57 44L52 38M57 44L62 38', '#FFD23F', 3));
icon('dash', line('M3 20H17M2 33H14M6 46H18', O, 8) + line('M3 20H17M2 33H14M6 46H18', '#FFD23F', 3.5)
  + grp(path('M-22 6Q-24 -10 -8 -10L16 -12Q28 -10 26 2Q24 12 10 11L-10 14Q-21 15-22 6Z', '#FFF9F2', ol(4)) + path('M-21 8Q-10 18 10 13Q24 14 26 4L26 9Q24 19 8 18L-8 21Q-20 20-21 8Z', '#2F6FDE', ol(3))
    + line('M-8 -8Q2 -5 6 8M19 -10Q8 -4 6 8', O, 8) + line('M-8 -8Q2 -5 6 8M19 -10Q8 -4 6 8', '#2F6FDE', 4), tf(38, 29, 1, -18))
  + ell(20, 55, 6, 4, '#FFF9F2', ol(2)) + ell(33, 57, 4, 3, '#FFF9F2', ol(2)));
icon('bot', rect(5, 34, 10, 16, '#2F6FDE', { rx: 4, ...o }) + rect(49, 34, 10, 16, '#2F6FDE', { rx: 4, ...o })
  + rect(11, 23, 42, 37, g('a'), { rx: 13, ...ol(4) }) + rect(17, 30, 30, 21, '#2A3A68', { rx: 9 })
  + line('M22 41Q26 34 30 41M34 41Q38 34 42 41', '#7FF0FF', 3.5) + line('M28 46Q32 49 36 46', '#7FF0FF', 2.5) + circ(17, 53, 3, '#FF7F8A') + circ(47, 53, 3, '#FF7F8A')
  + path('M19 24V17C8 17 9 3 20 7C21 0 43 0 44 7C55 3 56 17 45 17V24Z', '#FFF9F2', o) + line('M19 19H45', '#E5383B', 3.5), steel);
icon('phone', rect(12, 4, 33, 56, g('a'), { rx: 8, ...ol(4) }) + rect(17, 11, 23, 38, '#BFEAFF', { rx: 3, ...ol(2.5) }) + line('M24 55H33', '#FFF9F2', 3.5)
  + line('M20 25L30 15', '#FFFFFF', 3) + [['M45 24Q51 30 45 36'], ['M50 17Q63 30 50 43']].map(([d]) => line(d, O, 9) + line(d, '#58B947', 4)).join('') + circ(28.5, 32, 6, '#58B947', ol(2.5)), red);

// ---------- 事件 ----------
icon('blackout', circ(32, 32, 30, '#3B3A66', ol(3)) + path('M32 9C19 9 14 22 20 31Q25 37 25 43H39Q39 37 44 31C50 22 45 9 32 9Z', '#8B8FA8', ol(3.5))
  + line('M21 22Q23 14 30 13', '#D8DAEA', 3.5) + rect(24, 43, 16, 12, '#C9D6E2', { rx: 3, ...o }) + line('M25 49H39', O, 2) + line('M27 26L31 32L34 27L37 32', O, 2.5)
  + line('M11 55L53 13', O, 10) + line('M11 55L53 13', '#FF5C5E', 4.5));
const drop = (x, y, s, r) => grp(path('M0 -10C4 -3 8 0 8 5C8 16-8 16-8 5C-8 0-4 -3 0 -10Z', '#7ED3FF', ol(3 / s)) + circ(-3, 5, 2.2, '#FFF'), tf(x, y, s, r));
icon('flood', path('M4 40Q10 34 16 40Q14 20 24 22Q28 10 36 20Q48 16 46 40Q54 34 60 40Q66 58 32 60T4 40Z', g('a'), ol(4))
  + line('M14 47Q22 42 30 47T48 46', '#E8F8FF', 3.5) + drop(13, 19, 1, -28) + drop(52, 18, 1, 28) + drop(31, 9, .7, 0), lin('a', ['#8FDBF5', '#3E9BD8', '#2268B0']));
icon('gasout', rect(19, 7, 20, 11, 'none', { rx: 4, ...ol(4) }) + rect(10, 16, 39, 44, g('a'), { rx: 14, ...ol(4) }) + line('M11 36H48', '#B8480C', 3) + line('M17 25V50', '#FFE0B8', 4)
  + circ(45, 43, 16, '#FFF9F2', { opacity: .95 }) + circ(45, 43, 15, 'none', { stroke: O, stroke_width: 9 }) + circ(45, 43, 15, 'none', { stroke: '#E5383B', stroke_width: 5 }) + line('M35 33L55 53', '#E5383B', 5), lin('a', ['#FFB055', '#FF8A1F', '#C9560F']));
const gust = ['M4 22H38C50 22 50 7 40 8Q34 9 35 15', 'M4 35H52C66 35 63 54 51 50Q47 48 48 44', 'M9 48H28C39 48 38 61 29 59'];
icon('wind', gust.map(d => line(d, O, 11)).join('') + gust.map(d => line(d, '#BFEAFF', 5)).join('')
  + path('M46 17Q55 8 62 16Q56 27 46 17Z', '#58B947', ol(2.5)) + line('M47 17L58 16', O, 1.8));
icon('cat', path('M8 34L7 6L26 17Q32 15 38 17L57 6L56 34Q61 58 32 59T8 34Z', g('a'), ol(4))
  + path('M12 14L21 20L13 26ZM52 14L43 20L51 26Z', '#FF9A9A') + line('M32 18V26M24 19L26 25M40 19L38 25', '#C9641A', 3.5)
  + ell(32, 45, 14, 10, '#FFF0DC') + eye(21, 34, 7) + eye(43, 34, 7) + path('M28 41H36L32 45Z', '#E5586A', ol(1.8)) + line('M25 48Q29 52 32 47Q35 52 39 48', O, 2.2)
  + line('M2 40L13 42M3 50L14 47M62 40L51 42M61 50L50 47', O, 2.2), lin('a', ['#FFC266', '#FF9A2E', '#E8740F']));
icon('mla', path('M2 17L18 22L14 47L2 45Z', '#3F4C8A', o) + path('M62 17L46 22L50 47L62 45Z', '#4A4A55', o)
  + path('M14 24L27 20Q36 19 45 28L52 33Q52 40 45 39L36 34Z', '#F0B08A', ol(3))
  + path('M14 24L26 24Q30 20 37 24L50 35Q53 42 45 42Q45 49 37 47Q36 54 28 50L14 42Z', '#FFD3AE', ol(3.5))
  + line('M37 34L45 42M31 40L37 47M25 44L29 49', O, 2.5) + line('M17 27L25 27', '#FFF0E0', 3) + spark(32, 9, 9, '#FFD23F', ol(1.8)) + spark(50, 11, 5, '#FFD23F') + spark(15, 11, 5, '#FFD23F'));

ui['ui/favicon'] = {
  w: 64, h: 64,
  body: `<defs>${rad('b', ['#FF7A70', '#D81E3A', '#8F0F28'], .4, .3, .8)}<clipPath id="@c"><circle cx="32" cy="32" r="30"/></clipPath></defs>`
    + circ(32, 32, 30, g('b')) + grp(grp(rect(-50, 62, 100, 60, '#FFF9F2', { rx: 30, ...ol(5) }) + bossHead(), tf(32, 43, .28)), { 'clip-path': 'url(#@c)' })
    + circ(32, 32, 30, 'none', ol(3))
};
export { ui };
