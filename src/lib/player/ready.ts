/**
 * A value that arrives once and may change later, with a way to wait for the
 * first one.
 *
 * The player identity needs the session and IndexedDB, so it settles a moment
 * after the page is usable. A game frame can finish loading before that: its
 * GAME_LOAD has to wait for the identity instead of being dropped.
 */
export interface ReadyGate<T> {
    /** The latest value, or null before the first one. */
    readonly current: T | null;
    set(value: T): void;
    /** Resolves with the first value (at once when there is one already), in call order. */
    ready(): Promise<T>;
}

export function createReadyGate<T>(): ReadyGate<T> {
    let current: T | null = null;
    let release!: (value: T) => void;
    const first = new Promise<T>((resolve) => {
        release = resolve;
    });
    return {
        get current() {
            return current;
        },
        set(value) {
            current = value;
            release(value); // later calls are no-ops on a settled promise
        },
        // Waiters get the newest value, not the one that opened the gate.
        ready: () => (current !== null ? Promise.resolve(current) : first.then((value) => current ?? value)),
    };
}
