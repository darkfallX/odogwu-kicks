import test from 'node:test';
import assert from 'node:assert/strict';
import { shoeLength, guess, remember, scale } from '../js/life.js';
import { SIZES } from '../js/catalog.js';

const laptop = { width: 1536, height: 864, ratio: 1.25, touch: false };

test('a bigger size is a longer shoe, by the same amount as the foot', () => {
  for (let i = 1; i < SIZES.length; i++) {
    assert.equal(shoeLength(SIZES[i]) - shoeLength(SIZES[i - 1]), (SIZES[i].cm - SIZES[i - 1].cm) * 10);
  }
  assert.equal(shoeLength(SIZES.find(s => s.us === 10)), 315);
});

test('a matched screen is exact, also after zooming the page', () => {
  const saved = remember(5.67, laptop);
  assert.deepEqual(scale(saved, laptop), { perMm: 5.67, matched: true });
  const zoomed = { ...laptop, width: 768, height: 432, ratio: 2.5 };
  assert.equal(scale(saved, zoomed).perMm, 2.835);
});

test('another screen, or damaged data, falls back to the guess', () => {
  const saved = remember(5.67, laptop);
  for (const bad of [null, {}, { dots: 'x' }, { dots: -4, screen: '1920x1080' }]) assert.equal(scale(bad, laptop).matched, false);
  assert.equal(scale(saved, { ...laptop, width: 2560, height: 1440, ratio: 1 }).matched, false);
});

test('first guesses are near real devices', () => {
  // iPhone 15: 393 px across 64.6 mm. 15.6 inch laptop at 1536 px: 345 mm across.
  assert.ok(Math.abs(guess({ width: 393, height: 852, touch: true }) / (393 / 64.6) - 1) < .06);
  assert.ok(Math.abs(guess(laptop) / (1536 / 345) - 1) < .06);
  // 24 inch monitor at 1920 px: 531 mm across.
  assert.ok(Math.abs(guess({ width: 1920, height: 1080, ratio: 1 }) / (1920 / 531) - 1) < .06);
});
