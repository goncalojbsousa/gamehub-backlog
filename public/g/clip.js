/**
 * Save the end of a round as a short video (docs/nghiep-vu/151-quay-video-van-choi.md).
 * The player turns it on; off by default, so it costs nothing otherwise. Only the game's canvas
 * and sound are recorded, on this device: no camera, no microphone, nothing uploaded, nothing
 * posted for them. Load it after g9k.js and before the game's own sound script.
 *
 * Every own game carries it: <script src="../clip.js" data-id="g9k-ran-san-moi"></script>.
 * `data-id` names the play page (/play/g9k-…) when the game file's name differs from the shelf id
 * (snake.html is g9k-ran-san-moi), one chip- prefix. The board is found on
 * canvas#deep, #flat, #view, any canvas marked data-g9k-clip, or the biggest canvas in view —
 * so a game only needs its own drawing code, no extra plumbing.
 */
(function () {
    'use strict';
    var SEGMENT = 15000, SHORTEST = 6000, WIDTH = 540, FPS = 24, KEY = 'g9k-clip';
    var found = location.pathname.match(/\/g\/([a-z0-9-]+)/);
    if (!found || !window.MediaRecorder || !window.G9K || !HTMLCanvasElement.prototype.captureStream) return;
    var type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
    if (!type) return;
    if (window.G9KClip) return; // the page already carries a recorder: a pasted-twice tag adds nothing
    var named = document.currentScript && document.currentScript.getAttribute('data-id');
    var link = 'https://game9k.com/play/' + (named || 'g9k-' + found[1]);
    function tr(vi, en) { return document.documentElement.lang === 'vi' ? vi : en; }

    // ─── Sound: every node the game plugs into its speakers is also plugged into a tap ───
    var taps = [], mixer = null, mixed = null, connect = window.AudioNode && AudioNode.prototype.connect;
    function hear(tap) { if (mixer && !tap.heard) { tap.heard = true; mixer.createMediaStreamSource(tap.out.stream).connect(mixed); } }
    if (connect) AudioNode.prototype.connect = function (to) {
        var result = connect.apply(this, arguments);
        try {
            var ctx = this.context;
            if (ctx !== mixer && to === ctx.destination && ctx.createMediaStreamDestination) {
                var tap = taps.filter(function (t) { return t.ctx === ctx; })[0];
                if (!tap) { tap = { ctx: ctx, out: ctx.createMediaStreamDestination() }; taps.push(tap); hear(tap); }
                connect.call(this, tap.out);
            }
        } catch (e) { /* the game still sounds */ }
        return result;
    };
    function soundTrack() {
        var Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio || !connect) return null;
        if (!mixer) { mixer = new Audio(); mixed = mixer.createMediaStreamDestination(); taps.forEach(hear); }
        if (mixer.state === 'suspended') mixer.resume();
        return mixed.stream.getAudioTracks()[0];
    }

    // ─── Picture ───
    var on = false, round = false, job = null, clip = null, take = 0; // take: which round a clip belongs to
    try { on = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage refused */ }
    var small = document.createElement('canvas'), pen = small.getContext('2d');
    function fits(c) { return !c.hidden && c.width > 2 && c.offsetParent !== null; }
    function source() {
        // 1. a canvas the game marked as its board wins, whatever the page paints behind it
        var marked = document.querySelectorAll('canvas[data-g9k-clip]');
        for (var i = 0; i < marked.length; i++) if (fits(marked[i])) return marked[i];
        // 2. the shared board names, first one shown (chip-garden-design hides the twin layer)
        var named = document.querySelectorAll('canvas#deep, canvas#flat, canvas#view');
        for (i = 0; i < named.length; i++) if (fits(named[i])) return named[i];
        // 3. games paint the round on a canvas under any name: take the biggest one in view.
        var all = document.querySelectorAll('canvas');
        var best = null;
        for (i = 0; i < all.length; i++) if (fits(all[i]) && (!best || all[i].width * all[i].height > best.width * best.height)) best = all[i];
        return best;
    }
    function covered() { var v = document.getElementById('veil'); return document.hidden || (v && !v.hidden); }
    function size(from) {
        var w = Math.min(WIDTH, from.width), h = Math.round(from.height * w / from.width);
        small.width = w - (w % 2); small.height = h - (h % 2);
    }
    function paint(from) {
        pen.drawImage(from, 0, 0, small.width, small.height);
        pen.font = 'bold 14px system-ui, sans-serif'; pen.textAlign = 'right'; pen.textBaseline = 'bottom';
        pen.lineWidth = 3; pen.strokeStyle = 'rgba(0,0,0,.65)'; pen.fillStyle = '#ffd84a';
        var mark = link.slice(8);
        pen.strokeText(mark, small.width - 8, small.height - 8); pen.fillText(mark, small.width - 8, small.height - 8);
    }
    function segment(j) {
        var parts = [], rec = new MediaRecorder(j.stream, { mimeType: type, videoBitsPerSecond: 1500000 });
        var seg = { rec: rec, ran: 0 };
        seg.done = new Promise(function (resolve) {
            rec.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
            rec.onstop = function () { resolve({ parts: parts, ran: seg.ran }); };
        });
        rec.start(1000);
        return seg;
    }
    function begin() {
        var from = source();
        if (job || !on || !from) return;
        size(from); paint(from);
        var stream = small.captureStream(FPS), sound = null;
        try { sound = soundTrack(); } catch (e) { /* a silent clip */ }
        if (sound) stream.addTrack(sound);
        var j = job = { stream: stream, before: null, at: 0, drawn: 0, take: take };
        j.seg = segment(j);
        if (document.hidden) j.seg.rec.pause(); // begun hidden: pause until the tab shows
        dot.hidden = false;
        requestAnimationFrame(function step(now) {
            if (job !== j) return;
            requestAnimationFrame(step);
            var dt = j.at ? Math.min(100, now - j.at) : 0, rec = j.seg.rec;
            j.at = now;
            // menus, cards and a hidden tab are not part of the clip
            if (covered()) { if (rec.state === 'recording') rec.pause(); return; }
            if (rec.state === 'paused') rec.resume();
            var view = source();
            if (view && now - j.drawn >= 1000 / FPS - 4) { j.drawn = now; paint(view); }
            j.seg.ran += dt;
            if (j.seg.ran >= SEGMENT) { j.before = j.seg; j.before.rec.stop(); j.seg = segment(j); }
        });
    }
    /** Stops, keeping the last stretch: the current one, or the fuller one before when this one has only just begun. */
    function end(keep) {
        var j = job;
        if (!j) return;
        job = null; dot.hidden = true;
        // a fresh tape of a beat or two never beats the full stretch before it — whatever way the tape stopped
        var last = j.before && j.seg.ran < SHORTEST ? j.before : j.seg;
        if (j.seg.rec.state !== 'inactive') j.seg.rec.stop();
        last.done.then(function (got) {
            j.stream.getVideoTracks().forEach(function (t) { t.stop(); });
            if (!keep || j.take !== take || !got.parts.length) return;
            var kind = type.split(';')[0];
            clip = new File(got.parts, 'chip-' + (named ? named.replace(/^g9k-/, '') : found[1]).replace(/^chip-/, '') + (kind === 'video/mp4' ? '.mp4' : '.webm'), { type: kind });
            show();
        });
    }

    // ─── The bar under the menus ───
    var style = document.createElement('style');
    style.textContent = '.g9kClip{position:fixed;left:50%;transform:translateX(-50%);bottom:max(8px,env(safe-area-inset-bottom));z-index:20;display:flex;flex-wrap:wrap;justify-content:center;gap:5px;width:max-content;max-width:96vw}' +
        '.g9kClip button{font:700 13px system-ui,sans-serif;min-height:44px;padding:0 10px;white-space:nowrap;border-radius:999px;border:2px solid #fff;background:#241a4d;color:#fff;cursor:pointer}' +
        '.g9kClip[hidden],.g9kClip button[hidden]{display:none}body.g9kClipOn .veil{padding-bottom:68px}@media(min-width:900px){body.g9kClipOn .veil .sheet{max-height:calc(100vh - 90px)!important}}' +
        '.g9kRec{position:fixed;left:8px;bottom:8px;z-index:9;width:10px;height:10px;border-radius:50%;background:#ff3b5c;pointer-events:none}.g9kRec[hidden]{display:none}';
    var bar = document.createElement('div'), dot = document.createElement('i');
    bar.className = 'g9kClip'; bar.hidden = true; dot.className = 'g9kRec'; dot.hidden = true;
    function button(press) { var b = document.createElement('button'); b.type = 'button'; b.onclick = press; bar.appendChild(b); return b; }
    var toggle = button(function () {
        on = !on;
        try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* kept for this visit */ }
        // switched off mid-round: what is on tape can be saved at once, however short
        if (!on) end(true); else { try { soundTrack(); } catch (e) { /* a silent clip */ } begin(); }
        show();
    });
    var save = button(function () {
        if (!clip) return;
        // "Lưu" means save: the file goes straight to the device — the a[download] way every
        // open-source recorder saves (RecordRTC's invokeSaveAsDialog, FileSaver's saveAs).
        var a = document.createElement('a');
        a.href = URL.createObjectURL(clip); a.download = clip.name; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    });
    var dare = button(function () {
        function copy() { if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { dare.textContent = tr('Đã chép link', 'Link copied'); }, function () { dare.textContent = link; }); else dare.textContent = link; }
        if (navigator.share) navigator.share({ url: link }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
        else copy();
    });
    function show() {
        var veil = document.getElementById('veil'), menu = !!veil && !veil.hidden;
        bar.hidden = !menu;
        document.body.classList.toggle('g9kClipOn', menu);
        toggle.textContent = on ? tr('🎬 Đang bật quay', '🎬 Recording on') : tr('🎬 Quay video', '🎬 Record');
        toggle.setAttribute('aria-pressed', String(on));
        save.textContent = tr('⬇ Lưu video', '⬇ Save video');
        dare.textContent = tr('🔗 Thách bạn', '🔗 Challenge');
        save.hidden = dare.hidden = !clip || !!job;
        tell();
    }

    // ─── The same two buttons on the Game9K page, under the frame (src/components/play/clip-controls.tsx) ───
    // Our own games share the page's origin: the page reads the state here and toggles and saves
    // through these calls, so one implementation serves both bars.
    var mounted = false;
    function tell() { if (mounted && window.parent !== window) window.parent.postMessage({ type: 'g9k:clip' }, location.origin); }
    window.G9KClip = {
        state: function () {
            return { on: on, file: job ? null : clip, link: link, toggleLabel: toggle.textContent, saveLabel: save.textContent };
        },
        toggle: function () { toggle.onclick(); },
        save: function () { save.onclick(); }
    };

    var roundStart = G9K.roundStart, roundEnd = G9K.roundEnd;
    G9K.roundStart = function () {
        var result = roundStart.apply(G9K, arguments);
        round = true; clip = null; take++;
        if (job && on) {
            // already recording since the player clicked Record: keep it rolling into the round
            job.take = take;
        } else {
            end(false);
            // the menu or the round view shuts in the same click: start once the board is drawn,
            // and look again for a moment if the view is still a click away
            var tries = 0;
            (function soon() {
                if (!round || job || !on) return;
                if (source()) begin();
                else if (++tries < 6) setTimeout(soon, tries < 3 ? 120 : 350);
            })();
        }
        show();
        return result;
    };
    G9K.roundEnd = function () {
        var result = roundEnd.apply(G9K, arguments);
        round = false;
        // a moment more, for the last hit on screen
        setTimeout(function () { if (!round) end(true); }, 250);
        return result;
    };

    document.addEventListener('visibilitychange', function () {
        if (job) { var r = job.seg.rec, h = document.hidden; if (h ? r.state === 'recording' : r.state === 'paused') h ? r.pause() : r.resume(); }
    });

    function mount() {
        document.head.appendChild(style); document.body.appendChild(bar); document.body.appendChild(dot);
        var veil = document.getElementById('veil');
        // Games with the shared menu pause the tape while it is open; the rest keep the buttons on the page only.
        if (veil) new MutationObserver(show).observe(veil, { attributes: true, attributeFilter: ['hidden'], childList: true });
        mounted = true;
        show();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
