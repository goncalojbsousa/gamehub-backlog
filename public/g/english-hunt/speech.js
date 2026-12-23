/** Chip Tìm Đồ Bằng Tiếng Anh · plays one word or sentence out of the picture's sound files, which come with the game (voice/). Game9K's own code. */
(function () {
    'use strict';
    var ctx = null, files = {}, playing = null, turn = 0;
    function wake() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ctx = new A(); } catch (e) { ctx = null; } } if (ctx && ctx.state !== 'running' && !document.hidden) ctx.resume(); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('pointerup', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (!ctx) return; if (document.hidden) { stop(); ctx.suspend(); } else ctx.resume(); });
    /** The bytes of a file in this game's own folder. */
    function load(name) { if (!files[name]) { files[name] = { bytes: fetch('voice/' + name + '.mp3').then(function (r) { if (!r.ok) throw new Error('sound'); return r.arrayBuffer(); }), sound: null }; files[name].bytes.catch(function () { delete files[name]; }); } return files[name]; }
    function sound(name) { var f = load(name); if (!f.sound) f.sound = f.bytes.then(function (b) { return new Promise(function (ok, no) { ctx.decodeAudioData(b.slice(0), ok, no); }); }); return f.sound; }
    function stop() { turn++; if (playing) { try { playing.stop(); } catch (e) { /* already over */ } playing = null; } }
    /** Says it; resolves true when it was heard to the end, false when it could not be or something else was said. */
    function say(scene, kind, n) {
        stop(); // phrases come first in the second file, then sentences
        var mine = turn, spot = kind === 'words' ? HuntVoice[scene].words[n] : HuntVoice[scene].lines[n + (kind === 'lines' ? HuntScenes.scene(scene).phrases.length : 0)]; wake();
        if (!spot || !ctx || !FX.soundOn()) return Promise.resolve(false);
        return sound(scene + '-' + (kind === 'words' ? 'words' : 'lines')).then(function (b) {
            if (mine !== turn || document.hidden) return false;
            return new Promise(function (ok) { var s = ctx.createBufferSource(), over = false; s.buffer = b; s.connect(ctx.destination); playing = s; s.onended = function () { if (over) return; over = true; if (playing === s) playing = null; ok(mine === turn); }; s.start(0, Math.max(0, spot[0] - 0.06), spot[1] + 0.2); });
        }).catch(function () { return false; });
    }
    window.HuntSpeech = { say: say, stop: stop, ready: function (scene) { load(scene + '-words'); load(scene + '-lines'); }, can: function () { return !!(window.AudioContext || window.webkitAudioContext); } };
})();
