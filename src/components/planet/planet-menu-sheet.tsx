'use client';

/**
 * The panel of one planet menu (planet-menus.tsx), loaded on the first tap. The panels are the
 * workshop's own (src/features/pocket-world/ui); locked entries keep their padlock and explain
 * what opens them. Phone: a sheet over the lower part of the screen, the planet still in view;
 * laptop: a card on the right.
 */

import { DockIcon } from './dock-icons';
import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { useEffect, useRef } from 'react';
import { DAILY_CAP } from '@/src/lib/planet/progress';
import { COOP_PATH, missingXp, unlockOf, type EarthProgress } from '@/src/lib/planet/unlocks';
import { useOnlineCoop } from '@/src/components/coop/use-online-coop';
import type { Gate } from '@/src/features/pocket-world/ui/gate';
import { unlockIcon, unlockLabel, type Translate } from '@/src/features/pocket-world/ui/labels';
import { LockTag, formatXp } from '@/src/features/pocket-world/ui/lock';
import { ToolsPanel } from '@/src/features/pocket-world/ui/tools-panel';
import { ViewPanel } from '@/src/features/pocket-world/ui/view-panel';
import { WorldPanel } from '@/src/features/pocket-world/ui/world-panel';
import { UnlockList } from '@/src/features/pocket-world/ui/unlock-list';
import { StagesPanel, type StageShip } from '@/src/features/pocket-world/ui/stages-panel';
import { SpacePanel } from '@/src/features/pocket-world/ui/space-panel';
import { initialWorldState } from '@/src/features/pocket-world/ui/initial-state';
import type { PocketWorldController } from '@/src/features/pocket-world/three/PocketWorldScene';
import type { WorldState } from '@/src/features/pocket-world/types/world';
import { MENUS, type MenuId } from '@/src/lib/planet/menus';
import type { MenuNotice, PlanetMenuData } from './planet-menus';

