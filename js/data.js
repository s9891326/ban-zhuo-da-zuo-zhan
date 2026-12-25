// 食材、菜色、關卡。改數值和地圖都在這裡；星星門檻由 tools/balance.mjs 算出來放在 goals.js。
export const COLS = 16, ROWS = 9;

export const INGS = {
  shrimp: { name: '鮮蝦' }, fish: { name: '鮮魚', cut: true }, pork: { name: '豬肉', cut: true }, cabbage: { name: '高麗菜', cut: true },
  taro: { name: '芋頭', cut: true }, rice: { name: '糯米' }, mushroom: { name: '香菇', cut: true }, crab: { name: '紅蟳' },
};
export const COOKERS = { wok: '炒鍋', pot: '湯鍋', steam: '蒸籠' };

// parts：每一份是「一鍋」或一樣生食。食材後面加 * 代表要先切。
export const DISHES = {
  shrimp: { name: '白灼蝦', price: 30, parts: [{ cook: 'pot', ings: ['shrimp'], time: 7 }] },
  cabbage: { name: '炒高麗菜', price: 35, parts: [{ cook: 'wok', ings: ['cabbage*'], time: 6 }] },
  fish: { name: '清蒸魚', price: 40, parts: [{ cook: 'steam', ings: ['fish*'], time: 9 }] },
  taroball: { name: '炸芋丸', price: 55, parts: [{ cook: 'wok', ings: ['taro*', 'pork*'], time: 8 }] },
  porkmush: { name: '香菇肉絲', price: 55, parts: [{ cook: 'wok', ings: ['mushroom*', 'pork*'], time: 7 }] },
  knuckle: { name: '滷豬腳', price: 50, parts: [{ cook: 'pot', ings: ['mushroom*', 'pork'], time: 11 }] },
  ricecake: { name: '紅蟳米糕', price: 50, parts: [{ cook: 'steam', ings: ['crab', 'rice'], time: 11 }] },
  salad: { name: '鮮蝦冷盤', price: 50, parts: [{ cook: 'pot', ings: ['shrimp'], time: 7 }, { cook: null, ings: ['cabbage*'] }] },
  congee: { name: '海鮮粥', price: 65, parts: [{ cook: 'pot', ings: ['fish*', 'rice', 'shrimp'], time: 11 }] },
  wall: { name: '佛跳牆', price: 85, parts: [{ cook: 'pot', ings: ['mushroom*', 'pork*', 'taro*'], time: 15 }] },
};

export const THEMES = { farm: '三合院稻埕', temple: '廟埕', harbor: '漁港', hall: '活動中心', street: '封街夜晚' };
export const EVENTS = {
  cat: { name: '野貓來偷吃！', tip: '靠近把牠嚇跑' }, blackout: { name: '停電了！', tip: '去發電機按「做事」' },
  flood: { name: '淹水了！', tip: '去水溝按「做事」通開' }, gasout: { name: '瓦斯沒了！', tip: '搬一桶新瓦斯去換' },
  wind: { name: '強風來了！', tip: '站穩，別被吹走' }, mla: { name: '議員來拜票！', tip: '別被他握到手' },
};

// . 地板  C 檯子  B 砧板  W 炒鍋  P 湯鍋  S 蒸籠  K 水槽  X 垃圾桶  E 滅火器  G 發電機  D 水溝
// O 瓦斯接頭  o 備用瓦斯  T 柱子  1-4 圓桌（2×2）
// 食材籃：s 蝦 f 魚 p 豬肉 c 高麗菜 t 芋頭 r 糯米 m 香菇 b 紅蟳
export const LEGEND = {
  C: 'counter', B: 'board', W: 'wok', P: 'pot', S: 'steam', K: 'sink', X: 'trash', E: 'stand', G: 'generator', D: 'drain', O: 'gas', o: 'gascrate', T: 'prop',
  s: 'shrimp', f: 'fish', p: 'pork', c: 'cabbage', t: 'taro', r: 'rice', m: 'mushroom', b: 'crab',
};
const L = (name, theme, secs, dishes, events, plates, map) => ({ name, theme, secs, dishes, events, plates, map: map.trim().split(/\s+/) });

