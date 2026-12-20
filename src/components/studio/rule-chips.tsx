'use client';

/** P0 · The G9K rules a verdict cited, each linking to its text on /studio/rules. */
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { ruleByCode } from '@/src/lib/studio/game-rules';

export function RuleChips({ codes, label }: { codes: readonly string[]; label?: string }) {
    const { locale } = useLanguage();
    if (!codes.length) return null;
    return (
        <div className="mt-2 text-sm text-color_text">
            {label && <span className="font-semibold">{label}: </span>}
            <ul className="mt-1 flex flex-wrap gap-1.5">
                {codes.map((code) => {
                    const r = ruleByCode(code);
                    return (
                        <li key={code}>
                            <Link
                                href={`/studio/rules#${code}`}
                                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 text-[13px] text-color_text hover:underline"
                            >
                                <span className="font-mono font-bold">{code}</span>
                                {r && <span>{(locale === 'vi' ? r.vi : r.en).title}</span>}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
