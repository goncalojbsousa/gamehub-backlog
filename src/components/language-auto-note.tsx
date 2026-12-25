'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';

// The hint and the cookie clean-up load only for a browser set to another
// language, so their code is not part of every page.
const Bar = dynamic(() => import('./language-auto-note-bar'), { ssr: false });

/**
 * P11 with addresses per language (owner, 20/12/2026; docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md,
 * mục 8): on a Vietnamese page, a browser that asks for another language gets
 * a light hint (language-auto-note-bar.tsx). Nothing moves on its own.
 */
export default function LanguageAutoNote() {
    const { locale } = useLanguage();
    const [other, setOther] = useState(false);
    useEffect(() => {
        setOther(locale === 'vi' && (navigator.languages?.[0] ?? navigator.language ?? 'vi').slice(0, 2).toLowerCase() !== 'vi');
    }, [locale]);
    return other ? <Bar onDone={() => setOther(false)} /> : null;
}
