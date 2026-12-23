/** The ready-made message picked in the share sheet: which one, remembered on this device only. */

export interface ShareIntro {
    /** 1–7, the number shown and counted; an article may lack some. */
    no: number;
    name: string;
    /** The message, with `{link}` where the channel's own link goes. */
    text: string;
}

export const INTRO_KEY = 'g9k:share-intro';

export const introText = (intro: ShareIntro, url: string): string => intro.text.replaceAll('{link}', url);

/** The remembered one when this page has it, else the first. */
export function pickIntro(intros: readonly ShareIntro[] | undefined, remembered: string | null): ShareIntro | undefined {
    return intros?.find((x) => String(x.no) === remembered) ?? intros?.[0];
}

export function readIntro(intros: readonly ShareIntro[] | undefined): ShareIntro | undefined {
    try {
        return pickIntro(intros, localStorage.getItem(INTRO_KEY));
    } catch {
        return intros?.[0];
    }
}

export function rememberIntro(no: number): void {
    try {
        localStorage.setItem(INTRO_KEY, String(no));
    } catch {
        /* private mode: only this sheet remembers */
    }
}
