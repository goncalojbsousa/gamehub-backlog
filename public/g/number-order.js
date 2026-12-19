(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var COUNT = 25, PENALTY_MS = 2000;
    var next, misses, counting = false, timers = [], best;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('l1').textContent = T('Thời gian', 'Time');
    $('l2').textContent = T('Số tiếp theo', 'Next number');
    $('l3').textContent = T('Bấm sai (+2 giây)', 'Misses (+2 s)');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });
    var count = document.createElement('div');
    count.className = 'count'; count.hidden = true; count.setAttribute('aria-live', 'assertive');

    /** Grid as large as the stage allows, square; the "next" panel goes above (portrait) or beside it. */
    function layout() {
        var st = $('stage'), w = st.clientWidth - 24, h = st.clientHeight - 16, side = w > h * 1.25;
        var g = side ? Math.min(h, w - 230) : Math.min(w, h - 130);
        $('play').style.setProperty('--gw', Math.max(160, Math.min(720, Math.floor(g))) + 'px');
    }
    addEventListener('resize', layout);

    function progress() {
        var done = next - 1;
        $('fill').style.width = (done / COUNT * 100) + '%';
        $('bar').setAttribute('aria-valuenow', done);
        $('next').textContent = next > COUNT ? '✓' : next;
    }
    function deal() {
        $('grid').innerHTML = '';
        shuffle(Array.from({ length: COUNT }, function (_, i) { return i + 1; })).forEach(function (n) {
            var b = document.createElement('button');
            b.textContent = n;
            b.dataset.n = n;
            $('grid').appendChild(b);
        });
        $('grid').appendChild(count);
    }
    function at(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    $('grid').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || !round.playing() || counting || b.classList.contains('done')) return;
        var p = at(b);
        if (+b.dataset.n === next) {
            b.classList.add('done');
            b.setAttribute('aria-disabled', 'true');
            if (!calm && b.animate) b.animate([{ transform: 'scale(1.18)', filter: 'brightness(2)', boxShadow: '0 0 26px #6ee7b7' }, { transform: 'scale(1)', filter: 'brightness(1)', boxShadow: '0 0 0 transparent' }], { duration: 380, easing: 'ease-out' });
            FX.burst(p[0], p[1], next % 2 ? '#6ee7b7' : '#fde68a', 12);
            next++;
            progress();
            if (!calm && $('next').animate) $('next').animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
            if (next > COUNT) {
                clock.stop();
                var sec = Math.max(1, Math.ceil(clock.ms() / 1000));
                $('time').textContent = clockText(sec);
                $('stop').hidden = true;
                // Best of this visit only (kept in memory); confetti only for a new one.
                var record = best === undefined || sec < best, before = best;
                if (record) best = sec;
                if (record) { FX.sound('win'); FX.confetti(); } else FX.sound('good');
                setTimeout(function () {
                    round.end(sec, {
                        chipRecord: record, chipBest: before === undefined ? null : before, // Chíp nói cùng giọng với tiêu đề "Kỷ lục mới!"
                        shown: clockText(sec),
                        heading: record ? T('Kỷ lục mới!', 'New best!') : undefined,
                        text: T('Thời gian hoàn thành', 'Finish time') + (misses ? ' · ' + T('gồm ', 'with ') + misses * 2 + T(' giây phạt', ' s penalty') : '') + ' · ' + T('Tốt nhất lần này: ', 'Best this visit: ') + clockText(best),
                    });
                }, 1000);
                return;
            }
            FX.sound(next % 5 === 1 ? 'good' : 'tap');
        } else {
            clock.add(PENALTY_MS);
            misses++;
            $('miss').textContent = misses;
            b.classList.add('miss');
            FX.shake(b);
            FX.sound('bad');
            FX.float(p[0], p[1] - 10, T('+2 giây', '+2 s'), '#fb7185');
            setTimeout(function () { b.classList.remove('miss'); }, 300);
        }
    });
    /** 3, 2, 1, Go: the numbers stay hidden until the clock starts, so no one reads ahead. */
    function countdown() {
        counting = true;
        $('grid').classList.add('veil');
        count.hidden = false;
        [3, 2, 1, T('Đi!', 'Go!')].forEach(function (v, k) {
            timers.push(setTimeout(function () {
                count.innerHTML = '';
                var s = document.createElement('span');
                s.textContent = v;
                count.appendChild(s);
                FX.sound(k < 3 ? 'tap' : 'good');
                if (k === 3) {
                    counting = false;
                    $('grid').classList.remove('veil');
                    clock.start();
                    timers.push(setTimeout(function () { count.hidden = true; }, 600));
                }
            }, k * 700));
        });
    }
    $('stop').onclick = function () {
        if (!round.playing()) return;
        timers.forEach(clearTimeout); timers = [];
        counting = false; count.hidden = true;
        clock.stop();
        $('stop').hidden = true;
        FX.sound('lose');
        round.end(undefined, { heading: T('Đã kết thúc lượt', 'Round ended'), text: T('Lượt này không tính điểm.', 'No score this round.') });
    };
    next = 1; misses = 0;
    deal(); progress(); layout();
    FX.soundButton();
    var round = Round({
        title: T('Nối số 1→25', 'Count 1→25'),
        help: T('Chạm các số theo thứ tự 1 → 25 thật nhanh. Bấm sai bị cộng 2 giây.', 'Tap 1 → 25 in order, fast. A wrong tap adds 2 seconds.'),
        chip: { hint: T('Mẹo: liếc trước số kế tiếp trong lúc chạm số này.', 'Tip: spot the next number while you tap this one.'), lower: true, format: clockText },
        start: function () {
            next = 1; misses = 0;
            $('miss').textContent = '0'; $('time').textContent = '0:00';
            $('stop').hidden = false;
            deal(); progress(); layout();
            countdown();
        },
    });
})();
