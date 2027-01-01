/**
 * Tô màu vật phẩm của Chip (docs/nghiep-vu/139-to-mau-vat-pham-chip.md): the palette, the zones of
 * every item and the player's colours.
 *
 * Pure data and pure functions: the Garage, the station, Chip's home and the server use the same ones.
 * Nothing of it enters a game (doc 44 §2). Every colour is there for everyone from the first day: no unlock, no random, nothing
 * to pay. Colours are only for looks.
 *
 * A player's colours are kept as colour ids, never as free text, and every read passes `cleanPaint`.
 * The pictures (public/brand/chip-items/*.svg) carry a class per zone; `paintSvg` adds one <style>.
 */
import { ITEM_BY_ID } from './catalog';

// ── The palette ─────────────────────────────────────────────────────────────────────────

/** Four neutrals, then around the wheel. All sit apart from the outline (#1E1B4B) and take white or outline-coloured lettering at 4.5:1. */
export const PALETTE = {
    white: '#FFFFFF',
    cream: '#FFF7ED',
    silver: '#CBD5E1',
    graphite: '#52607A',
    red: '#DC2626',
    orange: '#F97316',
    gold: '#FBBF24',
    pink: '#F9A8D4',
    mint: '#6EE7B7',
    green: '#22A35A',
    teal: '#0F766E',
    sky: '#7DD3FC',
    blue: '#2563EB',
    night: '#3B369A',
    violet: '#7C3AED',
    brown: '#92400E',
} as const;
export type ColorId = keyof typeof PALETTE;
export const COLOR_IDS = Object.keys(PALETTE) as ColorId[];
const isColor = (v: unknown): v is ColorId => typeof v === 'string' && Object.hasOwn(PALETTE, v);

/** The outline of every drawing, and the dark lettering. */
const OUTLINE = '#1E1B4B';

