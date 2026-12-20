import type { Metadata } from 'next';
import { translations } from '@/src/constants/translations';
import { defaultLocale } from '@/src/constants/locales';
import { redirect } from "next/navigation";
import { SignInPage } from "@/src/app/auth/sign-in/signin";
import { checkIsAuthenticated } from "@/src/lib/auth/checkIsAuthenticated";
import { getProviderAvailability } from "@/src/lib/auth/providerStatus";
import { safeReturnPath } from "@/src/lib/auth/safeReturnPath";

/** In the default language, like every page's metadata (see the root layout). */
export const metadata: Metadata = { title: `${translations[defaultLocale]['nav.signIn']} | Game9K` };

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
}

const SignIn: React.FC<SignInProps> = async ({ searchParams }) => {
    const params = await searchParams;
    const callbackUrl = safeReturnPath(params?.callbackUrl);

    const isAuthenticated = await checkIsAuthenticated();

    if (isAuthenticated) {
        // Already signed in: honour the return path too (a QR invite opened
        // while a session exists should still land on /gamification).
        redirect(callbackUrl);
    } else {
        return <SignInPage providers={getProviderAvailability()} callbackUrl={callbackUrl} />;
    }
};

export default SignIn;
