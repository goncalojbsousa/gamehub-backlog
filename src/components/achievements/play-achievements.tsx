'use client';

/**
 * Achievements on the play page (docs/nghiep-vu/154-thanh-tuu-tung-game.md §7): the row under the game, the sheet with
 * all of them, the short line over the frame and the part of the result card. One file, loaded after the page.
 * Only the player's own progress: no rank, no share of other players, no clock, no loss.
 */
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { TIERS, type Achievement } from '@/src/lib/achievements/standard';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { MasterTag, Medal } from './medal';

type Earned = Record<string, string>;
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text';

const countOf = (set: readonly Achievement[], earned: Earned) => set.filter((a) => earned[a.id]).length;
/** The nearest one still to earn: the set goes from the first step to the hardest. */
const nextOf = (set: readonly Achievement[], earned: Earned) => set.find((a) => !earned[a.id]) ?? null;

export function AchievementRow({ set, earned, onOpen }: { set: readonly Achievement[]; earned: Earned | null; onOpen: () => void }) {
    const { t } = useLanguage();
    const have = earned ?? {};
    const n = countOf(set, have), next = nextOf(set, have);
    return (
        <section data-testid="achievement-row" aria-label={t('ach.title')} className="mt-3 lg:flex lg:items-center lg:gap-4">
            <button
                type="button"
                aria-haspopup="dialog"
                onClick={onOpen}
                className={`flex min-h-[3.25rem] w-full items-center gap-2.5 rounded-xl border border-border_detail bg-color_sec px-3 py-2 text-left rtl:text-right hover:bg-color_hover lg:w-auto lg:min-w-[24rem] ${focus}`}
            >
                <Medal tier={next ? 'start' : 'master'} earned={n > 0} />
                {/* Nothing earned yet: what there is to try, not a zero. */}
                <span className="min-w-0 text-sm font-bold text-color_text">
                    {earned === null ? t('ach.title') : n ? t('ach.count', { n, total: set.length }) : t('ach.toTry', { total: set.length })}
                </span>
                {next ? (
                    <span aria-hidden className="flex shrink-0 gap-1">
                        {set.map((a) => (
                            <i key={a.id} className={`h-3 w-3 rounded-full ${have[a.id] ? 'bg-amber-500' : 'bg-zinc-300 dark:bg-zinc-600'}`} />
                        ))}
                    </span>
                ) : (
                    <MasterTag text={t('ach.tier.master')} />
                )}
                <span className="ml-auto shrink-0 text-sm font-bold text-color_accent rtl:ml-0 rtl:mr-auto">
                    {t('ach.see')} <span aria-hidden className="inline-block rtl:rotate-180">›</span>
                </span>
            </button>
            {next && earned ? (
                <p data-testid="achievement-next" className="mt-2 text-sm text-color_text_sec lg:mt-0">
                    {t('ach.next')}: <b className="text-color_text">{next.title}</b>. {next.text}
                </p>
            ) : null}
        </section>
    );
}

export function AchievementToast({ item, corner }: { item: Achievement; /** A ✕ button sits in the left corner of the stage. */ corner: boolean }) {
    const { t } = useLanguage();
    return (
        // Never takes a tap: the game goes on under it.
        <div className={`pointer-events-none absolute inset-x-2 top-2 z-10 flex justify-center ${corner ? 'pl-14' : ''}`} style={{ marginTop: corner ? 'env(safe-area-inset-top)' : undefined }}>
            <p
                role="status"
                data-testid="achievement-toast"
                className="flex max-w-full items-center gap-2 rounded-full border-[1.5px] border-amber-300 bg-color_main py-1.5 pl-1.5 pr-3.5 text-sm font-semibold leading-tight text-color_text shadow-lg rtl:pl-3.5 rtl:pr-1.5"
            >
                <Medal tier={item.tier} earned />
                {t('ach.got', { name: item.title })}
            </p>
        </div>
    );
}

