// WebKit reports a request cut short by a page change as a page error "…/localhost:3005/<path> due to
// access control checks", although the app (or Next.js) catches it. It is not a fault of the page.
// Two kinds of request are cut this way: the app's own /api/ calls, and the route prefetches of
// Next.js, whose URL carries `_rsc=` in the query. Everything else stays an error: a real
// exception, a script, an image, another host.

/** Any /api/ path. */
const ANY_API = /\S+/;

/**
 * Is `message` only a request to our own server, cut short by a page change?
 * `api` narrows which /api/ paths (written after "/api/") may be cut; the others still count as errors.
 */
export function cutByNavigation(message, { api = ANY_API } = {}) {
    return new RegExp(`/localhost:\\d+/(?:api/(?:${api.source})|[^\\s?]*\\?(?:\\S*&)?_rsc=\\S*) due to access control checks`).test(message);
}

/** The page errors that are left once the requests cut by a page change are taken out. */
export const uncaught = (errors, options) => errors.filter((message) => !cutByNavigation(message, options));
