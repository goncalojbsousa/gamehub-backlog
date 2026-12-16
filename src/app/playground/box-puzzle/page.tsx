import { Suspense } from 'react';
import { SokobanView } from './sokoban-view';

export const metadata = { title: 'Vẽ màn đẩy hộp | Game9K', description: 'Tự vẽ màn đẩy hộp, giải thử rồi thách bạn bè giải trong ít bước hơn.' };

export default function Page() {
    return (
        <Suspense>
            <SokobanView />
        </Suspense>
    );
}
