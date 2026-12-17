(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var COUNT = 25, PENALTY_MS = 2000;
    var next, misses;
    $('l1').textContent = T('Thời gian', 'Time');
    $('l2').textContent = T('Tìm số', 'Find');
    $('l3').textContent = T('Bấm sai (+2 giây)', 'Misses (+2 s)');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });

    function deal() {
        $('grid').innerHTML = '';
        shuffle(Array.from({ length: COUNT }, function (_, i) { return i + 1; })).forEach(function (n) {
            var b = document.createElement('button');
            b.textContent = n;
            b.dataset.n = n;
            $('grid').appendChild(b);
        });
    }
    $('grid').addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || !round.playing() || b.classList.contains('done')) return;
        if (+b.dataset.n === next) {
            b.classList.add('done');
            b.setAttribute('aria-disabled', 'true');
            next++;
            if (next > COUNT) {
                clock.stop();
                var sec = Math.max(1, Math.ceil(clock.ms() / 1000));
                $('time').textContent = clockText(sec);
                $('stop').hidden = true;
                $('next').textContent = '✓';
                round.end(sec, { shown: clockText(sec), text: T('Thời gian hoàn thành', 'Finish time') + (misses ? ' · ' + T('gồm ', 'with ') + misses * 2 + T(' giây phạt', ' s penalty') : '') });
                return;
            }
            $('next').textContent = next;
        } else {
            clock.add(PENALTY_MS);
            misses++;
            $('miss').textContent = misses;
            b.classList.remove('miss');
            void b.offsetWidth; // restart the shake
            b.classList.add('miss');
            if (navigator.vibrate) navigator.vibrate(30);
            setTimeout(function () { b.classList.remove('miss'); }, 350);
        }
    });
    $('stop').onclick = function () {
        if (!round.playing()) return;
        clock.stop();
        $('stop').hidden = true;
        round.end(undefined, { heading: T('Đã kết thúc lượt', 'Round ended'), text: T('Lượt này không tính điểm.', 'No score this round.') });
    };
    deal();
    var round = Round({
        title: T('Nối số 1→25', 'Count 1→25'),
        help: T('Bấm lần lượt các số từ 1 đến 25 càng nhanh càng tốt. Bấm sai bị cộng 2 giây.', 'Tap the numbers from 1 to 25 in order, as fast as you can. A wrong tap adds 2 seconds.'),
        start: function () {
            next = 1; misses = 0;
            $('next').textContent = '1'; $('miss').textContent = '0'; $('time').textContent = '0:00';
            $('stop').hidden = false;
            deal();
            clock.start();
        },
    });
})();
