/**
 * Chip gợi ý khi kẹt, và sổ học tập trong game (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * Dùng chung cho game Game9K tự làm. Nạp sau g9k.js và shell.js, trước tệp của game.
 *
 * Sai lần đầu thì game tự phản hồi như cũ. Sai lặp lại cùng một kiểu, hoặc đứng yên lâu, thì Chip ló ra
 * nói MỘT câu gợi mở. Không chê, không đếm lỗi, không đếm ngược, không chặn thao tác, không chiếm focus.
 * Không gọi mạng; chỉ nhớ trên máy (localStorage, khoá g9kc_).
 *
 *   var coach = ChipCoach({
 *     game: 'molecule-lab',        // tên để nhớ sổ trên máy
 *     notes: GameNotes.tips,       // { id: { title: [vi, en], text: [vi, en] } }
 *     slot: element,               // chỗ riêng cho Chip, không đè vùng chơi; bỏ trống thì nằm ở góc dưới
 *     lift: 0,                     // không có slot: chừa thêm px ở mép dưới
 *     quiet: function () {},       // true khi game đang dừng: không tính giờ, không hiện
 *     onShow, onHide, onBook(id)   // tuỳ chọn; có onBook thì chạm vào câu nói là mở sổ
 *   });
 *   coach.miss('hands', hint)      // vừa sai kiểu này. Trả true khi Chip nói (game khỏi hiện thêm dòng chữ)
 *   coach.wait('hands', 20, hint)  // đứng yên 20 giây nữa thì gợi ý; gọi lại là tính lại từ đầu
 *   coach.still()                  // người chơi vừa làm gì đó: thôi chờ
 *   coach.good('hands')            // làm được rồi: quên các lần sai kiểu này; bỏ trống là mọi kiểu
 *   coach.learn('hands-o')         // ghi thẳng một mục vào sổ
 *   coach.list(box)                // vẽ các mục đã ghi vào box; coach.noted() trả danh sách id
 *   coach.toggle()                 // nút bật/tắt gợi ý, để trong màn tạm dừng
 *
 * hint = { note: 'hands-o', say: function (n) { return 'câu gợi ý lần thứ n (từ 0)'; } }
 */
