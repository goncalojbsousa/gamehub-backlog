/**
 * "Chip của bạn trong game" (docs/nghiep-vu/138 B), for Game9K's own games in /g/. Load it after g9k.js:
 *
 *   G9K.chip().then(function (look) { ... });
 *     look.items   { vehicle, head, face, neck, back, paint, decal }: item ids of src/lib/chip-items/catalog.ts, or null
 *     look.colors  { hull, trim }: the two colours of the paint
 *
 * What the player's Chip wears and nothing else: no name, no age, no id, and no way to change it. Read from
 * the device by the play page, no network. Asked once; it never fails: the default Chip when nobody answers.
 */
(function () {
    'use strict';
    var asked = null, WAIT_MS = 4000;
    function ask() {
        // DEFAULT_LOADOUT and the classic paint (tests/player/chip-in-game.test.ts keeps them the same).
        var plain = {
            items: { vehicle: '9kship', head: null, face: null, neck: 'scarf-blue', back: null, paint: 'paint-classic', decal: 'decal-star' },
            colors: { hull: '#FFF7ED', trim: '#F97316' },
        };
        // Only a page of this very origin is asked: anywhere else the question never leaves the game.
        try {
            if (window.parent === window || !location.origin || window.parent.location.origin !== location.origin) return Promise.resolve(plain);
        } catch (e) { return Promise.resolve(plain); }
        return new Promise(function (resolve) {
            function done(look) { clearTimeout(clock); window.removeEventListener('message', hear); resolve(look); }
            function hear(e) {
                // WebKit can name this frame itself as the sender of an answer (see Saves in g9k.js).
                if (e.origin !== location.origin || (e.source !== window.parent && e.source !== window)) return;
                if (e.data && e.data.type === 'g9k:chip_look' && e.data.items && e.data.colors) done({ items: e.data.items, colors: e.data.colors });
            }
            var clock = setTimeout(function () { done(plain); }, WAIT_MS);
            window.addEventListener('message', hear);
            window.parent.postMessage({ type: 'g9k:chip' }, location.origin);
        });
    }
    if (window.G9K) window.G9K.chip = function () { return asked || (asked = ask()); };
})();
