/**
 * One look for every Studio and Launchpad page (/studio…, /launchpad…): a full-width ink band
 * that carries the title and the page's one picture, a paper band for "how it works", cards on
 * the site's own tokens, 44px buttons, one bar, one status pill and one stepper.
 * Colours: --sui-* in globals.css (ink band, paper band, amber accent; light and dark).
 */

import Link from '@/src/components/locale-link';
import type { ReactNode } from 'react';
import { GameCover } from '@/src/components/play/game-cover';
import { Icon, type StudioIconName } from './icons';

export { Icon, type StudioIconName } from './icons';

/* ── Class names shared with forms ──────────────────────────────────────── */

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const btnBase = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${focus}`;

export const ui = {
    /** Cards on the page. */
    card: 'rounded-2xl border border-border_detail bg-color_sec p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-6',
    /** A quieter box inside a card. */
    inset: 'rounded-xl bg-color_hover/60 px-4 py-3',
    input: `w-full min-h-11 rounded-xl border border-border_detail bg-color_main px-3.5 py-2 text-base text-color_text placeholder:text-color_text_sec ${focus}`,
    label: 'block text-[15px] font-medium text-color_text',
    hint: 'mt-1 block text-[13px] font-normal leading-snug text-color_text_sec',
    primary: `${btnBase} bg-color_accent text-white dark:text-background hover:opacity-90`,
    secondary: `${btnBase} border border-border_detail bg-color_sec text-color_text hover:bg-color_hover`,
    /** The one bright button of a band. */
    accent: `${btnBase} bg-sui-accent text-sui-accent-ink hover:brightness-105`,
    /** Outline button on the ink band. */
    onBand: `${btnBase} border border-sui-line text-sui-ink hover:bg-white/10`,
    /** A text action (withdraw, remove, unfollow). */
    quiet: `inline-flex min-h-11 items-center text-[15px] text-color_text_sec underline underline-offset-4 hover:text-color_text ${focus}`,
    link: `inline-flex min-h-11 items-center gap-1.5 font-medium text-color_accent underline-offset-4 hover:underline ${focus}`,
    h2: 'text-[1.375rem] font-bold leading-tight tracking-tight text-color_text sm:text-[1.625rem]',
    h3: 'text-lg font-semibold leading-snug text-color_text',
    body: 'text-base leading-relaxed text-color_text sm:text-[17px]',
    error: 'text-[15px] text-color_error',
};

/** The page width: full bands, content up to ~1240px. */
export function Wrap({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <div className={`mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}

/** A full-width flat colour block. */
export function Band({ tone = 'page', children, className = '', id, label }: { tone?: 'ink' | 'paper' | 'page'; children: ReactNode; className?: string; id?: string; label?: string }) {
    const bg = tone === 'ink' ? 'bg-sui-band text-sui-ink' : tone === 'paper' ? 'bg-sui-paper text-color_text' : 'bg-background text-color_text';
    return (
        <section id={id} aria-labelledby={label} className={`${bg} py-12 sm:py-16 ${className}`}>
            <Wrap>{children}</Wrap>
        </section>
    );
}

/**
 * The top of every page: the ink band under the fixed navbar, a back link, the title,
 * a short lead, then actions; `visual` takes the right column (cover, tool or progress).
 * `overlap` leaves room for the first cards to rise into the band.
 */
