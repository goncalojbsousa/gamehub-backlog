/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc).
 */

import type { Translate } from './labels';

/** What every panel needs to know about locks and rights. */
export interface Gate {
    /** Open for the group's stage 1 progress. */
    open: (id: string) => boolean;
    /** Group XP an entry needs by today's target (the kinder of the two rules). */
    need: (id: string) => number;
    /** Share of the stage 1 target an entry needs (Infinity for the snow-plow room). */
    pct: (id: string) => number;
    /** Show why an entry is locked and how to open it. */
    locked: (id: string) => void;
    /** A member: may change the planet. Visitors only look. */
    canEdit: boolean;
    /** Tell a visitor that only members change the planet. */
    viewerOnly: () => void;
    t: Translate;
    locale: string;
}
