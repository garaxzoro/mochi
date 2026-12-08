/* 麻糬健康冒險 主程式 */
(function () {
'use strict';

/* ========== 基本工具 ========== */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const round = (n, d) => { const p = Math.pow(10, d || 0); return Math.round((Number(n) || 0) * p) / p; };
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const APP_VER = '1.4';

function toLocal(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function parseLocal(s) { if (!s) return new Date(NaN); const [d, t] = s.split('T'); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = (t || '00:00').split(':').map(Number); return new Date(y, m - 1, dd, h || 0, mi || 0); }
function dayKey(x) { const d = typeof x === 'string' ? parseLocal(x) : x; return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function nowLocal() { return toLocal(new Date()); }
function todayKey() { return dayKey(new Date()); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function hm(s) { const d = parseLocal(s); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function mdLabel(s) { const d = parseLocal(s); return (d.getMonth() + 1) + '/' + d.getDate() + ' 週' + WEEK[d.getDay()]; }
function whenLabel(s) { const k = dayKey(s); if (k === todayKey()) return '今天 ' + hm(s); if (k === dayKey(addDays(new Date(), -1))) return '昨天 ' + hm(s); return mdLabel(s) + ' ' + hm(s); }
function durText(ms) { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60); return h + ' 小時 ' + (m % 60) + ' 分'; }

/* ========== 圖示 ========== */
const I = {
  home: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/></svg>',
  water: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 01-11 0c0-3 2.5-6 5.5-10z"/></svg>',
  run: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6.5L14 17v4M7 12l3-4h4l2 3h3M11.5 14.5L10 8"/></svg>',
  chart: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/></svg>',
  paw: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 10V4.5a1.5 1.5 0 013 0V10M12 10V5a1.5 1.5 0 013 0v5"/><ellipse cx="12" cy="15" rx="6" ry="5"/></svg>',
  gear: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  back: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  cam: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  scale: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 016 0M12 9.5l1.2-1.5"/></svg>',
  x: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

/* ========== 設定與連線 ========== */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('mochi_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mochi_' + k, JSON.stringify(v)); } catch (e) { /* 空間不足時略過 */ } },
  del(k) { try { localStorage.removeItem('mochi_' + k); } catch (e) { } }
};
const CFG = window.MOCHI_CONFIG || {};
function apiUrl() { return LS.get('api', '') || CFG.API_URL || ''; }
function passcode() { return LS.get('pass', ''); }
function isDemo() { return apiUrl() === 'demo'; }

class OfflineError extends Error { }
class SlowError extends Error { }

async function api(action, payload) {
  if (isDemo()) return demoApi(action, payload || {});
  if (!navigator.onLine) throw new OfflineError('offline');
  const ctrl = new AbortController();
  const limit = action === 'analyze' ? 110000 : action === 'note' ? 70000 : 25000;
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, limit);
  let res;
  try {
    res = await fetch(apiUrl(), { method: 'POST', body: JSON.stringify(Object.assign({ action, pass: passcode() }, payload || {})), signal: ctrl.signal, redirect: 'follow' });
  } catch (e) {
    if (timedOut) throw new SlowError('slow');
    throw new OfflineError(navigator.onLine ? 'network' : 'offline');
  } finally { clearTimeout(timer); }
  let data;
  try { data = await res.json(); } catch (e) { throw new Error('伺服器回應看不懂，請確認 Apps Script 網址是否正確'); }
  if (!data.ok) {
    const err = new Error(data.error || '發生錯誤'); err.code = data.code; throw err;
  }
  return data;
}

/* 試玩模式：資料只存在這支手機 */
function demoApi(action, p) {
  const db = LS.get('demo_db', null) || seedDemo();
  const save = () => LS.set('demo_db', db);
  return new Promise(resolve => setTimeout(() => {
    if (action === 'load') return resolve({ ok: true, settings: db.settings, records: db.records, favorites: db.favorites });
    if (action === 'save') { const i = db.records.findIndex(r => r.id === p.record.id); if (i >= 0) db.records[i] = p.record; else db.records.push(p.record); save(); return resolve({ ok: true, record: p.record }); }
    if (action === 'del') { db.records = db.records.filter(r => r.id !== p.id); save(); return resolve({ ok: true }); }
    if (action === 'setSettings') { db.settings = p.settings; save(); return resolve({ ok: true }); }
    if (action === 'saveFav') { const i = db.favorites.findIndex(f => f.id === p.fav.id); if (i >= 0) db.favorites[i] = p.fav; else db.favorites.push(p.fav); save(); return resolve({ ok: true }); }
    if (action === 'delFav') { db.favorites = db.favorites.filter(f => f.id !== p.id); save(); return resolve({ ok: true }); }
    if (action === 'analyze') return resolve({ ok: true, result: demoMeal(p.text) });
    if (action === 'note') return resolve({ ok: true, cards: localNoteCards(p.summary) });
    resolve({ ok: false, error: '未知的動作' });
  }, action === 'analyze' ? 1200 : 200));
}
function demoMeal(text) {
  return {
    name: text ? text.slice(0, 12) : '雞腿便當',
    items: [
      { name: '白飯', portion: '1 碗', kcal: 280, protein: 5, carbs: 62, fat: 0.5, fiber: 0.6, sodium: 2, sugar: 0 },
      { name: '滷雞腿', portion: '1 支', kcal: 310, protein: 28, carbs: 3, fat: 21, fiber: 0, sodium: 780, sugar: 3 },
      { name: '配菜三樣', portion: '1 份', kcal: 150, protein: 4, carbs: 10, fat: 10, fiber: 4, sodium: 420, sugar: 3 },
      { name: '滷蛋', portion: '1 顆', kcal: 90, protein: 7, carbs: 1, fat: 6, fiber: 0, sodium: 240, sugar: 1 }
    ],
    comment: '（試玩模式的範例結果）蛋白質很充足！便當比較鹹，下午多喝一杯水就好。'
  };
}
function seedDemo() {
  const recs = []; const now = new Date();
  for (let i = 13; i >= 1; i--) {
    const d = addDays(now, -i); const base = dayKey(d);
    if (i % 3 !== 0) recs.push({ id: uid(), type: 'weight', at: base + 'T07:30', data: { kg: round(69.4 - (13 - i) * 0.07 + (i % 2 ? 0.3 : -0.1), 1) } });
    recs.push({ id: uid(), type: 'water', at: base + 'T09:00', data: { ml: 800 } });
    recs.push({ id: uid(), type: 'water', at: base + 'T14:00', data: { ml: i % 4 ? 800 : 500 } });
    if (i % 2) recs.push({ id: uid(), type: 'exercise', at: base + 'T19:00', data: { kind: 'walk', label: '散步', minutes: 20 + (i % 3) * 10, level: 2, kcal: 100 } });
    recs.push({ id: uid(), type: 'meal', at: base + 'T12:30', data: { meal: '午餐', name: '雞腿便當', store: '', items: demoMeal().items.map(x => Object.assign({ mult: 1 }, x)), comment: '' } });
    { const hrs = [16.5, 17, 14, 16, 0, 13, 16.5, 17, 16, 10, 16, 15, 16.5][i - 1]; if (hrs) { const end = base + 'T12:00'; const st = toLocal(new Date(parseLocal(end).getTime() - hrs * 3600000)); recs.push({ id: uid(), type: 'fast', at: end, data: { start: st, end, hours: hrs } }); } }
    recs.push({ id: uid(), type: 'meal', at: base + 'T19:30', data: { meal: '晚餐', name: '代餐奶昔', store: '', items: [{ name: '代餐奶昔', portion: '1 瓶', kcal: 220, protein: 20, carbs: 22, fat: 6, fiber: 5, sodium: 200, sugar: 10, mult: 1 }], comment: '' } });
  }
  return { settings: {}, records: recs, favorites: [] };
}

/* ========== 狀態 ========== */
const S = { settings: {}, records: [], favs: [], loaded: false, justSaved: 0, celebrate: null };
let V = {};          // 目前頁面的暫存狀態
let route = '';

function applyData(d) {
  S.settings = d.settings || {};
  S.records = (d.records || []).filter(r => r && r.id && r.at).sort((a, b) => a.at < b.at ? -1 : 1);
  S.favs = d.favorites || [];
  S.loaded = true;
  LS.set('cache', { settings: S.settings, records: S.records, favorites: S.favs });
}
function cacheNow() { LS.set('cache', { settings: S.settings, records: S.records, favorites: S.favs }); }

/* ========== 計算 ========== */
const ACT_FACTOR = { sit: 1.2, light: 1.375, mid: 1.55 };
function latestWeight() {
  for (let i = S.records.length - 1; i >= 0; i--) if (S.records[i].type === 'weight') return Number(S.records[i].data.kg);
  return Number(S.settings.weight) || 0;
}
function profileReady() { const s = S.settings; return s.height && s.birthYear && (s.weight || latestWeight()) && s.sex; }
function calcTargets() {
  const s = S.settings; const o = s.override || {};
  const w = latestWeight() || 60;
  let kcal = 1500, protein = 70, water = 2000, exercise = 30;
  if (profileReady()) {
    const age = new Date().getFullYear() - Number(s.birthYear);
    const bmr = 10 * w + 6.25 * Number(s.height) - 5 * age + (s.sex === 'male' ? 5 : -161);
    const tdee = bmr * (ACT_FACTOR[s.activity || 'sit'] || 1.2);
    const deficit = Number(s.speed) === 0.25 ? 275 : 550;
    // 熱量目標不低於基礎代謝率，也不低於一般建議下限（女性 1200、男性 1500），避免吃太少反而讓代謝變慢
    kcal = Math.round(Math.max(s.sex === 'male' ? 1500 : 1200, bmr, tdee - deficit) / 10) * 10;
    protein = Math.round(w * 1.1);
    water = clamp(Math.round(w * 30 / 100) * 100, 1500, 3000);
  }
  return {
    kcal: Number(o.kcal) || kcal, protein: Number(o.protein) || protein,
    water: Number(o.water) || water, exercise: Number(o.exercise) || exercise,
    auto: { kcal, protein, water, exercise }
  };
}
function recsOn(key, type) { return S.records.filter(r => dayKey(r.at) === key && (!type || r.type === type)); }
function mealTotals(items) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0 };
  (items || []).forEach(it => { const m = it.mult == null ? 1 : Number(it.mult); Object.keys(t).forEach(k => { t[k] += (Number(it[k]) || 0) * m; }); });
  Object.keys(t).forEach(k => { t[k] = round(t[k], k === 'kcal' || k === 'sodium' ? 0 : 1); });
  return t;
}
function dayStats(key) {
  const rs = recsOn(key);
  const st = { kcal: 0, protein: 0, water: 0, exMin: 0, exKcal: 0, meals: 0 };
  rs.forEach(r => {
    if (r.type === 'meal') { const t = mealTotals(r.data.items); st.kcal += t.kcal; st.protein += t.protein; st.meals++; }
    if (r.type === 'water') st.water += Number(r.data.ml) || 0;
    if (r.type === 'exercise') { st.exMin += Number(r.data.minutes) || 0; st.exKcal += Number(r.data.kcal) || 0; }
  });
  st.kcal = Math.round(st.kcal); st.protein = round(st.protein, 0);
  return st;
}

/* 運動 */
const EX = {
  walk: { label: '散步', met: [2.8, 3.5, 4.3] },
  aerobic: { label: '有氧', met: [4.0, 5.5, 7.5] },
  yoga: { label: '瑜伽', met: [2.5, 3.0, 4.0] },
  bike: { label: '騎腳踏車', met: [4.0, 6.8, 8.5] },
  stairs: { label: '爬樓梯', met: [4.0, 7.0, 8.8] },
  weights: { label: '重訓', met: [3.5, 5.0, 6.0] },
  swim: { label: '游泳', met: [5.0, 7.0, 9.8] },
  chores: { label: '做家事', met: [2.5, 3.3, 4.5] },
  custom: { label: '其他', met: [3.0, 4.5, 6.5] }
};
const LEVELS = [
  { b: '輕鬆', s: '可以聊天甚至唱歌' },
  { b: '有點喘', s: '能說完整句子，但唱不了歌' },
  { b: '很喘', s: '講幾個字就要換氣' }
];
function exKcal(kind, level, minutes) { const m = (EX[kind] || EX.custom).met[clamp(level, 1, 3) - 1]; return Math.round(m * (latestWeight() || 60) * minutes / 60); }

