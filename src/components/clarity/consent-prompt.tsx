'use client';

import Link from '@/src/components/locale-link';
import type { ConsentChoice } from '@/src/lib/clarity/policy';
import { useClarityCopy } from './copy';

/**
 * A small card at the bottom corner: no backdrop, nothing behind it is blocked.
 * "Đồng ý" and "Không, cảm ơn" look the same and weigh the same (no dark
 * pattern). Either answer is remembered; there is no close button that would
 * leave the question to come back on every page.
 */
export function ConsentPrompt({ onChoose }: { onChoose: (choice: ConsentChoice) => void }) {
    const c = useClarityCopy();
    const button =
        'min-h-11 flex-1 whitespace-nowrap rounded-xl border border-border_detail bg-color_main px-2 py-2 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
    return (
        <section
            role="region"
            aria-labelledby="clarity-ask-title"
            data-testid="clarity-consent"
            data-corner-busy=""
            className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] start-3 z-40 w-[min(24rem,calc(100%-5.5rem))] rounded-2xl border border-border_detail bg-color_sec p-4 text-color_text shadow-xl phone-land:p-3"
        >
            <h2 id="clarity-ask-title" className="text-sm font-semibold">{c.askTitle}</h2>
            <p className="mt-1 text-xs leading-relaxed text-color_text_sec phone-land:line-clamp-2">
                {c.askText}{' '}
                <Link href="/privacy#usage-analytics" className="font-medium text-color_accent underline-offset-2 hover:underline">{c.more}</Link>
            </p>
            <div className="mt-3 flex gap-2">
                <button type="button" data-choice="yes" className={button} onClick={() => onChoose('yes')}>{c.yes}</button>
                <button type="button" data-choice="no" className={button} onClick={() => onChoose('no')}>{c.no}</button>
            </div>
        </section>
    );
}
