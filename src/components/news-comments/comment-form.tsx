'use client';

import { useId, useState, type FormEvent } from 'react';
import { BODY_MAX, BODY_MIN, PRESETS, fill, type Preset } from '@/src/lib/news-comments/rules';
import type { NewsTopic } from '@/src/lib/news/types';
import type { CommentsView } from './comments-island';

const CHIP = 'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-1.5 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-color_accent';
const chip = (on: boolean) => `${CHIP} ${on ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover'}`;

type Notice = 'thanks' | 'rate' | 'personal' | 'words' | 'failed';

/** Pick a sentence, or (only when `canWrite`) write one's own words. Nothing appears before an admin's yes. */
export function CommentForm({ view, canWrite, name, onSent }: { view: CommentsView; canWrite: boolean; name: string | null; onSent: () => Promise<void> }) {
    const { c } = view;
    const id = useId();
    const [pick, setPick] = useState<Preset | 'WRITE' | null>(null);
    const [topic, setTopic] = useState<NewsTopic | null>(null);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<Notice | null>(null);
    const ready = pick === 'WRITE' ? text.trim().length >= BODY_MIN : pick === 'MORE' ? topic !== null : pick !== null;

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (busy || !ready) return;
        setBusy(true);
        setNotice(null);
        const said = pick === 'WRITE' ? { text } : { preset: pick, ...(pick === 'MORE' ? { topic } : {}) };
        let next: Notice = 'failed';
        try {
            const res = await fetch('/api/news/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ article: view.slug, lang: view.lang, ...said }) });
            const error = res.ok ? null : ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
            next = res.ok ? 'thanks' : error === 'rate' || error === 'personal' || error === 'words' ? error : 'failed';
        } catch {
            /* offline: "Chưa làm được" */
        }
        if (next === 'thanks') {
            setPick(null);
            setTopic(null);
            setText('');
            await onSent();
        }
        setNotice(next);
        setBusy(false);
    }
    const choose = (to: Preset | 'WRITE') => {
        setPick(to);
        setNotice(null);
    };

    return (
        <form onSubmit={submit} data-testid="comment-form" className="rounded-lg border border-border_detail bg-background p-4">
            <fieldset>
                <legend className="font-semibold text-color_text">{c.choose}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                        <label key={p} className={chip(pick === p)}>
                            <input type="radio" name={`${id}-pick`} value={p} checked={pick === p} onChange={() => choose(p)} className="sr-only" />
                            {c[`p_${p}`]}
                        </label>
                    ))}
                    {canWrite ? (
                        <label className={chip(pick === 'WRITE')}>
                            <input type="radio" name={`${id}-pick`} value="WRITE" checked={pick === 'WRITE'} onChange={() => choose('WRITE')} className="sr-only" />
                            {c.write}
                        </label>
                    ) : null}
                </div>
            </fieldset>
            {pick === 'MORE' ? (
                <fieldset className="mt-4 border-t border-border_detail pt-3">
                    <legend className="sr-only">{c.topic}</legend>
                    <p aria-hidden="true" className="text-sm font-semibold text-color_text">{c.topic}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {view.topics.map((t) => (
                            <label key={t.id} className={chip(topic === t.id)}>
                                <input type="radio" name={`${id}-topic`} value={t.id} checked={topic === t.id} onChange={() => setTopic(t.id)} className="sr-only" />
                                {t.label}
                            </label>
                        ))}
                    </div>
                </fieldset>
            ) : null}
            {pick === 'WRITE' ? (
                <div className="mt-4 border-t border-border_detail pt-3">
                    <label htmlFor={`${id}-text`} className="block text-sm font-semibold text-color_text">{c.writeLabel}</label>
                    <p id={`${id}-hint`} className="mt-1 text-sm text-color_text_sec">{c.writeHint}</p>
                    <textarea
                        id={`${id}-text`}
                        value={text}
                        rows={4}
                        maxLength={BODY_MAX}
                        autoComplete="off"
                        aria-describedby={`${id}-hint ${id}-count`}
                        onChange={(e) => {
                            setText(e.target.value);
                            setNotice(null);
                        }}
                        className="mt-2 w-full rounded-lg border border-border_detail bg-color_sec p-3 text-base text-color_text focus:border-color_accent focus:outline-none"
                    />
                    <p id={`${id}-count`} dir="ltr" className="text-end text-xs tabular-nums text-color_text_sec">{text.length}/{BODY_MAX}</p>
                </div>
            ) : null}
            <p className="mt-3 break-words text-sm text-color_text_sec">{name ? fill(c.shownMaybe, { name, someone: c.someone }) : fill(c.shownAs, { name: c.someone })}</p>
            <button type="submit" disabled={!ready || busy} className="mt-2 min-h-11 rounded-lg border border-border_detail bg-color_sec px-5 font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-60">
                {c.send}
            </button>
            <p role="status" className="mt-2 text-sm text-color_text empty:hidden">{notice ? c[notice] : ''}</p>
        </form>
    );
}
