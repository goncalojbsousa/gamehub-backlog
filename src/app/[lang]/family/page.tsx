import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { FamilyHero } from '@/src/components/family-hub/hero';
import { FamilyRows } from '@/src/components/family-hub/rows';
import { ParentsZone } from '@/src/components/family-hub/parents-zone';
import { buildFamilyRows } from '@/src/lib/shelves/family';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { metadataFor } from '@/src/lib/seo/meta';
import { translations } from '@/src/constants/translations';
import type { Metadata } from 'next';

/** The menu's name in the address's language; still not indexed, as before (sign-in and groups). */
export const generateMetadata = metadataFor((locale): Metadata => ({ title: `${translations[locale]['nav.family']} — Game9K`, robots: { index: false } }));
/** Same life as the home shelves: an admin's hide or age rating shows within 10 minutes. */
export const revalidate = 600;

/**
 * /family · Gia đình & Kids (owner 20/12/2026): a hero of Chip's family at play, rows of games
 * for children and for playing together, then the parents' zone with everything /family had
 * before (family groups, the parents' room inside each group, Hỏi Chip for parents).
 */
export default async function FamilyPage() {
    const [hidden, ratings] = await Promise.all([hiddenSlugs(), ageRatings()]);
    const rows = buildFamilyRows(new Set(hidden), ratings);
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <FamilyHero />
            <FamilyRows rows={rows} />
            <ParentsZone />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
