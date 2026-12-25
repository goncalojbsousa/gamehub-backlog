/** Sổ học tập của Tìm Chip trong vườn thú (chuẩn G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). Gom chữ cho tools/learn/build-notes.mts; game không tải tệp này. */
'use strict';
var X = require('./text.js'), found = {};
require('./core.js').IDS.forEach(function (id) { var c = X.cards[id]; found[id] = { title: c[0], text: c[1] }; });
module.exports = { tips: X.tips, found: found };
