'use client';

/**
 * Nuôi Chip · đợt 2 (docs/nghiep-vu/45-nuoi-chip.md, mục 18): a small Chip box on the player's own
 * profile: Chip's picture for its mood, how big Chip is (Journey stage), tricks known (rank), and
 * the way to /chip/home. Only the profile's owner sees it, on their own device: Chip's mood and
 * care live on the device and are never shown to visitors.
 */
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useChipCare } from '@/src/lib/chip/use-chip-care';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import { POSE_FOR_MOOD, TRICK_COUNT, growthFor, poseSrc, tricksKnown } from '@/src/lib/chip/care';

export function ProfileChip() {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const care = useChipCare({ onChipHome: false });
    const { data } = useJourney({ kind: 'me' });
    const mood = care.mood === 'craving' ? 'happy' : care.mood;
    const growth = growthFor(data ? data.current : 1);
    return (
        <Link
            href="/chip/home"
            data-testid="profile-chip"
            className="mb-6 flex min-h-16 items-center gap-3 rounded-xl border border-border_detail bg-color_sec px-4 py-2 shadow transition-colors hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- a 48 px SVG */}
            <img src={poseSrc(POSE_FOR_MOOD[mood])} alt="" width={48} height={48} decoding="async" className="h-12 w-12 shrink-0" />
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-bold text-color_text">
                    {t('chip.profile.title')} · {t(`chip.growth.${growth}`)}
                </span>
                <span className="truncate text-xs text-color_text_sec">
                    {t('chip.profile.tricks', { n: tricksKnown(player?.progress?.level), total: TRICK_COUNT })} · {t(`chip.card.say.${mood}`)}
                </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-color_accent">{t('chip.card.home')} ›</span>
        </Link>
    );
}
