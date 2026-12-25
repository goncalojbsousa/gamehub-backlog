/*
 * Vân bề mặt viết bằng code · Game9K (docs/nghiep-vu/66-van-be-mat-bang-code.md).
 *
 * Lõi thuần (không DOM, không three.js): mỗi chất liệu là một hàm điểm ảnh (u, v) → màu và độ cao,
 * vẽ thành mảng RGBA lặp liền mép (tile), kèm normal map tính từ độ cao. Cùng tên, cùng hạt giống,
 * cùng cỡ → cùng từng byte. Một lõi cho cả hai nơi: `src/` import trực tiếp, `public/g/procedural-textures.js`
 * là bản build từ chính các tệp này (tools/textures/build-procedural-textures.mjs).
 *
 * Giấy phép: Game9K tự viết toàn bộ, không chép mã nguồn nào. Các thuật toán nhiễu theo mô tả
 * công khai: value noise; gradient noise (Ken Perlin, 1985/2002); cellular noise (Steven Worley, 1996);
 * fBm (cộng nhiều tầng tần số). Lưới nhiễu cuộn theo chu kỳ nguyên để vân lặp không lộ mép.
 */

export type MaterialName =
    | 'wood'
    | 'marble'
    | 'stone'
    | 'asphalt'
    | 'leaf'
    | 'water'
    | 'grass'
    | 'turf'
    | 'snow'
    | 'fabric'
    | 'metal'
    | 'scales';

export interface TexOptions {
    /** Cạnh ảnh (điểm ảnh), lũy thừa của 2, 64…1024. Mặc định 256. */
    size?: number;
    /** Hạt giống: cùng hạt giống cho cùng vân. */
    seed?: number;
    /** Đổi bảng màu (mã #rrggbb, cùng thứ tự với PALETTES). */
    colors?: string[];
    /** Độ đậm của normal map (0 = phẳng). Mặc định theo chất liệu. */
    normal?: number;
}

export interface TexData {
    name: MaterialName;
    size: number;
    seed: number;
    /** RGBA sRGB, size × size. */
    color: Uint8ClampedArray;
    /** Độ cao 0…1, size × size. */
    height: Float32Array;
    /** Normal map RGBA (không gian tiếp tuyến, kiểu OpenGL như three.js dùng). */
    normal: Uint8ClampedArray;
}

type Rgb = [number, number, number];
type Pixel = (u: number, v: number, out: Float64Array) => void;
interface Ctx {
    seed: number;
    size: number;
    c: Rgb[];
}

/* ─────────────────────────── Nhiễu ─────────────────────────── */

