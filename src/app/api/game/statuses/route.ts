'use server'

import { NextResponse } from 'next/server';
import { checkIsAuthenticated } from '@/src/lib/auth/checkIsAuthenticated';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { targetKey } from '@/src/lib/gameTarget';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * Input validation schema for multiple game status requests.
 */
const inputSchema = z.object({
  playComboIds: z.array(z.string().max(64)).max(100).optional(),
});

/**
 * POST endpoint for getting multiple game statuses at once
 * Allows authenticated users to get their status for multiple games efficiently
 *
 * The response map is keyed by target (`play:epicduck`).
 *
 * @param request - The incoming HTTP request containing game IDs
 * @returns JSON response with game statuses or error message
 */
export async function POST(request: Request) {
  const banned = await refuseBanned();
  if (banned) return banned;
  // Verify user authentication before processing request
  const isAuthenticated = await checkIsAuthenticated();
  if (!isAuthenticated) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  // Skip rate limiting for internal API calls
  // This API is called by our own components, not external clients

  // Parse and validate request body
  const body = await request.json();
  const validatedInput = inputSchema.parse(body);

  const playComboIds = validatedInput.playComboIds ?? [];

  if (playComboIds.length === 0) {
    return NextResponse.json({ statusMap: {} }, { status: 200 });
  }

  // Get current user ID from session
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rows = await prisma.userGameStatus.findMany({
      where: {
        userId: userId as string,
        source: 'PLAYCOMBO',
        playComboId: { in: playComboIds },
      },
      select: {
        playComboId: true,
        status: true,
      },
    });

    // Create a map for quick lookup
    const statusMap = rows.reduce((acc, row) => {
      if (row.playComboId) acc[targetKey({ source: 'PLAYCOMBO', playComboId: row.playComboId })] = row.status;
      return acc;
    }, {} as Record<string, string>);

    // Return successful response with status map
    return NextResponse.json({ statusMap }, { status: 200 });
  } catch (error) {
    console.error('Error fetching multiple game statuses:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