/* 經驗值與等級 */
const XP_RULE = { meal: [10, 6], water: [5, 6], exercise: [15, 3], weight: [10, 1], fast: [10, 1] };
function xpInfo() {
  const byDay = {};
  S.records.forEach(r => { const k = dayKey(r.at); (byDay[k] = byDay[k] || []).push(r); });
  const days = Object.keys(byDay).sort();
  let xp = 0, streak = 0, prev = null, best = 0;
  days.forEach(k => {
    const cnt = {};
    byDay[k].forEach(r => { const rule = XP_RULE[r.type]; if (!rule) return; if (r.type === 'fast' && Number(r.data && r.data.hours) < 12) return; cnt[r.type] = (cnt[r.type] || 0) + 1; if (cnt[r.type] <= rule[1]) xp += rule[0]; });
    if (prev && dayKey(addDays(parseLocal(prev + 'T12:00'), 1)) === k) streak++; else streak = 1;
    if (streak % 3 === 0) xp += 20;
    best = Math.max(best, streak); prev = k;
  });
  // 目前連續天數（今天或昨天有紀錄才算延續）
  let cur = 0;
  if (prev && (prev === todayKey() || prev === dayKey(addDays(new Date(), -1)))) cur = streak;
  let lv = 1, rest = xp;
  while (rest >= need(lv)) { rest -= need(lv); lv++; }
  return { xp, lv, cur: rest, need: need(lv), streak: cur, best, lastDay: prev };
}
function need(l) { return 80 + 20 * l; }
const STAGES = [
  { n: 1, name: '見習兔', from: 1, to: 5 },
  { n: 2, name: '草原旅人', from: 6, to: 15 },
  { n: 3, name: '森林騎士', from: 16, to: 30 },
  { n: 4, name: '星光守護者', from: 31, to: 999 }
];
function stageOf(lv) { return STAGES.find(s => lv >= s.from && lv <= s.to) || STAGES[3]; }
function daysAway() {
  const xi = xpInfo(); if (!xi.lastDay) return 0;
  const a = parseLocal(xi.lastDay + 'T00:00'), b = parseLocal(todayKey() + 'T00:00');
  return Math.round((b - a) / 86400000);
}
function mood() {
  if (Date.now() - S.justSaved < 15000) return 'happy';
  const away = daysAway();
  if (away >= 2) return 'worried';
  const h = new Date().getHours();
  if (h >= 23 || h < 6) return 'sleepy';
  const t = calcTargets(), d = dayStats(todayKey());
  if (d.water >= t.water && d.exMin >= t.exercise) return 'happy';
  return 'normal';
}
function petImg(m, scene) { const st = stageOf(xpInfo().lv).n; return 'img/lv' + st + '_' + (m || mood()) + (scene ? '_scene.jpg' : '.webp'); }

/* 麻糬的話 */
function greeting() {
  if (S.records.length === 0) return '你好，我是麻糬！我們一起慢慢來吧。';
  if (daysAway() >= 2) return '好久不見，歡迎回來！';
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return '早安！今天也一起加油。';
  if (h >= 11 && h < 17) return '午安！記得喝水喔。';
  return '晚安～今天辛苦了。';
}
function cheer(type, extra) {
  const bank = {
    water: ['咕嘟咕嘟，好喝！', '喝水很棒，身體會謝謝你的。', '水分補充完成！'],
    exercise: ['動一動好舒服！你好棒。', '每一分鐘都算數，辛苦了！', '運動完記得喝點水喔。'],
    meal: ['記好了！誠實記錄最勇敢。', '有記錄就能看見自己，很棒喔。', '吃飯也要開開心心的。'],
    weight: ['量體重很勇敢！看趨勢就好，不用在意單日。', '記下來了，我們看長期的變化。'],
    fast: ['斷食完成，好有毅力！', '撐過來了！開動前先喝杯水吧。'],
    fastStart: ['好的，開始斷食計時！', '收到，麻糬幫你計時。']
  };
  return (extra ? extra + ' ' : '') + pick(bank[type] || ['記好了！']);
}

/* ========== 畫面骨架 ========== */
function render() {
  const view = $('#view');
  if (S.loaded) autoFastCheck();
  if (!apiUrl() || (!isDemo() && !passcode())) { view.innerHTML = vSetup(); $('#tabbar').innerHTML = ''; return; }
  if (!S.loaded) { view.innerHTML = '<div class="loading"><div class="spin"></div>麻糬正在整理背包…</div>'; renderTabs(); return; }
  const r = route || 'home';
  const map = { home: vHome, meal: vMeal, water: vWater, exercise: vExercise, report: vReport, pet: vPet, settings: vSettings };
  view.innerHTML = (map[r] || vHome)();
  renderTabs();
  if (S.celebrate) showCelebrate();
}
function renderTabs() {
  const r = route || 'home';
  const tabs = [['home', '今天', I.home], ['water', '喝水', I.water], ['exercise', '運動', I.run], ['report', '報表', I.chart], ['pet', '麻糬', I.paw]];
  $('#tabbar').innerHTML = tabs.map(t => '<a href="#' + t[0] + '" class="t-' + t[0] + (r === t[0] ? ' on' : '') + '"' + (r === t[0] ? ' aria-current="page"' : '') + '>' + t[2] + t[1] + '</a>').join('');
}
function go(r) { if (('#' + r) === location.hash) { V = {}; route = r; render(); window.scrollTo(0, 0); } else location.hash = r; }
let pendingV = null;
function nav(r, initV) { pendingV = initV || null; if (('#' + r) === location.hash) { route = r; V = pendingV || {}; pendingV = null; render(); window.scrollTo(0, 0); } else location.hash = r; }
window.addEventListener('hashchange', () => { route = location.hash.slice(1); V = pendingV || {}; pendingV = null; closeSheet(); render(); window.scrollTo(0, 0); });

function toast(msg, opt) {
  const t = $('#toast'); const undo = opt && opt.undo;
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" class="undo">復原</button>' : '');
  t.classList.toggle('has-undo', !!undo);
  if (undo) t.querySelector('.undo').onclick = () => { t.classList.remove('show'); clearTimeout(toast._t); undo(); };
  t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), undo ? 5000 : 2800);
}
function backBar(title, to) { return '<div class="back"><a class="icon-btn" href="#' + (to || 'home') + '" aria-label="返回">' + I.back + '</a><h1 class="h1" style="font-size:22px">' + title + '</h1></div>'; }

/* 時間選擇（補記用） */
function timeSet(key) { return !!V['_set_' + key]; }
function atOf(key) { return timeSet(key) && V[key] ? V[key] : nowLocal(); }
function timePicker(key) {
  const v = atOf(key);
  const isNow = !timeSet(key) || Math.abs(parseLocal(v) - new Date()) < 90000;
  const y = toLocal(addDays(parseLocal(nowLocal()), -1));
  const isY = dayKey(v) === dayKey(y);
  return '<div class="row wrap"><span class="small">時間</span>' +
    '<button class="chip' + (isNow ? ' on' : '') + '" data-act="tp-now" data-k="' + key + '">現在</button>' +
    '<button class="chip' + (!isNow && isY ? ' on' : '') + '" data-act="tp-yday" data-k="' + key + '">昨天</button>' +
    '<label class="chip' + (!isNow && !isY ? ' on' : '') + '" style="position:relative">' + (isNow ? '選日期時間' : whenLabel(v)) +
    '<input type="datetime-local" data-change="tp-set" data-k="' + key + '" value="' + v + '" max="' + nowLocal() + '" aria-label="選擇日期與時間" style="position:absolute;inset:0;opacity:0;width:100%"></label></div>';
}

/* ========== 設定連線 ========== */
function vSetup() {
  return '<div class="pet-hero" style="margin-top:20px"><img src="img/lv1_happy.webp" alt="麻糬揮手"></div>' +
    '<h1 class="h1 center">歡迎來到麻糬健康冒險</h1><p class="sub center" style="margin:8px 0 20px">第一次使用，請貼上你的 Apps Script 網址和通行碼。</p>' +
    '<div class="stack"><label class="small" for="su-url">Apps Script 網址</label><input id="su-url" class="input" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(LS.get('api', '') && !isDemo() ? LS.get('api', '') : (CFG.API_URL || '')) + '" autocomplete="off">' +
    '<label class="small" for="su-pass">通行碼</label><input id="su-pass" class="input" type="password" inputmode="numeric" autocomplete="off">' +
    '<button class="btn btn-rose btn-big" data-act="setup-go">連線</button>' +
    '<button class="btn btn-ghost" data-act="setup-demo">先用試玩模式看看</button>' +
    '<p class="small center">試玩模式的資料只存在這支手機，不會上傳。</p></div>';
}

/* ========== 首頁 ========== */
function vHome() {
  const t = calcTargets(), d = dayStats(todayKey()), xi = xpInfo(), st = stageOf(xi.lv), m = mood();
  const now = new Date();
  let html = '<div class="hd"><div><div class="sub">' + (now.getMonth() + 1) + '月' + now.getDate() + '日 星期' + WEEK[now.getDay()] + '</div><h1 class="h1">今天的冒險</h1></div>' +
    '<a class="icon-btn round" href="#settings" aria-label="設定">' + I.gear + '</a></div>';
  html += '<div class="scene' + (st.n === 1 ? ' paper' : '') + '"><div class="pic"><img src="' + petImg(m, true) + '" alt="麻糬"></div>' +
    '<div class="info"><div class="bubble">' + esc(V.greet || (V.greet = greeting())) + '</div>' +
    '<a class="xp" href="#pet"><div class="between small" style="color:var(--ink2)"><span>Lv ' + xi.lv + ' ' + st.name + '</span><span>EXP ' + xi.cur + ' / ' + xi.need + '</span></div><div class="bar" style="height:6px;margin-top:4px"><i style="width:' + Math.round(xi.cur / xi.need * 100) + '%"></i></div></a></div></div>';
  if (!profileReady()) html += '<a href="#settings" class="card mt row" style="text-decoration:none;color:inherit"><div class="stack" style="gap:2px"><b style="font-size:14px">先告訴麻糬你的基本資料</b><span class="small">填好身高體重，才能幫你算每日目標</span></div></a>';
  html += '<div class="rings">' +
    ring(d.kcal, t.kcal, '#C2554D', '#F4DEDA', '熱量 大卡', 'meal') +
    ring(d.water, t.water, '#3E77A3', '#DCE8F1', '喝水 mL', 'water') +
    ring(d.exMin, t.exercise, '#4E7F4A', '#DDEADB', '運動 分', 'exercise') + '</div>';
  if (S.settings.fastOff !== true) html += fastCard();
  html += '<div class="sec">快速記錄</div><div class="grid3">' +
    '<a href="#meal" class="btn btn-rose">' + I.cam + '記餐點</a>' +
    '<a href="#exercise" class="btn btn-green">' + I.run + '記運動</a>' +
    '<button class="btn btn-dashed" data-act="weight-open">量體重</button>' +
    '<button class="btn btn-wsoft" data-act="water-quick" data-ml="500">+ 500 mL</button>' +
    '<button class="btn btn-wsoft" data-act="water-quick" data-ml="800">+ 800 mL</button>' +
    '<a href="#water" class="btn btn-wsoft">自填水量</a></div>';
  const meals = recsOn(todayKey(), 'meal');
  html += '<div class="sec">今天吃了什麼</div>' + (meals.length ? '<div class="list">' + meals.map(r => '<button class="li" data-act="edit-meal" data-id="' + r.id + '"><span>' + esc(r.data.meal || '') + '　' + esc(r.data.name || '餐點') + '</span><span class="r">' + hm(r.at) + '　' + mealTotals(r.data.items).kcal + ' 大卡</span></button>').join('') + '</div>' : '<div class="list"><div class="empty">還沒有記錄，點「記餐點」開始吧</div></div>');
  return html;
}
function ring(v, goal, c, bg, label, to) {
  const C = 213.6, p = goal ? clamp(v / goal, 0, 1) : 0;
  return '<a class="ring" href="#' + to + '"><div class="rv"><svg aria-hidden="true" width="80" height="80" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="' + bg + '" stroke-width="9"/>' +
    '<circle cx="40" cy="40" r="34" fill="none" stroke="' + c + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (p * C).toFixed(1) + ' ' + C + '" transform="rotate(-90 40 40)"/></svg>' +
    '<div class="rt"><b>' + Math.round(v) + '</b><span>/' + goal + '</span></div></div><div class="rl">' + label + '</div></a>';
}

