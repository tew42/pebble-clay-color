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

## Without Clay

A page of your own gets the same picker from the stylesheet and the markup
Clay would build:

```js
var page = '<style>' + hexColors.STYLE + '</style>' + hexColors.html(0x55ffff);
```

`html(value)` marks `value` (a number, or `'#55ffff'`) as the pick. A swatch's
`data-value` is its color as a number, `0xRRGGBB`: listen for clicks on
`.color-box[data-value]`, and move the `selected` class to the clicked swatch
yourself. Taps land only inside a hexagon. The colors show as the SDK map
does, like `sunlight: false`. The picker fills the width of what holds it, so
give that a width.

`npm test` checks the map against the SDK's.
