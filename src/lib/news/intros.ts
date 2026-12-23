/**
 * "Lời giới thiệu soạn sẵn" (docs/nghiep-vu/94-tin-cua-chip.md, mục 3): the seven ready-made messages that go
 * with a shared article, filled on the server from the article's own words. `{link}` stays in the text: the
 * share buttons put their own /s/<code> there. A template whose words the article does not have is left out.
 */
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';
import type { ServerT } from '@/src/lib/i18n/server-t';
import type { ShareIntro } from '@/src/lib/share/intro';
import type { NewsMeta } from './articles';
import { newsGameTitle, newsLang, newsText } from './read';

/** Topics that are also a school subject; the others need `share.topic` and `share.subject`. */
const SUBJECT_TOPICS: readonly string[] = ['body', 'plants', 'chemistry', 'microbes'];

/** Exactly one question mark at the end. */
export const asQuestion = (s: string): string => `${s.trim().replace(/[\s?？!.…:]+$/u, '')}?`;
const asSentence = (s: string): string => (/[.!?…。！？।؟]$/u.test(s.trim()) ? s.trim() : `${s.trim()}.`);
const firstSentence = (s: string): string => s.split(/(?<=[.!?])\s/u)[0];

/** The question of an article without `share.question`: a title or a dare that asks one, else none. */
const questionIn = (...lines: string[]): string | undefined =>
    lines.flatMap((l) => l.split(/(?<=[.!?])\s/u)).find((l) => l.trim().endsWith('?'));

/** `en`: the English catalogue, for the templates made of whole sentences of the article in the ten languages without one. */
export function newsIntros(news: NewsMeta, locale: LocaleCode, t: ServerT, en: ServerT): ShareIntro[] {
    const own = newsLang(locale) === locale;
    const text = newsText(news, locale);
    const share = text.share ?? {};
    const game = newsGameTitle(news, t);
    const health = news.health || news.topic === 'body';
    const topic = health ? 'body' : news.topic;
    const label = SUBJECT_TOPICS.includes(topic) ? t(`news.topic.${topic}` as TranslationKey) : undefined;
    const card = own ? null : news.cards[locale as keyof NewsMeta['cards']];
    const line = card ?? share.oneLiner ?? firstSentence(text.dek);
    const question = share.question ?? questionIn(text.title, text.dare);
    const tips = share.tips ?? text.tips.slice(0, 3);

    const fill = (no: number, params: Record<string, string | null | undefined>, say: ServerT = t): ShareIntro[] => {
        if (Object.values(params).some((v) => !v)) return [];
        return [{ no, name: t(`news.introName.${no}` as TranslationKey), text: say(`news.intro.${no}` as TranslationKey, params as Record<string, string>) }];
    };
    return [
        // Ten languages have one translated line per article: it opens the message, and no summary repeats it.
        ...fill(1, { game, hook: card ?? share.hook ?? text.story[0], summary: card ? '\n' : (share.summary ?? text.dek) }).map((x) => ({ ...x, text: x.text.replace(/\n{3,}/g, '\n\n') })),
        ...fill(2, { question: question && asQuestion(question) }, own ? t : en),
        ...fill(3, { game, topic: (own && share.topic) || label }).map((x) => (health ? { ...x, text: `${x.text}\n${t('news.introHealth')}` } : x)),
        ...fill(4, { game, title: text.title, subject: (own && share.subject) || label }),
        ...fill(5, { game: own ? game : newsGameTitle(news, en), tip1: tips[0], tip2: tips[1], tip3: tips[2] }, own ? t : en),
        ...fill(6, { title: text.title }),
        ...fill(7, { game, line: asSentence(line) }),
    ];
}
