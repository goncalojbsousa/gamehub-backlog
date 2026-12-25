'use client';

/**
 * C1 · Share sheet: Zalo first, then Messenger, Facebook, TikTok and "copy
 * link"; on phones also "Khác…" (the system share sheet). Every tap makes its
 * own ShareLink so the funnel can tell channels apart.
 *
 * Zalo on the web needs the Zalo SDK and an Official Account id (D1, owner's
 * credentials). Until NEXT_PUBLIC_ZALO_OA_ID is set, the Zalo button uses the
 * system share sheet on phones (Zalo is in it) and, on computers, copies the
 * link and opens Zalo Web to paste it.
 *
 * A QR code of the link is always shown, so a friend sitting nearby scans it
 * with their camera. Its ShareLink (channel `qr`) is made once, when the sheet
 * opens, so the funnel counts QR shares apart from the buttons.
 */

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import QrCode from '@/src/components/qr-code';
import { IntroPicker } from './intro-picker';
import { SendToFamily } from './send-to-family';
import type { ShareChannel } from '@/src/lib/share/client';
import { readIntro, rememberIntro } from '@/src/lib/share/intro';
import { SHARE_BUTTONS, isPhone, makeLink, sendIntro, sendShare, type ShareTarget } from '@/src/lib/share/send';

export type { ShareTarget };

export function ShareSheet({ target, surface, onClose }: { target: ShareTarget; surface: string; onClose: () => void }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const [busy, setBusy] = useState<ShareChannel | null>(null);
    const [notice, setNotice] = useState<{ text: string; byIntro: boolean } | null>(null);
    const [phone, setPhone] = useState(false);
    const [canNative, setCanNative] = useState(false);
    const firstRef = useRef<HTMLButtonElement>(null);
    const [qrUrl, setQrUrl] = useState<string | null>(null);
    const qrMade = useRef(false);
    // The sheet is only ever mounted in the browser, so storage can be read at once.
    const [intro, setIntro] = useState(() => readIntro(target.intros));

    useEffect(() => {
        setPhone(isPhone());
        setCanNative(typeof navigator.share === 'function');
        firstRef.current?.focus();
        void player?.record({ kind: 'track', name: 'share_sheet_open', props: { surface, kind: target.kind } });
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // One QR link per opening, as soon as the player's identity is known.
    const identity = player?.identity;
    useEffect(() => {
        if (!identity || !player || qrMade.current) return;
        qrMade.current = true;
        void (async () => {
            try {
                if (target.kind === 'CHALLENGE') await player.flush();
                setQrUrl((await makeLink(identity, target, 'qr')).url);
            } catch {
                qrMade.current = false;
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [identity]);

    // `byIntro`: the picker's own copy button. The "Sao chép link" button stays the short message.
    const share = async (channel: ShareChannel, byIntro = false) => {
        const identity = player?.identity;
        if (!player || !identity || busy) return;
        setBusy(channel);
        setNotice(null);
        const said = await (intro && (byIntro || channel !== 'copy') ? sendIntro(player, identity, target, intro, channel, surface) : sendShare(player, identity, target, channel, surface));
        setNotice(said ? { text: 'key' in said ? t(said.key) : said.url, byIntro } : null);
        setBusy(null);
    };

    const told = notice ? (
        <p role="status" className="mt-4 whitespace-pre-line break-words rounded-lg bg-color_main px-3 py-2 text-center text-sm text-color_text">
            {notice.text}
        </p>
    ) : null;

    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="share-title"
                className={`max-h-[90dvh] w-full ${intro ? 'max-w-md lg:max-w-4xl' : 'max-w-md'} overflow-y-auto rounded-t-2xl bg-color_sec p-5 shadow-2xl sm:rounded-2xl`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 id="share-title" className="text-lg font-bold text-color_text">
                        {target.kind === 'CHALLENGE' ? t('share.titleChallenge') : t('share.title')}
                    </h2>
                    <button type="button" onClick={onClose} aria-label={t('share.close')} className="rounded-full p-2 text-color_text_sec hover:bg-color_hover">
                        ✕
                    </button>
                </div>
                {intro ? null : <p className="mb-4 line-clamp-2 text-sm text-color_text_sec">{target.text}</p>}
                <div className={intro ? 'grid gap-x-6 gap-y-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr]' : undefined}>
                    <div className="min-w-0">
                        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                            {SHARE_BUTTONS.map((c, i) => (
                                <li key={c.id}>
                                    <button
                                        ref={i === 0 ? firstRef : undefined}
                                        type="button"
                                        disabled={busy !== null}
                                        onClick={() => void share(c.id)}
                                        className="flex w-full flex-col items-center gap-1.5 rounded-xl p-2 text-xs text-color_text hover:bg-color_hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                    >
                                        <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold ${c.className}`}>
                                            {busy === c.id ? '…' : c.mark}
                                        </span>
                                        {t(c.labelKey)}
                                    </button>
                                </li>
                            ))}
                            {phone && canNative ? (
                                <li>
                                    <button
                                        type="button"
                                        disabled={busy !== null}
                                        onClick={() => void share('native')}
                                        className="flex w-full flex-col items-center gap-1.5 rounded-xl p-2 text-xs text-color_text hover:bg-color_hover disabled:opacity-60"
                                    >
                                        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-200 text-lg font-bold text-zinc-900 dark:bg-zinc-700 dark:text-white">
                                            ⋯
                                        </span>
                                        {t('sheet.more')}
                                    </button>
                                </li>
                            ) : null}
                        </ul>
                        {intro && !notice?.byIntro ? told : null}
                    </div>
                    {intro && target.intros ? (
                        <IntroPicker
                            intros={target.intros}
                            picked={intro}
                            busy={busy !== null}
                            told={notice?.byIntro ? told : null}
                            onPick={(x) => {
                                setIntro(x);
                                setNotice(null);
                                rememberIntro(x.no);
                                void player?.record({ kind: 'track', name: 'share_template_select', props: { template: x.no, article: target.article ?? null, surface } });
                            }}
                            onCopy={() => void share('copy', true)}
                        />
                    ) : null}
                    <div className="min-w-0">
                        <div className={`${intro ? '' : 'mt-4'} flex items-center gap-4 rounded-xl bg-color_main p-3`}>
                            {qrUrl ? (
                                <QrCode value={qrUrl} size={120} label={t('share.qrLabel')} className="shrink-0" />
                            ) : (
                                <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-lg bg-white/60 text-center text-xs text-zinc-600 dark:bg-white/10 dark:text-zinc-300" aria-live="polite">
                                    {t('share.qrMaking')}
                                </div>
                            )}
                            <div className="min-w-0">
                                <p className="font-semibold text-color_text">{t('share.qrTitle')}</p>
                                <p className="mt-1 text-sm text-color_text_sec">{t('share.qrHint')}</p>
                            </div>
                        </div>
                        {intro ? null : told}
                        {target.gameSlug ? <SendToFamily gameSlug={target.gameSlug} /> : null}
                    </div>
                </div>
            </div>
        </div>
    );
}
