import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from '@/src/components/locale-link';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { Navbar } from '@/src/components/navbar/navbar';
import { listSponsors } from '@/src/lib/sponsors/admin';
import { SponsorAdmin } from './sponsor-admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Nhà tài trợ sự kiện · Game9K', robots: { index: false } };

/** /admin/sponsors: sponsors that lend their name to a seasonal event (docs/nghiep-vu/36). ADMIN only. */
export default async function AdminSponsorsPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fsponsors');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (user?.role !== 'ADMIN') redirect('/');
    const sponsors = await listSponsors();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-6xl px-4 py-6 lg:px-8">
                <p className="text-sm">
                    <Link href="/admin" className="inline-flex min-h-11 items-center text-color_text_sec underline underline-offset-4 hover:text-color_text">
                        ← Trang quản trị
                    </Link>
                </p>
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">Nhà tài trợ sự kiện</h1>
                <p className="mt-2 max-w-3xl text-sm text-color_text_sec">
                    Nhà tài trợ chỉ đứng tên sự kiện: một khối nhỏ “Đồng hành cùng sự kiện” ở cuối trang sự kiện. Không giải thưởng, không mất phí, không cá cược; nhà
                    tài trợ không nhận dữ liệu người chơi và không ảnh hưởng tới luật hay bảng xếp hạng. Luật đầy đủ: docs/nghiep-vu/36-nha-tai-tro-su-kien.md.
                </p>
                {sponsors === null ? (
                    <p className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-color_text">
                        Chưa đọc được bảng nhà tài trợ (migration 20270115120000_event_sponsors có thể chưa được áp). Trang sự kiện vẫn chạy, chỉ không hiện nhà tài trợ.
                    </p>
                ) : (
                    <SponsorAdmin initial={sponsors} />
                )}
            </div>
        </main>
    );
}
