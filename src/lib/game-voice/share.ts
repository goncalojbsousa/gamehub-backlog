import { playHref } from '@/src/components/play/play-extras';
import { findGame } from '@/src/lib/catalog/studio';
import { ideaCard, type IdeaCard } from './copy';
import { ideaById } from './db';
import { ideaAnchor } from './rules';

/** A shared idea: its card (the team's words, never a player's) and the exact place on the game's page. */
export async function sharedIdea(id: number | null): Promise<{ card: IdeaCard; game: string; href: string } | null> {
    if (id === null) return null;
    const idea = await ideaById(id).catch(() => null);
    const game = idea ? await findGame(idea.gameSlug) : undefined;
    return idea && game ? { card: ideaCard(idea, game.title), game: game.title, href: `${playHref(game.id, game.title)}#${ideaAnchor(idea.id)}` } : null;
}