/* 168 斷食 */
function fastState() { return S.settings.fastState || null; }
function windowHours() { return Number(S.settings.windowHours) || 8; }
function fastCard() {
  const fs = fastState(); const now = new Date();
  const fastH = 24 - windowHours();
  if (!fs) {
    return '<div class="fast dark between"><div><div class="small">168 斷食</div><div class="big">還沒開始</div><div class="small">吃完最後一餐後按右邊開始計時</div></div><button class="btn btn-light" data-act="fast-start">開始斷食</button></div>';
  }
  const since = parseLocal(fs.since);
  if (fs.mode === 'fasting') {
    const el = now - since, left = since.getTime() + fastH * 3600000 - now;
    if (el > 24 * 3600000) {
      const meal = S.records.find(r => r.type === 'meal' && r.at > fs.since);
      return '<div class="card mt say" style="align-items:center"><img src="' + petImg('worried') + '" alt="麻糬" style="width:72px;height:72px"><div class="stack" style="flex:1"><div class="bubble">斷食已經超過 24 小時了，是不是忘記按「開始進食」？' + (meal ? '你在 ' + whenLabel(meal.at) + ' 有記錄餐點，是那時候開始吃的嗎？' : '') + '</div>' +
        '<div class="grid2">' + (meal ? '<button class="btn btn-rose" data-act="fast-eat-at" data-at="' + meal.at + '">對</button>' : '') + '<button class="btn btn-ghost" data-act="fast-eat">' + (meal ? '改時間' : '選開始吃的時間') + '</button></div>' +
        '<button class="btn btn-ghost" data-act="fast-reset" style="min-height:40px;font-size:13px">不算這次，重新開始</button></div></div>';
    }
    return '<div class="fast dark between"><div><div class="small">' + (24 - windowHours()) + ':' + windowHours() + ' 斷食中</div><div class="big">' + durText(el) + '</div><div class="small">從' + whenLabel(fs.since) + '開始，' + (left > 0 ? '再撐 ' + durText(left) : '已達標，可以進食了') + '</div>' + (fs.auto ? '<button data-act="fast-start" style="margin-top:4px;padding:4px 0;border:0;background:transparent;color:var(--cream-on-dark);font-size:12px;text-decoration:underline">依昨天晚餐時間自動開始，點這裡修改</button>' : '') + '</div>' +
      '<button class="btn btn-light" data-act="fast-eat">開始進食</button></div>';
  }
  // 進食中
  const end = since.getTime() + windowHours() * 3600000;
  if (now > end + 2 * 3600000) {
    const sug = suggestFastStart(fs.since);
    return '<div class="card mt say" style="align-items:center"><img src="' + petImg('sleepy') + '" alt="麻糬" style="width:72px;height:72px"><div class="stack" style="flex:1"><div class="bubble">' + (dayKey(sug) === todayKey() ? '今天' : '昨天') + '最後一口是 ' + hm(sug) + ' 嗎？</div>' +
      '<div class="grid2"><button class="btn btn-rose" data-act="fast-confirm" data-at="' + sug + '">對</button><button class="btn btn-ghost" data-act="fast-done">改時間</button></div></div></div>';
  }
  const left = end - now;
  return '<div class="fast eat stack"><div class="between" style="align-items:flex-start"><div><div class="small">進食窗口中，' + hm(fs.since) + ' 開始</div><div class="big">還剩 ' + durText(left) + '</div><div class="small">' + hm(toLocal(new Date(end))) + ' 窗口關閉</div></div><img src="' + petImg('normal') + '" alt="" style="width:56px;height:56px;object-fit:contain"></div>' +
    '<div class="bar"><i style="width:' + Math.round(clamp((now - since) / (windowHours() * 3600000), 0, 1) * 100) + '%"></i></div>' +
    '<button class="btn btn-dark" data-act="fast-done">吃完了，開始斷食</button><div class="small">忘了按也沒關係，會用最後一筆餐點的時間當起點</div></div>';
}
/* 忘記按「開始斷食」時，跨日後自動用前一天最後一餐（晚餐）的時間開始計算；看起來不合理就留給首頁卡片詢問 */
function autoFastCheck() {
  const fs = fastState();
  if (!fs || fs.mode !== 'eating' || S.settings.fastOff === true) return;
  const today = todayKey(), eatDay = dayKey(fs.since);
  if (eatDay >= today) return;
  if (!isDemo() && !navigator.onLine) return;
  const meals = S.records.filter(r => r.type === 'meal' && r.at >= fs.since && dayKey(r.at) < today);
  if (!meals.length) return;
  const last = meals[meals.length - 1];
  const hr = parseLocal(last.at).getHours();
  const tooLong = Date.now() - parseLocal(last.at).getTime() > 30 * 3600000;
  if (!(last.data.meal === '晚餐' || hr >= 16) || tooLong) return;
  setFast({ mode: 'fasting', since: last.at, auto: true });
  toast('昨天忘記按開始斷食，麻糬幫你從晚餐 ' + hm(last.at) + ' 開始計算');
}
function suggestFastStart(sinceStr) {
  const meals = S.records.filter(r => r.type === 'meal' && r.at >= sinceStr);
  if (meals.length) return meals[meals.length - 1].at;
  return toLocal(new Date(parseLocal(sinceStr).getTime() + windowHours() * 3600000));
}
/* ========== 背景上傳（先顯示，再排隊送到試算表） ========== */
let outbox = LS.get('outbox', []);
let flushing = false, needRefresh = false;
function applyLocal(action, p) {
  if (action === 'save') { const i = S.records.findIndex(r => r.id === p.record.id); if (i >= 0) S.records[i] = p.record; else S.records.push(p.record); sortRecs(); }
  else if (action === 'del') S.records = S.records.filter(r => r.id !== p.id);
  else if (action === 'setSettings') S.settings = p.settings;
  else if (action === 'saveFav') { const i = S.favs.findIndex(f => f.id === p.fav.id); if (i >= 0) S.favs[i] = p.fav; else S.favs.push(p.fav); }
  else if (action === 'delFav') S.favs = S.favs.filter(f => f.id !== p.id);
}
function send(action, payload) {
  applyLocal(action, payload); cacheNow();
  outbox.push({ action, payload }); LS.set('outbox', outbox);
  flush();
}
async function flush() {
  if (flushing) return; flushing = true;
  let netFail = false;
  while (outbox.length) {
    const it = outbox[0];
    try { await api(it.action, it.payload); outbox.shift(); LS.set('outbox', outbox); }
    catch (e) {
      if (e instanceof OfflineError) { netFail = true; break; }
      outbox.shift(); LS.set('outbox', outbox); needRefresh = true;
      toast(e.code === 'auth' ? '通行碼不對，有一筆沒存到，請到設定重新連線' : '有一筆沒存到：' + (e.message || '請稍後再試'));
    }
  }
  flushing = false;
  if (netFail) toast('網路不太穩，剛剛的紀錄會在下次打開時自動補上');
  if (needRefresh && !outbox.length) { needRefresh = false; refresh(); }
}
function offlineBlock() { if (!isDemo() && !navigator.onLine) { toast('沒有網路，稍後再記喔'); return true; } return false; }

function setFast(state, record) {
  if (offlineBlock()) return false;
  if (record) send('save', { record });
  flushSettingsNow();
  send('setSettings', { settings: Object.assign({}, S.settings, { fastState: state }) });
  return true;
}

/* ========== 儲存共用 ========== */
function sortRecs() { S.records.sort((a, b) => a.at < b.at ? -1 : 1); }
function failSave(e) {
  if (e instanceof OfflineError) toast('沒有網路，稍後再記喔');
  else if (e.code === 'auth') { toast('通行碼不對，請到設定重新連線'); }
  else toast(e.message || '儲存失敗，稍後再試');
  return false;
}
function saveRecord(rec, kind) {
  if (offlineBlock()) return false;
  const before = xpInfo();
  const isNew = !S.records.some(r => r.id === rec.id);
  send('save', { record: rec });
  if (isNew) {
    S.justSaved = Date.now();
    const after = xpInfo();
    const gained = after.xp - before.xp;
    if (after.lv > before.lv) S.celebrate = { lv: after.lv, stageUp: stageOf(after.lv).n > stageOf(before.lv).n };
    toast(cheer(kind || rec.type) + (gained > 0 ? '　+' + gained + ' EXP' : ''), { undo: () => undoRecord(rec.id) });
  } else toast('已更新');
  return true;
}
function undoRecord(id) {
  if (!S.records.some(r => r.id === id)) return;
  send('del', { id }); S.justSaved = 0; S.celebrate = null; render(); toast('已復原，這筆不算');
}
function deleteRecord(id) {
  if (offlineBlock()) return false;
  send('del', { id }); toast('已刪除'); return true;
}

