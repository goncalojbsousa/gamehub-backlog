/**
 * What players write about a game, in private (docs/nghiep-vu/95-gop-y-theo-game.md §3.2; owner 23/12/2026:
 * everyone may write, children and guests included). Read by admins and, unless hidden, by the studio of
 * the game. No public page may import this module: tests/player/game-notes.test.ts checks who does.
 *
 * Nobody who reads sees who wrote: only a short code. A studio's code is hashed with the studio's id, so two
 * studios cannot tell that two notes are by the same player, and nobody can turn a code back into a player.
 */
import { createHmac } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { maskPersonal } from './mask';
import { tapsAndIdeas, refused, studioGame, type TapError } from './db';
import { NOTE_MAX, type IdeaStatus, type NoteInput, type TagKind, type VoiceIdea, type VoiceTag } from './rules';

/** "a3f91c": the same player to one reader, another code to any other. A note without a player has its own. */
export function readerCode(reader: string, playerId: string | null, noteId: bigint | string): string {
    return createHmac('sha256', process.env.AUTH_SECRET ?? '').update(`g9k-note:${reader}:${playerId ?? `note-${noteId}`}`).digest('hex').slice(0, 6);
}

/** Store one note, personal details already covered: the words as typed are not kept anywhere. */
export async function writeNote(input: NoteInput, playerId: string | null, senderKey: string): Promise<{ ok: true; text: string; masked: boolean } | { ok: false; error: TapError }> {
    const { text, masked } = maskPersonal(input.text);
    const game = await studioGame(input.game);
    // The build the player's page showed, if that game ever ran it; else the one running now.
    const played = game?.submissionId && input.build && input.build !== game.number
        ? await prisma.gameBuild.findFirst({ where: { submissionId: game.submissionId, number: input.build, liveAt: { not: null } }, select: { number: true, version: true } })
        : null;
    const build = played ?? (game?.number && game.version ? { number: game.number, version: game.version } : null);
    const body = text.slice(0, NOTE_MAX);
    try {
        await prisma.gameNote.create({
            data: { gameSlug: input.game, kind: input.kind, body, masked, lang: input.lang, buildNumber: build?.number ?? null, version: build?.version ?? null, playerId, senderKey },
            select: { id: true },
        });
    } catch (error) {
        return refused(error);
    }
    return { ok: true, text: body, masked };
}

export interface NoteView {
    id: string;
    kind: TagKind;
    body: string;
    masked: boolean;
    lang: string | null;
    version: string | null;
    code: string;
    createdAt: string;
}

const NOTE = {
    id: true, gameSlug: true, kind: true, body: true, masked: true, lang: true, version: true, createdAt: true, playerId: true,
    player: { select: { mergedIntoId: true } },
} as const;
type NoteRow = { id: bigint; gameSlug: string; kind: string; body: string; masked: boolean; lang: string | null; version: string | null; createdAt: Date; playerId: string | null; player: { mergedIntoId: string | null } | null };

const show = (reader: string, n: NoteRow): NoteView => ({
    id: n.id.toString(),
    kind: n.kind as TagKind,
    body: n.body,
    masked: n.masked,
    lang: n.lang,
    version: n.version,
    // A guest who later signed in stays the same "Game thủ #…".
    code: readerCode(reader, n.player?.mergedIntoId ?? n.playerId, n.id),
    createdAt: n.createdAt.toISOString(),
});

export interface AdminNote extends NoteView {
    gameSlug: string;
    hidden: boolean;
    ideaId: string | null;
}

/** For admins: the newest of one game, or of every game. */
export async function adminNotes(gameSlug: string | null): Promise<AdminNote[]> {
    const rows = await prisma.gameNote.findMany({ where: gameSlug ? { gameSlug } : {}, orderBy: { createdAt: 'desc' }, take: 100, select: { ...NOTE, hidden: true, ideaId: true } });
    return rows.map((n) => ({ ...show('game9k', n), gameSlug: n.gameSlug, hidden: n.hidden, ideaId: n.ideaId?.toString() ?? null }));
}

