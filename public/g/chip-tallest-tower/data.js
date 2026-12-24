/**
 * Số liệu có thật dùng trong game Chip chinh phục tháp cao nhất Thế Giới. Nguồn từng số: docs/nghiep-vu/118b-nguon-thap-cao-nhat.md
 *
 * KHI CÓ THÁP CAO HƠN HOÀN THÀNH: chỉ sửa tệp này (record, next). Mọi câu chữ ở 12 ngôn ngữ lấy số từ đây qua {tên}.
 */
(function (root) {
    'use strict';
    var api = {
        /** Toà nhà cao nhất đã hoàn thành, tính tới năm asOf. */
        record: { name: 'Burj Khalifa', city: 'Dubai', height: 828, floors: 163, opened: 2010, asOf: 2026 },
        /** Toà nhà đang xây, dự kiến vượt kỷ lục. */
        next: { name: 'Jeddah Tower', plan: 1000, now: 500, seen: '12/2026', due: 2028 },
        pile: { low: 43, high: 50, wide: 1.5, raft: 3.7 },
        wind: { tests: 40, swayLow: 1, swayHigh: 1.5 },
        pump: { high: 601, year: 2007 },
        heat: { limit: 32, shade: 50 },
        spire: { high: 200, steel: 4000 },
    };
    /** Các số để điền vào câu chữ: '{height} m'. Năm và ngày là chữ, để không bị thêm dấu phân cách hàng nghìn. */
    api.words = {
        tower: api.record.name, city: api.record.city, height: api.record.height, floors: api.record.floors, opened: String(api.record.opened), asof: String(api.record.asOf),
        next: api.next.name, nextplan: api.next.plan, nextnow: api.next.now, nextseen: api.next.seen, nextdue: String(api.next.due),
        pilelow: api.pile.low, pilehigh: api.pile.high, pilewide: api.pile.wide, raft: api.pile.raft, tests: api.wind.tests, swaylow: api.wind.swayLow, swayhigh: api.wind.swayHigh,
        pumphigh: api.pump.high, pumpyear: String(api.pump.year), limit: api.heat.limit, shade: api.heat.shade, spirehigh: api.spire.high, spiresteel: api.spire.steel,
    };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.TowerData = api;
})(this);
