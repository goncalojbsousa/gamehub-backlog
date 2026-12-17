'use client';

/**
 * J4 · H6: the 10-stage road of the 9K map and a ship's stamps. Plain HTML and CSS
 * (no three.js, no pictures): a coloured dot per stage, the number of ships on it,
 * and "Tàu đang được chế tạo" for a stage whose content is not out yet.
 * Totals only: no group or player is named here.
 */

import { useLanguage } from '@/src/context/languageContext';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { STOP_COLOUR, type StageStop, type StopId } from '@/src/lib/universe/rules';
import { STOP_IDS, useStopName } from './stage-name';

export { useStopName };

function Dot({ id, size, dim = false }: { id: StopId; size: number; dim?: boolean }) {
    const c = STOP_COLOUR[id];
    return (
        <span
            aria-hidden
            className={`inline-block flex-none rounded-full ${dim ? 'opacity-40' : ''}`}
            style={{
                width: size,
                height: size,
                background: id === 'finished' ? `conic-gradient(${c}, #f472b6, #60a5fa, ${c})` : `radial-gradient(circle at 35% 30%, #fff8 0%, ${c} 45%, ${c} 70%, #0006 100%)`,
                boxShadow: id === 'sun' ? `0 0 ${Math.round(size / 2)}px ${c}` : undefined,
            }}
        />
    );
}

export function StageRoad({ stops, ships }: { stops: StageStop[]; ships: number }) {
    const { t, locale } = useLanguage();
    const name = useStopName();
    const num = (n: number) => n.toLocaleString(locale);
    const date = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' });

    return (
        <section aria-labelledby="uv-road" className="rounded-2xl bg-[linear-gradient(180deg,#0f172a_0%,#1e1b4b_100%)] p-4 text-white sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="uv-road" className="text-lg font-bold">{t('j4.universe.road')}</h2>
                <p className="text-sm text-white/80">{t('j4.universe.total', { n: num(ships) })}</p>
            </div>
            <ol className="relative mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-11 lg:gap-2">
                {/* The road behind the dots on a laptop. */}
                <span aria-hidden className="pointer-events-none absolute inset-x-6 top-[26px] hidden h-0.5 bg-gradient-to-r from-sky-400/60 via-white/25 to-violet-400/60 lg:block" />
                {stops.map((s) => {
                    const waiting = !s.released;
                    const last = s.n > STAGE_COUNT;
                    return (
                        <li
                            key={s.n}
                            title={waiting ? t('j4.universe.building') : undefined}
                            className={`relative flex min-h-12 min-w-0 items-center gap-1.5 rounded-xl px-2 py-1.5 lg:flex-col lg:gap-1 lg:bg-transparent lg:px-0.5 lg:py-0 lg:text-center ${s.total ? 'bg-white/10' : 'bg-white/5'}`}
                        >
                            <span className="flex h-7 w-7 flex-none items-center justify-center lg:h-[52px] lg:w-[52px]">
                                <Dot id={s.id} size={s.id === 'sun' ? 26 : s.id === 'moon' || s.id === 'mercury' ? 18 : 22} dim={waiting && !s.total} />
                            </span>
                            <span className="min-w-0 flex-1 lg:order-3 lg:w-full lg:flex-none">
                                <span className="block truncate text-[11px] leading-tight text-white/60">{last ? '\u00a0' : t('j4.universe.stageNo', { n: s.n })}</span>
                                <span className="block break-words text-[13px] font-semibold leading-tight sm:text-sm lg:text-xs">{name(s.n)}</span>
                                {waiting ? (
                                    <span className="block truncate text-[11px] leading-tight text-amber-200/90">
                                        {s.expected ? t('j4.universe.expected', { date: date(s.expected) }) : t('j4.universe.buildingShort')}
                                    </span>
                                ) : null}
                            </span>
                            <span className="flex-none text-right lg:order-2 lg:text-center">
                                <span className={`block text-sm font-bold leading-tight tabular-nums sm:text-base lg:text-lg ${s.total ? '' : 'text-white/50'}`}>{num(s.total)}</span>
                                <span className="block text-[11px] leading-tight text-white/70">{t('j4.universe.ships')}</span>
                            </span>
                        </li>
                    );
                })}
            </ol>
            <p className="mt-3 text-xs text-white/70">{t('j4.universe.roadNote')}</p>
        </section>
    );
}

/** Ten stamps in a row: filled once the stage is done, a ring on the stage the ship is on. */
export function Stamps({ done, className = '' }: { done: number; className?: string }) {
    const { t } = useLanguage();
    return (
        <span role="img" aria-label={t('j4.universe.stamps', { done, all: STAGE_COUNT })} className={`inline-flex items-center gap-1 ${className}`}>
            {STOP_IDS.slice(0, STAGE_COUNT).map((id, i) => {
                const has = i < done;
                const here = i === done;
                return (
                    <span
                        key={id}
                        aria-hidden
                        className={`inline-block h-3 w-3 rounded-full border ${here ? 'border-amber-400 ring-2 ring-amber-400/40' : has ? 'border-transparent' : 'border-border_detail'}`}
                        style={has ? { background: STOP_COLOUR[id] } : undefined}
                    />
                );
            })}
        </span>
    );
}
