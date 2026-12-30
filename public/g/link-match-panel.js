/*
 * Giao diện dùng chung của ván theo lượt qua link (docs/nghiep-vu/153, 155): nút Gửi nước đi, Sao chép link, Mã QR,
 * Chơi ván mới, ô link chép tay, xem lại ván từng nước, danh sách ván trên màn mở đầu và việc mở link bạn gửi.
 * Game chỉ lo phần của mình: vẽ ván (enter) và nhận nước đi. Kiểu chữ ở link-match.css.
 */
(function () {
    'use strict';
    /**
     * o.links   LinkMatch(game, rules)
     * o.foot    thanh nút dưới bàn; o.before: nút mà các nút của ván chèn vào phía trước
     * o.enter   function (m, quiet): game vẽ ván m; quiet = vừa xem lại xong, không cần chiếu lại nước cuối
     * o.view    function (m, n, forward): (không bắt buộc) vẽ thế cờ sau n nước đầu của ván m, không nhận nước đi;
     *           forward = vừa bước tới một nước, game có thể cho xem quân đi. Có hàm này thì có nút Xem lại ván.
     * o.tell    function (text): hiện một dòng chữ cho người chơi
     * o.busy    function (): true khi đang dở một ván khác (với máy), link tới không được cắt ngang
     * o.commit  function (): (không bắt buộc) chốt nước đang chọn ngay trước khi gửi
     * o.words   { bad, title, turn, over }: lời báo link hỏng và lời kèm khi chia sẻ
     */
    window.LinkMatch.ui = function (o) {
        var links = o.links, T = window.T, cur = null, bad = false, qrLib = null, el = {}, rev = null; // rev: đang xem lại tới nước thứ mấy; null = không xem lại

        function make(tag, id, cls, into, before) {
            var n = document.createElement(tag);
            n.id = id; if (cls) n.className = cls; n.hidden = true;
            if (tag === 'button') n.type = 'button';
            into.insertBefore(n, before || null);
            return (el[id] = n);
        }
        make('button', 'send', 'act', o.foot, o.before);
        make('button', 'undo', 'link', o.foot, o.before).textContent = T('Đi lại', 'Take back');
        make('button', 'copy', 'link', o.foot, o.before).textContent = T('Sao chép link', 'Copy link');
        make('button', 'qrBtn', 'link', o.foot, o.before).textContent = T('Mã QR', 'QR code');
        make('button', 'again', 'link', o.foot, o.before).textContent = T('Chơi ván mới', 'New game');
        make('button', 'review', 'link', o.foot, o.before).textContent = T('Xem lại ván', 'Replay');
        // Thanh xem lại: về đầu, lùi, "Nước n/N", tới, về cuối, Xong.
        make('div', 'reviewBar', 'by-link-review', o.foot, o.before);
        el.reviewBar.setAttribute('role', 'group'); el.reviewBar.setAttribute('aria-label', T('Xem lại ván', 'Replay'));
        [['revFirst', '⏮', T('Về đầu ván', 'To the start')], ['revPrev', '◀', T('Lùi một nước', 'One move back')], ['revAt', '', ''], ['revNext', '▶', T('Tới một nước', 'One move forward')], ['revLast', '⏭', T('Tới cuối ván', 'To the end')], ['revDone', T('Xong', 'Done'), '']].forEach(function (b) {
            var n = make(b[0] === 'revAt' ? 'span' : 'button', b[0], b[0] === 'revDone' ? 'act' : '', el.reviewBar);
            n.hidden = false; n.textContent = b[1];
            if (b[2]) n.setAttribute('aria-label', b[2]);
        });
        el.revAt.setAttribute('aria-live', 'polite');
        make('input', 'linkBox', 'by-link-url', o.foot, o.before).readOnly = true;
        el.linkBox.setAttribute('aria-label', T('Link ván', 'Game link'));
        make('div', 'qr', 'qr-sheet', document.body);
        el.qr.setAttribute('role', 'dialog'); el.qr.setAttribute('aria-modal', 'true'); el.qr.setAttribute('aria-labelledby', 'qrT');
        el.qr.innerHTML = '<div class="qr-card"><p id="qrT"></p><div class="qr-pic" id="qrPic" aria-hidden="true"></div><button type="button" id="qrX"></button></div>';
        var qrPic = el.qr.querySelector('#qrPic'), qrX = el.qr.querySelector('#qrX');
        el.qr.querySelector('#qrT').textContent = T('Bạn ấy quét mã này bằng camera để mở ván.', 'Your friend scans this with their camera to open the game.');
        qrX.textContent = T('Đóng', 'Close');

        /** Trang game9k.com bao quanh (cùng nguồn) nếu có, để link gửi đi mở đúng trang chơi. */
        function host() {
            try { if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent; } catch (e) { /* trang khác nguồn */ }
            return window;
        }
        function url() { var w = host(); return w.location.origin + w.location.pathname + links.encode(cur); }
        /** Báo trang chơi để đếm: chỉ tên bước, không mã ván, không nước đi (docs/nghiep-vu/153). */
        function report(step) {
            try { if (window.parent !== window) window.parent.postMessage({ type: 'g9k:match', step: step }, location.origin); } catch (e) { /* không trong Game9K */ }
        }
        function copy() {
            // Không dùng hộp thoại prompt: khung game trên trang chơi bị sandbox chặn hộp thoại. Hiện link ngay trên trang để tự chép.
            var link = url(), manual = function () {
                el.linkBox.value = link; el.linkBox.hidden = false;
                o.tell(T('Chép link này và gửi cho bạn:', 'Copy this link and send it to your friend:'));
                try { el.linkBox.focus({ preventScroll: true }); el.linkBox.select(); } catch (e) { /* vẫn chép tay được */ }
            };
            if (!navigator.clipboard) return manual();
            navigator.clipboard.writeText(link).then(function () { o.tell(T('Đã chép link. Dán vào tin nhắn cho bạn.', 'Link copied. Paste it in a message.')); }, manual);
        }
        /** Mã QR của link, cho bạn ngồi cạnh quét. Vẽ ngay trên máy (vendor/qrcode-generator, chỉ tải khi bấm), không gửi link đi đâu. */
        function showQr() {
            if (!cur) return;
            var link = url();
            if (!qrLib) qrLib = new Promise(function (ok, no) {
                var s = document.createElement('script');
                s.src = 'vendor/qrcode-generator.min.js'; s.onload = ok; s.onerror = function () { qrLib = null; s.remove(); no(); };
                document.head.appendChild(s);
            });
            qrLib.then(function () {
                if (!cur) return;
                var q = window.qrcode(0, 'M');
                q.addData(link); q.make();
                qrPic.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
                el.qr.hidden = false;
                try { qrX.focus({ preventScroll: true }); } catch (e) { /* vẫn đóng được bằng chạm */ }
            }, copy); // không tải được bộ vẽ mã: vẫn đưa link
        }
        function hideQr() { if (el.qr.hidden) return; el.qr.hidden = true; qrPic.innerHTML = ''; try { el.qrBtn.focus({ preventScroll: true }); } catch (e) { /* nút đã ẩn */ } }
        /** Link của nước này vừa được đưa ra (gửi, chép hay mã QR): lần đầu thì đếm bước mời / kết thúc. Không lưu lại. */
        function mark() {
            if (!cur) return;
            if (cur.sent === false) {
                if (cur.moves.length === 1) report('invite');
                if (links.state(cur.moves).over) report('finish');
            }
            cur.sent = true; hud(cur);
        }
        function share() {
            if (!cur) return;
            mark();
            if (!navigator.share) return copy();
            navigator.share({ title: o.words.title, text: links.state(cur.moves).over ? o.words.over : o.words.turn, url: url() })
                .catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
        }

        /**
         * Cập nhật các nút theo ván m. ready: nước đang chọn đã sẵn để chốt (game chốt bằng nút Gửi);
         * game tự chốt ngay trên bàn thì bỏ trống, nút Gửi chỉ sáng sau khi đã đi.
         */
        function hud(m, ready) {
            cur = m; rev = null; el.reviewBar.hidden = true;
            var st = links.state(m.moves), mine = !st.over && st.turn === m.side;
            document.body.classList.add('by-link');
            el.send.hidden = false;
            el.send.textContent = st.over ? T('Gửi kết quả', 'Send result') : mine || m.sent === false ? T('Gửi nước đi', 'Send move') : T('Gửi lại link', 'Send again');
            el.send.disabled = mine ? !ready : !m.moves.length;
            el.copy.hidden = el.qrBtn.hidden = !m.moves.length || mine;
            el.again.hidden = !st.over;
            el.undo.hidden = m.sent !== false || !m.moves.length; // nước vừa đi mà chưa gửi thì còn rút lại được
            el.review.hidden = !o.view || m.moves.length < 2 || !(st.over || mine); // lúc đang chờ gửi thì hàng nút đã đủ chật
            el.linkBox.hidden = true;
            return { over: st.over, mine: mine, winner: st.winner, turn: st.turn, state: st };
        }
        function off() {
            cur = null; rev = null; el.reviewBar.hidden = el.review.hidden = true;
            document.body.classList.remove('by-link');
            el.send.hidden = el.undo.hidden = el.copy.hidden = el.qrBtn.hidden = el.again.hidden = el.linkBox.hidden = true;
            hideQr();
        }
        /** Ghi một nước vào ván và nhớ trên máy. Bước mời / kết thúc được đếm lúc bấm Gửi (share). */
        function push(m, code) {
            m.moves.push(code); m.note = ''; m.sent = false;
            links.save(m);
        }
        /** Xem lại ván: vẽ thế cờ sau n nước đầu. Ván không đổi, không gửi gì đi. */
        function show(n) {
            if (!cur || !o.view) return;
            var total = cur.moves.length, was = rev;
            rev = Math.max(0, Math.min(total, n));
            el.send.hidden = el.undo.hidden = el.copy.hidden = el.qrBtn.hidden = el.again.hidden = el.review.hidden = el.linkBox.hidden = true;
            el.reviewBar.hidden = false;
            el.revAt.textContent = T('Nước ', 'Move ') + rev + '/' + total;
            el.revFirst.disabled = el.revPrev.disabled = rev === 0;
            el.revNext.disabled = el.revLast.disabled = rev === total;
            o.tell(rev === 0 ? T('Xem lại ván: bàn lúc bắt đầu.', 'Replay: the starting position.') : rev === total ? T('Xem lại ván: nước cuối cùng.', 'Replay: the last move.') : T('Xem lại ván: sau nước ', 'Replay: after move ') + rev + '.');
            o.view(cur, rev, was !== null && rev === was + 1);
        }
        /** Thôi xem lại: trở về đúng ván đang chơi. */
        function resume() { if (!cur || rev === null) return; var m = cur; rev = null; el.reviewBar.hidden = true; o.enter(m, true); }
        /** Rút lại nước vừa đi khi chưa gửi cho bạn. */
        function undo() {
            if (!cur || cur.sent !== false || !cur.moves.length) return;
            cur.moves.pop(); delete cur.sent;
            links.save(cur);
            o.enter(cur);
        }
        /** Lời báo khi link vừa mở cũ hơn hoặc không khớp ván máy đang nhớ; '' nếu không có gì để báo. */
        function note(m) {
            return m.note === 'old' ? T('Link này cũ hơn ván đang nhớ.', 'That link is older than your game.') : m.note === 'other' ? T('Link không khớp ván đang nhớ.', 'That link does not match your game.') : '';
        }

        /** Nút mời bạn và tối đa 3 ván đang chơi qua link, trên màn mở đầu và màn hết lượt. */
        function fill(cover) {
            cover = cover || document.querySelector('.cover');
            if (!cover) return;
            var old = cover.querySelectorAll('.by-link-box');
            for (var k = 0; k < old.length; k++) old[k].remove();
            function box() { var d = document.createElement('div'); d.className = 'by-link-box'; return d; }
            function button(into, label, fn, mine) {
                var btn = document.createElement('button');
                btn.type = 'button'; btn.textContent = label; btn.onclick = fn; if (mine) btn.className = 'mine'; into.appendChild(btn);
            }
            var games = links.list().filter(function (m) { return m.moves.length; }).map(function (m) {
                var st = links.state(m.moves);
                return { m: m, over: st.over, mine: !st.over && st.turn === m.side };
            });
            var open = function (g) { return function () { o.enter(g.m); }; };
            // Trên cùng: ván đang chờ mình đi (và lời báo link hỏng), để không phải cuộn mới thấy.
            var top = box(), waiting = games.filter(function (g) { return g.mine; }).slice(0, 3);
            top.classList.add('turn');
            if (bad) { var p = document.createElement('p'); p.textContent = o.words.bad; top.appendChild(p); }
            waiting.forEach(function (g) { button(top, T('Tới lượt bạn', 'Your turn') + ' · #' + g.m.id.slice(0, 4), open(g), true); });
            var first = cover.querySelector('.duo-setup') || cover.querySelector('.levels');
            if (top.firstChild && first && first.parentNode === cover) cover.insertBefore(top, first);
            cover.classList.toggle('has-turn', !!top.parentNode);
            // Cuối màn: lời mời, rồi các ván còn lại.
            var rest = box();
            button(rest, T('✉️ Chơi với bạn qua tin nhắn', '✉️ Play a friend by message'), function () { o.enter(links.create()); });
            games.filter(function (g) { return !g.mine; }).slice(0, 3 - waiting.length).forEach(function (g) {
                button(rest, (g.over ? T('Đã xong', 'Finished') : T('Đợi bạn ấy', "Friend's turn")) + ' · #' + g.m.id.slice(0, 4), open(g));
            });
            cover.appendChild(rest);
        }
        /** Mở link bạn gửi: #match=… trên trang chơi (hoặc ngay trên trang game). */
        function fromLink() {
            var hash = String(host().location.hash || ''), from = links.parse(hash);
            if (!from) {
                // Link ván bị cắt hay sửa: nói rõ ở màn mở đầu thay vì im lặng.
                if (/^#match=/.test(hash) && !cur && !o.busy()) { bad = true; fill(); }
                return;
            }
            if (o.busy()) return; // đang dở ván với máy thì không cắt ngang
            bad = false;
            var m = links.open(from);
            if (m.fresh) report('open');
            o.enter(m);
        }
        /** Gọi một lần khi game đã dựng xong: mở link đang có trên trang và nghe link mới. */
        function start() {
            fromLink();
            var page = host();
            page.addEventListener('hashchange', fromLink);
            addEventListener('pagehide', function () { page.removeEventListener('hashchange', fromLink); });
        }

        el.send.onclick = function () { if (!cur) return; if (o.commit) o.commit(); share(); };
        el.undo.onclick = undo;
        el.review.onclick = function () { show(0); try { el.revNext.focus({ preventScroll: true }); } catch (e) { /* vẫn bấm được */ } };
        el.revFirst.onclick = function () { show(0); };
        el.revPrev.onclick = function () { show(rev - 1); };
        el.revNext.onclick = function () { show(rev + 1); };
        el.revLast.onclick = function () { show(cur ? cur.moves.length : 0); };
        el.revDone.onclick = resume;
        el.copy.onclick = function () { mark(); copy(); };
        el.qrBtn.onclick = function () { mark(); showQr(); };
        qrX.onclick = hideQr;
        el.qr.onclick = function (e) { if (e.target === el.qr) hideQr(); };
        addEventListener('keydown', function (e) { if (e.key === 'Escape') hideQr(); });
        el.again.onclick = function () { o.enter(links.create()); };

        return { hud: hud, off: off, push: push, note: note, fill: fill, start: start };
    };
})();
