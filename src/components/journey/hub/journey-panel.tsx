'use client';

/**
 * H1 · Trung tâm Hành trình (design v5, màn H1): where the ship is on the ten-stage road, the one
 * challenge open now with its XP and target, the collection, and the way to the Solar System.
 * Used at the top of the group page (`base` = /friends/[id]) and on /journey (`base` = '').
 * One challenge at a time, no countdown, nothing that can be lost (tài liệu 23, mục 4, 12).
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { STAGE_COUNT, stageOf, type StageId } from '@/src/lib/journey/stages';
import { roadOf, stageId, type JourneyPayload } from './model';
import { StageDisc } from './stage-disc';
import { SignalLine } from '@/src/components/orbit-lab/signal-line';

export const stageKey = (id: StageId) => `j3.stage.${id}` as TranslationKey;

export function JourneyPanel({ data, base, passportHref, playHref = '/daily', headingId = 'jr-title' }: { data: JourneyPayload; base: string; passportHref: string; playHref?: string; headingId?: string }) {
    const { t, locale } = useLanguage();
    const fmt = (n: number) => n.toLocaleString(locale);
    const road = roadOf(data);
    const current = data.current;
    const name = (id: StageId) => t(stageKey(id));
    const group = data.ship.kind === 'GROUP';
    const collected = data.stamps.map((s) => stageId(s.stage));

    let challenge: string;
    let detail: string;
    if (current === null) {
        challenge = t('j3.hub.seasonDone');
        detail = t('j3.hub.seasonDoneNote');
    } else if (data.waiting) {
        challenge = t('j3.hub.building', { stage: name(stageId(current)) });
        detail = data.expected ? t('j3.hub.buildingDate', { date: new Date(`${data.expected}T00:00:00+07:00`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric' }) }) : t('j3.hub.buildingSoon');
    } else {
        challenge = current === 1 ? t('j3.hub.challengeEarth') : t('j3.hub.challenge', { stage: name(stageId(current)) });
        detail = group
            ? t('j3.hub.ruleGroup', { xp: fmt(stageOf(current).perPerson), n: Math.min(6, Math.max(2, data.ship.members)) })
            : t('j3.hub.ruleSolo', { xp: fmt(stageOf(current).perPerson) });
    }

    return (
        <section aria-labelledby={headingId} className="@container rounded-lg border border-border_detail bg-color_sec p-4">
            <div className="flex items-baseline justify-between gap-3">
                <h2 id={headingId} className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('j3.hub.title')}</h2>
                <span className="text-xs font-semibold tabular-nums text-color_text_sec">{t('j3.hub.stageOf', { n: Math.min(data.done + 1, STAGE_COUNT), total: STAGE_COUNT })}</span>
            </div>

            <div className="mt-2 flex items-center gap-3">
                {current ? <StageDisc id={stageId(current)} className="h-12 w-12" dim={data.waiting} /> : <StageDisc id="sun" className="h-12 w-12" />}
                <div className="min-w-0">
                    <p className="text-lg font-bold leading-snug text-color_text">{challenge}</p>
                    <p className="text-xs text-color_text_sec">{detail}</p>
                </div>
            </div>
            {/* Phòng thí nghiệm quỹ đạo · "Ánh sáng đi bao lâu": light from the ship's stage, today's true distance. */}
            <SignalLine id={current ? stageId(current) : 'sun'} group={group} />

            {/* After the last stage (the Sun): the way out of the Solar System, to the planets of other stars. */}
            {current === null ? (
                <Link
                    href="/journey/sky"
                    prefetch={false}
                    className="mt-3 flex min-h-12 items-center gap-3 rounded-lg border border-sky-400/50 bg-sky-500/10 px-3 py-2 text-color_text hover:bg-sky-500/20"
                >
                    <span aria-hidden className="text-2xl">🌌</span>
                    <span className="min-w-0">
                        <span className="block font-semibold">{t('exo.next.title')} →</span>
                        <span className="block text-xs text-color_text_sec">{t('exo.next.body')}</span>
                    </span>
                </Link>
            ) : null}

            {current !== null ? (
                <div className="mt-3">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold tabular-nums text-color_text">{t('j3.hub.xp', { have: fmt(data.have), target: fmt(data.target) })}</span>
                        <span className="tabular-nums text-color_text_sec">{data.percent}%</span>
                    </div>
                    <div
                        role="progressbar"
                        aria-label={challenge}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={data.percent}
                        className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
                    >
                        <span className="block h-full rounded-full bg-emerald-500 transition-[width] duration-700 motion-reduce:transition-none" style={{ width: `${data.percent}%` }} />
                    </div>
                </div>
            ) : null}

            <Link
                href={playHref}
                className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
                <span aria-hidden>▶</span> {t('j3.hub.play')}
            </Link>

            <ol aria-label={t('j3.hub.road')} className="mt-4 grid grid-cols-10 gap-1">
                {road.map((s) => (
                    <li key={s.id} className="flex min-w-0 flex-col items-center gap-1" aria-current={s.state === 'current' || s.state === 'waiting' ? 'step' : undefined}>
                        <span className={`relative flex items-center justify-center rounded-full p-0.5 ${s.state === 'current' ? 'ring-2 ring-emerald-500' : s.state === 'waiting' ? 'outline outline-2 outline-dashed outline-amber-500' : ''}`}>
                            <StageDisc id={s.id} className="h-6 w-6 sm:h-7 sm:w-7" dim={s.state === 'later' || s.state === 'waiting'} />
                            {s.state === 'done' ? (
                                <span aria-hidden className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-white">✓</span>
                            ) : null}
                        </span>
                        <span className="sr-only">
                            {s.n}. {name(s.id)}: {t(`j3.road.${s.state}` as TranslationKey)}
                        </span>
                        <span aria-hidden className={`hidden w-full truncate text-center text-[10px] leading-tight @lg:block ${s.state === 'later' ? 'text-color_text_sec' : 'font-semibold text-color_text'}`}>
                            {name(s.id)}
                        </span>
                    </li>
                ))}
            </ol>

            <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('j3.hub.collection')}</h3>
                {collected.length ? (
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {collected.map((id) => (
                            <li key={id}>
                                <Link
                                    href={`${base}/journey/${id}`}
                                    prefetch={false}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border_detail px-3 text-sm text-color_text hover:bg-color_hover"
                                >
                                    <StageDisc id={id} className="h-5 w-5" /> {name(id)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="mt-1 text-sm text-color_text_sec">{t('j3.hub.collectionNone')}</p>
                )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link
                    href={`${base}/journey/system`}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-indigo-400/50 bg-indigo-500/10 px-4 text-sm font-semibold text-color_text hover:bg-indigo-500/20"
                >
                    <span aria-hidden>🪐</span> {t('j3.hub.system')}
                </Link>
                <Link href={`${base}/journey/system/lab`} prefetch={false} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-color_accent hover:underline">
                    <span aria-hidden>🧪</span> {t('tb.lab.short')}
                </Link>
                <Link href="/journey/sky" prefetch={false} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-color_accent hover:underline">
                    <span aria-hidden>🌌</span> {t('exo.link')}
                </Link>
                <Link href={passportHref} prefetch={false} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-color_accent hover:underline">
                    <span aria-hidden>🛂</span> {t('j3.hub.passport')}
                </Link>
            </div>
        </section>
    );
}
