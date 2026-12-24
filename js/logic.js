// Shop rules with no page code in them, so they can be tested on their own.
import { COLOURWAYS, SIZES, byId } from './catalog.js';

export const RATE = 1500;      // sample rate: naira for one dollar
export const DELIVERY = 12;    // dollars, flat
export const MOST = 5;         // most pairs of one size in one order

export const money = (usd, currency = 'USD') =>
  currency === 'NGN' ? '₦' + (usd * RATE).toLocaleString('en-US') : '$' + usd.toLocaleString('en-US');

export const inWall = wall => COLOURWAYS.filter(c =>
  wall === 'all-shoes' || (wall === 'new-drops' ? c.shoe.isNew : c.shoe.sport === wall));

export const inStock = (c, us) => SIZES.some(s => s.us === us) && !c.gone.includes(us);
export const soldOut = c => SIZES.every(s => c.gone.includes(s.us));

export function browse(wall, { colour = null, size = null, sort = 'new' } = {}) {
  const list = inWall(wall).filter(c => (!colour || c.colours.includes(colour)) && (!size || inStock(c, size)));
  if (sort === 'low') list.sort((a, b) => a.shoe.usd - b.shoe.usd);
  if (sort === 'high') list.sort((a, b) => b.shoe.usd - a.shoe.usd);
  return list;
}

// Tile widths on a six-column wall, chosen so that no row is left with a hole.
export function layout(n) {
  if (n === 1) return ['s6'];
  if (n === 2 || n === 4) return Array(n).fill('s3');
  if (n < 1) return [];
  const rest = n - 3, wide = { 0: 0, 1: 4, 2: 2 }[rest % 3];
  return ['lead', 's2', 's2', ...Array(rest - wide).fill('s2'), ...Array(wide).fill('s3')];
}

/* The bag is a list of { id, size, qty }. */
const same = (a, b) => a.id === b.id && a.size === b.size;

export function cleanBag(raw) {
  const bag = [];
  for (const l of Array.isArray(raw) ? raw : []) {
    const c = l && byId(l.id), size = Number(l?.size), qty = Math.min(MOST, Math.floor(Number(l?.qty)));
    if (c && inStock(c, size) && qty > 0 && !bag.some(x => same(x, { id: l.id, size }))) bag.push({ id: l.id, size, qty });
  }
  return bag;
}

export function addToBag(bag, id, size) {
  const c = byId(id);
  if (!c || !inStock(c, size)) return bag;
  return bag.some(l => same(l, { id, size }))
    ? bag.map(l => same(l, { id, size }) ? { ...l, qty: Math.min(MOST, l.qty + 1) } : l)
    : [...bag, { id, size, qty: 1 }];
}

export const setQty = (bag, i, qty) =>
  qty < 1 ? bag.filter((_, k) => k !== i) : bag.map((l, k) => k === i ? { ...l, qty: Math.min(MOST, qty) } : l);

export const pairs = bag => bag.reduce((n, l) => n + l.qty, 0);
export const subtotal = bag => bag.reduce((n, l) => n + l.qty * byId(l.id).shoe.usd, 0);
export const total = bag => bag.length ? subtotal(bag) + DELIVERY : 0;

/* Checkout */
export const FIELDS = [
  { key: 'name', label: 'Full name', fill: 'name', sample: 'Ada Obi' },
  { key: 'email', label: 'Email', fill: 'email', type: 'email', sample: 'ada@example.com' },
  { key: 'phone', label: 'Phone', fill: 'tel', type: 'tel', sample: '0800 555 0142' },
  { key: 'address', label: 'Street address', fill: 'street-address', sample: '14 Sample Street' },
  { key: 'city', label: 'City', fill: 'address-level2', sample: 'Lagos' },
  { key: 'country', label: 'Country', fill: 'country-name', sample: 'Nigeria' }
];

export function check(form) {
  const bad = {};
  for (const { key, label } of FIELDS) {
    const v = String(form?.[key] ?? '').trim();
    if (!v) bad[key] = `Add your ${label.toLowerCase()}`;
    else if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad[key] = 'This email looks incomplete';
    else if (key === 'phone' && v.replace(/\D/g, '').length < 7) bad[key] = 'This number looks too short';
  }
  return bad;
}

/* Reviews */
export function rating(reviews) {
  const n = reviews.length || 1;
  return {
    average: (reviews.reduce((a, r) => a + r.stars, 0) / n).toFixed(1),
    counts: [5, 4, 3, 2, 1].map(stars => ({ stars, n: reviews.filter(r => r.stars === stars).length })),
    fit: reviews.reduce((a, r) => a + r.fit, 0) / n
  };
}

// The size for a foot length: the first one at least that long.
export const sizeFor = cm => cm >= 22 ? SIZES.find(s => s.cm >= cm) || null : null;
