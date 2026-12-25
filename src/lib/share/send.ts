/**
 * What one tap on a share channel does: make its ShareLink, then open the channel or copy the
 * message. Shared by the share sheet (components/share/share-sheet.tsx) and the row of buttons of an
 * article (components/news/share-row.tsx), so every channel is counted the same way. No outside
 * script: only share addresses, the clipboard and the system share sheet.
 */
import type { TranslationKey } from '@/src/constants/i18n/vi';
import type { PlayerApi } from '@/src/context/playerContext';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { newShareCode } from '@/src/lib/player/ids';
import { introText, type ShareIntro } from './intro';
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
    /** Ready-made messages to choose from (articles); each holds `{link}`. */
    intros?: ShareIntro[];
    /** Slug of the article, for the events about its messages. */
    article?: string;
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
    // Some in-app browsers have no clipboard API at all.
    if (!navigator.clipboard) return copyBySelection(text);
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}

function copyBySelection(text: string): boolean {
    const back = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
    document.body.appendChild(area);
    area.select();
    let done = false;
    try {
        done = document.execCommand('copy');
    } catch {
        /* the message is shown instead */
    }
    area.remove();
    if (back instanceof HTMLElement) back.focus();
    return done;
}

/** A new link for one channel: its address, and its code. */
export async function makeLink(identity: ActiveIdentity, target: ShareTarget, channel: ShareChannel, code?: string): Promise<{ url: string; code: string }> {
    const link = await createShare(identity, { kind: target.kind, channel, gameSlug: target.gameSlug, score: target.score, code });
    const url = target.fallbackPath && link.state !== 'synced' ? `${window.location.origin}${target.fallbackPath}` : shareUrl(link.code);
    return { url, code: link.code };
}

/** What to tell the player afterwards: a string of the catalogue, or the text itself when it could not be copied. */
export type ShareNotice = { key: TranslationKey } | { url: string } | null;

const PASTE: Partial<Record<ShareChannel, TranslationKey>> = { facebook: 'share.introFacebook', zalo: 'share.introZalo', messenger: 'share.introMessenger' };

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

/**
 * One tap with a ready-made message. Facebook, Zalo and Messenger get the link alone: Facebook forbids
 * filling in a post, so the message only goes to the clipboard and the player pastes it. The copy is
 * finished before the new tab opens (Chrome refuses `clipboard.writeText` once the page lost focus), hence
 * the code made first and the selection copy, which is done at once.
 * Must be called from the click itself.
 */
export async function sendIntro(player: PlayerApi, identity: ActiveIdentity, target: ShareTarget, intro: ShareIntro, channel: ShareChannel, surface: string): Promise<ShareNotice> {
    const native = isPhone() && typeof navigator.share === 'function';
    const page = target.fallbackPath && `${window.location.origin}${target.fallbackPath}`;
    const code = newShareCode();
    // A device that cannot store the link never gets it to the server: the page's own address instead.
    const first = page && identity.kind === 'ephemeral' ? page : shareUrl(code);
    const opens = channel === 'facebook' || ((channel === 'zalo' || channel === 'messenger') && !native);
    const message = introText(intro, first);
    const copying = channel === 'native' ? null : opens && copyBySelection(message) ? true : copy(message);
    const popup = opens ? window.open('about:blank', '_blank') : null;
    try {
        const { url } = await makeLink(identity, target, channel, code);
        void player.record({ kind: 'track', name: 'share_click', props: { channel, kind: target.kind, code, surface } });
        if (channel === 'native') {
            const text = introText(intro, url);
            // The system sheet adds the address itself; a message that goes on after its link carries it inside.
            const data = text.endsWith(url) ? { text: text.slice(0, -url.length).trimEnd(), url } : { text };
            await navigator.share({ title: target.title, ...data }).catch(() => undefined);
            return null;
        }
        let copied = Boolean(await copying);
        // Offline: the page's address works at once. If it cannot be copied now, the first link still does once the server has it.
        if (url !== first) copied = (await copy(introText(intro, url))) || copied;
        if (copied) void player.record({ kind: 'track', name: 'share_template_copy', props: { template: intro.no, article: target.article ?? null, channel, code, surface } });

        if (channel === 'facebook') {
            const to = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
            if (popup) popup.location.href = to;
            else window.open(to, '_blank');
        } else if (channel === 'messenger' && native) window.location.href = `fb-messenger://share/?link=${encodeURIComponent(url)}`;
        else if (channel === 'zalo' && native) await navigator.share({ title: target.title, url }).catch(() => undefined);
        else if (popup) popup.location.href = channel === 'zalo' ? 'https://chat.zalo.me/' : 'https://www.messenger.com/';
        return copied ? { key: PASTE[channel] ?? 'share.introCopied' } : { url: introText(intro, url) };
    } catch {
        popup?.close();
        return { key: 'share.failed' };
    }
}
