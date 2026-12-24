// Links, clicks and movement. Every screen has its own #link, so sharing, the back
// button and opening in a new tab all work.
import { WALLS, SIZES, byId, byLink } from './catalog.js';
import { money, addToBag, setQty, pairs, check, sizeFor, inStock, browse, FIELDS } from './logic.js';
import { scale, remember, shoeLength } from './life.js';
import { S, recall, recallVisit, save, isOurs } from './state.js';
import { Slot, still } from './stage.js';
import * as V from './views.js';

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const main = $('#main'), rail = $('#rail'), bagBox = $('#bag'), guideBox = $('#guide'), matchBox = $('#match');
const wait = ms => new Promise(r => setTimeout(r, ms));
let slots = [], stage = null, onScroll = null, carry = 0;

/* ---- movement between two states of the page ---- */
let marked = [], turnNo = 0;
const mark = (el, name) => { if (el) { el.style.viewTransitionName = name; marked.push(el); } };
const unmark = () => marked.splice(0).forEach(el => el.style.viewTransitionName = '');

async function move(kind, update, before, after) {
  if (!document.startViewTransition || still || document.hidden) return update();
  const no = ++turnNo;
  unmark();
  before?.();
  document.documentElement.dataset.vt = kind;
  const t = document.startViewTransition(async () => { unmark(); await update(); after?.(); });
  t.ready.catch(() => {});
  await t.finished.catch(() => {});
  if (no === turnNo) { unmark(); delete document.documentElement.dataset.vt; }
}

/* ---- links ---- */
const VIEWS = { home: V.home, shop: V.shop, product: V.product, life: V.life, checkout: V.checkout, order: V.order, lost: V.lost };

function read(link) {
  if (!link || link === 'home') return { view: 'home' };
  if (Object.hasOwn(WALLS, link)) return { view: 'shop', wall: link };
  const step = V.STEPS.findIndex(s => s[0] === link);
  if (step >= 0) return { view: 'checkout', step };
  if (link === 'order') return { view: 'order' };
  const big = link.endsWith('-life-size'), c = byLink(big ? link.slice(0, -10) : link);
  return c ? { view: big ? 'life' : 'product', c } : { view: 'lost' };
}
const here = () => location.hash.slice(1);
const swapLink = link => { try { history.replaceState(null, '', '#' + link); } catch { location.replace('#' + link); } };

const spots = {};              // where each screen was scrolled to, for the back button
let clicked = null, now = null, nav = 0;

