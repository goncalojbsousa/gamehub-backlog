import type { ComponentType } from 'react';

/**
 * For next/dynamic parts a page can do without: `dynamic(() => optional(import('./x').then((m) => m.X)))`.
 * When the file cannot be loaded (the network dropped, or the player left while it was on its way) the
 * part is left out, instead of the error taking the whole page down.
 */
export function optional<P>(part: Promise<ComponentType<P>>): Promise<ComponentType<P>> {
    return part.catch(() => () => null);
}