export function Hero({
    back,
    title,
    lead,
    children,
    visual,
    overlap = false,
    size = 'lg',
}: {
    back?: { href: string; label: string };
    title: ReactNode;
    lead?: ReactNode;
    children?: ReactNode;
    visual?: ReactNode;
    overlap?: boolean;
    size?: 'lg' | 'md';
}) {
    const h1 = size === 'lg' ? 'text-[2rem] sm:text-[2.75rem] lg:text-[3.25rem]' : 'text-[2rem] sm:text-[2.5rem] lg:text-[2.75rem]';
    return (
        <header className={`bg-sui-band text-sui-ink ${overlap ? 'pb-20 sm:pb-24' : 'pb-10 sm:pb-14'} pt-28 sm:pt-40 lg:pt-32`}>
            <Wrap className={visual ? 'grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12' : ''}>
                <div className="min-w-0">
                    {back && (
                        <Link href={back.href} className={`-ml-1 mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[15px] font-medium text-sui-mute hover:text-sui-ink ${focus}`}>
                            <Icon name="back" className="h-4 w-4" />
                            {back.label}
                        </Link>
                    )}
                    <h1 className={`max-w-[22ch] break-words font-bold leading-[1.05] tracking-tight ${h1}`}>{title}</h1>
                    {lead && <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-sui-mute sm:text-[17px]">{lead}</p>}
                    {children && <div className="mt-6">{children}</div>}
                </div>
                {visual && <div className="min-w-0">{visual}</div>}
            </Wrap>
        </header>
    );
}

/** A heading for a block of the page, with an optional action at its end. */
export function SectionHead({ id, title, lead, action }: { id?: string; title: ReactNode; lead?: ReactNode; action?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
                <h2 id={id} className={ui.h2}>{title}</h2>
                {lead && <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-color_text_sec">{lead}</p>}
            </div>
            {action}
        </div>
    );
}

/* ── Status ─────────────────────────────────────────────────────────────── */

export type Tone = 'neutral' | 'info' | 'progress' | 'success' | 'warn' | 'danger' | 'muted';

const DOT: Record<Tone, string> = {
    neutral: 'bg-zinc-400',
    info: 'bg-sky-500',
    progress: 'bg-sui-accent',
    success: 'bg-emerald-500',
    warn: 'bg-orange-500',
    danger: 'bg-rose-500',
    muted: 'bg-zinc-400',
};

/** One status pill everywhere: a coloured dot and a word, readable on the page and on the band. */
export function Pill({ tone, children, onBand = false }: { tone: Tone; children: ReactNode; onBand?: boolean }) {
    const skin = onBand ? 'bg-white/10 text-sui-ink ring-1 ring-inset ring-sui-line' : 'bg-color_hover text-color_text';
    return (
        <span className={`inline-flex min-h-7 items-center gap-2 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold ${skin} ${tone === 'muted' && !onBand ? 'text-color_text_sec' : ''}`}>
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${DOT[tone]}`} />
            {children}
        </span>
    );
}

/** The one progress bar; the label is the sentence a screen reader hears. */
export function Bar({ value, label, onBand = false, size = 'md', showLabel = true }: { value: number; label: string; onBand?: boolean; size?: 'md' | 'lg'; showLabel?: boolean }) {
    const n = Math.max(0, Math.min(100, Math.round(value)));
    return (
        <div>
            <div
                role="progressbar"
                aria-valuenow={n}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={label}
                className={`${size === 'lg' ? 'h-3' : 'h-2'} overflow-hidden rounded-full ${onBand ? 'bg-white/15' : 'bg-color_hover'}`}
            >
                <div className="h-full rounded-full bg-sui-accent" style={{ width: `${n}%` }} />
            </div>
            {showLabel && <p className={`mt-2 text-[15px] ${onBand ? 'text-sui-mute' : 'text-color_text_sec'}`}>{label}</p>}
        </div>
    );
}

/** A figure with its name: the number big, the name small, an optional icon. */
export function Stat({ value, label, icon, onBand = false, big = false }: { value: ReactNode; label: ReactNode; icon?: StudioIconName; onBand?: boolean; big?: boolean }) {
    return (
        <div className="min-w-0">
            <dt className={`flex items-center gap-1.5 text-[13px] font-medium ${onBand ? 'text-sui-mute' : 'text-color_text_sec'}`}>
                {icon && <Icon name={icon} className="h-4 w-4" />}
                {label}
            </dt>
            <dd className={`mt-1 break-words font-bold tabular-nums leading-tight tracking-tight ${big ? 'text-[1.75rem] sm:text-[2rem]' : 'text-xl'}`}>{value}</dd>
        </div>
    );
}

/* ── Steps ──────────────────────────────────────────────────────────────── */

export interface Step {
    title: ReactNode;
    text?: ReactNode;
    state?: 'done' | 'current' | 'todo';
    extra?: ReactNode;
}

/**
 * A sequence as a track of nodes: across the page on wide screens (`row`), down the page
 * on phones and always for `column` (milestones, with their proof under each).
 */
export function Steps({ steps, layout = 'row', onBand = false }: { steps: Step[]; layout?: 'row' | 'column'; onBand?: boolean }) {
    const row = layout === 'row';
    const line = onBand ? 'bg-sui-line' : 'bg-border_detail';
    const cols = steps.length >= 5 ? 'lg:grid-cols-5' : steps.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
    return (
        <ol className={row ? `grid gap-0 lg:gap-6 ${cols}` : 'grid'}>
            {steps.map((s, i) => {
                const state = s.state ?? 'todo';
                const node =
                    state === 'done'
                        ? 'bg-sui-accent text-sui-accent-ink'
                        : state === 'current'
                          ? `bg-sui-band text-sui-ink ring-4 ${onBand ? 'ring-white/15' : 'ring-sui-accent/40'}`
                          : onBand
                            ? 'bg-sui-raised text-sui-ink ring-1 ring-sui-line'
                            : 'bg-color_sec text-color_text ring-1 ring-border_detail';
                const last = i === steps.length - 1;
                return (
                    <li key={i} className={`relative flex gap-4 pb-7 last:pb-0 ${row ? 'lg:flex-col lg:gap-4 lg:pb-0' : ''}`}>
                        {!last && (
                            <span aria-hidden="true" className={`absolute left-[17px] top-10 bottom-1 w-0.5 ${line} ${row ? 'lg:left-12 lg:right-[-1.5rem] lg:top-[17px] lg:bottom-auto lg:h-0.5 lg:w-auto' : ''}`} />
                        )}
                        <span aria-hidden="true" className={`relative z-[1] flex h-9 w-9 flex-none items-center justify-center rounded-full text-[15px] font-bold ${node}`}>
                            {state === 'done' ? <Icon name="check" className="h-4 w-4" /> : i + 1}
                        </span>
                        <div className="min-w-0 pt-1 lg:pt-0">
                            <p className={`font-semibold leading-snug ${onBand ? 'text-sui-ink' : 'text-color_text'}`}>{s.title}</p>
                            {s.text && <div className={`mt-1 text-[15px] leading-relaxed ${onBand ? 'text-sui-mute' : 'text-color_text_sec'}`}>{s.text}</div>}
                            {s.extra}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}

/** A short list with a check mark per line, instead of bullets. */
export function Checklist({ items, onBand = false }: { items: string[]; onBand?: boolean }) {
    return (
        <ul className="space-y-3">
            {items.map((i) => (
                <li key={i} className={`flex gap-3 text-[15px] leading-relaxed ${onBand ? 'text-sui-ink' : 'text-color_text'}`}>
                    <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-sui-accent text-sui-accent-ink">
                        <Icon name="check" className="h-3 w-3" />
                    </span>
                    <span>{i}</span>
                </li>
            ))}
        </ul>
    );
}

/** A note from the Game9K team, set apart from the studio's own text. */
export function Note({ label, children }: { label: ReactNode; children: ReactNode }) {
    return (
        <div className="mt-3 flex gap-3 rounded-xl border border-orange-500/30 bg-orange-500/[0.07] px-4 py-3 text-[15px] text-color_text">
            <Icon name="info" className="mt-0.5 h-5 w-5 text-orange-600 dark:text-orange-300" />
            <p className="min-w-0 whitespace-pre-line break-words">
                <span className="font-semibold">{label}: </span>
                {children}
            </p>
        </div>
    );
}

/** A cover picture that fills its frame; a quiet tile while there is none. */
export function Cover({ src, title, className = '', eager = false }: { src: string | null | undefined; /** The game's name, shown when the picture does not load. */ title: string; className?: string; eager?: boolean }) {
    return (
        <div className={`relative overflow-hidden bg-sui-raised ${className}`}>
            {src ? (
                <GameCover src={src} title={title} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-sui-mute">
                    <Icon name="gamepad" className="h-10 w-10" />
                </span>
            )}
        </div>
    );
}
