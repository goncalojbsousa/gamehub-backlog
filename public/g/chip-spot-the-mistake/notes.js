/**
 * Sổ học tập của Chip soi chỗ sai (chuẩn G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Chữ nằm ở locales/vi.js và en.js; tệp này chỉ gom lại cho tools/learn/build-notes.mts, game không tải nó.
 * Nguồn từng câu: core.js (SOURCE) và docs/nghiep-vu/121b-nguon-soi-cho-sai.md. Mã đã lên kệ thì không đổi.
 */
'use strict';
var X = {}, code; globalThis.SpotText = function (t) { X[code] = t; };
code = 'vi'; require('./locales/vi.js'); code = 'en'; require('./locales/en.js'); delete globalThis.SpotText;
var tips = {}, found = {};
['tip-turn', 'tip-count', 'tip-kin'].forEach(function (id, i) { tips[id] = { title: [X.vi.tips[i][0], X.en.tips[i][0]], text: [X.vi.tips[i][1], X.en.tips[i][1]] }; });
require('./core.js').CARDS.forEach(function (id) { var a = X.vi.cards[id], b = X.en.cards[id], w = id.indexOf('mushroom') === 0; found[id] = { title: [a[0], b[0]], text: [a[1], b[1]] }; if (w) found[id].care = [X.vi.ui.care, X.en.ui.care]; });
module.exports = { tips: tips, found: found };
