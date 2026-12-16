/** Which model reads finder questions. Pure, so tests can load it without the server-only reader. */

export type Provider = 'groq' | 'claude';

export const DEFAULT_MODEL: Record<Provider, string> = { groq: 'openai/gpt-oss-120b', claude: 'claude-opus-5-5' };

/**
 * FINDER_MODEL applies only to the provider it names: a `claude-…` model when
 * Claude reads, anything else when Groq reads. So setting
 * FINDER_MODEL=claude-haiku-5-5 next to a GROQ_API_KEY cannot send a Claude
 * model name to Groq (which would fail every question).
 */
export function modelFor(p: Provider, wanted = process.env.FINDER_MODEL): string {
    if (!wanted) return DEFAULT_MODEL[p];
    const isClaude = wanted.startsWith('claude-');
    return (p === 'claude') === isClaude ? wanted : DEFAULT_MODEL[p];
}
