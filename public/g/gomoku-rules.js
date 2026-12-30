/* Luật cờ caro cho ván qua link (link-match.js): một nước là số ô 0..size²-1, 5 quân liên tiếp thắng. Hàm thuần, không đụng tới trang. */
(function () {
    'use strict';
    var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
    window.GomokuRules = function (size) {
        return {
            size: size, codes: size * size, max: size * size, width: 2,
            /** Thế cờ sau dãy nước (1 đi trước, 2 đi sau); null nếu dãy nước sai luật. */
            play: function (moves) {
                var b = [], won = 0;
                for (var n = 0; n < moves.length; n++) {
                    var i = moves[n], who = (n % 2) + 1;
                    if (won || b[i]) return null;
                    b[i] = who;
                    var r = Math.floor(i / size), c = i % size;
                    DIRS.forEach(function (d) {
                        var run = 1;
                        [1, -1].forEach(function (s) {
                            for (var k = 1; ; k++) {
                                var y = r + d[0] * k * s, x = c + d[1] * k * s;
                                if (y < 0 || x < 0 || y >= size || x >= size || b[y * size + x] !== who) break;
                                run++;
                            }
                        });
                        if (run >= 5) won = who;
                    });
                }
                return { over: !!won || moves.length === size * size, winner: won, turn: (moves.length % 2) + 1 };
            },
        };
    };
})();
