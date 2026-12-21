/**
 * /leaderboard: every game with real scores, today's top 3 each.
 *
 * Look (owner 21/12/2026, from a cartoon game UI reference): deep purple and magenta, diagonal
 * bands and halftone dots, a condensed slanted display font, thick dark outlines, square rank
 * boxes and yellow score tags, Chip with a crown. The busiest game today stands on a podium
 * (first place crowned); the other boards are cards of slanted bars; games nobody has scored in
 * yet close the page as small tiles, "1st place is open". Everything is drawn with CSS and SVG.
 *
 * Kept from 18/12/2026: the picture is the button, no "play" buttons; friends and family come
 * first on each game's own board (the play page), and this page points there.
 *
 * A server component (21/12/2026, perf budget): everything here comes from the server and only
 * the game links react to the player (WarmLink warms the game's host), so the markup, Chip and
 * the words stay out of the page's JavaScript: the page's own chunk 7.6 kB → 1.0 kB gzip.
 */

import type { CSSProperties } from 'react';
import Link from '@/src/components/locale-link';
import { WarmLink } from '@/src/components/play/warm-link';
import type { LocaleCode } from '@/src/constants/locales';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { serverT, type ServerT } from '@/src/lib/i18n/server-t';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { Mascot } from '@/src/components/chat/mascot';
import { arenaFont } from '@/src/components/leaderboard/arena-font';
import { Crown, Monogram, RankBox, ScoreTag, barClass } from '@/src/components/leaderboard/rank-bits';
import type { BoardRow, OverviewGame } from '@/src/lib/leaderboard/rules';
import s from '@/src/components/leaderboard/arena.module.css';

type T = ServerT;
/** What every part of the page needs to write its words. */
type L = { t: T; locale: LocaleCode };

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const delay = (i: number) => ({ '--i': i }) as CSSProperties;

/** What a row says: the name (or "Astronaut #tag"), the score and the sentence a screen reader reads. */
function rowWords(g: OverviewGame, { t, locale }: L) {
    const fmt = (n: number) => n.toLocaleString(locale);
    const low = g.order === 'ASC';
    return (r: BoardRow) => {
        const who = r.name ?? t('lb.anon', { tag: r.tag ?? '' });
        return {
            who,
            score: low ? fmt(r.score) : t('lb.page.points', { n: fmt(r.score) }),
            said: t(low ? 'lb.page.rowLow' : 'lb.page.row', { rank: r.rank, name: who, n: fmt(r.score) }),
        };
    };
}

export function LeaderboardView({ games, locale }: { games: OverviewGame[]; locale: LocaleCode }) {
    const t = serverT(locale);
    const l: L = { t, locale };
    // With scores today first (the server sorts by players), then the open ones.
    const hot = games.filter((g) => g.total > 0 && g.top.length > 0);
    const open = games.filter((g) => !(g.total > 0 && g.top.length > 0));
    const [lead, ...rest] = hot;

    return (
        <div className={`${arenaFont.variable} ${s.arena} mx-auto flex w-full max-w-[1680px] flex-col px-4 py-4 lg:px-6 lg:py-6 2xl:px-8`}>
            <Hero t={t} racing={hot.length > 0 ? hot.length.toLocaleString(locale) : null} />

            {games.length === 0 ? (
                <EmptyNext text={t('lb.page.empty')} />
            ) : (
                <>
                    {/* Laptops: the podium beside the group card and the rules. Phones: one column, podium first. */}
                    <div className="contents lg:mt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]">
                        <div className="order-1 mt-4 min-w-0 lg:order-none lg:mt-0">{lead ? <Stage g={lead} l={l} /> : <OpenGames games={open} l={l} first />}</div>
                        <aside className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
                            <GroupCard t={t} />
                            <Rules t={t} />
                        </aside>
                    </div>

                    {rest.length > 0 ? (
                        <section aria-labelledby="lb-hot" className="order-2 mt-6 lg:mt-8">
                            <Heading id="lb-hot">🔥 {t('lb.page.hot')}</Heading>
                            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                                {rest.map((g, i) => (
                                    <BoardCard key={g.id} g={g} i={i} l={l} />
                                ))}
                            </ul>
                        </section>
                    ) : null}

                    {lead && open.length > 0 ? (
                        <section aria-labelledby="lb-open" className="order-4 mt-8">
                            <OpenGames games={open} l={l} />
                        </section>
                    ) : null}
                </>
            )}
        </div>
    );
}

