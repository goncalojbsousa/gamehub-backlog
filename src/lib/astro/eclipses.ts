/**
 * A2 · Nhật thực và nguyệt thực: a static table, not computed (docs/nghiep-vu/23, mục 18, luật 2).
 *
 * Source: NASA Goddard eclipse catalogue (F. Espenak), "Eclipses During 2027" and "Eclipses During
 * 2028" (https://eclipse.gsfc.nasa.gov/OH/OH2027.html, .../OH2028.html), time of greatest eclipse in
 * Terrestrial Dynamical Time (TD). UT = TD − ΔT, with ΔT = 73 s (EclipseWise gives 10:07:50.2 TD =
 * 10:06:37.4 UT1 for 2 Aug 2027, ΔT 72.8 s); the minute shown is right either way.
 *
 * Checked on 17/12/2026 against the NASA lists as quoted by search results (the NASA host itself was
 * not reachable from the build machine): 2027-02-06, 2027-02-20, 2027-08-02, 2027-08-17, 2028-07-06,
 * 2028-07-22, 2028-12-31. Rows marked `recheck` were taken from the same catalogue but their minute
 * could not be confirmed a second time; recheck them before each is announced.
 *
 * The `vietnam` column was worked out for six places from Điện Biên to Cà Mau with PyEphem (24/12/2026).
 * 02/08/2027 at sunset: TP.HCM 20% of the Sun's diameter, Cà Mau 26%, Đà Nẵng 9%, Hà Nội nothing.
 * 22/07/2028 in the morning: TP.HCM 38%, Cà Mau 43%, Đà Nẵng 21%, Hà Nội 4%.
 * 18/07/2027 has a penumbral magnitude of 0.0014 (NASA): nobody can notice it, anywhere.
 */

export type EclipseKind = 'solar-total' | 'solar-annular' | 'lunar-total' | 'lunar-partial' | 'lunar-penumbral';

export interface Eclipse {
    kind: EclipseKind;
    /** Greatest eclipse, TD, ISO without zone. */
    td: string;
    /** Where it is seen (Vietnamese, short); null when it is too faint to notice from anywhere. */
    where: string | null;
    /** Seen from Việt Nam; 'part': a solar eclipse that is only partial here, and not in every province. */
    vietnam: boolean | 'part';
    recheck?: true;
}

export const DELTA_T_S = 73;

export const ECLIPSES: readonly Eclipse[] = [
    { kind: 'solar-annular', td: '2027-02-06T16:00:47', where: 'Nam Mỹ, Đại Tây Dương, Tây Phi', vietnam: false },
    { kind: 'lunar-penumbral', td: '2027-02-20T23:14:06', where: 'châu Âu, châu Phi, châu Á', vietnam: true },
    { kind: 'lunar-penumbral', td: '2027-07-18T16:03:52', where: null, vietnam: false },
    { kind: 'solar-total', td: '2027-08-02T10:07:50', where: 'Tây Ban Nha, Bắc Phi (Luxor, Ai Cập), Trung Đông', vietnam: 'part' },
    { kind: 'lunar-penumbral', td: '2027-08-17T07:14:59', where: 'Thái Bình Dương, châu Mỹ', vietnam: false },
    { kind: 'lunar-partial', td: '2028-01-12T04:13:14', where: 'châu Mỹ, châu Âu, châu Phi', vietnam: false, recheck: true },
    { kind: 'solar-annular', td: '2028-01-26T15:08:59', where: 'Nam Mỹ, Tây Ban Nha', vietnam: false, recheck: true },
    { kind: 'lunar-partial', td: '2028-07-06T18:20:57', where: 'châu Âu, châu Phi, châu Á, Úc', vietnam: true },
    { kind: 'solar-total', td: '2028-07-22T02:56:40', where: 'Úc (Sydney), New Zealand', vietnam: 'part' },
    { kind: 'lunar-total', td: '2028-12-31T16:53:15', where: 'châu Âu, châu Phi, châu Á, Úc', vietnam: true },
];

/** A solar eclipse: its page tells how to look without hurting the eyes. */
export const isSolarEclipse = (e: { kind: string }): boolean => e.kind.startsWith('eclipse-solar-');

/** A solar eclipse people in Việt Nam can go out and watch: every line that lists it carries the short warning. */
export const needsEyeCare = (e: { kind: string; vietnam?: boolean | 'part' }): boolean => isSolarEclipse(e) && Boolean(e.vietnam);

/** Greatest eclipse in UT. */
export const eclipseAt = (e: Eclipse): Date => new Date(Date.parse(`${e.td}Z`) - DELTA_T_S * 1000);
