import type { Metadata } from 'next';
import { translations } from '@/src/constants/translations';
import { defaultLocale } from '@/src/constants/locales';
import { PlaygroundHome } from './playground-home';

// The page itself is drawn on the device, so it is built once and cached:
// no cookie is read here (the title stays in the default language, like /play).
const t = translations[defaultLocale];
export const metadata: Metadata = {
    title: `${t['playground.title']} | Game9K`,
    description: t['playground.subtitle'],
};

/**
 * /playground: "Tự làm game". Players draw small levels and share them by link;
 * studios test a build before sending it. Everything runs on the device.
 */
export default function PlaygroundPage() {
    return <PlaygroundHome />;
}
