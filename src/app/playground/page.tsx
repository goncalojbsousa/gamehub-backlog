import type { Metadata } from 'next';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations } from '@/src/constants/translations';
import { PlaygroundHome } from './playground-home';

export async function generateMetadata(): Promise<Metadata> {
    const t = translations[await localeFromCookie()];
    return {
        title: `${t['playground.title']} | Game9K`,
        description: t['playground.subtitle'],
    };
}

/**
 * /playground: "Tự làm game". Players draw small levels and share them by link;
 * studios test a build before sending it. Everything runs on the device.
 */
export default function PlaygroundPage() {
    return <PlaygroundHome />;
}
