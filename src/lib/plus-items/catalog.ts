/**
 * The 14 items doc 161 proposes to sell in Game9K Plus (docs/nghiep-vu/161, a proposal).
 *
 * Apart from the Garage (src/lib/chip-items), which stays free and has no price. Cosmetic only.
 * Nothing is on sale: Game9K takes no money yet. Whether a price is shown is decided by the
 * switches at /admin/prices; read prices through server.ts, never import this list in client code.
 */
export interface PlusItem {
    id: string;
    vi: string;
    en: string;
    /** Planned price in đồng, an estimate not yet tested with players. */
    vnd: number;
}

export const PLUS_ITEMS: readonly PlusItem[] = [
    { id: 'cap-sport', vi: 'Mũ lưỡi trai thể thao', en: 'Sports cap', vnd: 15_000 },
    { id: 'glasses-reader', vi: 'Kính tròn đọc sách', en: 'Round reading glasses', vnd: 15_000 },
    { id: 'satchel-school', vi: 'Cặp sách tựu trường', en: 'School satchel', vnd: 25_000 },
    { id: 'hat-conical', vi: 'Nón lá', en: 'Conical leaf hat', vnd: 20_000 },
    { id: 'apron-garden', vi: 'Tạp dề làm vườn', en: 'Gardening apron', vnd: 20_000 },
    { id: 'ao-dai-tet', vi: 'Áo dài Tết', en: 'Tết áo dài', vnd: 30_000 },
    { id: 'pal-bee', vi: 'Ong mật chăm hoa', en: 'Honey bee', vnd: 60_000 },
    { id: 'pal-calf', vi: 'Nghé con', en: 'Buffalo calf', vnd: 80_000 },
    { id: 'home-bookshelf', vi: 'Kệ sách nhỏ', en: 'Small bookshelf', vnd: 30_000 },
    { id: 'garden-veg-bed', vi: 'Luống rau sau nhà', en: 'Vegetable bed', vnd: 30_000 },
    { id: 'home-family-table', vi: 'Mâm cơm cả nhà', en: 'Family meal table', vnd: 40_000 },
    { id: 'garden-star-lantern', vi: 'Đèn ông sao', en: 'Star lantern', vnd: 30_000 },
    { id: 'group-picnic', vi: 'Bộ dã ngoại cả nhóm', en: 'Group picnic set', vnd: 60_000 },
    { id: 'group-frame-peach', vi: 'Khung nhóm hoa đào', en: 'Peach blossom group frame', vnd: 50_000 },
];
