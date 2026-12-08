const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const seed = require('../data.js');
const setup = () => C.defaultState(seed);
const filter = (state, f) => C.filterDishes(state.dishes, C.normalizeFilters(f), state.favorites);

test('page scripts close before body content and load in dependency order', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*src="([^"]+)"[^>]*>\s*<\/script>/g)];
  assert.deepEqual(scripts.map(m => m[1]), ['data.js', 'core.js', 'app.js']);
  assert.ok(scripts.every(m => m.index < html.indexOf('</head>')));
});

test('all initial recipes are valid and full backup round-trips', () => {
  const s = setup();
  assert.equal(s.dishes.length, 87);
  s.meal.ids = ['dish-1']; s.meal.locked = ['dish-1']; s.favorites = ['dish-1'];
  s.week['2026-12-04_dinner'] = { ids: ['dish-1'], people: 3, portions: {} };
  assert.deepEqual(C.normalizeState(JSON.parse(JSON.stringify(s))), s);
});
test('search covers names, ingredients, aliases and multiple words', () => {
  const s = setup();
  assert.ok(filter(s, { query: '西红柿 鸡蛋' }).some(d => d.id === 'dish-1'));
  assert.ok(filter(s, { query: '鸡肉' }).some(d => d.id === 'dish-50'));
  assert.equal(filter(s, { query: '不存在的食材' }).length, 0);
});
test('same facet supports OR/AND, dimensions use AND, categories support multiple', () => {
  const s = setup();
  const any = filter(s, { tastes: ['不辣', '酸甜'], facetMode: 'any' });
  const all = filter(s, { tastes: ['不辣', '酸甜'], facetMode: 'all' });
  assert.ok(any.length > all.length); assert.ok(all.some(d => d.id === 'dish-1'));
  assert.ok(all.every(d => d.tastes.includes('不辣') && d.tastes.includes('酸甜')));
  const result = filter(s, { categories: ['素菜', '汤羹'], methods: ['蒸'], maxTime: 30 });
  assert.deepEqual(result.map(d => d.id), ['dish-14']);
});
test('ingredient mode and exclusions work together, exclusions include condiments and allergens', () => {
  const s = setup();
  assert.ok(filter(s, { include: '鸡肉 番茄', ingredientMode: 'any' }).length > filter(s, { include: '鸡肉 番茄', ingredientMode: 'all' }).length);
  assert.ok(!filter(s, { exclude: '花生' }).some(d => d.id === 'dish-18'));
  assert.ok(!filter(s, { exclude: '小麦' }).some(d => d.id === 'dish-3'));
  assert.ok(!filter(s, { include: '鸡蛋', exclude: '鸡蛋' }).length);
});
test('unknown nutrition is excluded by numeric filters and sorted last', () => {
  const s = setup(); s.dishes[0].nutrition.calories = null;
  assert.ok(!filter(s, { maxCalories: 1000 }).some(d => d.id === 'dish-1'));
  for (const sort of ['calories', 'protein']) {
    s.dishes[0].nutrition.protein = null;
    assert.equal(C.filterDishes(s.dishes, { ...C.defaultFilters(), sort }).at(-1).id, 'dish-1');
  }
});
test('favorites and zero-valued nutrient conditions are respected', () => {
  const s = setup(); s.favorites = ['dish-2'];
  assert.deepEqual(filter(s, { favoritesOnly: true }).map(d => d.id), ['dish-2']);
  assert.equal(filter(s, { maxCalories: 0 }).length, 0);
  assert.equal(C.normalizeDish({ ...seed[0], nutrition: { calories: 0 } }).nutrition.calories, 0);
});
test('keyword search includes private notes without adding them to shared recipes', () => {
  const s = setup(); s.reviews['dish-1'] = { rating: 5, note: '妈妈喜欢的配方' };
  assert.deepEqual(C.filterDishes(s.dishes, { query: '妈妈喜欢' }, [], s.reviews).map(d => d.id), ['dish-1']);
  assert.ok(!JSON.stringify(C.decodeShare(C.encodeShare({ v: 1, people: 2, dishes: [s.dishes[0]] }))).includes('妈妈喜欢'));
});
test('shopping scales servings, merges equal ingredients and converts kg/L', () => {
  const a = C.normalizeDish({ ...seed[0], ingredients: [{ name: '番茄', amount: .5, unit: 'kg', role: '主料' }, { name: '水', amount: 1, unit: 'L', role: '辅料' }] });
  const b = C.normalizeDish({ ...seed[1], ingredients: [{ name: '番茄', amount: 100, unit: 'g', role: '主料' }, { name: '水', amount: 100, unit: 'ml', role: '辅料' }] });
  const total = C.aggregate([{ dish: a, people: 4 }, { dish: b, people: 2 }]);
  assert.equal(total.shopping.find(r => r.name === '番茄').amount, 1100);
  assert.equal(total.shopping.find(r => r.name === '水').amount, 2100);
  assert.equal(total.nutrition.calories, a.nutrition.calories * 4 + b.nutrition.calories * 2);
});
test('unknown amounts, costs and nutrient totals stay explicitly unknown', () => {
  const a = C.normalizeDish({ ...seed[0], cost: null, ingredients: [{ name: '盐', amount: null, unit: 'g', role: '调味' }], nutrition: { calories: null } });
  const total = C.aggregate([{ dish: a, people: 3 }, { dish: C.normalizeDish(seed[1]), people: 3 }]);
  assert.equal(total.missing.calories, 1); assert.equal(total.missingCost, 1);
  assert.equal(total.shopping.find(r => r.name === '盐').unknown, true);
});
test('rules generate exact balanced unique categories and preserve locks', () => {
  for (const rule of ['pair', 'trio', 'full']) {
    const s = setup(); s.draw.rule = rule; s.meal.ids = ['dish-1']; s.meal.locked = ['dish-1'];
    const result = C.drawMeal(s, () => .5, '2026-12-04');
    assert.ok(result.ids.includes('dish-1')); assert.equal(new Set(result.ids).size, C.RULES[rule].length);
    assert.deepEqual(result.ids.map(id => s.dishes.find(d => d.id === id).category).sort(), [...C.RULES[rule]].sort());
  }
});
test('locked dish violating excludes or rule fails without changing current meal', () => {
  const s = setup(); s.meal.ids = ['dish-18']; s.meal.locked = ['dish-18']; s.filters.exclude = '花生';
  assert.throws(() => C.drawMeal(s), /锁定/); assert.deepEqual(s.meal.ids, ['dish-18']);
  s.filters.exclude = ''; s.draw.rule = 'pair'; assert.throws(() => C.drawMeal(s), /冲突/);
});
test('recent meal avoidance uses selected date window and does not silently relax', () => {
  const s = setup(); s.filters.categories = ['素菜']; s.draw.count = 1;
  const vegetables = s.dishes.filter(d => d.category === '素菜');
  s.history = [{ date: '2026-12-04', dishes: vegetables }];
  assert.throws(() => C.drawMeal(s, Math.random, '2026-12-04'), /不足/);
  s.draw.avoidDays = 0;
  assert.equal(C.drawMeal(s, () => 0, '2026-12-04').ids.length, 1);
});
test('round exhaustion resets only eligible draw history', () => {
  const s = setup(); s.filters.categories = ['素菜']; s.drawn = s.dishes.map(d => d.id);
  const result = C.drawMeal(s, () => .5);
  assert.equal(result.reset, true); assert.equal(result.ids.length, 2);
  assert.ok(result.drawn.includes('dish-1'));
});
test('insufficient count or locked count fails instead of returning partial menus', () => {
  const s = setup(); s.filters.query = '番茄炒蛋'; s.draw.count = 2;
  assert.throws(() => C.drawMeal(s), /不足/);
  s.filters.query = ''; s.draw.count = 1; s.meal.ids = s.meal.locked = ['dish-1', 'dish-2']; assert.throws(() => C.drawMeal(s), /超过/);
});
test('share encodes Chinese and custom recipes and validates untrusted data', () => {
  const dishes = [C.normalizeDish({ ...seed[0], name: '我的番茄炒蛋 🍅' })];
  const decoded = C.decodeShare(C.encodeShare({ v: 1, people: 4, dishes }));
  assert.equal(decoded.people, 4); assert.equal(decoded.dishes[0].name, dishes[0].name);
  assert.throws(() => C.decodeShare('bad!'));
  assert.throws(() => C.decodeShare(C.encodeShare({ v: 1, dishes: [] })));
});
test('dish merging renames conflicts, skips identical dishes and is atomic on failure', () => {
  const s = setup(), before = JSON.stringify(s);
  const ids = C.mergeDishes(s, [seed[0]]); assert.deepEqual(ids, ['dish-1']); assert.equal(JSON.stringify(s), before);
  const newIds = C.mergeDishes(s, [{ ...seed[0], name: '不同配方' }]); assert.equal(newIds[0], 'dish-1-copy-1'); assert.equal(s.dishes.length, seed.length + 1);
  const snapshot = JSON.stringify(s);
  assert.throws(() => C.mergeDishes(s, [{ ...seed[1], name: '有效新菜' }, { name: '无效菜' }]));
  assert.equal(JSON.stringify(s), snapshot);
});
test('invalid imports reject duplicate ids, negative nutrients, script images and unsafe ids', () => {
  const s = setup(); assert.throws(() => C.normalizeState({ ...s, dishes: [seed[0], seed[0]] }), /重复/);
  assert.throws(() => C.normalizeDish({ ...seed[0], nutrition: { calories: -1 } }), /营养/);
  assert.throws(() => C.normalizeDish({ ...seed[0], image: 'javascript:alert(1)' }), /图片/);
  assert.throws(() => C.normalizeDish({ ...seed[0], id: '__proto__' }), /ID/);
  assert.equal(C.safeImage('data:image/svg+xml;base64,PHN2Zz4='), '');
});
test('deleting dishes cleans references while leaving history snapshots intact', () => {
  const s = setup(); s.favorites = s.meal.ids = s.meal.locked = s.drawn = ['dish-1'];
  s.week['2026-12-04_dinner'] = { ids: ['dish-1'], people: 2 };
  s.history = [{ date: '2026-12-03', dishes: [C.clone(s.dishes[0])] }];
  C.removeDish(s, 'dish-1'); assert.equal(s.meal.ids.length, 0); assert.equal(s.favorites.length, 0); assert.equal(Object.keys(s.week).length, 0); assert.equal(s.history[0].dishes[0].id, 'dish-1');
});
test('calendar handles week/year boundaries and rejects impossible dates', () => {
  assert.equal(C.monday('2027-01-01'), '2026-12-28');
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.validDate('2026-02-30'), false); assert.equal(C.validDate('2028-02-29'), true);
});
test('long steps and shopping check keys survive backup restore', () => {
  const s = setup(); const long = '这是完整的长步骤。'.repeat(25); s.dishes[0].steps = [long]; s.shoppingChecked = ['一种很长的食材名称'.repeat(7) + '|g'];
  const restored = C.normalizeState(s); assert.equal(restored.dishes[0].steps[0], long); assert.deepEqual(restored.shoppingChecked, s.shoppingChecked);
});

