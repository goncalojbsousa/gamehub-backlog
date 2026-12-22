/**
 * Doc 76 · "Đã kiểm chứng kiến thức" next to the X5 badge on the game page.
 * Server component: nothing for a game without a live check of the build players
 * get. It is under the game, never in its frame: while playing there is only the game.
 */
import { knowledgeChecked } from '@/src/lib/expert/knowledge-checked';
import { KnowledgeBadgeView } from './knowledge-badge-view';

export async function KnowledgeBadge({ gameSlug }: { gameSlug: string }) {
    const check = await knowledgeChecked(gameSlug);
    return check ? <KnowledgeBadgeView check={check} /> : null;
}