/* ========== 餐點 ========== */
function mealTypeFor(at) { const d = parseLocal(at); const h = d.getHours() + d.getMinutes() / 60; if (h < 10.5) return '早餐'; if (h < 14.5) return '午餐'; if (h < 17) return '點心'; if (h < 21) return '晚餐'; return '點心'; }
function vMeal() {
  if (!V.init) {
    V.init = true; V.mode = V.mode || 'photo'; V.at = V.at || nowLocal(); V.addFav = V.addFav !== false;
    if (V.editId) {
      const r = S.records.find(x => x.id === V.editId);
      if (r) { V.at = r.at; V._set_at = true; V.meal = r.data.meal; V.store = r.data.store || ''; V.result = JSON.parse(JSON.stringify({ name: r.data.name, items: r.data.items, comment: r.data.comment })); V.addFav = false; }
    }
  }
  if (!V.meal) V.meal = mealTypeFor(V.at);
  let h = backBar(V.editId ? '修改餐點' : '記錄餐點');
  if (!V.result && !V.busy) {
    h += '<div class="seg">' + [['photo', '拍照'], ['text', '打字描述'], ['fav', '常用清單']].map(x => '<button class="' + (V.mode === x[0] ? 'on' : '') + '" data-act="meal-mode" data-m="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    if (V.mode === 'photo') {
      h += '<div class="mt">' + (V.img ? '<img class="photo" src="' + V.img + '" alt="餐點照片">' : '') +
        '<label class="photo-ph' + (V.img ? ' mt' : '') + '" style="' + (V.img ? 'height:52px;flex-direction:row' : '') + '">' + I.cam + (V.img ? '換一張' : '拍照或選一張照片') +
        '<input type="file" accept="image/*" data-change="meal-file" style="display:none"></label></div>' +
        '<label class="small mt" style="display:block" for="m-note">補充說明（可不填，例如：飯只吃一半）</label><input id="m-note" class="input mt" style="margin-top:6px" data-change="meal-note" value="' + esc(V.note || '') + '">' +
        (V.failMsg ? '<div class="say mt"><img src="' + petImg('worried') + '" alt="麻糬"><div class="bubble" style="font-size:13px">' + esc(V.failMsg) + '</div></div>' : '') +
        '<button class="btn btn-rose btn-big btn-block mt" data-act="meal-analyze"' + (V.img ? '' : ' disabled') + '>' + (V.failMsg ? '再試一次' : '請 AI 幫我估算') + '</button>';
    } else if (V.mode === 'text') {
      h += '<textarea class="input mt" data-change="meal-text" placeholder="例如：7-11 雞胸肉沙拉一盒、無糖豆漿一瓶" aria-label="描述你吃了什麼">' + esc(V.text || '') + '</textarea>' +
        (V.failMsg ? '<div class="say mt"><img src="' + petImg('worried') + '" alt="麻糬"><div class="bubble" style="font-size:13px">' + esc(V.failMsg) + '</div></div>' : '') +
        '<button class="btn btn-rose btn-big btn-block mt" data-act="meal-analyze">' + (V.failMsg ? '再試一次' : '請 AI 幫我估算') + '</button>';
    } else {
      h += S.favs.length ? '<div class="list mt">' + S.favs.map(f => '<div class="li" style="padding-right:6px"><button style="flex:1;border:0;background:transparent;text-align:left;font-size:14px;padding:6px 0" data-act="fav-use" data-id="' + f.id + '">' + esc(f.name) + (f.store ? ' <span class="pill">' + esc(f.store) + '</span>' : '') + '<div class="small">' + mealTotals(f.items).kcal + ' 大卡</div></button><button class="icon-btn" aria-label="刪除 ' + esc(f.name) + '" data-act="fav-del" data-id="' + f.id + '">' + I.x + '</button></div>').join('') + '</div>' : '<div class="list mt"><div class="empty">還沒有常用餐點。記錄餐點時勾選「加入常用清單」就會出現在這裡。</div></div>';
    }
    return h;
  }
  if (V.busy) return h + '<div class="loading"><img src="' + petImg('normal') + '" alt="" style="width:120px;height:120px;object-fit:contain"><div class="spin"></div><div>麻糬正在仔細看你的餐點…</div><div id="busy-sec" style="font-size:20px;color:var(--ink)">' + Math.round((Date.now() - (V.busyStart || Date.now())) / 1000) + ' 秒</div><div class="small center" style="max-width:260px">照片通常要 10 到 30 秒。等待時先不要切到別的 App，不然連線會被手機中斷。</div></div>';
  // 結果
  const R = V.result; const tot = mealTotals(R.items);
  if (V.img && !V.editId) h += '<img class="photo" src="' + V.img + '" alt="餐點照片" style="max-height:140px">';
  h += '<div class="stack mt">' + timePicker('at') +
    '<div class="row wrap"><span class="small">餐別</span>' + ['早餐', '午餐', '晚餐', '點心'].map(x => '<button class="chip rose' + (V.meal === x ? ' on' : '') + '" data-act="meal-type" data-v="' + x + '">' + x + '</button>').join('') + '</div>' +
    '<div class="row"><span class="small" style="white-space:nowrap">店家</span><input class="input" style="padding:8px 12px" data-change="meal-store" value="' + esc(V.store || '') + '" placeholder="可不填"></div></div>';
  h += '<div class="card mt stack"><div class="between" style="align-items:baseline"><input data-change="meal-name" value="' + esc(R.name || '') + '" aria-label="餐點名稱" style="border:0;font-size:16px;font-weight:700;background:transparent;min-width:0;flex:1"><div style="font-family:Huninn;font-size:24px;color:var(--rose-d);white-space:nowrap">約 ' + tot.kcal + ' 大卡</div></div>';
  h += '<div>' + R.items.map((it, i) => {
    const m = it.mult == null ? 1 : it.mult;
    return '<div class="item"><div class="between"><input data-change="item-name" data-i="' + i + '" value="' + esc(it.name) + '" aria-label="品項名稱" style="border:0;background:transparent;font-size:16px;min-width:0;flex:1"><span class="row" style="gap:4px"><input type="number" inputmode="numeric" data-change="item-kcal" data-i="' + i + '" value="' + Math.round(it.kcal * m) + '" aria-label="' + esc(it.name) + ' 熱量" style="width:64px;text-align:right;border:1px solid var(--line);border-radius:8px;padding:4px 6px;font-size:16px"><span class="small">大卡</span><button class="icon-btn" style="width:36px;height:36px" aria-label="移除 ' + esc(it.name) + '" data-act="item-del" data-i="' + i + '">' + I.x + '</button></span></div>' +
      '<div class="row wrap"><span class="small">' + esc(it.portion || '') + '</span><div class="portion">' + [[0.25, '1/4'], [0.5, '1/2'], [0.75, '3/4'], [1, '1'], [1.5, '1.5'], [2, '2']].map(p => '<button class="' + (m === p[0] ? 'on' : '') + '" data-act="item-mult" data-i="' + i + '" data-v="' + p[0] + '">' + p[1] + '</button>').join('') + '</div></div></div>';
  }).join('') + '</div><button class="btn btn-ghost" data-act="item-add">＋ 自己加一項</button>';
  h += '<div class="nut">' + [['蛋白質', tot.protein, 'g'], ['碳水', tot.carbs, 'g'], ['脂肪', tot.fat, 'g'], ['纖維', tot.fiber, 'g'], ['鈉', tot.sodium, 'mg'], ['糖', tot.sugar, 'g']].map(n => '<div>' + n[0] + '<b>' + n[1] + ' ' + n[2] + '</b></div>').join('') + '</div></div>';
  if (R.comment) h += '<div class="say mt"><img src="' + petImg('normal') + '" alt="麻糬"><div class="bubble" style="font-size:13px">' + esc(R.comment) + '</div></div>';
  if (!V.editId) h += '<label class="row mt" style="min-height:44px;font-size:14px"><input type="checkbox" data-change="meal-fav"' + (V.addFav ? ' checked' : '') + ' style="width:22px;height:22px;accent-color:var(--rose)">存檔後加入常用清單</label>';
  h += '<button class="btn btn-rose btn-big btn-block mt" data-act="meal-save">' + (V.editId ? '儲存修改' : '存檔') + '</button>';
  if (V.editId) h += '<button class="btn btn-ghost btn-block mt danger" data-act="meal-delete">刪除這一餐</button>';
  else h += '<button class="btn btn-ghost btn-block mt" data-act="meal-reset">重新來過</button>';
  return h;
}
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const max = 800; let w = img.naturalWidth, h = img.naturalHeight; const s = Math.min(1, max / Math.max(w, h));
      w = Math.round(w * s); h = Math.round(h * s);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.68));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('照片讀不到，換一張試試')); };
    img.src = url;
  });
}
function cleanResult(r) {
  const num = v => { const n = Number(v); return isFinite(n) && n >= 0 ? n : 0; };
  const items = (Array.isArray(r && r.items) ? r.items : []).map(it => ({
    name: String(it.name || '品項'), portion: String(it.portion || ''), kcal: num(it.kcal), protein: num(it.protein), carbs: num(it.carbs), fat: num(it.fat), fiber: num(it.fiber), sodium: num(it.sodium), sugar: num(it.sugar), mult: 1
  }));
  return { name: String((r && r.name) || (items[0] && items[0].name) || '餐點'), items: items.length ? items : [{ name: '餐點', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0, mult: 1 }], comment: String((r && r.comment) || '') };
}

/* ========== 喝水 ========== */
function vWater() {
  if (!V.at) V.at = nowLocal();
  const t = calcTargets(), d = dayStats(todayKey()); const p = clamp(d.water / t.water, 0, 1);
  const left = t.water - d.water;
  let h = '<div class="hd"><h1 class="h1">喝水</h1><span class="sub">只算白開水</span></div>';
  h += '<div class="card water-box"><div class="bottle" role="img" aria-label="今日喝水進度 ' + Math.round(p * 100) + '%"><i style="height:' + Math.round(p * 100) + '%"></i></div><div class="stack" style="gap:4px"><div class="sub">今天已喝</div><div class="big-num">' + d.water + ' <span style="font-size:16px">mL</span></div><div class="sub">目標 ' + t.water + ' mL' + (left > 0 ? '，還差 ' + left : '') + '</div><div style="font-size:13px;color:var(--blue-d)">' + (left <= 0 ? '今天達標了！' : left <= 800 ? '再一壺 800 就達標了' : '慢慢喝，一口一口來') + '</div></div></div>';
  h += '<div class="mt">' + timePicker('at') + '</div>';
  h += '<div class="grid2 mt"><button class="btn btn-blue tall" data-act="water-add" data-ml="500"><span class="num">500</span><small>mL 水杯</small></button><button class="btn btn-blue tall" data-act="water-add" data-ml="800"><span class="num">800</span><small>mL 水壺</small></button></div>';
  h += '<div class="row mt"><label class="row" style="flex:1;min-width:0;min-height:52px;border-radius:16px;border:1px dashed var(--blue-l);background:var(--blue-bg);padding:0 14px;color:var(--blue-d);font-size:14px">自填<input type="number" inputmode="numeric" id="w-custom" placeholder="例如 300" style="flex:1;min-width:0;width:60px;border:0;background:transparent;font-size:16px;color:var(--blue-d)">mL</label><button class="btn" style="background:var(--blue-d);color:#fff;white-space:nowrap;min-width:72px" data-act="water-custom">加入</button></div>';
  const list = recsOn(todayKey(), 'water').slice().reverse();
  h += '<div class="sec">今天的紀錄</div>' + recList(list, r => r.data.ml + ' mL');
  return h;
}
function recList(list, right) {
  if (!list.length) return '<div class="list"><div class="empty">還沒有紀錄</div></div>';
  return '<div class="list">' + list.map(r => '<button class="li" data-act="rec-edit" data-id="' + r.id + '"><span>' + hm(r.at) + '</span><span>' + right(r) + '　<span class="r">修改</span></span></button>').join('') + '</div>';
}

/* ========== 運動 ========== */
function vExercise() {
  if (!V.init) { V.init = true; V.at = nowLocal(); V.kind = V.kind || 'walk'; V.min = V.min || 30; V.level = V.level || 2; }
  const k = EX[V.kind] || EX.custom; const label = V.kind === 'custom' ? (V.custom || '其他') : k.label;
  const kcal = exKcal(V.kind, V.level, V.min);
  const weekCount = new Set(S.records.filter(r => r.type === 'exercise' && parseLocal(r.at) >= addDays(parseLocal(todayKey() + 'T00:00'), -6)).map(r => dayKey(r.at))).size;
  let h = '<div class="hd"><h1 class="h1">運動</h1><span class="sub">這 7 天動了 ' + weekCount + ' 天</span></div>';
  h += timePicker('at');
  h += '<div class="sec">做了什麼？</div><div class="grid2">' + ['walk', 'aerobic', 'yoga'].map(x => '<button class="btn ' + (V.kind === x ? 'btn-green' : 'btn-gsoft') + '" style="min-height:60px;font-size:16px" data-act="ex-kind" data-v="' + x + '">' + EX[x].label + '</button>').join('') +
    '<button class="btn ' + (['walk', 'aerobic', 'yoga'].indexOf(V.kind) < 0 ? 'btn-green' : 'btn-dashed') + '" style="min-height:60px;font-size:16px" data-act="ex-other">' + (['walk', 'aerobic', 'yoga'].indexOf(V.kind) < 0 ? esc(label) : '其他 ＋') + '</button></div>';
  h += '<div class="sec">做了多久？</div><div class="grid5">' + [10, 20, 30, 45].map(x => '<button class="chip' + (V.min === x && !V.minCustom ? ' on' : '') + '" data-act="ex-min" data-v="' + x + '">' + x + ' 分</button>').join('') +
    '<label class="chip' + (V.minCustom ? ' on' : '') + '" style="padding:0 4px"><input type="number" inputmode="numeric" data-change="ex-min-custom" placeholder="自填" value="' + (V.minCustom ? V.min : '') + '" aria-label="自填分鐘數" style="width:100%;border:0;background:transparent;text-align:center;font-size:16px;color:inherit"></label></div>';
  h += '<div class="sec">累不累？</div><div class="stack" style="gap:8px">' + LEVELS.map((l, i) => '<button class="opt' + (V.level === i + 1 ? ' on' : '') + '" data-act="ex-level" data-v="' + (i + 1) + '"><b>' + l.b + '</b><span>' + l.s + '</span></button>').join('') + '</div>';
  h += '<div class="between mt2"><div class="sub">' + esc(label) + ' ' + V.min + ' 分，' + LEVELS[V.level - 1].b + '<div style="font-size:18px;font-weight:700;color:var(--ink)">約消耗 ' + kcal + ' 大卡</div></div><button class="btn btn-green btn-big" data-act="ex-save">存檔 +15 EXP</button></div>';
  const list = recsOn(todayKey(), 'exercise').slice().reverse();
  h += '<div class="sec">今天的紀錄</div>' + recList(list, r => esc(r.data.label) + ' ' + r.data.minutes + ' 分');
  return h;
}

