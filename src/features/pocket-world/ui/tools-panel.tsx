/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/App.tsx: the tool dock). H2: the 24 tools sorted into the Earth's five systems
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 7), each with what it teaches.
 */

'use client';

import { EARTH_SYSTEMS, type WorkshopToolId } from '@/src/lib/planet/unlocks';
import { MAX_ACTIONS } from '@/src/lib/planet/workshop';
import type { Gate } from './gate';
import { dyn, TOOL_ICON } from './labels';
import { LockButton } from './lock';

export function ToolsPanel({
    gate,
    activeTool,
    onSelect,
    actions,
    placing,
    hint,
}: {
    gate: Gate;
    activeTool: WorkshopToolId | null;
    onSelect: (tool: WorkshopToolId) => void;
    actions: number;
    /** The 3D scene is open: a chosen tool places things. */
    placing: boolean;
    /** Game9K: replaces the line above the systems ("" hides it), e.g. on the group page. */
    hint?: string;
}) {
    const { t } = gate;
    const menuOpen = gate.open('menu:tools');
    return (
        <div className="space-y-3">
            {hint === '' ? null : hint !== undefined ? (
                <p className="text-xs text-stone-600 dark:text-stone-300">{hint}</p>
            ) : (
                <p className="text-xs text-stone-600 dark:text-stone-300">
                    {!gate.canEdit ? t('workshop.viewerHint') : placing ? t('workshop.tools.hint') : t('earth.place3d')}{' '}
                    {placing ? <span className="whitespace-nowrap">{t('workshop.tools.count', { n: actions, max: MAX_ACTIONS })}</span> : null}
                </p>
            )}
            {EARTH_SYSTEMS.map((system) => {
                const done = system.tools.filter((tool) => gate.open(`tool:${tool}`)).length;
                return (
                    <section key={system.id} className="space-y-2 rounded-2xl border border-stone-200 p-2.5 dark:border-stone-700">
                        <header className="flex items-start gap-2">
                            <span aria-hidden="true" className="text-xl leading-none">
                                {system.icon}
                            </span>
                            <div className="min-w-0 flex-1">
                                <h3 className="flex items-baseline justify-between gap-2 text-sm font-semibold">
                                    <span>{t(dyn(`earth.system.${system.id}`))}</span>
                                    <span className={`flex-none text-xs font-medium ${done === system.tools.length ? 'text-emerald-700 dark:text-emerald-400' : 'text-stone-500 dark:text-stone-400'}`}>
                                        {done === system.tools.length ? '✓ ' : ''}
                                        {t('earth.systemCount', { done, total: system.tools.length })}
                                    </span>
                                </h3>
                                <p className="text-xs leading-snug text-stone-600 dark:text-stone-300">{t(dyn(`earth.learn.${system.id}`))}</p>
                            </div>
                        </header>
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-2">
                            {system.tools.map((tool) => {
                                const id = `tool:${tool}`;
                                const locked = !gate.open(id) || !menuOpen;
                                const label = t(dyn(`workshop.tool.${tool}`));
                                return (
                                    <LockButton
                                        key={tool}
                                        t={t}
                                        label={label}
                                        locked={locked}
                                        xp={Math.max(gate.need(id), gate.need('menu:tools'))}
                                        pct={Math.max(gate.pct(id), gate.pct('menu:tools'))}
                                        onLocked={() => gate.locked(menuOpen ? id : 'menu:tools')}
                                        onClick={() => (gate.canEdit || !placing ? onSelect(tool) : gate.viewerOnly())}
                                        active={activeTool === tool}
                                    >
                                        <span aria-hidden="true" className="text-lg leading-none">
                                            {TOOL_ICON[tool]}
                                        </span>
                                        <span className="min-w-0 flex-1 leading-tight">{label}</span>
                                    </LockButton>
                                );
                            })}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
