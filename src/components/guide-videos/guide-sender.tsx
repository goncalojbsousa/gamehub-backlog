'use client';

import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import { TOPICS, watchUrl, type MyGuides, type Topic } from '@/src/lib/guide-videos/rules';
import type { GuideView } from './guide-videos-view';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const CHIP = 'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 py-1.5 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-color_accent';
const chip = (on: boolean) => `${CHIP} ${on ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover'}`;

type Notice = 'thanks' | 'link' | 'rate' | 'duplicate' | 'unfit' | 'youtube' | 'failed';
const NOTICES: Record<string, Notice> = { link: 'link', rate: 'rate', duplicate: 'duplicate', gone: 'unfit', blocked: 'unfit', kids: 'unfit', adult: 'unfit', long: 'unfit', off: 'youtube', youtube: 'youtube' };

/** Send a link, and see one's own with their state. Loaded when the player asks for it. The server decides who may send. */
export function GuideSender({ view, onGone }: { view: GuideView; onGone: (id: string) => void }) {
    const { c, game } = view;
    const id = useId();
    const [mine, setMine] = useState<MyGuides | null>(null);
    const [url, setUrl] = useState('');
    const [topic, setTopic] = useState<Topic>('BASICS');
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<Notice | null>(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`/api/guide-videos/mine?game=${encodeURIComponent(game)}`, { cache: 'no-store' });
            if (!res.ok) throw new Error(String(res.status));
            setMine((await res.json()) as MyGuides);
        } catch {
            setNotice('failed');
        }
    }, [game]);
    useEffect(() => {
        void load();
    }, [load]);

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (busy || !url.trim()) return;
        setBusy(true);
        setNotice(null);
        let next: Notice = 'failed';
        try {
            const res = await fetch('/api/guide-videos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ game, url, topic }) });
            next = res.ok ? 'thanks' : (NOTICES[((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? ''] ?? 'failed');
        } catch {
            /* offline: "Chưa làm được" */
        }
        if (next === 'thanks') {
            setUrl('');
            await load();
        }
        setNotice(next);
        setBusy(false);
    }

    async function withdraw(guide: string) {
        setBusy(true);
        const ok = await fetch(`/api/guide-videos/${guide}`, { method: 'DELETE' }).then((r) => r.ok, () => false);
        if (ok) {
            setMine((m) => m && { ...m, items: m.items.filter((x) => x.id !== guide) });
            onGone(guide);
        }
        setNotice(ok ? null : 'failed');
        setBusy(false);
    }

    return (
        <div className="mt-3 border-t border-border_detail pt-3" data-clarity-mask="true">
            {mine?.canSend ? (
                <form onSubmit={submit} data-testid="guide-form">
                    <label htmlFor={`${id}-url`} className="block font-semibold text-color_text">{c.link}</label>
                    <p id={`${id}-hint`} className="mt-0.5 text-sm text-color_text_sec">{c.hint} {c.shorts}</p>
                    <input
                        id={`${id}-url`}
                        type="url"
                        inputMode="url"
                        dir="ltr"
                        required
                        maxLength={300}
                        autoComplete="off"
                        placeholder="https://youtu.be/…"
                        value={url}
                        aria-describedby={`${id}-hint`}
                        onChange={(e) => {
                            setUrl(e.target.value);
                            setNotice(null);
                        }}
                        className="mt-2 min-h-11 w-full rounded-lg border border-border_detail bg-background px-3 text-base text-color_text focus:border-color_accent focus:outline-none"
                    />
                    <fieldset className="mt-3">
                        <legend className="font-semibold text-color_text">{c.about}</legend>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {TOPICS.map((t) => (
                                <label key={t} className={chip(topic === t)}>
                                    <input type="radio" name={`${id}-topic`} value={t} checked={topic === t} onChange={() => setTopic(t)} className="sr-only" />
                                    {c[`t_${t}`]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <button type="submit" disabled={busy || !url.trim()} className={`mt-3 min-h-11 rounded-lg border border-border_detail bg-color_sec px-5 font-semibold text-color_text hover:bg-color_hover disabled:opacity-60 ${FOCUS}`}>
                        {c.send}
                    </button>
                </form>
            ) : null}
            <p role="status" className="mt-2 text-sm text-color_text empty:hidden">{notice ? c[`n_${notice}`] : ''}</p>
            {mine?.items.length ? (
                <div className="mt-3">
                    <h3 className="text-sm font-semibold text-color_text">{c.yours}</h3>
                    <ul>
                        {mine.items.map((x) => (
                            <li key={x.id} className="flex min-h-11 flex-wrap items-center gap-x-3 text-sm text-color_text">
                                <span>{c[`t_${x.topic}`]}</span>
                                <span className="text-color_text_sec">{c[`s_${x.status}`]}</span>
                                <a href={watchUrl(x.videoId)} target="_blank" rel="noopener noreferrer" className={`break-all text-color_text_sec underline underline-offset-4 hover:text-color_text ${FOCUS}`}>{watchUrl(x.videoId)}</a>
                                <button type="button" disabled={busy} onClick={() => void withdraw(x.id)} className={`ms-auto inline-flex min-h-11 items-center px-1 text-color_text_sec underline underline-offset-4 hover:text-color_text ${FOCUS}`}>{c.remove}</button>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