test('rice is a standalone staple, contributes nutrition and never enters shopping totals', () => {
  const s = setup(), rice = s.dishes.find(d => d.name === '米饭');
  assert.equal(rice.category, '主食'); assert.equal(rice.shoppingExcluded, true);
  assert.ok(filter(s, { query: '米饭', categories: ['主食'] }).some(d => d.id === rice.id));
  assert.deepEqual(C.aggregate([{ dish: rice, people: 4 }]).shopping, []);
  const base = C.aggregate([{ dish: s.dishes[0], people: 4 }]);
  const combined = C.aggregate([{ dish: s.dishes[0], people: 4 }, { dish: rice, people: 4 }]);
  assert.deepEqual(combined.shopping, base.shopping);
  assert.equal(combined.nutrition.calories, base.nutrition.calories + rice.nutrition.calories * 4);
  const weekly = C.aggregate([{ dish: rice, people: 2 }, { dish: rice, people: 3 }]);
  assert.deepEqual(weekly.shopping, []); assert.equal(weekly.nutrition.calories, rice.nutrition.calories * 5);
});
test('rice exclusion survives editing normalization, backup and shared meal links', () => {
  const s = setup(), rice = s.dishes.find(d => d.name === '米饭');
  assert.equal(C.normalizeDish({ ...rice, note: '我的备注' }).shoppingExcluded, true);
  assert.equal(C.normalizeState(JSON.parse(JSON.stringify(s))).dishes.find(d => d.id === rice.id).shoppingExcluded, true);
  assert.equal(C.decodeShare(C.encodeShare({ v: 1, people: 2, dishes: [rice] })).dishes[0].shoppingExcluded, true);
  assert.equal(C.normalizeDish({ ...seed[0], shoppingExcluded: 'false' }).shoppingExcluded, false);
});
test('catalog update adds rice once without losing local edits, selections or deleted recipes', () => {
  const legacy = setup(); delete legacy.catalogVersion;
  legacy.dishes = legacy.dishes.filter(d => !['dish-2', 'dish-19'].includes(d.id));
  legacy.dishes[0].note = '保留我的配方'; legacy.favorites = ['dish-1']; legacy.meal.ids = ['dish-1'];
  const s = C.normalizeState(JSON.parse(JSON.stringify(legacy)));
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.dishes.filter(d => d.name === '米饭').length, 1);
  assert.equal(s.dishes[0].note, '保留我的配方'); assert.deepEqual(s.favorites, ['dish-1']); assert.deepEqual(s.meal.ids, ['dish-1']);
  assert.ok(!s.dishes.some(d => d.id === 'dish-2'));
  C.removeDish(s, 'dish-19'); C.applyCatalogUpdates(s, seed);
  assert.ok(!s.dishes.some(d => d.id === 'dish-19'));
});
test('catalog update preserves an existing custom rice recipe and handles a full catalog safely', () => {
  const s = setup(); s.catalogVersion = 1;
  const rice = s.dishes.find(d => d.name === '米饭'); rice.note = '我的蒸饭做法'; rice.shoppingExcluded = false;
  C.applyCatalogUpdates(s, seed); assert.equal(s.dishes.length, seed.length); assert.equal(rice.note, '我的蒸饭做法'); assert.equal(rice.shoppingExcluded, true);
  const full = setup(); full.catalogVersion = 1; full.dishes = Array.from({ length: 500 }, (_, n) => C.normalizeDish({ ...seed[0], id: 'custom-' + n }));
  C.applyCatalogUpdates(full, seed); assert.equal(full.dishes.length, 500); assert.equal(full.catalogVersion, 1);
});
