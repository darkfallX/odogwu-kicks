<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="img/wordmark-white.png">
    <img src="img/wordmark.png" width="560" alt="Odogwu Kicks. The first O is the logo: a shoe print inside an O.">
  </picture>
</p>

<p align="center"><b>See any shoe life size, on your own screen, before you buy it.</b></p>

<p align="center">
  <a href="https://darkfallx.github.io/odogwu-kicks/"><img src="https://img.shields.io/badge/LIVE-OPEN_THE_STORE-0b0b0b?style=for-the-badge&labelColor=c8202b" alt="Live: open the store"></a>
  <img src="https://img.shields.io/badge/THREE.JS-R158-0b0b0b?style=for-the-badge&logo=threedotjs&logoColor=white&labelColor=3a3a3a" alt="three.js r158">
  <img src="https://img.shields.io/badge/JAVASCRIPT-NO_FRAMEWORK-0b0b0b?style=for-the-badge&logo=javascript&logoColor=white&labelColor=3a3a3a" alt="JavaScript, no framework">
  <img src="https://img.shields.io/badge/TESTS-12_PASSING-0b0b0b?style=for-the-badge&labelColor=2a9d4e" alt="12 tests passing">
</p>

<p align="center">
  <a href="https://darkfallx.github.io/odogwu-kicks/">Open the store</a> ·
  <a href="https://darkfallx.github.io/odogwu-kicks/#brooks-pureconnect-2-black-and-brilliant-blue-life-size">See a shoe life size</a> ·
  <a href="#a-quick-tour">Quick tour</a> ·
  <a href="#run-it">Run it</a>
</p>

<p align="center"><img src="img/life-size.webp" width="860" alt="A running shoe slides across the screen at about its real size, above a ruler in centimetres"></p>

## What it is

Odogwu Kicks is a store for running, basketball and training shoes. It looks like a quiet white gallery: the lettering is huge, the room is empty, and the shoes are the only colour.

When you buy shoes online, you can't tell how big they are until the box arrives. Here you can. **Pick your size, and the shoe appears on your screen at about its real size.** Hold your own shoe next to it and compare.

> This is a demo store. Nothing is for sale and no payment is taken. Prices, stock and reviews are samples.

## Try this first

1. Open [this shoe](https://darkfallx.github.io/odogwu-kicks/#brooks-pureconnect-2-black-and-brilliant-blue-life-size) on a laptop.
2. Press **Match screen** and hold any bank card against the black one. Slide until the edges line up.
3. Pick your size.
4. Hold your own shoe up to the screen.

<p align="center"><img src="img/life.jpg" width="860" alt="A blue and black running shoe shown at US 10 above a ruler, with sizes along the bottom"></p>

## A quick tour

<table>
<tr>
<td width="60%"><img src="img/home.jpg" width="520" alt="Three doors named Run, Court and Train, each with a shoe"></td>
<td><b>Three doors.</b><br>Run, Court or Train. Point at a door and it opens, and its shoe turns to face you. One light follows your mouse, and every shoe's shadow moves with it.</td>
</tr>
<tr>
<td width="60%"><img src="img/wall.jpg" width="520" alt="A wall of shoes with colour, size and sort filters"></td>
<td><b>The wall.</b><br>Every colourway in one place. Filter by sport, colour, size or new drops, and the shoes glide into their new spots.</td>
</tr>
<tr>
<td width="60%"><img src="img/shoe.jpg" width="520" alt="A grey, purple and mint basketball shoe with sizes and an Add to bag button"></td>
<td><b>The shoe.</b><br>Turn it with your hand, change its colour, read the reviews and get help with your size. Then add it to your bag.</td>
</tr>
</table>

Checkout has three short steps: delivery, payment, review. Prices come in dollars or naira.

### On a phone

<p align="center">
  <img src="img/phone-1.jpg" width="240" alt="The home page on a phone">
  <img src="img/phone-2.jpg" width="240" alt="A shoe page on a phone">
  <img src="img/phone-3.jpg" width="240" alt="Part of a shoe at life size on a phone, with a ruler">
</p>

A phone is smaller than a shoe, so life size shows one part at a time. Swipe to walk from heel to toe.

## How life size works

A website can't tell how big your screen is. A bank card solves that, because bank cards are the same size everywhere.

```mermaid
flowchart LR
  A["You line up<br/>a bank card"] --> B["The store learns<br/>your screen's scale"]
  B --> C["You pick<br/>a shoe size"]
  C --> D["The shoe is drawn<br/>at that length"]
  D --> E["You hold up<br/>your own shoe"]
```

Nothing is scanned or photographed. You only move a slider, and the result stays in your browser. Until you match your screen, the store uses a careful guess. Shoe lengths are estimates based on the foot each size fits, so expect close, not exact.

## Run it

You need [Node](https://nodejs.org) 18 or newer. There is nothing to install.

```
git clone https://github.com/darkfallX/odogwu-kicks.git
cd odogwu-kicks
node serve.js
```

Then open http://localhost:4330.

To run the tests:

```
npm test
```

## What is where

| Path | What it holds |
|---|---|
| `js/catalog.js` | Shoes, colours, sizes, prices and sample reviews |
| `js/logic.js` | Filters, the wall's layout, the bag, prices and form checks |
| `js/life.js` | Real shoe lengths and matching your screen |
| `js/stage.js` | The 3D shoes, their light and their shadows |
| `js/views.js` | What each screen shows |
| `js/app.js` | Links and movement between screens |
| `css/store.css` | All the styles |

## Good to know

- **It works without 3D.** If your device can't show 3D, you get photos instead.
- **It respects your settings.** Turn on reduced motion and nothing moves by itself.
- **It keeps to itself.** Your bag and settings stay in your browser. Delivery details are gone when you close the tab.

## Credits

- **Shoe scans:** [Google Scanned Objects](https://research.google/blog/scanned-objects-by-google-research-a-dataset-of-3d-scanned-common-household-items/) by Google Research, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized and relit.
- **3D:** [three.js](https://threejs.org), MIT licence.
- **Lettering:** [Archivo](https://fonts.google.com/specimen/Archivo) by Omnibus-Type.

Odogwu Kicks is not linked to the brands shown. Their names belong to them.
