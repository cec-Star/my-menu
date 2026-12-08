const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const seed = require('../data.js');
const requested = '雪菜黄鱼、烧带鱼、清蒸鲳鱼、葱油蛏子、葱油梭子蟹、雪菜炒毛豆、油焖笋、葱油芋艿、萝卜丝鲫鱼汤、萝卜烧肉、番茄牛腩、红烧肉、虾仁炒西兰花、蒜蓉油麦菜、醋溜白菜、玉米排骨汤、辣子鸡、青菜汤、蒜蓉粉丝虾、红烧大虾、番茄蛋花汤、炒山药、凉拌菠菜、炒藕片、糖醋排骨、香肠炒荷兰豆、蛋炒饭、衢州炒粉、徐福烩饭、清炒空心菜、香菇滑鸡、辣椒炒肉、牛肉炒芹菜、韭菜炒蛋、丝瓜蛋花汤、葱爆牛肉、凉拌菜、香菇炒青菜'.split('、');
requested.push(...'鱼香肉丝、木耳炒腐竹、拍黄瓜、麻婆豆腐、干锅花菜、手撕包菜、擂椒皮蛋、皮蛋拌豆腐、凉拌香干、家常豆腐、韩式辣酱海鲜汤、鸡蛋烧豆腐、青椒土豆片炒肉、红烧凤爪、爆炒猪肝、猪肝菠菜汤、肉汁萝卜、清炖牛肋条'.split('、'));
requested.push('蒜苔炒鱿鱼', '蒜苔炒肉');
requested.push(...'凉拌藕丝、海带排骨汤、豆芽汤、芦笋炒虾仁、柠檬凤爪、肉末蒸蛋、红烧鲫鱼、秋葵炒蛋、白灼秋葵'.split('、'));
requested.push(...'杏鲍菇炒肉丝、炒花蛤、菠菜豆腐汤、香煎带鱼、豆角炒肉'.split('、'));
requested.push('梅干菜鸡爪', '炒嫩南瓜丝');
const removed = new Map([['dish-4', '麻辣香锅'], ['dish-6', '冬阴功汤面'], ['dish-7', '菌菇鸡汤'], ['dish-8', '培根芦笋意面'], ['dish-11', '轻食鸡胸肉沙拉'], ['dish-12', '日式照烧饭']]);
function oldState(version = 2) {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 19));
  s.catalogVersion = version;
  for (const [id, name] of removed) s.dishes.push(C.normalizeDish({ ...seed[0], id, name }));
  return s;
}

