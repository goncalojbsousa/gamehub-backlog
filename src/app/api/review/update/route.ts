'use server';

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { validateReviewContent } from '@/src/utils/sanitizeReview';
import { ERROR_KEYS, reviewContentErrorCode } from '@/src/constants/errorCodes';
import { targetFrom } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';
import { refuseBanned } from '@/src/lib/auth/active-user';


const updateReviewSchema = z
  .object({
    gameId: z.number().int().positive().optional(),
    playComboId: z.string().max(64).optional(),
    rating: z.number().int().min(1).max(5),
    content: z.string().max(2000, "Review content cannot exceed 2000 characters").optional()
  })
  .refine((value) => (value.gameId === undefined) !== (value.playComboId === undefined), {
    message: 'Exactly one of gameId or playComboId is required',
  });

export async function PUT(request: Request) {
  const banned = await refuseBanned();
  if (banned) return banned;
  try {
    // Get user ID from session
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized', code: ERROR_KEYS.UNAUTHORIZED }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const validatedData = updateReviewSchema.parse(body);

    // Validate and sanitize review content
    if (validatedData.content) {
      const validation = validateReviewContent(validatedData.content);
      if (!validation.isValid) {
        return NextResponse.json({ 
          error: 'Invalid review content',
          code: ERROR_KEYS[reviewContentErrorCode(validation.errors)],
          details: validation.errors 
        }, { status: 400 });
      }
      validatedData.content = validation.sanitizedContent;
    }

    const target = targetFrom(validatedData);
    if (!target || (target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId)))) {
      return NextResponse.json({ error: 'Unknown game', code: ERROR_KEYS.VALIDATION }, { status: 400 });
    }

    // Check if user has a review for this game
    const existingReview =
      target.source === 'IGDB'
        ? await prisma.review.findUnique({
            where: { userId_gameId: { userId: userId, gameId: target.gameId } },
          })
        : await prisma.review.findFirst({
            where: { userId: userId, playComboId: target.playComboId },
            select: { id: true },
          });

    if (!existingReview) {
      return NextResponse.json({ error: 'Review not found', code: ERROR_KEYS.REVIEW_NOT_FOUND }, { status: 404 });
    }

    // Update the review (addressed by primary key, so both catalogues work)
    const review = await prisma.review.update({
      where: {
        id: existingReview.id
      },
      data: {
        rating: validatedData.rating,
        content: validatedData.content,
        isEdited: true
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true
          }
        }
      }
    });

    return NextResponse.json(review, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', code: ERROR_KEYS.VALIDATION, details: error.issues }, { status: 400 });
    }
    
    console.error('Error updating review:', error);
    return NextResponse.json({ error: 'Internal Server Error', code: ERROR_KEYS.GENERIC }, { status: 500 });
  }
} 