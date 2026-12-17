/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/components/SpaceCoordinatePanel.tsx: new planets placed in X·Y·Z space).
 */

'use client';

import { useState } from 'react';
import type { SpacePlanetConfig, SpacePlanetState } from '../types/world';
import type { WorldThemeId } from '../types/themes';
import { PLANET_THEMES, planetName } from '@/src/lib/planet/themes';
import { MAX_SPACE_PLANETS, RINGS, FREE_RINGS, type WorkshopRing } from '@/src/lib/planet/unlocks';
import type { Gate } from './gate';
import { dyn } from './labels';
import { LockButton, LockTag, formatXp } from './lock';
import { Section } from './section';

const AXES = [
    { axis: 'x', min: -12, max: 12 },
    { axis: 'y', min: -8, max: 8 },
    { axis: 'z', min: -12, max: 12 },
] as const;

const input = 'h-11 w-full rounded-lg border border-stone-300 bg-white px-2 text-base dark:border-stone-600 dark:bg-stone-900';

export interface SpaceActions {
    create: (config: SpacePlanetConfig) => void;
    update: (id: string, patch: Partial<SpacePlanetConfig>) => void;
    remove: (id: string) => void;
    focus: (id: string | null) => void;
    frameAll: () => void;
    toggleAxes: (on: boolean) => void;
    togglePlacement: (on: boolean) => void;
    sample: () => void;
}

function ThemeSelect({ gate, value, onChange, label }: { gate: Gate; value: string; onChange: (id: WorldThemeId) => void; label: string }) {
    return (
        <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as WorldThemeId)} className={input}>
            {PLANET_THEMES.map((p) => {
                const open = gate.open(`theme:${p.id}`);
                return (
                    <option key={p.id} value={p.id} disabled={!open}>
                        {open ? '' : `🔒 ${formatXp(gate.need(`theme:${p.id}`))} · `}
                        {planetName(p, gate.locale)}
                    </option>
                );
            })}
        </select>
    );
}

function RingSelect({ gate, value, onChange }: { gate: Gate; value: WorkshopRing; onChange: (r: WorkshopRing) => void }) {
    return (
        <select aria-label={gate.t('workshop.space.ring')} value={value} onChange={(e) => onChange(e.target.value as WorkshopRing)} className={input}>
            {RINGS.map((r) => {
                const open = FREE_RINGS.includes(r) || gate.open(`ring:${r}`);
                return (
                    <option key={r} value={r} disabled={!open}>
                        {open ? '' : `🔒 ${formatXp(gate.need(`ring:${r}`))} · `}
                        {gate.t(dyn(`workshop.ring.${r}`))}
                    </option>
                );
            })}
        </select>
    );
}

