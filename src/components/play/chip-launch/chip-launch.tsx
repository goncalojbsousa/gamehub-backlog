'use client'

import { GameCover } from '@/src/components/play/game-cover';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from '@/src/components/locale-link';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { localePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { CHIP_LAUNCH_KEY, PICKS_SHOWN, type LaunchPick, type LaunchPicks } from './shared';
import { KID_ATTR } from '@/src/lib/catalog/minor-blocked';

/**
 * "Phóng Chip chọn game" (chủ dự án 20/12/2026): a small card just before the
 * "Chơi ngẫu nhiên" button. Chip sits on the 9KShip rocket; the player pulls
 * it back like a slingshot and lets go, little planets bend the flight, and
 * whichever cover Chip lands on is the game they play. They see every game
 * before they aim: choosing by aim, nothing drawn and nothing handed out.
 *
 * This file is the light shell, in the page's first load: the frame (fixed
 * height, no layout shift), the "Bỏ qua, chơi ngay" link, the fold. The
 * canvas game (stage.tsx) and the covers load only when the card comes into
 * view or is touched. With prefers-reduced-motion there is no flight at all:
 * the covers are plain links.
 *
 * Folded or open is remembered on this device (`CHIP_LAUNCH_KEY`); the
 * page's boot script (CHIP_LAUNCH_BOOT) applies it before the first paint.
 */
const Stage = dynamic(() => import('./stage'), { ssr: false });

type Picks = { key: string; games: LaunchPicks | null; failed: boolean };

/**
 * `variant`:
 *  - `card` (default): its own frame, two columns on a laptop, foldable (it was
 *    on /play until 20/12/2026, now the 9KShip in the corner: ../chip-ship);
 *  - `inline`: inside another card (Nhà của Chip), no frame, one column, foldable;
 *  - `dialog`: inside the "Chip bay tìm Game9K" dialog (fly-dialog.tsx), one
 *    column, never folded, a close button where the fold button would be.
 */
export function ChipLaunch({
    category = null,
    className = '',
    variant = 'card',
    onClose,
}: {
    category?: string | null;
    className?: string;
    variant?: 'card' | 'inline' | 'dialog';
    onClose?: () => void;
}) {
    const wide = variant === 'card';
    const foldable = variant !== 'dialog';
    /** Hidden while folded: only for the foldable variants (the dialog ignores the fold). */
    const fold = foldable ? 'in-data-[chip-launch=closed]:hidden' : '';
    const uid = useId();
    const titleId = `chip-launch-title${uid}`;
    const bodyId = `chip-launch-body${uid}`;
    const { t, locale } = useLanguage();
    const router = useRouter();
    const player = useOptionalPlayer();
    const root = useRef<HTMLElement>(null);
    const [open, setOpen] = useState(true);
    const [near, setNear] = useState(false);
    const [reduced, setReduced] = useState(false);
    const [round, setRound] = useState(0);
    const [picks, setPicks] = useState<Picks>({ key: '', games: null, failed: false });
    const [status, setStatus] = useState('');
    // EMB-1: a player known to be under 18 on this device (KidMode sets the attribute).
    const [kid, setKid] = useState(false);
    useEffect(() => {
        const html = document.documentElement;
        const sync = () => setKid(html.hasAttribute(KID_ATTR));
        sync();
        const mo = new MutationObserver(sync);
        mo.observe(html, { attributes: true, attributeFilter: [KID_ATTR] });
        return () => mo.disconnect();
    }, []);

    // The fold, as the boot script already applied it.
    useEffect(() => {
        setOpen(!foldable || document.documentElement.dataset.chipLaunch !== 'closed');
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => setReduced(mq.matches);
        sync();
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Load the game only when the card is about to be seen.
    useEffect(() => {
        const el = root.current;
        if (!el || near) return;
        if (typeof IntersectionObserver === 'undefined') return setNear(true);
        const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: '200px' });
        io.observe(el);
        return () => io.disconnect();
    }, [near]);

    const key = `${category ?? ''}|${round}`;
    const want = open && near;
    useEffect(() => {
        if (!want || picks.key === key) return;
        const controller = new AbortController();
        const params = new URLSearchParams({ count: String(PICKS_SHOWN) });
        if (category) params.set('category', category);
        fetch(`/api/random-picks?${params}`, { signal: controller.signal, cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then((data: LaunchPicks) => setPicks({ key, games: data, failed: false }))
            .catch((e: unknown) => {
                if ((e as Error).name !== 'AbortError') setPicks({ key, games: { games: [], forMinors: [] }, failed: true });
            });
        return () => controller.abort();
    }, [want, key, category, picks.key]);

    const toggle = () => {
        const next = !open;
        setOpen(next);
        setStatus('');
        if (next) document.documentElement.removeAttribute('data-chip-launch');
        else document.documentElement.dataset.chipLaunch = 'closed';
        try {
            localStorage.setItem(CHIP_LAUNCH_KEY, next ? 'open' : 'closed');
        } catch {
            /* private mode: the fold lasts this visit */
        }
    };

    const play = useCallback(
        (pick: LaunchPick, via: 'shot' | 'tap') => {
            void player?.record({ kind: 'track', name: 'random_game', props: { where: 'launch', gameSlug: pick.id, via, from: variant } });
            onClose?.();
            router.push(pick.href);
        },
        [player, router, variant, onClose]
    );

    const drawn = picks.key === key ? picks.games : null;
    // Memoised: the stage starts over whenever its list changes, so a new array on every render would cut a landing short.
    const games = useMemo(
        // EMB-1: the draw without GamePix for a player known to be under 18; `tp` is checked again in case of an old answer.
        () => (drawn ? (kid ? drawn.forMinors : drawn.games).filter((g) => !(kid && g.tp)).slice(0, PICKS_SHOWN) : null),
        [drawn, kid]
    );
    const skipHref = localePath(category ? `/play/random?category=${encodeURIComponent(category)}` : '/play/random', locale);

    return (
        <section
            ref={root}
            aria-labelledby={titleId}
            data-testid={`chip-launch-${variant}`}
            className={`${wide ? 'rounded-2xl border border-border_detail bg-color_sec p-3 sm:p-4' : ''} ${className}`}
            onPointerDown={() => setNear(true)}
        >
            <div className={`flex flex-col gap-3 ${wide ? 'lg:flex-row lg:items-stretch' : ''}`}>
                <div className={`flex min-w-0 flex-col gap-2 ${wide ? 'lg:w-72 lg:shrink-0' : ''}`}>
                    <div className="flex items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG */}
                        <img src="/brand/chip-fox/chip-in-ship.svg" alt="" width={36} height={41} className="h-10 w-9 shrink-0" />
                        <h2 id={titleId} className="min-w-0 flex-1 text-base font-bold text-color_text">
                            {t('play.launch.title')}
                        </h2>
                        {foldable ? (
                            <button
                                type="button"
                                onClick={toggle}
                                aria-expanded={open}
                                aria-label={open ? t('play.launch.collapse') : `${t('play.launch.expand')}: ${t('play.launch.title')}`}
                                aria-controls={bodyId}
                                className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                            >
                                {/* Both labels are rendered: the boot script may fold the card before React runs. */}
                                <span className="in-data-[chip-launch=closed]:hidden">{t('play.launch.collapse')} ▴</span>
                                <span className="hidden in-data-[chip-launch=closed]:inline">{t('play.launch.expand')} ▾</span>
                            </button>
                        ) : onClose ? (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label={t('play.launch.close')}
                                title={t('play.launch.close')}
                                data-autofocus
                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border_detail bg-color_sec text-xl text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                            >
                                <span aria-hidden>✕</span>
                            </button>
                        ) : null}
                    </div>
                    <div className={`${wide ? 'contents' : 'hidden'} ${fold}`}>
                        <p className="hidden text-xs text-color_text_sec lg:block">{reduced ? t('play.launch.still') : t('play.launch.hint')}</p>
                        <p className="hidden text-xs text-color_text_sec lg:block">{reduced ? null : t('play.launch.keys')}</p>
                        <div className="mt-auto hidden gap-2 lg:flex">
                            <Actions primary skip={t('play.launch.skip')} other={t('play.launch.other')} skipHref={skipHref} onOther={() => setRound((r) => r + 1)} />
                        </div>
                    </div>
                </div>

                <div id={bodyId} data-testid="chip-launch-body" className={`flex min-w-0 flex-1 flex-col gap-2 ${fold}`}>
                    <div className={`relative h-[210px] overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_50%_110%,#4338CA_0%,#1E1B4B_55%,#0F0B2E_100%)] ${wide ? 'lg:h-[220px]' : variant === 'dialog' ? 'sm:h-[260px]' : ''}`}>
                        {games && games.length > 0 ? (
                            reduced ? (
                                <StillCovers games={games} onPick={(p) => play(p, 'tap')} />
                            ) : (
                                <Stage
                                    games={games}
                                    label={t('play.launch.stage')}
                                    onStatus={(kind, title) => setStatus(kind === 'miss' ? t('play.launch.miss') : t('play.launch.landed', { title: title ?? '' }))}
                                    onPick={play}
                                />
                            )
                        ) : (
                            <div className="flex h-full flex-col items-center justify-end gap-2 pb-3">
                                {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG, the stage's placeholder */}
                                <img src="/brand/chip-fox/chip-in-ship.svg" alt="" width={48} height={55} className="h-14 w-12" />
                                <p role="status" className="px-4 text-center text-xs text-indigo-100">
                                    {games ? t('play.launch.empty') : t('play.launch.loading')}
                                </p>
                            </div>
                        )}
                    </div>
                    <p className="min-h-5 text-sm text-color_text_sec" aria-live="polite">
                        {status || <span className={wide ? 'lg:hidden' : ''}>{reduced ? t('play.launch.still') : t('play.launch.hint')}</span>}
                    </p>
                    <div className={`flex flex-wrap gap-2 ${wide ? 'lg:hidden' : ''}`}>
                        <Actions primary={variant !== 'inline'} skip={t('play.launch.skip')} other={t('play.launch.other')} skipHref={skipHref} onOther={() => setRound((r) => r + 1)} />
                    </div>
                </div>
            </div>
        </section>
    );
}

/** `primary`: the skip link is the block's main button, except inside a card that already has one (Nhà của Chip). */
function Actions({ primary, skip, other, skipHref, onOther }: { primary: boolean; skip: string; other: string; skipHref: string; onOther: () => void }) {
    return (
        <>
            {/* A plain <a>: /play/random picks a game on each visit, so it must not be prefetched. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
            <a
                href={skipHref}
                className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent lg:flex-none ${primary ? 'bg-color_accent text-white hover:opacity-90 dark:text-background' : 'border border-border_detail bg-color_sec text-color_text hover:bg-color_hover'}`}
            >
                {skip}
            </a>
            <button
                type="button"
                onClick={onOther}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
            >
                {other}
            </button>
        </>
    );
}

/** prefers-reduced-motion: the same covers, as links, nothing moves. */
function StillCovers({ games, onPick }: { games: LaunchPick[]; onPick: (p: LaunchPick) => void }) {
    return (
        <ul className="grid h-full grid-cols-3 content-center gap-2 p-3 sm:grid-cols-6" data-testid="chip-launch-still">
            {games.map((g) => (
                <li key={g.id} className="min-w-0">
                    <Link
                        href={g.href}
                        prefetch={false}
                        onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                            e.preventDefault();
                            onPick(g);
                        }}
                        data-testid="chip-launch-cover"
                        className="flex min-h-11 flex-col items-center gap-1 rounded-lg p-1 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                    >
                        <GameCover title={g.title} src={g.image} width={72} height={72} decoding="async" className="aspect-square w-full max-w-[72px] rounded-lg object-cover ring-2 ring-white/30" />
                        <span className="w-full truncate text-[11px] font-medium text-indigo-50">{g.title}</span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
