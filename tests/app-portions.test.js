// 通过轻量 DOM 替身运行实际 app.js，检查事件接线与存储；不代替视觉验收。
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const seed = require('../data.js');

function launch(initial) {
  const nodes = new Map(), handlers = new Map(), storage = new Map([['private-menu-v1', JSON.stringify(initial)]]);
  function element(id) {
    if (!nodes.has(id)) nodes.set(id, { id, innerHTML: '', value: '', dataset: {}, style: {}, open: false,
      classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, addEventListener() {}, focus() {},
      querySelector() { return null; }, showModal() { this.open = true; }, close() { this.open = false; }
    });
    return nodes.get(id);
  }
  const errors = [];
  const document = { getElementById: element, querySelector: element, querySelectorAll: () => [], activeElement: element('focus'),
    addEventListener(type, handler) { const group = handlers.get(type) || []; group.push(handler); handlers.set(type, group); } };
  const context = vm.createContext({ MenuCore: C, MenuSeed: seed, document, localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    location: { hash: '', href: 'https://menu.example/', protocol: 'https:', hostname: 'menu.example' }, URLSearchParams,
    window: { addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: true }) },
    setTimeout: () => 1, clearTimeout() {}, console: { error: error => errors.push(error) },
    FormData: class { constructor(form) { this.values = form.values; } get(key) { return this.values[key]; } }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8'), context);
  function emit(type, target) { for (const handler of handlers.get(type) || []) handler({ target }); assert.equal(errors.length, 0, errors.map(String).join('\n')); }
  return { element, current: () => JSON.parse(storage.get('private-menu-v1')),
    imageError(target) { emit('error', target); },
    change(dataset, value, checked = false) { emit('change', { dataset, value, checked, checkValidity: () => true }); },
    click(action, extra = {}) { const target = { dataset: { action, ...extra }, closest: query => query === '[data-action]' ? target : null }; emit('click', target); }
  };
}
function initialMeal() {
  const state = C.defaultState(seed);
  state.meal = { ids: ['dish-1', 'dish-2', 'dish-5'], people: 3, locked: [], portions: {} };
  return state;
}
test('meal controls render and custom fixed amounts survive people changes and reload', () => {
  const app = launch(initialMeal()); app.click('view-meal');
  assert.match(app.element('mealContent').innerHTML, /data-portion="scale"/);
  app.change({ portion: 'scale', scope: 'meal', id: 'dish-1' }, '.4');
  assert.equal(app.current().meal.portions['dish-1'].scale, .4);
  assert.equal(app.current().meal.portions['dish-1'].locked, true);
  app.change({ setting: 'people' }, '6');
  assert.equal(app.current().meal.portions['dish-1'].scale, .4);
  app.change({ portion: 'locked', scope: 'meal', id: 'dish-1' }, '', false);
  assert.equal(app.current().meal.portions['dish-1'].mode, 'auto');
  assert.equal(app.current().meal.portions['dish-1'].scale, 2);
  app.change({ portion: 'mode', scope: 'meal', id: 'dish-1' }, 'small');
  assert.equal(app.current().meal.portions['dish-1'].scale, 1.5);
  const reloaded = launch(app.current()); reloaded.click('view-meal');
  assert.match(reloaded.element('mealContent').innerHTML, /制作 1.5 道原配方/);
});
test('removing a dish clears its manual portion and adding it again uses recommendations', () => {
  const app = launch(initialMeal());
  app.change({ portion: 'scale', scope: 'meal', id: 'dish-1' }, '.4');
  app.click('pick', { id: 'dish-1' }); assert.equal(app.current().meal.portions['dish-1'], undefined);
  app.click('pick', { id: 'dish-1' }); assert.equal(app.current().meal.portions['dish-1'].scale, 1);
});
test('recording keeps actual production fixed when actual diner count is corrected', () => {
  const app = launch(initialMeal());
  app.change({ portion: 'scale', scope: 'meal', id: 'dish-1' }, '.4');
  app.click('record-meal');
  const form = app.element('recordForm'); form.values = { date: C.dateKey(), people: '5', title: '一家人', note: '' };
  form.onsubmit({ preventDefault() {}, currentTarget: form });
  const record = app.current().history[0];
  assert.equal(record.people, 5); assert.equal(record.portions['dish-1'].scale, .4);
  assert.equal(record.portions['dish-2'].scale, 1); assert.equal(record.portions['dish-2'].locked, true);
});
test('week editor carries current production amounts, then saves per-dish edits', () => {
  const app = launch(initialMeal());
  app.change({ portion: 'scale', scope: 'meal', id: 'dish-1' }, '.4');
  app.click('edit-slot', { key: '2026-12-04_dinner' });
  app.element('[data-action="slot-current"]').onclick();
  app.element('slotPeople').value = '6'; app.element('slotPeople').onchange();
  app.element('slotPortions').onchange({ target: { dataset: { portion: 'scale', scope: 'slot', id: 'dish-2' }, value: '.6', checkValidity: () => true } });
  app.element('saveSlot').onclick();
  const slot = app.current().week['2026-12-04_dinner'];
  assert.equal(slot.people, 6); assert.equal(slot.portions['dish-1'].scale, .4);
  assert.equal(slot.portions['dish-2'].scale, .6); assert.equal(slot.portions['dish-5'].scale, 2);
});
test('shared meal links contain the visible production quantities', () => {
  const app = launch(initialMeal());
  app.change({ portion: 'scale', scope: 'meal', id: 'dish-1' }, '.4');
  app.click('share-meal');
  const encoded = app.element('dialogContent').innerHTML.match(/#meal=([A-Za-z0-9_-]+)/)[1];
  const shared = C.decodeShare(encoded);
  assert.equal(shared.portions['dish-1'].scale, .4); assert.equal(shared.people, 3);
  assert.equal(shared.dishes[0].image, 'https://menu.example/assets/dishes/dish-1.jpg');
  assert.ok(shared.dishes[0].imageCredit.author);
});
test('photo cards and details show attribution and image failures reveal the icon fallback', () => {
  const app = launch(initialMeal());
  assert.match(app.element('dishGrid').innerHTML, /assets\/dishes\/dish-1.jpg/);
  assert.match(app.element('dishGrid').innerHTML, /class="photo-credit"/);
  app.click('detail', { id: 'dish-1' });
  assert.match(app.element('dialogContent').innerHTML, /原图与来源/);
  assert.match(app.element('dialogContent').innerHTML, /creativecommons.org/);
  const caption = { textContent: '菜品参考图' }, classes = [];
  const frame = { classList: { add: value => classes.push(value) }, querySelector: () => caption };
  const image = { dataset: { dishPhoto: 'true' }, hidden: false, closest: () => frame };
  app.imageError(image);
  assert.equal(image.hidden, true); assert.deepEqual(classes, ['photo-failed']); assert.equal(caption.textContent, '图标示意');
});
test('loading weekly plans and reusing historical recipes retains fixed amounts after ID conflicts', () => {
  const s = initialMeal(), d = s.dishes.find(d => d.id === 'dish-1');
  const portions = { [d.id]: { mode: 'manual', scale: .4, locked: true } };
  s.meal.ids = [];
  s.week['2026-12-04_dinner'] = { ids: [d.id], people: 3, portions };
  const week = launch(s); week.click('load-slot', { key: '2026-12-04_dinner' });
  assert.equal(week.current().meal.portions[d.id].scale, .4);
  s.history = [{ id: 'old', date: '2026-12-03', title: '旧记录', people: 4, note: '', dishes: [{ ...d, note: '历史配方' }], portions }];
  const history = launch(s); history.click('reuse-history', { id: 'old' });
  assert.equal(history.current().meal.ids[0], 'dish-1-copy-1');
  assert.equal(history.current().meal.portions['dish-1-copy-1'].scale, .4);
});
