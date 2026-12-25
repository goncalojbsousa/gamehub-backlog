'use client';

/**
 * Full-screen 3D planet, loaded only after "Xem 3D" is tapped. The scene is the 3D Pocket
 * World terrarium (src/features/pocket-world): the player can turn and zoom it, not edit it.
 * On the group's own page (`menus`) it shows the group's saved Earth under the real sky and
 * every menu of the terrarium, each with its padlock (planet-menus.tsx).
 */

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { terrariumSky } from '@/src/lib/planet/workshop-earth';
import { PlanetMenus, initialWorldState, type PocketWorldController, type WorldState } from './planet-menus';
import type { StageMenus } from './planet-stage';

export default function PlanetViewer3d({ themeId, title, onClose, menus }: { themeId: string; title: string; onClose: () => void; menus?: StageMenus }) {
    const { t } = useLanguage();
    const box = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);
    const [world, setWorld] = useState<PocketWorldController | null>(null);
    const [state, setState] = useState<WorldState>(initialWorldState);
    // The planet turns by itself until the player stops it, as in the source's view menu.
    // Someone who asked their device for less motion starts with it still.
    const [spinning, setSpinning] = useState(true);
    const saved = menus?.data?.saved ?? null;
    const withMenus = Boolean(menus);

    useEffect(() => {
        let dispose: (() => void) | null = null;
        let cancelled = false;
        import('@/src/features/pocket-world/three/PocketWorldScene')
            .then(({ PocketWorldController }) => {
                if (cancelled || !box.current) return;
                const w = new PocketWorldController(box.current, withMenus ? setState : () => {}, { localSpacePlanets: false });
                w.setReadOnly(true);
                w.setWorldTheme(themeId as Parameters<typeof w.setWorldTheme>[0], !saved?.name);
                if (withMenus && themeId === 'earth') {
                    // The group's own Earth, as the workshop shows it: its saved taps and the real sky.
                    w.setShowCoordinateAxes(false);
                    w.setRealSky(() => terrariumSky(new Date()));
                    if (saved) {
                        if (saved.name) setState((s) => ({ ...s, planetName: saved.name }));
                        w.replaySurfaceActions(saved.actions);
                        if (saved.time !== 'auto') w.setTimeMode(saved.time);
                    }
                }
                const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
                w.setAutoRotate(!still);
                setSpinning(!still);
                // The camera is framed for a wide window; on an upright phone step back so the whole orb fits.
                // A wide window steps back a little too, so the whole glass shows above the menu dock.
                if (box.current.clientHeight > box.current.clientWidth) w.zoomBy(withMenus ? 1 / 1.5 : 1 / 1.3);
                else w.zoomBy(1 / 1.15);
                dispose = () => w.dispose();
                setWorld(w);
                setReady(true);
            })
            .catch(() => setFailed(true));
        return () => {
            cancelled = true;
            dispose?.();
            setWorld(null);
        };
        // The saved world is read once, when the view opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [themeId, withMenus]);

    useEffect(() => {
        closeButton.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            // A menu sheet open: Escape closes the sheet first (it listens too).
            if (e.key === 'Escape' && !document.querySelector('[data-planet-sheet]')) onClose();
        };
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    return (
        <div role="dialog" aria-modal="true" aria-label={title} className="terra-scope fixed inset-0 z-[60] h-[100dvh] w-full bg-terra-night">
            <div ref={box} className="absolute inset-0 touch-none" />
            {!ready && !failed ? (
                <p className="absolute inset-0 flex items-center justify-center">
                    <span className="flex items-center gap-2 rounded-xl border border-terra-line-strong bg-terra-paper/95 px-4 py-2 text-sm font-medium text-terra-ink shadow-xl">
                        <span aria-hidden="true" className="h-3 w-3 animate-pulse rounded-full bg-terra-moss motion-reduce:animate-none" />
                        {t('planet.loading')}
                    </span>
                </p>
            ) : null}
            {failed ? (
                <p className="absolute inset-0 flex items-center justify-center px-6 text-center">
                    <span className="rounded-xl border border-terra-line-strong bg-terra-paper px-4 py-3 text-sm text-terra-ink shadow-xl">{t('planet.failed')}</span>
                </p>
            ) : null}
            {/* The source's top bar: one paper label in the middle; closing sits apart on the right. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-start gap-3 p-3 pr-32 pt-[max(0.75rem,env(safe-area-inset-top))] sm:justify-center sm:px-32 md:px-48">
                <p className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-terra-line-strong bg-terra-paper/95 px-3 py-2 text-terra-ink shadow-lg">
                    <span aria-hidden="true" className="text-sm leading-none">🪐</span>
                    <span className="truncate text-sm font-semibold">{title}</span>
                </p>
                {ready ? (
                    <button
                        type="button"
                        aria-pressed={!spinning}
                        onClick={() => {
                            const next = !spinning;
                            world?.setAutoRotate(next);
                            setSpinning(next);
                        }}
                        className="pointer-events-auto absolute right-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.25rem)] flex h-11 min-w-11 flex-none items-center justify-center gap-1.5 rounded-xl border border-terra-line-strong bg-terra-paper/95 px-4 text-sm font-semibold text-terra-ink shadow-xl hover:bg-terra-paper md:left-3 md:right-auto md:top-[max(0.75rem,env(safe-area-inset-top))]"
                    >
                        <span aria-hidden="true">{spinning ? '❚❚' : '⟳'}</span>
                        {t(spinning ? 'planet.spinStop' : 'planet.spinStart')}
                    </button>
                ) : null}
                <button
                    ref={closeButton}
                    type="button"
                    onClick={onClose}
                    className="pointer-events-auto absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex h-11 min-w-11 flex-none items-center justify-center gap-1.5 rounded-xl bg-terra-ink px-4 text-sm font-semibold text-terra-raised shadow-xl hover:opacity-90"
                >
                    <span aria-hidden="true">✕</span>
                    {t('planet.close')}
                </button>
            </div>
            {ready && menus ? (
                <div className="absolute inset-x-2 bottom-2 pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:bottom-auto md:right-3 md:top-[4.5rem] md:pb-0">
                    <div className="relative">
                        <PlanetMenus groupId={menus.groupId} data={menus.data} ship={menus.ship} variant="3d" world={world} state={state} />
                    </div>
                </div>
            ) : ready ? (
                <p className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                    <span className="rounded-xl border border-terra-line-strong bg-terra-paper/90 px-3 py-1.5 text-center text-xs text-terra-mute shadow-lg">{t('planet.hint')}</span>
                </p>
            ) : null}
        </div>
    );
}
