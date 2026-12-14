'use client';

import { useCallback, useState } from 'react';

export interface ToastState {
    message: string;
    type: 'success' | 'error';
}

/**
 * Tiny local toast state: one message at a time, cleared by the caller.
 *
 * Exists so the components that used to call `alert()` can share the same
 * `{ message, type } | null` shape they already pass to `<Notification>`
 * (report-management and review-card each hand-rolled this state already) without
 * every one of them repeating the same two lines.
 */
export const useToast = () => {
    const [toast, setToast] = useState<ToastState | null>(null);

    const showError = useCallback((message: string) => setToast({ message, type: 'error' }), []);
    const showSuccess = useCallback((message: string) => setToast({ message, type: 'success' }), []);
    const clear = useCallback(() => setToast(null), []);

    return { toast, showError, showSuccess, clear };
};
