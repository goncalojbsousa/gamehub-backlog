/** Jam dates in the reader's language, always Vietnam time. Safe on the client. */

const TZ = 'Asia/Ho_Chi_Minh';

/** An instant, or a Vietnam calendar day ("YYYY-MM-DD", taken at noon so it never slips a day). */
const at = (value: string): Date => new Date(value.length === 10 ? `${value}T12:00:00+07:00` : value);

const tag = (locale: string): string => (locale === 'ar' ? 'ar-u-nu-latn' : locale);

function parts(value: string): Record<string, string> {
    const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    return Object.fromEntries(f.formatToParts(at(value)).map((p) => [p.type, p.value]));
}

/** "23/12" or "23/12/2026" in Vietnamese; "23 Dec", "23 Dec 2026" and the like elsewhere. */
export function jamDate(value: string, locale: string, year = false): string {
    if (locale === 'vi') {
        const p = parts(value);
        return `${p.day}/${p.month}${year ? `/${p.year}` : ''}`;
    }
    return new Intl.DateTimeFormat(tag(locale === 'en' ? 'en-GB' : locale), { timeZone: TZ, day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).format(at(value));
}

/** The day, with the hour unless it is midnight (a day that simply starts). */
export function jamMoment(value: string, locale: string, year = false): string {
    const p = parts(value);
    const time = `${p.hour}:${p.minute}`;
    return time === '00:00' ? jamDate(value, locale, year) : `${jamDate(value, locale, year)}, ${time}`;
}

/** "05/01 – 24/01"; the end says its year when the two differ. */
export function jamRange(from: string, to: string, locale: string): string {
    if (jamDate(from, locale, true) === jamDate(to, locale, true)) return jamDate(from, locale);
    return `${jamDate(from, locale)} – ${jamDate(to, locale, parts(from).year !== parts(to).year)}`;
}

/** The Vietnam day `n` days after a day or instant. */
export function dayAfter(value: string, n: number): string {
    const p = parts(value);
    return new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + n)).toISOString().slice(0, 10);
}

/** Calendar days from one to the other, both counted. */
export function daysCounted(from: string, to: string): number {
    return Math.round((Date.parse(dayAfter(to, 0)) - Date.parse(dayAfter(from, 0))) / 86_400_000) + 1;
}
