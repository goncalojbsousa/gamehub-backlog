/**
 * Game9K's own guide clips (docs/nghiep-vu/159-video-huong-dan.md): 30–60 seconds, recorded by Game9K, no speech,
 * for every age. The files are NOT in this repository: they live at CLIP_HOST. To add one:
 *  1. upload `<id>.mp4` (H.264 + AAC, 720p, "faststart") and `<id>.webp` (first picture, under 60 kB) to CLIP_HOST;
 *     a changed file gets a new name (`chess-3d-2.mp4`), as the files are cached for long;
 *  2. add the line below;
 *  3. subtitles, if any: `public/guide-clips/<id>.<language>.vtt`, one per language named in `subtitles`.
 */
import type { LocaleCode } from '@/src/constants/locales';

export const CLIP_HOST = 'https://video.game9k.com';

export interface GuideClip {
    /** File name without its ending. */
    id: string;
    /** The game's id on the shelf (src/data/own-games.ts). */
    game: string;
    seconds: number;
    subtitles?: readonly LocaleCode[];
}

export const GUIDE_CLIPS: readonly GuideClip[] = [
    // { id: 'chess-3d', game: 'chess-3d', seconds: 45, subtitles: ['vi', 'en'] },
];

export const clipsOf = (game: string, all: readonly GuideClip[] = GUIDE_CLIPS): GuideClip[] => all.filter((c) => c.game === game);
