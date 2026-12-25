/**
 * Sổ tay của Chip: mỗi trang là một mục của Sổ tay học tập (G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Chữ nằm trong locales/*.js. Nguồn và mức kiểm: docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md, mục 7. Mã đã lên kệ thì không đổi.
 */
(function (root) {
    'use strict';
    var SOURCE = { heat: 'Am. J. Public Health 2018 (PMC5922196)', trees: 'Locke et al., Heliyon 2024 (PMC10862499)', paving: 'Locke et al., Heliyon 2024 (PMC10862499)', smoke: 'Currie et al., Am. Econ. Rev. 2015 (PMC4847734)', leaves: 'Nemitz et al., Phil. Trans. A 2020 (PMC7536036)', bus: 'Hu et al., PLOS ONE 2023 (PMC9833534)', roads: 'Anderson 2013 (NBER w18757); Duranton, Turner 2009 (NBER w15376)' };
    var PAGES = Object.keys(SOURCE).map(function (k) { return { id: 'village-' + k, k: k, source: SOURCE[k] }; });
    if (typeof module === 'object' && module.exports) {
        // Cho tools/learn/build-notes.mts: chữ Việt và Anh.
        var vi = require('./locales/vi.js'), en = require('./locales/en.js'), found = {};
        PAGES.forEach(function (p) { found[p.id] = { title: [vi['n_' + p.k], en['n_' + p.k]], text: [vi['f_' + p.k], en['f_' + p.k]] }; }); module.exports = { PAGES: PAGES, found: found, tips: {} };
    } else root.VillageNotes = { PAGES: PAGES };
})(this);
