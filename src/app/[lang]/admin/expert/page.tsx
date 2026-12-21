import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { ExpertWorkspace } from '@/src/components/expert/expert-workspace';
import { ExpertHeader } from '@/src/components/expert/expert-header';
import { currentViewer } from '@/src/lib/expert/auth';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Chuyên môn · Game9K', robots: { index: false } };

/** S4 · /admin/expert: the "Chuyên môn" area for admins (doc 17). Experts use /expert. */
export default async function AdminExpertPage() {
    const v = await currentViewer();
    if (!v) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fexpert');
    if (!v.isAdmin) redirect(v.expert ? '/expert' : '/');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto px-4 py-6 lg:px-8">
                <div className="mx-auto max-w-7xl space-y-4">
                    <ExpertHeader admin />
                    <ExpertWorkspace initialView="brief" />
                </div>
            </div>
        </main>
    );
}
