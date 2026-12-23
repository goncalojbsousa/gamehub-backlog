/** Shared loaders for next/og images (C1 share previews, B5 recap cards). */

/** Vietnamese needs glyphs the default font lacks: load just the ones used. */
export async function loadFont(text: string): Promise<ArrayBuffer | null> {
    try {
        const css = await (
            await fetch(`https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@700&text=${encodeURIComponent(text)}`)
        ).text();
        const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
        return url ? await (await fetch(url)).arrayBuffer() : null;
    } catch {
        return null;
    }
}

/** The picture formats next/og can draw, by their first bytes; it throws on WebP and AVIF. */
export function drawable(bytes: Uint8Array): string | null {
    const head = String.fromCharCode(...bytes.subarray(0, 4));
    if (head === '\x89PNG') return 'image/png';
    if (head.startsWith('\xff\xd8\xff')) return 'image/jpeg';
    if (head === 'GIF8') return 'image/gif';
    return null;
}

/** A picture as a data URL, or null (unreachable, or a format next/og cannot draw): the card then goes without it. */
export async function loadImage(url: string): Promise<string | null> {
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
        if (!res.ok) return null;
        const bytes = Buffer.from(await res.arrayBuffer());
        const type = drawable(bytes);
        return type && `data:${type};base64,${bytes.toString('base64')}`;
    } catch {
        return null;
    }
}

/** One of our own SVG drawings (public/…) as a data URL; `base` is this request's address. Null when unreachable. */
export async function loadSvg(path: string, base: URL): Promise<string | null> {
    try {
        const res = await fetch(new URL(path, base), { signal: AbortSignal.timeout(3000) });
        return res.ok ? `data:image/svg+xml;base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}` : null;
    } catch {
        return null;
    }
}
