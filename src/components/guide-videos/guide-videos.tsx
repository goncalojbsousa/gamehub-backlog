/**
 * "Video hướng dẫn" on a game's page (under its frame, never over the game), on its wiki page and under its Chip guide article (doc 159).
 * Two kinds: Game9K's own clips, for everybody; YouTube videos players sent and an admin approved, for people known
 * to be 18 or older. Server part: picks the language and the data. Nothing at all while neither kind is on.
 */
import { CLIP_HOST, clipsOf } from '@/src/data/guide-clips';
import { dirOf, type LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { guideCopy } from '@/src/lib/guide-videos/copy';
import { cachedGuides } from '@/src/lib/guide-videos/server';
import { youTubeReady } from '@/src/lib/guide-videos/youtube';
import { GuideVideosView } from './guide-videos-view';

export async function GuideVideos({ gameSlug, cover, path, locale }: { gameSlug: string; cover: string; path: string; locale: LocaleCode }) {
    const clips = clipsOf(gameSlug);
    const open = youTubeReady();
    if (!clips.length && !open) return null;
    const videos = open ? await cachedGuides(gameSlug) : [];
    return (
        <GuideVideosView
            c={guideCopy(locale)}
            lang={locale}
            dir={dirOf(locale)}
            game={gameSlug}
            cover={cover}
            clips={clips.map(({ id, subtitles }) => ({ id, src: `${CLIP_HOST}/${id}.mp4`, poster: `${CLIP_HOST}/${id}.webp`, track: subtitles?.includes(locale) ? `/guide-clips/${id}.${locale}.vtt` : null }))}
            videos={videos}
            open={open}
            signInHref={`/auth/sign-in?callbackUrl=${encodeURIComponent(`${localePath(path, locale)}#guide-videos`)}`}
        />
    );
}
