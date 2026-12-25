import { ParentsPage } from './parents-view';
import { playableGames } from '@/src/lib/catalog/studio';
import { expertVerifiedSlugs } from '@/src/lib/expert/verified';
import { libraryFloor } from '@/src/lib/press/game-count';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('parents', undefined, { locale }));

/** Static, refreshed every 10 minutes like the expert-verified list (doc 20 §4) and the shelves it counts. */
export const revalidate = 600;

export default async function Page() {
    // A failed read answers [] (see verified.ts): the page then keeps its plain sentence.
    const [verified, games] = await Promise.all([expertVerifiedSlugs(), playableGames()]);
    return <ParentsPage verifiedGames={verified.length} games={games.length} library={libraryFloor()} />;
}
