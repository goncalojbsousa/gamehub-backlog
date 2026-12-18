import type { Metadata } from 'next';

/** Not for search engines: private, account or tool pages (reports/seo/README.md). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function NoIndexLayout({ children }: { children: React.ReactNode }) {
    return children;
}
