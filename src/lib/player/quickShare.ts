/**
 * Minimal share used by the result card until the share sheet (C1) lands:
 * the system share sheet where there is one (most phones, so Zalo and
 * Messenger are one tap away), otherwise the link goes to the clipboard.
 */

export type QuickShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function quickShare(data: { title: string; text: string; url: string }): Promise<QuickShareOutcome> {
    if (typeof navigator === 'undefined') return 'failed';
    if (typeof navigator.share === 'function') {
        try {
            await navigator.share(data);
            return 'shared';
        } catch (error) {
            if ((error as DOMException)?.name === 'AbortError') return 'cancelled';
            // fall through to the clipboard
        }
    }
    try {
        await navigator.clipboard.writeText(`${data.text} ${data.url}`);
        return 'copied';
    } catch {
        return 'failed';
    }
}
