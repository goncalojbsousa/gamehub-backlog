/** Buttons of the connector pages (docs/quy-tac/06: one main action, 44px, visible focus). */
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent disabled:opacity-60';
const BASE = `inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2 text-sm font-semibold ${FOCUS}`;
export const PRIMARY = `${BASE} bg-color_accent text-white hover:opacity-90 dark:text-background`;
export const SECONDARY = `${BASE} border border-border_detail bg-color_sec text-color_text hover:bg-color_hover`;
export const CARD = 'rounded-xl border border-border_detail bg-color_sec p-5 sm:p-6';
