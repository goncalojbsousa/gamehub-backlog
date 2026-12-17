/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc).
 */

'use client';

import type { ReactNode } from 'react';
import type { Gate } from './gate';
import { LockTag } from './lock';

/** A titled block of a panel; a locked menu keeps its items visible under a padlock. */
export function Section({ title, menu, gate, children }: { title: string; menu?: string; gate: Gate; children: ReactNode }) {
    const locked = menu ? !gate.open(menu) : false;
    return (
        <section className="space-y-2">
            <h3 className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                <span>{title}</span>
                {locked && menu ? (
                    <button type="button" onClick={() => gate.locked(menu)} className="flex min-h-11 items-center" aria-label={`${title} — ${gate.t('workshop.locked')}`}>
                        <LockTag xp={gate.need(menu)} pct={gate.pct(menu)} t={gate.t} />
                    </button>
                ) : null}
            </h3>
            {children}
        </section>
    );
}
