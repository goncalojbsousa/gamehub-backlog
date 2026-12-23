'use client';

import { useState } from 'react';
import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { ASTRONOMY_PATH, EDU_SUBJECTS, eduPath, mixSubjects, type EduSubject } from '@/src/data/education';
import type { PlayComboGame } from '@/src/data/playcombo';
import { GameRail } from './game-rail';

const CHIP = 'inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-color_accent';
const OFF = 'border-border_detail bg-color_sec text-color_text hover:bg-color_hover';

/** Kệ "Game giáo dục" of the home and /play: chips for the subjects, one swipeable row (two full rows on a laptop). */
export function EducationRail({ games, bleed = false }: { games: Array<PlayComboGame & { subject: EduSubject }>; /** Phones: the rows run to the screen edge, as in GameRail. */ bleed?: boolean }) {
    const { t } = useLanguage();
    const [subject, setSubject] = useState<EduSubject | null>(null);
    if (!games.length) return null;
    return (
        <div data-testid="education-rail" className="mb-5 sm:mb-8">
            {/* Another subject is another row, not a re-ordered one: the key starts it afresh. */}
            <GameRail
                key={subject ?? 'all'}
                gridOnLaptop
                bleed={bleed}
                id="education"
                title={t('edu.title')}
                href={eduPath(subject)}
                games={subject ? games.filter((g) => g.subject === subject) : mixSubjects(games)}
            >
                <div role="group" aria-label={t('edu.subjects')} className={`mb-2 flex gap-2 overflow-x-auto scrollbar-hide sm:mb-3 ${bleed ? 'max-sm:-mx-4 max-sm:px-4' : ''}`}>
                    {[null, ...EDU_SUBJECTS].map((s) => (
                        <button key={s ?? 'all'} type="button" aria-pressed={s === subject} onClick={() => setSubject(s)} className={`${CHIP} ${s === subject ? 'border-color_accent bg-color_accent text-white dark:text-background' : OFF}`}>
                            {s ? t(`edu.subject.${s}`) : t('edu.all')}
                        </button>
                    ))}
                    <Link href={ASTRONOMY_PATH} className={`${CHIP} ${OFF}`}>
                        {t('edu.astronomy')} ›
                    </Link>
                </div>
                {subject === 'health' ? <p className="mb-2 text-xs text-color_text_sec">{t('edu.healthNote')}</p> : null}
            </GameRail>
        </div>
    );
}
