import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { adminRefusal } from '@/src/lib/admin/refusal';
import { Navbar } from '@/src/components/navbar/navbar';
import { ShareSeoPanel } from './share-seo-panel';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Chia sẻ & SEO · Game9K', robots: { index: false } };

/** /admin/share-seo: how the articles are shared and found (docs/nghiep-vu/96-chia-se-va-seo.md). ADMIN only; the API asks again. */
export default async function AdminShareSeoPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fshare-seo');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (adminRefusal(session.user.id, user?.role)) redirect('/');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-[1680px] px-4 pb-24 lg:px-6 2xl:px-8">
                <ShareSeoPanel />
            </div>
        </main>
    );
}
