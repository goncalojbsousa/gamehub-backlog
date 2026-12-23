/** The investors block of /about: Vietnamese and English in the page, the other ten languages in copy-locales/, loaded when chosen (kept out of the catalogue every page carries). */
import { useLanguage } from '@/src/context/languageContext';
import { usePageCopy, type CopyLoaders } from '@/src/lib/i18n/use-page-copy';

const vi = {
    title: "Dành cho nhà đầu tư và đối tác",
    points: [
        ["Đang chạy thật", "{count} game chơi ngay, 12 ngôn ngữ, điểm chất lượng tính từ lượt chơi thật và cổng studio từ khâu gửi game đến khâu duyệt."],
        ["Lý do để quay lại", "Một tiến trình chung cho mọi game: cấp độ, kỹ năng, chuỗi ngày, nhóm bạn. Chơi game nào cũng được cộng."],
        ["Khó thay bằng cổng khác", "Cả nhà cùng một nhóm, cha mẹ có nhãn tuổi, tài khoản dưới 18 tuổi có giới hạn giờ chơi mỗi ngày."],
        ["Doanh thu", "Hiện chưa thu tiền người chơi. Studio có thể đưa kế hoạch từng phiên bản lên Launchpad. Đang chuẩn bị: chia doanh thu với studio và nhận tiền ủng hộ qua đơn vị có giấy phép."],
    ],
    note: "Chúng tôi không đăng số người dùng ước đoán; số liệu thật gửi theo yêu cầu qua email bên dưới. Trang này chỉ để giới thiệu, không phải lời chào bán chứng khoán.",
};

const en: typeof vi = {
    title: "For investors and partners",
    points: [
        ["Running today", "{count} instant-play games, 12 languages, a quality score built from real play, and a studio portal from submission to review."],
        ["A reason to come back", "One progress record for every game: levels, skills, streaks and friend groups. Whatever you play counts."],
        ["Hard to swap for another portal", "The family shares one group, and parents get age labels, and accounts under 18 have a daily play-time limit."],
        ["Revenue", "Players are not charged today. Studios can already publish version plans on the Launchpad. In preparation: revenue sharing with studios, and taking support through a licensed payment provider."],
    ],
    note: "We do not publish estimated user numbers; real figures are sent on request through the email below. This page is an introduction, not an offer of securities.",
};

export type AboutCopy = typeof vi;

const loaders: CopyLoaders<AboutCopy> = {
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

export function useAboutCopy() {
    return usePageCopy(useLanguage().locale, vi, en, loaders);
}
