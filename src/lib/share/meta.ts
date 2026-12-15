import { headers } from 'next/headers';
import { getPlayComboGame } from '@/src/data/playcombo-games';
import type { ShareView } from './server';

/** Absolute base URL of this request, for Open Graph tags on custom domains. */
export async function requestBase(): Promise<URL> {
    const h = await headers();
    const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000';
    const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
    return new URL(`${proto}://${host}`);
}

/**
 * Preview text for a share link, in Vietnamese: link crawlers (Zalo,
 * Facebook) send no language, and Vietnam is the first market.
 */
export function shareCopy(link: ShareView | null): { title: string; description: string; gameTitle: string | null } {
    const game = link?.gameSlug ? getPlayComboGame(link.gameSlug) : null;
    const name = link?.nickname ?? 'Bạn của bạn';
    const score = link?.score === null || link?.score === undefined ? null : link.score.toLocaleString('vi-VN');
    if (!link || !game) {
        return { title: 'Game9K — chơi ngay, không cần cài đặt', description: 'Hơn 400 game chọn lọc, chơi ngay trên trình duyệt.', gameTitle: null };
    }
    if (link.kind === 'CHALLENGE' && score) {
        return { title: `${name} thách bạn: ${score} điểm ở ${game.title}`, description: 'Bạn vượt được không? Chơi ngay trên Game9K, không cần cài đặt.', gameTitle: game.title };
    }
    if (link.kind === 'RESULT' && score) {
        return { title: `${score} điểm ở ${game.title}`, description: `${name} vừa chơi ${game.title} trên Game9K. Thử ngay, không cần cài đặt.`, gameTitle: game.title };
    }
    return { title: `${game.title} — chơi ngay trên Game9K`, description: 'Chơi ngay trên trình duyệt, không cần cài đặt.', gameTitle: game.title };
}

/** Where a share link leads once the visit is recorded. */
export function shareTarget(link: Pick<ShareView, 'kind' | 'code' | 'gameSlug'> | null): string {
    if (!link) return '/';
    if (link.kind === 'CHALLENGE') return `/c/${link.code}`;
    if (link.kind === 'RECAP') return '/gamification';
    if ((link.kind === 'GAME' || link.kind === 'RESULT') && link.gameSlug) return `/play/${link.gameSlug}`;
    return '/';
}
