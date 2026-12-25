'use client';

/**
 * `/me/notebook` · Sổ tay học tập (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md): what the player met
 * in the games, by game. A book to look back in: no count to fill, no dot, nothing to claim.
 * A guest's book is on this device; an account's is the device and the server together. The words come
 * from src/data/learn (approved by Game9K, own and studio games alike), never from the game's frame.
 */

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { GameCover } from '@/src/components/play/game-cover';
import RecentlyPlayed from '@/src/components/play/recently-played';
import { PlayedGames } from '@/src/components/played/played-games';
import { usePlayedGames } from '@/src/components/played/use-played';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { eduPath, type EduSubject } from '@/src/data/education';
import type { OwnGameCard } from '@/src/data/own-game-rules';
import { playPath } from '@/src/data/play-path';
import { addToNotebook, readNotebook, serverBook } from '@/src/lib/learn/device';
import { gameNotes } from '@/src/lib/learn/catalog';
import { byGame, formulaParts, mergeBooks, type NoteBook } from '@/src/lib/learn/notes';
import type { NoteText, Words } from '@/src/lib/learn/standard';
import { fetchArcadeGames } from '@/src/lib/arcadeClient';
import { useChipAskCopy } from '@/src/components/chip-ask/copy';

/** Looking back on a spaced schedule (doc 100), after the notebook itself. */
const ReviewCard = dynamic(() => import('@/src/components/study/review-card').then((m) => m.ReviewCard), { ssr: false });

/** Loaded after the page: it waits for the saves anyway, and most visits have none. */
const UnfinishedGames = dynamic(() => import('@/src/components/saves/unfinished-games').then((m) => m.UnfinishedGames), { ssr: false });

/** Notes of one kind shown before the list is opened further. */
const FIRST_PAGE = 6;
const LINK = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

interface Chapter {
    game: { id: string; title: string; image: string };
    /** A studio wrote these notes; Game9K approved them. */
    studio: boolean;
    subject: EduSubject | null;
    tips: NoteText[];
    found: NoteText[];
}

/** From the server, so the browser does not carry the lists of every game (doc 114): own games, and each learning game's subject. */
interface Shelf {
    games: readonly OwnGameCard[];
    subjects: Readonly<Record<string, EduSubject>>;
}

async function chaptersOf(book: NoteBook, { games: ownGames, subjects }: Shelf): Promise<Chapter[]> {
    const games = byGame(book);
    // Own games are known here; a studio's game is asked for by its slug.
    const others = games.map((g) => g.game).filter((id) => !ownGames.some((o) => o.id === id));
    const looked = others.length ? await fetchArcadeGames(others).catch(() => null) : null;
    const all = await Promise.all(
        games.map(async ({ game: id, notes }) => {
            const own = ownGames.find((g) => g.id === id);
            const game = own ?? looked?.get(id);
            if (!game) return null; // taken off the site
            const words = await gameNotes(id);
            const mine = notes.flatMap((n) => words.filter((w) => w.id === n));
            if (!mine.length) return null;
            return { game, studio: !own, subject: subjects[id] ?? null, tips: mine.filter((n) => n.kind === 'tip'), found: mine.filter((n) => n.kind === 'found') };
        })
    );
    return all.filter((c) => c !== null);
}

