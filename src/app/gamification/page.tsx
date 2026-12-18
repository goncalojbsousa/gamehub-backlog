import GamificationView from './gamification-view';
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('gamification');

/** Prebuilt; level, badges and the XP ledger load in the browser, side by side. */
export default function GamificationPage() {
  return <GamificationView />;
}
