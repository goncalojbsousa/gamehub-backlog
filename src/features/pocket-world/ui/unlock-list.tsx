/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K: the whole unlock road of the group's Earth, easy first, by share of stage 1 (src/lib/planet/unlocks.ts).
 */

'use client';

import { UNLOCKS } from '@/src/lib/planet/unlocks';
import type { Gate } from './gate';
import { unlockIcon, unlockLabel } from './labels';
import { LockTag } from './lock';

export function UnlockList({ gate, limit }: { gate: Gate; limit?: number }) {
    const { t, locale } = gate;
    const rows = limit ? UNLOCKS.filter((u) => !gate.open(u.id) && u.kind !== 'soon').slice(0, limit) : UNLOCKS;
    return (
        <ol className="divide-y divide-stone-200 rounded-xl border border-stone-200 dark:divide-stone-700 dark:border-stone-700">
            {rows.map((u) => {
                const open = gate.open(u.id);
                return (
                    <li key={u.id}>
                        <button
                            type="button"
                            onClick={() => (open ? undefined : gate.locked(u.id))}
                            className={`flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-left text-sm ${open ? '' : 'text-stone-600 dark:text-stone-300'}`}
                        >
                            <span aria-hidden="true" className="w-6 text-center">
                                {unlockIcon(u.id)}
                            </span>
                            <span className="min-w-0 flex-1 truncate">{unlockLabel(u.id, t, locale)}</span>
                            {open ? (
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">✓ {t('workshop.open')}</span>
                            ) : (
                                <LockTag xp={gate.need(u.id)} pct={gate.pct(u.id)} t={t} />
                            )}
                        </button>
                    </li>
                );
            })}
        </ol>
    );
}
