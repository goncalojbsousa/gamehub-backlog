'use client';

/** The quiz hub of /chip/quiz: filter by kind, open any quiz, see this device's points and badges and the shared numbers. */
import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { readSolved } from '@/src/lib/quiz/solved';
import { BADGE_IDS, earnedBadges, readScores, type BadgeId, type QuizScores } from '@/src/lib/quiz/scores';
import { summary, type QuizTotals } from '@/src/lib/quiz/stats';

export interface QuizCard {
    id: string;
    href: string;
    title: string;
    image: string;
    group: string;
}

export interface QuizHubCopy {
    title: string;
    /** {n} and {total} */
    progress: string;
    local: string;
    done: string;
    /** {n} */
    questions: string;
    points: string;
    badges: string;
    average: string;
    attempts: string;
    earned: string;
    badge: Record<BadgeId, string>;
}

const BADGE_ICONS: Record<BadgeId, string> = { first: '🌱', ten: '📘', thirty: '📚', all: '🏆', perfect: '⭐', perfectTen: '🌟', puzzle: '🧩', arcade: '🕹️', quiz: '💡', other: '🧭' };

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

export function QuizHub({ cards, groups, copy, locale }: { cards: (QuizCard & { count: number })[]; groups: { id: string; label: string }[]; copy: QuizHubCopy; locale: string }) {
    const [group, setGroup] = useState('all');
    const [solved, setSolved] = useState<string[]>([]);
    // Read after the first paint: the server does not know what this device finished.
    useEffect(() => setSolved(readSolved()), []);
    const [scores, setScores] = useState<QuizScores>({});
    useEffect(() => setScores(readScores()), []);
    const [totals, setTotals] = useState<QuizTotals>({});
    useEffect(() => {
        fetch('/api/quiz/stats')
            .then((r) => (r.ok ? (r.json() as Promise<QuizTotals>) : {}))
            .then(setTotals)
            .catch(() => {});
    }, []);
    const points = cards.reduce((n, c) => n + Math.min(scores[c.id]?.best ?? 0, c.count), 0);
    const maxPoints = cards.reduce((n, c) => n + c.count, 0);
    const badges = earnedBadges(cards, solved, scores);
    const shared = summary(Object.values(totals));
    const tiles = [
        { id: 'points', label: copy.points, value: `${points}/${maxPoints}` },
        { id: 'badges', label: copy.badges, value: `${badges.length}/${BADGE_IDS.length}` },
        { id: 'average', label: copy.average, value: shared ? `${shared.average.toLocaleString(locale)}/3` : '–' },
        { id: 'attempts', label: copy.attempts, value: shared ? shared.attempts.toLocaleString(locale) : '–' },
    ];
    const finished = cards.filter((c) => solved.includes(c.id)).length;

    return (
        <section aria-labelledby="quiz-hub" className="mt-10">
            <h2 id="quiz-hub" className="text-2xl font-bold text-color_text">{copy.title}</h2>
            <p className="mt-2 font-semibold text-color_text" data-testid="quiz-progress">
                {copy.progress.replace('{n}', String(finished)).replace('{total}', String(cards.length))}
            </p>
            <div role="progressbar" aria-labelledby="quiz-hub" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={finished} className="mt-2 h-2 overflow-hidden rounded-full bg-color_hover">
                <div className="h-full rounded-full bg-color_accent" style={{ width: `${(finished / Math.max(1, cards.length)) * 100}%` }} />
            </div>
            <p className="mt-1 text-sm text-color_text_sec">{copy.local}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {tiles.map((tile) => (
                    <div key={tile.id} data-testid={`quiz-stat-${tile.id}`} className="flex flex-col-reverse justify-end rounded-xl border border-border_detail bg-color_sec p-3">
                        <dt className="text-sm text-color_text_sec">{tile.label}</dt>
                        <dd className="text-2xl font-bold text-color_text">{tile.value}</dd>
                    </div>
                ))}
            </dl>
            <ul aria-label={copy.badges} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {BADGE_IDS.map((id) => {
                    const has = badges.includes(id);
                    return (
                        <li key={id} data-testid="quiz-badge" data-earned={has} className={`flex items-center gap-2 rounded-lg border p-2 text-sm ${has ? 'border-2 border-color_accent bg-color_sec font-bold text-color_text' : 'border-dashed border-border_detail text-color_text_sec'}`}>
                            <span aria-hidden="true" className={`text-xl ${has ? '' : 'opacity-40 grayscale'}`}>{BADGE_ICONS[id]}</span>
                            <span>{copy.badge[id]}{has ? <span className="sr-only"> ({copy.earned})</span> : null}</span>
                        </li>
                    );
                })}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
                {groups.map((g) => (
                    <button
                        key={g.id}
                        type="button"
                        aria-pressed={group === g.id}
                        onClick={() => setGroup(g.id)}
                        className={`min-h-11 rounded-full border border-border_detail px-4 text-sm font-semibold ${FOCUS} ${group === g.id ? 'bg-color_reverse text-background' : 'bg-color_sec text-color_text'}`}
                    >
                        {g.label}
                    </button>
                ))}
            </div>

            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {cards
                    .filter((c) => group === 'all' || c.group === group)
                    .map((c) => (
                        <li key={c.id}>
                            <Link href={c.href} prefetch={false} data-testid="quiz-card" className={`flex h-full flex-col overflow-hidden rounded-xl border border-border_detail bg-color_sec hover:border-color_accent ${FOCUS}`}>
                                {/* eslint-disable-next-line @next/next/no-img-element -- the covers already ship a 320px WebP */}
                                <img src={c.image} alt="" loading="lazy" width={320} height={200} className="aspect-[16/10] w-full object-cover" />
                                <span className="flex flex-1 flex-col gap-1 p-3">
                                    <span className="font-semibold leading-snug text-color_text">{c.title}</span>
                                    <span className="mt-auto text-sm text-color_text_sec">
                                        {solved.includes(c.id) ? <strong className="text-color_text">✓ {copy.done}{scores[c.id] ? ` · ${scores[c.id].best}/${c.count}` : ''}</strong> : copy.questions.replace('{n}', String(c.count))}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    ))}
            </ul>
        </section>
    );
}