async function go() {
  const link = here(), to = read(link), el = clicked, from = { view: S.view, c: S.c, wall: S.wall, link: now };
  const byClick = !!el, no = ++nav;
  clicked = null;
  if (link === now) return;
  if (to.view === 'checkout' && to.step && S.bag.length && Object.keys(check(S.form)).length) return location.replace('#checkout');
  if (now !== null) spots[now] = scrollY;
  openBag(false);

  const apply = async () => {
    if (no !== nav) return;
    now = link;
    if (to.wall && to.wall !== S.wall) { S.wall = to.wall; S.colour = null; }
    if (to.c) { S.c = to.c; if (!inStock(to.c, S.size)) S.size = S.sizeOnly && inStock(to.c, S.sizeOnly) ? S.sizeOnly : null; }
    if (to.view === 'life' && !S.size) S.size = [10, 9.5, 10.5, 9, 11].find(us => inStock(to.c, us));
    if (to.step != null) S.step = to.step;
    S.view = to.view;
    paint();
    scrollTo({ top: byClick ? 0 : spots[link] || 0, behavior: 'instant' });
    $('h1', main)?.focus({ preventScroll: true });
    if (to.view === 'product') await Promise.race([stage?.shown, wait(from.view === 'home' || from.view === 'shop' ? 350 : 0)]);
  };

  const tileOf = c => c && $(`.tile[data-id="${c.id}"]`, main);
  if (from.view === 'home' && to.view === 'shop' && el?.matches('.door')) {
    // The chosen door fills the screen, then settles as the first tile of its wall.
    if (!still) { el.classList.add('pick'); el.parentNode.classList.add('go'); await wait(560); }
    if (no !== nav) return;
    carry = slots.find(s => s.el.closest('.door') === el)?.ry || 0;
    S.colour = null; S.sizeOnly = null; S.sort = 'new';
    return move('door', apply,
      () => { mark(el, 'panel'); mark($('.slot', el), 'shoe'); mark($('.disp', el), 'word'); },
      () => { const t = $('.tile', main); mark(t, 'panel'); mark(t && $('.slot', t), 'shoe'); mark($('h1', main), 'word'); });
  }
  if (to.view === 'life' || from.view === 'life') {
    // The shoe grows to its real size, and back.
    const big = () => mark($('.life .slot, .stage .slot', main), 'shoe');
    carry = from.view === 'life' ? 0 : carry;
    return move(to.view === 'life' ? 'open' : 'close', apply, big, big);
  }
  if (to.view === 'product' && from.view !== 'product') {
    const t = el?.closest('.tile') || (el?.closest('.flag') ? $('.pin', main) : tileOf(to.c));
    const s = t && slots.find(x => t.contains(x.el));
    carry = s?.group ? s.ry % (Math.PI * 2) : 0;
    if (t) return move('open', apply,
      () => { if (t.matches('.tile')) mark(t, 'panel'); mark($('.slot', t), 'shoe'); },
      () => { mark($('.stage'), 'panel'); mark($('.stage .slot'), 'shoe'); mark($('.card'), 'card'); });
  }
  if (from.view === 'product' && (to.view === 'shop' || to.view === 'home')) {
    carry = stage?.ry % (Math.PI * 2) || 0;
    const seen = scrollY < innerHeight * .8;
    return move('close', apply, () => { if (seen) { mark($('.stage'), 'panel'); mark($('.stage .slot'), 'shoe'); } }, () => {
      const t = tileOf(from.c);
      if (!t || !seen) return;
      const r = t.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) t.scrollIntoView({ block: 'center', behavior: 'instant' });
      mark(t, 'panel'); mark($('.slot', t), 'shoe');
    });
  }
  if (from.view === 'product' && to.view === 'product') {
    carry = -.5;
    const inTile = el?.closest('.tile');
    return inTile ? move('open', apply, () => { mark(inTile, 'panel'); mark($('.slot', inTile), 'shoe'); }, () => { mark($('.stage'), 'panel'); mark($('.stage .slot'), 'shoe'); })
      : move('hop', apply, () => mark($('.stage .slot'), 'shoe'), () => mark($('.stage .slot'), 'shoe'));
  }
  if (from.view === 'shop' && to.view === 'shop') return move('sort', apply, markTiles, markTiles);
  return from.view ? move('page', apply) : apply();
}
const markTiles = () => $$('#tiles .tile').filter(t => { const r = t.getBoundingClientRect(); return r.bottom > -400 && r.top < innerHeight + 400; }).forEach(t => mark(t, 't-' + t.dataset.id));

/* ---- drawing a screen ---- */
const TITLES = { home: 'Odogwu Kicks', checkout: 'Checkout', order: 'Your order', lost: 'Page not found' };

function paint() {
  slots.forEach(s => s.stop());
  slots = []; stage = null; onScroll = null;
  main.classList.toggle('first', !document.body.dataset.view);
  main.innerHTML = VIEWS[S.view]();
  document.body.dataset.view = S.view;
  const title = S.view === 'shop' ? WALLS[S.wall] : S.view === 'product' ? S.c.shoe.name : S.view === 'life' ? `${S.c.shoe.name}, life size` : TITLES[S.view];
  document.title = S.view === 'home' ? title : `${title}, Odogwu Kicks`;
  for (const a of $$('nav a', rail)) here() === a.hash.slice(1) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (S.view === 'home') startHome();
  if (S.view === 'shop') startWall();
  if (S.view === 'product') startStage();
  if (S.view === 'life') startLife();
  if (S.view === 'order' && S.order) add($('.thanks .slot'), S.order.bag[0].id, { idle: .5, ry: -.5, drag: true });
}
const add = (el, id, o) => { const s = new Slot(el, id, o); slots.push(s); return s; };

