/* =========================================================
   HYACINTH 假資料（原型用）— 修改這裡即可更新商品、站點、方案
   ========================================================= */
window.HY = window.HY || {};

/* ---------- 方案 ---------- */
HY.PLANS = {
  payg: {
    id: 'payg', name: '按次', en: 'Pay as you go', price: 0,
    for: '第一次嘗試、偶爾使用',
    bottlesFree: 0, credit: 0, swaps: '每次付費',
    features: [
      ['瓶身押金 NT$300／瓶頭 NT$80，歸還全額退', true],
      ['內容物按量計費＋每次換瓶消毒服務費 NT$50', true],
      ['門市一般試色', true],
      ['免排隊預約換瓶', false],
      ['遺失保障', false],
    ],
  },
  lite: {
    id: 'lite', name: '輕享', en: 'Lite', price: 399,
    for: '固定 1 項主力品，每月穩定補貨',
    bottlesFree: 1, credit: 450, swaps: '每月 1 次免服務費',
    features: [
      ['1 組瓶身＋瓶頭免押金', true],
      ['每月 NT$450 內容物額度', true],
      ['每月 1 次免服務費、免排隊換瓶', true],
      ['門市一般試色', true],
      ['遺失保障', false],
    ],
  },
  full: {
    id: 'full', name: '全享', en: 'Full', price: 899,
    for: '2–3 項日常品，想完全不用管',
    bottlesFree: 3, credit: 1000, swaps: '不限次數免服務費',
    features: [
      ['3 組瓶身＋瓶頭免押金', true],
      ['每月 NT$1,000 內容物額度', true],
      ['不限次數免服務費、免排隊換瓶', true],
      ['試色優先預約、新色搶先試', true],
      ['每年 1 次瓶頭遺失免扣款', true],
    ],
  },
};
HY.DEPOSIT = { body: 300, head: 80 };
HY.SWAP_FEE = 50; // 按次：每次換瓶消毒服務費（示意）

/* 每月支出試算：usage = 每月內容物金額，swaps = 每月換瓶次數 */
HY.monthlyCost = function (planId, usage, swaps) {
  const p = HY.PLANS[planId];
  if (planId === 'payg') return usage + swaps * HY.SWAP_FEE;
  const freeSwaps = planId === 'lite' ? 1 : Infinity;
  return p.price + Math.max(0, usage - p.credit) + Math.max(0, swaps - freeSwaps) * HY.SWAP_FEE;
};

/* 需付的可退押金：items = 同時使用的品項（瓶身組）數 */
HY.depositFor = function (planId, items) {
  return Math.max(0, items - HY.PLANS[planId].bottlesFree) * (HY.DEPOSIT.body + HY.DEPOSIT.head);
};

/* ---------- 模組化瓶頭 ---------- */
HY.HEADS = {
  pump: { name: '按壓頭', icon: '⊥' },
  dropper: { name: '滴管', icon: '◖' },
  brush: { name: '刷頭', icon: '／' },
  spray: { name: '噴霧頭', icon: '∴' },
  spatula: { name: '剩量刮勺', icon: '◡' },
};

/* ---------- 商品 ---------- */
HY.CATS = { base: '底妝', care: '保養精華', lip: '唇彩' };

