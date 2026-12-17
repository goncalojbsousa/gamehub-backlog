'use client';

/**
 * Full-screen 3D planet, loaded only after "Xem 3D" is tapped. The scene is the 3D Pocket
 * World terrarium (src/features/pocket-world): the player can turn and zoom it, not edit it.
 */

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

export default function PlanetViewer3d({ themeId, title, onClose }: { themeId: string; title: string; onClose: () => void }) {
    const { t } = useLanguage();
    const box = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const [ready, setReady] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let dispose: (() => void) | null = null;
        let cancelled = false;
        import('@/src/features/pocket-world/three/PocketWorldScene')
            .then(({ PocketWorldController }) => {
                if (cancelled || !box.current) return;
                const world = new PocketWorldController(box.current, () => {});
                world.setReadOnly(true);
                world.setWorldTheme(themeId as Parameters<typeof world.setWorldTheme>[0], false);
                world.setAutoRotate(true);
                // The camera is framed for a wide window; on an upright phone step back so the whole orb fits.
                if (box.current.clientHeight > box.current.clientWidth) world.zoomBy(1 / 1.3);
                dispose = () => world.dispose();
                setReady(true);
            })
            .catch(() => setFailed(true));
        return () => {
            cancelled = true;
            dispose?.();
        };
    }, [themeId]);

    useEffect(() => {
        closeButton.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = overflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    return (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] h-[100dvh] w-full touch-none bg-stone-900">
            <div ref={box} className="absolute inset-0" />
            {!ready && !failed ? (
                <p className="absolute inset-0 flex items-center justify-center text-sm text-white/80">{t('planet.loading')}</p>
            ) : null}
            {failed ? <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">{t('planet.failed')}</p> : null}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <p className="rounded-full bg-black/45 px-3 py-1.5 text-sm font-semibold text-white">{title}</p>
                <button
                    ref={closeButton}
                    type="button"
                    onClick={onClose}
                    className="pointer-events-auto flex h-11 min-w-11 items-center justify-center rounded-full bg-white px-4 text-sm font-semibold text-stone-900 shadow"
                >
                    {t('planet.close')}
                </button>
            </div>
            {ready ? (
                <p className="pointer-events-none absolute inset-x-0 bottom-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-xs text-white/80">
                    {t('planet.hint')}
                </p>
            ) : null}
        </div>
    );
}
