import type { Metadata } from 'next';
import NotFoundView from '@/src/components/not-found-view';

/** A missing page: no canonical address (it would be "/_not-found"), never indexed. */
export const metadata: Metadata = {
    title: 'Không tìm thấy trang | Game9K',
    alternates: { canonical: null },
    robots: { index: false, follow: true },
};

export default function NotFound() {
    return <NotFoundView />;
}
