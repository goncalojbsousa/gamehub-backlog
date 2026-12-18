'use client';

import dynamic from 'next/dynamic';
import { useLanguage } from '@/src/context/languageContext';

// Only first-time visitors whose browser asks for another language see the
// bar, so its code loads on demand instead of with every page.
const Bar = dynamic(() => import('./language-auto-note-bar'), { ssr: false });

export default function LanguageAutoNote() {
    const { detected } = useLanguage();
    return detected ? <Bar /> : null;
}
