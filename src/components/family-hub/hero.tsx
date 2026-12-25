'use client';

/**
 * /family · the hero of Gia đình & Kids (owner 20/12/2026): a bright cartoon sky, round white
 * clouds, a very large white title, yellow underlined links, and Họ nhà Cún playing outdoors on
 * Earth in the lower half (public/brand/chip-fox/family-play.svg, drawn by
 * tools/brand/chip-fox/make.cjs). 9KShip, the official ship B (card-flying.svg), flies in the
 * top corner. Two static SVG files and no script of its own beyond the words.
 */
import { displayFont } from './display-font';
import { useFamilyHubCopy } from './copy';

/** One puffy cartoon cloud, flat at the bottom; drawn here (a few hundred bytes), no file. */
function Cloud({ className }: { className: string }) {
    return (
        <svg viewBox="0 0 220 100" aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
            <path
                d="M24 92C8 92 2 78 10 68C16 60 28 58 36 62C36 42 52 30 70 34C78 14 104 6 124 16C140 4 166 10 172 30C192 28 210 44 206 64C216 70 216 92 196 92Z"
                fill="#fff"
            />
            <path d="M24 92C14 92 8 86 8 80C40 86 170 86 212 78C212 86 206 92 196 92Z" fill="#D6ECFF" />
        </svg>
    );
}

export function FamilyHero() {
    const c = useFamilyHubCopy();
    return (
        <section aria-labelledby="family-hub-title" className={`${displayFont.variable} relative isolate overflow-hidden bg-gradient-to-b from-[#338AFF] to-[#5ACDFF] pt-20 sm:pt-32 lg:pt-24`}>
            <Cloud className="-left-8 bottom-[96px] w-28 opacity-95 sm:bottom-[150px] sm:w-40 lg:bottom-auto lg:left-[64%] lg:top-[15%] lg:w-48" />
            <Cloud className="right-[30%] top-[46%] hidden w-44 opacity-90 lg:block" />
            <Cloud className="-right-6 bottom-[150px] w-28 opacity-90 sm:bottom-[230px] sm:w-44 lg:bottom-auto lg:right-[8%] lg:top-[30%] lg:w-56" />
            {/* 9KShip in the corner of the sky: a long rocket with Chip at the porthole. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/brand/chip-fox/card-flying.svg"
                alt=""
                width={260}
                height={260}
                decoding="async"
                className="pointer-events-none absolute right-0 top-[4.5rem] w-20 -rotate-12 sm:right-6 sm:top-28 sm:w-32 lg:right-[3%] lg:top-20 lg:w-44"
            />

            <div className="relative z-10 mx-auto w-full max-w-[1680px] px-4 pb-2 pt-4 lg:px-6 lg:pt-8 2xl:px-8">
                <h1
                    id="family-hub-title"
                    className="max-w-[12ch] pr-14 font-[family-name:var(--font-family-hub)] text-[clamp(2.75rem,11vw,7.5rem)] sm:pr-0 font-black leading-[0.95] tracking-tight text-white [text-shadow:0_4px_0_rgba(30,27,75,0.28)]"
                >
                    {c.title}
                </h1>
                <p className="mt-3 max-w-xl text-base font-semibold text-white [text-shadow:0_1px_2px_rgba(30,27,75,0.35)] sm:text-lg lg:text-xl">{c.lead}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <a
                        href="#games"
                        className="inline-flex min-h-11 items-center rounded-full bg-[#FFEA00] px-6 text-lg font-black text-[#1E1B4B] underline decoration-2 underline-offset-4 shadow-[0_4px_0_#1E1B4B] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        {c.play} ↓
                    </a>
                    <a
                        href="#parents"
                        className="inline-flex min-h-11 items-center text-lg font-black text-[#FFEA00] underline decoration-2 underline-offset-4 [text-shadow:0_2px_0_#1E1B4B] hover:decoration-4 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        {c.parents} ↓
                    </a>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                    {c.promises.map((p) => (
                        <li key={p} className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/50 sm:text-sm">
                            ✓ {p}
                        </li>
                    ))}
                </ul>
            </div>

            {/* The family overlaps the bottom of the words: the top of the picture is open sky. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/brand/chip-fox/family-play.svg"
                alt={c.sceneAlt}
                width={1600}
                height={560}
                fetchPriority="high"
                decoding="async"
                className="relative -mt-24 block h-[270px] w-full object-cover object-bottom sm:-mt-28 sm:h-[340px] lg:-mt-36 lg:h-[420px] 2xl:h-[480px]"
            />
        </section>
    );
}
