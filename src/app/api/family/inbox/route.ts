import { familyInbox } from '@/src/lib/friends/family';
import { friendsRoute } from '@/src/lib/friends/http';

/** GET /api/family/inbox — games my family sent me and who I can send one to. */
export function GET() {
    return friendsRoute((playerId) => familyInbox(playerId));
}
