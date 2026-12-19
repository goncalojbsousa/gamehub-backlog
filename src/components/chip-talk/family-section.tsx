'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { categoryLabel, type PlayComboCategoryId } from '@/src/data/playcombo';
import { GAME_QUESTIONS, GENERAL_QUESTIONS, TALK_KINDS, TALK_OFF_KEY, TALK_SKILLS, talkOffHere, type TalkKind } from '@/src/lib/chip/talk';
import { Mascot } from '@/src/components/chat/mascot';
import { useChipTalkCopy } from './copy';

/**
 * /family · Hỏi Chíp for parents (doc 39): what Chíp says, every ready-made
 * question and answer (children only ever see these, so nothing needs to be
 * logged), and a switch that turns Hỏi Chíp off in this browser.
 */
export function ChipTalkFamilySection() {
    const { t } = useLanguage();
    const c = useChipTalkCopy();
    const f = c.family;
    const [off, setOff] = useState(false);
    const [open, setOpen] = useState(false);
    useEffect(() => setOff(talkOffHere()), []);

    const flip = () => {
        const next = !off;
        try {
            if (next) window.localStorage.setItem(TALK_OFF_KEY, '1');
            else window.localStorage.removeItem(TALK_OFF_KEY);
        } catch {
            /* storage blocked: nothing to remember */
        }
        setOff(next);
    };

    const kindName = (k: TalkKind) => (k === 'other' ? f.other : categoryLabel(k as PlayComboCategoryId, t));
    const questions = [...new Set([...GAME_QUESTIONS, ...GENERAL_QUESTIONS])];
    const btn = 'inline-flex min-h-11 items-center rounded-lg border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';

    return (
        <section aria-labelledby="fam-chip-talk" data-testid="chip-talk-family" className="mx-auto mt-6 w-full max-w-5xl px-4">
            <div className="rounded-2xl border border-border_detail bg-color_main p-4 sm:p-5">
                <div className="flex items-start gap-3">
                    <Mascot size={44} mood={off ? 'ngu' : 'vui'} />
                    <div className="min-w-0 flex-1">
                        <h2 id="fam-chip-talk" className="font-semibold text-color_text">
                            {f.title}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-color_text_sec">{f.text}</p>
                        <p className="mt-2 text-sm font-medium text-color_text" aria-live="polite">
                            {off ? f.statusOff : f.statusOn}
                        </p>
                    </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={flip} aria-pressed={off} data-testid="chip-talk-off" className={btn}>
                        {off ? f.turnOn : f.turnOff}
                    </button>
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="chip-talk-preview" className={btn}>
                        {open ? f.hide : f.preview}
                    </button>
                </div>
                <p className="mt-2 text-sm text-color_text_sec">{f.note}</p>

                {open && (
                    <div id="chip-talk-preview" className="mt-4 space-y-5 text-sm text-color_text">
                        <div>
                            <h3 className="font-semibold">{f.questionsTitle}</h3>
                            <ul className="mt-2 flex flex-wrap gap-2">
                                {questions.map((q) => (
                                    <li key={q} className="rounded-full border border-border_detail px-3 py-1.5">
                                        {c.questions[q]}
                                    </li>
                                ))}
                                <li className="rounded-full border border-border_detail px-3 py-1.5">{c.learnGeneralQuestion}</li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold">{f.byKindTitle}</h3>
                            <div className="mt-2 grid gap-3 lg:grid-cols-2">
                                {TALK_KINDS.map((k) => (
                                    <div key={k} className="rounded-xl border border-border_detail p-3">
                                        <p className="font-semibold">{kindName(k)}</p>
                                        <p className="mt-1"><span className="text-color_text_sec">{c.questions.how} </span>{c.words.how[k]}</p>
                                        <p className="mt-1"><span className="text-color_text_sec">{c.questions.tip} </span>{c.words.tip[k]}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold">{f.generalTitle}</h3>
                            <dl className="mt-2 space-y-2">
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.learn}</dt>
                                    <dd>
                                        {c.words.learnIntro} {TALK_SKILLS.map((s) => c.words.skill[s]).join(' ')} {c.words.learnNone}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.learnGeneralQuestion}</dt>
                                    <dd>{c.words.learnGeneral}</dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.like}</dt>
                                    <dd>
                                        {c.words.likeIntro} {c.words.likeNone} {f.similarNote}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.break} ({f.child})</dt>
                                    <dd>{c.words.breakChild}</dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.break} ({f.adult})</dt>
                                    <dd>{c.words.breakAdult}</dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.safe}</dt>
                                    <dd>{c.words.safe}</dd>
                                </div>
                                <div>
                                    <dt className="text-color_text_sec">{c.questions.who}</dt>
                                    <dd>{c.words.who}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}
