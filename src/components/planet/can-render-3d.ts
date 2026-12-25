import { readDevice } from '@/src/lib/device/tier';

/**
 * Whether this device should be offered the 3D planet. The scene is about 200 kB of gzip
 * JavaScript plus soft shadows and glass, so a phone with little memory, few cores, data
 * saving on or no WebGL 2 keeps the HD picture rendered from the same scene.
 */
export function canRender3d(): boolean {
    if (typeof window === 'undefined') return false;
    const device = readDevice();
    // The core count is checked by itself too: without memory (Safari) the tier alone does not look at it.
    if (device.lowData || device.tier === 'light' || device.cores < 4) return false;
    try {
        return Boolean(document.createElement('canvas').getContext('webgl2'));
    } catch {
        return false;
    }
}