function startHome() {
  const doors = $$('.door'), shoes = doors.map(d => add($('.slot', d), d.dataset.shoe, { ry: -.72, rx: .3, wide: innerWidth > 820 ? 1 : 1.5 }));
  const open = i => doors.forEach((d, k) => {
    d.classList.toggle('on', k === i);
    k === i ? shoes[k].turn(-.3, .12, 1.02) : shoes[k].turn(-.95, .3, .96);
  });
  setTimeout(() => doors[1].isConnected && !doors.some(d => d.matches(':hover')) && open(1), 900);
  doors.forEach((d, i) => {
    d.addEventListener('pointerenter', e => e.pointerType === 'mouse' && open(i));
    d.addEventListener('focus', () => open(i));
    d.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = d.getBoundingClientRect();
      shoes[i].turn(-.3 + ((e.clientX - r.left) / r.width - .5) * 1.3, .12 + ((e.clientY - r.top) / r.height - .5) * .25);
    });
  });
  showLife('ghost-lava', 10);
  const peek = $('.peek'), road = $('.ground', peek);
  const walk = () => {
    const r = peek.getBoundingClientRect(), q = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    road.scrollLeft = q * (road.scrollWidth - road.clientWidth);
  };
  // Load the big shoe before it is needed, so scrolling to it never stutters.
  const mine = big;
  setTimeout(() => peek.isConnected && !navigator.connection?.saveData && !mine.group && mine.show('ghost-lava'), 2600);
  const flag = $('.flag'), shoe = add($('.slot', flag), 'shadow-red', { speed: 5, ry: -.5 }), words = $$('.disp span', flag);
  onScroll = () => {
    const r = flag.getBoundingClientRect(), q = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    walk();
    if (r.top > innerHeight || r.bottom < 0) return;
    shoe.turn(-.5 + q * 6.9, .1 + Math.sin(q * Math.PI) * .5);
    if (!still) words.forEach((w, i) => w.style.transform = `translateX(${(q - .5) * (i ? 9 : -9)}vw)`);
  };
  onScroll();
}

function startWall() {
  $('.dots', $('#paint')).innerHTML = V.colourDots();
  const t = $('#tiles .lead, #tiles .s6');
  if (t) add($('.slot', t), t.dataset.id, { idle: .32, speed: 3, ry: carry });
  carry = 0;
}

function startStage() {
  const el = $('.stage .slot'), hint = $('.hint');
  stage = add(el, S.c.id, { drag: true, ry: carry, rest: -.5, onFail: () => { hint.innerHTML = '<button class="lnk" data-angle>See another angle</button>'; } });
  carry = 0;
  const mine = stage;
  mine.shown.then(ok => {
    if (!ok || mine.gone) return;
    hint.textContent = 'Drag to turn it';
    setTimeout(() => !el.classList.contains('used') && mine.turn(-.5, .2), 900);
  });
}

/* ---- real sizes ---- */
const ruler = () => ({ width: screen.width, height: screen.height, ratio: devicePixelRatio || 1, touch: matchMedia('(pointer: coarse)').matches });
let big = null;                // the shoe now drawn at life size

