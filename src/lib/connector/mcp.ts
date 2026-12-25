/**
 * The MCP server at /api/mcp (docs/nghiep-vu/138 mục 6): Streamable HTTP without sessions,
 * answered by the official SDK. Three tools, all read-only, always about the owner of the token.
 */
import '@/src/lib/zod-jitless';
import { McpServer, createMcpHandler, fromJsonSchema, type JsonSchemaType } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { localeCodes, type LocaleCode } from '@/src/constants/locales';
import { SITE_URL } from '@/src/lib/site';
import { RESOURCE_METADATA } from './config';
import { chipOutfit, chipOutfitShape, levelInfo, levelShape, xpToday, xpTodayShape } from './read';
import { SCOPES, type Scope } from './rules';
import { connectorReady, gate, sha256, type Gate } from './store';

const MAX_BODY = 65_536;
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

export const TOOLS = {
    get_xp_today: {
        scope: 'xp:read',
        title: 'XP today',
        description:
            "Today's XP progress of the signed-in Game9K player: whether the daily challenge is done, and how many XP awards of each kind were earned out of the daily cap. The day is the calendar day in Vietnam (UTC+7). Call this once to fill an XP widget.",
        outputSchema: xpTodayShape,
    },
    get_level: {
        scope: 'xp:read',
        title: 'Level',
        description: 'Total XP and level (1 to 9) of the signed-in Game9K player. `lang` is the language of the level title, Vietnamese by default.',
        outputSchema: levelShape,
    },
    get_chip_outfit: {
        scope: 'chip:read',
        title: "Chip's outfit",
        description: "What the player's fox mascot Chip is wearing on Game9K, as item ids. No image.",
        outputSchema: chipOutfitShape,
    },
} as const satisfies Record<string, { scope: Scope; title: string; description: string; outputSchema: z.ZodType }>;
export type ToolName = keyof typeof TOOLS;

/**
 * The SDK brings its own newer zod. Ours stays at the site's version (a newer one makes every page that checks a form
 * heavier), so the shapes cross over as JSON Schema.
 */
const wire = <T extends z.ZodType>(shape: T) => fromJsonSchema<z.infer<T>>(z.toJSONSchema(shape, { io: 'output' }) as JsonSchemaType);
const NO_INPUT = fromJsonSchema<Record<string, never>>({ type: 'object', properties: {} });
const LANG_INPUT = fromJsonSchema<{ lang?: LocaleCode }>({
    type: 'object',
    properties: { lang: { type: 'string', enum: [...localeCodes], default: 'vi', description: 'Language of the level title' } },
});

/** One read: counted against the limits, then answered. The token is checked again, so a cut works at once. */
async function read(tokenHash: string, tool: ToolName, job: (playerId: string) => Promise<Record<string, unknown>>) {
    const failed = (text: string) => ({ isError: true, content: [{ type: 'text' as const, text }] });
    try {
        const g = await gate(tokenHash, TOOLS[tool].scope);
        if (g.result === 'too_fast') return failed(`Too many reads. Try again in ${g.retryAfter} seconds.`);
        if (g.result !== 'ok' || !g.playerId) return failed('Not connected to Game9K any more. Connect again in Claude.');
        const data = await job(g.playerId);
        return { content: [{ type: 'text' as const, text: JSON.stringify(data) }], structuredContent: data };
    } catch (error) {
        console.error(`[connector] ${tool} failed`, error instanceof Error ? error.name : 'unknown');
        return failed('Game9K could not read this now. Try again later.');
    }
}

function server(tokenHash: string, scopes: readonly Scope[]): McpServer {
    const mcp = new McpServer({ name: 'game9k', title: 'Game9K', version: '1.0.0', websiteUrl: SITE_URL });
    const config = (tool: ToolName) => {
        const { title, description, outputSchema } = TOOLS[tool];
        return { title, description, outputSchema: wire<z.ZodType<Record<string, unknown>>>(outputSchema), annotations: { title, ...READ_ONLY } };
    };
    // Only what the player allowed is listed.
    const allowed = (tool: ToolName) => scopes.includes(TOOLS[tool].scope);
    if (allowed('get_xp_today')) mcp.registerTool('get_xp_today', { ...config('get_xp_today'), inputSchema: NO_INPUT }, () => read(tokenHash, 'get_xp_today', (id) => xpToday(id)));
    if (allowed('get_level')) mcp.registerTool('get_level', { ...config('get_level'), inputSchema: LANG_INPUT }, ({ lang = 'vi' }) => read(tokenHash, 'get_level', (id) => levelInfo(id, lang)));
    if (allowed('get_chip_outfit')) mcp.registerTool('get_chip_outfit', { ...config('get_chip_outfit'), inputSchema: NO_INPUT }, () => read(tokenHash, 'get_chip_outfit', (id) => chipOutfit(id)));
    return mcp;
}

const answer = (status: number, error: string, headers: Record<string, string> = {}) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
/** One answer for every reason: no token, wrong, expired, cut, banned, too young, not open. */
const unauthorized = () => answer(401, 'invalid_token', { 'WWW-Authenticate': `Bearer resource_metadata="${RESOURCE_METADATA}", scope="${SCOPES.join(' ')}", error="invalid_token"` });
/** 503, not 401: a pause must not make everyone sign in again. */
const unavailable = (seconds: number) => answer(503, 'temporarily_unavailable', { 'Retry-After': String(seconds) });

export async function handleMcp(request: Request): Promise<Response> {
    // Claude calls from its servers, without an Origin. No other web page may (DNS rebinding, MCP transport spec).
    const origin = request.headers.get('origin');
    if (origin && origin !== SITE_URL && origin !== 'https://claude.ai') return answer(403, 'forbidden_origin');

    const token = /^Bearer ([\x21-\x7e]{1,200})$/i.exec(request.headers.get('authorization') ?? '')?.[1];
    if (!token) return unauthorized();
    const tokenHash = sha256(token);
    let g: Gate;
    try {
        if (!(await connectorReady())) return unavailable(3600);
        g = await gate(tokenHash, null);
    } catch (error) {
        console.error('[connector] token check failed', error instanceof Error ? error.name : 'unknown');
        return unavailable(60);
    }
    if (g.result === 'off') return unavailable(3600);
    if (g.result !== 'ok' || !g.scopes) return unauthorized();
    if (request.method !== 'POST') return answer(405, 'method_not_allowed', { Allow: 'POST' });

    const text = await request.text();
    if (text.length > MAX_BODY) return answer(413, 'too_large');
    let parsedBody: { method?: unknown; params?: { name?: unknown } } | undefined;
    try {
        parsedBody = JSON.parse(text);
    } catch {
        return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
    }
    const name = parsedBody?.method === 'tools/call' ? parsedBody.params?.name : undefined;
    const tool = typeof name === 'string' && Object.hasOwn(TOOLS, name) ? TOOLS[name as ToolName] : undefined;
    if (tool && !g.scopes.includes(tool.scope)) {
        return answer(403, 'insufficient_scope', { 'WWW-Authenticate': `Bearer error="insufficient_scope", scope="${tool.scope}", resource_metadata="${RESOURCE_METADATA}"` });
    }

    const scopes = g.scopes;
    const response = await createMcpHandler(() => server(tokenHash, scopes), {
        responseMode: 'json',
        onerror: (error) => console.warn('[connector] mcp', error.name),
    }).fetch(new Request(request.url, { method: 'POST', headers: request.headers, body: text }), { parsedBody });
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, { status: response.status, headers });
}
