'use server';

import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { headers } from 'next/headers';
import { checkIsAuthenticated } from '@/src/lib/auth/checkIsAuthenticated';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { prisma } from '@/src/lib/prisma';
import { targetFrom, targetData } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';
import { recordEvent } from '@/src/lib/gamification/award';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * Input validation schema for game status updates.
 *
 * A target is either an IGDB id or an arcade slug - never both. The refine()
 * rejects a body carrying the two at once rather than silently preferring one,
 * because "which game did I just add to my backlog" must not depend on key order.
 */
const inputSchema = z
  .object({
    gameId: z.number().int().positive().optional(),
    playComboId: z.string().max(64).optional(),
    status: z.string().max(20),
  })
  .refine((value) => (value.gameId === undefined) !== (value.playComboId === undefined), {
    message: 'Exactly one of gameId or playComboId is required',
  });

/**
 * POST endpoint for updating user game status
 * Allows authenticated users to update their progress and status for games
 * from either catalogue (IGDB backlog or the PlayCombo arcade).
 *
 * @param request - The incoming HTTP request containing game status data
 * @returns JSON response with updated game status or error message
 */
export async function POST(request: Request) {
  const banned = await refuseBanned();
  if (banned) return banned;
  // Verify user authentication before processing request
  const isAuthenticated = await checkIsAuthenticated();
  if (!isAuthenticated) {
    redirect("/auth/sign-in");
  }

  // Extract client IP address for rate limiting
  const headersList = await headers();
  const clientIp = headersList.get('x-forwarded-for') || 'unknown';

  // Validate IP address format and presence
  if (typeof clientIp !== 'string') {
    throw new Error('Access temporarily blocked. Try again later.');
  }

  if (clientIp === 'unknown') {
    throw new Error('Access temporarily blocked. Try again later.');
  }

  // Check rate limiting to prevent abuse
  if (!(await checkRateLimit(clientIp))) {
    throw new Error('Rate limit exceeded. Try again later.');
  }

  // Parse and validate request body
  const body = await request.json();
  const validatedInput = inputSchema.parse(body);

  // Get current user ID from session
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  // Arcade slugs are checked against the shipped catalogue, so an unknown id
  // cannot create a row for a game the site has no page for.
  const target = targetFrom(validatedInput);
  if (!target || (target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId)))) {
    return NextResponse.json({ message: 'Unknown game' }, { status: 400 });
  }

  try {
    // IGDB rows use Prisma's composite key. Arcade rows are matched by hand:
    // their uniqueness comes from a *partial* index (playComboId IS NOT NULL),
    // which Prisma cannot express as @@unique, so there is no generated key to
    // hand to upsert().
    let result;
    if (target.source === 'IGDB') {
      result = await prisma.userGameStatus.upsert({
        where: { userId_gameId: { userId: userId as string, gameId: target.gameId } },
        update: { status: validatedInput.status, updatedAt: new Date() },
        create: {
          userId: userId as string,
          status: validatedInput.status,
          ...targetData(target),
        },
      });
    } else {
      const existing = await prisma.userGameStatus.findFirst({
        where: { userId: userId as string, playComboId: target.playComboId },
        select: { id: true },
      });
      result = existing
        ? await prisma.userGameStatus.update({
            where: { id: existing.id },
            data: { status: validatedInput.status, updatedAt: new Date() },
          })
        : await prisma.userGameStatus.create({
            data: {
              userId: userId as string,
              status: validatedInput.status,
              ...targetData(target),
            },
          });
    }

    // XP/HP: award from the verified transition, not from anything the client
    // sent. The award is best-effort - a ledger hiccup must not fail the status
    // save - and idempotent, so a retry or a double-click pays at most once.
    if (validatedInput.status === 'Playing' || validatedInput.status === 'Played') {
      try {
        await recordEvent({
          userId: userId as string,
          type: validatedInput.status === 'Playing' ? 'GAME_STARTED' : 'GAME_COMPLETED',
          target,
        });
      } catch (awardError) {
        console.error('Gamification award failed (status still saved):', awardError);
      }
    }

    // Return successful response with updated data
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Error updating game status:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
