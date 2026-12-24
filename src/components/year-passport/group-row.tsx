'use client';

/** On a group page: the passports its members posted (doc 132). Drawn only when there is one, or while the year is celebrated. */

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { passportPath, passportSeason, type GroupPassportPost } from '@/src/lib/year-passport/window';
import { put, usePassportCopy } from './copy';

export default function GroupPassportRow({ groupId, className = '' }: { groupId: string; className?: string }) {
    const c = usePassportCopy();
    const [posts, setPosts] = useState<GroupPassportPost[]>([]);
    const [season, setSeason] = useState<number | null>(null);

    useEffect(() => {
        setSeason(passportSeason());
        let gone = false;
        fetch(`/api/friends/${groupId}/passports`, { credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                const list = res.ok ? ((await res.json()) as GroupPassportPost[]) : [];
                if (!gone && Array.isArray(list)) setPosts(list);
            })
            .catch(() => undefined);
        return () => {
            gone = true;
        };
    }, [groupId]);

    const inviteMe = season !== null && !posts.some((p) => p.mine && p.year === season);
    if (!posts.length && !inviteMe) return null;
    return (
        <section aria-labelledby="group-passports" data-testid="group-passports" className={`rounded-lg border border-border_detail bg-color_sec p-4 ${className}`}>
            <h2 id="group-passports" className="font-display text-lg font-semibold text-color_text">{c.row.title}</h2>
            {posts.length ? (
                <ul className="mt-1 divide-y divide-border_detail">
                    {posts.map((p) => (
                        <li key={p.id}>
                            <Link href={`/friends/${groupId}/passport/${p.id}`} prefetch={false} className="flex min-h-11 items-center gap-3 py-2 text-color_text hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                                <span aria-hidden className="year-passport-leather flex h-10 w-7 flex-none items-center justify-center rounded-l-sm rounded-r text-xs font-black text-[#FBBF24]">9K</span>
                                <span className="min-w-0 flex-1 truncate text-sm font-medium">{put(c.row.of, { name: p.nickname, year: p.year })}</span>
                                <span className="flex-none text-sm font-medium text-color_accent">{c.row.view}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : null}
            {inviteMe ? (
                <Link href={passportPath(season)} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                    {c.row.addMine}
                </Link>
            ) : null}
        </section>
    );
}