export function SpacePanel({
    gate,
    planets,
    focusedId,
    showAxes,
    placement,
    hover,
    draft,
    setDraft,
    actions,
}: {
    gate: Gate;
    planets: SpacePlanetState[];
    focusedId: string | null;
    showAxes: boolean;
    placement: boolean;
    hover: { x: number; y: number; z: number } | null;
    draft: SpacePlanetConfig;
    setDraft: (next: SpacePlanetConfig) => void;
    actions: SpaceActions;
}) {
    const { t } = gate;
    const [editing, setEditing] = useState<string | null>(null);
    const menuOpen = gate.open('menu:coords');
    let slots = 0;
    for (let i = 1; i <= MAX_SPACE_PLANETS; i++) if (gate.open(`slot:${i}`)) slots = i;
    const nextSlot = planets.length + 1;
    const full = nextSlot > MAX_SPACE_PLANETS;
    // What stands between the group and its next planet: the space menu, then the next slot.
    const gateId = !menuOpen ? 'menu:coords' : `slot:${Math.min(nextSlot, MAX_SPACE_PLANETS)}`;
    const gateLocked = !menuOpen || (!full && !gate.open(gateId));
    const field = <K extends keyof SpacePlanetConfig>(k: K, v: SpacePlanetConfig[K]) => setDraft({ ...draft, [k]: v });

    return (
        <div className="space-y-5">
            <Section title={t('workshop.menu.coords')} menu="menu:coords" gate={gate}>
                <div className="grid grid-cols-2 gap-2">
                    <LockButton t={t} label={t('workshop.space.axes')} locked={!menuOpen} xp={gate.need('menu:coords')} onLocked={() => gate.locked('menu:coords')} onClick={() => actions.toggleAxes(!showAxes)} active={showAxes}>
                        <span aria-hidden="true">📐</span>
                        <span className="min-w-0 flex-1 truncate">{t('workshop.space.axes')}</span>
                    </LockButton>
                    <LockButton t={t} label={t('workshop.space.frameAll')} locked={!menuOpen} xp={gate.need('menu:coords')} onLocked={() => gate.locked('menu:coords')} onClick={actions.frameAll}>
                        <span aria-hidden="true">🔭</span>
                        <span className="min-w-0 flex-1 truncate">{t('workshop.space.frameAll')}</span>
                    </LockButton>
                </div>
                <ol className="grid grid-cols-3 gap-2" aria-label={t('workshop.space.slots')}>
                    {Array.from({ length: MAX_SPACE_PLANETS }, (_, i) => i + 1).map((n) => {
                        const id = `slot:${n}`;
                        const open = gate.open(id);
                        const used = n <= planets.length;
                        return (
                            <li key={n}>
                                <button
                                    type="button"
                                    onClick={() => (open ? undefined : gate.locked(id))}
                                    className={`flex min-h-11 w-full flex-col items-center justify-center rounded-xl border px-1 py-1 text-xs ${
                                        open ? (used ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30' : 'border-stone-200 dark:border-stone-700') : 'border-stone-300 bg-stone-100 text-stone-500 dark:border-stone-700 dark:bg-stone-800'
                                    }`}
                                >
                                    <span>🪐 {t('workshop.slot', { n })}</span>
                                    {open ? <span>{used ? '✓' : t('workshop.space.free')}</span> : <LockTag xp={gate.need(id)} t={t} compact />}
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </Section>

            <Section title={t('workshop.space.create')} gate={gate}>
                <label className="block text-xs font-medium">
                    {t('workshop.space.name')}
                    <input className={input} maxLength={24} value={draft.name} onChange={(e) => field('name', e.target.value)} />
                </label>
                <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-medium">
                        {t('workshop.space.theme')}
                        <ThemeSelect gate={gate} label={t('workshop.space.theme')} value={draft.themeId} onChange={(v) => field('themeId', v)} />
                    </label>
                    <label className="block text-xs font-medium">
                        {t('workshop.space.ring')}
                        <RingSelect gate={gate} value={draft.ringOverride} onChange={(v) => field('ringOverride', v)} />
                    </label>
                </div>
                {AXES.map(({ axis, min, max }) => (
                    <label key={axis} className="flex items-center gap-2 text-xs font-semibold">
                        <span className="w-4 uppercase">{axis}</span>
                        <input
                            type="range"
                            min={min}
                            max={max}
                            step={0.1}
                            value={draft[axis]}
                            onChange={(e) => field(axis, Number(e.target.value))}
                            className="h-11 min-w-0 flex-1"
                            aria-label={t('workshop.space.axis', { axis: axis.toUpperCase() })}
                        />
                        <span className="w-12 text-right tabular-nums">{draft[axis].toFixed(1)}</span>
                    </label>
                ))}
                <label className="flex items-center gap-2 text-xs font-semibold">
                    <span className="w-16">{t('workshop.space.radius')}</span>
                    <input type="range" min={0.25} max={1.4} step={0.05} value={draft.radius} onChange={(e) => field('radius', Number(e.target.value))} className="h-11 min-w-0 flex-1" />
                    <span className="w-12 text-right tabular-nums">{draft.radius.toFixed(2)}</span>
                </label>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                    <label className="flex min-h-11 items-center gap-2">
                        <input type="checkbox" className="h-5 w-5" checked={draft.orbitOrigin} onChange={(e) => field('orbitOrigin', e.target.checked)} />
                        {t('workshop.space.orbit')}
                    </label>
                    <button type="button" className="min-h-11 underline" onClick={() => field('seed', Math.floor(Math.random() * 900) + 1)}>
                        {t('workshop.space.reseed', { seed: draft.seed })}
                    </button>
                </div>
                <div className="grid gap-2">
                    <LockButton
                        t={t}
                        label={t('workshop.space.createAt', { x: draft.x.toFixed(1), y: draft.y.toFixed(1), z: draft.z.toFixed(1) })}
                        locked={gateLocked}
                        xp={gate.need(gateId)}
                        onLocked={() => gate.locked(gateId)}
                        onClick={() => (gate.canEdit ? actions.create(draft) : gate.viewerOnly())}
                        disabled={full}
                        className="justify-center bg-stone-900 font-semibold text-white dark:bg-white dark:text-stone-900"
                    >
                        <span>➕ {t('workshop.space.createAt', { x: draft.x.toFixed(1), y: draft.y.toFixed(1), z: draft.z.toFixed(1) })}</span>
                    </LockButton>
                    <LockButton
                        t={t}
                        label={t('workshop.space.place')}
                        locked={gateLocked}
                        xp={gate.need(gateId)}
                        onLocked={() => gate.locked(gateId)}
                        onClick={() => (gate.canEdit ? actions.togglePlacement(!placement) : gate.viewerOnly())}
                        disabled={full && !placement}
                        active={placement}
                    >
                        <span aria-hidden="true">🎯</span>
                        <span className="min-w-0 flex-1">{placement ? t('workshop.space.placing', { coord: hover ? `${hover.x}, ${hover.y}, ${hover.z}` : '…' }) : t('workshop.space.place')}</span>
                    </LockButton>
                    {planets.length === 0 ? (
                        <LockButton t={t} label={t('workshop.action.sample')} locked={!gate.open('action:sample')} xp={gate.need('action:sample')} onLocked={() => gate.locked('action:sample')} onClick={() => (gate.canEdit ? actions.sample() : gate.viewerOnly())}>
                            <span aria-hidden="true">✨</span>
                            <span className="min-w-0 flex-1">{t('workshop.action.sample')}</span>
                        </LockButton>
                    ) : null}
                </div>
            </Section>

            {planets.length > 0 ? (
                <Section title={t('workshop.space.list', { n: planets.length, max: slots })} gate={gate}>
                    <button type="button" onClick={() => actions.focus(null)} className={`min-h-11 w-full rounded-xl border px-3 text-left text-sm ${focusedId === null ? 'border-emerald-500' : 'border-stone-200 dark:border-stone-700'}`}>
                        🏠 {t('workshop.space.home')}
                    </button>
                    <ul className="space-y-2">
                        {planets.map((p) => (
                            <li key={p.id} className={`rounded-xl border p-2 ${focusedId === p.id ? 'border-emerald-500' : 'border-stone-200 dark:border-stone-700'}`}>
                                <div className="flex items-center gap-1">
                                    <button type="button" onClick={() => actions.focus(p.id)} className="min-h-11 min-w-0 flex-1 truncate text-left text-sm font-medium">
                                        🪐 {p.name} <span className="text-xs tabular-nums text-stone-500">({p.x}, {p.y}, {p.z})</span>
                                    </button>
                                    {gate.canEdit ? (
                                        <>
                                            <button type="button" onClick={() => setEditing(editing === p.id ? null : p.id)} className="h-11 rounded-lg border border-stone-300 px-2 text-xs dark:border-stone-600">
                                                {editing === p.id ? t('workshop.space.done') : t('workshop.space.edit')}
                                            </button>
                                            <button type="button" onClick={() => actions.remove(p.id)} aria-label={t('workshop.space.remove', { name: p.name })} className="h-11 w-11 rounded-lg border border-stone-300 text-sm dark:border-stone-600">
                                                🗑️
                                            </button>
                                        </>
                                    ) : null}
                                </div>
                                {editing === p.id ? (
                                    <div className="mt-2 space-y-1">
                                        {AXES.map(({ axis, min, max }) => (
                                            <label key={axis} className="flex items-center gap-2 text-xs font-semibold">
                                                <span className="w-4 uppercase">{axis}</span>
                                                <input type="range" min={min} max={max} step={0.1} value={p[axis]} onChange={(e) => actions.update(p.id, { [axis]: Number(e.target.value) })} className="h-11 min-w-0 flex-1" />
                                                <span className="w-12 text-right tabular-nums">{p[axis]}</span>
                                            </label>
                                        ))}
                                        <div className="grid grid-cols-2 gap-2">
                                            <ThemeSelect gate={gate} label={t('workshop.space.theme')} value={p.themeId} onChange={(v) => actions.update(p.id, { themeId: v })} />
                                            <RingSelect gate={gate} value={p.ringOverride} onChange={(v) => actions.update(p.id, { ringOverride: v })} />
                                        </div>
                                        <label className="flex min-h-11 items-center gap-2 text-sm">
                                            <input type="checkbox" className="h-5 w-5" checked={p.orbitOrigin} onChange={(e) => actions.update(p.id, { orbitOrigin: e.target.checked })} />
                                            {t('workshop.space.orbit')}
                                        </label>
                                    </div>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                </Section>
            ) : null}
        </div>
    );
}
