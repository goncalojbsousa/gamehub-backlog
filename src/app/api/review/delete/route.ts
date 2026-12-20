'use server';

import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { getUserRole } from '@/src/lib/auth/getUserRoleServerAction';
import { logAdminAction, AdminActions, getClientIP, getUserAgent } from '@/src/utils/adminLogger';
import { auth } from '@/src/lib/auth/authConfig';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { targetFromSearchParams, targetWhere } from '@/src/lib/gameTarget';
import { isPlayComboId } from '@/src/lib/gameTargetServer';
import { refuseBanned } from '@/src/lib/auth/active-user';


export async function DELETE(request: Request) {
  const banned = await refuseBanned();
  if (banned) return banned;
  try {
    // Get session for admin email
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized', code: ERROR_KEYS.UNAUTHORIZED }, { status: 401 });
    }

    // Get user ID from session
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized', code: ERROR_KEYS.UNAUTHORIZED }, { status: 401 });
    }

    // Get user role for admin verification
    const userRole = await getUserRole();
    const isAdmin = userRole === 'ADMIN';

    // Extract the target (IGDB id or arcade slug) from the URL
    const url = new URL(request.url);
    const target = targetFromSearchParams(url.searchParams);

    // Admins delete via reviewId, so a missing target is only fatal for them
    // when they have not supplied one either.
    if (target && target.source === 'PLAYCOMBO' && !(await isPlayComboId(target.playComboId))) {
      return NextResponse.json({ error: 'Unknown game' }, { status: 404 });
    }

    if (!target && !isAdmin) {
      return NextResponse.json({ error: 'gameId or playComboId parameter is missing or invalid' }, { status: 400 });
    }

    // Check if user has a review for this game (only for non-admin users)
    if (!isAdmin && target) {
      const existingReview = await prisma.review.findFirst({
        where: {
          userId: userId,
          ...targetWhere(target),
        },
      });

      if (!existingReview) {
        return NextResponse.json({ error: 'Review not found', code: ERROR_KEYS.REVIEW_NOT_FOUND }, { status: 404 });
      }
    }

    // Delete the review
    if (isAdmin) {
      // Admin can delete any review for this game
      // But we need to get the specific review ID from the request body
      let body;
      let reviewId;
      
      try {
        body = await request.json();
        reviewId = body.reviewId;
      } catch (error) {
        return NextResponse.json({ error: 'Invalid JSON in request body', code: ERROR_KEYS.JSON_BODY }, { status: 400 });
      }
      
      if (!reviewId) {
        return NextResponse.json({ error: 'Review ID is required for admin deletion' }, { status: 400 });
      }

      // Validate reviewId is a number
      const reviewIdNum = parseInt(reviewId, 10);
      if (isNaN(reviewIdNum)) {
        return NextResponse.json({ error: 'Invalid review ID format' }, { status: 400 });
      }
      
      // Get review details before deletion for logging
      const reviewToDelete = await prisma.review.findUnique({
        where: { id: reviewIdNum },
        include: { user: { select: { name: true, email: true } } }
      });
      
      if (!reviewToDelete) {
        return NextResponse.json({ error: 'Review not found', code: ERROR_KEYS.REVIEW_NOT_FOUND }, { status: 404 });
      }
      
      await prisma.review.delete({
        where: {
          id: reviewIdNum
        }
      });

      // Log the admin action
      // Validate adminId is a valid UUID before logging
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (userId && uuidRegex.test(userId)) {
        // For review deletion, we don't need to pass targetId since it's not a UUID
        await logAdminAction({
          action: AdminActions.REVIEW_DELETED,
          adminId: userId,
          adminEmail: session.user.email || 'unknown',
          targetType: 'REVIEW',
          details: `Review deleted by admin. User: ${reviewToDelete.user.name}, Game: ${reviewToDelete.playComboId ?? reviewToDelete.gameId}, Source: ${reviewToDelete.source}, Review ID: ${reviewId}`,
          ipAddress: getClientIP(request),
          userAgent: getUserAgent(request)
        });
      } else {
        console.warn('Invalid adminId format, skipping admin log. userId:', userId, 'type:', typeof userId);
      }
    } else {
      // Regular user can only delete their own review
      await prisma.review.deleteMany({
        where: {
          userId: userId,
          ...(target ? targetWhere(target) : {}),
        }
      });
    }

    return NextResponse.json({ message: 'Review deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting review:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 