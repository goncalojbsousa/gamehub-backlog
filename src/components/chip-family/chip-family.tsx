'use client';

/**
 * Họ nhà Cún, Chip's family (docs/nghiep-vu/42-ho-nha-cun.md).
 *
 * - `section`: the block at the end of /chip: four generation rows of small portraits and a link
 *   to the full page. Lazy-loaded below Chip's phone, so the phone's first screen is unchanged.
 * - `page`: /chip/family. On laptops the tree drawing sits in a sticky column beside everyone's
 *   card; on phones the tree is left out (too small to read at 390 px) and the cards stack by
 *   generation, two per row, nothing scrolls sideways.
 *
 * Plain SVG and <img>, no library (docs/research/linh-vat-chip-open-source.md mục 5). Fixed
 * content: nothing to unlock, buy or win, no reminder, no streak.
 */

import Link from '@/src/components/locale-link';
import { FAMILY, TREE_LINES, TREE_VIEWBOX, portraitUrl, type FamilyMember } from './data';
import { useFamilyCopy, type FamilyCopy } from './copy';

const GENS = [1, 2, 3, 4] as const;

function Portrait({ m, size, label }: { m: FamilyMember; size: number; label?: string }) {
    return (
        // eslint-disable-next-line @next/next/no-img-element -- a 3 kB SVG drawn for this size
        <img
            src={portraitUrl(m.id)}
            alt={label ?? ''}
            width={size}
            height={size}
            loading="lazy"
            decoding="async"
            className="shrink-0 rounded-full bg-color_sec"
            style={{ width: size, height: size, boxShadow: `0 0 0 3px ${m.accent}` }}
        />
    );
}

function Tree({ c }: { c: FamilyCopy }) {
    return (
        <svg viewBox={TREE_VIEWBOX} role="img" aria-label={c.treeLabel} className="h-auto w-full">
            {TREE_LINES.map((d) => (
                <path key={d} d={d} className="stroke-zinc-300 dark:stroke-zinc-600" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {FAMILY.map((m) => {
                const [x, y] = m.at;
                const r = m.gen === 4 ? 46 : 60;
                return (
                    <g key={m.id}>
                        <circle cx={x} cy={y} r={r} className="fill-zinc-100 dark:fill-zinc-800" stroke={m.id === 'chip' ? '#FBBF24' : m.accent} strokeWidth="5" />
                        <image href={portraitUrl(m.id)} x={x - r + 4} y={y - r + 4} width={(r - 4) * 2} height={(r - 4) * 2} />
                        <text
                            x={x}
                            y={y + r + 28}
                            textAnchor="middle"
                            className="fill-color_text"
                            style={{ font: '700 23px system-ui, sans-serif', paintOrder: 'stroke' }}
                        >
                            {c.members[m.id].name}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}

function MemberCard({ m, c }: { m: FamilyMember; c: FamilyCopy }) {
    const t = c.members[m.id];
    return (
        <li className="flex flex-col items-center gap-2 rounded-xl border border-border_detail bg-color_main p-3 text-center sm:flex-row sm:items-start sm:text-left">
            <Portrait m={m} size={64} />
            <div className="min-w-0">
                <p className="font-bold text-color_text">{t.name}</p>
                <p className="mt-0.5 text-sm text-color_text_sec">{t.trait}</p>
                <p className="mt-1 text-sm text-color_text">{t.role}</p>
            </div>
        </li>
    );
}

export function ChipFamily({ variant }: { variant: 'section' | 'page' }) {
    const c = useFamilyCopy();

    if (variant === 'section') {
        return (
            <section aria-labelledby="chip-family-title" data-testid="chip-family" className="container mx-auto max-w-5xl px-3 pb-12 sm:px-4 lg:px-8">
                <div className="rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-6">
                    <h2 id="chip-family-title" className="text-xl font-bold text-color_text">
                        {c.title}
                    </h2>
                    <p className="mt-1 text-sm text-color_text_sec">{c.intro}</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {GENS.map((g) => (
                            <div key={g}>
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{c.gens[g - 1]}</h3>
                                <ul className="mt-2 flex flex-wrap gap-3">
                                    {FAMILY.filter((m) => m.gen === g).map((m) => (
                                        <li key={m.id} className="flex w-16 flex-col items-center gap-1 text-center">
                                            <Portrait m={m} size={48} />
                                            <span className="text-xs leading-tight text-color_text">{c.members[m.id].name}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <Link
                        href="/chip/family"
                        className="mt-5 inline-flex min-h-11 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                    >
                        {c.seeAll} ›
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <div data-testid="chip-family" className="container mx-auto max-w-6xl px-3 pb-12 sm:px-4 lg:px-8">
            <Link href="/chip" className="inline-flex min-h-11 items-center text-sm text-color_text_sec hover:text-color_text">
                ‹ {c.back}
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
            <p className="mt-1 max-w-2xl text-color_text_sec">{c.intro}</p>
            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                <div className="hidden rounded-2xl border border-border_detail bg-color_sec p-4 md:block lg:sticky lg:top-24 lg:self-start">
                    <Tree c={c} />
                </div>
                <div className="flex flex-col gap-5">
                    {GENS.map((g) => (
                        <section key={g} aria-labelledby={`chip-family-gen-${g}`}>
                            <h2 id={`chip-family-gen-${g}`} className="text-sm font-semibold uppercase tracking-wide text-color_text_sec">
                                {c.gens[g - 1]}
                            </h2>
                            <ul className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-1">
                                {FAMILY.filter((m) => m.gen === g).map((m) => (
                                    <MemberCard key={m.id} m={m} c={c} />
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </div>
    );
}
