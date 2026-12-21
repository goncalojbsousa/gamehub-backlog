/**
 * Server side of /press: reads the press texts from docs/press/ when the page is generated
 * (next.config.mjs ships them with the function). Never imported by the browser.
 */
import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parsePress, withoutSlotText, type PressDoc, type PressLang } from '@/src/lib/press/markdown';

export interface PressTexts {
    boilerplate: Record<PressLang, PressDoc>;
    release: Record<PressLang, PressDoc>;
}

const read = (name: string) => withoutSlotText(parsePress(readFileSync(path.join(process.cwd(), 'docs/press', name), 'utf8')));

export function pressTexts(): PressTexts {
    return {
        boilerplate: { vi: read('boilerplate.vi.md'), en: read('boilerplate.en.md') },
        release: { vi: read('launch-release.vi.md'), en: read('launch-release.en.md') },
    };
}
