// The HTML of every screen. Nothing here changes state.
import { SPORTS, WALLS, SIZES, COLOURS, SHOES, COLOURWAYS, FLAGSHIP, byId } from './catalog.js';
import { money, browse, layout, inStock, soldOut, pairs, subtotal, total, rating, FIELDS, DELIVERY, MOST } from './logic.js';
import { shoeLength, heel, CARD } from './life.js';
import { S } from './state.js';

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const cash = usd => `<span data-usd="${usd}">${money(usd, S.currency)}</span>`;
export const src = (id, view = 'side') => `shots/${id}-${view}.webp`;
const photo = (id, view, lazy) =>
  `<img src="${src(id, view)}" data-view="${view || 'side'}" width="1200" height="900" alt="" draggable="false"${lazy ? ' loading="lazy"' : ''}>`;
export const sizeName = us => { const s = SIZES.find(x => x.us === us); return `${S.system.toUpperCase()} ${s[S.system]}`; };
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
// Biggest lettering that still fits the longest word in `room` percent of the width.
const fit = (name, room) => Math.min(14.6, room / (Math.max(...name.split(' ').map(w => w.length)) * .77)).toFixed(2);

const dots = c => c.shoe.colourways.map(o =>
  `<button class="dot" data-way="${o.id}" aria-pressed="${o === c}" aria-label="${o.name}" style="--c:${o.dot}"></button>`).join('');

const DOORS = { running: ['pure-fern', '#f7f7f5'], basketball: ['shadow-red', '#efefec'], training: ['oly', '#e6e6e2'] };

// The page ends on the name, with a shoe standing on its low letters.
const LAST = 'blur-yellow';
export const footer = () => `<footer>
  <div class="notes">
    <p><b>A demo store.</b> Prices, stock, new drops and reviews are samples. Naira is a sample ₦1,500 to $1. No order is real.</p>
    <p><b>Sizes.</b> Life-size lengths are estimated from the foot each size fits. <button class="lnk" data-guide>Size guide</button></p>
    <p><b>Credits.</b> Not linked to the brands shown; their names belong to them. Shoe scans by Google Research, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, resized and relit.</p>
  </div>
  <div class="sign"><p class="disp" aria-hidden="true"><svg class="o" viewBox="0 0 260 200" aria-hidden="true"><path fill-rule="evenodd" d="M130 0C226 0 260 28 260 100S226 200 130 200S0 172 0 100S34 0 130 0ZM105 77C126 74 138 45 174 44C207 43 226 66 225 95C224 131 198 153 164 152C140 151 126 138 101 137ZM89 77C66 71 35 77 34 107C33 139 62 145 85 138Z"/></svg>dogwu <span>Kicks</span></p>
    <a href="#${byId(LAST).link}" aria-label="See the ${byId(LAST).shoe.brand} ${byId(LAST).shoe.name}">${photo(LAST, 'side', true)}</a></div></footer>`;

const tile = (c, span, i) => `<article class="tile ${span}" data-id="${c.id}">
  <a class="open" href="#${c.link}" aria-label="${c.shoe.brand} ${c.shoe.name}, ${c.name}"><span class="pic slot">${photo(c.id, 'side', i > 5)}${photo(c.id, 'quarter', true)}</span></a>
  <div class="inf"><span><b>${c.shoe.name}</b><span class="mut way">${c.name}</span></span>${cash(c.shoe.usd)}</div>
  <div class="low">${c.shoe.colourways.length > 1 ? `<div class="dots small" role="group" aria-label="Colourways of ${c.shoe.name}">${dots(c)}</div>` : ''}${soldOut(c) ? '<span>Sold out</span>' : c.shoe.isNew ? '<span>New drop</span>' : ''}</div>
</article>`;

