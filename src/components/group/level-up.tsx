'use client';

/**
 * S1 · N7: the planet levelled up. Shown once on each device, the first time a member
 * opens the group after it happened (within 14 days). Credits the whole group, lists the
 * three rewards (a decoration, a new story chapter, a group badge: nothing to buy or sell,
 * no ads, no prizes) and offers to share. Never starts a game by itself.
 */

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import type { LevelUpView } from '@/src/lib/friends/planet';
import type { PlacedDecoration } from '@/src/lib/friends/planet-rewards';
import type { GroupKind } from '@/src/lib/friends/rules';
import { DECORATION_ICON } from '@/src/lib/friends/planet-rewards';
import { planetImage } from '@/src/lib/planet/themes';

interface Props {
    groupName: string;
    kind: GroupKind;
    level: LevelUpView;
    theme: string;
    decoration: PlacedDecoration | null;
    shareUrl: string;
    /** The group's story page (S3); the reward line links there. */
    storyHref?: string;
    onClose: () => void;
}

export default function LevelUp({ groupName, level, theme, decoration, shareUrl, storyHref, onClose }: Props) {
    const { t, locale } = useLanguage();
    const [copied, setCopied] = useState(false);
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const decorName = decoration ? t(`s1.decor.${decoration.id}` as TranslationKey) : null;
    const text = t('s1.lvShareText', { group: groupName, level: level.level });

    const share = async () => {
        const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
        if (nav.share) {
            await nav.share({ title: groupName, text, url: shareUrl }).catch(() => undefined);
            return;
        }
        await navigator.clipboard?.writeText(`${text} ${shareUrl}`).then(() => setCopied(true));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="lv-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-border_detail bg-color_main p-6 shadow-2xl"
            >
                <div className="flex items-start gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={planetImage(theme, 600)} alt="" width={88} height={88} className="h-22 w-22 flex-none rounded-2xl bg-stone-900 object-cover motion-safe:animate-[pulse_1.4s_ease-in-out_2]" />
                    <div className="min-w-0">
                        <p className="truncate text-sm text-color_text_sec">{groupName}</p>
                        <h2 id="lv-title" className="text-2xl font-bold text-color_text">{t('s1.lvTitle', { level: level.level })}</h2>
                    </div>
                </div>
                <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-color_text">
                    {t('s1.lvCredit', { n: level.contributors, xp: level.xp.toLocaleString(locale), days: level.days })}
                </p>

                <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-color_text_sec">{t('s1.lvRewards')}</h3>
                <ul className="mt-2 space-y-2 text-sm text-color_text">
                    {decoration && decorName ? (
                        <li className="flex items-center gap-3">
                            <span aria-hidden className="text-xl">{DECORATION_ICON[decoration.id]}</span>
                            {t('s1.lvDecor', { name: decoration.sparkling ? t('s1.decorSparkling', { name: decorName }) : decorName })}
                        </li>
                    ) : null}
                    <li className="flex items-center gap-3">
                        <span aria-hidden className="text-xl">📖</span>
                        {storyHref ? (
                            <Link href={storyHref} className="font-medium text-color_accent hover:underline">{t('s1.lvStory')}</Link>
                        ) : (
                            t('s1.lvStory')
                        )}
                    </li>
                    <li className="flex items-center gap-3">
                        <span aria-hidden className="text-xl">🏅</span>
                        {t('s1.lvBadge', { group: groupName, level: level.level })}
                    </li>
                </ul>

                <div className="mt-6 flex flex-col gap-2">
                    <Link
                        href="/daily"
                        className="flex min-h-12 items-center justify-center rounded-full bg-blue-600 px-4 text-base font-bold text-white hover:bg-blue-700"
                    >
                        {t('s1.playCta')}
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => void share()} className="min-h-11 rounded-xl border border-border_detail px-4 font-medium text-color_text hover:bg-color_hover">
                            {copied ? t('sheet.copied') : t('s1.lvShare')}
                        </button>
                        <button ref={closeRef} type="button" onClick={onClose} className="min-h-11 rounded-xl border border-border_detail px-4 font-medium text-color_text hover:bg-color_hover">
                            {t('planet.close')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