test('catalog contains every requested dish once, uses final name and excludes the six removed dishes', () => {
  const s = C.defaultState(seed);
  assert.equal(s.dishes.length, 87); assert.equal(new Set(s.dishes.map(d => d.id)).size, 87);
  for (const name of requested) assert.equal(s.dishes.filter(d => d.name === name).length, 1, name);
  for (const [id, name] of removed) assert.ok(!s.dishes.some(d => d.id === id || d.name === name), name);
  assert.ok(!s.dishes.some(d => d.name === '大葱炒牛肉'));
  assert.equal(C.filterDishes(s.dishes, { query: '大葱炒牛肉' })[0].name, '葱爆牛肉');
});
test('new dishes have usable recipe details and their main ingredients participate in search and shopping', () => {
  const s = C.defaultState(seed);
  for (const name of requested) {
    const dish = s.dishes.find(d => d.name === name);
    const main = dish.ingredients.find(i => i.role === '主料');
    assert.ok(main && main.amount > 0, name); assert.ok(dish.steps.length >= 3, name);
    assert.ok(dish.tools.length && dish.nutritionSource && dish.nutrition.calories > 0, name);
    assert.ok(C.filterDishes(s.dishes, { include: main.name }).some(d => d.id === dish.id), name);
    assert.ok(C.aggregate([{ dish, people: 2 }]).shopping.some(r => r.name === main.name), name);
  }
  const rice = s.dishes.find(d => d.name === '米饭');
  assert.deepEqual(C.aggregate([{ dish: rice, people: 2 }]).shopping, []);
});
test('upgrading an old catalog adds the batch, cleans deleted references and keeps history snapshots', () => {
  const s = oldState();
  s.meal = { ids: ['dish-1', ...removed.keys()], locked: ['dish-4'], people: 3 };
  s.favorites = ['dish-2', ...removed.keys()]; s.drawn = ['dish-4', 'dish-1'];
  s.reviews['dish-1'] = { rating: 5, note: '保留我的评分' }; s.reviews['dish-4'] = { rating: 4, note: '旧菜备注' };
  s.week['2026-12-04_dinner'] = { ids: ['dish-1', 'dish-6'], people: 3 };
  s.week['2026-12-05_lunch'] = { ids: ['dish-7'], people: 2 };
  s.history = [{ id: 'history-old', date: '2026-12-03', title: '以前的一餐', people: 2, note: '', dishes: [C.clone(s.dishes.find(d => d.id === 'dish-4'))] }];
  s.shoppingChecked = ['旧食材|g']; s.weekShoppingChecked = ['2026-11-30|旧食材|g'];
  s.dishes[0].note = '保留我的番茄炒蛋配方';
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, 87);
  assert.deepEqual(s.meal.ids, ['dish-1']); assert.deepEqual(s.meal.locked, []); assert.equal(s.meal.people, 3);
  assert.deepEqual(s.favorites, ['dish-2']); assert.deepEqual(s.drawn, ['dish-1']);
  assert.deepEqual(s.week['2026-12-04_dinner'], { ids: ['dish-1'], people: 3 });
  assert.equal(s.week['2026-12-05_lunch'], undefined); assert.equal(s.reviews['dish-4'], undefined);
  assert.equal(s.history[0].dishes[0].name, '麻辣香锅'); assert.equal(s.reviews['dish-1'].rating, 5);
  assert.equal(s.dishes[0].note, '保留我的番茄炒蛋配方');
  assert.deepEqual(s.shoppingChecked, []); assert.deepEqual(s.weekShoppingChecked, []);
  const restored = C.normalizeState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored.meal.portions, {});
  assert.equal(restored.history[0].portions['dish-4'].scale, 1);
  assert.deepEqual(C.normalizeState(JSON.parse(JSON.stringify(restored))), restored);
});
test('catalog update keeps custom same-name recipes, renames beef and avoids restoring user deletions', () => {
  const s = oldState(); C.removeDish(s, 'dish-2');
  s.dishes.push(C.normalizeDish({ ...seed[0], id: 'my-beef', name: '大葱炒牛肉', note: '我的牛肉配方' }));
  s.dishes.push(C.normalizeDish({ ...seed[1], id: 'my-greens', name: '香菇炒青菜', note: '我的青菜配方' }));
  s.meal.ids = ['my-beef']; s.favorites = ['my-greens'];
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.dishes.find(d => d.id === 'my-beef').name, '葱爆牛肉');
  assert.equal(s.dishes.find(d => d.id === 'my-beef').note, '我的牛肉配方');
  assert.equal(s.dishes.filter(d => d.name === '葱爆牛肉').length, 1);
  assert.equal(s.dishes.find(d => d.id === 'my-greens').note, '我的青菜配方');
  assert.equal(s.dishes.filter(d => d.name === '香菇炒青菜').length, 1);
  assert.deepEqual(s.meal.ids, ['my-beef']); assert.deepEqual(s.favorites, ['my-greens']);
  assert.ok(!s.dishes.some(d => d.id === 'dish-2'));
  const id = s.dishes.find(d => d.name === '雪菜黄鱼').id;
  C.removeDish(s, id); C.applyCatalogUpdates(s, seed);
  assert.ok(!s.dishes.some(d => d.name === '雪菜黄鱼'));
});
test('oldest catalogs apply rice and family recipe updates in one pass', () => {
  const s = oldState(1); C.removeDish(s, 'dish-19');
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, 87);
  assert.equal(s.dishes.find(d => d.name === '米饭').shoppingExcluded, true);
  const snapshot = JSON.stringify(s); C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
});
test('full catalogs perform requested removals and defer the whole new batch without losing custom data', () => {
  const s = oldState();
  while (s.dishes.length < 500) s.dishes.push(C.normalizeDish({ ...seed[0], id: 'custom-' + s.dishes.length, name: '自定义菜品' + s.dishes.length }));
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 2); assert.equal(s.dishes.length, 494);
  assert.ok(s.dishes.some(d => d.id === 'custom-499'));
  assert.ok(!s.dishes.some(d => removed.has(d.id)));
  assert.ok(!s.dishes.some(d => d.name === '雪菜黄鱼'));
  while (s.dishes.length > 460) s.dishes.pop();
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 3); assert.equal(s.dishes.length, 498);
  while (s.dishes.length > 480) s.dishes.pop();
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 5); assert.equal(s.dishes.length, 500);
  while (s.dishes.length > 491) s.dishes.pop();
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 6); assert.equal(s.dishes.length, 500);
  while (s.dishes.length > 495) s.dishes.pop();
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 7); assert.equal(s.dishes.length, 500);
});

