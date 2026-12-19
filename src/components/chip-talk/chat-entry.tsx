'use client';

import { useEffect, useState } from 'react';
import { readRecentlyPlayed } from '@/src/lib/recentlyPlayed';
import type { TalkFacts } from '@/src/lib/chip/talk';
import { AskChipButton } from './ask-chip-button';

/**
 * "Hỏi về game vừa chơi" in the chat panel: the last game played on this
 * device (kept in the browser only), or general questions when there is none.
 * Asks the server once, when the chat opens, whether Hỏi Chip is on.
 */
export function ChipTalkChatEntry() {
    const [state, setState] = useState<{ facts: TalkFacts; id: string | null } | null>(null);

    useEffect(() => {
        const id = readRecentlyPlayed()[0] ?? null;
        let live = true;
        fetch(`/api/chip/talk${id ? `?game=${encodeURIComponent(id)}` : ''}`)
            .then((r) => (r.ok ? (r.json() as Promise<TalkFacts>) : null))
            .then((facts) => live && facts && setState({ facts, id }))
            .catch(() => {});
        return () => {
            live = false;
        };
    }, []);

    if (!state || state.facts.mode === 'off') return null;
    const game = state.facts.game;
    // A game no longer in the selection: general questions instead.
    const target = game?.id && game.title ? { id: game.id, name: game.title, key: `play-${game.id}` } : null;
    return <AskChipButton source="chat" variant="card" mode={state.facts.mode} target={target} initialFacts={target ? state.facts : { ...state.facts, game: null }} />;
}
