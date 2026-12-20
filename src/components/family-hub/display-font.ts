import localFont from 'next/font/local';

/**
 * The big hero title of /family (owner 20/12/2026: very large, very bold, white, like a cartoon
 * poster). Be Vietnam Pro Black, SIL Open Font License 1.1 (fonts/OFL.txt), self-hosted: no
 * font CDN. Subset to Latin, Latin-1, Latin Extended-A and Vietnamese (32 kB woff2).
 *
 * The brief suggested Black Han Sans; its font file has no accented Latin letters at all
 * (only ASCII and Korean), so "Gia đình" would have mixed two fonts in one word. Scripts this
 * subset lacks (Chinese, Japanese, Korean, Arabic, Hindi, Cyrillic) use the system's bold font.
 */
export const displayFont = localFont({
    src: './fonts/be-vietnam-pro-900.woff2',
    weight: '900',
    style: 'normal',
    display: 'swap',
    variable: '--font-family-hub',
    fallback: ['system-ui', 'Arial Black', 'Arial', 'sans-serif'],
});
