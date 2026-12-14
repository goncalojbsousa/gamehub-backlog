import { getPlayComboGame } from '@/src/data/playcombo-games';
import {
    listLinks,
    listDismissed,
    listSuggestionsForPlayer,
    getFamilyProfile,
    getActiveInvite,
} from '@/src/lib/gamification/family';

/**
 * The `/api/gamification/family/links` payload as a plain function.
 *
 * Shared by the API route and the `/gamification` page: the page runs it
 * during SSR so the family corner (opt-in state, the live invite code + QR,
 * links and suggestions) is in the first paint rather than appearing after a
 * client fetch. Dates are serialised to ISO strings so both callers return
 * the exact same JSON shape.
 */
export async function buildLinksPayload(userId: string) {
    const [profile, links, suggestions, dismissed, activeInvite] = await Promise.all([
        getFamilyProfile(userId),
        listLinks(userId),
        listSuggestionsForPlayer(userId),
        listDismissed(userId),
        getActiveInvite(userId),
    ]);

    return {
        optedIn: Boolean(profile),
        epoch: profile?.epoch ?? null,
        // The issuer's live code, if any: the page re-shows this same
        // code + QR for the whole 24 h instead of minting a new one.
        activeInvite: activeInvite
            ? { code: activeInvite.code, expiresAt: activeInvite.expiresAt.toISOString() }
            : null,
        asPlayer: links.asPlayer.map((link) => ({
            ...link,
            createdAt: link.createdAt.toISOString(),
        })),
        asParent: links.asParent.map((link) => ({
            ...link,
            createdAt: link.createdAt.toISOString(),
        })),
        suggestions: suggestions.map((s) => {
            const game = s.playComboId ? getPlayComboGame(s.playComboId) : undefined;
            return {
                ...s,
                createdAt: s.createdAt.toISOString(),
                gameTitle: game?.title ?? null,
                gameCategory: game?.category ?? null,
            };
        }),
        dismissed: dismissed.map((d) => ({
            ...d,
            createdAt: d.createdAt.toISOString(),
        })),
    };
}
