'use client';

/**
 * G2 · The studio inbox on /studio (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md):
 * QA verdicts, new messages, expert forms and devlog decisions, newest first,
 * each a link to the place it is about. Below, how to be told: push on this
 * device (opt-in, "có cập nhật" only) and the studio's email (off until the
 * owner ticks the consent sentence). Loaded after the studio list.
 */

import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useId, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { TranslationKey } from '@/src/constants/translations';
import { authHeaders } from '@/src/lib/player/sync';
import { devicePurposes, pushSupported, turnPushOff, turnPushOn } from '@/src/lib/push/client';
import { noticeKey, type StudioNoticeView, type StudioNotifyView } from '@/src/lib/studio/notify-rules';
import { Icon, ui } from '@/src/components/studio-ui';
import { api } from './studio-shared';

interface Inbox {
    notices: StudioNoticeView[];
    unread: number;
    settings: StudioNotifyView[];
    pushReady: boolean;
}

export function StudioNotices() {
    const { t, locale } = useLanguage();
    const [inbox, setInbox] = useState<Inbox | null>(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback(async () => {
        const r = await api<Inbox>('/api/studio/notices');
        if (r.ok) {
            setInbox(r.data);
            setFailed(false);
        } else setFailed(true);
    }, []);
    useEffect(() => {
        void load();
    }, [load]);

    /** Marks read on the page at once; the server follows. */
    const read = useCallback((ids?: string[]) => {
        setInbox((box) => {
            if (!box) return box;
            const notices = box.notices.map((n) => (!ids || ids.includes(n.id) ? { ...n, read: true } : n));
            const cleared = box.notices.filter((n) => !n.read && (!ids || ids.includes(n.id))).length;
            return { ...box, notices, unread: ids ? Math.max(0, box.unread - cleared) : 0 };
        });
        void api('/api/studio/notices', { method: 'PATCH', body: JSON.stringify(ids ? { ids } : {}) });
    }, []);

    if (failed) {
        return (
            <div role="alert" className={`${ui.card} flex flex-wrap items-center justify-between gap-3`}>
                <p className={ui.error}>{t('studio.notice.error')}</p>
                <button type="button" className={ui.secondary} onClick={() => void load()}>
                    {t('error.retry')}
                </button>
            </div>
        );
    }
    if (!inbox) return <div aria-hidden="true" className={`${ui.card} h-28 animate-pulse motion-reduce:animate-none`} />;

    const many = new Set(inbox.notices.map((n) => n.studioId)).size > 1 || inbox.settings.length > 1;
    const when = (iso: string) => new Date(iso).toLocaleString(locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    return (
        <section id="notices" aria-labelledby="notices-title" className={`${ui.card} scroll-mt-28`}>
            <div className="flex flex-wrap items-start gap-3">
                <span aria-hidden="true" className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sui-accent text-sui-accent-ink">
                    <Icon name="bell" className="h-5 w-5" />
                    {inbox.unread > 0 && (
                        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[12px] font-bold tabular-nums text-white">
                            {inbox.unread > 99 ? '99+' : inbox.unread}
                        </span>
                    )}
                </span>
                <div className="mr-auto min-w-0">
                    <h2 id="notices-title" className={ui.h3}>
                        {t('studio.notice.title')}
                        {inbox.unread > 0 && <span className="sr-only"> · {t('studio.notice.unread', { n: inbox.unread })}</span>}
                    </h2>
                    <p className="mt-0.5 text-[15px] text-color_text_sec">{inbox.unread > 0 ? t('studio.notice.unread', { n: inbox.unread }) : t('studio.notice.lead')}</p>
                </div>
                {inbox.unread > 0 && (
                    <button type="button" className={ui.secondary} onClick={() => read()}>
                        <Icon name="check" className="h-4 w-4" />
                        {t('studio.notice.markAll')}
                    </button>
                )}
            </div>

            {inbox.notices.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-border_detail px-4 py-4 text-[15px] text-color_text_sec">{t('studio.notice.empty')}</p>
            ) : (
                <ul className="mt-4 max-h-[26rem] space-y-1 overflow-y-auto overscroll-contain pr-1">
                    {inbox.notices.map((n) => (
                        <li key={n.id}>
                            <Link
                                href={n.href}
                                onClick={() => !n.read && read([n.id])}
                                className={`flex min-h-11 items-start gap-3 rounded-xl px-3 py-2.5 text-[15px] hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent ${n.read ? 'text-color_text_sec' : 'bg-color_hover/60 text-color_text'}`}
                            >
                                <span aria-hidden="true" className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-sui-accent'}`} />
                                <span className="min-w-0 flex-1">
                                    <span className={`block break-words ${n.read ? '' : 'font-semibold'}`}>{t(noticeKey(n) as TranslationKey, { title: n.title || '—' })}</span>
                                    <span className="mt-0.5 block text-[13px] text-color_text_sec">
                                        {many && <>{n.studioName} · </>}
                                        <time dateTime={n.createdAt}>{when(n.createdAt)}</time>
                                    </span>
                                </span>
                                <Icon name="next" className="mt-1 h-4 w-4 shrink-0 text-color_text_sec" />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <details className="group mt-4 border-t border-border_detail pt-2">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-[15px] font-semibold text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent [&::-webkit-details-marker]:hidden">
                    <Icon name="mail" className="h-4 w-4" />
                    <span className="mr-auto">{t('studio.notice.settingsTitle')}</span>
                    <Icon name="next" className="h-4 w-4 rotate-90 transition-transform group-open:-rotate-90 motion-reduce:transition-none" />
                </summary>
                <div className="mt-2 grid gap-3">
                    <PushRow ready={inbox.pushReady} />
                    {inbox.settings.map((s) => (
                        <EmailRow key={s.studioId} setting={s} showName={many} onSaved={() => void load()} />
                    ))}
                </div>
            </details>
        </section>
    );
}

type PushState = 'hidden' | 'off' | 'on' | 'busy' | 'denied';

/** Studio updates on this device: the same browser subscription as the daily reminder, its own switch. */
function PushRow({ ready }: { ready: boolean }) {
    const { t, locale } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const [state, setState] = useState<PushState>('hidden');
    const [error, setError] = useState(false);
    const labelId = useId();
    const usable = ready && Boolean(identity) && !identity?.ephemeral;

    useEffect(() => {
        if (!usable || !identity || !pushSupported()) return setState('hidden');
        if (Notification.permission === 'denied') return setState('denied');
        let alive = true;
        devicePurposes(authHeaders(identity))
            .then((p) => alive && setState(p.studio ? 'on' : 'off'))
            .catch(() => alive && setState('off'));
        return () => {
            alive = false;
        };
    }, [usable, identity]);

    const toggle = () => {
        if (!identity || (state !== 'on' && state !== 'off')) return;
        const wasOn = state === 'on';
        setState('busy');
        setError(false);
        const headers = authHeaders(identity);
        (wasOn ? turnPushOff('studio', headers).then(() => 'off' as const) : turnPushOn('studio', headers, locale))
            .then((next) => setState(next))
            .catch(() => {
                setError(true);
                setState(wasOn ? 'on' : 'off');
            });
    };

    const on = state === 'on';
    return (
        <div className={ui.inset}>
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p id={labelId} className="text-[15px] font-semibold text-color_text">
                        {t('studio.notice.pushLabel')}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-color_text_sec">
                        {t(state === 'hidden' ? 'studio.notice.pushNone' : state === 'denied' ? 'studio.notice.pushDenied' : 'studio.notice.pushHelp')}
                    </p>
                </div>
                {state !== 'hidden' && (
                    <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-labelledby={labelId}
                        disabled={state === 'busy' || state === 'denied'}
                        onClick={toggle}
                        className="flex h-11 w-14 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-50"
                    >
                        <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 motion-reduce:transition-none ${on ? 'bg-color_accent' : 'bg-gray-300 dark:bg-zinc-600'}`}>
                            <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-200 motion-reduce:transition-none ${on ? 'translate-x-6' : 'translate-x-1'}`} />
                        </span>
                    </button>
                )}
            </div>
            {error && (
                <p role="alert" className={`mt-2 ${ui.error}`}>
                    {t('studio.notice.pushError')}
                </p>
            )}
        </div>
    );
}

/** The studio's email: the owner turns it on with the consent sentence ticked; members see the state. */
function EmailRow({ setting, showName, onSaved }: { setting: StudioNotifyView; showName: boolean; onSaved: () => void }) {
    const { t, locale } = useLanguage();
    const [agree, setAgree] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);

    async function save(on: boolean) {
        setBusy(true);
        setError(false);
        const r = await api(`/api/studio/${setting.studioId}/notify`, { method: 'PUT', body: JSON.stringify(on ? { emailOn: true, consent: true, locale } : { emailOn: false }) });
        setBusy(false);
        if (r.ok) {
            setAgree(false);
            onSaved();
        } else setError(true);
    }

    return (
        <div className={ui.inset}>
            <p className="break-words text-[15px] font-semibold text-color_text">
                {showName && <>{setting.studioName} · </>}
                {t('studio.notice.emailLabel', { email: setting.contactEmail })}
            </p>
            <p className="mt-0.5 text-[13px] text-color_text_sec">
                {t(setting.emailOn ? 'studio.notice.emailIsOn' : 'studio.notice.emailIsOff')} {!setting.owner && t('studio.notice.emailOwnerOnly')}
            </p>
            {!setting.mailReady && <p className="mt-1 text-[13px] leading-snug text-color_text_sec">{t('studio.notice.emailNotReady')}</p>}
            {setting.owner &&
                (setting.emailOn ? (
                    <button type="button" className={`${ui.secondary} mt-3`} disabled={busy} onClick={() => void save(false)}>
                        {t('studio.notice.emailOff')}
                    </button>
                ) : (
                    <div className="mt-3 space-y-3">
                        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-color_text">
                            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                            <span>{t('studio.notice.emailConsent')}</span>
                        </label>
                        <button type="button" className={ui.primary} disabled={!agree || busy} onClick={() => void save(true)}>
                            <Icon name="mail" className="h-4 w-4" />
                            {t('studio.notice.emailOn')}
                        </button>
                    </div>
                ))}
            {error && (
                <p role="alert" className={`mt-2 ${ui.error}`}>
                    {t('studio.err.generic')}
                </p>
            )}
        </div>
    );
}
