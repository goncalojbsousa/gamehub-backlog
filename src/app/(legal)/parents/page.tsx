import { ParentsPage } from './parents-view';
import { expertVerifiedSlugs } from '@/src/lib/expert/verified';
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('parents');

/** Static, refreshed every 10 minutes like the expert-verified list it counts (doc 20 §4). */
export const revalidate = 600;

export default async function Page() {
    // A failed read answers [] (see verified.ts): the page then keeps its plain sentence.
    const verified = (await expertVerifiedSlugs()).length;
    return <ParentsPage verifiedGames={verified} />;
}
