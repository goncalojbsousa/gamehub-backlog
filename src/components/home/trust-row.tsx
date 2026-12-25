import 'server-only';
/**
 * Four short promises under the first games of the home page (owner, 24/12/2026), for new players and parents.
 * Each must hold for EVERY game on the site, publishers' games included. Never "no ads": some of those games carry
 * their own. What each one rests on is checked in tests/player/home-trust-row.test.ts.
 * Drawn on the server, so it adds no page JavaScript; the height is in the HTML, so nothing moves.
 */
import type { ReactNode } from 'react';
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';
import { localePath } from '@/src/lib/i18n/locale-path';
import { serverT } from '@/src/lib/i18n/server-t';
import { REASON_IDS } from '@/src/app/[lang]/(legal)/about/reason-ids';

const PROMISES: ReadonlyArray<{ key: TranslationKey; anchor: string; icon: ReactNode }> = [
    // A list with a tick: chosen one by one.
    { key: 'home.trust.picked', anchor: REASON_IDS[9], icon: <path d="M4 6h9M4 12h6M4 18h6M13 16l3 3 5-7" /> },
    // A shield with a bar.
    { key: 'home.trust.noGambling', anchor: REASON_IDS[8], icon: <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6zM8.5 12h7" /> },
    // A browser window with a play mark.
    { key: 'home.trust.noInstall', anchor: REASON_IDS[4], icon: <path d="M3 5h18v14H3zM3 9h18M10.5 11.5v5l4-2.5z" /> },
    // An open door: walk in.
    { key: 'home.trust.free', anchor: REASON_IDS[4], icon: <path d="M3 21h18M6 21V4h7v17M13 6h5v15M10 12.5v.5" /> },
];

export function TrustRow({ locale }: { locale: LocaleCode }) {
    const t = serverT(locale);
    return (
        <ul data-testid="home-trust-row" aria-label={t('home.trust.label')} className="mb-6 grid grid-cols-2 gap-2 sm:mb-8 lg:grid-cols-4">
            {PROMISES.map(({ key, anchor, icon }) => (
                <li key={key} className="min-w-0">
                    {/* A plain link: a client-side move to /about does not scroll down to the reason. */}
                    <a
                        href={localePath(`/about#${anchor}`, locale)}
                        className="flex h-full min-h-11 items-center gap-2 rounded-lg border border-border_detail bg-color_sec px-2.5 py-1.5 text-[13px] font-medium leading-tight text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent lg:justify-center lg:text-sm"
                    >
                        <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-color_accent">
                            {icon}
                        </svg>
                        <span className="min-w-0">{t(key)}</span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
