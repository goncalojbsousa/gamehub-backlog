'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useFeedbackCopy, type FeedbackCopy } from '@/src/app/[lang]/feedback/copy';
import { GameVoiceAdmin, type PickedGame } from './game-voice-admin';
import {
    FEEDBACK_STATUSES, REPLY_MAX, SITE_UPDATE_KINDS, UPDATE_BODY_MAX, UPDATE_TITLE_MAX, parseSiteUpdate,
    type FeedbackAdminChange, type FeedbackStatus, type SiteUpdateKind,
} from '@/src/lib/feedback/rules';

type Item = {
    id: string;
    kind: 'LIKE' | 'PROBLEM' | 'IDEA';
    message: string;
    page: string | null;
    lang: string | null;
    device: string | null;
    status: FeedbackStatus;
    createdAt: string;
    signedIn: boolean;
    reply: string | null;
    updateId: string | null;
    replySeen: boolean;
};

type Update = { id: string; kind: SiteUpdateKind; title: string; body: string; createdAt: string; fromFeedback: number };

const secondary = 'min-h-11 rounded-lg border border-border_detail px-3 text-sm text-color_text hover:bg-color_hover';
const primary = 'min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background';
const field = 'w-full rounded-lg border border-border_detail bg-background p-3 text-base text-color_text focus:border-color_accent focus:outline-none';

/**
 * Admin › Góp ý: the latest 100, newest first. The admin moves each through
 * Đang xem → Sẽ làm → Đã làm, writes one reply (signed "Đội Game9K", read by the
 * sender under "Góp ý của tôi"), and links it to a post of the Bảng tin thay đổi.
 * The sender's text is never edited; who sent it is never shown.
 */
