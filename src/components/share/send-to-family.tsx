'use client';

/** In the share sheet of a game: one tap sends it to a family member. Nothing for guests or without a family group. */

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { put, useFamilyCopy } from '@/src/app/[lang]/family/copy';
import { api } from '@/src/app/[lang]/friends/friends-shared';
import type { FamilyInbox } from '@/src/lib/friends/family';
import type { GiftNote } from '@/src/lib/friends/rules';

type Person = FamilyInbox['people'][number];

export function SendToFamily({ gameSlug }: { gameSlug: string }) {
    const { status } = useSession();
    const c = useFamilyCopy();
    const [people, setPeople] = useState<Person[]>([]);
    const [note, setNote] = useState<GiftNote>('TRY');
    const [busy, setBusy] = useState(false);
    const [said, setSaid] = useState<string | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        api<FamilyInbox>('/api/family/inbox').then((r) => r.ok && setPeople(r.data.people)).catch(() => undefined);
    }, [status]);

    if (!people.length) return null;
    const send = async (p: Person) => {
        setBusy(true);
        const r = await api('/api/family/gifts', { method: 'POST', body: JSON.stringify({ groupId: p.groupId, to: p.playerId, gameSlug, note }) }).catch(() => null);
        setSaid(r?.ok ? put(c.sent, p.nickname) : (c.errors[String(r?.data.code)] ?? c.failed));
        setBusy(false);
    };
    return (
        <section aria-labelledby="send-family" className="mt-5 border-t border-border_detail pt-4">
            <h3 id="send-family" className="font-semibold text-color_text">{c.sendTitle}</h3>
            <select aria-label={c.sendNote} value={note} onChange={(e) => setNote(e.target.value as GiftNote)} className="mt-2 w-full rounded-lg border border-border_detail bg-color_main px-3 py-2 text-sm text-color_text">
                {(Object.keys(c.notes) as GiftNote[]).map((n) => (
                    <option key={n} value={n}>{c.notes[n]}</option>
                ))}
            </select>
            <div className="mt-3 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
                {people.map((p) => (
                    <button key={p.groupId + p.playerId} type="button" disabled={busy} onClick={() => void send(p)} className="min-h-11 max-w-full truncate rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-60">
                        {p.nickname}
                    </button>
                ))}
            </div>
            <p role="status" className="mt-2 min-h-5 text-sm text-color_text">{said}</p>
        </section>
    );
}
