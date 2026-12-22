'use client';

/** G7 · The devlog heading in the reader's language (the game page is cached for everyone). */
import { useLanguage } from '@/src/context/languageContext';

/** Doc 71: "Có gì mới" when the list starts with the current version's change note. */
export function DevlogTitle({ whatsNew = false }: { whatsNew?: boolean }) {
    return <>{useLanguage().t(whatsNew ? 'devlog.play.whatsNew' : 'devlog.play.title')}</>;
}

export function VersionLabel({ version }: { version: string }) {
    return <>{useLanguage().t('devlog.play.version', { version })}</>;
}

/** An own game's note: Vietnamese for Vietnamese readers, English for every other language. */
export function LocalNote({ vi, en }: { vi: string; en: string }) {
    return <>{useLanguage().locale === 'vi' ? vi : en}</>;
}
