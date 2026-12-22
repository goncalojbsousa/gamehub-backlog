/*
 * Vân bề mặt viết bằng code · phần trình duyệt (docs/nghiep-vu/66-van-be-mat-bang-code.md).
 * Game9K tự viết. Không gọi mạng, không tải ảnh: mọi vân vẽ từ core.ts ngay trên máy.
 *
 * - load(): tạo dần, mỗi lát ≤ SLICE_MS (mặc định 8 ms) rồi nhường luồng chính, nên không khung hình
 *   nào bị giữ quá 50 ms; xếp hàng từng vân một; cache trong bộ nhớ theo (tên, cỡ, hạt giống, màu).
 * - pickSize(): 256 trên điện thoại yếu, 512 máy vừa, 1024 máy mạnh.
 * - enabled()/setEnabled(): tắt vân bằng ?tex=off hoặc localStorage "g9k-tex" = "off".
 * - fpsGuard(): FPS thấp kéo dài thì gỡ vân, trả chất liệu về màu phẳng như trước.
 * - canvas(): vân thành canvas thuần cho game 2D (createPattern), không cần three.js.
 * - three(): nối với three.js r128 (public/g) hoặc mới hơn (src/, chip-courier), nhận THREE qua tham số.
 */

import { cacheKey, createJob, type MaterialName, type TexData, type TexOptions } from './core';

export const SLICE_MS = 8;
const STORE = 'g9k-tex';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

interface Pending {
    job: ReturnType<typeof createJob>;
    resolve: (d: TexData) => void;
}
const cache = new Map<string, Promise<TexData>>();
const queue: Pending[] = [];
let scheduled = false;
const stat = { made: 0, busyMs: 0, slices: 0, maxSliceMs: 0, size: 0 };

let post: (() => void) | null = null;
function schedule(): void {
    if (scheduled) return;
    scheduled = true;
    if (!post) {
        // MessageChannel chạy lát kế ngay sau khi trình duyệt vẽ xong, không bị kẹp 4 ms như setTimeout.
        if (typeof MessageChannel !== 'undefined') {
            const ch = new MessageChannel();
            ch.port1.onmessage = pump;
            post = () => ch.port2.postMessage(0);
        } else post = () => setTimeout(pump, 0);
    }
    post();
}
function pump(): void {
    scheduled = false;
    const t0 = now();
    const deadline = t0 + SLICE_MS;
    while (queue.length && now() < deadline) {
        const p = queue[0];
        if (p.job.step(deadline, now)) {
            queue.shift();
            stat.made++;
            p.resolve(p.job.result());
        }
    }
    const dt = now() - t0;
    stat.busyMs += dt;
    stat.slices++;
    if (dt > stat.maxSliceMs) stat.maxSliceMs = dt;
    if (queue.length) schedule();
}

/** Vẽ vân (tạo dần qua nhiều lát), có cache. */
export function load(name: MaterialName, opts: TexOptions = {}): Promise<TexData> {
    const key = cacheKey(name, opts);
    let p = cache.get(key);
    if (!p) {
        p = new Promise<TexData>((resolve) => {
            queue.push({ job: createJob(name, opts), resolve });
            schedule();
        });
        cache.set(key, p);
    }
    return p;
}

/** Số đo cho công cụ đo (tools/perf/own-3d-measure.cjs). */
export function stats(): typeof stat & { queued: number; cached: number } {
    return { ...stat, queued: queue.length, cached: cache.size };
}

/* ─────────────── Cỡ theo máy ─────────────── */

/** 0 = điện thoại hay máy yếu, 1 = máy vừa, 2 = máy mạnh. */
export function tier(): 0 | 1 | 2 {
    if (typeof navigator === 'undefined') return 1;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const mem = nav.deviceMemory || 4;
    const cores = nav.hardwareConcurrency || 4;
    const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    if (mem <= 2 || cores <= 2) return 0;
    if (coarse) return mem >= 6 && cores >= 8 ? 1 : 0;
    return mem >= 8 && cores >= 8 ? 2 : 1;
}

