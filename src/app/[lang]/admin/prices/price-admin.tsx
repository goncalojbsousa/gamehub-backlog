'use client';

/** The switches of /admin/prices. Each one works on the next page view, without a deploy. */

import { useCallback, useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { call } from '@/src/components/admin/admin-call';
import { CARD, PRIMARY, SECONDARY } from '@/src/components/connector/ui';
import type { PriceReport } from '@/src/lib/plus-items/rules';

const API = '/api/admin/prices';

export function PriceAdmin() {
    const [report, setReport] = useState<PriceReport | null>(null);
    const [note, setNote] = useState('Đang tải…');
    const [busy, setBusy] = useState(false);

    const send = useCallback(async (change?: { id: string; visible: boolean }) => {
        setBusy(true);
        const res = await call<PriceReport>(API, change && { method: 'PATCH', body: JSON.stringify(change) }).catch(() => null);
        if (res?.ok) setReport(res.data);
        setNote(res?.ok ? (change ? 'Đã lưu.' : '') : res?.data.error === 'Not ready' ? 'Chưa có bảng công tắc: migration item_price_display chưa được áp. Báo giá đang tắt.' : 'Chưa làm được. Hãy thử lại.');
        setBusy(false);
    }, []);
    useEffect(() => void send(), [send]);

    const toggleAll = (visible: boolean) => {
        if (visible && !window.confirm('Trang /plus mở với mọi người. Hiện báo giá? Người lớn đã đăng nhập và khai năm sinh sẽ thấy giá và nút Quan tâm (không thu tiền).')) return;
        void send({ id: 'all', visible });
    };

    return (
        <div className="mt-6 space-y-4">
            <p role="status" className={note ? `${CARD} text-sm text-color_text` : 'sr-only'}>{note}</p>
            {report && (
                <>
                    <section className={CARD}>
                        <h2 className="text-lg font-bold text-color_text">{report.master ? 'Báo giá đang hiện' : 'Báo giá đang tắt'}</h2>
                        <p className="mt-2 text-sm text-color_text_sec">
                            {report.master ? 'Trang /plus đang mở. Người dưới 18 tuổi, khách và người chưa khai năm sinh thấy tên món, không thấy giá.' : 'Trang /plus vẫn mở với mọi người, nhưng không hiện giá hay nút Quan tâm.'}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <button type="button" disabled={busy} onClick={() => toggleAll(!report.master)} className={report.master ? SECONDARY : PRIMARY}>
                                {report.master ? 'Tắt báo giá' : 'Hiện báo giá'}
                            </button>
                            {report.master && <Link href="/plus" className={SECONDARY}>Xem trang /plus</Link>}
                        </div>
                    </section>
                    <section className={CARD}>
                        <h2 className="text-lg font-bold text-color_text">Từng món</h2>
                        <p className="mt-2 text-sm text-color_text_sec">Món bị ẩn giá vẫn có tên trên trang. Lựa chọn ở đây được giữ khi tắt rồi hiện lại báo giá.</p>
                        <ul className="mt-3 lg:grid lg:grid-cols-2 lg:gap-x-8">
                            {report.items.map((item) => (
                                <li key={item.id} className="border-t border-border_detail">
                                    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-color_text">
                                        <input
                                            type="checkbox"
                                            checked={item.visible}
                                            disabled={busy}
                                            onChange={(e) => void send({ id: item.id, visible: e.target.checked })}
                                            className="h-5 w-5 flex-none accent-color_accent"
                                        />
                                        <span className="min-w-0 flex-1">{item.name}</span>
                                        <span className="whitespace-nowrap tabular-nums">{item.vnd.toLocaleString('vi-VN')}đ</span>
                                        <span className="w-16 flex-none text-end text-sm text-color_text_sec">{item.visible ? 'Hiện giá' : 'Ẩn giá'}</span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </section>
                </>
            )}
        </div>
    );
}
