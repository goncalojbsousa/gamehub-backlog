'use client';

/**
 * The play screen's session (A3): play time, the postMessage SDK bridge,
 * GAME_LOAD timing and the end of a round, which opens the result card (A4)
 * and, for a guest, may arm the save prompt (A8).
 *
 * Every event goes through the PlayerProvider into the IndexedDB outbox, so
 * leaving mid-round loses nothing that was played.
 */

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, readAllGameStats, setMeta, totalRounds } from '@/src/lib/player/record';
import { guestAgeAskDue, markAsked, readGuestAge, writeGuestAge } from '@/src/lib/player/guest-age';
import { OWN_GAMES_LOWER_IS_BETTER } from '@/src/data/own-game-rules';
import {
    MANUAL_ROUND_AFTER_MS,
    MAX_ERROR_REPORTS,
    PLAY_MIN_CHUNK_MS,
    PLAY_SAMPLE_MS,
    PlayClock,
    estimateXp,
    gameOrigin,
    mayAskChip,
    parseSdkMessage,
    rememberAsked,
    reviewPromptDue,
    savePromptDue,
    type SavePromptState,
} from '@/src/lib/player/playSession';
import { NOTE_LIMITS } from '@/src/lib/learn/standard';
import type { SaveLink, SaveMessage, SaveSide } from '@/src/lib/saves/link';
import type { ActiveIdentity } from '@/src/lib/player/types';
import type { ResultStat } from '@/src/lib/player/result-stats';
import type { RoundResult } from './result-card';

const SAVE_PROMPT_META = 'savePrompt';
const REVIEW_PROMPT_META = 'reviewPrompted';

/** Why this visit starts a new round: a friend's challenge (?c=), or the daily card (?daily=1). */
export type FreshReason = 'challenge' | 'daily';
export function freshReason(search: string): FreshReason | null {
    const q = new URLSearchParams(search);
    return /^[A-Za-z0-9]{8,12}$/.test(q.get('c') ?? '') ? 'challenge' : q.get('daily') === '1' ? 'daily' : null;
}
export interface SaveQuestion {
    here: SaveSide;
    there: SaveSide;
    onChoose: (which: 'here' | 'there') => void;
}

export interface PlaySession {
    /** Two machines went apart: which one to play on (doc 100 §5). Asked before the game starts. */
    saveQuestion: SaveQuestion | null;
    /** A new round is on while an unfinished one stays in the save. */
    roundKept: FreshReason | null;
    /** Game without SDK: show the small "Round over?" button. */
    manualRoundAvailable: boolean;
    result: RoundResult | null;
    savePrompt: boolean;
    savePromptTrigger: 'round3' | 'first_best' | null;
    /** B6: ask for a review on this result card. */
    reviewPrompt: boolean;
    /** D3b: ask a guest their age band on this result card (device only, never sent). */
    ageAsk: boolean;
    dismissAgeAsk: () => void;
    dismissReviewPrompt: () => void;
    frameLoaded: (loadMs: number) => void;
    /** P0: a fresh frame was mounted; G9K.ready() is timed from here. */
    frameStarted: () => void;
    /** P0: G9K.loading(pct) of the current frame, null before any (or after ready). */
    loadingPct: number | null;
    /** P0: the game called G9K.ready() in the current frame. */
    gameReady: boolean;
    finishRound: (score: number | null, stats?: ResultStat[]) => Promise<void>;
    closeResult: () => void;
    dismissSavePrompt: () => Promise<void>;
    acceptSavePrompt: () => void;
    track: (name: string, props?: Record<string, string | number | boolean | null>) => void;
    /** D3: play time counted on this screen so far (ms). */
    playedMs: () => number;
    /** D3: current continuous stretch (ms) and a way to restart it. */
    continuousMs: () => number;
    resetContinuous: () => void;
    /** D3: stop (true) or resume counting, e.g. behind the break screen. */
    halt: (on: boolean) => void;
}

function pageActive(): boolean {
    return typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus();
}

/**
 * A guest's progress (XP, bests, streak) lives in IndexedDB until they sign in.
 * After their first finished round, ask the browser not to clear it when the
 * device runs short of space. Chromium and Safari decide silently from how
 * much the site is used. Firefox would show a permission prompt instead, which
 * a child should not meet after a round, so it is not asked there. Once per page view.
 */
