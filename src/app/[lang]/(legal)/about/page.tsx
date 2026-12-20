import { AboutPage } from "@/src/app/(legal)/about/about";
import { playableGames } from "@/src/lib/catalog/studio";
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('about');
/** The game count follows the catalogue (cached for minutes at most). */
export const revalidate = 600;

export default async function Page() {
  return <AboutPage games={(await playableGames()).length} />;
}
