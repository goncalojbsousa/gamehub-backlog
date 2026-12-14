'use client'

import { Logo } from "@/src/components/svg/logo";
import { handleGoogleSignIn } from "@/src/lib/auth/googleSignInServerAction";
import { handleDiscordSignIn } from "@/src/lib/auth/discordSignInServerAction";
import { handleSteamSignIn } from "@/src/lib/auth/steamSignInServerAction";
import { useState } from "react";
import type { AuthProviderAvailability } from "@/src/lib/auth/providerStatus";
import { useLanguage } from "@/src/context/languageContext";
import { FcGoogle } from "react-icons/fc";
import { FaDiscord } from "react-icons/fa";
import { SiSteam } from "react-icons/si";
import Link from "next/link";

interface SignInPageProps {
    /**
     * Decided on the server from the real credentials (`getProviderAvailability`),
     * so a provider that Auth.js did not register is never offered as a button.
     * Defaults keep the component usable on its own, but only Google is assumed.
     */
    providers?: AuthProviderAvailability;
    /** Same-origin path to land on after sign-in (from `?callbackUrl=`). */
    callbackUrl?: string;
}

export const SignInPage: React.FC<SignInPageProps> = ({
    providers = { google: true, discord: false, steam: false },
    callbackUrl = '/',
}) => {
    const { t } = useLanguage();
    // A stale tab can post a provider that has since been disabled; that case
    // gets a sentence instead of the generic configuration error page.
    const [error, setError] = useState<string | null>(null);

    const mainStyle = {
        backgroundImage: `
            linear-gradient(to bottom, var(--gradient-start), var(--background)),
            url(/login-bg.webp)
        `,
        backgroundSize: '100% 1200px',
        backgroundPosition: 'center top',
        backgroundRepeat: 'no-repeat',
        backgroundColor: 'var(--background)',
    };

    return (
        <main className="transition-colors duration-200 pt-24 relative min-h-screen bg-background" style={mainStyle}>
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Animated Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                </div>

                <div className="relative z-10">
                    <div className="container mx-auto px-4 lg:px-8 py-16">
                        <div className="flex justify-center items-center min-h-[60vh]">
                            <div className="w-full max-w-md">
                                {/* Login Card */}
                                <div className="animate-on-load animate-slide-in-up">
                                    <div className="bg-color_sec border border-border_detail rounded-2xl shadow-2xl p-8 text-center">
                                        {/* Logo and Title */}
                                        <div className="flex flex-col items-center mb-8">
                                            <div className="mb-4">
                                                <Logo className="fill-color_icons h-14 w-auto" />
                                            </div>
                                            <h1 className="text-3xl font-bold text-color_text mb-2">
                                                {t('signIn.title')}
                                            </h1>
                                            <p className="text-color_text_sec text-lg">
                                                {t('signIn.join')}
                                            </p>
                                        </div>

                                        {/* Sign In Buttons */}
                                        <div className="space-y-6">
                                            {providers.google && (
                                                <button 
                                                    onClick={() => handleGoogleSignIn(callbackUrl)} 
                                                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-color_reverse_sec text-color_main rounded-xl hover:bg-color_reverse transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail"
                                                >
                                                    <FcGoogle className="text-xl" />
                                                    <span className="text-base">{t('signIn.google')}</span>
                                                </button>
                                            )}

                                            {providers.discord && (
                                                <button 
                                                    onClick={async () => {
                                                        setError(null);
                                                        const result = await handleDiscordSignIn(callbackUrl);
                                                        if (!result.ok) {
                                                            setError(
                                                                result.reason === 'not_configured'
                                                                    ? t('signIn.discordUnavailable')
                                                                    : t('signIn.failed')
                                                            );
                                                        }
                                                    }} 
                                                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#5865F2] text-white rounded-xl hover:brightness-110 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail"
                                                >
                                                    <FaDiscord className="text-xl" />
                                                    <span className="text-base">{t('signIn.discord')}</span>
                                                </button>
                                            )}

                                            {providers.steam && (
                                                <button 
                                                    onClick={() => handleSteamSignIn(callbackUrl)} 
                                                    className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#171a21] text-white rounded-xl hover:brightness-110 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail"
                                                >
                                                    <SiSteam className="text-xl" />
                                                    <span className="text-base">{t('signIn.steam')}</span>
                                                </button>
                                            )}
                                            
                                            {error && (
                                                <p role="alert" className="rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                                                    {error}
                                                </p>
                                            )}

                                            <div className="text-center">
                                                <p className="text-color_text_sec text-sm">
                                                    {t('signIn.moreSoon')}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Features Preview */}
                                        <div className="mt-8 pt-6 border-t border-border_detail">
                                            <div className="grid grid-cols-1 gap-4 text-left">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-color_accent rounded-full"></div>
                                                    <span className="text-color_text_sec text-sm">{t('signIn.featureProgress')}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-color_accent rounded-full"></div>
                                                    <span className="text-color_text_sec text-sm">{t('signIn.featureDiscover')}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-2 h-2 bg-color_accent rounded-full"></div>
                                                    <span className="text-color_text_sec text-sm">{t('signIn.featureShare')}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Back to Home Link */}
                                        <div className="mt-6 pt-4 border-t border-border_detail">
                                            <Link 
                                                href="/" 
                                                className="text-color_text_sec hover:text-color_text transition-colors duration-200 text-xs"
                                            >
                                                ← {t('signIn.backHome')}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};