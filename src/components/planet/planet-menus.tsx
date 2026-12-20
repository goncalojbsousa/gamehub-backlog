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
import { Fragment, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { isUnlocked, needXp, unlockOf, type EarthProgress } from '@/src/lib/planet/unlocks';
import type { SavedWorld } from '@/src/lib/planet/workshop-world';
import type { Gate } from '@/src/features/pocket-world/ui/gate';
import type { Translate } from '@/src/features/pocket-world/ui/labels';
import { formatXp } from '@/src/features/pocket-world/ui/lock';
import type { TranslationKey } from '@/src/constants/i18n/vi';
import { DockIcon, DockTip } from './dock-icons';
import { MENUS, stagesOwned, type MenuId, type StageShip } from '@/src/lib/planet/menus';
import type { PocketWorldController } from '@/src/features/pocket-world/three/PocketWorldScene';
import type { WorldState } from '@/src/features/pocket-world/types/world';
import { STAGE_COUNT } from '@/src/lib/journey/stages';

// For the stage and the 3D viewer, which keep the scene's folder out of their own imports (tests/player/planet-themes.test.ts).
export type { MenuId, StageShip, PocketWorldController, WorldState };
export { initialWorldState } from '@/src/features/pocket-world/ui/initial-state';

/** The source's labelled buttons (Filters, Themes, X,Y,Z); the rest are square icons. */
const PILLS: ReadonlySet<MenuId> = new Set<MenuId>(['world', 'stages', 'space']);

/** The source's order: Filters, Themes, X,Y,Z, a divider, then the tools. */
const DOCK = [...MENUS.filter((m) => PILLS.has(m.id)), ...MENUS.filter((m) => !PILLS.has(m.id))];

function Divider({ dark }: { dark: boolean }) {
    return <span aria-hidden="true" className={`h-6 w-px flex-none bg-terra-line ${dark ? 'md:h-px md:w-8' : ''}`} />;
}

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
            {/*
              The source's menus (3DPocketWorldTerrarium App.tsx): the dark "Filters" button, the labelled
              "Themes" and "X,Y,Z" buttons, then the square icon-only tools, with the dark tooltip on hover.
              Page: one paper bar under the planet (a phone scrolls it sideways, a wider screen wraps it).
              3D: the phone's bottom bar; from md the thin icon-only side panel on the right.
            */}
            <nav
                aria-label={t('pmenu.title')}
                className={`terra-panel flex items-center gap-2 rounded-2xl border border-terra-line-strong bg-terra-paper/95 px-2.5 py-2 text-terra-ink backdrop-blur-sm max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden ${
                    dark ? 'md:w-16 md:flex-col md:gap-2.5 md:px-0 md:py-3' : 'sm:w-fit sm:max-w-full sm:flex-wrap sm:gap-1'
                }`}
            >
                {DOCK.map((m, i) => {
                    const locked = Boolean(progress && m.lock && !isUnlocked(m.lock, progress));
                    const label = t(m.label);
                    const on = open === m.id;
                    const primary = m.id === 'world';
                    const pill = PILLS.has(m.id);
                    const lockNote = locked && m.lock ? (m.id === 'coop' ? t('pmenu.soon') : t('pmenu.tip.locked', { xp: formatXp(gate.need(m.lock)) })) : null;
                    // The source's colours: the dark Filters button; the open menu in moss; the rest on paper.
                    const tone = primary
                        ? `border-terra-ink bg-terra-ink text-terra-raised hover:opacity-90 ${on ? 'ring-2 ring-terra-moss ring-offset-1 ring-offset-terra-paper' : ''}`
                        : on
                          ? 'border-terra-moss/50 bg-terra-moss-soft text-terra-moss-ink'
                          : 'border-terra-line bg-terra-page text-terra-ink hover:bg-terra-sunk';
                    return (
                        <Fragment key={m.id}>
                            {i === PILLS.size ? <Divider dark={dark} /> : null}
                            <button
                                type="button"
                                aria-pressed={on}
                                aria-label={lockNote ? `${label} — ${lockNote}` : label}
                                onClick={() => {
                                    setNotice(null);
                                    setOpen((o) => (o === m.id ? null : m.id));
                                }}
                                className={`group relative flex h-11 flex-none items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all active:scale-95 ${tone} ${
                                    pill ? `px-3 ${dark ? 'md:w-11 md:px-0' : 'sm:w-11 sm:px-0'}` : 'w-11'
                                }`}
                            >
                                <DockIcon name={m.id} className={`h-4 w-4 ${locked ? 'opacity-50' : ''} ${!primary && !on && pill ? 'text-terra-moss' : ''}`} />
                                {pill ? <span className={`${dark ? 'md:sr-only' : 'sm:sr-only'} ${locked ? 'text-terra-mute' : ''}`}>{m.id === 'space' ? 'X·Y·Z' : label}</span> : null}
                                {pill && m.id === 'stages' && ship ? (
                                    <span className={`rounded-full bg-terra-moss px-1.5 py-0.5 text-[10px] leading-none text-terra-raised tabular-nums ${dark ? 'md:absolute md:-right-1.5 md:-top-1.5' : 'sm:absolute sm:-right-1.5 sm:-top-1.5'}`}>
                                        {owned}/{STAGE_COUNT}
                                    </span>
                                ) : null}
                                {locked ? (
                                    <span aria-hidden="true" className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-terra-tip text-terra-gold ring-2 ring-terra-paper">
                                        <DockIcon name="lock" className="h-2.5 w-2.5" />
                                    </span>
                                ) : null}
                                <DockTip side={dark ? 'left' : 'top'} label={label} text={t(`pmenu.tip.${m.id}` as TranslationKey)} note={lockNote} />
                            </button>
                        </Fragment>
                    );
                })}
                {extra && !dark ? (
                    <>
                        <Divider dark={false} />
                        {extra}
                    </>
                ) : null}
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
