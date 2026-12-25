/**
 * G7 · "Tin từ studio" on the game page (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md):
 * the latest notes the studio wrote and Game9K published. Server component:
 * plain text, no links, nothing about who wrote it, and nothing at all for a
 * game without notes. Passed to the player as `notes` and shown under the
 * game's summary, so in fullscreen there is only the game.
 *
 * Doc 71 · "Có gì mới": when the version players get now is an update, its
 * change note (a studio build that passed QA, or an own game's `updateNote`)
 * leads the same list, and the heading reads "Có gì mới".
 */
import { publicDevlogs, publicReleaseNote } from '@/src/lib/studio/devlog';
import { ownGames } from '@/src/data/own-games';
import { DevlogTitle, LocalNote, VersionLabel } from './devlog-title';

/** dd/mm/yyyy in Vietnam time: the same for every reader of the cached page. */
const day = (iso: string) => {
    const d = new Date(new Date(iso).getTime() + 7 * 3_600_000);
    return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
};

interface Release {
    at: string;
    version: string | null;
    note: { vi: string; en: string } | string;
}

/** An own game's update note (src/data/own-games.ts), if it has one. */
function ownRelease(slug: string): Release | null {
    const g = ownGames.find((x) => x.id === slug);
    if (!g?.updatedOn || !g.updateNote) return null;
    const at = new Date(g.updatedOn);
    return Number.isNaN(at.getTime()) || at.getTime() > Date.now() ? null : { at: at.toISOString(), version: null, note: g.updateNote };
}

export async function GameDevlog({ gameSlug }: { gameSlug: string }) {
    const [notes, build] = await Promise.all([publicDevlogs(gameSlug), publicReleaseNote(gameSlug)]);
    const release: Release | null = build ? { at: build.liveAt, version: build.version, note: build.note } : ownRelease(gameSlug);
    if (!notes.length && !release) return null;
    return (
        <section data-testid="game-devlog" aria-labelledby="game-devlog-title" className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
            <h2 id="game-devlog-title" className="mb-3 text-2xl font-bold text-color_text">
                <DevlogTitle whatsNew={Boolean(release)} />
            </h2>
            <ol className="space-y-4">
                {release ? (
                    <li data-testid="game-release-note" className="leading-relaxed text-color_text">
                        <span className="flex flex-wrap items-baseline gap-x-2 text-sm text-color_text_sec">
                            <time dateTime={release.at}>{day(release.at)}</time>
                            {release.version ? (
                                <span className="font-semibold text-color_text">
                                    <VersionLabel version={release.version} />
                                </span>
                            ) : null}
                        </span>
                        <p className="mt-0.5 whitespace-pre-line break-words text-lg text-color_text_sec">
                            {typeof release.note === 'string' ? release.note : <LocalNote vi={release.note.vi} en={release.note.en} />}
                        </p>
                    </li>
                ) : null}
                {notes.map((n) => (
                    <li key={n.id} className="leading-relaxed text-color_text">
                        <time dateTime={n.publishedAt} className="block text-sm text-color_text_sec">
                            {day(n.publishedAt)}
                        </time>
                        <p className="mt-0.5 whitespace-pre-line break-words text-lg text-color_text_sec">{n.body}</p>
                    </li>
                ))}
            </ol>
        </section>
    );
}
