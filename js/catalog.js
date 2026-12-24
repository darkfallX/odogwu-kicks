// What the store sells. Prices, stock, new-drop labels and reviews are samples.

export const SPORTS = {
  running: { name: 'Running', door: 'Run', people: 'runners' },
  basketball: { name: 'Basketball', door: 'Court', people: 'players' },
  training: { name: 'Training', door: 'Train', people: 'lifters' }
};

// Every wall a visitor can open. The key is also its link.
export const WALLS = {
  running: 'Running', basketball: 'Basketball', training: 'Training',
  'new-drops': 'New drops', 'all-shoes': 'All shoes'
};

// General men's sizes: US, UK, EU, foot length in cm.
export const SIZES = [
  [7, 6, 40, 25], [7.5, 6.5, 40.5, 25.5], [8, 7, 41, 26], [8.5, 7.5, 42, 26.5],
  [9, 8, 42.5, 27], [9.5, 8.5, 43, 27.5], [10, 9, 44, 28], [10.5, 9.5, 44.5, 28.5],
  [11, 10, 45, 29], [12, 11, 46, 30], [13, 12, 47.5, 31]
].map(([us, uk, eu, cm]) => ({ us, uk, eu, cm }));

export const COLOURS = {
  red: ['Red', '#cf2028'], pink: ['Pink', '#f4637a'], orange: ['Orange', '#f58a1f'],
  yellow: ['Yellow', '#e9f531'], green: ['Green', '#2ea84c'], blue: ['Blue', '#3d86d8'],
  purple: ['Purple', '#8b3fa8'], white: ['White', '#f4f4f2'], black: ['Black', '#26272a']
};

