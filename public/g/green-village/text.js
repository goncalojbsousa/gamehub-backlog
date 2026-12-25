/**
 * Chữ của Chip Xây Làng Xanh ở 12 ngôn ngữ: mỗi ngôn ngữ một tệp trong locales/, chỉ tải tệp đang dùng.
 *   VillageText.load(done)             chọn theo G9K_LANG (shell.js); lỗi tải thì dùng tiếng Anh rồi tiếng Việt
 *   VillageText.t('people', { n: 12 }) thay {tên}; số viết theo ngôn ngữ
 */
(function (root) {
    'use strict';
    var INTL = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', ar: 'ar-u-nu-latn', fr: 'fr-FR', pt: 'pt-BR', ru: 'ru-RU', ja: 'ja-JP', ko: 'ko-KR', it: 'it-IT' };
    var lang = 'vi', words = {}, format = null;
    function fmt(n) { format = format || new Intl.NumberFormat(INTL[lang], { maximumFractionDigits: 0 }); return format.format(n); }
    root.VillageText = {
        load: function (done) {
            var tries = [root.G9K_LANG, 'en', 'vi'].filter(function (c, i, all) { return INTL[c] && all.indexOf(c) === i; });
            (function next() {
                var code = tries.shift(); if (!code) return done();
                var s = document.createElement('script'); s.src = 'locales/' + code + '.js';
                s.onload = function () { lang = code; words = root.VillageLang[code]; format = null; document.documentElement.lang = code; document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'; done(); };
                s.onerror = next; document.head.appendChild(s);
            })();
        },
        t: function (key, params) { return String(words[key] === undefined ? key : words[key]).replace(/\{(\w+)\}/g, function (all, k) { var v = params && params[k]; return v === undefined ? all : typeof v === 'number' ? fmt(v) : v; }); },
        fmt: fmt, lang: function () { return lang; },
    };
})(this);
