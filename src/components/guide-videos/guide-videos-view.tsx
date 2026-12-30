'use client';

/**
 * Working part of "Video hướng dẫn" (doc 159). Nothing loads from YouTube, not even a picture, before the player
 * presses play; whoever is not known to be 18 or older never sees that part, and is not told why.
 */
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useGuestAgeBand } from '@/src/components/age/use-guest-age';
import Link from '@/src/components/locale-link';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useUser } from '@/src/context/userContext';
import type { GuideCopy } from '@/src/lib/guide-videos/copy';
import { mayWatchYouTube, type PublicGuide } from '@/src/lib/guide-videos/rules';
import { YouTubeCard } from './youtube-card';

const GuideSender = dynamic(() => import('./guide-sender').then((m) => m.GuideSender), { ssr: false });

export interface ClipView {
    id: string;
    src: string;
    poster: string;
    /** Subtitles in the page's language, or null. */
    track: string | null;
}

export interface GuideView {
    c: GuideCopy;
    lang: string;
    dir: 'ltr' | 'rtl';
    game: string;
    cover: string;
    clips: ClipView[];
    videos: PublicGuide[];
    /** Players' YouTube links are on. */
    open: boolean;
    signInHref: string;
}

export function GuideVideosView(view: GuideView) {
    const { c, clips, videos } = view;
    const { isAuthenticated, isLoading } = useUser();
    const player = useOptionalPlayer();
    const band = useGuestAgeBand();
    const [sending, setSending] = useState(false);
    const [playing, setPlaying] = useState<string | null>(null);
    const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
    const adult = view.open && !isLoading && mayWatchYouTube(player?.progress?.age, isAuthenticated, band);
    if (!clips.length && !adult) return null;

    const opened = (from: 'own' | 'youtube') => void player?.record({ kind: 'track', name: 'guide_video_open', props: { gameSlug: view.game, from } });
    const shown = videos.filter((v) => !hidden.has(v.id));

    return (
        <section id="guide-videos" data-testid="guide-videos" lang={view.lang} dir={view.dir} aria-labelledby="guide-videos-title" className="mt-3 min-w-0 scroll-mt-24 rounded-xl border border-border_detail bg-color_sec p-4">
            <h2 id="guide-videos-title" className="text-lg font-bold text-color_text">{c.title}</h2>
            {clips.length ? (
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {clips.map((clip) => (
                        <figure key={clip.id} className="min-w-0">
                            {/* preload="none": only the poster loads before the player presses play. */}
                            <video
                                data-testid="own-clip"
                                controls
                                playsInline
                                preload="none"
                                poster={clip.poster}
                                aria-label={`${c.title} · ${c.ours}`}
                                onPlay={(e) => {
                                    if (e.currentTarget.dataset.seen) return;
                                    e.currentTarget.dataset.seen = '1';
                                    opened('own');
                                }}
                                className="aspect-video w-full rounded-lg bg-black"
                            >
                                <source src={clip.src} type="video/mp4" />
                                {clip.track ? <track kind="subtitles" src={clip.track} srcLang={view.lang} label={view.lang} default /> : null}
                            </video>
                            <figcaption className="mt-1 text-sm text-color_text_sec">{c.ours}</figcaption>
                        </figure>
                    ))}
                </div>
            ) : null}
            {adult ? (
                <div data-testid="youtube-guides" className="mt-3">
                    {shown.length ? (
                        <>
                            <h3 className="font-semibold text-color_text">{c.players}</h3>
                            <p className="mt-0.5 text-sm text-color_text_sec">{c.youtube}</p>
                            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                                {shown.map((v) => (
                                    <YouTubeCard
                                        key={v.id}
                                        view={view}
                                        video={v}
                                        playing={playing === v.id}
                                        canReport={isAuthenticated}
                                        onPlay={() => {
                                            setPlaying(v.id);
                                            opened('youtube');
                                        }}
                                        onClose={() => setPlaying(null)}
                                    />
                                ))}
                            </ul>
                        </>
                    ) : null}
                    {!isAuthenticated ? (
                        <Link href={view.signInHref} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-color_accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent">
                            {c.signIn}
                        </Link>
                    ) : sending ? (
                        <GuideSender view={view} onGone={(id) => setHidden((s) => new Set([...s, id]))} />
                    ) : (
                        <button type="button" onClick={() => setSending(true)} className="mt-2 min-h-11 rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent">
                            {c.open}
                        </button>
                    )}
                </div>
            ) : null}
        </section>
    );
}
