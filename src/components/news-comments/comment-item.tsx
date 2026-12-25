'use client';

import { useState } from 'react';
import { REPORT_REASONS, type CommentStatus, type PublicComment, type ReportReason } from '@/src/lib/news-comments/rules';
import type { CommentsView } from './comments-island';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const QUIET = `inline-flex min-h-11 items-center px-1 text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text ${FOCUS}`;
const SMALL = `min-h-11 rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-60 ${FOCUS}`;

/** One comment. `status` and `onWithdraw` only for one's own; `canReport` for a signed-in reader. */
export function CommentItem({ view, comment, words, status, onWithdraw, canReport = false }: {
    view: CommentsView;
    comment: PublicComment;
    words: string;
    status?: CommentStatus;
    onWithdraw?: () => Promise<boolean>;
    canReport?: boolean;
}) {
    const { c } = view;
    const [asking, setAsking] = useState(false);
    const [busy, setBusy] = useState(false);
    const [said, setSaid] = useState<'reported' | 'failed' | null>(null);
    const [y, m, d] = comment.day.split('-').map(Number);
    const day = new Intl.DateTimeFormat(view.lang, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));

    async function report(reason: ReportReason) {
        setBusy(true);
        const ok = await fetch(`/api/news/comments/${comment.id}/report`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ reason }) }).then((r) => r.ok, () => false);
        setSaid(ok ? 'reported' : 'failed');
        setAsking(!ok);
        setBusy(false);
    }

    return (
        <li data-comment={comment.id} className="min-w-0 rounded-lg border border-border_detail bg-background px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-color_text_sec">
                <bdi className="break-all font-semibold text-color_text">{status ? c.yours : (comment.name ?? c.someone)}</bdi>
                <time dateTime={comment.day}>{day}</time>
                {status ? <span className="font-medium text-color_text">· {c[`st_${status}`]}</span> : null}
                {(onWithdraw || canReport) && !asking && said !== 'reported' ? (
                    <button type="button" onClick={() => setAsking(true)} className={`${QUIET} ms-auto`}>{onWithdraw ? c.remove : c.report}</button>
                ) : null}
            </div>
            {/* Own words keep the direction and language they were written in. */}
            <p {...(comment.body === null ? {} : { dir: 'auto', lang: comment.lang ?? undefined })} className="mt-1 whitespace-pre-wrap break-words text-color_text">{words}</p>
            {comment.reply ? (
                <div className="mt-2 border-s-2 border-color_accent ps-3">
                    <p className="text-sm font-semibold text-color_text">{c.team}</p>
                    <p dir="auto" className="whitespace-pre-wrap break-words text-sm text-color_text">{comment.reply}</p>
                </div>
            ) : null}
            {asking ? (
                <div role="group" aria-label={onWithdraw ? c.removeAsk : c.reportWhy} className="mt-2">
                    <p className="text-sm font-semibold text-color_text">{onWithdraw ? c.removeAsk : c.reportWhy}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {onWithdraw ? (
                            <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                    setBusy(true);
                                    if (!(await onWithdraw())) {
                                        setSaid('failed');
                                        setBusy(false);
                                    }
                                }}
                                className={SMALL}
                            >
                                {c.remove}
                            </button>
                        ) : (
                            REPORT_REASONS.map((r) => <button key={r} type="button" disabled={busy} onClick={() => void report(r)} className={SMALL}>{c[`r_${r}`]}</button>)
                        )}
                        <button type="button" disabled={busy} onClick={() => setAsking(false)} className={QUIET}>{c.cancel}</button>
                    </div>
                </div>
            ) : null}
            <p role="status" className="text-sm text-color_text empty:hidden">{said ? c[said] : ''}</p>
        </li>
    );
}