/** Băm số nguyên → 0…1 (số học 32 bit, giống nhau trên mọi trình duyệt). */
export function hash(x: number, y: number, s: number): number {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

const wrap = (a: number, p: number) => ((a % p) + p) % p;
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const smooth = (a: number, b: number, t: number) => {
    const x = clamp01((t - a) / (b - a));
    return x * x * (3 - 2 * x);
};
const frac = (t: number) => t - Math.floor(t);

/** Value noise 0…1, lặp sau px ô theo x và py ô theo y. */
export function valueNoise(x: number, y: number, px: number, py: number, s: number): number {
    const xi = Math.floor(x), yi = Math.floor(y);
    const u = fade(x - xi), v = fade(y - yi);
    const x0 = wrap(xi, px), x1 = wrap(xi + 1, px), y0 = wrap(yi, py), y1 = wrap(yi + 1, py);
    const a = hash(x0, y0, s), b = hash(x1, y0, s), c = hash(x0, y1, s), d = hash(x1, y1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// 8 hướng gradient đều nhau.
const GX = [1, -1, 0, 0, 0.7071, -0.7071, 0.7071, -0.7071];
const GY = [0, 0, 1, -1, 0.7071, 0.7071, -0.7071, -0.7071];
function dotGrad(ix: number, iy: number, s: number, dx: number, dy: number): number {
    const g = (hash(ix, iy, s) * 8) | 0;
    return GX[g] * dx + GY[g] * dy;
}

/** Gradient noise khoảng −1…1, lặp sau px × py ô. */
export function gradientNoise(x: number, y: number, px: number, py: number, s: number): number {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const x0 = wrap(xi, px), x1 = wrap(xi + 1, px), y0 = wrap(yi, py), y1 = wrap(yi + 1, py);
    const a = dotGrad(x0, y0, s, fx, fy), b = dotGrad(x1, y0, s, fx - 1, fy);
    const c = dotGrad(x0, y1, s, fx, fy - 1), d = dotGrad(x1, y1, s, fx - 1, fy - 1);
    const u = fade(fx), v = fade(fy);
    const r = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    return r * 1.41421356;
}

/** fBm 0…1 từ gradient noise: mỗi tầng gấp đôi tần số (chu kỳ vẫn nguyên nên vẫn lặp liền). */
export function fbm(x: number, y: number, px: number, py: number, s: number, octaves = 4, gain = 0.5): number {
    let sum = 0, amp = 0.5, norm = 0, f = 1;
    for (let o = 0; o < octaves; o++) {
        sum += amp * gradientNoise(x * f, y * f, px * f, py * f, s + o * 101);
        norm += amp;
        amp *= gain;
        f *= 2;
    }
    return clamp01(0.5 + 0.5 * (sum / norm));
}

/** Nhiễu "rối" 0…1: cộng |gradient noise| (vân đá cẩm thạch, mây). */
export function turbulence(x: number, y: number, px: number, py: number, s: number, octaves = 4): number {
    let sum = 0, amp = 0.5, norm = 0, f = 1;
    for (let o = 0; o < octaves; o++) {
        sum += amp * Math.abs(gradientNoise(x * f, y * f, px * f, py * f, s + o * 131));
        norm += amp;
        amp *= 0.5;
        f *= 2;
    }
    return clamp01(sum / norm);
}

export interface Cell {
    f1: number;
    f2: number;
    id: number;
}
/** Worley noise: khoảng cách tới điểm hạt gần nhất (f1), gần nhì (f2), và số của ô gần nhất. */
export function worley(x: number, y: number, px: number, py: number, s: number, out: Cell): Cell {
    const xi = Math.floor(x), yi = Math.floor(y);
    let f1 = 9, f2 = 9, id = 0;
    for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
            const cx = wrap(xi + i, px), cy = wrap(yi + j, py);
            const fx = xi + i + 0.1 + 0.8 * hash(cx, cy, s);
            const fy = yi + j + 0.1 + 0.8 * hash(cx, cy, s + 7);
            const d = Math.hypot(fx - x, fy - y);
            if (d < f1) {
                f2 = f1;
                f1 = d;
                id = hash(cx, cy, s + 13);
            } else if (d < f2) f2 = d;
        }
    }
    out.f1 = f1;
    out.f2 = f2;
    out.id = id;
    return out;
}

/* ─────────────────────────── Chất liệu ─────────────────────────── */

/** Bảng màu mặc định; `colors` trong TexOptions thay theo cùng thứ tự. */
export const PALETTES: Record<MaterialName, string[]> = {
    wood: ['#c99062', '#8a5532', '#5c3219'],
    marble: ['#f3efe9', '#8f8794', '#c8c0bb'],
    stone: ['#9a958c', '#7b766f', '#aea697', '#4c4743'],
    asphalt: ['#3d424b', '#2b2f36', '#767a82'],
    leaf: ['#3f8a37', '#6cba4c', '#c2e48a'],
    water: ['#1d679e', '#3eaee8', '#d4f1ff'],
    grass: ['#2f6b1f', '#4f9230', '#86c64a', '#c3e47a'],
    turf: ['#3f7a2a', '#5c9a38', '#8cc45a', '#c8e88a'],
    snow: ['#ffffff', '#e3ebf6', '#c3d1e6'],
    fabric: ['#d2c3ae', '#b09d84'],
    metal: ['#b6bac1', '#878c94', '#e6e9ed'],
    scales: ['#4fae9a', '#1d5b55', '#b5ead2'],
};

/** Độ đậm normal map mặc định. */
const NORMAL: Record<MaterialName, number> = {
    wood: 1.2,
    marble: 1.5,
    stone: 3,
    asphalt: 2,
    leaf: 1.6,
    water: 6,
    grass: 2,
    turf: 1.8,
    snow: 1.4,
    fabric: 2.4,
    metal: 0.8,
    scales: 3,
};

export const MATERIALS = Object.keys(PALETTES) as MaterialName[];

function rgb(h: string): Rgb {
    const n = parseInt(h.replace('#', ''), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function mixTo(out: Float64Array, a: Rgb, b: Rgb, t: number): void {
    out[0] = a[0] + (b[0] - a[0]) * t;
    out[1] = a[1] + (b[1] - a[1]) * t;
    out[2] = a[2] + (b[2] - a[2]) * t;
}
function blend(out: Float64Array, b: Rgb, t: number): void {
    out[0] += (b[0] - out[0]) * t;
    out[1] += (b[1] - out[1]) * t;
    out[2] += (b[2] - out[2]) * t;
}
function mul(out: Float64Array, k: number): void {
    out[0] *= k;
    out[1] *= k;
    out[2] *= k;
}

const TAU = Math.PI * 2;

const FACTORIES: Record<MaterialName, (x: Ctx) => Pixel> = {
    /** Gỗ: vòng năm bị nắn cong bởi fBm, thớ dọc mảnh, lỗ mạch sẫm. */
    wood({ seed, c }) {
        return (u, v, o) => {
            const w = fbm(u * 4, v, 4, 1, seed, 4);
            const f = u * 9 + (w - 0.5) * 2.2 + 0.25 * Math.sin(v * TAU + w * 3);
            const ring = frac(f);
            const band = smooth(0, 0.7, ring) * (1 - smooth(0.8, 1, ring));
            const fiber = valueNoise(u * 180, v * 5, 180, 5, seed + 7);
            const pore = valueNoise(u * 90, v * 24, 90, 24, seed + 11);
            mixTo(o, c[1], c[0], clamp01(0.6 * band + 0.25 * fiber + 0.15 * w));
            if (pore > 0.86) blend(o, c[2], (pore - 0.86) * 5);
            o[3] = 0.45 + 0.3 * band + 0.2 * fiber - (pore > 0.86 ? 0.15 : 0);
        };
    },
    /** Đá cẩm thạch: vân chéo uốn theo fBm, thêm vân mảnh (nhiễu rối) và mây mờ. */
    marble({ seed, c }) {
        return (u, v, o) => {
            const t = fbm(u * 2, v * 2, 2, 2, seed, 5, 0.55);
            const s1 = 1 - Math.abs(Math.sin(Math.PI * ((u + v) * 2 + (t - 0.5) * 4.5)));
            const vein = Math.pow(s1, 4) * 0.55 + Math.pow(s1, 18) * 0.45;
            const t2 = turbulence(u * 3, v * 3, 3, 3, seed + 3, 4);
            const fine = Math.pow(1 - Math.abs(Math.sin(Math.PI * ((2 * u - v) * 3 + t2 * 5))), 30);
            const cloud = fbm(u * 2, v * 2, 2, 2, seed + 5, 4);
            mixTo(o, c[0], c[2], smooth(0.35, 0.75, cloud) * 0.45);
            blend(o, c[1], vein * 0.8);
            blend(o, c[1], fine * 0.35);
            o[3] = 0.6 - vein * 0.25 - fine * 0.1 + cloud * 0.15;
        };
    },
    /** Đá cuội: ô Worley là viên đá, khe giữa là vữa, mặt đá vồng và lấm tấm. */
    stone({ seed, c }) {
        const cell: Cell = { f1: 0, f2: 0, id: 0 };
        return (u, v, o) => {
            worley(u * 6, v * 6, 6, 6, seed, cell);
            const edge = cell.f2 - cell.f1;
            const rock = smooth(0.03, 0.17, edge);
            const grain = fbm(u * 10, v * 10, 10, 10, seed + 3, 4);
            const pick = cell.id;
            mixTo(o, c[0], pick < 0.33 ? c[1] : pick < 0.66 ? c[2] : c[0], 0.75);
            mul(o, 0.8 + 0.35 * grain);
            blend(o, c[3], 1 - rock);
            const dome = 1 - Math.min(1, cell.f1 * 1.1);
            o[3] = rock * (0.45 + 0.45 * dome) * (0.85 + 0.15 * grain);
        };
    },
    /** Nhựa đường: hạt đá lấm tấm trên nền đen xám, vệt mòn và đường nứt mảnh. */
    asphalt({ seed, c }) {
        const cell: Cell = { f1: 0, f2: 0, id: 0 };
        return (u, v, o) => {
            const wear = fbm(u * 3, v * 3, 3, 3, seed, 4);
            const grit = valueNoise(u * 140, v * 140, 140, 140, seed + 5);
            const grit2 = valueNoise(u * 64, v * 64, 64, 64, seed + 9);
            mixTo(o, c[1], c[0], wear);
            if (grit > 0.78) blend(o, c[2], (grit - 0.78) * 3.2);
            mul(o, 0.9 + 0.2 * grit2);
            worley(u * 3, v * 3, 3, 3, seed + 17, cell);
            const crack = 1 - smooth(0, 0.025, cell.f2 - cell.f1);
            const crackOn = crack * smooth(0.55, 0.7, fbm(u * 2, v * 2, 2, 2, seed + 21, 2));
            mul(o, 1 - 0.45 * crackOn);
            o[3] = 0.5 + 0.3 * grit * grit2 + 0.1 * wear - 0.35 * crackOn;
        };
    },
    /** Lá: gân giữa, gân bên chéo đều hai phía, mạng gân nhỏ (Worley) và sắc xanh loang. */
    leaf({ seed, c }) {
        const cell: Cell = { f1: 0, f2: 0, id: 0 };
        return (u, v, o) => {
            const d = Math.abs(u - 0.5);
            const mid = 1 - smooth(0.004, 0.016, d);
            const q = frac(v * 5 + d * 2.4);
            const lat = (1 - smooth(0.008, 0.035, Math.min(q, 1 - q))) * (1 - smooth(0.42, 0.5, d) * 0.6);
            worley(u * 22, v * 22, 22, 22, seed, cell);
            const areole = 1 - smooth(0, 0.08, cell.f2 - cell.f1);
            const tone = fbm(u * 3, v * 3, 3, 3, seed + 4, 4);
            mixTo(o, c[0], c[1], tone * 0.8);
            mul(o, 1 - 0.12 * areole);
            blend(o, c[2], Math.max(mid, lat * 0.75) * 0.8);
            o[3] = 0.5 + 0.3 * mid + 0.16 * lat - 0.08 * areole + 0.06 * tone;
        };
    },
    /** Nước: nhiều sóng hình sin hướng nguyên (lặp liền) cộng fBm; ngọn sóng sáng hơn. */
    water({ seed, c }) {
        const waves: number[][] = [];
        const K = [[1, 2], [3, -1], [-2, 3], [4, 1], [-3, -4], [6, 5], [-7, 2]];
        K.forEach((k, i) => waves.push([k[0], k[1], hash(i, 1, seed) * TAU, 1 / (1 + i * 0.6)]));
        let norm = 0;
        for (const w of waves) norm += w[3];
        return (u, v, o) => {
            let h = 0;
            for (const w of waves) h += w[3] * Math.sin(TAU * (w[0] * u + w[1] * v) + w[2]);
            h = 0.5 + 0.35 * (h / norm) + 0.3 * (fbm(u * 6, v * 6, 6, 6, seed + 3, 3) - 0.5);
            h = clamp01(h);
            mixTo(o, c[0], c[1], h);
            blend(o, c[2], smooth(0.68, 0.95, h) * 0.45);
            o[3] = h;
        };
    },
    /** Cỏ: lá cỏ mảnh dựng dọc, đám đậm nhạt, ngọn sáng. */
    grass({ seed, c }) {
        return (u, v, o) => {
            const clump = fbm(u * 4, v * 4, 4, 4, seed, 3);
            const b1 = valueNoise(u * 128, v * 10, 128, 10, seed + 5);
            const b2 = valueNoise(u * 72 + 0.5, v * 7, 72, 7, seed + 9);
            const blade = Math.max(b1, b2 * 0.92);
            mixTo(o, c[0], c[1], clump);
            blend(o, c[2], blade * blade);
            if (blade > 0.82) blend(o, c[3], (blade - 0.82) * 3);
            o[3] = 0.25 + 0.55 * blade + 0.2 * clump;
        };
    },
    /** Thảm cỏ nhìn từ trên (mặt đất hành tinh, bãi cỏ): búi cỏ tròn nhỏ, đốm ngọn cỏ sáng, loang đậm nhạt. */
    turf({ seed, c }) {
        const cell: Cell = { f1: 0, f2: 0, id: 0 };
        return (u, v, o) => {
            const patch = fbm(u * 3, v * 3, 3, 3, seed, 4);
            worley(u * 16, v * 16, 16, 16, seed + 5, cell);
            const tuft = 1 - smooth(0.05, 0.55, cell.f1);
            const tip = valueNoise(u * 96, v * 96, 96, 96, seed + 9);
            mixTo(o, c[0], c[1], clamp01(0.2 + 0.6 * patch + 0.25 * (cell.id - 0.5)));
            blend(o, c[2], tuft * 0.5);
            if (tip > 0.8) blend(o, c[3], (tip - 0.8) * 3);
            o[3] = 0.3 + 0.45 * tuft + 0.15 * tip + 0.1 * patch;
        };
    },
    /** Tuyết: gợn mềm nhiều tầng, bóng xanh nhạt trong chỗ trũng, hạt lấp lánh rải rác. */
    snow({ seed, size, c }) {
        return (u, v, o) => {
            const soft = fbm(u * 4, v * 4, 4, 4, seed, 5);
            const fine = valueNoise(u * 64, v * 64, 64, 64, seed + 3);
            const h = soft * 0.8 + fine * 0.2;
            mixTo(o, c[2], c[1], smooth(0.2, 0.55, h));
            blend(o, c[0], smooth(0.45, 0.8, h));
            const sp = hash(Math.floor(u * size), Math.floor(v * size), seed + 99);
            if (sp > 0.996) mixTo(o, c[0], c[0], 0);
            o[3] = h;
        };
    },
    /** Vải dệt trơn: sợi dọc và sợi ngang luân phiên nổi chìm, lông tơ mịn. */
    fabric({ seed, c }) {
        const N = 48;
        return (u, v, o) => {
            const x = u * N, y = v * N;
            const cx = Math.floor(x), cy = Math.floor(y);
            const fx = x - cx, fy = y - cy;
            const over = ((cx + cy) & 1) === 0;
            const across = over ? fx : fy;
            const along = over ? fy : fx;
            const prof = Math.sin(Math.PI * across) * (0.75 + 0.25 * Math.sin(Math.PI * along));
            const fuzz = valueNoise(u * 256, v * 256, 256, 256, seed);
            const slub = valueNoise(over ? cx : u * 12, over ? v * 12 : cy, over ? N : 12, over ? 12 : N, seed + 3);
            mixTo(o, c[1], c[0], clamp01(0.35 + 0.5 * prof + 0.15 * slub));
            mul(o, 0.94 + 0.1 * fuzz);
            o[3] = 0.2 + 0.6 * prof + 0.1 * fuzz + 0.1 * slub;
        };
    },
    /** Kim loại xước: vệt chải ngang, vết xước mảnh ngẫu nhiên (lặp liền mép). */
    metal({ seed, c }) {
        const lines: number[][] = [];
        for (let i = 0; i < 28; i++) {
            const a = (hash(i, 3, seed) - 0.5) * 1.2;
            lines.push([hash(i, 1, seed), hash(i, 2, seed), Math.cos(a), Math.sin(a), 0.05 + 0.2 * hash(i, 4, seed)]);
        }
        return (u, v, o) => {
            const brush = valueNoise(u * 3, v * 300, 3, 300, seed) * 0.6 + valueNoise(u * 7, v * 140, 7, 140, seed + 5) * 0.4;
            const blot = fbm(u * 2, v * 2, 2, 2, seed + 9, 3);
            let sc = 0;
            for (const l of lines) {
                let dx = u - l[0], dy = v - l[1];
                dx -= Math.round(dx);
                dy -= Math.round(dy);
                const t = dx * l[2] + dy * l[3];
                if (t < -l[4] || t > l[4]) continue;
                const n = Math.abs(-dx * l[3] + dy * l[2]);
                if (n < 0.0025) sc = Math.max(sc, 1 - n / 0.0025);
            }
            mixTo(o, c[1], c[0], clamp01(0.3 + 0.55 * brush + 0.15 * blot));
            blend(o, c[2], sc * 0.7);
            o[3] = 0.5 + 0.12 * brush - 0.35 * sc;
        };
    },
    /** Vảy: hàng vảy tròn so le, hàng dưới chồng lên hàng trên; giữa vảy sáng, mép sẫm. */
    scales({ seed, c }) {
        const N = 8, R = 0.74;
        return (u, v, o) => {
            const y = v * N;
            const row = Math.floor(y);
            let best = 9, bid = 0;
            for (let r = row + 1; r >= row; r--) {
                const off = (wrap(r, N) & 1) * 0.5;
                const x = u * N + off;
                const fx = Math.floor(x);
                for (let i = -1; i <= 1; i++) {
                    const cx = fx + i + 0.5;
                    const d = Math.hypot(x - cx, (y - r) * 1.15);
                    if (d < R && d < best) {
                        best = d;
                        bid = hash(wrap(fx + i, N), wrap(r, N), seed);
                    }
                }
                if (best < R) break;
            }
            const t = Math.min(1, best / R);
            mixTo(o, c[0], c[2], (1 - t) * 0.45 * (0.6 + 0.4 * bid));
            blend(o, c[1], smooth(0.6, 1, t) * 0.85);
            mul(o, 0.9 + 0.2 * bid);
            o[3] = best < R ? 0.25 + 0.75 * (1 - t * t) : 0;
        };
    },
};

/* ─────────────────────────── Tạo dần ─────────────────────────── */

export interface Job {
    readonly name: MaterialName;
    readonly size: number;
    /** Vẽ tiếp tới khi hết hạn `deadline` (ms, cùng đồng hồ với `now`). Trả true khi xong. */
    step(deadline: number, now: () => number): boolean;
    result(): TexData;
}

const pow2 = (n: number) => {
    let s = 64;
    while (s < n && s < 1024) s *= 2;
    return s;
};

/** Tạo việc vẽ một chất liệu; gọi step() nhiều lần (mỗi lần một ít hàng) để không giữ luồng chính lâu. */
export function createJob(name: MaterialName, opts: TexOptions = {}): Job {
    const factory = FACTORIES[name];
    if (!factory) throw new Error('unknown material ' + name);
    const size = pow2(opts.size || 256);
    const seed = (opts.seed ?? 1) | 0;
    const pal = PALETTES[name].map((h, i) => rgb((opts.colors && opts.colors[i]) || h));
    const strength = opts.normal ?? NORMAL[name];
    const px = factory({ seed, size, c: pal });
    const color = new Uint8ClampedArray(size * size * 4);
    const height = new Float32Array(size * size);
    const normal = new Uint8ClampedArray(size * size * 4);
    const out = new Float64Array(4);
    let row = 0, nrow = 0;
    // Độ dốc tính theo đơn vị vân (không theo điểm ảnh) để ảnh 256 và 1024 trông như nhau.
    const k = strength * (size / 256);
    return {
        name,
        size,
        step(deadline, now) {
            while (row < size) {
                const v = (row + 0.5) / size;
                for (let x = 0; x < size; x++) {
                    px((x + 0.5) / size, v, out);
                    const i = row * size + x, j = i * 4;
                    color[j] = Math.round(clamp01(out[0]) * 255);
                    color[j + 1] = Math.round(clamp01(out[1]) * 255);
                    color[j + 2] = Math.round(clamp01(out[2]) * 255);
                    color[j + 3] = 255;
                    height[i] = clamp01(out[3]);
                }
                row++;
                if ((row & 3) === 0 && now() >= deadline) return false;
            }
            while (nrow < size) {
                const y = nrow, ym = ((y - 1 + size) % size) * size, yp = ((y + 1) % size) * size, yr = y * size;
                for (let x = 0; x < size; x++) {
                    const xm = (x - 1 + size) % size, xp = (x + 1) % size;
                    const dx = (height[yr + xp] - height[yr + xm]) * 0.5 * k;
                    const dy = (height[yp + x] - height[ym + x]) * 0.5 * k;
                    // Hàng ảnh đi xuống còn v của three.js đi lên: dh/dv = −dy.
                    const nx = -dx, ny = dy, inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
                    const j = (yr + x) * 4;
                    normal[j] = Math.round((nx * inv * 0.5 + 0.5) * 255);
                    normal[j + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
                    normal[j + 2] = Math.round((inv * 0.5 + 0.5) * 255);
                    normal[j + 3] = 255;
                }
                nrow++;
                if ((nrow & 15) === 0 && now() >= deadline) return false;
            }
            return true;
        },
        result() {
            return { name, size, seed, color, height, normal };
        },
    };
}

/** Vẽ một lần cho xong (test, công cụ). Trong trình duyệt dùng load() của browser.ts. */
export function generateSync(name: MaterialName, opts: TexOptions = {}): TexData {
    const job = createJob(name, opts);
    job.step(Infinity, () => 0);
    return job.result();
}

/** Khoá cache: cùng khoá → cùng ảnh. */
export function cacheKey(name: MaterialName, opts: TexOptions = {}): string {
    return [name, pow2(opts.size || 256), (opts.seed ?? 1) | 0, (opts.colors || []).join(','), opts.normal ?? ''].join('|');
}