/** Cỡ vân: 256 · 512 · 1024 theo máy, không quá `max`. */
export function pickSize(max = 1024): number {
    const s = [256, 512, 1024][tier()];
    stat.size = Math.min(max, s);
    return stat.size;
}

/* ─────────────── Bật / tắt ─────────────── */

export function enabled(): boolean {
    try {
        const q = typeof location !== 'undefined' ? location.search : '';
        if (/[?&]tex=(off|0)\b/.test(q)) return false;
        if (/[?&]tex=on\b/.test(q)) return true;
        return localStorage.getItem(STORE) !== 'off';
    } catch {
        return true;
    }
}

interface Applied {
    mat: ThreeMaterial;
    map: unknown;
    normalMap: unknown;
    color: number | null;
}
const applied: Applied[] = [];

/** Bật hoặc tắt vân, nhớ lựa chọn. Tắt thì trả mọi chất liệu đã phủ vân về như cũ. */
export function setEnabled(on: boolean): void {
    try {
        localStorage.setItem(STORE, on ? 'on' : 'off');
    } catch {
        /* chỉ không nhớ */
    }
    if (!on) strip();
    else stripped = false;
}

const undos: (() => void)[] = [];
/**
 * Đăng ký cách gỡ một vân tự nối (shader riêng, như địa hình Pocket World): strip() gọi nó một lần.
 * Đã gỡ rồi thì gọi ngay.
 */
export function onStrip(undo: () => void): void {
    if (stripped) undo();
    else undos.push(undo);
}

/** Gỡ vân khỏi mọi chất liệu đã phủ (FPS thấp hoặc người chơi tắt). */
export function strip(): void {
    for (const u of undos.splice(0)) u();
    for (const a of applied.splice(0)) {
        a.mat.map = a.map;
        a.mat.normalMap = a.normalMap;
        if (a.color !== null && a.mat.color) a.mat.color.setHex(a.color);
        a.mat.needsUpdate = true;
    }
    stripped = true;
}
let stripped = false;

/**
 * Canh FPS: gọi frame() mỗi khung đang vẽ. Sau 90 khung liền mạch, nếu khung giữa (trung vị)
 * chậm hơn 45 ms (dưới khoảng 22 FPS) thì gỡ vân và gọi onLow một lần.
 */
export function fpsGuard(onLow?: () => void): { frame(t?: number): void; readonly low: boolean } {
    let last = 0, low = false;
    const gaps: number[] = [];
    return {
        frame(t = now()) {
            if (low) return;
            const gap = t - last;
            last = t;
            if (gap <= 0 || gap > 250) return; // tab ẩn, cảnh đứng yên: bỏ qua
            gaps.push(gap);
            if (gaps.length < 90) return;
            const sorted = gaps.slice().sort((a, b) => a - b);
            const median = sorted[sorted.length >> 1];
            gaps.length = 0;
            if (median > 45 && (applied.length || undos.length)) {
                low = true;
                strip();
                if (onLow) onLow();
            }
        },
        get low() {
            return low;
        },
    };
}

/* ─────────────── three.js ─────────────── */

/** Phần three.js dùng ở đây (r128 và bản mới đều có). */
interface ThreeTexture {
    wrapS: number;
    wrapT: number;
    anisotropy: number;
    needsUpdate: boolean;
    repeat: { set(x: number, y: number): void };
    clone(): ThreeTexture;
    encoding?: number;
    colorSpace?: string;
}
interface ThreeMaterial {
    map: unknown;
    normalMap: unknown;
    normalScale?: { set(x: number, y: number): void };
    color?: { getHex(): number; setHex(h: number): void };
    needsUpdate: boolean;
}
export interface ThreeLike {
    CanvasTexture: new (c: HTMLCanvasElement) => ThreeTexture;
    RepeatWrapping: number;
    sRGBEncoding?: number;
    SRGBColorSpace?: string;
}

