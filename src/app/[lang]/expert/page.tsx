import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { ExpertWorkspace } from '@/src/components/expert/expert-workspace';
import { ExpertHeader } from '@/src/components/expert/expert-header';
import { currentViewer } from '@/src/lib/expert/auth';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Tiến sĩ · Game9K', robots: { index: false } };

/** S4 · /expert: the work of an invited expert (not an admin): forms to sign, briefs, gates. */
export default async function ExpertPage() {
    const v = await currentViewer();
    if (!v) redirect('/auth/sign-in?callbackUrl=%2Fexpert');
    if (!v.expert && !v.isAdmin) redirect('/');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto px-4 py-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-4">
                    <ExpertHeader />
                    <ExpertWorkspace initialView="verify" />
                </div>
            </div>
        </main>
    );
}
