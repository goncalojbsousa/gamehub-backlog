import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from '@/src/components/locale-link';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { Navbar } from '@/src/components/navbar/navbar';
import { planetReports } from './data';
import { PlanetReportsList } from './reports-list';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Báo cáo hành tinh · Game9K', robots: { index: false } };

/** S7 · /admin/planets: planets players reported on the 9K map (doc 20 §2). ADMIN only. */
export default async function AdminPlanetsPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fplanets');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (user?.role !== 'ADMIN') redirect('/');
    const planets = await planetReports();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-5xl px-4 py-6 lg:px-8">
                <p className="text-sm">
                    <Link href="/admin" className="inline-flex min-h-11 items-center text-color_text_sec underline underline-offset-4 hover:text-color_text">
                        ← Trang quản trị
                    </Link>
                </p>
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">Báo cáo hành tinh</h1>
                <p className="mt-2 max-w-2xl text-sm text-color_text_sec">
                    Người chơi báo cáo hành tinh trên bản đồ 9K (tên, lừa đảo, nội dung người lớn, khác). Không hiện ai báo cáo. Tắt hiện thì hành tinh rời bản đồ;
                    nhật ký của nhóm ghi “Game9K” đã tắt.
                </p>
                {planets === null ? (
                    <p className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-color_text">Chưa đọc được báo cáo. Thử tải lại trang sau.</p>
                ) : (
                    <PlanetReportsList initial={planets} />
                )}
            </div>
        </main>
    );
}
