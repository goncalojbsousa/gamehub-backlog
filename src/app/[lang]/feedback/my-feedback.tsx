'use client';

/**
 * "Góp ý của tôi": the signed-in player's own Góp ý, their status and the
 * Game9K team's reply. One way: the team answers, the player cannot write back
 * in the thread (a new Góp ý is the way), so this is not a chat (A7). Nobody
 * else's Góp ý is ever shown. Guests are invited to sign in, never forced (P3).
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { clearUnread } from '@/src/lib/feedback/unread-signal';
import type { FeedbackKind, FeedbackStatus } from '@/src/lib/feedback/rules';
import { teamWords, type IdeaStatus } from '@/src/lib/game-voice/rules';
import type { FeedbackCopy } from './copy';

type Item = {
    id: string;
    kind: FeedbackKind;
    message: string;
    status: FeedbackStatus;
    createdAt: string;
    reply: string | null;
    repliedAt: string | null;
    update: { id: string; title: string } | null;
    unread: boolean;
};

/** An idea of a game this account tapped "+1" on (doc 95): the team's words, and the way back to the game. */
type Idea = {
    id: string;
    title: string;
    titleEn: string | null;
    status: IdeaStatus;
    reason: string | null;
    reasonEn: string | null;
    game: string | null;
    href: string | null;
    update: { id: string; title: string } | null;
    unread: boolean;
};

/** Private words about a game (doc 95 §3.2), and the idea the team made of them. */
type Note = {
    id: string;
    kind: FeedbackKind;
    body: string;
    createdAt: string;
    game: string | null;
    href: string | null;
    idea: Pick<Idea, 'id' | 'title' | 'titleEn' | 'status' | 'update'> | null;
    unread: boolean;
};

const IDEA_STATUS = { REVIEW: 'READ', PLANNED: 'PLANNED', DONE: 'DONE', DECLINED: 'DECLINED' } as const;

const STATUS_STYLE: Record<FeedbackStatus | 'DECLINED', string> = {
    DECLINED: 'border-border_detail text-color_text_sec',
    NEW: 'border-border_detail text-color_text_sec',
    READ: 'border-border_detail text-color_text',
    PLANNED: 'border-amber-400 text-amber-700 dark:text-amber-300',
    DONE: 'border-emerald-500 text-emerald-700 dark:text-emerald-300',
};

