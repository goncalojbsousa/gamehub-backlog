'use client';

import Link from '@/src/components/locale-link';
import { DailyCard } from '@/src/components/daily/daily-card';
import { ProgressPanel } from '@/src/components/progress/progress-panel';
import { useLanguage } from '@/src/context/languageContext';
import { ReminderSwitch } from '@/src/components/daily/reminder-switch';
import { PushSwitch } from '@/src/components/daily/push-switch';
import { GroupStreaks } from '@/src/components/group/group-streaks';
import type { DailyData } from '@/src/components/daily/use-daily';

export function DailyView({ initial = null }: { initial?: DailyData | null }) {
    const { t } = useLanguage();
    return (
        <div className="container mx-auto max-w-3xl px-4 py-6 lg:px-8">
            <h1 id="daily-title" className="text-2xl font-bold text-color_text sm:text-3xl">
                {t('daily.title')}
            </h1>
            <p className="mt-2 text-color_text_sec">{t('daily.subtitle')}</p>
            <div className="mt-6">
                <DailyCard initial={initial} />
            </div>
            {/* S1 · N8: streaks of my groups (hidden without a group). */}
            <GroupStreaks className="mt-6" />
            <div className="mt-6">
                <ProgressPanel />
            </div>
            <ReminderSwitch className="mt-6" />
            <PushSwitch className="mt-3" />
            <p className="mt-4 text-sm">
                <Link href="/gamification#badges" className="text-color_accent hover:underline">
                    {t('nav.gamification')}
                </Link>
            </p>
        </div>
    );
}
