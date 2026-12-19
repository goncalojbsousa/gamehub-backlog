import type { StageId } from '@/src/lib/journey/stages';
import { discUrl } from '@/src/components/journey/solar/surface-image';
import { discStyle } from './model';

/**
 * A stage drawn as its real body: a 160 px lit ball made from the NASA / Solar System Scope surface
 * picture (tools/planets/solar.mjs, about 3 kB each), Saturn with its rings. The CSS sphere stays
 * underneath, so the disc is never empty while the picture loads or if it does not.
 */
export function StageDisc({ id, className = 'h-8 w-8', dim = false }: { id: StageId; className?: string; dim?: boolean }) {
    const ringed = id === 'saturn';
    return (
        <span aria-hidden className={`relative inline-block flex-none ${className}`}>
            {/* Saturn's picture is wider than the planet (the rings): the fallback ball is drawn at the planet's size. */}
            <span
                className={`absolute rounded-full ${ringed ? 'inset-[28%]' : 'inset-[4%]'} ${dim ? 'opacity-45 saturate-50' : ''} ${id === 'sun' && !dim ? 'shadow-[0_0_18px_rgba(249,115,22,0.7)]' : ''}`}
                style={{ background: discStyle(id) }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- 3 kB WebP made for this size: the image optimiser has nothing to add */}
            <img
                src={discUrl(id)}
                alt=""
                width={160}
                height={160}
                loading="lazy"
                decoding="async"
                draggable={false}
                className={`absolute inset-0 h-full w-full select-none ${dim ? 'opacity-50 saturate-50' : ''}`}
            />
        </span>
    );
}