export function home() {
  const fresh = ['crazy8', 'pure-blue'].map(byId);
  return `<h1 class="sr" tabindex="-1">Odogwu Kicks. Pick your sport.</h1>
  <section class="doors" aria-label="Pick your sport">${Object.entries(DOORS).map(([k, [id, ground]], i) => {
    const c = byId(id);
    return `<a class="door${i === 1 ? ' on' : ''}" href="#${k}" data-shoe="${id}" style="--ground:${ground};--i:${i}" aria-label="Shop ${WALLS[k].toLowerCase()}">
      <span class="disp">${SPORTS[k].door}</span><span class="slot">${photo(id, 'quarter')}</span>
      <span class="cap"><span>${c.shoe.brand} ${c.shoe.name}</span><span>${plural(browse(k).length, 'colourway')}</span></span></a>`;
  }).join('')}</section>
  <section class="flag"><div class="pin">
    <h2 class="disp"><span>Crazy </span><span>Shadow 2</span></h2>
    <div class="slot">${photo(FLAGSHIP.id, 'side', true)}</div>
    <p class="say">New this week. ${FLAGSHIP.shoe.line}</p>
    <a class="btn" href="#${FLAGSHIP.link}">See it up close, ${cash(FLAGSHIP.shoe.usd)}</a>
  </div></section>
  ${peek()}
  <section class="fresh"><div class="head"><h2 class="disp">New drops</h2><a class="lnk" href="#new-drops">See all ${browse('new-drops').length}</a></div>
    <div class="wall">${fresh.map(c => tile(c, 's3', 9)).join('')}</div></section>${footer()}`;
}

const colourDots = () => {
  const open = new Set(browse(S.wall, { size: S.sizeOnly }).flatMap(c => c.colours));
  return Object.entries(COLOURS).map(([k, [name, hex]]) =>
    `<button class="dot" data-colour="${k}" aria-pressed="${S.colour === k}" aria-label="${name}" ${open.has(k) || S.colour === k ? '' : 'disabled'} style="--c:${hex}"></button>`).join('');
};
export { colourDots };

export function tiles() {
  const list = browse(S.wall, { colour: S.colour, size: S.sizeOnly, sort: S.sort }), spans = layout(list.length);
  if (!list.length) return `<div class="none"><p>No ${[S.colour && COLOURS[S.colour][0].toLowerCase(), S.wall === 'all-shoes' ? 'shoes' : S.wall === 'new-drops' ? 'new drops' : WALLS[S.wall].toLowerCase() + ' shoes'].filter(Boolean).join(' ')}${S.sizeOnly ? ` in ${sizeName(S.sizeOnly)}` : ''} right now.</p><button class="btn" data-clear>Show them all</button></div>`;
  const odd = spans[0] === 'lead' && list.length % 2 === 0; // on phones the last tile fills its row
  return `<div class="wall">${list.map((c, i) => tile(c, spans[i] + (odd && i === list.length - 1 ? ' tail' : ''), i)).join('')}</div>`;
}
export const found = () => plural(browse(S.wall, { colour: S.colour, size: S.sizeOnly }).length, 'colourway');

