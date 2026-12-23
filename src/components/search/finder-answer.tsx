'use client';

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useEffect } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, categoryLabel } from '@/src/data/playcombo';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { nextValues, type AskValue } from '@/src/lib/search/ask';
import type { FinderAnswer as Answer, FinderWhy } from '@/src/lib/search/finder';
import { withAnswer, type ClarifyFacet, type ClarifyPlan } from '@/src/lib/search/clarify';
import { Mascot } from '@/src/components/chat/mascot';
import { fill, useStudyCopy } from '@/src/components/study/copy';
import { ValueDot, sayKey, searchHref } from './finder-box';
import { playPath } from '@/src/data/play-path';

/**
 * The finder's answer, laid out as one turn of a conversation: the question
 * as the player wrote it, then what was understood (each point can be dropped),
 * the games with the reason each one was picked, and ways to narrow it down.
 */
export function FinderAnswer({
    term,
    answer,
    planShown,
    asking = null,
    via = 'direct',
}: {
    term: string;
    answer: Answer;
    planShown: boolean;
    /** Doc 38 · one or two questions to ask back instead of guessing a list. */
    asking?: ClarifyPlan | null;
    via?: 'direct' | 'ask' | 'skip';
}) {
    const { t } = useLanguage();
    const c = useStudyCopy();
    const study = answer.study;
    const player = useOptionalPlayer();
    const cards = asking?.cards ?? [];
    const facets = cards.map((c) => c.facet).join(',');
    // Counted without the question's words: which facets were asked, nothing typed.
    useEffect(() => {
        if (!facets) return;
        void player?.record({ kind: 'track', name: 'finder_ask_shown', props: { facets, known: answer.values.length } });
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per question shown
    }, [facets, term]);
    const count = (name: string, props: Record<string, string | number>) => void player?.record({ kind: 'track', name, props });
    const label = (v: AskValue) => (v === 'company.kid' && answer.age ? t('finder.kidAge', { age: answer.age }) : t(sayKey(v)));
    const why = (w: FinderWhy) =>
        w === 'near' ? c.nearWhy : w === 'topic' ? t('finder.why.topic', { topic: answer.rest }) : w.startsWith('skill.') || w.startsWith('subject.') ? t(sayKey(w)) : t(`finder.why.${w}` as TranslationKey);

    // A subject needs little more: the time and, for a child, about how old. Everything else is left alone.
    const next = study ? (['time.short', 'time.long'] as AskValue[]).filter(() => !answer.values.some((v) => v.startsWith('time.'))) : nextValues(answer.values);
    const ages = study && answer.age === null && !answer.values.some((v) => v === 'company.two' || v === 'company.solo') ? AGES : [];

    const [lead, ...rest] = answer.picks;

    return (
        <section aria-labelledby="finder-answer-title" className="space-y-4">
            {/* The question, as it was asked. */}
            <div className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-color_reverse_sec px-4 py-2.5 text-sm font-medium text-color_main sm:text-base">
                    <span className="sr-only">{t('finder.you')}: </span>
                    {term}
                </p>
            </div>

            <div className="flex gap-3">
                <Mascot size={44} className="-mt-1 shrink-0" />
                <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
                    <h2 id="finder-answer-title" className="text-sm font-semibold text-color_text_sec">
                        {t('finder.bot')}
                    </h2>

                    {study ? (
                        <>
                            <p data-testid="study-line" className="mt-1 text-base font-semibold text-color_text">
                                {fill(study.ready ? c.found : answer.picks.length ? c.nearest : c.nothing, { subject: c.names[study.subject] })}
                            </p>
                            {study.soon && study.subject in c.making ? (
                                <p data-testid="study-soon" className="mt-1 text-sm text-color_text_sec">
                                    {fill(c.soon, { game: c.making[study.subject as keyof typeof c.making] })}
                                </p>
                            ) : null}
                        </>
                    ) : cards[0]?.facet === 'subject' ? null : <p className="mt-2 text-color_text">{answer.values.length || answer.rest ? t('finder.understood') : t('finder.ask.unknown')}</p>}
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {answer.values.map((v) => {
                            const left = answer.withoutValue[v] ?? '';
                            return (
                                <li key={v}>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main py-1 pl-3 pr-1 text-sm font-medium text-color_text">
                                        <ValueDot value={v} />
                                        {label(v)}
                                        <Link
                                            href={left.trim() ? searchHref(left) : '/search'}
                                            aria-label={t('finder.remove', { label: label(v) })}
                                            title={t('finder.remove', { label: label(v) })}
                                            className="ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-color_text_sec transition hover:bg-color_hover hover:text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                        >
                                            ×
                                        </Link>
                                    </span>
                                </li>
                            );
                        })}
                        {answer.rest && (
                            <li className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main px-3 py-1 text-sm font-medium text-color_text">
                                <ValueDot value="topic" />“{answer.rest}”
                            </li>
                        )}
                        {/* What is still open: the part of the picture the cards below fill in. */}
                        {cards.length > 0 && cards[0].facet !== 'subject' && (
                            <li className="inline-flex flex-wrap items-center gap-1.5 text-sm text-color_text_sec">
                                <span>{t('finder.ask.open')}</span>
                                {asking!.missing.map((f) => (
                                    <span key={f} className="rounded-full border border-dashed border-border_detail px-3 py-1">
                                        {t(GROUP_KEY[f])}
                                    </span>
                                ))}
                            </li>
                        )}
                    </ul>

                    {cards.length > 0 ? (
                        <div className="mt-4">
                            <p className="text-sm text-color_text_sec">{t('finder.ask.lead')}</p>
                            <div className={`mt-3 grid gap-3 ${cards.length > 1 ? 'lg:grid-cols-2' : ''}`}>
                                {cards.map((card) => (
                                    <fieldset key={card.facet} className="min-w-0 rounded-xl border border-border_detail bg-color_main p-4">
                                        <legend className="sr-only">{t(ASK_KEY[card.facet])}</legend>
                                        <p aria-hidden className="text-base font-semibold text-color_text">
                                            {t(ASK_KEY[card.facet])}
                                        </p>
                                        <ul className="mt-3 flex flex-wrap gap-2">
                                            {card.options.map((v) => (
                                                <li key={v}>
                                                    <Link
                                                        href={`${searchHref(withAnswer(term, t(sayKey(v))))}&via=ask`}
                                                        onClick={() => count('finder_ask_pick', { facet: card.facet, value: v })}
                                                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                                    >
                                                        <ValueDot value={v} />
                                                        {t(sayKey(v))}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </fieldset>
                                ))}
                            </div>
                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <Link
                                    href={`${searchHref(term)}&skip=1`}
                                    onClick={() => count('finder_ask_skip', { facets })}
                                    className="inline-flex min-h-11 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                                >
                                    {t('finder.ask.skip')} →
                                </Link>
                                <Link
                                    href="/search"
                                    className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-color_text_sec underline-offset-4 hover:text-color_text hover:underline"
                                >
                                    {t('finder.reset')}
                                </Link>
                            </div>
                            <p className="mt-4 text-xs text-color_text_sec">{t('finder.note')}</p>
                        </div>
                    ) : (
                    <>
                    {lead ? (
                        <>
                            {study ? null : <p className="mt-4 text-sm text-color_text_sec">
                                {answer.values.length ? t('finder.found', { count: answer.picks.length }) : t('finder.ask.skipped')}
                            </p>}

                            {/* The best fit, large: one tap from the answer to the game. */}
                            <Link
                                href={`${playPath(lead.game.id)}`}
                                onClick={() => count('finder_pick', { gameSlug: lead.game.id, position: 0, via })}
                                className="group mt-3 flex flex-col overflow-hidden rounded-xl border border-border_detail bg-color_main transition hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent sm:flex-row"
                            >
                                <GameCover
                                    src={cardImageUrl(lead.game.image, 480)}
                                    title={lead.game.title}
                                    width={480}
                                    height={360}
                                    className="aspect-[4/3] w-full object-cover sm:w-64"
                                    draggable={false}
                                />
                                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wide text-color_text_sec">{categoryLabel(lead.game.category, t)}</p>
                                        <h3 className="mt-1 text-xl font-bold text-color_text">{lead.game.title}</h3>
                                        <Reasons items={lead.why.map((w) => ({ w, text: why(w) }))} />
                                    </div>
                                    <span className="self-start rounded-full bg-color_reverse_sec px-5 py-2 text-sm font-semibold text-color_main transition group-hover:bg-color_reverse">
                                        ▶ {t('finder.playFirst')}
                                    </span>
                                </div>
                            </Link>

                            {rest.length > 0 && (
                                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                                    {rest.map((pick, i) => (
                                        <li key={pick.game.id}>
                                            <Link
                                                href={`${playPath(pick.game.id)}`}
                                                onClick={() => count('finder_pick', { gameSlug: pick.game.id, position: i + 1, via })}
                                                className="group block h-full overflow-hidden rounded-lg border border-border_detail bg-color_main transition-transform duration-200 hover:-translate-y-1 hover:border-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent motion-reduce:transition-none"
                                            >
                                                <GameCover
                                                    src={cardImageUrl(pick.game.image, 320)}
                                                    title={pick.game.title}
                                                    width={320}
                                                    height={240}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="aspect-[4/3] w-full object-cover"
                                                    draggable={false}
                                                />
                                                <span className="line-clamp-1 block px-2 pt-2 text-sm font-semibold text-color_text">{pick.game.title}</span>
                                                <span className="block px-2 pb-2">
                                                    <Reasons items={pick.why.slice(0, 2).map((w) => ({ w, text: why(w) }))} small />
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </>
                    ) : study ? null : (
                        <p className="mt-4 text-color_text">{t('finder.none')}</p>
                    )}

                    {planShown && (
                        <p className="mt-4 text-sm text-color_text">
                            <a href="#game-plan" className="font-semibold underline decoration-color_accent underline-offset-4">
                                {t('finder.planBelow')}
                            </a>
                        </p>
                    )}

                    {study?.ready && !planShown && !answer.values.includes('path.on') && (
                        <Link href={searchHref(`${term}, ${t(sayKey('path.on'))}`)} className="mt-4 inline-flex min-h-11 items-center rounded-full border border-border_detail bg-color_sec px-5 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent">
                            {c.makePlan} →
                        </Link>
                    )}

                    {(next.length > 0 || ages.length > 0) && (
                        <div className="mt-5 border-t border-border_detail pt-4">
                            <p className={study ? 'mb-2 text-sm text-color_text_sec' : 'mb-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec'}>{study ? c.tellMore : t('finder.more')}</p>
                            <ul className="flex flex-wrap gap-2">
                                {ages.map(([from, to]) => (
                                    <li key={from}>
                                        <Link href={searchHref(`${term}, ${fill(c.ages, { from, to })}`)} className={MORE}>
                                            <span aria-hidden className="text-color_text_sec">+</span>
                                            {fill(c.ages, { from, to })}
                                        </Link>
                                    </li>
                                ))}
                                {next.slice(0, 4).map((v) => (
                                    <li key={v}>
                                        <Link
                                            href={searchHref(`${term}, ${t(sayKey(v))}`)}
                                            className={MORE}
                                        >
                                            <span aria-hidden className="text-color_text_sec">+</span>
                                            {t(sayKey(v))}
                                        </Link>
                                    </li>
                                ))}
                                <li>
                                    <Link
                                        href="/search"
                                        className="inline-flex items-center rounded-full px-3 py-1.5 text-sm text-color_text_sec underline-offset-4 hover:text-color_text hover:underline"
                                    >
                                        {t('finder.reset')}
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    )}

                    <p className="mt-4 text-xs text-color_text_sec">{t('finder.note')}</p>
                    </>
                    )}
                </div>
            </div>
        </section>
    );
}

const MORE = 'inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main px-3 py-1.5 text-sm text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';
/** Broad bands, never an exact age (doc 38). A child's band only hides games above it. */
const AGES = [[6, 8], [9, 11], [12, 15]] as const;

/** The question each card asks, and the short name of what is still open. */
const ASK_KEY: Record<ClarifyFacet, TranslationKey> = { company: 'finder.ask.company', mood: 'finder.ask.mood', time: 'finder.ask.time', subject: 'finder.ask.subject' };
const GROUP_KEY: Record<ClarifyFacet, TranslationKey> = { company: 'finder.group.company', mood: 'finder.group.mood', time: 'finder.group.time', subject: 'finder.group.subject' };

function Reasons({ items, small = false }: { items: Array<{ w: FinderWhy; text: string }>; small?: boolean }) {
    return (
        <ul className={`flex flex-col ${small ? 'mt-1 gap-0.5 text-xs' : 'mt-2 gap-1 text-sm'} text-color_text_sec`}>
            {items.map(({ w, text }) => (
                <li key={w} className="flex items-center gap-1.5">
                    <ValueDot value={w} />
                    <span className="line-clamp-1">{text}</span>
                </li>
            ))}
        </ul>
    );
}
