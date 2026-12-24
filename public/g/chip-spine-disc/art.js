/** Hình của Chip tìm hiểu Thoát Vị: nhân vật có khớp, nơi chốn, đĩa đệm. Vẽ hoàn toàn bằng mã, dạng sơ đồ, màu dịu. */
(function (root) {
    'use strict';
    var RAD = Math.PI / 180, INK = '#2b3a55';
    /*
     * Tư thế: góc tính từ phương thẳng đứng, độ. s: cẳng chân, t: đùi, l: thân, c: độ cong của lưng, h: đầu,
     * a: cánh tay, e: cẳng tay (0 là buông xuống, 90 là chìa ra trước), s2/t2: chân bên kia, rot: cả người nằm xuống.
     */
    var POSE = {
        stand: { s: 0, t: 0, l: 1, c: 0, h: 0, a: 2, e: 14, s2: 0, t2: 0, rot: 0, x: 0, y: 0, seat: 0, back: 0 },
        walk: { s: -22, t: 12, l: 4, c: 0, h: 0, a: -24, e: 20, s2: 6, t2: -24, rot: 0, x: -4, y: 0, seat: 0, back: 0 },
        sit: { s: 0, t: -88, l: 1, c: -3, h: 3, a: 34, e: 84, s2: 6, t2: -88, rot: 0, x: 14, y: 0, seat: 1, back: 0 },
        hunch: { s: 0, t: -88, l: 34, c: 34, h: 40, a: 22, e: 82, s2: 6, t2: -88, rot: 0, x: 10, y: 0, seat: 1, back: 0 },
        lean: { s: 4, t: -84, l: -24, c: -5, h: -8, a: 14, e: 60, s2: -10, t2: -84, rot: 0, x: 20, y: 0, seat: 1, back: 1 },
        bend: { s: -3, t: -4, l: 82, c: 24, h: 74, a: 4, e: 12, s2: 0, t2: -4, rot: 0, x: -14, y: 0, seat: 0, back: 0 },
        round: { s: -5, t: 0, l: 92, c: 28, h: 70, a: 12, e: 14, s2: -2, t2: 0, rot: 0, x: -14, y: 0, seat: 0, back: 0 },
        knees: { s: 32, t: -72, l: 26, c: 3, h: 14, a: 20, e: 30, s2: 26, t2: -78, rot: 0, x: -6, y: 0, seat: 0, back: 0 },
        far: { s: 0, t: 0, l: -4, c: 2, h: 2, a: 70, e: 84, s2: 0, t2: 0, rot: 0, x: -10, y: 0, seat: 0, back: 0 },
        near: { s: 0, t: 0, l: -2, c: 0, h: 0, a: -6, e: 84, s2: 0, t2: 0, rot: 0, x: -4, y: 0, seat: 0, back: 0 },
        lie: { s: 0, t: 0, l: 0, c: 0, h: 4, a: 8, e: 26, s2: 0, t2: 0, rot: -90, x: 48, y: 19, seat: 0, back: 0 },
    };
    var LOOK = {
        na: { shirt: '#ff9d76', arm: '#f58a60', legs: '#3f6fb5', far: '#33609f', skin: '#f6c9a0', hair: '#40312f', shoe: '#ffffff', style: 'tail', k: 0.88 },
        minh: { shirt: '#5fb7a5', arm: '#4aa391', legs: '#4a5578', far: '#3e4867', skin: '#f2c096', hair: '#2f2c3a', shoe: '#8a5a44', style: 'short', k: 1 },
        tu: { shirt: '#7d9be0', arm: '#6786d0', legs: '#8a7256', far: '#766149', skin: '#e2a878', hair: '#cfd3da', shoe: '#4d4a55', style: 'hat', k: 0.98 },
        lan: { shirt: '#f2b84b', arm: '#e0a235', legs: '#6a5a92', far: '#5a4b80', skin: '#f3c39c', hair: '#5a3b2e', shoe: '#e86f7f', style: 'bun', k: 0.97 },
    };
    function mix(a, b, k) { var o = {}; for (var n in a) o[n] = a[n] + (b[n] - a[n]) * k; return o; }
    function up(p, deg, len) { return { x: p.x + Math.sin(deg * RAD) * len, y: p.y - Math.cos(deg * RAD) * len }; }
    function down(p, deg, len) { return { x: p.x + Math.sin(deg * RAD) * len, y: p.y + Math.cos(deg * RAD) * len }; }
    function line(g, pts, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.stroke(); }
    function box(g, x, y, w, h, r, c) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
    function disc(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }

    /** Các khớp của một tư thế, gốc ở bàn chân, đơn vị: người cao khoảng 100. */
    function joints(p) {
        var foot = { x: 0, y: -3 }, knee = up(foot, p.s, 23), hip = up(knee, p.t, 24), knee2 = down(hip, p.t2, 24), foot2 = down(knee2, p.s2, 23);
        knee2 = { x: hip.x - Math.sin(p.t2 * RAD) * 24, y: hip.y + Math.cos(p.t2 * RAD) * 24 }; foot2 = { x: knee2.x - Math.sin(p.s2 * RAD) * 23, y: knee2.y + Math.cos(p.s2 * RAD) * 23 };
        var mid = up(hip, p.l - p.c * 0.7, 16), neck = up(mid, p.l + p.c * 0.7, 16), head = up(neck, p.h * 0.8 + p.l * 0.2, 13), sh = up(mid, p.l + p.c * 0.7, 12.5), elbow = down(sh, p.a, 14.5), hand = down(elbow, p.e, 14.5);
        return { foot: foot, knee: knee, hip: hip, foot2: foot2, knee2: knee2, mid: mid, neck: neck, head: head, sh: sh, elbow: elbow, hand: hand };
    }
    /** Người. o: { box: 0..1 đang cầm thùng, spot: 0..1 vòng sáng ở thắt lưng, t: giây } */
    function person(g, x, y, u, p, who, o) {
        var L = LOOK[who], j = joints(p), k = u * L.k, breath = o && o.t ? Math.sin(o.t * 2) * 0.35 : 0;
        g.save(); g.translate(x + p.x * u, y - p.y * u); g.scale(k, k); g.rotate(p.rot * RAD);
        line(g, [j.hip, j.knee2, j.foot2], 9.4, L.far); line(g, [{ x: j.foot2.x, y: j.foot2.y + 0.6 }, { x: j.foot2.x + 5, y: j.foot2.y + 0.8 }], 5.4, L.shoe === '#ffffff' ? '#dfe5ee' : L.shoe);
        var e2 = down(j.sh, p.a + 7, 14.5), h2 = down(e2, p.e + 4, 14.5); line(g, [j.sh, e2, h2], 6.4, L.arm); disc(g, h2.x, h2.y, 3.4, 3.4, L.skin);
        line(g, [j.hip, j.knee, j.foot], 10, L.legs); line(g, [{ x: j.foot.x, y: j.foot.y + 0.4 }, { x: j.foot.x + 5.4, y: j.foot.y + 0.6 }], 5.8, L.shoe);
        // Thân: một nét dày cong theo lưng
        g.strokeStyle = L.shirt; g.lineWidth = 17 + breath; g.lineCap = 'round'; g.beginPath(); g.moveTo(j.hip.x, j.hip.y - 1); g.quadraticCurveTo(j.mid.x - Math.cos(p.l * RAD) * p.c * 0.12, j.mid.y - Math.sin(p.l * RAD) * p.c * 0.12, j.sh.x, j.sh.y); g.stroke();
        line(g, [j.sh, j.neck, up(j.neck, p.h, 3)], 6.4, L.skin);
        head(g, j.head, p.h, L);
        if (o && o.box > 0) crate(g, j.hand.x + 5, j.hand.y - 5, 21, o.box);
        line(g, [j.sh, j.elbow], 7.4, L.arm); line(g, [j.elbow, j.hand], 6, L.skin); disc(g, j.hand.x, j.hand.y, 3.7, 3.7, L.skin);
        if (o && o.spot > 0) { // vòng sáng chỉ chỗ đĩa L4–L5
            var q = up(j.hip, p.l - p.c * 0.7, 4.5), r = 4.6 + Math.sin((o.t || 0) * 3) * 0.7, bx = q.x - Math.cos(p.l * RAD) * 4.6, by = q.y - Math.sin(p.l * RAD) * 4.6; g.globalAlpha = o.spot; disc(g, bx, by, r + 2.6, r + 2.6, 'rgba(255,255,255,.55)'); disc(g, bx, by, 3.9, 3.9, '#ffffff'); disc(g, bx, by, 2.7, 2.7, '#7a6ff0'); g.globalAlpha = 1;
        }
        g.restore();
    }
    function head(g, h, tilt, L) {
        g.save(); g.translate(h.x, h.y); g.rotate(tilt * RAD);
        if (L.style === 'tail') { line(g, [{ x: -8, y: -3 }, { x: -14, y: 1 }, { x: -14, y: 9 }], 5, L.hair); disc(g, -9, -3, 2.2, 2.2, '#ffd166'); }
        if (L.style === 'bun') disc(g, -8, -8, 4.6, 4.6, L.hair);
        disc(g, 0, 0, 10.6, 10.6, L.skin); disc(g, 10.2, 1.8, 1.9, 1.6, L.skin);
        g.fillStyle = L.hair; g.beginPath(); g.arc(-0.6, -1, 11, Math.PI * 0.78, Math.PI * 1.86); g.quadraticCurveTo(3, -4.6, -3.4, -3.4); g.quadraticCurveTo(-5.6, 2, -8.4, 6.6); g.fill();
        if (L.style === 'hat') { g.fillStyle = '#f0d9a4'; g.beginPath(); g.moveTo(-14.5, -4.4); g.lineTo(0, -17); g.lineTo(14.5, -4.4); g.quadraticCurveTo(0, -1.6, -14.5, -4.4); g.fill(); g.strokeStyle = '#d2b573'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-8, -7.6); g.quadraticCurveTo(0, -5.8, 8, -7.6); g.stroke(); }
        disc(g, -2.8, 1.8, 1.9, 2.5, L.skin); disc(g, 5.4, 0, 1.25, 1.7, INK); g.fillStyle = 'rgba(240,110,110,.32)'; g.beginPath(); g.arc(3.2, 4.2, 2.1, 0, 7); g.fill();
        g.strokeStyle = INK; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.arc(6.4, 3.6, 2.3, 0.35, 1.9); g.stroke(); g.restore();
    }
    function crate(g, x, y, s, a) { g.save(); g.globalAlpha = a; box(g, x - s / 2, y - s * 0.4, s, s * 0.82, 2, '#d9a066'); box(g, x - s / 2, y - s * 0.4, s, s * 0.2, 2, '#e8b67f'); box(g, x - s * 0.12, y - s * 0.4, s * 0.24, s * 0.82, 0, '#f3d3a4'); g.restore(); }

    // ─── Nơi chốn ────────────────────────────────────────────────────────────
    var SKY = { street: ['#cfeaf6', '#eef8ee', '#b9d9a0', '#a7cb8c'], 'class': ['#fdf0d5', '#fbe6bf', '#e2bf8e', '#d3ad78'], office: ['#e3ecf8', '#d3e1f3', '#c0cbdc', '#afbbce'], home: ['#fde8dc', '#fad9c8', '#dcae8b', '#cc9c78'], market: ['#fff2cf', '#fde3b0', '#d9c39a', '#c9b186'], night: ['#39406f', '#525a92', '#7b6b91', '#6c5d82'] };
    function place(g, W, H, floor, u, at, t) {
        var c = SKY[at], s = g.createLinearGradient(0, 0, 0, floor), i, x, m = W / 2; s.addColorStop(0, c[0]); s.addColorStop(1, c[1]); g.fillStyle = s; g.fillRect(0, 0, W, floor + 1); g.fillStyle = c[2]; g.fillRect(0, floor - 5 * u, W, H); g.fillStyle = c[3]; g.fillRect(0, floor + 6 * u, W, H);
        g.save(); g.translate(m, floor - 5 * u); g.scale(u, u);
        if (at === 'street') {
            disc(g, 74, -100, 10, 10, '#ffe08a'); for (i = 0; i < 3; i++) { x = ((i * 90 + t * 2.4) % 300) - 150; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x, -92 + i * 9, 15, 5, 0, 0, 7); g.ellipse(x + 8, -96 + i * 9, 9, 6, 0, 0, 7); g.fill(); }
            [-170, -128, -88, 76, 112, 156].forEach(function (q, n) { var h = 42 + n * 17 % 26; box(g, q, -h, 34, h + 1, 3, ['#f7d9c4', '#d5e4f2', '#f6e6b8'][n % 3]); for (var a = 0; a < 2; a++) for (var b = 0; b < 2; b++) box(g, q + 6 + a * 13, -h + 8 + b * 14, 8, 8, 1.5, '#ffffff'); });
            [-58, 62].forEach(function (q) { box(g, q - 2, -26, 4, 27, 2, '#a57a52'); disc(g, q, -36, 15, 15, '#7fbf7a'); disc(g, q - 8, -28, 10, 9, '#93cf8b'); });
        } else if (at === 'class') {
            box(g, -62, -94, 124, 48, 4, '#c99a62'); box(g, -58, -90, 116, 40, 2, '#4f8f7c'); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-48, -80); g.lineTo(-20, -80); g.moveTo(-48, -72); g.lineTo(-30, -72); g.moveTo(24, -62); g.lineTo(34, -80); g.lineTo(44, -62); g.closePath(); g.stroke();
            [-128, 92].forEach(function (q) { box(g, q, -92, 38, 50, 3, '#ffffff'); box(g, q + 3, -89, 15, 44, 1, '#bfe3f2'); box(g, q + 20, -89, 15, 44, 1, '#bfe3f2'); });
        } else if (at === 'office') {
            box(g, -104, -98, 88, 56, 3, '#ffffff'); box(g, -100, -94, 80, 48, 1, '#bfe0f0'); [[-94, 22], [-78, 32], [-60, 18], [-44, 28]].forEach(function (q) { box(g, q[0], -46 - q[1], 12, q[1], 1, '#9cc3da'); }); box(g, 28, -90, 60, 4, 2, '#a98b6d'); [['#f58a60', 13], ['#5fb7a5', 17], ['#f2b84b', 11], ['#7d9be0', 15]].forEach(function (q, n) { box(g, 34 + n * 8, -90 - q[1], 6, q[1], 1, q[0]); });
            box(g, 76, -14, 14, 15, 3, '#e2795f'); g.fillStyle = '#6fb27a'; [-28, 0, 28].forEach(function (r) { g.save(); g.translate(83, -13); g.rotate(r * RAD); g.beginPath(); g.ellipse(0, -13, 4.4, 14, 0, 0, 7); g.fill(); g.restore(); });
        } else if (at === 'market') {
            for (i = -4; i < 4; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#f58a60'; g.beginPath(); g.moveTo(i * 26, -108); g.lineTo(i * 26 + 26, -108); g.lineTo(i * 26 + 26, -92); g.arc(i * 26 + 13, -92, 13, 0, Math.PI); g.fill(); }
            [-100, 62].forEach(function (q) { box(g, q, -24, 42, 25, 3, '#c08a56'); box(g, q, -24, 42, 5, 2, '#d8a56e'); for (var a = 0; a < 4; a++) disc(g, q + 6 + a * 10, -26, 5.4, 5, ['#f2784b', '#7fbf5a', '#f6c445', '#e8605a'][a]); });
        } else {
            var night = at === 'night'; box(g, -108, -98, 50, 50, 4, night ? '#6a6fa8' : '#ffffff'); box(g, -104, -94, 42, 42, 2, night ? '#232a55' : '#bfe3f2'); if (night) { disc(g, -76, -80, 7, 7, '#fff2c4'); disc(g, -73, -82, 6, 6, '#232a55'); for (i = 0; i < 5; i++) { g.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.5 + i * 2); disc(g, -99 + i * 8, -88 + i * 13 % 30, 0.9, 0.9, '#ffffff'); } g.globalAlpha = 1; } else box(g, -84, -94, 3, 42, 0, '#ffffff');
            box(g, 26, -96, 30, 24, 3, night ? '#6a6fa8' : '#ffffff'); box(g, 29, -93, 24, 18, 2, night ? '#4c5590' : '#f7c59f'); disc(g, 41, -81, 6, 5, night ? '#7580bb' : '#7fbf7a');
            box(g, 85, -44, 3, 45, 1, night ? '#9c93bd' : '#a98b6d'); g.fillStyle = night ? '#ffe3a1' : '#fff1c9'; g.beginPath(); g.moveTo(79, -62); g.lineTo(94, -62); g.lineTo(101, -42); g.lineTo(72, -42); g.fill(); if (night) { var w = g.createRadialGradient(86, -44, 2, 86, -44, 52); w.addColorStop(0, 'rgba(255,226,150,.5)'); w.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = w; g.fillRect(30, -100, 110, 110); }
        }
        g.restore();
    }
    /** Ghế, bàn, giường: hiện dần theo tư thế. */
    function props(g, x, y, u, p, who, at) {
        var k = LOOK[who].k, j = joints(p), lie = Math.min(1, Math.max(0, p.rot / -90)); g.save(); g.translate(x, y); g.scale(u, u);
        if (lie > 0.02) { g.globalAlpha = lie; box(g, -64, -11, 128, 9, 4, '#ffffff'); box(g, -66, -5, 132, 8, 3, '#b98a62'); box(g, -68, -27, 6, 34, 3, '#a4764f'); box(g, 62, -16, 6, 23, 3, '#a4764f'); box(g, -58, -17, 25, 8, 4, '#dfe9fb'); g.globalAlpha = 1; }
        if (p.seat > 0.02) { var hx = p.x + j.hip.x * k, hy = j.hip.y * k + 5.5; g.globalAlpha = p.seat; g.save(); g.translate(hx - 8, hy + 1); g.rotate((-4 - 18 * p.back) * RAD); box(g, -4, -31, 5, 32, 2.5, '#8d6bb0'); g.restore(); box(g, hx - 12, hy, 27, 5, 2.5, '#a585c6'); box(g, hx - 9, hy + 4, 3.4, -hy - 4, 1.5, '#74569a'); box(g, hx + 9, hy + 4, 3.4, -hy - 4, 1.5, '#74569a'); g.globalAlpha = 1; }
        g.restore();
    }
    function desk(g, x, y, u, p, at) {
        if (p.seat < 0.02 || p.back > 0.5 || (at !== 'class' && at !== 'office')) return; g.save(); g.translate(x, y); g.scale(u, u); g.globalAlpha = p.seat * (1 - p.back * 2); box(g, 18, -37, 48, 4.6, 2, '#c08a56'); box(g, 59, -33, 4, 33, 1.5, '#a4764f'); if (at === 'office') { box(g, 40, -58, 4, 19, 2, INK); box(g, 45, -40, 9, 3, 1, INK); } else { box(g, 26, -39.4, 17, 2.4, 1, '#ffffff'); box(g, 47, -44, 11, 7, 1.4, '#f58a60'); } g.restore();
    }
    /** Hình nhỏ trên thẻ chọn. */
    function card(g, w, h, pose, who, t) { var p = POSE[pose], u = h / 118, x = w / 2 + (pose === 'lie' ? 0 : pose === 'sit' || pose === 'hunch' || pose === 'lean' ? -2 * u : 0), y = h - 6 * u; if (pose === 'lie') { u = Math.min(u, w / 142); y = h * 0.72; } disc(g, w / 2, y + 1, w * 0.42, 3.2 * u, 'rgba(43,58,85,.12)'); props(g, x, y, u, p, who, 'home'); person(g, x, y, u, p, who, { t: 0, spot: 0, box: 0 }); }

    // ─── Đĩa đệm ─────────────────────────────────────────────────────────────
    function bone(g, w, h, a) {
        g.beginPath(); g.moveTo(-w / 2, -h / 2); g.quadraticCurveTo(0, -h / 2 + 5, w / 2, -h / 2); g.quadraticCurveTo(w / 2 - 9, 0, w / 2, h / 2); g.quadraticCurveTo(0, h / 2 - 5, -w / 2, h / 2); g.quadraticCurveTo(-w / 2 + 9, 0, -w / 2, -h / 2); g.closePath();
        var f = g.createLinearGradient(0, -h / 2, 0, h / 2); f.addColorStop(0, '#fff6e2'); f.addColorStop(1, '#eedcb8'); g.fillStyle = f; g.fill(); g.strokeStyle = '#cdb78c'; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke();
        g.fillStyle = 'rgba(205,183,140,.35)'; for (var i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-w * 0.3 + i % 3 * w * 0.28 + (i * 7 % 5), -h * 0.2 + Math.floor(i / 3) * h * 0.19, 3.2, 1.8, 0.5, 0, 7); g.fill(); }
        g.font = '800 15px "Baloo 2", system-ui, sans-serif'; g.fillStyle = '#8a744a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a, 0, 1);
    }
    /**
     * Hai đốt L4, L5 và đĩa đệm nhìn từ bên phải; phía trước người ở bên phải hình.
     * o: { load 0..1, water 0..100, flex -1..1, flow -1..1 (nước ra/vào), t, bulge 0..1 (chỉ trong sổ tay) }
     */
    function spine(g, W, H, o) {
        var u = Math.min(W / 214, H / 178), load = o.load, wet = o.water / 100, gap = 35 - 12 * load - 6 * (1 - wet), tilt = o.flex * 7 * RAD, half = 53, puff = 2 + 7 * load, i, k;
        g.save(); g.translate(W / 2 + 14 * u, H / 2 + 8 * u); g.scale(u, u);
        // Ống sống và dây thần kinh, mỏm gai
        [-1, 1].forEach(function (n) { box(g, -112, n * 42 - 13, 34, 25, 9, '#f0dfbd'); box(g, -84, n * 42 - 8, 34, 14, 6, '#f0dfbd'); });
        g.strokeStyle = '#fbe9a9'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-68, -84); g.quadraticCurveTo(-65 - (o.bulge || 0) * 5, 0, -68, 84); g.stroke(); g.strokeStyle = '#eec65c'; g.lineWidth = 4; g.stroke();
        g.save(); g.translate(0, -gap / 2 - 26); g.rotate(tilt); bone(g, 106, 52, 'L4'); g.restore(); g.save(); g.translate(0, gap / 2 + 26); bone(g, 106, 52, 'L5'); g.restore();
        // Vòng sợi: nhiều lớp
        var front = gap / 2 - o.flex * 3.4, rear = gap / 2 + o.flex * 3.4; function ring(q) { var a = half * q, f = Math.max(5, front) * q, r = Math.max(5, rear) * q; g.beginPath(); g.moveTo(-a, -r); g.quadraticCurveTo(0, -gap / 2 * q - 1.5, a, -f); g.quadraticCurveTo(a + puff * q * 1.5, 0, a, gap / 2 * q); g.quadraticCurveTo(0, gap / 2 * q + 1.5, -a, gap / 2 * q); g.quadraticCurveTo(-a - puff * q * 1.3 - (o.bulge || 0) * 9, 0, -a, -r); g.closePath(); }
        ['#6da8c4', '#86bdd3', '#a0cfe0', '#bbe0ec'].forEach(function (c, n) { ring(1 - n * 0.115); g.fillStyle = c; g.fill(); });
        // Nhân nhầy: phồng khi đủ nước, dẹt và rộng ra khi bị ép
        var shift = -o.flex * 9 - (o.bulge || 0) * 16, nx = 21 + 7 * load + 5 * (o.bulge || 0), ny = Math.max(4, gap * 0.34 * (0.72 + 0.28 * wet)), f2 = g.createRadialGradient(shift - 5, -ny * 0.4, 1, shift, 0, nx); f2.addColorStop(0, '#e6e2ff'); f2.addColorStop(1, '#8f84ee'); g.fillStyle = f2; g.beginPath(); g.ellipse(shift, 0, nx, ny, 0, 0, 7); g.fill();
        if (o.bulge) { g.fillStyle = '#8f84ee'; g.beginPath(); g.moveTo(shift - nx * 0.6, -ny * 0.7); g.quadraticCurveTo(-half - 13 * o.bulge, -5, -half - 11 * o.bulge, 1); g.quadraticCurveTo(-half - 12 * o.bulge, 6, shift - nx * 0.6, ny * 0.7); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.8)'; for (i = 0; i < Math.round(8 * wet); i++) { k = i * 2.4 + (o.t || 0) * 0.6; g.beginPath(); g.arc(shift + Math.cos(k) * nx * 0.62, Math.sin(k * 1.3) * ny * 0.5, 1.7, 0, 7); g.fill(); }
        // Giọt nước đi ra hoặc đi vào
        if (Math.abs(o.flow) > 0.03) for (i = 0; i < 8; i++) { k = ((o.t || 0) * 0.8 + i / 8) % 1; if (o.flow > 0) k = 1 - k; var side = i % 2 ? 1 : -1, dx = half + 6 + k * 24, dy = -10 + i * 3; g.globalAlpha = Math.min(1, Math.abs(o.flow) * 2) * (1 - k) * 0.95; g.fillStyle = '#3d9be0'; g.beginPath(); g.moveTo(side * dx, dy - 5); g.quadraticCurveTo(side * dx + 4.4, dy + 1, side * dx, dy + 3.4); g.quadraticCurveTo(side * dx - 4.4, dy + 1, side * dx, dy - 5); g.fill(); } g.globalAlpha = 1;
        // Mũi tên sức ép
        var n = load > 0.75 ? 3 : load > 0.4 ? 2 : load > 0.05 ? 1 : 0; g.strokeStyle = '#ff9b5c'; g.lineWidth = 5; g.lineJoin = 'round'; for (i = 0; i < n; i++) { var ax = (i - (n - 1) / 2) * 24, ay = -gap / 2 - 58 + Math.sin((o.t || 0) * 5) * 2; g.beginPath(); g.moveTo(ax, ay - 12); g.lineTo(ax, ay); g.moveTo(ax - 6, ay - 6); g.lineTo(ax, ay); g.lineTo(ax + 6, ay - 6); g.stroke(); }
        g.restore();
    }
    var api = { POSE: POSE, LOOK: LOOK, SKY: SKY, mix: mix, joints: joints, person: person, place: place, props: props, desk: desk, crate: crate, card: card, spine: spine };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpineArt = api;
})(this);
