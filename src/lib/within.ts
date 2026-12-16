/** Rejects when `work` takes longer than `ms`. The work itself is not cancelled. */
export function within<T>(ms: number, work: Promise<T>): Promise<T> {
    let timer: ReturnType<typeof setTimeout>;
    const limit = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`No answer within ${ms} ms`)), ms);
    });
    return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

/** Like `within`, for an extra the page can do without: late or failed means `fallback`. */
export function optional<T>(ms: number, work: Promise<T>, fallback: T): Promise<T> {
    return within(ms, work).catch(() => fallback);
}
