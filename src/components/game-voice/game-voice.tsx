/**
 * "Góp ý cùng Chip" for one game (docs/nghiep-vu/95-gop-y-theo-game.md §3): tags anyone can tap, the
 * team's ideas with "+1", and the strip "Bản mới ngày dd/mm: đã làm theo N góp ý". Server components,
 * for the game page and for a guide under /news:
 *
 *   <GameVoiceStrip gameSlug="g9k-pond-drop" gameTitle="…" locale={locale} />   near the top
 *   <GameVoice gameSlug="g9k-pond-drop" gameTitle="…" locale={locale} />        under the text
 *
 * Both draw nothing when there is nothing to say or the database cannot answer. Never inside the game
 * frame (P15). Only totals and the team's own words: no names, no player's text (A7);
 * what a player writes here is private and never comes back to a page (doc 95 §3.2).
 */
import Link from '@/src/components/locale-link';
import { playHref } from '@/src/components/play/play-extras';
import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { voiceCopy } from '@/src/lib/game-voice/copy';
import { doneStrip, isOpenIdea, teamWords } from '@/src/lib/game-voice/rules';
import { gameVoice } from '@/src/lib/game-voice/server';
import { tagWords } from '@/src/lib/game-voice/tags';
import { VoiceIsland } from './voice-island';
import { VoiceParts, type VoiceView } from './voice-parts';

interface Props {
    gameSlug: string;
    gameTitle: string;
    locale: LocaleCode;
}

/** Few taps say little: the favourite is named only from this many. */
const FAVOURITE_FROM = 5;

export async function GameVoice({ gameSlug, gameTitle, locale }: Props) {
    const voice = await gameVoice(gameSlug);
    if (!voice?.tags.length) return null;
    const c = voiceCopy(locale);
    const view: VoiceView = {
        game: gameSlug,
        title: gameTitle,
        studio: voice.studio,
        build: voice.build,
        lang: locale,
        c,
        tags: voice.tags.map((t) => ({ id: t.id, kind: t.kind, words: tagWords(locale, t), count: t.count })),
        ideas: voice.ideas.map((i) => ({
            id: i.id,
            title: teamWords(locale, i.title, i.titleEn),
            status: i.status,
            open: isOpenIdea(i.status),
            // The reason belongs to "Đã cân nhắc, chưa làm"; one left from before is not shown.
            reason: i.status === 'DECLINED' && i.reason ? teamWords(locale, i.reason, i.reasonEn) : null,
            votes: i.votes,
            update: i.update ? { id: i.update.id, title: i.update.title, href: `${localePath('/feedback/updates', locale)}#u${i.update.id}` } : null,
        })),
    };
    const best = view.tags.filter((t) => t.kind === 'LIKE').sort((a, b) => b.count - a.count)[0];
    return (
        <section id="feedback" data-testid="game-voice" aria-labelledby="game-voice-title" className="scroll-mt-24 rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
            <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/chip-fox/chip-wave.svg" alt="" width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 shrink-0" />
                <div className="min-w-0">
                    <h2 id="game-voice-title" className="text-2xl font-bold text-color_text">{c.title}</h2>
                    <p className="text-sm text-color_text_sec">
                        {best && best.count >= FAVOURITE_FROM ? c.favourite.replace('{tag}', best.words).replace('{n}', String(best.count)) : c.lead}
                    </p>
                </div>
            </div>
            <VoiceIsland view={view}>
                <VoiceParts view={view} />
            </VoiceIsland>
        </section>
    );
}

/** `play` is where "Chơi ngay" leads: the stage on the game's own page, the game page from a guide. */
export async function GameVoiceStrip({ gameSlug, gameTitle, locale, play }: Props & { play?: string }) {
    const strip = doneStrip((await gameVoice(gameSlug))?.ideas ?? [], new Date());
    if (!strip) return null;
    const c = voiceCopy(locale);
    return (
        <aside data-testid="game-voice-strip" aria-label={strip.title} className="flex flex-col gap-3 rounded-xl border border-emerald-500/50 bg-emerald-50 p-4 dark:bg-emerald-950/40 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
                <p className="font-semibold text-color_text">{c.strip.replace('{date}', strip.date).replace('{n}', String(strip.n))}</p>
                <Link href={`/feedback/updates#u${strip.updateId}`} className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent underline underline-offset-4">
                    {c.readUpdate}
                </Link>
            </div>
            <a href={play ?? localePath(playHref(gameSlug, gameTitle), locale)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-color_accent px-5 font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background">
                {c.play}
            </a>
        </aside>
    );
}
