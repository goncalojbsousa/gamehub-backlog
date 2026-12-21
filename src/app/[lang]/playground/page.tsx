import { PlaygroundHome } from './playground-home';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

// The page itself is drawn on the device, so it is built once and cached:
// no cookie is read here (the title stays in the default language, like /play).
export const generateMetadata = metadataFor((locale) => seoMetadata('playground', undefined, { locale }));

/**
 * /playground: "Tự làm game". Players draw small levels and share them by link;
 * studios test a build before sending it. Everything runs on the device.
 */
export default function PlaygroundPage() {
    return <PlaygroundHome />;
}
