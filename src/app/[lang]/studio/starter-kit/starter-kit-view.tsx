'use client';

/**
 * `/studio/starter-kit` (docs/nghiep-vu/72-bo-mau-khoi-dau-studio.md): download the kit,
 * turn it into your own game, submit it; and play the sample inside its pretend Game9K
 * host. The zip and the sample are written by tools/studio/build-starter-kit.mjs before
 * each build. The sample is an example only: never in the catalogue.
 */
import { useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { Band, Checklist, Hero, Icon, SectionHead, Steps, ui } from '@/src/components/studio-ui';
import { useStarterKitCopy } from './copy';

const ZIP_URL = '/downloads/game9k-starter-kit.zip';
const SOURCE_URL = 'https://github.com/xuankhanh1612/gamehub-backlog/tree/main/kits/starter-html5';
const HOST_URL = '/kits/starter-html5/host.html';

/** The calls already wired into the sample, with what each one tells Game9K. */
const SDK_CALLS = ['G9K.loading(40)', 'G9K.ready()', 'G9K.roundStart()', 'G9K.roundEnd(1250)'] as const;

export function StarterKitView() {
    const { t } = useLanguage();
    const k = useStarterKitCopy();
    return (
        <>
            <Hero back={{ href: '/studio', label: t('studio.title') }} title={k.title} lead={k.lead} size="md" visual={<SdkCalls />}>
                <div className="flex flex-wrap gap-3">
                    <a href={ZIP_URL} download className={ui.accent}>
                        <Icon name="download" />
                        {k.download}
                    </a>
                    <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className={ui.onBand}>
                        <Icon name="external" className="h-4 w-4" />
                        {k.source}
                    </a>
                </div>
                <p className="mt-3 text-[15px] text-sui-mute">{k.fileNote}</p>
            </Hero>
            <Band tone="paper" label="kit-steps">
                <SectionHead id="kit-steps" title={k.stepsTitle} />
                <Steps steps={k.steps.map(([title, text]) => ({ title, text }))} />
            </Band>
            <Band label="kit-try">
                <SectionHead id="kit-try" title={k.tryTitle} lead={k.tryLead} />
                <TrySample />
            </Band>
            <Band tone="paper" label="kit-inside">
                <div className="grid gap-6 md:grid-cols-2">
                    <section className={ui.card}>
                        <h2 id="kit-inside" className={`${ui.h3} mb-4`}>
                            {k.insideTitle}
                        </h2>
                        <Checklist items={k.inside} />
                    </section>
                    <section className={ui.card}>
                        <h2 className={`${ui.h3} mb-4`}>{k.beforeTitle}</h2>
                        <Checklist items={k.before} />
                        <p className="mt-4 flex flex-wrap gap-x-6">
                            <Link href="/studio/rules" className={ui.link}>
                                <Icon name="book" className="h-4 w-4" />
                                {k.rules}
                            </Link>
                            <Link href="/playground/test-game" className={ui.link}>
                                <Icon name="gamepad" className="h-4 w-4" />
                                {k.testGame}
                            </Link>
                        </p>
                        <Link href="/studio/submit" className={`${ui.primary} mt-3`}>
                            <Icon name="send" className="h-4 w-4" />
                            {k.submit}
                        </Link>
                    </section>
                </div>
            </Band>
        </>
    );
}

/** The four SDK calls as code, each with its meaning in the page's language. */
function SdkCalls() {
    const k = useStarterKitCopy();
    return (
        <dl className="grid gap-4 rounded-2xl bg-sui-raised p-5 ring-1 ring-sui-line sm:p-6">
            {SDK_CALLS.map((call, i) => (
                <div key={call} className="grid gap-x-5 gap-y-0.5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:items-baseline">
                    <dt dir="ltr" className="text-start font-mono text-[15px] font-semibold text-sui-accent">
                        {call}
                    </dt>
                    <dd className="text-[15px] leading-snug text-sui-mute">{k.calls[i]}</dd>
                </div>
            ))}
        </dl>
    );
}

/** The sample in host.html. The frame is only added on the button, so reading the page loads no game. */
function TrySample() {
    const { locale } = useLanguage();
    const k = useStarterKitCopy();
    const [on, setOn] = useState(false);
    // The kit itself speaks Vietnamese and English.
    const src = `${HOST_URL}?lang=${locale === 'vi' ? 'vi' : 'en'}`;
    const size = 'h-[960px] w-full rounded-2xl md:h-[720px]';
    if (on) return <iframe src={src} title={k.frameTitle} allow="autoplay" referrerPolicy="no-referrer" className={`${size} block border-0 bg-sui-band`} data-testid="kit-sample" />;
    return (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl bg-gradient-to-b from-sky-300 to-amber-100 px-5 py-10 text-center text-slate-800 sm:min-h-80">
            <Fruit />
            <p className="max-w-[44ch] text-balance text-base leading-relaxed">{k.sampleHow}</p>
            <button type="button" onClick={() => setOn(true)} className={ui.accent} data-testid="kit-play">
                <Icon name="play" className="h-4 w-4" />
                {k.play}
            </button>
        </div>
    );
}

/** The sample's own fruit and basket, drawn with its colours (kits/starter-html5/game.js). */
function Fruit() {
    return (
        <svg aria-hidden="true" viewBox="0 -8 200 128" className="h-28 w-auto">
            {[
                [44, 34, '#ef4444'],
                [104, 18, '#f97316'],
                [158, 42, '#84cc16'],
            ].map(([x, y, colour]) => (
                <g key={colour} transform={`translate(${x} ${y})`}>
                    <circle r="15" fill={String(colour)} />
                    <circle cx="-5" cy="-5" r="4.5" fill="#fff" opacity=".35" />
                    <ellipse cx="4.5" cy="-15.5" rx="5" ry="2.7" fill="#15803d" transform="rotate(-34 4.5 -15.5)" />
                </g>
            ))}
            <path d="M52 72h96l-12 44H64z" fill="#b45309" />
            <path d="M66 72l5 44M83 72l3 44M100 72v44M117 72l-3 44M134 72l-5 44" stroke="#92400e" strokeWidth="2" />
            <rect x="48" y="66" width="104" height="10" rx="5" fill="#d97706" />
        </svg>
    );
}
