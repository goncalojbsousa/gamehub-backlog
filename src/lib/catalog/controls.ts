/**
 * How a game is played, read from its description: shown as small chips on the
 * play page, as Poki does, so a player knows before the first tap. Only what
 * the text says plainly is shown; a description that says nothing shows nothing.
 * Words are matched narrowly: "space" alone is often the setting (a space
 * shooter), "drag" alone a car race.
 */

export type Control = 'arrows' | 'wasd' | 'space' | 'mouse' | 'touch' | 'drag';

const RULES: ReadonlyArray<[Control, RegExp]> = [
    ['arrows', /\barrow keys?\b|\barrows\b|phím mũi tên/i],
    ['wasd', /\bwasd\b/i],
    ['space', /\bspace ?bar\b|\bspace key\b|\bpress(ing)? space\b|phím cách/i],
    ['mouse', /\bmouse\b|\bclick(s|ing)?\b|\bchuột\b/i],
    ['touch', /\btaps?\b|\btapping\b|\bswip(e|es|ing)\b|\btouch ?screen\b|\btouch (controls|the)\b|\bvuốt\b|\bchạm\b/i],
    ['drag', /\bdrag(ging)? (and drop|to|the|your|it|them)\b|\bkéo thả\b/i],
];

export function controlsFor(text: string | null | undefined): Control[] {
    if (!text) return [];
    return RULES.filter(([, re]) => re.test(text)).map(([c]) => c);
}