let persistAsked = false;
function keepProgress() {
    if (persistAsked) return;
    persistAsked = true;
    if (/Firefox\//.test(navigator.userAgent)) return;
    try {
        void navigator.storage?.persist?.().catch(() => undefined);
    } catch {
        /* not supported */
    }
}

/**
 * `opaqueFrame`: the frame is sandboxed without allow-same-origin, so its
 * messages come from the origin "null"; they are still only taken from our
 * own frame window. `own`: one of Game9K's own games, the only ones that may ask what Chip wears.
 */
export function usePlaySession(gameSlug: string, gameUrl: string, frameRef: RefObject<HTMLIFrameElement | null>, opaqueFrame = false, own = false): PlaySession {
    const player = useOptionalPlayer();
    const record = player?.record;
    const identityKind = player?.identity?.kind ?? null;

    const clock = useRef(new PlayClock());
    const sdkSeen = useRef(false);
    const newGameBonus = useRef(false);
    const resultOpen = useRef(false);
    const halted = useRef(false);
    const [manualRoundAvailable, setManual] = useState(false);
    const [result, setResult] = useState<RoundResult | null>(null);
    const [savePrompt, setSavePrompt] = useState(false);
    const [savePromptTrigger, setTrigger] = useState<'round3' | 'first_best' | null>(null);
    const [reviewPrompt, setReviewPrompt] = useState(false);
    const [ageAsk, setAgeAsk] = useState(false);
    const [loadingPct, setLoadingPct] = useState<number | null>(null);
    const [gameReady, setGameReady] = useState(false);
    // P0: one ready and a few error reports per frame; the time counts from the frame's mount.
    const frameAt = useRef(Date.now());
    const readySent = useRef(false);
    const errorsSent = useRef(0);
    /** Notes this page view has already passed on (docs/nghiep-vu/101). */
    const learnt = useRef(new Set<string>());
    const keeper = useRef(player);
    /** Game saves (docs/nghiep-vu/100) of the current frame, and those waiting to know who plays. */
    const saves = useRef<Promise<SaveLink> | null>(null);
    const waiting = useRef<((id: ActiveIdentity) => void)[]>([]);
    const [saveQuestion, setSaveQuestion] = useState<SaveQuestion | null>(null);
    const [roundKept, setRoundKept] = useState<FreshReason | null>(null);
    useEffect(() => {
        keeper.current = player;
        const id = player?.identity;
        if (id) for (const go of waiting.current.splice(0)) go(id);
    }, [player]);

    const track = useCallback<PlaySession['track']>(
        (name, props) => {
            void record?.({ kind: 'track', name, props });
        },
        [record]
    );

    const writePlayTime = useCallback(
        (minChunk: number) => {
            const ms = clock.current.take(minChunk);
            if (ms > 0) {
                void record?.({ kind: 'play', type: 'PLAY_TIME', gameSlug, durationMs: ms }).then((r) => {
                    // Whichever event is first for this game carries the new-game XP.
                    if (r?.newGame) newGameBonus.current = true;
                });
            }
        },
        [record, gameSlug]
    );

    // Play time: sampled while visible + focused (a click into the game frame
    // keeps document.hasFocus() true), not while the result card is read.
    useEffect(() => {
        const c = new PlayClock();
        clock.current = c;
        sdkSeen.current = false;
        setManual(false);
        const timer = window.setInterval(() => {
            // The light card (doc 49 §3) leaves the game in reach: a game without the SDK says nothing
            // when the player goes on, so a tap into its frame is what tells play from reading the card.
            const playingOn = !sdkSeen.current && frameRef.current !== null && document.activeElement === frameRef.current;
            const active = pageActive() && (!resultOpen.current || playingOn) && !halted.current;
            if (c.sample(Date.now(), active)) writePlayTime(0);
            if (!sdkSeen.current && !resultOpen.current && c.msSinceRound >= MANUAL_ROUND_AFTER_MS) setManual(true);
        }, PLAY_SAMPLE_MS);
        c.sample(Date.now(), pageActive());

        const onHide = () => {
            if (document.visibilityState === 'hidden') {
                c.sample(Date.now(), true);
                writePlayTime(PLAY_MIN_CHUNK_MS);
                c.pause();
            }
        };
        const onPageHide = () => {
            c.sample(Date.now(), true);
            writePlayTime(PLAY_MIN_CHUNK_MS);
            c.pause();
        };
        document.addEventListener('visibilitychange', onHide);
        window.addEventListener('pagehide', onPageHide);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', onHide);
            window.removeEventListener('pagehide', onPageHide);
            c.sample(Date.now(), pageActive());
            // Drain everything pending, one ≤ 5-minute chunk at a time.
            for (let ms = c.take(PLAY_MIN_CHUNK_MS); ms > 0; ms = c.take(PLAY_MIN_CHUNK_MS)) {
                void record?.({ kind: 'play', type: 'PLAY_TIME', gameSlug, durationMs: ms });
            }
        };
    }, [gameSlug, record, writePlayTime, frameRef]);

    const finishRound = useCallback<PlaySession['finishRound']>(
        async (score, stats) => {
            if (!record || resultOpen.current) return;
            resultOpen.current = true;
            setManual(false);
            clock.current.roundFinished();
            writePlayTime(PLAY_MIN_CHUNK_MS);

            // Timed games (fewest seconds wins) keep their best the other way round; S10.
            const scoreOrder = OWN_GAMES_LOWER_IS_BETTER.has(gameSlug) ? 'ASC' : 'DESC';
            const r = await record({ kind: 'play', type: 'ROUND_END', gameSlug, ...(score !== null ? { score } : {}) }, { scoreOrder });
            if (!r) {
                resultOpen.current = false;
                return;
            }
            keepProgress();
            const beatPreviousBest = score !== null && r.personalBest && r.previousBest !== null;
            const xp = estimateXp({
                roundsToday: r.day?.rounds ?? 1,
                newGame: newGameBonus.current || Boolean(r.newGame),
                newGamesToday: r.day?.newGames ?? 1,
                beatPreviousBest,
                bestsToday: r.day?.bests ?? 1,
            });
            newGameBonus.current = false;
            // D3b: a guest's age band, asked at this break when due. Decided before the card
            // opens, so the card never shows Chip hoa tiêu's line and the question together. Read and written on
            // this device only; no event, no outbox, no request carries it.
            let ageShowing = false;
            if (identityKind !== null && identityKind !== 'account') {
                try {
                    const state = readGuestAge();
                    const now = Date.now();
                    const stats = state.band === null ? await readAllGameStats(r.event.playerId) : [];
                    const totalPlayMs = stats.reduce((sum, row) => sum + (row.playMs ?? 0), 0);
                    if (guestAgeAskDue({ isGuest: true, totalPlayMs, roundsToday: r.day?.rounds ?? 1, now }, state)) {
                        writeGuestAge(markAsked(state, now));
                        setAgeAsk(true);
                        ageShowing = true;
                    }
                } catch {
                    /* the question is optional */
                }
            }

            setResult({
                score,
                best: r.stat?.bestScore ?? null,
                previousBest: r.previousBest,
                // A first round of 0 points is no record to cheer (tester report 2026-12).
                personalBest: score !== null && r.personalBest && !(scoreOrder === 'DESC' && score === 0 && r.previousBest === null),
                xp,
                // Shown on this card and nowhere else: `record` above never sees them (doc 138).
                ...(stats?.length ? { stats } : {}),
            });
            track('result_card_view', { gameSlug, isBest: beatPreviousBest });

            let saveShowing = ageShowing;
            if (identityKind === 'guest' && !ageShowing) {
                try {
                    const state = (await getMeta<SavePromptState>(SAVE_PROMPT_META)) ?? { shownAt: null, dismissals: 0 };
                    const rounds = await totalRounds(r.event.playerId);
                    const now = Date.now();
                    if (savePromptDue({ isGuest: true, totalRounds: rounds, beatPreviousBest, now }, state)) {
                        const trigger = beatPreviousBest ? 'first_best' : 'round3';
                        await setMeta<SavePromptState>(SAVE_PROMPT_META, { ...state, shownAt: now });
                        setTrigger(trigger);
                        setSavePrompt(true);
                        saveShowing = true;
                        track('save_prompt_view', { trigger });
                    }
                } catch {
                    /* the prompt is optional */
                }
            }

            // B6: third round of this game → ask for a review, once per game.
            try {
                const asked = (await getMeta<string[]>(REVIEW_PROMPT_META)) ?? [];
                const due = reviewPromptDue({
                    gameRounds: r.stat?.rounds ?? 0,
                    alreadyAsked: asked.includes(gameSlug),
                    savePromptShowing: saveShowing,
                });
                if (due) {
                    await setMeta<string[]>(REVIEW_PROMPT_META, rememberAsked(asked, gameSlug));
                    setReviewPrompt(true);
                    track('review_prompt_view', { gameSlug, signedIn: identityKind !== 'guest' });
                }
            } catch {
                /* the prompt is optional */
            }
        },
        [record, gameSlug, identityKind, track, writePlayTime]
    );

    // SDK bridge: only the game's own origin, only from our frame.
    useEffect(() => {
        const origin = gameOrigin(gameUrl, window.location.href);
        if (!origin) return;
        const saveLink = () =>
            (saves.current ??= import('@/src/lib/saves/link').then((m) =>
                m.createSaveLink(
                    gameSlug,
                    async () => keeper.current?.identity ?? new Promise<ActiveIdentity>((go) => waiting.current.push(go)),
                    // To this game's own origin only: a frame that went elsewhere does not get the save.
                    (reply) => frameRef.current?.contentWindow?.postMessage(reply, opaqueFrame ? '*' : origin),
                    {
                        fresh: freshReason(window.location.search) !== null,
                        ask: (here, there) =>
                            new Promise((choose) => {
                                const onChoose = (which: 'here' | 'there') => {
                                    setSaveQuestion(null);
                                    choose(which);
                                    frameRef.current?.focus();
                                };
                                setSaveQuestion({ here, there, onChoose });
                            }),
                    }
                )
            ));
        const onSave = (msg: SaveMessage) => {
            // A new document in the frame starts a new link; the last one finishes on its own.
            if (msg.type === 'load') {
                saves.current = null;
                setSaveQuestion(null);
                setRoundKept(null);
                frameRef.current?.contentWindow?.postMessage({ type: 'g9k:loaded', wait: true }, opaqueFrame ? '*' : origin);
            }
            void saveLink().then((link) => link.handle(msg), () => (saves.current = null));
        };
        const onLeave = () => void saves.current?.then((link) => link.leave());
        const onHidden = () => {
            if (document.visibilityState === 'hidden') onLeave();
        };
        const onMessage = (event: MessageEvent) => {
            const frameWindow = frameRef.current?.contentWindow;
            if (frameWindow && event.source !== frameWindow) return;
            // An opaque frame posts from "null": accepted only when it is our frame's own window.
            const allowed = opaqueFrame && frameWindow ? [origin, 'null'] : [origin];
            const msg = parseSdkMessage(event.data, event.origin, allowed);
            if (!msg) return;
            if (msg.type === 'coop') {
                // S11 · which path a co-op room took (P2P or the Supabase fallback), for the traffic numbers.
                void record?.({ kind: 'track', name: 'coop_join', props: { gameSlug, via: msg.via, players: msg.players } });
                return;
            }
            if (msg.type === 'learn') {
                // Study notebook: only notes Game9K has approved for this game are kept (keepNote); nothing shows during play.
                const { current: p } = keeper;
                const key = `${gameSlug}/${msg.id}`;
                if (!p || learnt.current.has(key) || learnt.current.size >= NOTE_LIMITS.notes) return;
                learnt.current.add(key);
                void import('@/src/lib/learn/device').then((m) => m.keepNote(p, gameSlug, msg.id)).catch(() => learnt.current.delete(key));
                return;
            }
            if (msg.type === 'chip') {
                // "Chip của bạn trong game" (doc 138): item ids and colours, read from this device, to our own frame only.
                const pageOrigin = window.location.origin;
                if (!frameWindow || !mayAskChip({ own, opaque: opaqueFrame, gameUrl, eventOrigin: event.origin, pageOrigin })) return;
                void Promise.all([import('@/src/lib/chip-items/for-game'), keeper.current?.identity ?? new Promise<ActiveIdentity>((go) => waiting.current.push(go))])
                    .then(([m, id]) => m.readChipLook(id.playerId))
                    .then((look) => frameWindow.postMessage({ type: 'g9k:chip_look', items: look.items, colors: look.colors }, pageOrigin))
                    .catch(() => undefined); // no answer: the game keeps the default Chip
                return;
            }
            if (msg.type === 'load' || msg.type === 'save' || msg.type === 'restore') return onSave(msg);
            if (msg.type === 'round_kept') return setRoundKept(freshReason(window.location.search));
            if (msg.type === 'loading') {
                if (!readySent.current) setLoadingPct(msg.pct);
                return;
            }
            if (msg.type === 'ready') {
                // P0: soft-launch load time = time until the game is playable, not until the frame's load event.
                if (readySent.current) return;
                readySent.current = true;
                setGameReady(true);
                setLoadingPct(null);
                const ms = Math.min(Math.max(0, Math.round(Date.now() - frameAt.current)), 3_600_000);
                void record?.({ kind: 'track', name: 'game_ready', props: { gameSlug, ms } });
                return;
            }
            if (msg.type === 'error') {
                // P0: crash-free plays. Only the class name of the error; at most a few per frame.
                if (errorsSent.current >= MAX_ERROR_REPORTS) return;
                errorsSent.current += 1;
                void record?.({ kind: 'track', name: 'game_error', props: { gameSlug, kind: msg.kind } });
                return;
            }
            sdkSeen.current = true;
            setManual(false);
            if (msg.type === 'round_start') {
                // Restarted inside the game with the light card still up: this round, its score and its
                // time (D3 limits) count like any other. The card stays until the next one replaces it.
                resultOpen.current = false;
                void record?.({ kind: 'play', type: 'ROUND_START', gameSlug });
            } else {
                void finishRound(msg.score, msg.stats);
            }
        };
        window.addEventListener('message', onMessage);
        document.addEventListener('visibilitychange', onHidden);
        window.addEventListener('pagehide', onLeave);
        return () => {
            window.removeEventListener('message', onMessage);
            document.removeEventListener('visibilitychange', onHidden);
            window.removeEventListener('pagehide', onLeave);
            onLeave();
        };
    }, [gameUrl, gameSlug, frameRef, record, finishRound, opaqueFrame, own]);

    const frameStarted = useCallback(() => {
        frameAt.current = Date.now();
        readySent.current = false;
        errorsSent.current = 0;
        setGameReady(false);
        setLoadingPct(null);
    }, []);

    const frameLoaded = useCallback<PlaySession['frameLoaded']>(
        (loadMs) => {
            void record?.({ kind: 'play', type: 'GAME_LOAD', gameSlug, durationMs: Math.min(Math.max(0, Math.round(loadMs)), 3_600_000) }).then(
                (r) => {
                    if (r?.newGame) newGameBonus.current = true;
                }
            );
        },
        [record, gameSlug]
    );

    const closeResult = useCallback(() => {
        resultOpen.current = false;
        setResult(null);
        setSavePrompt(false);
        setReviewPrompt(false);
        setAgeAsk(false);
    }, []);

    const dismissReviewPrompt = useCallback(() => setReviewPrompt(false), []);
    const dismissAgeAsk = useCallback(() => setAgeAsk(false), []);

    const dismissSavePrompt = useCallback(async () => {
        setSavePrompt(false);
        track('save_prompt_dismiss', { trigger: savePromptTrigger });
        try {
            const state = (await getMeta<SavePromptState>(SAVE_PROMPT_META)) ?? { shownAt: Date.now(), dismissals: 0 };
            await setMeta<SavePromptState>(SAVE_PROMPT_META, { ...state, dismissals: state.dismissals + 1 });
        } catch {
            /* optional */
        }
    }, [track, savePromptTrigger]);

    const acceptSavePrompt = useCallback(() => {
        track('save_prompt_accept', { trigger: savePromptTrigger });
    }, [track, savePromptTrigger]);

    const playedMs = useCallback(() => clock.current.totalMs, []);
    const continuousMs = useCallback(() => clock.current.continuousMs, []);
    const resetContinuous = useCallback(() => clock.current.resetContinuous(), []);
    const halt = useCallback((on: boolean) => {
        halted.current = on;
    }, []);

    return {
        manualRoundAvailable,
        result,
        savePrompt,
        savePromptTrigger,
        reviewPrompt,
        dismissReviewPrompt,
        ageAsk,
        dismissAgeAsk,
        frameLoaded,
        frameStarted,
        loadingPct,
        gameReady,
        finishRound,
        closeResult,
        dismissSavePrompt,
        acceptSavePrompt,
        track,
        playedMs,
        continuousMs,
        resetContinuous,
        saveQuestion,
        roundKept,
        halt,
    };
}
