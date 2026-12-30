import GamificationView from './gamification-view';
import { achievementGames } from '@/src/lib/achievements/catalog';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('gamification', undefined, { locale }));

/** Prebuilt; level, badges and the XP ledger load in the browser, side by side. */
export default async function GamificationPage({ params }: { params: Promise<{ lang?: string }> }) {
  return <GamificationView achievements={await achievementGames(langParam(await params))} />;
}
