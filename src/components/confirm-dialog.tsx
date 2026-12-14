'use client';

import { useEffect, useRef } from 'react';
import { useLanguage } from '@/src/context/languageContext';

interface ConfirmDialogProps {
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    /** Label of the confirm button. */
    confirmLabel: string;
    cancelLabel?: string;
    /** Red confirm button for destructive actions (delete, ban). */
    destructive?: boolean;
    isBusy?: boolean;
}

/**
 * In-app replacement for `window.confirm()`.
 *
 * `window.confirm()` is the browser's own dialog: its buttons say "OK"/"Cancel"
 * in the *browser's* language rather than the page's, it cannot be styled, it
 * blocks the whole tab, and on some mobile browsers the visitor can suppress it
 * entirely - which turns a destructive action into a silent immediate one. This
 * renders the same confirmation inside the app, in the visitor's language, with
 * the wording we control.
 *
 * Focus moves to the cancel button on open (so Enter on a destructive dialog
 * does not confirm it) and Escape cancels.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    open,
    title,
    message,
    onConfirm,
    onCancel,
    confirmLabel,
    cancelLabel,
    destructive = false,
    isBusy = false,
}) => {
    const { t } = useLanguage();
    const cancelRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        cancelRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onCancel();
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, onCancel]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-message"
        >
            <div className="bg-color_sec rounded-xl p-6 max-w-md w-full border border-border_detail shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                    <div
                        className={`w-12 h-12 rounded-full grid place-items-center shrink-0 ${destructive ? 'bg-red-100' : 'bg-color_main'}`}
                    >
                        <svg
                            className={`w-6 h-6 ${destructive ? 'text-red-600' : 'text-color_text'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01M4.93 19h14.14c1.23 0 2-1.33 1.38-2.4L13.38 4.6c-.62-1.07-2.14-1.07-2.76 0L3.55 16.6C2.93 17.67 3.7 19 4.93 19z"
                            />
                        </svg>
                    </div>
                    <h3 id="confirm-dialog-title" className="font-bold text-color_text text-lg">
                        {title}
                    </h3>
                </div>

                <p id="confirm-dialog-message" className="text-color_text mb-6">
                    {message}
                </p>

                <div className="flex gap-3">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={isBusy}
                        className="flex-1 px-4 py-2 border border-border_detail text-color_text rounded-lg hover:bg-color_hover transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {cancelLabel ?? t('cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isBusy}
                        className={`flex-1 px-4 py-2 rounded-lg transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${destructive ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-color_reverse_sec hover:bg-color_reverse text-color_main'}`}
                    >
                        {isBusy ? t('working') : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};
