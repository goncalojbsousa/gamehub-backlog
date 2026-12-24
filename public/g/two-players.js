/*
 * Chế độ "2 người cùng máy" dùng chung cho game theo lượt của Game9K: Cờ caro, Ô ăn quan, Cờ vua 3D
 * (docs/nghiep-vu/98-hai-nguoi-cung-may.md). Viết mới cho Game9K.
 *
 * Màn đầu có hai nút "Chơi với máy" (mặc định) và "2 người cùng máy". Trong ván hai người, hai thẻ
 * màu cho biết đến lượt ai: người 1 đỏ, người 2 xanh, kèm quân của mỗi người và chữ "Đến lượt".
 *   Ngồi cạnh nhau: hai thẻ nằm cạnh nhau ở trên.
 *   Ngồi đối diện:  mỗi người một thẻ ở phía mình, thẻ người 2 xoay 180° để đọc xuôi.
 *
 * Không đếm giờ, không tên thật, không gọi mạng, không lưu gì. Ván hai người không có điểm: game gọi
 * round.end(undefined, { silent: true }) nên không có kỷ lục, bảng xếp hạng hay XP; giờ chơi vẫn do trang tính.
 *
 *   var duo = TwoPlayers({ icons: ['X', 'O'], help: [chữ một người, chữ hai người], onMode: fn });
 *   duo.setup(khối chọn mức)   gắn các nút vào màn đầu hoặc màn kết thúc đang hiện
 *   duo.begin()                gọi khi ván bắt đầu; duo.on cho biết đang chơi hai người
 *   duo.turn(0 | 1 | -1)       đến lượt ai; duo.say(chữ), duo.note(người, số, chữ nhỏ), duo.icon(người, nền, màu)
 *   duo.starter                người đi trước ván này (đổi lượt sau mỗi ván xong)
 *   duo.done(0 | 1 | -1)       ván xong (-1 là hoà), trả về lựa chọn cho round.end
 *   duo.stop(nút, fn)          nút dừng ván: ván hai người phải chạm hai lần
 */
