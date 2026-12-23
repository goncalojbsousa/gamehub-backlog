/**
 * What one tap on a share channel does: make its ShareLink, then open the channel or copy the
 * message. Shared by the share sheet (components/share/share-sheet.tsx) and the row of buttons of an
 * article (components/news/share-row.tsx), so every channel is counted the same way. No outside
 * script: only share addresses, the clipboard and the system share sheet.
 */
import type { TranslationKey } from '@/src/constants/i18n/vi';
import type { PlayerApi } from '@/src/context/playerContext';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { createShare, shareUrl, type ShareChannel, type ShareKind } from './client';

export interface ShareTarget {
    kind: ShareKind;
    gameSlug?: string;
    score?: number;
    /** Message text that goes with the link. */
    text: string;
    title: string;
    /** A public page to share instead when the server has not stored the link (offline, blocked storage). */
    fallbackPath?: string;
}

export const SHARE_BUTTONS: Array<{ id: ShareChannel; labelKey: TranslationKey; mark: string; className: string }> = [
    { id: 'zalo', labelKey: 'sheet.zalo', mark: 'Z', className: 'bg-[#0068ff] text-white' },
    { id: 'messenger', labelKey: 'sheet.messenger', mark: 'M', className: 'bg-gradient-to-br from-[#00b2ff] to-[#a033ff] text-white' },
    { id: 'facebook', labelKey: 'sheet.facebook', mark: 'f', className: 'bg-[#1877f2] text-white' },
    { id: 'tiktok', labelKey: 'sheet.tiktok', mark: '♪', className: 'bg-black text-white' },
    { id: 'copy', labelKey: 'sheet.copy', mark: '⧉', className: 'bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white' },
];

export function isPhone(): boolean {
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

/** A new link for one channel: its address, and its code. */
export async function makeLink(identity: ActiveIdentity, target: ShareTarget, channel: ShareChannel): Promise<{ url: string; code: string }> {
    const link = await createShare(identity, { kind: target.kind, channel, gameSlug: target.gameSlug, score: target.score });
    const url = target.fallbackPath && link.state !== 'synced' ? `${window.location.origin}${target.fallbackPath}` : shareUrl(link.code);
    return { url, code: link.code };
}

/** What to tell the player afterwards: a string of the catalogue, or the address itself when it could not be copied. */
export type ShareNotice = { key: TranslationKey } | { url: string } | null;

/** Must be called from the click itself (popups and the system share sheet need it). */
export async function sendShare(player: PlayerApi, identity: ActiveIdentity, target: ShareTarget, channel: ShareChannel, surface: string): Promise<ShareNotice> {
    const phone = isPhone();
    const canNative = typeof navigator.share === 'function';
    // A popup must open inside the click; its address is set once the link exists.
    const popup = channel === 'facebook' || ((channel === 'zalo' || channel === 'messenger') && !phone) ? window.open('about:blank', '_blank') : null;
    try {
        // Rounds behind a challenge score must reach the server first.
        if (target.kind === 'CHALLENGE') await player.flush();
        const { url, code } = await makeLink(identity, target, channel);
        const message = `${target.text} ${url}`;
        void player.record({ kind: 'track', name: 'share_click', props: { channel, kind: target.kind, code, surface } });

        if (channel === 'facebook') {
            const to = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
            if (popup) popup.location.href = to;
            else window.open(to, '_blank');
            return null;
        }
        if ((channel === 'zalo' || channel === 'messenger' || channel === 'native') && phone && canNative) {
            if (channel === 'messenger') window.location.href = `fb-messenger://share/?link=${encodeURIComponent(url)}`;
            else await navigator.share({ title: target.title, text: target.text, url }).catch(() => undefined);
            return null;
        }
        const copied = await copy(message);
        if (channel === 'zalo' || channel === 'messenger') {
            if (popup) popup.location.href = channel === 'zalo' ? 'https://chat.zalo.me/' : 'https://www.messenger.com/';
            return copied ? { key: channel === 'zalo' ? 'share.copiedZalo' : 'share.copiedMessenger' } : { url };
        }
        return copied ? { key: channel === 'tiktok' ? 'share.copiedTiktok' : 'sheet.copied' } : { url };
    } catch {
        popup?.close();
        return { key: 'share.failed' };
    }
}
