import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { currentViewer } from '@/src/lib/expert/auth';
import { langParam } from '@/src/lib/seo/meta';
import { localePath } from '@/src/lib/i18n/locale-path';
import { findJam } from '@/src/lib/jams/rules';
import { judgeSeat } from '@/src/lib/jams/judging';
import { jamCopy } from '../copy';
import { JudgingBoard } from './judging-board';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Game9K', robots: { index: false } };

/** Doc 70 §7a · /jams/<slug>/judging: the panel's own page. Judges of this jam and admins only; anyone else is sent to the jam. */
export default async function JudgingPage({ params }: { params: Promise<{ slug: string; lang?: string }> }) {
    const p = await params;
    const jam = findJam(p.slug);
    if (!jam) notFound();
    const locale = langParam(p);
    const v = await currentViewer();
    if (!v) redirect(`/auth/sign-in?callbackUrl=${encodeURIComponent(`/jams/${jam.slug}/judging`)}`);
    if (!(await judgeSeat(jam.slug, v.id, v.isAdmin).catch(() => null))) redirect(localePath(`/jams/${jam.slug}`, locale));
    const c = await jamCopy(locale);
    const own = c.jams[jam.slug as keyof typeof c.jams];
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-[1680px] px-4 py-6 lg:px-6 2xl:px-8">
                <JudgingBoard slug={jam.slug} title={own.title} theme={own.theme} vietnamese={locale === 'vi'} />
            </div>
        </main>
    );
}
