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

    // Đếm tin theo đường, cho test đo lưu lượng: tin qua Supabase (hay 'local' khi test) là tin tính phí.
    var NET_STATS = { p2pSends: 0, fallbackSends: 0, fallbackPresence: 0 };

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
                var ok = joined && push('broadcast', { type: 'broadcast', event: event, payload: payload });
                if (ok) NET_STATS.fallbackSends += 1;
                return ok;
            },
            track: function (meta) {
                var ok = joined && push('presence', { type: 'presence', event: 'track', payload: meta });
                if (ok) NET_STATS.fallbackPresence += 1;
                return ok;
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
                if (!done) NET_STATS.fallbackSends += 1;
                return !done;
            },
            track: function (m) {
                if (!done) NET_STATS.fallbackPresence += 1;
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

    // ─── Transport 3: WebRTC ngang hàng (P2P) qua PeerJS, hình sao quanh một "trạm" ─
    //
    // Cách học từ TankMates (public/net.js, chỉ đọc, viết lại từ đầu): người giữ peer id
    // `g9k-snowplow-v1-<MÃ>` là trạm; người vào sau nối DataChannel tới trạm. Trạm giữ danh sách
    // presence và phát lại cho mọi người, chuyển tiếp tin của người này cho người kia.
    // Trạm rời đi: người còn lại vào lại phòng (người vào sớm nhất trước), ai tới trước giữ id.
    // Id bị một trạm treo giữ chỗ: dùng phòng dự phòng `<MÃ>_2`, `<MÃ>_3`.
    //
    // Không nối được (máy chủ PeerJS không trả lời, hoặc ICE không nối tới trạm trong 8 giây):
    // dùng đường dự phòng (Supabase; 'local' khi test). Trạm cũng mở một "cầu" sang đường dự phòng
    // để ai phải đi đường đó vẫn chơi chung phòng; cầu chỉ gửi tin khi bên kia có người.
    var P2P_PREFIX = 'g9k-snowplow-v1-';
    var P2P_SERVER_MS = 8000;
    var P2P_HOST_MS = 8000;
    var P2P_SLOTS = 3;
    var p2pDown = false; // máy chủ PeerJS không tới được: các lần sau đi thẳng đường dự phòng

    function p2pIceServers(cfg) {
        var base = Array.isArray(cfg.iceServers) ? cfg.iceServers : [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }];
        if (!cfg.turnCredentialsUrl) return Promise.resolve(base);
        // TURN tạm thời từ API của Game9K (không bao giờ đặt khoá TURN cố định trong file tĩnh).
        var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = window.setTimeout(function () { if (ctrl) ctrl.abort(); }, 5000);
        return fetch(cfg.turnCredentialsUrl, { credentials: 'same-origin', signal: ctrl ? ctrl.signal : undefined })
            .then(function (res) { return res.ok ? res.json() : []; })
            .then(function (relays) { return Array.isArray(relays) ? base.concat(relays) : base; })
            .catch(function () { return base; })
            .finally(function () { window.clearTimeout(timer); });
    }

    function P2PTransport(cfg, fallbackKind, opts) {
        var h = null;
        var me = '';
        var code = '';
        var topic = '';
        var peer = null;
        var hubConn = null; // khi là khách: kết nối tới trạm
        var conns = {}; // khi là trạm: peerId → { conn, meta }
        var myMeta = null;
        var mode = null; // 'host' | 'client' | 'fallback'
        var done = false;
        var settled = false;
        var inner = null; // đường dự phòng (khi không nối được P2P)
        var bridge = null; // trạm: cầu sang đường dự phòng
        var bridgeLive = false;
        var bridgeMembers = []; // metas ở bên kia cầu
        var bridgeKey = '';
        var lastPs = '';
        var self = { kind: 'p2p', via: 'connecting' };
        var hubMetaId = '';
        var closing = false;
        var Peer = window.Peer;

        function peerOptions(ice) {
            var o = { debug: 0, config: { iceServers: ice } };
            var srv = cfg.peerServer;
            if (srv && srv.host) {
                o.host = srv.host;
                if (srv.port) o.port = srv.port;
                if (srv.path) o.path = srv.path;
                o.secure = Boolean(srv.secure);
            }
            return o;
        }
        function slotId(slot) {
            return P2P_PREFIX + code + (slot > 1 ? '_' + slot : '');
        }
        function sendTo(conn, data) {
            try {
                if (conn && conn.open) {
                    conn.send(data);
                    NET_STATS.p2pSends += 1;
                }
            } catch (e) { /* kênh vừa đóng */ }
        }

        // ── Kết thúc: P2P hỏng lúc vào → đường dự phòng; đang chơi mà mất trạm → báo Room (chuyển chủ phòng).
        function useFallback(reason) {
            if (done || mode === 'fallback') return;
            if (reason === 'server') p2pDown = true;
            teardownPeer();
            closing = false;
            mode = 'fallback';
            self.via = fallbackKind;
            self.why = reason; // 'server' (máy chủ PeerJS) | 'host' (không nối tới trạm) — để đo
            inner = makeBase(fallbackKind);
            inner.connect(topic, h, me);
        }
        function teardownPeer() {
            closing = true;
            Object.keys(conns).forEach(function (id) { try { conns[id].conn.close(); } catch (e) { /* đã đóng */ } });
            conns = {};
            if (hubConn) { try { hubConn.close(); } catch (e) { /* đã đóng */ } }
            hubConn = null;
            if (peer) { try { peer.destroy(); } catch (e) { /* đã đóng */ } }
            peer = null;
            if (bridge) { try { bridge.close(); } catch (e) { /* đã đóng */ } }
            bridge = null;
            bridgeLive = false;
            bridgeMembers = [];
        }
        function lost(reason) {
            if (done) return;
            done = true;
            teardownPeer();
            h.onClose(reason, hubMetaId);
        }

        // ── Trạm ─────────────────────────────────────────────────────────────
        function memberList() {
            var list = myMeta ? [myMeta] : [];
            Object.keys(conns).forEach(function (id) { if (conns[id].meta) list.push(conns[id].meta); });
            return list.concat(bridgeMembers);
        }
        function hubSync() {
            // Trạm đang đóng (đóng từng kênh một): không phát danh sách đã bớt người, nếu không mỗi
            // khách thấy một thứ tự khác và nhiều người cùng giành trạm mới.
            if (done || closing) return;
            var list = memberList();
            var key = JSON.stringify(list.map(function (m) { return [m.id, m.t, m.p, m.n]; }));
            if (key !== lastPs) {
                lastPs = key;
                Object.keys(conns).forEach(function (id) { sendTo(conns[id].conn, { k: 'ps', list: list }); });
                // Bên kia cầu thấy cả phòng qua presence của trạm (trường g), chỉ cập nhật khi đổi.
                // Bên kia cầu không có ai: không cập nhật gì (chỉ một lần báo có mặt lúc mở cầu).
                if (bridge && bridgeLive && myMeta && bridgeMembers.length) {
                    var g = list.filter(function (m) { return m.id !== myMeta.id && !bridgeMembers.some(function (b) { return b.id === m.id; }); });
                    var bk = JSON.stringify(g.map(function (m) { return [m.id, m.t, m.p, m.n]; })) + JSON.stringify([myMeta.n, myMeta.p]);
                    if (bk !== bridgeKey) {
                        bridgeKey = bk;
                        var bm = {};
                        Object.keys(myMeta).forEach(function (k) { bm[k] = myMeta[k]; });
                        bm.g = g;
                        bridge.track(bm);
                    }
                }
            }
            h.onSync(list);
        }
        function hubRelay(event, payload, fromConnId, fromBridge) {
            Object.keys(conns).forEach(function (id) {
                if (id !== fromConnId) sendTo(conns[id].conn, { k: 'msg', e: event, p: payload });
            });
            if (!fromBridge && bridge && bridgeLive && bridgeMembers.length) bridge.send(event, payload);
        }
        function openBridge() {
            if (!cfg.bridge && cfg.bridge !== undefined) return;
            bridge = makeBase(fallbackKind);
            bridge.connect(topic, {
                onOpen: function () {
                    bridgeLive = true;
                    bridgeKey = '';
                    if (myMeta) bridge.track(myMeta);
                },
                onSync: function (list) {
                    var ids = {};
                    Object.keys(conns).forEach(function (id) { if (conns[id].meta) ids[conns[id].meta.id] = true; });
                    bridgeMembers = (list || []).filter(function (m) { return m && m.id !== myMeta.id && !ids[m.id]; }).map(function (m) {
                        return { id: m.id, n: m.n, p: m.p, t: m.t };
                    });
                    hubSync();
                },
                onMessage: function (event, payload) {
                    h.onMessage(event, payload);
                    hubRelay(event, payload, null, true);
                },
                onClose: function () { bridgeLive = false; bridgeMembers = []; hubSync(); },
            }, me);
        }
        function acceptConnection(conn) {
            conns[conn.peer] = { conn: conn, meta: null };
            conn.on('data', function (d) {
                if (!d || typeof d !== 'object') return;
                if (d.k === 'meta' && d.meta) {
                    conns[conn.peer].meta = d.meta;
                    hubSync();
                } else if (d.k === 'msg' && typeof d.e === 'string') {
                    h.onMessage(d.e, d.p || {});
                    hubRelay(d.e, d.p || {}, conn.peer, false);
                }
            });
            conn.on('close', function () {
                if (!conns[conn.peer] || conns[conn.peer].conn !== conn) return;
                delete conns[conn.peer];
                hubSync();
            });
            conn.on('error', function () { /* close theo sau */ });
        }
        function becomeHost(slot, ice, attempt) {
            if (done) return;
            var p = new Peer(slotId(slot), peerOptions(ice));
            peer = p;
            var timer = window.setTimeout(function () { if (peer === p && mode !== 'host') useFallback('server'); }, P2P_SERVER_MS);
            p.on('open', function () {
                if (peer !== p) return;
                window.clearTimeout(timer);
                mode = 'host';
                self.via = 'p2p-host';
                settled = true;
                openBridge();
                h.onOpen();
            });
            p.on('connection', acceptConnection);
            // Mất máy chủ PeerJS khi đang làm trạm: kết nối đang có vẫn chạy, nối lại để người mới vào được.
            p.on('disconnected', function () { if (peer === p && !p.destroyed && mode === 'host') { try { p.reconnect(); } catch (e) { /* bỏ qua */ } } });
            p.on('error', function (err) {
                if (peer !== p || mode === 'host') return;
                window.clearTimeout(timer);
                if (err && err.type === 'unavailable-id') {
                    try { p.destroy(); } catch (e) { /* bỏ qua */ }
                    peer = null;
                    // Giành trạm lúc chuyển chủ phòng mà id còn bị trạm cũ (treo) giữ: thử id dự phòng.
                    if (opts && opts.claim && slot < P2P_SLOTS) return becomeHost(slot + 1, ice, attempt);
                    // Có người vừa giữ id này: vào phòng của họ.
                    if (attempt >= 3) return useFallback('host');
                    return window.setTimeout(function () { enter(ice, attempt + 1); }, 700 + Math.random() * 700);
                }
                useFallback('server');
            });
        }

        // ── Khách ────────────────────────────────────────────────────────────
        /**
         * Dò cả 3 id của phòng (`MÃ`, `MÃ_2`, `MÃ_3`) cùng lúc bằng một Peer: id nào mở kênh trước là trạm.
         * Máy chủ PeerJS chỉ báo "không có ai" sau vài giây, nên dò song song thay vì lần lượt.
         * cb({ res: 'ok', slot } | { res: 'server' } | { res: 'done', free: [slot…], stale: [slot…] }).
         */
        function probe(ice, cb) {
            var p = new Peer(peerOptions(ice));
            var fin = false;
            var stage = 'server';
            var tries = {}; // slot → 'wait' | 'free' | 'open'
            peer = p;
            function finish(r) {
                if (fin) return;
                fin = true;
                window.clearTimeout(timer);
                if (r.res !== 'ok') {
                    try { p.destroy(); } catch (e) { /* bỏ qua */ }
                    if (peer === p) peer = null;
                    hubConn = null;
                }
                cb(r);
            }
            function settle() {
                var slots = Object.keys(tries).map(Number);
                if (slots.some(function (k) { return tries[k] === 'wait'; })) return;
                finish({ res: 'done', free: slots.filter(function (k) { return tries[k] === 'free'; }), stale: [] });
            }
            var timer = window.setTimeout(function () {
                if (stage === 'server') return finish({ res: 'server' });
                var slots = Object.keys(tries).map(Number);
                finish({
                    res: 'done',
                    free: slots.filter(function (k) { return tries[k] === 'free'; }),
                    stale: slots.filter(function (k) { return tries[k] === 'wait'; }),
                });
            }, P2P_SERVER_MS);
            p.on('open', function () {
                stage = 'host';
                window.clearTimeout(timer);
                timer = window.setTimeout(function () {
                    var slots = Object.keys(tries).map(Number);
                    finish({
                        res: 'done',
                        free: slots.filter(function (k) { return tries[k] === 'free'; }),
                        stale: slots.filter(function (k) { return tries[k] === 'wait'; }),
                    });
                }, P2P_HOST_MS);
                for (var slot = 1; slot <= P2P_SLOTS; slot++) {
                    (function (slot) {
                        tries[slot] = 'wait';
                        var conn = p.connect(slotId(slot), { reliable: true, serialization: 'json' });
                        conn.on('open', function () {
                            if (fin || mode === 'client') { try { conn.close(); } catch (e) { /* bỏ qua */ } return; }
                            tries[slot] = 'open';
                            hubConn = conn;
                            mode = 'client';
                            self.via = 'p2p';
                            conn.on('data', function (d) {
                                if (!d || typeof d !== 'object' || mode !== 'client' || hubConn !== conn) return;
                                if (d.k === 'ps' && Array.isArray(d.list)) {
                                    // Trạm luôn đứng đầu danh sách nó phát: nhớ để biết ai vừa rời khi kênh đóng.
                                    hubMetaId = d.list[0] && d.list[0].id;
                                    h.onSync(d.list);
                                }
                                else if (d.k === 'msg' && typeof d.e === 'string') h.onMessage(d.e, d.p || {});
                            });
                            conn.on('close', function () {
                                if (hubConn === conn && mode === 'client') lost('handover'); // trạm rời: chuyển chủ phòng
                            });
                            finish({ res: 'ok', slot: slot });
                        });
                        window.setTimeout(function () {
                            var pc = conn.peerConnection;
                            if (pc) pc.addEventListener('iceconnectionstatechange', function () {
                                // ICE hỏng hẳn: không chờ hết 8 giây. Coi như id đó có người giữ mà không tới được.
                                if (!fin && tries[slot] === 'wait' && pc.iceConnectionState === 'failed') {
                                    tries[slot] = 'stale';
                                    var slots = Object.keys(tries).map(Number);
                                    if (!slots.some(function (k) { return tries[k] === 'wait'; })) {
                                        finish({
                                            res: 'done',
                                            free: slots.filter(function (k) { return tries[k] === 'free'; }),
                                            stale: slots.filter(function (k) { return tries[k] === 'stale'; }),
                                        });
                                    }
                                }
                            });
                        }, 0);
                    })(slot);
                }
            });
            p.on('error', function (err) {
                var t = err && err.type;
                if (t === 'peer-unavailable') {
                    // "Could not connect to peer g9k-snowplow-v1-MÃ_2": id đó không có ai.
                    var m = /(_(\d+))?\s*$/.exec(String(err.message || ''));
                    var slot = m && m[2] ? Number(m[2]) : 1;
                    if (tries[slot] === 'wait') tries[slot] = 'free';
                    return settle();
                }
                if (mode === 'client') return lost('handover');
                if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed' || t === 'browser-incompatible') finish({ res: 'server' });
            });
        }

        /** Vào phòng: có trạm thì nối tới; chưa có thì tự làm trạm ở id trống đầu tiên. */
        function enter(ice, attempt) {
            if (done) return;
            probe(ice, function (r) {
                if (done) return;
                if (r.res === 'ok') {
                    settled = true;
                    h.onOpen();
                    return;
                }
                if (r.res === 'server') return useFallback('server');
                if (r.stale.length && !(opts && opts.handover)) {
                    // Có trạm mà không nối tới được: nhiều khả năng mạng của mình chặn P2P → đường dự phòng
                    // (cầu của trạm nối mình vào cùng phòng).
                    return useFallback('host');
                }
                // Chuyển chủ phòng mà id cũ còn bị trạm treo giữ: làm trạm ở id dự phòng trống.
                var slot = r.free.length ? Math.min.apply(null, r.free) : 0;
                if (!slot) return useFallback('host');
                becomeHost(slot, ice, attempt);
            });
        }

        self.connect = function (roomTopic, handlers, selfKey) {
            h = handlers;
            me = selfKey;
            topic = roomTopic;
            code = String(roomTopic).replace(/^snowplow-/, '');
            if (!Peer || p2pDown || cfg.p2p === false) {
                window.setTimeout(function () { useFallback('server'); }, 0);
                return;
            }
            p2pIceServers(cfg).then(function (ice) {
                if (done) return;
                // Phòng vừa mở bằng mã mới (chưa ai biết mã), hoặc mình là người vào sớm nhất còn lại khi
                // trạm rời: làm trạm ngay, không cần dò.
                if (opts && (opts.fresh || opts.claim)) becomeHost(1, ice, 0);
                else enter(ice, 0);
            });
        };
        self.send = function (event, payload) {
            if (mode === 'fallback') return inner.send(event, payload);
            if (mode === 'client') {
                sendTo(hubConn, { k: 'msg', e: event, p: payload });
                return Boolean(hubConn && hubConn.open);
            }
            if (mode === 'host') {
                hubRelay(event, payload, null, false);
                return true;
            }
            return false;
        };
        self.track = function (meta) {
            if (mode === 'fallback') return inner.track(meta);
            myMeta = meta;
            if (mode === 'client') {
                sendTo(hubConn, { k: 'meta', meta: meta });
                return true;
            }
            if (mode === 'host') {
                hubSync();
                return true;
            }
            return false;
        };
        self.close = function () {
            if (done) return;
            done = true;
            if (inner) inner.close();
            teardownPeer();
        };
        return self;
    }

    function makeBase(kind) {
        if (kind === 'local' && typeof BroadcastChannel === 'function') return LocalTransport();
        return SupabaseTransport(window.G9K_REALTIME || {});
    }

    function makeTransport(kind, fallbackKind, opts) {
        if (kind === 'p2p') return P2PTransport(window.G9K_REALTIME || {}, fallbackKind === 'local' ? 'local' : 'supabase', opts);
        return makeBase(kind);
    }

    // ─── Phòng ───────────────────────────────────────────────────────────────
    /**
     * opts: { code, name, pilot, net: 'p2p'|'supabase'|'local', fallback: 'supabase'|'local' (khi P2P không nối được), onEvent(type, data) }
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
                // Qua cầu của trạm P2P: presence của trạm mang cả những người nối P2P (trường g).
                var flat = [];
                (list || []).forEach(function (m) {
                    if (!m) return;
                    flat.push(m);
                    if (Array.isArray(m.g)) m.g.slice(0, MAX_PLAYERS + 1).forEach(function (x) { flat.push(x); });
                });
                var r = arrange(flat);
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
            onClose: function (reason, hubId) {
                if (left) return;
                if (reason === 'handover') {
                    // Trạm P2P rời phòng: vào lại lần lượt theo thứ tự vào phòng, người sớm nhất giữ trạm mới.
                    self.status = 'offline';
                    emit('offline', 'handover');
                    // Bỏ trạm vừa rời ra khỏi thứ tự: người đứng đầu giành trạm ngay, người sau chờ rồi dò.
                    var order = members.map(function (m) { return m.id; }).filter(function (id) { return id !== hubId; });
                    var rank = Math.max(0, order.indexOf(meta.id));
                    window.setTimeout(function () {
                        if (left) return;
                        transport = makeTransport(opts.net, opts.fallback, { handover: true, claim: rank === 0 });
                        transport.connect('snowplow-' + self.code, handlers, meta.id);
                    }, rank === 0 ? 200 : 1200 + rank * 600 + Math.random() * 300);
                    return;
                }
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
                    transport = makeTransport(opts.net, opts.fallback);
                    transport.connect('snowplow-' + self.code, handlers, meta.id);
                }, wait);
            },
        };

        /** Đường đang dùng: 'p2p-host' (giữ trạm), 'p2p', 'supabase', 'local' (test). */
        self.via = function () {
            return transport && transport.via ? transport.via : transport ? transport.kind || opts.net : 'none';
        };
        /** Vì sao P2P không dùng được ('server' | 'host'), rỗng nếu đang P2P. */
        self.why = function () {
            return (transport && transport.why) || '';
        };
        self.connect = function () {
            // fresh: mã vừa tạo trên máy này, chưa ai có: P2P làm trạm ngay, không dò.
            transport = makeTransport(opts.net, opts.fallback, { fresh: Boolean(opts.fresh) });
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
        stats: NET_STATS,
    };
})();
