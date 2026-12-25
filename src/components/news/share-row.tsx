'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { ShareChannel } from '@/src/lib/share/client';
import { readIntro } from '@/src/lib/share/intro';
import { SHARE_BUTTONS, sendIntro, sendShare, type ShareTarget } from '@/src/lib/share/send';

// The sheet (QR code, "Khác…" on phones, send to family) loads only when its button is pressed.
const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

const CELL =
    'flex min-h-11 w-full flex-col items-center gap-1 rounded-lg py-1.5 text-xs leading-tight text-color_text hover:bg-color_hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';
const MARK = 'flex h-10 w-10 items-center justify-center rounded-full text-base font-bold';

/** One tap per channel under an article (docs/nghiep-vu/94-tin-cua-chip.md); each makes its own counted link. */
export function ShareRow({ target, surface }: { target: ShareTarget; surface: string }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const [busy, setBusy] = useState<ShareChannel | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [open, setOpen] = useState(false);

    const share = async (channel: ShareChannel) => {
        const identity = player?.identity;
        if (!player || !identity || busy) return;
        setBusy(channel);
        setNotice(null);
        // "Sao chép link" stays the short message; the channels that take no text get the picked introduction on the clipboard.
        const intro = channel === 'copy' ? undefined : readIntro(target.intros);
        const said = await (intro ? sendIntro(player, identity, target, intro, channel, surface) : sendShare(player, identity, target, channel, surface));
        setNotice(said ? ('key' in said ? t(said.key) : said.url) : null);
        setBusy(null);
    };

    return (
        <div data-testid="news-share">
            <h2 className="mb-1 text-sm font-semibold text-color_text">{t('news.share')}</h2>
            <ul className="grid max-w-md grid-cols-3 gap-y-1 sm:grid-cols-6">
                {SHARE_BUTTONS.map((c) => (
                    <li key={c.id} className="min-w-0">
                        <button type="button" data-share={c.id} disabled={busy !== null} onClick={() => void share(c.id)} className={CELL}>
                            <span aria-hidden="true" className={`${MARK} ${c.className}`}>
                                {busy === c.id ? '…' : c.mark}
                            </span>
                            {t(c.labelKey)}
                        </button>
                    </li>
                ))}
                <li className="min-w-0">
                    <button type="button" data-share="sheet" aria-haspopup="dialog" onClick={() => setOpen(true)} className={CELL}>
                        <span aria-hidden="true" className={`${MARK} bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white`}>
                            ▦
                        </span>
                        {t('news.shareMore')}
                    </button>
                </li>
            </ul>
            {target.intros?.length ? (
                <button
                    type="button"
                    data-share="intros"
                    aria-haspopup="dialog"
                    onClick={() => setOpen(true)}
                    className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                >
                    {t('share.introTitle')}
                </button>
            ) : null}
            {notice ? (
                <p role="status" className="mt-2 max-w-md whitespace-pre-line break-words rounded-lg bg-color_main px-3 py-2 text-sm text-color_text">
                    {notice}
                </p>
            ) : null}
            {open ? <ShareSheet target={target} surface={surface} onClose={() => setOpen(false)} /> : null}
        </div>
    );
}
