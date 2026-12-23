import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isEduSubject } from '@/src/data/education';
import { langParam } from '@/src/lib/seo/meta';
import { EducationPage, educationMetadata } from '../education-page';

/** /games/education/<subject>: cached, built on the first visit. */
export const revalidate = 600;
export function generateStaticParams(): Array<{ subject: string }> {
    return [];
}

type Props = { params: Promise<{ subject: string; lang?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const p = await params;
    return isEduSubject(p.subject) ? educationMetadata(p.subject, langParam(p)) : { robots: { index: false, follow: true } };
}

export default async function Page({ params }: Props) {
    const p = await params;
    if (!isEduSubject(p.subject)) notFound();
    return <EducationPage subject={p.subject} locale={langParam(p)} />;
}
