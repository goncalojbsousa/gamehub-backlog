/**
 * Sổ vườn: mỗi trang là một mục của Sổ tay học tập (G9K.learn, docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Chữ nằm trong locales/*.js. Nguồn đầy đủ và mức kiểm: docs/nghiep-vu/125b-nguon-thiet-ke-vuon.md. Mã đã lên kệ thì không đổi.
 */
(function (root) {
    'use strict';
    var SOURCE = {
        coconut: 'NParks Singapore; Naturalis; Geophytology 1999', mango: 'UF/IFAS ST404', almond: 'Agroforestry.net 2006; UF/IFAS ST626', flame: 'UF/IFAS ST228', myrtle: 'UF/IFAS ST349; NParks Singapore', cajuput: 'FAO V3965E; NParks Singapore', mangrove: 'NParks Singapore', pomelo: 'UF/IFAS CREC; ISHS Acta Hort. 1298', areca: 'World Agroforestry; TNAU', nipa: 'NParks Singapore', hibiscus: 'UF/IFAS; Smithsonian Gardens', jasmine: 'UF/IFAS; NParks Singapore', oleander: 'UF/IFAS ST412; NC State Extension', paper: 'NC State Extension; UF/IFAS EDIS', pea: 'Tropical Forages; PROSEA', pepper: 'NParks Singapore; MyBIS', taro: 'NC State Extension; Children’s Health Queensland', grass: 'Tropical Forages; Clemson Extension', lotus: 'UF/IFAS; RHS',
        mulch: 'University of Georgia Extension; VOV', salt: 'Ambio 2022 (PMC8800995)', store: 'SIWRR, VJOL 128175', mound: 'UF/IFAS HS202, HS1302', guests: 'MSU Extension; NC State Extension',
    };
    var PAGES = Object.keys(SOURCE).map(function (k) { return { id: 'garden-' + k, k: k, plant: ['mulch', 'salt', 'store', 'mound', 'guests'].indexOf(k) < 0, source: SOURCE[k] }; });
    var api = { PAGES: PAGES };
    if (typeof module === 'object' && module.exports) {
        // Cho tools/learn/build-notes.mts: chữ Việt và Anh.
        var vi = require('./locales/vi.js'), en = require('./locales/en.js'); api.found = {}; api.tips = {};
        PAGES.forEach(function (p) { var name = (p.plant ? 'p_' : 'n_') + p.k; api.found[p.id] = { title: [vi[name], en[name]], text: [vi['f_' + p.k], en['f_' + p.k]] }; }); module.exports = api;
    } else root.GardenNotes = api;
})(this);
