'use client';

/**
 * P0 · The "Phản hồi" thread of one submission, for the studio and for QA:
 * messages oldest first, verdicts with their rule numbers, resubmissions
 * marked, and a box to write. Loaded only when opened.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useStudioCopy } from '@/src/app/[lang]/studio/copy';
import { MESSAGE_MAX, RESUBMIT_NO_NOTE, type SubmissionMessageView } from '@/src/lib/studio/rules';
import type { TranslationKey } from '@/src/constants/translations';
import { RuleChips } from './rule-chips';

const THREAD_ERRORS: Record<number, TranslationKey> = { 400: 'studio.err.message', 401: 'studio.err.session', 403: 'studio.err.forbidden', 404: 'studio.err.missing' };

interface Thread {
    messages: SubmissionMessageView[];
    canWrite: boolean;
}

export function SubmissionThread({ endpoint, side, count = 0 }: { endpoint: string; side: 'STUDIO' | 'TEAM'; count?: number }) {
    const c = useStudioCopy();
    const { locale, t } = useLanguage();
    const [open, setOpen] = useState(false);
    const [thread, setThread] = useState<Thread | null>(null);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const res = await fetch(endpoint, { cache: 'no-store', credentials: 'same-origin' });
        if (res.ok) setThread((await res.json()) as Thread);
        else setError(c.threadEmpty);
    }, [endpoint, c.threadEmpty]);

    useEffect(() => {
        if (open && !thread) void load();
    }, [open, thread, load]);

    async function send(e: React.FormEvent) {
        e.preventDefault();
        const body = text.trim();
        if (!body) return;
        setBusy(true);
        setError(null);
        const res = await fetch(endpoint, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body }) });
        setBusy(false);
        if (res.status === 429) return setError(c.errBusy);
        // Only a 409 means the thread is closed; the rest say what really went wrong.
        if (res.status === 409) return setError(c.threadClosed);
        if (!res.ok) return setError(t(THREAD_ERRORS[res.status] ?? 'studio.err.generic'));
        setText('');
        await load();
    }

    const when = (iso: string) => new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const shown = thread?.messages.length ?? count;

    return (
        <details className="mt-2 rounded-xl border border-border_detail" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-medium text-color_text">
                {c.threadTitle} ({shown})
            </summary>
            <div className="space-y-2 border-t border-border_detail p-3">
                {side === 'STUDIO' && <p className="text-[13px] text-color_text_sec">{c.threadLead}</p>}
                {thread && thread.messages.length === 0 && <p className="text-sm text-color_text_sec">{c.threadEmpty}</p>}
                <ol className="max-h-96 space-y-2 overflow-y-auto">
                    {thread?.messages.map((m) => (
                        <li
                            key={m.id}
                            className={`rounded-xl px-3 py-2 text-sm ${m.side === side ? 'ml-6 bg-color_hover' : 'mr-6 border border-border_detail bg-color_main'} ${m.kind === 'VERDICT' ? 'border-rose-500/40' : ''}`}
                        >
                            <p className="text-[13px] text-color_text_sec">
                                <span className="font-semibold text-color_text">
                                    {m.side === 'TEAM' ? c.threadTeam : c.threadStudio}
                                    {m.author ? ` · ${m.author}` : ''}
                                </span>{' '}
                                · {when(m.createdAt)}
                                {m.kind === 'VERDICT' && <> · {c.threadVerdict}</>}
                            </p>
                            {m.kind === 'RESUBMIT' && <p className="mt-1 font-medium text-color_text">↻ {c.threadResubmit}</p>}
                            {!(m.kind === 'RESUBMIT' && m.body === RESUBMIT_NO_NOTE) && <p className="mt-1 whitespace-pre-line break-words text-color_text">{m.body}</p>}
                            <RuleChips codes={m.ruleCodes} />
                        </li>
                    ))}
                </ol>
                {thread?.canWrite === false ? (
                    <p className="text-[13px] text-color_text_sec">{c.threadClosed}</p>
                ) : (
                    <form onSubmit={send} className="frost-chat space-y-2 rounded-xl border border-transparent p-3 pt-4">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={3}
                            maxLength={MESSAGE_MAX}
                            aria-label={side === 'TEAM' ? c.threadPlaceholderTeam : c.threadPlaceholder}
                            placeholder={side === 'TEAM' ? c.threadPlaceholderTeam : c.threadPlaceholder}
                            className="w-full rounded-xl border border-border_detail bg-color_main px-3 py-2 text-base text-color_text sm:text-sm"
                        />
                        <button type="submit" disabled={busy || !text.trim()} className="min-h-11 rounded-xl border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50">
                            {c.threadSend}
                        </button>
                    </form>
                )}
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            </div>
        </details>
    );
}
