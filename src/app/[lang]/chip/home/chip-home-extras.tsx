'use client';

/**
 * Nuôi Chip · đợt 2 (docs/nghiep-vu/45-nuoi-chip.md, mục 18): the parts of /chip/home that join
 * other systems.
 *
 * - FamilyGarden: "cả nhà nuôi chung một Chip" and the diary (who cared, which day, never the time).
 * - GardenShip: the player's own 9KShip, as in the Garage.
 * - ChipThings: what Chip wears, read from the Garage loadout on this device (doc 44), and the way
 *   to the Garage. Nothing here can be bought; the Garage keeps its own rules.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, readGameStat } from '@/src/lib/player/record';
import { vnDay } from '@/src/lib/player/ids';
import type { DiaryLine, GardenPayload } from '@/src/lib/chip/garden';
import { ITEMS, SNOW_PLOW_GAME } from '@/src/lib/chip-items/catalog';
import { chipLayers, cleanLoadout, DEFAULT_LOADOUT, fittedParts, loadoutKey, ownedIds } from '@/src/lib/chip-items/unlock';
import { factsFrom } from '@/src/lib/chip-items/facts';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { Vehicle } from '@/src/components/chip/vehicle';
import { ItemArt } from '@/src/components/chip-paint/item-art';
import { useChipPaint } from '@/src/components/chip-paint/use-chip-paint';
import type { JourneyPayload } from '@/src/components/journey/hub/model';
import { fill, type ChipHomeCopy } from './copy';

const ART = '/brand/chip-items';
const CARD = 'rounded-2xl border border-border_detail bg-color_sec p-4';

function dayLabel(c: ChipHomeCopy, day: string, locale: string): string {
    const today = vnDay();
    if (day === today) return c.today;
    const y = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    if (day === y) return c.yesterday;
    return new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
}

function lineText(c: ChipHomeCopy, l: DiaryLine, locale: string): string {
    const who = l.me ? c.you : l.who;
    if (l.action === 'feed' && l.food) return fill(c.diary.feedFood, { who, food: c.food[l.food].toLocaleLowerCase(locale) });
    return fill(c.diary[l.action], { who });
}

export function FamilyGarden({ c, garden, loaded }: { c: ChipHomeCopy; garden: GardenPayload; loaded: boolean }) {
    const { locale } = useLanguage();
    const days = useMemo(() => {
        const out: Array<{ day: string; lines: DiaryLine[] }> = [];
        for (const l of garden.diary) {
            const last = out[out.length - 1];
            if (last && last.day === l.day) last.lines.push(l);
            else out.push({ day: l.day, lines: [l] });
        }
        return out;
    }, [garden.diary]);
    return (
        <>
            <section aria-labelledby="chip-garden-title" className={CARD} data-testid="chip-garden">
                <h2 id="chip-garden-title" className="text-lg font-bold text-color_text">
                    {garden.group ? fill(c.gardenTitle, { name: garden.group.name }) : c.gardenNoneTitle}
                </h2>
                {!loaded ? (
                    <p className="mt-1 text-sm text-color_text_sec">{c.loading}</p>
                ) : garden.group ? (
                    <>
                        <p className="mt-1 text-sm text-color_text_sec">{c.gardenHint}</p>
                        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={c.gardenJoin}>
                            {garden.members.map((m, i) => (
                                <li key={`${m.nickname}-${i}`} className="rounded-full border border-border_detail bg-background px-2.5 py-1 text-xs font-semibold text-color_text">
                                    {m.me ? c.you : m.nickname}
                                </li>
                            ))}
                        </ul>
                    </>
                ) : (
                    <>
                        <p className="mt-1 text-sm text-color_text_sec">{c.gardenNone}</p>
                        <Link href="/friends" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline">
                            {c.gardenJoin} ›
                        </Link>
                    </>
                )}
            </section>

            <section aria-labelledby="chip-diary-title" className={CARD}>
                <h2 id="chip-diary-title" className="text-lg font-bold text-color_text">
                    {c.diaryTitle}
                </h2>
                {days.length === 0 ? (
                    <p className="mt-1 text-sm text-color_text_sec">{loaded ? c.diaryEmpty : c.loading}</p>
                ) : (
                    <ol className="mt-2 flex flex-col gap-2">
                        {days.map((d) => (
                            <li key={d.day} className="text-sm">
                                <span className="text-xs font-semibold text-color_text_sec">{dayLabel(c, d.day, locale)}</span>
                                <ul className="mt-0.5 flex flex-col gap-0.5 text-color_text">
                                    {d.lines.map((l, i) => (
                                        <li key={i}>{lineText(c, l, locale)}</li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </>
    );
}

/** What the player has and uses, worked out as in the Garage, and the player's own colours (doc 139). */
function useChipItems(journey: JourneyPayload | null) {
    const player = useOptionalPlayer();
    const { paint: book } = useChipPaint(player?.identity ?? null);
    const playerId = player?.identity?.playerId ?? null;
    const [saved, setSaved] = useState<unknown>(null);
    const [plowRounds, setPlowRounds] = useState(0);
    const [today] = useState(() => vnDay());
    useEffect(() => {
        if (!playerId || player?.identity?.ephemeral) return;
        let live = true;
        getMeta<unknown>(loadoutKey(playerId))
            .then((raw) => live && setSaved(raw))
            .catch(() => undefined);
        readGameStat(playerId, SNOW_PLOW_GAME)
            .then((s) => live && setPlowRounds(s?.rounds ?? 0))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId, player?.identity?.ephemeral]);

    const facts = useMemo(() => factsFrom(player?.progress ?? null, journey, { [SNOW_PLOW_GAME]: plowRounds }, today), [player?.progress, journey, plowRounds, today]);
    const owned = useMemo(() => ownedIds(facts), [facts]);
    const loadout = useMemo(() => cleanLoadout(saved ?? DEFAULT_LOADOUT, owned), [saved, owned]);
    return { facts, owned, loadout, book };
}

