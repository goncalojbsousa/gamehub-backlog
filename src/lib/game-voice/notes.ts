/**
 * What players write about a game, in private (docs/nghiep-vu/95-gop-y-theo-game.md §3.2; owner 23/12/2026:
 * everyone may write, children and guests included, and only Game9K admins read it). A studio never reads
 * these rows: an admin passes a sentence on, as it is, with a note, or several at once, and the studio gets a
 * copy (GameStudioNote) from "Admin Game9K" with nothing in it that leads back to the player.
 * No public page may import this module: tests/player/game-notes.test.ts checks who does.
 */
import { createHmac } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';
import { maskPersonal } from './mask';
import { tapsAndIdeas, refused, studioGame, type TapError } from './db';
import { NOTE_KEEP_DAYS, NOTE_MAX, type IdeaStatus, type NoteInput, type SendInput, type TagKind, type VoiceIdea, type VoiceTag } from './rules';

/** "a3f91c": the same writer to an admin, without the player id itself. A note without a player has its own. */
function writerCode(playerId: string | null, noteId: bigint): string {
    return createHmac('sha256', process.env.AUTH_SECRET ?? '').update(`g9k-note:${playerId ?? `note-${noteId}`}`).digest('hex').slice(0, 6);
}

/** Rows past their time are not read even if the nightly job has not run. */
const kept = () => ({ createdAt: { gt: new Date(Date.now() - NOTE_KEEP_DAYS * 86_400_000) } });

/** The nightly job: what players wrote is deleted after NOTE_KEEP_DAYS. Returns how many. */
export async function purgeOldNotes(): Promise<number> {
    return (await prisma.gameNote.deleteMany({ where: { createdAt: { lte: new Date(Date.now() - NOTE_KEEP_DAYS * 86_400_000) } } })).count;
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

export interface AdminNote {
    id: string;
    gameSlug: string;
    kind: TagKind;
    body: string;
    lang: string | null;
    version: string | null;
    code: string;
    createdAt: string;
    sentAt: string | null;
    ideaId: string | null;
}

/** For admins: the newest of one game, or of every game. */
export async function adminNotes(gameSlug: string | null): Promise<AdminNote[]> {
    const rows = await prisma.gameNote.findMany({
        where: { ...kept(), ...(gameSlug ? { gameSlug } : {}) },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: { id: true, gameSlug: true, kind: true, body: true, lang: true, version: true, createdAt: true, sentAt: true, ideaId: true, playerId: true, player: { select: { mergedIntoId: true } } },
    });
    return rows.map((n) => ({
        id: n.id.toString(),
        gameSlug: n.gameSlug,
        kind: n.kind as TagKind,
        body: n.body,
        lang: n.lang,
        version: n.version,
        // A guest who later signed in stays the same "Game thủ #…".
        code: writerCode(n.player?.mergedIntoId ?? n.playerId, n.id),
        createdAt: n.createdAt.toISOString(),
        sentAt: n.sentAt?.toISOString() ?? null,
        ideaId: n.ideaId?.toString() ?? null,
    }));
}

/** Link a note to an idea of the same game, or unlink it. */
export async function linkNote(id: string, ideaId: string | null): Promise<{ ok: true } | { ok: false; error: TapError }> {
    try {
        await prisma.gameNote.update({ where: { id: BigInt(id) }, data: { ideaId: ideaId === null ? null : BigInt(ideaId) }, select: { id: true } });
        return { ok: true };
    } catch (error) {
        return refused(error);
    }
}

/** Delete what a player wrote. A copy the studio already received stays. */
export async function deleteNote(id: string): Promise<boolean> {
    return (await prisma.gameNote.deleteMany({ where: { id: BigInt(id) } })).count > 0;
}

/**
 * Pass notes on to the studio of the game, in one go or not at all: null when the game has no studio, a note
 * is not of this game, or one was sent already (a double click sends once). Personal details are covered once
 * more, in the admin's own words too.
 */
export async function sendToStudio({ game, items, note }: SendInput): Promise<number | null> {
    const studioId = (await studioGame(game))?.studioId;
    if (!studioId) return null;
    const ids = items.map((i) => BigInt(i.id));
    try {
        return await prisma.$transaction(async (tx) => {
            const claimed = await tx.gameNote.updateMany({ where: { id: { in: ids }, gameSlug: game, sentAt: null }, data: { sentAt: new Date() } });
            if (claimed.count !== ids.length) throw new NotSendable();
            const rows = await tx.gameNote.findMany({ where: { id: { in: ids } }, orderBy: { id: 'asc' }, select: { id: true, kind: true, body: true, lang: true, buildNumber: true, version: true } });
            await tx.gameStudioNote.createMany({
                data: rows.map(({ id, body, ...n }) => ({
                    ...n,
                    studioId,
                    gameSlug: game,
                    body: maskPersonal(items.find((i) => i.id === id.toString())?.text ?? body).text.slice(0, NOTE_MAX),
                    adminNote: note && maskPersonal(note).text,
                })),
            });
            return rows.length;
        });
    } catch (error) {
        if (error instanceof NotSendable) return null;
        throw error;
    }
}
class NotSendable extends Error {}

export interface StudioFeedbackGame { slug: string; title: string; notes: number }

/** The games of these studios, with how many notes an admin sent about each. */
export async function studioGames(studioIds: string[]): Promise<StudioFeedbackGame[]> {
    if (!studioIds.length) return [];
    return prisma.$queryRaw`
        SELECT c."slug", c."title", (SELECT count(*) FROM "GameStudioNote" n WHERE n."gameSlug" = c."slug" AND n."studioId" = c."studioId")::int AS notes
          FROM "CatalogGame" c WHERE c."studioId" = ANY(${studioIds}::uuid[]) ORDER BY 3 DESC, c."title"`;
}

export interface StudioNoteView {
    id: string;
    kind: TagKind;
    body: string;
    adminNote: string | null;
    lang: string | null;
    version: string | null;
    /** The day it was sent, YYYY-MM-DD in Vietnam. */
    day: string;
}

export interface StudioFeedback {
    /** Version of the build players get now. */
    version: string | null;
    tags: VoiceTag[];
    ideas: VoiceIdea[];
    notes: StudioNoteView[];
}

/** One game for its own studio, or null when it is not a game of these studios. Only copies an admin sent. */
export async function studioFeedback(gameSlug: string, studioIds: string[]): Promise<StudioFeedback | null> {
    const game = await studioGame(gameSlug);
    if (!game?.studioId || !studioIds.includes(game.studioId)) return null;
    const [{ tags, ideas }, rows] = await Promise.all([
        tapsAndIdeas(gameSlug),
        prisma.gameStudioNote.findMany({ where: { gameSlug, studioId: game.studioId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 200 }),
    ]);
    return {
        version: game.version,
        tags,
        ideas,
        notes: rows.map((n) => ({
            id: n.id.toString(),
            kind: n.kind as TagKind,
            body: n.body,
            adminNote: n.adminNote,
            lang: n.lang,
            version: n.version,
            day: new Date(n.createdAt.getTime() + 7 * 3_600_000).toISOString().slice(0, 10),
        })),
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
        where: { ...kept(), player: { OR: [{ userId }, { mergedInto: { userId } }] } },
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
