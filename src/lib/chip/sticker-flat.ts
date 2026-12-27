/**
 * The 2D tab of the sticker preview: each object's flat face in millimetres (the same
 * numbers the print specs name) and how far a sticker may go. Pure data, no React.
 */
import type { TargetObject } from './sticker-preview';

export const FLAT_SURFACES: Record<TargetObject, { w: number; h: number }> = {
    laptop: { w: 320, h: 220 },
    phone: { w: 75, h: 160 },
    box: { w: 150, h: 120 },
};

export const MIN_FLAT_MM = 15;

/** A sticker is never wider than the face it is stuck on, nor than 100 mm. */
export function maxStickerMm(target: TargetObject): number {
    const { w, h } = FLAT_SURFACES[target];
    return Math.min(100, w, h);
}

/** The sticker's centre stays on the face. */
export function clampToSurface(target: TargetObject, x: number, y: number): { x: number; y: number } {
    const { w, h } = FLAT_SURFACES[target];
    return { x: Math.min(w, Math.max(0, x)), y: Math.min(h, Math.max(0, y)) };
}
