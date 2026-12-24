/**
 * Sổ kỹ sư: mỗi trang là một mục của Sổ tay học tập (G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Chữ nằm trong locales/*.js (khoá n1…n8), số nằm trong data.js. Nguồn đầy đủ: docs/nghiep-vu/122b-nguon-thap-cao-nhat.md
 * Mã (id) đã lên kệ thì không đổi. stage: chặng mở trang này.
 */
(function (root) {
    'use strict';
    var PAGES = [
        { id: 'tower-friction-piles', key: 'n1', stage: 0, source: 'Poulos & Bunce, ICCHGE 2008; Abdelrazaq, SMAR 2011; burjkhalifa.ae' },
        { id: 'tower-rust-guard', key: 'n2', stage: 0, source: 'Baker, Korista & Novak, CTBUH 2008; burjkhalifa.ae' },
        { id: 'tower-three-wings', key: 'n3', stage: 1, source: 'Baker, Korista & Novak, CTBUH 2008; Northwestern Engineering' },
        { id: 'tower-confuse-wind', key: 'n4', stage: 2, source: 'STRUCTURE magazine; ICC Building Safety Journal; Khaleej Times' },
        { id: 'tower-concrete-up', key: 'n5', stage: 3, source: 'Aldred, ICE Civil Engineering 2010; burjkhalifa.ae' },
        { id: 'tower-ice-night', key: 'n6', stage: 4, source: 'Aldred, ICE Civil Engineering 2010; burjkhalifa.ae' },
        { id: 'tower-spire', key: 'n7', stage: 5, source: 'burjkhalifa.ae; Samsung C&T' },
        { id: 'tower-tallest', key: 'n8', stage: 5, source: 'CTBUH Skyscraper Center; MEP Middle East 12/2026; Arabian Business' },
    ];
    var api = { PAGES: PAGES };
    if (typeof module === 'object' && module.exports) {
        // Cho tools/learn/build-notes.mts: chữ Việt và Anh đã điền số.
        var facts = require('./data.js').words, vi = require('./locales/vi.js'), en = require('./locales/en.js'), found = {};
        var fill = function (text, tag) { return text.replace(/\{(\w+)\}/g, function (_a, k) { return typeof facts[k] === 'number' ? facts[k].toLocaleString(tag) : facts[k]; }); };
        PAGES.forEach(function (p) { found[p.id] = { source: p.source, title: [fill(vi[p.key + 't'], 'vi-VN'), fill(en[p.key + 't'], 'en-US')], text: [fill(vi[p.key], 'vi-VN'), fill(en[p.key], 'en-US')] }; });
        api.found = found; api.tips = {}; module.exports = api;
    } else root.TowerNotes = api;
})(this);