(function () {
    'use strict';
    var CSS =
        '.duo-setup{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:100%}' +
        '.duo-pick{display:flex;gap:8px;justify-content:center;max-width:100%}' +
        '.duo-pick[hidden],.duo-setup .levels[hidden]{display:none}' +
        '.duo-pick button{min-height:48px;padding:8px 14px;border-radius:14px;font-weight:700;font-size:15px;line-height:1.25;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.12)}' +
        '.duo-pick.duo-seat button{min-height:44px;font-size:14px;border-radius:999px}' +
        '.duo-pick button[aria-pressed="true"]{border-color:var(--accent);color:var(--accent);background:rgba(251,191,36,.12)}' +
        '.duo-row{display:none;gap:8px;padding:8px 12px;width:100%;max-width:760px;margin:0 auto}' +
        'body.duo .hud{display:none}body.duo .duo-row{display:flex}body.duo .duo-row:empty{display:none}' +
        'body.duo.duo-face .foot #msg,body.duo.duo-face>.msg{display:none}' +
        '.duo-card{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;padding:4px 12px;border-radius:14px;text-align:left;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.14);transition:background .2s,border-color .2s}' +
        '.duo-card i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#fffdf6;font:900 23px/1 system-ui,sans-serif;color:var(--duo)}' +
        '.duo-card div{flex:1;min-width:0}' +
        '.duo-card b{display:block;font-size:15px;line-height:1.25;white-space:nowrap}' +
        '.duo-card span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;line-height:1.25;color:var(--soft)}' +
        '.duo-card em{flex:none;font-style:normal;font-weight:800;font-size:22px;line-height:1.1;text-align:right;font-variant-numeric:tabular-nums}' +
        '.duo-card em small{display:block;font-size:14px;font-weight:700;line-height:1.1;color:#fecdd3}' +
        '.duo-card em:empty{display:none}' +
        '.duo-card.p1{--duo:#e11d48;--duo-bg:#9f1239}.duo-card.p2{--duo:#2563eb;--duo-bg:#1d4ed8}' +
        '.duo-card.on{background:var(--duo-bg);border-color:#fde68a;box-shadow:0 0 0 2px rgba(253,230,138,.35)}' +
        '.duo-card.on span{color:#fff;font-weight:700}' +
        'body.duo-face .duo-top .duo-card{transform:rotate(180deg)}' +
        '@media (max-height:460px){.cover{padding:6px 16px}.cover p{max-width:70ch;font-size:15px}.duo-setup{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:6px 14px}.duo-row{padding:4px 12px}.duo-card{min-height:44px;padding:2px 12px}.duo-card i{width:28px;height:28px;font-size:19px}' +
        '.duo-card div{display:flex;gap:10px;align-items:baseline}}';

    var GO = T('▶ Đến lượt', '▶ Your turn');
    var NAMES = [T('Người 1', 'Player 1'), T('Người 2', 'Player 2')];

    window.TwoPlayers = function (opts) {
        var style = document.createElement('style');
        style.textContent = CSS;
        document.head.appendChild(style);

        var stage = document.querySelector('.stage'), foot = document.querySelector('.foot');
        var top = row('duo-top'), bottom = row('duo-bottom');
        stage.parentNode.insertBefore(top, stage);
        foot.parentNode.insertBefore(bottom, foot);
        var cards = NAMES.map(function (name, k) {
            var c = document.createElement('div');
            c.className = 'duo-card p' + (k + 1);
            c.innerHTML = '<i aria-hidden="true"></i><div><b></b><span></span></div><em></em>';
            c.querySelector('i').textContent = opts.icons[k];
            c.querySelector('b').textContent = name;
            return c;
        });
        cards[0].setAttribute('role', 'status'); cards[1].setAttribute('role', 'status');

        // Điện thoại cầm dọc đặt giữa hai người: mặc định ngồi đối diện. Còn lại: ngồi cạnh nhau.
        var picked = false, face = !!(window.matchMedia && matchMedia('(pointer: coarse) and (orientation: portrait)').matches);
        var now = -1, kept = ['', ''], wins = [0, 0], shown = false;

        function row(cls) { var d = document.createElement('div'); d.className = 'duo-row ' + cls; return d; }
        function set(card, sel, text) { var n = card.querySelector(sel); if (n.textContent !== text) n.textContent = text; }
        function choice(cls, label, items, at, pick) {
            var box = document.createElement('div');
            box.className = 'duo-pick ' + cls;
            box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
            items.forEach(function (text, k) {
                var b = document.createElement('button');
                b.textContent = text;
                b.setAttribute('aria-pressed', String(k === at));
                b.onclick = function () {
                    [].forEach.call(box.children, function (x, j) { x.setAttribute('aria-pressed', String(j === k)); });
                    pick(k);
                };
                box.appendChild(b);
            });
            return box;
        }

        var me = {
            /** Ván đang chơi là ván hai người. Chỉ đổi khi ván bắt đầu. */
            on: false,
            starter: 0,
            names: NAMES,
            face: function () { return me.on && face; },
            setup: function (levels) {
                var cover = document.querySelector('.cover'), first = !shown, help = cover.querySelector('p');
                shown = true;
                var box = document.createElement('div');
                box.className = 'duo-setup';
                var seat = choice('duo-seat', T('Chỗ ngồi', 'Seats'), [T('Ngồi cạnh nhau', 'Side by side'), T('Ngồi đối diện', 'Face to face')], face ? 1 : 0, function (k) { face = k === 1; });
                function sync() { levels.hidden = picked; seat.hidden = !picked; }
                box.appendChild(choice('duo-mode', T('Cách chơi', 'Game mode'), [T('🤖 Chơi với máy', '🤖 Play the computer'), T('👥 2 người cùng máy', '👥 2 players, 1 device')], picked ? 1 : 0, function (k) {
                    picked = k === 1;
                    sync();
                    if (first) help.textContent = opts.help[k];
                }));
                box.appendChild(levels); box.appendChild(seat);
                sync();
                cover.insertBefore(box, cover.querySelector('.go'));
            },
            begin: function () {
                me.on = picked;
                document.body.classList.toggle('duo', me.on);
                document.body.classList.toggle('duo-face', me.on && face);
                // Ngồi đối diện: người 2 ở trên, người 1 ở dưới. Ngồi cạnh nhau: cả hai ở trên.
                if (me.on) { (face ? bottom : top).appendChild(cards[0]); top.appendChild(cards[1]); me.note(0, ''); me.note(1, ''); }
                me.turn(-1);
                if (opts.onMode) opts.onMode(me.on);
            },
            turn: function (who) {
                // Lời nhắc của lượt vừa xong (ví dụ "Hai ô trống liền: hết lượt.") còn ở thẻ người đó tới lượt sau.
                if (who !== now) kept[who < 0 ? 0 : who] = '';
                if (who < 0) kept = ['', ''];
                now = who;
                cards.forEach(function (c, k) {
                    c.classList.toggle('on', k === who);
                    set(c, 'span', who < 0 ? '' : kept[k] || (k === who ? GO : T('Chờ', 'Waiting')));
                });
            },
            /** Lời nhắc cho người đang đi, ở thẻ phía người đó. Chữ rỗng: trở lại "Đến lượt". */
            say: function (text) { if (now >= 0) { kept[now] = face ? text : ''; set(cards[now], 'span', kept[now] || GO); } },
            note: function (who, value, small) {
                var em = cards[who].querySelector('em');
                em.textContent = value;
                if (small) { var s = document.createElement('small'); s.textContent = small; em.appendChild(s); }
            },
            icon: function (who, back, color) { var i = cards[who].querySelector('i'); i.style.background = back; i.style.color = color; },
            wins: function () { return wins.slice(); },
            done: function (who, heading, extra) {
                me.turn(-1);
                if (who >= 0) wins[who]++;
                me.starter = 1 - me.starter;
                return {
                    chip: false, silent: true, // Chip không chọn phe; không báo ván về Game9K: không XP, không thử thách
                    heading: heading || (who < 0 ? T('Hoà! Hai bạn ngang sức', 'Draw! Evenly matched') : NAMES[who] + T(' thắng!', ' wins!')),
                    text: (extra ? extra + ' ' : '') + T('Tỉ số: ', 'Score: ') + NAMES[0] + ' ' + wins[0] + ' – ' + wins[1] + ' ' + NAMES[1] +
                        T('. Chơi 2 người không tính điểm kỷ lục. Ván sau ', '. Two-player games are not scored. ') + NAMES[me.starter] + T(' đi trước.', ' goes first next.'),
                };
            },
            /** Dừng giữa ván: không ai thắng, tỉ số và người đi trước giữ nguyên. */
            stopped: function () {
                me.turn(-1);
                return { chip: false, silent: true, heading: T('Đã dừng ván', 'Game stopped'), text: T('Ván này không tính thắng thua.', 'This game has no winner.') };
            },
            stop: function (btn, fn) {
                var timer = 0, label = '';
                function reset() { clearTimeout(timer); timer = 0; if (label) btn.textContent = label; label = ''; }
                btn.addEventListener('click', function () {
                    if (!me.on || timer) { reset(); fn(); return; }
                    // Hai người với tay qua bàn dễ chạm nhầm: chạm lần nữa trong 3 giây mới dừng.
                    label = btn.textContent;
                    btn.textContent = T('Chạm lần nữa để dừng', 'Tap again to stop');
                    timer = setTimeout(reset, 3000);
                });
            },
        };
        return me;
    };
})();