test('fourth catalog update preserves prior deletions, custom recipes and current meal settings', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 57));
  s.catalogVersion = 3;
  C.removeDish(s, 'dish-20');
  const custom = C.normalizeDish({ ...seed[0], id: 'my-fish-flavor', name: '鱼香肉丝', note: '保留我的鱼香肉丝配方' });
  const restored = C.normalizeDish({ ...seed[0], id: 'my-restored-wok', name: '麻辣香锅' });
  s.dishes.push(custom, restored);
  s.meal = { ids: ['dish-19', custom.id], locked: [custom.id], people: 4 };
  s.favorites = [custom.id]; s.reviews[custom.id] = { rating: 5, note: '少放糖' };
  s.week['2026-12-04_dinner'] = { ids: [custom.id], people: 4 };
  s.shoppingChecked = ['猪肉|g'];
  const before = C.clone({ meal: s.meal, favorites: s.favorites, reviews: s.reviews, week: s.week, shoppingChecked: s.shoppingChecked });
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8);
  assert.ok(!s.dishes.some(d => d.id === 'dish-20'));
  assert.ok(s.dishes.some(d => d.id === restored.id));
  assert.equal(s.dishes.filter(d => d.name === '鱼香肉丝').length, 1);
  assert.equal(s.dishes.find(d => d.id === custom.id).note, custom.note);
  for (const key of Object.keys(before)) assert.deepEqual(s[key], before[key]);
  assert.ok(s.dishes.some(d => d.name === '清炖牛肋条'));
  const added = s.dishes.find(d => d.name === '拍黄瓜');
  C.removeDish(s, added.id); C.applyCatalogUpdates(s, seed);
  assert.ok(!s.dishes.some(d => d.name === '拍黄瓜'));
});

test('fourth catalog update resolves incoming id collisions without replacing a user dish', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 57));
  s.catalogVersion = 3;
  s.dishes.push(C.normalizeDish({ ...seed[0], id: 'dish-58', name: '我的自定义菜' }));
  s.meal.ids = ['dish-58'];
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.dishes.find(d => d.id === 'dish-58').name, '我的自定义菜');
  assert.equal(s.dishes.find(d => d.name === '鱼香肉丝').id, 'dish-58-copy-1');
  assert.deepEqual(s.meal.ids, ['dish-58']);
  assert.equal(new Set(s.dishes.map(d => d.id)).size, s.dishes.length);
});

test('new recipe variants remain consistent with category, ingredient and allergen filters', () => {
  const s = C.defaultState(seed);
  const vegetarian = C.filterDishes(s.dishes, { categories: ['素菜'] }).map(d => d.name);
  assert.ok(vegetarian.includes('木耳炒腐竹') && vegetarian.includes('家常豆腐'));
  assert.ok(!vegetarian.includes('肉汁萝卜') && !vegetarian.includes('麻婆豆腐'));
  assert.deepEqual(C.filterDishes(s.dishes, { include: '猪肝' }).map(d => d.name), ['爆炒猪肝', '猪肝菠菜汤']);
  assert.ok(!C.filterDishes(s.dishes, { exclude: '贝类' }).some(d => d.name === '韩式辣酱海鲜汤'));
  assert.ok(!C.filterDishes(s.dishes, { exclude: '大豆' }).some(d => d.name === '木耳炒腐竹'));
  const newDishes = s.dishes.filter(d => Number(d.id.slice(5)) >= 58);
  const total = C.aggregate(newDishes.map(dish => ({ dish, people: 4 })));
  assert.ok(total.shopping.some(r => r.name === '嫩豆腐' && r.amount > 400));
  assert.ok(total.nutrition.calories > 0);
});

