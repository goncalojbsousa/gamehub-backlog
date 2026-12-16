import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { CopyrightView } from './copyright-view';

export const metadata = { title: 'Khiếu nại bản quyền | Game9K', description: 'Báo một game trên Game9K dùng tác phẩm của bạn khi chưa được phép.' };

export default function CopyrightPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <Suspense fallback={null}>
                <CopyrightView phone={process.env.COPYRIGHT_CONTACT_PHONE ?? null} />
            </Suspense>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
