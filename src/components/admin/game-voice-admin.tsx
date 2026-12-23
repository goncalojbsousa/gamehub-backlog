'use client';

/**
 * Admin › Góp ý › theo game (docs/nghiep-vu/95-gop-y-theo-game.md §3.6): choose a game, see how often
 * each tag was tapped, write the game's own tags and its ideas, move an idea along, link it to a post
 * of the Bảng tin, read what players wrote in private, hide a note from the studio or link it to an idea.
 * Who tapped or wrote is not known here either: only a short code.
 */
import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { AdminTag } from '@/src/lib/game-voice/db';
import type { AdminNote } from '@/src/lib/game-voice/notes';
import { IDEA_STATUSES, IDEA_TITLE_MAX, REASON_MAX, TAG_KINDS, TAG_MAX, parseIdeaChange, type IdeaStatus, type TagKind, type VoiceIdea } from '@/src/lib/game-voice/rules';
import { call } from './admin-call';
import { useGameVoiceAdminCopy, type GameVoiceAdminCopy } from './game-voice-copy';

export interface PickedGame { slug: string; title: string }
interface Active extends PickedGame { taps: number; ideas: number; votes: number; notes: number }

const API = '/api/admin/game-feedback';
const secondary = 'min-h-11 rounded-lg border border-border_detail px-3 text-sm text-color_text hover:bg-color_hover';
const primary = 'min-h-11 rounded-lg bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 dark:text-background';
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-border_detail bg-background px-3 text-base font-normal text-color_text focus:border-color_accent focus:outline-none';
const label = 'block min-w-0 text-sm font-semibold text-color_text';

const send = async (path: string, method: string, body?: object) => (await call(`${API}${path}`, { method, body: body && JSON.stringify(body) })).ok;

