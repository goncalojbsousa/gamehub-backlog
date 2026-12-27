import Link from '@/src/components/locale-link';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { QuizHub } from '@/src/components/quiz/quiz-hub';
import { QuizRun } from '@/src/components/quiz/quiz-run';
import { dailyQuizGame } from '@/src/lib/quiz/daily';
import { QUIZ_GROUPS, quizGames, quizGroupOf, quizPath, type QuizGroup } from '@/src/lib/quiz/catalog';
import { quizRunProps } from './run-props';
import { ownGames } from '@/src/data/own-games';
import { categoryLabel, gameTitle } from '@/src/data/playcombo';
import { coverThumb } from '@/src/lib/quiz/cover';
import { GAME_QUIZZES } from '@/src/data/quiz/games';
import { playPath } from '@/src/data/play-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import type { WikiLang } from '@/src/lib/wiki/types';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipQuiz', undefined, { locale }));

/** The day's quiz changes once a Vietnam day; rebuilt every hour, same for everybody all day. */
export const revalidate = 3600;

interface PageProps {
    params: Promise<{ lang?: string }>;
}

/**
 * "Chip đố bạn" 24/7 (doc 118): the day's quiz, one game picked at random per
 * Vietnam day, the same for everybody who opens it that day (src/lib/quiz/daily.ts).
 * The quiz itself is the shared one of that game, so the page, the game's wiki
 * page, its news article and its play page all ask the same questions. Below it,
 * the hub of every quiz, each with its own address (/chip/quiz/[id]).
 */
export default async function ChipQuizPage({ params }: PageProps) {
    const locale = langParam(await params);
    const lang: WikiLang = locale === 'vi' ? 'vi' : 'en';
    const t = serverT(locale);
    const today = dailyQuizGame(new Date());
    const game = today ? ownGames.find((g) => g.id === today.gameId) : undefined;
    const cards = quizGames().map((g) => ({
        id: g.id,
        href: quizPath(g.id),
        title: gameTitle(g, t),
        image: coverThumb(g.image),
        group: quizGroupOf(g.category),
        count: GAME_QUIZZES[g.id][lang].length,
    }));
    const groupName = (id: QuizGroup) => (id === 'other' ? t('chipQuiz.other') : categoryLabel(id, t));
    const groups = [
        { id: 'all', label: t('chipQuiz.all') },
        ...QUIZ_GROUPS.map((id) => ({ id, label: groupName(id) })),
    ];

    const badge = {
        first: t('chipQuiz.badge.first'),
        ten: t('chipQuiz.badge.count').replace('{n}', '10'),
        thirty: t('chipQuiz.badge.count').replace('{n}', '30'),
        all: t('chipQuiz.badge.all'),
        perfect: t('chipQuiz.badge.perfect'),
        perfectTen: t('chipQuiz.badge.perfectMany').replace('{n}', '10'),
        ...(Object.fromEntries(QUIZ_GROUPS.map((id) => [id, t('chipQuiz.badge.group').replace('{group}', groupName(id))])) as Record<QuizGroup, string>),
    };

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/quiz" width="max-w-5xl px-3 sm:px-4 lg:px-8" />
            <div className="mx-auto w-full max-w-5xl px-3 pb-16 sm:px-4 lg:px-8">
                {today ? (
                    <>
                        <p className="mt-6 text-lg leading-relaxed text-color_text">{t('chipQuiz.lead')}</p>
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border_detail bg-color_sec p-4">
                            <p className="text-sm text-color_text_sec">
                                {t('chipQuiz.ofGame')}:{' '}
                                <strong className="font-semibold text-color_text">{game ? gameTitle(game, t) : today.gameId}</strong>
                            </p>
                            <Link
                                href={playPath(today.gameId)}
                                className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-4 py-2 text-sm font-bold text-white dark:text-background hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_text"
                            >
                                {t('chipQuiz.play')}
                            </Link>
                        </div>
                        <QuizRun key={today.gameId} {...quizRunProps(today.gameId, locale)} />
                    </>
                ) : (
                    <p className="mt-10 text-lg text-color_text_sec">{t('chipQuiz.empty')}</p>
                )}
                <QuizHub
                    cards={cards}
                    groups={groups}
                    locale={locale}
                    copy={{ title: t('chipQuiz.hubTitle'), progress: t('chipQuiz.progress'), local: t('chipQuiz.local'), done: t('chipQuiz.done'), questions: t('chipQuiz.questions'), points: t('chipQuiz.points'), badges: t('chipQuiz.badges'), average: t('chipQuiz.average'), attempts: t('chipQuiz.attempts'), earned: t('chipQuiz.earned'), badge }}
                />
            </div>
            <Footer />
        </main>
    );
}
