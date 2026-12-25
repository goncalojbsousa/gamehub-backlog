'use server'

import { signIn } from "@/src/lib/auth/authConfig";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

export const handleSteamSignIn = async (callbackUrl?: string) => {
    try {
        await signIn("steam", { redirectTo: safeReturnPath(callbackUrl) });
    } catch (error) {
        throw error;
    }
}
