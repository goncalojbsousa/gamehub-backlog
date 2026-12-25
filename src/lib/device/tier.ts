/**
 * How strong this device is, worked out in the browser and used only there (doc 80).
 * The one place that reads deviceMemory, hardwareConcurrency and the connection.
 *
 * Privacy rule: never send, store or log what this file returns - no server call, no
 * database, no statistics, no Clarity tag. It is not a fingerprint: three coarse steps.
 */
import { lowData } from '@/src/lib/perf/warm';

export type DeviceTier = 'light' | 'medium' | 'strong';

export interface DeviceInfo {
    /** GB as the browser rounds it (…2, 4, 8…); undefined on Safari and Firefox. */
    memory: number | undefined;
    /** Logical cores; 4 when the browser does not say. */
    cores: number;
    /** Data saving on, or a 2G-class connection: about the network, so it never changes the tier. */
    lowData: boolean;
    tier: DeviceTier;
}

/**
 * Safari (every iPhone browser) and Firefox give no memory, and Safari reports a capped core
 * count, so an old iPhone looks like a new one. Without memory the answer is "medium", never
 * "strong", and "light" only on a single core.
 *
 * Self-contained on purpose: LIGHT_SCRIPT carries this function's source into the page.
 */
export function tierOf(memory: number | undefined, cores: number): DeviceTier {
    if (memory === undefined) return cores < 2 ? 'light' : 'medium';
    if (memory < 4 || cores < 4) return 'light';
    return memory >= 8 && cores >= 8 ? 'strong' : 'medium';
}

export function readDevice(): DeviceInfo {
    if (typeof navigator === 'undefined') return { memory: undefined, cores: 4, lowData: false, tier: 'medium' };
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const cores = navigator.hardwareConcurrency || 4;
    return { memory, cores, lowData: lowData(), tier: tierOf(memory, cores) };
}
