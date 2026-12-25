import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { adminRefusal } from '@/src/lib/admin/refusal';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { ConnectorAdmin } from './connector-admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Connector Claude · Game9K', robots: { index: false } };

/** /admin/connector: emergency switches of the Claude connector (docs/nghiep-vu/138 mục 9). ADMIN only; the API asks again. */
export default async function AdminConnectorPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fconnector');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (adminRefusal(session.user.id, user?.role)) redirect('/');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl px-4 pb-24 lg:px-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">Connector Claude</h1>
                <ConnectorAdmin />
            </div>
        </main>
    );
}
