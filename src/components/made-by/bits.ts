/** Doc 115 · the pieces of "Ai làm game này" in words, for the line on the game page and the wiki's info box. Pure. */
import type { LocaleCode } from '@/src/constants/locales';
import { grouped, type MadeByView, type Part } from '@/src/lib/made-by/rules';
import type { MadeByCopy } from './copy';

export interface MadeByBit {
    key: string;
    /** "Người làm", "Chưa khai báo"… */
    name: string;
    /** The parts it is about, or '' when it is about the whole game. */
    parts: string;
}

export function madeByBits(view: MadeByView, c: MadeByCopy, locale: LocaleCode): MadeByBit[] {
    if (view.state !== 'confirmed') return [{ key: view.state, name: view.state === 'pending' ? c.pending : c.undeclared, parts: '' }];
    const list = (parts: readonly Part[]) => parts.map((p) => c.part[p]).join(locale === 'zh' || locale === 'ja' ? '、' : locale === 'ar' ? '، ' : ', ');
    const { groups, missing } = grouped(view.madeBy);
    return [...groups.map((g) => ({ key: g.level as string, name: c.level[g.level], parts: list(g.parts) })), ...(missing.length ? [{ key: 'missing', name: c.undeclared, parts: list(missing) }] : [])];
}

/** The same in one string, or null for a game nobody has declared: the wiki then leaves the row out. */
export function madeByFact(view: MadeByView | null, c: MadeByCopy, locale: LocaleCode, by: 'own' | 'studio' | null): string | null {
    if (!view || view.state === 'undeclared') return null;
    const said = madeByBits(view, c, locale).map((b) => (b.parts ? `${b.name}: ${b.parts}` : b.name));
    if (view.state === 'confirmed' && by) said.push(by === 'own' ? c.byGame9k : c.byStudio);
    return said.join(' · ');
}
