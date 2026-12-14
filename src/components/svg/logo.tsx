import type { SVGProps } from 'react';

interface LogoProps extends SVGProps<SVGSVGElement> {
    /**
     * Caption under the wordmark. The previous mark carried a tiny "GAMEHUB"
     * caption inside the tile, and that caption is what kept it readable in the
     * small navbar slot - keep it, relettered.
     */
    caption?: string;
    /** Hide the caption where the wordmark already stands alone (hero, footer). */
    showCaption?: boolean;
}

const CAPTION_BASELINE = 214;

/**
 * Game9K logo lockup: the wordmark plus its caption.
 *
 * The three glyphs are the DejaVu Sans Bold outlines this project already uses
 * for headings, converted to paths so the mark needs no webfont and stays crisp
 * at any size. Single-colour fill, so callers keep driving it with
 * `className="fill-..."` exactly as before.
 *
 * @param props - Standard SVG props plus the caption controls below.
 */
export function Logo({ className, caption = 'GAME9K', showCaption = true, ...props }: LogoProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="12 -3 601 222"
            className={className}
            role="img"
            aria-label="Game9K"
            {...props}
        >
            <path transform="translate(0.00 176.00) scale(0.117883 -0.117883)" d="M1530 111Q1386 41 1231.0 6.0Q1076 -29 911 -29Q538 -29 320.0 179.5Q102 388 102 745Q102 1106 324.0 1313.0Q546 1520 932 1520Q1081 1520 1217.5 1492.0Q1354 1464 1475 1409V1100Q1350 1171 1226.5 1206.0Q1103 1241 979 1241Q749 1241 624.5 1112.5Q500 984 500 745Q500 508 620.0 379.0Q740 250 961 250Q1021 250 1072.5 257.5Q1124 265 1165 281V571H930V829H1530Z" />
            <path transform="translate(224.16 176.00) scale(0.117883 -0.117883)" d="M205 33V309Q297 266 381.0 244.5Q465 223 547 223Q719 223 815.0 318.5Q911 414 928 602Q860 552 783.0 527.0Q706 502 616 502Q387 502 246.5 635.5Q106 769 106 987Q106 1228 262.5 1373.0Q419 1518 682 1518Q974 1518 1134.0 1321.0Q1294 1124 1294 764Q1294 394 1107.0 182.5Q920 -29 594 -29Q489 -29 393.0 -13.5Q297 2 205 33ZM680 752Q781 752 832.0 817.5Q883 883 883 1014Q883 1144 832.0 1210.0Q781 1276 680 1276Q579 1276 528.0 1210.0Q477 1144 477 1014Q477 883 528.0 817.5Q579 752 680 752Z" />
            <path transform="translate(418.15 176.00) scale(0.117883 -0.117883)" d="M188 1493H573V948L1128 1493H1575L856 786L1649 0H1167L573 588V0H188Z" />
            {showCaption && (
                <text
                    x="312.5"
                    y={CAPTION_BASELINE}
                    textAnchor="middle"
                    fontSize="34"
                    fontFamily="var(--font-sans, system-ui, -apple-system, Segoe UI, sans-serif)"
                    fontWeight="700"
                    letterSpacing="9"
                    className="fill-current"
                >
                    {caption}
                </text>
            )}
        </svg>
    );
}