/** The top band: today's tag, the big sticker title, Chip with a crown, a few confetti bits. */
function Hero({ t, racing }: { t: T; racing: string | null }) {
    // Away from the words: the top edge and the right side, around Chip; more of them on wider screens.
    const bits: Array<[string, string, string, number, boolean]> = [
        ['80%', '6%', '#ffd21f', 20, false],
        ['95%', '38%', '#7ce7ff', -30, false],
        ['90%', '88%', '#ff7ac2', 45, false],
        ['47%', '8%', '#a7f36b', -15, true],
        ['55%', '62%', '#ffd21f', 60, true],
        ['78%', '14%', '#ffffff', 10, true],
    ];
    return (
        <header className={`${s.hero} ${s.cut} px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6`}>
            {bits.map(([left, top, bg, rot, wide], i) => (
                <span key={i} aria-hidden="true" className={`${s.confetti} ${wide ? 'hidden lg:block' : ''}`} style={{ left, top, backgroundColor: bg, transform: `rotate(${rot}deg)` }} />
            ))}
            <div className="flex items-center gap-3 sm:gap-5">
                <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                        <span className={`${s.display} ${s.slant} bg-[#ffd21f] px-3 py-1 text-sm uppercase text-[#120726]`}>{t('lb.page.today')}</span>
                        {racing ? <span className={`${s.display} ${s.slant} bg-[#120726] px-3 py-1 text-sm text-white`}>{t('lb.page.racing', { n: racing })}</span> : null}
                    </p>
                    <h1 className={`${s.display} ${s.sticker} mt-2 text-[2.6rem] uppercase sm:text-6xl lg:text-7xl`}>{t('lb.page.title')}</h1>
                    <p className="mt-2 max-w-2xl text-sm font-medium text-white/90 sm:text-base">{t('lb.page.sub')}</p>
                </div>
                <div aria-hidden="true" className="relative shrink-0 pt-4">
                    <Crown className={`${s.bob} absolute left-1/2 top-0 h-6 w-9 -translate-x-1/2 sm:h-8 sm:w-12 lg:h-10 lg:w-14`} />
                    <Mascot size={128} className="mascot-still h-16 w-16 drop-shadow-[3px_4px_0_#120726] sm:h-24 sm:w-24 lg:h-32 lg:w-32" />
                </div>
            </div>
        </header>
    );
}

/** A slanted dark label as a section title: reads on the light and the dark theme. */
function Heading({ id, children }: { id: string; children: React.ReactNode }) {
    return (
        <h2 id={id} className="flex">
            <span className={`${s.display} ${s.slant} bg-[#120726] px-4 py-1.5 text-xl uppercase text-[#ffd21f] sm:text-2xl`}>{children}</span>
        </h2>
    );
}

const BLOCK: Record<number, string> = {
    1: 'h-20 bg-[#ffd21f] text-[#120726] sm:h-28',
    2: 'h-14 bg-[#d4157f] text-white sm:h-20',
    3: 'h-10 bg-[#7c4dff] text-white sm:h-14',
};

