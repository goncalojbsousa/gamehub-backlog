'use server'

import { signIn } from "@/src/lib/auth/authConfig";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

export const handleGoogleSignIn = async (callbackUrl?: string) => {
    try {
        await signIn("google", { redirectTo: safeReturnPath(callbackUrl) })
    } catch (error) {
        throw error;
    }
}