export function MyFeedback({ c, refresh }: { c: FeedbackCopy; refresh: number }) {
    const { t, locale } = useLanguage();
    const { isAuthenticated, isLoading } = useUser();
    const [items, setItems] = useState<Item[] | null>(null);
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const res = await fetch('/api/feedback/mine', { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { items: Item[]; ideas?: Idea[]; notes?: Note[]; unread: number };
            setItems(data.items);
            setIdeas(data.ideas ?? []);
            setNotes(data.notes ?? []);
            if (data.unread > 0) {
                // Shown now: the dot on the avatar goes away; the "Mới" marks stay until next visit.
                await fetch('/api/feedback/mine', { method: 'POST' }).catch(() => null);
            }
            clearUnread();
        } catch {
            setFailed(true);
            setItems([]);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) void load();
    }, [isAuthenticated, load, refresh]);

    if (isLoading) return null;

    return (
        <section id="mine" aria-labelledby="mine-title" className="scroll-mt-28 rounded-lg border border-border_detail bg-color_sec p-5 sm:p-6">
            <h2 id="mine-title" className="text-xl font-semibold text-color_text">{c.mine_title}</h2>
            {!isAuthenticated ? (
                <>
                    <p className="mt-2 text-color_text_sec">{c.mine_guest}</p>
                    <Link
                        href={`/auth/sign-in?callbackUrl=${encodeURIComponent('/feedback#mine')}`}
                        className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 font-semibold text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-color_accent focus-visible:ring-offset-2 dark:text-background"
                    >
                        {t('nav.signIn')}
                    </Link>
                </>
            ) : (
                <>
                    <p className="mt-2 text-sm text-color_text_sec">{c.mine_lead}</p>
                    {items === null ? (
                        <div className="mt-4 space-y-3" aria-hidden="true">
                            <div className="h-20 animate-pulse rounded-lg bg-color_hover" />
                            <div className="h-20 animate-pulse rounded-lg bg-color_hover" />
                        </div>
                    ) : failed ? (
                        <p role="alert" className="mt-4 text-red-600 dark:text-red-400">{t('err.generic')}</p>
                    ) : items.length === 0 ? (
                        ideas.length || notes.length ? null : <p className="mt-4 text-color_text_sec">{c.mine_empty}</p>
                    ) : (
                        <ul className="mt-4 space-y-3">
                            {items.map((f) => (
                                <li key={f.id} className="rounded-lg border border-border_detail bg-background p-4">
                                    <div className="flex flex-wrap items-center gap-2 text-sm">
                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${STATUS_STYLE[f.status]}`}>{c[`st_${f.status}`]}</span>
                                        <span className="text-color_text_sec">{c[`kind_${f.kind}`]}</span>
                                        <time dateTime={f.createdAt} className="text-color_text_sec">{new Date(f.createdAt).toLocaleDateString(locale)}</time>
                                        {f.unread ? <span className="rounded-full bg-color_accent px-2 py-0.5 text-xs font-semibold text-white dark:text-background">{c.newBadge}</span> : null}
                                    </div>
                                    <p className="mt-2 whitespace-pre-wrap break-words text-color_text">{f.message}</p>
                                    {f.reply ? (
                                        <div className="mt-3 rounded-lg border-l-4 border-color_accent bg-color_sec p-3">
                                            <p className="text-sm font-semibold text-color_text">
                                                {c.teamReply}
                                                {f.repliedAt ? <time dateTime={f.repliedAt} className="ml-2 font-normal text-color_text_sec">{new Date(f.repliedAt).toLocaleDateString(locale)}</time> : null}
                                            </p>
                                            <p className="mt-1 whitespace-pre-wrap break-words text-color_text">{f.reply}</p>
                                        </div>
                                    ) : null}
                                    {f.update ? (
                                        <p className="mt-3 text-sm text-color_text">
                                            {c.doneIn}{' '}
                                            <Link href={`/feedback/updates#u${f.update.id}`} className="font-semibold text-color_accent hover:underline">{f.update.title}</Link>
                                        </p>
                                    ) : null}
                                </li>
                            ))}
                        </ul>
                    )}
                    {notes.length && !failed ? (
                        <>
                            <h3 className="mt-6 font-semibold text-color_text">{c.mine_notes}</h3>
                            <p className="mt-1 text-sm text-color_text_sec">{c.mine_notesPrivate}</p>
                            <ul data-testid="my-notes" data-clarity-mask="true" className="mt-3 space-y-3">
                                {notes.map((n) => (
                                    <li key={n.id} className="rounded-lg border border-border_detail bg-background p-4">
                                        <div className="flex flex-wrap items-center gap-2 text-sm">
                                            <span className="text-color_text_sec">{c[`kind_${n.kind}`]}</span>
                                            {n.game && n.href ? <Link href={n.href} className="inline-flex min-h-6 min-w-0 items-center break-words font-medium text-color_accent hover:underline">{n.game}</Link> : null}
                                            <time dateTime={n.createdAt} className="text-color_text_sec">{new Date(n.createdAt).toLocaleDateString(locale)}</time>
                                            {n.unread ? <span className="rounded-full bg-color_accent px-2 py-0.5 text-xs font-semibold text-white dark:text-background">{c.newBadge}</span> : null}
                                        </div>
                                        <p className="mt-2 whitespace-pre-wrap break-words text-color_text">{n.body}</p>
                                        {n.idea ? (
                                            <p className="mt-2 text-sm text-color_text">
                                                {c.noteIdea} <span className="font-semibold">{teamWords(locale, n.idea.title, n.idea.titleEn)}</span> · {c[`st_${IDEA_STATUS[n.idea.status]}`]}
                                                {n.idea.update ? <>{' · '}<Link href={`/feedback/updates#u${n.idea.update.id}`} className="font-semibold text-color_accent hover:underline">{n.idea.update.title}</Link></> : null}
                                            </p>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : null}
                    {ideas.length && !failed ? (
                        <>
                            <h3 className="mt-6 font-semibold text-color_text">{c.mine_ideas}</h3>
                            <ul data-testid="my-ideas" className="mt-3 space-y-3">
                                {ideas.map((i) => (
                                    <li key={i.id} className="rounded-lg border border-border_detail bg-background p-4">
                                        <div className="flex flex-wrap items-center gap-2 text-sm">
                                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-medium ${STATUS_STYLE[IDEA_STATUS[i.status]]}`}>{c[`st_${IDEA_STATUS[i.status]}`]}</span>
                                            {i.game && i.href ? <Link href={i.href} className="inline-flex min-h-6 min-w-0 items-center break-words font-medium text-color_accent hover:underline">{i.game}</Link> : null}
                                            {i.unread ? <span className="rounded-full bg-color_accent px-2 py-0.5 text-xs font-semibold text-white dark:text-background">{c.newBadge}</span> : null}
                                        </div>
                                        <p className="mt-2 break-words text-color_text">{teamWords(locale, i.title, i.titleEn)}</p>
                                        {i.status === 'DECLINED' && i.reason ? <p className="mt-1 break-words text-sm text-color_text_sec">{teamWords(locale, i.reason, i.reasonEn)}</p> : null}
                                        {i.update ? (
                                            <p className="mt-2 text-sm text-color_text">
                                                {c.ideaDoneIn}{' '}
                                                <Link href={`/feedback/updates#u${i.update.id}`} className="font-semibold text-color_accent hover:underline">{i.update.title}</Link>
                                            </p>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : null}
                </>
            )}
        </section>
    );
}
