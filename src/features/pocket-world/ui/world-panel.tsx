/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * the "Filters & World Controls" panel of src/App.tsx: name, village stats, grow, 30-second tour).
 */

'use client';

import { useState } from 'react';
import type { WorldState } from '../types/world';
import { NAME_MAX } from '@/src/lib/planet/workshop-world';
import type { Gate } from './gate';
import { LockButton, LockTag } from './lock';
import { COOP_PATH } from '@/src/lib/planet/unlocks';
import { useOnlineCoop } from '@/src/components/coop/use-online-coop';
import { Section } from './section';

export function WorldPanel({
    gate,
    state,
    onRename,
    onGrow,
    onTour,
    showStats = true,
}: {
    gate: Gate;
    state: WorldState;
    onRename: (name: string) => void;
    onGrow: () => void;
    onTour: () => void;
    /** Game9K: the village numbers come from the 3D scene; hidden where it is not loaded. */
    showStats?: boolean;
}) {
    const { t } = gate;
    // Online rooms: a signed-in adult with a birth year only (src/lib/coop/online.ts).
    const online = useOnlineCoop();
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(state.planetName);
    const c = state.objectCounts;
    const stats: [string, number | string][] = [
        [t('workshop.stat.population'), state.population],
        [t('workshop.stat.happiness'), `${state.happiness}%`],
        [t('workshop.stat.day'), state.dayCount],
        [t('workshop.stat.houses'), c.houses],
        [t('workshop.stat.trees'), c.trees],
        [t('workshop.stat.flowers'), c.flowers],
        [t('workshop.stat.sheep'), c.sheep],
        [t('workshop.stat.clouds'), c.clouds],
        [t('workshop.stat.boats'), c.boats],
    ];
    return (
        <div className="space-y-5">
            <Section title={t('workshop.menu.rename')} menu="menu:rename" gate={gate}>
                {editing ? (
                    <form
                        className="flex gap-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            onRename(draft);
                            setEditing(false);
                        }}
                    >
                        <input
                            autoFocus
                            maxLength={NAME_MAX}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            aria-label={t('workshop.menu.rename')}
                            className="h-11 min-w-0 flex-1 rounded-lg border border-terra-line-strong bg-terra-raised px-2 text-base"
                        />
                        <button type="submit" className="h-11 rounded-lg bg-terra-ink px-4 text-sm font-semibold text-terra-raised">
                            {t('workshop.save')}
                        </button>
                    </form>
                ) : (
                    <LockButton
                        t={t}
                        label={t('workshop.rename', { name: state.planetName })}
                        locked={!gate.open('menu:rename')}
                        xp={gate.need('menu:rename')}
                        pct={gate.pct('menu:rename')}
                        onLocked={() => gate.locked('menu:rename')}
                        onClick={() => {
                            if (!gate.canEdit) return gate.viewerOnly();
                            setDraft(state.planetName);
                            setEditing(true);
                        }}
                        className="w-full"
                    >
                        <span aria-hidden="true">✏️</span>
                        <span className="min-w-0 flex-1 truncate font-semibold">{state.planetName}</span>
                    </LockButton>
                )}
            </Section>

            {showStats ? (
                <Section title={t('workshop.stats')} gate={gate}>
                    <dl className="grid grid-cols-3 gap-2 text-center">
                        {stats.map(([label, value]) => (
                            <div key={label} className="rounded-xl bg-terra-sunk p-2">
                                <dt className="text-[11px] text-terra-mute">{label}</dt>
                                <dd className="text-base font-semibold tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </Section>
            ) : null}

            <Section title={t('workshop.more')} gate={gate}>
                <div className="grid gap-2">
                    <LockButton
                        t={t}
                        label={t('workshop.action.grow')}
                        locked={!gate.open('action:grow')}
                        xp={gate.need('action:grow')}
                        pct={gate.pct('action:grow')}
                        onLocked={() => gate.locked('action:grow')}
                        onClick={() => (gate.canEdit ? onGrow() : gate.viewerOnly())}
                    >
                        <span aria-hidden="true">🌱</span>
                        <span className="min-w-0 flex-1">{t('workshop.action.grow')}</span>
                    </LockButton>
                    <LockButton
                        t={t}
                        label={t('workshop.action.tour')}
                        locked={!gate.open('action:tour')}
                        xp={gate.need('action:tour')}
                        pct={gate.pct('action:tour')}
                        onLocked={() => gate.locked('action:tour')}
                        onClick={onTour}
                        active={state.tourActive}
                    >
                        <span aria-hidden="true">🎬</span>
                        <span className="min-w-0 flex-1">{state.tourActive ? t('workshop.tourStop', { s: Math.max(0, Math.ceil(30 - state.tourElapsed)) }) : t('workshop.action.tour')}</span>
                    </LockButton>
                    {/* S11 · Xe ủi tuyết chơi cùng nhóm: mở theo XP nhóm, dẫn tới một phòng mới của game. */}
                    {gate.open('soon:multiplayer') && online ? (
                        <a
                            href={COOP_PATH}
                            className="flex min-h-11 items-center gap-2 rounded-xl border border-terra-line-strong px-2.5 py-2 text-left text-sm font-medium text-terra-ink hover:bg-terra-sunk"
                        >
                            <span aria-hidden="true">🚜</span>
                            <span className="min-w-0 flex-1">{t('workshop.soon.multiplayer')}</span>
                            <span aria-hidden="true">›</span>
                        </a>
                    ) : (
                        <button
                            type="button"
                            onClick={() => gate.locked('soon:multiplayer')}
                            className="flex min-h-11 items-center gap-2 rounded-xl border border-terra-line-strong px-2.5 py-2 text-left text-sm text-terra-mute"
                        >
                            <span aria-hidden="true">🚜</span>
                            <span className="min-w-0 flex-1">{t('workshop.soon.multiplayer')}</span>
                            <LockTag xp={gate.need('soon:multiplayer')} t={t} compact />
                        </button>
                    )}
                </div>
            </Section>
        </div>
    );
}
