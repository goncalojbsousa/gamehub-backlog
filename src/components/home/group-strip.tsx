'use client';

/**
 * S5 · N1 "Nhóm của bạn": one thin strip (at most 80px) for one of the
 * player's groups: small planet (since A1 its real place in AU, never random), the shared weekly goal and the group
 * streak. The whole strip is one link to the group page. Loaded on demand by
 * group-strip-loader.tsx, never for guests.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { planetImage } from '@/src/lib/planet/themes';
import { stripHref, weekPercent, type StripGroup } from './group-strip-model';

const au = (n: number, locale: string) => {
    try {
        return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    } catch {
        return n.toFixed(2);
    }
};

const nf = (n: number, locale: string) => {
    try {
        return n.toLocaleString(locale);
    } catch {
        return String(n);
    }
};

export function GroupStrip({ group: g }: { group: StripGroup }) {
    const { t, locale } = useLanguage();
    const pct = weekPercent(g);
    const members = t(g.family ? 's5.stripFamily' : 's5.stripFriends', { n: g.members, days: g.daysLeft });
    // A1: the ship sits where the body of its stage really is (AU, heliocentric J2000), never at random.
    const place = g.place ? t('astro.placeShort', { body: t(`j4.stage.${g.place.body}` as TranslationKey), x: au(g.place.au.x, locale), y: au(g.place.au.y, locale), z: au(g.place.au.z, locale) }) : null;
    const meta = place ? `${members} · ${place}` : members;
    const bar = (
        <span
            role="progressbar"
            aria-label={t('s1.weekGoal')}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="block h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        >
            <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
        </span>
    );
    const xpText = g.reached ? t('s1.weekReached') : t('s1.weekXp', { xp: nf(g.xp, locale), goal: nf(g.goal, locale) });

    return (
        <Link
            href={stripHref(g)}
            data-testid="group-strip"
            className="mb-6 flex h-[72px] items-center gap-3 overflow-hidden rounded-xl border border-border_detail bg-color_sec px-3 shadow transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:mb-8 sm:h-20 sm:gap-5 sm:px-4"
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={planetImage(g.theme, 600)} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-full bg-terra-night object-cover sm:h-14 sm:w-14" />

            <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:w-64 sm:flex-none">
                <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-base font-bold text-color_text sm:text-lg">{g.name}</span>
                </span>
                <span className="truncate text-xs text-color_text_sec">{meta}</span>
                {/* Phones: the bar goes under the name, no room for a column. */}
                <span className="mt-1 block sm:hidden" aria-hidden="true">
                    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                    </span>
                </span>
            </span>

            <span className="hidden min-w-0 flex-1 flex-col gap-1.5 sm:flex">
                <span className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="truncate text-color_text_sec">{t('s1.weekGoal')}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-color_text">{xpText}</span>
                </span>
                {bar}
            </span>

            {g.streak > 0 ? (
                <span className="shrink-0 text-sm font-semibold text-orange-600 dark:text-orange-400" title={`${t('s1.streakTitle')}: ${t('s1.streakDays', { n: g.streak })}`}>
                    <span aria-hidden="true">🔥 </span>
                    <span className="sr-only">{t('s1.streakTitle')}: </span>
                    {/* Phones: the number alone, so the line beside it keeps its words. */}
                    <span className="sm:hidden">{g.streak}</span>
                    <span className="hidden sm:inline">{t('s1.streakDays', { n: g.streak })}</span>
                </span>
            ) : null}
            <span aria-hidden="true" className="hidden shrink-0 text-2xl leading-none text-color_accent sm:inline">›</span>
        </Link>
    );
}
