/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/App.tsx: the tool dock, grouped village/water/nature/weather/sculpt).
 */

'use client';

import { TOOL_GROUPS, type WorkshopToolId } from '@/src/lib/planet/unlocks';
import { MAX_ACTIONS } from '@/src/lib/planet/workshop';
import type { Gate } from './gate';
import { dyn, TOOL_ICON } from './labels';
import { LockButton } from './lock';
import { Section } from './section';

export function ToolsPanel({
    gate,
    activeTool,
    onSelect,
    actions,
}: {
    gate: Gate;
    activeTool: WorkshopToolId | null;
    onSelect: (tool: WorkshopToolId) => void;
    actions: number;
}) {
    const { t } = gate;
    return (
        <div className="space-y-4">
            <p className="text-xs text-stone-600 dark:text-stone-300">
                {gate.canEdit ? t('workshop.tools.hint') : t('workshop.viewerHint')}{' '}
                <span className="whitespace-nowrap">{t('workshop.tools.count', { n: actions, max: MAX_ACTIONS })}</span>
            </p>
            {TOOL_GROUPS.map((group) => (
                <Section key={group.id} title={t(dyn(`workshop.group.${group.id}`))} menu="menu:tools" gate={gate}>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-2">
                        {group.tools.map((tool) => {
                            const id = `tool:${tool}`;
                            const locked = !gate.open(id) || !gate.open('menu:tools');
                            const label = t(dyn(`workshop.tool.${tool}`));
                            return (
                                <LockButton
                                    key={tool}
                                    t={t}
                                    label={label}
                                    locked={locked}
                                    xp={Math.max(gate.need(id), gate.need('menu:tools'))}
                                    onLocked={() => gate.locked(gate.open('menu:tools') ? id : 'menu:tools')}
                                    onClick={() => (gate.canEdit ? onSelect(tool) : gate.viewerOnly())}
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
                </Section>
            ))}
        </div>
    );
}
