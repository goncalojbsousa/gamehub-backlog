'use client';

/**
 * /family · Khu phụ huynh: everything /family did before, kept whole in one clearly marked zone
 * below the games (owner 20/12/2026): family groups (create, join, list), where the parents'
 * room is (inside each group, parent-room.tsx on /family/[id]) and Hỏi Chip for parents.
 * Laptop: the groups and the parents' room on the left, Hỏi Chip beside them (two columns of
 * about the same length).
 */
import Link from '@/src/components/locale-link';
import { FriendsView } from '@/src/app/[lang]/friends/friends-view';
import { ChipTalkFamily } from '@/src/components/chip-talk/family-entry';
import { useFamilyHubCopy } from './copy';

export function ParentsZone() {
    const c = useFamilyHubCopy();
    const chip = 'inline-flex min-h-11 items-center rounded-full border border-border_detail bg-color_sec px-4 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent';
    return (
        <section id="parents" aria-labelledby="parents-title" className="scroll-mt-24">
            <div className="mx-auto mt-8 w-full max-w-[1680px] px-4 lg:px-6 2xl:px-8">
                <div className="rounded-3xl border border-border_detail bg-color_main p-4 sm:p-6">
                    <h2 id="parents-title" className="font-[family-name:var(--font-family-hub)] text-3xl font-black tracking-tight text-color_text sm:text-4xl">
                        {c.parents}
                    </h2>
                    <p className="mt-2 max-w-3xl text-color_text_sec">{c.parentsLead}</p>
                    <nav aria-label={c.parents} className="mt-3 flex flex-wrap gap-2">
                        <a href="#family-groups" className={chip}>👨‍👩‍👧 {c.jump.group}</a>
                        <a href="#parents-room" className={chip}>🛋️ {c.jump.room}</a>
                        <a href="#fam-chip-talk" className={chip}>🦊 {c.jump.chip}</a>
                    </nav>

                    <div className="mt-2 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-x-6 2xl:grid-cols-[minmax(0,1fr)_28rem]">
                        <div className="min-w-0">
                            <div id="family-groups" className="scroll-mt-24 [&>div]:max-w-none [&>div]:px-0">
                                <FriendsView kind="FAMILY" heading="h3" />
                            </div>
                            <section id="parents-room" aria-labelledby="parents-room-title" className="scroll-mt-24 rounded-2xl border border-border_detail bg-color_sec p-4 sm:p-5">
                                <h3 id="parents-room-title" className="font-semibold text-color_text">🛋️ {c.roomTitle}</h3>
                                <p className="mt-1 text-sm leading-relaxed text-color_text_sec">{c.roomText}</p>
                                <Link href="/parents" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent underline-offset-4 hover:underline">
                                    {c.roomGuide} ›
                                </Link>
                            </section>
                        </div>
                        <aside className="min-w-0 lg:pt-6 [&_[data-testid=chip-talk-family]]:mt-4 [&_[data-testid=chip-talk-family]]:px-0">
                            {/* Hỏi Chip for parents (doc 39): preview every answer, turn it off on this device. */}
                            <ChipTalkFamily />
                        </aside>
                    </div>
                </div>
            </div>
        </section>
    );
}
