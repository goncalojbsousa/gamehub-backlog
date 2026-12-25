'use client';

/**
 * Trạm 9KShip (/chip/station, docs/nghiep-vu/75-sua-tram-9kship.md): the room, the next piece with
 * how much is left, and the nine pieces.
 *
 * Data: GET /api/player/me (already loaded by PlayerProvider) and GET /api/journey (the player's own
 * ship). What is mended is worked out on every render (src/lib/chip/station.ts); this device only
 * remembers which pieces it has shown, to mark new ones and to keep the room when offline.
 * The ship, the rover and Chip are drawn as the player has them in the Garage, in the player's own
 * colours (doc 139): an account's come with one GET /api/player/saves. No other request.
 */

import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import { Vehicle } from '@/src/components/chip/vehicle';
import { ItemArt } from '@/src/components/chip-paint/item-art';
import { useChipPaint } from '@/src/components/chip-paint/use-chip-paint';
import { eventTitle } from '@/src/components/astro/labels';
import { vnDayText, weekText } from '@/src/components/astro/countdown';
import { getMeta, readGameStat, setMeta } from '@/src/lib/player/record';
import { vnDay } from '@/src/lib/player/ids';
import { levelForXp, levelTitleKey } from '@/src/lib/gamification/rules';
import { ITEMS, SNOW_PLOW_GAME } from '@/src/lib/chip-items/catalog';
import { chipLayers, cleanLoadout, DEFAULT_LOADOUT, fittedParts, loadoutKey, ownedIds } from '@/src/lib/chip-items/unlock';
import { factsFrom } from '@/src/lib/chip-items/facts';
import type { PaintBook } from '@/src/lib/chip-items/paint';
import { cleanSeen, leftOf, mendedIds, nextPiece, pinKey, PIECE_IDS, PIECES, ROOM, shareOf, stationKey, type PieceDef, type PieceId, type StationFacts } from '@/src/lib/chip/station';
import { cleanMemo, followShip, NO_MEMO, sceneArt, sceneShown, windowKey, type WindowMemo } from '@/src/lib/chip/window';
import type { StageId } from '@/src/lib/journey/stages';
import { needsEyeCare } from '@/src/lib/astro/eclipses';
import type { AstroEvent } from '@/src/lib/astro/events';
import { useStationCopy } from './copy';

// "Chip nhờ" and the starter kit load after the room.
const AskCards = dynamic(() => optional(import('@/src/components/chip-ask/ask-cards').then((m) => m.AskCards)), { ssr: false });
// Loads when a mended piece is compared with what it was.
const BeforeAfter = dynamic(() => optional(import('@/src/components/before-after/before-after').then((m) => m.BeforeAfter)), { ssr: false });
const Logbook = dynamic(() => optional(import('@/src/components/chip-ask/logbook').then((m) => m.Logbook)), { ssr: false });
const Mark = dynamic(() => optional(import('./garage-bits').then((m) => m.Mark)), { ssr: false });
const GarageItems = dynamic(() => optional(import('./garage-bits').then((m) => m.GarageItems)), { ssr: false });
const WindowScenes = dynamic(() => optional(import('@/src/components/chip-window/window-scenes').then((m) => m.WindowScenes)), { ssr: false });
const StarterKit = dynamic(() => optional(import('@/src/components/chip-ask/starter-kit').then((m) => m.StarterKit)), { ssr: false });

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, k: string) => (k in values ? String(values[k]) : all));
const ART = '/brand/chip-station';
const CARD = 'rounded-2xl border border-border_detail bg-color_sec';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const MAIN_BUTTON = `inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-color_accent px-4 text-center font-bold text-white dark:text-background ${FOCUS}`;
/** After this long without the player's numbers, show the room as last seen instead of waiting. */
const WAIT_MS = 8000;

export type SkyEvent = Pick<AstroEvent, 'id' | 'kind' | 'planets' | 'at' | 'week' | 'vietnam'>;

const place = ([x, y, w, h]: readonly [number, number, number, number]): CSSProperties => ({
    left: `${(x / ROOM.w) * 100}%`,
    top: `${(y / ROOM.h) * 100}%`,
    width: `${(w / ROOM.w) * 100}%`,
    height: `${(h / ROOM.h) * 100}%`,
});
/** The ship on its pad and Chip on the floor, in the room's units (the ratios of their drawings). */
const SHIP_BOX = [294, 214, 212, 236] as const;
const CHIP_BOX = [216, 432, 150, 158] as const;

