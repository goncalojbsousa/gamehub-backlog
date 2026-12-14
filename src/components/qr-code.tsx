'use client';

import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/**
 * Minimal QR renderer.
 *
 * Uses `qrcode-generator` (MIT, Kazuhiko Arase) to produce an SVG string: no
 * canvas, no external request, scales crisply at any size and — useful here —
 * the code can be long-pressed / screenshotted and read by a phone camera.
 *
 * The library escapes `alt`/`title` and the path only contains integers, so
 * injecting its SVG is safe; the value is still passed as a data string so no
 * caller can sneak markup in.
 */
interface QrCodeProps {
    value: string;
    /** Rendered size in pixels (the SVG is scalable, so this is just the box). */
    size?: number;
    /** Accessible label, e.g. "Mã QR mời gia đình". */
    label?: string;
    className?: string;
}

export default function QrCode({ value, size = 192, label, className = '' }: QrCodeProps) {
    const svg = useMemo(() => {
        if (!value) return '';
        try {
            // Type 0 = auto-pick the smallest version that fits; "M" recovers
            // from ~15% damage, which printed/screen codes tolerate well.
            const qr = qrcode(0, 'M');
            qr.addData(value);
            qr.make();
            // `createSvgTag`'s types omit alt/title, but the runtime accepts
            // them; the wrapper div already owns the accessible name, so the
            // SVG itself is marked decorative below.
            return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
        } catch {
            return '';
        }
    }, [value]);

    if (!svg) return null;

    return (
        <div
            className={`inline-block overflow-hidden rounded-lg bg-white p-2 shadow-sm [&>svg]:h-full [&>svg]:w-full ${className}`}
            style={{ width: size, height: size }}
            role="img"
            aria-label={label ?? value}
            aria-hidden="true"
            // The SVG string comes from qrcode-generator (integers + escaped text).
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}
