import localFont from 'next/font/local';

/**
 * The bold, condensed, slanted letters of /leaderboard (owner 21/12/2026: "like a cartoon game
 * UI"). Barlow Condensed ExtraBold Italic, SIL Open Font License 1.1 (fonts/OFL.txt), from the
 * @fontsource/barlow-condensed package, self-hosted: no font CDN. Latin, Latin-1, Latin
 * Extended-A and Vietnamese merged into one 27 kB woff2 (pyftmerge + pyftsubset), so a title
 * like "Bảng xếp hạng" never mixes two fonts in one word. Scripts this subset lacks (Chinese,
 * Japanese, Korean, Arabic, Hindi, Cyrillic) use the system's bold font.
 * Only /leaderboard imports it, so only that page preloads it.
 */
export const arenaFont = localFont({
    src: './fonts/barlow-condensed-800-italic.woff2',
    weight: '800',
    style: 'italic',
    display: 'swap',
    variable: '--font-arena',
    fallback: ['system-ui', 'Arial Narrow', 'Arial', 'sans-serif'],
});