function luminance(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast of two colours, 1..21. */
export function contrast(a: string, b: string): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
/** Lettering (or a tick) on a colour: white or the outline colour, whichever reads better. */
export const inkOn = (hex: string): string => (contrast(hex, '#FFFFFF') >= contrast(hex, OUTLINE) ? '#FFFFFF' : OUTLINE);

// ── The zones ───────────────────────────────────────────────────────────────────────────

/** Zone → its colour as first drawn, in the order the painter shows them. 2 to 4 per item. */
type Zones = Readonly<Record<string, string>>;

const ORANGE = '#F97316', CREAM = '#FFF7ED', GOLD = '#FBBF24', BLUE = '#2563EB', BROWN = '#7C2D12', NIGHT = OUTLINE;

/**
 * Every item that can be painted. Chip's blue scarf cannot: it is Chip's mark, always blue (owner,
 * 25/12/2026); colours someone saved for it earlier are dropped by `cleanPaint`. The four paints are paint themselves; the four hull steps ARE
 * 9KShip and follow it (`paintKey`). tests/player/chip-paint.test.ts checks each zone and colour
 * against the classes in the pictures.
 */
export const PAINT_ZONES: Readonly<Record<string, Zones>> = {
    '9kship': { body: CREAM, accent: ORANGE, stripe: BLUE, window: BLUE },
    '9kcar': { body: CREAM, accent: ORANGE, window: BLUE, wheels: '#F7F5F2' },
    plow: { body: CREAM, blade: ORANGE, window: BLUE, wheels: '#F7F5F2' },

    'part-legs': { legs: BLUE, spring: GOLD },
    'part-chute': { body: CREAM, stripes: '#FB7185' },
    'part-heat-shield': { shield: CREAM, lines: BROWN },
    'part-sunshade': { shield: CREAM, edge: GOLD, arm: BLUE },
    'part-solar': { cells: BLUE, lines: '#DBEAFE', arm: BLUE },
    'part-dish': { body: CREAM, tip: GOLD, arm: BLUE },
    'part-lamp': { lamp: GOLD, glow: GOLD },
    'part-foil': { body: GOLD, lines: BROWN },
    'part-filter': { glass: GOLD, edge: BROWN },

    'hat-builder': { cap: GOLD, brim: GOLD, star: ORANGE },
    goggles: { frame: BROWN, strap: BROWN, glass: '#DBEAFE' },
    backpack: { body: BLUE, pocket: '#1D4ED8', buckle: GOLD, star: GOLD },
    beanie: { cap: '#0D9488', brim: CREAM, pompom: CREAM },
    helmet: { edge: '#93C5FD', collar: '#94A3B8', star: GOLD },
    headband: { band: '#DC2626', star: GOLD },
    'scarf-winter': { scarf: '#DC2626', stripes: '#fff', fringe: CREAM, star: GOLD },
    'scarf-voyage': { scarf: '#4338CA', tail: NIGHT, edge: GOLD, star: GOLD },
    sunglasses: { frame: GOLD, glass: NIGHT },
    parka: { coat: '#0D9488', collar: CREAM, star: GOLD },

    'decal-star': { star: GOLD, edge: NIGHT },
    'decal-ship': { background: '#4338CA', body: CREAM, accent: ORANGE, flame: GOLD },
    'decal-earth': { sea: '#3B82F6', land: '#22C55E' },
    'decal-boot': { sole: '#64748B', lines: NIGHT },
    'decal-rings': { planet: '#FCD34D', rings: GOLD },
    'decal-blossom': { petals: '#FDE047', heart: ORANGE },

    'shelf-globe': { sea: '#3B82F6', land: '#22C55E', arm: GOLD, base: BROWN },
    'shelf-logbook': { cover: '#4338CA', pages: CREAM, lines: GOLD, ribbon: ORANGE },
    'shelf-trophy': { cup: GOLD, base: BROWN, star: '#fff' },
    'shelf-moon-rock': { rock: '#A8A29E', base: BROWN, lines: GOLD },

    'bandana-helper': { scarf: '#0D9488', stripes: CREAM },
    'bag-ledger': { body: '#0D9488', pocket: '#0F766E', buckle: GOLD, pages: CREAM },
    'home-piggy-bank': { body: ORANGE, medal: GOLD },
    'home-exercise-mat': { band: '#0D9488', stripes: CREAM, accent: '#EA580C' },
    'group-flag': { arm: BROWN, tip: GOLD, flag: '#0D9488' },
    'pal-squirrel': { body: ORANGE, chest: CREAM },
    'pal-sparrow': { body: ORANGE, accent: '#EA580C', chest: CREAM, scarf: '#0D9488' },
    'pal-squirrel-s2': { body: ORANGE, chest: CREAM },
    'pal-squirrel-s3': { body: ORANGE, chest: CREAM, scarf: '#0D9488' },
    'pal-sparrow-s2': { body: ORANGE, accent: '#EA580C', chest: CREAM, scarf: '#0D9488' },
    'pal-sparrow-s3': { body: ORANGE, accent: '#EA580C', chest: CREAM, scarf: '#0D9488' },
};

/** The vehicles in the four paints of the catalogue: body, second colour, stripe and window ring (ROLES in tools/brand/9kship/ships.cjs). */
const PAINT_ROLES: Readonly<Record<string, readonly [string, string, string]>> = {
    'paint-sunset': [ORANGE, GOLD, BLUE],
    'paint-night': ['#312E81', GOLD, ORANGE],
    'paint-snow': ['#E0F2FE', '#0EA5E9', BLUE],
};

const HULL_STEPS: ReadonlySet<string> = new Set(['part-frame', 'part-hull', 'part-engines', 'part-nose']);
/** Whose colours a picture wears: the four hull steps are 9KShip itself. */
export const paintKey = (itemId: string): string => (HULL_STEPS.has(itemId) ? '9kship' : itemId);
export const canPaint = (itemId: string): boolean => Object.hasOwn(PAINT_ZONES, itemId);
export const zonesOf = (itemId: string): string[] => Object.keys(PAINT_ZONES[itemId] ?? {});

/** The word for a zone (`zones` in src/components/chip-paint/copy.ts). 9KCar's second colour is only its stripe: it has no nose or fins. */
export const zoneWord = (itemId: string, zone: string): string => (itemId === '9kcar' && zone === 'accent' ? 'stripes' : zone);

/** The colour a zone has when the player has not painted it: a vehicle follows the paint in use. */
export function originalColor(itemId: string, zone: string, paintId: string | null): string {
    const roles = ITEM_BY_ID.get(itemId)?.kind === 'vehicle' ? PAINT_ROLES[paintId ?? ''] : undefined;
    if (roles) {
        if (zone === 'body') return roles[0];
        if (zone === 'accent' || zone === 'blade') return roles[1];
        if (zone === 'stripe' || zone === 'window') return roles[2];
    }
    return PAINT_ZONES[itemId][zone];
}

// ── Depth and gloss ─────────────────────────────────────────────────────────────────────

/** −2 … 2, 0 is as drawn. Depth: the player's colours lighter or deeper, same hue. Gloss: the light strip on a vehicle, from matt to shiny. */
export const LEVELS = [-2, -1, 0, 1, 2] as const;
export type Level = (typeof LEVELS)[number];
export type Knob = 'depth' | 'gloss';
const isLevel = (v: unknown): v is Level => LEVELS.includes(v as Level);
/** Only the vehicles are drawn with a light strip. */
export const hasGloss = (itemId: string): boolean => ITEM_BY_ID.get(itemId)?.kind === 'vehicle';

const DEPTH_STEP = 0.075;
/** A palette colour some steps deeper: OKLCH lightness moves, hue stays, chroma gives way only to stay in sRGB. The drawing's own light and shadow lie on top, so a painted ship keeps its shape. */
export function shade(color: ColorId, depth: Level = 0): string {
    const hex = PALETTE[color];
    if (!depth) return hex;
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = Math.min(1, Math.max(0.3, 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s - depth * DEPTH_STEP));
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    for (let k = 1; ; k = Math.max(0, k - 0.05)) {
        const [x, y, z] = [L + 0.3963377774 * A * k + 0.2158037573 * B * k, L - 0.1055613458 * A * k - 0.0638541728 * B * k, L - 0.0894841775 * A * k - 1.291485548 * B * k].map((v) => v ** 3);
        const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z];
        if (k > 0 && rgb.some((v) => v < -0.001 || v > 1.001)) continue;
        return `#${rgb
            .map((v) => Math.min(1, Math.max(0, v)))
            .map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))
            .map((v) => Math.round(v * 255).toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()}`;
    }
}

