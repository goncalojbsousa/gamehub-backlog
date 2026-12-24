/**
 * Sổ học tập của Phòng màu của Chip (chuẩn G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Chữ nằm ở locales/vi.js và en.js; tệp này chỉ gom lại cho tools/learn/build-notes.mts, game không tải nó.
 * Nguồn từng câu: docs/nghiep-vu/133b-nguon-phong-mau.md. Mã đã lên kệ thì không đổi.
 */
'use strict';
var X = {}, code; globalThis.ColorText = function (t) { X[code] = t; };
code = 'vi'; require('./locales/vi.js'); code = 'en'; require('./locales/en.js'); delete globalThis.ColorText;
function pages(ids, key) { var out = {}; ids.forEach(function (id, i) { var a = X.vi[key][i], b = X.en[key][i]; out[id] = { title: [a[0], b[0]], text: [a[1], b[1]] }; }); return out; }
module.exports = { tips: pages(['tip-one', 'tip-bright', 'tip-ink'], 'tips'), found: pages(require('./core.js').NOTES, 'notes') };