/** Hide a note from the studio, or link it to an idea of the same game. */
export async function changeNote(id: string, change: { hidden?: boolean; ideaId?: string | null }): Promise<{ ok: true } | { ok: false; error: TapError }> {
    try {
        await prisma.gameNote.update({
            where: { id: BigInt(id) },
            data: { ...(change.hidden !== undefined ? { hidden: change.hidden } : {}), ...(change.ideaId !== undefined ? { ideaId: change.ideaId === null ? null : BigInt(change.ideaId) } : {}) },
            select: { id: true },
        });
        return { ok: true };
    } catch (error) {
        return refused(error);
    }
}

export interface StudioFeedbackGame { slug: string; title: string; notes: number }

/** The games of these studios, with how many notes each may read. */
export async function studioGames(studioIds: string[]): Promise<StudioFeedbackGame[]> {
    if (!studioIds.length) return [];
    return prisma.$queryRaw`
        SELECT c."slug", c."title", (SELECT count(*) FROM "GameNote" n WHERE n."gameSlug" = c."slug" AND NOT n."hidden")::int AS notes
          FROM "CatalogGame" c WHERE c."studioId" = ANY(${studioIds}::uuid[]) ORDER BY 3 DESC, c."title"`;
}

export interface StudioFeedback {
    /** Version of the build players get now. */
    version: string | null;
    tags: VoiceTag[];
    ideas: VoiceIdea[];
    notes: NoteView[];
}

/** One game for its own studio, or null when it is not a game of these studios. Hidden notes are left out. */
export async function studioFeedback(gameSlug: string, studioIds: string[]): Promise<StudioFeedback | null> {
    const game = await studioGame(gameSlug);
    if (!game?.studioId || !studioIds.includes(game.studioId)) return null;
    const studio = game.studioId;
    const [{ tags, ideas }, rows] = await Promise.all([
        tapsAndIdeas(gameSlug),
        prisma.gameNote.findMany({ where: { gameSlug, hidden: false }, orderBy: { createdAt: 'desc' }, take: 200, select: NOTE }),
    ]);
    return {
        version: game.version,
        tags,
        ideas,
        // The day is enough to match a note with a build; the minute could point at one player.
        notes: rows.map((n) => ({ ...show(studio, n), createdAt: new Date(n.createdAt.getTime() + 7 * 3_600_000).toISOString().slice(0, 10) })),
    };
}

export interface MyNote {
    id: string;
    gameSlug: string;
    kind: TagKind;
    body: string;
    createdAt: string;
    idea: { id: string; title: string; titleEn: string | null; status: IdeaStatus; update: { id: string; title: string } | null } | null;
    unread: boolean;
}

/** What this account wrote, also as a guest before signing in: news first, then the newest. */
export async function myNotes(userId: string): Promise<MyNote[]> {
    const rows = await prisma.gameNote.findMany({
        where: { player: { OR: [{ userId }, { mergedInto: { userId } }] } },
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: {
            id: true, gameSlug: true, kind: true, body: true, createdAt: true, changedAt: true, seenAt: true,
            idea: { select: { id: true, title: true, titleEn: true, status: true, changedAt: true, update: { select: { id: true, title: true } } } },
        },
    });
    return rows
        .map((n) => ({
            id: n.id.toString(),
            gameSlug: n.gameSlug,
            kind: n.kind as TagKind,
            body: n.body,
            createdAt: n.createdAt.toISOString(),
            idea: n.idea ? { id: n.idea.id.toString(), title: n.idea.title, titleEn: n.idea.titleEn, status: n.idea.status as IdeaStatus, update: n.idea.update ? { id: n.idea.update.id.toString(), title: n.idea.update.title } : null } : null,
            unread: [n.changedAt, n.idea?.changedAt].some((at) => Boolean(at && at > n.seenAt)),
        }))
        .sort((a, b) => Number(b.unread) - Number(a.unread));
}