test('fifth catalog update adds the two garlic-scape dishes without replacing personal recipes or restoring deletions', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 75));
  s.catalogVersion = 4;
  C.removeDish(s, 'dish-19'); C.removeDish(s, 'dish-58');
  const custom = C.normalizeDish({ ...seed[0], id: 'my-scape-pork', name: '蒜苔炒肉', note: '我的肉片版本' });
  s.dishes.push(custom); s.meal = { ids: [custom.id], locked: [custom.id], people: 3 }; s.favorites = [custom.id];
  s.reviews[custom.id] = { rating: 5, note: '少盐' };
  s.week['2026-12-04_dinner'] = { ids: [custom.id], people: 3 };
  const before = C.clone({ meal: s.meal, favorites: s.favorites, reviews: s.reviews, week: s.week });
  const count = s.dishes.length;
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, count + 17);
  assert.equal(s.dishes.filter(d => d.name === '蒜苔炒肉').length, 1);
  assert.equal(s.dishes.find(d => d.id === custom.id).note, custom.note);
  assert.ok(!s.dishes.some(d => ['dish-19', 'dish-58'].includes(d.id)));
  assert.ok(s.dishes.some(d => d.name === '蒜苔炒鱿鱼'));
  for (const key of Object.keys(before)) assert.deepEqual(s[key], before[key]);
  const snapshot = JSON.stringify(s); C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
});

test('garlic-scape dishes support ingredient exclusion and merge scaled quantities in shopping totals', () => {
  const s = C.defaultState(seed);
  const selected = C.filterDishes(s.dishes, { include: '蒜苔', categories: ['荤菜'] });
  assert.deepEqual(selected.map(d => d.name), ['蒜苔炒鱿鱼', '蒜苔炒肉']);
  assert.deepEqual(C.filterDishes(s.dishes, { include: '蒜苔', exclude: '鱿鱼' }).map(d => d.name), ['蒜苔炒肉']);
  assert.ok(!C.filterDishes(s.dishes, { exclude: '软体动物' }).some(d => d.name === '蒜苔炒鱿鱼'));
  const total = C.aggregate(selected.map(dish => ({ dish, people: 3 })));
  assert.equal(total.shopping.find(r => r.name === '蒜苔').amount, 750);
  assert.equal(total.shopping.find(r => r.name === '鲜鱿鱼').amount, 525);
  assert.equal(total.shopping.find(r => r.name === '猪肉').amount, 375);
  assert.equal(total.nutrition.calories, selected.reduce((sum, d) => sum + d.nutrition.calories * 3, 0));
});

test('sixth catalog update adds only the new batch and retains personal recipes and old deletions', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 77));
  s.catalogVersion = 5;
  C.removeDish(s, 'dish-76'); C.removeDish(s, 'dish-71');
  const custom = C.normalizeDish({ ...seed[0], id: 'my-lotus-salad', name: '凉拌藕丝', note: '我的清淡版本' });
  s.dishes.push(custom);
  s.meal = { ids: ['dish-19', custom.id], locked: [custom.id], people: 3 };
  s.favorites = [custom.id]; s.reviews[custom.id] = { rating: 5, note: '不放糖' };
  s.week['2026-12-04_dinner'] = { ids: [custom.id], people: 3 };
  const before = C.clone({ meal: s.meal, favorites: s.favorites, reviews: s.reviews, week: s.week });
  const count = s.dishes.length;
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, count + 15);
  assert.equal(s.dishes.filter(d => d.name === '凉拌藕丝').length, 1);
  assert.equal(s.dishes.find(d => d.id === custom.id).note, custom.note);
  assert.ok(!s.dishes.some(d => ['dish-76', 'dish-71'].includes(d.id)));
  assert.ok(s.dishes.some(d => d.name === '白灼秋葵'));
  for (const key of Object.keys(before)) assert.deepEqual(s[key], before[key]);
  const snapshot = JSON.stringify(s); C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
  const added = s.dishes.find(d => d.name === '红烧鲫鱼');
  C.removeDish(s, added.id); C.applyCatalogUpdates(s, seed);
  assert.ok(!s.dishes.some(d => d.name === '红烧鲫鱼'));
});

