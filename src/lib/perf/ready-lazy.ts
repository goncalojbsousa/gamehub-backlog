import { lazy, type ComponentType } from 'react';

/**
 * A part split out of the page's first load that the server still draws, and that must not blink out
 * after the first paint (/search, 24/12/2026).
 *
 * `next/dynamic` with SSR and no `loading` is a bare `React.lazy` with no Suspense boundary of its own,
 * and that lazy suspends on its first render in the browser even when its file is already there. Under
 * a route's loading.tsx this kept the page from hydrating; the first context update after mount (theme,
 * session, player) then made React drop the server HTML and show loading.tsx again until the part was
 * drawn anew.
 *
 * Here the file is fetched by `start()` (call it as soon as the page knows it will need the part), and
 * once it is there the lazy resolves on its first render without suspending, so React hydrates the
 * server HTML as it is. If the file is not there yet, it suspends as React.lazy does.
 */
export function readyLazy<P extends object>(load: () => Promise<ComponentType<P>>) {
    let ready: ComponentType<P> | null = null;
    let loading: Promise<ComponentType<P>> | null = null;
    const start = (): Promise<ComponentType<P>> =>
        (loading ??= load().then(
            (part) => (ready = part),
            (error) => {
                // A failed fetch (network dropped) may be tried again on the next render.
                loading = null;
                throw error;
            },
        ));
    const Part = lazy<ComponentType<P>>(() => {
        if (ready) {
            const part = ready;
            // A thenable that answers at once: React.lazy reads it before it would suspend.
            return { then: (resolve: (m: { default: ComponentType<P> }) => void) => resolve({ default: part }) } as unknown as Promise<{ default: ComponentType<P> }>;
        }
        return start().then((part) => ({ default: part }));
    });
    return { Part, start };
}
