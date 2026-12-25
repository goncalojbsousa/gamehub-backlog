import type { Metadata } from 'next';
import { GuideView } from '@/src/components/connector/guide-view';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { RESOURCE } from '@/src/lib/connector/config';
import { connectorClient } from '@/src/lib/connector/store';

/** A pause shows here within a minute; the server itself stops at once. */
export const revalidate = 60;

/** 'soon' too when the database cannot say: never promise more than what works. */
async function guideState(): Promise<'open' | 'soon' | 'off'> {
    const client = await connectorClient().catch(() => null);
    if (!client || (client.audience !== 'ALL' && client.active)) return 'soon';
    return client.active ? 'open' : 'off';
}

/** Not for search engines before the owner opens the connector to players; then it also joins the sitemap (docs/nghiep-vu/138 mục 10). */
export const metadata: Metadata = { title: 'Claude · Game9K', robots: { index: false } };

/** /connect/claude: the public guide of the connector. */
export default async function ConnectClaudePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-6">
                <GuideView state={await guideState()} address={RESOURCE} />
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
