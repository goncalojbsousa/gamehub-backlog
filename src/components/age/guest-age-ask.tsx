'use client';

/**
 * D3b · "Bạn bao nhiêu tuổi?" for guests (docs/nghiep-vu/49-hoi-tuoi-khach.md).
 *
 *  - `card`: a block on the result card, at a break only (the session decides when).
 *  - `sheet`: opened from the menu entry "Tuổi của bạn", to tell or change the band.
 *
 * Six buttons of one size and one style: four bands, "Không muốn nói" and
 * "Đóng". Neither way out is smaller, greyed or hidden (P6, no dark pattern).
 * The answer is written to localStorage only; nothing is sent or tracked.
 */

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '@/src/context/languageContext';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { bandIsMinor, readGuestAge, withBand, writeGuestAge, type GuestAgeBand } from '@/src/lib/player/guest-age';

const BAND_LABEL = {
    under13: 'guestAge.band.under13',
    '13-15': 'guestAge.band.13to15',
    '16-17': 'guestAge.band.16to17',
    '18+': 'guestAge.band.adult',
} as const satisfies Record<GuestAgeBand, string>;

const BANDS = Object.keys(BAND_LABEL) as GuestAgeBand[];

const BUTTON =
    'inline-flex min-h-11 w-full items-center justify-center rounded-xl border px-3 py-2 text-base font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text';
const IDLE = 'border-border_detail bg-color_main text-color_text hover:bg-color_hover';
const PICKED = 'border-color_reverse bg-color_reverse text-color_main';

interface Props {
    variant: 'card' | 'sheet';
    /** Closes the block or the sheet (after "Đóng", "Không muốn nói", or once an answer is read). */
    onDone: () => void;
}

export function GuestAgeAsk({ variant, onDone }: Props) {
    const { t } = useLanguage();
    // Client only (opened after a round or from the menu), so the device value is read at once.
    const [current, setCurrent] = useState<GuestAgeBand | null>(() => readGuestAge().band);
    const [saved, setSaved] = useState<'band' | 'cleared' | null>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    useScrollLock(variant === 'sheet');

    useEffect(() => {
        if (variant === 'sheet') titleRef.current?.focus();
    }, [variant]);

    const pick = (band: GuestAgeBand) => {
        writeGuestAge(withBand(readGuestAge(), band));
        setCurrent(band);
        setSaved('band');
    };

    const skip = () => {
        // From the menu, "Không muốn nói" also forgets an earlier answer.
        if (variant === 'sheet' && current !== null) {
            writeGuestAge(withBand(readGuestAge(), null));
            setCurrent(null);
            setSaved('cleared');
            return;
        }
        onDone();
    };

    const heading = (
        <>
            <h2 id="guest-age-title" ref={titleRef} tabIndex={-1} className="text-lg font-bold text-color_text outline-none">
                {t('guestAge.title')}
            </h2>
            <p data-testid="guest-age-local" className="mt-1 text-sm font-medium text-color_text">
                🔒 {t('guestAge.local')}
            </p>
        </>
    );

    const body = saved ? (
        <div role="status" data-testid="guest-age-saved">
            <p className="text-base font-semibold text-color_text">
                {saved === 'cleared' ? t('guestAge.cleared') : t('guestAge.saved')}
            </p>
            {saved === 'band' && bandIsMinor(current) ? <p className="mt-1 text-sm text-color_text_sec">{t('guestAge.minorRule')}</p> : null}
            <p className="mt-1 text-sm text-color_text_sec">{t('guestAge.editHint')}</p>
            <button type="button" onClick={onDone} className={`${BUTTON} ${IDLE} mt-3`}>
                {t('guestAge.close')}
            </button>
        </div>
    ) : (
        <>
            {heading}
            <p className="mt-1 text-sm text-color_text_sec">{t('guestAge.why')}</p>
            <div className="mt-3 grid auto-rows-fr grid-cols-2 gap-2" role="group" aria-labelledby="guest-age-title">
                {BANDS.map((band) => (
                    <button
                        key={band}
                        type="button"
                        data-band={band}
                        aria-pressed={variant === 'sheet' ? current === band : undefined}
                        onClick={() => pick(band)}
                        className={`${BUTTON} ${variant === 'sheet' && current === band ? PICKED : IDLE}`}
                    >
                        {t(BAND_LABEL[band])}
                    </button>
                ))}
                <button type="button" data-band="skip" onClick={skip} className={`${BUTTON} ${IDLE}`}>
                    {t('guestAge.skip')}
                </button>
                <button type="button" data-band="close" onClick={onDone} className={`${BUTTON} ${IDLE}`}>
                    {t('guestAge.close')}
                </button>
            </div>
        </>
    );

    if (variant === 'card') {
        return (
            <section data-testid="guest-age-ask" aria-labelledby={saved ? undefined : 'guest-age-title'} className="mt-5 rounded-xl border border-border_detail bg-color_sec p-4">
                {body}
            </section>
        );
    }

    // Portalled: the navbar that opens it may move (hide on scroll), which would carry a fixed child with it.
    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center" onClick={onDone} role="presentation" data-testid="guest-age-sheet">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="guest-age-title"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') onDone();
                }}
                className="max-h-[100dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border border-border_detail bg-color_sec p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
            >
                <div data-testid="guest-age-ask">
                    {saved ? <h2 id="guest-age-title" className="sr-only">{t('guestAge.title')}</h2> : null}
                    {body}
                </div>
            </div>
        </div>,
        document.body
    );
}

export default GuestAgeAsk;
