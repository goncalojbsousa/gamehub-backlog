/** One JSON call of an admin panel: never cached, with the session, and the body even when it failed. */
export async function call<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T & { error?: string } }> {
    const res = await fetch(url, { ...init, cache: 'no-store', credentials: 'same-origin', headers: init?.body ? { 'Content-Type': 'application/json' } : undefined });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
}