// ── A player's colours ──────────────────────────────────────────────────────────────────

export interface ItemPaint {
    /** Zone → colour id, only the zones painted. */
    readonly zones: Readonly<Record<string, ColorId>>;
    /** Absent: as drawn. Depth needs a painted zone, gloss a vehicle. */
    readonly depth?: Level;
    readonly gloss?: Level;
}
/** Item id → its paint, only the items changed. */
export type PaintBook = Readonly<Record<string, ItemPaint>>;
export const NO_PAINT: PaintBook = Object.freeze({});

const field = (o: unknown, key: string): unknown => (o && typeof o === 'object' && Object.hasOwn(o, key) ? (o as Record<string, unknown>)[key] : undefined);

/** One item made safe; null when it is as drawn. */
function cleanItem(id: string, raw: unknown): ItemPaint | null {
    const zones: Record<string, ColorId> = {};
    for (const z of zonesOf(id)) {
        const v = field(field(raw, 'zones'), z);
        if (isColor(v)) zones[z] = v;
    }
    const painted = Object.keys(zones).length > 0;
    const depth = field(raw, 'depth');
    const gloss = field(raw, 'gloss');
    const out = { zones, ...(painted && isLevel(depth) && depth ? { depth } : {}), ...(hasGloss(id) && isLevel(gloss) && gloss ? { gloss } : {}) };
    return painted || out.gloss ? out : null;
}