HY.PRODUCTS = [
  {
    id: 'foundation', cat: 'base', name: '柔霧持妝粉底液', en: 'Velvet Foundation', head: 'pump',
    liquid: '#D7B79C', days: 90,
    desc: '輕薄霧面、12 小時持妝。玻璃瓶身搭配按壓頭，每次定量 0.5ml，不浪費。',
    sizes: [{ ml: 15, price: 420 }, { ml: 30, price: 760 }],
    shades: [
      { name: '01 象牙白', color: '#E6CDB6' }, { name: '02 自然膚', color: '#D7B79C' },
      { name: '03 暖杏', color: '#C9A283' }, { name: '04 小麥', color: '#B48767' },
    ],
    rating: 4.7, count: 128, cycles: 2316,
  },
  {
    id: 'primer', cat: 'base', name: '光感妝前乳', en: 'Glow Primer', head: 'pump',
    liquid: '#EAD9CB', days: 120,
    desc: '修飾毛孔、提亮膚色，讓粉底更服貼。',
    sizes: [{ ml: 30, price: 520 }],
    shades: [{ name: '珍珠光', color: '#EFE1D4' }, { name: '玫瑰光', color: '#EBCFC6' }],
    rating: 4.5, count: 64, cycles: 980,
  },
  {
    id: 'serum', cat: 'care', name: '玻尿酸保濕精華', en: 'Hydra Serum', head: 'dropper',
    liquid: '#B9824F', days: 60,
    desc: '三重分子玻尿酸，琥珀色玻璃避光保存。滴管設計精準取用。',
    sizes: [{ ml: 15, price: 380 }, { ml: 30, price: 680 }],
    shades: [{ name: '原液', color: '#B9824F' }],
    rating: 4.8, count: 203, cycles: 3840,
  },
  {
    id: 'toner', cat: 'care', name: '舒緩化妝水', en: 'Calm Mist Toner', head: 'spray',
    liquid: '#8E9EA3', days: 90,
    desc: '細緻噴霧均勻覆蓋，妝前妝後皆可補水。',
    sizes: [{ ml: 50, price: 360 }, { ml: 100, price: 620 }],
    shades: [{ name: '原液', color: '#8E9EA3' }],
    rating: 4.6, count: 97, cycles: 1655,
  },
  {
    id: 'cream', cat: 'care', name: '修護晚霜', en: 'Night Repair Cream', head: 'spatula',
    liquid: '#E8DFD2', days: 90,
    desc: '質地綿密，附剩量刮勺，瓶底最後一點也能刮乾淨。',
    sizes: [{ ml: 30, price: 690 }],
    shades: [{ name: '原霜', color: '#E8DFD2' }],
    rating: 4.6, count: 71, cycles: 1102,
  },
  {
    id: 'lip', cat: 'lip', name: '絲絨唇釉', en: 'Velvet Lip Glaze', head: 'brush',
    liquid: '#7A3B42', days: 120,
    desc: '霧面絲絨質地，刷頭可單獨更換消毒，色號到門市試過再帶走。',
    sizes: [{ ml: 6, price: 320 }],
    shades: [
      { name: '01 酒紅', color: '#7A3B42' }, { name: '02 磚紅', color: '#9C4A3C' },
      { name: '03 玫瑰木', color: '#A8665F' }, { name: '04 裸粉', color: '#C48C80' },
    ],
    rating: 4.7, count: 156, cycles: 2740,
  },
  {
    id: 'tint', cat: 'lip', name: '水光唇露', en: 'Dewy Lip Tint', head: 'brush',
    liquid: '#B4574E', days: 120,
    desc: '透亮水光、輕薄不黏，適合日常淡妝。',
    sizes: [{ ml: 6, price: 300 }],
    shades: [{ name: '01 蜜桃', color: '#D2826B' }, { name: '02 莓果', color: '#B4574E' }],
    rating: 4.4, count: 48, cycles: 620,
  },
  {
    id: 'concealer', cat: 'base', name: '輕盈遮瑕液', en: 'Soft Concealer', head: 'brush',
    liquid: '#CFAE92', days: 120,
    desc: '刷頭式點按遮瑕，薄透不卡紋。',
    sizes: [{ ml: 8, price: 340 }],
    shades: [{ name: '01 亮膚', color: '#DFC2A8' }, { name: '02 自然', color: '#CFAE92' }],
    rating: 4.5, count: 52, cycles: 710,
  },
];

/* 商品照（assets/img/*.jpg）：card＝列表與預設圖；shades＝依色號順序切換的詳情圖（沒有就用 card） */
HY.PRODUCT_IMG = {
  foundation: { card: 'angle-pump', shades: ['p-base-light', 'p-base-mid', 'p-base-tan', 'angle-pump'] },
  primer: { card: 'p-base-light' },
  concealer: { card: 'p-base-mid', shades: ['p-base-light', 'p-base-mid'] },
  serum: { card: 'angle-spray' },
  toner: { card: 'p-serum-teal' },
  cream: { card: 'p-serum-clear' },
  lip: { card: 'angle-brush', shades: ['angle-brush', 'angle-brush', 'p-lip-pink', 'p-lip-pink'] },
  tint: { card: 'p-lip-pink', shades: ['p-lip-pink', 'angle-brush'] },
};

HY.REVIEWS = {
  default: [
    { name: '小安', skin: ['混合肌', '敏感'], cycles: 3, stars: 5, text: '本來很怕共用瓶，看了消毒履歷編號才敢試。玻璃瓶很有份量，放在梳妝台好看。' },
    { name: 'Mia', skin: ['乾肌'], cycles: 8, stars: 5, text: '預約換瓶真的不用排隊，下班順路拿，空瓶丟捷運站回收箱就好。' },
    { name: '佳穎', skin: ['油肌'], cycles: 5, stars: 4, text: '色號先在門市試過，終於不再買錯。按壓頭定量很好控制。' },
  ],
};

/* ---------- 臺北站點（map 座標：viewBox 600 x 560） ---------- */
HY.DISTRICTS = [
  { name: '北投', x: 205, y: 70 }, { name: '士林', x: 285, y: 140 }, { name: '內湖', x: 440, y: 180 },
  { name: '大同', x: 195, y: 245 }, { name: '中山', x: 285, y: 235 }, { name: '松山', x: 375, y: 255 },
  { name: '南港', x: 520, y: 285 }, { name: '萬華', x: 160, y: 365 }, { name: '中正', x: 235, y: 340 },
  { name: '大安', x: 320, y: 360 }, { name: '信義', x: 425, y: 345 }, { name: '文山', x: 360, y: 470 },
];

