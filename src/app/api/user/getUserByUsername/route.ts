import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkCanViewProfile } from '@/src/lib/auth/checkCanViewProfileServerAction';


export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    if (!username) {
      return NextResponse.json({ error: 'Username is required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        createdAt: true,
        isBanned: true,
        isProfilePublic: true,
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // QA 19/12/2026 (API-3): no role, and a private (every under-18) profile
    // shows only its public handle and picture, as the page does.
    const { isProfilePublic, ...rest } = user;
    if (!isProfilePublic && !(await checkCanViewProfile(user.username ?? ''))) {
      return NextResponse.json({ username: user.username, image: user.image, isProfilePublic: false });
    }
    return NextResponse.json({ ...rest, isProfilePublic });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 