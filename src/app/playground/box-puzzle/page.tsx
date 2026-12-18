import { pageMeta } from '@/src/lib/seo/meta';
import { SokobanView } from './sokoban-view';

export const metadata = pageMeta({
    title: 'Vẽ màn đẩy hộp',
    description: 'Tự vẽ màn đẩy hộp ngay trên trình duyệt, giải thử, rồi gửi link thách bạn bè giải trong ít bước hơn. Miễn phí, không cài đặt.',
    path: '/playground/box-puzzle',
});

/** A search parameter as one string (the first one when the link repeats it). */
function one(v: string | string[] | undefined): string | null {
    return (Array.isArray(v) ? v[0] : v) ?? null;
}

/** Read on the server (not useSearchParams), so the editor and a shared level are in the first HTML instead of an empty page. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
    const q = await searchParams;
    return <SokobanView m={one(q.m)} t={one(q.t)} />;
}