test('okra dishes combine ingredient quantities while egg exclusion and soup filtering still work', () => {
  const s = C.defaultState(seed);
  const selected = C.filterDishes(s.dishes, { include: '秋葵' });
  assert.deepEqual(selected.map(d => d.name), ['秋葵炒蛋', '白灼秋葵']);
  assert.deepEqual(C.filterDishes(s.dishes, { include: '秋葵', exclude: '鸡蛋' }).map(d => d.name), ['白灼秋葵']);
  const total = C.aggregate(selected.map(dish => ({ dish, people: 3 })));
  assert.equal(total.shopping.find(r => r.name === '秋葵').amount, 900);
  assert.equal(total.shopping.find(r => r.name === '鸡蛋').amount, 4.5);
  assert.ok(C.filterDishes(s.dishes, { categories: ['汤羹'], include: '排骨' }).some(d => d.name === '海带排骨汤'));
  assert.deepEqual(C.filterDishes(s.dishes, { categories: ['汤羹'], include: '黄豆芽' }).map(d => d.name), ['豆芽汤']);
  assert.ok(!C.filterDishes(s.dishes, { exclude: '大豆' }).some(d => d.name === '豆芽汤'));
});

test('seventh catalog update preserves custom recipes and prior deletions while adding this batch once', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 86));
  s.catalogVersion = 6;
  C.removeDish(s, 'dish-19'); C.removeDish(s, 'dish-81');
  const custom = C.normalizeDish({ ...seed[0], id: 'my-clams', name: '炒花蛤', note: '保留我的不辣做法' });
  s.dishes.push(custom); s.meal = { ids: [custom.id], locked: [custom.id], people: 4 }; s.favorites = [custom.id];
  s.reviews[custom.id] = { rating: 5, note: '多放姜' };
  s.week['2026-12-04_dinner'] = { ids: [custom.id], people: 4 };
  const before = C.clone({ meal: s.meal, favorites: s.favorites, reviews: s.reviews, week: s.week });
  const count = s.dishes.length;
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, count + 6);
  assert.equal(s.dishes.filter(d => d.name === '炒花蛤').length, 1);
  assert.equal(s.dishes.find(d => d.id === custom.id).note, custom.note);
  assert.ok(!s.dishes.some(d => ['dish-19', 'dish-81'].includes(d.id)));
  for (const key of Object.keys(before)) assert.deepEqual(s[key], before[key]);
  const snapshot = JSON.stringify(s); C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
  const added = s.dishes.find(d => d.name === '豆角炒肉');
  C.removeDish(s, added.id); C.applyCatalogUpdates(s, seed);
  assert.ok(!s.dishes.some(d => d.name === '豆角炒肉'));
});

test('new dishes support ingredient and allergen filters and share the same shopping totals', () => {
  const s = C.defaultState(seed);
  const fish = C.filterDishes(s.dishes, { include: '带鱼' });
  assert.deepEqual(fish.map(d => d.name), ['烧带鱼', '香煎带鱼']);
  assert.deepEqual(C.filterDishes(s.dishes, { include: '带鱼', exclude: '大豆' }).map(d => d.name), ['香煎带鱼']);
  assert.equal(C.aggregate(fish.map(dish => ({ dish, people: 3 }))).shopping.find(r => r.name === '带鱼').amount, 1500);
  assert.deepEqual(C.filterDishes(s.dishes, { include: '豆角' }).map(d => d.name), ['豆角炒肉']);
  assert.ok(!C.filterDishes(s.dishes, { exclude: '贝类' }).some(d => d.name === '炒花蛤'));
  assert.ok(C.filterDishes(s.dishes, { categories: ['汤羹'], include: '菠菜' }).some(d => d.name === '菠菜豆腐汤'));
  assert.ok(C.filterDishes(s.dishes, { include: '杏鲍菇' }).some(d => d.name === '杏鲍菇炒肉丝'));
});

