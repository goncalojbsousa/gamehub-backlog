/** Small page helpers shared by Chip Chia Phần and Chip Đoán Con Gì (docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md). Needs shell.js, fx.js and an element #veil. */
(function () {
    'use strict';
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function put(parent) { for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]); return parent; }
    function ico(path) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'; }
    var ICON = { home: ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), close: ico('<path d="M6 6l12 12M18 6L6 18"/>') };
    var veil = document.getElementById('veil');
    window.Sheet = {
        el: el, button: button, put: put, ico: ico, ICON: ICON,
        close: function () { veil.hidden = true; veil.textContent = ''; },
        isOpen: function () { return !veil.hidden; },
        open: function (cls) { veil.textContent = ''; veil.className = 'veil ' + (cls || ''); veil.hidden = false; var b = el('div', 'sheet'); b.tabIndex = -1; veil.appendChild(b); b.focus({ preventScroll: true }); return b; },
        head: function (b, text, fn) { var h = el('div', 'head'), c = button('round', '', fn); c.innerHTML = ICON.close; c.setAttribute('aria-label', T('Đóng', 'Close')); put(b, put(h, el('h1', '', text), c)); },
        /** Reads a JSON value kept on this device; {} when there is none or it cannot be read. */
        read: function (key) { try { return JSON.parse(localStorage.getItem(key) || 'null') || {}; } catch (e) { return {}; } },
        keep: function (key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* not kept */ } },
    };
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !veil.hidden) { var c = veil.querySelector('.head .round'); if (c) c.click(); } });
})();
