import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { isLocaleCode, type LocaleCode } from '@/src/constants/locales';
import { translations } from '@/src/constants/translations';
import { AppShell } from '@/src/components/app-shell';
import NotFoundView from '@/src/components/not-found-view';
import { LOCALE_HEADER } from '@/src/lib/i18n/locale-route';

/**
 * An address that matches no page, in any language, and every notFound()
 * (doc 52). With the root layout under [lang], Next renders this file, outside
 * the loading screen, so an unknown address gets a real 404. The middleware
 * tells the language of the address (`/en/...`) in a request header.
 */
async function localeOfRequest(): Promise<LocaleCode> {
    const value = (await headers()).get(LOCALE_HEADER);
    return isLocaleCode(value) ? value : 'vi';
}

export async function generateMetadata(): Promise<Metadata> {
    const locale = await localeOfRequest();
    // No canonical address (it would be "/_not-found"), never indexed.
    return { title: `${translations[locale]['notFound.title']} | Game9K`, alternates: { canonical: null }, robots: { index: false, follow: true } };
}

export default async function GlobalNotFound() {
    return (
        <AppShell locale={await localeOfRequest()}>
            <NotFoundView />
        </AppShell>
    );
}
