import { NextResponse } from 'next/server';
import { getPlayComboGame } from '@/src/data/playcombo-games';
import { challengeProgress, ensureDailyChallenge, recentActiveDays } from '@/src/lib/daily/server';
import { optionalWriter, progressSnapshot } from '@/src/lib/player/server';

/**
 * GET /api/daily — today's challenge (B3), and when the request carries a
 * player (guest headers or session), that player's progress on it, streak
 * and the last 7 days. Picks the day's challenge on first read if an admin
 * scheduled none.
 */
export async function GET(request: Request) {
    try {
        const challenge = await ensureDailyChallenge();
        if (!challenge) {
            return NextResponse.json({ challenge: null }, { headers: { 'Cache-Control': 'private, no-store' } });
        }
        const game = getPlayComboGame(challenge.gameSlug);
        const writer = await optionalWriter(request);
        const [progress, week, snapshot] = writer
            ? await Promise.all([
                  challengeProgress(writer.playerId, challenge),
                  recentActiveDays(writer.playerId, challenge.day),
                  progressSnapshot(writer.playerId),
              ])
            : [null, null, null];
        return NextResponse.json(
            {
                challenge,
                game: game ? { id: game.id, title: game.title, image: game.image, category: game.category } : null,
                progress,
                week,
                streak: snapshot ? { current: snapshot.currentStreak, longest: snapshot.longestStreak } : null,
            },
            { headers: { 'Cache-Control': 'private, no-store' } }
        );
    } catch (error) {
        console.error('daily challenge read failed', error);
        return NextResponse.json({ error: 'Internal Server Error', code: 'daily.error' }, { status: 500 });
    }
}
