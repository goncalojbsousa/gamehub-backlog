import { llmsResponse } from '@/src/lib/seo/llms';

/** English only: the Vietnamese file is /llms.txt, the ten other languages have none (404). */
export const dynamic = 'force-static';
export const revalidate = 600;
export const dynamicParams = false;
export function generateStaticParams(): Array<{ lang: string }> {
    return [{ lang: 'en' }];
}

/** GET /en/llms.txt — see src/app/llms.txt/route.ts. */
export function GET(): Promise<Response> {
    return llmsResponse('en');
}
