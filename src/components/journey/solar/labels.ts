/**
 * H5 · Name labels on the 2D map that never cover each other, a dot, or the buttons over the map.
 * Each label tries below, above, right, then left of its dot; one that fits nowhere is left out
 * (the player taps the planet to show it). Pure, so the rules are tested.
 */

export interface Rect {
    x: number;
    y: number;
    w: number;
    h: number;
}
export interface Dot {
    id: string;
    x: number;
    y: number;
    r: number;
    name: string;
}
export interface Placed {
    id: string;
    x: number;
    y: number;
    anchor: 'start' | 'middle' | 'end';
    box: Rect;
}

export const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (a: Rect, bounds: Rect) => a.x >= bounds.x && a.y >= bounds.y && a.x + a.w <= bounds.x + bounds.w && a.y + a.h <= bounds.y + bounds.h;

/** Rough width of a label in the same units as `font` (Inter: about 0.55 em a character). */
export const labelWidth = (name: string, font: number) => name.length * font * 0.56;

/**
 * Place labels for `dots` in order of priority (first = most important).
 * `forced` is placed even where it would overlap (the planet the player tapped).
 */
export function placeLabels(dots: readonly Dot[], font: number, reserved: readonly Rect[], bounds: Rect, forced: string | null = null): Placed[] {
    const dotRect = new Map(dots.map((d) => [d.id, { x: d.x - d.r - 2, y: d.y - d.r - 2, w: 2 * d.r + 4, h: 2 * d.r + 4 }]));
    const taken: Rect[] = [...reserved, ...dotRect.values()];
    const out: Placed[] = [];
    const gap = font * 0.3;
    const order = forced ? [...dots.filter((d) => d.id === forced), ...dots.filter((d) => d.id !== forced)] : dots;
    for (const d of order) {
        const w = labelWidth(d.name, font);
        const h = font * 1.2;
        const mine = dotRect.get(d.id);
        const options: Placed[] = [
            { id: d.id, x: d.x, y: d.y + d.r + gap + font, anchor: 'middle', box: { x: d.x - w / 2, y: d.y + d.r + gap, w, h } },
            { id: d.id, x: d.x, y: d.y - d.r - gap - font * 0.25, anchor: 'middle', box: { x: d.x - w / 2, y: d.y - d.r - gap - h, w, h } },
            { id: d.id, x: d.x + d.r + gap, y: d.y + font * 0.35, anchor: 'start', box: { x: d.x + d.r + gap, y: d.y - h / 2, w, h } },
            { id: d.id, x: d.x - d.r - gap, y: d.y + font * 0.35, anchor: 'end', box: { x: d.x - d.r - gap - w, y: d.y - h / 2, w, h } },
        ];
        const fits = options.find((o) => inside(o.box, bounds) && !taken.some((t) => t !== mine && overlaps(o.box, t)));
        const pick = fits ?? (d.id === forced ? (options.find((o) => inside(o.box, bounds)) ?? options[0]) : null);
        if (!pick) continue;
        taken.push(pick.box);
        out.push(pick);
    }
    return out;
}
