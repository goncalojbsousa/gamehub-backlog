'use client';

/**
 * G1 · `/studio/games/[slug]/builds`: send a new build of a live game, follow
 * it through review and trial, play it in the Game9K frame, and see every
 * build the game had. The live build stays on the shelf the whole time.
 */

import Link from '@/src/components/locale-link';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { GATES, ORIENTATIONS, type Gate } from '@/src/lib/studio/rules';
import { CHANGE_NOTE_MIN, VERSION_RE, isOpenBuild, type BuildView, type GameBuildsView } from '@/src/lib/studio/builds';
import { isGame9kUrl } from '@/src/lib/studio/fields';
import { Hero, Icon, Note, Pill, Steps, Wrap, ui } from '@/src/components/studio-ui';
import { BUILD_TONE } from '@/src/components/studio-builds/tone';
import { GameScan } from '@/src/components/studio/game-scan';
import { RuleChips } from '@/src/components/studio/rule-chips';
import { ConfirmDialog } from '@/src/components/confirm-dialog';
import { fill, useBuildsCopy } from '@/src/components/studio-builds/copy';
import { MadeByFields } from '@/src/components/made-by/made-by-fields';
import { useMadeByCopy } from '@/src/components/made-by/use-copy';
import { aiUseOf, isComplete, type MadeByParts } from '@/src/lib/made-by/rules';
import { StudioGate, api } from '../../../studio-shared';

// Only for the build in trial, once someone presses "play".
const BuildFrame = dynamic(() => import('@/src/components/studio-builds/build-frame').then((m) => m.BuildFrame), { ssr: false });


const NO_GATES: Record<Gate, boolean> = { legal: false, safety: false, fair: false, tech: false };

