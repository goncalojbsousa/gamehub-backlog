import type { Metadata } from 'next';
import { langParam } from '@/src/lib/seo/meta';
import { EducationPage, educationMetadata } from './education-page';

/** Every learning game, by subject; rebuilt with the shelves. */
export const revalidate = 600;

type Props = { params: Promise<{ lang?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return educationMetadata(null, langParam(await params));
}

export default async function Page({ params }: Props) {
    return <EducationPage subject={null} locale={langParam(await params)} />;
}
