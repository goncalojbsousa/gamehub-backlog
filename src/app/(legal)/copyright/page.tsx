import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { CopyrightView } from './copyright-view';
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('copyright');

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