/* ========== 報表 ========== */
function vReport() {
  if (V.rtab === 'fast') return v168();
  if (!V.range) V.range = 7;
  if (!V.day) V.day = todayKey();
  const t = calcTargets(); const N = V.range;
  const days = []; for (let i = N - 1; i >= 0; i--) days.push(dayKey(addDays(new Date(), -i)));
  const stats = days.map(dayStats);
  let h = repHead() + '<div class="seg" style="margin-bottom:12px"><button class="' + (N === 7 ? 'on' : '') + '" data-act="rep-range" data-v="7">本週</button><button class="' + (N === 30 ? 'on' : '') + '" data-act="rep-range" data-v="30">本月</button></div>';
  h += weightCard(N === 7 ? 14 : 60);
  // 喝水與運動
  const wDone = stats.filter(s => s.water >= t.water).length;
  const exTot = stats.reduce((a, s) => a + s.exMin, 0), exDays = stats.filter(s => s.exMin > 0).length;
  h += '<div class="grid2 mt" style="gap:10px">' +
    barCard('喝水', '達標 ' + wDone + ' 天', 'var(--blue-d)', stats.map(s => s.water), t.water, '#3E77A3', days) +
    barCard('運動', '共 ' + exTot + ' 分・' + exDays + ' 天', 'var(--green-d)', stats.map(s => s.exMin), t.exercise, '#4E7F4A', days) + '</div>';
  const eat = stats.filter(s => s.meals > 0);
  const avgK = eat.length ? Math.round(eat.reduce((a, s) => a + s.kcal, 0) / eat.length) : 0;
  const avgP = eat.length ? Math.round(eat.reduce((a, s) => a + s.protein, 0) / eat.length) : 0;
  h += '<div class="card mt stack"><div class="h2">熱量與蛋白質　' + (N === 7 ? '本週' : '本月') + '平均</div>' + (eat.length ? '<span class="small">以有記錄餐點的 ' + eat.length + ' 天計算</span>' : '') +
    meter('熱量', avgK + ' / ' + t.kcal + ' 大卡', avgK / t.kcal, '#C2554D', '#F4DEDA') + meter('蛋白質', avgP + ' / ' + t.protein + ' g', avgP / t.protein, '#D9A441', '#F1E8DE') + '</div>';
  // 單日紀錄
  h += '<div class="sec between"><span>查看某一天</span><input type="date" data-change="rep-day" value="' + V.day + '" max="' + todayKey() + '" aria-label="選擇日期" style="border:1px solid var(--line);border-radius:10px;padding:6px 8px;background:#fff;font-size:16px"></div>';
  const recs = recsOn(V.day).slice().reverse();
  h += recs.length ? '<div class="list">' + recs.map(r => '<button class="li" data-act="' + (r.type === 'meal' ? 'edit-meal' : 'rec-edit') + '" data-id="' + r.id + '"><span>' + hm(r.at) + '　' + recDesc(r) + '</span><span class="r">修改</span></button>').join('') + '</div>' : '<div class="list"><div class="empty">這天沒有紀錄</div></div>';
  return h;
}
function repHead() {
  const f = V.rtab === 'fast';
  return '<div class="hd"><h1 class="h1">冒險日誌</h1><div class="seg" style="width:150px"><button class="' + (f ? '' : 'on') + '" data-act="rep-tab" data-v="all">總覽</button><button class="' + (f ? 'on' : '') + '" data-act="rep-tab" data-v="fast">168</button></div></div>';
}
/* 168：每天以「結束斷食」那天計算，同一天取最長的一次 */
function fastByDay() {
  const m = {};
  S.records.forEach(r => { if (r.type !== 'fast') return; const k = dayKey(r.data.end || r.at); const hrs = Number(r.data.hours) || 0; (m[k] = m[k] || []).push(r); if (!m[k].best || hrs > m[k].best) m[k].best = hrs; });
  return m;
}
function fastLevel(hrs) { return hrs >= 16 ? 'done' : hrs >= 12 ? 'part' : 'miss'; }
function fastStreak(fb) {
  let d = new Date(); let k = dayKey(d);
  if (!(fb[k] && fb[k].best >= 16)) { d = addDays(d, -1); k = dayKey(d); }
  let n = 0; while (fb[k] && fb[k].best >= 16) { n++; d = addDays(d, -1); k = dayKey(d); }
  return n;
}
function v168() {
  const tk = todayKey(); const ym = V.month || tk.slice(0, 7);
  const y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7));
  const nDays = new Date(y, mo, 0).getDate(), lead = new Date(y, mo - 1, 1).getDay();
  const fb = fastByDay();
  const firstUse = S.records.length ? dayKey(S.records[0].at) : tk;
  let done = 0, part = 0, denom = 0, sumH = 0, cntH = 0;
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span></span>');
  for (let d = 1; d <= nDays; d++) {
    const k = ym + '-' + pad(d); const f = fb[k]; const lv = f ? fastLevel(f.best) : 'miss';
    let cls;
    if (k > tk) cls = 'out';
    else if (k < firstUse && !f) cls = 'out';
    else {
      if (!(k === tk && lv !== 'done')) denom++;
      if (lv === 'done') done++; else if (lv === 'part') part++;
      if (f) { sumH += f.best; cntH++; }
      cls = (k === tk && !f) ? '' : lv;
    }
    if (k === tk) cls += ' today';
    if (k === V.calDay) cls += ' sel';
    const label = mo + '月' + d + '日' + (f ? '，斷食 ' + f.best + ' 小時' : '');
    cells.push(k > tk ? '<span class="' + cls + '">' + d + '</span>' : '<button class="' + cls + '" data-act="cal-day" data-k="' + k + '" aria-label="' + label + '">' + d + '</button>');
  }
  const rate = denom ? Math.round(done / denom * 100) : 0;
  const avg = cntH ? round(sumH / cntH, 1) : 0;
  const isNow = ym === tk.slice(0, 7);
  let h = repHead();
  if (!denom) h += '<div class="card center sub">' + (isNow ? '這個月還沒有 168 紀錄，完成一次就會開始統計' : mo + ' 月沒有 168 紀錄') + '</div>';
  else h += '<div class="card stat3"><div><b style="color:var(--green-d)">' + rate + '%</b><span class="small">' + (isNow ? '本月' : mo + ' 月') + '完成率<br>' + done + ' / ' + denom + ' 天</span></div>' +
    '<div><b>' + fastStreak(fb) + ' 天</b><span class="small">目前連續完成<br>差一點 ' + part + ' 天</span></div>' +
    '<div><b>' + avg + '</b><span class="small">平均斷食<br>小時</span></div></div>';
  h += '<div class="card mt"><div class="between" style="margin-bottom:8px"><button class="icon-btn" aria-label="上個月" data-act="cal-prev">' + I.back + '</button><div class="h2">' + y + ' 年 ' + mo + ' 月</div><button class="icon-btn" aria-label="下個月" data-act="cal-next"' + (isNow ? ' disabled style="opacity:.3"' : '') + ' ><span style="display:inline-block;transform:scaleX(-1)">' + I.back + '</span></button></div>' +
    '<div class="cal-h">' + WEEK.map(w => '<span>' + w + '</span>').join('') + '</div><div class="cal">' + cells.join('') + '</div>' +
    '<div class="legend"><span><i style="background:#4E7F4A"></i>完成 16 小時以上</span><span><i style="background:#F3D27A"></i>12 到 16 小時</span><span><i style="background:#E9E2DA"></i>未滿 12 小時或沒記錄</span><span><i style="box-shadow:inset 0 0 0 2px #3F2A21"></i>今天</span></div></div>';
  if (firstUse > ym + '-01' && firstUse.slice(0, 7) === ym) h += '<p class="small" style="margin:8px 4px 0">完成率從你開始使用 App 的 ' + Number(firstUse.slice(5, 7)) + '/' + Number(firstUse.slice(8)) + ' 起算，今天還沒完成的話先不算進分母。</p>';
  const sel = (V.calDay && V.calDay.slice(0, 7) === ym) ? V.calDay : (isNow ? tk : null);
  if (!sel) return h;
  const list = (fb[sel] || []).slice();
  h += '<div class="sec">' + mdLabel(sel + 'T12:00') + '</div>';
  if (list.length) h += '<div class="list">' + list.map(r => { const lv = fastLevel(Number(r.data.hours)); return '<button class="li" data-act="fast-edit" data-id="' + r.id + '"><span><b>斷食 ' + r.data.hours + ' 小時</b>　<span class="pill" style="background:' + (lv === 'done' ? '#DDEADB' : lv === 'part' ? '#FBEFC9' : '#EFE9E2') + '">' + (lv === 'done' ? '完成' : lv === 'part' ? '差一點' : '未滿 12 小時') + '</span><div class="small">' + whenLabel(r.data.start) + ' 到 ' + whenLabel(r.data.end) + '</div></span><span class="r">修改</span></button>'; }).join('') + '</div>';
  else h += '<div class="list"><div class="empty">這天沒有 168 紀錄</div></div>';
  if (sel <= tk) h += '<button class="btn btn-ghost btn-block mt" data-act="fast-add" data-k="' + sel + '">＋ 補記這天的 168</button>';
  return h;
}
function recDesc(r) {
  const d = r.data || {};
  if (r.type === 'water') return '喝水 ' + d.ml + ' mL';
  if (r.type === 'exercise') return esc(d.label) + ' ' + d.minutes + ' 分';
  if (r.type === 'weight') return '體重 ' + d.kg + ' kg';
  if (r.type === 'meal') return esc(d.meal || '') + ' ' + esc(d.name || '') + ' ' + mealTotals(d.items).kcal + ' 大卡';
  if (r.type === 'fast') return '斷食 ' + d.hours + ' 小時';
  return r.type;
}
function meter(l, v, p, c, bg) { return '<div class="stack" style="gap:4px"><div class="between small"><span>' + l + '</span><span>' + v + '</span></div><div class="bar" style="height:10px;background:' + bg + '"><i style="width:' + Math.round(clamp(p, 0, 1) * 100) + '%;background:' + c + '"></i></div></div>'; }
function barCard(title, note, color, vals, goal, fill, days) {
  const max = Math.max(goal * 1.15, ...vals, 1);
  const show = days.length <= 7;
  return '<div class="card" style="padding:12px"><div style="font-size:14px;font-weight:700;color:' + color + '">' + title + '</div><div class="small" style="margin-bottom:8px">' + note + '</div>' +
    '<div class="bars" role="img" aria-label="' + title + '每日長條圖">' + '<div class="goal" style="bottom:' + Math.round(goal / max * 96) + 'px"></div>' + vals.map(v => '<i style="height:' + Math.max(2, Math.round(v / max * 96)) + 'px;background:' + (v ? fill : '#E5DBD0') + ';opacity:' + (v >= goal ? 1 : 0.6) + '"></i>').join('') + '</div>' +
    '<div class="blabels">' + (show ? days.map((d, i) => '<span>' + (i === days.length - 1 ? '今' : WEEK[parseLocal(d + 'T12:00').getDay()]) + '</span>').join('') : '<span style="text-align:left">' + mdLabel(days[0] + 'T00:00').split(' ')[0] + '</span><span style="text-align:right">今天</span>') + '</div></div>';
}
function weightCard(span) {
  const from = dayKey(addDays(new Date(), -(span - 1)));
  const ws = S.records.filter(r => r.type === 'weight' && dayKey(r.at) >= from);
  let h = '<div class="card stack"><div class="between"><div class="h2">體重</div><button class="chip" data-act="weight-open">' + I.scale + '記錄體重</button></div>';
  if (ws.length < 2) return h + '<div class="empty">量兩次以上就會畫出趨勢線喔</div></div>';
  // 每日取最後一筆
  const per = {}; ws.forEach(r => { per[dayKey(r.at)] = Number(r.data.kg); });
  const keys = Object.keys(per).sort();
  const allW = S.records.filter(r => r.type === 'weight');
  const avgAt = k => { const lo = dayKey(addDays(parseLocal(k + 'T12:00'), -6)); const arr = allW.filter(r => { const d = dayKey(r.at); return d >= lo && d <= k; }).map(r => Number(r.data.kg)); return arr.reduce((a, b) => a + b, 0) / arr.length; };
  const avgs = keys.map(avgAt);
  const vals = keys.map(k => per[k]).concat(avgs);
  const goal = Number(S.settings.goalWeight) || 0;
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const W = 300, H = 120, px = k => 8 + (parseLocal(k + 'T12:00') - parseLocal(from + 'T12:00')) / ((span - 1) * 86400000) * (W - 16), py = v => 10 + (hi - v) / (hi - lo) * (H - 20);
  const last = avgs[avgs.length - 1], first = avgs[0];
  h = '<div class="card stack"><div class="between"><div class="h2">體重</div><button class="chip" data-act="weight-open">' + I.scale + '記錄體重</button></div>' +
    '<div class="small">7 日平均 <b style="font-size:18px;color:var(--ink)">' + round(last, 1) + '</b> kg　' + (span === 14 ? '兩週' : '兩個月') + ' ' + (last - first <= 0 ? '−' : '+') + Math.abs(round(last - first, 1)) + (goal ? '　離目標 ' + round(Math.max(0, last - goal), 1) + ' kg' : '') + '</div>' +
    '<svg class="chart" role="img" aria-label="體重趨勢，點為實際量測，紅線為七日平均" viewBox="0 0 ' + W + ' ' + H + '"><line x1="0" y1="' + (H - 6) + '" x2="' + W + '" y2="' + (H - 6) + '" stroke="#EADFD3"/>' +
    '<polyline points="' + keys.map((k, i) => px(k).toFixed(1) + ',' + py(avgs[i]).toFixed(1)).join(' ') + '" fill="none" stroke="#C2554D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    keys.map(k => '<circle cx="' + px(k).toFixed(1) + '" cy="' + py(per[k]).toFixed(1) + '" r="3.6" fill="#fff" stroke="#7A6358" stroke-width="1.6"/>').join('') + '</svg>' +
    '<div class="small">圓點是有量的那天，紅線是七日平均，單日上下跳動不用在意</div></div>';
  return h;
}
function weekTalk(stats, t) {
  const ex = stats.filter(s => s.exMin > 0).length, w = stats.filter(s => s.water >= t.water).length;
  const eat = stats.filter(s => s.meals > 0); const avgP = eat.length ? eat.reduce((a, s) => a + s.protein, 0) / eat.length : 0;
  const parts = [];
  if (ex) parts.push('這段時間動了 ' + ex + ' 天，很棒！'); else parts.push('最近還沒運動，散步十分鐘就是好的開始。');
  if (w) parts.push('喝水達標 ' + w + ' 天。');
  if (eat.length && avgP < t.protein * 0.85) parts.push('蛋白質再多一顆蛋或一杯豆漿就更剛好囉。');
  return parts.join('');
}

