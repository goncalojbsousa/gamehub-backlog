'use client';

/**
 * Working part of "Góp ý cho Chip" (doc 140): the approved comments for everyone, one's own with their state,
 * and the form for a signed-in account. Ready-made sentences for all; the box for own words only when the
 * server says this account may write (18 or older). No likes, no counts, no ranking.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useUser } from '@/src/context/userContext';
import { fill, type MyComments, type PublicComment } from '@/src/lib/news-comments/rules';
import { CommentForm } from './comment-form';
import { CommentItem } from './comment-item';
import type { CommentsView } from './comments-island';

/** Shown before "Xem hết góp ý". */
const FIRST = 6;
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

async function read<T>(url: string): Promise<T> {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    return (await res.json()) as T;
}

export function CommentsLive({ view }: { view: CommentsView }) {
    const { c, slug } = view;
    const { isAuthenticated, isLoading } = useUser();
    const [items, setItems] = useState<PublicComment[] | null>(null);
    const [mine, setMine] = useState<MyComments | null>(null);
    const [failed, setFailed] = useState(false);
    const [all, setAll] = useState(false);

    // Only the newest request counts: a guest's answer must not wipe the one asked for after signing in.
    const turn = useRef(0);
    const load = useCallback(async () => {
        const now = ++turn.current;
        setFailed(false);
        const article = encodeURIComponent(slug);
        const [shown, own] = await Promise.allSettled([
            read<{ items: PublicComment[] }>(`/api/news/comments?article=${article}`),
            isAuthenticated ? read<MyComments>(`/api/news/comments/mine?article=${article}`) : null,
        ]);
        if (now !== turn.current) return;
        if (shown.status === 'fulfilled') setItems(shown.value.items);
        if (own.status === 'fulfilled') setMine(own.value);
        setFailed(shown.status === 'rejected' || own.status === 'rejected');
    }, [slug, isAuthenticated]);
    useEffect(() => {
        if (!isLoading) void load();
    }, [isLoading, load]);

    const words = (x: PublicComment) => (x.preset === null ? x.body : x.preset === 'MORE' ? fill(c.more, { topic: view.topics.find((t) => t.id === x.topic)?.label ?? '' }) : c[`p_${x.preset}`]);
    const own = mine?.items ?? [];
    const others = (items ?? []).filter((x) => !own.some((o) => o.id === x.id));
    const visible = all ? others : others.slice(0, FIRST);

    async function withdraw(id: string): Promise<boolean> {
        const ok = await fetch(`/api/news/comments/${id}`, { method: 'DELETE' }).then((r) => r.ok, () => false);
        if (ok) {
            // Gone from this page at once; the public list on the server follows within a minute.
            setMine((m) => m && { ...m, items: m.items.filter((x) => x.id !== id) });
            setItems((list) => list && list.filter((x) => x.id !== id));
        }
        return ok;
    }

    return (
        <div className="grid min-w-0 gap-5 xl:grid-cols-2 xl:items-start" data-clarity-mask="true">
            <div className="min-w-0">
                {isLoading ? null : !isAuthenticated ? (
                    <div className="rounded-lg border border-border_detail bg-background p-4">
                        <p className="text-color_text">{c.guest}</p>
                        <Link href={view.signInHref} className={`mt-3 inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 font-semibold text-color_text hover:bg-color_hover ${FOCUS}`}>
                            {c.signIn}
                        </Link>
                    </div>
                ) : mine ? (
                    <CommentForm view={view} canWrite={mine.canWrite} name={mine.name} onSent={load} />
                ) : null}
            </div>
            <div className="min-w-0">
                {failed ? (
                    <p role="alert" className="text-sm text-color_text">
                        {c.failed}{' '}
                        <button type="button" onClick={() => void load()} className={`min-h-11 px-2 font-semibold text-color_accent underline ${FOCUS}`}>{c.retry}</button>
                    </p>
                ) : null}
                {items && !items.length && !own.length && !failed ? <p className="text-color_text_sec">{c.empty}</p> : null}
                {own.length || visible.length ? (
                    <ul className="grid gap-3">
                        {own.map((x) => (
                            <CommentItem key={x.id} view={view} comment={x} words={words(x)} status={x.status} onWithdraw={() => withdraw(x.id)} />
                        ))}
                        {visible.map((x) => (
                            <CommentItem key={x.id} view={view} comment={x} words={words(x)} canReport={isAuthenticated} />
                        ))}
                    </ul>
                ) : null}
                {others.length > visible.length ? (
                    <button type="button" onClick={() => setAll(true)} className={`mt-3 min-h-11 w-full rounded-lg border border-border_detail bg-color_sec px-4 font-medium text-color_text hover:bg-color_hover ${FOCUS}`}>
                        {c.all}
                    </button>
                ) : null}
            </div>
        </div>
    );
}
