import type { SVGProps } from 'react';
import { COLORS, LOCKUP, TILE } from './logo-paths';

interface LogoProps extends SVGProps<SVGSVGElement> {
    /**
     * - "lockup": the word "Game" followed by the 9K badge (navbar, sign-in)
     * - "tile": the 9K badge alone, as on the app icon
     */
    variant?: 'lockup' | 'tile';
}

/**
 * Game9K logo "Huy hiệu" (approved 18/12/2026, docs/brand/README.md): "Game" in
 * Be Vietnam Pro Black Italic, then "9K" in white on a Chíp-blue badge with a
 * gold four-point star. The 9 is a lining figure, as tall as the K and sitting
 * on the baseline, so it never reads as a "g". Paths come from tools/brand/logo-a.cjs.
 *
 * "Game" uses `--logo-ink` (night on light pages, white on dark ones, set per
 * theme in globals.css); the badge and the star keep their colours on both.
 */
export function Logo({ className, variant = 'lockup', ...props }: LogoProps) {
    if (variant === 'tile') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className={className} role="img" aria-label="Game9K" {...props}>
                <rect width="100" height="100" rx="22" fill={COLORS.blueDeep} />
                <rect width="100" height="93" rx="22" fill={COLORS.blue} />
                <path d={TILE.nineK} fill="#FFFFFF" />
                <path d={TILE.star} fill={COLORS.gold} />
            </svg>
        );
    }

    const badge = { strokeWidth: 10, strokeLinejoin: 'round' as const };
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox={`0 0 ${LOCKUP.w} ${LOCKUP.h}`}
            className={className}
            role="img"
            aria-label="Game9K"
            {...props}
        >
            {/* Ink goes through `style`: a CSS variable, which SVG attributes do not resolve everywhere. */}
            <path d={LOCKUP.game} style={{ fill: 'var(--logo-ink)' }} />
            <path d={LOCKUP.badgeShadow} fill={COLORS.blueDeep} stroke={COLORS.blueDeep} {...badge} />
            <path d={LOCKUP.badge} fill={COLORS.blue} stroke={COLORS.blue} {...badge} />
            <path d={LOCKUP.nineK} fill="#FFFFFF" />
            <path d={LOCKUP.star} fill={COLORS.gold} />
        </svg>
    );
}
