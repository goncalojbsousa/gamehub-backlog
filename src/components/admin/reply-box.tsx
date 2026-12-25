'use client';

import { useEffect, useState } from 'react';
import type { FeedbackCopy } from '@/src/app/[lang]/feedback/copy';
import { REPLY_MAX } from '@/src/lib/feedback/rules';

const primary = 'min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background';
const field = 'w-full rounded-lg border border-border_detail bg-background p-3 text-base text-color_text focus:border-color_accent focus:outline-none';

/** One reply from the Game9K team, under a Góp ý (doc 62) or a comment on an article (doc 140, `hint`: that one is public). */
export function ReplyBox({ c, item, save, hint = c.adm_replyHint }: { c: FeedbackCopy; item: { id: string; reply: string | null; replySeen?: boolean }; hint?: string; save: (reply: string | null) => Promise<boolean> }) {
    const [text, setText] = useState(item.reply ?? '');
    const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
    useEffect(() => setText(item.reply ?? ''), [item.reply]);
    const dirty = text.trim() !== (item.reply ?? '');
    return (
        <div className="mt-3">
            <label htmlFor={`reply-${item.id}`} className="block text-sm font-semibold text-color_text">{c.adm_reply}</label>
            <textarea
                id={`reply-${item.id}`}
                value={text}
                maxLength={REPLY_MAX}
                rows={3}
                onChange={(e) => { setText(e.target.value); setState('idle'); }}
                className={`mt-1 ${field}`}
            />
            <p className="mt-1 text-xs text-color_text_sec">{hint}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                    type="button"
                    disabled={!dirty || state === 'saving' || text.trim().length === 1}
                    onClick={async () => {
                        setState('saving');
                        setState((await save(text.trim() || null)) ? 'saved' : 'error');
                    }}
                    className={primary}
                >
                    {c.adm_replySave}
                </button>
                {state === 'saved' ? <span className="text-sm text-color_text_sec" role="status">{c.adm_saved}</span> : null}
                {state === 'error' ? <span className="text-sm text-red-600 dark:text-red-400" role="alert">{c.tooShort}</span> : null}
                {item.reply && item.replySeen ? <span className="text-sm text-emerald-700 dark:text-emerald-300">✓ {c.adm_replySeen}</span> : null}
            </div>
        </div>
    );
}
