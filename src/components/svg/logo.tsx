import type { SVGProps } from 'react';

interface LogoProps extends SVGProps<SVGSVGElement> {
    /**
     * Two marks, both taken from the Game9K / PlayCombo brand:
     *  - "lockup": the gradient tile, then "GAME" in the theme ink and "9K" in
     *    the accent colour, the two-tone treatment game9k-play uses
     *  - "tile": just the gradient "9K" tile, for the navbar and the app icon
     */
    variant?: 'lockup' | 'tile';
}

/**
 * Game9K logo.
 *
 * The tile, the play arrow and the letterforms come from the PlayCombo mark
 * (github.com/khanhlegood2/giochi-playcombo), re-drawn from the DejaVu Sans Bold
 * outlines this project already renders its headings with, so nothing depends on
 * Arial Black being installed.
 *
 * Colour works in two layers on purpose:
 *  - "GAME" inherits the `fill-…` class of the call site, so it stays legible in
 *    both themes. (`fill-current` took the page's text colour, black on dark pages.)
 *  - "9K" takes `--logo-accent`, which is defined per theme in globals.css. A
 *    single hardcoded value cannot clear WCAG AA on both the zinc-50 page and the
 *    stone-900 one, and the whole point of the two-tone mark is that "9K" reads
 *    as the brand accent at any size.
 *
 * Neither group is reachable from a call site's `fill-…` class alone: the accent
 * group also carries an inline `style.fill`, because an inherited utility on the
 * <svg> outranks a plain attribute and would flatten the mark to one colour.
 *
 * @param props - Standard SVG props, plus `variant` below.
 */
export function Logo({ className, variant = 'lockup', ...props }: LogoProps) {
    // One id per variant: the navbar tile and the hero lockup can share a page,
    // and duplicate <linearGradient> ids would be invalid markup.
    const gradientId = `game9k-${variant}`;
    const gradient = (
        <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c026d3" />
                <stop offset="0.5" stopColor="#7c3aed" />
                <stop offset="1" stopColor="#4f46e5" />
            </linearGradient>
        </defs>
    );

    if (variant === 'tile') {
        return (
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                className={className}
                role="img"
                aria-label="Game9K"
                {...props}
            >
                {gradient}
                <rect width="64" height="64" rx="15" fill={`url(#${gradientId})`} />
                <g fill="#ffffff">
                    <path transform="translate(7.733 44.030) scale(0.016113 -0.016113)" d="M205 33V309Q297 266 381.0 244.5Q465 223 547 223Q719 223 815.0 318.5Q911 414 928 602Q860 552 783.0 527.0Q706 502 616 502Q387 502 246.5 635.5Q106 769 106 987Q106 1228 262.5 1373.0Q419 1518 682 1518Q974 1518 1134.0 1321.0Q1294 1124 1294 764Q1294 394 1107.0 182.5Q920 -29 594 -29Q489 -29 393.0 -13.5Q297 2 205 33ZM680 752Q781 752 832.0 817.5Q883 883 883 1014Q883 1144 832.0 1210.0Q781 1276 680 1276Q579 1276 528.0 1210.0Q477 1144 477 1014Q477 883 528.0 817.5Q579 752 680 752Z" />
                    <path transform="translate(30.695 44.030) scale(0.016113 -0.016113)" d="M188 1493H573V948L1128 1493H1575L856 786L1649 0H1167L573 588V0H188Z" />
                </g>
            </svg>
        );
    }

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 196.46 64"
            className={className}
            role="img"
            aria-label="Game9K"
            {...props}
        >
            {gradient}
            <rect x="0" y="14.50" width="35" height="35" rx="9" fill={`url(#${gradientId})`} />
            <path d="M12.25 25.91L22.75 32.00L12.25 38.09Z" fill="#ffffff" />
            <g>
                <path transform="translate(49.000 43.331) scale(0.015179 -0.015179)" d="M1530 111Q1386 41 1231.0 6.0Q1076 -29 911 -29Q538 -29 320.0 179.5Q102 388 102 745Q102 1106 324.0 1313.0Q546 1520 932 1520Q1081 1520 1217.5 1492.0Q1354 1464 1475 1409V1100Q1350 1171 1226.5 1206.0Q1103 1241 979 1241Q749 1241 624.5 1112.5Q500 984 500 745Q500 508 620.0 379.0Q740 250 961 250Q1021 250 1072.5 257.5Q1124 265 1165 281V571H930V829H1530Z" />
                <path transform="translate(74.515 43.331) scale(0.015179 -0.015179)" d="M1094 272H492L397 0H10L563 1493H1022L1575 0H1188ZM588 549H997L793 1143Z" />
                <path transform="translate(98.573 43.331) scale(0.015179 -0.015179)" d="M188 1493H678L1018 694L1360 1493H1849V0H1485V1092L1141 287H897L553 1092V0H188Z" />
                <path transform="translate(129.507 43.331) scale(0.015179 -0.015179)" d="M188 1493H1227V1202H573V924H1188V633H573V291H1249V0H188Z" />
            </g>
            {/* Inline style, not just the attribute: a `fill-…` utility on the
                <svg> inherits down, and an inline declaration is the only thing
                that reliably outranks it, so "9K" stays violet everywhere. */}
            <g fill="var(--logo-accent, #7c3aed)" style={{ fill: 'var(--logo-accent, #7c3aed)' }}>
                <path transform="translate(150.742 43.331) scale(0.015179 -0.015179)" d="M205 33V309Q297 266 381.0 244.5Q465 223 547 223Q719 223 815.0 318.5Q911 414 928 602Q860 552 783.0 527.0Q706 502 616 502Q387 502 246.5 635.5Q106 769 106 987Q106 1228 262.5 1373.0Q419 1518 682 1518Q974 1518 1134.0 1321.0Q1294 1124 1294 764Q1294 394 1107.0 182.5Q920 -29 594 -29Q489 -29 393.0 -13.5Q297 2 205 33ZM680 752Q781 752 832.0 817.5Q883 883 883 1014Q883 1144 832.0 1210.0Q781 1276 680 1276Q579 1276 528.0 1210.0Q477 1144 477 1014Q477 883 528.0 817.5Q579 752 680 752Z" />
                <path transform="translate(172.371 43.331) scale(0.015179 -0.015179)" d="M188 1493H573V948L1128 1493H1575L856 786L1649 0H1167L573 588V0H188Z" />
            </g>
        </svg>
    );
}
