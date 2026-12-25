'use client';

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { PassportBook } from '@/src/components/year-passport/book';
import { put, usePassportCopy } from '@/src/components/year-passport/copy';
import { EmptyNext } from '@/src/components/ui/empty-next';
import { latestPassportYear, passportPath, type YearPassport } from '@/src/lib/year-passport/window';

export function PublicPassportView({ shared }: { shared: { passport: YearPassport; name: string | null } | null }) {
    const c = usePassportCopy();
    const [mine, setMine] = useState<number | null>(null);
    useEffect(() => setMine(latestPassportYear()), []);

    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-3 sm:py-5 lg:px-6 2xl:px-8">
            <h1 data-clarity-mask="true" className="text-center text-2xl font-bold text-color_text sm:text-3xl">
                {!shared ? c.passport : shared.name ? put(c.row.of, { name: shared.name, year: shared.passport.year }) : put(c.title, { year: shared.passport.year })}
            </h1>
            {shared ? (
                <div className="mt-5">
                    <PassportBook passport={shared.passport} name={shared.name} />
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <Link href="/play" className="inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 dark:text-background">{c.pub.play}</Link>
                        {mine ? <Link href={passportPath(mine)} className="inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-5 text-sm font-medium text-color_text hover:bg-color_hover">{c.pub.mine}</Link> : null}
                    </div>
                </div>
            ) : (
                <EmptyNext text={c.pub.gone} />
            )}
        </div>
    );
}
