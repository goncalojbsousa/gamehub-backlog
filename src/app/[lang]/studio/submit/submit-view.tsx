'use client';

/**
 * E1 · `/studio/submit`: send a game for QA (`?studio=<id>`), or send one
 * again after "changes" or a rejection (`?id=<submission>`). All four
 * self-declared gates must be ticked; the Game9K team checks them in QA.
 *
 * Public since 21/12/2026 (after IGVN's submit page): signed out, it shows the
 * three steps; with no `?studio=` it picks the studio (the only one, or asks);
 * `?tab=update` lists the games to send again or to give a new build.
 *
 * Docs 70, 73 · Game jams: while one takes games, a new game may be entered with one tick (ticked
 * already from `?jam=<slug>`), and a game on the shelf may enter with a new edition from the update
 * tab. Refused after the deadline, when full, or a second time.
 */

import Link from '@/src/components/locale-link';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { AGE_RATINGS } from '@/src/lib/admin/curation';
import { SKILLS } from '@/src/lib/player/skillMeta';
import { GATES, LAUNCHPAD_STAGES, ORIENTATIONS, STAGES, STUDIO_CATEGORIES, type Gate, type Stage } from '@/src/lib/studio/rules';
import { StatusPill, StudioGate, api, card, input, primary, useStudioError } from '../studio-shared';
import { Icon, Note, ui } from '@/src/components/studio-ui';
import type { StudioView } from '@/src/lib/studio/server';
import { isRestrictiveLicence, type Declaration } from '@/src/lib/studio/declaration';
import { GameScan } from '@/src/components/studio/game-scan';
import { TESTED_KEY } from '@/src/lib/playground/inspector';
import { RightsFields, rightsFrom, toDeclaration } from './rights-fields';
import { useStudioCopy } from '../copy';
import { useSubmitCopy } from './copy';
import { MadeByFields } from '@/src/components/made-by/made-by-fields';
import { useMadeByCopy } from '@/src/components/made-by/use-copy';
import { aiUseOf, type MadeByParts } from '@/src/lib/made-by/rules';
import { isGame9kUrl } from '@/src/lib/studio/fields';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { SubmissionThread } from '@/src/components/studio/submission-thread';
import dynamic from 'next/dynamic';
import type { ScanReport } from '@/src/lib/studio/scan';
import { isHttpsUrl } from '@/src/lib/studio/fields';
import { findJam, openJam, type JamRules } from '@/src/lib/jams/rules';
import { jamMoment } from '@/src/lib/jams/dates';
import type { StudioJamState } from '@/src/lib/jams/server';

// G3: the preview (frame, SDK bridge, checks) downloads only when "Xem trước" is pressed.
const GamePreview = dynamic(() => import('@/src/components/studio/game-preview'), { ssr: false });

interface Draft {
    title: string;
    playUrl: string;
    imageUrl: string;
    category: string;
    description: string;
    ageRating: (typeof AGE_RATINGS)[number];
    primarySkill: (typeof SKILLS)[number] | null;
    orientation: (typeof ORIENTATIONS)[number];
    /** Required in the form; '' until chosen (older submissions have none). */
    stage: Stage | '';
    usesSdk: boolean;
    /** Doc 115: all five are required in the form; empty until chosen. */
    madeBy: MadeByParts;
}

const EMPTY: Draft = { title: '', playUrl: 'https://', imageUrl: 'https://', category: STUDIO_CATEGORIES[0], description: '', ageRating: 'ALL', primarySkill: null, orientation: 'BOTH', stage: '', usesSdk: false, madeBy: {} };
const NO_GATES: Record<Gate, boolean> = { legal: false, safety: false, fair: false, tech: false };

export function SubmitView() {
    return (
        <Suspense fallback={null}>
            <Submit />
        </Suspense>
    );
}

/** "New game" / "Update a game", as on IGVN's form. Links, so each tab has its own address. */
function Tabs({ active, studioId }: { active: 'new' | 'update'; studioId: string }) {
    const s = useSubmitCopy();
    const tab = (on: boolean) =>
        `inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 text-[15px] font-semibold sm:flex-none ${on ? 'bg-color_accent text-white dark:text-background' : 'text-color_text hover:bg-color_hover'}`;
    return (
        <nav aria-label={s.subTitle} className="mb-5 flex gap-1 rounded-2xl border border-border_detail bg-color_sec p-1">
            <Link href={studioId ? `/studio/submit?studio=${studioId}` : '/studio/submit'} aria-current={active === 'new' ? 'page' : undefined} className={tab(active === 'new')}>
                {s.tabNew}
            </Link>
            <Link href="/studio/submit?tab=update" aria-current={active === 'update' ? 'page' : undefined} className={tab(active === 'update')}>
                {s.tabUpdate}
            </Link>
        </nav>
    );
}

