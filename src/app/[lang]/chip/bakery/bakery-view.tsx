'use client';

/* eslint-disable @next/next/no-img-element -- small SVG drawings, nothing for next/image to resize */
import { useEffect, useRef, useState } from 'react';
import { useFamilyCopy } from '@/src/components/chip-family/copy';
import { PIECES } from '@/src/lib/chip/station';
import { useScrollLock } from '@/src/lib/mobile/use-visible-box';
import { useGarageCopy } from '../garage/copy';
import { useStationCopy } from '../station/copy';
import { CAKES, FLAVORS, SIZES, type Cake, type Flavor, type Size } from './cakes';
import { useBakeryCopy, type BakeryCopy } from './copy';
import { PrintSheet } from './print-sheet';
import { WishCake } from './wish-cake';
import css from './bakery.module.css';

type Line = { id: string; flavor: Flavor; size: Size; message: string };

/** The cake card stays on this device; nothing is sent anywhere. */
const KEY = 'chipBakeryCard';
const primary = 'min-h-11 rounded-full bg-color_accent px-5 text-sm font-semibold text-white dark:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
const secondary = 'min-h-11 rounded-full border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

function Drawing({ cake, flavor = cake.flavor }: { cake: Cake; flavor?: Flavor }) {
    return (
        <div className={`${css.stage} ${css[flavor]} ${cake.cup ? css.cup : ''}`} aria-hidden="true">
            {cake.cup ? (
                <>
                    <div className={css.liner} />
                    <div className={css.cream} />
                </>
            ) : (
                <div className={css.board} />
            )}
            <div className={css.cake}>
                {cake.art.map((src) => (
                    <img key={src} src={src} alt="" loading="lazy" decoding="async" />
                ))}
            </div>
        </div>
    );
}

export function BakeryView() {
    const t = useBakeryCopy();
    const family = useFamilyCopy();
    const garage = useGarageCopy();
    const station = useStationCopy();

    const [picked, setPicked] = useState<Cake | null>(null);
    const [lines, setLines] = useState<Line[]>([]);

    useEffect(() => {
        try {
            const saved: Line[] = JSON.parse(localStorage.getItem(KEY) ?? '[]');
            setLines(saved.filter((l) => CAKES.some((c) => c.id === l.id) && FLAVORS.includes(l.flavor) && SIZES.includes(l.size)));
        } catch {
            // Storage blocked or damaged: start with an empty card.
        }
    }, []);
    const keep = (next: Line[]) => {
        setLines(next);
        try {
            localStorage.setItem(KEY, JSON.stringify(next));
        } catch {
            // The card still works for this visit.
        }
    };

    const nameOf = (c: Cake): string => {
        const fill = (template: string, name: string) => template.replace('{name}', name);
        if (c.group === 'family') return fill(t.cake, family.members[c.member].name);
        if (c.group === 'station') return fill(t.cake, station.pieces[c.piece].name);
        const item = garage.items[c.item].name;
        if (c.group === 'dress') return fill(t.cake, `Chip · ${item}`);
        return c.group === 'cupcakes' ? `${t.cupcakes}: ${item}` : fill(t.cake, item);
    };
    const describe = (l: Line) => {
        const c = CAKES.find((x) => x.id === l.id)!;
        return [nameOf(c), t[l.flavor], c.cup ? '×6' : t[l.size], l.message && `“${l.message}”`].filter(Boolean).join(' · ');
    };

    const grid = (group: Cake['group']) => (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {CAKES.filter((c) => c.group === group).map((c) => (
                <li key={c.id} className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border_detail bg-color_sec p-2">
                    <Drawing cake={c} />
                    <h4 className="grow break-words text-sm font-semibold text-color_text">{nameOf(c)}</h4>
                    <button type="button" data-testid={c.id} className={primary} onClick={() => setPicked(c)}>
                        {t.choose}
                    </button>
                </li>
            ))}
        </ul>
    );
    const section = 'flex flex-col gap-3';
    const h2 = 'text-2xl font-bold text-color_text';
    const h3 = 'text-lg font-semibold text-color_text';

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-3 pb-10 sm:px-4 lg:px-8">
            <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-color_text">{t.title}</h1>
                <p className="max-w-2xl text-color_text">{t.lead}</p>
                <p className="max-w-2xl rounded-xl border border-border_detail bg-color_sec p-3 text-sm text-color_text">{t.note}</p>
                <a href="#card" className={`${secondary} inline-flex items-center self-start`}>
                    🎂 {t.box} ({lines.length})
                </a>
            </header>

            <section className={section}>
                <h2 className={h2}>{t.family}</h2>
                {grid('family')}
            </section>
            <section className={section}>
                <h2 className={h2}>{t.garage}</h2>
                <h3 className={h3}>{t.vehicles}</h3>
                {grid('vehicles')}
                <h3 className={h3}>{t.dress}</h3>
                {grid('dress')}
                <h3 className={h3}>{t.cupcakes}</h3>
                {grid('cupcakes')}
            </section>
            <section className={section}>
                <h2 className={h2}>{t.station}</h2>
                <p className="text-sm text-color_text">{t.stationHint}</p>
                <div className={`${css.room} mx-auto w-full max-w-3xl`}>
                    <img src="/brand/chip-station/room.svg" alt="" />
                    {PIECES.map((p) => {
                        const [x, y, w, h] = p.box;
                        const cake = CAKES.find((c) => c.id === `station-${p.id}`)!;
                        return (
                            <button
                                key={p.id}
                                type="button"
                                className={css.spot}
                                style={{ left: `${x / 8}%`, top: `${y / 6}%`, width: `${w / 8}%`, height: `${h / 6}%` }}
                                aria-label={nameOf(cake)}
                                title={nameOf(cake)}
                                onClick={() => setPicked(cake)}
                            >
                                <img src={cake.art[0]} alt="" />
                            </button>
                        );
                    })}
                </div>
                {grid('station')}
            </section>

            <Card t={t} lines={lines} describe={describe} remove={(i) => keep(lines.filter((_, n) => n !== i))} />

            {picked && (
                <Chooser
                    t={t}
                    cake={picked}
                    name={nameOf(picked)}
                    close={() => setPicked(null)}
                    add={(line) => {
                        keep([...lines, line]);
                        setPicked(null);
                    }}
                />
            )}
        </div>
    );
}

