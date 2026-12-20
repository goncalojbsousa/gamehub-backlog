import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Suspense } from 'react';
import { SITE_URL } from '@/src/lib/site';
import { EXAMPLE_PATH } from './example';
import { InspectorView } from './inspector-view';

export const metadata = { title: 'Thử game trước khi gửi | Game9K', description: 'Dán link game HTML5 để xem trên khung điện thoại và kiểm tra trước khi gửi lên Game9K.' };

export default function Page() {
    // The worked example is the game file itself, read when the page is built.
    const example = readFileSync(join(process.cwd(), 'public', EXAMPLE_PATH), 'utf8');
    return (
        <Suspense>
            <InspectorView site={SITE_URL} example={example} />
        </Suspense>
    );
}