function measure() {
  const { perMm, matched } = scale(S.screen, ruler());
  document.documentElement.style.setProperty('--mm', perMm + 'px');
  const say = $('.life [data-match]');
  if (say) say.textContent = matched ? 'Exact on this screen' : 'Make it exact';
  if (big && !big.gone) { big.flat.unit = perMm * shoeLength(V.sizeOf(13)); big.turn(big.toRy); }
  return perMm;
}
function showLife(id, us) {
  const el = $('.track .slot', main), left = parseFloat(getComputedStyle($('.rule', main)).left) || 0;
  const fits = shoeLength(V.sizeOf(us)) / shoeLength(V.sizeOf(13));
  big = add(el, id, { rx: .035, ry: 0, zoom: fits, flat: { unit: 1, left, base: 26 }, onFail: () => $('.flip', main)?.remove() });
  measure();
}
const startLife = () => showLife(S.c.id, S.size);
function resizeLife() {
  const s = V.sizeOf(S.size), t = $('.track', main);
  $('.life h1').textContent = V.sizeName(S.size);
  $('.long').textContent = V.lengthLine(s);
  t.style.setProperty('--long', shoeLength(s));
  t.style.setProperty('--foot', s.cm * 10);
  $('.toes u').textContent = s.cm + ' cm foot';
  if (big && !big.gone) big.turn(0, big.toRx, shoeLength(s) / shoeLength(V.sizeOf(13)));
}
function flip(to) {
  $$('.flip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.flip === to));
  big.turn(0, to === 'top' ? 1.55 : .035);
}
function openMatch() {
  const start = measure();
  matchBox.innerHTML = V.match(innerWidth < 560);
  matchBox.showModal();
  $('#match-size').value = start;
  $('#match-size').focus();
}
matchBox.addEventListener('input', e => document.documentElement.style.setProperty('--mm', e.target.value + 'px'));
matchBox.addEventListener('close', measure);

/* ---- small updates that keep the screen in place ---- */
const relabel = () => {
  $$('[data-usd]').forEach(e => e.textContent = money(+e.dataset.usd, S.currency));
  $$('[data-currency]').forEach(b => b.setAttribute('aria-pressed', b.dataset.currency === S.currency));
};
const count = () => { const n = pairs(S.bag), e = $('#count'); e.textContent = n; e.hidden = !n; $('.bagbtn').setAttribute('aria-label', n ? `Bag, ${n} in it` : 'Bag, empty'); };
const say = text => { $('#live').textContent = ''; requestAnimationFrame(() => $('#live').textContent = text); };

function filter(change, focus) {
  move('sort', () => {
    slots.forEach(s => s.stop());
    slots = [];
    Object.assign(S, change);
    $('#tiles').innerHTML = V.tiles();
    $('#found').textContent = V.found();
    $('.tools .ways').innerHTML = V.colourDots();
    $('.tools [data-clear]').hidden = !S.colour && !S.sizeOnly;
    $('#by-size').value = S.sizeOnly || '';
    startWall();
    if (focus) $(focus)?.focus({ preventScroll: true });
  }, markTiles, markTiles);
  say(V.found());
}

function paintBuy() {
  $('.sizes').innerHTML = V.sizeButtons(S.c);
  const b = $('[data-add]');
  b.classList.remove('need');
  b.innerHTML = V.buyLabel(S.c);
  $$('.systems button').forEach(x => x.setAttribute('aria-pressed', x.dataset.system === S.system));
}

const reshoot = (el, id) => $$('img', el).forEach(m => m.src = V.src(id, m.dataset.view));

function recolour(c) {
  const lost = S.size && !inStock(c, S.size) ? V.sizeName(S.size) : '';
  if (lost) S.size = null;
  S.c = c;
  swapLink(now = c.link);
  $('.card .way').textContent = c.name;
  $$('.card .dot').forEach(d => d.setAttribute('aria-pressed', d.dataset.way === c.id));
  paintBuy();
  $('.note').textContent = lost ? `${lost} is sold out in this colour` : '';
  reshoot($('.stage .slot'), c.id);
  if (!stage.gone) stage.show(c.id, true);
  reshoot($('.angles'), c.id);
}

function recolourTile(t, c) {
  t.dataset.id = c.id;
  $('.open', t).href = '#' + c.link;
  $('.open', t).setAttribute('aria-label', `${c.shoe.brand} ${c.shoe.name}, ${c.name}`);
  $('.way', t).textContent = c.name;
  $$('.dot', t).forEach(d => d.setAttribute('aria-pressed', d.dataset.way === c.id));
  const pic = $('.slot', t), live = slots.find(s => s.el === pic);
  if (live?.group) { live.show(c.id, true); return reshoot(pic, c.id); }
  pic.classList.add('swap');
  setTimeout(() => { reshoot(pic, c.id); pic.classList.remove('swap'); }, 260);
}

/* ---- bag ---- */
let back = null;
function openBag(open) {
  if (open === document.body.classList.contains('bagopen')) return;
  document.body.classList.toggle('bagopen', open);
  bagBox.inert = !open; main.inert = rail.inert = open;
  if (open) { back = document.activeElement; paintBag(); $('[data-bag]', bagBox).focus({ preventScroll: true }); }
  else if (back?.isConnected) back.focus({ preventScroll: true });
}
const paintBag = () => { bagBox.innerHTML = V.bag(); count(); };

function addPair() {
  const c = S.c;
  if (!S.size) {
    const b = $('[data-add]'), box = $('.sizes');
    b.textContent = 'Pick a size first';
    b.classList.add('need');
    box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge');
    box.scrollIntoView({ block: 'nearest' });
    $('button:not(:disabled)', box).focus({ preventScroll: true });
    return say('Pick a size first');
  }
  const was = pairs(S.bag);
  S.bag = addToBag(S.bag, c.id, S.size);
  save();
  say(pairs(S.bag) > was ? `${c.shoe.name} added to your bag` : 'You already have the most we allow in that size');
  const line = () => $(`[data-line="${c.id}-${S.size}"] img`, bagBox);
  // The shoe itself shrinks into its line in the bag.
  document.body.classList.add('now');
  move('add', () => openBag(true), () => scrollY < innerHeight * .8 && mark($('.stage .slot'), 'shoe'),
    () => { line()?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); if (scrollY < innerHeight * .8) mark(line(), 'shoe'); mark(bagBox, 'bag'); })
    .finally?.(() => document.body.classList.remove('now'));
  if (still || !document.startViewTransition) document.body.classList.remove('now');
}