export function FeedbackPanel() {
    const { t, locale } = useLanguage();
    const c = useFeedbackCopy();
    const [filter, setFilter] = useState<FeedbackStatus | 'ALL'>('NEW');
    const [items, setItems] = useState<Item[] | null>(null);
    const [counts, setCounts] = useState<Partial<Record<FeedbackStatus, number>>>({});
    const [updates, setUpdates] = useState<Update[]>([]);
    const [picked, setPicked] = useState<string[]>([]);
    const [failed, setFailed] = useState(false);
    const [game, setGame] = useState<PickedGame | null>(null);

    const load = useCallback(async () => {
        setFailed(false);
        try {
            const [res, upd] = await Promise.all([
                fetch(`/api/admin/feedback?${new URLSearchParams({ ...(filter === 'ALL' ? {} : { status: filter }), ...(game ? { game: game.slug } : {}) })}`, { cache: 'no-store' }),
                fetch('/api/admin/updates', { cache: 'no-store' }),
            ]);
            if (!res.ok) throw new Error(String(res.status));
            const data = (await res.json()) as { items: Item[]; counts: Partial<Record<FeedbackStatus, number>> };
            setItems(data.items);
            setCounts(data.counts);
            if (upd.ok) setUpdates(((await upd.json()) as { items: Update[] }).items);
        } catch {
            setFailed(true);
            setItems([]);
        }
    }, [filter, game]);

    useEffect(() => {
        void load();
    }, [load]);

    async function change(id: string, body: FeedbackAdminChange): Promise<boolean> {
        const res = await fetch('/api/admin/feedback', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...body }) });
        if (res.ok) void load();
        return res.ok;
    }

    const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
    const tabs: (FeedbackStatus | 'ALL')[] = [...FEEDBACK_STATUSES, 'ALL'];
    const marks: { to: FeedbackStatus; label: string }[] = [
        { to: 'READ', label: c.adm_markRead },
        { to: 'PLANNED', label: c.adm_markPlanned },
        { to: 'DONE', label: c.adm_markDone },
    ];

    return (
        <div className="p-4 sm:p-6">
            <UpdateBoard c={c} locale={locale} updates={updates} picked={picked} onPublished={() => { setPicked([]); void load(); }} onChanged={load} />

            {/* Doc 95: choose a game to see its tags and ideas; the list below then keeps only its Góp ý. */}
            <GameVoiceAdmin game={game} onPick={setGame} updates={updates} />

            <div className="mt-8 flex flex-wrap gap-2">
                {tabs.map((s) => (
                    <button
                        key={s}
                        type="button"
                        onClick={() => setFilter(s)}
                        className={`min-h-11 rounded-full border px-4 text-sm font-medium ${filter === s ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}
                    >
                        {s === 'ALL' ? c.adm_all : c[`adm_status_${s}`]} ({s === 'ALL' ? total : counts[s] ?? 0})
                    </button>
                ))}
            </div>

            {failed ? <p className="mt-6 text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {items && items.length === 0 && !failed ? <p className="mt-6 text-color_text_sec">{c.adm_empty}</p> : null}

            <ul className="mt-6 grid gap-3 xl:grid-cols-2">
                {items?.map((f) => (
                    <li key={f.id} className="min-w-0 rounded-lg border border-border_detail bg-background p-4">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-color_text_sec">
                            <span className="font-semibold text-color_text">{c[`kind_${f.kind}`]}</span>
                            <time dateTime={f.createdAt}>{new Date(f.createdAt).toLocaleString(locale)}</time>
                            {f.page ? <a href={f.page} className="text-color_accent hover:underline break-all">{f.page}</a> : null}
                            <span>{[f.device, f.lang].filter(Boolean).join(' · ')}</span>
                            <span>{f.signedIn ? c.adm_account : c.adm_guest}</span>
                            <span className="font-medium text-color_text">{c[`st_${f.status}`]}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-color_text">{f.message}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {marks.filter((m) => m.to !== f.status).map((m) => (
                                <button key={m.to} type="button" onClick={() => void change(f.id, { status: m.to })} className={secondary}>{m.label}</button>
                            ))}
                            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border_detail px-3 text-sm text-color_text">
                                <input
                                    type="checkbox"
                                    checked={picked.includes(f.id)}
                                    onChange={(e) => setPicked((p) => (e.target.checked ? [...p, f.id] : p.filter((x) => x !== f.id)))}
                                    className="h-5 w-5 accent-color_accent"
                                />
                                {c.adm_pickForUpdate}
                            </label>
                        </div>
                        <label className="mt-3 flex min-w-0 flex-col gap-1 text-sm text-color_text sm:flex-row sm:items-center sm:gap-2">
                            <span className="shrink-0">{c.adm_link}</span>
                            <select
                                value={f.updateId ?? ''}
                                onChange={(e) => void change(f.id, { updateId: e.target.value || null })}
                                className="min-h-11 w-full min-w-0 rounded-lg border border-border_detail bg-background px-2 text-base text-color_text sm:w-auto sm:max-w-md"
                            >
                                <option value="">{c.adm_linkNone}</option>
                                {updates.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
                            </select>
                        </label>
                        {f.signedIn ? <ReplyBox c={c} item={f} save={(reply) => change(f.id, { reply })} /> : <p className="mt-3 text-sm text-color_text_sec">{c.adm_replyGuest}</p>}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function ReplyBox({ c, item, save }: { c: FeedbackCopy; item: Item; save: (reply: string | null) => Promise<boolean> }) {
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
            <p className="mt-1 text-xs text-color_text_sec">{c.adm_replyHint}</p>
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

function UpdateBoard({ c, locale, updates, picked, onPublished, onChanged }: {
    c: FeedbackCopy; locale: string; updates: Update[]; picked: string[]; onPublished: () => void; onChanged: () => void;
}) {
    const [kind, setKind] = useState<SiteUpdateKind>('FIX');
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function publish() {
        if (!parseSiteUpdate({ kind, title, body })) {
            setError(c.adm_upd_invalid);
            return;
        }
        setBusy(true);
        setError(null);
        const res = await fetch('/api/admin/updates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind, title, body, feedbackIds: picked }),
        });
        setBusy(false);
        if (!res.ok) {
            setError(c.adm_upd_invalid);
            return;
        }
        setTitle('');
        setBody('');
        onPublished();
    }

    async function remove(id: string, title: string) {
        if (!window.confirm(`${c.adm_upd_delete}: ${title}?`)) return;
        const res = await fetch(`/api/admin/updates?id=${id}`, { method: 'DELETE' });
        if (res.ok) onChanged();
    }

    return (
        <section aria-labelledby="upd-board" className="rounded-lg border border-border_detail bg-background p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 id="upd-board" className="text-lg font-semibold text-color_text">{c.adm_upd_title}</h3>
                <Link href="/feedback/updates" className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">{c.adm_upd_view} →</Link>
            </div>
            <p className="mt-1 text-sm text-color_text_sec">{c.adm_upd_lead}</p>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="min-w-0">
                    <fieldset>
                        <legend className="text-sm font-semibold text-color_text">{c.adm_upd_kind}</legend>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {SITE_UPDATE_KINDS.map((k) => (
                                <label key={k} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-medium ${kind === k ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'}`}>
                                    <input type="radio" name="upd-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
                                    {c[`upd_kind_${k}`]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <label className="mt-3 block text-sm font-semibold text-color_text">
                        {c.adm_upd_heading}
                        <input value={title} maxLength={UPDATE_TITLE_MAX} onChange={(e) => setTitle(e.target.value)} className={`mt-1 ${field}`} />
                    </label>
                    <label className="mt-3 block text-sm font-semibold text-color_text">
                        {c.adm_upd_body}
                        <textarea value={body} maxLength={UPDATE_BODY_MAX} rows={4} onChange={(e) => setBody(e.target.value)} className={`mt-1 ${field}`} />
                    </label>
                    <p className="mt-2 text-sm text-color_text_sec">{c.adm_upd_pick.replace('{n}', String(picked.length))}</p>
                    {error ? <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p> : null}
                    <button type="button" disabled={busy} onClick={() => void publish()} className={`mt-3 ${primary}`}>{c.adm_upd_publish}</button>
                </div>
                <ul className="max-h-96 min-w-0 space-y-2 overflow-y-auto">
                    {updates.map((u) => (
                        <li key={u.id} className="rounded-lg border border-border_detail p-3">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-color_text_sec">
                                <span className="font-semibold text-color_text">{c[`upd_kind_${u.kind}`]}</span>
                                <time dateTime={u.createdAt}>{new Date(u.createdAt).toLocaleDateString(locale)}</time>
                                {u.fromFeedback ? <span>{c.upd_from.replace('{n}', String(u.fromFeedback))}</span> : null}
                            </div>
                            <p className="mt-1 font-medium text-color_text">{u.title}</p>
                            <button type="button" onClick={() => void remove(u.id, u.title)} className={`mt-2 ${secondary}`}>{c.adm_upd_delete}</button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
