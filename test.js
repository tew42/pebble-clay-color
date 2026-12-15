// Checks the map against the SDK's, and what hexColors does to a Clay.
var hexColors = require('./index.js');
var LAYOUT = hexColors.LAYOUT;

var failures = 0;
function fail(msg) { console.log('FAIL: ' + msg); failures++; }

// The color map from the SDK's Color Picker Tool page in the Rebble developer docs, as each
// hexagon's half-column on its row, top row first.
var SDK_MAP = [
    [[5, 'aaff55'], [11, 'ffffaa'], [15, 'aaaaaa'], [17, 'ffffff']],
    [[0, 'aaffaa'], [4, '55ff00'], [6, 'aaff00'], [12, 'ffff55'], [16, '000000'], [18, '555555']],
    [[1, '55ff55'], [3, '00ff00'], [11, 'ffff00'], [13, 'ffaa55']],
    [[2, '00ff55'], [4, '00aa00'], [6, '55aa00'], [8, 'aaaa55'], [10, 'aaaa00'], [12, 'ffaa00'], [14, 'ff5500'], [18, 'ffaaaa']],
    [[1, '55ffaa'], [3, '00aa55'], [5, '55aa55'], [7, '005500'], [9, '555500'], [13, 'aa5500'], [15, 'ff0000'], [17, 'ff5555']],
    [[2, '00ffaa'], [4, '00aaaa'], [6, '55aaaa'], [8, '005555'], [14, 'aa5555'], [16, 'ff0055']],
    [[1, '55ffff'], [3, '00ffff'], [7, '0055aa'], [13, '550000'], [15, 'aa0000']],
    [[0, 'aaffff'], [6, '00aaff'], [8, '0000aa'], [10, '000055'], [12, '550055'], [14, 'aa0055'], [16, 'ff00aa']],
    [[5, '55aaff'], [7, '0000ff'], [9, '5500ff'], [11, '5500aa'], [13, 'aa00aa'], [15, 'ff00ff'], [17, 'ff55aa']],
    [[6, '0055ff'], [8, '5555ff'], [10, '5555aa'], [12, 'aa00ff'], [14, 'aa55aa'], [16, 'ff55ff'], [18, 'ffaaff']],
    [[9, 'aaaaff'], [13, 'aa55ff']]
];

// every hexagon where the map has it and nothing anywhere else, the 64 colors once each
var seen = {};
if (LAYOUT.length !== SDK_MAP.length) { fail(LAYOUT.length + ' rows, the map has ' + SDK_MAP.length); }
LAYOUT.forEach(function (row, r) {
    if (row.length !== 20) { fail('row ' + r + ' has ' + row.length + ' cells'); }
    var expected = {};
    (SDK_MAP[r] || []).forEach(function (cell) { expected[cell[0]] = cell[1]; });
    row.forEach(function (value, c) {
        if (value !== (expected[c] || false)) {
            fail('row ' + r + ', half-column ' + c + ' holds ' + value + ', the map has ' + (expected[c] || false));
        }
        if (value) {
            seen[value] = true;
            // the stylesheet widens a hexagon over the empty cell after it
            if (c + 1 >= row.length || row[c + 1] !== false) {
                fail(value + ' has no empty cell after it on its row');
            }
        }
    });
});
var levels = ['00', '55', 'aa', 'ff'];
levels.forEach(function (red) {
    levels.forEach(function (green) {
        levels.forEach(function (blue) {
            if (!seen[red + green + blue]) { fail(red + green + blue + ' is missing'); }
        });
    });
});
if (Object.keys(seen).length !== 64) { fail(Object.keys(seen).length + ' colors placed'); }

// every color item gets the map, in a section or not; nothing else is touched
var config = [
    { type: 'color', messageKey: 'A', layout: [['000000']] },
    { type: 'section', items: [{ type: 'color', messageKey: 'B' }, { type: 'slider', messageKey: 'C' }] }
];
var registered = [];
hexColors({ config: config, registerComponent: function (c) { registered.push(c); } });
if (config[0].layout !== LAYOUT || config[1].items[0].layout !== LAYOUT || 'layout' in config[1].items[1]) {
    fail('the map was not set on exactly the color items');
}
var style = registered.length === 1 ? registered[0] : {};
if (style.manipulator !== 'html' || typeof style.style !== 'string' || /NaN|undefined/.test(style.style)) {
    fail('expected one style component with a whole stylesheet, got ' + JSON.stringify(registered));
}

// a page without Clay gets the same stylesheet, and Clay's markup with each color once
if (style.style !== hexColors.STYLE) { fail('STYLE is not the stylesheet Clay gets'); }
var markup = hexColors.html(0x55ffff);
var values = (markup.match(/data-value="\d+"/g) || []).map(function (attr) {
    return parseInt(attr.slice(12), 10).toString(16);
});
var colors = [];
LAYOUT.forEach(function (row) {
    row.forEach(function (value) { if (value) { colors.push(parseInt(value, 16).toString(16)); } });
});
if (values.join() !== colors.join()) { fail('html() swatches are not the map in order'); }
if ((markup.match(/<i /g) || []).length !== LAYOUT.length * 20) { fail('html() has not one cell per map cell'); }
if ((markup.match(/selected/g) || []).length !== 1 || markup.indexOf('selected" data-value="5636095"') < 0) {
    fail('html(0x55ffff) does not mark exactly 55ffff');
}
if (hexColors.html('#55FFFF') !== markup || hexColors.html('0x55ffff') !== markup) {
    fail('html() does not take the color as a hex string');
}
if (/selected/.test(hexColors.html())) { fail('html() with no value marks a pick'); }

console.log(failures ? failures + ' FAILURES' : 'the map is the SDK\'s, all 64 colors, set on every color item, ' +
    'and the same picker without Clay');
process.exit(failures ? 1 : 0);
