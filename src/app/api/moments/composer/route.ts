import { composer } from '@/src/lib/moments/server';
import { badRequest, friendsRoute } from '@/src/lib/friends/http';

/** GET /api/moments/composer?game={slug} — what the "Gửi khoảnh khắc" sheet may offer for this game (doc 48). */
export async function GET(request: Request) {
    const game = new URL(request.url).searchParams.get('game') ?? '';
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(game)) return badRequest();
    return friendsRoute((playerId) => composer(playerId, game));
}
