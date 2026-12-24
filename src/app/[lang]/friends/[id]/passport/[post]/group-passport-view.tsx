'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from '@/src/components/locale-link';
import { PassportBook } from '@/src/components/year-passport/book';
import { put, usePassportCopy } from '@/src/components/year-passport/copy';
import { EmptyNext } from '@/src/components/ui/empty-next';
import type { YearPassport } from '@/src/lib/year-passport/window';
import { BASE, SignInNeeded, api, secondary } from '../../../friends-shared';

interface Opened {
    passport: YearPassport;
    name: string;
    group: string;
    kind: 'FRIENDS' | 'FAMILY';
}

export function GroupPassportView({ groupId, post }: { groupId: string; post: string }) {
    const c = usePassportCopy();
    const { status } = useSession();
    const [data, setData] = useState<Opened | null>(null);
    const [missing, setMissing] = useState(false);

    useEffect(() => {
        if (status !== 'authenticated') return;
        api<Opened>(`/api/friends/${groupId}/passports/${post}`)
            .then((r) => (r.ok ? setData(r.data) : setMissing(true)))
            .catch(() => setMissing(true));
    }, [status, groupId, post]);

    const home = `${data ? BASE[data.kind] : '/friends'}/${groupId}`;
    return (
        <div className="mx-auto w-full max-w-[1680px] px-4 py-3 sm:py-5 lg:px-6 2xl:px-8">
            <Link href={home} className={secondary}>
                <span className="max-w-[16rem] truncate">← {data ? put(c.row.back, { name: data.group }) : c.row.backShort}</span>
            </Link>
            <h1 data-clarity-mask="true" className="mt-3 text-center text-2xl font-bold text-color_text sm:text-3xl">
                {data ? put(c.row.of, { name: data.name, year: data.passport.year }) : c.passport}
            </h1>
            {status === 'unauthenticated' ? <SignInNeeded next={`/friends/${groupId}/passport/${post}`} /> : null}
            {missing ? <EmptyNext text={c.row.missing} /> : null}
            {data ? (
                <div className="mt-5">
                    <PassportBook passport={data.passport} name={data.name} />
                </div>
            ) : null}
        </div>
    );
}
