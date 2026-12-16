import { lowData } from '@/src/lib/perf/warm';

/**
 * Whether this device should be offered the 3D planet. The scene is about 200 kB of gzip
 * JavaScript plus soft shadows and glass, so a phone with little memory, few cores, data
 * saving on or no WebGL 2 keeps the HD picture rendered from the same scene.
 */
export function canRender3d(): boolean {
    if (typeof window === 'undefined') return false;
    if (lowData()) return false;
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
    if ((nav.hardwareConcurrency ?? 4) < 4) return false;
    try {
        return Boolean(document.createElement('canvas').getContext('webgl2'));
    } catch {
        return false;
    }
}