test('eighth update preserves custom recipes, portion settings and earlier deletions', () => {
  const s = C.defaultState(seed.filter(d => Number(d.id.slice(5)) <= 91));
  s.catalogVersion = 7; C.removeDish(s, 'dish-19'); C.removeDish(s, 'dish-90');
  const custom = C.normalizeDish({ ...seed[0], id: 'my-feet', name: '梅干菜鸡爪', note: '我的少盐做法' });
  s.dishes.push(custom);
  s.meal = { ids: [custom.id], people: 3, locked: [custom.id], portions: { [custom.id]: { mode: 'manual', scale: .5, locked: true } } };
  s.week['2026-12-08_dinner'] = C.clone(s.meal); s.favorites = [custom.id];
  s.reviews[custom.id] = { rating: 5, note: '少放酱油' };
  const before = C.clone({ meal: s.meal, week: s.week, favorites: s.favorites, reviews: s.reviews });
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8);
  assert.equal(s.dishes.filter(d => d.name === '梅干菜鸡爪').length, 1);
  assert.equal(s.dishes.find(d => d.name === '梅干菜鸡爪').note, custom.note);
  assert.ok(s.dishes.some(d => d.name === '炒嫩南瓜丝'));
  assert.ok(!s.dishes.some(d => ['dish-19', 'dish-90'].includes(d.id)));
  for (const key of Object.keys(before)) assert.deepEqual(s[key], before[key]);
  const snapshot = JSON.stringify(s); C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
  C.removeDish(s, 'dish-93'); C.applyCatalogUpdates(s, seed); assert.ok(!s.dishes.some(d => d.name === '炒嫩南瓜丝'));
});
test('eighth update defers at capacity and handles new ID conflicts without overwriting recipes', () => {
  const s = C.defaultState(Array.from({ length: 499 }, (_, n) => ({ ...seed[0], id: 'custom-' + n })));
  s.catalogVersion = 7; const snapshot = JSON.stringify(s);
  C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
  s.dishes.pop(); s.dishes[0].id = 'dish-92';
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.catalogVersion, 8); assert.equal(s.dishes.length, 500);
  assert.equal(s.dishes.find(d => d.id === 'dish-92').name, seed[0].name);
  assert.equal(s.dishes.find(d => d.name === '梅干菜鸡爪').id, 'dish-92-copy-1');
});
test('new chicken feet and tender pumpkin support searches, exclusions and actual-production shopping', () => {
  const s = C.defaultState(seed), feet = s.dishes.find(d => d.name === '梅干菜鸡爪'), pumpkin = s.dishes.find(d => d.name === '炒嫩南瓜丝');
  assert.equal(feet.category, '荤菜'); assert.equal(pumpkin.category, '素菜');
  assert.ok(C.filterDishes(s.dishes, { include: '梅干菜 鸡爪', ingredientMode: 'all' }).some(d => d.id === feet.id));
  assert.ok(C.filterDishes(s.dishes, { query: '南瓜丝', categories: ['素菜'] }).some(d => d.id === pumpkin.id));
  assert.ok(!C.filterDishes(s.dishes, { exclude: '大豆' }).some(d => d.id === feet.id));
  assert.ok(C.filterDishes(s.dishes, { exclude: '大豆' }).some(d => d.id === pumpkin.id));
  const total = C.aggregate(C.mealEntries([feet, pumpkin], 3, { [feet.id]: { mode: 'manual', scale: .5, locked: true } }));
  assert.equal(total.shopping.find(r => r.name === '鸡爪').amount, 250);
  assert.equal(total.shopping.find(r => r.name === '梅干菜').amount, 20);
  assert.equal(total.shopping.find(r => r.name === '嫩南瓜').amount, 600);
  assert.equal(total.shopping.find(r => r.name === '大蒜').amount, 22.5);
  assert.equal(total.nutrition.calories, feet.nutrition.calories + pumpkin.nutrition.calories * 3);
  const decoded = C.decodeShare(C.encodeShare({ v: 1, people: 2, dishes: [feet, pumpkin] }));
  assert.deepEqual(decoded.dishes.map(d => d.name), ['梅干菜鸡爪', '炒嫩南瓜丝']);
});
