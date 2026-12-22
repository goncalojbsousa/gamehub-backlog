'use client'

import { useState } from "react";
import Link from "@/src/components/locale-link";
import { useLanguage } from "@/src/context/languageContext";
import { pinnedEvent } from "@/src/lib/events/pinned";

/**
 * The event on now, pinned beside the first menu entries. Wide screens only: below that the bar has
 * no room and the pin is the first row of the menu panel (navbar-menu.tsx). Loaded when the browser
 * is idle, and only ever drawn in the browser, so it reads the visitor's clock directly.
 */
export default function NavbarPin() {
    const { t } = useLanguage();
    const [pin] = useState(() => pinnedEvent(new Date()));
    if (!pin) return null;
    return (
        <Link
            href={pin.href}
            data-testid="nav-pin"
            className="ms-1 hidden h-11 shrink-0 items-center gap-2 rounded-lg border border-border_detail bg-color_main px-3 text-color_text transition duration-200 hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent min-[1440px]:inline-flex"
        >
            <span aria-hidden="true">{pin.emoji}</span>
            <span className="flex max-w-[11rem] flex-col leading-tight">
                <span className="truncate text-sm font-semibold">{t(pin.name)}</span>
                <span className="truncate text-xs text-color_text_sec">{t(pin.status)}</span>
            </span>
        </Link>
    );
}
