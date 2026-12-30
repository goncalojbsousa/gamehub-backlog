/** Round video (doc 151): opt-in, canvas + game sound only; load after g9k.js, before game sound. */
(function () {
    'use strict';
    var SEGMENT = 15000, SHORTEST = 6000, WIDTH = 540, FPS = 24, KEY = 'g9k-clip';
    var found = location.pathname.match(/\/g\/([a-z0-9-]+)/);
    if (!found || !window.MediaRecorder || !window.G9K || !HTMLCanvasElement.prototype.captureStream) return;
    var type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
    if (!type) return;
    if (window.G9KClip) return; // duplicate tag: keep the first
    var tag = document.currentScript, named = tag && tag.getAttribute('data-id');
    // public challenge link, not the stored id
    var link = 'https://game9k.com/play/' + ((tag && tag.getAttribute('data-slug')) || named || 'g9k-' + found[1]);
    function tr(vi, en) { return document.documentElement.lang === 'vi' ? vi : en; }

    // Sound: tap every game voice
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
    function hush() {
        try {
            // keeps a quiet tape alive
            var s = mixer.createConstantSource ? mixer.createConstantSource() : mixer.createOscillator(), g;
            if (s.offset) s.offset.value = 0; else { g = mixer.createGain(); g.gain.value = 0; s.connect(g); }
            (s.offset ? s : g).connect(mixed); s.start();
        } catch (e) { /* the game's sound still rides along */ }
    }
    function soundTrack() {
        var Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio || !connect) return null;
        if (!mixer) { mixer = new Audio(); mixed = mixer.createMediaStreamDestination(); hush(); taps.forEach(hear); }
        if (mixer.state === 'suspended') mixer.resume();
        return mixed.stream.getAudioTracks()[0];
    }

    // ─── Picture ───
    var on = false, round = false, job = null, clip = null, take = 0;
    try { on = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage refused */ }
    var small = document.createElement('canvas'), pen = small.getContext('2d');
    var backed, back;
    function fits(c) { return !c.hidden && c.width > 2 && c.offsetParent !== null; }
    function source() {
        var marked = document.querySelectorAll('canvas[data-g9k-clip]');
        for (var i = 0; i < marked.length; i++) if (fits(marked[i])) return marked[i];
        var named = document.querySelectorAll('canvas#deep, canvas#flat, canvas#view');
        for (i = 0; i < named.length; i++) if (fits(named[i])) return named[i];
        var all = document.querySelectorAll('canvas');
        var best = null;
        for (i = 0; i < all.length; i++) if (fits(all[i]) && (!best || all[i].width * all[i].height > best.width * best.height)) best = all[i];
        return best;
    }
    function shown(e) {
        if (e.hidden || e.getClientRects && !e.getClientRects().length) return false;
        if (typeof getComputedStyle === 'function') {
            var s = getComputedStyle(e);
            if (s.display === 'none' || /hidden|collapse/.test(s.visibility)) return false;
        }
        return true;
    }
    function covered() {
        if (document.hidden) return true;
        var v = document.getElementById('veil');
        if (v && shown(v)) return true;
        var a = document.querySelectorAll('.cover,#card,#pause,#sheet,#levels,#end,#promo,#done,#result,.char-select-overlay,[role=dialog]');
        for (var i = 0; i < a.length; i++) if (shown(a[i])) return true;
        return false;
    }
    function size(from) {
        var w = Math.min(WIDTH, from.width), h = Math.round(from.height * w / from.width);
        small.width = w - (w % 2); small.height = h - (h % 2);
    }
    function paint(from) {
        // see-through board: page colour first, or old frames pile up
        if (from !== backed) {
            backed = from; back = '#000';
            if (typeof getComputedStyle === 'function') for (var e = from, c; e && e.nodeType === 1; e = e.parentElement)
                if ((c = getComputedStyle(e).backgroundColor) && c !== 'transparent' && !/^rgba.*, 0\)$/.test(c)) { back = c; break; }
        }
        pen.fillStyle = back; pen.fillRect(0, 0, small.width, small.height);
        // layered boards (sky, land, view): every layer lying over the board, in page order
        var box = from.getBoundingClientRect ? from.getBoundingClientRect() : 0, kin = box.width && from.parentElement ? from.parentElement.children : [from];
        for (var i = 0; i < kin.length; i++) {
            var c = kin[i], r = c === from ? 0 : c.tagName === 'CANVAS' && fits(c) && c.getBoundingClientRect(), k = small.width / box.width;
            if (!r) { if (c === from) pen.drawImage(from, 0, 0, small.width, small.height); continue; }
            if (r.width && r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom) try { pen.drawImage(c, (r.left - box.left) * k, (r.top - box.top) * k, r.width * k, r.height * k); } catch (e) { /* an empty layer */ }
        }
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
    function quit(j) { j.stream.getVideoTracks().forEach(function (t) { t.stop(); }); }
    function film() {
        var stream = small.captureStream(FPS), sound = null;
        try { sound = soundTrack(); } catch (e) { /* a silent clip */ }
        if (sound) stream.addTrack(sound);
        return stream;
    }
    function begin() {
        var from = source();
        if (job || !on || !from) return;
        size(from); paint(from);
        var j = job = { stream: film(), before: null, at: 0, drawn: 0, take: take, w: from.width, h: from.height };
        j.seg = segment(j);
        if (covered()) j.seg.rec.pause(); // paused under a cover or hidden tab
        dot.hidden = false;
        requestAnimationFrame(function step(now) {
            if (job !== j) return;
            requestAnimationFrame(step);
            var dt = j.at ? Math.min(100, now - j.at) : 0, rec = j.seg.rec;
            j.at = now;
            if (covered()) { if (rec.state === 'recording') rec.pause(); return; }
            if (rec.state === 'paused') rec.resume();
            var view = source();
            if (view && now - j.drawn >= 1000 / FPS - 4) {
                j.drawn = now;
                var turned = false, w = small.width, h = small.height;
                if (view.width !== j.w || view.height !== j.h) { j.w = view.width; j.h = view.height; size(view); turned = small.width !== w || small.height !== h; }
                paint(view);
                // a file keeps its first size
                if (turned) { rec.stop(); if (j.seg.ran >= SHORTEST) j.before = j.seg; quit(j); j.stream = film(); j.seg = segment(j); }
            }
            j.seg.ran += dt;
            if (j.seg.ran >= SEGMENT) { j.before = j.seg; j.before.rec.stop(); j.seg = segment(j); }
        });
    }
    /** Keep the last full stretch. */
    function end(keep) {
        var j = job;
        if (!j) return;
        job = null; dot.hidden = true;
        var last = j.before && j.seg.ran < SHORTEST ? j.before : j.seg;
        if (j.seg.rec.state !== 'inactive') j.seg.rec.stop();
        last.done.then(function (got) {
            quit(j);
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
        if (!on) end(true); else { try { soundTrack(); } catch (e) { /* a silent clip */ } begin(); }
        show();
    });
    var save = button(function () {
        if (!clip) return;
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

    // outer play-page buttons read this state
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
            // keep a tape already rolling
            job.take = take;
        } else {
            end(false);
            // start when the board appears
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
        // allow the last hit
        setTimeout(function () { if (!round) end(true); }, 250);
        return result;
    };

    document.addEventListener('visibilitychange', function () {
        if (job) { var r = job.seg.rec, h = covered(); if (h ? r.state === 'recording' : r.state === 'paused') h ? r.pause() : r.resume(); }
    });

    function mount() {
        document.head.appendChild(style); document.body.appendChild(bar); document.body.appendChild(dot);
        var veil = document.getElementById('veil');
        if (veil) new MutationObserver(show).observe(veil, { attributes: true, attributeFilter: ['hidden'], childList: true });
        mounted = true;
        show();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
