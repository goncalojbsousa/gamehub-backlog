'use client';

/** What each Chip page shows in 3D, from the same data as its 2D view. Reads only, stores nothing. */
import { useEffect, useRef, useState } from 'react';
import { useGarageCopy } from '@/src/app/[lang]/chip/garage/copy';
import { conditionText } from '@/src/app/[lang]/chip/garage/condition';
import { useStationCopy } from '@/src/app/[lang]/chip/station/copy';
import { useFamilyCopy } from '@/src/components/chip-family/copy';
import { FAMILY, portraitUrl } from '@/src/components/chip-family/data';
import { useJourney } from '@/src/components/journey/hub/use-journey';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { ITEMS, SNOW_PLOW_GAME } from '@/src/lib/chip-items/catalog';
import { factsFrom } from '@/src/lib/chip-items/facts';
import { cleanLoadout, DEFAULT_LOADOUT, loadoutKey, ownedIds } from '@/src/lib/chip-items/unlock';
import { mendedIds, PIECES } from '@/src/lib/chip/station';
import { vnDay } from '@/src/lib/player/ids';
import { getMeta, readGameStat } from '@/src/lib/player/record';
import type { Item3D, Layout } from './scene';

type Props = { layout: Layout; onFail: () => void };

function Canvas3D({ layout, label, items, onFail }: Props & { label: string; items: Item3D[] }) {
    const [current, setCurrent] = useState<string | null>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const scene = useRef<ReturnType<typeof import('./scene').createChipScene> | null>(null);
    const latest = useRef({ items, current, onFail });
    latest.current = { items, current, onFail };
    // The scene is rebuilt only when what it draws changes.
    const drawn = items.map((i) => `${i.id}:${i.locked ? 0 : 1}`).join(',');

    useEffect(() => {
        let live = true;
        import('./scene')
            .then(({ createChipScene }) => {
                if (!live || !canvas.current) return;
                scene.current = createChipScene(canvas.current, layout, latest.current.items, setCurrent);
                scene.current.select(latest.current.current);
            })
            // No WebGL, or the code did not load: back to 2D.
            .catch(() => live && latest.current.onFail());
        return () => {
            live = false;
            scene.current?.dispose();
            scene.current = null;
        };
    }, [layout, drawn]);

    useEffect(() => scene.current?.select(current), [current]);

    const info = items.find((i) => i.id === current);
    return (
        <section aria-label={label} className="overflow-hidden rounded-2xl border border-border_detail bg-[#070a1f]">
            <canvas ref={canvas} aria-label={label} role="img" className="block aspect-square w-full cursor-grab touch-pan-y sm:aspect-[16/10]" />
            <p aria-live="polite" className="min-h-14 px-3 py-2 text-sm text-slate-300">
                {info ? (
                    <>
                        <span className="font-bold text-amber-300">{info.name}</span> {info.note}
                    </>
                ) : null}
            </p>
            <ul className="flex gap-2 overflow-x-auto px-3 pb-3">
                {items.map((i) => (
                    <li key={i.id} className="flex-none">
                        <button
                            type="button"
                            aria-pressed={current === i.id}
                            onClick={() => setCurrent(i.id)}
                            className={`min-h-11 rounded-full border px-4 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                                current === i.id ? 'border-amber-300 text-amber-300' : 'border-white/20 text-slate-200'
                            } ${i.locked ? 'opacity-60' : ''}`}
                        >
                            {i.name}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** The player's items, worked out the same way as the Garage and the Station do. */
function useChipState() {
    const player = useOptionalPlayer();
    const playerId = player?.identity?.playerId ?? null;
    const { data: journey } = useJourney({ kind: 'me' });
    const [plowRounds, setPlowRounds] = useState(0);
    const [saved, setSaved] = useState<unknown>(null);
    const [today] = useState(() => vnDay());
    useEffect(() => {
        if (!playerId) return;
        let live = true;
        readGameStat(playerId, SNOW_PLOW_GAME)
            .then((s) => live && setPlowRounds(s?.rounds ?? 0))
            .catch(() => undefined);
        getMeta<unknown>(loadoutKey(playerId))
            .then((raw) => live && setSaved(raw))
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId]);
    const facts = factsFrom(player?.progress ?? null, journey, { [SNOW_PLOW_GAME]: plowRounds }, today);
    const owned = ownedIds(facts);
    return { facts, owned, loadout: cleanLoadout(saved ?? DEFAULT_LOADOUT, owned) };
}

function FamilyStage(props: Props) {
    const c = useFamilyCopy();
    const items = FAMILY.map((m) => ({ id: m.id, name: c.members[m.id].name, note: `${c.members[m.id].trait} ${c.members[m.id].role}`, image: portraitUrl(m.id), at: m.at }));
    return <Canvas3D {...props} label={c.title} items={items} />;
}

function GarageStage(props: Props) {
    const c = useGarageCopy();
    const { facts, owned, loadout } = useChipState();
    const vehicle = loadout.vehicle ?? '9kship';
    const items = ITEMS.filter((i) => (vehicle === '9kship' ? i.kind === 'shipPart' : i.id === vehicle)).map((i) => ({
        id: i.id,
        name: c.items[i.id]?.name ?? i.id,
        note: owned.has(i.id) ? c.items[i.id]?.desc : `${c.how}: ${conditionText(c, i, facts)}`,
        locked: !owned.has(i.id),
    }));
    return <Canvas3D {...props} label={c.title} items={items} />;
}

function StationStage(props: Props) {
    const c = useStationCopy();
    const { facts } = useChipState();
    const mended = new Set(mendedIds(facts));
    const items = PIECES.map((p) => ({ id: p.id, name: c.pieces[p.id].name, note: mended.has(p.id) ? c.mended : c.broken, locked: !mended.has(p.id) }));
    return <Canvas3D {...props} label={c.title} items={items} />;
}

export function Stage(props: Props) {
    if (props.layout === 'family') return <FamilyStage {...props} />;
    return props.layout === 'garage' ? <GarageStage {...props} /> : <StationStage {...props} />;
}
