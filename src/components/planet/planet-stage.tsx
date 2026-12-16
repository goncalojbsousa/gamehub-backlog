'use client';

/**
 * A group's planet: the HD picture rendered from the 3D scene shows at once on every
 * device; a device that can carry the scene also gets "Xem 3D", which loads it on tap.
 */

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { planetImage, planetName, type PlanetTheme } from '@/src/lib/planet/themes';
import { canRender3d } from './can-render-3d';

const PlanetViewer3d = dynamic(() => import('./planet-viewer-3d'), { ssr: false });

export function PlanetStage({ theme, groupName }: { theme: PlanetTheme; groupName: string }) {
    const { t, locale } = useLanguage();
    const [can3d, setCan3d] = useState(false);
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    const name = planetName(theme, locale);

    useEffect(() => setCan3d(canRender3d()), []);

    return (
        <figure className="relative overflow-hidden rounded-2xl border border-border_detail bg-stone-900">
            {/* Pre-sized WebP from tools/planets/shoot.mjs: the image optimiser has nothing to add. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={planetImage(theme.id, 600)}
                srcSet={`${planetImage(theme.id, 600)} 600w, ${planetImage(theme.id, 1200)} 1200w`}
                sizes="(min-width: 672px) 640px, 100vw"
                width={600}
                height={600}
                alt={t('planet.alt', { name, group: groupName })}
                decoding="async"
                fetchPriority="high"
                className="aspect-square w-full object-cover sm:aspect-[16/10]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
                <span className="min-w-0 text-white">
                    <span className="block text-xs text-white/80">{t('planet.label')}</span>
                    <span className="block truncate text-base font-semibold">{name}</span>
                </span>
                {can3d ? (
                    <button
                        type="button"
                        onClick={() => setOpen(true)}
                        className="flex h-11 flex-none items-center rounded-full bg-white px-4 text-sm font-semibold text-stone-900 shadow"
                    >
                        {t('planet.view3d')}
                    </button>
                ) : null}
            </figcaption>
            {open ? <PlanetViewer3d themeId={theme.id} title={`${groupName} · ${name}`} onClose={close} /> : null}
        </figure>
    );
}
