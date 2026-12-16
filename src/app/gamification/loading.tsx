'use client';

import React from 'react';
import { Navbar } from '@/src/components/navbar/navbar';

/**
 * Navigation skeleton for /gamification.
 *
 * The page's data is SSR-prefetched (see docs/async-first-loading.md), so
 * this boundary only covers the client-side navigation gap while the route
 * module loads - the shell mirrors the real page (navbar, title, XP card,
 * family card) so nothing jumps when it lands.
 */
const GamificationLoading: React.FC = () => {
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
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24 transition-colors duration-200" style={mainStyle}>
            <Navbar />
            <div className="container mx-auto max-w-5xl px-4 py-8">
                {/* Page title + subtitle */}
                <div className="mb-8 animate-pulse">
                    <div className="h-9 w-64 rounded-lg bg-color_main" />
                    <div className="mt-3 h-5 w-full max-w-2xl rounded bg-color_main" />
                </div>

                {/* XP / HP card */}
                <div className="mb-8 rounded-lg border border-border_detail bg-color_sec p-6 animate-pulse">
                    <div className="h-6 w-48 rounded bg-color_main" />
                    <div className="mt-5 h-4 w-full rounded bg-color_main" />
                    <div className="mt-2 h-4 w-5/6 rounded bg-color_main" />
                    <div className="mt-6 flex gap-3">
                        <div className="h-8 w-8 rounded-full bg-color_main" />
                        <div className="h-8 w-8 rounded-full bg-color_main" />
                        <div className="h-8 w-8 rounded-full bg-color_main" />
                        <div className="h-8 w-8 rounded-full bg-color_main" />
                        <div className="h-8 w-8 rounded-full bg-color_main" />
                    </div>
                </div>

                {/* Family corner card */}
                <div className="rounded-lg border border-border_detail bg-color_sec p-6 animate-pulse">
                    <div className="h-6 w-56 rounded bg-color_main" />
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div className="h-36 rounded-md bg-color_main" />
                        <div className="h-36 rounded-md bg-color_main" />
                    </div>
                </div>
            </div>
        </main>
    );
};

export default GamificationLoading;
