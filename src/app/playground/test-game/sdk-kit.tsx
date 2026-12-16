'use client';

/** "Report rounds": what g9k.js is for, and the exact lines for each kind of game, ready to copy. */
import { useEffect, useState } from 'react';
import { usePlaygroundCopy } from '../copy';
import { card, primary } from '../shared';

const SRC = '{site}/g/g9k.js';
const TAG = `<script src="${SRC}"></script>`;
const KITS = {
    auto: [`<!-- index.html, first line of <head> -->\n<script src="${SRC}" data-auto></script>`],
    html: [`<!-- index.html, inside <head> -->\n${TAG}`, `// when the player starts\nG9K.roundStart();\n\n// when the round is over\nG9K.roundEnd(score);`],
    unity: [
        `<!-- WebGL template index.html, inside <head> -->\n${TAG}`,
        `// Assets/Plugins/WebGL/g9k.jslib\nmergeInto(LibraryManager.library, {\n  G9KRoundStart: function () { G9K.roundStart(); },\n  G9KRoundEnd: function (score) { G9K.roundEnd(score); }\n});`,
        `// any C# script\nusing System.Runtime.InteropServices;\n\n#if UNITY_WEBGL && !UNITY_EDITOR\n[DllImport("__Internal")] static extern void G9KRoundStart();\n[DllImport("__Internal")] static extern void G9KRoundEnd(int score);\n#else\nstatic void G9KRoundStart() {}\nstatic void G9KRoundEnd(int score) {}\n#endif`,
    ],
    godot: [`<!-- Export > Web > Head Include -->\n${TAG}`, `# GDScript (Godot 4)\nfunc round_start():\n\tif OS.has_feature("web"):\n\t\tJavaScriptBridge.eval("G9K.roundStart()")\n\nfunc round_end(score: int):\n\tif OS.has_feature("web"):\n\t\tJavaScriptBridge.eval("G9K.roundEnd(%d)" % score)`],
} as const;
type KitId = keyof typeof KITS;

/** `site` comes from the server, which knows the address the site runs on. */
export function SdkKit({ portal, site }: { portal: boolean; site: string }) {
    const c = usePlaygroundCopy().kit;
    const [kit, setKit] = useState<KitId>('auto');
    const [copied, setCopied] = useState<number | null>(null);
    useEffect(() => setCopied(null), [kit]);
    // The check found another portal's SDK in the game: the automatic line is the answer.
    useEffect(() => {
        if (portal) setKit('auto');
    }, [portal]);
    return (
        <section id="report-rounds" aria-labelledby="pg-kit" className={`${card} mt-6 scroll-mt-28`}>
            <h2 id="pg-kit" className="text-lg font-semibold text-color_text">{c.title}</h2>
            <p className="mt-1 max-w-3xl text-sm text-color_text_sec">{c.lead}</p>
            <div role="radiogroup" aria-label={c.pick} className="mt-4 flex flex-wrap gap-2">
                {(Object.keys(KITS) as KitId[]).map((id) => (
                    <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={kit === id}
                        onClick={() => setKit(id)}
                        className={`min-h-11 rounded-full border px-4 text-sm ${kit === id ? 'border-color_accent bg-color_accent font-semibold text-white dark:text-background' : 'border-border_detail text-color_text'}`}
                    >
                        {c.names[id]}
                    </button>
                ))}
            </div>
            <p className="mt-3 max-w-3xl text-sm text-color_text">{c.notes[kit]}</p>
            <ol className="mt-3 space-y-3">
                {KITS[kit].map((text) => text.replace('{site}', site)).map((code, i) => (
                    <li key={code} className="rounded-lg border border-border_detail bg-color_main">
                        <pre className="overflow-x-auto p-3 text-xs leading-relaxed text-color_text"><code>{code}</code></pre>
                        <div className="border-t border-border_detail p-2">
                            <button type="button" className={primary} onClick={() => void navigator.clipboard?.writeText(code).then(() => setCopied(i))}>
                                {copied === i ? c.copied : c.copy}
                            </button>
                        </div>
                    </li>
                ))}
            </ol>
            <p className="mt-3 text-xs text-color_text_sec">
                {c.repairs} <a href="/g/g9k.js" target="_blank" rel="noopener noreferrer" className="text-color_accent underline">{c.source}</a>
            </p>
        </section>
    );
}