/* ---- size guide ---- */
function openGuide() {
  guideBox.innerHTML = V.guide();
  guideBox.showModal();
  $('#foot').focus();
}
guideBox.addEventListener('click', e => e.target === guideBox && guideBox.close());
guideBox.addEventListener('input', e => {
  const raw = e.target.value.replace(',', '.').trim(), cm = parseFloat(raw), s = sizeFor(cm);
  $$('tr', guideBox).forEach(r => r.classList.toggle('hit', !!s && +r.dataset.us === s.us));
  $('#advice').textContent = !raw ? 'Stand on paper, mark your heel and longest toe, and measure between them.'
    : s ? `Try US ${s.us}, UK ${s.uk} or EU ${s.eu}.` : cm > 31 ? 'That is longer than our biggest size, US 13.' : 'Type a length in centimetres, such as 27.';
});

/* ---- clicks, typing, scrolling ---- */
addEventListener('click', e => {
  const b = e.target.closest('a, button, [data-bag]');
  if (!b) return;
  const d = b.dataset;
  if (b.matches('a[href^="#"]')) {
    if ('skip' in d) { e.preventDefault(); return $('h1', main)?.focus(); }
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    clicked = b;
    if (b.hash.slice(1) === (here() || 'home')) { clicked = null; openBag(false); scrollTo({ top: 0 }); e.preventDefault(); }
  }
  else if (d.colour) {
    filter({ colour: S.colour === d.colour ? null : d.colour }, `${b.closest('#paint') ? '#paint' : '.tools'} [data-colour="${d.colour}"]`);
  }
  else if ('clear' in d) filter({ colour: null, sizeOnly: null }, '#main h1');
  else if (d.way) { const c = byId(d.way), t = b.closest('.tile'); t ? recolourTile(t, c) : c !== S.c && recolour(c); }
  else if (d.size) { S.size = +d.size; paintBuy(); $('.note').textContent = ''; $(`[data-size="${S.size}"]`).focus({ preventScroll: true }); if (S.view === 'life') resizeLife(); }
  else if (d.system) { S.system = d.system; save(); paintBuy(); if (S.view === 'life') resizeLife(); }
  else if (d.flip) flip(d.flip);
  else if ('match' in d) openMatch();
  else if ('shut' in d) matchBox.close();
  else if ('matched' in d) { S.screen = remember(+$('#match-size').value, ruler()); save(); matchBox.close(); }
  else if ('add' in d) addPair();
  else if ('next' in d) {
    const list = browse(S.wall, { colour: S.colour, size: S.sizeOnly, sort: S.sort }), at = list.indexOf(S.c);
    const all = at < 0 ? browse('all-shoes') : list, next = all[(all.indexOf(S.c) + 1) % all.length];
    if (next === S.c) { const every = browse('all-shoes'); clicked = b; location.hash = every[(every.indexOf(S.c) + 1) % every.length].link; }
    else { clicked = b; location.hash = next.link; }
  }
  else if ('angle' in d) { const m = $('.stage .slot img'), order = ['side', 'quarter', 'back', 'top']; m.dataset.view = order[(order.indexOf(m.dataset.view) + 1) % 4]; reshoot($('.stage .slot'), S.c.id); }
  else if (d.stars) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('[data-stars]').forEach(x => x.setAttribute('aria-pressed', on && x === b));
    $('.revs').innerHTML = V.reviewList(S.c.shoe, on ? +d.stars : 0);
  }
  else if (d.qty) {
    S.bag = setQty(S.bag, +d.i, +d.qty);
    save(); paintBag();
    ($(`.qty [data-i="${d.i}"]:not(:disabled)`, bagBox) || $('[data-bag]', bagBox)).focus();
    if (S.view === 'checkout') paint();
  }
  else if (d.bag) openBag(d.bag === '1');
  else if (d.currency) { S.currency = d.currency; save(); relabel(); }
  else if ('guide' in d) openGuide();
  else if ('sample' in d) for (const f of FIELDS) { const i = $('#f-' + f.key); i.value = S.form[f.key] = f.sample; i.removeAttribute('aria-invalid'); $('#e-' + f.key).textContent = ''; save(); }
  else if ('place' in d) {
    S.order = { number: 'OK-' + (1000 + Math.floor(Math.random() * 9000)), bag: S.bag, form: S.form, pay: S.pay };
    S.bag = []; S.form = {};
    save(); count();
    clicked = b;
    location.replace('#order');
  }
});

