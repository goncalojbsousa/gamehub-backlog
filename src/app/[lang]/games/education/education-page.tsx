import type { Metadata } from 'next';
import Link from '@/src/components/locale-link';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { PlayComboCard } from '@/src/components/play/playcombo-card';
import { playHref } from '@/src/components/play/play-extras';
import { ASTRONOMY_PATH, EDU_SUBJECTS, eduPath, type EduSubject } from '@/src/data/education';
import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT, type ServerT } from '@/src/lib/i18n/server-t';
import { breadcrumbJsonLd, itemListJsonLd, jsonLdText } from '@/src/lib/seo/jsonld';
import { pageMeta } from '@/src/lib/seo/meta';
import { educationGames } from '@/src/lib/shelves/education';

const titleOf = (subject: EduSubject | null, t: ServerT) => (subject ? `${t('edu.title')}: ${t(`edu.subject.${subject}`)}` : t('edu.title'));

/** Title, description and addresses of /games/education and of one subject. */
export function educationMetadata(subject: EduSubject | null, locale: LocaleCode): Metadata {
    const t = serverT(locale);
    return pageMeta({ title: titleOf(subject, t), description: `${subject ? `${t(`edu.subject.${subject}`)}. ` : ''}${t('seo.education.description')}`, path: eduPath(subject), locale });
}

const CHIP = 'inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent';
const OFF = 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover';

/** The list both pages draw: every subject under its own heading, or one subject. */
export async function EducationPage({ subject, locale }: { subject: EduSubject | null; locale: LocaleCode }) {
    const t = serverT(locale);
    const games = await educationGames();
    const groups = (subject ? [subject] : EDU_SUBJECTS).map((id) => ({ id, list: games.filter((g) => g.subject === id) })).filter((g) => g.list.length > 0);
    const at = (path: string) => localePath(path, locale);
    return (
        <main className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLdText([
                        itemListJsonLd(titleOf(subject, t), groups.flatMap((g) => g.list).map((g) => at(playHref(g.id, g.title)))),
                        breadcrumbJsonLd([{ name: 'Game9K', path: at('/') }, { name: t('edu.title'), ...(subject ? { path: at(eduPath()) } : {}) }, ...(subject ? [{ name: t(`edu.subject.${subject}`) }] : [])]),
                    ]),
                }}
            />
            <div className="container mx-auto px-4 py-6 lg:px-8">
                <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{titleOf(subject, t)}</h1>
                <p className="mt-1 max-w-2xl text-sm text-color_text_sec sm:text-base">{t('edu.line')}</p>
                <nav aria-label={t('edu.subjects')} className="mt-4 flex gap-2 overflow-x-auto scrollbar-hide">
                    {[null, ...EDU_SUBJECTS].map((s) => (
                        <Link key={s ?? 'all'} href={eduPath(s)} aria-current={s === subject ? 'page' : undefined} className={`${CHIP} ${s === subject ? 'border-color_accent bg-color_accent text-white dark:text-background' : OFF}`}>
                            {s ? t(`edu.subject.${s}`) : t('edu.all')}
                        </Link>
                    ))}
                    <Link href={ASTRONOMY_PATH} className={`${CHIP} ${OFF}`}>
                        {t('edu.astronomy')} ›
                    </Link>
                </nav>
                {groups.map(({ id, list }) => (
                    <section key={id} aria-label={t(`edu.subject.${id}`)} className="mt-6">
                        {subject ? null : <h2 className="mb-3 text-xl font-bold text-color_text">{t(`edu.subject.${id}`)}</h2>}
                        {id === 'health' ? <p className="mb-3 text-sm text-color_text_sec">{t('edu.healthNote')}</p> : null}
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                            {list.map((g) => (
                                <li key={g.id}>
                                    <PlayComboCard game={g} />
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
