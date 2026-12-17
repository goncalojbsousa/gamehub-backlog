/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc).
 */

import type { Translate } from './labels';

/** What every panel needs to know about locks and rights. */
export interface Gate {
    /** Open for the group's XP (or free). */
    open: (id: string) => boolean;
    /** XP an entry needs. */
    need: (id: string) => number;
    /** Show why an entry is locked and how to open it. */
    locked: (id: string) => void;
    /** A member: may change the planet. Visitors only look. */
    canEdit: boolean;
    /** Tell a visitor that only members change the planet. */
    viewerOnly: () => void;
    t: Translate;
    locale: string;
}
