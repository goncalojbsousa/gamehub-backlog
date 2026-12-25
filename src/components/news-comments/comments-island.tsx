'use client';

/** The comments and the form load only when the section is near the screen; a failed download offers another try. */
import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import type { CommentCopy } from '@/src/lib/news-comments/copy';
import type { NewsTopic } from '@/src/lib/news/types';

export interface CommentsView {
    c: CommentCopy;
    slug: string;
    lang: string;
    topics: { id: NewsTopic; label: string }[];
    signInHref: string;
}

export function CommentsIsland({ view }: { view: CommentsView }) {
    const box = useRef<HTMLDivElement>(null);
    const [Live, setLive] = useState<ComponentType<{ view: CommentsView }> | null>(null);
    const [failed, setFailed] = useState(false);
    const load = useCallback(() => {
        setFailed(false);
        import('./comments-live').then((m) => setLive(() => m.CommentsLive), () => setFailed(true));
    }, []);
    useEffect(() => {
        const seen = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                seen.disconnect();
                load();
            },
            { rootMargin: '300px' },
        );
        seen.observe(box.current!);
        return () => seen.disconnect();
    }, [load]);
    return (
        <div ref={box} data-testid="news-comments" data-state={Live ? 'live' : 'waiting'} className="mt-4 min-h-32">
            {Live ? <Live view={view} /> : null}
            {failed ? (
                <p role="alert" className="text-sm text-color_text">
                    {view.c.failed}{' '}
                    <button type="button" onClick={load} className="min-h-11 px-2 font-semibold text-color_accent underline">{view.c.retry}</button>
                </p>
            ) : null}
        </div>
    );
}
