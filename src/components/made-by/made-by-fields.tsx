'use client';

/** Doc 115 · Five short questions, one per part, for the studio's forms and the admin's card. */
import { PARTS, levelsFor, type Level, type MadeByParts, type Part } from '@/src/lib/made-by/rules';
import { useMadeByCopy } from './use-copy';

interface Props {
    value: MadeByParts;
    onChange: (next: MadeByParts) => void;
    /** Class of each select: the page's own field style. */
    field: string;
    /** Studios answer all five; an admin may leave a part "Chưa khai báo". */
    required?: boolean;
    className?: string;
}

export function MadeByFields({ value, onChange, field, required = false, className = 'grid gap-4 sm:grid-cols-2' }: Props) {
    const c = useMadeByCopy();
    const set = (part: Part, level: string) => {
        const next = { ...value };
        if (level) Object.assign(next, { [part]: level as Level });
        else delete next[part];
        onChange(next);
    };
    return (
        <div className={className}>
            {PARTS.map((p) => (
                <label key={p} className="block min-w-0 text-[15px] font-medium text-color_text">
                    <span className="block first-letter:uppercase">{c.part[p]}</span>
                    <select data-part={p} className={`${field} mt-1.5 w-full`} value={value[p] ?? ''} onChange={(e) => set(p, e.target.value)} required={required}>
                        <option value="" disabled={required}>
                            {required ? c.pick : c.undeclared}
                        </option>
                        {levelsFor(p).map((l) => (
                            <option key={l} value={l}>
                                {c.level[l]}
                            </option>
                        ))}
                    </select>
                </label>
            ))}
        </div>
    );
}

/** The answers in one paragraph, for the people who review a game. */
export function MadeBySummary({ value }: { value: MadeByParts | null }) {
    const c = useMadeByCopy();
    return (
        <p className="text-sm text-color_text" data-testid="made-by-summary">
            <span className="font-semibold">{c.title}: </span>
            {value ? PARTS.map((p) => `${c.part[p]}: ${value[p] ? c.level[value[p]] : c.undeclared}`).join(' · ') : c.undeclared}
        </p>
    );
}
