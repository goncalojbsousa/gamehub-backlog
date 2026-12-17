// Lõi dựng phim: dựng các cảnh của một bản, rồi vẽ khung hình tại thời điểm t (giây).
// render.mjs gọi FILM.setup(version) một lần rồi FILM.frame(t) cho từng khung.
import { VERSIONS, XF } from './timeline.js';
import { chip, clamp } from './lib.js';

const MODS = {};
for (const id of ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10']) {
    const names = { s01: 's01-logo', s02: 's02-dong-chi', s03: 's03-hoc', s04: 's04-tro-choi', s05: 's05-chuyen-that', s06: 's06-mot-cham', s07: 's07-thuong-nhau', s08: 's08-studio', s09: 's09-theo-ngoi-sao', s10: 's10-ket' };
    try { MODS[id] = (await import(`./scenes/${names[id]}.js`)).default; }
    catch (e) { console.error(id, e.message); MODS[id] = { build: (l) => { l.innerHTML = `<div style="color:#fff;font:700 80px Inter;padding:200px">${id}</div>`; }, render() {} }; }
}

const stage = document.getElementById('stage');
const subsEl = document.getElementById('subs');
let segs = [], subs = [], sfx = [], version = '90';
/** Ảnh đang chờ giải mã trong khung hiện tại (cảnh quay màn hình). */
export const pending = [];

function setup(ver, only) {
    version = ver;
    let t = 0;
    segs = VERSIONS[ver].map(([id, dur]) => {
        const layer = document.createElement('div');
        layer.className = 'layer';
        stage.insertBefore(layer, subsEl);
        const mod = MODS[id];
        const ctx = { ver, D: dur, pending };
        const state = mod.build(layer, ctx);
        const sg = { id, start: t, dur, layer, mod, state, ctx };
        for (const s of mod.subs?.(dur, ver) ?? []) subs.push({ ...s, a: s.a + t, b: s.b + t, local: s, seg: sg });
        for (const s of mod.sfx?.(dur, ver) ?? []) sfx.push({ ...s, t: s.t + t, scene: id });
        t += dur;
        return sg;
    });
    return { duration: t, segs: segs.map(({ id, start, dur }) => ({ id, start, dur })), subs: subs.map(({ a, b, who, text }) => ({ a, b, who, text })), sfx };
}

let lastSub = null;
function drawSubs(t) {
    const s = subs.find((x) => t >= x.a && t < x.b);
    const op = s ? clamp(Math.min((t - s.a) / 0.15, (s.b - t) / 0.15)) : 0;
    if (s !== lastSub) {
        lastSub = s;
        subsEl.innerHTML = s ? `<div class="box ${s.who}">${s.who === 'chip' ? `<svg class="who" viewBox="0 0 64 64">${chip(32, 38, { s: 0.85 })}</svg>` : ''}<span>${s.text}</span></div>` : '';
    }
    subsEl.style.opacity = op;
}

async function frame(t) {
    pending.length = 0;
    for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const a = s.start, b = s.start + s.dur;
        const first = i === 0, last = i === segs.length - 1;
        const visible = t >= a - (first ? 0 : XF / 2) && t < b + (last ? 1 : XF / 2);
        if (!visible) { s.layer.style.display = 'none'; continue; }
        s.layer.style.display = '';
        // Hoà cảnh: cảnh sau hiện dần lên trên cảnh trước.
        const op = first ? 1 : clamp((t - (a - XF / 2)) / XF);
        s.layer.style.opacity = op;
        s.layer.style.zIndex = i;
        s.mod.render(s.state, Math.max(0, t - a), s.dur, s.ctx);
    }
    drawSubs(t);
    await Promise.all(pending);
    // Đợi trình duyệt vẽ xong (ảnh, font, WebGL).
    await new Promise((r) => requestAnimationFrame(() => r()));
}

/** Phụ đề theo giờ cảnh, cho các cảnh dùng để mấp máy miệng Chíp. */
export function sceneSubs(seg) { return subs.filter((s) => s.seg === seg).map((s) => s.local); }

window.FILM = { setup, frame, ready: document.fonts.ready.then(() => true) };
