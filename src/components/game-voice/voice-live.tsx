'use client';

/**
 * Working copy of "Góp ý cùng Chip": tap a tag, "+1" an idea, share it, or write a private line
 * (voice-note.tsx). No account needed (P3). What was tapped is remembered on this device only; the server keeps totals.
 */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useUser } from '@/src/context/userContext';
import { VoiceNote } from './voice-note';
import { VoiceParts, type IdeaView, type VoiceView } from './voice-parts';

const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

const TAGS = 'g9k:voice-tags';
const IDEAS = 'g9k:voice-ideas';
const KEEP = 500;

function stored(key: string): string[] {
    try {
        const list: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
        return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
    } catch {
        return [];
    }
}
function remember(key: string, value: string): void {
    try {
        localStorage.setItem(key, JSON.stringify([...stored(key).filter((x) => x !== value), value].slice(-KEEP)));
    } catch {
        /* private mode: only this visit remembers */
    }
}

/** The new total, or why not. */
async function send(url: string, body: object): Promise<number | 'rate' | 'failed'> {
    try {
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        if (res.status === 429) return 'rate';
        return res.ok ? ((await res.json()) as { count: number }).count : 'failed';
    } catch {
        return 'failed';
    }
}

const plus = (set: ReadonlySet<string>, id: string) => new Set(set).add(id);
const minus = (set: ReadonlySet<string>, id: string) => new Set([...set].filter((x) => x !== id));

export function VoiceLive({ view }: { view: VoiceView }) {
    const { c, game } = view;
    const { isAuthenticated } = useUser();
    // This copy is only ever mounted in the browser, so storage can be read at once.
    const [tapped, setTapped] = useState<ReadonlySet<string>>(() => new Set(stored(TAGS).filter((x) => x.startsWith(`${game}:`)).map((x) => x.slice(game.length + 1))));
    const [voted, setVoted] = useState<ReadonlySet<string>>(() => new Set(stored(IDEAS)));
    const [counts, setCounts] = useState<Record<string, number>>({});
    const [notice, setNotice] = useState<{ text: string; at: string } | null>(null);
    const [sharing, setSharing] = useState<IdeaView | null>(null);
    const [here] = useState(() => /^#idea-(\d+)$/.exec(window.location.hash)?.[1] ?? null);

    // On another device the account already knows which ideas it wants.
    useEffect(() => {
        if (!isAuthenticated || !view.ideas.some((i) => i.open)) return;
        let live = true;
        fetch(`/api/game-feedback/mine?game=${encodeURIComponent(game)}`, { cache: 'no-store' })
            .then((res) => (res.ok ? (res.json() as Promise<{ ideas: string[] }>) : { ideas: [] }))
            .then(({ ideas }) => live && ideas.length && setVoted((v) => new Set([...v, ...ideas])), () => undefined);
        return () => {
            live = false;
        };
    }, [isAuthenticated, game, view.ideas]);

    /** Shown as done at once; taken back, with a line saying why, when the server refuses. */
    async function tap(at: 'tags' | 'idea', id: string) {
        const set = at === 'tags' ? setTapped : setVoted;
        const spot = at === 'tags' ? 'tags' : id;
        set((s) => plus(s, id));
        const answer = at === 'tags' ? await send('/api/game-feedback/taps', { game, tag: id }) : await send('/api/game-feedback/votes', { idea: id });
        if (typeof answer === 'number') {
            setCounts((all) => ({ ...all, [`${at}:${id}`]: answer }));
            if (at === 'tags') remember(TAGS, `${game}:${id}`);
            else remember(IDEAS, id);
            setNotice({ text: c.thanks, at: spot });
        } else {
            set((s) => minus(s, id));
            setNotice({ text: c[answer], at: spot });
        }
    }

    const shown: VoiceView = {
        ...view,
        tags: view.tags.map((t) => ({ ...t, count: counts[`tags:${t.id}`] ?? t.count })),
        ideas: view.ideas.map((i) => ({ ...i, votes: counts[`idea:${i.id}`] ?? i.votes })),
    };

    return (
        <>
            <VoiceParts view={shown} act={{ tapped, voted, here, notice, note: <VoiceNote view={view} />, onTag: (id) => void tap('tags', id), onVote: (id) => void tap('idea', id), onShare: setSharing }} />
            {sharing ? (
                <ShareSheet
                    target={{ kind: 'IDEA', score: Number(sharing.id), title: `${sharing.title} · ${view.title}`, text: (sharing.status === 'DONE' ? c.shareDone : c.shareAsk).replace('{idea}', sharing.title) }}
                    surface="game-idea"
                    onClose={() => setSharing(null)}
                />
            ) : null}
        </>
    );
}
