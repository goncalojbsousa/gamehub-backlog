'use client';

/**
 * The achievements of the game on this page (docs/nghiep-vu/154-thanh-tuu-tung-game.md): what the player has, the one
 * line over the frame when a new one comes, and the new ones of the round just played, for its result card.
 * Small on purpose: the device's book is loaded after the page, and only for a game that has a set.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { Achievement } from '@/src/lib/achievements/standard';

export const TOAST_MS = 3000;
const device = () => import('@/src/lib/achievements/device');

/** What use-play-session tells: the game's messages, in the order they came. */
export interface AchievementEar {
    earn: (id: string) => void;
    roundStarted: () => void;
    roundEnded: () => void;
}
export interface Achievements extends AchievementEar {
    /** Achievement id → when; null until this device's book is read. */
    earned: Record<string, string> | null;
    /** Shown over the frame now. */
    toast: Achievement | null;
    /** New in the round that has just ended. */
    fresh: Achievement[];
}

export function useAchievements(game: string, set: readonly Achievement[]): Achievements {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const playerId = identity?.playerId ?? null;
    const has = set.length > 0;
    const [earned, setEarned] = useState<Record<string, string> | null>(null);
    const [toasts, setToasts] = useState<string[]>([]);
    const [news, setNews] = useState<{ id: string; round: number }[]>([]);
    const [ended, setEnded] = useState(0);
    /** The round being played; `over` between its end and the next start. */
    const round = useRef({ n: 1, over: false });
    /** Asked for already on this page: a game may say the same thing all day. */
    const asked = useRef(new Set<string>());
    const live = useRef({ player, set });
    live.current = { player, set };

    useEffect(() => {
        if (!identity || !has) return;
        let on = true;
        asked.current.clear();
        setEarned(null);
        void Promise.all([device(), import('@/src/lib/achievements/book')])
            .then(([d, b]) => d.openBook(identity, (book) => on && setEarned((was) => ({ ...was, ...b.earnedIn(book, game) }))))
            .catch(() => on && setEarned((was) => was ?? {}));
        return () => {
            on = false;
        };
        // The player, not the object: `identity` is made anew when a guest is registered.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playerId, game, has]);

    const earn = useCallback((id: string) => {
        const { player: p, set: known } = live.current;
        if (!p || asked.current.has(id) || !known.some((a) => a.id === id)) return;
        asked.current.add(id);
        const at = round.current.n;
        void device()
            .then((d) => d.keepAchievement(p, game, id, known))
            .then((time) => {
                if (!time) return;
                setEarned((was) => ({ ...was, [id]: time }));
                setNews((was) => [...was, { id, round: at }]);
                // Once the round is over its card says it.
                if (round.current.n === at && !round.current.over) setToasts((was) => [...was, id]);
            })
            .catch(() => asked.current.delete(id));
    }, [game]);
    const roundStarted = useCallback(() => {
        round.current = { n: round.current.n + 1, over: false };
    }, []);
    const roundEnded = useCallback(() => {
        round.current.over = true;
        setEnded(round.current.n);
        setToasts([]);
    }, []);

    const first = toasts[0];
    useEffect(() => {
        if (!first) return;
        const timer = window.setTimeout(() => setToasts((was) => was.slice(1)), TOAST_MS);
        return () => window.clearTimeout(timer);
    }, [first]);

    return useMemo(
        () => ({
            earned,
            toast: set.find((a) => a.id === first) ?? null,
            fresh: set.filter((a) => news.some((n) => n.id === a.id && n.round === ended)),
            earn,
            roundStarted,
            roundEnded,
        }),
        [earned, set, first, news, ended, earn, roundStarted, roundEnded]
    );
}
