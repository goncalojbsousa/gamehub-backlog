/**
 * Wording of "Tiệm bánh nhà Chip" (/chip/bakery, docs/nghiep-vu/145-tiem-banh-chip.md). Vietnamese and English
 * ship with the page; the other ten languages are in copy-locales/, loaded when chosen.
 * No price and no order anywhere: Game9K sells nothing to players here. Character, piece and item
 * names come from the family, station and garage wording.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: "Tiệm bánh nhà Chip",
    lead: "Chọn bánh hình người nhà Chip, xe trong gara hay món trong trạm, rồi chọn vị, cỡ và lời chúc.",
    note: "Game9K không bán bánh, không nhận đơn, không thu tiền. Chép phiếu mẫu bánh để cùng người lớn tự làm hoặc đưa cho tiệm bánh.",
    family: "Họ nhà Chip",
    garage: "Gara của Chip",
    station: "Trạm của Chip",
    cake: "Bánh {name}",
    cupcakes: "Cupcake phụ kiện",
    vehicles: "Tàu và xe",
    dress: "Chip thay đồ",
    stationHint: "Chạm vào một món trong phòng để chọn bánh hình đó.",
    choose: "Chọn bánh",
    flavor: "Vị bánh",
    vani: "Vani",
    socola: "Sô-cô-la",
    dau: "Dâu",
    matcha: "Trà xanh",
    size: "Cỡ bánh",
    small: "Nhỏ, 14 cm, 4–6 người",
    medium: "Vừa, 18 cm, 8–10 người",
    large: "Lớn, 24 cm, 14–18 người",
    message: "Lời chúc trên bánh",
    placeholder: "Chúc mừng sinh nhật!",
    add: "Thêm vào phiếu",
    close: "Đóng",
    box: "Phiếu mẫu bánh",
    empty: "Phiếu đang trống. Chọn một chiếc bánh nhé.",
    remove: "Bỏ",
    slip: "Nội dung phiếu",
    copy: "Sao chép phiếu",
    copied: "Đã sao chép",
    select: "Đã bôi đen, hãy bấm sao chép",
    print: "In bánh này",
    printNow: "In / Lưu PDF",
    guides: "Hiện đường cắt nét đứt",
    printHint: "In ở tỷ lệ 100% trên giấy A4 để giữ đúng kích thước. Đo vạch 50 mm để kiểm tra.",
    topper: "Hình đặt lên bánh: cắt theo đường đứt",
};

const en: typeof vi = {
    title: "Chip's Cake Shop",
    lead: "Pick a cake shaped like one of Chip's family, a vehicle from the garage or a piece from the station, then choose the flavour, size and message.",
    note: "Game9K does not sell cakes, take orders or collect money. Copy your cake card and bake it with a grown-up, or take it to a bakery.",
    family: "Chip's family",
    garage: "Chip's garage",
    station: "Chip's station",
    cake: "{name} cake",
    cupcakes: "Accessory cupcakes",
    vehicles: "Ships and cars",
    dress: "Chip dresses up",
    stationHint: "Tap a piece in the room to pick a cake in that shape.",
    choose: "Choose cake",
    flavor: "Flavour",
    vani: "Vanilla",
    socola: "Chocolate",
    dau: "Strawberry",
    matcha: "Matcha",
    size: "Size",
    small: "Small, 14 cm, serves 4–6",
    medium: "Medium, 18 cm, serves 8–10",
    large: "Large, 24 cm, serves 14–18",
    message: "Message on the cake",
    placeholder: "Happy birthday!",
    add: "Add to card",
    close: "Close",
    box: "Cake card",
    empty: "Your card is empty. Pick a cake.",
    remove: "Remove",
    slip: "Card text",
    copy: "Copy card",
    copied: "Copied",
    select: "Text selected, now press copy",
    print: "Print this cake",
    printNow: "Print / Save PDF",
    guides: "Show dashed cut lines",
    printHint: "Print at 100% scale on A4 paper to keep the true size. Measure the 50 mm line to check.",
    topper: "Cake topper: cut along the dashed line",
};

export type BakeryCopy = typeof vi;

const loaders: CopyLoaders<BakeryCopy> = {
    zh: () => import('./copy-locales/zh'),
    es: () => import('./copy-locales/es'),
    hi: () => import('./copy-locales/hi'),
    ar: () => import('./copy-locales/ar'),
    fr: () => import('./copy-locales/fr'),
    pt: () => import('./copy-locales/pt'),
    ru: () => import('./copy-locales/ru'),
    ja: () => import('./copy-locales/ja'),
    ko: () => import('./copy-locales/ko'),
    it: () => import('./copy-locales/it'),
};

export function useBakeryCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