export default function PlanetMenuSheet({
    menu,
    onClose,
    gate,
    data,
    ship,
    groupId,
    variant,
    world,
    state,
    onOpen3d,
    notice,
    setNotice,
}: {
    menu: MenuId;
    onClose: () => void;
    gate: Gate;
    data: PlanetMenuData | null;
    ship: StageShip | null;
    groupId: string;
    variant: 'page' | '3d';
    world: PocketWorldController | null;
    state: WorldState | null;
    onOpen3d?: () => void;
    notice: MenuNotice | null;
    setNotice: (n: MenuNotice | null) => void;
}) {
    const t = gate.t;
    // Online rooms: a signed-in adult with a birth year only (src/lib/coop/online.ts).
    const online = useOnlineCoop();
    const router = useRouter();
    const closeRef = useRef<HTMLButtonElement>(null);
    const base = `/friends/${groupId}`;
    const workshop = `${base}/planet`;
    const m = MENUS.find((x) => x.id === menu)!;
    const shown = state ?? { ...initialWorldState(), planetName: data?.saved?.name || t('earth.title') };
    // The group page only looks: changes go through the workshop.
    const lookOnly: Gate = { ...gate, canEdit: false, viewerOnly: () => setNotice({ kind: 'workshop' }) };

    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, menu]);

    const dark = variant === '3d';
    // The source's ThemeBrowserModal: a paper sheet with a grab handle on a phone, a floating card on a laptop.
    const frame = dark
        ? 'absolute inset-x-0 bottom-full mb-2 max-h-[52dvh] rounded-3xl md:inset-x-auto md:bottom-auto md:right-full md:top-0 md:mb-0 md:mr-3 md:w-[400px] md:max-h-[calc(100dvh-6rem)] md:rounded-2xl'
        : 'fixed inset-x-0 bottom-0 z-50 max-h-[64dvh] rounded-t-3xl border-b-0 md:inset-x-auto md:bottom-4 md:right-4 md:max-h-[80dvh] md:w-[420px] md:rounded-2xl md:border-b';

    return (
        <>
            {dark ? null : <button type="button" aria-label={t('planet.close')} tabIndex={-1} onClick={onClose} className="fixed inset-0 z-40 cursor-default bg-black/40 md:bg-black/10" />}
            <section
                data-planet-sheet=""
                role="dialog"
                aria-modal={dark ? undefined : true}
                aria-label={t(m.label)}
                className={`${frame} terra-panel flex flex-col overflow-hidden border border-terra-line-strong bg-terra-paper text-terra-ink shadow-2xl`}
            >
                {dark ? null : <div aria-hidden="true" className="mx-auto mt-2.5 h-1.5 w-10 flex-none rounded-full bg-terra-line-strong md:hidden" />}
                <header className="flex flex-none items-center gap-2.5 border-b border-terra-line px-3 py-1">
                    <span aria-hidden="true" className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-terra-line bg-terra-sunk text-terra-moss">
                        <DockIcon name={m.id} />
                    </span>
                    <h2 className="font-display min-w-0 flex-1 truncate text-base font-semibold">{t(m.label)}</h2>
                    <button ref={closeRef} type="button" onClick={onClose} className="flex h-11 min-w-11 items-center justify-center rounded-lg px-3 text-sm font-semibold text-terra-mute hover:bg-terra-sunk hover:text-terra-ink">
                        ✕ <span className="sr-only">{t('planet.close')}</span>
                    </button>
                </header>
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    {notice ? <NoticeBox notice={notice} t={t} locale={gate.locale} progress={data?.progress ?? null} workshop={workshop} onOpen3d={onOpen3d} onClose={() => setNotice(null)} /> : null}
                    {!data && (menu === 'tools' || menu === 'view' || menu === 'world' || menu === 'road' || menu === 'coop') ? (
                        <p className="text-sm text-terra-mute">{t('planet.loading')}</p>
                    ) : menu === 'tools' ? (
                        <>
                            <p className="rounded-xl border border-terra-line bg-terra-sunk p-2.5 text-xs text-terra-ink">{t('pmenu.toolsHint')}</p>
                            <ToolsPanel gate={gate} activeTool={null} onSelect={() => router.push(workshop)} actions={0} placing={false} hint="" />
                        </>
                    ) : menu === 'view' ? (
                        <>
                            {world ? null : <Need3d t={t} onOpen3d={onOpen3d} />}
                            <ViewPanel gate={lookOnly} world={world} state={shown} />
                        </>
                    ) : menu === 'world' ? (
                        <>
                            {world ? null : <Need3d t={t} onOpen3d={onOpen3d} />}
                            <WorldPanel
                                gate={lookOnly}
                                state={shown}
                                showStats={Boolean(world)}
                                onRename={() => setNotice({ kind: 'workshop' })}
                                onGrow={() => setNotice({ kind: 'workshop' })}
                                onTour={() => (world ? (shown.tourActive ? world.stopTour() : world.startTour()) : setNotice({ kind: 'need3d' }))}
                            />
                        </>
                    ) : menu === 'stages' ? (
                        <StagesPanel gate={gate} ship={ship} base={base} />
                    ) : menu === 'space' ? (
                        <SpacePanel gate={gate} ship={ship} base={base} />
                    ) : menu === 'coop' ? (
                        <div className="space-y-3 text-sm">
                            <p>{t('workshop.soon.note')}</p>
                            {gate.open('soon:multiplayer') && online ? (
                                <a href={COOP_PATH} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-terra-moss px-4 font-semibold text-terra-raised">
                                    🚜 {t('workshop.soon.multiplayer')}
                                </a>
                            ) : (
                                <p className="flex flex-wrap items-center gap-2">
                                    <LockTag xp={gate.need('soon:multiplayer')} t={t} />
                                    <span className="text-terra-mute">{t('pmenu.soonNote')}</span>
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-terra-mute">{t('workshop.howTo', { cap: DAILY_CAP })}</p>
                            <UnlockList gate={gate} />
                        </div>
                    )}
                    {menu === 'tools' || menu === 'world' || menu === 'view' ? (
                        <Link href={workshop} prefetch={false} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-terra-ink px-4 text-sm font-semibold text-terra-raised hover:opacity-90">
                            🛠️ {t('group.workshop')}
                        </Link>
                    ) : null}
                </div>
            </section>
        </>
    );
}

function Need3d({ t, onOpen3d }: { t: Translate; onOpen3d?: () => void }) {
    return (
        <p className="flex flex-wrap items-center gap-2 rounded-xl border border-terra-line bg-terra-sunk p-2.5 text-xs text-terra-ink">
            <span className="min-w-0 flex-1">{t('pmenu.need3d')}</span>
            {onOpen3d ? (
                <button type="button" onClick={onOpen3d} className="h-11 flex-none rounded-xl bg-terra-moss px-4 text-sm font-semibold text-terra-raised">
                    {t('planet.view3d')}
                </button>
            ) : null}
        </p>
    );
}

function NoticeBox({
    notice,
    t,
    locale,
    progress,
    workshop,
    onOpen3d,
    onClose,
}: {
    notice: MenuNotice;
    t: Translate;
    locale: string;
    progress: EarthProgress | null;
    workshop: string;
    onOpen3d?: () => void;
    onClose: () => void;
}) {
    let body;
    if (notice.kind === 'workshop') {
        body = (
            <>
                <p>{t('pmenu.inWorkshop')}</p>
                <Link href={workshop} prefetch={false} className="mt-2 inline-flex h-11 items-center rounded-xl bg-terra-ink px-4 text-sm font-semibold text-terra-raised">
                    🛠️ {t('group.workshop')}
                </Link>
            </>
        );
    } else if (notice.kind === 'need3d') {
        body = <Need3d t={t} onOpen3d={onOpen3d} />;
    } else if (notice.id.startsWith('soon:')) {
        body = <p>{t('workshop.soon.note')}</p>;
    } else {
        const u = unlockOf(notice.id);
        body = (
            <>
                <p className="font-semibold">
                    <span aria-hidden="true">🔒 {unlockIcon(notice.id)} </span>
                    {u ? t('earth.lockedTitle', { name: unlockLabel(notice.id, t, locale), pct: u.pct }) : unlockLabel(notice.id, t, locale)}
                </p>
                {progress ? <p className="mt-1">{t('workshop.missing', { have: formatXp(progress.xp), missing: formatXp(missingXp(notice.id, progress)) })}</p> : null}
                <p className="mt-1 text-terra-mute">{t('workshop.howTo', { cap: DAILY_CAP })}</p>
                <Link href="/" className="mt-2 inline-flex h-11 items-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white">
                    {t('workshop.play')}
                </Link>
            </>
        );
    }
    return (
        <div role="status" className="relative rounded-xl border border-amber-400/60 bg-amber-500/10 p-3 pr-12 text-sm">
            {body}
            <button type="button" onClick={onClose} aria-label={t('planet.close')} className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-terra-mute">
                ✕
            </button>
        </div>
    );
}