/** 9KShip in the garden: the player's own, with its parts, paint and colours. Nothing until the Journey is known, so it never shows a wrong ship. */
export function GardenShip({ journey }: { journey: JourneyPayload | null }) {
    const { facts, loadout, book } = useChipItems(journey);
    const fitted = fittedParts(facts);
    const parts = ITEMS.filter((i) => fitted.includes(i.id) && (i.stage ?? 1) >= 2);
    if (!journey) return null;
    return <Vehicle id="9kship" paint={loadout.paint} parts={parts} decal={loadout.decal} hullBuilt={fitted.length - parts.length} book={book} />;
}

/** The accessory layers of the Garage loadout, drawn over Chip's base picture (same 196 × 206 box). */
export function ChipThings({ c, journey }: { c: ChipHomeCopy; journey: JourneyPayload | null }) {
    const g = useGarageCopy();
    const { owned, loadout, book } = useChipItems(journey);
    const worn = (['head', 'face', 'neck', 'back'] as const).map((s) => loadout[s]).filter((id): id is string => Boolean(id));
    return (
        <section aria-labelledby="chip-things-title" className={CARD} data-testid="chip-things">
            <div className="flex items-baseline justify-between gap-2">
                <h2 id="chip-things-title" className="text-lg font-bold text-color_text">
                    {c.itemsTitle}
                </h2>
                <span className="text-xs text-color_text_sec">{fill(c.itemsCount, { have: ITEMS.filter((i) => owned.has(i.id)).length, total: ITEMS.length })}</span>
            </div>
            <div className="mt-2 flex items-center gap-3">
                <div className="relative aspect-[196/206] w-24 shrink-0 rounded-xl bg-sky-50 dark:bg-slate-800">
                    {chipLayers(loadout).map((f) => (
                        <ItemArt key={f} src={`${ART}/${f}`} book={book} width={96} height={101} decoding="async" className="absolute inset-0 h-full w-full" />
                    ))}
                </div>
                <div className="min-w-0">
                    <p className="text-xs text-color_text_sec">{c.itemsHint}</p>
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                        {worn.map((id) => (
                            <li key={id} className="rounded-full border border-border_detail bg-background px-2.5 py-1 text-xs text-color_text">
                                {(g.items as Record<string, { name: string } | undefined>)[id]?.name ?? id}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <Link
                href="/chip/garage"
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border_detail bg-background px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent"
            >
                {c.openGarage} ›
            </Link>
        </section>
    );
}