export function BuildsView({ slug }: { slug: string }) {
    const { t, locale } = useLanguage();
    const c = useBuildsCopy();
    const { status } = useSession();
    const [data, setData] = useState<GameBuildsView | null>(null);
    const [state, setState] = useState<'loading' | 'ok' | 'age' | 'missing' | 'error'>('loading');
    const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
    const [busy, setBusy] = useState(false);
    const [cancelling, setCancelling] = useState<BuildView | null>(null);
    const here = `/studio/games/${slug}/builds`;

    const load = useCallback(async () => {
        const r = await api<GameBuildsView & { error?: string }>(`/api/studio/games/${encodeURIComponent(slug)}/builds`);
        if (r.ok) {
            setData(r.data);
            setState('ok');
        } else setState(r.status === 403 && r.data.error === 'age' ? 'age' : r.status === 404 ? 'missing' : 'error');
    }, [slug]);

    useEffect(() => {
        if (status === 'authenticated') void load();
    }, [status, load]);

    const errText = (code: unknown) => {
        const key = code === 'Invalid input' ? 'input' : code === 'Unauthorized' ? 'session' : String(code);
        return (c.err as Record<string, string>)[key] ?? c.err.generic;
    };

    async function act(b: BuildView, action: 'ok' | 'cancel') {
        setBusy(true);
        setMessage(null);
        const r = await api<{ error?: string }>(`/api/studio/games/${encodeURIComponent(slug)}/builds/${b.number}`, { method: 'PATCH', body: JSON.stringify({ action }) });
        setBusy(false);
        setCancelling(null);
        if (!r.ok) setMessage({ text: errText(r.data.error), ok: false });
        void load();
    }

    const back = { href: '/studio', label: c.back };
    if (status === 'loading') return null;
    if (status !== 'authenticated' || state === 'age') {
        return (
            <>
                <Hero back={back} title={c.title} lead={c.lead} size="md" overlap />
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    <StudioGate kind={state === 'age' ? 'age' : 'signin'} next={here} />
                </Wrap>
            </>
        );
    }
    if (state !== 'ok' || !data) {
        return (
            <>
                <Hero back={back} title={c.title} lead={c.lead} size="md" overlap />
                <Wrap className="-mt-14 pb-16 sm:-mt-16">
                    {state === 'loading' ? (
                        <div aria-hidden="true" className={`${ui.card} h-64 animate-pulse motion-reduce:animate-none`} />
                    ) : (
                        <div role="alert" className={`${ui.card} mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3`}>
                            <p className="text-[17px] text-color_text">{state === 'missing' ? c.notFound : c.loadError}</p>
                            {state === 'error' && (
                                <button type="button" className={ui.secondary} onClick={() => void load()}>
                                    {c.retry}
                                </button>
                            )}
                        </div>
                    )}
                </Wrap>
            </>
        );
    }

    const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
    const live = data.builds.find((b) => b.status === 'LIVE') ?? null;
    const open = data.builds.find((b) => isOpenBuild(b.status)) ?? null;
    const stage = !open ? -1 : open.status === 'TESTING' ? 2 : 1;
    const closed = data.closed === 'suspended' ? c.closedSuspended : data.closed === 'withdrawn' ? c.closedWithdrawn : data.closed === 'open' ? c.closedOpen : null;

    return (
        <>
            <Hero back={back} title={`${c.title}: ${data.title}`} lead={c.lead} size="md" overlap />
            <Wrap className="-mt-14 pb-16 sm:-mt-16">
                <section className={`${ui.card} shadow-lg`} aria-label={c.title}>
                    <Steps
                        steps={c.steps.map(([title, text], i) => ({ title, text, state: stage < 0 ? 'todo' : i < stage ? 'done' : i === stage ? 'current' : 'todo' }))}
                    />
                </section>

                <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
                    <div className="grid min-w-0 gap-6">
                        {live && (
                            <section className={ui.card} aria-labelledby="live-build">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    <h2 id="live-build" className={`${ui.h3} mr-auto`}>
                                        {c.liveNow}: #{live.number} · {live.version}
                                    </h2>
                                    {data.live && (
                                        <Link href={`/play/${data.slug}`} className={ui.secondary}>
                                            <Icon name="play" className="h-4 w-4" />
                                            {t('studio.openGame')}
                                        </Link>
                                    )}
                                </div>
                                <p className="mt-1 text-[15px] text-color_text_sec">{live.liveAt && fill(c.liveOn, { date: date(live.liveAt) })}</p>
                                {!data.live && <p className="mt-3 text-[15px] text-color_text">{c.offShelf}</p>}
                            </section>
                        )}
                        {open && <OpenBuild build={open} busy={busy} onOk={() => void act(open, 'ok')} onCancel={() => setCancelling(open)} />}
                        {message && (
                            <p role={message.ok ? 'status' : 'alert'} className={message.ok ? `${ui.card} text-[17px] text-color_text` : ui.error}>
                                {message.text}
                            </p>
                        )}
                        <section aria-labelledby="build-history">
                            <h2 id="build-history" className={ui.h3}>
                                {c.historyTitle}
                            </h2>
                            <ul className="mt-3 divide-y divide-border_detail overflow-hidden rounded-xl border border-border_detail">
                                {data.builds.map((b) => (
                                    <li key={b.id} className="bg-color_main px-4 py-4 sm:px-5">
                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                            <span className="mr-auto min-w-0 break-words text-[17px] font-semibold text-color_text">
                                                #{b.number} · {b.version}
                                            </span>
                                            <Pill tone={BUILD_TONE[b.status]}>{c.status[b.status]}</Pill>
                                        </div>
                                        <p className="mt-1 text-[13px] text-color_text_sec">
                                            {fill(c.sentOn, { date: date(b.createdAt) })}
                                            {b.liveAt && <> · {fill(c.liveOn, { date: date(b.liveAt) })}</>}
                                            {b.endedAt && (b.status === 'RETIRED' || b.status === 'ROLLED_BACK') && <> · {fill(c.endedOn, { date: date(b.endedAt) })}</>}
                                        </p>
                                        <p className="mt-2 whitespace-pre-line break-words text-[15px] text-color_text">{b.changeNote ?? c.firstBuild}</p>
                                        <BuildVerdict build={b} />
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    <aside className="grid gap-6 lg:sticky lg:top-28">
                        {data.canSend ? (
                            <SendBuild slug={data.slug} title={data.title} live={live} onSent={(n) => {
                                setMessage({ text: fill(c.sent, { n }), ok: true });
                                void load();
                            }} />
                        ) : (
                            closed && <p className={`${ui.card} text-[15px] text-color_text`}>{closed}</p>
                        )}
                    </aside>
                </div>
            </Wrap>
            <ConfirmDialog
                open={cancelling !== null}
                title={fill(c.cancelTitle, { n: cancelling?.number ?? '' })}
                message={c.cancelText}
                confirmLabel={c.cancel}
                cancelLabel={c.keep}
                destructive
                isBusy={busy}
                onConfirm={() => cancelling && void act(cancelling, 'cancel')}
                onCancel={() => setCancelling(null)}
            />
        </>
    );
}

/** The build under review or in trial: where it is, and in trial, the frame and the studio's "it works". */
function OpenBuild({ build, busy, onOk, onCancel }: { build: BuildView; busy: boolean; onOk: () => void; onCancel: () => void }) {
    const c = useBuildsCopy();
    const [playing, setPlaying] = useState(false);
    const testing = build.status === 'TESTING';
    return (
        <section className={`${ui.card} border-sui-accent/60`} aria-labelledby="open-build">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 id="open-build" className={`${ui.h3} mr-auto`}>
                    #{build.number} · {build.version}
                </h2>
                <Pill tone={BUILD_TONE[build.status]}>{c.status[build.status]}</Pill>
            </div>
            {testing && <p className="mt-2 text-[15px] leading-relaxed text-color_text">{c.testingLead}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                {testing && (
                    <button type="button" className={ui.secondary} aria-expanded={playing} onClick={() => setPlaying((p) => !p)}>
                        <Icon name="gamepad" className="h-4 w-4" />
                        {playing ? c.closePlay : c.play}
                    </button>
                )}
                {testing && !build.studioOk && (
                    <button type="button" className={ui.primary} disabled={busy} onClick={onOk}>
                        <Icon name="check" className="h-4 w-4" />
                        {c.studioOk}
                    </button>
                )}
                <button type="button" className={`${ui.quiet} px-2`} disabled={busy} onClick={onCancel}>
                    {c.cancel}
                </button>
            </div>
            {testing && build.studioOk && (
                <p role="status" className="mt-3 flex items-center gap-2 text-[15px] text-color_text">
                    <Icon name="check" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    {c.studioOkDone}
                </p>
            )}
            {playing && (
                <div className="mt-4">
                    <BuildFrame url={build.playUrl} title={fill(c.frameTitle, { n: build.number })} orientation={build.orientation} />
                </div>
            )}
        </section>
    );
}

/** Why a build did not go live, or was taken off. The reviewer stays "Game9K". */
function BuildVerdict({ build }: { build: BuildView }) {
    const { t } = useLanguage();
    const c = useBuildsCopy();
    if (build.status !== 'CHANGES' && build.status !== 'REJECTED' && build.status !== 'ROLLED_BACK') return null;
    return (
        <div className="mt-2">
            <p className="text-[15px] text-color_text_sec">{build.status === 'ROLLED_BACK' ? c.rolledBack : c.sentBack}</p>
            {build.failedGates.length > 0 && (
                <p className="mt-2 text-[15px] text-color_text">
                    <span className="font-semibold">{c.failedGates}: </span>
                    {build.failedGates.map((x) => t(`studio.gate.${x}` as TranslationKey)).join(', ')}
                </p>
            )}
            <RuleChips codes={build.ruleCodes} label={c.rulesCited} />
            {build.reviewerNote && <Note label={c.reason}>{build.reviewerNote}</Note>}
        </div>
    );
}

/** The form for a new build. Title, category and age rating stay those of the game. */
function SendBuild({ slug, title, live, onSent }: { slug: string; title: string; live: BuildView | null; onSent: (n: number) => void }) {
    const { t } = useLanguage();
    const c = useBuildsCopy();
    const [draft, setDraft] = useState({
        version: '',
        playUrl: 'https://',
        imageUrl: live?.imageUrl ?? 'https://',
        orientation: (live?.orientation ?? 'BOTH') as (typeof ORIENTATIONS)[number],
        usesSdk: false,
        changeNote: '',
    });
    // Doc 115: the live build's answers to start from; the studio changes what this build changed.
    const m = useMadeByCopy();
    const [madeBy, setMadeBy] = useState<MadeByParts>(live?.madeBy ?? {});
    const [aiNote, setAiNote] = useState('');
    const usesAi = aiUseOf(madeBy) !== 'NONE';
    const [gates, setGates] = useState(NO_GATES);
    const [sameRights, setSameRights] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const set = <K extends keyof typeof draft>(k: K, v: (typeof draft)[K]) => setDraft((d) => ({ ...d, [k]: v }));

    const ticked = GATES.every((g) => gates[g]) && sameRights;
    const versionOk = VERSION_RE.test(draft.version.trim());
    const noteOk = draft.changeNote.trim().length >= CHANGE_NOTE_MIN;
    const madeByOk = isComplete(madeBy) && (!usesAi || aiNote.trim().length >= 2);
    const ready = ticked && madeByOk && versionOk && noteOk && /^https:\/\/.+/.test(draft.playUrl) && !isGame9kUrl(draft.playUrl);

    async function send(e: React.FormEvent) {
        e.preventDefault();
        if (!ready) return;
        setBusy(true);
        setError(null);
        const r = await api<{ number?: number; error?: string }>(`/api/studio/games/${encodeURIComponent(slug)}/builds`, {
            method: 'POST',
            body: JSON.stringify({ ...draft, version: draft.version.trim(), gates: { legal: true, safety: true, fair: true, tech: true }, sameRights: true, madeBy, aiNote: usesAi ? aiNote : '' }),
        });
        setBusy(false);
        if (!r.ok || !r.data.number) {
            const code = r.data.error === 'Invalid input' ? 'input' : r.data.error === 'Unauthorized' ? 'session' : String(r.data.error);
            return setError((c.err as Record<string, string>)[code] ?? c.err.generic);
        }
        setGates(NO_GATES);
        setSameRights(false);
        onSent(r.data.number);
    }

    return (
        <form id="new-build" onSubmit={send} className={`${ui.card} min-w-0 scroll-mt-28 space-y-4 shadow-lg`} aria-labelledby="new-build-title">
            <h2 id="new-build-title" className={ui.h3}>
                {c.newTitle}
            </h2>
            <label className={ui.label}>
                {c.version}
                <input
                    className={`${ui.input} mt-1.5 font-mono`}
                    value={draft.version}
                    onChange={(e) => set('version', e.target.value)}
                    maxLength={20}
                    pattern="[0-9A-Za-z][0-9A-Za-z._+\-]{0,19}"
                    autoComplete="off"
                    required
                />
                <span className={ui.hint}>{c.versionHint}</span>
            </label>
            <label className={ui.label}>
                {c.playUrl}
                <input type="url" inputMode="url" className={`${ui.input} mt-1.5`} value={draft.playUrl} onChange={(e) => set('playUrl', e.target.value)} pattern="https://.+" maxLength={500} required />
                <span className={ui.hint}>{c.playUrlHint}</span>
            </label>
            <GameScan url={draft.playUrl} title={title} onReport={(r) => r.rounds === 'g9k' && set('usesSdk', true)} />
            <label className={ui.label}>
                {c.imageUrl}
                <input type="url" inputMode="url" className={`${ui.input} mt-1.5`} value={draft.imageUrl} onChange={(e) => set('imageUrl', e.target.value)} pattern="https://.+" maxLength={500} required />
            </label>
            <label className={ui.label}>
                {c.orientation}
                <select className={`${ui.input} mt-1.5`} value={draft.orientation} onChange={(e) => set('orientation', e.target.value as (typeof ORIENTATIONS)[number])}>
                    {ORIENTATIONS.map((o, i) => (
                        <option key={o} value={o}>
                            {c.orient[i]}
                        </option>
                    ))}
                </select>
            </label>
            <label className="flex min-h-11 items-center gap-3 text-[15px] text-color_text">
                <input type="checkbox" checked={draft.usesSdk} onChange={(e) => set('usesSdk', e.target.checked)} className="h-5 w-5 shrink-0" />
                {c.usesSdk}
            </label>
            <label className={ui.label}>
                {c.changeNote}
                <textarea className={`${ui.input} mt-1.5 min-h-28`} value={draft.changeNote} onChange={(e) => set('changeNote', e.target.value)} minLength={CHANGE_NOTE_MIN} maxLength={2000} required />
                <span className={ui.hint}>{c.changeHint}</span>
            </label>
            <fieldset className="space-y-3 rounded-xl border border-border_detail bg-color_main p-4 [&>legend+*]:clear-both">
                <legend className="float-left mb-1 w-full text-[15px] font-semibold text-color_text">{m.formTitle}</legend>
                <p className="text-[13px] text-color_text_sec">{m.formLead}</p>
                <MadeByFields value={madeBy} onChange={setMadeBy} field={ui.input} required className="grid gap-3" />
                {usesAi && (
                    <label className={ui.label}>
                        {m.aiNote}
                        <textarea className={`${ui.input} mt-1.5 min-h-16`} value={aiNote} onChange={(e) => setAiNote(e.target.value)} minLength={2} maxLength={500} required />
                    </label>
                )}
            </fieldset>
            <fieldset className="space-y-2 rounded-xl border border-border_detail bg-color_main p-4 [&>legend+*]:clear-both">
                <legend className="float-left mb-1 w-full text-[15px] font-semibold text-color_text">{c.gatesTitle}</legend>
                {GATES.map((g) => (
                    <label key={g} className="flex min-h-11 items-start gap-3 py-1 text-[15px] leading-relaxed text-color_text">
                        <input type="checkbox" checked={gates[g]} onChange={(e) => setGates((s) => ({ ...s, [g]: e.target.checked }))} className="mt-1 h-5 w-5 shrink-0" />
                        <span>
                            <span className="font-semibold">{t(`studio.gate.${g}` as TranslationKey)}: </span>
                            {t(`studio.gate.${g}Text` as TranslationKey)}
                        </span>
                    </label>
                ))}
                <label className="flex min-h-11 items-start gap-3 border-t border-border_detail pt-3 text-[15px] leading-relaxed text-color_text">
                    <input type="checkbox" checked={sameRights} onChange={(e) => setSameRights(e.target.checked)} className="mt-1 h-5 w-5 shrink-0" />
                    <span>{c.sameRights}</span>
                </label>
            </fieldset>
            <button type="submit" className={`${ui.primary} w-full`} disabled={busy || !ready}>
                <Icon name="send" className="h-4 w-4" />
                {busy ? c.sending : c.send}
            </button>
            {!ticked && !busy && <p className="text-[15px] text-color_text_sec">{c.sendBlocked}</p>}
            {error && (
                <p role="alert" className={ui.error}>
                    {error}
                </p>
            )}
        </form>
    );
}