main.addEventListener('submit', e => {
  e.preventDefault();
  const bad = check(S.form);
  for (const { key } of FIELDS) { $('#f-' + key).setAttribute('aria-invalid', !!bad[key]); $('#e-' + key).textContent = bad[key] || ''; }
  const first = Object.keys(bad)[0];
  if (first) return $('#f-' + first).focus();
  clicked = e.submitter || $('#delivery .btn');
  location.hash = 'checkout-payment';
});
main.addEventListener('input', e => {
  const { id, name, value } = e.target;
  if (e.target.closest('#delivery')) {
    S.form = { ...S.form, [name]: value };
    if (e.target.getAttribute('aria-invalid') === 'true' && !check(S.form)[name]) { e.target.setAttribute('aria-invalid', 'false'); $('#e-' + name).textContent = ''; }
    save();
  }
  if (name === 'pay') { S.pay = value; save(); }
  if (id === 'by-size') filter({ sizeOnly: +value || null });
  if (id === 'by-sort') filter({ sort: value });
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !guideBox.open && !matchBox.open) openBag(false); });
addEventListener('resize', () => measure());
addEventListener('scroll', () => onScroll?.(), { passive: true });
addEventListener('hashchange', go);
addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.add('nopic'); }, true);
addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.remove('nopic'); }, true);
// The same bag in every open tab.
addEventListener('storage', e => { if (!isOurs(e.key)) return; recall(); paintBag(); relabel(); if (S.view === 'checkout') paint(); });
matchMedia('(max-width: 820px)').addEventListener('change', e => { const r = $('.right'); if (r) r.open = !e.matches; });

try { history.scrollRestoration = 'manual'; } catch {}
recall();
recallVisit();
paintBag();
relabel();
go();