/** The busiest game today: its top 3 on a podium, first place in the middle with a crown. */
function Stage({ g, l }: { g: OverviewGame; l: L }) {
    const { t, locale } = l;
    const say = rowWords(g, l);
    const title = gameTitle(g, t);
    const slots = [1, 2, 3].map((p) => g.top.find((r) => r.pos === p) ?? null);
    // DOM order 1, 2, 3 (what a screen reader reads); on screen 2, 1, 3.
    const place = ['order-2', 'order-1', 'order-3'];
    return (
        <WarmLink href={g.href} url={g.url} data-testid="lb-game" className={`block rounded-sm ${FOCUS}`}>
            <div className={`${s.stage} ${s.cut} p-4 sm:p-5 lg:p-6 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] xl:gap-6`}>
                <div className="min-w-0">
                    <div className="flex items-start gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={cardImageUrl(g.image, 160)}
                            alt=""
                            width={64}
                            height={64}
                            decoding="async"
                            fetchPriority="high"
                            className="h-16 w-16 shrink-0 rounded-md border-[3px] border-[#120726] bg-zinc-800 object-cover shadow-[3px_3px_0_#120726] xl:hidden"
                        />
                        <div className="min-w-0">
                            <p className={`${s.display} ${s.slant} inline-flex bg-[#ffd21f] px-2.5 py-0.5 text-xs uppercase text-[#120726] sm:text-sm`}>🏆 {t('lb.page.stage')}</p>
                            <h2 className={`${s.display} mt-1 truncate text-3xl text-white sm:text-4xl`}>{title}</h2>
                            <p className="mt-0.5 text-sm font-semibold text-white/85">
                                👥 {t('lb.page.players', { n: g.total.toLocaleString(locale) })}
                                {g.order === 'ASC' ? <span className="ml-2 text-[#ffd21f]">⬇ {t('lb.page.lowerBetter')}</span> : null}
                            </p>
                        </div>
                    </div>

                    <ol aria-label={t('lb.page.podium', { game: title })} className="mt-5 grid grid-cols-3 items-end gap-2 sm:gap-4">
                        {slots.map((r, i) => {
                            const pos = i + 1;
                            const row = r ? say(r) : null;
                            return (
                                <li key={pos} data-testid="lb-podium" className={`${place[i]} ${s.rise} flex min-w-0 flex-col items-center`} style={delay(pos === 1 ? 0 : pos)}>
                                    {row ? <span className="sr-only">{row.said}</span> : <span className="sr-only">{t('lb.page.slot')}</span>}
                                    <span aria-hidden="true" className="relative flex flex-col items-center">
                                        {pos === 1 ? <Crown className={`${s.bob} -mb-1 h-8 w-12 sm:h-10 sm:w-14`} glint={s.glint} /> : null}
                                        {r ? (
                                            <Monogram name={r.name} tag={r.tag} size={pos === 1 ? 'xl' : 'lg'} ring={pos === 1 ? '#ffd21f' : '#120726'} />
                                        ) : (
                                            <span className="inline-flex h-14 w-14 items-center justify-center rounded-md border-[3px] border-dashed border-white/50 text-2xl font-black text-white/70 sm:h-16 sm:w-16">?</span>
                                        )}
                                    </span>
                                    <span aria-hidden="true" className={`${s.display} ${s.slant} relative -mt-2 max-w-full truncate bg-white px-3 py-0.5 text-base text-[#120726] sm:text-lg`}>
                                        {row ? row.who : t('lb.page.slot')}
                                    </span>
                                    {row ? <ScoreTag className="mt-1.5 max-w-full">{row.score}</ScoreTag> : <span className="mt-1.5 min-h-7" />}
                                    <span aria-hidden="true" className={`${s.block} ${s.display} mt-2 flex w-full items-start justify-center pt-1 text-4xl sm:text-5xl ${BLOCK[pos]}`}>
                                        {r ? r.rank : pos}
                                    </span>
                                </li>
                            );
                        })}
                    </ol>
                </div>

                {/* Laptops: the game's own picture beside the podium; the picture is the button. */}
                <span aria-hidden="true" className="relative hidden min-h-0 xl:block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={cardImageUrl(g.image, 640)}
                        alt=""
                        decoding="async"
                        className="absolute inset-0 h-full w-full rotate-[1.5deg] rounded-md border-4 border-[#120726] bg-zinc-800 object-cover shadow-[6px_6px_0_#120726]"
                    />
                    <span className={`${s.display} absolute bottom-3 right-3 flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#120726] bg-[#ffd21f] text-2xl text-[#120726] shadow-[3px_3px_0_#120726]`}>▶</span>
                </span>
            </div>
        </WarmLink>
    );
}

