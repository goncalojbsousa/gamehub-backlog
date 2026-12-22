/**
 * Wording of the station window's scenes (docs/nghiep-vu/78-cua-so-tram-theo-chang.md). Vietnamese and
 * English ship together; the other ten languages are in copy-locales/, loaded when chosen.
 *
 * Every `life` line is one checked fact; its source is in sources.ts. Places without ground to
 * stand on say where they are seen from: a real moon, or the ship.
 */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: 'Ngoài cửa sổ',
    life: 'Ngoài đời',
    source: 'Nguồn',
    more: 'Khi tàu của bạn tới chặng mới, cửa sổ có thêm một cảnh.',
    keep: 'Cảnh đã mở luôn ở đây để bạn xem lại.',
    drawn: 'Hình vẽ minh hoạ, dựa trên ảnh và số đo thật.',
    scenes: {
        earth: { from: 'Nhìn từ mặt đất, một buổi tối tháng 12 ở Việt Nam', life: 'Trong chòm sao Lạp Hộ (Orion), sao Betelgeuse màu cam đỏ nguội hơn sao Rigel màu trắng xanh.' },
        moon: { from: 'Nhìn từ mặt gần của Mặt Trăng', life: 'Từ mặt gần của Mặt Trăng, Trái Đất gần như đứng yên trên bầu trời đen, và cũng có lúc tròn lúc khuyết.' },
        mars: { from: 'Nhìn từ mặt đất Sao Hỏa, lúc hoàng hôn', life: 'Bụi mịn làm bầu trời quanh Mặt Trời lặn có màu xanh lam, còn phần trời xa hơn có màu vàng cam.' },
        venus: { from: 'Nhìn từ mặt đất Sao Kim', life: 'Năm 1982, tàu Venera 13 đáp xuống Sao Kim và chụp được những phiến đá phẳng trong ánh sáng màu cam.' },
        mercury: { from: 'Nhìn từ mặt đất Sao Thủy, ban ngày', life: 'Khi Sao Thủy ở gần Mặt Trời nhất, Mặt Trời trông rộng gấp hơn ba lần so với nhìn từ Trái Đất.' },
        jupiter: { from: 'Nhìn từ vệ tinh Europa', life: 'Europa luôn quay một mặt về phía Sao Mộc. Vỏ băng của nó đầy vết nứt và gờ dài.' },
        saturn: { from: 'Nhìn từ tàu', life: 'Vành đai Sao Thổ gồm vô số mảnh băng, phần lớn chỗ chỉ dày khoảng 10 mét.' },
        uranus: { from: 'Nhìn từ vệ tinh Miranda', life: 'Miranda có vách đá Verona Rupes cao nhiều kilômét, do tàu Voyager 2 chụp được năm 1986.' },
        neptune: { from: 'Nhìn từ vệ tinh Triton', life: 'Năm 1989, tàu Voyager 2 thấy trên Triton những cột khí và bụi phun lên cao khoảng 8 kilômét.' },
        sun: { from: 'Nhìn từ tàu, qua kính lọc', life: 'Nhìn từ vũ trụ, Mặt Trời màu trắng. Vết đen là những vùng nguội hơn xung quanh. Đừng bao giờ nhìn thẳng vào Mặt Trời.' },
    },
};

const en: typeof vi = {
    title: 'Outside the window',
    life: 'In real life',
    source: 'Source',
    more: 'When your ship reaches a new stage, the window gets one more view.',
    keep: 'Views you have opened stay here to look at again.',
    drawn: 'Drawn by hand, based on real pictures and measurements.',
    scenes: {
        earth: { from: 'Seen from the ground, on a December evening in Vietnam', life: 'In the constellation Orion, orange-red Betelgeuse is cooler than blue-white Rigel.' },
        moon: { from: 'Seen from the near side of the Moon', life: 'From the near side of the Moon, Earth stays in almost the same spot in the black sky, and it has phases too.' },
        mars: { from: 'Seen from the ground on Mars, at sunset', life: 'Fine dust makes the sky around the setting Sun look blue, while the rest of the sky is yellow to orange.' },
        venus: { from: 'Seen from the ground on Venus', life: 'In 1982 the Venera 13 lander touched down on Venus and photographed flat slabs of rock in orange light.' },
        mercury: { from: 'Seen from the ground on Mercury, by day', life: 'When Mercury is closest to the Sun, the Sun looks more than three times as wide as it does from Earth.' },
        jupiter: { from: 'Seen from the moon Europa', life: 'Europa always keeps the same side towards Jupiter. Its icy crust is full of long cracks and ridges.' },
        saturn: { from: 'Seen from the ship', life: 'Saturn\'s rings are countless pieces of ice, and in most places only about 10 metres thick.' },
        uranus: { from: 'Seen from the moon Miranda', life: 'Miranda has a cliff many kilometres high, Verona Rupes, photographed by Voyager 2 in 1986.' },
        neptune: { from: 'Seen from the moon Triton', life: 'In 1989 Voyager 2 saw plumes of gas and dust on Triton rising about 8 kilometres high.' },
        sun: { from: 'Seen from the ship, through a filter', life: 'Seen from space, the Sun is white. Sunspots are areas cooler than their surroundings. Never look straight at the Sun.' },
    },
};

export type WindowCopy = typeof vi;

const loaders: CopyLoaders<WindowCopy> = {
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

export function useWindowCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}

/** For tests and tools: the two languages that ship together. */
export const WINDOW_COPY_VI = vi;
export const WINDOW_COPY_EN = en;
