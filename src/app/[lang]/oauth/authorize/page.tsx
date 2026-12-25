import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { ConsentView, type ConsentState } from '@/src/components/connector/consent-view';
import { Navbar } from '@/src/components/navbar/navbar';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { consentTicket, pendingFrom } from '@/src/lib/connector/pending';
import { linkAccount } from '@/src/lib/connector/store';
import { localePath } from '@/src/lib/i18n/locale-path';
import { langParam } from '@/src/lib/seo/meta';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Claude · Game9K', robots: { index: false, follow: false } };

async function consentState(lang: ReturnType<typeof langParam>): Promise<ConsentState> {
    const pending = pendingFrom(await headers());
    if (!pending) return { kind: 'again' };
    const userId = await getUserId();
    const account = userId ? await linkAccount(userId) : null;
    // The request stays in its cookie, so the way back is this short address.
    if (!userId || !account) redirect(localePath('/auth/sign-in?callbackUrl=%2Foauth%2Fauthorize', lang));
    if (account.refusal) return { kind: 'refused', refusal: account.refusal };
    const ticket = consentTicket(pending, userId);
    return ticket ? { kind: 'ask', username: account.username, scopes: pending.scopes, ticket } : { kind: 'again' };
}

/** /oauth/authorize: the consent screen of the Claude connector (docs/nghiep-vu/138). Writes nothing until "Đồng ý". */
export default async function AuthorizePage({ params }: { params: Promise<{ lang?: string }> }) {
    const state = await consentState(langParam(await params));
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-xl px-4 py-6">
                <ConsentView state={state} />
            </div>
        </main>
    );
}
