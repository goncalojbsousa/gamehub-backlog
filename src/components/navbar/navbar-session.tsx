'use client'

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SignInButton } from "@/src/components/sign-in-button";
import { ProfileIcon } from "@/src/components/svg/navigation/profile-icon";
import { useLanguage } from "@/src/context/languageContext";
import { NavbarUser } from "@/src/components/navbar/navbar-user";
import { useUser } from "@/src/context/userContext";

/**
 * The session-dependent corner of the navbar: either the account menu or the
 * sign-in button.
 *
 * It used to be inlined in `Navbar`, which meant every page's server render had
 * to resolve the session before it could flush any HTML - including the homepage,
 * whose hero and 444 instant-play games need nothing from the session. Pulling it
 * into its own component lets the page wrap it in `<Suspense>`: the navbar, the
 * wordmark and the arcade shelf go out immediately, and this chip fills in when
 * the session cookie has been read.
 *
 * Nothing else about the behaviour changes - the same context, the same
 * authenticated/guest split, the same user menu.
 */
export default function NavbarSession() {
    const { username, usernameSlug, userImage, userRole, isAuthenticated } = useUser();
    const { t } = useLanguage();
    const router = useRouter();

    // Local state to handle client-side authentication synchronization
    const [clientIsAuthenticated, setClientIsAuthenticated] = useState(isAuthenticated);

    /**
     * Synchronize client-side authentication state with context
     * Ensures UI updates properly when authentication status changes
     */
    useEffect(() => {
        setClientIsAuthenticated(isAuthenticated);
    }, [isAuthenticated]);

    // Additional verification: if no valid user data exists, consider as not authenticated
    const shouldShowUser = clientIsAuthenticated && username && usernameSlug;

    if (shouldShowUser) {
        return <NavbarUser userImage={userImage} usernameSlug={usernameSlug} userRole={userRole} />;
    }

    // Below `sm` the wordmark, two pills, the search trigger and a full
    // "Đăng nhập" label do not fit in 360 px - the bar clipped instead of
    // wrapping. On phones the control becomes the same icon button as the rest
    // of the bar, with the label kept for screen readers.
    return (
        <>
            <SignInButton className="hidden sm:block text-color_main bg-color_reverse_sec border border-border_detail rounded-lg py-2 px-6 transition-all duration-200 hover:bg-color_reverse hover:shadow-lg hover:-translate-y-0.5 font-medium">
                {t('nav.signIn')}
            </SignInButton>
            <button
                type="button"
                onClick={() => router.push("/auth/sign-in")}
                aria-label={t('nav.signIn')}
                title={t('nav.signIn')}
                className="sm:hidden p-2 rounded-full bg-color_main text-color_text transition-colors hover:bg-color_sec focus:outline-none focus-visible:ring-2 focus-visible:ring-color_accent"
            >
                <ProfileIcon className="w-5 h-5 fill-color_icons" />
            </button>
        </>
    );
}

/**
 * Placeholder for the same slot while the session resolves.
 *
 * Same height and width so the navbar does not jump when the real control
 * arrives, and `aria-hidden` because there is nothing to announce yet.
 */
export function NavbarSessionFallback() {
    return (
        <>
            <div aria-hidden="true" className="hidden sm:block h-9 w-24 animate-pulse rounded-lg bg-color_hover" />
            <div aria-hidden="true" className="sm:hidden h-9 w-9 animate-pulse rounded-full bg-color_hover" />
        </>
    );
}