/* ========== 麻糬 ========== */
function vPet() {
  const xi = xpInfo(), st = stageOf(xi.lv), m = mood();
  let h = '<div class="hd"><h1 class="h1">麻糬</h1><span class="sub">連續記錄 ' + xi.streak + ' 天</span></div>';
  h += '<div class="card pet-hero"><img src="' + petImg(m) + '" alt="麻糬">' +
    '<div style="font-family:Huninn;font-size:18px">Lv ' + xi.lv + ' ' + st.name + '</div><div class="stack" style="align-self:stretch;gap:4px"><div class="bar" style="height:10px"><i style="width:' + Math.round(xi.cur / xi.need * 100) + '%"></i></div>' +
    '<div class="small" style="text-align:right">EXP ' + xi.cur + ' / ' + xi.need + '</div></div></div>';
  h += '<div class="sec">麻糬這週看到的你</div>' + noteHtml();
  ensureDailyNote();
  return h;
}
const NOTE_IC = {
  fast: ['#DDEADB', '<span style="color:#3E6A3A">168</span>'],
  water: ['#DCE8F1', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B5A7E" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 01-11 0c0-3 2.5-6 5.5-10z"/></svg>'],
  weight: ['#F8E4DF', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A8433C" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l6 6 4-4 6 6"/><path d="M20 10v5h-5"/></svg>'],
  exercise: ['#F1E8DE', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5E4639" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.5-6.5L14 17v4M7 12l3-4h4l2 3h3M11.5 14.5L10 8"/></svg>'],
  meal: ['#FBEFC9', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B4E10" stroke-width="2" stroke-linecap="round"><path d="M4 12h16a8 8 0 01-16 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/></svg>'],
  cheer: ['#F8E4DF', '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#C2554D"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>']
};
const noteState = { loading: false, tried: '' };
function noteHtml() {
  const n = S.settings.dailyNote;
  const cards = (n && n.date === todayKey() && Array.isArray(n.cards) && n.cards.length) ? n.cards : null;
  if (!cards && noteState.loading) return '<div class="note"><div class="spin" style="margin:6px"></div><div>麻糬正在翻你這週的冒險日誌，等我一下下…</div></div>';
  const list = cards || localNoteCards(buildSummary());
  return list.map(c => { const ic = NOTE_IC[c.type] || NOTE_IC.cheer; return '<div class="note"><div class="ic" style="background:' + ic[0] + '">' + ic[1] + '</div><div>' + esc(c.text) + '</div></div>'; }).join('') +
    '<p class="small center mt">' + (cards ? '每天第一次打開時，麻糬會重新看一次你的紀錄' : '連上網路後，麻糬會幫你寫今天專屬的話') + '</p>';
}
function buildSummary() {
  const t = calcTargets(); const fb = fastByDay();
  const day = k => { const d = dayStats(k); return { date: k, meals: d.meals, kcal: d.kcal, protein: d.protein, water: d.water, exerciseMin: d.exMin, fastHours: fb[k] ? fb[k].best : 0 }; };
  const last7 = [], prev7 = [];
  for (let i = 1; i <= 7; i++) last7.push(day(dayKey(addDays(new Date(), -i))));
  for (let i = 8; i <= 14; i++) prev7.push(day(dayKey(addDays(new Date(), -i))));
  const ws = S.records.filter(r => r.type === 'weight');
  const avgW = (a, b) => { const lo = dayKey(addDays(new Date(), -b)), hi = dayKey(addDays(new Date(), -a)); const arr = ws.filter(r => { const k = dayKey(r.at); return k >= lo && k <= hi; }).map(r => Number(r.data.kg)); return arr.length ? round(arr.reduce((x, y) => x + y, 0) / arr.length, 1) : null; };
  const cnt = (arr, f) => arr.filter(f).length;
  const xi = xpInfo();
  return {
    today: todayKey(), goals: { kcal: t.kcal, protein: t.protein, water: t.water, exerciseMin: t.exercise, fastHours: 16 },
    last7days: last7,
    thisWeek: { fastDone16: cnt(last7, d => d.fastHours >= 16), fastPart12to16: cnt(last7, d => d.fastHours >= 12 && d.fastHours < 16), waterGoalDays: cnt(last7, d => d.water >= t.water), exerciseDays: cnt(last7, d => d.exerciseMin > 0), loggedMealDays: cnt(last7, d => d.meals > 0) },
    lastWeek: { fastDone16: cnt(prev7, d => d.fastHours >= 16), waterGoalDays: cnt(prev7, d => d.water >= t.water), exerciseDays: cnt(prev7, d => d.exerciseMin > 0) },
    weight: { avgThisWeek: avgW(0, 6), avgLastWeek: avgW(7, 13), goal: Number(S.settings.goalWeight) || null },
    fastStreak: fastStreak(fb), logStreak: xi.streak, level: xi.lv, stage: stageOf(xi.lv).name
  };
}
function localNoteCards(sm) {
  sm = sm || buildSummary(); const w = sm.thisWeek, l = sm.lastWeek, out = [];
  if (w.fastDone16) out.push({ type: 'fast', text: '這週 168 完成 ' + w.fastDone16 + ' 天' + (w.fastDone16 > l.fastDone16 ? '，比上週多 ' + (w.fastDone16 - l.fastDone16) + ' 天！' : '，好有毅力！') });
  else if (w.fastPart12to16) out.push({ type: 'fast', text: '這週有 ' + w.fastPart12to16 + ' 天斷食超過 12 小時，再一點點就到 16 了，我陪你。' });
  if (w.waterGoalDays) out.push({ type: 'water', text: '喝水達標 ' + w.waterGoalDays + ' 天，我的耳朵都亮晶晶的！' });
  const a = sm.weight.avgThisWeek, b = sm.weight.avgLastWeek;
  if (a && b && a < b) out.push({ type: 'weight', text: '體重七日平均比上週少了 ' + round(b - a, 1) + ' 公斤，慢慢來最穩。' });
  if (w.exerciseDays) out.push({ type: 'exercise', text: '這週動了 ' + w.exerciseDays + ' 天，每一分鐘都算數喔。' });
  else out.push({ type: 'exercise', text: '這週還沒一起散步，找一天帶我去走 10 分鐘好嗎？' });
  if (out.length < 3) out.push({ type: 'cheer', text: '有在記錄就是在前進，我都看在眼裡。' });
  return out.slice(0, 4);
}
async function ensureDailyNote() {
  const tk = todayKey(); const n = S.settings.dailyNote;
  if (!S.loaded || (n && n.date === tk) || noteState.loading || noteState.tried === tk) return;
  if (S.records.length < 3) return;
  if (!isDemo() && !navigator.onLine) return;
  noteState.loading = true; noteState.tried = tk;
  if ((route || 'home') === 'pet') render();
  try {
    const d = await api('note', { summary: buildSummary() });
    const types = Object.keys(NOTE_IC);
    const cards = (Array.isArray(d.cards) ? d.cards : []).filter(c => c && c.text).slice(0, 4).map(c => ({ type: types.indexOf(c.type) >= 0 ? c.type : 'cheer', text: String(c.text).slice(0, 80) }));
    if (cards.length) saveSettings({ dailyNote: { date: tk, cards } }, true);
  } catch (e) { /* 失敗就先用內建的話，下次打開 App 再請 Gemini 寫 */ }
  noteState.loading = false;
  if ((route || 'home') === 'pet' && !$('#sheet-root').innerHTML) render();
}

/* ========== 設定 ========== */
function vSettings() {
  const s = S.settings; const t = calcTargets(); const o = s.override || {};
  let h = backBar('個人設定');
  h += '<div class="card" style="padding:4px 16px">' +
    '<div class="field"><span>性別</span><span class="row"><button class="chip' + (s.sex === 'female' ? ' on' : '') + '" data-act="set" data-k="sex" data-v="female">女</button><button class="chip' + (s.sex === 'male' ? ' on' : '') + '" data-act="set" data-k="sex" data-v="male">男</button></span></div>' +
    fieldNum('birthYear', '出生年（西元）', s.birthYear, '例如 1990') + fieldNum('height', '身高 cm', s.height, '身高') + fieldNum('weight', '起始體重 kg', s.weight, '體重') + fieldNum('goalWeight', '目標體重 kg', s.goalWeight, '目標') + '</div>';
  h += '<div class="sec">平常的活動量</div><div class="grid3">' + [['sit', '久坐', '大多坐著'], ['light', '輕度', '常走動'], ['mid', '中度', '站立工作']].map(a => '<button class="btn ' + ((s.activity || 'sit') === a[0] ? 'btn-dark' : 'btn-ghost') + ' tall" style="min-height:56px;font-size:14px" data-act="set" data-k="activity" data-v="' + a[0] + '">' + a[1] + '<small>' + a[2] + '</small></button>').join('') + '</div>';
  h += '<div class="sec">減重速度</div><div class="grid2">' + [[0.25, '慢慢來　每週 0.25 kg'], [0.5, '穩穩的　每週 0.5 kg']].map(a => '<button class="btn ' + ((Number(s.speed) || 0.5) === a[0] ? 'btn-dark' : 'btn-ghost') + '" style="font-size:13px" data-act="set" data-k="speed" data-v="' + a[0] + '">' + a[1] + '</button>').join('') + '</div>';
  h += '<div class="sec">每日目標（自動算出，想改可以直接填）</div><div class="card" style="padding:4px 16px">' +
    fieldNum('o.kcal', '熱量 大卡', o.kcal, String(t.auto.kcal)) + fieldNum('o.protein', '蛋白質 g', o.protein, String(t.auto.protein)) + fieldNum('o.water', '喝水 mL', o.water, String(t.auto.water)) + fieldNum('o.exercise', '運動 分鐘', o.exercise, String(t.auto.exercise)) + '</div>';
  if (!profileReady()) h += '<p class="small">填完性別、出生年、身高與體重後，熱量會依你的狀況計算。</p>';
  h += '<div class="sec">168 斷食</div><div class="card" style="padding:4px 16px"><div class="field"><span>使用斷食計時</span><span class="row"><button class="chip' + (s.fastOff ? '' : ' on') + '" data-act="set" data-k="fastOff" data-v="0">開</button><button class="chip' + (s.fastOff ? ' on' : '') + '" data-act="set" data-k="fastOff" data-v="1">關</button></span></div>' +
    '<div class="field"><span>進食窗口長度</span><select data-change="set-sel" data-k="windowHours" aria-label="進食窗口長度">' + [6, 8, 10].map(x => '<option value="' + x + '"' + (windowHours() === x ? ' selected' : '') + '>' + x + ' 小時（' + (24 - x) + ':' + x + '）</option>').join('') + '</select></div></div>';
  h += '<div class="sec">連線</div><div class="card stack"><div class="small">' + (isDemo() ? '目前是試玩模式，資料只存在這支手機。' : '已連到你的 Google 試算表。') + '</div><button class="btn btn-ghost" data-act="reconnect">' + (isDemo() ? '改成正式連線' : '重新設定網址或通行碼') + '</button></div>';
  h += '<p class="small center mt2">麻糬健康冒險 v' + APP_VER + '</p>';
  return h;
}
function fieldNum(k, label, v, ph) { return '<label class="field"><span>' + label + '</span><input type="number" inputmode="decimal" data-change="set-num" data-k="' + k + '" value="' + (v == null ? '' : esc(v)) + '" placeholder="' + esc(ph) + '"></label>'; }
let setTimer = null;
function flushSettingsNow() { if (setTimer) { clearTimeout(setTimer); setTimer = null; send('setSettings', { settings: S.settings }); } }
function saveSettings(patch, noRender) {
  const s = JSON.parse(JSON.stringify(S.settings));
  Object.keys(patch).forEach(k => { if (k.indexOf('o.') === 0) { s.override = s.override || {}; const kk = k.slice(2); if (patch[k] === '' || patch[k] == null) delete s.override[kk]; else s.override[kk] = patch[k]; } else if (patch[k] === '' || patch[k] == null) delete s[k]; else s[k] = patch[k]; });
  S.settings = s; cacheNow();
  clearTimeout(setTimer); setTimer = setTimeout(() => { setTimer = null; send('setSettings', { settings: S.settings }); }, 1200);
  if (!noRender) render();
}

/* ========== 底部面板 ========== */
function openSheet(html) { const tt = $('#toast'); tt.classList.remove('show'); clearTimeout(toast._t); $('#sheet-root').innerHTML = '<div class="sheet-bg" data-act="sheet-bg"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div></div>'; }
function closeSheet() { $('#sheet-root').innerHTML = ''; V.sheet = null; }
function sheetTime(key) { return timePicker(key); }

function openWeight() {
  V.wAt = nowLocal(); V._set_wAt = false;
  const last = latestWeight();
  openSheet('<div class="h2">記錄體重</div><p class="small">不一定每天量，看長期趨勢就好</p>' +
    '<div class="row mt"><input id="wt" class="input" type="number" inputmode="decimal" step="0.1" value="' + (last || '') + '" placeholder="體重" style="font-size:24px;text-align:center"><span>kg</span></div>' +
    '<div class="mt" id="wt-time">' + sheetTime('wAt') + '</div><button class="btn btn-rose btn-big btn-block mt" data-act="weight-save">存檔 +10 EXP</button>');
}
function openRecEdit(id) {
  const r = S.records.find(x => x.id === id); if (!r) return;
  V.sheet = { id }; V.eAt = r.at; V._set_eAt = true;
  let body = '';
  if (r.type === 'water') body = '<label class="small">水量 mL</label><input id="e-val" class="input" type="number" inputmode="numeric" value="' + r.data.ml + '">';
  if (r.type === 'weight') body = '<label class="small">體重 kg</label><input id="e-val" class="input" type="number" inputmode="decimal" step="0.1" value="' + r.data.kg + '">';
  if (r.type === 'exercise') body = '<div class="small">' + esc(r.data.label) + '，' + LEVELS[(r.data.level || 2) - 1].b + '</div><label class="small">分鐘</label><input id="e-val" class="input" type="number" inputmode="numeric" value="' + r.data.minutes + '">';
  if (r.type === 'fast') body = '<div class="small">斷食 ' + r.data.hours + ' 小時（' + whenLabel(r.data.start) + ' 到 ' + whenLabel(r.data.end) + '）</div>';
  openSheet('<div class="h2">修改紀錄</div><div class="stack mt">' + body + '<div id="e-time">' + (r.type === 'fast' ? '' : sheetTime('eAt')) + '</div></div>' +
    (r.type === 'fast' ? '' : '<button class="btn btn-rose btn-big btn-block mt" data-act="rec-save">儲存修改</button>') + '<button class="btn btn-ghost btn-block mt danger" data-act="rec-del">刪除這筆</button>');
}
function openOther() {
  openSheet('<div class="h2">其他運動</div><div class="grid2 mt">' + ['bike', 'stairs', 'weights', 'swim', 'chores'].map(k => '<button class="btn btn-gsoft" data-act="ex-pick" data-v="' + k + '">' + EX[k].label + '</button>').join('') + '</div>' +
    '<label class="small mt" style="display:block" for="ex-custom">都不是？自己輸入</label><div class="row" style="margin-top:6px"><input id="ex-custom" class="input" placeholder="例如：跳舞" value="' + esc(V.custom || '') + '"><button class="btn btn-green" data-act="ex-pick-custom">好</button></div>');
}
function openFastTime(mode) {
  V.fAt = nowLocal(); V._set_fAt = false; V.fMode = mode;
  openSheet('<div class="h2">' + (mode === 'eat' ? '什麼時候開始吃的？' : '最後一口是什麼時候？') + '</div><div class="mt" id="f-time">' + sheetTime('fAt') + '</div><button class="btn btn-dark btn-big btn-block mt" data-act="fast-sheet-ok">確定</button>');
}
function openFastEdit(dayK, id) {
  const r = id ? S.records.find(x => x.id === id) : null;
  V.sheet = { fastId: r ? r.id : null };
  if (r) { V.bfS = r.data.start; V.bfE = r.data.end; }
  else { V.bfE = dayK + 'T12:00'; V.bfS = dayKey(addDays(parseLocal(dayK + 'T12:00'), -1)) + 'T20:00'; if (V.bfE > nowLocal()) V.bfE = nowLocal(); }
  const pick = k => '<input type="datetime-local" class="input" data-change="bf-set" data-k="' + k + '" value="' + V[k] + '" max="' + nowLocal() + '">';
  openSheet('<div class="h2">' + (r ? '修改 168 紀錄' : '補記 168') + '</div><div class="stack mt"><label class="small">最後一口（開始斷食）</label>' + pick('bfS') +
    '<label class="small">開始進食（結束斷食）</label>' + pick('bfE') + '<div id="bf-h" class="h2" style="margin-top:4px">' + bfText() + '</div></div>' +
    '<button class="btn btn-dark btn-big btn-block mt" data-act="fast-bf-save">儲存</button>' + (r ? '<button class="btn btn-ghost btn-block mt danger" data-act="fast-bf-del">刪除這筆</button>' : ''));
}
function bfHours() { return round((parseLocal(V.bfE) - parseLocal(V.bfS)) / 3600000, 1); }
function bfText() { const hrs = bfHours(); if (!(hrs > 0)) return '結束時間要在開始之後喔'; const lv = fastLevel(hrs); return '共 ' + hrs + ' 小時，' + (lv === 'done' ? '完成 168' : lv === 'part' ? '差一點點' : '未滿 12 小時'); }
function refreshSheetTime(key) {
  const map = { wAt: 'wt-time', eAt: 'e-time', fAt: 'f-time' };
  const el = map[key] && document.getElementById(map[key]);
  if (el) el.innerHTML = sheetTime(key); else render();
}

/* 升級慶祝 */
function showCelebrate() {
  const c = S.celebrate; S.celebrate = null;
  const st = stageOf(c.lv);
  const div = document.createElement('div'); div.className = 'celebrate'; div.setAttribute('role', 'dialog');
  div.innerHTML = '<div class="box"><img src="img/lv' + st.n + '_happy.webp" alt="開心的麻糬"><h2 class="h1">' + (c.stageUp ? '麻糬變成' + st.name + '了！' : '升級了！Lv ' + c.lv) + '</h2><p class="sub">' + (c.stageUp ? '換上新裝備，冒險進入新的地圖' : '謝謝你一直陪著我') + '</p><button class="btn btn-rose btn-big" style="min-width:160px">太好了</button></div>';
  div.addEventListener('click', () => div.remove());
  document.body.appendChild(div);
}

/* ========== 互動事件 ========== */
const A = {};
A['setup-go'] = async () => {
  const url = $('#su-url').value.trim(), pass = $('#su-pass').value.trim();
  if (!/^https:\/\/script\.google\.com\//.test(url)) return toast('網址要是 https://script.google.com/ 開頭喔');
  if (!pass) return toast('請輸入通行碼');
  LS.set('api', url); LS.set('pass', pass);
  try { const d = await api('load'); applyData(d); go('home'); render(); toast('連線成功！'); }
  catch (e) { LS.del('pass'); toast(e.code === 'auth' ? '通行碼不對' : (e instanceof OfflineError ? '連不上，請確認網址和網路' : e.message)); }
};
A['setup-demo'] = async () => { LS.set('api', 'demo'); const d = await api('load'); applyData(d); go('home'); render(); ensureDailyNote(); };
A['reconnect'] = () => { if (!confirm('要重新設定連線嗎？')) return; LS.del('pass'); LS.del('cache'); if (isDemo()) LS.del('api'); S.loaded = false; render(); };
A['tp-now'] = el => { V[el.dataset.k] = nowLocal(); V['_set_' + el.dataset.k] = false; refreshSheetTime(el.dataset.k); };
A['tp-yday'] = el => { V['_set_' + el.dataset.k] = true; const cur = parseLocal(V[el.dataset.k] || nowLocal()); const y = addDays(new Date(), -1); y.setHours(cur.getHours(), cur.getMinutes(), 0, 0); V[el.dataset.k] = toLocal(y); refreshSheetTime(el.dataset.k); };
A['sheet-bg'] = (el, e) => { if (e.target === el) closeSheet(); };

A['water-quick'] = async el => { const at = nowLocal(); await saveRecord({ id: uid(), type: 'water', at, data: { ml: Number(el.dataset.ml) } }); V.greet = null; render(); };
A['water-add'] = async el => { await saveRecord({ id: uid(), type: 'water', at: atOf('at'), data: { ml: Number(el.dataset.ml) } }); render(); };
A['water-custom'] = async () => { const v = Number($('#w-custom').value); if (!(v > 0 && v < 5000)) return toast('請輸入水量'); await saveRecord({ id: uid(), type: 'water', at: atOf('at'), data: { ml: Math.round(v) } }); render(); };

A['weight-open'] = () => openWeight();
A['weight-save'] = async () => { const v = Number($('#wt').value); if (!(v > 20 && v < 300)) return toast('請輸入體重'); const ok = await saveRecord({ id: uid(), type: 'weight', at: atOf('wAt'), data: { kg: round(v, 1) } }); if (ok) { closeSheet(); render(); } };

A['rec-edit'] = el => { const r = S.records.find(x => x.id === el.dataset.id); if (r && r.type === 'fast') return openFastEdit(null, r.id); openRecEdit(el.dataset.id); };
A['rec-save'] = async () => {
  const r = S.records.find(x => x.id === V.sheet.id); if (!r) return closeSheet();
  const n = JSON.parse(JSON.stringify(r)); n.at = atOf('eAt'); const v = Number($('#e-val').value);
  if (r.type === 'water') { if (!(v > 0)) return toast('請輸入水量'); n.data.ml = Math.round(v); }
  if (r.type === 'weight') { if (!(v > 20)) return toast('請輸入體重'); n.data.kg = round(v, 1); }
  if (r.type === 'exercise') { if (!(v > 0)) return toast('請輸入分鐘'); n.data.minutes = Math.round(v); n.data.kcal = exKcal(n.data.kind, n.data.level || 2, n.data.minutes); }
  if (await saveRecord(n)) { closeSheet(); render(); }
};
A['rec-del'] = async () => { if (!confirm('確定刪除這筆紀錄？')) return; if (await deleteRecord(V.sheet.id)) { closeSheet(); render(); } };

A['ex-kind'] = el => { V.kind = el.dataset.v; render(); };
A['ex-other'] = () => openOther();
A['ex-pick'] = el => { V.kind = el.dataset.v; closeSheet(); render(); };
A['ex-pick-custom'] = () => { const v = $('#ex-custom').value.trim(); if (!v) return toast('請輸入運動名稱'); V.kind = 'custom'; V.custom = v.slice(0, 20); closeSheet(); render(); };
A['ex-min'] = el => { V.min = Number(el.dataset.v); V.minCustom = false; render(); };
A['ex-level'] = el => { V.level = Number(el.dataset.v); render(); };
A['ex-save'] = async () => {
  if (!(V.min > 0 && V.min <= 600)) return toast('請選擇運動時間');
  const label = V.kind === 'custom' ? (V.custom || '其他運動') : EX[V.kind].label;
  if (await saveRecord({ id: uid(), type: 'exercise', at: atOf('at'), data: { kind: V.kind, label, minutes: V.min, level: V.level, kcal: exKcal(V.kind, V.level, V.min) } })) { V.at = nowLocal(); V._set_at = false; render(); }
};

A['meal-mode'] = el => { V.mode = el.dataset.m; render(); };
A['meal-analyze'] = async () => {
  const txt = V.mode === 'text' ? (V.text || '').trim() : (V.note || '').trim();
  if (V.mode === 'text' && !txt) return toast('先描述一下吃了什麼喔');
  if (V.mode === 'photo' && !V.img) return toast('先拍一張照片喔');
  V.busy = true; V.failMsg = ''; V.busyStart = Date.now(); V.wentAway = false; render();
  const tick = setInterval(() => { const el = document.getElementById('busy-sec'); if (el) el.textContent = Math.round((Date.now() - V.busyStart) / 1000) + ' 秒'; }, 1000);
  try {
    const payload = { text: txt };
    if (V.mode === 'photo') { payload.image = V.img.split(',')[1]; payload.mime = 'image/jpeg'; }
    const d = await api('analyze', payload);
    V.result = cleanResult(d.result); V.at = V.at || nowLocal();
  } catch (e) {
    const keep = V.mode === 'photo' ? '照片還在，' : '文字還在，';
    if (e instanceof SlowError) V.failMsg = 'AI 想太久了（超過 100 秒）。' + keep + '再試一次通常就會快很多。';
    else if (e instanceof OfflineError && e.message === 'offline') V.failMsg = '現在沒有網路，' + keep + '有網路時再按一次就好。';
    else if (e instanceof OfflineError) V.failMsg = (V.wentAway ? '剛剛切到別的 App，手機把連線中斷了。' : '連線中途斷掉了，可能是訊號不穩。') + keep + '再試一次就好。';
    else if (e.code === 'quota') V.failMsg = '今天的免費 AI 額度用完了，明天會恢復。可以先用常用清單或自己加品項。';
    else V.failMsg = 'AI 估算失敗：' + (e.message || '請稍後再試');
  }
  clearInterval(tick);
  V.busy = false; render();
};
A['meal-type'] = el => { V.meal = el.dataset.v; render(); };
A['item-mult'] = el => { V.result.items[Number(el.dataset.i)].mult = Number(el.dataset.v); render(); };
A['item-del'] = el => { V.result.items.splice(Number(el.dataset.i), 1); if (!V.result.items.length) V.result.items.push({ name: '餐點', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0, mult: 1 }); render(); };
A['item-add'] = () => { V.result.items.push({ name: '新品項', portion: '', kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, sugar: 0, mult: 1 }); render(); };
A['meal-reset'] = () => { V = { init: true, mode: V.mode, at: nowLocal(), addFav: true }; render(); };
A['meal-save'] = async () => {
  const R = V.result; if (!R) return;
  const data = { meal: V.meal, name: R.name || '餐點', store: V.store || '', items: R.items, comment: R.comment || '' };
  const rec = { id: V.editId || uid(), type: 'meal', at: atOf('at'), data };
  const ok = await saveRecord(rec);
  if (!ok) return;
  if (V.addFav && !V.editId) {
    const fav = { id: uid(), name: data.name, store: data.store, items: data.items.map(i => Object.assign({}, i)) };
    send('saveFav', { fav });
  }
  go('home');
};
A['meal-delete'] = async () => { if (!confirm('確定刪除這一餐？')) return; if (await deleteRecord(V.editId)) go('home'); };
A['edit-meal'] = el => nav('meal', { editId: el.dataset.id });
A['fav-use'] = el => { const f = S.favs.find(x => x.id === el.dataset.id); if (!f) return; V.result = { name: f.name, items: JSON.parse(JSON.stringify(f.items)), comment: '' }; V.store = f.store || ''; V.addFav = false; V.at = nowLocal(); V.meal = mealTypeFor(V.at); render(); };
A['fav-del'] = el => { if (!confirm('從常用清單移除？')) return; if (offlineBlock()) return; send('delFav', { id: el.dataset.id }); render(); };

A['fast-start'] = () => openFastTime('fast');
A['fast-done'] = () => openFastTime('fast');
A['fast-eat'] = () => openFastTime('eat');
A['fast-reset'] = () => { if (!confirm('這次的斷食不記錄，從下次按「開始斷食」重新計算，可以嗎？')) return; if (setFast(null)) { toast('好的，下一餐吃完再按「開始斷食」就好'); render(); } };
A['fast-eat-at'] = el => { V.fAt = el.dataset.at; V._set_fAt = true; V.fMode = 'eat'; A['fast-sheet-ok'](); };
A['fast-confirm'] = async el => { if (await setFast({ mode: 'fasting', since: el.dataset.at })) { toast(cheer('fastStart')); render(); } };
A['fast-sheet-ok'] = async () => {
  const at = atOf('fAt');
  if (V.fMode === 'eat') {
    const fs = fastState(); let rec = null, tooLongFast = 0;
    if (fs && fs.mode === 'fasting') {
      if (at <= fs.since) return toast('開始吃的時間要在斷食開始之後喔');
      const hours = round((parseLocal(at) - parseLocal(fs.since)) / 3600000, 1);
      rec = { id: uid(), type: 'fast', at, data: { start: fs.since, end: at, hours } };
      if (hours < 1) rec = null; // 不到 1 小時不記；未滿 12 小時照樣記錄，月曆顯示為灰色
      if (hours > 48) { rec = null; tooLongFast = hours; } // 超過 48 小時多半是忘記按，不記錄
    }
    const before = xpInfo();
    if (await setFast({ mode: 'eating', since: at }, rec)) {
      closeSheet();
      if (rec) { S.justSaved = Date.now(); const after = xpInfo(); if (after.lv > before.lv) S.celebrate = { lv: after.lv, stageUp: stageOf(after.lv).n > stageOf(before.lv).n }; toast((rec.data.hours >= 16 ? cheer('fast', '斷食 ' + rec.data.hours + ' 小時！') : rec.data.hours >= 12 ? '斷食 ' + rec.data.hours + ' 小時，差一點點就 16 了，很棒！' : '斷食 ' + rec.data.hours + ' 小時，有開始就是好的。') + (after.xp > before.xp ? '　+' + (after.xp - before.xp) + ' EXP' : '')); }
      else if (tooLongFast) toast('這次算起來有 ' + Math.round(tooLongFast) + ' 小時，應該是忘記按了，這次先不記錄喔');
      else toast('開始進食，記得細嚼慢嚥喔');
      render();
    }
  } else {
    if (await setFast({ mode: 'fasting', since: at })) { closeSheet(); toast(cheer('fastStart')); render(); }
  }
};

A['rep-range'] = el => { V.range = Number(el.dataset.v); render(); };
A['rep-tab'] = el => { V.rtab = el.dataset.v; render(); };
A['cal-day'] = el => { V.calDay = el.dataset.k; render(); };
A['cal-prev'] = () => { const ym = V.month || todayKey().slice(0, 7); const d = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 2, 1); V.month = d.getFullYear() + '-' + pad(d.getMonth() + 1); render(); };
A['cal-next'] = () => { const ym = V.month || todayKey().slice(0, 7); const d = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 1); const n = d.getFullYear() + '-' + pad(d.getMonth() + 1); if (n <= todayKey().slice(0, 7)) { V.month = n; render(); } };
A['fast-edit'] = el => openFastEdit(null, el.dataset.id);
A['fast-add'] = el => openFastEdit(el.dataset.k, null);
A['fast-bf-save'] = () => {
  const hrs = bfHours();
  if (!(hrs > 0)) return toast('結束時間要在開始之後喔');
  if (hrs > 48) return toast('超過 48 小時，請再確認一下時間');
  const id = V.sheet && V.sheet.fastId;
  if (saveRecord({ id: id || uid(), type: 'fast', at: V.bfE, data: { start: V.bfS, end: V.bfE, hours: hrs } }, 'fast')) { V.calDay = dayKey(V.bfE); closeSheet(); render(); }
};
A['fast-bf-del'] = () => { if (!confirm('確定刪除這筆 168 紀錄？')) return; if (deleteRecord(V.sheet.fastId)) { closeSheet(); render(); } };
A['set'] = el => { const k = el.dataset.k; let v = el.dataset.v; if (k === 'speed') v = Number(v); if (k === 'fastOff') v = v === '1'; saveSettings({ [k]: v }); };

// 存檔後面板會自己關掉的按鈕不需要防連點，避免連續修改不同紀錄時被誤擋
const GUARD = { 'water-quick': 1, 'water-add': 1, 'water-custom': 1, 'ex-save': 1, 'meal-save': 1, 'meal-delete': 1, 'meal-analyze': 1, 'fast-confirm': 1, 'setup-go': 1, 'fav-del': 1 };
let lastTap = { k: '', t: 0 };
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act; const f = A[act]; if (!f) return;
  if (el.tagName === 'A') e.preventDefault();
  if (GUARD[act]) {
    const k = act + '|' + (el.dataset.id || '') + '|' + (el.dataset.ml || '');
    const now = Date.now();
    if (k === lastTap.k && now - lastTap.t < 1500) return;
    lastTap = { k, t: now };
    el.classList.add('tapped'); setTimeout(() => el.classList.remove('tapped'), 300);
  }
  f(el, e);
});

/* 輸入變更 */
const C = {};
C['tp-set'] = el => { if (!el.value) return; let v = el.value.slice(0, 16); if (v > nowLocal()) v = nowLocal(); V[el.dataset.k] = v; V['_set_' + el.dataset.k] = true; refreshSheetTime(el.dataset.k); };
C['meal-file'] = async el => { const f = el.files && el.files[0]; if (!f) return; try { V.img = await compressImage(f); } catch (e) { toast(e.message); } render(); };
C['meal-note'] = el => { V.note = el.value; };
C['meal-text'] = el => { V.text = el.value; };
C['meal-store'] = el => { V.store = el.value.trim(); };
C['meal-name'] = el => { V.result.name = el.value.trim(); };
C['meal-fav'] = el => { V.addFav = el.checked; };
C['item-name'] = el => { V.result.items[Number(el.dataset.i)].name = el.value.trim() || '品項'; };
C['item-kcal'] = el => {
  const it = V.result.items[Number(el.dataset.i)]; const m = it.mult == null ? 1 : it.mult; const v = Math.max(0, Number(el.value) || 0);
  const old = it.kcal * m;
  if (old > 0) { const ratio = v / old; ['protein', 'carbs', 'fat', 'fiber', 'sodium', 'sugar'].forEach(k => { it[k] = (Number(it[k]) || 0) * ratio; }); }
  it.kcal = m ? v / m : v; render();
};
C['ex-min-custom'] = el => { const v = Math.round(Number(el.value)); if (v > 0) { V.min = v; V.minCustom = true; render(); } };
C['rep-day'] = el => { if (el.value) { V.day = el.value; render(); } };
C['bf-set'] = el => { if (!el.value) return; let v = el.value.slice(0, 16); if (v > nowLocal()) v = nowLocal(); V[el.dataset.k] = v; const t = document.getElementById('bf-h'); if (t) t.textContent = bfText(); };
C['set-num'] = el => { const v = el.value === '' ? '' : Number(el.value); saveSettings({ [el.dataset.k]: v }, true); };
C['set-sel'] = el => { saveSettings({ [el.dataset.k]: Number(el.value) }); };
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (!el) return; const f = C[el.dataset.change]; if (f) f(el, e); });
// 文字輸入即時記住（避免重畫時遺失）
document.addEventListener('input', e => { const el = e.target; if (el.dataset && (el.dataset.change === 'meal-text' || el.dataset.change === 'meal-note')) C[el.dataset.change](el); });

