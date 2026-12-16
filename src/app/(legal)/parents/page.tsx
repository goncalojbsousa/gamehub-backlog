import { ParentsPage } from './parents-view';
import { expertVerifiedSlugs } from '@/src/lib/expert/verified';

export const metadata = {
    title: 'Dành cho phụ huynh | Game9K',
    description: 'Con chơi game gì trên Game9K, chơi bao lâu, ai liên lạc được với con, và ba mẹ làm được gì.',
};

/** Static, refreshed every 10 minutes like the expert-verified list it counts (doc 20 §4). */
export const revalidate = 600;

export default async function Page() {
    // A failed read answers [] (see verified.ts): the page then keeps its plain sentence.
    const verified = (await expertVerifiedSlugs()).length;
    return <ParentsPage verifiedGames={verified} />;
}
