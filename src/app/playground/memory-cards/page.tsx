import { pageMeta } from '@/src/lib/seo/meta';
import { MemoryView } from './memory-view';

export const metadata = pageMeta({
    title: 'Bộ lật thẻ của tôi',
    description: 'Chọn hình bạn thích, tạo bộ lật thẻ trí nhớ của riêng mình rồi gửi link cho bạn bè cùng chơi. Miễn phí, không cài đặt.',
    path: '/playground/memory-cards',
});

/** A search parameter as one string (the first one when the link repeats it). */
function one(v: string | string[] | undefined): string | null {
    return (Array.isArray(v) ? v[0] : v) ?? null;
}

/** Read on the server (not useSearchParams), so the page is in the first HTML instead of an empty page. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const q = await searchParams;
    return <MemoryView e={one(q.e)} t={one(q.t)} />;
}
