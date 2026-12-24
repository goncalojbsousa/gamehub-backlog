'use client'

import { Logo } from "@/src/components/svg/logo";
import { handleGoogleSignIn } from "@/src/lib/auth/googleSignInServerAction";
import { handleDiscordSignIn } from "@/src/lib/auth/discordSignInServerAction";
import { handleSteamSignIn } from "@/src/lib/auth/steamSignInServerAction";
import { handleZaloSignIn } from "@/src/lib/auth/zaloSignInServerAction";
import { useEffect, useRef, useState } from "react";
import { useOptionalPlayer } from "@/src/context/playerContext";
import type { AuthProviderAvailability } from "@/src/lib/auth/providerStatus";
import { PasskeySignInButton } from "@/src/components/passkey/passkey-sign-in-button";
import { useLanguage } from "@/src/context/languageContext";
import { FcGoogle } from "react-icons/fc";
import { FaDiscord } from "react-icons/fa";
import { SiSteam, SiZalo } from "react-icons/si";
import Link from "@/src/components/locale-link";

interface SignInPageProps {
    /**
     * Decided on the server from the real credentials (`getProviderAvailability`),
     * so a provider that Auth.js did not register is never offered as a button.
     * Defaults keep the component usable on its own, but only Google is assumed.
     */
    providers?: AuthProviderAvailability;
    /** Same-origin path to land on after sign-in (from `?callbackUrl=`). */
    callbackUrl?: string;
    /** Passkeys are switched on (the table exists; docs/nghiep-vu/116). */
    passkey?: boolean;
}

export const SignInPage: React.FC<SignInPageProps> = ({
    providers = { zalo: false, google: true, discord: false, steam: false },
    callbackUrl = '/',
    passkey = false,
}) => {
    const { t } = useLanguage();
    // A stale tab can post a provider that has since been disabled; that case
    // gets a sentence instead of the generic configuration error page.
    const [error, setError] = useState<string | null>(null);
    const player = useOptionalPlayer();
    const primaryCount = Number(providers.google);
    const hasOthers = providers.discord || providers.steam || providers.zalo;

    // Funnel events (spec §B analytics): which providers were offered, which was picked.
    const viewed = useRef(false);
    useEffect(() => {
        if (viewed.current || !player) return;
        viewed.current = true;
        const offered = (Object.keys(providers) as (keyof AuthProviderAvailability)[]).filter((k) => providers[k]);
        void player.record({ kind: 'track', name: 'sign_in_view', props: { offered: offered.join(','), from: callbackUrl } });
    }, [player, providers, callbackUrl]);

    const start = async (provider: keyof AuthProviderAvailability | 'passkey', go: () => Promise<unknown>) => {
        setError(null);
        // Flush first so the guest's latest rounds are on the server before the
        // link/merge that runs right after the OAuth round-trip.
        if (player) {
            void player.record({ kind: 'track', name: 'sign_in_start', props: { provider, from: callbackUrl } });
            await Promise.race([player.flush(), new Promise((r) => setTimeout(r, 1500))]);
        }
        await go();
    };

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
        <main className="transition-colors duration-200 pt-20 sm:pt-32 lg:pt-24 relative min-h-screen bg-background" style={mainStyle}>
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
                                <div className="animate-slide-in-up">
                                    <div className="bg-color_sec border border-border_detail rounded-2xl shadow-2xl p-8 text-center">
                                        {/* Logo and Title */}
                                        <div className="flex flex-col items-center mb-8">
                                            <div className="mb-4">
                                                <Logo className="h-12 w-auto" />
                                            </div>
                                            <h1 className="text-3xl font-bold text-color_text mb-2">
                                                {t('signIn.title')}
                                            </h1>
                                            <p className="text-color_text_sec text-lg">
                                                {t('signIn.tagline')}
                                            </p>
                                        </div>

                                        {/* Sign In Buttons: Google, then the rest under "Cách khác" with Zalo last (owner 21/12/2026) */}
                                        <div className="space-y-4">
                                            {providers.google && (
                                                <button
                                                    onClick={() => start('google', () => handleGoogleSignIn(callbackUrl))}
                                                    className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl transition duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail bg-color_reverse_sec text-color_main hover:bg-color_reverse"
                                                >
                                                    <FcGoogle className="text-xl" />
                                                    <span className="text-base">{t('signIn.google')}</span>
                                                </button>
                                            )}

                                            {passkey && <PasskeySignInButton callbackUrl={callbackUrl} onStart={() => start('passkey', async () => undefined)} />}

                                            {hasOthers && (
                                                <details className="group text-left" open={!primaryCount}>
                                                    <summary className="cursor-pointer list-none text-center text-sm text-color_text_sec hover:text-color_text">
                                                        {t('signIn.otherWays')} <span className="inline-block transition-transform group-open:rotate-180">▾</span>
                                                    </summary>
                                                    <div className="mt-4 space-y-3">
                                                        {providers.discord && (
                                                            <button
                                                                onClick={() => start('discord', async () => {
                                                                    const result = await handleDiscordSignIn(callbackUrl);
                                                                    if (!result.ok) {
                                                                        setError(
                                                                            result.reason === 'not_configured'
                                                                                ? t('signIn.discordUnavailable')
                                                                                : t('signIn.failed')
                                                                        );
                                                                    }
                                                                })}
                                                                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl transition duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail bg-[#5865F2] text-white hover:brightness-110"
                                                            >
                                                                <FaDiscord className="text-xl" />
                                                                <span className="text-base">{t('signIn.discord')}</span>
                                                            </button>
                                                        )}

                                                        {providers.steam && (
                                                            <button
                                                                onClick={() => start('steam', () => handleSteamSignIn(callbackUrl))}
                                                                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl transition duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail bg-[#171a21] text-white hover:brightness-110"
                                                            >
                                                                <SiSteam className="text-xl" />
                                                                <span className="text-base">{t('signIn.steam')}</span>
                                                            </button>
                                                        )}

                                                        {/* Zalo last, deep under "Cách khác" (owner 21/12/2026), even once the relay is up. */}
                                                        {providers.zalo && (
                                                            <button
                                                                onClick={() => start('zalo', () => handleZaloSignIn(callbackUrl))}
                                                                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl transition duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 border border-border_detail bg-[#0068ff] text-white hover:brightness-110"
                                                            >
                                                                <SiZalo className="text-2xl" />
                                                                <span className="text-base">{t('signIn.zalo')}</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </details>
                                            )}

                                            {!primaryCount && !hasOthers && (
                                                <p className="text-color_text_sec text-sm">{t('signIn.moreSoon')}</p>
                                            )}

                                            {error && (
                                                <p role="alert" className="rounded-lg border border-border_detail bg-color_main px-4 py-3 text-sm text-color_text">
                                                    {error}
                                                </p>
                                            )}

                                            <p className="text-xs text-color_text_sec">{t('signIn.guestNote')}</p>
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

                                        {/* No sign-up wall (P3): the way out of this page is straight into a game. */}
                                        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-border_detail pt-4">
                                            <Link
                                                href="/play"
                                                className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-5 text-sm font-semibold text-color_text transition-colors duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                                            >
                                                {t('signIn.playFirst')}
                                            </Link>
                                            <Link
                                                href="/"
                                                className="inline-flex min-h-11 items-center px-3 text-sm text-color_text_sec underline-offset-4 transition-colors duration-200 hover:text-color_text hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                                            >
                                                {t('signIn.backHome')}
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