export const shop = () => `<section class="shop"><div class="head"><h1 class="disp" tabindex="-1">${WALLS[S.wall]}</h1><p class="mut" id="found">${found()}</p></div>
  <div class="tools"><div class="dots ways" role="group" aria-label="Filter by colour">${colourDots()}</div>
    <label>Size <select id="by-size"><option value="">Any</option>${SIZES.map(s => `<option value="${s.us}" ${s.us === S.sizeOnly ? 'selected' : ''}>${sizeName(s.us)}</option>`).join('')}</select></label>
    <label>Sort <select id="by-sort">${[['new', 'Newest'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map(([v, n]) => `<option value="${v}" ${v === S.sort ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button class="lnk" data-clear ${S.colour || S.sizeOnly ? '' : 'hidden'}>Clear filters</button></div>
  <div id="tiles">${tiles()}</div>
  ${S.wall === 'all-shoes' ? '' : `<p class="all"><a class="lnk" href="#all-shoes">See all ${COLOURWAYS.length} colourways</a></p>`}</section>${footer()}`;

/* ---- one shoe ---- */
export const lifeLink = c => c.link + '-life-size';
export const sizeButtons = c => SIZES.map(s => {
  const gone = !inStock(c, s.us);
  return `<button data-size="${s.us}" aria-pressed="${S.size === s.us && !gone}" aria-label="${sizeName(s.us)}${gone ? ', sold out' : ''}" ${gone ? 'disabled' : ''}>${s[S.system]}</button>`;
}).join('');

export const buyLabel = c => soldOut(c) ? 'Sold out in this colour'
  : S.size && inStock(c, S.size) ? `Add ${sizeName(S.size)}, ${cash(c.shoe.usd)}` : `Add to bag, ${cash(c.shoe.usd)}`;

const starRow = n => `<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;

export const reviewList = (shoe, only) => shoe.reviews.filter(r => !only || r.stars === only).map(r =>
  `<figure>${starRow(r.stars)}<blockquote>${r.text}</blockquote><figcaption>${r.name}<span class="mut">${{ '-1': 'Runs small', 0: 'True to size', 1: 'Runs large' }[r.fit]}</span></figcaption></figure>`).join('');

function reviews(shoe) {
  const r = rating(shoe.reviews);
  return `<section class="reviews" aria-labelledby="said"><h2 class="disp" id="said">What ${SPORTS[shoe.sport].people} say</h2>
  <div class="score"><div><p class="disp big">${r.average}</p><p class="mut">out of 5, from ${shoe.reviews.length} sample reviews</p></div>
    <div class="bars" role="group" aria-label="Show reviews by stars">${r.counts.map(({ stars, n }) =>
      `<button data-stars="${stars}" aria-pressed="false" aria-label="${stars} stars, ${plural(n, 'review')}" ${n ? '' : 'disabled'}><span>${stars}</span><i><b style="width:${n / shoe.reviews.length * 100}%"></b></i><span>${n}</span></button>`).join('')}</div>
    <div class="fit" role="img" aria-label="Fit: ${r.fit < -.1 ? 'a little small' : r.fit > .1 ? 'a little large' : 'true to size'}"><p><b>${r.fit < -.1 ? 'Fits a little small' : r.fit > .1 ? 'Fits a little large' : 'Fits true to size'}</b></p><i><b style="left:${50 + r.fit * 50}%"></b></i><p class="mut"><span>Small</span><span>Large</span></p></div></div>
  <div class="revs">${reviewList(shoe)}</div></section>`;
}

export function product() {
  const c = S.c, { shoe } = c;
  const more = [...SHOES.filter(s => s.sport === shoe.sport && s !== shoe), ...SHOES.filter(s => s.sport !== shoe.sport)].slice(0, 3).map(s => s.colourways[0]);
  return `<section class="stage" aria-label="${shoe.brand} ${shoe.name}">
    <h1 class="disp" tabindex="-1" style="--fit:${fit(shoe.name, 60)}cqw;--fitphone:${fit(shoe.name, 90)}cqw">${shoe.name}</h1>
    <div class="slot" role="img" aria-label="${shoe.name} in 3D. Use the left and right arrow keys to turn it.">${photo(c.id)}</div>
    <p class="hint mut">Loading the 3D shoe</p>
    <a class="real" href="#${lifeLink(c)}">See it life size</a>
    <div class="hop"><a href="#${S.wall}">Back to the wall</a><button data-next>Next shoe</button></div>
    <div class="card">
      <div class="row"><span>${shoe.brand}</span>${cash(shoe.usd)}</div>
      <div><h2 class="way">${c.name}</h2><div class="dots" role="group" aria-label="Colourway">${dots(c)}</div></div>
      <div><div class="row small"><h2 id="sz">Size</h2><div class="systems" role="group" aria-label="Size system">${['us', 'uk', 'eu'].map(k => `<button data-system="${k}" aria-pressed="${S.system === k}">${k.toUpperCase()}</button>`).join('')}</div><button class="lnk" data-guide>Size guide</button></div>
        <div class="sizes" role="group" aria-labelledby="sz">${sizeButtons(c)}</div><p class="note" role="status"></p></div>
      <button class="btn" data-add ${soldOut(c) ? 'disabled' : ''}>${buyLabel(c)}</button>
    </div></section>
  <p class="line">${shoe.line}</p>
  <section class="angles" aria-label="More angles">${['quarter', 'back', 'top', 'side'].map(v => `<div class="pic">${photo(c.id, v, true)}</div>`).join('')}</section>
  ${reviews(shoe)}
  <section class="fresh"><div class="head"><h2 class="disp">Keep looking</h2><a class="lnk" href="#${shoe.sport}">All ${WALLS[shoe.sport].toLowerCase()}</a></div><div class="wall three">${more.map(m => tile(m, 's2', 9)).join('')}</div></section>${footer()}`;
}

/* ---- a shoe at its real size ---- */
const cm = mm => (mm / 10).toFixed(1).replace('.0', '');
export const sizeOf = us => SIZES.find(s => s.us === us);
export const lengthLine = s => `About ${cm(shoeLength(s))} cm long`;
const LONGEST = shoeLength(SIZES.at(-1));

// The shoe, a ruler in real centimetres and the foot it fits. --mm is set by the page.
const ground = (c, s, lazy) => `<div class="track" style="--longest:${LONGEST};--long:${shoeLength(s)};--foot:${s.cm * 10};--tall:${c.shoe.sport === 'basketball' ? .16 : .255}">
  <div class="slot">${photo(c.id, 'side', lazy)}</div>
  <div class="rule" aria-hidden="true"><i class="toes" style="left:calc(var(--mm) * ${heel})"><u>${s.cm} cm foot</u></i>${[0, 5, 10, 15, 20, 25, 30, 35].map(n => `<b style="left:calc(var(--mm) * ${n * 10})">${n}${n ? '' : ' cm'}</b>`).join('')}</div></div>`;

export const life = () => {
  const c = S.c, s = sizeOf(S.size);
  return `<section class="life" aria-label="${c.shoe.name} at life size">
    <div class="lifetop"><div class="chips"><a class="real" href="#${c.link}">Back to the shoe</a><p class="long">${lengthLine(s)}</p><button data-match></button></div>
      <h1 class="disp" tabindex="-1">${sizeName(s.us)}</h1></div>
    <div class="ground" tabindex="0" role="img" aria-label="${c.shoe.name} drawn at its real size above a ruler">${ground(c, s)}</div>
    <div class="lifebar"><div class="flip" role="group" aria-label="View"><button data-flip="side" aria-pressed="true">Side</button><button data-flip="top" aria-pressed="false">Top</button></div>
      <div class="sizes" role="group" aria-label="Size">${sizeButtons(c)}</div><p class="note sr" role="status"></p>
      <div class="systems" role="group" aria-label="Size system">${['us', 'uk', 'eu'].map(k => `<button data-system="${k}" aria-pressed="${S.system === k}">${k.toUpperCase()}</button>`).join('')}</div>
      <button class="btn" data-add>${buyLabel(c)}</button></div></section>`;
};

// On the home page one shoe walks in at its real size, over the words.
const peek = () => {
  const c = byId('ghost-lava'), s = sizeOf(10);
  return `<section class="peek"><div class="pin"><h2 class="disp">Life size</h2><div class="ground">${ground(c, s, true)}</div>
    <div class="ask"><p>A US 10 at about its real size. Hold your own shoe up to the screen.</p><a class="btn" href="#${lifeLink(c)}">Try your size</a></div></div></section>`;
};

export const match = tall => `<div class="top"><h2 class="disp">Match your screen</h2><button class="lnk" data-shut>Cancel</button></div>
  <p>Hold any bank card flat against the black one. Slide until the ${tall ? 'sides' : 'left and right edges'} line up.</p>
  <div class="cardroom"><div class="plate" style="width:calc(var(--mm) * ${CARD[tall ? 1 : 0]});aspect-ratio:${tall ? CARD[1] / CARD[0] : CARD[0] / CARD[1]}"><i></i></div></div>
  <input type="range" id="match-size" aria-label="Card size" min="2.6" max="9" step="0.01">
  <div class="acts"><button class="btn" data-matched>They line up</button><p class="mut">Bank cards are the same size everywhere. Nothing is scanned.</p></div>`;

/* ---- bag ---- */
const lines = (bag, edit) => `<ul class="lines">${bag.map((l, i) => {
  const c = byId(l.id);
  return `<li data-line="${l.id}-${l.size}"><a href="#${c.link}" tabindex="-1" aria-hidden="true">${photo(l.id)}</a><div><a class="nm" href="#${c.link}">${c.shoe.name}</a><span class="mut">${c.name}</span><span class="mut">${sizeName(l.size)}${edit ? '' : `, ${plural(l.qty, 'pair')}`}</span>${edit
    ? `<div class="qty"><button data-qty="${l.qty - 1}" data-i="${i}" aria-label="${l.qty > 1 ? 'One fewer' : 'Remove'}, ${c.shoe.name}">−</button><span aria-label="Quantity">${l.qty}</span><button data-qty="${l.qty + 1}" data-i="${i}" aria-label="One more, ${c.shoe.name}" ${l.qty >= MOST ? 'disabled' : ''}>+</button><button class="lnk" data-qty="0" data-i="${i}" aria-label="Remove ${c.shoe.name}">Remove</button></div>${l.qty >= MOST ? `<span class="mut">${MOST} pairs is the most per size</span>` : ''}` : ''}</div>${cash(l.qty * c.shoe.usd)}</li>`;
}).join('')}</ul>`;

const sums = bag => `<div class="sum mut"><span>Subtotal</span>${cash(subtotal(bag))}</div><div class="sum mut"><span>Delivery</span>${cash(DELIVERY)}</div><div class="sum"><span>Total</span>${cash(total(bag))}</div>`;

export const bag = () => `<div class="top"><h2 class="disp">Your bag</h2><button class="lnk" data-bag="0">Close</button></div>${S.bag.length
  ? `${lines(S.bag, true)}<div class="sum"><span>Subtotal</span>${cash(subtotal(S.bag))}</div><p class="mut">Delivery is ${cash(DELIVERY)}, added at checkout.</p><a class="btn" href="#checkout">Go to checkout</a>`
  : `<p class="mut">Nothing in here yet.</p><a class="btn" href="#all-shoes">Find a pair</a>`}`;

/* ---- checkout ---- */
export const STEPS = [['checkout', 'Delivery'], ['checkout-payment', 'Payment'], ['checkout-review', 'Review']];
export const PAY = {
  card: ['Card', 'A real store would open a secure card form here.'],
  transfer: ['Bank transfer', 'A real store would show its account number here.'],
  door: ['Pay on delivery', 'Pay when the shoes reach you.']
};
const address = f => FIELDS.map(({ key }) => esc(f?.[key])).join('<br>');

const body = [
  () => `<form id="delivery" novalidate>${FIELDS.map(f => `<label class="field ${f.key}" for="f-${f.key}">${f.label}<input id="f-${f.key}" name="${f.key}" type="${f.type || 'text'}" autocomplete="${f.fill}" value="${esc(S.form[f.key])}" aria-describedby="e-${f.key}"><em id="e-${f.key}"></em></label>`).join('')}
    <p class="mut wide">What you type stays in this browser tab.</p><div class="acts wide"><button class="btn">Continue to payment</button><button type="button" class="lnk" data-sample>Use sample details</button></div></form>`,
  () => `<fieldset class="pays"><legend class="sr">Payment method</legend>${Object.entries(PAY).map(([k, [n, d]]) => `<label><input type="radio" name="pay" value="${k}" ${S.pay === k ? 'checked' : ''}><span><b>${n}</b><span class="mut">${d}</span></span></label>`).join('')}</fieldset>
    <p class="mut">This is a demo. No money moves and no card number is needed.</p><div class="acts"><a class="btn" href="#checkout-review">Continue to review</a><a class="lnk" href="#checkout">Back to delivery</a></div>`,
  () => `<dl class="facts"><div><dt>Deliver to</dt><dd>${address(S.form)}</dd><dd><a class="lnk" href="#checkout" aria-label="Change delivery details">Change</a></dd></div><div><dt>Pay with</dt><dd>${PAY[S.pay][0]}</dd><dd><a class="lnk" href="#checkout-payment" aria-label="Change payment method">Change</a></dd></div></dl>
    <div class="acts"><button class="btn" data-place>Place demo order, ${cash(total(S.bag))}</button></div>`
];

export function checkout() {
  if (!S.bag.length) return `<section class="blank"><h1 class="disp" tabindex="-1">Empty bag</h1><p>Add a pair and checkout opens here.</p><a class="btn" href="#all-shoes">Find a pair</a></section>`;
  return `<section class="pay"><div class="left"><h1 class="disp" tabindex="-1">${STEPS[S.step][1]}</h1>
    <ol class="steps">${STEPS.map(([, n], i) => `<li class="${i <= S.step ? 'on' : ''}" ${i === S.step ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>${body[S.step]()}</div>
    <details class="right" ${innerWidth > 820 ? 'open' : ''}><summary><span>Your order, ${plural(pairs(S.bag), 'pair')}</span>${cash(total(S.bag))}</summary>${lines(S.bag)}${sums(S.bag)}</details></section>`;
}

export function order() {
  const o = S.order;
  if (!o) return `<section class="blank"><h1 class="disp" tabindex="-1">No order yet</h1><p>When you place a demo order, its summary shows here.</p><a class="btn" href="#all-shoes">Find a pair</a></section>`;
  return `<section class="thanks"><h1 class="disp" tabindex="-1">${pairs(o.bag) > 1 ? "They're all yours" : "They're yours"}</h1>
    <div class="slot">${photo(o.bag[0].id)}</div>
    <div class="slip"><p><b>Demo order ${esc(o.number)}</b><br>No money moved and nothing will ship.</p>${lines(o.bag)}${sums(o.bag)}
      <dl class="facts"><div><dt>Deliver to</dt><dd>${address(o.form)}</dd></div><div><dt>Pay with</dt><dd>${PAY[o.pay]?.[0] || ''}</dd></div></dl><a class="btn" href="#home">Back to the store</a></div></section>${footer()}`;
}

export const lost = () => `<section class="blank"><h1 class="disp" tabindex="-1">Not here</h1><p>That link doesn't match a shoe or a page in this store.</p><a class="btn" href="#all-shoes">See all shoes</a></section>`;

export const guide = () => `<form method="dialog"><div class="top"><h2 class="disp">Size guide</h2><button class="lnk">Close</button></div></form>
  <label class="field" for="foot">Foot length in cm<input id="foot" inputmode="decimal" autocomplete="off" placeholder="27"></label><p id="advice" role="status">Stand on paper, mark your heel and longest toe, and measure between them.</p>
  <table><thead><tr><th scope="col">US</th><th scope="col">UK</th><th scope="col">EU</th><th scope="col">Foot, cm</th></tr></thead><tbody>${SIZES.map(s => `<tr data-us="${s.us}"><td>${s.us}</td><td>${s.uk}</td><td>${s.eu}</td><td>${s.cm}</td></tr>`).join('')}</tbody></table>
  <p class="mut">A general men's guide. Brands can differ by half a size.</p>`;