/** In the result card, only when the round brought something new: what it was, then one thing for the next round. */
export function RoundAchievements({ set, earned, fresh, onOpen }: { set: readonly Achievement[]; earned: Earned; fresh: readonly Achievement[]; onOpen: () => void }) {
    const { t } = useLanguage();
    const next = nextOf(set, earned), one = fresh.length === 1;
    if (!fresh.length) return null;
    return (
        <div data-testid="result-achievements" className="mt-3">
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 dark:border-amber-500/40 dark:bg-amber-500/10">
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300">{t('ach.new')}</p>
                {/* Several at once: names only, side by side, so the card keeps "Chơi tiếp" in view on a phone. */}
                <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5">
                    {fresh.map((a) => (
                        <li key={a.id} className={`flex min-w-0 items-center ${one ? 'gap-3' : 'gap-1.5'}`}>
                            <Medal tier={a.tier} earned big={one} />
                            <span className="min-w-0 text-color_text">
                                <b className="block leading-snug">{a.title}</b>
                                {one ? <span className="block text-sm text-color_text_sec">{a.text}</span> : null}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
            {next ? (
                <div className="mt-2 flex items-center gap-3 rounded-xl border border-dashed border-border_detail px-3 py-2">
                    <Medal tier={next.tier} earned={false} big />
                    <p className="min-w-0 text-sm text-color_text_sec">
                        <span className="block text-xs font-bold">{t('ach.next')}</span>
                        <b className="block text-base leading-snug text-color_text">{next.title}</b>
                        {next.text}
                    </p>
                </div>
            ) : null}
            <button type="button" onClick={onOpen} className={`mt-1 flex min-h-11 w-full flex-wrap items-center gap-x-1.5 rounded-lg px-1 text-sm text-color_text_sec ${focus}`}>
                {t('ach.count', { n: countOf(set, earned), total: set.length })} · <b className="text-color_accent">{t('ach.seeAll')} ›</b>
            </button>
        </div>
    );
}

function dayText(iso: string, locale: string, today: string): string {
    const at = new Date(iso), now = new Date();
    if (at.toDateString() === now.toDateString()) return today;
    return at.toLocaleDateString(locale, { day: 'numeric', month: 'numeric', ...(at.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}

export function AchievementSheet({ game, set, earned, onClose }: { game: string; set: readonly Achievement[]; earned: Earned; onClose: () => void }) {
    const { t, locale } = useLanguage();
    const close = useRef<HTMLButtonElement>(null);
    const n = countOf(set, earned);
    useScrollLock(true);
    useEffect(() => {
        const before = document.activeElement;
        close.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape' && e.key !== 'Tab') return;
            // Before the page's own listeners: Escape closes this sheet, not the result card or the full screen under
            // it; ✕ is the only control here, so Tab stays on it.
            e.stopImmediatePropagation();
            e.preventDefault();
            if (e.key === 'Escape') onClose();
            else close.current?.focus();
        };
        window.addEventListener('keydown', onKey, true);
        return () => {
            window.removeEventListener('keydown', onKey, true);
            if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
        };
    }, [onClose]);
    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="achievement-sheet-title"
                data-testid="achievement-sheet"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-2xl bg-color_main p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 id="achievement-sheet-title" className="text-lg font-bold leading-snug text-color_text">{t('ach.sheet', { game })}</h2>
                        <p className="text-sm text-color_text_sec">{n ? t('ach.progress', { n, total: set.length }) : t('ach.toTry', { total: set.length })}</p>
                    </div>
                    <button ref={close} type="button" onClick={onClose} aria-label={t('result.close')} className={`-mr-1 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-color_text_sec hover:bg-color_hover ${focus}`}>
                        ✕
                    </button>
                </div>
                <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                    <div className="h-full rounded-full bg-amber-500" style={{ width: `${(n / set.length) * 100}%` }} />
                </div>
                {TIERS.map((tier) => (
                    <section key={tier}>
                        <h3 className="mb-0.5 mt-3 text-xs font-bold text-color_text_sec">{t(`ach.tier.${tier}`)}</h3>
                        <ul className="divide-y divide-border_detail">
                            {set.filter((a) => a.tier === tier).map((a) => (
                                <li key={a.id} data-achievement={a.id} className="flex items-center gap-2.5 py-2">
                                    <Medal tier={a.tier} earned={Boolean(earned[a.id])} />
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[0.9375rem] font-semibold leading-snug text-color_text">{a.title}</span>
                                        <span className="block text-sm leading-snug text-color_text_sec">{a.text}</span>
                                    </span>
                                    {earned[a.id] ? (
                                        <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-color_success">
                                            <span aria-hidden>✓ </span>
                                            <span className="sr-only">{t('ach.earned')} </span>
                                            {dayText(earned[a.id], locale, t('ach.today'))}
                                        </span>
                                    ) : null}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </div>
    );
}
