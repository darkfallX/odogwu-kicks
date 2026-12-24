# Odogwu Kicks

A demo store for running, basketball and training shoes. Pick a sport, browse every colourway on one wall, turn the shoe in 3D, choose a size and go through a three-step checkout.

Nothing is for sale. Prices, stock, new-drop labels and reviews are samples, and no payment is taken.

## Run it

You need Node 18 or newer. There is nothing to install.

```
node serve.js
```

Open http://localhost:4330.

## Test it

```
npm test
```

The tests cover links and image files, filters, the wall layout, the bag, the checkout form, the size advice and the life-size measurements.

## What is where

| Path | What it holds |
|---|---|
| `js/catalog.js` | Shoes, colourways, sizes, prices and sample reviews |
| `js/logic.js` | Filters, wall layout, bag, prices and form checks |
| `js/stage.js` | The 3D shoes, their light and shadows, with photos as the fallback |
| `js/life.js` | Real shoe lengths and matching the screen to a bank card |
| `js/views.js` | The markup for every screen |
| `js/app.js` | Links, movement between screens and events |
| `css/store.css` | All styles |

The bag, currency and size system are saved in the browser. Delivery details last until the tab is closed. Nothing is sent to a server.

## Credits

- Shoe scans: [Google Scanned Objects](https://research.google/blog/scanned-objects-by-google-research-a-dataset-of-3d-scanned-common-household-items/) by Google Research, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), resized and relit
- 3D: [three.js](https://threejs.org) r158, MIT licence

Odogwu Kicks is not linked to the brands shown. Their names belong to them.
