'use client';

import React from 'react';
import { Navbar } from '@/src/components/navbar/navbar';

/**
 * Navigation skeleton for the arcade (/play and /play/[id]).
 *
 * Both segments render heavy client catalogues (search, category rails, the
 * game iframe). The skeleton mirrors their shell so navigation paints
 * instantly while the route module loads - see docs/async-first-loading.md.
 */
const PlayLoading: React.FC = () => {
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
        <main className="min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24 transition-colors duration-200" style={mainStyle}>
            <Navbar />
            <div className="container mx-auto px-4 lg:px-8 py-8">
                {/* Heading + search row */}
                <div className="mb-8 animate-pulse">
                    <div className="h-9 w-64 rounded-lg bg-color_main" />
                    <div className="mt-3 h-5 w-full max-w-3xl rounded bg-color_main" />
                    <div className="mt-6 flex gap-3">
                        <div className="h-12 flex-1 rounded-lg bg-color_main" />
                        <div className="h-12 w-48 rounded-lg bg-color_main" />
                    </div>
                </div>

                {/* Category rails */}
                {[0, 1, 2].map((i) => (
                    <div key={i} className="mb-10 animate-pulse">
                        <div className="mb-4 h-6 w-40 rounded bg-color_main" />
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                            {Array.from({ length: 6 }).map((_, j) => (
                                <div key={j} className="h-32 rounded-xl bg-color_main" />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </main>
    );
};

export default PlayLoading;
