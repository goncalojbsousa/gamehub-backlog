/**
 * G7 · "Tin từ studio" on the game page (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md):
 * the latest notes the studio wrote and Game9K published. Server component:
 * plain text, no links, nothing about who wrote it, and nothing at all for a
 * game without notes. Passed to the player as `notes` and shown under the
 * game's summary, so in fullscreen there is only the game. Release notes of
 * each build (G1) can join this list later.
 */
import { publicDevlogs } from '@/src/lib/studio/devlog';
import { DevlogTitle } from './devlog-title';

/** dd/mm/yyyy in Vietnam time: the same for every reader of the cached page. */
const day = (iso: string) => {
    const d = new Date(new Date(iso).getTime() + 7 * 3_600_000);
    return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
};

export async function GameDevlog({ gameSlug }: { gameSlug: string }) {
    const notes = await publicDevlogs(gameSlug);
    if (!notes.length) return null;
    return (
        <section data-testid="game-devlog" aria-labelledby="game-devlog-title" className="rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
            <h2 id="game-devlog-title" className="mb-3 text-2xl font-bold text-color_text">
                <DevlogTitle />
            </h2>
            <ol className="space-y-4">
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
