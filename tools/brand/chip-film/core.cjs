/**
 * Lõi dựng phim: ghép cảnh theo thời gian, chuyển cảnh, phụ đề in lên hình, chữ trên màn hình,
 * khẩu hình theo câu thoại, xuất .srt và danh sách tiếng động cho audio.py.
 *
 * Một phim = { id, scenes: [{ id, dur, draw(t, ctx), lines, labels, sfx, music, in }] }.
 *   lines:  [{ t0, t1, who: 'chip'|'vo'|'all', vi, en }]   lời thoại (giờ tính trong cảnh)
 *   labels: [{ t0, t1, vi, en, kind: 'title'|'soon'|'info', at: 'top'|'mid'|'bottom' }]
 *   sfx:    [{ t, type }]                                     tiếng động (audio.py)
 *   in:     'cut' | 'fade' | 'iris' | 'wipe' | 'white'        cách vào cảnh (0,4 s)
 * ctx = { W, H, mode: 'land'|'port'|'sq', lang, talk(t), u } với u = cạnh ngắn / 1080.
 */
const { r1, r2, clamp, E, prog } = require('./ease.cjs');
const { lipsync } = require('./rig.cjs');
const { star } = require('../chipfox-brand/lib.cjs');

const N = '#1E1B4B';
const SIZES = { '169': [1920, 1080, 'land'], '916': [1080, 1920, 'port'], '11': [1080, 1080, 'sq'] };
const TRANS = 0.4;

function timeline(film) {
    let t = 0;
    return film.scenes.map((s) => { const o = { ...s, start: t }; t += s.dur; return o; });
}
const duration = (film) => film.scenes.reduce((a, s) => a + s.dur, 0);

