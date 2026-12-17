'use client';

/**
 * Every menu of the 3D Pocket World terrarium (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc:
 * the tool dock, "Filters & World Controls", the camera/time/navigation dock, the theme browser,
 * the X·Y·Z space panel and the multiplayer snow plow) on the group page and in its 3D view, each
 * with a padlock and what opens it while the group has not reached it yet.
 *
 * One rule set: `src/lib/planet/unlocks.ts` (share of stage 1, group XP) and the journey road
 * (`src/lib/journey/stages.ts`) for the planets. The group page only looks: placing, renaming and
 * the time saved for the group happen in "Xưởng hành tinh" (/friends/[id]/planet).
 *
 * This dock is light (no three.js, no panels): the panels load on the first tap
 * (`planet-menu-sheet.tsx`).
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { isUnlocked, needXp, unlockOf, type EarthProgress } from '@/src/lib/planet/unlocks';
import type { SavedWorld } from '@/src/lib/planet/workshop';
import type { Gate } from '@/src/features/pocket-world/ui/gate';
import type { Translate } from '@/src/features/pocket-world/ui/labels';
import { LockTag } from '@/src/features/pocket-world/ui/lock';
import { MENUS, stagesOwned, type MenuId, type StageShip } from '@/src/lib/planet/menus';
import type { PocketWorldController } from '@/src/features/pocket-world/three/PocketWorldScene';
import type { WorldState } from '@/src/features/pocket-world/types/world';
import { STAGE_COUNT } from '@/src/lib/journey/stages';

// For the stage and the 3D viewer, which keep the scene's folder out of their own imports (tests/player/planet-themes.test.ts).
export type { MenuId, StageShip, PocketWorldController, WorldState };
export { initialWorldState } from '@/src/features/pocket-world/ui/initial-state';

const PlanetMenuSheet = dynamic(() => import('./planet-menu-sheet'), { ssr: false });

export interface PlanetMenuData {
    progress: EarthProgress;
    member: boolean;
    members: number;
    saved: SavedWorld | null;
}

export type MenuNotice = { kind: 'locked'; id: string } | { kind: 'workshop' } | { kind: 'need3d' };

/** The group's stage 1 progress and saved Earth, from the workshop's own API (one small JSON). */
export function usePlanetMenuData(groupId: string): PlanetMenuData | null {
    const [data, setData] = useState<PlanetMenuData | null>(null);
    useEffect(() => {
        let cancelled = false;
        fetch(`/api/friends/${groupId}/planet/world`, { cache: 'no-store' })
            .then(async (res) => {
                if (!res.ok || cancelled) return;
                const v = (await res.json()) as { role: 'member' | 'viewer'; progress: EarthProgress; members: number; world: SavedWorld };
                if (!cancelled) setData({ progress: v.progress, member: v.role === 'member', members: v.members, saved: v.world });
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
    }, [groupId]);
    return data;
}

export function PlanetMenus({
    groupId,
    data,
    ship,
    variant,
    world = null,
    state = null,
    onOpen3d,
    extra,
}: {
    groupId: string;
    data: PlanetMenuData | null;
    ship: StageShip | null;
    /** "page": the group page (no scene); "3d": over the 3D view. */
    variant: 'page' | '3d';
    world?: PocketWorldController | null;
    state?: WorldState | null;
    /** Opens the 3D view from the group page (only on a device that can carry it). */
    onOpen3d?: () => void;
    /**
     * Page only: links shown with the menus (the workshop, the map). A phone gets one row that
     * scrolls sideways, links first, so the planet and "play" stay on the first screen; a wider
     * screen gets the seven menus on one row and the links under them.
     */
    extra?: ReactNode;
}) {
    const { t: tr, locale } = useLanguage();
    const t = tr as Translate;
    const [open, setOpen] = useState<MenuId | null>(null);
    const [notice, setNotice] = useState<MenuNotice | null>(null);
    const progress = data?.progress ?? null;

    const gate: Gate = useMemo(
        () => ({
            open: (id: string) => (progress ? isUnlocked(id, progress) : false),
            need: (id: string) => needXp(id, progress ?? { target: 3000 }),
            pct: (id: string) => unlockOf(id)?.pct ?? Infinity,
            locked: (id: string) => setNotice({ kind: 'locked', id }),
            canEdit: data?.member ?? false,
            viewerOnly: () => setNotice({ kind: 'workshop' }),
            t,
            locale,
        }),
        [progress, data?.member, t, locale],
    );

    const close = useCallback(() => {
        setOpen(null);
        setNotice(null);
    }, []);
    const owned = stagesOwned(ship);
    const dark = variant === '3d';

    return (
        <>
            <nav
                aria-label={t('pmenu.title')}
                className={
                    dark
                        ? 'grid grid-cols-4 gap-1.5 rounded-2xl bg-black/55 p-1.5 backdrop-blur-sm sm:grid-cols-7'
                        : '-mx-4 flex gap-1.5 overflow-x-auto overscroll-x-contain px-4 pb-1 pt-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0'
                }
            >
                {extra && !dark ? <div className="contents sm:order-last sm:flex sm:w-full sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1">{extra}</div> : null}
                {MENUS.map((m) => {
                    const locked = Boolean(progress && m.lock && !isUnlocked(m.lock, progress));
                    const label = t(m.label);
                    return (
                        <button
                            key={m.id}
                            type="button"
                            aria-pressed={open === m.id}
                            aria-label={locked ? `${label} — ${t('workshop.locked')}` : label}
                            onClick={() => {
                                setNotice(null);
                                setOpen((o) => (o === m.id ? null : m.id));
                            }}
                            className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-center text-[11px] font-medium leading-tight ${dark ? '' : 'w-[4.5rem] flex-none sm:w-auto sm:min-w-0 sm:flex-1'} ${
                                dark
                                    ? open === m.id
                                        ? 'bg-white text-stone-900'
                                        : 'text-white hover:bg-white/15'
                                    : open === m.id
                                      ? 'border border-violet-500 bg-violet-500/15 text-color_text'
                                      : 'border border-border_detail bg-color_sec text-color_text hover:bg-color_hover'
                            } ${locked ? 'opacity-90' : ''}`}
                        >
                            <span aria-hidden="true" className={`text-lg leading-none ${locked ? 'grayscale' : ''}`}>
                                {m.icon}
                            </span>
                            <span className="line-clamp-2 max-w-full">{label}</span>
                            {locked && m.lock ? (
                                <span className="absolute -right-1 -top-1.5">
                                    {m.id === 'coop' ? (
                                        <span className="inline-flex items-center gap-0.5 rounded-full bg-stone-900/85 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-amber-200">
                                            🔒 {t('pmenu.soon')}
                                        </span>
                                    ) : (
                                        <LockTag xp={gate.need(m.lock)} pct={gate.pct(m.lock)} t={t} compact />
                                    )}
                                </span>
                            ) : m.id === 'stages' && ship ? (
                                <span className="absolute -right-1 -top-1.5 rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                                    {owned}/{STAGE_COUNT}
                                </span>
                            ) : null}
                        </button>
                    );
                })}
            </nav>
            {open ? (
                <PlanetMenuSheet
                    menu={open}
                    onClose={close}
                    gate={gate}
                    data={data}
                    ship={ship}
                    groupId={groupId}
                    variant={variant}
                    world={world}
                    state={state}
                    onOpen3d={
                        onOpen3d
                            ? () => {
                                  close();
                                  onOpen3d();
                              }
                            : undefined
                    }
                    notice={notice}
                    setNotice={setNotice}
                />
            ) : null}
        </>
    );
}
