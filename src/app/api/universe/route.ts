import { listPlanets } from '@/src/lib/universe/server';
import { parsePage, parseSort } from '@/src/lib/universe/rules';
import { universeRoute } from '@/src/lib/universe/http';

/** GET /api/universe?sort=near|new|level|hearts&page=1 — planets on the 9K map, 60 at a time (N9). */
export function GET(request: Request) {
    const url = new URL(request.url);
    return universeRoute((playerId) => listPlanets(playerId, parseSort(url.searchParams.get('sort')), parsePage(url.searchParams.get('page'))));
}
