import { AboutPage } from "@/src/app/(legal)/about/about";
import { playableGames } from "@/src/lib/catalog/studio";

export const metadata = {
  title: '10 điều làm nên Game9K',
  description: 'Vì sao người chơi, phụ huynh và nhà đầu tư chọn Game9K.',
};
/** The game count follows the catalogue (cached for minutes at most). */
export const revalidate = 600;

export default async function Page() {
  return <AboutPage games={(await playableGames()).length} />;
}
