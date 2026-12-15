/**
 * Identifiers and calendar helpers shared by the device and the server.
 *
 * - Player ids are random UUIDv4 made on the device (`crypto.randomUUID`).
 * - Event ids are UUIDv7: time-ordered, so the outbox drains oldest first and
 *   the server's unique index stays compact.
 * - "A day" is a Vietnam calendar day (Asia/Ho_Chi_Minh), for streaks, daily
 *   challenges and the Nghị định 147 play-time limits.
 *
 * Spec: docs/nghiep-vu/01-kien-truc-du-lieu.md.
 */

export const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function isUuid(value: unknown): value is string {
    return typeof value === 'string' && UUID_RE.test(value);
}

function randomBytes(length: number): Uint8Array {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return bytes;
}

function hex(bytes: Uint8Array): string {
    let out = '';
    for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, '0');
    return out;
}

/** RFC 9562 UUIDv7: 48-bit Unix ms timestamp, version 7, variant 10, random rest. */
export function uuidv7(nowMs: number = Date.now(), random: Uint8Array = randomBytes(16)): string {
    const b = new Uint8Array(random);
    let ts = Math.floor(nowMs);
    for (let i = 5; i >= 0; i--) {
        b[i] = ts % 256;
        ts = Math.floor(ts / 256);
    }
    b[6] = (b[6] & 0x0f) | 0x70;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = hex(b);
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The random device secret that proves ownership of a guest player id. */
export function newDeviceSecret(): string {
    return hex(randomBytes(32));
}

export const DEVICE_SECRET_RE = /^[0-9a-f]{64}$/;

const vnFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: VN_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
});

/** `YYYY-MM-DD` of the Vietnam calendar day that contains `date`. */
export function vnDay(date: Date = new Date()): string {
    return vnFormatter.format(date);
}

/** Share and challenge codes: 10 base62 characters, made on the device. */
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const SHARE_CODE_RE = /^[A-Za-z0-9]{8,12}$/;

export function newShareCode(length = 10): string {
    // Rejection sampling keeps every character equally likely.
    let out = '';
    while (out.length < length) {
        for (const byte of randomBytes(length * 2)) {
            if (byte < 248 && out.length < length) out += BASE62[byte % 62];
        }
    }
    return out;
}
