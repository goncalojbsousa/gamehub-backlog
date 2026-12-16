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
import { SendToFamily } from './send-to-family';
import { createShare, shareUrl, type ShareChannel, type ShareKind } from '@/src/lib/share/client';

export interface ShareTarget {
    kind: ShareKind;
    gameSlug?: string;
    score?: number;
    /** Message text that goes with the link. */
    text: string;
    title: string;
}

const CHANNELS: Array<{ id: ShareChannel; labelKey: string; mark: string; className: string }> = [
    { id: 'zalo', labelKey: 'sheet.zalo', mark: 'Z', className: 'bg-[#0068ff] text-white' },
    { id: 'messenger', labelKey: 'sheet.messenger', mark: 'M', className: 'bg-gradient-to-br from-[#00b2ff] to-[#a033ff] text-white' },
    { id: 'facebook', labelKey: 'sheet.facebook', mark: 'f', className: 'bg-[#1877f2] text-white' },
    { id: 'tiktok', labelKey: 'sheet.tiktok', mark: '♪', className: 'bg-black text-white' },
    { id: 'copy', labelKey: 'sheet.copy', mark: '⧉', className: 'bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white' },
];

function isPhone(): boolean {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
}

async function copy(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

export function ShareSheet({ target, surface, onClose }: { target: ShareTarget; surface: string; onClose: () => void }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const [busy, setBusy] = useState<ShareChannel | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [phone, setPhone] = useState(false);
    const [canNative, setCanNative] = useState(false);
    const firstRef = useRef<HTMLButtonElement>(null);
    const [qrUrl, setQrUrl] = useState<string | null>(null);
    const qrMade = useRef(false);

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
                const link = await createShare(identity, { kind: target.kind, channel: 'qr', gameSlug: target.gameSlug, score: target.score });
                setQrUrl(shareUrl(link.code));
            } catch {
                qrMade.current = false;
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [identity]);

    const share = async (channel: ShareChannel) => {
        const identity = player?.identity;
        if (!identity || busy) return;
        setBusy(channel);
        setNotice(null);
        // A popup must open inside the click; its address is set once the link exists.
        const popup = channel === 'facebook' || ((channel === 'zalo' || channel === 'messenger') && !phone) ? window.open('about:blank', '_blank') : null;
        try {
            // Rounds behind a challenge score must reach the server first.
            if (target.kind === 'CHALLENGE') await player.flush();
            const link = await createShare(identity, { kind: target.kind, channel, gameSlug: target.gameSlug, score: target.score });
            const url = shareUrl(link.code);
            const message = `${target.text} ${url}`;
            void player.record({ kind: 'track', name: 'share_click', props: { channel, kind: target.kind, code: link.code, surface } });

            if (channel === 'facebook') {
                const to = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
                if (popup) popup.location.href = to;
                else window.open(to, '_blank');
            } else if ((channel === 'zalo' || channel === 'messenger' || channel === 'native') && phone && canNative) {
                if (channel === 'messenger') {
                    window.location.href = `fb-messenger://share/?link=${encodeURIComponent(url)}`;
                } else {
                    await navigator.share({ title: target.title, text: target.text, url }).catch(() => undefined);
                }
            } else if (channel === 'zalo' || channel === 'messenger') {
                const copied = await copy(message);
                const web = channel === 'zalo' ? 'https://chat.zalo.me/' : 'https://www.messenger.com/';
                if (popup) popup.location.href = web;
                setNotice(copied ? t(channel === 'zalo' ? 'share.copiedZalo' : 'share.copiedMessenger') : url);
            } else if (channel === 'tiktok') {
                setNotice((await copy(message)) ? t('share.copiedTiktok') : url);
            } else {
                setNotice((await copy(message)) ? t('sheet.copied') : url);
            }
        } catch {
            popup?.close();
            setNotice(t('share.failed'));
        } finally {
            setBusy(null);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="share-title"
                className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-color_sec p-5 shadow-2xl sm:rounded-2xl"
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
                <p className="mb-4 line-clamp-2 text-sm text-color_text_sec">{target.text}</p>
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {CHANNELS.map((c, i) => (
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
                                {t(c.labelKey as Parameters<typeof t>[0])}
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
                <div className="mt-4 flex items-center gap-4 rounded-xl bg-color_main p-3">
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
                {notice ? (
                    <p role="status" className="mt-4 break-all rounded-lg bg-color_main px-3 py-2 text-center text-sm text-color_text">
                        {notice}
                    </p>
                ) : null}
                {target.gameSlug ? <SendToFamily gameSlug={target.gameSlug} /> : null}
            </div>
        </div>
    );
}
