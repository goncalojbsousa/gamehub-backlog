'use server'

import { signIn } from "@/src/lib/auth/authConfig";
import { isConfigured } from "@/src/lib/auth/providerStatus";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

/**
 * Server action for the Discord button.
 *
 * The button is only rendered when `AUTH_DISCORD_ID` / `AUTH_DISCORD_SECRET`
 * hold real values, but an old tab (or a cached page) can still post the action
 * after the credentials are removed. Auth.js answers an unknown provider by
 * sending the visitor to the generic configuration error, so this returns a
 * plain flag instead and the page can explain what is actually missing.
 *
 * @returns `ok: true` when a provider exists and the redirect has been issued.
 */
export const handleDiscordSignIn = async (callbackUrl?: string): Promise<{ ok: boolean; reason?: string }> => {
    if (!isConfigured(process.env.AUTH_DISCORD_ID) || !isConfigured(process.env.AUTH_DISCORD_SECRET)) {
        return { ok: false, reason: 'not_configured' };
    }

    try {
        await signIn("discord", { redirectTo: safeReturnPath(callbackUrl) });
        return { ok: true };
    } catch (error) {
        // `signIn` redirects by throwing; that control-flow error must not be
        // swallowed, or the browser would sit on an empty click.
        if (isRedirectError(error)) throw error;
        return { ok: false, reason: 'sign_in_failed' };
    }
}

/**
 * Next.js signals `redirect()` with a tagged error. Re-throwing it keeps the
 * navigation, while a real failure falls through to a visible message.
 */
function isRedirectError(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'digest' in error &&
        typeof (error as { digest?: unknown }).digest === 'string' &&
        (error as { digest: string }).digest.startsWith('NEXT_REDIRECT');
}
