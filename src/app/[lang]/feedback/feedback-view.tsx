'use client';

/**
 * `/feedback`: a player tells the Game9K team what they like, what is wrong or
 * what they would add. No account (P3), no email or phone asked. Signed-in
 * players follow their own Góp ý and read the team's one-way reply beside the
 * form ("Góp ý của tôi"); they cannot write back in it, so it is not a chat
 * (see /parents). What changed because of it: /feedback/updates.
 * `?from=/path` (set by the footer link) names the page the player came from;
 * they can untick it. Ends on a thank-you with a way back, never a dead end (P6).
 */

import Link from '@/src/components/locale-link';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { useFeedbackCopy } from './copy';
import { MyFeedback } from './my-feedback';
import { useUser } from '@/src/context/userContext';
import { cleanPage, deviceOf, FEEDBACK_KINDS, MESSAGE_MAX, MESSAGE_MIN, type FeedbackKind } from '@/src/lib/feedback/rules';

type State = 'idle' | 'sending' | 'sent';

export function FeedbackView() {
    const { t, locale } = useLanguage();
    const c = useFeedbackCopy();
    const ids = useId();
    const [kind, setKind] = useState<FeedbackKind>('PROBLEM');
    const [message, setMessage] = useState('');
    const [from, setFrom] = useState<string | null>(null);
    const [attach, setAttach] = useState(true);
    const [state, setState] = useState<State>('idle');
    const [error, setError] = useState<string | null>(null);
    const [refresh, setRefresh] = useState(0);
    const { isAuthenticated } = useUser();

    useEffect(() => {
        setFrom(cleanPage(new URLSearchParams(window.location.search).get('from')));
    }, []);

    const length = message.trim().length;

    async function submit(e: FormEvent) {
        e.preventDefault();
        if (state === 'sending') return;
        if (length < MESSAGE_MIN) {
            setError(c.tooShort);
            return;
        }
        setState('sending');
        setError(null);
        try {
            const res = await fetch('/api/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    kind,
                    message,
                    page: attach ? from : null,
                    lang: locale.slice(0, 2),
                    device: deviceOf(window.innerWidth),
                }),
            });
            if (res.ok) {
                setState('sent');
                setMessage('');
                setRefresh((n) => n + 1);
                return;
            }
            setError(res.status === 429 ? c.rate : res.status === 400 ? c.tooShort : t('err.generic'));
        } catch {
            setError(t('err.generic'));
        }
        setState('idle');
    }

    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="container mx-auto max-w-5xl px-4 py-6">
                <h1 className="text-2xl font-bold text-color_text sm:text-4xl">{c.title}</h1>
                <p className="mt-3 max-w-2xl text-lg text-color_text_sec">{c.lead}</p>

                <div className="mt-8 grid items-start gap-6 lg:grid-cols-2 lg:gap-8">
                    {state === 'sent' ? (
                        <section aria-live="polite" className="rounded-lg border border-border_detail bg-color_sec p-6">
                            <h2 className="text-xl font-semibold text-color_text">{c.thanksTitle}</h2>
                            <p className="mt-2 text-color_text_sec">{c.thanksText}{isAuthenticated ? ` ${c.thanksTrack}` : ''}</p>
                            <div className="mt-5 flex flex-wrap gap-3">
                                <Link href={from ?? '/'} className="inline-flex min-h-11 items-center rounded-lg bg-color_reverse px-5 font-semibold text-color_main hover:opacity-90">
                                    {from ? c.back : c.play}
                                </Link>
                                <button type="button" onClick={() => setState('idle')} className="inline-flex min-h-11 items-center rounded-lg border border-border_detail px-5 font-medium text-color_text hover:bg-color_hover">
                                    {c.again}
                                </button>
                            </div>
                        </section>
                    ) : (
                        <form onSubmit={submit} noValidate data-clarity-mask="true" className="rounded-lg border border-border_detail bg-color_sec p-5 sm:p-6">
                            <fieldset>
                                <legend className="font-semibold text-color_text">{c.kindLabel}</legend>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {FEEDBACK_KINDS.map((k) => (
                                        <label
                                            key={k}
                                            className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-color_accent ${
                                                kind === k ? 'border-color_accent bg-color_accent text-white dark:text-background' : 'border-border_detail text-color_text hover:bg-color_hover'
                                            }`}
                                        >
                                            <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
                                            {c[`kind_${k}`]}
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            <label htmlFor={`${ids}-msg`} className="mt-6 block font-semibold text-color_text">{c.messageLabel}</label>
                            <textarea
                                id={`${ids}-msg`}
                                value={message}
                                onChange={(e) => {
                                    setMessage(e.target.value.slice(0, MESSAGE_MAX));
                                    if (error) setError(null);
                                }}
                                rows={6}
                                maxLength={MESSAGE_MAX}
                                placeholder={c[`placeholder_${kind}`]}
                                aria-describedby={`${ids}-note ${ids}-count`}
                                className="mt-2 w-full rounded-lg border border-border_detail bg-background p-3 text-base text-color_text placeholder:text-color_text_sec focus:border-color_accent focus:outline-none"
                            />
                            <div className="mt-1 flex justify-between gap-4 text-sm text-color_text_sec">
                                <p id={`${ids}-note`}>{c.privacy}</p>
                                <span id={`${ids}-count`} className="shrink-0 tabular-nums">{length}/{MESSAGE_MAX}</span>
                            </div>

                            {from ? (
                                <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-color_text">
                                    <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="h-5 w-5 accent-color_accent" />
                                    <span className="break-all">{c.attachPage.replace('{page}', from)}</span>
                                </label>
                            ) : null}

                            {error ? <p role="alert" className="mt-4 text-red-600 dark:text-red-400">{error}</p> : null}

                            <button
                                type="submit"
                                disabled={state === 'sending'}
                                className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-color_reverse px-6 font-semibold text-color_main hover:opacity-90 disabled:opacity-60 sm:w-auto"
                            >
                                {state === 'sending' ? c.sending : c.send}
                            </button>
                        </form>
                    )}

                    <MyFeedback c={c} refresh={refresh} />
                </div>

                <nav aria-label={c.title} className="mt-8 flex flex-wrap gap-x-6 gap-y-1 text-color_text_sec">
                    <Link href="/feedback/updates" className="flex min-h-11 items-center font-semibold text-color_accent hover:underline">{c.updatesLink} →</Link>
                    <Link href="/parents" className="flex min-h-11 items-center hover:text-color_text">{t('footer.forParents')}</Link>
                    <Link href="/roadmap" className="flex min-h-11 items-center hover:text-color_text">{t('footer.roadmap')}</Link>
                    <Link href="/about" className="flex min-h-11 items-center hover:text-color_text">{t('footer.aboutGame9K')}</Link>
                    <Link href="/studio" className="flex min-h-11 items-center hover:text-color_text">{t('footer.forStudios')}</Link>
                </nav>
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
