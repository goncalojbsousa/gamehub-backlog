import GamificationView from './gamification-view';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('gamification', undefined, { locale }));

/** Prebuilt; level, badges and the XP ledger load in the browser, side by side. */
export default function GamificationPage() {
  return <GamificationView />;
}