/** One more game with scores: its picture, then today's top 3 as slanted bars. */
function BoardCard({ g, i, l }: { g: OverviewGame; i: number; l: L }) {
    const { t, locale } = l;
    const say = rowWords(g, l);
    return (
        <li data-testid="lb-game" className={`${s.rise} min-w-0`} style={delay(Math.min(i, 8))}>
            <WarmLink href={g.href} url={g.url} className={`group block h-full rounded-sm ${FOCUS}`}>
                <div className={`${s.cut} ${s.pop} h-full bg-[#170a38] p-2 shadow-[inset_0_0_0_3px_#120726]`}>
                    <span className="relative block aspect-[16/5] w-full sm:aspect-[16/7] overflow-hidden rounded-sm bg-zinc-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={cardImageUrl(g.image, 400)}
                            alt=""
                            loading={i < 4 ? 'eager' : 'lazy'}
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120726] via-[#120726]/70 to-transparent px-2.5 pb-1.5 pt-8">
                            <span className={`${s.display} block truncate text-2xl text-white`}>{gameTitle(g, t)}</span>
                            <span className="block truncate text-xs font-semibold text-white/85">
                                👥 {t('lb.page.players', { n: g.total.toLocaleString(locale) })}
                                {g.order === 'ASC' ? <span className="ml-1.5 text-[#ffd21f]">⬇ {t('lb.page.lowerBetter')}</span> : null}
                            </span>
                        </span>
                    </span>
                    <ol className="mt-2 space-y-1">
                        {g.top.map((r) => {
                            const row = say(r);
                            return (
                                <li key={r.pos} title={row.said} className={barClass(r.rank, false, true)}>
                                    <span className="sr-only">{row.said}</span>
                                    <RankBox rank={r.rank} />
                                    <Monogram name={r.name} tag={r.tag} size="sm" />
                                    <span aria-hidden="true" className="min-w-0 flex-1 truncate text-sm font-bold">
                                        {row.who}
                                    </span>
                                    <ScoreTag>{row.score}</ScoreTag>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            </WarmLink>
        </li>
    );
}

/** Games nobody has scored in yet today: small picture tiles, "1st place is open". */
function OpenGames({ games, l: { t }, first = false }: { games: OverviewGame[]; l: L; first?: boolean }) {
    return (
        <>
            <Heading id="lb-open">✨ {t('lb.page.open')}</Heading>
            <ul className={`mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 ${first ? 'lg:grid-cols-5 xl:grid-cols-6' : 'lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-9'}`}>
                {games.map((g, i) => (
                    <li key={g.id} data-testid="lb-game" className="min-w-0">
                        <WarmLink href={g.href} url={g.url} className={`group block rounded-sm ${FOCUS}`}>
                            <span className={`${s.cut} ${s.pop} relative block aspect-square overflow-hidden bg-[#24104f] shadow-[inset_0_0_0_3px_#120726]`}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={cardImageUrl(g.image, 240)}
                                    alt=""
                                    loading={first && i < 9 ? 'eager' : 'lazy'}
                                    decoding="async"
                                    className="absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                                />
                                <span className="absolute inset-x-[3px] bottom-[3px] bg-gradient-to-t from-[#120726] via-[#120726]/70 to-transparent px-2 pb-1.5 pt-7">
                                    <span className="block truncate text-xs font-bold text-white sm:text-sm">{gameTitle(g, t)}</span>
                                    <span className={`${s.slant} mt-0.5 inline-block max-w-full truncate bg-[#ffd21f] px-1.5 text-[10px] font-black text-[#120726] sm:text-[11px]`}>👑 {t('lb.page.free')}</span>
                                </span>
                            </span>
                        </WarmLink>
                    </li>
                ))}
            </ul>
        </>
    );
}

/** Game9K: friends and family before strangers. A HUD box with the one pink button of the page. */
function GroupCard({ t }: { t: T }) {
    return (
        <section className={`${s.cut} order-3 mt-6 bg-[#120726] p-4 text-white lg:mt-0`}>
            <p className={`${s.display} text-xl uppercase text-[#ffd21f]`}>👥 {t('lb.scope.group')}</p>
            <p className="mt-1 text-sm text-white/90">{t('lb.page.groupCard')}</p>
            <Link
                href="/friends"
                className={`${s.display} ${s.pop} mt-3 inline-flex min-h-12 -skew-x-6 items-center justify-center rounded-sm border-[3px] border-white bg-[#d4157f] px-6 text-xl uppercase text-white shadow-[4px_4px_0_#000] hover:bg-[#b80f6c] ${FOCUS}`}
            >
                <span className="skew-x-6">{t('lb.page.groupCta')}</span>
            </Link>
        </section>
    );
}

function Rules({ t }: { t: T }) {
    return (
        <section className="order-5 mt-6 rounded-lg border border-border_detail bg-color_sec p-4 lg:mt-0">
            <h2 className={`${s.display} text-lg uppercase text-color_text`}>{t('lb.page.rulesTitle')}</h2>
            <p className="mt-1 text-xs leading-relaxed text-color_text_sec">{t('lb.page.legend')}</p>
            <p className="mt-2 text-xs leading-relaxed text-color_text_sec">{t('lb.rules')}</p>
        </section>
    );
}
