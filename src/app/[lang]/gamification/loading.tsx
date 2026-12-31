'use client';

import { Navbar } from '@/src/components/navbar/navbar';

/** Shown while /gamification loads on a click: the same frame as the page (title, level, today), so nothing jumps. */
export default function GamificationLoading() {
    const bar = 'rounded bg-color_main';
    const card = 'rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-6';
    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-5xl px-4 py-8 motion-safe:animate-pulse" aria-hidden>
                <div className={`h-9 w-64 ${bar}`} />
                <div className={`mt-3 h-5 w-full max-w-2xl ${bar}`} />
                <div className={`mt-4 h-11 w-full ${bar}`} />
                <div className={`mt-6 flex items-center gap-4 ${card}`}>
                    <div className="h-16 w-16 shrink-0 rounded-full bg-color_main" />
                    <div className="flex-1">
                        <div className={`h-6 w-48 ${bar}`} />
                        <div className={`mt-3 h-3 w-full ${bar}`} />
                    </div>
                </div>
                <div className={`mt-6 h-96 ${card}`} />
            </div>
        </main>
    );
}
