'use client';

/**
 * E1 · `/studio/submit`: send a game for QA (`?studio=<id>`), or send one
 * again after "changes" or a rejection (`?id=<submission>`). All four
 * self-declared gates must be ticked; the Game9K team checks them in QA.
 */

import Link from '@/src/components/locale-link';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { AGE_RATINGS } from '@/src/lib/admin/curation';
import { SKILLS } from '@/src/lib/player/skillMeta';
import { GATES, ORIENTATIONS, STUDIO_CATEGORIES, type Gate } from '@/src/lib/studio/rules';
import { StatusPill, StudioGate, api, card, input, primary, useStudioError } from '../studio-shared';
import { Checklist, Hero, Icon, Note, Wrap, ui } from '@/src/components/studio-ui';
import type { StudioView } from '@/src/lib/studio/server';
import { isRestrictiveLicence, type Declaration } from '@/src/lib/studio/declaration';
import { GameScan } from '@/src/components/studio/game-scan';
import { TESTED_KEY } from '@/src/lib/playground/inspector';
import { RightsFields, rightsFrom, toDeclaration } from './rights-fields';
import { useStudioCopy } from '../copy';
import { isGame9kUrl } from '@/src/lib/studio/fields';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { SubmissionThread } from '@/src/components/studio/submission-thread';
import dynamic from 'next/dynamic';
import type { ScanReport } from '@/src/lib/studio/scan';
import { isHttpsUrl } from '@/src/lib/studio/fields';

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
    usesSdk: boolean;
}

const EMPTY: Draft = { title: '', playUrl: 'https://', imageUrl: 'https://', category: STUDIO_CATEGORIES[0], description: '', ageRating: 'ALL', primarySkill: null, orientation: 'BOTH', usesSdk: false };
const NO_GATES: Record<Gate, boolean> = { legal: false, safety: false, fair: false, tech: false };

export function SubmitView() {
    return (
        <Suspense fallback={null}>
            <Submit />
        </Suspense>
    );
}

function Submit() {
    const { t } = useLanguage();
    const { status } = useSession();
    const router = useRouter();
    const search = useSearchParams();
    const errorText = useStudioError();
    const c = useStudioCopy();
    const editId = search.get('id');
    const [studioId, setStudioId] = useState(search.get('studio') ?? '');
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

    useEffect(() => {
        if (status !== 'authenticated') return;
        if (!editId) {
            if (!studioId) return setBlocked('missing');
            // Who signed last time, so a studio does not type it for every game.
            void api<{ studios?: StudioView[]; error?: string }>('/api/studio').then((r) => {
                if (r.status === 403 && r.data.error === 'age') return setBlocked('age');
                const studio = r.data.studios?.find((s) => s.id === studioId);
                if (r.ok && !studio) return setBlocked('missing');
                if (studio?.signer) setRights(rightsFrom(studio.signer));
            });
            return;
        }
        void api<Draft & { studioId: string; status: string; reviewerNote: string | null; failedGates: Gate[]; ruleCodes?: string[]; canResubmit: boolean; declaration: Partial<Declaration> | null; error?: string }>(
            `/api/studio/submissions/${encodeURIComponent(editId)}`,
        ).then((r) => {
            if (r.status === 403 && r.data.error === 'age') return setBlocked('age');
            if (!r.ok) return setBlocked('missing');
            if (!r.data.canResubmit) return setBlocked('locked');
            const { title, playUrl, imageUrl, category, description, ageRating, primarySkill, orientation, usesSdk } = r.data;
            setStudioId(r.data.studioId);
            setDraft({ title, playUrl, imageUrl: imageUrl || 'https://', category, description, ageRating, primarySkill, orientation, usesSdk });
            setRights(rightsFrom(r.data.declaration));
            setPrevious({ status: r.data.status as 'CHANGES' | 'REJECTED', note: r.data.reviewerNote, failed: r.data.failedGates ?? [], rules: r.data.ruleCodes ?? [] });
        });
    }, [status, editId, studioId]);

    if (status === 'loading') return null;
    const next = editId ? `/studio/submit?id=${editId}` : `/studio/submit?studio=${studioId}`;
    const header = <Hero back={{ href: '/studio', label: t('studio.title') }} title={t(editId ? 'studio.resubmitTitle' : 'studio.submitTitle')} size="md" overlap />;
    if (status !== 'authenticated' || blocked === 'age') {
        return (
            <>
                {header}
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    <StudioGate kind={blocked === 'age' ? 'age' : 'signin'} next={next} />
                </Wrap>
            </>
        );
    }
    if (blocked) {
        return (
            <>
                {header}
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    <p className={`${card} mx-auto max-w-xl text-[17px] text-color_text`}>{t(blocked === 'locked' ? 'studio.err.locked' : 'studio.err.missing')}</p>
                </Wrap>
            </>
        );
    }

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const allGates = GATES.every((g) => gates[g]);
    const ready = allGates && rights.noConflict && rights.acceptTerms && !(rights.basis === 'OPEN_SOURCE' && isRestrictiveLicence(rights.licence));
    const descLen = draft.description.trim().length;

    async function send(e: React.FormEvent) {
        e.preventDefault();
        if (!allGates) return setMessage(t('studio.err.gates'));
        // P0: a game on Game9K's own domain would share its cookies; the server refuses it too.
        if (isGame9kUrl(draft.playUrl, [window.location.hostname])) return setMessage(c.errOwnDomain);
        setBusy(true);
        setMessage(null);
        const body = { ...draft, gates: { legal: true, safety: true, fair: true, tech: true }, declaration: toDeclaration(rights) };
        const r = editId
            ? await api<{ error?: string }>(`/api/studio/submissions/${encodeURIComponent(editId)}`, { method: 'PUT', body: JSON.stringify({ ...body, changeNote }) })
            : await api<{ error?: string }>('/api/studio/submissions', { method: 'POST', body: JSON.stringify({ ...body, studioId }) });
        setBusy(false);
        if (r.ok) router.push(editId ? '/studio?sent=again' : '/studio?sent=new');
        else setMessage(errorText(r.data.error));
    }

    const label = ui.label;
    return (
        <>
            {header}
            <Wrap className="-mt-14 pb-14 sm:-mt-16 sm:pb-16">
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <aside className="grid gap-6 lg:sticky lg:top-28 lg:order-2">
                        {previous && (
                            <div className={`${card} shadow-lg lg:shadow-none`}>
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
                        <div className={`${card} hidden lg:block`}>
                            <h2 className={`${ui.h3} mb-4`}>{c.needTitle}</h2>
                            <Checklist items={c.need} />
                            <Link href="/studio/rules" target="_blank" className={`${ui.link} mt-3`}>
                                <Icon name="book" className="h-4 w-4" />
                                {c.readRules}
                            </Link>
                        </div>
                    </aside>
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

                <RightsFields value={rights} onChange={setRights} />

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
                </div>
            </Wrap>
        </>
    );
}