export function GameVoiceAdmin({ game, onPick, updates }: { game: PickedGame | null; onPick: (game: PickedGame | null) => void; updates: { id: string; title: string }[] }) {
    const c = useGameVoiceAdminCopy();
    const { t } = useLanguage();
    const [active, setActive] = useState<Active[] | null>(null);
    const [data, setData] = useState<{ slug: string; tags: AdminTag[]; ideas: VoiceIdea[]; studio: boolean } | null>(null);
    const [failed, setFailed] = useState(false);

    const slug = game?.slug ?? null;
    const load = useCallback(async () => {
        setFailed(false);
        if (slug) {
            const res = await call<{ tags: AdminTag[]; ideas: VoiceIdea[]; studio: boolean }>(`${API}?game=${slug}`);
            if (res.ok) setData({ slug, tags: res.data.tags, ideas: res.data.ideas, studio: res.data.studio });
            else setFailed(true);
        } else {
            const res = await call<{ games: Active[] }>(API);
            if (res.ok) setActive(res.data.games);
            else setFailed(true);
        }
    }, [slug]);
    useEffect(() => {
        void load().catch(() => setFailed(true));
    }, [load]);

    const shown = data && data.slug === slug ? data : null;
    return (
        <section aria-labelledby="voice-admin" data-testid="game-voice-admin" className="mt-6 rounded-lg border border-border_detail bg-background p-4">
            <h3 id="voice-admin" className="text-lg font-semibold text-color_text">{c.title}</h3>
            <p className="mt-1 text-sm text-color_text_sec">{c.lead}</p>
            {failed ? <p role="alert" className="mt-3 text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {game ? (
                <>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                        <p className="min-w-0 break-words text-xl font-bold text-color_text">{game.title}</p>
                        <button type="button" onClick={() => onPick(null)} className={secondary}>✕ {c.all}</button>
                    </div>
                    {shown ? (
                        <div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] xl:items-start">
                            <Tags c={c} slug={game.slug} tags={shown.tags} reload={load} />
                            <Ideas c={c} slug={game.slug} ideas={shown.ideas} updates={updates} reload={load} />
                        </div>
                    ) : null}
                </>
            ) : (
                <>
                    <Search c={c} onPick={onPick} />
                    <h4 className="mt-5 text-sm font-semibold text-color_text">{c.active}</h4>
                    {active?.length === 0 ? <p className="mt-1 text-sm text-color_text_sec">{c.none}</p> : null}
                    <ul className="mt-2 flex flex-wrap gap-2">
                        {active?.map((g) => (
                            <li key={g.slug} className="max-w-full">
                                <button type="button" onClick={() => onPick({ slug: g.slug, title: g.title })} className={`${secondary} max-w-full text-left`}>
                                    <span className="font-medium">{g.title}</span> <span className="tabular-nums text-color_text_sec">{c.tags} {g.taps} · {c.ideas} {g.ideas} · +1 {g.votes} · ✎ {g.notes}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            {!game || shown ? <Notes key={slug ?? ''} c={c} slug={slug} ideas={shown?.ideas ?? []} studio={shown?.studio ?? false} /> : null}
        </section>
    );
}

/** Private words, newest first: of the chosen game, else of every game. */
function Notes({ c, slug, ideas, studio }: { c: GameVoiceAdminCopy; slug: string | null; ideas: VoiceIdea[]; studio: boolean }) {
    const { t, locale } = useLanguage();
    const [notes, setNotes] = useState<(AdminNote & { game: string })[] | null>(null);
    const [failed, setFailed] = useState(false);
    const load = useCallback(async () => {
        const res = await call<{ notes: (AdminNote & { game: string })[] }>(`${API}/notes${slug ? `?game=${slug}` : ''}`).catch(() => null);
        setFailed(!res?.ok);
        if (res?.ok) setNotes(res.data.notes);
    }, [slug]);
    useEffect(() => {
        void load();
    }, [load]);
    async function change(id: string, body: object) {
        const ok = await send('/notes', 'PATCH', { id, ...body }).catch(() => false);
        if (ok) await load();
        else setFailed(true);
    }
    return (
        <div data-testid="admin-notes" data-clarity-mask="true" className="mt-6 border-t border-border_detail pt-4">
            <h4 className="font-semibold text-color_text">{c.notes}</h4>
            <p className="mt-1 text-sm text-color_text_sec">{c.notesLead}</p>
            {failed ? <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{t('err.generic')}</p> : null}
            {notes?.length === 0 ? <p className="mt-2 text-sm text-color_text_sec">{c.noNotes}</p> : null}
            <ul className="mt-3 grid gap-3 xl:grid-cols-2">
                {notes?.map((n) => (
                    <li key={n.id} className="min-w-0 rounded-lg border border-border_detail p-3">
                        <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-color_text_sec">
                            <span className="font-semibold text-color_text">{c[`kind_${n.kind}`]}</span>
                            {slug ? null : <span className="text-color_text">{n.game}</span>}
                            {n.version ? <span>{c.version.replace('{v}', n.version)}</span> : null}
                            <span>{c.player.replace('{code}', n.code)}</span>
                            <time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString(locale)}</time>
                        </p>
                        <p lang={n.lang ?? undefined} dir="auto" className="mt-1 whitespace-pre-wrap break-words text-color_text">{n.body}</p>
                        {slug ? (
                            <div className="mt-3 flex flex-wrap items-end gap-3">
                                {ideas.length ? (
                                    <label className={`${label} w-full sm:w-auto sm:min-w-64 sm:flex-1`}>
                                        {c.toIdea}
                                        <select value={n.ideaId ?? ''} onChange={(e) => void change(n.id, { ideaId: e.target.value || null })} className={`mt-1 ${field}`}>
                                            <option value="">{c.noIdea}</option>
                                            {ideas.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
                                        </select>
                                    </label>
                                ) : null}
                                {studio ? <button type="button" aria-pressed={n.hidden} onClick={() => void change(n.id, { hidden: !n.hidden })} className={secondary}>{n.hidden ? c.showStudio : c.hideStudio}</button> : null}
                            </div>
                        ) : null}
                    </li>
                ))}
            </ul>
        </div>
    );
}

function Search({ c, onPick }: { c: GameVoiceAdminCopy; onPick: (game: PickedGame) => void }) {
    const [q, setQ] = useState('');
    const [found, setFound] = useState<{ id: string; title: string }[] | null>(null);
    useEffect(() => {
        const term = q.trim();
        if (term.length < 2) {
            setFound(null);
            return;
        }
        let live = true;
        const wait = setTimeout(async () => {
            const res = await call<{ games?: { id: string; title: string }[] }>(`/api/arcade?limit=8&q=${encodeURIComponent(term)}`).catch(() => null);
            if (live) setFound(res?.data.games ?? []);
        }, 250);
        return () => {
            live = false;
            clearTimeout(wait);
        };
    }, [q]);
    return (
        <div className="mt-4 max-w-xl">
            <label className={label}>
                {c.search}
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} className={`mt-1 ${field}`} />
            </label>
            {found?.length === 0 ? <p className="mt-2 text-sm text-color_text_sec">{c.notFound}</p> : null}
            <ul className="mt-2 space-y-1">
                {found?.map((g) => (
                    <li key={g.id}><button type="button" onClick={() => onPick({ slug: g.id, title: g.title })} className={`${secondary} w-full text-left`}>{g.title}</button></li>
                ))}
            </ul>
        </div>
    );
}

function Tags({ c, slug, tags, reload }: { c: GameVoiceAdminCopy; slug: string; tags: AdminTag[]; reload: () => Promise<void> }) {
    const [kind, setKind] = useState<TagKind>('LIKE');
    const [vi, setVi] = useState('');
    const [en, setEn] = useState('');
    const [bad, setBad] = useState(false);
    async function act(work: Promise<boolean>): Promise<boolean> {
        const ok = await work.catch(() => false);
        setBad(!ok);
        if (ok) await reload();
        return ok;
    }
    const most = Math.max(1, ...tags.map((x) => x.count));
    return (
        <div className="min-w-0">
            <h4 className="font-semibold text-color_text">{c.tags}</h4>
            {TAG_KINDS.map((k) => (
                <div key={k} className="mt-3">
                    <h5 className="text-sm font-semibold text-color_text_sec">{c[`kind_${k}`]}</h5>
                    <ul className="mt-1">
                        {tags.filter((x) => x.kind === k).sort((a, b) => b.count - a.count).map((x) => (
                            <li key={x.id} className={`flex min-h-9 items-center gap-3 text-sm text-color_text ${x.active ? '' : 'opacity-60'}`}>
                                <span className="w-40 shrink-0 break-words sm:w-48">{x.label}{x.own ? <span className="ml-1 text-xs text-color_text_sec">({c.own})</span> : null}</span>
                                <span aria-hidden="true" className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-color_hover"><span className="block h-full rounded-full bg-color_accent" style={{ width: `${(x.count / most) * 100}%` }} /></span>
                                <span className="w-10 shrink-0 text-right font-semibold tabular-nums">{x.count}</span>
                                {x.own ? <button type="button" onClick={() => void act(send('/tags', 'PATCH', { id: x.id, active: !x.active }))} className={secondary}>{x.active ? c.hide : c.show}</button> : null}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
            <form
                className="mt-4 space-y-3 rounded-lg border border-border_detail p-3"
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (await act(send('/tags', 'POST', { gameSlug: slug, kind, label: vi, labelEn: en }))) {
                        setVi('');
                        setEn('');
                    }
                }}
            >
                <p className="text-sm font-semibold text-color_text">{c.newTag}</p>
                <select aria-label={c.tags} value={kind} onChange={(e) => setKind(e.target.value as TagKind)} className={field}>
                    {TAG_KINDS.map((k) => <option key={k} value={k}>{c[`kind_${k}`]}</option>)}
                </select>
                <label className={label}>{c.vi}<input required minLength={2} maxLength={TAG_MAX} value={vi} onChange={(e) => setVi(e.target.value)} className={`mt-1 ${field}`} /></label>
                <label className={label}>{c.en}<input minLength={2} maxLength={TAG_MAX} value={en} onChange={(e) => setEn(e.target.value)} className={`mt-1 ${field}`} /></label>
                {bad ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{c.invalid}</p> : null}
                <button type="submit" className={primary}>{c.add}</button>
            </form>
        </div>
    );
}

function Ideas({ c, slug, ideas, updates, reload }: { c: GameVoiceAdminCopy; slug: string; ideas: VoiceIdea[]; updates: { id: string; title: string }[]; reload: () => Promise<void> }) {
    const [vi, setVi] = useState('');
    const [en, setEn] = useState('');
    const [bad, setBad] = useState(false);
    return (
        <div className="min-w-0">
            <h4 className="font-semibold text-color_text">{c.ideas}</h4>
            <form
                className="mt-3 space-y-3 rounded-lg border border-border_detail p-3"
                onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await send('/ideas', 'POST', { gameSlug: slug, title: vi, titleEn: en }).catch(() => false);
                    setBad(!ok);
                    if (!ok) return;
                    setVi('');
                    setEn('');
                    await reload();
                }}
            >
                <p className="text-sm font-semibold text-color_text">{c.newIdea}</p>
                <p className="text-sm text-color_text_sec">{c.ideaHint}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className={label}>{c.vi}<input required minLength={6} maxLength={IDEA_TITLE_MAX} value={vi} onChange={(e) => setVi(e.target.value)} className={`mt-1 ${field}`} /></label>
                    <label className={label}>{c.en}<input minLength={6} maxLength={IDEA_TITLE_MAX} value={en} onChange={(e) => setEn(e.target.value)} className={`mt-1 ${field}`} /></label>
                </div>
                {bad ? <p role="alert" className="text-sm text-red-600 dark:text-red-400">{c.invalid}</p> : null}
                <button type="submit" className={primary}>{c.add}</button>
            </form>
            <ul className="mt-4 space-y-3">
                {ideas.map((i) => <IdeaRow key={`${i.id}:${i.status}:${i.update?.id ?? ''}`} c={c} idea={i} updates={updates} reload={reload} />)}
            </ul>
        </div>
    );
}

function IdeaRow({ c, idea, updates, reload }: { c: GameVoiceAdminCopy; idea: VoiceIdea; updates: { id: string; title: string }[]; reload: () => Promise<void> }) {
    const [title, setTitle] = useState(idea.title);
    const [titleEn, setTitleEn] = useState(idea.titleEn ?? '');
    const [status, setStatus] = useState<IdeaStatus>(idea.status);
    const [reason, setReason] = useState(idea.reason ?? '');
    const [reasonEn, setReasonEn] = useState(idea.reasonEn ?? '');
    const [updateId, setUpdateId] = useState(idea.update?.id ?? '');
    const [state, setState] = useState<'idle' | 'busy' | 'saved' | 'bad'>('idle');

    const body = {
        id: idea.id,
        title,
        titleEn,
        status,
        ...(status === 'DECLINED' ? { reason, reasonEn } : {}),
        ...(status === 'DONE' ? { updateId: updateId || null } : {}),
    };
    async function save() {
        if (!parseIdeaChange(body)) {
            setState('bad');
            return;
        }
        setState('busy');
        const ok = await send('/ideas', 'PATCH', body).catch(() => false);
        setState(ok ? 'saved' : 'bad');
        if (ok) await reload();
    }
    async function remove() {
        if (!window.confirm(`${c.remove}: ${idea.title}?`)) return;
        if (await send(`/ideas?id=${idea.id}`, 'DELETE').catch(() => false)) await reload();
        else setState('bad');
    }

    // The post an idea is linked to may be older than the latest 60.
    const posts = idea.update && !updates.some((u) => u.id === idea.update!.id) ? [idea.update, ...updates] : updates;
    return (
        <li className="min-w-0 space-y-3 rounded-lg border border-border_detail p-3">
            <p className="text-sm text-color_text_sec"><span className="font-semibold text-color_text">{c[`st_${idea.status}`]}</span> · <span className="tabular-nums">+1: {idea.votes}</span></p>
            <div className="grid gap-3 sm:grid-cols-2">
                <label className={label}>{c.vi}<input maxLength={IDEA_TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} className={`mt-1 ${field}`} /></label>
                <label className={label}>{c.en}<input maxLength={IDEA_TITLE_MAX} value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={`mt-1 ${field}`} /></label>
                <label className={label}>
                    {c.status}
                    <select value={status} onChange={(e) => setStatus(e.target.value as IdeaStatus)} className={`mt-1 ${field}`}>
                        {IDEA_STATUSES.map((s) => <option key={s} value={s}>{c[`st_${s}`]}</option>)}
                    </select>
                </label>
                <label className={label}>
                    {c.update}
                    <select
                        value={status === 'DONE' ? updateId : ''}
                        onChange={(e) => {
                            setUpdateId(e.target.value);
                            if (e.target.value) setStatus('DONE');
                        }}
                        className={`mt-1 ${field}`}
                    >
                        <option value="">{c.noUpdate}</option>
                        {posts.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
                    </select>
                </label>
            </div>
            {status === 'DECLINED' ? (
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className={label}>{c.reason}<textarea rows={2} maxLength={REASON_MAX} value={reason} onChange={(e) => setReason(e.target.value)} className={`mt-1 py-2 ${field}`} /></label>
                    <label className={label}>{c.en}<textarea rows={2} maxLength={REASON_MAX} value={reasonEn} onChange={(e) => setReasonEn(e.target.value)} className={`mt-1 py-2 ${field}`} /></label>
                </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={state === 'busy'} onClick={() => void save()} className={primary}>{c.save}</button>
                <button type="button" onClick={() => void remove()} className={secondary}>{c.remove}</button>
                {state === 'saved' ? <span role="status" className="text-sm text-color_text_sec">{c.saved}</span> : null}
                {state === 'bad' ? <span role="alert" className="text-sm text-red-600 dark:text-red-400">{c.invalid}</span> : null}
            </div>
        </li>
    );
}
