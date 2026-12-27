/**
 * Wording of the sticker preview (docs/nghiep-vu/142-xem-truoc-in-sticker.md).
 * Vietnamese and English ship with the page; the other ten languages are in
 * copy-locales/, loaded when chosen.
 *
 * Writing rules: this is a preview only. Say what the player does (pick a sticker,
 * drop it on an object), never that anything is bought, spent or rare.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Xem trước in sticker',
    lead: 'Chọn một hình trong kho vật phẩm của Chip, thả lên Laptop, Điện Thoại hay hộp để xem trước khi in.',
    inventory: 'Kho sticker của Chip',
    group: {
        garage: 'Garage',
        station: 'Trạm',
        family: 'Họ nhà Cún',
    },
    target: {
        laptop: 'Laptop',
        phone: 'Điện Thoại',
        box: 'Hộp',
    },
    pickSticker: 'Chọn sticker, rồi bấm vào đối tượng để in thử.',
    placed: 'Đã in thử {n} sticker',
    remove: 'Bỏ sticker này',
    clear: 'Bỏ hết',
    empty: 'Chưa in thử sticker nào. Chọn một hình ở trên và bấm lên đối tượng.',
    hint: 'Kéo để xoay nhìn, Ctrl + bánh lăn để thu phóng.',
    loading: 'Chip đang mở xem trước sticker…',
    studio: {
        tapObject: "Chạm vào {target} để dán. Bấm chuột thì cũng kéo thả được.",
        adjust: "Kéo sticker để dời. Chỉnh cỡ và xoay ở dưới.",
        center: "Dán vào giữa",
        size: "Cỡ {n} mm",
        turnLeft: "Xoay trái",
        turnRight: "Xoay phải",
    },
    print: {
        open: 'In A4 / Xem trước',
        close: 'Đóng',
        currentOnly: '{target} chỉ ({count})',
        allObjects: 'Tất cả đối tượng ({count})',
        allTargets: 'Tất cả đối tượng',
        cutGuides: 'Hiện đường cắt nét đứt & dấu cắt',
        empty: 'Chưa có sticker trên {target}.',
        emptyHint: 'Chọn sticker rồi bấm lên đối tượng để thêm vào trang A4.',
        preparing: 'Đang chuẩn bị hình in…',
        download: 'TẢI PDF A4',
        downloading: 'Đang tạo PDF…',
        hint: 'In PDF ở 100% Actual Size trên giấy A4 để giữ đúng kích thước thật.',
        error: 'Không thể tạo PDF. Vui lòng thử lại.',
    },
};

const en: typeof vi = {
    title: 'Sticker print preview',
    lead: 'Pick a picture from Chip\'s item inventory and drop it on the Laptop, the Phone or the box to see how it prints.',
    inventory: "Chip's sticker inventory",
    group: {
        garage: 'Garage',
        station: 'Station',
        family: 'The family',
    },
    target: {
        laptop: 'Laptop',
        phone: 'Phone',
        box: 'Box',
    },
    pickSticker: 'Pick a sticker, then tap an object to print it on.',
    placed: '{n} sticker(s) printed',
    remove: 'Remove this sticker',
    clear: 'Remove all',
    empty: 'No sticker printed yet. Pick a picture above and tap an object.',
    hint: 'Drag to look around, Ctrl + scroll to zoom.',
    loading: 'Chip is opening the sticker preview…',
    studio: {
        tapObject: "Tap the {target} to stick it on. With a mouse you can drag it too.",
        adjust: "Drag the sticker to move it. Resize and turn it below.",
        center: "Stick it in the middle",
        size: "{n} mm wide",
        turnLeft: "Turn left",
        turnRight: "Turn right",
    },
    print: {
        open: 'Print A4 / Preview',
        close: 'Close',
        currentOnly: '{target} only ({count})',
        allObjects: 'All Objects ({count})',
        allTargets: 'All Objects',
        cutGuides: 'Include dashed cut guides & trim marks',
        empty: 'No stickers placed on {target} yet.',
        emptyHint: 'Pick a sticker and tap an object to add it to the A4 sheet.',
        preparing: 'Preparing print images…',
        download: 'DOWNLOAD A4 PDF',
        downloading: 'Creating PDF…',
        hint: 'Print the PDF at 100% Actual Size on A4 paper for exact real-world dimensions.',
        error: 'Could not create the PDF. Please try again.',
    },
};

export type StickerCopy = typeof vi;

const loaders: CopyLoaders<StickerCopy> = {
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

export function useStickerCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship together. */
export const STICKER_COPY_VI = vi;
export const STICKER_COPY_EN = en;
