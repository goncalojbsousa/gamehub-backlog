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
                w.setAutoRotate(true);
                // The camera is framed for a wide window; on an upright phone step back so the whole orb fits.
                if (box.current.clientHeight > box.current.clientWidth) w.zoomBy(withMenus ? 1 / 1.5 : 1 / 1.3);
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
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] h-[100dvh] w-full bg-stone-900">
            <div ref={box} className="absolute inset-0 touch-none" />
            {!ready && !failed ? (
                <p className="absolute inset-0 flex items-center justify-center text-sm text-white/80">{t('planet.loading')}</p>
            ) : null}
            {failed ? <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">{t('planet.failed')}</p> : null}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <p className="min-w-0 truncate rounded-full bg-black/45 px-3 py-1.5 text-sm font-semibold text-white">{title}</p>
                <button
                    ref={closeButton}
                    type="button"
                    onClick={onClose}
                    className="pointer-events-auto flex h-11 min-w-11 flex-none items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-stone-900 shadow"
                >
                    {t('planet.close')}
                </button>
            </div>
            {ready && menus ? (
                <div className="absolute inset-x-2 bottom-2 mx-auto max-w-3xl pb-[env(safe-area-inset-bottom)] md:inset-x-4">
                    <div className="relative">
                        <PlanetMenus groupId={menus.groupId} data={menus.data} ship={menus.ship} variant="3d" world={world} state={state} />
                    </div>
                </div>
            ) : ready ? (
                <p className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-xs text-white/80">
                    {t('planet.hint')}
                </p>
            ) : null}
        </div>
    );
}
