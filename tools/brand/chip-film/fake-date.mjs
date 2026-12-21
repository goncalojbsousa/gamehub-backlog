// Dời đồng hồ của Node sang ngày quay (CAP_DATE), để dữ liệu nhóm giả (tools/screens/group-fixtures.ts)
// không mang đồ trang trí mùa của ngày thật. Dùng: node --import ./fake-date.mjs --import tsx ...
const target = Date.parse(process.env.CAP_DATE || '2027-03-16T09:00:00+07:00');
const RealDate = Date;
const offset = target - RealDate.now();
class FakeDate extends RealDate {
    constructor(...a) { super(...(a.length ? a : [RealDate.now() + offset])); }
    static now() { return RealDate.now() + offset; }
}
globalThis.Date = FakeDate;
