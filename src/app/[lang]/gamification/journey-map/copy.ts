/** Wording of the journey map on /gamification. vi and en ship with the page; the rest load when chosen. */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: "Bản đồ hành trình",
    lead: "Bấm vào một mốc để xem trước quà trong rương.",
    here: "Chip · bạn ở đây",
    got: "Đã mở",
    locked: "Chưa mở",
    none: "Cấp này không có rương.",
    mapLabel: "Bản đồ 9 cấp của Con đường Gieo Sáng",
    chip: "Đồ cho Chip",
    ship: "Tàu 9KShip của Chip",
    car: "Xe 9KCar của Chip",
    station: "Trạm 9KShip của Chip",
    chipSub: "Trang phục cho Chip",
    shipSub: "Thân tàu và nước sơn",
    carSub: "Xe và nước sơn",
    stationSub: "Chơi game để sửa trạm",
    tabMap: "Bản đồ",
    tabChest: "Rương",
    stamps: "Bộ tem",
    passed: "Đã qua",
    nextChest: "Rương tiếp theo",
};

const en: typeof vi = {
    title: "Journey map",
    lead: "Tap a milestone to preview what is in its chest.",
    here: "Chip · you are here",
    got: "Opened",
    locked: "Locked",
    none: "No chest at this level.",
    mapLabel: "Map of the nine levels of your journey",
    chip: "Chip’s gear",
    ship: "Chip’s 9KShip",
    car: "Chip’s 9KCar",
    station: "Chip’s 9KShip Station",
    chipSub: "Outfits for Chip",
    shipSub: "Hull and paint",
    carSub: "Car and paint",
    stationSub: "Play games to mend the station",
    tabMap: "Map",
    tabChest: "Chest",
    stamps: "Stamps",
    passed: "Passed",
    nextChest: "Next chest",
};

export type JourneyMapCopy = typeof vi;

const loaders: CopyLoaders<JourneyMapCopy> = {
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

export function useJourneyMapCopy() {
    const { locale } = useLanguage();
    return usePageCopy(locale, vi, en, loaders);
}
