const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const C = require('../core.js');
const seed = require('../data.js');
const sources = require('../assets/dishes/sources.json');

test('each bundled photo has matching attribution, an actual JPEG file and a verified source hash', () => {
  assert.equal(Object.keys(sources).length, 39);
  assert.equal(seed.filter(d => d.image).length, 39);
  for (const [id, source] of Object.entries(sources)) {
    const dish = C.normalizeDish(seed.find(d => d.id === id));
    assert.equal(dish.name, source.name); assert.equal(dish.image, source.image);
    assert.equal(seed.find(d => d.id === id).photoRevision, source.version);
    const bytes = fs.readFileSync(path.join(__dirname, '..', source.image));
    assert.deepEqual([...bytes.subarray(0, 2)], [255, 216]);
    assert.equal(bytes.length, source.bytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), source.sha256);
    for (const key of ['author', 'source', 'license', 'licenseUrl', 'title', 'changes']) assert.equal(dish.imageCredit[key], source[key]);
    assert.equal(new URL(source.source).hostname, 'commons.wikimedia.org');
    assert.ok(['CC0', 'KOGL Type 1', 'CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0'].includes(source.license));
  }
  assert.equal(fs.readdirSync(path.join(__dirname, '../assets/dishes')).filter(f => f.endsWith('.jpg')).length, 39);
});
test('second photo batch preserves first-batch removals and user images while filling new blanks once', () => {
  const s = C.defaultState(seed); s.imageVersion = 1;
  const old = s.dishes.find(d => d.id === 'dish-1'); old.image = ''; old.imageCredit = null;
  for (const dish of s.dishes) if (sources[dish.id]?.version === 2) { dish.image = ''; dish.imageCredit = null; }
  const personal = s.dishes.find(d => d.id === 'dish-2'); personal.image = 'https://example.com/my-broccoli.jpg';
  const renamed = s.dishes.find(d => d.id === 'dish-10'); renamed.name = '我的其他菜';
  const fish = s.dishes.find(d => d.id === 'dish-13'); fish.note = '我的少盐配方';
  s.history = [{ dishes: [C.clone(fish)] }];
  C.removeDish(s, 'dish-22');
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.imageVersion, 3); assert.equal(old.image, '');
  assert.equal(personal.image, 'https://example.com/my-broccoli.jpg'); assert.equal(renamed.image, '');
  assert.equal(fish.image, sources['dish-13'].image); assert.equal(fish.note, '我的少盐配方');
  assert.equal(s.history[0].dishes[0].image, ''); assert.ok(!s.dishes.some(d => d.id === 'dish-22'));
  fish.image = ''; fish.imageCredit = null; const snapshot = JSON.stringify(s);
  C.applyCatalogUpdates(s, seed); assert.equal(JSON.stringify(s), snapshot);
});
test('third photo batch respects cleared older photos, custom recipes and deleted dishes', () => {
  const s = C.defaultState(seed); s.imageVersion = 2;
  for (const d of s.dishes) { d.image = ''; d.imageCredit = null; }
  const personal = s.dishes.find(d => d.id === 'dish-42'); personal.image = 'data:image/png;base64,YWJj';
  const renamed = s.dishes.find(d => d.id === 'dish-37'); renamed.name = '我自创的汤';
  const beef = s.dishes.find(d => d.id === 'dish-52'); beef.note = '少放盐';
  s.history = [{ dishes: [C.clone(beef)] }];
  C.removeDish(s, 'dish-88');
  C.applyCatalogUpdates(s, seed);
  assert.equal(s.imageVersion, 3);
  for (const d of s.dishes) {
    if (d === personal || d === renamed) continue;
    assert.equal(d.image, sources[d.id]?.version === 3 ? sources[d.id].image : '');
  }
  assert.equal(personal.image, 'data:image/png;base64,YWJj'); assert.equal(renamed.image, '');
  assert.equal(beef.note, '少放盐'); assert.equal(s.history[0].dishes[0].image, '');
  assert.ok(!s.dishes.some(d => d.id === 'dish-88'));
  beef.image = ''; beef.imageCredit = null;
  const before = JSON.stringify(s); C.applyCatalogUpdates(s, seed);
  assert.equal(JSON.stringify(s), before);
});
test('all three photo batches are applied when upgrading a backup without a photo version', () => {
  const s = C.defaultState(seed); delete s.imageVersion;
  for (const d of s.dishes) { d.image = ''; d.imageCredit = null; }
  const upgraded = C.applyCatalogUpdates(C.normalizeState(C.clone(s)), seed);
  assert.equal(upgraded.imageVersion, 3); assert.equal(upgraded.dishes.filter(d => d.image).length, 39);
  for (const d of upgraded.dishes.filter(d => d.image)) assert.equal(d.image, sources[d.id].image);
  assert.deepEqual(C.normalizeState(C.clone(upgraded)), upgraded);
});
test('photo migration fills blanks once without changing recipes, custom pictures or historical snapshots', () => {
  const s = C.defaultState(seed); delete s.imageVersion;
  for (const d of s.dishes) { d.image = ''; d.imageCredit = null; }
  const tomato = s.dishes.find(d => d.id === 'dish-1'), rice = s.dishes.find(d => d.id === 'dish-19');
  tomato.note = '保留我的配方'; rice.image = 'https://example.com/my-rice.jpg';
  s.history = [{ dishes: [C.clone(tomato)] }];
  C.removeDish(s, 'dish-3');
  C.applyCatalogUpdates(s, seed);
  assert.equal(tomato.image, sources['dish-1'].image); assert.equal(tomato.note, '保留我的配方');
  assert.equal(rice.image, 'https://example.com/my-rice.jpg'); assert.equal(s.history[0].dishes[0].image, '');
  assert.ok(!s.dishes.some(d => d.id === 'dish-3'));
  tomato.image = ''; tomato.imageCredit = null;
  C.applyCatalogUpdates(s, seed); assert.equal(tomato.image, '');
});
test('photo migration skips same-ID custom recipes with different names', () => {
  const s = C.defaultState(seed); s.imageVersion = 0;
  const custom = s.dishes.find(d => d.id === 'dish-1'); custom.name = '我的别的菜'; custom.image = ''; custom.imageCredit = null;
  C.applyCatalogUpdates(s, seed); assert.equal(custom.image, '');
});
test('local image paths are confined to bundled photos and source links reject active or credentialed URLs', () => {
  assert.equal(C.safeImage('assets/dishes/dish-1.jpg'), 'assets/dishes/dish-1.jpg');
  for (const url of ['assets/dishes/../../private.jpg', '/assets/dishes/dish-1.jpg', 'assets/dishes/dish-1.svg', '//evil.test/pic.jpg', 'javascript:alert(1)', 'https://user:password@evil.test/x.jpg']) assert.equal(C.safeImage(url), '');
  const raw = { ...sources['dish-1'], source: 'javascript:alert(1)' };
  assert.equal(C.normalizeImageCredit(raw, sources['dish-1'].image), null);
});
test('photos and credits survive backups and sharing while local shares omit inaccessible image paths', () => {
  const s = C.defaultState(seed), dish = s.dishes.find(d => d.id === 'dish-1');
  assert.deepEqual(C.normalizeState(C.clone(s)), s);
  const image = C.shareImage(dish.image, 'https://menu.example/my-menu/index.html');
  assert.equal(image, 'https://menu.example/my-menu/assets/dishes/dish-1.jpg');
  const shared = C.decodeShare(C.encodeShare({ v: 1, people: 2, dishes: [{ ...dish, image }] }));
  assert.equal(shared.dishes[0].image, image); assert.deepEqual(shared.dishes[0].imageCredit, dish.imageCredit);
  for (const base of ['file:///C:/menu/index.html', 'http://localhost:4173/', 'http://127.0.0.1:4173/', 'http://[::1]:4173/']) assert.equal(C.shareImage(dish.image, base), '');
  assert.equal(C.shareImage('data:image/png;base64,YWJj', 'https://menu.example/'), '');
});
test('preview server serves JPEG photos with the correct content type while rejecting other project files', async () => {
  const serve = require('../server.js');
  async function request(url) {
    const result = {};
    await serve({ url }, { writeHead(status, headers) { result.status = status; result.headers = headers; }, end(body) { result.body = body; } });
    return result;
  }
  const photo = await request('/assets/dishes/dish-1.jpg');
  assert.equal(photo.status, 200); assert.equal(photo.headers['Content-Type'], 'image/jpeg');
  assert.equal(photo.body.length, sources['dish-1'].bytes);
  for (const url of ['/.git/config', '/assets/dishes/sources.json', '/assets/dishes/../../README.md', '/assets/dishes/dish-999.jpg']) assert.equal((await request(url)).status, 404);
});
