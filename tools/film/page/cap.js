// Phát lại cảnh quay màn hình (tools/film/capture.mjs) trong khung điện thoại.
const metas = {};
export async function loadMeta(name) {
    if (!metas[name]) metas[name] = await (await fetch(`/tools/film/.cache/captures/${name}/meta.json`)).json();
    return metas[name];
}
// Nạp trước meta của mọi cảnh quay để build() đồng bộ dùng được.
await Promise.all(['home', 'mm', 'sys', 'earth', 'lab'].map((n) => loadMeta(n).catch(() => null)));
export const meta = (name) => metas[name];

/** Khung thứ i của cảnh quay theo thời điểm (giây) đã ghi trong meta.times hoặc meta.fps. */
export function frameAt(name, sec) {
    const m = metas[name];
    if (!m) return 0;
    if (m.times) {
        let i = 0;
        while (i < m.times.length - 1 && m.times[i + 1] <= sec) i++;
        return i;
    }
    return Math.max(0, Math.min(m.frames - 1, Math.floor(sec * (m.fps || 30))));
}
export const frameUrl = (name, i) => `/tools/film/.cache/captures/${name}/f${String(i).padStart(4, '0')}.jpg`;

/** Một thẻ <img> đổi khung; mỗi lần đổi, đẩy lời hứa giải mã vào pending để khung chờ ảnh. */
export function imgSeq(parent, pending, style = '') {
    const img = document.createElement('img');
    img.style.cssText = `position:absolute;left:0;top:0;width:100%;display:block;${style}`;
    parent.appendChild(img);
    let cur = '';
    return {
        img,
        set(src) {
            if (src === cur) return;
            cur = src;
            img.src = src;
            pending.push(img.decode().catch(() => {}));
        },
    };
}
