import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { GAME_QUIZZES } from '@/src/data/quiz/games';
import { quizGames, quizPath } from '@/src/lib/quiz/catalog';
import { serverT } from '@/src/lib/i18n/server-t';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { LocaleCode } from '@/src/constants/locales';

/** What one quiz needs on the daily page and on its own page. Questions exist in vi and en. */
export function quizRunProps(gameId: string, locale: LocaleCode) {
    const lang = locale === 'vi' ? 'vi' : 'en';
    const t = serverT(locale);
    return {
        gameId,
        questions: GAME_QUIZZES[gameId][lang],
        quizCopy: { ...WIKI_COPY[lang].quiz, invite: t('chipQuiz.invite') },
        copy: { share: t('chipQuiz.share'), copied: t('chipQuiz.copied'), next: t('chipQuiz.next'), score: t('chipQuiz.score'), everyone: t('chipQuiz.everyone') },
        locale,
        path: localePath(quizPath(gameId), locale),
        order: quizGames().map((g) => ({ id: g.id, href: quizPath(g.id) })),
    };
}
