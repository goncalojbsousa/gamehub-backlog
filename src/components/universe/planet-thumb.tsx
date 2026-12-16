/** A planet picture from public/planets (pre-sized WebP), loaded lazily: lists and cards only. */

import { planetImage } from '@/src/lib/planet/themes';

export function PlanetThumb({ theme, size = 56, eager = false }: { theme: string; size?: number; eager?: boolean }) {
    return (
        // Pre-sized WebP from tools/planets/shoot.mjs: the image optimiser has nothing to add.
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={planetImage(theme, 600)}
            alt=""
            width={size}
            height={size}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="flex-none rounded-xl bg-slate-900 object-cover"
            style={{ width: size, height: size }}
        />
    );
}
