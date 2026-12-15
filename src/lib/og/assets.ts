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

export async function loadImage(url: string): Promise<string | null> {
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
        if (!res.ok) return null;
        const type = res.headers.get('content-type') ?? 'image/jpeg';
        return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
    } catch {
        return null;
    }
}
