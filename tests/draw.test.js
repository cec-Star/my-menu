const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
const seed = require('../data.js');
const counts = values => ({ '荤菜': 0, '素菜': 0, '汤羹': 0, '主食': 0, '凉菜': 0, ...values });
function setup(values) {
  const s = C.defaultState(seed);
  s.draw.rule = 'custom'; s.draw.customCounts = counts(values);
  return s;
}
function actualCounts(s, ids) {
  const result = counts({});
  for (const id of ids) result[s.dishes.find(d => d.id === id).category]++;
  return result;
}

test('custom draw produces exactly two meat and three vegetable dishes without duplicates', () => {
  const s = setup({ '荤菜': 2, '素菜': 3 });
  const result = C.drawMeal(s, () => .4, '2026-12-04');
  assert.equal(result.ids.length, 5); assert.equal(new Set(result.ids).size, 5);
  assert.deepEqual(actualCounts(s, result.ids), counts({ '荤菜': 2, '素菜': 3 }));
});

test('custom counts support zero meat and optional soup, staple and cold dishes', () => {
  for (const desired of [counts({ '素菜': 3 }), counts({ '荤菜': 1, '素菜': 1, '汤羹': 1, '主食': 1, '凉菜': 1 })]) {
    const s = setup(desired);
    const result = C.drawMeal(s, () => .5, '2026-12-04');
    assert.deepEqual(actualCounts(s, result.ids), desired);
  }
});

test('locked dishes consume their category quotas and drawing does not mutate current state', () => {
  const desired = counts({ '荤菜': 2, '素菜': 3, '汤羹': 1, '主食': 1, '凉菜': 1 });
  const s = setup(desired);
  s.meal.ids = ['dish-1', 'dish-2', 'dish-15', 'dish-19', 'dish-18'];
  s.meal.locked = [...s.meal.ids];
  const before = JSON.stringify(s), result = C.drawMeal(s, () => .7, '2026-12-04');
  assert.deepEqual(actualCounts(s, result.ids), desired);
  for (const id of s.meal.locked) assert.ok(result.ids.includes(id));
  assert.equal(new Set(result.ids).size, result.ids.length);
  assert.equal(JSON.stringify(s), before);
});

test('locked dishes exceeding a category quota or excluded category fail without replacing the meal', () => {
  for (const locked of [['dish-1', 'dish-3'], ['dish-18']]) {
    const s = setup({ '荤菜': 1, '素菜': 2 });
    s.meal.ids = [...locked]; s.meal.locked = [...locked];
    const before = JSON.stringify(s);
    assert.throws(() => C.drawMeal(s), /冲突/);
    assert.equal(JSON.stringify(s), before);
  }
});

test('zero total and totals above twelve are rejected while keeping the current meal', () => {
  for (const desired of [counts({}), counts({ '荤菜': 12, '素菜': 1 })]) {
    const s = setup(desired); s.meal.ids = ['dish-1'];
    const before = JSON.stringify(s);
    assert.throws(() => C.drawMeal(s), /1 至 12/);
    assert.equal(JSON.stringify(s), before);
  }
});

test('custom settings round-trip in backups and old presets receive safe default custom counts', () => {
  const s = setup({ '荤菜': 2, '素菜': 3, '汤羹': 1 });
  const restored = C.normalizeState(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored.draw, s.draw);
  const legacy = C.clone(s); legacy.draw.rule = 'trio'; delete legacy.draw.customCounts;
  const imported = C.normalizeState(legacy);
  assert.equal(imported.draw.rule, 'trio');
  assert.deepEqual(imported.draw.customCounts, counts({ '荤菜': 1, '素菜': 1 }));
  assert.deepEqual(C.normalizeCustomCounts({ '荤菜': -3, '素菜': 99, '汤羹': 1.9, '主食': '2', '凉菜': 'invalid' }), counts({ '荤菜': 0, '素菜': 12, '汤羹': 1, '主食': 2 }));
});

test('custom draw still respects ingredient exclusions and recent meal avoidance', () => {
  const s = setup({ '荤菜': 1, '素菜': 1 });
  s.dishes = s.dishes.filter(d => ['dish-1', 'dish-3', 'dish-2', 'dish-14'].includes(d.id));
  s.filters.exclude = '鸡蛋';
  const result = C.drawMeal(s, () => .5, '2026-12-04');
  assert.ok(result.ids.includes('dish-3')); assert.ok(!result.ids.includes('dish-1'));
  s.history = [{ date: '2026-12-04', dishes: [s.dishes.find(d => d.id === 'dish-3')] }];
  const before = JSON.stringify(s);
  assert.throws(() => C.drawMeal(s, () => .5, '2026-12-04'), /荤菜不足.*可选 0/);
  assert.equal(JSON.stringify(s), before);
});

test('round exhaustion resets the draw history but does not relax custom quotas or recent exclusions', () => {
  const s = setup({ '荤菜': 1, '素菜': 1 });
  s.dishes = s.dishes.filter(d => ['dish-1', 'dish-3', 'dish-2', 'dish-14'].includes(d.id));
  s.drawn = s.dishes.map(d => d.id);
  s.history = [{ date: '2026-12-04', dishes: [s.dishes.find(d => d.id === 'dish-1')] }];
  const result = C.drawMeal(s, () => .5, '2026-12-04');
  assert.equal(result.reset, true);
  assert.deepEqual(actualCounts(s, result.ids), counts({ '荤菜': 1, '素菜': 1 }));
  assert.ok(!result.ids.includes('dish-1'));
});

test('a category shortage reports that category instead of returning a partial custom meal', () => {
  const s = setup({ '荤菜': 2, '素菜': 2 });
  s.filters.categories = ['荤菜']; s.meal.ids = ['dish-1'];
  const before = JSON.stringify(s);
  assert.throws(() => C.drawMeal(s, () => .5), /素菜不足.*还需 2 道.*可选 0 道/);
  assert.equal(JSON.stringify(s), before);
});
