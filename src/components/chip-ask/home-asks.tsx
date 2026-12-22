'use client';

import { AskCards } from './ask-cards';
import { LevelUpHost } from './level-up-host';

/** The home page's part, one chunk loaded after the page: the cards, and the level-up check. */
export function HomeAsks() {
    return (
        <>
            <AskCards where="home" />
            <LevelUpHost />
        </>
    );
}
