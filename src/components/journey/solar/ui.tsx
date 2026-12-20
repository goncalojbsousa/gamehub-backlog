'use client';

/** H4 · H5 · Small pieces shared by the solar-system and review pages. */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { ChipAvatar } from '@/src/components/story/chip-avatar';
import { stageNumber, type BodyId, type BodyState } from './bodies';
import { stageOf } from '@/src/lib/journey/stages';
import type { ShipState } from './ship';

export const pageWrap = 'mx-auto w-full max-w-[1680px] px-4 pb-10 pt-4 lg:px-6 2xl:px-8';
export const card = 'rounded-2xl border border-border_detail bg-color_sec p-4';

export function ShipHeader({ back, ship, loading, title, lead }: { back: string; ship: ShipState | null; loading: boolean; title: string; lead: string }) {
    const { t } = useLanguage();
    const shipName = ship ? (ship.kind === 'GROUP' && ship.name ? t('j2.ship.group', { name: ship.name }) : t('j2.ship.solo')) : null;
    return (
        <header>
            <Link href={back} className="inline-flex min-h-6 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {t('j2.back')}
            </Link>
            <h1 className="mt-1 text-2xl font-bold text-color_text sm:text-3xl">{title}</h1>
            <p className="mt-1 min-h-5 text-sm text-color_text_sec">
                {shipName ? <span className="font-medium text-color_text">{shipName}</span> : loading ? <span aria-busy="true">…</span> : null}
                {shipName && lead ? ' · ' : ''}
                {lead}
            </p>
        </header>
    );
}

const BADGE: Record<BodyState, { key: 'j2.state.home' | 'j2.state.collected' | 'j2.state.current' | 'j2.state.waiting' | 'j2.state.locked'; cls: string }> = {
    home: { key: 'j2.state.home', cls: 'text-emerald-500' },
    collected: { key: 'j2.state.collected', cls: 'text-emerald-500' },
    current: { key: 'j2.state.current', cls: 'text-sky-500' },
    waiting: { key: 'j2.state.waiting', cls: 'text-amber-500' },
    locked: { key: 'j2.state.locked', cls: 'text-color_text_sec' },
};

export function StateBadge({ state, id }: { state: BodyState; id: BodyId }) {
    const { t, locale } = useLanguage();
    const b = BADGE[state];
    // A stage not released yet: "Sắp mở", with the expected day when there is one (never a countdown).
    const expected = state === 'waiting' ? stageOf(stageNumber(id)).expected : null;
    const text = expected
        ? t('j2.state.waitingOn', { date: new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${expected}T00:00:00Z`)) })
        : t(b.key);
    return <span className={`block text-[11px] font-normal leading-tight ${b.cls}`}>{text}</span>;
}

export function ChipLine({ text }: { text: string }) {
    const { t } = useLanguage();
    return (
        <p className="flex items-center gap-3 rounded-2xl bg-blue-500/10 p-3 text-sm text-color_text">
            <ChipAvatar size={36} label={t('j2.chip')} />
            <span className="min-w-0">{text}</span>
        </p>
    );
}

export function PlayLink() {
    const { t } = useLanguage();
    return (
        <Link href="/" className="flex min-h-11 w-full items-center justify-center rounded-full bg-blue-600 px-5 text-base font-semibold text-white hover:bg-blue-700">
            ▶ {t('j2.play')}
        </Link>
    );
}

/** Signed out or not a member: a sentence and a way on, never a dead end. */
export function Notice({ title, text, signInNext, back }: { title: string; text: string; signInNext?: string; back?: string }) {
    const { t } = useLanguage();
    return (
        <div className={pageWrap}>
            <h1 className="text-2xl font-bold text-color_text">{title}</h1>
            <div className={`${card} mt-4 max-w-xl text-center`}>
                <p className="text-color_text">{text}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                    {signInNext ? (
                        <Link href={`/auth/sign-in?callbackUrl=${encodeURIComponent(signInNext)}`} className="inline-flex min-h-11 items-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700">
                            {t('nav.signIn')}
                        </Link>
                    ) : null}
                    {back ? (
                        <Link href={back} className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-5 text-sm font-medium text-color_text hover:bg-color_hover">
                            ← {t('j2.back')}
                        </Link>
                    ) : null}
                    <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-border_detail px-5 text-sm font-medium text-color_text hover:bg-color_hover">
                        ▶ {t('j2.play')}
                    </Link>
                </div>
            </div>
        </div>
    );
}

export { ImageCredit } from './image-credit';