export function StationView({ sky }: { sky: SkyEvent[] }) {
    const c = useStationCopy();
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const progress = player?.progress ?? null;
    const playerId = identity && !identity.ephemeral ? identity.playerId : null;
    const { data: journey, state: journeyState, reload } = useJourney({ kind: 'me' });
    const { paint: book } = useChipPaint(identity);

    const [today] = useState(() => vnDay());
    const [plowRounds, setPlowRounds] = useState(0);
    const [saved, setSaved] = useState<unknown>(null);
    /** Pieces this device had shown before this visit; undefined until read, null on a first visit. */
    const [seen, setSeen] = useState<PieceId[] | null | undefined>(undefined);
    const [waited, setWaited] = useState(false);
    /** The piece the player wants to see first on the card (§4); it changes nothing else. */
    const [pinned, setPinned] = useState<PieceId | null>(null);
    /** The view outside the window (doc 78), as this device last showed it; null until read. */
    const [memo, setMemo] = useState<WindowMemo | null>(null);
    /** The mended piece shown beside its broken self. */
    const [compared, setCompared] = useState<PieceId | null>(null);
    const [picked, setPicked] = useState<PieceId | null>(null);
    const [event, setEvent] = useState<SkyEvent | null>(sky[0] ?? null);
    const panel = useRef<HTMLElement>(null);

    // The page may be an hour old: skip an event that has passed since.
    useEffect(() => setEvent(sky.find((e) => Date.parse(e.at) >= Date.now()) ?? null), [sky]);

    useEffect(() => {
        if (!identity) return;
        if (!playerId) {
            setSeen(null);
            setMemo(NO_MEMO);
            return;
        }
        let live = true;
        setSeen(undefined);
        setMemo(null);
        getMeta<unknown>(stationKey(playerId))
            .then((raw) => live && setSeen(raw === null ? null : cleanSeen(raw)))
            .catch(() => live && setSeen(null));
        getMeta<unknown>(pinKey(playerId))
            .then((raw) => live && setPinned(cleanSeen([raw])[0] ?? null))
            .catch(() => undefined);
        getMeta<unknown>(windowKey(playerId))
            .then((raw) => live && setMemo(cleanMemo(raw)))
            .catch(() => live && setMemo(NO_MEMO));
        getMeta<unknown>(loadoutKey(playerId))
            .then((raw) => live && setSaved(raw))
            .catch(() => undefined);
        readGameStat(playerId, SNOW_PLOW_GAME)
            .then((s) => live && setPlowRounds(s?.rounds ?? 0))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [identity, playerId]);

    // A guest the server has not met yet has no numbers to wait for.
    const hasNumbers = Boolean(progress) || Boolean(identity && (identity.ephemeral || (identity.kind === 'guest' && !identity.registered)));
    const ready = Boolean(identity) && hasNumbers && journeyState === 'ready' && seen !== undefined && memo !== null;
    useEffect(() => {
        if (ready) {
            setWaited(false);
            return;
        }
        const timer = setTimeout(() => setWaited(true), WAIT_MS);
        return () => clearTimeout(timer);
    }, [ready]);
    // An answer that fails can come before this device's own notes are read: until then a mended room would be counted as 0.
    const stale = !ready && (waited || (journeyState === 'error' && seen !== undefined));

    const facts = useMemo<StationFacts>(
        () => ({ ...factsFrom(progress, journey, { [SNOW_PLOW_GAME]: plowRounds }, today), totalXp: progress?.totalXp ?? 0, stageXp: journey?.have ?? 0 }),
        [progress, journey, plowRounds, today]
    );
    const mended = useMemo(() => {
        const now = mendedIds(facts);
        // Numbers missing: nothing seen mended before may look broken.
        return new Set<PieceId>(ready ? now : [...now, ...(seen ?? [])]);
    }, [facts, ready, seen]);
    const mendedKey = PIECE_IDS.filter((id) => mended.has(id)).join(' ');

    useEffect(() => {
        if (ready && playerId) void setMeta(stationKey(playerId), mendedKey ? mendedKey.split(' ') : []).catch(() => undefined);
    }, [ready, playerId, mendedKey]);

    // The window follows the ship; a scene once open stays, also when the numbers cannot be read.
    const view = useMemo(() => (ready ? followShip(memo ?? NO_MEMO, facts.stagesDone) : (memo ?? NO_MEMO)), [memo, ready, facts.stagesDone]);
    useEffect(() => {
        if (ready && playerId) void setMeta(windowKey(playerId), view).catch(() => undefined);
    }, [ready, playerId, view]);
    const artOf = (p: PieceDef) => (!mended.has(p.id) ? `${p.id}-broken` : p.id === 'window' ? sceneArt(sceneShown(view)) : p.id);

    const isNew = (id: PieceId) => ready && Array.isArray(seen) && mended.has(id) && !seen.includes(id);
    const next = ready ? nextPiece(facts, pinned) : null;
    const pin = (id: PieceId | null) => {
        // Shown once it is written, so a reload right after the tap keeps it.
        const saved = playerId ? setMeta(pinKey(playerId), id).catch(() => undefined) : Promise.resolve();
        void saved.then(() => setPinned(id));
    };
    const shown = PIECES.find((p) => p.id === picked) ?? next;

    const owned = useMemo(() => ownedIds(facts), [facts]);
    const loadout = useMemo(() => cleanLoadout(saved ?? DEFAULT_LOADOUT, owned), [saved, owned]);
    const fitted = fittedParts(facts);
    const parts = ITEMS.filter((i) => fitted.includes(i.id) && (i.stage ?? 1) >= 2);
    const hull = fitted.length - parts.length;

    const doorName = (p: PieceDef): string => {
        switch (p.id) {
            case 'lights':
                return t('daily.title');
            case 'radio':
                return t('friends.title');
            case 'microscope':
                return t('owngame.g9k-pond-drop.title');
            case 'telescope':
                return t('astro.title');
            case 'window':
                return t('exo.card.title');
            case 'orrery':
                return t('j2.system.title');
            case 'records':
                return t('skills.title');
            case 'star-map':
                return c.moonStage;
            case 'workbench':
            case 'car-bay':
                return t('garage.homeCard');
        }
    };
    const leftText = (p: PieceDef) => {
        const { n, unit } = leftOf(p, facts);
        return fill(c.left[unit], { n: n.toLocaleString(locale) });
    };
    const status = (p: PieceDef) => (mended.has(p.id) ? (isNew(p.id) ? c.justMended : c.mended) : c.broken);

    const pick = useCallback((id: PieceId) => {
        setPicked(id);
        // Phones: the card is above the list; bring it back into view.
        const el = panel.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top < 80 || r.top > window.innerHeight - 160) {
            el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
    }, []);

    const retry = () => {
        setWaited(false);
        void player?.refresh();
        void reload();
    };

    // Under the room on a laptop, after the next piece on a phone: drawn once, where it belongs.
    const [wide, setWide] = useState<boolean | null>(null);
    useEffect(() => {
        const q = window.matchMedia('(min-width: 1024px)');
        const on = () => setWide(q.matches);
        on();
        q.addEventListener('change', on);
        return () => q.removeEventListener('change', on);
    }, []);
    const extras = ready ? (
        <>
            <AskCards where="station" journey={journey} />
            <StarterKit done={facts.asksDone} />
            {/* The kit brings the book. */}
            {owned.has('shelf-logbook') ? <Logbook journey={journey} paint={book} /> : null}
            {/* Sổ tay học tập (doc 101) lies beside it, open to everyone from the start. */}
            <Link
                href="/me/notebook"
                data-testid="to-study-notebook"
                className={`${CARD} flex min-h-14 items-center gap-3 p-4 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent`}
            >
                <span aria-hidden className="text-2xl">📒</span>
                <span className="min-w-0 font-bold text-color_text">{t('learn.title')} ›</span>
            </Link>
        </>
    ) : null;

    const count = mended.size;
    const lit = mended.has('lights');
    const finished = count === PIECES.length;

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 pb-10 lg:px-6 2xl:px-8">
            <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{c.title}</h1>
                    <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
                </div>
                <p className="flex flex-wrap gap-x-3 text-sm text-color_text_sec">
                    {ready ? <span>{t('level.pair', { level: levelForXp(facts.totalXp), title: t(levelTitleKey(levelForXp(facts.totalXp))) })}</span> : null}
                    {ready || stale ? <span className="font-semibold text-color_text" data-testid="station-count">{fill(c.count, { have: count, total: PIECES.length })}</span> : null}
                </p>
            </header>

            <div className="mt-3 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                    <section aria-label={c.room} data-testid="station-room" className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border_detail bg-[#1b2246]">
                        <Full file="room" />
                        {count < 4 ? <Full file="clutter-1" /> : null}
                        {count < 7 ? <Full file="clutter-2" /> : null}
                        {PIECES.filter((p) => !mended.has(p.id)).map((p) => (
                            <Piece key={p.id} p={p} file={artOf(p)} book={book} />
                        ))}
                        {/* The dark lifts with every piece. */}
                        <span aria-hidden className="absolute inset-0 bg-[#0b1030] motion-safe:transition-opacity motion-safe:duration-700" style={{ opacity: lit ? 0.42 * (1 - count / PIECES.length) : 0.55 }} />
                        {lit ? <Full file="beam" /> : null}
                        {finished ? <Full file="pennants" /> : null}
                        {PIECES.filter((p) => mended.has(p.id)).map((p) => (
                            <Piece key={p.id} p={p} file={artOf(p)} book={book} />
                        ))}
                        <span aria-hidden className="absolute" style={place(SHIP_BOX)}>
                            <Vehicle id="9kship" paint={loadout.paint} parts={parts} decal={loadout.decal} hullBuilt={hull} book={book} />
                        </span>
                        <span aria-hidden className="absolute" style={place(CHIP_BOX)}>
                            {chipLayers(loadout).map((f) => (
                                <ItemArt key={f} src={`/brand/chip-items/${f}`} book={book} width={196} height={206} decoding="async" className="absolute inset-0 h-full w-full" />
                            ))}
                        </span>
                        {PIECES.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => pick(p.id)}
                                aria-label={`${c.pieces[p.id].name}: ${status(p)}`}
                                aria-pressed={shown?.id === p.id}
                                data-piece={p.id}
                                className={`absolute rounded-xl border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                                    shown?.id === p.id ? 'border-amber-300' : 'border-transparent hover:border-white/60'
                                }`}
                                style={place(p.box)}
                            />
                        ))}
                    </section>
                    <p className="mt-3 hidden text-sm text-color_text_sec lg:block">{c.fair}</p>
                    <div className="mt-4 hidden flex-col gap-4 lg:flex">{wide === true ? extras : null}</div>
                </div>

                <div className="flex min-w-0 flex-col gap-4">
                    <section ref={panel} aria-live="polite" data-testid="station-panel" className={`${CARD} p-4`}>
                        {!ready && !stale ? (
                            <p className="text-sm text-color_text_sec">{c.loading}</p>
                        ) : (
                            <>
                                {stale ? (
                                    <div className="mb-3 flex items-center justify-between gap-3">
                                        <p className="min-w-0 text-sm text-color_text_sec">{c.stale}</p>
                                        <button type="button" onClick={retry} className={`min-h-11 shrink-0 rounded-xl border border-border_detail bg-background px-4 text-sm font-semibold text-color_text ${FOCUS}`}>
                                            {c.retry}
                                        </button>
                                    </div>
                                ) : null}
                                {shown ? (
                                    <PieceCard
                                        kicker={mended.has(shown.id) ? status(shown) : shown.id === next?.id ? (pinned === shown.id ? `📌 ${c.pinned}` : c.next) : c.broken}
                                        name={c.pieces[shown.id].name}
                                        say={c.pieces[shown.id].say}
                                        art={`${ART}/${artOf(shown)}.svg`}
                                        book={book}
                                    >
                                        {mended.has(shown.id) ? null : (
                                            <div className="mt-3">
                                                <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                                                    {/* Without the numbers there is no honest "left": show the mark only. */}
                                                    {ready ? <span className="text-lg font-bold text-color_text" data-testid="station-left">{leftText(shown)}</span> : null}
                                                    <span className="text-color_text_sec">{shown.id === 'lights' ? c.firstGame : <Mark p={shown} facts={facts} />}</span>
                                                </p>
                                                {ready ? <Bar share={shareOf(shown, facts)} className="mt-1.5 h-2.5" /> : null}
                                            </div>
                                        )}
                                        <Opens c={c} p={shown} door={doorName(shown)} />
                                        {shown.id === 'telescope' && event ? (
                                            <p className="mt-1 text-sm text-color_text">🔭 {fill(c.sky, { title: eventTitle(t, event), date: weekText(event, locale) ?? vnDayText(event.at, locale) })}</p>
                                        ) : null}
                                        {shown.id === 'telescope' && event && needsEyeCare(event) ? <p className="mt-1 text-sm text-color_text">{t('astro.eyes.short')}</p> : null}
                                        {mended.has(shown.id) ? (
                                            <Link href={shown.id === 'telescope' && event ? `/events/sky/${event.id}` : shown.href} className={`${MAIN_BUTTON} mt-3`}>
                                                {c.go}: {doorName(shown)}
                                            </Link>
                                        ) : (
                                            <Link href="/play" className={`${MAIN_BUTTON} mt-3`}>
                                                ▶ {c.play}
                                            </Link>
                                        )}
                                        {ready && !mended.has(shown.id) ? (
                                            <button type="button" onClick={() => pin(pinned === shown.id ? null : shown.id)} aria-pressed={pinned === shown.id} className={`mt-1 min-h-11 rounded-xl px-2 text-sm font-semibold text-color_accent hover:underline ${FOCUS}`}>
                                                📌 {pinned === shown.id ? c.unpin : c.pin}
                                            </button>
                                        ) : null}
                                        {mended.has(shown.id) ? (
                                            <button type="button" onClick={() => setCompared(compared === shown.id ? null : shown.id)} aria-expanded={compared === shown.id} className={`mt-1 min-h-11 rounded-xl px-2 text-sm font-semibold text-color_accent hover:underline ${FOCUS}`}>
                                                <span aria-hidden>↔ </span>
                                                {c.compare}
                                            </button>
                                        ) : null}
                                        {mended.has(shown.id) && compared === shown.id ? (
                                            <BeforeAfter
                                                key={shown.id}
                                                label={`${c.pieces[shown.id].name}: ${c.compare}`}
                                                before={<Compared p={shown} file={`${shown.id}-broken`} book={book} broken />}
                                                after={<Compared p={shown} file={artOf(shown)} book={book} />}
                                                beforeLabel={c.wasBroken}
                                                afterLabel={c.mended}
                                                ratio={16 / 10}
                                                className="mb-2 mt-1 border border-border_detail"
                                            />
                                        ) : null}
                                        {shown.id === 'telescope' && mended.has('telescope') ? (
                                            <Link href="/journey/system" className={`mt-1 flex min-h-11 items-center justify-center text-sm font-semibold text-color_accent hover:underline ${FOCUS}`}>
                                                {t('j2.system.title')} ›
                                            </Link>
                                        ) : null}
                                        {shown.id === 'telescope' || shown.id === 'microscope' ? <p className="mt-2 pe-14 text-sm text-color_text lg:pe-0">🦊 {c.pair}</p> : null}
                                        {shown.id === 'window' && mended.has('window') ? <WindowScenes memo={view} onPick={(id: StageId) => setMemo({ ...view, pick: id })} /> : null}
                                        {/* Under the button, so it stays on the first screen of a phone. */}
                                        <Notes c={c} p={shown} />
                                    </PieceCard>
                                ) : (
                                    <>
                                        {finished ? (
                                            <>
                                                <h2 className="text-lg font-bold text-color_text">{c.doneTitle}</h2>
                                                <p className="mt-1 text-sm text-color_text_sec">{c.doneBody}</p>
                                            </>
                                        ) : null}
                                        <Link href="/play" className={`${MAIN_BUTTON} mt-3`}>
                                            ▶ {c.play}
                                        </Link>
                                    </>
                                )}
                            </>
                        )}
                    </section>

                    {wide === false ? extras : null}
                    <section aria-labelledby="station-list-title" className={`${CARD} p-2`}>
                        <h2 id="station-list-title" className="px-2 pt-2 text-lg font-bold text-color_text">
                            {c.list}
                        </h2>
                        <ul className="mt-1">
                            {PIECES.map((p) => {
                                const has = mended.has(p.id);
                                return (
                                    <li key={p.id}>
                                        <button
                                            type="button"
                                            onClick={() => pick(p.id)}
                                            aria-pressed={shown?.id === p.id}
                                            className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-start hover:bg-color_hover ${FOCUS} ${shown?.id === p.id ? 'bg-background' : ''}`}
                                        >
                                            <span aria-hidden className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-200 p-1 dark:bg-slate-400/80">
                                                <ItemArt src={`${ART}/${artOf(p)}.svg`} book={book} width={p.box[2]} height={p.box[3]} decoding="async" className="h-full w-full object-contain" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-baseline justify-between gap-2">
                                                    <span className="min-w-0 truncate text-sm font-semibold text-color_text">{c.pieces[p.id].name}</span>
                                                    <span className={`shrink-0 text-xs ${has ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'tabular-nums text-color_text_sec'}`}>
                                                        {has ? `✓ ${status(p)}` : ready ? leftText(p) : ''}
                                                    </span>
                                                </span>
                                                {has || !ready ? null : <Bar share={shareOf(p, facts)} className="my-1 h-1" />}
                                                <span className="block truncate text-xs text-color_text_sec">
                                                    {c.opens}: {doorName(p)}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                    <p className="text-sm text-color_text_sec lg:hidden">{c.fair}</p>
                    {identity && identity.kind !== 'account' ? <p className="text-xs text-color_text_sec">{c.guest}</p> : null}
                </div>
            </div>
        </div>
    );
}

/** A drawing that fills the room. */
function Full({ file }: { file: string }) {
    // eslint-disable-next-line @next/next/no-img-element -- small SVG, nothing to optimise
    return <img src={`${ART}/${file}.svg`} alt="" width={ROOM.w} height={ROOM.h} decoding="async" className="absolute inset-0 h-full w-full" />;
}

function Piece({ p, file, book }: { p: PieceDef; file: string; book: PaintBook }) {
    return <ItemArt src={`${ART}/${file}.svg`} book={book} width={p.box[2]} height={p.box[3]} decoding="async" className="absolute" style={place(p.box)} />;
}

/** One side of the comparison: the same size on both, dark for the broken one, as in the room. */
function Compared({ p, file, book, broken = false }: { p: PieceDef; file: string; book: PaintBook; broken?: boolean }) {
    return (
        <span className={`flex h-full w-full items-center justify-center p-5 pb-10 ${broken ? 'bg-[#5b678f]' : 'bg-[#C4D1E8]'}`}>
            <ItemArt src={`${ART}/${file}.svg`} book={book} width={p.box[2]} height={p.box[3]} draggable={false} className="h-full w-full object-contain" />
        </span>
    );
}

function Bar({ share, className }: { share: number; className: string }) {
    return (
        <span aria-hidden className={`block overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700 ${className}`}>
            <span className="block h-full rounded-full bg-color_accent" style={{ width: `${Math.floor(share * 100)}%` }} />
        </span>
    );
}

function PieceCard({ kicker, name, say, art, book, children }: { kicker: string; name: string; say: string; art: string; book: PaintBook; children: React.ReactNode }) {
    return (
        <>
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">{kicker}</p>
                    <h2 className="text-lg font-bold text-color_text">{name}</h2>
                    <p className="text-sm text-color_text_sec">{say}</p>
                </div>
                <span aria-hidden className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-200 p-1.5 dark:bg-slate-400/80">
                    <ItemArt src={art} book={book} width={80} height={64} decoding="async" className="h-full w-full object-contain" />
                </span>
            </div>
            {children}
        </>
    );
}

type C = ReturnType<typeof useStationCopy>;

/** What the piece opens, and whether that is new at this mark or a quick way to an open page. */
function Opens({ c, p, door }: { c: C; p: PieceDef; door: string }) {
    return (
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-color_text">
            <span>
                {c.opens}: <span className="font-semibold">{door}</span>
            </span>
            <span className="rounded-full border border-border_detail bg-background px-2 py-0.5 text-xs text-color_text_sec">{c[p.opens]}</span>
        </p>
    );
}

/** Said plainly: a page behind a quick way was open to everyone all along. */
function Notes({ c, p }: { c: C; p: PieceDef }) {
    return (
        <div className="mt-2 flex flex-col gap-1 pe-14 text-xs text-color_text_sec lg:pe-0">
            <p className="text-sm" data-testid="station-life">
                <span className="font-semibold text-color_text">{c.life}:</span> {c.pieces[p.id].life}
            </p>
            {p.opens === 'shortcut' ? <p>{c.shortcutNote}</p> : null}
            <GarageItems p={p} text={c.garage} />
        </div>
    );
}