function toCanvas(rgba: Uint8ClampedArray, size: number): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(size, size);
    img.data.set(rgba);
    ctx.putImageData(img, 0, 0);
    return c;
}

const canvasCache = new Map<string, Promise<HTMLCanvasElement>>();

/**
 * Vân màu thành một canvas thuần (lặp liền mép), cho game 2D: `ctx.createPattern(c, 'repeat')`.
 * Không cần three.js. Resolve null khi vân đang tắt (?tex=off, localStorage hoặc FPS thấp): game giữ màu phẳng.
 */
export function canvas(name: MaterialName, opts: TexOptions = {}): Promise<HTMLCanvasElement | null> {
    if (!enabled() || stripped) return Promise.resolve(null);
    const key = cacheKey(name, opts);
    let p = canvasCache.get(key);
    if (!p) {
        p = load(name, opts).then((d) => toCanvas(d.color, d.size));
        canvasCache.set(key, p);
    }
    return p.then((c) => (enabled() && !stripped ? c : null));
}

const texCache = new Map<string, Promise<{ map: ThreeTexture; normalMap: ThreeTexture }>>();

/** Vân thành CanvasTexture của three.js (map sRGB, normalMap tuyến tính), lặp liền. */
export function three(T: ThreeLike, name: MaterialName, opts: TexOptions = {}): Promise<{ map: ThreeTexture; normalMap: ThreeTexture }> {
    const key = cacheKey(name, opts);
    let p = texCache.get(key);
    if (!p) {
        p = load(name, opts).then((d) => {
            const map = new T.CanvasTexture(toCanvas(d.color, d.size));
            const normalMap = new T.CanvasTexture(toCanvas(d.normal, d.size));
            if ('colorSpace' in map && T.SRGBColorSpace) map.colorSpace = T.SRGBColorSpace;
            else if (T.sRGBEncoding !== undefined) map.encoding = T.sRGBEncoding;
            for (const t of [map, normalMap]) {
                t.wrapS = t.wrapT = T.RepeatWrapping;
                t.anisotropy = 4;
            }
            return { map, normalMap };
        });
        texCache.set(key, p);
    }
    return p;
}

export interface ApplyOptions extends TexOptions {
    /** Số lần lặp vân trên mặt (u, v). */
    repeat?: [number, number];
    /** Độ nổi normal map trên chất liệu. Mặc định 1. */
    normalScale?: number;
    /** Đổi màu chất liệu khi phủ vân (vân đã mang màu thì đặt 0xffffff). Bỏ trống: giữ màu. */
    color?: number;
    /** Chỉ phủ normal map, giữ màu phẳng. */
    normalOnly?: boolean;
    anisotropy?: number;
}

/**
 * Phủ vân lên một chất liệu khi vân vẽ xong (trong lúc chờ, chất liệu giữ màu phẳng như cũ).
 * Trả về promise; resolve false nếu vân đang tắt.
 */
export function apply(T: ThreeLike, mat: ThreeMaterial, name: MaterialName, opts: ApplyOptions = {}): Promise<boolean> {
    if (!enabled() || stripped) return Promise.resolve(false);
    return three(T, name, opts).then(({ map, normalMap }) => {
        if (!enabled() || stripped) return false;
        const rep = opts.repeat;
        const fit = (t: ThreeTexture) => {
            const c = rep ? t.clone() : t;
            if (rep) {
                c.repeat.set(rep[0], rep[1]);
                c.needsUpdate = true;
            }
            if (opts.anisotropy) c.anisotropy = opts.anisotropy;
            return c;
        };
        applied.push({ mat, map: mat.map, normalMap: mat.normalMap, color: mat.color && opts.color !== undefined ? mat.color.getHex() : null });
        if (!opts.normalOnly) mat.map = fit(map);
        mat.normalMap = fit(normalMap);
        const s = opts.normalScale ?? 1;
        if (mat.normalScale) mat.normalScale.set(s, s);
        if (opts.color !== undefined && mat.color) mat.color.setHex(opts.color);
        mat.needsUpdate = true;
        return true;
    });
}
