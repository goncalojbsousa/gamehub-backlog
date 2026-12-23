import Link from '@/src/components/locale-link';
import type { LocaleCode } from '@/src/constants/locales';
import { serverT } from '@/src/lib/i18n/server-t';
import { guideOf, newsPath } from '@/src/lib/news/articles';

/**
 * On a game's page, under its frame: Chip points at "Hướng dẫn chơi game này" (doc 94). Nothing for a game
 * without a published guide. Server HTML, still picture, never over the game (P15).
 */
export function GuideInvite({ gameId, locale }: { gameId: string; locale: LocaleCode }) {
    const guide = guideOf(gameId);
    if (!guide) return null;
    const t = serverT(locale);
    return (
        <div data-testid="game-guide" className="mt-3 flex items-center gap-3 rounded-xl border border-border_detail bg-color_sec px-3 py-2">
            {/* chip-point points to the right: at the button, mirrored on the Arabic page. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/chip-fox/chip-point.svg" width={64} height={64} alt="" loading="lazy" decoding="async" className="h-16 w-16 shrink-0 object-contain rtl:-scale-x-100" />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-4">
                <p className="text-sm text-color_text">{t('news.guideLine')}</p>
                <Link
                    href={newsPath(guide.slug)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border_detail bg-color_main px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                    <span aria-hidden="true">📖</span>
                    {t('news.guide')}
                </Link>
            </div>
        </div>
    );
}
