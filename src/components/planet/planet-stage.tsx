'use client';

/**
 * A group's planet: the HD picture rendered from the 3D scene shows at once on every
 * device; a device that can carry the scene also gets "Xem 3D", which loads it on tap.
 * On the group's own page (`menus`), the 3D view carries every menu of the terrarium too
 * (planet-menus.tsx); the page may hold the open state (`view3d`) so a menu can open it.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { planetImage, planetName, type PlanetTheme } from '@/src/lib/planet/themes';
import { canRender3d } from './can-render-3d';
import { CubeIcon } from './cube-icon';
import type { PlanetMenuData, StageShip } from './planet-menus';

const PlanetViewer3d = dynamic(() => import('./planet-viewer-3d'), { ssr: false });

export interface StageMenus {
    groupId: string;
    data: PlanetMenuData | null;
    ship: StageShip | null;
}

export function PlanetStage({
    theme,
    groupName,
    menus,
    view3d,
    onView3d,
}: {
    theme: PlanetTheme;
    groupName: string;
    menus?: StageMenus;
    /** Controlled "Xem 3D" (the group page opens it from its menus too). */
    view3d?: boolean;
    onView3d?: (open: boolean) => void;
}) {
    const { t, locale } = useLanguage();
    const [can3d, setCan3d] = useState(false);
    const [own, setOwn] = useState(false);
    const open = view3d ?? own;
    const setOpen = onView3d ?? setOwn;
    const close = useCallback(() => setOpen(false), [setOpen]);
    const open3d = useCallback(() => setOpen(true), [setOpen]);
    const name = planetName(theme, locale);

    useEffect(() => setCan3d(canRender3d()), []);

    return (
        <figure className="terra-panel relative overflow-hidden rounded-2xl border border-terra-line-strong bg-terra-night">
            {/* Pre-sized WebP from tools/planets/shoot.mjs (16:10, the whole glass orb): the image optimiser has nothing to add. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={planetImage(theme.id, 600)}
                srcSet={`${planetImage(theme.id, 600)} 600w, ${planetImage(theme.id, 1200)} 1200w`}
                sizes="(min-width: 1280px) 50vw, (min-width: 672px) 640px, 100vw"
                width={1200}
                height={750}
                alt={t('planet.alt', { name, group: groupName })}
                decoding="async"
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]"
            />
            {/* The source's soft room light: a warm glow from the window side, a plum vignette at the edges. */}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_42%,transparent_55%,rgb(23_19_29/0.65)_100%)]" />
            {/* The source's top bar: a small paper label in the middle of the top edge. */}
            <figcaption className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3">
                <span className="flex max-w-full items-center gap-2 rounded-xl border border-terra-line-strong bg-terra-paper/95 px-3 py-1.5 text-terra-ink shadow-lg">
                    <span aria-hidden="true" className="text-sm leading-none">🪐</span>
                    <span className="truncate text-xs font-semibold">{name}</span>
                    <span className="hidden truncate text-[11px] text-terra-mute sm:inline">· {t('planet.label')}</span>
                </span>
            </figcaption>
            {can3d ? (
                <button
                    type="button"
                    onClick={open3d}
                    className="absolute bottom-3 right-3 flex h-11 items-center gap-2 rounded-xl border border-terra-line-strong bg-terra-paper/95 px-3.5 text-sm font-semibold text-terra-ink shadow-xl transition-colors hover:bg-terra-sunk active:scale-95"
                >
                    <CubeIcon className="h-4 w-4 text-terra-moss" />
                    {t('planet.view3d')}
                </button>
            ) : null}
            {open ? <PlanetViewer3d themeId={theme.id} title={`${groupName} · ${name}`} onClose={close} menus={menus} /> : null}
        </figure>
    );
}
