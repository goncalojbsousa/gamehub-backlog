/**
 * S4 · X5 "Tiến sĩ xác nhận" on the game page. Server component: reads the
 * cached contract (src/lib/expert/verified.ts) and renders nothing for a game
 * without a live verification, so an unverified game looks exactly as before.
 * It sits under the game's summary (page.tsx passes it as `notes`): in fullscreen the game covers it, so while playing
 * there is only the game.
 */
import { expertVerification } from '@/src/lib/expert/verified';
import { ExpertBadgeView } from './expert-badge-view';

export async function ExpertBadge({ gameSlug }: { gameSlug: string }) {
    const v = await expertVerification(gameSlug);
    if (!v) return null;
    return <ExpertBadgeView signers={v.signers} verifiedAt={v.verifiedAt} buildVersion={v.buildVersion} />;
}