HY.STATIONS = [
  { id: 's1', type: 'store', name: 'HYACINTH × 森日選物 忠孝敦化', district: '大安', x: 335, y: 318, addr: '臺北市大安區忠孝東路四段 216 號', hours: '11:00–21:30', mrt: '捷運忠孝敦化站 3 號出口 2 分鐘' },
  { id: 's2', type: 'store', name: '微光美妝 信義旗艦', district: '信義', x: 432, y: 352, addr: '臺北市信義區松壽路 12 號 2F', hours: '11:00–22:00', mrt: '捷運市政府站 3 號出口 6 分鐘' },
  { id: 's3', type: 'store', name: '白瓷 Beauty Lab 南西', district: '中山', x: 262, y: 258, addr: '臺北市中山區南京西路 18 號', hours: '11:00–21:30', mrt: '捷運中山站 1 號出口 1 分鐘' },
  { id: 's4', type: 'store', name: '良品美妝 公館', district: '中正', x: 282, y: 420, addr: '臺北市中正區羅斯福路四段 74 號', hours: '12:00–22:00', mrt: '捷運公館站 4 號出口 3 分鐘' },
  { id: 's5', type: 'store', name: '日常保養室 民生', district: '松山', x: 372, y: 228, addr: '臺北市松山區民生東路五段 36 號', hours: '10:30–20:00', mrt: '捷運松山機場站 5 分鐘' },
  { id: 's6', type: 'store', name: '森日選物 天母', district: '士林', x: 290, y: 108, addr: '臺北市士林區天母西路 50 號', hours: '11:00–21:00', mrt: '公車天母站 2 分鐘' },
  { id: 'r1', type: 'recycle', name: '純回收站｜捷運台北車站', district: '中正', x: 222, y: 298, addr: '台北車站 B1 M8 出口旁', hours: '06:00–24:00', capacity: 34 },
  { id: 'r2', type: 'recycle', name: '純回收站｜捷運市政府站', district: '信義', x: 456, y: 318, addr: '市政府站 2 號出口大廳', hours: '06:00–24:00', capacity: 91 },
  { id: 'r3', type: 'recycle', name: '純回收站｜臺大校園', district: '大安', x: 318, y: 438, addr: '臺大總圖書館一樓', hours: '08:00–22:00', capacity: 52 },
  { id: 'r4', type: 'recycle', name: '純回收站｜內湖科學園區', district: '內湖', x: 462, y: 205, addr: '瑞光路 399 號 1F 超商旁', hours: '24 小時', capacity: 18 },
  { id: 'r5', type: 'recycle', name: '純回收站｜西門町', district: '萬華', x: 178, y: 330, addr: '捷運西門站 6 號出口', hours: '06:00–24:00', capacity: 78 },
  { id: 'r6', type: 'recycle', name: '純回收站｜南港展覽館', district: '南港', x: 528, y: 300, addr: '南港展覽館站 1 號出口', hours: '06:00–24:00', capacity: 40 },
  { id: 'r7', type: 'recycle', name: '純回收站｜捷運北投站', district: '北投', x: 212, y: 92, addr: '北投站 1 樓大廳', hours: '06:00–24:00', capacity: 12 },
  { id: 'r8', type: 'recycle', name: '純回收站｜捷運萬芳醫院站', district: '文山', x: 392, y: 482, addr: '萬芳醫院站出口旁', hours: '06:00–24:00', capacity: 28 },
];
HY.stationStatus = s => s.capacity >= 75 ? 'full' : 'ok';

/* ---------- 實際經緯度（真實街道地圖用；站點本身為模擬資料） ---------- */
const GEO = {
  s1: [25.0414, 121.5508], s2: [25.0366, 121.5671], s3: [25.0524, 121.5207], s4: [25.0146, 121.5346],
  s5: [25.0592, 121.5612], s6: [25.1168, 121.5308], r1: [25.0478, 121.5170], r2: [25.0410, 121.5651],
  r3: [25.0174, 121.5402], r4: [25.0790, 121.5740], r5: [25.0421, 121.5081], r6: [25.0553, 121.6175],
  r7: [25.1321, 121.4986], r8: [24.9990, 121.5581],
};
HY.STATIONS.forEach(s => { [s.lat, s.lng] = GEO[s.id]; });
/* 「我的位置」：各行政區代表捷運站 */
const DGEO = {
  北投: [25.1321, 121.4986, '北投站'], 士林: [25.0930, 121.5262, '士林站'], 內湖: [25.0836, 121.5944, '內湖站'],
  大同: [25.0632, 121.5130, '大橋頭站'], 中山: [25.0526, 121.5204, '中山站'], 松山: [25.0499, 121.5776, '松山站'],
  南港: [25.0521, 121.6070, '南港站'], 萬華: [25.0353, 121.4998, '龍山寺站'], 中正: [25.0329, 121.5182, '中正紀念堂站'],
  大安: [25.0330, 121.5435, '大安站'], 信義: [25.0330, 121.5654, '台北101/世貿站'], 文山: [24.9928, 121.5410, '景美站'],
};
HY.DISTRICTS.forEach(d => { [d.lat, d.lng, d.mrt] = DGEO[d.name]; });
HY.distKm = (a, b) => {
  const R = 6371, r = x => x * Math.PI / 180;
  const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
