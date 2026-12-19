/**
 * Hàm thời gian cho phim Chip: easing, nội suy, lò xo, nhịp chớp mắt.
 * Mọi hàm thuần (không trạng thái): cùng t thì cùng kết quả, nên khung nào cũng dựng lại được.
 */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
/** Tiến độ 0–1 của t trong đoạn [a, b]. */
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = {
    linear: (x) => x,
    inQuad: (x) => x * x,
    outQuad: (x) => 1 - (1 - x) * (1 - x),
    inOut: (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2),
    inCubic: (x) => x * x * x,
    outCubic: (x) => 1 - (1 - x) ** 3,
    inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
    outBack: (x, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
    inBack: (x, s = 1.70158) => (s + 1) * x * x * x - s * x * x,
    outElastic: (x) => (x === 0 || x === 1 ? x : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
    sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
};
/** Tween: giá trị từ a tới b trong [t0, t1] với easing e. */
const tw = (t, t0, t1, a, b, e = E.inOut) => lerp(a, b, e(prog(t, t0, t1)));
/** Chuỗi khoá: keys = [[t, v, easing?], ...] (easing áp cho đoạn tới khoá đó). */
function keys(t, list) {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
        const [t1, v1, e = E.inOut] = list[i];
        const [t0, v0] = list[i - 1];
        if (t <= t1) return lerp(v0, v1, e(prog(t, t0, t1)));
    }
    return list[list.length - 1][1];
}
/** Lò xo tắt dần sau cú bật lúc t0: trả về độ lệch (0 khi yên). */
const spring = (t, t0, amp = 1, freq = 3, damp = 5) => (t < t0 ? 0 : amp * Math.exp(-damp * (t - t0)) * Math.cos(2 * Math.PI * freq * (t - t0)));
/** Dao động sin mượt. */
const wave = (t, period, amp = 1, phase = 0) => amp * Math.sin((2 * Math.PI * t) / period + phase);
/**
 * Chớp mắt: 0 = mở, 1 = nhắm. Chớp ngắn (0,16 s) theo lịch giả ngẫu nhiên cố định theo seed,
 * cách nhau 2,2–4 s, thỉnh thoảng chớp đôi.
 */
function blink(t, seed = 1) {
    let s = 0.6 + (seed % 7) * 0.13;
    let i = 0;
    while (s < t + 1) {
        const d = t - s;
        if (d >= 0 && d < 0.16) return Math.sin((d / 0.16) * Math.PI);
        if (i % 3 === 1) {
            const d2 = t - (s + 0.24);
            if (d2 >= 0 && d2 < 0.16) return Math.sin((d2 / 0.16) * Math.PI);
        }
        const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
        s += 2.2 + r * 1.8;
        i++;
    }
    return 0;
}
/** Nhún kiểu squash and stretch cho cú nhảy: trả về { y, sx, sy } với y < 0 là bay lên. */
function hop(t, t0, dur = 0.6, height = 60) {
    const p = (t - t0) / dur;
    if (p < -0.25 || p > 1.3) return { y: 0, sx: 1, sy: 1 };
    if (p < 0) { const q = (p + 0.25) / 0.25; const k = Math.sin(q * Math.PI) * 0.14; return { y: 0, sx: 1 + k, sy: 1 - k }; } // lấy đà
    if (p <= 1) { const y = -4 * height * p * (1 - p); const k = 0.12 * (1 - Math.abs(2 * p - 1)) ** 2; return { y, sx: 1 - k * 0.7, sy: 1 + k }; } // bay: giãn dọc
    const q = (p - 1) / 0.3; const k = Math.sin(q * Math.PI) * 0.16 * (1 - q * 0.4); return { y: 0, sx: 1 + k, sy: 1 - k }; // tiếp đất: bẹt
}
const r1 = (n) => (Math.round(n * 10) / 10).toString();
const r2 = (n) => (Math.round(n * 100) / 100).toString();
module.exports = { clamp, lerp, prog, E, tw, keys, spring, wave, blink, hop, r1, r2 };
