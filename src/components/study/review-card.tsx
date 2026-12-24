'use client';

/**
 * "Ôn cùng Chip" (docs/nghiep-vu/100-chip-huong-dan-hoc.md): the notes of the study notebook come back on a
 * spaced schedule (src/lib/learn/review.ts), three at a time. The player says it first, opens the note, then
 * says whether it was remembered. No score, no count of what is late, no reminder outside this card.
 */
import { useEffect, useMemo, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { gameNotes } from '@/src/lib/learn/catalog';
import { addToNotebook, addToReviews, keepReview, readNotebook, readReviewBook, serverBook } from '@/src/lib/learn/device';
import { mergeBooks, splitKey, type NoteBook } from '@/src/lib/learn/notes';
import { REVIEW_SIZE, afterReview, dueAt, mergeReviews, schedule, type ReviewBook } from '@/src/lib/learn/review';
import type { NoteText } from '@/src/lib/learn/standard';
import { fill, useStudyCopy } from './copy';

const BUTTON = 'inline-flex min-h-11 items-center justify-center rounded-full border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

interface Item {
    key: string;
    note: NoteText;
}

/** `games`: the plan's games, whose notes come first and whose tip is shown. */
export function ReviewCard({ games = [], inPlan = false }: { games?: readonly string[]; inPlan?: boolean }) {
    const c = useStudyCopy();
    const { locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [items, setItems] = useState<Item[] | null>(null);
    const [next, setNext] = useState<number | null>(null);
    const [reviews, setReviews] = useState<ReviewBook>({});
    const [tip, setTip] = useState<NoteText | null>(null);
    const ids = games.join(',');
    const lang = locale === 'vi' ? 'vi' : 'en';
    const day = useMemo(() => {
        const f = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });
        return (ms: number) => f.format(ms);
    }, [locale]);

    useEffect(() => {
        if (!identity) return;
        let live = true;
        const first = (game: string) => ids.split(',').includes(game);
        (async () => {
            const mine = !identity.ephemeral;
            const here = mine ? await readNotebook(identity.playerId).catch((): NoteBook => ({})) : {};
            const looked = mine ? await readReviewBook(identity.playerId).catch((): ReviewBook => ({})) : {};
            const there = mine ? await serverBook(identity) : null;
            if (there && mine) {
                await addToNotebook(identity.playerId, there.notes).catch(() => undefined);
                await addToReviews(identity.playerId, there.reviews).catch(() => undefined);
            }
            const notes = mergeBooks(here, there?.notes);
            const all = mergeReviews(looked, there?.reviews);
            // A note taken out of the approved list leaves the schedule too.
            const words = new Map<string, NoteText[]>();
            for (const key of Object.keys(notes)) {
                const game = splitKey(key)!.game;
                if (!words.has(game)) words.set(game, await gameNotes(game));
            }
            const find = (key: string) => words.get(splitKey(key)!.game)?.find((n) => n.id === splitKey(key)!.note);
            const known = Object.fromEntries(Object.entries(notes).filter(([key]) => find(key)));
            const plan = schedule(known, all, Date.now(), first);
            // A tip about the plan's games: one the player has met if there is one.
            let hint: NoteText | null = null;
            for (const game of ids.split(',').filter(Boolean)) {
                const tips = (words.get(game) ?? (await gameNotes(game))).filter((n) => n.kind === 'tip');
                // Never the note that is waiting to be recalled: its text would give it away.
                const quiet = tips.filter((n) => !plan.due.includes(`${game}/${n.id}`));
                hint ??= quiet.find((n) => known[`${game}/${n.id}`]) ?? quiet[0] ?? null;
            }
            if (!live) return;
            setReviews(all);
            setNext(plan.next);
            setTip(hint);
            setItems(plan.due.slice(0, REVIEW_SIZE).map((key) => ({ key, note: find(key)! })));
        })();
        return () => {
            live = false;
        };
    }, [identity, ids]);

    if (!items) return null;
    const answer = (key: string, remembered: boolean): number => {
        const state = afterReview(reviews[key], remembered, Date.now());
        if (player) void keepReview(player, key, state);
        return dueAt(state);
    };

    return (
        <section id="review" data-testid="review-card" aria-labelledby="review-title" className="scroll-mt-24 rounded-xl border border-border_detail bg-color_main p-4 text-color_text">
            <h3 id="review-title" className="font-semibold">{c.review.title}</h3>
            <p className="mt-1 text-sm text-color_text_sec">{items.length ? `${c.review.why} ${c.review.ask}` : next ? fill(c.review.none, { date: day(next) }) : c.review.empty}</p>
            {items.length ? (
                <ul className="mt-3 grid gap-3 lg:grid-cols-3">
                    {items.map((item) => (
                        <ReviewNote key={item.key} item={item} lang={lang} onAnswer={(ok) => day(answer(item.key, ok))} />
                    ))}
                </ul>
            ) : null}
            {tip ? (
                <div lang={lang} data-testid="chip-tip" className="mt-3 border-t border-border_detail pt-3 text-sm">
                    <p className="font-semibold">{c.review.tip}: {tip.title[lang]}</p>
                    <p className="mt-1 text-color_text_sec">{tip.text[lang]}</p>
                </div>
            ) : null}
            {inPlan ? (
                <Link href="/me/notebook" className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline">
                    {c.review.book} →
                </Link>
            ) : null}
        </section>
    );
}

function ReviewNote({ item: { key, note }, lang, onAnswer }: { item: Item; lang: 'vi' | 'en'; onAnswer: (ok: boolean) => string }) {
    const c = useStudyCopy();
    const [open, setOpen] = useState(false);
    const [date, setDate] = useState<string | null>(null);
    return (
        <li data-review={key} className="rounded-xl border border-border_detail bg-color_sec p-3">
            <p lang={lang} className="font-semibold">{note.title[lang]}</p>
            {open ? <p lang={lang} className="mt-1 text-sm leading-relaxed">{note.text[lang]}</p> : null}
            {open && note.care ? <p lang={lang} className="mt-1 text-sm text-color_text_sec">{note.care[lang]}</p> : null}
            <div className="mt-2 flex flex-wrap items-center gap-2" aria-live="polite">
                {date ? (
                    <p className="flex min-h-11 items-center text-sm text-color_text_sec">{fill(c.review.saved, { date })}</p>
                ) : open ? (
                    <>
                        <button type="button" className={BUTTON} onClick={() => setDate(onAnswer(true))}>{c.review.yes}</button>
                        <button type="button" className={BUTTON} onClick={() => setDate(onAnswer(false))}>{c.review.again}</button>
                    </>
                ) : (
                    <button type="button" className={BUTTON} onClick={() => setOpen(true)}>{c.review.open}</button>
                )}
            </div>
        </li>
    );
}
