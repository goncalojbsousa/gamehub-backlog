/**
 * Game9K · Xe ủi tuyết: phòng chơi chung, không máy chủ riêng.
 *
 * Tải muộn: chỉ khi người chơi bấm "Chơi cùng bạn" hoặc mở link có ?room=.
 * Vercel không giữ WebSocket, nên phòng chạy trên Supabase Realtime:
 *   - broadcast: các loại tin của bản gốc (server.ts) giữ nguyên tên,
 *   - presence: ai đang trong phòng; thứ tự vào phòng quyết định chủ phòng
 *     (người vào sớm nhất còn ở lại), ai được giữ chỗ (4 người đầu) và ai lái
 *     phi công nào.
 *
 * Client giao thức Phoenix (Realtime v1, JSON vsn 1.0.0) viết tay ở đây:
 * khoảng 150 dòng, gọn hơn vendor @supabase/realtime-js (~60 kB) cho đúng hai
 * việc cần (broadcast + presence). Lớp transport thay được:
 *   - 'supabase' (mặc định): WebSocket tới <url>/realtime/v1/websocket,
 *   - 'local' (?net=local): BroadcastChannel giữa các thẻ cùng trình duyệt,
 *     để test tự động không cần mạng (tests/coop/snow-plow-coop.test.mjs).
 *
 * Cấu hình Supabase (URL + khoá publishable, được phép nằm ở trình duyệt):
 * public/g/realtime-config.js → window.G9K_REALTIME. Không dùng service key.
 * Không có chat tự do: tin nhắn chỉ là trạng thái game; biệt danh được lọc.
 */
