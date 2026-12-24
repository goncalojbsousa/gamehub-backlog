/**
 * Doc 115 · One small line under the game, after the "Đã kiểm chứng kiến thức" badges: who made the images,
 * sound, text, voices and code. Server component, no JavaScript. Every level has the same look: it informs,
 * it does not judge. Never inside the game frame.
 */
import type { LocaleCode } from '@/src/constants/locales';
import { grouped, type MadeByView, type Part } from '@/src/lib/made-by/rules';
import { madeByOf } from '@/src/lib/made-by/server';
import { madeByCopy } from './copy';

export async function MadeByLine({ gameSlug, own, studio, locale }: { gameSlug: string; own: boolean; studio: boolean; locale: LocaleCode }) {
    const view = await madeByOf(gameSlug);
    return view ? <MadeByText view={view} own={own} studio={studio} locale={locale} /> : null;
}

async function MadeByText({ view, own, studio, locale }: { view: MadeByView; own: boolean; studio: boolean; locale: LocaleCode }) {
    const c = await madeByCopy(locale);
    const list = (parts: readonly Part[]) => parts.map((p) => c.part[p]).join(locale === 'zh' || locale === 'ja' ? '、' : locale === 'ar' ? '، ' : ', ');
    const { groups, missing } = view.state === 'confirmed' ? grouped(view.madeBy) : { groups: [], missing: [] };
    const bits =
        view.state === 'confirmed'
            ? [
                  ...groups.map((g) => ({ key: g.level as string, name: c.level[g.level], parts: list(g.parts) })),
                  ...(missing.length ? [{ key: 'missing', name: c.undeclared, parts: list(missing) }] : []),
              ]
            : [{ key: view.state, name: view.state === 'pending' ? c.pending : c.undeclared, parts: '' }];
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
