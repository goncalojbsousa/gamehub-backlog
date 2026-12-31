import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { adminRefusal } from '@/src/lib/admin/refusal';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { PriceAdmin } from './price-admin';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Báo giá vật phẩm · Game9K', robots: { index: false } };

/** /admin/prices: show or hide the planned item prices (docs/nghiep-vu/161 mục 12). ADMIN only; the API asks again. */
export default async function AdminPricesPage() {
    const session = await auth();
    if (!session?.user?.id) redirect('/auth/sign-in?callbackUrl=%2Fadmin%2Fprices');
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (adminRefusal(session.user.id, user?.role)) redirect('/');
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl px-4 pb-24 lg:px-6">
                <Link href="/admin" className="inline-flex min-h-11 items-center text-sm text-color_text_sec underline underline-offset-4 hover:text-color_text">
                    ← Trang quản trị
                </Link>
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">Báo giá vật phẩm</h1>
                <p className="mt-2 max-w-3xl text-sm text-color_text_sec">
                    Giá dự kiến của các món trong tài liệu 161, chưa kiểm chứng với người dùng. Game9K chưa nhận tiền: bật báo giá chỉ hiện con số, không mở bán.
                </p>
                <PriceAdmin />
            </div>
        </main>
    );
}