/** Signed out: the three steps, then sign in and come back here. */
function Start({ next }: { next: string }) {
    const { t } = useLanguage();
    const s = useSubmitCopy();
    return (
        <div className={`${card} shadow-lg`}>
            <h2 className={`${ui.h3} mb-4`}>{s.startTitle}</h2>
            <ol className="grid gap-3 md:grid-cols-3 md:gap-6">
                {s.start.map((step, i) => (
                    <li key={step} className="flex gap-3 text-[15px] leading-relaxed text-color_text">
                        <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-color_accent text-sm font-bold text-white dark:text-background">
                            {i + 1}
                        </span>
                        <span className="pt-0.5">{step}</span>
                    </li>
                ))}
            </ol>
            <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(next)}`} className={`${primary} mt-6 w-full sm:w-auto`}>
                {t('nav.signIn')}
            </Link>
        </div>
    );
}

/** Signed in, no `?studio=`: open a studio first, or pick one of several. */
function PickStudio({ studios }: { studios: StudioView[] }) {
    const s = useSubmitCopy();
    // Doc 70 · keep the jam tick when the member picks one of several studios.
    const asked = findJam(useSearchParams().get('jam') ?? '');
    const jamQuery = asked ? `&jam=${asked.slug}` : '';
    if (studios.length === 0) {
        return (
            <div className={`${card} shadow-lg`}>
                <h2 className={ui.h3}>{s.noStudioTitle}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-color_text_sec">{s.noStudio}</p>
                <Link href="/studio" className={`${primary} mt-5 w-full sm:w-auto`}>
                    <Icon name="plus" className="h-4 w-4" />
                    {s.openStudio}
                </Link>
            </div>
        );
    }
    return (
        <div className={`${card} shadow-lg`}>
            <h2 className={`${ui.h3} mb-4`}>{s.pickTitle}</h2>
            <div className="grid gap-2">
                {studios.map((s) => (
                    <Link key={s.id} href={`/studio/submit?studio=${s.id}${jamQuery}`} className={`${ui.secondary} w-full justify-between`}>
                        <span className="truncate">{s.name}</span>
                        <Icon name="next" className="h-4 w-4" />
                    </Link>
                ))}
            </div>
        </div>
    );
}

/** The jam this visit is about: the one in the address (`?jam=<slug>`), else the one taking games now. */
function useJam(): JamRules | null {
    const asked = useSearchParams().get('jam') ?? '';
    return useMemo(() => findJam(asked) ?? openJam(new Date()), [asked]);
}

/** Whether this studio may enter the jam now (null while loading, no jam or no database). */
function useJamState(jam: JamRules | null, studioId: string, enabled = true): [StudioJamState | null, () => void] {
    const [state, setState] = useState<StudioJamState | null>(null);
    const [tick, setTick] = useState(0);
    const slug = jam?.slug;
    useEffect(() => {
        if (!enabled || !studioId || !slug) return;
        let live = true;
        void api<StudioJamState>(`/api/jams/${slug}/status?studio=${encodeURIComponent(studioId)}`).then((r) => {
            if (live) setState(r.ok ? r.data : null);
        });
        return () => {
            live = false;
        };
    }, [slug, studioId, enabled, tick]);
    return [state, () => setTick((n) => n + 1)];
}

/** The jam's own refusals, in the studio's language. */
function useJamError() {
    const { t } = useLanguage();
    return (code: string | undefined): string | null => {
        if (code === 'jam_full') return t('jam.err.full');
        if (code === 'jam_closed') return t('jam.err.closed');
        if (code === 'jam_not_open') return t('jam.err.notOpen');
        if (code === 'jam_other_jam') return t('jam.err.otherJam');
        if (code === 'jam_already') return t('jam.err.already');
        return null;
    };
}

/** Update tab · a game on the shelf enters the jam with a new edition (one game per studio). */
function JamUpdateEntry({ submissionId, studioId }: { submissionId: string; studioId: string }) {
    const { t, locale } = useLanguage();
    const jam = useJam();
    const jamError = useJamError();
    const errorText = useStudioError();
    const [state, reload] = useJamState(jam, studioId);
    const [open, setOpen] = useState(false);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
    if (!jam || !state) return null;
    const slug = jam.slug;
    const words = { jam: t(jam.copy.name), theme: t(jam.copy.theme) };
    if (state.entry?.submissionId === submissionId) return <p className="basis-full text-[13px] font-semibold text-color_text_sec">{message?.ok ? message.text : t('jam.submit.entered', words)}</p>;
    if (state.entry || state.refusal) return null;
    async function send(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        const r = await api<{ error?: string }>('/api/studio/jam-entries', { method: 'POST', body: JSON.stringify({ jam: slug, submissionId, note }) });
        setBusy(false);
        if (r.ok) {
            setMessage({ ok: true, text: t('jam.submit.updateDone') });
            reload();
        } else setMessage({ ok: false, text: jamError(r.data.error) ?? errorText(r.data.error) });
    }
    if (!open) {
        return (
            <button type="button" className={ui.secondary} onClick={() => setOpen(true)}>
                <span aria-hidden="true">{jam.emoji}</span>
                {t('jam.submit.update', words)}
            </button>
        );
    }
    return (
        <form onSubmit={send} className="basis-full space-y-2 rounded-xl border border-border_detail bg-color_main p-3">
            <label className={ui.label}>
                {t('jam.submit.updateNote', words)}
                <textarea className={`${input} mt-1.5 min-h-20`} value={note} onChange={(e) => setNote(e.target.value)} minLength={10} maxLength={300} required />
            </label>
            <p className="text-[13px] text-color_text_sec">
                {t('jam.submit.hint', { theme: words.theme, deadline: jamMoment(jam.closesAt, locale, true), max: state.max, left: Math.max(0, state.max - state.active) })}{' '}
                <Link href={`/jams/${jam.slug}`} target="_blank" className="underline">
                    {t('jam.submit.rules')}
                </Link>
            </p>
            <button type="submit" className={`${primary} w-full sm:w-auto`} disabled={busy || note.trim().length < 10}>
                {t('jam.submit.updateSend')}
            </button>
            {message && !message.ok && (
                <p role="alert" className={ui.error}>
                    {message.text}
                </p>
            )}
        </form>
    );
}

/** `?tab=update`: games sent back (send again), games on the shelf (new build, Launchpad), games waiting. */
function UpdateList({ studios }: { studios: StudioView[] }) {
    const { t } = useLanguage();
    const c = useStudioCopy();
    const s = useSubmitCopy();
    const rows = studios.flatMap((s) => s.submissions.filter((g) => g.status !== 'WITHDRAWN').map((g) => ({ ...g, studio: s.name, studioId: s.id })));
    if (rows.length === 0) {
        return (
            <div className={`${card} shadow-lg`}>
                <p className="text-[15px] leading-relaxed text-color_text">{s.updNone}</p>
                <Link href="/studio/submit" className={`${primary} mt-5 w-full sm:w-auto`}>
                    {s.tabNew}
                </Link>
            </div>
        );
    }
    return (
        <div className={`${card} shadow-lg`}>
            <p className="mb-4 text-[15px] text-color_text_sec">{s.updLead}</p>
            <ul className="divide-y divide-border_detail">
                {rows.map((g) => (
                    <li key={g.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="truncate text-[17px] font-semibold text-color_text">{g.title}</p>
                            <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-color_text_sec">
                                <StatusPill status={g.status} />
                                {studios.length > 1 && <span>{g.studio}</span>}
                                {g.stage && <span>{s.stage[g.stage]}</span>}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:flex-none">
                            {g.canResubmit && (
                                <Link href={`/studio/submit?id=${g.id}`} className={primary}>
                                    {t(g.status === 'REJECTED' ? 'studio.resubmitOnce' : 'studio.resubmit')}
                                </Link>
                            )}
                            {g.status === 'APPROVED' && g.gameSlug && (
                                <Link href={`/studio/games/${g.gameSlug}/builds`} className={primary}>
                                    {s.updBuild}
                                </Link>
                            )}
                            {g.status === 'APPROVED' && g.gameSlug && g.stage && LAUNCHPAD_STAGES.includes(g.stage) && (
                                <Link href="/studio/launchpad" className={ui.secondary}>
                                    {c.planLaunchpad}
                                </Link>
                            )}
                            {(g.status === 'SUBMITTED' || g.status === 'IN_QA') && <span className="text-[13px] text-color_text_sec">{s.updWaiting}</span>}
                            {g.status === 'APPROVED' && g.gameSlug && <JamUpdateEntry submissionId={g.id} studioId={g.studioId} />}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function Submit() {
    const { t, locale } = useLanguage();
    const { status } = useSession();
    const router = useRouter();
    const search = useSearchParams();
    const errorText = useStudioError();
    const c = useStudioCopy();
    const s = useSubmitCopy();
    const m = useMadeByCopy();
    const editId = search.get('id');
    const tab: 'new' | 'update' = editId || search.get('tab') === 'update' ? 'update' : 'new';
    const [studioId, setStudioId] = useState(search.get('studio') ?? '');
    const [studios, setStudios] = useState<StudioView[] | null>(null);
    const [draft, setDraft] = useState<Draft>(EMPTY);
    const [rights, setRights] = useState(() => rightsFrom(null));
    const [gates, setGates] = useState(NO_GATES);
    const [previous, setPrevious] = useState<{ status: 'CHANGES' | 'REJECTED'; note: string | null; failed: Gate[]; rules: string[] } | null>(null);
    const [changeNote, setChangeNote] = useState('');
    const [blocked, setBlocked] = useState<'age' | 'locked' | 'missing' | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [scan, setScan] = useState<{ url: string; report: ScanReport } | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [previewHint, setPreviewHint] = useState(false);
    const closePreview = useCallback(() => setPreview(null), []);
    const jamError = useJamError();
    const jam = useJam();
    const jamAsked = jam !== null && search.get('jam') === jam.slug;
    const [enterJam, setEnterJam] = useState(jamAsked);
    const [jamState] = useJamState(jam, studioId, !editId && tab === 'new');

    // The link just tried on /playground/test-game, so it is not typed twice.
    useEffect(() => {
        if (editId) return;
        try {
            const tested = sessionStorage.getItem(TESTED_KEY);
            if (tested) setDraft((d) => (d.playUrl === EMPTY.playUrl ? { ...d, playUrl: tested } : d));
        } catch {
            /* storage is off */
        }
    }, [editId]);

    // The member's studios: to pick one, to list games to update, and who signed last time.
    useEffect(() => {
        if (status !== 'authenticated') return;
        void api<{ studios?: StudioView[]; error?: string }>('/api/studio').then((r) => {
            if (r.status === 403 && r.data.error === 'age') return setBlocked('age');
            setStudios(r.ok ? (r.data.studios ?? []) : []);
        });
    }, [status]);

    // A new game: the only studio is picked for the member; a studio they are not in is refused.
    useEffect(() => {
        if (editId || tab !== 'new' || !studios) return;
        if (!studioId) {
            if (studios.length === 1) {
                setStudioId(studios[0].id);
                router.replace(`/studio/submit?studio=${studios[0].id}${jamAsked ? `&jam=${jam?.slug}` : ''}`);
            }
            return;
        }
        const studio = studios.find((s) => s.id === studioId);
        if (!studio) return setBlocked('missing');
        // Who signed last time, so a studio does not type it for every game.
        if (studio.signer) setRights(rightsFrom(studio.signer));
    }, [editId, tab, studios, studioId, router, jam?.slug, jamAsked]);

    useEffect(() => {
        if (status !== 'authenticated' || !editId) return;
        void api<Omit<Draft, 'stage' | 'madeBy'> & { stage: Stage | null; madeBy: MadeByParts | null; studioId: string; status: string; reviewerNote: string | null; failedGates: Gate[]; ruleCodes?: string[]; canResubmit: boolean; declaration: Partial<Declaration> | null; error?: string }>(
            `/api/studio/submissions/${encodeURIComponent(editId)}`,
        ).then((r) => {
            if (r.status === 403 && r.data.error === 'age') return setBlocked('age');
            if (!r.ok) return setBlocked('missing');
            if (!r.data.canResubmit) return setBlocked('locked');
            const { title, playUrl, imageUrl, category, description, ageRating, primarySkill, orientation, stage, usesSdk, madeBy } = r.data;
            setStudioId(r.data.studioId);
            setDraft({ title, playUrl, imageUrl: imageUrl || 'https://', category, description, ageRating, primarySkill, orientation, stage: stage ?? '', usesSdk, madeBy: madeBy ?? {} });
            setRights(rightsFrom(r.data.declaration));
            setPrevious({ status: r.data.status as 'CHANGES' | 'REJECTED', note: r.data.reviewerNote, failed: r.data.failedGates ?? [], rules: r.data.ruleCodes ?? [] });
        });
    }, [status, editId]);

    if (status === 'loading') return null;
    const next = editId ? `/studio/submit?id=${editId}` : tab === 'update' ? '/studio/submit?tab=update' : studioId ? `/studio/submit?studio=${studioId}` : '/studio/submit';
    const tabs = <Tabs active={tab} studioId={editId ? '' : studioId} />;
    if (status !== 'authenticated') {
        return (
            <>
                {tabs}
                <Start next={next} />
            </>
        );
    }
    if (blocked) {
        return (
            <>
                {tabs}
                {blocked === 'age' ? (
                    <StudioGate kind="age" next={next} />
                ) : (
                    <p className={`${card} text-[17px] text-color_text`}>{t(blocked === 'locked' ? 'studio.err.locked' : 'studio.err.missing')}</p>
                )}
            </>
        );
    }
    if (!editId && (tab === 'update' || !studioId)) {
        if (!studios) return tabs;
        return (
            <>
                {tabs}
                {tab === 'update' ? <UpdateList studios={studios} /> : <PickStudio studios={studios} />}
            </>
        );
    }

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const allGates = GATES.every((g) => gates[g]);
    const ready = allGates && rights.noConflict && rights.acceptTerms && !(rights.basis === 'OPEN_SOURCE' && isRestrictiveLicence(rights.licence));
    const descLen = draft.description.trim().length;
    // Doc 70 · the jam tick only while the jam takes games and this studio has no game in it yet.
    const jamOpen = !editId && jam !== null && jamState !== null && jamState.refusal === null && !jamState.entry;

    async function send(e: React.FormEvent) {
        e.preventDefault();
        if (!allGates) return setMessage(t('studio.err.gates'));
        // P0: a game on Game9K's own domain would share its cookies; the server refuses it too.
        if (isGame9kUrl(draft.playUrl, [window.location.hostname])) return setMessage(c.errOwnDomain);
        setBusy(true);
        setMessage(null);
        const body = { ...draft, gates: { legal: true, safety: true, fair: true, tech: true }, declaration: toDeclaration({ ...rights, ai: aiUseOf(draft.madeBy) }) };
        const r = editId
            ? await api<{ error?: string }>(`/api/studio/submissions/${encodeURIComponent(editId)}`, { method: 'PUT', body: JSON.stringify({ ...body, changeNote }) })
            : await api<{ error?: string }>('/api/studio/submissions', { method: 'POST', body: JSON.stringify({ ...body, studioId, ...(jamOpen && enterJam ? { jam: jam.slug } : {}) }) });
        setBusy(false);
        if (r.ok) router.push(editId ? '/studio?sent=again' : '/studio?sent=new');
        else setMessage(jamError(r.data.error) ?? errorText(r.data.error));
    }

    const label = ui.label;
    return (
        <>
            {tabs}
            {previous && (
                <div className={`${card} mb-5`}>
                    <StatusPill status={previous.status} />
                    {previous.note && <Note label={t('studio.note')}>{previous.note}</Note>}
                    {previous.failed.length > 0 && (
                        <p className="mt-3 text-[15px] text-color_text">
                            <span className="font-semibold">{t('studio.failedGates')}: </span>
                            {previous.failed.map((x) => t(`studio.gate.${x}` as TranslationKey)).join(', ')}
                        </p>
                    )}
                    <RuleChips codes={previous.rules} label={c.rulesCited} />
                    {previous.status === 'REJECTED' && <p className="mt-3 text-[15px] text-color_text_sec">{t('studio.lastChance')}</p>}
                    {editId && <SubmissionThread endpoint={`/api/studio/submissions/${editId}/messages`} side="STUDIO" />}
                </div>
            )}
            <form onSubmit={send} className={`${card} min-w-0 space-y-5 shadow-lg`}>
                <label className={label}>
                    {t('studio.f.title')}
                    <input className={`${input} mt-1.5`} value={draft.title} onChange={(e) => set('title', e.target.value)} minLength={2} maxLength={80} required />
                </label>
                <label className={label}>
                    {t('studio.f.url')}
                    <input type="url" inputMode="url" className={`${input} mt-1.5`} value={draft.playUrl} onChange={(e) => set('playUrl', e.target.value)} pattern="https://.+" maxLength={500} required />
                    <span className="mt-1 block text-[13px] font-normal text-color_text_sec">{t('studio.f.urlHint')}</span>
                </label>
                <GameScan
                    url={draft.playUrl}
                    title={draft.title}
                    onReport={(r) => {
                        setScan({ url: draft.playUrl, report: r });
                        if (r.rounds === 'g9k') set('usesSdk', true);
                    }}
                />
                <div className="-mt-2">
                    <button
                        type="button"
                        className={`${ui.secondary} w-full sm:w-auto`}
                        onClick={() => {
                            const url = draft.playUrl.trim();
                            setPreviewHint(!isHttpsUrl(url) || !url.slice(8).includes('.'));
                            if (isHttpsUrl(url) && url.slice(8).includes('.')) setPreview(url);
                        }}
                    >
                        <Icon name="gamepad" className="h-4 w-4" />
                        {c.pvOpen}
                    </button>
                    <span className="mt-1 block text-[13px] text-color_text_sec">{previewHint ? c.pvNeedUrl : c.pvHint}</span>
                </div>
                {preview && <GamePreview url={preview} title={draft.title} scan={scan?.url === preview ? scan.report : null} onClose={closePreview} />}
                <label className={label}>
                    {t('studio.f.image')}
                    <input type="url" inputMode="url" className={`${input} mt-1.5`} value={draft.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} pattern="https://.+" maxLength={500} required />
                    <span className="mt-1 block text-[13px] font-normal text-color_text_sec">{t('studio.f.imageHint')}</span>
                </label>
                <label className={label}>
                    {s.stageLabel}
                    <select className={`${input} mt-1.5`} value={draft.stage} onChange={(e) => set('stage', e.target.value as Draft['stage'])} required>
                        <option value="" disabled>
                            {s.stagePick}
                        </option>
                        {STAGES.map((st) => (
                            <option key={st} value={st}>
                                {s.stage[st]}
                            </option>
                        ))}
                    </select>
                    <span className="mt-1 block text-[13px] font-normal text-color_text_sec">{s.stageHint}</span>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className={label}>
                        {t('studio.f.category')}
                        <select className={`${input} mt-1.5`} value={draft.category} onChange={(e) => set('category', e.target.value)}>
                            {STUDIO_CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                    {t(`play.category.${c}` as TranslationKey)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={label}>
                        {t('studio.f.age')}
                        <select className={`${input} mt-1.5`} value={draft.ageRating} onChange={(e) => set('ageRating', e.target.value as Draft['ageRating'])}>
                            {AGE_RATINGS.map((a) => (
                                <option key={a} value={a}>
                                    {a === 'ALL' ? t('cur.ageAll') : a}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={label}>
                        {t('studio.f.skill')}
                        <select
                            className={`${input} mt-1.5`}
                            value={draft.primarySkill ?? ''}
                            onChange={(e) => set('primarySkill', (e.target.value || null) as Draft['primarySkill'])}
                        >
                            <option value="">{t('cur.noSkill')}</option>
                            {SKILLS.map((s) => (
                                <option key={s} value={s}>
                                    {t(`skill.${s}` as TranslationKey)}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className={label}>
                        {t('studio.f.orientation')}
                        <select className={`${input} mt-1.5`} value={draft.orientation} onChange={(e) => set('orientation', e.target.value as Draft['orientation'])}>
                            {ORIENTATIONS.map((o) => (
                                <option key={o} value={o}>
                                    {t(`studio.orient.${o}` as TranslationKey)}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <label className={label}>
                    {t('studio.f.desc')}
                    <textarea
                        className={`${input} mt-1.5 min-h-28`}
                        value={draft.description}
                        onChange={(e) => set('description', e.target.value)}
                        minLength={20}
                        maxLength={500}
                        required
                    />
                    <span className="mt-1 block text-right text-[13px] font-normal tabular-nums text-color_text_sec">{descLen}/500</span>
                </label>
                <label className="flex min-h-11 items-center gap-3 text-[15px] text-color_text">
                    <input type="checkbox" checked={draft.usesSdk} onChange={(e) => set('usesSdk', e.target.checked)} className="h-5 w-5" />
                    {t('studio.f.sdk')}
                </label>
                <p className="-mt-3 text-[13px] text-color_text_sec">
                    {t('studio.f.sdkHelp')}{' '}
                    <Link href="/playground/test-game#report-rounds" target="_blank" className="underline">g9k.js</Link>
                </p>

                {jamOpen && (
                    <div className="rounded-xl border border-red-300 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/40 sm:p-5">
                        <label className="flex min-h-11 items-start gap-3 text-[15px] font-semibold text-color_text">
                            <input type="checkbox" checked={enterJam} onChange={(e) => setEnterJam(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" />
                            <span>
                                <span aria-hidden="true">{jam.emoji} </span>
                                {t('jam.submit.label', { jam: t(jam.copy.name) })}
                            </span>
                        </label>
                        <p className="mt-1 ps-8 text-[13px] text-color_text_sec">
                            {t('jam.submit.hint', { theme: t(jam.copy.theme), deadline: jamMoment(jam.closesAt, locale, true), max: jamState.max, left: Math.max(0, jamState.max - jamState.active) })}{' '}
                            <Link href={`/jams/${jam.slug}`} target="_blank" className="underline">
                                {t('jam.submit.rules')}
                            </Link>
                        </p>
                    </div>
                )}
                {!editId && jamAsked && jamState && !jamOpen && (
                    <p className="rounded-xl border border-border_detail bg-color_main p-4 text-[15px] text-color_text">
                        {jamState.entry ? t('jam.submit.entered', { jam: t(jam.copy.name) }) : jamError(`jam_${jamState.refusal}`)}
                    </p>
                )}

                <fieldset className="space-y-3 rounded-xl border border-border_detail bg-color_main p-4 sm:p-5 [&>legend+*]:clear-both">
                    <legend className="float-left mb-1 w-full text-lg font-semibold text-color_text">{t('studio.gatesTitle')}</legend>
                    {GATES.map((g) => (
                        <label key={g} className="flex min-h-11 items-start gap-3 py-1 text-[15px] leading-relaxed text-color_text">
                            <input
                                type="checkbox"
                                checked={gates[g]}
                                onChange={(e) => setGates((s) => ({ ...s, [g]: e.target.checked }))}
                                className="mt-1 h-5 w-5 shrink-0"
                            />
                            <span>
                                <span className="font-semibold">{t(`studio.gate.${g}` as TranslationKey)}: </span>
                                {t(`studio.gate.${g}Text` as TranslationKey)}
                            </span>
                        </label>
                    ))}
                    <p className="text-[13px] text-color_text_sec">{t('studio.gatesNote')}</p>
                </fieldset>

                <fieldset className="space-y-3 rounded-xl border border-border_detail bg-color_main p-4 sm:p-5 [&>legend+*]:clear-both">
                    <legend className="float-left mb-1 w-full text-lg font-semibold text-color_text">{m.formTitle}</legend>
                    <p className="text-[13px] text-color_text_sec">{m.formLead}</p>
                    <MadeByFields value={draft.madeBy} onChange={(v) => set('madeBy', v)} field={input} required />
                </fieldset>

                <RightsFields value={{ ...rights, ai: aiUseOf(draft.madeBy) }} onChange={setRights} />

                {editId && (
                    <label className={label}>
                        {c.changeNote}
                        <textarea className={`${input} mt-1.5 min-h-20`} value={changeNote} onChange={(e) => setChangeNote(e.target.value)} maxLength={2000} />
                    </label>
                )}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border_detail pt-5">
                    <button type="submit" className={`${primary} w-full sm:w-auto`} disabled={busy || !ready}>
                        <Icon name="send" className="h-4 w-4" />
                        {t(editId ? 'studio.sendAgain' : 'studio.send')}
                    </button>
                    <Link href="/studio/rules" target="_blank" className={ui.link}>
                        {c.readRules}
                    </Link>
                </div>
                {/* A greyed-out button says why: the four commitments, or the rights section. */}
                {!ready && !busy && (
                    <p className="text-[15px] text-color_text_sec">{t(allGates ? 'studio.err.rights' : 'studio.err.gates')}</p>
                )}
                {message && (
                    <p role="alert" className={ui.error}>
                        {message}
                    </p>
                )}
            </form>
        </>
    );
}
