'use client';

/** One load of `/api/friends/[id]/family`, shared by the parents' room at the top of the page and the family panel beside the planet. */

import { useCallback, useEffect, useState } from 'react';
import type { FamilyMember, Gift } from '@/src/lib/friends/family';
import { api } from '../friends/friends-shared';
import { useFamilyCopy } from './copy';

export interface FamilyView {
    owner: boolean;
    guardian: boolean;
    members: FamilyMember[];
    gifts: Gift[];
}

export interface Family {
    view: FamilyView | null;
    busy: boolean;
    error: string | null;
    patch: (body: object) => Promise<void>;
}

export function useFamily(id: string, enabled: boolean): Family {
    const c = useFamilyCopy();
    const [view, setView] = useState<FamilyView | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const r = await api<FamilyView>(`/api/friends/${id}/family`);
        if (r.ok) setView(r.data);
    }, [id]);
    useEffect(() => {
        if (enabled) void load();
    }, [enabled, load]);

    const patch = async (body: object) => {
        setBusy(true);
        const r = await api(`/api/friends/${id}/family`, {
            method: 'PATCH',
            body: JSON.stringify(body),
        });
        setError(r.ok ? null : (c.errors[String(r.data.code)] ?? c.failed));
        await load();
        setBusy(false);
    };

    return { view, busy, error, patch };
}