/** Ngắt dòng theo số ký tự tối đa (giữ nguyên chữ, không cắt giữa từ). */
function wrap(text, max) {
    const words = text.split(' ');
    const lines = [''];
    for (const w of words) {
        const cur = lines[lines.length - 1];
        if ((cur + ' ' + w).trim().length > max && cur) lines.push(w); else lines[lines.length - 1] = (cur + ' ' + w).trim();
    }
    // cân hai dòng cho đẹp: nếu dòng cuối quá ngắn thì dồn bớt
    if (lines.length === 2 && lines[1].length < lines[0].length * 0.45) {
        const all = text.split(' '); let best = null;
        for (let i = 1; i < all.length; i++) { const a = all.slice(0, i).join(' '), b = all.slice(i).join(' '); if (a.length <= max && b.length <= max) { const sc = Math.abs(a.length - b.length); if (!best || sc < best[0]) best = [sc, a, b]; } }
        if (best) return [best[1], best[2]];
    }
    return lines;
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Phụ đề in lên hình: chữ trắng viền xanh đêm, Inter ExtraBold. */
function subtitle(text, ctx, a = 1) {
    const { W, H, mode } = ctx;
    const [size, max, y] = { land: [54, 44, H - 70], port: [58, 28, H * 0.7], sq: [52, 30, H - 64] }[mode];
    const lines = wrap(text, max);
    const lh = size * 1.22;
    const y0 = y - (lines.length - 1) * lh;
    return `<g opacity="${r2(a)}" font-family="Inter" font-weight="800" font-size="${size}" text-anchor="middle">${lines.map((l, i) => `<text x="${W / 2}" y="${r1(y0 + i * lh)}" fill="#fff" stroke="${N}" stroke-width="${r1(size * 0.15)}" stroke-linejoin="round" paint-order="stroke" letter-spacing="${r1(size * 0.015)}">${esc(l)}</text>`).join('')}</g>`;
}

/** Chữ trên màn hình (nhãn): title = tuyên ngôn lớn, soon = "Sắp ra mắt" vàng, info = viên trắng. */
function label(lb, ctx, p) {
    const { W, H, mode } = ctx;
    const text = ctx.lang === 'en' ? lb.en : lb.vi;
    if (!text) return '';
    const a = clamp(p * 4) * clamp((1 - p) * 6);
    const pop = E.outBack(clamp(p * 5), 2);
    const kind = lb.kind || 'info';
    if (kind === 'title') {
        const size = { land: 64, port: 70, sq: 58 }[mode];
        const max = { land: 34, port: 20, sq: 24 }[mode];
        const parts = text.split(/(?<=,) /);
        const lines = text.length > max && parts.length === 2 && parts.every((x) => x.length <= max + 4) ? parts : wrap(text, max);
        const yc = lb.at === 'top' ? H * (mode === 'port' ? 0.2 : 0.16) : H * 0.45;
        const lh = size * 1.18;
        const y0 = yc - ((lines.length - 1) * lh) / 2;
        return `<g opacity="${r2(a)}" transform="translate(${W / 2} ${r1(yc)}) scale(${r2(0.92 + 0.08 * pop)}) translate(${-W / 2} ${r1(-yc)})" font-family="Inter" font-weight="800" font-size="${size}" text-anchor="middle">${lines.map((l, i) => `<text x="${W / 2}" y="${r1(y0 + i * lh + size * 0.35)}" fill="#fff" stroke="${N}" stroke-width="${r1(size * 0.15)}" stroke-linejoin="round" paint-order="stroke" letter-spacing="${r1(size * 0.01)}">${esc(l)}</text>`).join('')}</g>`;
    }
    const base = { land: 40, port: 46, sq: 38 }[mode];
    // chữ dài thì thu nhỏ cho viên nhãn vừa 92 % bề ngang
    const size = Math.min(base, (W * 0.92) / (text.length * 0.58 + (kind === 'soon' ? 2.4 : 1.4)));
    const w = text.length * size * 0.58 + size * (kind === 'soon' ? 2.4 : 1.4);
    const h = size * 1.7;
    const top = { land: 48, port: 210, sq: 44 }[mode];
    const y = lb.at === 'foot' ? (mode === 'port' ? H * 0.76 : H - h - 40) : lb.at === 'bottom' ? (mode === 'port' ? H * 0.56 : H - h - 170) : top + (lb.row || 0) * (h + 16);
    const x = W / 2 - w / 2;
    const bg = kind === 'soon' ? '#FBBF24' : '#FFFFFF';
    const icon = kind === 'soon' ? `<path d="${star(x + size * 0.95, y + h / 2, size * 0.42)}" fill="#fff" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>` : '';
    const tx = kind === 'soon' ? x + w / 2 + size * 0.5 : W / 2;
    return `<g opacity="${r2(a)}" transform="translate(${W / 2} ${r1(y + h / 2)}) scale(${r2(pop)}) translate(${-W / 2} ${r1(-(y + h / 2))})"><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(h / 2)}" fill="${bg}" stroke="${N}" stroke-width="5"/>${icon}<text x="${r1(tx)}" y="${r1(y + h * 0.66)}" font-family="Inter" font-weight="800" font-size="${size}" text-anchor="middle" fill="${N}">${esc(text)}</text></g>`;
}

function sceneAt(tl, T) {
    for (let i = tl.length - 1; i >= 0; i--) if (T >= tl[i].start) return i;
    return 0;
}

function makeCtx(W, H, mode, lang, scene) {
    return {
        W, H, mode, lang, u: Math.min(W, H) / 1080,
        /** Khẩu hình Chip lúc t (giờ cảnh) theo câu thoại của Chip trong cảnh. */
        talk(t, who = 'chip') {
            for (const l of scene.lines || []) {
                if (l.who !== who && !(who === 'chip' && l.who === 'all')) continue;
                const s = lipsync(t, l.t0 + 0.05, Math.min(l.t1 - l.t0 - 0.2, l.vi.split(' ').length * 0.24 + 0.1), l.vi);
                if (s) return s;
            }
            return null;
        },
    };
}

/**
 * Một khung hình SVG hoàn chỉnh lúc T (giây, toàn phim).
 *  subs: in phụ đề lên hình (lang 'vi' | 'en'); false = bản sạch.
 */
function frame(film, T, { aspect = '169', lang = 'vi', subs = true } = {}) {
    const [W, H, mode] = SIZES[aspect];
    const tl = timeline(film);
    const i = sceneAt(tl, T);
    const sc = tl[i];
    const t = T - sc.start;
    const ctx = makeCtx(W, H, mode, lang, sc);
    let body = `<g>${sc.draw(t, ctx)}</g>`;
    // chuyển cảnh: vẽ cảnh trước (tiếp tục chạy) rồi phủ cảnh mới
    const kind = sc.in || 'cut';
    if (i > 0 && kind !== 'cut' && t < TRANS) {
        const prev = tl[i - 1];
        const pctx = makeCtx(W, H, mode, lang, prev);
        const before = prev.draw(prev.dur + t, pctx);
        const p = E.inOut(t / TRANS);
        if (kind === 'fade') body = `<g>${before}</g><g opacity="${r2(p)}">${body}</g>`;
        else if (kind === 'white') body = t < TRANS / 2 ? `<g>${before}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${r2(t / (TRANS / 2))}"/>` : `${body}<rect width="${W}" height="${H}" fill="#fff" opacity="${r2(1 - (t - TRANS / 2) / (TRANS / 2))}"/>`;
        else if (kind === 'iris') body = `<g>${before}</g><defs><clipPath id="iris"><circle cx="${W / 2}" cy="${H / 2}" r="${r1(p * Math.hypot(W, H) / 2 + 1)}"/></clipPath></defs><g clip-path="url(#iris)">${body}</g>`;
        else if (kind === 'wipe') body = `<g>${before}</g><defs><clipPath id="wipe"><rect x="0" y="0" width="${r1(p * W + 1)}" height="${H}"/></clipPath></defs><g clip-path="url(#wipe)">${body}</g><rect x="${r1(p * W - 6)}" width="12" height="${H}" fill="#FBBF24" opacity="${r2(1 - p)}"/>`;
    }
    let over = '';
    for (const lb of sc.labels || []) if (t >= lb.t0 && t <= lb.t1) over += label(lb, ctx, (t - lb.t0) / (lb.t1 - lb.t0));
    if (subs) {
        for (const l of sc.lines || []) {
            if (t >= l.t0 && t <= l.t1 && !l.noBurn) {
                const a = clamp((t - l.t0) / 0.12) * clamp((l.t1 - t) / 0.12);
                over += subtitle(lang === 'en' ? l.en : l.vi, ctx, a);
            }
        }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${body}${over}</svg>`;
}

/** File phụ đề .srt (giờ toàn phim). */
function srt(film, lang) {
    const tl = timeline(film);
    const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
    const out = [];
    for (const s of tl) for (const l of s.lines || []) out.push([s.start + l.t0, s.start + l.t1, lang === 'en' ? l.en : l.vi]);
    return out.map(([a, b, x], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${wrap(x, 42).join('\n')}\n`).join('\n');
}

/** Danh sách tín hiệu cho audio.py: tiếng động, nhạc theo cảnh, nhịp lời Chip. */
function cues(film) {
    const tl = timeline(film);
    const sfx = [], segs = [], voice = [];
    for (const s of tl) {
        segs.push({ id: s.id, start: s.start, dur: s.dur, music: s.music || {} });
        for (const x of s.sfx || []) sfx.push({ ...x, t: s.start + x.t });
        for (const l of s.lines || []) {
            if (l.who === 'chip' || l.who === 'all') voice.push({ t: s.start + l.t0 + 0.05, dur: Math.min(l.t1 - l.t0 - 0.2, l.vi.split(' ').length * 0.24 + 0.1), n: l.vi.split(' ').length, who: l.who });
        }
    }
    const speech = [];
    for (const s of tl) for (const l of s.lines || []) speech.push({ t0: s.start + l.t0, t1: s.start + l.t1, who: l.who, vi: l.vi, en: l.en });
    return { duration: duration(film), bpm: film.bpm || 112, segs, sfx, voice, speech };
}

module.exports = { SIZES, timeline, duration, frame, srt, cues, wrap, subtitle, label };
