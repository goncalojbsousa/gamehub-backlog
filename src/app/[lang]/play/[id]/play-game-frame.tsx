'use client'

import { CreditLine } from '@/src/components/play/credit-line';
import { GameCover } from '@/src/components/play/game-cover';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { BsGrid, BsShare } from 'react-icons/bs';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { GameRatingStars } from '@/src/components/game-rating-stars';
import { GameStatusControls } from '@/src/components/game-status-controls';
import { PlanStageBar } from '@/src/components/play/plan-stage-bar';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { OWN_GAME_SCIENCE_LINKS, OWN_GAMES_LOWER_IS_BETTER } from '@/src/data/own-game-rules';
import { aboutKey, canChallengeWith, looksVietnamese, manualRoundReady, playHref, startNextRound } from '@/src/components/play/play-extras';
import type { MinAge } from '@/src/data/age-ratings';
import type { GameCredit } from '@/src/lib/catalog/studio';
import { cardImageUrl, categoryLabel, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import { rememberPlayed } from '@/src/lib/recentlyPlayed';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { ResultCard, type NavigatorInput } from '@/src/components/play/result-card';
import { isGoneGame, knownAge, maxAgeFor } from '@/src/lib/chip/next-step';
import { safeAge } from '@/src/lib/player/age';
import { useTimeGuard } from '@/src/components/play/use-time-guard';
import { TimeGuardPanel } from '@/src/components/play/time-guard-panel';
import { usePlaySession } from '@/src/components/play/use-play-session';
import { useAchievements } from '@/src/components/achievements/use-achievements';
import type { Achievement } from '@/src/lib/achievements/standard';
import { frameSandbox } from '@/src/lib/player/sandbox';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import type { ShareTarget } from '@/src/components/share/share-sheet';
import { beats, pointsToBeat } from '@/src/lib/share/compare';
import { authHeaders } from '@/src/lib/player/sync';
import { PinButton } from '@/src/components/play/pin-button';
import { controlsFor, type Control } from '@/src/lib/catalog/controls';
import { optional } from '@/src/lib/perf/optional';
import { useInstall } from '@/src/lib/perf/install';
import { ColorVisionFilters, ColorVisionPicker, colorVisionFilter, useColorVision } from '@/src/components/play/color-vision';
import { lockCurrentOrientation, unlockOrientation, useScreenAwake } from '@/src/components/play/use-screen-awake';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import type { ScoreOrder } from '@/src/lib/leaderboard/rules';

/** Laptop layout (Tailwind `lg`): null until the browser answers. */
function useWide(): boolean | null {
    const [wide, setWide] = useState<boolean | null>(null);
    useEffect(() => {
        const media = window.matchMedia('(min-width: 1024px)');
        const update = () => setWide(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);
    return wide;
}

// Below the game, or opened on demand: loaded after the page is up, so the
// reviews (date-fns, DOMPurify) and the share sheet never delay the game.
const GameReviews = dynamic(() => import('@/src/components/game-reviews').then((m) => m.GameReviews), {
    ssr: false,
    loading: () => <div id="reviews-section" className="min-h-40" aria-hidden />,
});
// S12: the XP · record · challenge strip under our own games, after the game itself.
const OwnGameStrip = dynamic(() => import('@/src/components/play/own-game-strip').then((m) => m.OwnGameStrip), {
    ssr: false,
    loading: () => <div className="mt-2 min-h-[3.25rem] rounded-xl bg-color_sec" aria-hidden />,
});
// Bảng xếp hạng: after the page is up, beside the game (laptop) or folded under it (phone).
const BoardPanel = dynamic(() => import('@/src/components/leaderboard/board-panel').then((m) => m.BoardPanel), {
    ssr: false,
    loading: () => <div className="min-h-64 rounded-xl bg-color_sec" aria-hidden />,
});
// "Chip đố bạn" (doc 118): the game's quiz in the facts column, only for games that have one.
const GameQuiz = dynamic(() => import('@/src/components/play/game-quiz').then((m) => m.GameQuiz), {
    ssr: false,
    loading: () => null,
});
// EMB-1: in place of a tracking player for an under-18 (src/lib/catalog/minor-blocked.ts).
const KidBlocked = dynamic(() => import('@/src/components/play/kid-blocked'), {
    ssr: false,
    loading: () => <div className="min-h-[420px] w-full rounded-xl bg-color_sec lg:min-h-[480px]" aria-hidden />,
});
const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });
// Game saves (doc 100 §5): only when two machines went apart, or a new round starts while an unfinished one is kept.
const SaveChoice = dynamic(() => import('@/src/components/saves/save-panel').then((m) => m.SaveChoice), { ssr: false });
const FreshRoundNote = dynamic(() => import('@/src/components/saves/save-panel').then((m) => m.FreshRoundNote), { ssr: false });
// Achievements (doc 154): one file after the page is up, only for a game that has a set.
const achievementParts = () => import('@/src/components/achievements/play-achievements');
const AchievementRow = dynamic(() => optional(achievementParts().then((m) => m.AchievementRow)), {
    ssr: false,
    loading: () => <div className="mt-3 min-h-[5.75rem] rounded-xl bg-color_sec lg:min-h-[3.25rem]" aria-hidden />,
});
const AchievementToast = dynamic(() => optional(achievementParts().then((m) => m.AchievementToast)), { ssr: false });
const RoundAchievements = dynamic(() => optional(achievementParts().then((m) => m.RoundAchievements)), { ssr: false });
const AchievementSheet = dynamic(() => optional(achievementParts().then((m) => m.AchievementSheet)), { ssr: false });
const NO_ACHIEVEMENTS: readonly Achievement[] = [];
// Khoảnh khắc Game9K (doc 48): only after "Gửi khoảnh khắc" is pressed.
const MomentSheet = dynamic(() => import('@/src/components/moments/moment-sheet'), { ssr: false });

const CONTROL_ICON: Record<Control, string> = { arrows: '⬆️', wasd: '⌨️', space: '␣', mouse: '🖱️', touch: '👆', drag: '✋' };
const CONTROL_KEY = {
    arrows: 'play.control.arrows',
    wasd: 'play.control.wasd',
    space: 'play.control.space',
    mouse: 'play.control.mouse',
    touch: 'play.control.touch',
    drag: 'play.control.drag',
} as const satisfies Record<Control, string>;

/** A3: after this long without `load`, offer lighter games. */
const SLOW_HINT_MS = 5000;
/** After this long the note says the wait is unusual; the frame keeps loading. */
const LATE_MS = 15000;
/** EMB-1: longest wait for the player's age before a tracking player opens. */
const AGE_WAIT_MS = 1500;

export interface GameSuggestion {
    id: string;
    title: string;
    image: string;
    /** For the line under the title (who made it); only the "Game giống thế này" cards show it. */
    url?: string;
    studio?: string;
    /** Minimum age of the game (src/data/age-ratings.ts), when the page knows it. */
    age?: number;
    /** Its player tracks before consent: never offered to an under-18 (src/lib/catalog/minor-blocked.ts). */
    tp?: boolean;
}

/**
 * One game's page: the player, plus tracking and reviews. Title and status
 * controls in the header, a narrow facts column on the left, the player and the
 * review thread in the main column. The game runs in a third-party iframe,
 * which may load slowly or never (see the timers below).
 */
/** Title font by length, so a long name still fits on one line of a phone. */
function titleSizeClass(title: string): string {
    if (title.length > 40) return 'text-sm sm:text-base lg:text-xl';
    if (title.length > 26) return 'text-base sm:text-lg lg:text-2xl';
    return 'text-lg sm:text-xl lg:text-2xl';
}

export default function PlayGameFrame({ game, own, ownControls = null, suggestions, more = [], credit, age, board = null, achievements = NO_ACHIEVEMENTS, notes = null, guide = null, education = null, news = null }: { game: PlayComboGame; /** One of Game9K's own games. */ own: boolean; /** Its controls (OWN_GAME_PLAY): looked up on the server, so the page does not carry the list of every game. */ ownControls?: Control[] | null; suggestions: GameSuggestion[]; more?: GameSuggestion[]; credit?: GameCredit | null; age: MinAge; board?: ScoreOrder | null; /** Doc 154: the game's achievements in the page's language; empty for a game without a set. */ achievements?: readonly Achievement[]; /** G7: the studio's devlog, server-rendered, under the summary. */ notes?: React.ReactNode; /** Doc 94: Chip and the link to the game's guide, server-rendered, under the frame. */ guide?: React.ReactNode; /** "Game giáo dục", server-rendered: in the side column on laptops, under "Game giống thế này" on phones. */ education?: React.ReactNode; /** "Bài khác của Chip" with this game's guide first, above the footer. */ news?: React.ReactNode }) {
    const { t, locale } = useLanguage();
    const router = useRouter();
    // "Chip đố bạn" is written in vi and en; the other languages read the English one.
    const quizLang = locale === 'vi' ? 'vi' : 'en';
    const player = useOptionalPlayer();
    const [state, setState] = useState<'loading' | 'ready'>('loading');
    const [slow, setSlow] = useState(false);
    const [late, setLate] = useState(false);
    const [frameKey, setFrameKey] = useState(0);
    const [notice, setNotice] = useState<string | null>(null);
    const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
    const [momentOpen, setMomentOpen] = useState(false);
    /** C2: the challenge this visit answers (`?c=` from /c/{code}). */
    const [challenge, setChallenge] = useState<{ code: string; score: number; order: 'ASC' | 'DESC'; name: string | null } | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mountedAt = useRef<number>(Date.now());
    const frameRef = useRef<HTMLIFrameElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    /**
     * Theater: the game alone on the screen, Esc or the button to come back.
     * Real fullscreen where the browser has it for a page element (Android,
     * desktop, iPad as `webkit…`). iPhone Safari has none, and some in-app
     * browsers refuse it: there the stage covers the screen instead (`theater`).
     */
    const [theater, setTheater] = useState(false);
    const [nativeFull, setNativeFull] = useState(false);
    useScrollLock(theater);
    /**
     * A phone turned sideways (owner 18/12/2026, Mr Santa Run 2): the screen is
     * ~340-430px tall and the site bar alone takes ~250px, so the game was
     * hidden under it. Turning the phone now puts the game alone on the screen,
     * as the "Toàn màn hình" button does. Theater, not the Fullscreen API: a
     * rotation is not a tap, so browsers refuse real fullscreen there, and
     * iPhone Safari has none for a page element. Turning back upright leaves it;
     * ✕ leaves it until the next turn.
     */
    const autoTheater = useRef<'off' | 'on' | 'dismissed' | 'manual'>('off');
    useEffect(() => {
        const query = window.matchMedia('(orientation: landscape) and (pointer: coarse) and (max-height: 500px)');
        const apply = () => {
            if (query.matches) {
                if (autoTheater.current !== 'off') return;
                const doc = document as Document & { webkitFullscreenElement?: Element | null };
                if (document.fullscreenElement || doc.webkitFullscreenElement) return;
                autoTheater.current = 'on';
                setTheater(true);
            } else if (autoTheater.current !== 'manual') {
                // Only the turn's own theater closes; one the player opened with the button stays.
                if (autoTheater.current === 'on') setTheater(false);
                autoTheater.current = 'off';
            }
        };
        apply();
        query.addEventListener('change', apply);
        return () => query.removeEventListener('change', apply);
    }, []);
    const fullscreen = () => {
        const el = stageRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void }) | null;
        if (!el) return;
        renewAwake();
        const doc = document as Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
        if (theater) {
            autoTheater.current = autoTheater.current === 'on' ? 'dismissed' : 'off';
            setTheater(false);
            return;
        }
        if (document.fullscreenElement || doc.webkitFullscreenElement) {
            if (document.exitFullscreen) void document.exitFullscreen().catch(() => undefined);
            else doc.webkitExitFullscreen?.();
            return;
        }
        session.track('fullscreen', { gameSlug: game.id });
        const request = el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el);
        const cover = () => {
            autoTheater.current = 'manual';
            setTheater(true);
        };
        if (!request) return cover();
        try {
            const done = request();
            if (done && typeof done.then === 'function') done.then(lockCurrentOrientation).catch(cover);
        } catch {
            cover();
        }
    };
    /**
     * While the stage covers the screen (real fullscreen or theater), the page
     * around it is hidden: a dialog left there is invisible and the round looks
     * stuck. Dialogs then open inside the stage.
     */
    const overStage = (node: ReactNode) => ((theater || nativeFull) && stageRef.current ? createPortal(node, stageRef.current) : node);
    // Leaving fullscreen by Esc or the system back gesture also frees rotation.
    useEffect(() => {
        const onChange = () => {
            const doc = document as Document & { webkitFullscreenElement?: Element | null };
            const full = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
            setNativeFull(full);
            if (!full) unlockOrientation();
        };
        document.addEventListener('fullscreenchange', onChange);
        document.addEventListener('webkitfullscreenchange', onChange);
        return () => {
            document.removeEventListener('fullscreenchange', onChange);
            document.removeEventListener('webkitfullscreenchange', onChange);
        };
    }, []);
    useEffect(() => {
        if (!theater) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            autoTheater.current = autoTheater.current === 'on' ? 'dismissed' : 'off';
            setTheater(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [theater]);
    // F: fullscreen, N: the suggested next game. Only while our page has focus:
    // once the player clicks into the game, keys go to the game, never to us.
    const nextHref = more[0] ? playHref(more[0].id, more[0].title) : null;
    const keysRef = useRef({ fullscreen, next: nextHref });
    keysRef.current = { fullscreen, next: nextHref };
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
            const el = event.target as HTMLElement | null;
            if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
            const key = event.key.toLowerCase();
            if (key === 'f') {
                event.preventDefault();
                keysRef.current.fullscreen();
            } else if (key === 'n' && keysRef.current.next) {
                event.preventDefault();
                router.push(keysRef.current.next);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [router]);
    /**
     * The frame is mounted on the client only. In server HTML it could finish
     * loading before React attaches onLoad: the load would go unseen and the
     * loading note would stay over a game that works. It also kept a minor's
     * game from waiting for the D3 check.
     */
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    /**
     * S12: the player has reached into the frame (a click or tap gives it
     * focus, which blurs our window). Until then a game without the SDK gets
     * no "Xong lượt?": it may never have loaded (tester: slope-racing-3d).
     */
    const [touched, setTouched] = useState(false);
    useEffect(() => {
        const onBlur = () => {
            if (document.activeElement && document.activeElement === frameRef.current) setTouched(true);
        };
        window.addEventListener('blur', onBlur);
        return () => window.removeEventListener('blur', onBlur);
    }, []);
    /**
     * S12: our own games run on this origin. Their sound switch is the one in
     * the game's own corner (fx.js, Xe ủi tuyết): the page adds none, so there
     * is never a second speaker button out of step with it.
     */
    /**
     * Khoảnh khắc Game9K: our own games are on this origin, so the sheet reads the last round's
     * scene straight from the game (G9K.moment(), public/g/g9k.js); checked again on the server.
     */
    const momentScene = useCallback((): unknown => {
        try {
            const g9k = (frameRef.current?.contentWindow as (Window & { G9K?: { moment?: () => unknown } }) | null)?.G9K;
            return typeof g9k?.moment === 'function' ? g9k.moment() : null;
        } catch {
            return null; // another origin
        }
    }, []);
    const frameDoc = () => {
        try {
            return frameRef.current?.contentDocument ?? null;
        } catch {
            return null; // another origin
        }
    };
    // Screen stays on while the game is open (20 minutes, renewed by our controls).
    const [colorVision, setColorVision] = useColorVision();

    const target = { source: 'PLAYCOMBO' as const, playComboId: game.id };
    const identity = player?.identity ?? null;

    // Read on the client so the page itself stays static.
    useEffect(() => {
        const code = new URLSearchParams(window.location.search).get('c');
        if (!code || !/^[A-Za-z0-9]{8,12}$/.test(code)) return;
        const headers = identity && !identity.ephemeral ? authHeaders(identity) : undefined;
        fetch(`/api/challenge/${code}`, { headers, credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { link: { gameSlug: string; score: number | null; scoreOrder: 'ASC' | 'DESC'; nickname: string | null; expired: boolean } } | null) => {
                const link = data?.link;
                if (link && link.gameSlug === game.id && link.score !== null && !link.expired) {
                    setChallenge({ code, score: link.score, order: link.scoreOrder, name: link.nickname });
                }
            })
            .catch(() => undefined);
    }, [game.id, identity]);
    // P0: allow-same-origin only where it cannot reach Game9K's own origin (src/lib/player/sandbox.ts).
    const sandbox = useMemo(() => frameSandbox(game.url, typeof window === 'undefined' ? '' : window.location.origin, own), [game.url, own]);
    const earned = useAchievements(game.id, achievements);
    const [setOpen, setSetOpen] = useState(false);
    const openSet = () => setSetOpen(true);
    const closeSet = useCallback(() => setSetOpen(false), []);
    const session = usePlaySession(game.id, game.url, frameRef, sandbox.opaque, earned);
    const { frameStarted } = session;
    const trackRef = useRef(session.track);
    trackRef.current = session.track;
    // D3: under-18 limits (accounts and guests who said so), Chip's eye-rest line for guests of unknown age.
    const guard = useTimeGuard(game.id, session, age);
    const stopped = guard.state.kind === 'hit';
    // Our own games list their controls from their code; others are read from the blurb.
    const controls = ownControls ?? controlsFor(game.description);
    const lowerIsBetter = OWN_GAMES_LOWER_IS_BETTER.has(game.id);
    const installer = useInstall();
    // The screen may sleep again during a break or once today's time is up.
    const { renew: renewAwake } = useScreenAwake(mounted && !stopped);
    // A minor waits for the all-device check before the game starts.
    const waiting = guard.minor === true && guard.state.kind === 'checking';
    // EMB-1: a player that tracks before consent never opens for a known under-18.
    // While the age is still unknown it waits a moment (at most AGE_WAIT_MS), so it
    // does not load and then vanish; without an answer by then it opens as before.
    const trackingFrame = !own && blockedForMinors(game.url);
    const kidBlocked = trackingFrame && guard.minor === true;
    const [ageWaitOver, setAgeWaitOver] = useState(false);
    useEffect(() => {
        if (!trackingFrame) return;
        const timer = window.setTimeout(() => setAgeWaitOver(true), AGE_WAIT_MS);
        return () => window.clearTimeout(timer);
    }, [trackingFrame]);
    const ageUnknown = trackingFrame && guard.minor === null && !ageWaitOver;

    // The legacy recently-played shelf still reads localStorage until every
    // device has run the IndexedDB migration once; keep feeding it.
    useEffect(() => {
        rememberPlayed(game.id);
    }, [game.id]);

    useEffect(() => {
        // No `load` after a while means a slow network or an embed that never
        // answers, and nothing tells the two apart. So the timers only explain
        // and offer other games; they never take the frame away, because a slow
        // game would be lost just before it opened.
        mountedAt.current = Date.now();
        frameStarted();
        setState('loading');
        setSlow(false);
        setLate(false);
        slowTimer.current = setTimeout(() => setSlow(true), SLOW_HINT_MS);
        timer.current = setTimeout(() => {
            // F4: track it - not as a GAME_LOAD, which would count as a play -
            // so the admin funnel sees it. The name predates slow games keeping
            // their frame: a GAME_LOAD may still follow.
            trackRef.current('embed_blocked', { gameSlug: game.id });
            setLate(true);
        }, LATE_MS);
        return () => {
            if (timer.current) clearTimeout(timer.current);
            if (slowTimer.current) clearTimeout(slowTimer.current);
        };
    }, [frameKey, game.id, frameStarted]);

    const { frameLoaded } = session;
    const onLoad = useCallback(() => {
        if (timer.current) clearTimeout(timer.current);
        if (slowTimer.current) clearTimeout(slowTimer.current);
        setSlow(false);
        setState('ready');
        frameLoaded(Date.now() - mountedAt.current);
    }, [frameLoaded]);

    /** ↻: a fresh copy of the game. */
    const reload = () => {
        renewAwake();
        session.closeResult();
        setTouched(false);
        setFrameKey((k) => k + 1);
    };
    /**
     * "Chơi lại" on the result card: one tap (S12). Our own games are on this
     * origin, so the next round starts from their end cover without reloading;
     * any other game reloads.
     */
    const [roundKey, setRoundKey] = useState(0);
    const playAgain = () => {
        renewAwake();
        session.closeResult();
        setRoundKey((k) => k + 1);
        if (startNextRound(frameDoc())) {
            frameRef.current?.focus();
            return;
        }
        setFrameKey((k) => k + 1);
    };

    const share = (kind: 'challenge' | 'game', bestOverride?: number) => {
        const score = session.result?.score ?? null;
        const best = bestOverride ?? session.result?.best ?? score;
        setNotice(null);
        if (kind === 'challenge' && best !== null) {
            setShareTarget({
                kind: 'CHALLENGE',
                gameSlug: game.id,
                score: best,
                title: game.title,
                text: t('result.challengeText', { score: best.toLocaleString(locale), game: game.title }),
            });
        } else if (score !== null) {
            setShareTarget({
                kind: 'RESULT',
                gameSlug: game.id,
                score,
                title: game.title,
                text: t('share.resultText', { score: score.toLocaleString(locale), game: game.title }),
            });
        } else {
            setShareTarget({ kind: 'GAME', gameSlug: game.id, title: game.title, text: t('result.shareText', { game: game.title }) });
        }
    };

    const challengeLine = (() => {
        const score = session.result?.score ?? null;
        if (!challenge || score === null) return null;
        return beats(challenge.order, score, challenge.score)
            ? { text: challenge.name ? t('challenge.beaten', { name: challenge.name }) : t('challenge.beatenAnon'), beaten: true }
            : { text: t('challenge.behind', { n: pointsToBeat(challenge.order, score, challenge.score).toLocaleString(locale) }), beaten: false };
    })();

    const signInHref = `/auth/sign-in?callbackUrl=${encodeURIComponent(playHref(game.id, game.title))}`;
    const signInToSave = () => {
        session.acceptSavePrompt();
        router.push(signInHref);
    };

    /**
     * Chip hoa tiêu: what the result card's one next step is chosen from, read
     * when the round ends. Age: the account's birth year, else an under-18
     * answer a guest gave on this device ("Hỏi tuổi khách", doc 50).
     */
    const navigatorInput = (): NavigatorInput => {
        const birthYear = player?.progress?.age?.birthYear;
        const age = knownAge(birthYear == null ? null : safeAge(birthYear), guard.guestAge);
        return {
            time: {
                hit: guard.state.kind === 'hit',
                leftMs: guard.leftMs(),
                continuousMs: session.continuousMs(),
                breakDue: guard.state.kind === 'nudge',
            },
            // EMB-1: never a tracking player for an under-18.
            candidates: guard.minor ? more.filter((m) => !m.tp) : more,
            maxAge: maxAgeFor(age),
            isGone: isGoneGame,
        };
    };

    const closeResult = useCallback(() => {
        setNotice(null);
        session.closeResult();
    }, [session]);

    // Bảng xếp hạng: one panel, in the right column from `lg`, folded under the game below it.
    const wide = useWide();
    const boardFold = useRef<HTMLDetailsElement>(null);
    const boardSlot = useRef<HTMLDivElement>(null);
    const [boardOpen, setBoardOpen] = useState(false);
    const [boardSignal, setBoardSignal] = useState(0);
    const openBoard = () => {
        closeResult();
        setBoardSignal((n) => n + 1);
        const target = wide ? boardSlot.current : boardFold.current;
        if (!wide && boardFold.current) boardFold.current.open = true;
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const boardPanel = board ? (
        <BoardPanel
            game={game.id}
            order={board}
            refreshKey={player?.progress ? `${player.progress.totalXp}` : ''}
            openSignal={boardSignal}
            onChallenge={() => share('challenge')}
            signInHref={signInHref}
        />
    ) : null;

    // B6: the review form opens below the player (a bottom sheet on phones).
    const [reviewSignal, setReviewSignal] = useState(0);
    const [hasReviewed, setHasReviewed] = useState(false);
    const signedIn = identity?.kind === 'account';
    const writeReview = () => {
        session.track('review_prompt_accept', { gameSlug: game.id, signedIn });
        if (!signedIn) {
            router.push(`/auth/sign-in?callbackUrl=${encodeURIComponent(`${playHref(game.id, game.title)}#reviews-section`)}`);
            return;
        }
        closeResult();
        setReviewSignal((n) => n + 1);
    };
    const reviewLater = () => {
        session.track('review_prompt_dismiss', { gameSlug: game.id, signedIn });
        session.dismissReviewPrompt();
    };

    // Pin, the four backlog statuses and the way back: in the title bar from `lg`, under the play
    // controls on phones and tablets (where the title bar keeps only title, age and share).
    const backlogControls = (
        <>
            <PinButton gameSlug={game.id} compact />
            <GameStatusControls target={target} compact />
            {/* Deliberately no "Mở tab mới" link here: the game is meant to be played in the frame
                above, and a second button to leave the page is an exit from the experience. */}
            <Link
                href="/play"
                aria-label={t('play.backToCatalog')}
                title={t('play.backToCatalog')}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border_detail px-3 text-sm font-medium text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none lg:px-0 2xl:px-3"
            >
                <BsGrid aria-hidden className="2xl:hidden" />
                <span className="whitespace-nowrap lg:hidden 2xl:inline">{t('play.backToCatalog')}</span>
            </Link>
        </>
    );

    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24 transition-colors duration-200">
            <Navbar />

            {/* The game comes first, right under the navbar, as on Poki and CrazyGames; its title,
                facts and backlog controls sit in the bar under it. */}
            <div className="container mx-auto flex flex-col px-4 py-4 lg:block lg:px-8">
                <div className="order-2 grid grid-cols-1 gap-8 lg:order-none lg:grid-cols-4">
                    {/* Facts column */}
                    <aside className="order-last space-y-6 lg:col-span-1">
                        {/* Bảng xếp hạng beside the game, as on CrazyGames (laptops only). */}
                        {board ? (
                            <div ref={boardSlot} className="hidden scroll-mt-24 lg:block">
                                {wide ? boardPanel : null}
                            </div>
                        ) : null}
                        <div className="space-y-4 rounded-xl border border-border_detail bg-color_sec p-6 shadow-lg">
                            <h2 className="text-lg font-semibold text-color_text">{t('gameinfo.gameDetails')}</h2>
                            <div>
                                <h3 className="mb-2 font-medium text-color_text">{t('play.categoryLabel')}</h3>
                                <span className="rounded-full border border-border_detail bg-color_main px-3 py-1 text-sm text-color_text">
                                    {categoryLabel(game.category, t)}
                                </span>
                            </div>
                            <div>
                                <h3 className="mb-2 font-medium text-color_text">{t('play.sourceLabel')}</h3>
                                <p className="text-sm text-color_text_sec">{credit?.studio ?? (own ? 'Game9K' : t('play.sourceArcade'))}</p>
                                <p className="mt-1 text-xs text-color_text_sec">{t(own ? 'play.ownNote' : 'play.externalNote')}</p>
                                {credit?.licence && credit.sourceUrl ? (
                                    <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-flex min-h-11 items-center text-sm text-color_accent underline underline-offset-4">
                                        {credit.licence}
                                    </a>
                                ) : null}
                                <Link href={`/copyright?game=${game.id}`} className="inline-flex min-h-11 items-center text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">
                                    {t('footer.copyright')}
                                </Link>
                            </div>
                            {OWN_GAME_SCIENCE_LINKS[game.id] ? (
                                // "Không nói quá": our game is a model; real science happens in these games.
                                <div data-testid="science-links" className="border-t border-border_detail pt-4">
                                    <p className="text-sm text-color_text_sec">
                                        {t('play.science.lead')}
                                    </p>
                                    <div className="mt-1 flex flex-wrap gap-x-4">
                                        {OWN_GAME_SCIENCE_LINKS[game.id].map((l) => (
                                            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center text-sm text-color_accent underline underline-offset-4">
                                                {l.name}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ) : null}
                            {/* Site reviews average */}
                            <div className="border-t border-border_detail pt-4">
                                <h3 className="mb-3 font-medium text-color_text">{t('gameinfo.userReviews')}</h3>
                                <div className="flex items-center justify-center">
                                    <GameRatingStars target={target} emptyHint />
                                </div>
                            </div>
                        </div>
                        <div className="hidden lg:block">{education}</div>
                        <GameQuiz gameId={game.id} lang={quizLang} />
                    </aside>

                    {/* Player + reviews */}
                    <div className="space-y-8 lg:col-span-3">
                        <div id="stage" className="scroll-mt-24 sm:scroll-mt-36 lg:scroll-mt-28">
                        <div
                            ref={stageRef}
                            data-testid="game-stage"
                            data-theater={theater ? 'on' : undefined}
                            className={`overflow-hidden [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen_iframe]:h-screen ${
                                theater ? 'fixed inset-0 z-[100] flex h-[100dvh] flex-col bg-black' : 'relative rounded-xl border border-border_detail bg-color_sec'
                            }`}
                        >
                            {theater || nativeFull ? (
                                <button
                                    type="button"
                                    data-testid="fullscreen-exit"
                                    onClick={fullscreen}
                                    aria-label={t('play.exitFullscreen')}
                                    className="absolute left-2 top-2 z-20 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-black/60 px-3 text-lg font-semibold text-white backdrop-blur focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                                    style={{ marginTop: 'env(safe-area-inset-top)', marginLeft: 'env(safe-area-inset-left)' }}
                                >
                                    <span aria-hidden>✕</span>
                                </button>
                            ) : null}
                            {/* Over the frame, not above it: when the game is ready the note goes and nothing moves (CLS). */}
                            {state === 'loading' && !stopped && !kidBlocked && (
                                <div role="status" className="absolute inset-x-0 top-0 z-10 p-6 text-center text-sm text-color_text_sec">
                                    <p>
                                        {t(late ? 'play.lateText' : 'play.loading')}
                                        {/* P0: G9K.loading(pct) from the game, when it reports one. */}
                                        {session.loadingPct != null && <span className="tabular-nums"> {session.loadingPct}%</span>}
                                    </p>
                                    {slow && suggestions.length > 0 ? (
                                        <div className="mt-4">
                                            <p className="font-medium text-color_text">{t('play.slowTitle')}</p>
                                            <ul className="mt-3 flex flex-wrap justify-center gap-3">
                                                {suggestions.map((s) => (
                                                    <li key={s.id}>
                                                        <Link
                                                            {...(s.tp ? { 'data-tp': '' } : {})}
                                                            href={playHref(s.id, s.title)}
                                                            className="flex items-center gap-2 rounded-lg border border-border_detail bg-color_main px-3 py-2 text-color_text hover:bg-color_hover"
                                                        >
                                                            <GameCover title={gameTitle(s, t)} src={cardImageUrl(s.image, 80)} width={32} height={32} loading="lazy" decoding="async" className="h-8 w-8 rounded" />
                                                            <span className="max-w-[10rem] truncate">{gameTitle(s, t)}</span>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ) : null}
                                </div>
                            )}

                            {manualRoundReady({ available: session.manualRoundAvailable, loaded: state === 'ready', touched, resultOpen: Boolean(session.result), stopped }) ? (
                                <button
                                    type="button"
                                    onClick={() => void session.finishRound(null)}
                                    className="absolute bottom-3 right-3 z-10 rounded-full bg-color_reverse px-4 py-2 text-sm font-semibold text-color_main shadow-lg hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    {t('play.roundDoneAsk')}
                                </button>
                            ) : null}

                            {earned.toast ? <AchievementToast item={earned.toast} corner={theater || nativeFull} /> : null}

                            <TimeGuardPanel state={guard.state} onDismissWarn={guard.dismissWarn} onDismissNudge={guard.dismissNudge} />

                            {/* Until the frame mounts, a box of its size holds the place: nothing under it jumps (CLS). */}
                            {(!mounted || ageUnknown) && <div aria-hidden className="h-[70vh] min-h-[420px] w-full lg:h-[calc(100dvh-15rem)] lg:min-h-[480px]" />}
                            {mounted && kidBlocked && <KidBlocked />}
                            {/* The frame stays mounted however long it loads. */}
                            {mounted && !stopped && !waiting && !kidBlocked && !ageUnknown && (
                                <iframe
                                    key={frameKey}
                                    ref={frameRef}
                                    src={game.url}
                                    title={game.title}
                                    onLoad={onLoad}
                                    // EMB-1: no motion sensors (device fingerprinting) and no address of ours for another site.
                                    allow={own ? 'autoplay; fullscreen; gamepad; web-share' : 'autoplay; fullscreen; gamepad'}
                                    allowFullScreen
                                    referrerPolicy={own ? 'strict-origin-when-cross-origin' : 'no-referrer'}
                                    sandbox={sandbox.sandbox}
                                    // On a laptop the frame leaves room for the toolbar below it, so "Toàn màn hình" is on the first screen (1440x900).
                                    className={theater ? 'min-h-0 w-full flex-1 border-0' : 'h-[70vh] min-h-[420px] w-full border-0 lg:h-[calc(100dvh-15rem)] lg:min-h-[480px]'}
                                    style={{ filter: colorVisionFilter(colorVision) }}
                                />
                            )}
                        </div>

                        {session.roundKept ? <FreshRoundNote why={session.roundKept} /> : null}

                        {/* Title bar under the game, as on CrazyGames: ONE row whatever the screen or the
                            name, so the game keeps the space above it. The title takes what is left
                            and truncates (smaller font for longer names, full name on hover); every
                            other control keeps its 44px. From lg the backlog controls (pin, status,
                            back) join it on the right; on phones they come after the play controls. */}
                        <div data-testid="game-bar" className="mt-2 flex min-w-0 items-center gap-2">
                            <h1
                                title={gameTitle(game, t)}
                                className={`min-w-0 flex-1 truncate font-bold leading-snug text-color_text ${titleSizeClass(gameTitle(game, t))}`}
                            >
                                {gameTitle(game, t)}
                            </h1>
                            <span className="hidden shrink-0 whitespace-nowrap rounded-full bg-color_reverse_sec px-3 py-1 text-sm font-medium text-color_main sm:inline-flex">
                                {categoryLabel(game.category, t)}
                            </span>
                            {age > 0 ? (
                                <span className="shrink-0 whitespace-nowrap rounded-full border border-border_detail px-2.5 py-1 text-sm font-medium text-color_text">{age}+</span>
                            ) : null}
                            <button
                                type="button"
                                onClick={() => share('game')}
                                aria-label={t('share.title')}
                                title={t('share.title')}
                                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border_detail text-sm font-medium text-color_text hover:bg-color_hover 2xl:px-3"
                            >
                                <BsShare aria-hidden />
                                <span className="hidden whitespace-nowrap 2xl:inline">{t('share.title')}</span>
                            </button>
                            {wide ? backlogControls : null}
                        </div>

                        {/* Controls under the game, as on Poki: big enough for a thumb. */}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                data-testid="fullscreen"
                                onClick={fullscreen}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-color_accent px-4 text-sm font-semibold text-white dark:text-background transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                            >
                                <span aria-hidden>⛶</span>
                                {t('play.fullscreen')}
                            </button>
                            <button
                                type="button"
                                onClick={reload}
                                aria-label={t('play.restart')}
                                title={t('play.restart')}
                                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border_detail px-3 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text sm:px-4"
                            >
                                <span aria-hidden>↻</span>
                                {/* Icon only on phones, so the four controls fit on one or two rows. */}
                                <span aria-hidden className="hidden sm:inline">{t('play.restart')}</span>
                            </button>
                            {/* A plain link: the address answers with a different game each time, so it must not be prefetched. */}
                            <a
                                href={localePath(`/play/random?not=${encodeURIComponent(game.id)}&category=${encodeURIComponent(game.category)}`, locale)}
                                onClick={() => session.track('random_game', { gameSlug: game.id, where: 'play' })}
                                aria-label={t('play.randomSame')}
                                title={t('play.randomSame')}
                                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border_detail px-3 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text sm:px-4"
                            >
                                <span aria-hidden>🎲</span>
                                <span aria-hidden className="hidden sm:inline">{t('play.randomSame')}</span>
                            </a>
                            {more[0] && (
                                <Link
                                    {...(more[0].tp ? { 'data-tp': '' } : {})}
                                    href={playHref(more[0].id, more[0].title)}
                                    className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-border_detail py-1 pl-1 pr-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                >
                                    <GameCover title={gameTitle(more[0], t)} src={cardImageUrl(more[0].image, 80)} width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
                                    <span className="text-color_text_sec">{t('result.next')}:</span>
                                    <span className="max-w-[10rem] truncate">{gameTitle(more[0], t)}</span>
                                </Link>
                            )}
                        </div>
                        {wide === false ? <div className="mt-3 flex flex-wrap items-center gap-2">{backlogControls}</div> : null}
                        {achievements.length ? <AchievementRow set={achievements} earned={earned.earned} onOpen={openSet} /> : null}
                        {own ? (
                            <OwnGameStrip
                                gameSlug={game.id}
                                roundKey={roundKey + (session.result ? 1000 : 0)}
                                lowerIsBetter={lowerIsBetter}
                                onChallenge={(best) => share('challenge', best)}
                                signInHref={signInHref}
                            />
                        ) : null}
                        {guide}
                        {/* Phones: the board folded under the game, read only when opened. */}
                        {board ? (
                            <details
                                ref={boardFold}
                                data-testid="leaderboard-fold"
                                onToggle={(e) => setBoardOpen(e.currentTarget.open)}
                                className="group mt-3 scroll-mt-24 rounded-xl border border-border_detail bg-color_sec lg:hidden"
                            >
                                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
                                    <span className="shrink-0 font-semibold text-color_text">🏆 {t('lb.title')}</span>
                                    <span className="flex min-w-0 items-center gap-2 text-xs text-color_text_sec">
                                        <span className="truncate">{t('lb.summary')}</span>
                                        <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
                                    </span>
                                </summary>
                                {boardOpen && wide === false && board ? (
                                    <BoardPanel
                                        bare
                                        game={game.id}
                                        order={board}
                                        refreshKey={player?.progress ? `${player.progress.totalXp}` : ''}
                                        openSignal={boardSignal}
                                        onChallenge={() => share('challenge')}
                                        signInHref={signInHref}
                                    />
                                ) : null}
                            </details>
                        ) : null}
                        {controls.length > 0 ? (
                            <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-color_text_sec">
                                <span className="font-medium text-color_text">{t('play.controls')}:</span>
                                {controls.map((c) => (
                                    <span key={c} className="inline-flex items-center gap-1 rounded-full border border-border_detail px-2 py-0.5 text-color_text">
                                        <span aria-hidden>{CONTROL_ICON[c]}</span>
                                        {t(CONTROL_KEY[c])}
                                    </span>
                                ))}
                            </p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                            {/* Keyboard players only: touch screens have no use for it. */}
                            <p className="hidden text-xs text-color_text_sec pointer-fine:block">{t('play.keysHint')}</p>
                            <div className="flex flex-wrap items-center gap-3">
                                <ColorVisionPicker mode={colorVision} onChange={setColorVision} />
                                {installer.available ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            session.track('install_app', { gameSlug: game.id });
                                            void installer.install();
                                        }}
                                        className="inline-flex min-h-9 items-center gap-1 rounded-md border border-border_detail px-2 text-xs font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text"
                                    >
                                        <span aria-hidden>📲</span>
                                        {t('play.install')}
                                    </button>
                                ) : null}
                            </div>
                            <ColorVisionFilters />
                        </div>
                        </div>

                        {/* More like this: the next game is one tap away, never auto-started. */}
                        {more.length > 0 && (
                            <section aria-labelledby="more-like-title">
                                <h2 id="more-like-title" className="mb-3 text-xl font-bold text-color_text">
                                    {t('play.moreLike')}
                                </h2>
                                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    {more.map((g) => (
                                        <li key={g.id}>
                                            <Link
                                                href={playHref(g.id, g.title)}
                                                className="group block overflow-hidden rounded-lg border border-border_detail bg-color_sec transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                                            >
                                                <GameCover title={gameTitle(g, t)} src={cardImageUrl(g.image, 320)} width={320} height={240} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" draggable={false} />
                                                <span className="line-clamp-1 block px-2 pt-2 text-sm font-semibold text-color_text">{gameTitle(g, t)}</span>
                                                <CreditLine game={{ url: g.url ?? '', studio: g.studio }} className="px-2 pb-2" />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        {/* Phones and tablets: the side column comes last there, so it stands here. */}
                        <div className="empty:hidden lg:hidden">{education}</div>

                        {game.description ? (
                            <div className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
                                <h2 className="mb-3 text-2xl font-bold text-color_text">{t('gamepage.summary')}</h2>
                                {locale !== 'en' && !looksVietnamese(game.description) ? (
                                    // S12: a publisher's English blurb is not shown as is to a Vietnamese
                                    // reader. One short line per kind of game, the original folded below.
                                    // No machine translation of 2,000 blurbs.
                                    <>
                                        <p className="text-lg leading-relaxed text-color_text_sec">{t(aboutKey(game.category))}</p>
                                        <details className="group mt-3">
                                            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-color_text [&::-webkit-details-marker]:hidden">
                                                <span aria-hidden className="transition-transform group-open:rotate-90">▸</span>
                                                {t('s12.about.original')}
                                            </summary>
                                            <p lang="en" className="mt-2 leading-relaxed text-color_text_sec">{game.description}</p>
                                        </details>
                                    </>
                                ) : (
                                    <p className="text-lg leading-relaxed text-color_text_sec">{game.description}</p>
                                )}
                            </div>
                        ) : null}

                        {notes}

                        <GameReviews target={target} openSignal={reviewSignal} onReviewedChange={setHasReviewed} />
                    </div>
                </div>
            </div>

            <div className="mt-16">
                {/* While the game covers the page there is only the game (P15). */}
                <Footer playing news={theater ? null : news} />
            </div>

            {/* Armed only by ?plan=…&stage=… from a Game Plan link (S6);
                a direct /play/… visit renders nothing. */}
            <PlanStageBar />

            {session.saveQuestion ? overStage(<SaveChoice {...session.saveQuestion} />) : null}

            {session.result ? overStage(
                <ResultCard
                    gameTitle={game.title}
                    result={session.result}
                    streak={player?.progress?.currentStreak ?? null}
                    offline={typeof navigator !== 'undefined' && !navigator.onLine}
                    notice={notice}
                    showSavePrompt={session.savePrompt}
                    onPlayAgain={playAgain}
                    onChallenge={() => share('challenge')}
                    onShare={() => share('game')}
                    onMoment={() => setMomentOpen(true)}
                    canChallenge={canChallengeWith(session.result, lowerIsBetter)}
                    challengeLabel={challenge ? t('challenge.rematch') : undefined}
                    challengeLine={challengeLine}
                    onClose={closeResult}
                    onSaveSignIn={signInToSave}
                    onSaveLater={() => void session.dismissSavePrompt()}
                    reviewPrompt={session.reviewPrompt && !hasReviewed ? { signedIn, onWrite: writeReview, onLater: reviewLater } : null}
                    pinSlug={session.result.best !== null ? game.id : undefined}
                    navigator={navigatorInput()}
                    lowerIsBetter={lowerIsBetter}
                    gameSlug={game.id}
                    category={game.category}
                    onOpenBoard={board ? openBoard : undefined}
                    achievements={earned.fresh.length ? <RoundAchievements set={achievements} earned={earned.earned ?? {}} fresh={earned.fresh} onOpen={openSet} /> : null}
                    ageAsk={session.ageAsk ? { onDone: session.dismissAgeAsk } : null}
                />
            ) : null}

            {setOpen ? overStage(<AchievementSheet game={gameTitle(game, t)} set={achievements} earned={earned.earned ?? {}} onClose={closeSet} />) : null}

            {shareTarget ? overStage(<ShareSheet target={shareTarget} surface="A4" onClose={() => setShareTarget(null)} />) : null}
            {momentOpen
                ? overStage(
                      <MomentSheet
                          gameSlug={game.id}
                          signedIn={signedIn}
                          signInHref={signInHref}
                          getScene={own ? momentScene : undefined}
                          onClose={() => setMomentOpen(false)}
                      />
                  )
                : null}
        </main>
    );
}
