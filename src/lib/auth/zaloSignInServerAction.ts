'use server'

import { signIn } from "@/src/lib/auth/authConfig";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

/** D1: start the Zalo OAuth flow; the provider exists only when its secrets do. */
export const handleZaloSignIn = async (callbackUrl?: string) => {
    await signIn("zalo", { redirectTo: safeReturnPath(callbackUrl) })
}
