'use client';

import React from 'react';
import { Navbar } from '@/src/components/navbar/navbar';

/**
 * Navigation skeleton for the admin section. The admin pages are server
 * components over several DB queries; this keeps the shell instant on
 * navigation (docs/async-first-loading.md).
 */
const AdminLoading: React.FC = () => {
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
                <div className="mb-8 animate-pulse">
                    <div className="h-9 w-56 rounded-lg bg-color_main" />
                    <div className="mt-3 h-5 w-full max-w-2xl rounded bg-color_main" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-28 rounded-xl border border-border_detail bg-color_sec animate-pulse" />
                    ))}
                </div>
                <div className="mt-6 h-96 rounded-xl border border-border_detail bg-color_sec animate-pulse" />
            </div>
        </main>
    );
};

export default AdminLoading;
