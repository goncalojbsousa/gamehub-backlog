/**
 * The device store: IndexedDB database `game9k`.
 *
 * IndexedDB is the source of truth on the device for the anonymous player id
 * and for everything not yet synced. localStorage is only read once, to move
 * legacy data in (see legacy.ts). Layout: docs/nghiep-vu/01-kien-truc-du-lieu.md §3.2.
 */

export const DB_NAME = 'game9k';
export const DB_VERSION = 1;

export type StoreName =
    | 'identity'
    | 'outbox'
    | 'gameStats'
    | 'days'
    | 'recent'
    | 'plans'
    | 'shares'
    | 'meta';

export const PLAYER_SCOPED_STORES: StoreName[] = ['outbox', 'gameStats', 'days', 'plans', 'shares'];

let factory: IDBFactory | null = null;
let dbPromise: Promise<IDBDatabase> | null = null;

/** Tests inject fake-indexeddb here; the browser uses the global. */
export function setIndexedDBFactory(next: IDBFactory | null): void {
    factory = next;
    dbPromise = null;
}

function idb(): IDBFactory {
    const f = factory ?? (typeof indexedDB !== 'undefined' ? indexedDB : null);
    if (!f) throw new Error('IndexedDB is not available');
    return f;
}

export function openDb(): Promise<IDBDatabase> {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        let req: IDBOpenDBRequest;
        try {
            req = idb().open(DB_NAME, DB_VERSION);
        } catch (error) {
            reject(error);
            return;
        }
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('identity')) db.createObjectStore('identity', { keyPath: 'key' });
            if (!db.objectStoreNames.contains('outbox')) {
                const s = db.createObjectStore('outbox', { keyPath: 'clientEventId' });
                s.createIndex('by_player', 'playerId');
            }
            if (!db.objectStoreNames.contains('gameStats')) {
                const s = db.createObjectStore('gameStats', { keyPath: ['playerId', 'gameSlug'] });
                s.createIndex('by_player', 'playerId');
            }
            if (!db.objectStoreNames.contains('days')) {
                const s = db.createObjectStore('days', { keyPath: ['playerId', 'day'] });
                s.createIndex('by_player', 'playerId');
            }
            if (!db.objectStoreNames.contains('recent')) db.createObjectStore('recent', { keyPath: 'playerId' });
            if (!db.objectStoreNames.contains('plans')) {
                const s = db.createObjectStore('plans', { keyPath: ['playerId', 'termKey'] });
                s.createIndex('by_player', 'playerId');
            }
            if (!db.objectStoreNames.contains('shares')) {
                const s = db.createObjectStore('shares', { keyPath: 'code' });
                s.createIndex('by_player', 'playerId');
            }
            if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        };
        req.onsuccess = () => {
            const db = req.result;
            // Another tab upgrading the schema: let it, reopen on next use.
            db.onversionchange = () => {
                db.close();
                dbPromise = null;
            };
            resolve(db);
        };
        req.onerror = () => {
            dbPromise = null;
            reject(req.error ?? new Error('IndexedDB open failed'));
        };
        req.onblocked = () => {
            // An old tab holds the previous version open; it will close on versionchange.
        };
    });
    return dbPromise;
}

/**
 * Run `work` inside ONE transaction and resolve with its result once the
 * transaction has committed (not merely when the last request succeeded), so
 * callers never report a write that a later abort undid.
 */
export async function inTx<T>(
    stores: StoreName[],
    mode: IDBTransactionMode,
    work: (tx: IDBTransaction) => T | Promise<T>
): Promise<T> {
    const db = await openDb();
    return new Promise<T>((resolve, reject) => {
        const tx = db.transaction(stores, mode);
        let result: T;
        let failed = false;
        tx.oncomplete = () => (failed ? undefined : resolve(result));
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
        Promise.resolve()
            .then(() => work(tx))
            .then((value) => {
                result = value;
            })
            .catch((error) => {
                failed = true;
                try {
                    tx.abort();
                } catch {
                    /* already finished */
                }
                reject(error);
            });
    });
}

/** Promise wrapper for a single request inside a transaction. */
export function req<T = unknown>(request: IDBRequest<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export async function getAllByPlayer<T>(tx: IDBTransaction, store: StoreName, playerId: string): Promise<T[]> {
    return req(tx.objectStore(store).index('by_player').getAll(playerId)) as Promise<T[]>;
}
