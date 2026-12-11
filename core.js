(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MenuCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const TYPES = ['荤菜', '素菜', '汤羹', '主食', '凉菜'];
  const NUTRIENTS = ['calories', 'protein', 'fat', 'carbs', 'fiber', 'sodium'];
  const FACETS = ['tastes', 'methods', 'scenes'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const text = (v, max = 2000) => typeof v === 'string' ? v.trim().slice(0, max) : '';
  const list = (v, max = 40) => Array.isArray(v) ? [...new Set(v.map(x => text(x, 80)).filter(Boolean))].slice(0, max) : [];
  const num = (v, fallback = null, max = 1000000) => v === '' || v === null || v === undefined || typeof v === 'boolean' ? fallback : Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= max ? Number(v) : fallback;
  const people = n => Math.min(50, Math.max(1, Math.round(num(n, 2, 50))));
  const split = str => [...new Set(text(str, 500).split(/[\s,，、;；]+/).filter(Boolean))];
  const round = n => Math.round((n + Number.EPSILON) * 10) / 10;
  function safeLink(url) {
    try { const u = new URL(text(url, 4000)); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
  }
  function safeImage(url) {
    const value = text(url, 450000);
    if (/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(value)) return value;
    if (/^assets\/dishes\/dish-\d+\.(jpg|png)$/.test(value)) return value;
    return safeLink(value);
  }
  function normalizeImageCredit(raw, image) {
    if (!image || !raw || typeof raw !== 'object') return null;
    const source = safeLink(raw.source), licenseUrl = safeLink(raw.licenseUrl), author = text(raw.author, 500), license = text(raw.license, 80);
    if (!source || !licenseUrl || !author || !license) return null;
    return { title: text(raw.title, 500), author, license, licenseUrl, source, changes: text(raw.changes, 500) };
  }
  function shareImage(image, base) {
    if (image.startsWith('data:')) return '';
    if (!image.startsWith('assets/')) return safeImage(image);
    try {
      const u = new URL(base);
      if (!['http:', 'https:'].includes(u.protocol) || ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)) return '';
      return safeLink(new URL(image, u.href).href);
    } catch { return ''; }
  }
  function normalizeDish(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('菜品必须是对象');
    const id = text(String(raw.id || ''), 80);
    if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id) || ['__proto__', 'constructor', 'prototype'].includes(id)) throw new Error('菜品 ID 只能包含安全的字母、数字、短横线和下划线');
    const name = text(raw.name, 80);
    if (!name) throw new Error('菜名不能为空');
    if (!TYPES.includes(raw.category)) throw new Error(`${name}：请选择有效的菜品类型`);
    if (!Array.isArray(raw.ingredients) || !raw.ingredients.length || raw.ingredients.length > 100) throw new Error(`${name}：需要 1 至 100 项食材`);
    const ingredients = raw.ingredients.map(r => {
      if (!r || typeof r !== 'object') throw new Error(`${name}：食材格式不正确`);
      const amount = num(r.amount);
      if (!text(r.name, 80) || !text(r.unit, 20) || (amount === null && r.amount !== null && r.amount !== '' && r.amount !== undefined)) throw new Error(`${name}：食材名称、单位或用量不正确`);
      return { name: text(r.name, 80), amount, unit: text(r.unit, 20), role: ['主料', '辅料', '调味'].includes(r.role) ? r.role : '主料' };
    });
    if (num(raw.servings, null, 50) === null || Number(raw.servings) < 1) throw new Error(`${name}：配方份数应为 1 至 50`);
    for (const key of ['prepMinutes', 'cookMinutes']) if (num(raw[key], null, 10080) === null) throw new Error(`${name}：时间应为 0 至 10080 分钟`);
    const nutrition = {};
    for (const key of NUTRIENTS) {
      const value = raw.nutrition?.[key];
      if (value !== undefined && value !== null && value !== '' && num(value) === null) throw new Error(`${name}：营养值应为非负数或留空`);
      nutrition[key] = num(value);
    }
    if (raw.cost !== null && raw.cost !== '' && raw.cost !== undefined && num(raw.cost) === null) throw new Error(`${name}：成本应为非负数或留空`);
    if (raw.image && !safeImage(raw.image)) throw new Error(`${name}：图片仅支持 HTTP(S) 链接、内置菜图或 PNG/JPEG/WebP 图片`);
    return { id, name, category: raw.category, emoji: text(raw.emoji, 12) || '🍽️', note: text(raw.note),
      image: safeImage(raw.image), imageCredit: normalizeImageCredit(raw.imageCredit, safeImage(raw.image)), servings: people(raw.servings), prepMinutes: Number(raw.prepMinutes), cookMinutes: Number(raw.cookMinutes),
      difficulty: ['简单', '适中', '进阶'].includes(raw.difficulty) ? raw.difficulty : '简单', cost: num(raw.cost), shoppingExcluded: raw.shoppingExcluded === true,
      ingredients, steps: Array.isArray(raw.steps) ? raw.steps.slice(0, 60).map(s => text(s, 2000)).filter(Boolean) : [], tastes: list(raw.tastes), methods: list(raw.methods), scenes: list(raw.scenes),
      tags: list(raw.tags), tools: list(raw.tools), allergens: list(raw.allergens), substitutions: text(raw.substitutions),
      nutrition, nutritionSource: text(raw.nutritionSource, 500), createdAt: num(raw.createdAt, Date.now(), 9e15) };
  }
  function defaultFilters() { return { query: '', categories: [], include: '', exclude: '', ingredientMode: 'any', maxTime: '', difficulty: '', maxCalories: '', minProtein: '', favoritesOnly: false, tastes: [], methods: [], scenes: [], facetMode: 'any', sort: 'default' }; }
  function normalizeFilters(raw = {}) {
    if (!raw || typeof raw !== 'object') raw = {};
    const out = { ...defaultFilters(), query: text(raw.query, 200), include: text(raw.include, 500), exclude: text(raw.exclude, 500),
      categories: list(raw.categories).filter(c => TYPES.includes(c)), ingredientMode: raw.ingredientMode === 'all' ? 'all' : 'any',
      facetMode: raw.facetMode === 'all' ? 'all' : 'any', difficulty: ['简单', '适中', '进阶'].includes(raw.difficulty) ? raw.difficulty : '',
      favoritesOnly: raw.favoritesOnly === true, sort: ['time', 'calories', 'protein', 'recent', 'rating'].includes(raw.sort) ? raw.sort : 'default' };
    for (const k of FACETS) out[k] = list(raw[k]);
    for (const k of ['maxTime', 'maxCalories', 'minProtein']) out[k] = num(raw[k]) ?? '';
    return out;
  }
  const aliases = { '鸡肉': ['鸡肉', '鸡胸肉', '鸡腿肉', '鸡翅'], '菌菇': ['菇', '蘑菇'], '番茄': ['番茄', '西红柿'], '西红柿': ['番茄', '西红柿'], '鸡蛋': ['鸡蛋', '蛋液'], '鱼类': ['鱼', '鱼露'], '甲壳类': ['虾', '蟹'], '坚果': ['坚果', '花生', '核桃', '腰果'], '花生': ['花生', '花生油'] };
  const contains = (haystack, word) => (aliases[word] || [word]).some(w => haystack.toLowerCase().includes(w.toLowerCase()));
  const ingredientText = dish => [...dish.ingredients.map(i => i.name), ...dish.allergens].join(' ');
  function matches(dish, filters, favorites = [], personalNote = '') {
    const f = normalizeFilters(filters);
    const ing = ingredientText(dish);
    if (split(f.exclude).some(t => contains(ing, t))) return false;
    const queryText = [dish.name, dish.note, personalNote, dish.category, ...dish.tags, ...dish.tastes, ...dish.methods, ...dish.scenes, ing].join(' ');
    if (!split(f.query).every(t => contains(queryText, t))) return false;
    if (f.categories.length && !f.categories.includes(dish.category)) return false;
    const include = split(f.include);
    if (include.length && !(f.ingredientMode === 'all' ? include.every(t => contains(ing, t)) : include.some(t => contains(ing, t)))) return false;
    if (f.maxTime !== '' && dish.prepMinutes + dish.cookMinutes > f.maxTime) return false;
    if (f.difficulty && dish.difficulty !== f.difficulty) return false;
    if (f.maxCalories !== '' && (dish.nutrition.calories === null || dish.nutrition.calories > f.maxCalories)) return false;
    if (f.minProtein !== '' && (dish.nutrition.protein === null || dish.nutrition.protein < f.minProtein)) return false;
    if (f.favoritesOnly && !favorites.includes(dish.id)) return false;
    return FACETS.every(k => !f[k].length || (f.facetMode === 'all' ? f[k].every(v => dish[k].includes(v)) : f[k].some(v => dish[k].includes(v))));
  }
  function filterDishes(dishes, f, favorites = [], reviews = {}) {
    f = normalizeFilters(f);
    const result = dishes.filter(d => matches(d, f, favorites, reviews[d.id]?.note || ''));
    const direction = f.sort === 'protein' ? -1 : 1;
    const metric = d => f.sort === 'time' ? d.prepMinutes + d.cookMinutes : f.sort === 'recent' ? -d.createdAt : f.sort === 'rating' ? -(reviews[d.id]?.rating || 0) : d.nutrition[f.sort];
    if (f.sort !== 'default') result.sort((a, b) => { const x = metric(a), y = metric(b); return x == null ? y == null ? 0 : 1 : y == null ? -1 : direction * (x - y); });
    return result;
  }
  function dateKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
  function validDate(value) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const d = new Date(`${value}T12:00:00`); return !Number.isNaN(+d) && dateKey(d) === value; }
  function addDays(value, days) { const d = new Date(`${value}T12:00:00`); d.setDate(d.getDate() + days); return dateKey(d); }
  function monday(value = dateKey()) { const d = new Date(`${value}T12:00:00`); return addDays(value, -((d.getDay() + 6) % 7)); }
  const slotValid = key => /^\d{4}-\d{2}-\d{2}_(breakfast|lunch|dinner)$/.test(key) && validDate(key.slice(0, 10));
  function normalizeCustomCounts(raw = {}) {
    const defaults = { '荤菜': 1, '素菜': 1, '汤羹': 0, '主食': 0, '凉菜': 0 };
    return Object.fromEntries(TYPES.map(type => {
      const value = raw?.[type];
      const n = value == null || typeof value === 'boolean' ? NaN : Number(value);
      return [type, Number.isFinite(n) ? Math.min(12, Math.max(0, Math.floor(n))) : defaults[type]];
    }));
  }
  function normalizeDrawSettings(raw = {}) {
    return { rule: ['free', 'pair', 'trio', 'full', 'custom'].includes(raw.rule) ? raw.rule : 'free', count: Math.min(12, people(raw.count)), customCounts: normalizeCustomCounts(raw.customCounts), avoidRound: raw.avoidRound !== false, avoidDays: [0, 3, 7, 14].includes(Number(raw.avoidDays)) ? Number(raw.avoidDays) : 3 };
  }
  const CATALOG_VERSION = 8;
  const IMAGE_VERSION = 4;
  // scale 表示实际制作多少道原配方，与用餐人数分开存储。
  function normalizePortions(raw, ids) {
    const result = {};
    for (const id of ids) {
      const value = raw?.[id];
      if (!value || typeof value !== 'object') continue;
      const mode = ['auto', 'small', 'large', 'manual'].includes(value.mode) ? value.mode : 'auto';
      const scale = num(value.scale, null, 100);
      // 无效固定用量恢复自动推荐，避免把错误输入当成一整道。
      if ((mode === 'manual' || value.locked === true) && !(scale > 0)) continue;
      result[id] = { mode, scale: scale > 0 ? scale : 1, locked: mode === 'manual' || value.locked === true };
    }
    return result;
  }
  function planPortions(dishes, diners, raw = {}) {
    const p = people(diners), saved = normalizePortions(raw, dishes.map(d => d.id));
    const shared = dishes.filter(d => !['汤羹', '主食'].includes(d.category)).length;
    const counts = Object.fromEntries(['汤羹', '主食'].map(t => [t, dishes.filter(d => d.category === t).length]));
    return Object.fromEntries(dishes.map(d => {
      // 合餐菜共同分配每人约 2 份配方份量；汤与主食分别分摊。
      // 四分之一道为推荐步长，避免人数稍变就产生零碎采购用量。
      const share = counts[d.category] ? 1 / counts[d.category] : Math.min(1, 2 / shared);
      const recommended = Math.min(100, Math.max(.25, Math.round(p * share / d.servings * 4) / 4));
      const prior = saved[d.id] || { mode: 'auto', locked: false };
      const multiplier = prior.mode === 'small' ? .75 : prior.mode === 'large' ? 1.25 : 1;
      const scale = prior.locked ? prior.scale : Math.min(100, Math.max(.25, Math.round(recommended * multiplier * 4) / 4));
      return [d.id, { mode: prior.mode, scale, locked: prior.locked }];
    }));
  }
  function freezePortions(dishes, diners, raw, legacy = false) {
    const portions = planPortions(dishes, diners, raw);
    return Object.fromEntries(dishes.map(d => [d.id, { mode: 'manual', scale: legacy ? people(diners) / d.servings : portions[d.id].scale, locked: true }]));
  }
  function remapPortions(raw, fromIds, toIds) {
    const clean = normalizePortions(raw, fromIds);
    return Object.fromEntries(fromIds.flatMap((id, i) => clean[id] && toIds[i] ? [[toIds[i], { ...clean[id] }]] : []));
  }
  function mealEntries(dishes, diners, raw) {
    const portions = planPortions(dishes, diners, raw);
    return dishes.map(dish => ({ dish, scale: portions[dish.id].scale }));
  }
  function defaultState(seed) { return { version: VERSION, catalogVersion: CATALOG_VERSION, imageVersion: IMAGE_VERSION, dishes: seed.map(normalizeDish), filters: defaultFilters(), favorites: [], reviews: {}, meal: { ids: [], locked: [], people: 2, portions: {} }, week: {}, history: [], savedFilters: [], drawn: [], draw: normalizeDrawSettings(), shoppingChecked: [], weekShoppingChecked: [] }; }
  function applyCatalogUpdates(state, seed) {
    const previousImageVersion = num(state.imageVersion, 0) || 0;
    if (previousImageVersion < IMAGE_VERSION) {
      for (const dish of state.dishes) {
        // 仅补尚未收到的图片批次；替换指定的旧内置配图，保留自定义图片。
        const photo = seed.find(d => d.id === dish.id && d.name === dish.name && d.image && (d.photoRevision || 1) > previousImageVersion);
        if (photo && (!dish.image || photo.photoReplaces?.includes(dish.image))) { dish.image = safeImage(photo.image); dish.imageCredit = normalizeImageCredit(photo.imageCredit, dish.image); }
      }
      state.imageVersion = IMAGE_VERSION;
    }
    let version = num(state.catalogVersion, 1) || 1;
    if (version >= CATALOG_VERSION) return state;
    function addBatch(first, last, nextVersion) {
      const names = new Set(state.dishes.map(d => d.name));
      const additions = seed.filter(d => /^dish-\d+$/.test(d.id) && Number(d.id.slice(5)) >= first && Number(d.id.slice(5)) <= last && !names.has(d.name));
      if (state.dishes.length + additions.length > 500) return false;
      mergeDishes(state, additions);
      state.catalogVersion = version = nextVersion;
      return true;
    }
    if (version < 3) {
      // 仅在第三版更新时清理六道旧菜；后续更新不重复执行旧版删除。
      const removedIds = new Set(['dish-4', 'dish-6', 'dish-7', 'dish-8', 'dish-11', 'dish-12']);
      const removedNames = new Set(['麻辣香锅', '冬阴功汤面', '冬阴功面汤', '菌菇鸡汤', '培根芦笋意面', '轻食鸡胸肉沙拉', '日式照烧饭']);
      const toRemove = state.dishes.filter(d => removedIds.has(d.id) || removedNames.has(d.name));
      for (const dish of toRemove) removeDish(state, dish.id);
      if (toRemove.length) { state.shoppingChecked = []; state.weekShoppingChecked = []; }
      for (const dish of state.dishes) if (dish.name === '大葱炒牛肉') {
        dish.name = '葱爆牛肉';
        dish.tags = [...new Set([...dish.tags, '大葱炒牛肉'])];
      }
      if (version < 2) {
        const rice = seed.find(d => d.id === 'dish-19');
        const existing = rice && state.dishes.find(d => d.name === rice.name);
        if (existing) existing.shoppingExcluded = true;
        else if (rice) {
          if (state.dishes.length >= 500) return state;
          mergeDishes(state, [rice]);
        }
        state.catalogVersion = version = 2;
      }
      if (!addBatch(20, 57, 3)) return state;
    }
    // 第四版只补本批十八道菜；保留同名自定义配方和之前主动删除的菜。
    if (version < 4 && !addBatch(58, 75, 4)) return state;
    if (version < 5 && !addBatch(76, 77, 5)) return state;
    if (version < 6 && !addBatch(78, 86, 6)) return state;
    if (version < 7 && !addBatch(87, 91, 7)) return state;
    if (version < 8 && !addBatch(92, 93, 8)) return state;
    return state;
  }
  function normalizeState(raw) {
    if (!raw || raw.version !== VERSION || !Array.isArray(raw.dishes) || raw.dishes.length > 500) throw new Error('需要版本为 1、含 dishes 数组的菜单备份（最多 500 道菜）');
    const dishes = raw.dishes.map(normalizeDish);
    if (new Set(dishes.map(d => d.id)).size !== dishes.length) throw new Error('菜品 ID 重复，请先修正');
    const ids = new Set(dishes.map(d => d.id));
    const refs = v => list(v, 500).filter(id => ids.has(id));
    const state = defaultState(dishes);
    state.catalogVersion = num(raw.catalogVersion, 1);
    state.imageVersion = num(raw.imageVersion, 0);
    state.filters = normalizeFilters(raw.filters);
    state.favorites = refs(raw.favorites);
    state.meal = { ids: refs(raw.meal?.ids), people: people(raw.meal?.people), locked: refs(raw.meal?.locked).filter(id => raw.meal?.ids?.includes(id)), portions: normalizePortions(raw.meal?.portions, refs(raw.meal?.ids)) };
    if (raw.reviews && typeof raw.reviews === 'object') for (const d of dishes) if (raw.reviews[d.id]) state.reviews[d.id] = { rating: Math.min(5, Math.round(num(raw.reviews[d.id].rating, 0, 5))), note: text(raw.reviews[d.id].note) };
    if (raw.week && typeof raw.week === 'object' && !Array.isArray(raw.week)) for (const [key, value] of Object.entries(raw.week).slice(0, 3000)) if (slotValid(key) && value && typeof value === 'object') state.week[key] = { ids: refs(value.ids), people: people(value.people), portions: normalizePortions(value.portions, refs(value.ids)) };
    if (Array.isArray(raw.history)) state.history = raw.history.slice(0, 1000).filter(h => h && validDate(h.date)).map((h, index) => {
      const snapshot = Array.isArray(h.dishes) ? h.dishes.slice(0, 100).map(normalizeDish) : [];
      return { id: /^[\w-]+$/.test(h.id) ? String(h.id).slice(0, 80) : `record-${index}`, date: h.date, title: text(h.title, 80) || '好好吃的一餐', people: people(h.people), note: text(h.note), dishes: snapshot,
        portions: h.portions ? normalizePortions(h.portions, snapshot.map(d => d.id)) : freezePortions(snapshot, h.people, {}, true) };
    }).filter(h => h.dishes.length);
    if (Array.isArray(raw.savedFilters)) state.savedFilters = raw.savedFilters.slice(0, 30).filter(f => f && text(f.name)).map((f, index) => ({ id: `filter-${index}`, name: text(f.name, 40), filters: normalizeFilters(f.filters) }));
    state.drawn = refs(raw.drawn);
    state.draw = normalizeDrawSettings(raw.draw || {});
    state.shoppingChecked = Array.isArray(raw.shoppingChecked) ? raw.shoppingChecked.slice(0, 2000).map(x => text(x, 150)).filter(Boolean) : [];
    state.weekShoppingChecked = Array.isArray(raw.weekShoppingChecked) ? raw.weekShoppingChecked.slice(0, 2000).map(x => text(x, 170)).filter(Boolean) : [];
    if (!raw.meal?.portions) state.shoppingChecked = [];
    if (Object.values(raw.week || {}).some(slot => slot && !slot.portions)) state.weekShoppingChecked = [];
    return state;
  }
  function aggregate(entries) {
    const totals = Object.fromEntries(NUTRIENTS.map(k => [k, 0]));
    const missing = Object.fromEntries(NUTRIENTS.map(k => [k, 0]));
    let cost = 0, missingCost = 0;
    const items = new Map();
    for (const { dish, people: p = 2, scale } of entries) {
      const explicit = num(scale, null, 100);
      const factor = explicit > 0 ? explicit : people(p) / dish.servings;
      for (const k of NUTRIENTS) { if (dish.nutrition[k] === null) missing[k]++; else totals[k] += dish.nutrition[k] * dish.servings * factor; }
      if (dish.cost === null) missingCost++; else cost += dish.cost * factor;
      if (dish.shoppingExcluded) continue;
      for (const ingredient of dish.ingredients) {
        let { name, amount, unit, role } = ingredient;
        if (unit === 'kg' || unit === '千克' || unit === '公斤') { unit = 'g'; amount = amount === null ? null : amount * 1000; }
        if (unit === '克') unit = 'g';
        if (unit === 'L' || unit === 'l' || unit === '升') { unit = 'ml'; amount = amount === null ? null : amount * 1000; }
        if (unit === '毫升') unit = 'ml';
        const key = `${name}|${unit}`;
        const row = items.get(key) || { key, name, unit, amount: 0, unknown: false, role, dishes: [] };
        if (amount === null) row.unknown = true; else row.amount += amount * factor;
        if (!row.dishes.includes(dish.name)) row.dishes.push(dish.name);
        if (role === '主料') row.role = role;
        items.set(key, row);
      }
    }
    return { nutrition: Object.fromEntries(NUTRIENTS.map(k => [k, round(totals[k])])), missing, cost: round(cost), missingCost,
      shopping: [...items.values()].map(r => ({ ...r, amount: round(r.amount), purchaseAmount: ['个', '只', '颗', '枚', '根', '条', '片', '块', '棵', '头', '袋', '盒', '包', '瓶', '罐', '把', '束', '节'].includes(r.unit) ? Math.ceil(r.amount - 1e-9) : round(r.amount) })).sort((a, b) => ['主料', '辅料', '调味'].indexOf(a.role) - ['主料', '辅料', '调味'].indexOf(b.role)) };
  }
  function shuffle(array, random = Math.random) { const a = [...array]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const RULES = { pair: ['荤菜', '素菜'], trio: ['荤菜', '素菜', '汤羹'], full: ['荤菜', '素菜', '汤羹', '主食'] };
  function drawMeal(state, random = Math.random, today = dateKey()) {
    const pool = filterDishes(state.dishes, state.filters, state.favorites, state.reviews);
    const locked = state.meal.locked.filter(id => state.meal.ids.includes(id)).map(id => state.dishes.find(d => d.id === id)).filter(Boolean);
    if (locked.some(d => !pool.some(p => p.id === d.id))) throw new Error('锁定菜品不符合当前筛选，请调整条件或先解锁。');
    const customCounts = normalizeCustomCounts(state.draw.customCounts);
    const template = state.draw.rule === 'custom' ? TYPES.flatMap(type => Array(customCounts[type]).fill(type)) : RULES[state.draw.rule];
    const count = template ? template.length : state.draw.count;
    if (!Number.isInteger(count) || count < 1 || count > 12) throw new Error('搭配总数需为 1 至 12 道，请调整菜品数量。');
    if (locked.length > count) throw new Error('锁定的菜品超过抽选数量，请增加数量或先解锁。');
    const slots = template ? [...template] : Array(count).fill(null);
    for (const d of locked) { const at = template ? slots.indexOf(d.category) : 0; if (at < 0) throw new Error('锁定菜品与搭配规则冲突，请调整规则或解锁。'); slots.splice(at, 1); }
    const recent = new Set();
    if (state.draw.avoidDays > 0) {
      const cutoff = addDays(today, -state.draw.avoidDays + 1);
      for (const h of state.history) if (h.date >= cutoff && h.date <= today) for (const d of h.dishes) recent.add(d.id);
    }
    const usable = pool.filter(d => !locked.some(x => x.id === d.id) && !recent.has(d.id));
    if (state.draw.rule === 'custom') for (const type of TYPES) {
      const needed = slots.filter(slot => slot === type).length;
      const available = usable.filter(d => d.category === type).length;
      if (available < needed) throw new Error(`当前条件下${type}不足：还需 ${needed} 道，可选 ${available} 道。请调整筛选、避重复设置或搭配数量。`);
    }
    function pick(avoidDrawn) {
      const available = shuffle(usable.filter(d => !avoidDrawn || !state.drawn.includes(d.id)), random);
      const chosen = [...locked];
      for (const cat of slots) { const index = available.findIndex(d => !cat || d.category === cat); if (index < 0) return null; chosen.push(available.splice(index, 1)[0]); }
      return chosen;
    }
    let chosen = pick(state.draw.avoidRound), reset = false;
    if (!chosen && state.draw.avoidRound) { chosen = pick(false); reset = !!chosen; }
    if (!chosen) throw new Error('可选菜品不足以满足搭配。请放宽筛选、缩短近期避重复天数或修改规则。');
    return { ids: chosen.map(d => d.id), reset, drawn: [...new Set([...(reset ? state.drawn.filter(id => !pool.some(d => d.id === id)) : state.drawn), ...chosen.map(d => d.id)])] };
  }
  function removeDish(state, id) {
    state.dishes = state.dishes.filter(d => d.id !== id);
    state.favorites = state.favorites.filter(x => x !== id);
    state.meal.ids = state.meal.ids.filter(x => x !== id);
    state.meal.locked = state.meal.locked.filter(x => x !== id);
    if (state.meal.portions) delete state.meal.portions[id];
    state.drawn = state.drawn.filter(x => x !== id);
    delete state.reviews[id];
    for (const [key, slot] of Object.entries(state.week)) { slot.ids = slot.ids.filter(x => x !== id); if (slot.portions) delete slot.portions[id]; if (!slot.ids.length) delete state.week[key]; }
    return state;
  }
  function encodeShare(payload) { const bytes = new TextEncoder().encode(JSON.stringify(payload)); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decodeShare(value) {
    if (!value || value.length > 80000 || !/^[a-zA-Z0-9_-]+$/.test(value)) throw new Error('分享链接格式不正确或过长');
    try { const raw = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      if (raw.v !== 1 || !Array.isArray(raw.dishes) || !raw.dishes.length || raw.dishes.length > 50) throw new Error();
      const dishes = raw.dishes.map(normalizeDish);
      if (new Set(dishes.map(d => d.id)).size !== dishes.length) throw new Error();
      return { people: people(raw.people), dishes, portions: raw.portions ? normalizePortions(raw.portions, dishes.map(d => d.id)) : freezePortions(dishes, raw.people, {}, true) };
    } catch { throw new Error('分享链接中的菜单无法读取，请重新分享。'); }
  }
  function mergeDishes(state, incoming) {
    const target = [...state.dishes];
    const validated = incoming.map(normalizeDish);
    const used = new Set(target.map(d => d.id));
    const resultIds = [];
    for (const d of validated) {
      const same = target.find(x => x.id === d.id && JSON.stringify(x) === JSON.stringify(d));
      if (same) { resultIds.push(same.id); continue; }
      if (used.has(d.id)) { let suffix = 1; const base = d.id.slice(0, 65); while (used.has(`${base}-copy-${suffix}`)) suffix++; d.id = `${base}-copy-${suffix}`; }
      used.add(d.id); target.push(d); resultIds.push(d.id);
    }
    if (target.length > 500) throw new Error('合并后超过 500 道菜，请先整理菜谱。');
    state.dishes = target;
    return resultIds;
  }
  return { VERSION, TYPES, NUTRIENTS, FACETS, RULES, clone, text, list, num, people, split, round, safeLink, safeImage, normalizeImageCredit, shareImage, normalizeDish, defaultFilters, normalizeFilters, normalizeCustomCounts, normalizeDrawSettings, normalizePortions, planPortions, freezePortions, remapPortions, mealEntries, matches, filterDishes, defaultState, normalizeState, applyCatalogUpdates, aggregate, shuffle, drawMeal, dateKey, validDate, addDays, monday, removeDish, encodeShare, decodeShare, mergeDishes };
});
