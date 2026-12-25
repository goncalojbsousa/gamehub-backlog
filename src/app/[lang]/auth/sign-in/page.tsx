import { langParam, metadataFor } from '@/src/lib/seo/meta';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { Metadata } from 'next';
import { translations } from '@/src/constants/translations';
import { redirect } from "next/navigation";
import { SignInPage } from "@/src/app/[lang]/auth/sign-in/signin";
import { checkIsAuthenticated } from "@/src/lib/auth/checkIsAuthenticated";
import { getProviderAvailability } from "@/src/lib/auth/providerStatus";
import { passkeysReady } from "@/src/lib/passkey/server";
import { prisma } from "@/src/lib/prisma";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

/** In the default language, like every page's metadata (see the root layout). */
export const generateMetadata = metadataFor((locale): Metadata => ({ title: `${translations[locale]['nav.signIn']} | Game9K` }));

/**
 * Sign-in route.
 *
 * The provider list is resolved on the server and passed down as booleans: the
 * page must not offer a button for a provider Auth.js did not register (that is
 * what produced `?error=Configuration` when Discord credentials were missing),
 * and the credentials themselves must never reach the client bundle.
 */
interface SignInProps {
    searchParams: Promise<{ callbackUrl?: string }>;
    params: Promise<{ lang?: string }>;
}

const SignIn: React.FC<SignInProps> = async ({ searchParams, params: route }) => {
    const params = await searchParams;
    // Back to the page in the language the visitor signs in from (doc 52).
    const callbackUrl = localePath(safeReturnPath(params?.callbackUrl), langParam(await route));

    const isAuthenticated = await checkIsAuthenticated();

    if (isAuthenticated) {
        // Already signed in: honour the return path too (a QR invite opened
        // while a session exists should still land on /gamification).
        redirect(callbackUrl);
    } else {
        return <SignInPage passkey={await passkeysReady(prisma)} providers={getProviderAvailability()} callbackUrl={callbackUrl} />;
    }
};

export default SignIn;
