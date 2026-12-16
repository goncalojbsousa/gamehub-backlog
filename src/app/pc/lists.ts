import type { TranslationKey } from '@/src/constants/translations';
import type { IgdbListType } from '@/src/services/igdbServices/lists';

/** Title of each PC/console list: the shelf on `/pc` and its own page share it. */
export const PC_LIST_TITLES = {
    popular: 'pc.popular',
    recent: 'home.recentlyReleased',
    upcoming: 'home.awaited',
} as const satisfies Record<IgdbListType, TranslationKey>;
