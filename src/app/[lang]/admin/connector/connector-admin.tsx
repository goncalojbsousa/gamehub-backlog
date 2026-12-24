'use client';

/** Switches and totals of the Claude connector (docs/nghiep-vu/138 mục 9). Each switch works on the next request, without a deploy. */

import { useCallback, useEffect, useState } from 'react';
import { CARD, PRIMARY, SECONDARY } from '@/src/components/connector/ui';
import type { AdminAction, ConnectorReport } from '@/src/lib/connector/rules';

const ASK: Partial<Record<AdminAction, string>> = {
    revoke_all: 'Ngắt mọi kết nối? Ai cũng phải nối lại từ đầu, và connector sẽ tạm dừng.',
    open: 'Mở cho mọi người chơi từ 18 tuổi? Chỉ mở khi luật sư đã đọc điều khoản và chính sách quyền riêng tư (tài liệu 138, mục 11).',
};

export function ConnectorAdmin() {
    const [report, setReport] = useState<ConnectorReport | null>(null);
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);

    const call = useCallback(async (action?: AdminAction) => {
        const res = await fetch('/api/admin/connector', action ? { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) } : { cache: 'no-store' }).catch(() => null);
        if (res?.ok) setReport((await res.json()) as ConnectorReport);
        setNote(res?.ok ? (action ? 'Đã xong.' : '') : res?.status === 503 ? 'Chưa có bảng của connector: migration mcp_connector chưa được áp.' : 'Chưa làm được. Hãy thử lại.');
    }, []);
    useEffect(() => void call(), [call]);

    const run = async (action: AdminAction) => {
        if (ASK[action] && !window.confirm(ASK[action])) return;
        setBusy(true);
        await call(action);
        setBusy(false);
    };
    const button = (action: AdminAction, text: string, main = false) => <button type="button" disabled={busy} onClick={() => run(action)} className={main ? PRIMARY : SECONDARY}>{text}</button>;

    return (
        <div className="mt-6 space-y-4">
            <p role="status" className={note ? `${CARD} text-sm text-color_text` : 'sr-only'}>{note}</p>
            {report && (
                <>
                    <section className={CARD}>
                        <h2 className="text-lg font-bold text-color_text">
                            {report.active ? 'Đang chạy' : 'Đang tạm dừng'} · {report.audience === 'ALL' ? 'Mở cho mọi người từ 18 tuổi' : 'Chỉ tài khoản admin (người khác thấy “Sắp mở”)'}
                        </h2>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {report.active ? button('pause', 'Nấc 1: tạm dừng') : button('resume', 'Bật lại', true)}
                            {button('revoke_all', 'Nấc 2: ngắt tất cả')}
                            {report.audience === 'ALL' ? button('close', 'Đóng lại, chỉ admin') : button('open', 'Mở cho người chơi')}
                        </div>
                        <p className="mt-4 text-sm text-color_text_sec">
                            Nấc 3, khi trang này hoặc database không vào được: ở Vercel → Firewall, thêm luật Deny cho đường dẫn bắt đầu bằng /api/mcp, /api/oauth và /oauth. Không nấc nào cần deploy.
                        </p>
                    </section>
                    <section className={CARD}>
                        <h2 className="text-lg font-bold text-color_text">Số gộp</h2>
                        <p className="mt-2 text-color_text">{report.live} kết nối đang sống · {report.reused} kết nối bị ngắt vì token cũ bị dùng lại (30 ngày)</p>
                        <table className="mt-3 w-full max-w-md text-start text-sm text-color_text">
                            <thead><tr><th className="py-1 text-start">Ngày</th><th className="py-1 text-end">Nối mới</th><th className="py-1 text-end">Lượt đọc</th></tr></thead>
                            <tbody>
                                {report.days.map((d) => <tr key={d.day} className="border-t border-border_detail"><td className="py-1">{d.day}</td><td className="py-1 text-end">{d.connected}</td><td className="py-1 text-end">{d.reads}</td></tr>)}
                            </tbody>
                        </table>
                        <p className="mt-3 text-sm text-color_text_sec">Lỗi 401 và 503 xem ở log của Vercel, lọc theo /api/mcp.</p>
                    </section>
                </>
            )}
        </div>
    );
}
