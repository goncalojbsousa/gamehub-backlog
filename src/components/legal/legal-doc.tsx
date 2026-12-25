/** A legal text as data: sections of paragraphs and lists, so each language version keeps the same shape. */
export interface LegalText {
    title: string;
    updated: string;
    intro: string[];
    sections: { heading: string; blocks: (string | string[])[] }[];
}

/** `titled={false}` when the page already shows the title and date (the studio pages' band). */
export function LegalDoc({ text, titled = true }: { text: LegalText; titled?: boolean }) {
    return (
        <article className={`text-color_text ${titled ? '' : '[&>p:first-child]:mt-0'}`}>
            {titled && (
                <>
                    <h1 className="text-2xl font-bold sm:text-3xl">{text.title}</h1>
                    <p className="mt-2 text-sm text-color_text_sec">{text.updated}</p>
                </>
            )}
            {text.intro.map((p) => (
                <p key={p} className="mt-4 leading-relaxed">
                    {p}
                </p>
            ))}
            {text.sections.map((s) => (
                <section key={s.heading}>
                    <h2 className="mt-8 text-lg font-semibold sm:text-xl">{s.heading}</h2>
                    {s.blocks.map((b) =>
                        typeof b === 'string' ? (
                            <p key={b} className="mt-3 leading-relaxed">
                                {b}
                            </p>
                        ) : (
                            <ul key={b[0]} className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                                {b.map((li) => (
                                    <li key={li}>{li}</li>
                                ))}
                            </ul>
                        )
                    )}
                </section>
            ))}
        </article>
    );
}
