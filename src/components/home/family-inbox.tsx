'use client';

/** Games sent by family, on the home page. Renders nothing for guests, on error, or with nothing waiting. */

import { GameCover } from '@/src/components/play/game-cover';
import Link from '@/src/components/locale-link';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { put, useFamilyCopy } from '@/src/app/[lang]/family/copy';
import { api, primary, secondary } from '@/src/app/[lang]/friends/friends-shared';
import type { FamilyInbox as Inbox } from '@/src/lib/friends/family';
import { playPath } from '@/src/data/own-game-paths';

export function FamilyInbox() {
    const { status } = useSession();
    const c = useFamilyCopy();
    const [gifts, setGifts] = useState<Inbox['gifts']>([]);

    useEffect(() => {
        if (status !== 'authenticated') return;
        api<Inbox>('/api/family/inbox').then((r) => r.ok && setGifts(r.data.gifts)).catch(() => undefined);
    }, [status]);

    if (!gifts.length) return null;
    const away = (id: string) => {
        setGifts((list) => list.filter((g) => g.id !== id));
        void api(`/api/family/gifts/${id}`, { method: 'DELETE' }).catch(() => undefined);
    };
    return (
        <section aria-labelledby="fam-inbox" className="mb-6">
            <h2 id="fam-inbox" className="mb-3 text-lg font-semibold text-color_text">🎁 {c.inboxTitle}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {gifts.slice(0, 3).map((g) => (
                    <li key={g.id} className="flex items-center gap-3 rounded-lg border border-border_detail bg-color_sec p-3">
                        <GameCover title={g.game!.title} src={g.game!.image} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-color_text">{g.game!.title}</p>
                            <p className="text-xs text-color_text_sec">{put(c.giftFrom, g.from)}: {c.notes[g.note]}</p>
                            <div className="mt-2 flex gap-2">
                                <Link href={`${playPath(g.game!.id)}`} className={primary}>{c.play}</Link>
                                <button type="button" className={secondary} onClick={() => away(g.id)}>{c.putAway}</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
