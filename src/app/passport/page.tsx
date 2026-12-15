import type { Metadata } from 'next';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations } from '@/src/constants/translations';
import { PassportView } from './passport-view';

export async function generateMetadata(): Promise<Metadata> {
    const t = translations[await localeFromCookie()];
    return {
        title: `${t['passport.title']} | Game9K`,
        description: t['meta.description'],
    };
}

/**
 * /passport — the Explorer Passport (design S8).
 *
 * Static shell like /search: everything on it is device-local or read from
 * the existing gamification endpoint, so there is no per-request data and
 * no reason to force-dynamic. Signed-out visitors see their own journey —
 * the passport never compares one child with another (charter §8: no
 * public leaderboard for minors).
 */
export default function PassportPage() {
    return <PassportView />;
}
