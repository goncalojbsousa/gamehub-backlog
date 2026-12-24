/**
 * Chữ của Chip chinh phục tháp cao nhất Thế Giới ở 12 ngôn ngữ: mỗi ngôn ngữ một tệp trong locales/, chỉ tải tệp đang dùng.
 *   TowerText.load(done)            chọn theo G9K_LANG (shell.js); lỗi tải thì dùng tiếng Anh rồi tiếng Việt
 *   TowerText.t('stage', { n: 2 })  thay {tên}; số được viết theo ngôn ngữ; số liệu có thật lấy từ data.js
 */
(function (root) {
    'use strict';
    var INTL = { vi: 'vi-VN', en: 'en-US', zh: 'zh-CN', es: 'es-ES', hi: 'hi-IN', ar: 'ar-u-nu-latn', fr: 'fr-FR', pt: 'pt-BR', ru: 'ru-RU', ja: 'ja-JP', ko: 'ko-KR', it: 'it-IT' };
    var lang = 'vi', words = {}, formats = {};
    function fmt(n, digits) { var k = digits || 0; formats[k] = formats[k] || new Intl.NumberFormat(INTL[lang], { minimumFractionDigits: k, maximumFractionDigits: Math.max(k, digits === undefined ? 1 : k) }); return formats[k].format(n); }
    function fill(text, params) { var facts = root.TowerData.words; return String(text).replace(/\{(\w+)\}/g, function (all, k) { var v = params && params[k] !== undefined ? params[k] : facts[k]; return v === undefined ? all : typeof v === 'number' ? fmt(v) : v; }); }
    root.TowerText = {
        load: function (done) {
            var tries = [root.G9K_LANG, 'en', 'vi'].filter(function (c, i, all) { return INTL[c] && all.indexOf(c) === i; });
            (function next() {
                var code = tries.shift(); if (!code) return done();
                var s = document.createElement('script'); s.src = 'locales/' + code + '.js';
                s.onload = function () { lang = code; words = root.TowerLang[code]; formats = {}; document.documentElement.lang = code; document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'; done(); };
                s.onerror = next; document.head.appendChild(s);
            })();
        },
        t: function (key, params) { return fill(words[key] === undefined ? key : words[key], params); },
        fmt: fmt, lang: function () { return lang; },
    };
})(this);
