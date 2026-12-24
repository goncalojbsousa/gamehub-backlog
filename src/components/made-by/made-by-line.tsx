/**
 * Doc 115 · One small line under the game, after the "Đã kiểm chứng kiến thức" badges: who made the images,
 * sound, text, voices and code. Server component, no JavaScript. Every level has the same look: it informs,
 * it does not judge. Never inside the game frame.
 */
import type { LocaleCode } from '@/src/constants/locales';
import type { MadeByView } from '@/src/lib/made-by/rules';
import { madeByOf } from '@/src/lib/made-by/server';
import { madeByBits } from './bits';
import { madeByCopy } from './copy';

export async function MadeByLine({ gameSlug, own, studio, locale }: { gameSlug: string; own: boolean; studio: boolean; locale: LocaleCode }) {
    const view = await madeByOf(gameSlug);
    return view ? <MadeByText view={view} own={own} studio={studio} locale={locale} /> : null;
}

async function MadeByText({ view, own, studio, locale }: { view: MadeByView; own: boolean; studio: boolean; locale: LocaleCode }) {
    const c = await madeByCopy(locale);
    const bits = madeByBits(view, c, locale);
    return (
        <p data-testid="made-by" data-state={view.state} className="text-sm leading-relaxed text-color_text_sec">
            <span className="font-semibold text-color_text">{c.title}:</span>{' '}
            {bits.map((b, i) => (
                <span key={b.key}>
                    {i > 0 && ' · '}
                    {b.parts ? `${b.name}: ${b.parts}` : b.name}
                </span>
            ))}
            {view.state === 'confirmed' && (own || studio) && <> · {own ? c.byGame9k : c.byStudio}</>}
        </p>
    );
}
