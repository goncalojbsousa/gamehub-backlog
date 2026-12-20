'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';

export async function GET(request: Request) {
  // EXTRACT TARGET AND USER ID FROM URL PARAMETERS
  const url = new URL(request.url);
  const userId = url.searchParams.get('userId');

  // A target is either an IGDB id or an arcade slug
  const target = targetFromSearchParams(url.searchParams);
  if (target && target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId))) {
    return NextResponse.json({ error: 'Unknown game' }, { status: 404 });
  }
  if (!target) {
    return NextResponse.json({ error: 'gameId or playComboId parameter is missing or invalid' }, { status: 400 });
  }

  // VALIDATE USER ID
  if (userId === null) {
    return NextResponse.json({ error: 'userId parameter is missing' }, { status: 400 });
  }
  
  const uuidSchema = z.string().uuid();
  try {
    uuidSchema.parse(userId);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid userId format' }, { status: 400 });
  }

  try {
    // FETCH USER GAME STATUS
    const status = await prisma.userGameStatus.findFirst({
      where: {
        userId: userId,
        ...targetWhere(target),
      },
      select: {
        status: true
      }
    });

    return NextResponse.json(status || null, { status: 200 });
  } catch (error) {
    console.error('Error fetching user game status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}