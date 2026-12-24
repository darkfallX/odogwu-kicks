import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { COLOURWAYS, WALLS, COLOURS, SHOES, byLink } from '../js/catalog.js';
import * as L from '../js/logic.js';

test('every colourway has its own link, photos and 3D files', () => {
  assert.equal(COLOURWAYS.length, 15);
  assert.equal(new Set(COLOURWAYS.map(c => c.link)).size, 15);
  for (const c of COLOURWAYS) {
    assert.match(c.link, /^[a-z0-9-]+$/);
    assert.ok(!(c.link in WALLS));
    assert.equal(byLink(c.link), c);
    for (const v of ['side', 'quarter', 'back', 'top']) assert.ok(existsSync(new URL(`../shots/${c.id}-${v}.webp`, import.meta.url)), c.id + v);
    for (const x of ['json', 'jpg']) assert.ok(existsSync(new URL(`../shoes/${c.id}.${x}`, import.meta.url)), c.id + x);
    for (const k of c.colours) assert.ok(k in COLOURS);
  }
});

test('walls hold the right shoes', () => {
  const count = Object.fromEntries(Object.keys(WALLS).map(w => [w, L.browse(w).length]));
  assert.deepEqual(count, { running: 7, basketball: 5, training: 3, 'new-drops': 7, 'all-shoes': 15 });
  for (const k of Object.keys(COLOURS)) assert.ok(L.browse('all-shoes', { colour: k }).length, k);
});

test('colour, size and sort work together', () => {
  assert.deepEqual(L.browse('running', { colour: 'yellow', size: 12 }).map(c => c.id), ['blur-yellow']);
  assert.deepEqual(L.browse('running', { colour: 'red', size: 9.5 }), []);
  const low = L.browse('all-shoes', { sort: 'low' }).map(c => c.shoe.usd);
  assert.deepEqual(low, [...low].sort((a, b) => a - b));
  assert.equal(L.browse('all-shoes', { sort: 'high' })[0].shoe.usd, 130);
});

test('no wall ever has a hole, for any number of tiles', () => {
  for (let n = 1; n <= 40; n++) {
    const spans = L.layout(n);
    assert.equal(spans.length, n);
    const area = spans.reduce((a, s) => a + (s === 'lead' ? 8 : +s[1]), 0);
    assert.equal(area % 6, 0, `n=${n}`);
  }
  assert.deepEqual(L.layout(0), []);
});

test('the bag merges, caps, removes and totals', () => {
  let bag = L.addToBag([], 'shadow-red', 10);
  bag = L.addToBag(bag, 'shadow-red', 10);
  bag = L.addToBag(bag, 'versa', 9);
  assert.deepEqual(bag, [{ id: 'shadow-red', size: 10, qty: 2 }, { id: 'versa', size: 9, qty: 1 }]);
  assert.equal(L.pairs(bag), 3);
  assert.equal(L.subtotal(bag), 295);
  assert.equal(L.total(bag), 307);
  for (let i = 0; i < 9; i++) bag = L.addToBag(bag, 'versa', 9);
  assert.equal(bag[1].qty, L.MOST);
  assert.equal(L.setQty(bag, 0, 0).length, 1);
  assert.equal(L.total([]), 0);
  assert.deepEqual(L.addToBag([], 'shadow-red', 13), [], 'sold-out size');
});

test('a damaged saved bag is cleaned, never trusted', () => {
  assert.deepEqual(L.cleanBag('x'), []);
  assert.deepEqual(L.cleanBag(null), []);
  assert.deepEqual(L.cleanBag([null, { id: 'nope', size: 9, qty: 1 }, { id: 'versa', size: 99, qty: 1 }, { id: 'versa', size: 9, qty: -2 },
    { id: 'versa', size: '9', qty: 50 }, { id: 'versa', size: 9, qty: 1 }]), [{ id: 'versa', size: 9, qty: 5 }]);
});

test('delivery details are checked', () => {
  assert.equal(Object.keys(L.check({})).length, L.FIELDS.length);
  const good = Object.fromEntries(L.FIELDS.map(f => [f.key, f.sample]));
  assert.deepEqual(L.check(good), {});
  assert.deepEqual(Object.keys(L.check({ ...good, email: 'ada@', phone: '12' })), ['email', 'phone']);
});

test('money, ratings and size advice', () => {
  assert.equal(L.money(110), '$110');
  assert.equal(L.money(110, 'NGN'), '₦165,000');
  for (const s of SHOES) { const r = L.rating(s.reviews); assert.equal(r.counts.reduce((a, c) => a + c.n, 0), s.reviews.length); assert.ok(r.average >= 3 && r.average <= 5); }
  assert.equal(L.sizeFor(27.2).us, 9.5);
  assert.equal(L.sizeFor(31).us, 13);
  assert.equal(L.sizeFor(35), null);
  assert.equal(L.sizeFor(3), null);
});
