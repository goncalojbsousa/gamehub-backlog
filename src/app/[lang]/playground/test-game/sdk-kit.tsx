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
        `// Assets/Plugins/WebGL/g9k.jslib\n// window.G9K is checked first: the same build runs on sites without g9k.js\nmergeInto(LibraryManager.library, {\n  G9KRoundStart: function () { if (window.G9K) G9K.roundStart(); },\n  G9KRoundEnd: function (score) { if (window.G9K) G9K.roundEnd(score); }\n});`,
        `// any C# script\nusing System.Runtime.InteropServices;\n\n#if UNITY_WEBGL && !UNITY_EDITOR\n[DllImport("__Internal")] static extern void G9KRoundStart();\n[DllImport("__Internal")] static extern void G9KRoundEnd(int score);\n#else\nstatic void G9KRoundStart() {}\nstatic void G9KRoundEnd(int score) {}\n#endif`,
    ],
    godot: [
        `<!-- Export > Web > Head Include -->\n<!-- Godot 4: Export > Web > Thread Support OFF (single-threaded) -->\n${TAG}`,
        `# GDScript (Godot 4)\nfunc round_start():\n\tif OS.has_feature("web"):\n\t\tJavaScriptBridge.eval("if (window.G9K) G9K.roundStart()")\n\nfunc round_end(score: int):\n\tif OS.has_feature("web"):\n\t\tJavaScriptBridge.eval("if (window.G9K) G9K.roundEnd(%d)" % score)`,
        `# GDScript (Godot 3)\nfunc round_start():\n\tif OS.has_feature("JavaScript"):\n\t\tJavaScript.eval("if (window.G9K) G9K.roundStart()")\n\nfunc round_end(score: int):\n\tif OS.has_feature("JavaScript"):\n\t\tJavaScript.eval("if (window.G9K) G9K.roundEnd(%d)" % score)`,
    ],
    gdevelop: [
        `// GDevelop 5 · first scene · condition "At the beginning of the scene"\n// add a "JavaScript code" event with:\nif (!window.G9K && !document.getElementById('g9k-sdk')) {\n  const s = document.createElement('script');\n  s.id = 'g9k-sdk';\n  s.src = '${SRC}';\n  document.head.appendChild(s);\n}`,
        `// "JavaScript code" event, when the player starts a round\nif (window.G9K) G9K.roundStart();\n\n// "JavaScript code" event, when the round is over\n// "Score" is the scene variable that holds the score\nif (window.G9K) G9K.roundEnd(runtimeScene.getVariables().get("Score").getAsNumber());`,
    ],
    kaplay: [
        `<!-- index.html, inside <head> -->\n${TAG}`,
        `// KAPLAY: a round is the "game" scene, from go("game") to go("lose", score)\nscene("game", () => {\n  if (window.G9K) G9K.roundStart();\n  // ...\n});\n\nscene("lose", (score) => {\n  if (window.G9K) G9K.roundEnd(score);\n  // ...\n});`,
    ],
    microstudio: [
        `// microScript · init = function() ... end\nsystem.javascript("if (!window.G9K) { var s = document.createElement('script'); s.src = '${SRC}'; document.head.appendChild(s) }")`,
        `// when the player starts a round\nsystem.javascript("if (window.G9K) G9K.roundStart()")\n\n// when the round is over; global.score is your microScript variable "score"\nsystem.javascript("if (window.G9K) G9K.roundEnd(global.score)")`,
    ],
    puzzlescript: [
        `<!-- the HTML file from Export, inside <head> -->\n${TAG}`,
        `<!-- same file, last line before </body> -->\n<!-- a round is one level: it ends with the level number when the level is solved -->\n<script>\n(function () {\n  var playing = false, level = 0;\n  setInterval(function () {\n    if (!window.G9K) return;\n    if (!playing && !titleScreen && !textMode) { playing = true; level = curlevel; G9K.roundStart(); }\n    else if (playing && curlevel !== level) { playing = false; G9K.roundEnd(level + 1); }\n    else if (playing && titleScreen) { playing = false; G9K.roundEnd(); }\n  }, 250);\n})();\n</script>`,
    ],
    bitsy: [
        `<!-- the HTML file from "download", inside <head> -->\n${TAG}`,
        `<!-- same file, last line before </body> -->\n<!-- a round is one reading, up to an ending; a story has no score -->\n<script>\n(function () {\n  var playing = false;\n  setInterval(function () {\n    if (!window.G9K || typeof isEnding === 'undefined') return;\n    if (!playing && !isEnding) { playing = true; G9K.roundStart(); }\n    else if (playing && isEnding) { playing = false; G9K.roundEnd(); }\n  }, 250);\n})();\n</script>`,
    ],
} as const;
type KitId = keyof typeof KITS;
const READY_CODE = `// while assets load (0–100)\nif (window.G9K) G9K.loading(40);\n\n// the first screen can be used\nif (window.G9K) G9K.ready();`;

const STATS_CODE = `// up to 3 numbers of the round, by key\nif (window.G9K) G9K.roundEnd(score, { stats: { time: 83, moves: 41 } });\n\n// keys: time (seconds), steps, moves, cells, distance (metres),\n//       level, combo, collected, placed, cleared`;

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
                {KITS[kit].map((text) => text.replaceAll('{site}', site)).map((code, i) => (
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
            <h3 className="mt-5 font-semibold text-color_text">{c.readyTitle}</h3>
            <p className="mt-1 max-w-3xl text-sm text-color_text">{c.readyText}</p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-border_detail bg-color_main p-3 text-xs leading-relaxed text-color_text"><code>{READY_CODE}</code></pre>
            <h3 id="round-stats" className="mt-5 scroll-mt-28 font-semibold text-color_text">{c.statsTitle}</h3>
            <p className="mt-1 max-w-3xl text-sm text-color_text">{c.statsText}</p>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-border_detail bg-color_main p-3 text-xs leading-relaxed text-color_text"><code>{STATS_CODE}</code></pre>
            <p className="mt-3 text-xs text-color_text_sec">
                {c.repairs} <a href="/g/g9k.js" target="_blank" rel="noopener noreferrer" className="text-color_accent underline">{c.source}</a>
            </p>
        </section>
    );
}
