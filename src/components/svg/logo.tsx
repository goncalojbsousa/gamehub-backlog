import { useId } from 'react';
import type { SVGProps } from 'react';

interface LogoProps extends SVGProps<SVGSVGElement> {
    /**
     * - "lockup": the word "Game" followed by the 9K mark (navbar, sign-in)
     * - "tile": the 9K mark on the night tile, as on the app icon
     */
    variant?: 'lockup' | 'tile';
}

const GOLD = '#FBBF24';

/** "Game" in Be Vietnam Pro ExtraBold, as outlines, so the page loads no extra font. */
const GAME = 'M413 750Q319 750 248.0 718.0Q177 686 129.5 631.5Q82 577 58.5 509.5Q35 442 35 371Q35 300 59.0 232.0Q83 164 130.5 109.5Q178 55 250.0 22.5Q322 -10 418 -10Q494 -10 548.0 9.0Q602 28 638.5 58.0Q675 88 697.5 121.5Q720 155 731.5 184.5Q743 214 746.5 233.0Q750 252 750 252H578Q578 252 572.5 235.5Q567 219 550.5 197.0Q534 175 502.0 158.5Q470 142 418 142Q350 142 304.5 175.0Q259 208 236.0 260.0Q213 312 213 368Q213 426 236.5 478.5Q260 531 306.0 565.0Q352 599 420 599Q492 599 534.5 564.0Q577 529 587 471H404V336H758V395Q758 512 713.5 591.0Q669 670 591.0 710.0Q513 750 413 750Z M1051.0 200Q1103.0 200 1135.5 217.0Q1168.0 234 1184.5 251.5Q1201.0 269 1203.0 273H1211.0V210H1382.0V740H1211.0V677H1203.0Q1201.0 681 1184.5 699.0Q1168.0 717 1135.5 733.5Q1103.0 750 1051.0 750Q993.0 750 950.0 726.5Q907.0 703 878.0 663.5Q849.0 624 835.0 575.0Q821.0 526 821.0 475Q821.0 424 835.0 375.0Q849.0 326 878.0 286.5Q907.0 247 950.0 223.5Q993.0 200 1051.0 200ZM1105.0 337Q1068.0 337 1043.0 357.5Q1018.0 378 1006.0 409.5Q994.0 441 994.0 475Q994.0 509 1006.0 540.5Q1018.0 572 1043.0 592.5Q1068.0 613 1105.0 613Q1142.0 613 1166.5 592.5Q1191.0 572 1203.5 540.5Q1216.0 509 1216.0 475Q1216.0 441 1203.5 409.5Q1191.0 378 1166.5 357.5Q1142.0 337 1105.0 337Z M1470.0 740V210H1641.0V281H1647.0Q1665.0 249 1699.5 224.5Q1734.0 200 1790.0 200Q1850.0 200 1885.5 227.5Q1921.0 255 1936.0 295H1939.0Q1951.0 274 1972.5 252.0Q1994.0 230 2026.0 215.0Q2058.0 200 2102.0 200Q2157.0 200 2191.5 224.5Q2226.0 249 2242.5 287.0Q2259.0 325 2259.0 366V740H2088.0V416Q2088.0 383 2071.0 361.0Q2054.0 339 2020.0 339Q1983.0 339 1966.5 364.0Q1950.0 389 1950.0 421V740H1779.0V416Q1779.0 384 1762.5 361.5Q1746.0 339 1711.0 339Q1674.0 339 1657.5 364.5Q1641.0 390 1641.0 421V740Z M2618.0 750Q2547.0 750 2495.0 726.5Q2443.0 703 2408.5 663.5Q2374.0 624 2357.5 575.0Q2341.0 526 2341.0 474Q2341.0 424 2357.0 375.0Q2373.0 326 2406.0 286.5Q2439.0 247 2490.5 223.5Q2542.0 200 2613.0 200Q2689.0 200 2746.5 232.5Q2804.0 265 2836.5 327.5Q2869.0 390 2869.0 479V519H2513.0Q2516.0 560 2542.5 590.5Q2569.0 621 2618.0 621Q2655.0 621 2674.5 607.5Q2694.0 594 2701.0 580.0Q2708.0 566 2708.0 566H2865.0Q2865.0 566 2860.0 584.5Q2855.0 603 2841.0 630.5Q2827.0 658 2800.0 685.5Q2773.0 713 2728.5 731.5Q2684.0 750 2618.0 750ZM2512.0 420H2705.0Q2703.0 373 2676.5 349.0Q2650.0 325 2610.0 325Q2571.0 325 2543.5 349.0Q2516.0 373 2512.0 420Z';