// Colourway: [photo and 3D id, name, dot colour, colour families, sold-out US sizes]
// Review: [name, stars, fit (-1 small, 0 true, 1 large), text]
export const SHOES = [
  { id: 'shadow', brand: 'adidas', name: 'Crazy Shadow 2', sport: 'basketball', usd: 110, isNew: true,
    line: 'A light high-top with three stripes wrapped round the heel.',
    colourways: [
      ['shadow-red', 'Red and white', '#cf2028', ['red'], [7, 13]],
      ['shadow-white', 'White and black', '#f1f1ee', ['white'], [7, 7.5, 12]]],
    reviews: [
      ['Tunde A.', 5, 0, 'Turned it round on screen for ten minutes before I bought it. What arrived is what I saw.'],
      ['Marcus L.', 4, -1, 'Go half a size up if you wear thick socks. The heel holds well.'],
      ['Chiamaka O.', 5, 0, 'Light for a high-top. I stopped thinking about my feet by the second quarter.'],
      ['Devon R.', 3, 0, 'Good on a clean court. It slips a little when the floor is dusty.']] },
  { id: 'pure', brand: 'Brooks', name: 'PureConnect 2', sport: 'running', usd: 100, isNew: true,
    line: 'Low, light and close to the road.',
    colourways: [
      ['pure-fern', 'Fern and nightlife', '#2ea84c', ['green', 'yellow'], [12]],
      ['pure-blue', 'Black and brilliant blue', '#3d86d8', ['black', 'blue'], []],
      ['pure-pink', 'Anthracite and green gecko', '#5fe05a', ['black', 'green'], [8, 8.5]]],
    reviews: [
      ['Ifeoma N.', 5, 0, 'Feels like almost nothing on. My short, fast days are all in these now.'],
      ['Sam K.', 4, -1, 'Snug in the middle of the foot. I like that, but try it on first.'],
      ['Yusuf B.', 4, 0, 'Build up slowly if you are used to a thick sole.'],
      ['Hannah P.', 5, 0, 'The green is even louder outside.']] },
  { id: 'oly', brand: 'Reebok', name: 'R CrossFit Oly', sport: 'training', usd: 130, isNew: true,
    line: 'A firm base and a strap, for heavy lifts.',
    colourways: [['oly', 'White and black', '#eceded', ['white', 'black'], [7.5, 9]]],
    reviews: [
      ['Kelechi U.', 5, 0, 'My squat feels steadier. The strap does its job.'],
      ['Priya S.', 5, 0, 'Solid under the heel. I change out of them for anything with running.'],
      ['Jon T.', 4, 1, 'A touch roomy at the toe, so I pull the strap tight.'],
      ['Aisha M.', 4, 0, 'White shows every mark. Still my favourite pair for the gym.']] },
  { id: 'blur', brand: 'ASICS', name: 'GEL-Blur33 2.0', sport: 'running', usd: 95,
    line: 'A quick everyday trainer that is hard to miss.',
    colourways: [
      ['blur-yellow', 'Flash yellow and hot punch', '#e9f531', ['yellow', 'pink'], [13]],
      ['blur-orange', 'Black and safety orange', '#f58a1f', ['black', 'orange'], [7, 10]]],
    reviews: [
      ['Emeka J.', 5, 0, 'Drivers see me at six in the morning. That is reason enough.'],
      ['Laura W.', 4, 0, 'A good daily shoe. Not the softest, not the hardest.'],
      ['Bola F.', 3, -1, 'Narrow for me across the front. My brother loves his.'],
      ['Chris D.', 5, 0, 'I wear the black and orange pair to work too.']] },
  { id: 'crazy8', brand: 'adidas', name: 'Crazy 8', sport: 'basketball', usd: 120, isNew: true,
    line: 'The wave-sided high-top, in grey, purple and mint.',
    colourways: [['crazy8', 'Grey, purple and mint', '#8b3fa8', ['purple'], [8, 10.5]]],
    reviews: [
      ['Obinna E.', 5, 0, 'I wanted these as a kid. Worth the wait.'],
      ['Tasha G.', 4, 1, 'Runs a bit big. I went down half a size.'],
      ['Miguel A.', 5, 0, 'My ankles feel looked after.'],
      ['Ruth C.', 4, 0, 'Heavier than my last pair, and steadier too.']] },
  { id: 'fuel', brand: 'Reebok', name: 'Fueltrain', sport: 'training', usd: 80,
    line: 'A wave sole for circuits and short runs.',
    colourways: [['fuel', 'Punch pink', '#f4637a', ['pink'], [7]]],
    reviews: [
      ['Zainab L.', 5, 0, 'One pair for the whole class, warm-up run included.'],
      ['Ben H.', 4, 0, 'Comfortable straight out of the box.'],
      ['Ngozi R.', 4, 0, 'Bright, light and easy to clean.'],
      ['Ellie V.', 3, -1, 'A little tight for me. Size up.']] },
  { id: 'ghost', brand: 'Brooks', name: 'Ghost 6', sport: 'running', usd: 110,
    line: 'Soft underfoot for the long, steady miles.',
    colourways: [
      ['ghost-lava', 'Silver, lava and citrus', '#c9352b', ['red'], [9.5]],
      ['ghost-denim', 'Midnight, denim and pink', '#e0246c', ['blue', 'pink'], [11, 12, 13]]],
    reviews: [
      ['Femi S.', 5, 0, 'Two hours on the road and my knees said nothing.'],
      ['Grace Y.', 5, 0, 'The softest pair I own.'],
      ['Paul N.', 4, 1, 'Plenty of room at the toe. Good for long runs.'],
      ['Amara I.', 4, 0, 'Too soft for sprints, perfect for everything else.']] },
  { id: 'kamikaze', brand: 'Reebok', name: 'Kamikaze II Mid', sport: 'basketball', usd: 115,
    line: 'The jagged 1990s high-top.',
    colourways: [['kamikaze', 'White and navy', '#27304a', ['white', 'blue'], [7, 7.5]]],
    reviews: [
      ['Andre W.', 5, 0, 'People stop me to ask about them.'],
      ['Uche P.', 4, 0, 'Stiff for the first week, then great.'],
      ['Leah B.', 4, 0, 'The zigzag looks even better in person.'],
      ['Dayo K.', 4, -1, 'Half a size up was right for me.']] },
  { id: 'versa', brand: 'Reebok', name: 'Versa Train', sport: 'training', usd: 75,
    line: 'Steady sides for quick changes of direction.',
    colourways: [['versa', 'White, black and orange', '#f3a64a', ['white', 'orange'], []]],
    reviews: [
      ['Nneka T.', 4, 0, 'Good grip for side-to-side drills.'],
      ['Owen F.', 5, 0, 'The best value pair in my bag.'],
      ['Sade M.', 4, 0, 'Simple, and it works.'],
      ['Ravi J.', 3, 0, 'Fine for the gym. I would not run far in them.']] },
  { id: 'omni', brand: 'Reebok', name: 'Pump Omni Lite', sport: 'basketball', usd: 125,
    line: 'Press the tongue and lock in the fit.',
    colourways: [['omni', 'All black', '#26272a', ['black'], [11]]],
    reviews: [
      ['Kunle O.', 5, 0, 'The pump is not a gimmick. It really does fit closer.'],
      ['Jess M.', 5, 0, 'All black goes with everything I have.'],
      ['Ifeanyi D.', 4, 0, 'A warm shoe, but a great one.'],
      ['Carl S.', 4, 1, 'Slightly long. The pump sorts it out.']] }
];

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

for (const shoe of SHOES) {
  shoe.colourways = shoe.colourways.map(([id, name, dot, colours, gone], index) => ({
    id, name, dot, colours, gone, index, shoe,
    link: slug(`${shoe.brand} ${shoe.name} ${name}`)
  }));
  shoe.reviews = shoe.reviews.map(([name, stars, fit, text]) => ({ name, stars, fit, text }));
}

// First colourway of every shoe, then second colourways, then third.
export const COLOURWAYS = [0, 1, 2].flatMap(i => SHOES.map(s => s.colourways[i]).filter(Boolean));
export const byId = id => COLOURWAYS.find(c => c.id === id);
export const byLink = link => COLOURWAYS.find(c => c.link === link);
export const FLAGSHIP = byId('shadow-red');
