# pebble-clay-color

Draws [Clay](https://github.com/pebble-dev/clay)'s color pickers as the
Pebble SDK's color map: all 64 colors as interlocking hexagons.

```js
var Clay = require('@rebble/clay');
var hexColors = require('pebble-clay-color');

var clay = new Clay(config, customFn, options);
hexColors(clay);
```

Every `color` item on the page gets the map as its layout; set
`sunlight: false` on an item to show the colors as the SDK map does. The
hexagons are drawn by a stylesheet alone, so nothing runs in the page and the
page's custom function stays yours. To offer fewer colors, hide swatches from
it (`.color-box[data-value]`, `visibility: hidden`): the others keep their
places.

The stylesheet styles Clay's own swatch elements, which are internal to Clay;
a version of Clay that renames them shows its plain swatches, which still
work.

`npm test` checks the map against the SDK's.
