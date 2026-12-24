// What the store remembers. The bag and settings last between visits; delivery
// details last only until the tab closes or the order is placed.
import { cleanBag } from './logic.js';

const KEY = 'odogwu-kicks';
const read = (box, key) => { try { return JSON.parse(box().getItem(key)) || {}; } catch { return {}; } };
const write = (box, key, value) => { try { box().setItem(key, JSON.stringify(value)); } catch { /* private mode: memory only */ } };
const long = () => localStorage, short = () => sessionStorage;

export const S = {
  bag: [], currency: 'USD', system: 'us', screen: null,
  form: {}, pay: 'card', order: null,
  size: null,                                  // last US size picked
  wall: 'all-shoes', colour: null, sizeOnly: null, sort: 'new',
  view: null, c: null, step: 0
};

export function recall() {
  const a = read(long, KEY);
  S.bag = cleanBag(a.bag);
  if (['USD', 'NGN'].includes(a.currency)) S.currency = a.currency;
  if (['us', 'uk', 'eu'].includes(a.system)) S.system = a.system;
  if (a.screen && typeof a.screen === 'object') S.screen = a.screen;
}
export function recallVisit() {
  const b = read(short, KEY);
  if (b.form && typeof b.form === 'object') S.form = b.form;
  if (['card', 'transfer', 'door'].includes(b.pay)) S.pay = b.pay;
  if (b.order?.number && cleanBag(b.order.bag).length) S.order = { ...b.order, bag: cleanBag(b.order.bag) };
}
export function save() {
  write(long, KEY, { bag: S.bag, currency: S.currency, system: S.system, screen: S.screen });
  write(short, KEY, { form: S.form, pay: S.pay, order: S.order });
}
export const isOurs = key => key === KEY;
