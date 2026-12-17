'use client';

import { useState } from 'react';
import type { PlanetReportView, ReportReason } from './data';

const REASON: Record<ReportReason, string> = { NAME: 'Tên', SCAM: 'Lừa đảo', ADULT: 'Người lớn', OTHER: 'Khác' };
const when = (iso: string) => new Date(iso).toLocaleString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

/** S7 · Reported planets, newest report first; ADMIN may take one off the map. */
export function PlanetReportsList({ initial }: { initial: PlanetReportView[] }) {
    const [planets, setPlanets] = useState(initial);
    const [busy, setBusy] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    async function mapOff(p: PlanetReportView) {
        if (!window.confirm(`Tắt hiện hành tinh “${p.name}” trên bản đồ 9K?`)) return;
        setBusy(p.groupId);
        setMessage(null);
        try {
            const r = await fetch('/api/admin/planets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ groupId: p.groupId, action: 'map_off' }),
            });
            if (r.ok) {
                setPlanets((list) => list.map((x) => (x.groupId === p.groupId ? { ...x, onMap: false } : x)));
                setMessage(`Đã tắt hiện “${p.name}”.`);
            } else setMessage(r.status === 404 ? 'Nhóm không còn nữa.' : 'Chưa lưu được. Tải lại trang rồi thử lại.');
        } catch {
            setMessage('Chưa lưu được. Kiểm tra mạng rồi thử lại.');
        }
        setBusy(null);
    }

    if (planets.length === 0) return <p className="mt-6 rounded-lg border border-border_detail bg-color_sec p-4 text-color_text">Chưa có báo cáo nào.</p>;

    return (
        <>
            {message && (
                <p role="status" className="mt-4 text-sm text-color_text">
                    {message}
                </p>
            )}
            <ul className="mt-6 space-y-3">
                {planets.map((p) => (
                    <li key={p.groupId} className="rounded-lg border border-border_detail bg-color_sec p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h2 className="break-words text-lg font-semibold text-color_text">{p.name}</h2>
                                <p className="text-sm text-color_text_sec">
                                    Cấp {p.level} · {/* A1: the old random coordinates are kept in the data but no longer shown or used. */}{p.onMap ? 'đang hiện trên bản đồ' : 'đã tắt hiện'}
                                </p>
                            </div>
                            <p className="shrink-0 rounded-full bg-rose-500/15 px-3 py-1 text-sm font-semibold text-rose-700 dark:text-rose-300">{p.total} báo cáo</p>
                        </div>
                        <p className="mt-2 flex flex-wrap gap-2 text-sm">
                            {(Object.keys(REASON) as ReportReason[])
                                .filter((k) => p.byReason[k] > 0)
                                .map((k) => (
                                    <span key={k} className="rounded-md bg-color_main px-2 py-0.5 text-color_text">
                                        {REASON[k]}: {p.byReason[k]}
                                    </span>
                                ))}
                        </p>
                        <p className="mt-2 text-xs text-color_text_sec">
                            Đầu tiên {when(p.first)} · mới nhất {when(p.last)}
                        </p>
                        {p.onMap ? (
                            <button
                                type="button"
                                disabled={busy !== null}
                                onClick={() => void mapOff(p)}
                                className="mt-3 min-h-11 rounded-lg bg-color_reverse px-4 text-sm font-semibold text-color_main hover:opacity-90 disabled:opacity-60"
                            >
                                {busy === p.groupId ? 'Đang tắt…' : 'Tắt hiện trên bản đồ'}
                            </button>
                        ) : null}
                    </li>
                ))}
            </ul>
        </>
    );
}
