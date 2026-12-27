// chip.js — Chip, chú cáo linh vật của Game9K. Hình khối và màu lấy theo bộ nhận diện
// ChipFox (cam, kem, nâu, khăn xanh, sao vàng), vẽ bằng mã để cử động được.
(function () {
  const C = { fur: '#F97316', cream: '#FFF7ED', brown: '#7C2D12', blue: '#2563EB', gold: '#FBBF24', coral: '#FB7185', night: '#1E1B4B' };
  const P2 = (d) => new Path2D(d);
  const SKULL = P2('M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z');
  const MASK = P2('M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z');
  const SCARF = P2('M58 120Q100 140 142 120L144 133Q100 154 56 133Z');
  const FLAP = P2('M124 130L138 166L124 170L114 136Z');
  const TAIL = P2('M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z');
  const TAIL_TIP = P2('M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z');
  const EARS = [
    ['M50 70Q46 40 42 10Q67.3 27.6 88 42Z', 'M54.5 60.8Q52.8 45.1 51 29.3Q63.2 37.4 75.4 45.4Z', 'M44.9 31.6Q43.4 20.8 42 10Q50.3 15.8 58.6 21.5Q51.7 28.6 44.9 31.6Z'],
    ['M150 70Q154 40 158 10Q132.7 27.6 112 42Z', 'M145.5 60.8Q147.3 45.1 149 29.3Q136.8 37.4 124.6 45.4Z', 'M155.1 31.6Q156.6 20.8 158 10Q149.7 15.8 141.4 21.5Q148.3 28.6 155.1 31.6Z'],
  ].map((e) => e.map(P2));
  const STAR = P2('M80 128.5Q82.1 133.9 87.5 136Q82.1 138.1 80 143.5Q77.9 138.1 72.5 136Q77.9 133.9 80 128.5Z');
  const NOSE = P2('M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z');
  const K = 0.74, H = 190 * K; // 190 = chiều cao từ chân (y 199) tới chóp tai (y 10)

  function fillStroke(c, p, fill, lw) {
    c.fillStyle = fill; c.fill(p);
    if (lw !== 0) { c.strokeStyle = C.night; c.lineWidth = lw || 4.5; c.lineJoin = 'round'; c.stroke(p); }
  }
  function limb(c, x, y, a, bend, l1, l2, fur) {
    const x2 = x + Math.sin(a) * l1, y2 = y + Math.cos(a) * l1;
    const x3 = x2 + Math.sin(a + bend) * l2, y3 = y2 + Math.cos(a + bend) * l2;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, col] of [[22, C.night], [14, fur]]) {
      c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineTo(x3, y3); c.stroke();
    }
    c.beginPath(); c.arc(x3, y3, 9, 0, 7); c.fillStyle = C.brown; c.fill(); c.lineWidth = 3.5; c.strokeStyle = C.night; c.stroke();
  }
  function curve(c, x0, y0, cx, cy, x1, y1, w) {
    c.strokeStyle = C.night; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
  }
  function oval(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = col; c.fill(); }

  function eyes(c, expr) {
    for (const x of [78, 122]) {
      if (expr === 'sleep') curve(c, x - 9, 82, x, 90, x + 9, 82, 5.5);
      else if (expr === 'happy' || expr === 'laugh') curve(c, x - 9, 86, x, 71, x + 9, 86, 6);
      else if (expr === 'x' || expr === 'dizzy') { curve(c, x - 8, 74, x, 82, x + 8, 90, 5); curve(c, x + 8, 74, x, 82, x - 8, 90, 5); }
      else {
        const big = expr === 'surprised' || expr === 'scream' || expr === 'worried';
        oval(c, x, 82, big ? 11 : 9.5, big ? 14 : 12, C.night);
        c.save(); c.translate(x - 77.5, 0); c.scale(1, 1);
        c.fillStyle = C.gold; c.beginPath();
        c.moveTo(80, 73); c.quadraticCurveTo(81, 77, 85, 78); c.quadraticCurveTo(81, 79, 80, 83); c.quadraticCurveTo(79, 79, 75, 78); c.quadraticCurveTo(79, 77, 80, 73); c.fill();
        c.restore();
        oval(c, x - 3.5, 87, 2.2, 2.2, '#fff');
      }
      if (expr === 'angry') curve(c, x - 12, x < 100 ? 60 : 70, x, 65, x + 12, x < 100 ? 70 : 60, 5);
      if (expr === 'sad' || expr === 'cry' || expr === 'worried') curve(c, x - 11, x < 100 ? 68 : 60, x, 63, x + 11, x < 100 ? 60 : 68, 4);
      if (expr === 'love') { c.fillStyle = '#e8466b'; c.beginPath(); c.moveTo(x, 94); c.bezierCurveTo(x - 20, 78, x - 8, 64, x, 76); c.bezierCurveTo(x + 8, 64, x + 20, 78, x, 94); c.fill(); }
      if (expr === 'cry') oval(c, x, 102, 4, 7, '#60a5fa');
    }
  }
  function mouth(c, expr) {
    if (['surprised', 'scream', 'sing'].includes(expr)) { oval(c, 100, 113, 7, expr === 'scream' ? 11 : 8, C.night); oval(c, 100, 116, 4.5, 4, C.coral); return; }
    if (['happy', 'laugh', 'love', 'silly'].includes(expr)) { const p = P2('M89 106Q100 126 111 106Z'); fillStroke(c, p, C.coral, 3); return; }
    if (['sad', 'frown', 'cry', 'angry', 'worried'].includes(expr)) { curve(c, 90, 115, 100, 103, 110, 115, 3.5); return; }
    curve(c, 91, 105, 95.5, 112, 100, 105, 3.2); curve(c, 100, 105, 104.5, 112, 109, 105, 3.2);
  }

  function drawChip(A, P) {
    const c = Sk.ctx, t = P.t;
    const fur = A.color || C.fur;
    const pose = { la: -0.55, ra: 0.55, le: 0.1, re: -0.1, ll: -0.1, rl: 0.1, lk: 0, rk: 0, lean: 0 };
    if (P.moving) { const s = Math.sin(P.walk); pose.ll = s * 0.6; pose.rl = -s * 0.6; pose.la = -0.4 - s * 0.6; pose.ra = 0.4 + s * 0.6; pose.lean = 0.06; }
    if (A.statuses.has('flying')) { const f = Math.sin(t * 18) * 0.5; pose.la = -2.1 + f; pose.ra = 2.1 - f; }
    if (P.pose) Object.assign(pose, P.pose);
    c.save();
    c.scale(K, K); c.translate(-100, -199); // gốc: giữa hai bàn chân
    c.save(); c.translate(80, 165); c.rotate(Math.sin(t * 4) * 0.12); c.scale(-1, 1); c.translate(-120, -165);
    fillStroke(c, TAIL, fur); fillStroke(c, TAIL_TIP, C.cream);
    c.restore();
    limb(c, 88, 168, pose.ll, pose.lk, 11, 12, fur);
    limb(c, 112, 168, pose.rl, -pose.rk, 11, 12, fur);
    c.translate(100, 170); c.rotate(pose.lean); c.translate(-100, -170);
    const body = new Path2D(); body.ellipse(100, 156, 34, 30, 0, 0, 7); fillStroke(c, body, fur);
    oval(c, 100, 162, 20, 21, C.cream);
    limb(c, 74, 144, pose.la, pose.le, 18, 16, fur);
    limb(c, 126, 144, pose.ra, pose.re, 18, 16, fur);
    fillStroke(c, FLAP, C.blue); fillStroke(c, SCARF, C.blue);
    fillStroke(c, STAR, C.gold, 1.8);
    for (const [o, i, tip] of EARS) { fillStroke(c, o, fur); fillStroke(c, i, C.cream, 0); fillStroke(c, tip, C.brown); }
    c.fillStyle = fur; c.fill(SKULL); c.fillStyle = C.cream; c.fill(MASK);
    c.strokeStyle = C.night; c.lineWidth = 4.5; c.stroke(SKULL);
    oval(c, 80, 62, 6, 3.6, C.cream); oval(c, 120, 62, 6, 3.6, C.cream);
    oval(c, 60, 100, 7.5, 4.5, C.coral); oval(c, 140, 100, 7.5, 4.5, C.coral);
    const expr = P.expr || 'smile';
    eyes(c, expr); c.fillStyle = C.night; c.fill(NOSE); mouth(c, expr);
    c.restore();
    const hat = A.statuses.has('singed') ? null : A.hat;
    if (hat) Chip.drawHat(hat, 0, -H + 40, 24);
  }

  window.Chip = { isName: (s) => /^ch[iíìỉĩị]p(fox)?$/i.test(String(s).trim().normalize('NFC')), drawHat: null };
  window.Chip.def = { kind: 'person', w: 96, h: H, selfFace: true, draw: drawChip, face: [0, -(199 - 84) * K, 62], aliases: ['chipfox'] };
})();
