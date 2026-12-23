import { headers } from 'next/headers';
import type { PlayComboGame } from '@/src/data/playcombo';
import { findGame } from '@/src/lib/catalog/studio';
import type { ShareView } from './server';
import { newsPath, sharedNews } from '@/src/lib/news/articles';
import { NEWS_VI } from '@/src/lib/news/content/vi';
import { SEASON_PATH } from '@/src/lib/love-season/campaign';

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
/** The game a share link points at, built-in or from a studio. */
export async function shareGame(link: Pick<ShareView, 'gameSlug'> | null): Promise<PlayComboGame | null> {
    return link?.gameSlug ? ((await findGame(link.gameSlug)) ?? null) : null;
}

export async function shareCopy(link: ShareView | null): Promise<{ title: string; description: string; gameTitle: string | null }> {
    // An article of Tin của Chip: its own title and summary.
    const news = sharedNews(link);
    if (news) {
        const words = NEWS_VI[news.slug];
        return { title: words.title, description: words.dek, gameTitle: null };
    }
    const game = await shareGame(link);
    const name = link?.nickname ?? 'Bạn của bạn';
    const score = link?.score === null || link?.score === undefined ? null : link.score.toLocaleString('vi-VN');
    if (!link || !game) {
        return { title: 'Game9K — chơi ngay, không cần cài đặt', description: 'Hơn 1.970 game chọn lọc, chơi ngay trên trình duyệt.', gameTitle: null };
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
export function shareTarget(link: (Pick<ShareView, 'kind' | 'code' | 'gameSlug'> & Partial<Pick<ShareView, 'score'>>) | null): string {
    if (!link) return '/';
    const news = sharedNews({ kind: link.kind, score: link.score ?? null });
    if (news) return newsPath(news.slug);
    if (link.kind === 'CHALLENGE') return `/c/${link.code}`;
    if (link.kind === 'RECAP') return '/gamification';
    if (link.kind === 'JOURNEY') return '/journey';
    if (link.kind === 'ASTRO') return '/events#astro';
    if (link.kind === 'SEASON') return SEASON_PATH;
    if (link.kind === 'ORBIT') return '/journey/system/lab';
    if ((link.kind === 'GAME' || link.kind === 'RESULT') && link.gameSlug) return `/play/${link.gameSlug}`;
    return '/';
}
