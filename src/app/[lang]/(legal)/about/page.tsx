import { AboutPage } from "@/src/app/[lang]/(legal)/about/about";
import { playableGames } from "@/src/lib/catalog/studio";
import { libraryFloor } from "@/src/lib/press/game-count";
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('about', undefined, { locale }));
/** The game count follows the catalogue (cached for minutes at most). */
export const revalidate = 600;

export default async function Page() {
  return <AboutPage games={(await playableGames()).length} library={libraryFloor()} />;
}
