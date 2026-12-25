import type { TranslationKey } from '@/src/constants/translations';

/**
 * Error codes the API attaches to a JSON error response.
 *
 * The English sentence stays in the response for logs, curl and anyone reading
 * the network tab; `code` is what the client keys the catalogue off. Adding a
 * code here without adding the matching `err.*` entry is a compile error, which
 * is the point - an untranslated error would otherwise only show up in
 * production, in a language the developer cannot read.
 */
export const ERROR_KEYS = {
    UNAUTHORIZED: 'err.unauthorized',
    FORBIDDEN: 'err.forbidden',
    GENERIC: 'err.generic',
    VALIDATION: 'err.validation',
    JSON_BODY: 'err.jsonBody',
    REVIEW_EXISTS: 'err.reviewExists',
    REVIEW_NOT_FOUND: 'err.reviewNotFound',
    REVIEW_INVALID: 'err.reviewInvalid',
    REVIEW_EMPTY: 'err.reviewInvalid',
    REVIEW_TOO_LONG: 'err.reviewTooLong',
    REVIEW_DANGEROUS: 'err.reviewDangerous',
    REVIEW_REWRITTEN: 'err.reviewRewritten',
    REPORT_DUPLICATE: 'err.reportDuplicate',
    REPORT_TARGET_MISSING: 'err.reportTargetMissing',
    BAN_ADMIN: 'err.banAdmin',
    BAN_ALREADY: 'err.banAlready',
    UNBAN_NOT_BANNED: 'err.unbanNotBanned',
    USER_NOT_FOUND: 'err.userNotFound',
    USERNAME_TAKEN: 'err.usernameTaken',
} as const satisfies Record<string, TranslationKey>;

export type ErrorCode = keyof typeof ERROR_KEYS;

/**
 * Map the first failed review-content check to an error code.
 *
 * `validateReviewContent()` reports the reason as an English sentence (it is
 * also used outside the HTTP layer), so the route matches on the sentence's
 * position in that list rather than on string equality per locale.
 */
export const reviewContentErrorCode = (errors: string[] | undefined): ErrorCode => {
    switch (errors?.[0]) {
        case 'Review content cannot be empty': return 'REVIEW_EMPTY';
        case 'Review content cannot exceed 2000 characters': return 'REVIEW_TOO_LONG';
        case 'Review content contains potentially dangerous code': return 'REVIEW_DANGEROUS';
        case 'Review content was heavily modified during sanitization': return 'REVIEW_REWRITTEN';
        default: return 'REVIEW_INVALID';
    }
};

/**
 * Resolve the message a user should see for an API error response.
 *
 * Prefers the catalogue entry for the response's `code`. Falls back to the
 * server's English sentence (older endpoints, or a code the client does not
 * know about yet) and finally to a caller-supplied generic message, so a
 * failure never renders as an empty toast.
 */
export const apiErrorMessage = (
    payload: { code?: string; error?: string; message?: string } | null | undefined,
    t: (key: TranslationKey) => string,
    fallback: TranslationKey,
): string => {
    const code = payload?.code as ErrorCode | undefined;
    if (code && code in ERROR_KEYS) {
        return t(ERROR_KEYS[code]);
    }
    return payload?.error || payload?.message || t(fallback);
};
