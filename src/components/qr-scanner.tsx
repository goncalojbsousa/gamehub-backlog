'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

/**
 * Camera QR scanner for the "Nhập mã mời" field.
 *
 * Opens the device camera (`getUserMedia({ video })`) and decodes frames with
 * jsQR until it finds a readable code or the user closes it. The stream is
 * always released on close/unmount — a lingering camera light is a trust
 * problem, not a cosmetic one.
 *
 * Browser support is checked up-front (`navigator.mediaDevices?.getUserMedia`)
 * so the button can explain that the camera is unavailable instead of failing
 * silently. Errors are mapped to short, translated messages:
 *   - NotAllowedError / SecurityError -> camera permission denied
 *   - NotFoundError                    -> no camera found
 *   - insecure context                 -> page must be served over HTTPS
 *   - anything else                    -> generic camera error
 *
 * The component decodes whatever QR it sees and hands the raw text to
 * `onDetected`; the caller decides whether it is an invite code (see
 * `extractInviteCode`).
 */
interface QrScannerProps {
    open: boolean;
    onClose: () => void;
    onDetected: (text: string) => void;
}

type ScannerState = 'starting' | 'scanning' | 'error';

export default function QrScanner({ open, onClose, onDetected }: QrScannerProps) {
    const { t } = useLanguage();
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const frameRef = useRef<number | null>(null);
    const stoppedRef = useRef(false);
    const [state, setState] = useState<ScannerState>('starting');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // The parent passes inline arrows; depending on them in the effect would
    // re-run it (and restart the camera) on every parent render. Refs keep the
    // latest versions without retriggering the stream setup.
    const onCloseRef = useRef(onClose);
    const onDetectedRef = useRef(onDetected);
    useEffect(() => {
        onCloseRef.current = onClose;
        onDetectedRef.current = onDetected;
    }, [onClose, onDetected]);

    const stopCamera = useCallback(() => {
        stoppedRef.current = true;
        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
            frameRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    useEffect(() => {
        if (!open) {
            stopCamera();
            return;
        }

        stoppedRef.current = false;
        setState('starting');
        setErrorMessage(null);

        const start = async () => {
            if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
                setState('error');
                setErrorMessage(t('gamif.family.scanUnsupported'));
                return;
            }
            if (typeof window !== 'undefined' && !window.isSecureContext) {
                setState('error');
                setErrorMessage(t('gamif.family.scanInsecure'));
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: 'environment' } },
                    audio: false,
                });
                if (stoppedRef.current) {
                    // The dialog closed while the permission prompt was up.
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }
                streamRef.current = stream;
                const video = videoRef.current;
                if (!video) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }
                video.srcObject = stream;
                await video.play().catch(() => {});
                setState('scanning');

                // Lazy-load jsQR only when the camera actually opens, so the
                // decoder is not in the initial bundle of the page.
                const { default: jsQR } = await import('jsqr');
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d', { willReadFrequently: true });

                const tick = () => {
                    if (stoppedRef.current) return;
                    const v = videoRef.current;
                    if (v && v.readyState === v.HAVE_ENOUGH_DATA && ctx) {
                        const width = Math.min(v.videoWidth || 640, 960);
                        const height = Math.min(v.videoHeight || 480, 720);
                        if (width > 0 && height > 0) {
                            canvas.width = width;
                            canvas.height = height;
                            ctx.drawImage(v, 0, 0, width, height);
                            const image = ctx.getImageData(0, 0, width, height);
                            const result = jsQR(image.data, width, height, {
                                inversionAttempts: 'attemptBoth',
                            });
                            if (result?.data) {
                                stopCamera();
                                onDetectedRef.current(result.data);
                                return;
                            }
                        }
                    }
                    frameRef.current = requestAnimationFrame(tick);
                };
                frameRef.current = requestAnimationFrame(tick);
            } catch (error) {
                if (stoppedRef.current) return;
                setState('error');
                const name = error instanceof Error ? error.name : '';
                if (name === 'NotAllowedError' || name === 'SecurityError') {
                    setErrorMessage(t('gamif.family.scanPermissionDenied'));
                } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
                    setErrorMessage(t('gamif.family.scanNoCamera'));
                } else {
                    setErrorMessage(t('gamif.family.scanError'));
                }
            }
        };

        start();
        return () => stopCamera();
        // `t` is stable for a locale; the callbacks live in refs above.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, stopCamera, t]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t('gamif.family.scanTitle')}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div className="w-full max-w-sm rounded-xl border border-border_detail bg-color_sec p-4 shadow-2xl">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-color_text">{t('gamif.family.scanTitle')}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('gamif.family.scanClose')}
                        className="rounded-md border border-border_detail px-2 py-1 text-xs text-color_text hover:bg-color_hover"
                    >
                        ✕
                    </button>
                </div>

                {state === 'error' ? (
                    <div className="space-y-3">
                        <p role="alert" className="text-sm text-color_error">
                            {errorMessage}
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full rounded-md bg-color_accent px-3 py-2 text-sm font-medium text-white dark:text-background hover:opacity-90"
                        >
                            {t('gamif.family.scanClose')}
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="relative overflow-hidden rounded-lg bg-black">
                            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                            <video
                                ref={videoRef}
                                playsInline
                                muted
                                className="h-64 w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-6 rounded-lg border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                        </div>
                        <p className="mt-3 text-center text-xs text-color_text_sec">
                            {state === 'starting' ? t('gamif.family.scanStarting') : t('gamif.family.scanHint')}
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
