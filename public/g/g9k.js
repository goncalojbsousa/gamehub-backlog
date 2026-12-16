/**
 * Game9K SDK: tells the Game9K play page when a round starts and ends.
 *
 * Studios can load this file from their own game, or copy the two lines that
 * matter. The page only listens to the origin the game is served from.
 *
 *   <script src="https://YOUR-COPY/g9k.js"></script>
 *   G9K.roundStart();
 *   G9K.roundEnd(1250);   // a whole number; leave it out if the game has no score
 *
 * Nothing about the player is read or sent.
 */
(function () {
    'use strict';
    function post(message) {
        // Opened on its own (no Game9K page around it): nothing to tell.
        if (window.parent === window) return;
        window.parent.postMessage(message, '*');
    }
    window.G9K = {
        roundStart: function () {
            post({ type: 'g9k:round_start' });
        },
        roundEnd: function (score) {
            post(Number.isSafeInteger(score) ? { type: 'g9k:round_end', score: score } : { type: 'g9k:round_end' });
        },
    };
})();
