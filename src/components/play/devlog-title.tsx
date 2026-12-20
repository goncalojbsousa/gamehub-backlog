'use client';

/** G7 · The devlog heading in the reader's language (the game page is cached for everyone). */
import { useLanguage } from '@/src/context/languageContext';

export function DevlogTitle() {
    return <>{useLanguage().t('devlog.play.title')}</>;
}