function Card({ t, lines, describe, remove }: { t: BakeryCopy; lines: Line[]; describe: (l: Line) => string; remove: (i: number) => void }) {
    const area = useRef<HTMLTextAreaElement>(null);
    const text = [t.title, ...lines.map((l, i) => `${i + 1}. ${describe(l)}`)].join('\n');
    const [state, setState] = useState<{ text: string; said: string } | null>(null);
    const [printing, setPrinting] = useState<Line | null>(null);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setState({ text, said: t.copied });
        } catch {
            area.current?.select();
            setState({ text, said: t.select });
        }
    };

    return (
        <section id="card" className="flex scroll-mt-32 flex-col gap-3 rounded-2xl border border-border_detail bg-color_sec p-4">
            <h2 className="text-2xl font-bold text-color_text">{t.box}</h2>
            {lines.length === 0 ? (
                <p className="text-color_text">{t.empty}</p>
            ) : (
                <>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {lines.map((l, i) => (
                            <li key={i} className="flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-border_detail bg-background p-3">
                                <WishCake cake={CAKES.find((c) => c.id === l.id)!} flavor={l.flavor} message={l.message} alt={describe(l)} />
                                <span className="w-full min-w-0 grow break-words text-center text-sm text-color_text">{describe(l)}</span>
                                <div className="flex flex-wrap justify-center gap-2">
                                    <button type="button" data-testid="bakery-print" className={primary} onClick={() => setPrinting(l)}>
                                        {t.print}
                                    </button>
                                    <button type="button" className={secondary} onClick={() => remove(i)}>
                                        {t.remove}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <label className="flex flex-col gap-1 text-sm font-semibold text-color_text">
                        {t.slip}
                        <textarea ref={area} readOnly rows={lines.length + 2} value={text} className="w-full rounded-xl border border-border_detail bg-background p-3 text-base font-normal sm:text-sm" />
                    </label>
                    <button type="button" className={`${primary} self-start`} onClick={copy}>
                        {t.copy}
                    </button>
                    <p role="status" className="text-sm text-color_text">
                        {state?.text === text ? state.said : ''}
                    </p>
                    {printing && (
                        <PrintSheet
                            t={t}
                            cake={CAKES.find((c) => c.id === printing.id)!}
                            flavor={printing.flavor}
                            size={printing.size}
                            message={printing.message}
                            details={describe(printing)}
                            close={() => setPrinting(null)}
                        />
                    )}
                </>
            )}
        </section>
    );
}

function Chooser({ t, cake, name, close, add }: { t: BakeryCopy; cake: Cake; name: string; close: () => void; add: (l: Line) => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [flavor, setFlavor] = useState<Flavor>(cake.flavor);
    const [size, setSize] = useState<Size>('medium');
    const [message, setMessage] = useState('');
    useScrollLock(true);
    useEffect(() => {
        if (!dialog.current?.open) dialog.current?.showModal();
    }, []);

    const pill = 'flex min-h-11 cursor-pointer items-center rounded-full border border-border_detail px-4 text-sm text-color_text has-[:checked]:border-color_reverse has-[:checked]:bg-color_reverse has-[:checked]:text-color_main has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-color_accent';
    const radios = <T extends string>(legend: string, field: string, options: readonly T[], value: T, set: (v: T) => void) => (
        <fieldset>
            <legend className="mb-2 text-sm font-semibold text-color_text">{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {options.map((o) => (
                    <label key={o} className={pill}>
                        <input type="radio" name={field} className="sr-only" checked={o === value} onChange={() => set(o)} />
                        {t[o as keyof BakeryCopy]}
                    </label>
                ))}
            </div>
        </fieldset>
    );

    return (
        <dialog ref={dialog} onClose={close} aria-label={name} className="m-auto max-h-[92dvh] w-[min(34rem,calc(100%-1.5rem))] rounded-2xl border border-border_detail bg-background p-4 backdrop:bg-black/60">
            <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    add({ id: cake.id, flavor, size, message: message.trim() });
                }}
            >
                <h2 className="text-xl font-bold text-color_text">{name}</h2>
                <WishCake cake={cake} flavor={flavor} message={message} alt={[name, message].filter(Boolean).join(' · ')} />
                {radios(t.flavor, 'flavor', FLAVORS, flavor, setFlavor)}
                {!cake.cup && radios(t.size, 'size', SIZES, size, setSize)}
                <label className="flex flex-col gap-1 text-sm font-semibold text-color_text">
                    {t.message}
                    <input value={message} onChange={(e) => setMessage(e.target.value)} maxLength={40} placeholder={t.placeholder} className="min-h-11 rounded-xl border border-border_detail bg-color_sec px-3 text-base font-normal sm:text-sm" />
                </label>
                <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" className={secondary} onClick={close}>
                        {t.close}
                    </button>
                    <button type="submit" data-testid="bakery-add" className={primary}>
                        {t.add}
                    </button>
                </div>
            </form>
        </dialog>
    );
}
