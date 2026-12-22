/**
 * NewsPage · one printed page: masthead, stamp, headline, picture, evidence, conclusion, date. Shared by our own
 * games and pages (Giọt Nước Ao now, Trạm 9KShip next). It knows no game and makes no network call. All text is set
 * as text, never as HTML, so a player's name is safe to pass in. Needs news-page.css.
 *
 *   var page = NewsPage({
 *       paper: 'Tin Giọt Nước', date: '22/12/2026',
 *       stamp: 'Bài báo', level: 2,           // level 1–3 only picks the look of the stamp
 *       title: 'Vì sao …?', author: 'Nhà quan sát', by: 'Tác giả: ',
 *       art: canvasOrImage, caption: 'Didinium', latin: 'Didinium nasutum',
 *       parts: [{ title: 'Bằng chứng', items: ['…', '…'] }, { title: 'Kết luận', text: '…', strong: true }],
 *       foot: 'Chip đã bình duyệt',
 *   });
 *   parent.appendChild(page);
 */
(function (root) {
    'use strict';
    function add(parent, tag, cls, text) {
        if (text === undefined || text === null || text === '') return null;
        var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; parent.appendChild(e); return e;
    }
    root.NewsPage = function (o) {
        var page = document.createElement('article'), top = document.createElement('header'), body = document.createElement('div');
        page.className = 'newsPage level' + (o.level === 3 ? 3 : o.level === 2 ? 2 : 1); body.className = 'newsBody';
        add(top, 'div', 'newsName', o.paper); add(top, 'time', 'newsDate', o.date); page.appendChild(top);
        add(page, 'div', 'newsStamp', o.stamp); add(page, 'h2', 'newsTitle', o.title); add(page, 'p', 'newsBy', o.author ? (o.by || '') + o.author : '');
        if (o.art) {
            var f = document.createElement('figure'), c = document.createElement('figcaption'); f.appendChild(o.art);
            add(c, 'b', '', o.caption); add(c, 'i', '', o.latin); f.appendChild(c); body.appendChild(f);
        }
        (o.parts || []).forEach(function (p) {
            var s = document.createElement('section'); if (p.strong) s.className = 'strong'; add(s, 'h3', '', p.title); add(s, 'p', '', p.text);
            if (p.items) { var l = document.createElement('ol'); p.items.forEach(function (t) { add(l, 'li', '', t); }); s.appendChild(l); }
            body.appendChild(s);
        });
        page.appendChild(body); add(page, 'footer', '', o.foot);
        return page;
    };
})(window);
