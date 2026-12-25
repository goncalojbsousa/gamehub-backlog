import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { passportForShare } from '@/src/lib/year-passport/server';
import { PublicPassportView } from './public-passport-view';

export const metadata = { title: 'Hộ chiếu Game9K', robots: { index: false, follow: false } };

/** Doc 132 · where /s/{code} of a PASSPORT leads. Checked again on every visit: an adult's passport only. */
export default async function PublicPassportPage({ params }: { params: Promise<{ code: string }> }) {
    const { code } = await params;
    const shared = SHARE_CODE_RE.test(code) ? await passportForShare(code).catch(() => null) : null;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <PublicPassportView shared={shared} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
