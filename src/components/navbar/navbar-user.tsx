'use client'

import { useEffect, useRef, useState } from "react";
import { SignOutButton } from "@/src/components/sign-out-button";
import Link from "@/src/components/locale-link";
import Image from "next/image";
import { ProfileIcon } from "@/src/components/svg/navigation/profile-icon";
import { LogoutIcon } from "@/src/components/svg/navigation/logout-icon";
import { SettingsIcon } from "@/src/components/svg/navigation/settings";
import { AdminIcon } from "@/src/components/svg/navigation/admin-icon";
import { useUser } from "@/src/context/userContext";
import { isGoogleImage } from "@/src/utils/imageUtils";
import { useLanguage } from "@/src/context/languageContext";
import { FIRST_PASSPORT_YEAR, latestPassportYear, passportOpensOn, passportPath } from "@/src/lib/year-passport/window";

interface UserProps {
    usernameSlug: string;
    userImage: string;
    userRole?: string;
}

export const NavbarUser: React.FC<UserProps> = ({ usernameSlug, userImage, userRole }) => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const menuRef = useRef<HTMLDivElement>(null);
    const profilePicRef = useRef<HTMLImageElement>(null);
    const { isAuthenticated } = useUser();
    const { t } = useLanguage();
    // "Góp ý của tôi": the Game9K team replied or acted on one of this player's Góp ý.
    const [feedbackNews, setFeedbackNews] = useState(0);

    useEffect(() => {
        if (!isAuthenticated) return;
        // Loaded after the page: costs the bar nothing until a signed-in player is here.
        let stop: (() => void) | undefined;
        import("@/src/lib/feedback/unread-signal").then((m) => (stop = m.watchUnread(setFeedbackNews)), () => undefined);
        return () => stop?.();
    }, [isAuthenticated]);

    // Worked out only once the menu opens (in the browser), so the server and the page never disagree on the date.
    const passportYear = menuOpen ? latestPassportYear() : null;

    const validUserImage = userImage || "/placeholder-user.webp";

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
    };

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const handleClickOutside = (event: MouseEvent) => {
        if (
            menuRef.current &&
            !menuRef.current.contains(event.target as Node) &&
            profilePicRef.current &&
            !profilePicRef.current.contains(event.target as Node)
        ) {
            setMenuOpen(false);
        }
    };

    // Reset image error and loading state when userImage changes
    useEffect(() => {
        if (userImage) {
            setImageError(false);
            setImageLoading(true);
        }
    }, [userImage]);

    // Close menu when user logs out
    useEffect(() => {
        if (!isAuthenticated) {
            setMenuOpen(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        if (!menuOpen) return;
        // Escape closes the menu and gives focus back to the avatar button.
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setMenuOpen(false);
            (profilePicRef.current as unknown as HTMLButtonElement | null)?.focus();
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', onKey);
        };
    }, [menuOpen]);

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        // Silently handle image loading errors without console logging
        setImageError(true);
        setImageLoading(false);
        e.currentTarget.src = "/placeholder-user.webp";
    };

    const handleImageLoad = () => {
        setImageLoading(false);
        setImageError(false);
    };

    return (
        <>
            <div className="relative" data-clarity-mask="true">
                {/* The avatar opens a menu, so it has to be a button: an <img>
                    with onClick is unreachable by keyboard and announces nothing
                    about what it does or whether the menu is open. */}
                <button
                    ref={profilePicRef as unknown as React.RefObject<HTMLButtonElement>}
                    type="button"
                    onClick={toggleMenu}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    aria-label={t('a11y.profileMenu')}
                    className="relative flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-color_accent focus-visible:ring-offset-2 focus-visible:ring-offset-color_sec"
                >
                    <Image
                        width={200}
                        height={200}
                        src={validUserImage}
                        alt=""
                        aria-hidden="true"
                        className={`w-10 h-10 rounded-full cursor-pointer transition duration-200 hover:scale-105 hover:shadow-lg border-2 border-transparent hover:border-border_detail ${menuOpen ? 'ring-2 ring-color_accent' : ''}`}
                        draggable="false"
                        onError={handleImageError}
                        onLoad={handleImageLoad}
                        unoptimized={isGoogleImage(userImage)}
                        priority={true}
                    />
                    {feedbackNews ? <span aria-hidden="true" className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-color_sec bg-color_accent" /> : null}
                </button>
                {menuOpen && (
                    <div 
                        ref={menuRef}
                        role="menu"
                        className="absolute top-14 right-0 bg-color_sec shadow-xl border border-border_detail rounded-xl w-56 p-2 z-50"
                    >
                        <div className="flex flex-col gap-1">
                            <Link 
                                href={`/user/${usernameSlug}`} 
                                onClick={closeMenu}
                                role="menuitem"
                                className="flex min-h-11 items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 active:bg-color_click select-none font-medium"
                            >
                                <ProfileIcon className="mr-3 w-5 h-5 fill-color_icons" />
                                {t('nav.profile')}
                            </Link>
                            
                            <Link
                                href={passportPath(passportYear ?? FIRST_PASSPORT_YEAR)}
                                onClick={closeMenu}
                                role="menuitem"
                                prefetch={false}
                                className="flex min-h-11 items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 active:bg-color_click select-none font-medium"
                            >
                                <span aria-hidden="true" className="mr-3 inline-flex w-5 justify-center">🛂</span>
                                <span className="flex-1">
                                    {t('nav.passport')}
                                    {passportYear === null ? <span className="block text-xs font-normal text-color_text_sec">{t('passport.menuSoon').replace('{date}', passportOpensOn(FIRST_PASSPORT_YEAR))}</span> : null}
                                </span>
                            </Link>

                            <Link 
                                href="/user/settings" 
                                onClick={closeMenu}
                                role="menuitem"
                                className="flex min-h-11 items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 active:bg-color_click select-none font-medium"
                            >
                                <SettingsIcon className="mr-3 w-5 h-5 fill-color_icons" />
                                {t('nav.settings')}
                            </Link>
                            
                            <Link
                                href="/feedback#mine"
                                onClick={closeMenu}
                                role="menuitem"
                                className="flex min-h-11 items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 active:bg-color_click select-none font-medium"
                            >
                                <span aria-hidden="true" className="mr-3 inline-flex w-5 justify-center">💬</span>
                                <span className="flex-1">{t('nav.myFeedback')}</span>
                                {feedbackNews ? <span className="ml-2 rounded-full bg-color_accent px-2 text-xs font-semibold leading-5 text-white dark:text-background">{feedbackNews}</span> : null}
                            </Link>

                            {userRole === 'ADMIN' && (
                                <Link 
                                    href="/admin" 
                                    onClick={closeMenu}
                                    role="menuitem"
                                    className="flex min-h-11 items-center px-4 py-3 text-color_text hover:bg-color_hover rounded-lg transition duration-200 active:bg-color_click select-none font-medium"
                                >
                                    <AdminIcon className="mr-3 w-5 h-5 fill-color_icons" />
                                    {t('nav.adminPanel')}
                                </Link>
                            )}
                            <hr role="separator" className="my-2 border-border_detail" />
                            
                            <SignOutButton role="menuitem" className="flex min-h-11 w-full items-center px-4 py-3 text-color_text hover:bg-btn_logout rounded-lg transition duration-200 active:bg-color_click select-none font-medium">
                                <LogoutIcon className="mr-3 w-5 h-5 fill-color_icons" />
                                {t('nav.logout')}
                            </SignOutButton>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}