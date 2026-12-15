/*
 * Draws Clay's color pickers as the SDK's color map: the 64 Pebble colors as
 * interlocking hexagons.  Call it on a Clay before the page is generated:
 *
 *   var clay = new Clay(config, customFn, options);
 *   hexColors(clay);
 *
 * Every color item on the page gets the map as its layout.  The page draws it
 * with a stylesheet alone, so none of this runs in the page.  The stylesheet
 * styles Clay's own swatch elements (.color-box), which are internal to Clay.
 *
 * A page without Clay gets the same picker from STYLE and html(value).
 */

/* Each row lists ten hexagon positions ('-' for none); odd rows sit half a
   hexagon to the left. */
var ROWS = [
  '-      -      aaff55 -      -      ffffaa -      aaaaaa ffffff -',
  'aaffaa -      55ff00 aaff00 -      -      ffff55 -      000000 555555',
  '55ff55 00ff00 -      -      -      ffff00 ffaa55 -      -      -',
  '-      00ff55 00aa00 55aa00 aaaa55 aaaa00 ffaa00 ff5500 -      ffaaaa',
  '55ffaa 00aa55 55aa55 005500 555500 -      aa5500 ff0000 ff5555 -',
  '-      00ffaa 00aaaa 55aaaa 005555 -      -      aa5555 ff0055 -',
  '55ffff 00ffff -      0055aa -      -      550000 aa0000 -      -',
  'aaffff -      -      00aaff 0000aa 000055 550055 aa0055 ff00aa -',
  '-      -      55aaff 0000ff 5500ff 5500aa aa00aa ff00ff ff55aa -',
  '-      -      -      0055ff 5555ff 5555aa aa00ff aa55aa ff55ff ffaaff',
  '-      -      -      -      aaaaff -      aa55ff -      -      -'
];

/* Clay lays a picker out in cells; a hexagon takes two, so a row has twenty.
   An even row starts with a half-hexagon gap. */
var LAYOUT = ROWS.map(function (row, index) {
  var cells = [];
  row.split(/ +/).forEach(function (color) {
    var hexagon = color === '-' ? false : color;
    if (index % 2 === 0) {
      cells.push(false, hexagon);
    } else {
      cells.push(hexagon, false);
    }
  });
  return cells;
});

var EDGE = 3; /* px, the black line between and around hexagons */

function stylesheet() {
  var root3 = Math.sqrt(3);
  var columns = LAYOUT[0].length;
  /* In % of the picker's width: a hexagon spans two columns and is 2/sqrt(3)
     as tall as wide; rows sit 3/4 of that apart, and the last row's points
     hang 1/4 below. */
  var hexHeight = 200 / columns * 2 / root3;
  var height = (LAYOUT.length * 3 + 1) / 4 * hexHeight;
  /* The swatch is the hexagon grown by half the edge, so the edge can be
     centered on the outline: half inside, half out.  Shared edges then
     overlap exactly, and every line in the map is EDGE wide. */
  var half = EDGE / 2;
  var tip = EDGE / root3;
  var hexagon = 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';
  function inset(x, dx, y, dy) {
    return 'calc(' + x + '% + ' + dx + 'px) calc(' + y + '% + ' + dy + 'px)';
  }
  var ring = 'polygon(evenodd, 50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%, 50% 0, ' +
    [inset(50, 0, 0, 2 * tip), inset(100, -EDGE, 25, tip), inset(100, -EDGE, 75, -tip),
     inset(50, 0, 100, -2 * tip), inset(0, EDGE, 75, -tip), inset(0, EDGE, 25, tip),
     inset(50, 0, 0, 2 * tip)].join(', ') + ')';
  var scope = '.component-color ';
  var box = scope + '.color-box';
  var swatch = box + '[data-value]';
  return (
    /* Clay's own rules for the picker, so a page without Clay has them too. */
    scope + '.color-box-wrap{box-sizing:border-box;position:relative;height:0;width:100%}' +
    scope + '.color-box-container{position:absolute;height:99.97%;width:100%;left:0;top:0}' +
    box + '{cursor:pointer;-webkit-tap-highlight-color:rgba(0,0,0,0)}' +
    /* A grid places each swatch by column, so rounding never wraps a row. */
    scope + '.color-box-wrap{padding-bottom:' + height + '% !important}' +
    scope + '.color-box-container{display:grid;' +
      'grid-template-columns:repeat(' + columns + ',minmax(0,1fr));' +
      'grid-template-rows:repeat(' + LAYOUT.length + ',minmax(0,3fr)) minmax(0,1fr)}' +
    box + '{width:auto !important;height:auto !important}' +
    swatch + '+.color-box:not([data-value]){display:none}' +
    swatch + '{grid-column:span 2;position:relative;align-self:start;' +
      'height:calc(400% / 3 + ' + 2 * tip + 'px) !important;margin:-' + tip + 'px -' + half +
      'px 0;-webkit-clip-path:' + hexagon + ';clip-path:' + hexagon + ';' +
      'transform:none !important;box-shadow:none !important}' +
    swatch + '::after{content:"";position:absolute;top:0;right:0;bottom:0;left:0;' +
      'background:#000;pointer-events:none;-webkit-clip-path:' + ring + ';clip-path:' + ring + '}' +
    /* The pick: a white dot in a black ring, which shows on every color. */
    box + '.selected{background-image:' +
      'radial-gradient(circle,#fff 0 14%,#000 14% 22%,transparent 22%) !important}'
  );
}

var STYLE = stylesheet();

function hexColors(clay) {
  (function each(items) {
    items.forEach(function (item) {
      if (item.type === 'section') {
        each(item.items || []);
      } else if (item.type === 'color') {
        item.layout = LAYOUT;
      }
    });
  })(clay.config);
  /* Never placed on the page; registering it is what adds its style. */
  clay.registerComponent({ name: 'hex-colors', template: '', manipulator: 'html', style: STYLE });
}

/* The picker as Clay builds it, for a page without Clay: each swatch's
   data-value is its color as a number, 0xRRGGBB, and the one equal to value
   is marked as the pick. */
function html(value) {
  var pick = typeof value === 'number' ? value : parseInt(String(value).replace(/^#|^0x/i, ''), 16);
  var cells = LAYOUT.map(function (row) {
    return row.map(function (color) {
      if (!color) {
        return '<i class="color-box"></i>';
      }
      var number = parseInt(color, 16);
      return '<i class="color-box selectable' + (number === pick ? ' selected' : '') +
        '" data-value="' + number + '" style="background:#' + color + '"></i>';
    }).join('');
  }).join('');
  return '<div class="component-color"><div class="color-box-wrap"><div class="color-box-container">' +
    cells + '</div></div></div>';
}

module.exports = hexColors;
module.exports.LAYOUT = LAYOUT;
module.exports.STYLE = STYLE;
module.exports.html = html;