(function () {
    'use strict';
    if (window.ChipCoach) return;
    var SAME = 2, ANY = 3; // the same slip twice, or any three in a row
    var STAY = 25, REST = 10, TICK = 500; // seconds shown, seconds between two hints, ms
    var OFF = 'g9kc_coach', doc = document, memory = {};

    function read(k) { try { var v = localStorage.getItem(k); return v === null ? (memory[k] || null) : v; } catch (e) { return memory[k] || null; } }
    function write(k, v) { memory[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* private mode: kept until the page closes */ } }
    function tx(p) { return T(p[0], p[1]); }
    function make(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }

    var CSS =
        '.g9kh{box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;max-width:460px;min-height:60px;padding:6px 6px 6px 8px;border-radius:18px;background:#fffdf8;color:#1e1b4b;' +
        'box-shadow:0 0 0 2px #f9b072,0 6px 18px rgba(30,27,75,.24);font:600 14.5px/1.35 system-ui,sans-serif;font-family:inherit;text-align:start;pointer-events:auto}' +
        '.g9kh.g9kh-corner{position:fixed;z-index:9;left:max(8px,env(safe-area-inset-left));width:auto;max-width:min(360px,calc(100vw - 16px))}' +
        '.g9kh-pic{flex:none;width:54px;height:54px;margin-top:-14px}.g9kh-pic>*{width:54px!important;height:54px!important;padding:0!important}' +
        '.g9kh-say{flex:1;min-width:0;min-height:44px;margin:0;padding:2px 0;display:block;background:none;border:0;color:inherit;font:inherit;text-align:start;text-wrap:pretty}' +
        '.g9kh-say u{white-space:nowrap;color:#b4470b;font-weight:800;text-underline-offset:3px}button.g9kh-say{cursor:pointer}' +
        '.g9kh-x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#5b5876;font:600 24px/1 system-ui,sans-serif;cursor:pointer}' +
        '.g9kh-say:focus-visible,.g9kh-x:focus-visible{outline:3px solid #2563eb;outline-offset:1px;border-radius:12px}' +
        '.g9kh-in{animation:g9kh-up .4s cubic-bezier(.2,1.3,.4,1)}@keyframes g9kh-up{from{transform:translateY(18px);opacity:0}}' +
        '@media (prefers-reduced-motion:reduce){.g9kh-in{animation:none}}';
    var styled = false;
    function style() { if (styled) return; styled = true; var s = make('style'); s.textContent = CSS; doc.head.appendChild(s); }

    window.ChipCoach = function (o) {
        var KEY = 'g9kc_notes_' + o.game, notes = o.notes || {};
        var slips = {}, row = 0, said = {}, hushed = {}, waiting = null, open = null, rest = 0;

        function on() { return read(OFF) !== 'off'; }
        function book() { try { var b = JSON.parse(read(KEY) || '{}'); return b && typeof b === 'object' && !Array.isArray(b) ? b : {}; } catch (e) { return {}; } }
        /** Newest first; a note no longer in the game is left out. */
        function noted() { var b = book(); return Object.keys(b).filter(function (id) { return notes[id]; }).sort(function (x, y) { return b[y] - b[x]; }); }
        function learn(id) {
            if (!notes[id]) return;
            var b = book(); if (!b[id]) { b[id] = Date.now(); write(KEY, JSON.stringify(b)); }
            if (window.G9K && G9K.learn) G9K.learn(id); // Game9K's page keeps each note once
        }

        function hide() {
            if (!open) return;
            open.box.remove(); open = null; rest = REST;
            if (o.onHide) o.onHide();
        }
        function speak(kind, hint) {
            var n = said[kind] || 0, text = hint.say(n);
            if (!text) return false;
            hide(); style(); said[kind] = n + 1; slips[kind] = 0; row = 0; waiting = null;
            var box = make('div', 'g9kh' + (o.slot ? '' : ' g9kh-corner')), pic = make('span', 'g9kh-pic'), link = o.onBook && notes[hint.note];
            var say = make(link ? 'button' : 'p', 'g9kh-say'), x = make('button', 'g9kh-x', '×');
            pic.setAttribute('aria-hidden', 'true');
            box.setAttribute('role', 'status');
            box.appendChild(pic); box.appendChild(say); box.appendChild(x);
            x.setAttribute('aria-label', T('Đóng gợi ý', 'Close the hint'));
            // Closed by hand: this kind of hint stays away until the game is opened again.
            x.onclick = function () { hushed[kind] = true; hide(); };
            if (link) say.onclick = function () { hide(); o.onBook(hint.note); };
            if (!o.slot) box.style.bottom = 'calc(max(8px, env(safe-area-inset-bottom)) + ' + (o.lift | 0) + 'px)';
            open = { box: box, kind: kind, left: STAY };
            (o.slot || doc.body).appendChild(box);
            // Words after the box is in the page, so a screen reader reads them out.
            say.appendChild(doc.createTextNode(text + ' '));
            if (link) say.appendChild(make('u', '', T('Xem sổ', 'Notebook')));
            box.classList.add('g9kh-in');
            if (window.Chip) Chip('draw', pic, 'think');
            if (hint.note) learn(hint.note);
            if (o.onShow) o.onShow();
            return true;
        }
        function free(kind) { return on() && !hushed[kind] && rest <= 0 && !open; }

        function miss(kind, hint) {
            slips[kind] = (slips[kind] || 0) + 1; row++;
            return (slips[kind] >= SAME || row >= ANY) && free(kind) ? speak(kind, hint) : false;
        }
        function wait(kind, sec, hint) { waiting = on() && !hushed[kind] ? { kind: kind, left: sec, hint: hint } : null; }
        function still() { waiting = null; }
        function good(kind) {
            if (kind) { slips[kind] = 0; } else slips = {};
            row = 0;
            if (waiting && (!kind || waiting.kind === kind)) waiting = null;
            if (open && (!kind || open.kind === kind)) hide();
        }
        /** Time for the player, not for a hidden tab or a paused game. */
        function step(sec) {
            if (doc.hidden || (o.quiet && o.quiet())) return;
            if (rest > 0) rest -= sec;
            if (open && (open.left -= sec) <= 0) hide();
            if (waiting && (waiting.left -= sec) <= 0 && free(waiting.kind)) speak(waiting.kind, waiting.hint);
        }
        setInterval(function () { step(TICK / 1000); }, TICK);

        function list(box) {
            noted().forEach(function (id) {
                var e = make('div', 'entry');
                e.setAttribute('data-note', id);
                e.appendChild(make('b', '', tx(notes[id].title))); e.appendChild(make('p', '', tx(notes[id].text)));
                box.appendChild(e);
            });
        }
        function toggle(cls) {
            var b = make('button', cls || '');
            function paint() { b.textContent = T('Chip gợi ý khi kẹt: ', 'Chip helps when stuck: ') + (on() ? T('đang bật', 'on') : T('đang tắt', 'off')); b.setAttribute('aria-pressed', String(on())); }
            b.onclick = function () { write(OFF, on() ? 'off' : 'on'); hushed = {}; if (!on()) { waiting = null; hide(); } paint(); };
            paint();
            return b;
        }
        return { miss: miss, wait: wait, still: still, good: good, hide: hide, learn: learn, noted: noted, list: list, toggle: toggle, on: on, step: step, showing: function () { return open ? open.kind : ''; } };
    };
})();
