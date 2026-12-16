import { Suspense } from 'react';
import { SITE_URL } from '@/src/lib/site';
import { InspectorView } from './inspector-view';

export const metadata = { title: 'Thử game trước khi gửi | Game9K', description: 'Dán link game HTML5 để xem trên khung điện thoại và kiểm tra trước khi gửi lên Game9K.' };

export default function Page() {
    return (
        <Suspense>
            <InspectorView site={SITE_URL} />
        </Suspense>
    );
}