(function () {
    'use strict';

    var MAX_PLAYERS = 4;
    var CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // không có 0/O, 1/I: đọc to cho bạn không nhầm
    var CODE_LEN = 8; // 32^8 ≈ 1,1 nghìn tỉ mã: không đoán được phòng của người khác

    /** Mã phòng mới, ngẫu nhiên bằng crypto. */
    function newRoomCode() {
        var bytes = new Uint8Array(CODE_LEN);
        crypto.getRandomValues(bytes);
        var out = '';
        for (var i = 0; i < CODE_LEN; i++) out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
        return out;
    }

    /** Mã phòng từ link hay ô nhập: chỉ chữ in hoa và số của bảng mã, 6–12 ký tự; sai thì ''. */
    function cleanCode(raw) {
        var s = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        var ok = '';
        for (var i = 0; i < s.length; i++) if (CODE_CHARS.indexOf(s[i]) >= 0) ok += s[i];
        return ok.length >= 6 && ok.length <= 12 && ok.length === s.length ? ok : '';
    }

    /** Biệt danh: chữ cái (mọi ngôn ngữ), số, khoảng trắng, . _ -; tối đa 16 ký tự. */
    function cleanName(raw) {
        var s = String(raw == null ? '' : raw);
        try {
            s = s.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '');
        } catch (e) {
            s = s.replace(/[^A-Za-z0-9À-ỹ ._-]/g, '');
        }
        return Array.from(s.replace(/\s+/g, ' ').trim()).slice(0, 16).join('').trim();
    }

    /** Realtime từ chối vì hạn mức của dự án (gói Free: 100 tin/giây, 200 kết nối…): không thử lại liên tục. */
    var BUSY = /too_many|rate.?limit|ratelimit|limit.?reached|tenant_events|quota|ChannelRateLimitReached|ConnectionRateLimitReached|max_?(?:channels|connections|concurrent)/i;
    function isBusy(detail) {
        try {
            return BUSY.test(typeof detail === 'string' ? detail : JSON.stringify(detail || ''));
        } catch (e) {
            return false;
        }
    }

    function newId() {
        var b = new Uint8Array(6);
        crypto.getRandomValues(b);
        return 'p' + Array.from(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    }

    // ─── Transport 1: Supabase Realtime (Phoenix channels) ───────────────────
    function SupabaseTransport(cfg) {
        var ws = null;
        var ref = 0;
        var joinRef = null;
        var topic = '';
        var heartbeat = 0;
        var joined = false;
        var done = false;
        var presence = {}; // key → metas[]
        var h = null;

        function nextRef() {
            ref += 1;
            return String(ref);
        }
        function push(event, payload, toTopic) {
            if (!ws || ws.readyState !== 1) return false;
            var msg = { topic: toTopic || topic, event: event, payload: payload, ref: nextRef() };
            if (!toTopic) msg.join_ref = joinRef;
            try {
                ws.send(JSON.stringify(msg));
                return true;
            } catch (e) {
                return false;
            }
        }
        function emitSync() {
            var list = [];
            Object.keys(presence).forEach(function (key) {
                var metas = presence[key];
                if (metas && metas.length) list.push(metas[metas.length - 1]);
            });
            h.onSync(list);
        }
        function refsOf(metas) {
            return (metas || []).map(function (m) { return m.phx_ref; });
        }
        function finish(reason) {
            if (done) return;
            done = true;
            joined = false;
            window.clearInterval(heartbeat);
            try { ws.close(); } catch (e) { /* đã đóng */ }
            h.onClose(reason);
        }

        return {
            kind: 'supabase',
            connect: function (roomTopic, handlers, selfKey) {
                h = handlers;
                topic = 'realtime:' + roomTopic;
                var base = String(cfg.url || '').replace(/^http/, 'ws').replace(/\/+$/, '');
                try {
                    ws = new WebSocket(base + '/realtime/v1/websocket?apikey=' + encodeURIComponent(cfg.key) + '&vsn=1.0.0');
                } catch (e) {
                    window.setTimeout(function () { finish('socket'); }, 0);
                    return;
                }
                ws.onopen = function () {
                    joinRef = nextRef();
                    ws.send(JSON.stringify({
                        topic: topic,
                        event: 'phx_join',
                        payload: {
                            config: {
                                broadcast: { self: false, ack: false },
                                presence: { key: selfKey, enabled: true },
                                postgres_changes: [],
                                private: false,
                            },
                        },
                        ref: joinRef,
                        join_ref: joinRef,
                    }));
                    heartbeat = window.setInterval(function () { push('heartbeat', {}, 'phoenix'); }, 25000);
                };
                ws.onmessage = function (ev) {
                    var msg;
                    try { msg = JSON.parse(ev.data); } catch (e) { return; }
                    if (!msg || msg.topic !== topic) return;
                    var p = msg.payload || {};
                    if (msg.event === 'phx_reply' && p.status && p.status !== 'ok' && isBusy(p.response)) {
                        finish('busy');
                    } else if (msg.event === 'phx_reply' && msg.ref === joinRef) {
                        if (p.status === 'ok') {
                            joined = true;
                            h.onOpen();
                        } else {
                            finish('join_error');
                        }
                    } else if (msg.event === 'presence_state') {
                        presence = {};
                        Object.keys(p).forEach(function (k) { presence[k] = (p[k] && p[k].metas) || []; });
                        emitSync();
                    } else if (msg.event === 'presence_diff') {
                        var joins = p.joins || {};
                        var leaves = p.leaves || {};
                        Object.keys(joins).forEach(function (k) {
                            var fresh = (joins[k] && joins[k].metas) || [];
                            var keep = refsOf(fresh);
                            presence[k] = (presence[k] || []).filter(function (m) { return keep.indexOf(m.phx_ref) < 0; }).concat(fresh);
                        });
                        Object.keys(leaves).forEach(function (k) {
                            var gone = refsOf(leaves[k] && leaves[k].metas);
                            var left = (presence[k] || []).filter(function (m) { return gone.indexOf(m.phx_ref) < 0; });
                            if (left.length) presence[k] = left;
                            else delete presence[k];
                        });
                        emitSync();
                    } else if (msg.event === 'broadcast') {
                        if (p && typeof p.event === 'string') h.onMessage(p.event, p.payload || {});
                    } else if (msg.event === 'phx_error' || msg.event === 'phx_close') {
                        finish(isBusy(p) ? 'busy' : 'channel');
                    } else if (msg.event === 'system' && (p.status === 'error' || isBusy(p.message))) {
                        finish(isBusy(p) ? 'busy' : 'system');
                    }
                };
                ws.onclose = function (ev) { finish(ev && isBusy(ev.reason) ? 'busy' : 'socket'); };
                ws.onerror = function () { /* onclose theo sau */ };
            },
            send: function (event, payload) {
                return joined && push('broadcast', { type: 'broadcast', event: event, payload: payload });
            },
            track: function (meta) {
                return joined && push('presence', { type: 'presence', event: 'track', payload: meta });
            },
            close: function () {
                if (done) return;
                push('phx_leave', {});
                done = true;
                joined = false;
                window.clearInterval(heartbeat);
                try { ws.close(); } catch (e) { /* đã đóng */ }
            },
        };
    }

    // ─── Transport 2: BroadcastChannel (test trên một máy, không mạng) ────────
    // Giả presence bằng lời chào định kỳ: một thẻ im lặng quá 3,5 giây coi như đã rời.
    function LocalTransport() {
        var bc = null;
        var h = null;
        var me = '';
        var meta = null;
        var peers = {}; // id → { meta, seen }
        var timer = 0;
        var done = false;
        var lastKey = '';

        function post(data) {
            if (!done && bc) bc.postMessage(data);
        }
        function sync() {
            var list = [];
            if (meta) list.push(meta);
            Object.keys(peers).forEach(function (id) { list.push(peers[id].meta); });
            var key = JSON.stringify(list.map(function (m) { return [m.id, m.t, m.p, m.n]; }).sort());
            if (key === lastKey) return;
            lastKey = key;
            h.onSync(list);
        }
        function tick() {
            if (meta) post({ k: 'meta', id: me, meta: meta });
            var now = Date.now();
            Object.keys(peers).forEach(function (id) {
                if (now - peers[id].seen > 3500) delete peers[id];
            });
            sync();
        }
        return {
            kind: 'local',
            connect: function (roomTopic, handlers, selfKey) {
                h = handlers;
                me = selfKey;
                bc = new BroadcastChannel('g9k-' + roomTopic);
                bc.onmessage = function (e) {
                    var d = e.data || {};
                    if (done || d.id === me) return;
                    if (d.k === 'ask') {
                        if (meta) post({ k: 'meta', id: me, meta: meta });
                    } else if (d.k === 'hi' || d.k === 'meta') {
                        peers[d.id] = { meta: d.meta, seen: Date.now() };
                        if (d.k === 'hi' && meta) post({ k: 'meta', id: me, meta: meta });
                        sync();
                    } else if (d.k === 'bye') {
                        delete peers[d.id];
                        sync();
                    } else if (d.k === 'msg') {
                        h.onMessage(d.e, d.p || {});
                    }
                };
                timer = window.setInterval(tick, 1000);
                // Như presence_state của Supabase: hỏi ai đang trong phòng trước khi tự báo có mặt.
                post({ k: 'ask', id: me });
                window.setTimeout(function () { if (!done) h.onOpen(); }, 1200); // > một nhịp chào 1 s: đủ thời gian nghe mọi thẻ
                // Test: giả mất mạng (window.__coopNetKill()) để kiểm tra "về chơi một mình".
                // ... và Realtime từ chối vì hạn mức (window.__coopNetBusy()).
                function cut(reason) {
                    if (done) return;
                    done = true;
                    window.clearInterval(timer);
                    try { bc.close(); } catch (e) { /* đã đóng */ }
                    h.onClose(reason);
                }
                window.__coopNetKill = function () { cut('socket'); };
                window.__coopNetBusy = function () { cut('busy'); };
            },
            send: function (event, payload) {
                post({ k: 'msg', id: me, e: event, p: payload });
                return !done;
            },
            track: function (m) {
                var first = !meta;
                meta = m;
                post({ k: first ? 'hi' : 'meta', id: me, meta: meta });
                sync();
                return true;
            },
            close: function () {
                if (done) return;
                post({ k: 'bye', id: me });
                done = true;
                window.clearInterval(timer);
                try { bc.close(); } catch (e) { /* đã đóng */ }
            },
        };
    }

    function makeTransport(kind) {
        if (kind === 'local' && typeof BroadcastChannel === 'function') return LocalTransport();
        var cfg = window.G9K_REALTIME || {};
        return SupabaseTransport(cfg);
    }

    // ─── Phòng ───────────────────────────────────────────────────────────────
    /**
     * opts: { code, name, pilot, net: 'supabase'|'local', onEvent(type, data) }
     * Sự kiện: 'live' | 'roster' {members, hostId, isHost, me} | 'message' (event, payload, fromId)
     *          | 'full' | 'offline' (đang thử nối lại) | 'gone' (bỏ cuộc, chơi một mình)
     *          | 'busy' (Realtime hết hạn mức: chơi một mình, không nối lại) | 'left'
     */
    function Room(opts) {
        var self = this;
        var transport = null;
        var left = false;
        var retries = 0;
        var meta = { id: newId(), n: cleanName(opts.name) || 'Bạn', p: opts.pilot | 0, t: Date.now(), v: 1 };
        var members = [];
        var memberIds = {};
        var seenSelf = false;

        self.code = opts.code;
        self.id = meta.id;
        self.hostId = null;
        self.isHost = false;
        self.status = 'connecting';
        self.members = members;

        function emit(type, a, b, c) {
            try { opts.onEvent(type, a, b, c); } catch (e) { if (window.console) console.error(e); }
        }

        function cleanMeta(m) {
            if (!m || typeof m.id !== 'string' || !/^p[0-9a-f]{12}$/.test(m.id)) return null;
            var t = Number(m.t);
            var p = Number(m.p);
            if (!isFinite(t)) return null;
            return { id: m.id, n: cleanName(m.n) || 'Bạn', p: isFinite(p) ? ((Math.round(p) % 4) + 4) % 4 : 0, t: t };
        }

        /** 4 người vào sớm nhất giữ chỗ; mỗi người lái phi công mình chọn nếu người vào trước chưa lấy, không thì chỗ trống đầu tiên. */
        function arrange(list) {
            var byId = {};
            list.forEach(function (raw) {
                var m = cleanMeta(raw);
                if (m && (!byId[m.id] || byId[m.id].t > m.t)) byId[m.id] = m;
            });
            var all = Object.keys(byId).map(function (k) { return byId[k]; });
            all.sort(function (a, b) { return a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
            var inRoom = all.slice(0, MAX_PLAYERS);
            var taken = {};
            inRoom.forEach(function (m) {
                var pilot = m.p;
                if (taken[pilot]) {
                    for (var i = 0; i < MAX_PLAYERS; i++) if (!taken[i]) { pilot = i; break; }
                }
                taken[pilot] = true;
                m.pilot = pilot;
            });
            return { inRoom: inRoom, overflow: all.slice(MAX_PLAYERS) };
        }

        var handlers = {
            onOpen: function () {
                retries = 0;
                self.status = 'live';
                if (transport.track(meta)) self.sent.presence += 1;
                emit('live');
            },
            onSync: function (list) {
                if (left) return;
                var r = arrange(list);
                var mine = r.inRoom.filter(function (m) { return m.id === meta.id; })[0];
                var over = r.overflow.some(function (m) { return m.id === meta.id; });
                // Người thứ 5: cũng xét lại trong vài giây đầu, phòng khi danh sách người cũ tới sau mình.
                if (over && (!seenSelf || Date.now() - meta.t < 5000)) {
                    // Người thứ 5: không chiếm chỗ của ai, rời ngay.
                    self.status = 'full';
                    left = true;
                    transport.close();
                    emit('full');
                    return;
                }
                if (!mine && !over) return; // chưa thấy chính mình trong presence
                seenSelf = true;
                members.length = 0;
                memberIds = {};
                r.inRoom.forEach(function (m) {
                    members.push(m);
                    memberIds[m.id] = true;
                });
                self.hostId = members.length ? members[0].id : meta.id;
                self.isHost = self.hostId === meta.id;
                // Giữ phi công đã được xếp, để người vào trước rời phòng thì không ai bị đổi xe giữa lượt.
                if (mine && mine.pilot !== meta.p) {
                    meta.p = mine.pilot;
                    if (transport.track(meta)) self.sent.presence += 1;
                }
                emit('roster', { members: members.slice(), hostId: self.hostId, isHost: self.isHost, me: meta.id, myPilot: mine ? mine.pilot : meta.p });
            },
            onMessage: function (event, payload) {
                if (left || !payload || typeof payload.i !== 'string' || payload.i === meta.id || !memberIds[payload.i]) return;
                emit('message', event, payload, payload.i);
            },
            onClose: function (reason) {
                if (left) return;
                if (reason === 'busy') {
                    // Hết hạn mức: về chơi một mình, không nối lại (nối lại chỉ làm dự án đông thêm).
                    left = true;
                    self.status = 'busy';
                    emit('busy');
                    return;
                }
                self.status = 'offline';
                emit('offline');
                if (retries >= 3) {
                    left = true;
                    self.status = 'gone';
                    emit('gone');
                    return;
                }
                var wait = 1000 * Math.pow(2, retries);
                retries += 1;
                window.setTimeout(function () {
                    if (left) return;
                    transport = makeTransport(opts.net);
                    transport.connect('snowplow-' + self.code, handlers, meta.id);
                }, wait);
            },
        };

        self.connect = function () {
            transport = makeTransport(opts.net);
            transport.connect('snowplow-' + self.code, handlers, meta.id);
        };
        /** Một tin của bản gốc (server.ts), gửi cho mọi người khác trong phòng. */
        self.send = function (event, payload) {
            if (left || self.status !== 'live' || !transport) return false;
            payload.i = meta.id;
            var ok = transport.send(event, payload);
            if (ok) {
                // Đếm tin đã gửi (test đo lưu lượng: tests/coop/snow-plow-coop.test.mjs).
                self.sent.total += 1;
                self.sent.byEvent[event] = (self.sent.byEvent[event] || 0) + 1;
            }
            return ok;
        };
        self.sent = { total: 0, byEvent: {}, presence: 0 };
        self.isMember = function (id) {
            return Boolean(memberIds[id]);
        };
        /** player:select_pilot / đổi biệt danh: cập nhật presence. */
        self.setMeta = function (patch) {
            var n = patch.n !== undefined ? cleanName(patch.n) || meta.n : meta.n;
            var p = patch.p !== undefined ? ((Math.round(patch.p) % 4) + 4) % 4 : meta.p;
            if (n === meta.n && p === meta.p) return; // presence chỉ khi thật sự đổi
            meta.n = n;
            meta.p = p;
            if (transport && self.status === 'live' && transport.track(meta)) self.sent.presence += 1;
        };
        self.leave = function () {
            if (left) return;
            left = true;
            self.status = 'left';
            if (transport) transport.close();
            emit('left');
        };
    }

    window.SnowPlowNet = {
        MAX_PLAYERS: MAX_PLAYERS,
        newRoomCode: newRoomCode,
        cleanCode: cleanCode,
        cleanName: cleanName,
        Room: Room,
    };
})();
