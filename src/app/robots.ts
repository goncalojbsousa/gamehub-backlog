import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/src/lib/site';
import { robotsFor } from '@/src/lib/seo/robots';

/** GET /robots.txt — see src/lib/seo/robots.ts. */
export default function robots(): MetadataRoute.Robots {
    return robotsFor(SITE_URL);
}
