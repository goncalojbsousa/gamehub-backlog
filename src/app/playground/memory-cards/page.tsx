import { Suspense } from 'react';
import { MemoryView } from './memory-view';

export const metadata = { title: 'Bộ lật thẻ của tôi | Game9K', description: 'Chọn hình bạn thích, tạo bộ lật thẻ trí nhớ và gửi link cho bạn bè.' };

export default function Page() {
    return (
        <Suspense>
            <MemoryView />
        </Suspense>
    );
}