/**
 * Colours read back from the device, the account or a request, made safe: an unknown item, zone,
 * colour or level is dropped and the rest stays. Nothing is invented. Use on every read, on the server too.
 */
export function cleanPaint(raw: unknown): PaintBook {
    const out: Record<string, ItemPaint> = {};
    for (const id of Object.keys(PAINT_ZONES)) {
        const item = cleanItem(id, field(raw, id));
        if (item) out[id] = item;
    }
    return out;
}

function withItem(book: PaintBook, itemId: string, next: ItemPaint): PaintBook {
    const item = cleanItem(itemId, next);
    return item ? { ...book, [itemId]: item } : resetItem(book, itemId);
}

/** One zone in a colour, or back to its original (null). The same book when nothing changes. */
export function setZone(book: PaintBook, itemId: string, zone: string, color: ColorId | null): PaintBook {
    if (!canPaint(itemId) || !zonesOf(itemId).includes(zone) || (color !== null && !isColor(color))) return book;
    const was = book[itemId];
    if ((was?.zones[zone] ?? null) === color) return book;
    const zones: Record<string, ColorId> = { ...was?.zones };
    if (color) zones[zone] = color;
    else delete zones[zone];
    return withItem(book, itemId, { ...was, zones });
}

/** Depth or gloss of an item. The same book when nothing changes, or when the knob does nothing there. */
export function setLevel(book: PaintBook, itemId: string, knob: Knob, level: Level): PaintBook {
    const was = book[itemId];
    if (!canPaint(itemId) || !isLevel(level) || (was?.[knob] ?? 0) === level || (knob === 'gloss' ? !hasGloss(itemId) : !Object.keys(was?.zones ?? {}).length)) return book;
    return withItem(book, itemId, { ...was, zones: was?.zones ?? {}, [knob]: level });
}

/** The whole item back to its original colours. */
export function resetItem(book: PaintBook, itemId: string): PaintBook {
    if (!book[itemId]) return book;
    const rest = { ...book };
    delete rest[itemId];
    return rest;
}

// ── In a picture ────────────────────────────────────────────────────────────────────────

/** The light strip per gloss level: gone, half, as drawn, brighter, brightest. */
const SHINE: Readonly<Record<Level, string>> = { [-2]: '.shine{opacity:0}', [-1]: '.shine{fill-opacity:.5}', 0: '', 1: '.shine{opacity:.62}', 2: '.shine{opacity:.88}' };

/** The picture in these colours: one <style> after the opening tag. Colours come from PALETTE only, so nothing a player stored reaches the text. */
export function paintSvg(svg: string, paint: ItemPaint): string {
    const css = Object.entries(paint.zones)
        .filter(([zone, color]) => /^[a-z]+$/.test(zone) && isColor(color))
        .map(([zone, color]) => {
            const hex = shade(color, isLevel(paint.depth) ? paint.depth : 0);
            return `.z-${zone}{fill:${hex}}.s-${zone}{stroke:${hex}}.i-${zone}{fill:${inkOn(hex)}}`;
        })
        .join('') + (isLevel(paint.gloss) ? SHINE[paint.gloss] : '');
    return css ? svg.replace(/^<svg\b[^>]*>/, (open) => `${open}<style>${css}</style>`) : svg;
}

// ── Kept as a save (docs/nghiep-vu/100): device first, then the account ─────────────────

/** The name the colours are saved under, beside the game saves. No game has it: studio games are st-…, our own g9k-…. */
export const PAINT_SAVE = 'chip-paint';

/** `g9k.done`: never listed under "Đang chơi dở". */
export const paintState = (book: PaintBook): string => JSON.stringify({ g9k: { done: true }, paint: book });

export function paintOfState(state: string | null | undefined): PaintBook {
    if (!state) return NO_PAINT;
    try {
        return cleanPaint((JSON.parse(state) as { paint?: unknown } | null)?.paint);
    } catch {
        return NO_PAINT;
    }
}
