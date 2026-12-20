'use client';

/**
 * "Đồng hành cùng sự kiện": the approved sponsors of an event, a small block at the end of the event
 * page (docs/nghiep-vu/36-nha-tai-tro-su-kien.md). Never over a game, never a popup, nothing on the
 * play page. Nothing at all when the event has no approved sponsor.
 *
 * The logo comes from Game9K (a repo file or /api/sponsors/<id>/logo). The link opens a new tab with
 * rel="sponsored noopener noreferrer" and no referrer: no tracking parameter is added, and the
 * sponsor learns nothing about the player.
 */
import type { PublicSponsor } from '@/src/lib/sponsors/rules';
import { useEventsCopy } from '@/src/app/[lang]/events/copy';

export interface SponsorGroup {
    /** Event name, already in the player's language; omitted on an event's own page. */
    label?: string;
    sponsors: PublicSponsor[];
}

export function EventSponsors({ groups, className = '' }: { groups: SponsorGroup[]; className?: string }) {
    const copy = useEventsCopy();
    const shown = groups.filter((g) => g.sponsors.length > 0);
    if (!shown.length) return null;
    return (
        <section aria-labelledby="event-sponsors" data-testid="event-sponsors" className={`rounded-lg border border-border_detail bg-color_sec p-4 sm:p-5 ${className}`}>
            <h2 id="event-sponsors" className="text-sm font-semibold text-color_text">
                {copy.title}
            </h2>
            {shown.map((g, gi) => (
                <div key={g.label ?? gi} className="mt-2">
                    {g.label ? <p className="text-xs font-medium uppercase tracking-wide text-color_text_sec">{g.label}</p> : null}
                    <ul className="mt-1 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {g.sponsors.map((s) => (
                            <li key={s.id}>
                                <SponsorCard sponsor={s} visit={copy.visit.replace('{name}', s.name)} newTab={copy.newTab} />
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
            <p className="mt-3 text-xs text-color_text_sec">{copy.nameOnly}</p>
            <p className="mt-1 text-xs text-color_text_sec">{copy.noData}</p>
        </section>
    );
}

function SponsorCard({ sponsor, visit, newTab }: { sponsor: PublicSponsor; visit: string; newTab: string }) {
    const body = (
        <>
            {sponsor.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sponsor.logo} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-md bg-white object-contain p-0.5" />
            ) : null}
            <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-color_text">{sponsor.name}</span>
                {sponsor.thanks ? <span className="block text-xs text-color_text_sec">{sponsor.thanks}</span> : null}
            </span>
        </>
    );
    const cls = 'flex min-h-11 items-center gap-3 rounded-md px-1 py-1';
    if (!sponsor.url) return <div className={cls}>{body}</div>;
    return (
        <a
            href={sponsor.url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            referrerPolicy="no-referrer"
            aria-label={`${visit} ${newTab}`}
            className={`${cls} hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
        >
            {body}
        </a>
    );
}
