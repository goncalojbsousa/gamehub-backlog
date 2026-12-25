'use client';

import Link from '@/src/components/locale-link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { SearchIcon } from '@/src/components/svg/search-icon';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { ASK_VALUES, askValues, readAsk, type AskValue } from '@/src/lib/search/ask';
import { ChipLine } from '@/src/components/study/chip-line';
import { useStudyCopy } from '@/src/components/study/copy';
import { useReducedMotion } from '@/src/components/season/use-season';
import { ChipFlyButton } from '@/src/components/play/chip-launch/fly-button';

/** The chips that start a question, by what they are about. */
const GROUPS: Array<{ key: TranslationKey; values: AskValue[] }> = [
    { key: 'finder.group.mood', values: ['mood.chill', 'mood.thrill'] },
    { key: 'finder.group.time', values: ['time.short', 'time.long'] },
    { key: 'finder.group.company', values: ['company.two', 'company.kid'] },
    { key: 'finder.group.skill', values: ['skill.MEMORY', 'skill.LOGIC', 'skill.MATH', 'skill.LANGUAGE', 'skill.REFLEX', 'skill.CREATIVITY'] },
];
const EXAMPLES: TranslationKey[] = ['finder.example1', 'finder.example2', 'finder.example3', 'finder.example4'];

export const sayKey = (value: AskValue) => `finder.say.${value}` as TranslationKey;
export const searchHref = (question: string) => `/search?term=${encodeURIComponent(question.trim())}`;

/** A small mark for each kind of value: drawn, so it reads the same on every system. */
export function ValueDot({ value }: { value: AskValue | 'topic' | 'near' }) {
    const facet = value.split('.')[0];
    const tone =
        facet === 'mood' ? 'bg-sky-500' : facet === 'time' ? 'bg-amber-500' : facet === 'company' ? 'bg-emerald-500' : facet === 'skill' || facet === 'subject' ? 'bg-indigo-500' : 'bg-color_text_sec';
    return <span aria-hidden className={`inline-block h-2 w-2 shrink-0 rounded-full ${tone}`} />;
}

interface FinderBoxProps {
    term: string;
    /** Other controls of the form (the filter button on tablets). */
    children?: React.ReactNode;
    /** Shown under the box once a search has run: the result count. */
    summary?: React.ReactNode;
}

/**
 * The search box as a place to ask: "chơi gì nhẹ nhàng 5 phút". It still
 * searches titles like before; while the player types it shows what it has
 * understood, and before anything is typed it offers ways to ask.
 */
export function FinderBox({ term, children, summary }: FinderBoxProps) {
    const { t } = useLanguage();
    const c = useStudyCopy();
    const router = useRouter();
    const reduced = useReducedMotion();
    const [text, setText] = useState(term);
    const [focused, setFocused] = useState(false);
    const [example, setExample] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    // Placeholder turns through examples of how to ask, paused while typing.
    useEffect(() => {
        if (reduced || focused || text) return;
        const id = window.setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 3600);
        return () => window.clearInterval(id);
    }, [reduced, focused, text]);

    const extra = useMemo(() => ASK_VALUES.map((v) => [v, t(sayKey(v))] as const), [t]);
    const live = useMemo(() => (text.trim() && text.trim() !== term ? readAsk(text, extra) : null), [text, term, extra]);
    const liveValues = live ? askValues(live) : [];

    const submit = (question: string) => {
        if (question.trim()) router.push(searchHref(question));
    };

    return (
        <div className="frost-chat relative rounded-2xl border border-border_detail bg-color_sec p-5 shadow-lg sm:p-8">
            {/* Chip greets before the first question; after it, Chip answers below, so the box stays short. */}
            {!term && <ChipLine pose="wave" className="mb-3">{c.hello}</ChipLine>}
            <h1 className={`${term ? 'text-xl' : 'text-2xl'} font-bold text-color_text sm:text-3xl lg:text-4xl`}>{t('finder.title')}</h1>
            <p className={`${term ? 'hidden sm:block ' : ''}mt-2 max-w-2xl text-sm text-color_text_sec sm:text-base`}>{t('finder.lead')}</p>

            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    submit(text);
                }}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
                role="search"
            >
                <div className="relative flex-1">
                    <label htmlFor="plan-search-input" className="sr-only">
                        {t('finder.title')}
                    </label>
                    <input
                        ref={inputRef}
                        id="plan-search-input"
                        type="search"
                        enterKeyHint="search"
                        autoComplete="off"
                        maxLength={200}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        placeholder={t(EXAMPLES[example])}
                        className="w-full rounded-xl border border-border_detail bg-color_main p-4 pl-12 text-base text-color_text placeholder-color_text_sec transition-colors focus:border-input_detail focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                    />
                    <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 fill-color_icons" />
                </div>
                <button
                    type="submit"
                    className="w-full rounded-xl bg-color_accent px-8 py-4 font-semibold text-white dark:text-background shadow-lg transition hover:opacity-90 sm:w-auto"
                >
                    {t('search.button')}
                </button>
                <ChipFlyButton className="rounded-xl sm:min-h-14" labelClass="inline" />
                {children}
            </form>

            {/* What the box has understood so far: the answer forms as you type. */}
            <div aria-live="polite" className="min-h-0">
                {liveValues.length > 0 && (
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-color_text_sec">
                        <span>{t('finder.typing')}:</span>
                        {liveValues.map((v) => (
                            <span key={v} className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main px-2.5 py-1 text-xs font-medium text-color_text">
                                <ValueDot value={v} />
                                {v === 'company.kid' && live?.age ? t('finder.kidAge', { age: live.age }) : t(sayKey(v))}
                            </span>
                        ))}
                        {live?.rest && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main px-2.5 py-1 text-xs font-medium text-color_text">
                                <ValueDot value="topic" />“{live.rest}”
                            </span>
                        )}
                    </p>
                )}
            </div>

            {summary}

            {!term && (
                <div className="mt-6 space-y-4">
                    <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('finder.tryAsking')}</p>
                        <ul className="flex flex-wrap gap-2">
                            {EXAMPLES.map((key) => (
                                <li key={key}>
                                    <Link
                                        href={searchHref(t(key))}
                                        className="block rounded-2xl rounded-bl-sm border border-border_detail bg-color_main px-3.5 py-2 text-sm text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                    >
                                        {t(key)}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {GROUPS.map((group) => (
                            <div key={group.key}>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t(group.key)}</p>
                                <ul className="flex flex-wrap gap-2">
                                    {group.values.map((v) => (
                                        <li key={v}>
                                            <Link
                                                href={searchHref(t(sayKey(v)))}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-border_detail bg-color_main px-3 py-1.5 text-sm text-color_text transition hover:border-color_accent hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                            >
                                                <ValueDot value={v} />
                                                {t(sayKey(v))}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
