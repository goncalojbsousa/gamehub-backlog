import { COLORS, LOCKUP } from '@/src/components/svg/logo-paths';

/**
 * Logo A "Huy hiệu" (docs/brand/README.md) for next/og share images: "Game" in
 * white, "9K" white on the Chip-blue badge, gold star. Every card sits on a dark
 * background, so the ink is fixed white rather than `--logo-ink`.
 */
export function OgLogo({ height = 56 }: { height?: number }) {
    const width = Math.round((Number(LOCKUP.w) / LOCKUP.h) * height);
    return (
        <svg width={width} height={height} viewBox={`0 0 ${LOCKUP.w} ${LOCKUP.h}`} xmlns="http://www.w3.org/2000/svg">
            <path d={LOCKUP.game} fill="#FFFFFF" />
            <path d={LOCKUP.badgeShadow} fill={COLORS.blueDeep} stroke={COLORS.blueDeep} strokeWidth={10} strokeLinejoin="round" />
            <path d={LOCKUP.badge} fill={COLORS.blue} stroke={COLORS.blue} strokeWidth={10} strokeLinejoin="round" />
            <path d={LOCKUP.nineK} fill="#FFFFFF" />
            <path d={LOCKUP.star} fill={COLORS.gold} />
        </svg>
    );
}