export function MyNotebookView({ games, subjects }: Shelf) {
    const { t } = useLanguage();
    const c = useChipAskCopy().study;
    const identity = useOptionalPlayer()?.identity ?? null;
    const [chapters, setChapters] = useState<Chapter[] | null>(null);
    const [offline, setOffline] = useState(false);
    const played = usePlayedGames();

    useEffect(() => {
        if (!identity) return;
        let live = true;
        (async () => {
            const here = identity.ephemeral ? {} : await readNotebook(identity.playerId).catch(() => ({}));
            const first = await chaptersOf(here, { games, subjects });
            // What this device knows is shown at once; an empty device waits for the account's answer.
            if (live && first.length) setChapters(first);
            const there = identity.ephemeral ? {} : (await serverBook(identity))?.notes ?? null;
            if (!live) return;
            setOffline(there === null);
            const book = mergeBooks(here, there);
            if (there && !identity.ephemeral && Object.keys(there).some((k) => !(k in here))) await addToNotebook(identity.playerId, there).catch(() => undefined);
            const next = await chaptersOf(book, { games, subjects });
            if (live) setChapters(next);
        })();
        return () => {
            live = false;
        };
    }, [identity, games, subjects]);

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8" data-testid="study-notebook">
            <RecentlyPlayed />
            <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('learn.title')}</h1>
            <p className="mt-2 max-w-3xl text-sm text-color_text_sec">{c.intro}</p>
            {identity && identity.kind !== 'account' ? <p className="mt-1 text-sm text-color_text_sec">{c.guest}</p> : null}
            {offline ? (
                <p role="status" className="mt-4 rounded-lg border border-border_detail bg-color_sec p-3 text-sm text-color_text">
                    {c.offline}
                </p>
            ) : null}

            {identity ? <UnfinishedGames identity={identity} games={games} /> : null}

            {chapters === null ? (
                <div aria-hidden className="mt-6 h-40 rounded-2xl border border-border_detail bg-color_sec motion-safe:animate-pulse" />
            ) : chapters.length === 0 ? (
                <EmptyNext text={c.empty} href={eduPath()} cta={t('edu.seeAll')} />
            ) : (
                <>
                    <div className="mt-6"><ReviewCard /></div>
                    <div className="mt-6 grid gap-6">
                        {chapters.map((ch) => (
                            <GameChapter key={ch.game.id} chapter={ch} />
                        ))}
                    </div>
                    <p className="mt-6 text-sm text-color_text_sec">
                        {c.foot}
                        {chapters.some((ch) => ch.subject === 'health') ? ` ${t('edu.healthNote')}` : ''}
                    </p>
                    <Link href={eduPath()} className={`mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline ${LINK}`}>
                        {t('edu.seeAll')} →
                    </Link>
                </>
            )}

            <section aria-labelledby="notebook-played" className="mt-8">
                <h2 id="notebook-played" className="mb-2 text-lg font-semibold text-color_text">
                    {t('played.title')}
                </h2>
                <PlayedGames {...played} />
            </section>
        </div>
    );
}

function GameChapter({ chapter: { game, studio, subject, tips, found } }: { chapter: Chapter }) {
    const { t } = useLanguage();
    const c = useChipAskCopy().study;
    const title = gameTitle(game, t);
    const id = `notes-${game.id}`;
    return (
        <section aria-labelledby={id} data-game={game.id} className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="block h-14 w-[4.6rem] shrink-0 overflow-hidden rounded-lg bg-border_detail">
                    <GameCover title={title} src={cardImageUrl(game.image, 320)} loading="lazy" decoding="async" width={148} height={112} className="h-full w-full object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                    <h2 id={id} className="text-lg font-bold text-color_text">{title}</h2>
                    {subject ? <p className="text-sm text-color_text_sec">{t(`edu.subject.${subject}`)}</p> : null}
                </div>
                <Link
                    href={playPath(game.id)}
                    className={`inline-flex min-h-11 w-full items-center justify-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 sm:w-auto dark:text-background ${LINK}`}
                >
                    {c.again}
                </Link>
            </div>
            <NoteList heading={c.tips} notes={tips} />
            <NoteList heading={c.found} notes={found} />
            {studio ? <p className="mt-3 text-sm text-color_text_sec">{c.studio}</p> : null}
        </section>
    );
}

function NoteList({ heading, notes }: { heading: string; notes: NoteText[] }) {
    const c = useChipAskCopy().study;
    if (!notes.length) return null;
    const grid = 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3';
    const row = (n: NoteText) => <Note key={n.id} note={n} />;
    return (
        <div className="mt-4">
            <h3 className="mb-2 text-sm font-semibold text-color_text_sec">{heading}</h3>
            <ul className={grid}>{notes.slice(0, FIRST_PAGE).map(row)}</ul>
            {notes.length > FIRST_PAGE ? (
                <details className="group">
                    <summary className={`mt-1 flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-color_accent [&::-webkit-details-marker]:hidden ${LINK}`}>
                        <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
                        {c.more}
                    </summary>
                    <ul className={grid}>{notes.slice(FIRST_PAGE).map(row)}</ul>
                </details>
            ) : null}
        </div>
    );
}

/** The games speak Vietnamese and English; a reader of another language gets the English page. */
function Note({ note }: { note: NoteText }) {
    const { locale } = useLanguage();
    const lang = locale === 'vi' ? 'vi' : 'en';
    const say = (w: Words) => w[lang];
    return (
        <li lang={lang} data-note={note.id} className="rounded-xl border border-border_detail bg-background p-3">
            <p className="font-semibold text-color_text">{say(note.title)}</p>
            {note.formula ? (
                <p className="text-sm font-semibold text-color_accent">
                    {formulaParts(note.formula).map(([part, small], i) => (small ? <sub key={i}>{part}</sub> : part))}
                </p>
            ) : null}
            <p className="mt-1 text-sm leading-relaxed text-color_text">{say(note.text)}</p>
            {note.care ? <p className="mt-2 text-sm leading-relaxed text-color_text_sec">{say(note.care)}</p> : null}
        </li>
    );
}