/**
 * The 9K mark in a 150 x 100 box ("Ngôi sao chạm", approved 18/12/2026,
 * docs/brand/). The bowl of the 9 is a small planet with a gold orbit (also the
 * ripple of a tap), the K's upper arm reaches for the four-point star, and two
 * dots on the orbit are friends playing together. Drawn by tools/brand/mark.cjs.
 *
 * The orbit passes in front of the planet: a mask cuts a thin gap out of the
 * planet under it, so the mark needs no background colour and sits on any page.
 */
function Mark({ ink, small, maskId }: { ink: string; small?: boolean; maskId: string }) {
    const ring = small ? 6 : 4.2;
    const letter = small ? 13.5 : 12;
    const front = 'M11.69 55.86 A37 11.5 -22 0 0 80.31 28.14';
    const back = 'M11.69 55.86 A37 11.5 -22 0 1 80.31 28.14';
    // Ink goes through `style`: it can be a CSS variable, which SVG attributes do not resolve everywhere.
    const stroke = { fill: 'none', strokeWidth: letter, strokeLinecap: 'round' as const, style: { stroke: ink } };
    const orbit = { fill: 'none', stroke: GOLD, strokeWidth: ring, strokeLinecap: 'round' as const };
    return (
        <>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="100">
                <rect width="150" height="100" fill="white" />
                <path d={front} fill="none" stroke="black" strokeWidth={ring + 3.4} />
            </mask>
            <path d={back} {...orbit} />
            <path d="M61 42 V60 C61 80 48 88 30 88" {...stroke} />
            <circle cx="46" cy="42" r="21" style={{ fill: ink }} mask={`url(#${maskId})`} />
            <path d={front} {...orbit} />
            {!small && (
                <>
                    <circle cx="14.62" cy="48.1" r="2.9" style={{ fill: ink }} />
                    <circle cx="21.48" cy="42.13" r="2.9" style={{ fill: ink }} />
                </>
            )}
            <path d="M101 27 V88" {...stroke} />
            <path d="M103 63 L125 41" {...stroke} />
            <path d="M110 56 L128 88" {...stroke} />
            <path
                d={
                    small
                        ? 'M138 12 C140.86 22.14 140.86 22.14 151 25 C140.86 27.86 140.86 27.86 138 38 C135.14 27.86 135.14 27.86 125 25 C135.14 22.14 135.14 22.14 138 12Z'
                        : 'M138 14 C140.42 22.58 140.42 22.58 149 25 C140.42 27.42 140.42 27.42 138 36 C135.58 27.42 135.58 27.42 127 25 C135.58 22.58 135.58 22.58 138 14Z'
                }
                fill={GOLD}
            />
        </>
    );
}

/**
 * Game9K logo. Ink is `--logo-ink` (night on light pages, white on dark ones,
 * set per theme in globals.css); the star and the orbit are always gold.
 */
export function Logo({ className, variant = 'lockup', ...props }: LogoProps) {
    // One id per instance: the navbar and the sign-in page can share a page.
    const maskId = `g9k-${useId().replace(/:/g, '')}`;

    if (variant === 'tile') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className={className} role="img" aria-label="Game9K" {...props}>
                <rect width="100" height="100" rx="22" fill="#1E1B4B" />
                <g transform="translate(5 24.33) scale(0.6)">
                    <Mark ink="#FFFFFF" small maskId={maskId} />
                </g>
            </svg>
        );
    }

    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 398.5 100" className={className} role="img" aria-label="Game9K" {...props}>
            <path d={GAME} transform="translate(0 31) scale(0.08243)" style={{ fill: 'var(--logo-ink)' }} />
            <g transform="translate(246.5 0)">
                <Mark ink="var(--logo-ink)" maskId={maskId} />
            </g>
        </svg>
    );
}
