const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const seed = require('../data.js');
const shared = n => Array.from({ length: n }, (_, i) => C.normalizeDish({ ...seed[0], id: `shared-${i}`, category: i % 2 ? '素菜' : '荤菜' }));
const dish = (id, category, servings = 2) => C.normalizeDish({ ...seed[0], id, category, servings });

test('three diners share three dishes or six dishes without tripling every recipe', () => {
  const three = shared(3), six = shared(6);
  assert.deepEqual(Object.values(C.planPortions(three, 3)).map(p => p.scale), [1, 1, 1]);
  assert.deepEqual(Object.values(C.planPortions(six, 3)).map(p => p.scale), Array(6).fill(.5));
  const a = C.aggregate(C.mealEntries(three, 3)), b = C.aggregate(C.mealEntries(six, 3));
  assert.equal(a.cost, b.cost); assert.deepEqual(a.nutrition, b.nutrition);
  assert.deepEqual(a.shopping.map(r => [r.key, r.amount]), b.shopping.map(r => [r.key, r.amount]));
});
test('recommendations use recipe serving size and practical quarter-recipe steps', () => {
  const dishes = [dish('a', '荤菜', 4), dish('b', '素菜', 2), dish('c', '凉菜', 2)];
  assert.equal(C.planPortions(dishes, 3).a.scale, .5);
  assert.equal(C.planPortions(shared(6), 3)['shared-0'].scale, .5);
  assert.equal(C.planPortions(shared(6), 4)['shared-0'].scale, .75);
  assert.equal(C.planPortions(shared(6), 5)['shared-0'].scale, .75);
  assert.equal(C.planPortions(shared(12), 1)['shared-0'].scale, .25);
  assert.deepEqual(C.planPortions([], 3), {});
});
test('soup and staples are shared within their own category', () => {
  const dishes = [...shared(6), dish('soup', '汤羹'), dish('rice', '主食')];
  const plan = C.planPortions(dishes, 3);
  assert.equal(plan['shared-0'].scale, .5); assert.equal(plan.soup.scale, 1.5); assert.equal(plan.rice.scale, 1.5);
  const two = C.planPortions([...dishes, dish('noodles', '主食')], 3);
  assert.equal(two.rice.scale, .75); assert.equal(two.noodles.scale, .75); assert.equal(two.soup.scale, 1.5);
});
test('small and large follow recommendations while fixed and manual amounts stay constant', () => {
  const dishes = shared(3), original = C.planPortions(dishes, 3, {
    'shared-0': { mode: 'small' }, 'shared-1': { mode: 'large' }, 'shared-2': { mode: 'auto', scale: .6, locked: true }
  });
  assert.equal(original['shared-0'].scale, .75); assert.equal(original['shared-1'].scale, 1.25);
  const grown = C.planPortions([...dishes, ...shared(6).slice(3)], 8, original);
  assert.equal(grown['shared-0'].scale, 1); assert.equal(grown['shared-1'].scale, 1.5); assert.equal(grown['shared-2'].scale, .6);
  const raw = { 'shared-0': { mode: 'manual', scale: .35, locked: false }, stale: { scale: 10, locked: true } };
  const before = JSON.stringify(raw), plan = C.planPortions(dishes, 10, raw);
  assert.equal(plan['shared-0'].scale, .35); assert.equal(plan['shared-0'].locked, true); assert.equal(plan.stale, undefined);
  assert.equal(JSON.stringify(raw), before);
});
test('invalid imported fixed scales fall back to recommendations', () => {
  for (const scale of [0, -1, '', null, true, 101, 'bad']) {
    const plan = C.planPortions(shared(3), 3, { 'shared-0': { mode: 'manual', scale, locked: true } });
    assert.equal(plan['shared-0'].scale, 1); assert.equal(plan['shared-0'].locked, false);
  }
});
test('ingredients, cost and nutrition all use actual recipe scale independently of diners', () => {
  const d = C.normalizeDish({ ...seed[0], servings: 4, cost: 20, ingredients: [{ name: '鸡蛋', amount: 6, unit: '个', role: '主料' }], nutrition: { calories: 100, protein: 10 } });
  const result = C.aggregate([{ dish: d, people: 10, scale: .75 }]);
  assert.equal(result.shopping[0].amount, 4.5); assert.equal(result.shopping[0].purchaseAmount, 5);
  assert.equal(result.cost, 15); assert.equal(result.nutrition.calories, 300); assert.equal(result.nutrition.protein, 30);
  assert.equal(result.missing.fat, 1);
});
test('weekly discrete purchases round up after combining meals, never before', () => {
  const d = C.normalizeDish({ ...seed[0], ingredients: [{ name: '鸡蛋', amount: 3, unit: '个', role: '主料' }, { name: '面粉', amount: 101, unit: 'g', role: '辅料' }] });
  const total = C.aggregate([{ dish: d, scale: .5 }, { dish: d, scale: .5 }]);
  assert.equal(total.shopping[0].amount, 3); assert.equal(total.shopping[0].purchaseAmount, 3);
  assert.equal(total.shopping[1].amount, 101); assert.equal(total.shopping[1].purchaseAmount, 101);
  assert.equal(C.aggregate([{ dish: d, scale: .5 }]).shopping[1].purchaseAmount, 50.5);
});
test('unknown amounts remain unknown and rice stays excluded with custom production scales', () => {
  const rice = C.normalizeDish(seed.find(d => d.name === '米饭'));
  const d = C.normalizeDish({ ...seed[0], ingredients: [{ name: '鸡蛋', amount: 3, unit: '个', role: '主料' }, { name: '鸡蛋', amount: null, unit: '个', role: '辅料' }] });
  const total = C.aggregate([{ dish: rice, scale: .5 }, { dish: d, scale: .5 }]);
  assert.equal(total.shopping.length, 1); assert.equal(total.shopping[0].unknown, true); assert.equal(total.shopping[0].purchaseAmount, 2);
  assert.equal(total.nutrition.calories, C.round((rice.nutrition.calories * rice.servings + d.nutrition.calories * d.servings) * .5));
});
test('current meal, weekly plan and frozen history preserve production quantities through backup', () => {
  const s = C.defaultState(seed), dishes = s.dishes.slice(0, 3), ids = dishes.map(d => d.id);
  const portions = C.planPortions(dishes, 3, { [ids[0]]: { mode: 'manual', scale: .6, locked: true } });
  s.meal = { ids, people: 3, locked: [ids[1]], portions };
  s.week['2026-12-04_dinner'] = { ids, people: 3, portions };
  s.history = [{ id: 'record-1', title: '一家人', date: '2026-12-03', people: 4, note: '', dishes: C.clone(dishes), portions: C.freezePortions(dishes, 3, portions) }];
  const restored = C.normalizeState(C.clone(s));
  assert.deepEqual(restored, s);
  assert.equal(C.planPortions(restored.history[0].dishes, 8, restored.history[0].portions)[ids[0]].scale, .6);
});
test('old plans adopt recommendations, old historical records and old links retain original amounts', () => {
  const s = C.defaultState(seed), dishes = shared(6);
  s.dishes = dishes; s.meal = { ids: dishes.map(d => d.id), people: 3, locked: [] };
  s.week['2026-12-04_dinner'] = { ids: s.meal.ids, people: 3 };
  s.history = [{ id: 'old', title: '旧记录', date: '2026-12-03', people: 3, dishes }];
  s.shoppingChecked = ['鸡蛋|个']; s.weekShoppingChecked = ['2026-11-30|鸡蛋|个'];
  const restored = C.normalizeState(s);
  assert.equal(C.planPortions(dishes, 3, restored.meal.portions)['shared-0'].scale, .5);
  assert.equal(restored.history[0].portions['shared-0'].scale, 1.5);
  assert.deepEqual(restored.shoppingChecked, []); assert.deepEqual(restored.weekShoppingChecked, []);
  const oldShare = C.decodeShare(C.encodeShare({ v: 1, people: 3, dishes }));
  assert.equal(oldShare.portions['shared-0'].scale, 1.5);
});
test('sharing and recipe ID conflicts preserve each dish portion without leaking personal data', () => {
  const dishes = shared(3), portions = C.planPortions(dishes, 3, { 'shared-0': { mode: 'manual', scale: .4, locked: true } });
  const sharedMeal = C.decodeShare(C.encodeShare({ v: 1, people: 3, dishes, portions }));
  const s = C.defaultState([{ ...dishes[0], note: '接收方自己的配方' }]);
  const ids = C.mergeDishes(s, sharedMeal.dishes);
  assert.equal(ids[0], 'shared-0-copy-1');
  const mapped = C.remapPortions(sharedMeal.portions, dishes.map(d => d.id), ids);
  assert.equal(mapped[ids[0]].scale, .4); assert.equal(mapped['shared-0'], undefined);
  assert.deepEqual(C.aggregate(C.mealEntries(ids.map(id => s.dishes.find(d => d.id === id)), 3, mapped)), C.aggregate(C.mealEntries(dishes, 3, portions)));
});
test('deleting a dish removes its portion settings but keeps historical production snapshots', () => {
  const s = C.defaultState(seed), d = s.dishes[0], portions = { [d.id]: { mode: 'manual', scale: .4, locked: true } };
  s.meal.ids = [d.id]; s.meal.portions = C.clone(portions);
  s.week['2026-12-04_dinner'] = { ids: [d.id, s.dishes[1].id], people: 3, portions: C.clone(portions) };
  s.history = [{ dishes: [C.clone(d)], portions: C.clone(portions) }];
  C.removeDish(s, d.id);
  assert.equal(s.meal.portions[d.id], undefined); assert.equal(s.week['2026-12-04_dinner'].portions[d.id], undefined);
  assert.equal(s.history[0].portions[d.id].scale, .4);
});