export const LEVELS = [
  L('稻埕開桌', 'farm', 150, ['shrimp', 'cabbage'], [], 4, `
CsCPPCcCWWCE....
C...........11..
K...........11..
C...............
C...CBCBC.......
X...............
C...........22..
C...........22..
CCCCCCCCCC......`),
  L('滿月酒', 'farm', 165, ['cabbage', 'fish', 'shrimp'], ['cat'], 4, `
CCCcCBBCfC......
11............33
11............33
................
...K..WCCS......
...X..WCCS......
22..............
22..............
CCCsCPPECC......`),
  L('廟口謝神', 'temple', 180, ['taroball', 'shrimp', 'cabbage'], ['cat'], 4, `
CtCpCcCsCC......
C........C..11..
B........C..11..
B...CC..........
C...CC..........
K........C......
X........C..22..
C........C..22..
CWWCEPPCCC......`),
  L('中元普渡', 'temple', 180, ['porkmush', 'fish', 'cabbage'], ['blackout'], 4, `
....CWWCSSC.....
11............33
11............33
....CBC.CBC.....
G...C.....C....K
....CCC.CCC....X
22..............
22..............
...CpCmCcCfCE...`),
  L('漁港入厝', 'harbor', 190, ['salad', 'shrimp', 'fish'], ['flood'], 4, `
CPPCSSCE....D...
C............11.
C............11.
B...CsCfCcC.....
B...............
C............22.
C............22.
C...............
CKXCCCCCCC......`),
  L('媽祖生', 'harbor', 195, ['congee', 'salad', 'fish'], ['wind', 'cat'], 4, `
CrCsCfCcCC......
C............11.
K...CBBBC....11.
X...............
................
C...CPPPC....22.
C............22.
C...............
CCCSSCCECC......`),
  L('歸寧宴', 'hall', 195, ['ricecake', 'knuckle', 'cabbage'], ['mla'], 4, `
..CSSCCPPCWWC...
................
11....CBBC....33
11............33
......CbCrC.....
................
22....CmCpCcC...
22..............
CCKXC.......CECC`),
  L('里民大會', 'hall', 200, ['taroball', 'ricecake', 'porkmush'], ['mla', 'gasout'], 4, `
CtCpCmCrCbCC....
C............11.
B............11.
B....WWCSS......
C...............
K....OCCCE......
X............22.
C............22.
CCCCCCCCCo......`),
  L('封街尾牙', 'street', 200, ['knuckle', 'taroball', 'salad'], ['blackout', 'cat'], 4, `
11..CPPPCWWC..22
11............22
................
CCB.CsCcCtC.BCCG
................
C..CpCmCCCCE...C
K..............C
X......33......C
CCC....33....CCC`),
  L('颱風前夕', 'street', 210, ['congee', 'porkmush', 'fish'], ['wind', 'flood'], 4, `
CWWCPPCSSCE...D.
C............11.
C............11.
C.CCBBCC........
................
rCsCfCpCmC......
.............22.
K............22.
CXCCCCCCCC......`),
  L('建醮大典', 'temple', 220, ['wall', 'ricecake', 'taroball'], ['gasout', 'mla', 'cat'], 5, `
CtCpCmC...CrCbCC
C..............K
C..11......22..X
B..11......22..C
B......CC......C
C..............C
C......33......E
O......33......o
CCCPPPCCCSSCWWCC`),
  L('百桌流水席', 'farm', 240, ['wall', 'congee', 'salad', 'porkmush', 'ricecake'], ['blackout', 'flood', 'wind', 'mla', 'cat'], 5, `
CrCsCfCbCcCpCmCt
................
11..CBBC.CBC..22
11............22
G..............D
33............44
33............44
................
KXCPPPCWWCSSCCCE`),
];
export const ENDLESS = { name: '無限流水席', theme: 'street', secs: Infinity, dishes: ['shrimp', 'cabbage', 'fish', 'taroball', 'knuckle', 'ricecake', 'salad'], events: ['cat', 'blackout', 'wind', 'mla'], plates: 5, endless: true, map: `
CrCsCfCbCcCpCmCt
................
11..CBBC.CBC..22
11............22
G..............C
33............44
33............44
................
KXCPPPCWWCSSCCCE`.trim().split(/\s+/) };

export const CHEFS = {
  boss: { name: '總舖師', skin: '#FFD3AE' }, auntie: { name: '水腳阿姨', skin: '#FFD3AE' }, apprentice: { name: '學徒', skin: '#FFD3AE' },
  sister: { name: '二廚姊姊', skin: '#FFD3AE' }, grandpa: { name: '阿公', skin: '#FFD3AE' }, kid: { name: '囝仔工', skin: '#FFD3AE' },
};

export const BADGES = [
  { id: 'first', icon: 'dish/shrimp', name: '開桌', text: '端出第一道菜' },
  { id: 'serve100', icon: 'dish/fish', name: '百道菜', text: '累計端出 100 道菜' },
  { id: 'serve500', icon: 'dish/wall', name: '五百道菜', text: '累計端出 500 道菜' },
  { id: 'combo6', icon: 'ui/coin', name: '照順序來', text: '照點菜順序連續出 6 道' },
  { id: 'combo15', icon: 'ui/crown', name: '鐵手總舖師', text: '照點菜順序連續出 15 道' },
  { id: 'nolost', icon: 'ui/star', name: '一桌都沒漏', text: '過關而且沒有客人等到放棄' },
  { id: 'fire', icon: 'item/extinguisher', name: '打火兄弟', text: '親手滅掉 5 次火' },
  { id: 'burn', icon: 'fx/smoke', name: '臭火焦', text: '把一鍋菜煮到起火' },
  { id: 'cat', icon: 'ui/cat', name: '貓口奪食', text: '從貓嘴裡搶回食材' },
  { id: 'mla', icon: 'ui/mla', name: '凍蒜', text: '被議員握手 10 次' },
  { id: 'wash', icon: 'item/plate', name: '洗碗大王', text: '親手洗 60 個盤子' },
  { id: 'fix', icon: 'tile/generator', name: '水電行', text: '親手修好 10 次停電或淹水' },
  { id: 'gas', icon: 'item/gas', name: '瓦斯行', text: '親手換 5 桶瓦斯' },
  { id: 'team', icon: 'ui/phone', name: '一起出菜', text: '連線和朋友過一關' },
  { id: 'half', icon: 'ui/star', name: '半桌', text: '拿到 18 顆星' },
  { id: 'all', icon: 'ui/trophy', name: '滿桌', text: '拿到全部 36 顆星' },
  { id: 'end20', icon: 'dish/congee', name: '流水席', text: '無限流水席端出 20 道' },
  { id: 'end50', icon: 'dish/ricecake', name: '流不停', text: '無限流水席端出 50 道' },
];
