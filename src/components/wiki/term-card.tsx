'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from '@/src/components/locale-link';

interface Props {
    /** The word as it stands in the sentence. */
    text: string;
    title: string;
    summary: string;
    href: string;
    lang: 'vi' | 'en';
    copy: { by: string; more: string; close: string };
}

const WIDTH = 340;

/**
 * An underlined word of the glossary. Pressed, Chip explains it: a sheet from the bottom on a phone, a small card by
 * the word on a laptop. The words came with the page: no request, no AI. Without JavaScript it is a plain link.
 */
export function TermCard({ text, title, summary, href, lang, copy }: Props) {
    const word = useRef<HTMLAnchorElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const [at, setAt] = useState<{ left: number; top?: number; bottom?: number } | null>(null);

    const open = () => {
        // The last line of a word that wraps.
        const r = [...word.current!.getClientRects()].at(-1)!;
        const left = Math.max(12, Math.min(r.left, window.innerWidth - WIDTH - 12));
        setAt(r.bottom + 230 < window.innerHeight ? { left, top: r.bottom + 6 } : { left, bottom: window.innerHeight - r.top + 6 });
    };

    useEffect(() => {
        if (!at) return;
        const opener = word.current;
        card.current?.focus({ preventScroll: true });
        const close = () => setAt(null);
        const key = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            close();
            opener?.focus({ preventScroll: true });
        };
        const outside = (e: PointerEvent) => {
            if (!card.current?.contains(e.target as Node)) close();
        };
        // The laptop card stands by its word, so it goes when the page moves.
        const moved = () => {
            if (window.innerWidth >= 1024) close();
        };
        document.addEventListener('keydown', key);
        document.addEventListener('pointerdown', outside);
        window.addEventListener('scroll', moved, { passive: true });
        window.addEventListener('resize', close);
        return () => {
            document.removeEventListener('keydown', key);
            document.removeEventListener('pointerdown', outside);
            window.removeEventListener('scroll', moved);
            window.removeEventListener('resize', close);
        };
    }, [at]);

    return (
        <>
            <Link
                ref={word}
                href={href}
                prefetch={false}
                data-wiki-term=""
                aria-haspopup="dialog"
                onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    open();
                }}
                className="cursor-help underline decoration-color_accent decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
            >
                {text}
            </Link>
            {at
                ? createPortal(
                      <div
                          ref={card}
                          role="dialog"
                          aria-label={`${copy.by}: ${title}`}
                          lang={lang}
                          dir="ltr"
                          tabIndex={-1}
                          data-testid="wiki-term-card"
                          style={{ '--left': `${at.left}px`, '--top': at.top === undefined ? 'auto' : `${at.top}px`, '--bottom': at.bottom === undefined ? 'auto' : `${at.bottom}px`, '--width': `${WIDTH}px` } as React.CSSProperties}
                          className="wiki-term-card fixed inset-x-0 bottom-0 z-[60] rounded-t-2xl border border-border_detail bg-color_main p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(0_0_0/0.25)] outline-none lg:inset-x-auto lg:bottom-[var(--bottom)] lg:left-[var(--left)] lg:top-[var(--top)] lg:w-[var(--width)] lg:rounded-2xl lg:pb-4 lg:shadow-xl"
                      >
                          <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src="/brand/chip-fox/chip-point.svg" width={48} height={48} alt="" className="h-12 w-12 shrink-0 object-contain" />
                              <div className="min-w-0 flex-1">
                                  <p className="text-sm text-color_text_sec">{copy.by}</p>
                                  <p className="text-lg font-bold leading-tight text-color_text">{title}</p>
                              </div>
                              <button
                                  type="button"
                                  onClick={() => {
                                      setAt(null);
                                      word.current?.focus({ preventScroll: true });
                                  }}
                                  aria-label={copy.close}
                                  className="h-11 w-11 shrink-0 self-start rounded-full text-xl text-color_text_sec hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
                              >
                                  <span aria-hidden="true">✕</span>
                              </button>
                          </div>
                          <p className="mt-2 text-[17px] leading-relaxed text-color_text">{summary}</p>
                          <Link href={href} className="mt-2 inline-flex min-h-11 items-center font-semibold text-color_accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                              {copy.more} ›
                          </Link>
                      </div>,
                      document.body,
                  )
                : null}
        </>
    );
}