/* 每分鐘更新首頁時間 */
setInterval(() => { if ((route || 'home') === 'home' && S.loaded && !$('#sheet-root').innerHTML && document.activeElement === document.body) render(); }, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (V.busy) V.wentAway = true; flushSettingsNow(); return; }
  if (S.loaded) { flush(); if (!isDemo()) refresh(); }
});
window.addEventListener('online', () => flush());
window.addEventListener('hashchange', flushSettingsNow);

/* ========== 啟動 ========== */
async function refresh() {
  if (outbox.length || flushing || setTimer) { needRefresh = true; return; }
  try {
    const d = await api('load');
    if (outbox.length || setTimer) { needRefresh = true; return; }
    applyData(d);
    const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (!$('#sheet-root').innerHTML && !typing) render();
    ensureDailyNote();
  }
  catch (e) { if (e.code === 'auth') { LS.del('pass'); S.loaded = false; render(); toast('通行碼不對，請重新輸入'); } else if (!S.loaded) { toast(e instanceof OfflineError ? '目前沒有網路，先顯示上次的資料' : e.message); } }
}
function boot() {
  route = location.hash.slice(1);
  if (apiUrl() && (isDemo() || passcode())) {
    const c = LS.get('cache', null);
    if (c) { applyData(c); outbox.forEach(it => applyLocal(it.action, it.payload)); }
    render();
    if (outbox.length) { needRefresh = true; flush(); } else refresh();
  } else render();
}
window.__mochi = { S, xpInfo, calcTargets, dayStats, mealTotals, exKcal, stageOf, buildSummary, fastByDay };
boot();
})();
