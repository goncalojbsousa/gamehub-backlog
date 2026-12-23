import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/**
 * False on the server and while React wakes that HTML up, true right after. A part inside <Suspense> may wake
 * up later than the session arrives: what it draws for a signed-in player must wait for this, or the HTML does
 * not match and React throws the whole part away (error #418).
 */
export const useHydrated = (): boolean => useSyncExternalStore(never, () => true, () => false);
