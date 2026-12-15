import type { LocaleCode } from './locales';

/**
 * UI string catalogue for the 12 supported locales.
 *
 * Scope: the interface itself - navigation, search and filters, game detail
 * pages, reviews and review moderation dialogs, the profile and
 * profile-settings screens, roadmap, about, the legal navigation, error/404
 * screens, the sign-in screen, the landing hero with its feature grid and
 * statistics, the homepage section headings, the catalog-unavailable banner,
 * the admin dashboard (user, review and report moderation, statistics,
 * security settings and audit logs), the auth success/error screens, the
 * in-navbar search dropdown, the screenshot viewer and the rating widgets,
 * and the accessibility labels (alt text, aria-labels, tooltips).
 *
 * IGDB taxonomy names (genres, themes, platforms, perspectives, game modes,
 * game types) are deliberately not here: they live in taxonomyLabels.ts as a
 * lookup keyed by the English IGDB name, so a translated label stays a display
 * detail and can never leak into a filter or an API query.
 *
 * The `err.*` group is the other side of that coin: those are the messages the
 * server hands back in a JSON `error` field and the UI shows verbatim. The API
 * returns a stable `code` next to its English sentence, and the client renders
 * the catalogue string for that code - so the English text stays for logs and
 * curl, while the visitor sees their own language.
 *
 * The `meta.*` group is read by the root layout's generateMetadata(), which runs
 * on the server and takes the language from the `language` cookie. That is why
 * the page <title> and description follow the switcher at all.
 *
 * Free game data (titles, prices, publisher names) comes from IGDB/CheapShark
 * and is intentionally not translated here. The same goes for the moderation
 * vocabulary that the database stores as enum values (report statuses, audit
 * action names): the raw value is mapped to a label from this catalogue at
 * render time, never rewritten in the database.
 *
 * The binding legal documents themselves (terms of service, privacy policy
 * bodies) are also left in their original language on purpose - machine
 * translating a contract is a liability, not a feature.
 *
 * The `play.*` group belongs to the second game source: the PlayCombo arcade
 * (src/data/playcombo.ts). Only the chrome around those games is translated -
 * the games' own titles and descriptions ship in English from the source, and
 * the category *ids* stay untranslated because they are lookup keys; the visible
 * category names are `play.category.<id>`.
 *
 * Arcade games are tracked and reviewed exactly like IGDB games, so the review,
 * status and moderation strings above are reused verbatim on both - there is no
 * second vocabulary for "the same action on a browser game". Only the strings
 * that name the *source* are separate (`play.sourceArcade` / `play.sourceIgdb`).
 *
 * Strings may carry `{placeholder}` tokens; `t(key, params)` in
 * languageContext replaces them at render time.
 *
 * Keys are typed from the Vietnamese entry so every locale is forced to define
 * the full set - a missing key becomes a compile error, not a silent fallback.
 */
export type TranslationKey = keyof typeof vi;

type Catalogue = Record<TranslationKey, string>;

// Keyed from the Vietnamese entry first so the Catalogue type below can
// constrain every other locale: a missing or extra key is a compile error,
// which is what keeps 12 languages honest without a runtime diff.
const vi = {
    "nav.home":
        "Trang chủ",
    "nav.search":
        "Tìm kiếm",
    "nav.openSearch":
        "Mở tìm kiếm",
    "nav.closeSearch":
        "Đóng tìm kiếm",
    "nav.menu":
        "Menu",
    "nav.searchPlaceholder":
        "Tìm game...",
    "nav.signIn":
        "Đăng nhập",
    "nav.language":
        "Ngôn ngữ",
    "nav.languageChange":
        "Đổi ngôn ngữ",
    "theme.enableLight":
        "Bật chế độ sáng",
    "theme.enableDark":
        "Bật chế độ tối",
    "footer.navigation":
        "Điều hướng",
    "footer.legal":
        "Pháp lý",
    "footer.about":
        "Giới thiệu",
    "footer.terms":
        "Điều khoản dịch vụ",
    "footer.privacy":
        "Chính sách bảo mật",
    "footer.aboutGame9K":
        "Về Game9K",
    "footer.roadmap":
        "Lộ trình",
    "footer.rights":
        "Bảo lưu mọi quyền.",
    "footer.poweredBy":
        "Dữ liệu game được cung cấp bởi",
    "home.title":
        "Game9K",
    "home.trending":
        "Xu hướng hiện nay",
    "home.bestOf2024":
        "Hay nhất 2026",
    "home.recentlyReleased":
        "Mới phát hành",
    "home.comingSoon":
        "Sắp ra mắt",
    "home.unavailableTitle":
        "Danh mục game tạm thời không khả dụng",
    "home.unavailableText":
        "Không thể kết nối tới nhà cung cấp dữ liệu game. Phần còn lại của trang vẫn hoạt động bình thường — vui lòng thử lại sau vài phút.",
    "games.none":
        "Không tìm thấy game nào",
    "intro.subtitle":
        "**Danh sách game \"đáng chơi\"** mà bạn đã sở hữu hoặc dự định sẽ chơi nhưng chưa có thời gian bắt đầu hoặc chưa hoàn thành. Giúp bạn **quản lý thư viện** cá nhân, sắp xếp thứ tự ưu tiên game nào chơi trước, game nào chơi sau để không bị \"ngợp\" hoặc bỏ sót. Thường dùng **trước hoặc trong khi** chơi (theo dõi tiến độ: Chưa chơi, Đang chơi, Đã hoàn thành, Tạm dừng).",
    "intro.joinGamers":
        "Tham gia cộng đồng game thủ",
    "intro.openBacklog":
        "Mở to-do list của tôi",
    "intro.f1Title":
        "To-do list game đáng chơi",
    "intro.f1Text":
        "Sắp xếp bộ sưu tập game ngày càng lớn của bạn một cách dễ dàng",
    "intro.f2Title":
        "Theo dõi tiến độ",
    "intro.f2Text":
        "Theo dõi hành trình chơi game và tình trạng hoàn thành của bạn",
    "intro.f3Title":
        "Khám phá game",
    "intro.f3Text":
        "Tìm tựa game yêu thích tiếp theo từ cơ sở dữ liệu phong phú của chúng tôi",
    "intro.f4Title":
        "XP & Gia đình",
    "intro.f4Text":
        "Kiếm XP, lên cấp độ và chơi cùng bạn bè trong gia đình chung",
    "intro.f5Title":
        "Kết nối với người chơi",
    "intro.f5Text":
        "Chia sẻ trải nghiệm chơi game của bạn với cộng đồng",
    "intro.f6Title":
        "Đánh giá game",
    "intro.f6Text":
        "Đọc và viết đánh giá để giúp người chơi khác quyết định",
    "intro.gamesInDatabase":
        "Game arcade",
    "intro.priceMonitoring":
        "Chơi mọi lúc mọi nơi",
    "intro.free":
        "Miễn phí",
    "intro.forever":
        "Mãi mãi",
    "signIn.title":
        "Chào mừng đến Game9K",
    "signIn.join":
        "Tham gia cộng đồng game thủ của chúng tôi",
    "signIn.google":
        "Đăng nhập bằng Google",
    "signIn.discord":
        "Đăng nhập bằng Discord",
    "signIn.backHome":
        "Về trang chủ",
    "signIn.discordUnavailable":
        "Discord hiện chưa được cấu hình trên Game9K. Vui lòng đăng nhập bằng Google.",
    "signIn.failed":
        "Đăng nhập thất bại. Vui lòng thử lại.",
    "signIn.moreSoon":
        "Các phương thức đăng nhập khác sẽ sớm ra mắt!",
    "signIn.featureProgress":
        "Theo dõi tiến độ chơi game",
    "signIn.featureDiscover":
        "Khám phá game mới",
    "signIn.featureShare":
        "Chia sẻ hành trình chơi game",
    "status.played":
        "Đã hoàn thành",
    "status.playing":
        "Đang chơi",
    "status.dropped":
        "Tạm dừng",
    "status.planToPlay":
        "Chưa chơi",
    "status.set":
        "Đặt thành",
    "status.remove":
        "Nhấn để bỏ trạng thái",
    "search.title":
        "Tìm kiếm game",
    "search.placeholder":
        "Tìm game, thể loại hoặc chủ đề...",
    "search.button":
        "Tìm",
    "search.resultsFor":
        "{count} kết quả cho “{term}”",
    "search.searchingFor":
        "Vẫn đang tìm kết quả cho “{term}”",
    "search.filtersActive":
        "{count} bộ lọc đang bật",
    "search.filters":
        "Bộ lọc",
    "search.openFilters":
        "Mở bộ lọc",
    "search.applyFilters":
        "Áp dụng bộ lọc",
    "search.noResultsLine":
        "Đã tìm xong — chưa có game nào khớp “{term}”",
    "search.noGamesTitle":
        "Chưa thấy kết quả",
    "search.noGamesText":
        "Không có game nào khớp “{term}”. Hãy thử từ khoá khác hoặc bỏ bớt bộ lọc.",
    "search.clear":
        "Xoá tìm kiếm",
    "search.startTitle":
        "Bắt đầu tìm kiếm",
    "search.startText":
        "Nhập tên game, thể loại hoặc chủ đề để khám phá những tựa game tuyệt vời.",
    "filters.genres":
        "Thể loại",
    "filters.themes":
        "Chủ đề",
    "filters.platforms":
        "Nền tảng",
    "filters.perspectives":
        "Góc nhìn",
    "filters.gameModes":
        "Chế độ chơi",
    "profile.memberSince":
        "Thành viên từ {date}",
    "profile.allStatuses":
        "Tất cả",
    "profile.games":
        "Game",
    "profile.reviews":
        "Đánh giá",
    "profile.searchPlaceholder":
        "Tìm game...",
    "profile.noGamesYetTitle":
        "Chưa có game nào",
    "profile.noGamesYetText":
        "Người dùng này chưa thêm game nào vào bộ sưu tập.",
    "profile.noGamesFoundTitle":
        "Không tìm thấy game",
    "profile.noGamesFoundSearch":
        "Không tìm thấy game nào cho “{term}” trong {category}.",
    "profile.noGamesInCategory":
        "Chưa có game nào trong {category}.",
    "profile.loadingGames":
        "Đang tải game...",
    "profile.previous":
        "Trước",
    "profile.next":
        "Tiếp",
    "profile.pageOf":
        "Trang {page} / {total}",
    "profile.suspended":
        "Tài khoản bị tạm khoá",
    "profile.suspendedText":
        "Người dùng này đã bị cấm và không thể truy cập trang.",
    "profile.unknown":
        "Không rõ",
    "settings.title":
        "Cài đặt hồ sơ",
    "settings.displayName":
        "Tên hiển thị",
    "settings.displayNamePlaceholder":
        "Nhập tên hiển thị của bạn",
    "settings.displayNameHelp":
        "Đây là tên mà người dùng khác sẽ thấy",
    "settings.username":
        "Tên người dùng",
    "settings.usernamePlaceholder":
        "Nhập tên người dùng của bạn",
    "settings.usernameAvailable":
        "Tên người dùng có thể sử dụng",
    "settings.usernameTaken":
        "Tên người dùng đã được sử dụng",
    "settings.usernameHelp":
        "Phải từ 3-255 ký tự. Chỉ cho phép chữ, số, dấu gạch dưới (_) và gạch nối (-). Không có khoảng trắng.",
    "settings.bio":
        "Giới thiệu",
    "settings.bioPlaceholder":
        "Giới thiệu đôi điều về bạn...",
    "settings.bioCounter":
        "{count}/500 ký tự",
    "settings.publicProfile":
        "Đặt hồ sơ của tôi ở chế độ công khai",
    "settings.publicProfileHelp":
        "Khi bật, người dùng khác có thể xem hồ sơ và bộ sưu tập game của bạn",
    "settings.publicReviews":
        "Đặt tất cả review của tôi ở chế độ công khai",
    "settings.publicReviewsHelp":
        "Khi bật, người khác có thể đọc các review bạn viết ở trang game. Tắt đi thì chỉ bạn và quản trị viên xem được — độc lập với thiết lập hồ sơ ở trên.",
    "settings.save":
        "Lưu thay đổi",
    "settings.saving":
        "Đang lưu...",
    "settings.loading":
        "Đang tải...",
    "settings.updated":
        "Cập nhật hồ sơ thành công!",
    "settings.updateFailed":
        "Cập nhật hồ sơ thất bại",
    "settings.updateError":
        "Đã xảy ra lỗi khi cập nhật hồ sơ của bạn",
    "settings.invalidUsername":
        "Tên người dùng không hợp lệ",
    "settings.invalidResponse":
        "Lỗi máy chủ: định dạng phản hồi không hợp lệ",
    "error.title":
        "Đã xảy ra lỗi!",
    "error.text":
        "Chúng tôi gặp một lỗi không mong muốn: {name}",
    "error.retry":
        "Thử lại",
    "error.or":
        "hoặc",
    "error.home":
        "Về trang chủ",
    "notFound.title":
        "404 - Không tìm thấy trang",
    "notFound.text":
        "Xin lỗi, chúng tôi không tìm thấy trang bạn đang tìm.",
    "roadmap.title":
        "Lộ trình Game9K",
    "roadmap.subtitle":
        "Theo dõi quá trình phát triển của Game9K qua từng bản cập nhật theo thời gian. Từ phiên bản đầu tiên đến những tính năng sắp ra mắt.",
    "roadmap.statusCompleted":
        "Hoàn thành",
    "roadmap.statusInProgress":
        "Đang thực hiện",
    "roadmap.statusPlanned":
        "Dự kiến",
    "roadmap.categoryMajor":
        "Lớn",
    "roadmap.categoryMinor":
        "Nhỏ",
    "roadmap.categoryPatch":
        "Vá lỗi",
    "roadmap.newFeatures":
        "Tính năng mới",
    "roadmap.improvements":
        "Cải tiến",
    "roadmap.fixes":
        "Sửa lỗi",
    "roadmap.contribute":
        "Muốn đóng góp cho Game9K?",
    "roadmap.item.3.0.0.title":
        "Tính năng tương lai",
    "roadmap.item.3.0.0.description":
        "Các tính năng dự kiến cho phiên bản lớn tiếp theo.",
    "roadmap.item.3.0.0.features.1":
        "Tính năng xã hội và hệ thống bạn bè",
    "roadmap.item.3.0.0.features.2":
        "Xuất to-do list game đáng chơi ra tệp",
    "roadmap.item.3.0.0.features.3":
        "Hệ thống thành tựu tuỳ chỉnh",
    "roadmap.item.3.0.0.features.4":
        "Tích hợp thêm nhiều nền tảng game",
    "roadmap.item.3.0.0.features.5":
        "Phân tích và thống kê game nâng cao",
    "roadmap.item.3.0.0.features.6":
        "Hệ thống thẻ tuỳ chỉnh",
    "roadmap.item.3.0.0.features.7":
        "Gợi ý game dựa trên sở thích",
    "roadmap.item.3.0.0.features.8":
        "Hệ thống XP/HP và chuỗi ngày chơi (gamification)",
    "roadmap.item.3.0.0.features.9":
        "Góc gia đình: phụ huynh đồng hành cùng tiến độ của người chơi",
    "roadmap.item.3.0.0.improvements.1":
        "Bảng điều khiển cá nhân hoá sâu hơn",
    "roadmap.item.3.0.0.improvements.2":
        "Trải nghiệm trên điện thoại tốt hơn",
    "roadmap.item.3.0.0.improvements.3":
        "Bộ lọc và tìm kiếm nâng cao",
    "roadmap.item.2.0.0.title":
        "Đại tu toàn bộ nền tảng",
    "roadmap.item.2.0.0.description":
        "Thiết kế lại toàn diện và mở rộng tính năng, kèm hệ thống quản lý người dùng và đánh giá hoàn chỉnh.",
    "roadmap.item.2.0.0.features.1":
        "Thiết kế lại toàn bộ với giao diện hiện đại",
    "roadmap.item.2.0.0.features.2":
        "Hệ thống đánh giá nâng cao với nội dung và điểm 1-5 sao",
    "roadmap.item.2.0.0.features.3":
        "Bảng quản trị đầy đủ",
    "roadmap.item.2.0.0.features.4":
        "Hệ thống báo cáo người dùng và đánh giá",
    "roadmap.item.2.0.0.features.5":
        "Thêm phương thức đăng nhập Discord và Steam",
    "roadmap.item.2.0.0.features.6":
        "Trang cá nhân có tiểu sử và cài đặt riêng tư",
    "roadmap.item.2.0.0.features.7":
        "Lựa chọn trang cá nhân công khai hoặc riêng tư",
    "roadmap.item.2.0.0.features.8":
        "Lịch sử đánh giá hiển thị trên trang cá nhân",
    "roadmap.item.2.0.0.features.9":
        "Hệ thống phiếu xử lý báo cáo cho quản trị viên",
    "roadmap.item.2.0.0.features.10":
        "Hệ thống cấm và tạm ngưng người dùng",
    "roadmap.item.2.0.0.features.11":
        "Cập nhật Điều khoản dịch vụ và Chính sách bảo mật",
    "roadmap.item.2.0.0.features.12":
        "Trang lộ trình mới để theo dõi quá trình phát triển",
    "roadmap.item.2.0.0.improvements.1":
        "Hệ thống to-do list gọn hơn, chỉ còn 4 trạng thái",
    "roadmap.item.2.0.0.improvements.2":
        "Rút gọn thao tác chọn trạng thái game",
    "roadmap.item.2.0.0.improvements.3":
        "Chọn trạng thái ngay trên thẻ game, không cần mở trang game",
    "roadmap.item.2.0.0.improvements.4":
        "Trang cá nhân được làm lại với nhiều tuỳ chọn chỉnh sửa",
    "roadmap.item.2.0.0.improvements.5":
        "Trang chủ tốt hơn cho người dùng mới",
    "roadmap.item.2.0.0.improvements.6":
        "Điều hướng và trải nghiệm người dùng tốt hơn",
    "roadmap.item.2.0.0.improvements.7":
        "Hiển thị tốt hơn trên thiết bị di động",
    "roadmap.item.2.0.0.improvements.8":
        "Tối ưu hiệu năng và thời gian tải",
    "roadmap.item.2.0.0.fixes.1":
        "Khắc phục nhiều điểm chưa nhất quán trong giao diện",
    "roadmap.item.2.0.0.fixes.2":
        "Sửa các trường hợp biên khi đăng nhập",
    "roadmap.item.2.0.0.fixes.3":
        "Xử lý lỗi và phản hồi người dùng tốt hơn",
    "roadmap.item.2.0.0.fixes.4":
        "Tối ưu cơ sở dữ liệu",
    "roadmap.item.1.0.0.title":
        "Ra mắt tính năng so sánh giá thời gian thực",
    "roadmap.item.1.0.0.description":
        "Bản phát hành chính thức với tính năng so sánh giá thời gian thực và nhiều cải thiện đáng kể về trải nghiệm.",
    "roadmap.item.1.0.0.features.1":
        "Hệ thống so sánh giá thời gian thực",
    "roadmap.item.1.0.0.features.2":
        "Thông báo thành công và lỗi",
    "roadmap.item.1.0.0.features.3":
        "Ảnh đại diện mặc định cho người dùng",
    "roadmap.item.1.0.0.features.4":
        "Tải dữ liệu người dùng từ phía máy chủ",
    "roadmap.item.1.0.0.improvements.1":
        "Giao diện cập nhật trạng thái game dễ dùng hơn",
    "roadmap.item.1.0.0.improvements.2":
        "Cải thiện trang cá nhân và menu người dùng",
    "roadmap.item.1.0.0.improvements.3":
        "Tối ưu hiệu năng khi tải dữ liệu từ máy chủ",
    "roadmap.item.1.0.0.fixes.1":
        "Dọn dẹp các tệp không cần thiết",
    "roadmap.item.1.0.0.fixes.2":
        "Sửa lỗi giao diện và hiển thị trên di động",
    "roadmap.item.beta-6.title":
        "Pháp lý và chính sách",
    "roadmap.item.beta-6.description":
        "Bổ sung các trang pháp lý và chính sách bảo mật.",
    "roadmap.item.beta-6.features.1":
        "Điều khoản dịch vụ",
    "roadmap.item.beta-6.features.2":
        "Chính sách bảo mật",
    "roadmap.item.beta-6.features.3":
        "Thông tin nhà phát triển ở chân trang",
    "roadmap.item.beta-6.improvements.1":
        "Cấu trúc điều hướng pháp lý rõ ràng hơn",
    "roadmap.item.beta-6.improvements.2":
        "Hoàn thiện thông tin ở chân trang",
    "roadmap.item.beta-5.title":
        "Hệ thống quản lý game",
    "roadmap.item.beta-5.description":
        "Hoàn thiện hệ thống quản lý trạng thái game.",
    "roadmap.item.beta-5.features.1":
        "API lấy trạng thái game theo người dùng",
    "roadmap.item.beta-5.features.2":
        "Tích hợp dữ liệu IGDB cho danh sách game",
    "roadmap.item.beta-5.features.3":
        "Thành phần thẻ game dùng lại được",
    "roadmap.item.beta-5.features.4":
        "Hệ thống phân trang cho danh sách game",
    "roadmap.item.beta-5.improvements.1":
        "Tối ưu giới hạn tần suất (60 yêu cầu/phút)",
    "roadmap.item.beta-5.improvements.2":
        "Tổ chức thành phần gọn gàng hơn",
    "roadmap.item.beta-5.fixes.1":
        "Sửa lỗi triển khai và cấu hình hình ảnh",
    "roadmap.item.beta-5.fixes.2":
        "Tối ưu truy vấn cơ sở dữ liệu",
    "roadmap.item.beta-4.title":
        "Hệ thống trang cá nhân",
    "roadmap.item.beta-4.description":
        "Hoàn thiện hệ thống trang cá nhân người dùng.",
    "roadmap.item.beta-4.features.1":
        "Trang cá nhân người dùng",
    "roadmap.item.beta-4.features.2":
        "Hệ thống tên người dùng duy nhất",
    "roadmap.item.beta-4.features.3":
        "Trang chủ cá nhân hoá",
    "roadmap.item.beta-4.features.4":
        "Trang cài đặt người dùng",
    "roadmap.item.beta-4.improvements.1":
        "Giao diện đăng nhập dễ dùng hơn",
    "roadmap.item.beta-4.improvements.2":
        "Trải nghiệm điều hướng tốt hơn",
    "roadmap.item.beta-4.fixes.1":
        "Sửa lỗi build trang cài đặt",
    "roadmap.item.beta-4.fixes.2":
        "Kiểm tra đăng nhập ở mọi tuyến đường",
    "roadmap.item.beta-3.title":
        "Chuyển sang Prisma",
    "roadmap.item.beta-3.description":
        "Chuyển toàn bộ hệ thống cơ sở dữ liệu sang Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Tích hợp đầy đủ Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Lược đồ cơ sở dữ liệu tối ưu",
    "roadmap.item.beta-3.features.3":
        "Bộ chuyển đổi NextAuth.js với Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Quản lý kết nối cơ sở dữ liệu tốt hơn",
    "roadmap.item.beta-3.improvements.2":
        "Tối ưu truy vấn để tăng hiệu năng",
    "roadmap.item.beta-3.fixes.1":
        "Sửa lỗi triển khai Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Kiểm tra đăng nhập trong các API",
    "roadmap.item.beta-2.title":
        "Cải thiện hiệu năng và giao diện",
    "roadmap.item.beta-2.description":
        "Tối ưu hiệu năng và cải thiện giao diện người dùng.",
    "roadmap.item.beta-2.improvements.1":
        "Thay thẻ img bằng Next.js Image để tải nhanh hơn",
    "roadmap.item.beta-2.improvements.2":
        "Cải thiện thành phần hiển thị khi không có kết quả",
    "roadmap.item.beta-2.improvements.3":
        "Tối ưu kết nối cơ sở dữ liệu",
    "roadmap.item.beta-2.fixes.1":
        "Sửa lỗi triển khai và cấu hình proxy IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Tự động điền sẵn trạng thái trong hộp thoại",
    "roadmap.item.beta-1.title":
        "Bản beta đầu tiên",
    "roadmap.item.beta-1.description":
        "Phiên bản beta đầu tiên của Game9K với đăng nhập và điều hướng cơ bản.",
    "roadmap.item.beta-1.features.1":
        "Đăng nhập Google OAuth cơ bản",
    "roadmap.item.beta-1.features.2":
        "Thanh điều hướng responsive",
    "roadmap.item.beta-1.features.3":
        "Tìm kiếm game tích hợp IGDB API",
    "roadmap.item.beta-1.features.4":
        "Trang chi tiết game",
    "roadmap.item.beta-1.features.5":
        "Cập nhật trạng thái game",
    "about.title":
        "Về Game9K",
    "about.subtitle":
        "Cổng game chơi ngay cho mọi người: mở là chơi, thấy mình tiến bộ, rủ bạn cùng chơi.",
    "about.missionTitle":
        "Sứ mệnh của chúng tôi",
    "about.missionP1":
        "Game9K chọn lọc những game web hay nhất để bạn chơi ngay trên điện thoại hay máy tính, không cài đặt và không cần tài khoản.",
    "about.missionP2":
        "Mỗi lượt chơi đều được tính: kỷ lục, chuỗi ngày và kỹ năng của bạn lớn dần qua mọi game, và một đường link là đủ để rủ bạn bè vào cùng.",
    "about.communityTitle":
        "Do cộng đồng xây dựng",
    "about.communityP1":
        "Nhưng Game9K không chỉ là công cụ cá nhân; đây là nền tảng do người chơi xây dựng, vì người chơi.",
    "about.communityP2":
        "Dù bạn muốn khám phá tựa game mới, phân loại bộ sưu tập hiện có hay chia sẻ danh sách game với bạn bè, Game9K đều đáp ứng được. Mục tiêu của chúng tôi là gắn kết game thủ, tạo nên không gian để bạn chia sẻ trải nghiệm và tìm ra trải nghiệm mới.",
    "about.offerTitle":
        "Chúng tôi mang lại gì",
    "about.offer1Title":
        "Quản lý game",
    "about.offer1Text":
        "Sắp xếp bộ sưu tập game với trạng thái tuỳ chỉnh, theo dõi tiến độ và phân loại cá nhân hoá.",
    "about.offer2Title":
        "Khám phá",
    "about.offer2Text":
        "Khám phá hàng nghìn game với bộ lọc tìm kiếm nâng cao, tựa game xu hướng và gợi ý cá nhân hoá.",
    "about.offer3Title":
        "Cộng đồng",
    "about.offer3Text":
        "Kết nối với game thủ khác, chia sẻ hành trình chơi game và khám phá tựa game mới qua các tính năng cộng đồng.",
    "about.offer4Title":
        "Đa nền tảng",
    "about.offer4Text":
        "Truy cập thư viện game từ bất cứ đâu nhờ thiết kế responsive hoạt động trên mọi thiết bị.",
    "about.futureTitle":
        "Hướng tới tương lai",
    "about.futureP1":
        "Giai đoạn tiếp theo, Game9K mở cổng cho studio game Việt Nam: nộp game, xem số liệu thật và nhận phần lớn doanh thu.",
    "about.futureP2":
        "Bạn có thể xem toàn bộ kế hoạch trên trang Lộ trình. Chúc bạn chơi vui!",
    "about.contactTitle":
        "Liên hệ",
    "about.contactText":
        "Bạn có góp ý, phản hồi hay chỉ muốn chào một câu? Chúng tôi rất mong nhận được tin từ bạn!",
    "about.contactButton":
        "Liên hệ với chúng tôi",
    "nav.profile":
        "Hồ sơ",
    "nav.settings":
        "Cài đặt",
    "nav.adminPanel":
        "Bảng quản trị",
    "nav.logout":
        "Đăng xuất",
    "settings.steamAccount":
        "Tài khoản Steam",
    "settings.steamLinked":
        "Liên kết Steam thành công.",
    "settings.steamNotLinkedText":
        "Liên kết tài khoản Steam để đăng nhập bằng Steam và dùng các tính năng dựa trên Steam.",
    "settings.steamLink":
        "Liên kết Steam",
    "settings.steamUnlink":
        "Bỏ liên kết Steam",
    "settings.steamUnlinked":
        "Đã bỏ liên kết Steam.",
    "settings.steamLinkFailed":
        "Không thể liên kết tài khoản Steam.",
    "settings.steamLinkError":
        "Lỗi không mong muốn khi liên kết Steam.",
    "settings.steamUnlinkFailed":
        "Không thể bỏ liên kết Steam.",
    "settings.steamUnlinkError":
        "Lỗi không mong muốn khi bỏ liên kết Steam.",
    "settings.steamAlreadyLinked":
        "Tài khoản Steam này đã được liên kết với tài khoản khác.",
    "gameinfo.ratings":
        "Điểm đánh giá",
    "gameinfo.igdbCommunity":
        "Cộng đồng IGDB",
    "gameinfo.igdbCritics":
        "Chuyên gia IGDB",
    "gameinfo.igdbRating":
        "Điểm IGDB",
    "gameinfo.userReviews":
        "Đánh giá của người chơi",
    "gameinfo.gameDetails":
        "Thông tin game",
    "gameinfo.genres":
        "Thể loại",
    "gameinfo.themes":
        "Chủ đề",
    "gameinfo.perspective":
        "Góc nhìn",
    "gameinfo.gameModes":
        "Chế độ chơi",
    "gameinfo.releaseDate":
        "Ngày phát hành",
    "gameinfo.platforms":
        "Nền tảng",
    "gameinfo.languageSupport":
        "Ngôn ngữ hỗ trợ",
    "gameinfo.filterLanguages":
        "Lọc ngôn ngữ...",
    "gameinfo.noLanguages":
        "Không tìm thấy ngôn ngữ nào.",
    "gameinfo.involvedCompanies":
        "Các công ty tham gia",
    "gameinfo.developer":
        "Phát triển",
    "gameinfo.porting":
        "Chuyển hệ",
    "gameinfo.publisher":
        "Phát hành",
    "gameinfo.supporting":
        "Hỗ trợ",
    "gameinfo.shareThisGame":
        "Chia sẻ game này",
    "gamepage.summary":
        "Tóm tắt",
    "gamepage.story":
        "Cốt truyện",
    "gamepage.bestDeals":
        "Ưu đãi tốt nhất",
    "gamepage.viewAllDeals":
        "Xem tất cả {count} ưu đãi",
    "gamepage.expandedGames":
        "Game mở rộng",
    "gamepage.expansions":
        "Bản mở rộng",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "Gói bundle",
    "gamepage.remakes":
        "Bản làm lại",
    "gamepage.remasters":
        "Bản remaster",
    "gamepage.parentGame":
        "Game gốc",
    "gamepage.standaloneExpansions":
        "Bản mở rộng độc lập",
    "gamepage.forks":
        "Bản phái sinh",
    "gamepage.similarGames":
        "Game tương tự",
    "reviews.title":
        "Đánh giá",
    "reviews.count":
        "{count} đánh giá cho game này",
    "reviews.write":
        "Viết đánh giá",
    "reviews.loginToWrite":
        "Đăng nhập để viết đánh giá",
    "reviews.emptyTitle":
        "Hãy là người đầu tiên đánh giá!",
    "reviews.emptyText":
        "Chia sẻ cảm nhận của bạn và giúp người chơi khác khám phá game này.",
    "reviews.loadingTitle":
        "Đang tải đánh giá",
    "reviews.loadingText":
        "Đang lấy các đánh giá mới nhất...",
    "reviews.errorTitle":
        "Không tải được đánh giá",
    "reviews.tryAgain":
        "Thử lại",
    "reviews.noneTitle":
        "Chưa có đánh giá nào",
    "reviews.noneText":
        "{username} chưa viết đánh giá nào.",
    "reviews.updating":
        "Đang cập nhật...",
    "reviews.sortDate":
        "Ngày",
    "reviews.sortRating":
        "Điểm",
    "reviews.pageOf":
        "Trang {page} / {total}",
    "reviews.previous":
        "Trước",
    "reviews.next":
        "Tiếp",
    "reviews.edited":
        "đã chỉnh sửa",
    "reviews.noText":
        "Không có nội dung đánh giá",
    "review.edit":
        "Sửa",
    "review.delete":
        "Xoá",
    "review.deleteAsAdmin":
        "Xoá với quyền quản trị",
    "review.report":
        "Báo cáo",
    "review.ban":
        "Cấm",
    "review.deleteTitle":
        "Xoá đánh giá",
    "review.cannotUndo":
        "Hành động này không thể hoàn tác",
    "review.deleteConfirm":
        "Bạn có chắc muốn xoá đánh giá này? Hành động này là vĩnh viễn và không thể hoàn tác.",
    "review.deleteConfirmAdmin":
        "Bạn có chắc muốn xoá đánh giá này với quyền quản trị? Hành động này là vĩnh viễn và không thể hoàn tác.",
    "review.showLess":
        "Thu gọn",
    "review.showMore":
        "Xem thêm",
    "review.reportTitle":
        "Báo cáo đánh giá",
    "review.reportSubtitle":
        "Cho chúng tôi biết vì sao đánh giá này không phù hợp hoặc mang tính xúc phạm.",
    "review.reportReason":
        "Lý do",
    "review.reportPlaceholder":
        "Mô tả vấn đề (ví dụ: quấy rối, ngôn từ thù địch, spam...)",
    "review.reportSubmitted":
        "Đã gửi báo cáo. Cảm ơn bạn đã giúp cộng đồng an toàn hơn.",
    "review.reportSubmit":
        "Gửi báo cáo",
    "review.reporting":
        "Đang gửi...",
    "review.banTitle":
        "Cấm người dùng",
    "review.banPermanent":
        "Hành động này là vĩnh viễn",
    "review.banConfirm":
        "Bạn có chắc muốn cấm người dùng {name}? Hành động này sẽ chặn người dùng truy cập mọi chức năng của trang.",
    "review.banReasonLabel":
        "Lý do cấm:",
    "review.banReasonPlaceholder":
        "Nhập lý do cấm...",
    "review.banning":
        "Đang cấm...",
    "review.banAction":
        "Cấm người dùng",
    "review.banFailed":
        "Không thể cấm người dùng",
    "review.counter":
        "{count}/500 ký tự",
    "reviewform.editTitle":
        "Sửa đánh giá",
    "reviewform.writeTitle":
        "Viết đánh giá",
    "reviewform.editSubtitle":
        "Cập nhật cảm nhận của bạn về game này",
    "reviewform.writeSubtitle":
        "Chia sẻ cảm nhận của bạn về game này",
    "reviewform.ratingLabel":
        "Điểm *",
    "reviewform.opinionLabel":
        "Cảm nhận (không bắt buộc)",
    "reviewform.opinionPlaceholder":
        "Chia sẻ cảm nhận của bạn về game này... (tối đa 2000 ký tự)",
    "reviewform.opinionHelp":
        "Mô tả điều bạn thích hoặc không thích: cơ chế chơi, đồ hoạ, cốt truyện...",
    "reviewform.publish":
        "Đăng đánh giá",
    "reviewform.update":
        "Cập nhật đánh giá",
    "reviewform.saving":
        "Đang lưu...",
    "reviewform.selectRating":
        "Vui lòng chọn số điểm.",
    "share.text":
        "Xem {title} trên Game9K!",
    "share.twitter":
        "Chia sẻ lên Twitter",
    "share.facebook":
        "Chia sẻ lên Facebook",
    "share.reddit":
        "Chia sẻ lên Reddit",
    "share.whatsapp":
        "Chia sẻ lên WhatsApp",
    "share.copy":
        "Sao chép liên kết",
    "share.copied":
        "Đã sao chép liên kết",
    "errors.gameNotFoundTitle":
        "Ối! Không tìm thấy game",
    "errors.gameNotFoundText":
        "Xin lỗi, chúng tôi không tìm thấy game bạn đang tìm.",
    "errors.userNotFoundTitle":
        "Ối! Không tìm thấy người dùng",
    "errors.userNotFoundText":
        "Xin lỗi, chúng tôi không tìm thấy người dùng bạn đang tìm.",
    "errors.privateProfileTitle":
        "Hồ sơ riêng tư",
    "errors.privateProfileText":
        "Hồ sơ này ở chế độ riêng tư và không thể xem.",
    "banned.title":
        "Tài khoản bị tạm khoá",
    "banned.text":
        "Tài khoản của bạn đã bị tạm khoá do vi phạm điều khoản sử dụng. Bạn không thể truy cập bất kỳ chức năng nào của trang.",
    "banned.contact":
        "Nếu bạn cho rằng đây là sai sót, hãy liên hệ đội hỗ trợ.",
    "banned.signOut":
        "Đăng xuất",
    "adminView.title":
        "Chế độ quản trị: Đây là hồ sơ riêng tư",
    "adminView.text":
        "Với quyền quản trị viên, bạn có thể xem mọi hồ sơ bất kể cài đặt riêng tư.",
    "legal.navTerms":
        "Điều khoản dịch vụ",
    "legal.navPrivacy":
        "Chính sách bảo mật",
    "cancel":
        "Huỷ",
    "review.close":
        "Đóng",
    "reviews.errorCreating":
        "Lỗi khi tạo đánh giá",
    "reviews.errorUpdating":
        "Lỗi khi cập nhật đánh giá",
    "reviews.errorDeleting":
        "Lỗi khi xoá đánh giá",
    "reviews.pageLabel":
        "Trang",
    "reviews.pageOfTail":
        "/ {total}",
    "modal.trackProgress":
        "Theo dõi tiến độ của bạn",
    "modal.trackSubtitle":
        "Ghi lại hành trình chơi game của bạn!",
    "modal.status":
        "Trạng thái",
    "modal.update":
        "Cập nhật trạng thái",
    "modal.updating":
        "Đang cập nhật...",
    "modal.updateSuccess":
        "Cập nhật trạng thái game thành công",
    "modal.updateFailed":
        "Cập nhật trạng thái game thất bại. Vui lòng thử lại.",
    "adm.pageTitle":
        "Bảng quản trị",
    "adm.pageSubtitle":
        "Quản lý người dùng, đánh giá và cài đặt hệ thống",
    "adm.tabUsers":
        "Quản lý người dùng",
    "adm.tabReviews":
        "Quản lý đánh giá",
    "adm.tabReports":
        "Báo cáo",
    "adm.tabStats":
        "Thống kê hệ thống",
    "adm.tabSecurity":
        "Cài đặt bảo mật",
    "adm.tabAudit":
        "Nhật ký kiểm toán",
    "adm.loading":
        "Đang tải...",
    "adm.searchUsers":
        "Tìm người dùng...",
    "adm.allRoles":
        "Mọi vai trò",
    "adm.roleUsers":
        "Người dùng",
    "adm.roleAdmins":
        "Quản trị viên",
    "adm.allStatus":
        "Mọi trạng thái",
    "adm.statusActive":
        "Đang hoạt động",
    "adm.statusBanned":
        "Bị cấm",
    "adm.usersFound":
        "Tìm thấy {count} người dùng",
    "adm.adminBadge":
        "Quản trị",
    "adm.bannedBadge":
        "Bị cấm",
    "adm.joined":
        "Tham gia {when}",
    "adm.reviewsCount":
        "{count} đánh giá",
    "adm.gamesCount":
        "{count} game",
    "adm.banUser":
        "Cấm người dùng",
    "adm.unbanUser":
        "Bỏ cấm",
    "adm.banTitle":
        "Cấm người dùng",
    "adm.banWillBan":
        "Thao tác này sẽ cấm vĩnh viễn {name}",
    "adm.banReasonLabel":
        "Lý do cấm:",
    "adm.banReasonPlaceholder":
        "Nhập lý do cấm người dùng này...",
    "adm.banning":
        "Đang cấm...",
    "adm.searchReviews":
        "Tìm đánh giá...",
    "adm.allRatings":
        "Mọi mức điểm",
    "adm.stars":
        "{count} sao",
    "adm.allReviews":
        "Mọi đánh giá",
    "adm.edited":
        "Đã chỉnh sửa",
    "adm.original":
        "Nguyên bản",
    "adm.reviewsFound":
        "Tìm thấy {count} đánh giá",
    "adm.reviewForGame":
        "Đánh giá cho game ID:",
    "adm.deleteReview":
        "Xoá đánh giá",
    "adm.reports":
        "Báo cáo",
    "adm.filterAll":
        "Tất cả",
    "adm.filterPending":
        "Chờ xử lý",
    "adm.filterResolved":
        "Đã xử lý",
    "adm.filterDismissed":
        "Đã bỏ qua",
    "adm.colReporter":
        "Người báo cáo",
    "adm.colTarget":
        "Đối tượng",
    "adm.colReportedUser":
        "Người bị báo cáo",
    "adm.colReason":
        "Lý do",
    "adm.colStatus":
        "Trạng thái",
    "adm.colCreated":
        "Thời điểm",
    "adm.colNotes":
        "Ghi chú",
    "adm.colActions":
        "Thao tác",
    "adm.noReports":
        "Không có báo cáo nào",
    "adm.openTarget":
        "Mở đối tượng ↗",
    "adm.viewNotes":
        "Xem ghi chú",
    "adm.resolve":
        "Xử lý",
    "adm.dismiss":
        "Bỏ qua",
    "adm.total":
        "Tổng: {count}",
    "adm.prev":
        "Trước",
    "adm.next":
        "Tiếp",
    "adm.pageOf":
        "Trang {page} / {total}",
    "adm.resolveReport":
        "Xử lý báo cáo",
    "adm.dismissReport":
        "Bỏ qua báo cáo",
    "adm.addNotes":
        "Thêm ghi chú (không bắt buộc) để ghi lại quyết định của bạn.",
    "adm.resolutionNotes":
        "Ghi chú xử lý",
    "adm.resolutionPlaceholder":
        "Mô tả hành động đã thực hiện hoặc bổ sung bối cảnh (không bắt buộc)",
    "adm.charsCounter":
        "{count}/1000 ký tự",
    "adm.saving":
        "Đang lưu...",
    "adm.notesTitle":
        "Ghi chú xử lý",
    "adm.notesSubtitle":
        "Do người kiểm duyệt cung cấp khi xử lý/bỏ qua.",
    "adm.close":
        "Đóng",
    "adm.reportResolved":
        "Đã xử lý báo cáo",
    "adm.reportDismissed":
        "Đã bỏ qua báo cáo",
    "adm.reportUpdateFailed":
        "Cập nhật báo cáo thất bại",
    "adm.statsTitle":
        "Thống kê hệ thống",
    "adm.statsSubtitle":
        "Tổng quan về hoạt động của nền tảng và mức độ tương tác",
    "adm.statsFailed":
        "Không tải được thống kê",
    "adm.totalUsers":
        "Tổng người dùng",
    "adm.registeredUsers":
        "Người dùng đã đăng ký",
    "adm.activeUsers":
        "Người dùng đang hoạt động",
    "adm.nonBanned":
        "Người dùng không bị cấm",
    "adm.bannedUsers":
        "Người dùng bị cấm",
    "adm.suspendedAccounts":
        "Tài khoản bị tạm khoá",
    "adm.totalReviews":
        "Tổng đánh giá",
    "adm.allReviewsLabel":
        "Toàn bộ đánh giá",
    "adm.gamesTracked":
        "Game được theo dõi",
    "adm.gamesWithStatus":
        "Game có trạng thái",
    "adm.averageRating":
        "Điểm trung bình",
    "adm.overallRating":
        "Điểm tổng thể",
    "adm.reviewsThisMonth":
        "Đánh giá tháng này",
    "adm.newReviews":
        "Đánh giá mới",
    "adm.newUsersThisMonth":
        "Người dùng mới tháng này",
    "adm.recentRegistrations":
        "Đăng ký gần đây",
    "adm.userActivity":
        "Hoạt động người dùng",
    "adm.activeVsBanned":
        "Đang hoạt động so với bị cấm",
    "adm.percentActive":
        "{value}% đang hoạt động",
    "adm.reviewActivity":
        "Hoạt động đánh giá",
    "adm.reviewsPerUser":
        "Đánh giá mỗi người dùng",
    "adm.avgSuffix":
        "trung bình",
    "adm.monthlyGrowth":
        "Tăng trưởng theo tháng",
    "adm.reviewsAdded":
        "+{count} đánh giá",
    "adm.securityTitle":
        "Cài đặt bảo mật",
    "adm.securitySubtitle":
        "Theo dõi và quản lý các tính năng bảo mật, kiểm thử cơ chế bảo vệ",
    "adm.activeFeatures":
        "Tính năng bảo mật đang bật",
    "adm.securityTests":
        "Kiểm thử bảo mật",
    "adm.expected":
        "Mong đợi:",
    "adm.runTest":
        "Chạy kiểm thử",
    "adm.testing":
        "Đang kiểm thử...",
    "adm.recommendations":
        "Khuyến nghị bảo mật",
    "adm.f1Title":
        "Chống XSS",
    "adm.f1Desc":
        "Làm sạch mọi nội dung do người dùng tạo bằng DOMPurify",
    "adm.f2Title":
        "Kiểm tra dữ liệu đầu vào",
    "adm.f2Desc":
        "Xác thực phía máy chủ bằng schema Zod",
    "adm.f3Title":
        "Kiểm soát truy cập theo vai trò",
    "adm.f3Desc":
        "Hành động chỉ dành cho admin, có xác minh phía máy chủ",
    "adm.f4Title":
        "Hệ thống cấm người dùng",
    "adm.f4Desc":
        "Tạm khoá tài khoản hoàn toàn kèm dọn dẹp dữ liệu",
    "adm.f5Title":
        "Làm sạch nội dung",
    "adm.f5Desc":
        "Tự động loại bỏ HTML/JavaScript nguy hiểm",
    "adm.f6Title":
        "Quản lý phiên",
    "adm.f6Desc":
        "Xác thực an toàn với NextAuth.js",
    "adm.featureStatus":
        "Đang bật",
    "adm.t1Name":
        "Chèn script XSS",
    "adm.t1Desc":
        "Kiểm tra chèn thẻ <script>",
    "adm.t1Expected":
        "Bị chặn và làm sạch",
    "adm.t2Name":
        "Giao thức JavaScript",
    "adm.t2Desc":
        "Kiểm tra giao thức javascript: trong liên kết",
    "adm.t2Expected":
        "Giao thức bị loại bỏ",
    "adm.t3Name":
        "Trình xử lý sự kiện",
    "adm.t3Desc":
        "Kiểm tra thuộc tính onclick, onerror",
    "adm.t3Expected":
        "Trình xử lý sự kiện bị loại bỏ",
    "adm.t4Name":
        "Chèn iframe",
    "adm.t4Desc":
        "Kiểm tra chèn thẻ iframe",
    "adm.t4Expected":
        "Thẻ iframe bị loại bỏ",
    "adm.testPassed":
        "Kiểm thử đạt! Nội dung sau khi làm sạch: {content}",
    "adm.testFailed":
        "Kiểm thử thất bại: {error}",
    "adm.testError":
        "Lỗi khi chạy kiểm thử bảo mật",
    "adm.r1Title":
        "Kiểm toán bảo mật định kỳ",
    "adm.r1Desc":
        "Thực hiện rà soát bảo mật và kiểm thử xâm nhập định kỳ",
    "adm.r2Title":
        "Theo dõi hoạt động người dùng",
    "adm.r2Desc":
        "Phát hiện mẫu hành vi đáng ngờ và bất thường",
    "adm.r3Title":
        "Cập nhật phụ thuộc",
    "adm.r3Desc":
        "Thường xuyên cập nhật toàn bộ gói và thư viện phụ thuộc",
    "adm.r4Title":
        "Chiến lược sao lưu",
    "adm.r4Desc":
        "Triển khai sao lưu cơ sở dữ liệu định kỳ và kế hoạch phục hồi sau thảm hoạ",
    "adm.auditTitle":
        "Nhật ký kiểm toán",
    "adm.auditSubtitle":
        "Xem mọi hành động của admin phục vụ bảo mật và tuân thủ",
    "adm.filterByAction":
        "Lọc theo hành động...",
    "adm.filterByAdminId":
        "Lọc theo admin ID (định dạng UUID)...",
    "adm.invalidUuid":
        "Định dạng UUID không hợp lệ. Ví dụ: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Mọi loại",
    "adm.typeUser":
        "Người dùng",
    "adm.typeReview":
        "Đánh giá",
    "adm.typeSystem":
        "Hệ thống",
    "adm.logsFound":
        "Tìm thấy {count} bản ghi • Trang {page} / {total}",
    "adm.labelAdmin":
        "Admin:",
    "adm.labelTarget":
        "Đối tượng:",
    "adm.labelDetails":
        "Chi tiết:",
    "adm.reportLoadFailed":
        "Không tải được danh sách báo cáo",
    "adm.banError":
        "Lỗi khi cấm người dùng",
    "adm.unbanError":
        "Lỗi khi bỏ cấm người dùng",
    "adm.deleteReviewError":
        "Lỗi khi xoá đánh giá",
    "adm.actionUserBanned":
        "Đã cấm người dùng",
    "adm.actionUserUnbanned":
        "Đã bỏ cấm người dùng",
    "adm.actionReviewDeleted":
        "Đã xoá đánh giá",
    "adm.actionAdminLogin":
        "Đăng nhập quản trị",
    "adm.typeGame":
        "Game",
    "adm.previous":
        "Trước",
    "a11y.homeLink":
        "Về trang chủ",
    "a11y.profilePicture":
        "Ảnh đại diện",
    "a11y.userProfileImage":
        "{name} — ảnh hồ sơ",
    "a11y.gameScreenshot":
        "Ảnh chụp màn hình game",
    "a11y.screenshotIndex":
        "Ảnh chụp màn hình {index}",
    "a11y.prevScreenshots":
        "Ảnh chụp trước",
    "a11y.nextScreenshots":
        "Ảnh chụp tiếp theo",
    "rating.clickToViewReviews":
        "Nhấn để xem đánh giá",
    "rating.reviewCount":
        "({count} đánh giá)",
    "rating.excellent":
        "Xuất sắc",
    "rating.veryGood":
        "Rất tốt",
    "rating.good":
        "Tốt",
    "rating.regular":
        "Tạm được",
    "rating.bad":
        "Kém",
    "search.loading":
        "Đang tải...",
    "search.minChars":
        "Vui lòng nhập ít nhất 3 ký tự để tìm kiếm.",
    "search.viewMore":
        "Xem thêm kết quả...",
    "search.shortcut":
        "Phím tắt: {key} + K",
    "search.arcadeTitle":
        "Game chơi ngay",
    "search.arcadeCount":
        "{count} game chơi ngay",
    "search.arcadeHeading":
        "Game chơi ngay ({count})",
    "search.plan.heading":
        "Lộ trình Chơi Cá nhân hóa",
    "search.plan.forTerm":
        "Dành cho: {term}",
    "search.plan.stage1":
        "Chặng 1 — Khởi động & Chạm Cảm hứng",
    "search.plan.stage1Desc":
        "5 phút · độ khó nhẹ, màn đầu dễ thắng để tự tin ngay",
    "search.plan.stage2":
        "Chặng 2 — Rèn luyện Cốt lõi",
    "search.plan.stage2Desc":
        "10 phút · game lồng đúng kỹ năng bạn cần rèn",
    "search.plan.stage3":
        "Chặng 3 — Thực hành & Gắn kết",
    "search.plan.stage3Desc":
        "5 phút · nhiệm vụ nhẹ nhàng, khép lại bằng Thẻ Highlight để chia sẻ",
    "search.plan.stageMinutes":
        "{minutes} phút",
    "search.plan.start":
        "Bắt đầu Chặng 1 ngay",
    "search.plan.share":
        "Chia sẻ lộ trình",
    "search.plan.copied":
        "Đã sao chép đường dẫn!",
    "search.plan.familyTipTitle":
        "Ngẫm lại:",
    "search.plan.familyTip":
        "Hôm nay thử thách nào trong game khiến bạn phải kiên nhẫn nhất?",
    "search.plan.empty":
        "Chưa đủ dữ liệu để dựng lộ trình — thử mô tả mục tiêu cụ thể hơn nhé.",
    "search.plan.badge":
        "Tạo Game Plan từ mô tả này →",
    "search.plan.verseCard":
        "Thẻ Ánh Sáng · {ref}",
    "search.plan.pick1":
        "Vào chơi tức thì, màn đầu gần như luôn thắng",
    "search.plan.pick2":
        "Khớp đúng kỹ năng trong mô tả của bạn",
    "search.plan.pick3":
        "Ấm áp, sáng tạo — khép lại phiên chơi nhẹ nhàng",
    "search.plan.privacy":
        "Gợi ý chạy ngay trên thiết bị của bạn — không có dữ liệu nào rời khỏi điện thoại.",
    "search.plan.progressChip":
        "{done}/{total} chặng",
    "search.plan.continueStage":
        "Tiếp Chặng {n}",
    "search.plan.completeTitle":
        "🎉 Hoàn thành lộ trình!",
    "search.plan.completeSub":
        "{minutes} phút vui vẻ — đã đi hết 3 chặng.",
    "search.plan.actionTitle":
        "Sống ngoài đời thực:",
    "search.plan.sendParents":
        "Gửi cho bạn bè",
    "search.plan.backToPlan":
        "Về lộ trình",
    "search.plan.sharedLabel":
        "Một người bạn đã chia sẻ lộ trình này:",
    "search.plan.retrySearch":
        "Thử mô tả lại",
    "play.planBar.stage":
        "Chặng {n}/3",
    "play.planBar.done":
        "Đã chơi xong ✓",
    "play.planBar.back":
        "Quay lại lộ trình",
    "nav.passport":
        "Hộ chiếu",
    "passport.title":
        "Hộ chiếu Nhà Thám Hiểm",
    "passport.subtitle":
        "{plans} lộ trình đã đi trên thiết bị này",
    "passport.badgesTitle":
        "Huy hiệu",
    "passport.shield":
        "Khiên Nhịp Tuần — nghỉ ốm không mất gì",
    "passport.xpNote":
        "XP Loyalty — dùng để bình chọn game nhân văn tiếp theo trên Launchpad",
    "passport.empty":
        "Chưa có lộ trình nào trên thiết bị này — hãy thử tạo một Game Plan!",
    "passport.cta":
        "Tạo Game Plan",
    "passport.open":
        "Xem Hộ chiếu",
    "passport.badge1Name":
        "Khởi động viên",
    "passport.badge1Desc":
        "Hoàn thành lộ trình đầu tiên (3/3 chặng)",
    "passport.badge2Name":
        "Thần số học",
    "passport.badge2Desc":
        "5 lộ trình có trục Toán",
    "passport.badge3Name":
        "Bạn hiền",
    "passport.badge3Desc":
        "5 lộ trình có trục chia sẻ, hợp tác",
    "passport.badge4Name":
        "Người lắng nghe",
    "passport.badge4Desc":
        "3 lộ trình có trục lắng nghe (Lc 11,28)",
    "passport.badge5Name":
        "Người sáng tạo",
    "passport.badge5Desc":
        "3 lộ trình có trục sáng tạo (St 1,27)",
    "passport.badge6Name":
        "Truyền tin",
    "passport.badge6Desc":
        "Chia sẻ 10 lộ trình với bạn bè",
    "nav.playground":
        "Sân chơi",
    "playground.title":
        "Sân chơi Duyệt Game",
    "playground.subtitle":
        "Game9K Portal duyệt game theo 5 tiêu chí — chạy ngay trên thiết bị, dữ liệu từ catalogue.",
    "playground.stepOf":
        "Bước {current}/{total}",
    "playground.criteriaTitle":
        "Tiêu chí Portal",
    "playground.c1":
        "Hồ sơ đầy đủ — tên + mô tả",
    "playground.c2":
        "Có trục kỹ năng hoặc nhân đức",
    "playground.c3":
        "Ảnh an toàn (HTTPS)",
    "playground.c4":
        "Sẵn sàng sandbox (HTTPS)",
    "playground.c5":
        "Mô tả đủ chi tiết",
    "playground.score":
        "{passed}/5 tiêu chí đạt",
    "playground.verdict":
        "Đạt chuẩn Game9K Portal",
    "playground.verdictFail":
        "Chưa đạt chuẩn — cần xem lại",
    "playground.next":
        "Game tiếp theo",
    "playground.play":
        "Vào chơi",
    "playground.note":
        "Bộ tiêu chí chạy trên chính trang này — không gọi API nào lúc xem, không dữ liệu rời khỏi thiết bị.",
    "pagination.prev":
        "Trang trước",
    "pagination.next":
        "Trang sau",
    "pagination.page":
        "Trang {n}",
    "search.igdbTitle":
        "Game trên IGDB",
    "game.unknownName":
        "Không rõ tên",
    "game.unknownCategory":
        "Không rõ loại",
    "game.unknownGenre":
        "Không rõ thể loại",
    "game.unknownPlatforms":
        "Không rõ nền tảng",
    "game.unknownReleaseDate":
        "Không rõ ngày phát hành",
    "game.releasedOn":
        "Phát hành: {date}",
    "game.releasedYear":
        "Phát hành {year}",
    "signIn.steam":
        "Đăng nhập bằng Steam",
    "auth.errorTitle":
        "Rất tiếc, đã có lỗi xảy ra.",
    "auth.errorBackPrefix":
        "Để thử đăng nhập lại, ",
    "auth.successTitle":
        "Đăng nhập thành công!",
    "auth.successBackPrefix":
        "Kỷ lục và chuỗi ngày của bạn giờ đã được giữ trên mọi máy. Để về trang chủ, ",
    "auth.clickHere":
        "nhấn vào đây",
    "modal.selectStatus":
        "Vui lòng chọn một trạng thái",
    "error.profileLoad":
        "Đã xảy ra lỗi khi tải hồ sơ. Vui lòng thử lại sau.",
    "review.you":
        "Bạn",
    "review.adminView":
        "Xem với quyền quản trị",
    "review.anonymousUser":
        "Người dùng ẩn danh",
    "review.unknownUser":
        "Người dùng",
    "review.reportSubmitFailed":
        "Không thể gửi báo cáo",
    "review.reportSubmitError":
        "Lỗi khi gửi báo cáo",
    "review.reportSubmitSuccess":
        "Đã gửi báo cáo. Cảm ơn bạn đã giúp cộng đồng an toàn hơn.",
    "settings.usernameRequired":
        "Vui lòng nhập tên người dùng",
    "settings.usernameTooShort":
        "Tên người dùng phải có ít nhất 3 ký tự",
    "settings.usernameTooLong":
        "Tên người dùng phải dưới 255 ký tự",
    "settings.usernameCharset":
        "Tên người dùng chỉ được chứa chữ cái, số, dấu gạch dưới (_) và dấu gạch ngang (-). Không được có dấu cách.",
    "settings.usernameStart":
        "Tên người dùng phải bắt đầu bằng chữ cái hoặc số",
    "settings.usernameEnd":
        "Tên người dùng phải kết thúc bằng chữ cái hoặc số",
    "a11y.gameCover":
        "{name} — ảnh bìa",
    "a11y.storeLogo":
        "Logo {name}",
    "err.reviewExists":
        "Bạn đã đánh giá game này rồi",
    "err.reviewNotFound":
        "Không tìm thấy đánh giá",
    "err.reviewInvalid":
        "Nội dung đánh giá không hợp lệ",
    "err.reviewTooLong":
        "Nội dung đánh giá không được vượt quá 2000 ký tự",
    "err.reviewDangerous":
        "Nội dung đánh giá chứa mã có thể gây hại",
    "err.reviewRewritten":
        "Nội dung đánh giá bị thay đổi quá nhiều khi làm sạch",
    "err.reportDuplicate":
        "Bạn đã báo cáo nội dung này rồi",
    "err.reportTargetMissing":
        "Không tìm thấy nội dung được báo cáo",
    "err.banAdmin":
        "Không thể tạm khoá tài khoản quản trị viên",
    "err.banAlready":
        "Tài khoản này đã bị tạm khoá",
    "err.unbanNotBanned":
        "Tài khoản này không bị tạm khoá",
    "err.userNotFound":
        "Không tìm thấy người dùng",
    "err.usernameTaken":
        "Tên người dùng đã được sử dụng",
    "err.unauthorized":
        "Bạn cần đăng nhập để thực hiện thao tác này",
    "err.forbidden":
        "Bạn không có quyền thực hiện thao tác này",
    "err.generic":
        "Đã xảy ra lỗi. Vui lòng thử lại sau.",
    "err.validation":
        "Dữ liệu gửi lên không hợp lệ",
    "err.jsonBody":
        "Không đọc được dữ liệu gửi lên",
    "err.reviewsLoadFailed":
        "Không tải được đánh giá. Vui lòng thử lại sau.",
    "meta.title":
        "Game9K — To-do list game đáng chơi của bạn",
    "meta.description":
        "Game9K giúp bạn quản lý to-do list game đáng chơi: đánh dấu game chưa chơi, đang chơi, đã hoàn thành hoặc tạm dừng, sắp xếp thứ tự ưu tiên và so sánh giá trước khi mua.",
    "meta.keywordBacklog":
        "to-do list game đáng chơi",
    "meta.keywordVideoGames":
        "trò chơi điện tử",
    "meta.keywordTracker":
        "quản lý game",
    "a11y.ogImage":
        "Logo Game9K",
    "confirm":
        "Xác nhận",
    "working":
        "Đang xử lý…",
    "a11y.profileMenu":
        "Mở menu hồ sơ",
    "play.title":
        "Kho game chơi ngay",
    "play.subtitle":
        "{count} game trình duyệt miễn phí, không cần cài đặt. Đây là nguồn thứ hai — bạn vẫn thêm vào to-do list game đáng chơi và đánh giá như game IGDB.",
    "play.nav":
        "Chơi ngay",
    "play.sourceArcade":
        "Nguồn: Game9K — game nhúng, có lưu vào to-do list và đánh giá được",
    "play.sourceIgdb":
        "Nguồn: IGDB — game bạn theo dõi trong to-do list",
    "play.searchPlaceholder":
        "Tìm game chơi ngay...",
    "play.noResults":
        "Không tìm thấy game nào khớp.",
    "play.play":
        "Chơi",
    "play.loading":
        "Đang tải game…",
    "play.blockedTitle":
        "Game này chặn nhúng",
    "play.blockedText":
        "Nhà phát hành đặt X-Frame-Options nên game không chạy trong khung.",
    "play.backToCatalog":
        "Quay lại danh mục",
    "play.allGames":
        "Tất cả",
    "play.gameCount":
        "{count} game",
    "play.notFound":
        "Không tìm thấy game này.",
    "play.externalNote":
        "Game chạy trên hạ tầng của nhà phát hành, không phải của Game9K.",
    "play.category.puzzle":
        "Giải đố",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Ghép 3",
    "play.category.mahjong":
        "Mạt chược",
    "play.category.cards":
        "Bài và trí nhớ",
    "play.category.quiz":
        "Đố vui",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Phiêu lưu",
    "play.category.platform":
        "Đi cảnh",
    "play.category.shooter":
        "Bắn súng",
    "play.category.racing":
        "Đua xe",
    "play.category.sports":
        "Thể thao",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Thời trang & trang điểm",
    "play.showLess":
        "Thu gọn",
    "play.browseAll":
        "Xem toàn bộ {count} game",
    "play.scrollPrev":
        "Cuộn sang trái",
    "play.scrollNext":
        "Cuộn sang phải",
    "play.resultsFor":
        "{count} kết quả cho “{term}”",
    "play.chooseCategory":
        "Chọn thể loại",
    "play.chooseCategoryAll":
        "Tất cả thể loại ({count} game)",
    "play.categoryLabel":
        "Thể loại",
    "play.sourceLabel":
        "Nguồn dữ liệu",
    "play.recentTitle":
        "Chơi gần đây trên trang này:",
    "play.recentCount":
        "Đã chơi {count} game",
    "nav.gamification":
        "Cấp độ & huy hiệu",
    "gamif.title":
        "Hành trình chơi game của bạn",
    "gamif.subtitle":
        "XP cho mỗi lượt chơi, game mới, kỷ lục và thử thách ngày. Chỉ so với chính bạn.",
    "gamif.signInTitle":
        "Đăng nhập để dùng Góc gia đình",
    "gamif.signInText":
        "XP, chuỗi ngày và huy hiệu ở trên đã lưu trên máy này. Đăng nhập để giữ khi đổi máy và để xem lịch sử XP.",
    "gamif.hud.level":
        "Cấp độ",
    "gamif.hud.xp":
        "XP tổng",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Chuỗi ngày",
    "gamif.hud.hpNote":
        "5 tim, mỗi 30 phút hồi 1 tim. HP là ngân sách nhẹ nhàng — hết tim bạn vẫn xem và sửa danh sách bình thường.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP để lên cấp tiếp theo",
    "gamif.hud.streakDays":
        "{count} ngày liên tiếp",
    "gamif.rules.title":
        "Cách kiếm XP",
    "gamif.rules.note":
        "Mọi điểm đều được cấp trên máy chủ, có khóa chống trùng — bấm nhiều lần không bao giờ cộng hai lần.",
    "gamif.ledger.title":
        "Hoạt động gần đây",
    "gamif.ledger.empty":
        "Chưa có hoạt động nào. Đặt một game sang “Đang chơi” để bắt đầu nhận XP.",
    "gamif.family.title":
        "Góc gia đình",
    "gamif.family.subtitle":
        "Bật để phụ huynh đồng hành cùng tiến độ — chỉ khi bạn chọn bật, và bạn luôn kiểm soát được.",
    "gamif.family.hint13":
        "Dành cho người từ 13 tuổi trở lên. Không có bảng xếp hạng công khai, không ghi lại phiên chơi chi tiết.",
    "gamif.family.optIn":
        "Bật góc gia đình",
    "gamif.family.optedIn":
        "Đang bật",
    "gamif.family.optOut":
        "Tắt và xoá dữ liệu gia đình",
    "gamif.family.nickname":
        "Biệt danh",
    "gamif.family.nicknamePlaceholder":
        "Tên hiển thị với gia đình (không cần tên thật)",
    "gamif.family.inviteTitle":
        "Tạo mã mời",
    "gamif.family.invitePlayer":
        "Tôi là người chơi",
    "gamif.family.inviteParent":
        "Tôi là phụ huynh",
    "gamif.family.generate":
        "Tạo mã",
    "gamif.family.codeNote":
        "Mã dùng một lần, hết hạn sau 24 giờ. Chỉ chia sẻ trực tiếp hoặc qua tin nhắn riêng — không đưa vào URL.",
    "gamif.family.codeActiveUntil":
        "Còn hiệu lực tới {time} — mã mới chỉ tạo sau khi mã này hết hạn hoặc đã dùng.",
    "gamif.family.acceptTitle":
        "Nhập mã mời",
    "gamif.family.accept":
        "Chấp nhận",
    "gamif.family.linksTitle":
        "Liên kết gia đình",
    "gamif.family.linksEmpty":
        "Chưa có liên kết nào.",
    "gamif.family.asPlayer":
        "Liên kết với phụ huynh",
    "gamif.family.asParent":
        "Người chơi bạn đồng hành",
    "gamif.family.pause":
        "Tạm dừng chia sẻ",
    "gamif.family.resume":
        "Tiếp tục chia sẻ",
    "gamif.family.unlink":
        "Hủy liên kết",
    "gamif.family.paused":
        "Đã tạm dừng chia sẻ",
    "gamif.family.suggestionsTitle":
        "Gợi ý dành cho bạn",
    "gamif.family.suggestionsEmpty":
        "Chưa có gợi ý nào.",
    "gamif.family.dismiss":
        "Bỏ qua",
    "gamif.family.dismissedTitle":
        "Game bạn đã bỏ qua",
    "gamif.family.restore":
        "Khôi phục",
    "gamif.family.overviewTitle":
        "Tổng quan của người chơi",
    "gamif.family.overviewButton":
        "Xem tổng quan",
    "gamif.family.overviewEmpty":
        "Chưa có dữ liệu tổng quan.",
    "gamif.family.participation":
        "Điểm tham gia",
    "gamif.family.participationNote":
        "Một điểm cho mỗi game mỗi ngày (UTC), tối đa 10 điểm/ngày. Đây là ghi nhận tham gia, không phải hoàn thành.",
    "gamif.family.suggestTitle":
        "Gợi ý một game",
    "gamif.family.toneGentle":
        "Nhẹ nhàng",
    "gamif.family.toneDirect":
        "Trực tiếp",
    "gamif.family.suggestButton":
        "Gửi gợi ý",
    "gamif.family.suggested":
        "Đã gửi gợi ý",
    "gamif.loading":
        "Đang tải…",
    "gamif.error":
        "Không tải được dữ liệu. Vui lòng thử lại.",
    "gamif.event.GAME_STARTED":
        "Bắt đầu chơi",
    "gamif.event.GAME_COMPLETED":
        "Hoàn thành game",
    "gamif.event.REVIEW_CREATED":
        "Viết đánh giá",
    "gamif.event.THINKING_GAME_PLAYED":
        "Chơi game tư duy",
    "gamif.event.SESSION_ABANDONED":
        "Bỏ dở phiên chơi",
    "gamif.hud.hpDecayNote":
        "Nghỉ trọn một ngày không hoạt động: −1 tim. Rời game tư duy sau hơn 2 phút mà không đổi trạng thái: −1 tim. Không bao giờ xuống dưới 0.",
    "settings.gamificationTitle":
        "XP/HP & góc gia đình",
    "settings.gamificationHelp":
        "Xem cấp độ, tim và bật/tắt góc gia đình cho phụ huynh.",
    "settings.gamificationOpen":
        "Mở",
    "gamif.family.qrLabel":
        "Mã QR mời gia đình",
    "gamif.family.qrHint":
        "Quét bằng camera: chưa đăng ký sẽ đăng ký thành viên kèm lời mời này; đã đăng ký thì mở sẵn mã để áp dụng kết nối gia đình ngay.",
    "gamif.family.scanButton":
        "Quét bằng camera",
    "gamif.family.scanTitle":
        "Quét mã QR mời",
    "gamif.family.scanClose":
        "Đóng",
    "gamif.family.scanHint":
        "Đưa mã QR vào giữa khung hình.",
    "gamif.family.scanStarting":
        "Đang mở camera…",
    "gamif.family.scanNotInvite":
        "Mã QR này không phải mã mời gia đình.",
    "gamif.family.scanPermissionDenied":
        "Bạn chưa cho phép dùng camera. Hãy bật quyền camera trong cài đặt trình duyệt rồi thử lại.",
    "gamif.family.scanNoCamera":
        "Không tìm thấy camera trên thiết bị này.",
    "gamif.family.scanUnsupported":
        "Trình duyệt này không hỗ trợ quét camera.",
    "gamif.family.scanInsecure":
        "Camera chỉ hoạt động trên kết nối an toàn (HTTPS).",
    "gamif.family.scanError":
        "Không mở được camera. Hãy thử lại.",
    "gamif.family.refreshLinks":
        "Làm mới",
    "gamif.family.thinkingPlayed":
        "Game tư duy đã chơi",
    "gamif.family.listSummary":
        "Tóm tắt danh sách",
    "gamif.family.suggestionSummary":
        "Gợi ý game",
    "gamif.family.suggestionPendingCount":
        "Đang chờ",
    "gamif.family.suggestionPlayedCount":
        "Đã chơi",
    "gamif.family.suggestionDismissedCount":
        "Đã bỏ qua",
    "gamif.family.parentInviteHint":
        "Bạn chưa cần bật góc gia đình để mời: phụ huynh không chia sẻ dữ liệu, chỉ người chơi mới cần bật trước khi nhận lời mời.",
    "home.aboutLink":
        "Tìm hiểu thêm về Game9K →",
    "play.slowTitle":
        "Tải chậm, thử game nhẹ hơn?",
    "play.roundDoneAsk":
        "Xong lượt?",
    "result.title":
        "Kết thúc lượt",
    "result.score":
        "Điểm lượt này",
    "result.best":
        "Kỷ lục cá nhân",
    "result.newBest":
        "Kỷ lục mới!",
    "result.overBest":
        "+{delta} so với kỷ lục cũ",
    "result.firstBest":
        "Kỷ lục đầu tiên của bạn ở game này",
    "result.noScore":
        "Game này chưa báo điểm. Lượt chơi vẫn được tính.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Chuỗi {days} ngày",
    "result.playAgain":
        "Chơi lại",
    "result.challenge":
        "Thách bạn",
    "result.share":
        "Chia sẻ",
    "result.close":
        "Đóng",
    "result.offline":
        "Đang ngoại tuyến · sẽ đồng bộ khi có mạng",
    "result.linkCopied":
        "Đã chép link",
    "result.challengeText":
        "Mình được {score} điểm ở {game} trên Game9K. Bạn vượt được không?",
    "result.shareText":
        "Chơi {game} ngay trên Game9K, không cần cài đặt.",
    "save.text":
        "Tiến trình của bạn đang lưu trên máy này. Đăng nhập để giữ kỷ lục và chuỗi ngày khi đổi máy.",
    "save.signIn":
        "Đăng nhập",
    "save.later":
        "Để sau",
    "save.done":
        "Đã lưu {count} lượt chơi vào tài khoản",
    "save.doneNoRounds":
        "Tiến trình trên máy này đã gắn vào tài khoản",
    "gamif.event.ROUND_FINISHED":
        "Xong một lượt chơi",
    "gamif.event.NEW_GAME_TRIED":
        "Thử một game mới",
    "gamif.event.PERSONAL_BEST":
        "Phá kỷ lục cá nhân",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Hoàn thành thử thách ngày",
    "gamif.event.STREAK_MILESTONE":
        "Mốc chuỗi ngày (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Bỏ phần thưởng trùng khi gộp tiến trình",
    "gamif.rules.cap":
        "tối đa {cap}/ngày",
    "gamif.longestStreak":
        "Dài nhất: {count} ngày",
    "gamif.restDayNote":
        "Mỗi tuần có 1 ngày nghỉ tự động không làm đứt chuỗi.",
    "gamif.guestNote":
        "Bạn đang chơi với tư cách khách: tiến trình lưu trên máy này.",
    "badges.title":
        "Huy hiệu",
    "badges.next":
        "Tiếp theo: {target}",
    "badges.maxed":
        "Đã đạt bậc cao nhất",
    "badges.plans":
        "Huy hiệu lộ trình luyện tập",
    "badge.explorer.name":
        "Người khám phá",
    "badge.explorer.desc":
        "Chơi {target} game khác nhau",
    "badge.persistent.name":
        "Bền bỉ",
    "badge.persistent.desc":
        "Giữ chuỗi {target} ngày",
    "badge.recorder.name":
        "Kỷ lục gia",
    "badge.recorder.desc":
        "Phá {target} kỷ lục cá nhân",
    "badge.guide.name":
        "Người dẫn đường",
    "badge.guide.desc":
        "{target} người bạn mời quay lại chơi vào ngày khác",
    "daily.title":
        "Thử thách hôm nay",
    "daily.subtitle":
        "Mỗi ngày một game, một mục tiêu nhỏ. Xong là +20 XP và giữ chuỗi ngày.",
    "daily.goal.ROUNDS":
        "Chơi {target} lượt {game}",
    "daily.goal.PLAY_MINUTES":
        "Chơi {game} trong {target} phút",
    "daily.goal.SCORE":
        "Đạt {target} điểm ở {game}",
    "daily.reward":
        "+20 XP khi hoàn thành",
    "daily.play":
        "Chơi ngay",
    "daily.done":
        "Đã hoàn thành hôm nay",
    "daily.progressRounds":
        "{n}/{target} lượt",
    "daily.progressMinutes":
        "{n}/{target} phút",
    "daily.progressScore":
        "Điểm cao nhất hôm nay: {n}",
    "daily.none":
        "Hôm nay chưa có thử thách. Quay lại sau nhé.",
    "daily.week":
        "7 ngày gần đây",
    "daily.syncNote":
        "Tiến độ cập nhật vài giây sau mỗi lượt chơi.",
    "daily.reminder":
        "Hôm nay bạn chưa chơi. Một lượt là giữ được chuỗi {days} ngày.",
    "daily.reminderStart":
        "Thử thách hôm nay đang chờ bạn.",
    "daily.dismiss":
        "Ẩn",
    "daily.open":
        "Xem thử thách",
    "nav.daily":
        "Thử thách",
    "skill.MEMORY":
        "Trí nhớ",
    "skill.LOGIC":
        "Logic",
    "skill.REFLEX":
        "Phản xạ",
    "skill.LANGUAGE":
        "Ngôn ngữ",
    "skill.MATH":
        "Toán",
    "skill.CREATIVITY":
        "Sáng tạo",
    "home.shelf.continue":
        "Chơi tiếp",
    "home.shelf.quick":
        "Giải trí 5 phút",
    "home.shelf.quickSub":
        "Vào là chơi, mỗi lượt chỉ vài phút.",
    "home.shelf.brain":
        "Rèn trí nhớ và logic",
    "home.shelf.brainSub":
        "Giải đố, ghép hình, mạt chược, tính nhẩm.",
    "home.shelf.friends":
        "Chơi cùng bạn",
    "home.shelf.friendsSub":
        "Có điểm số để thách bạn bè vượt qua.",
    "home.shelf.fresh":
        "Mới lên kệ",
    "home.shelf.freshSub":
        "Đang chơi thử 30 ngày, bạn chấm giúp nhé.",
    "home.categories":
        "Theo thể loại",
    "home.allGames":
        "Xem toàn bộ kho game",
    "home.awaited":
        "Game đáng chờ",
    "share.title":
        "Chia sẻ",
    "share.titleChallenge":
        "Thách bạn bè",
    "share.close":
        "Đóng",
    "share.copiedZalo":
        "Đã sao chép link. Dán vào cuộc trò chuyện Zalo nhé.",
    "share.copiedMessenger":
        "Đã sao chép link. Dán vào Messenger nhé.",
    "share.copiedTiktok":
        "Đã sao chép link. Dán vào tin nhắn TikTok nhé.",
    "share.failed":
        "Chưa tạo được link. Thử lại nhé.",
    "share.resultText":
        "Mình vừa đạt {score} điểm ở {game} trên Game9K.",
    "landing.opening":
        "Đang mở {game}…",
    "landing.openingHome":
        "Đang mở Game9K…",
    "landing.open":
        "Mở ngay",
    "landing.unknown":
        "Link này không còn nữa, nhưng kho game vẫn chờ bạn.",
    "landing.home":
        "Về trang chủ",
    "challenge.title":
        "Thách đấu",
    "challenge.friend":
        "Bạn của bạn",
    "challenge.headline":
        "{name} đạt {score} điểm ở {game}. Bạn vượt được không?",
    "challenge.lowerBetter":
        "Ở game này, điểm càng thấp càng tốt.",
    "challenge.accept":
        "Nhận thách đấu",
    "challenge.expired":
        "Thách đấu này đã hết hạn.",
    "challenge.playGame":
        "Chơi game này",
    "challenge.daysLeft":
        "Còn {days} ngày",
    "challenge.yourBest":
        "Điểm tốt nhất của bạn: {score}",
    "challenge.beaten":
        "Bạn đã vượt qua {name}!",
    "challenge.behind":
        "Còn cách {n} điểm nữa.",
    "challenge.rematch":
        "Thách lại",
    "challenge.own":
        "Đây là thách đấu của bạn. Gửi link cho bạn bè nhé.",
    "challenge.target":
        "Điểm cần vượt: {score}",
    "challenge.accepted":
        "Đã nhận thách đấu. Mọi lượt chơi trong 7 ngày đều được tính.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Sao chép link",
    "sheet.more":
        "Khác…",
    "sheet.copied":
        "Đã sao chép link.",
    "challenge.beatenAnon":
        "Bạn đã vượt điểm thách đấu!",
    "mych.title":
        "Thách đấu của tôi",
    "mych.sent":
        "Bạn đã thách",
    "mych.taken":
        "Bạn đã nhận",
    "mych.empty":
        "Chưa có thách đấu nào. Chơi một game có điểm rồi bấm “Thách bạn”.",
    "mych.stats":
        "{n} người nhận · {b} người vượt",
    "mych.guestNote":
        "Bạn đang xem thách đấu của máy này. Đăng nhập để giữ lịch sử trên mọi máy.",
    "mych.open":
        "Mở",
    "mych.expired":
        "Hết hạn",
    "mych.notPlayed":
        "Chưa chơi",
    "signIn.zalo":
        "Đăng nhập bằng Zalo",
    "signIn.tagline":
        "Giữ kỷ lục và chuỗi ngày của bạn trên mọi máy",
    "signIn.otherWays":
        "Cách khác",
    "signIn.guestNote":
        "Tiến trình bạn đã chơi trên máy này sẽ được chuyển vào tài khoản.",
    "time.warnGame":
        "Còn {minutes} phút cho game này hôm nay",
    "time.warnDay":
        "Còn {minutes} phút cho hôm nay",
    "time.ok":
        "Đã hiểu",
    "time.hitTitle":
        "Hôm nay chơi vậy là đủ rồi",
    "time.hitGame":
        "Bạn đã chơi game này 60 phút hôm nay. Hẹn bạn ngày mai nhé!",
    "time.hitDay":
        "Bạn đã chơi đủ 180 phút hôm nay trên Game9K. Hẹn bạn ngày mai nhé!",
    "time.ageTitle":
        "Game này dành cho người trên 18 tuổi",
    "time.ageBlocked":
        "Hãy thử một game khác trên trang chủ nhé.",
    "time.seeToday":
        "Xem thời gian chơi",
    "time.breakTitle":
        "Nghỉ một chút nhé?",
    "time.breakText":
        "Bạn đã chơi liên tục 60 phút. Đứng dậy, uống nước, nhìn ra xa một lát rồi quay lại.",
    "time.breakContinue":
        "Chơi tiếp",
    "time.title":
        "Thời gian chơi",
    "time.allDevices":
        "Tính trên mọi máy bạn đăng nhập.",
    "time.thisDevice":
        "Tính trên máy này. Đăng nhập để gộp mọi máy.",
    "time.today":
        "Hôm nay",
    "time.week":
        "7 ngày qua",
    "time.minutes":
        "{n} phút",
    "time.none":
        "Hôm nay bạn chưa chơi game nào.",
    "time.minorRule":
        "Tài khoản dưới 18 tuổi: tối đa 60 phút mỗi game và 180 phút mỗi ngày (Nghị định 147).",
    "age.title":
        "Bạn sinh năm nào?",
    "age.why":
        "Game9K cần năm sinh để áp đúng quy định giờ chơi cho người dưới 18 tuổi. Chúng tôi không hỏi ngày, tháng và không hiển thị năm sinh cho ai.",
    "age.yearLabel":
        "Năm sinh",
    "age.pick":
        "Chọn năm",
    "age.minorNote":
        "Tài khoản của bạn sẽ có giới hạn 60 phút mỗi game và 180 phút mỗi ngày, hồ sơ được để riêng tư.",
    "age.confirm":
        "Xác nhận",
    "age.changeRule":
        "Bạn có thể sửa năm sinh 1 lần mỗi 30 ngày trong trang Thời gian chơi.",
    "age.adminRule":
        "Đổi sang trên 18 tuổi cần quản trị viên duyệt.",
    "age.failed":
        "Chưa lưu được. Vui lòng thử lại.",
    "age.save":
        "Lưu",
    "age.saved":
        "Đã lưu.",
    "age.pendingAdmin":
        "Đã gửi yêu cầu. Quản trị viên sẽ duyệt sớm.",
    "age.pendingYear":
        "Đang chờ duyệt: năm {year}.",
    "age.tooSoon":
        "Bạn vừa sửa gần đây. Có thể sửa lại từ ngày {date}.",
    "friends.title":
        "Nhóm bạn",
    "friends.subtitle":
        "Đua XP mỗi tuần với bạn bè và gia đình. Không nhắn tin, không ai thấy thời gian chơi của bạn.",
    "friends.signInText":
        "Đăng nhập để tạo hoặc vào nhóm bạn.",
    "friends.members":
        "{n} người",
    "friends.paused":
        "đang tạm dừng chia sẻ",
    "friends.empty":
        "Bạn chưa ở nhóm nào. Tạo một nhóm hoặc nhập mã mời của bạn bè.",
    "friends.nickname":
        "Biệt danh trong nhóm",
    "friends.nicknameHint":
        "Ví dụ: Bé Na, Anh Tuấn",
    "friends.privacy":
        "Nhóm chỉ thấy biệt danh, chuỗi ngày, XP tuần này và kỷ lục bạn ghim.",
    "friends.joinTitle":
        "Vào nhóm bằng mã mời",
    "friends.code":
        "Mã mời",
    "friends.join":
        "Vào nhóm",
    "friends.previewLine":
        "Nhóm “{name}” · {n} người",
    "friends.createTitle":
        "Tạo nhóm mới",
    "friends.groupName":
        "Tên nhóm",
    "friends.groupNameHint":
        "Ví dụ: Lớp 10A, Cả nhà",
    "friends.create":
        "Tạo nhóm",
    "friends.err.tooMany":
        "Mỗi người tham gia tối đa 5 nhóm. Hãy rời một nhóm trước.",
    "friends.err.full":
        "Nhóm đã đủ 50 người, không thể vào thêm.",
    "friends.err.invite":
        "Mã mời không đúng, đã hết hạn hoặc đã bị thu hồi.",
    "friends.err.name":
        "Hãy nhập tên và biệt danh.",
    "friends.err.notMember":
        "Bạn không ở trong nhóm này.",
    "friends.err.slow":
        "Chậm lại một chút rồi thử lại nhé.",
    "friends.err.generic":
        "Có lỗi xảy ra. Vui lòng thử lại.",
    "friends.back":
        "Nhóm bạn",
    "friends.weekNote":
        "Bảng tuần tính từ thứ Hai",
    "friends.board":
        "XP tuần này",
    "friends.owner":
        "chủ nhóm",
    "friends.you":
        "bạn",
    "friends.pausedOther":
        "Đang tạm dừng chia sẻ",
    "friends.streak":
        "🔥 {n} ngày",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Mời thêm người",
    "friends.inviteRule":
        "Mã dùng được 24 giờ, tối đa 49 lượt. Bạn có thể thu hồi bất cứ lúc nào.",
    "friends.qrLabel":
        "Quét để vào nhóm",
    "friends.expires":
        "Hết hạn {time}",
    "friends.copyLink":
        "Sao chép link mời",
    "friends.newCode":
        "Tạo mã mời",
    "friends.inviteLine":
        "Mã đang dùng: {used}/{max} lượt · hết hạn {time}",
    "friends.revoke":
        "Thu hồi",
    "friends.mySettings":
        "Cài đặt của bạn",
    "friends.pauseLabel":
        "Tạm dừng chia sẻ XP, chuỗi ngày và kỷ lục với nhóm này",
    "friends.leave":
        "Rời nhóm",
    "friends.leaveAsk":
        "Rời nhóm này?",
    "friends.leaveOwner":
        "Rời nhóm? Quyền chủ nhóm sẽ chuyển cho người vào sớm nhất.",
    "friends.leaveLast":
        "Bạn là người cuối cùng. Rời nhóm sẽ xoá nhóm. Tiếp tục?",
    "nav.friends":
        "Nhóm bạn",
    "play.hiddenTitle":
        "Game tạm ẩn",
    "play.hiddenText":
        "Game này đang được xem xét lại nên tạm thời không chơi được trên Game9K. Bạn thử một game khác nhé.",
    "play.hiddenSuggest":
        "Có thể bạn sẽ thích",
    "games.sortBy":
        "Sắp xếp",
    "games.sortQ":
        "Chất lượng",
    "games.sortNew":
        "Mới nhất",
    "games.sortPopular":
        "Nhiều người chơi tuần này",
    "skills.title":
        "Hồ sơ kỹ năng",
    "skills.intro":
        "Mỗi tuần, kỷ lục của bạn được so với mọi người chơi cùng game trong 28 ngày, trên thang 0–100. Không có điểm tổng.",
    "skills.thisDevice":
        "Hồ sơ của thiết bị này. Đăng nhập để giữ trên mọi máy.",
    "skills.playMore":
        "Chơi thêm để thấy",
    "skills.latest":
        "Tuần gần nhất",
    "skills.week":
        "Tuần {date}",
    "skills.noScore":
        "Chưa có điểm",
    "skills.table":
        "Xem dạng bảng",
    "skills.weekCol":
        "Tuần",
    "skills.practiceTitle":
        "Luyện {skill}",
    "skills.practiceIntro":
        "Đây là kỹ năng thấp nhất của bạn lúc này. Thử một lộ trình 3 chặng hoặc một game bạn chưa chơi:",
    "skills.planCta":
        "Lộ trình luyện {skill}",
    "skills.empty":
        "Chưa có điểm kỹ năng. Điểm được tính mỗi đêm, khi bạn chơi ít nhất 3 lượt các game có nhãn kỹ năng trong tuần.",
    "skills.offline":
        "Không tải được hồ sơ. Thử lại sau.",
    "skills.chartLabel":
        "{skill}: điểm 12 tuần",
    "nav.skills":
        "Kỹ năng",
    "recap.title":
        "Tổng kết",
    "recap.weekTitle":
        "Tuần {from} – {to}",
    "recap.weekEmpty":
        "Tuần trước bạn chưa chơi. Hẹn bạn tuần này!",
    "recap.rounds":
        "lượt chơi",
    "recap.minutes":
        "phút chơi",
    "recap.days":
        "ngày có chơi",
    "recap.records":
        "kỷ lục mới",
    "recap.newGames":
        "game mới thử",
    "recap.streak":
        "ngày chuỗi hiện tại",
    "recap.topGame":
        "Chơi nhiều nhất",
    "recap.improved":
        "Tiến bộ nhất: {skill} (+{n})",
    "recap.yearTitle":
        "Năm {year} của bạn",
    "recap.yearOpen":
        "Mở đến 15/2 — kịp khoe trong dịp Tết.",
    "recap.gamesPlayed":
        "game đã chơi",
    "recap.longest":
        "ngày chuỗi dài nhất",
    "recap.topGames":
        "Game chơi nhiều nhất",
    "recap.topSkill":
        "Kỹ năng nổi bật: {skill}",
    "recap.cardAlt":
        "Thẻ tổng kết năm {year}",
    "recap.download":
        "Tải ảnh",
    "recap.share":
        "Chia sẻ",
    "recap.shareText":
        "Năm {year} của mình trên Game9K: {rounds} lượt, {games} game. Còn bạn?",
    "recap.publicNote":
        "Ảnh chia sẻ không có thời gian chơi và điểm kỹ năng.",
    "recap.signInToShare":
        "Đăng nhập để chia sẻ tổng kết năm.",
    "quality.trial":
        "Đang thử",
    "quality.badgeLabel":
        "Điểm chất lượng {q}. Vì sao game này lên kệ",
    "quality.trialLabel":
        "Game đang chạy thử. Vì sao game này lên kệ",
    "quality.sheetTitle":
        "Vì sao game này lên kệ",
    "quality.sheetIntro":
        "Q (0–100) tính mỗi đêm từ cách mọi người chơi game này trong 28 ngày, so với cả kho.",
    "quality.trialBody":
        "Game này chưa đủ 200 lượt mở trong 28 ngày để có điểm Q. Trong thời gian chạy thử, game vẫn qua đủ các cổng pháp lý, an toàn và kỹ thuật như mọi game trên kệ.",
    "quality.E":
        "Sức hút",
    "quality.D":
        "Phát triển bản thân",
    "quality.S":
        "Xã hội & lan truyền",
    "quality.T":
        "Kỹ thuật",
    "quality.P":
        "Trau chuốt & vui",
    "quality.M":
        "Sức khỏe kinh tế",
    "quality.E.hint":
        "Thời gian và số lượt mỗi người, tỷ lệ quay lại hôm sau",
    "quality.S.hint":
        "Số lần chia sẻ trên 1.000 lượt mở, có thẻ kết quả",
    "quality.P.hint":
        "Điểm của hội đồng tuyển chọn",
    "quality.neutral":
        "Chưa đo: tạm tính giá trị trung tính",
    "quality.weight":
        "trọng số {w}%",
    "quality.close":
        "Đóng",
    "reminder.label":
        "Nhắc thử thách hằng ngày",
    "reminder.help":
        "Từ 19:00, nếu hôm nay bạn chưa chơi, một dòng nhắc nhỏ hiện trong app. Không email, không thông báo đẩy. Lưu trên thiết bị này.",
    "reminder.off":
        "Tắt nhắc",
    "pin.add":
        "Ghim kỷ lục",
    "pin.remove":
        "Bỏ ghim",
    "pin.done":
        "Đã ghim lên hồ sơ.",
    "pin.limit":
        "Đã ghim đủ 3 game. Bỏ ghim một game trước.",
    "pin.noRecord":
        "Chưa có kỷ lục đã đồng bộ cho game này. Thử lại sau giây lát.",
    "pin.error":
        "Không ghim được. Thử lại sau.",
    "profile.highlights":
        "Thành tích",
    "profile.level":
        "Cấp độ",
    "profile.longestStreak":
        "ngày chuỗi dài nhất",
    "profile.gamesPlayed":
        "game đã chơi",
    "profile.pinned":
        "Kỷ lục được ghim",
    "profile.points":
        "{n} điểm",
    "play.removedTitle":
        "Game đã gỡ",
    "play.removedText":
        "Game9K không có game bài và game mang yếu tố cá cược. Bạn thử một game khác nhé.",
    "play.showMore":
        "Xem thêm",
    "event.xmas.title":
        "Giáng Sinh 2026",
    "event.xmas.subtitle":
        "14 ngày, mỗi ngày một game mùa đông, từ 18/12 đến 31/12. Chơi cùng nhóm bạn và nhận huy hiệu Giáng Sinh 2026.",
    "event.phase.upcoming":
        "Còn {n} ngày nữa bắt đầu",
    "event.phase.live":
        "Đang diễn ra",
    "event.phase.ended":
        "Đã kết thúc",
    "event.today":
        "Thử thách hôm nay",
    "event.todayDone":
        "Xong rồi! +100 điểm sự kiện. Hẹn bạn ngày mai.",
    "event.calendar":
        "Lịch 14 ngày",
    "event.locked":
        "Chưa mở",
    "event.points":
        "{n} điểm",
    "event.myScore":
        "Điểm của bạn",
    "event.daysDone":
        "{n}/{total} ngày hoàn thành",
    "event.badgeProgress":
        "Hoàn thành thử thách {target} ngày để nhận huy hiệu Giáng Sinh 2026",
    "event.badgeEarned":
        "Bạn đã có huy hiệu Giáng Sinh 2026",
    "event.rules.title":
        "Cách tính điểm",
    "event.rules.challenge":
        "Hoàn thành thử thách trong ngày: +100 điểm",
    "event.rules.rounds":
        "Mỗi lượt chơi trong ngày: +10 điểm, tối đa +50 mỗi ngày",
    "event.rules.fair":
        "Không giải thưởng, không mất phí, không cá cược. Điểm chỉ để so với nhóm bạn.",
    "event.boards":
        "Bảng nhóm bạn",
    "event.boards.signIn":
        "Đăng nhập để xem bảng xếp hạng với nhóm bạn",
    "event.boards.empty":
        "Bạn chưa có nhóm bạn nào. Tạo nhóm và rủ bạn cùng chơi.",
    "event.boards.create":
        "Tạo nhóm bạn",
    "event.boards.paused":
        "Đang tạm dừng chia sẻ",
    "event.boards.you":
        "bạn",
    "event.banner.upcoming":
        "Giáng Sinh 2026 bắt đầu sau {n} ngày: 14 ngày, 14 game mùa đông",
    "event.banner.live":
        "Giáng Sinh 2026 đang diễn ra: ngày {day}/{total}",
    "event.banner.cta":
        "Xem sự kiện",
    "event.ended.note":
        "Sự kiện đã kết thúc. Cảm ơn bạn đã chơi cùng Game9K!",
    "event.error":
        "Chưa tải được sự kiện. Thử lại sau ít phút.",
    "badge.christmas2026.name":
        "Giáng Sinh 2026",
    "badge.christmas2026.desc":
        "Hoàn thành thử thách {target} ngày trong sự kiện Giáng Sinh 2026",
    "adm.tabGrowth":
        "Lan truyền",
    "growth.weekly":
        "Hệ số K theo tuần",
    "growth.kTarget":
        "Mục tiêu K giai đoạn 1: {low}–{high}",
    "growth.week":
        "Tuần",
    "growth.active":
        "Người chơi hoạt động",
    "growth.shareClicks":
        "Lượt chia sẻ",
    "growth.invitesPerActive":
        "Lời mời/người",
    "growth.firstPlays":
        "Người mới chơi từ link",
    "growth.conversion":
        "Chuyển đổi",
    "growth.kStrict":
        "K chặt",
    "growth.channels":
        "Phễu chia sẻ theo kênh (8 tuần)",
    "growth.channel":
        "Kênh",
    "growth.links":
        "Link tạo ra",
    "growth.opens":
        "Lượt mở link",
    "growth.qualified":
        "Quay lại ngày khác",
    "growth.retention":
        "Tỷ lệ quay lại D1 / D7 / D30",
    "growth.retentionNote":
        "Người chơi mới trong 90 ngày qua; số trong ngoặc là số người đã đủ ngày để tính.",
    "growth.bySource":
        "Theo nguồn",
    "growth.byGame":
        "Theo game chơi đầu tiên",
    "growth.source.link":
        "Từ link chia sẻ",
    "growth.source.direct":
        "Tự vào",
    "growth.players":
        "Người chơi",
    "growth.empty":
        "Chưa có dữ liệu.",
    "growth.error":
        "Chưa tải được số liệu lan truyền.",
    "reviewPrompt.text":
        "Bạn đã chơi {game} 3 lượt. Cho game này mấy sao?",
    "reviewPrompt.guest":
        "Đăng nhập để đánh giá game này và giúp người khác chọn game hay.",
    "reviewPrompt.write":
        "Viết đánh giá",
    "nav.pcConsole":
        "Game PC/console",
    "pc.title":
        "Game PC/console",
    "pc.lead":
        "Theo dõi game PC/console bạn đang chơi hoặc định chơi, và so sánh giá trước khi mua.",
    "pc.searchPlaceholder":
        "Tìm game PC/console…",
    "pc.popular":
        "Đang được quan tâm",
    "gamepage.foldInfo":
        "Thông tin",
    "gamepage.foldAbout":
        "Giới thiệu",
    "gamepage.foldRelated":
        "Game liên quan",
    "roadmap.item.4.0.0.title":
        "Giai đoạn 1 · Chơi ngay, tiến bộ, rủ bạn",
    "roadmap.item.4.0.0.description":
        "Game9K cho mọi người chơi: mở là chơi, thấy rõ mình tiến bộ, và rủ bạn qua một đường link.",
    "roadmap.item.4.0.0.features.1":
        "Hơn 1.500 game chơi ngay, tuyển chọn bằng điểm chất lượng Q",
    "roadmap.item.4.0.0.features.2":
        "Thẻ kết quả, kỷ lục và thách đấu bạn bè qua link",
    "roadmap.item.4.0.0.features.3":
        "Thử thách hằng ngày và chuỗi ngày có ngày nghỉ",
    "roadmap.item.4.0.0.features.4":
        "Cấp độ, XP, huy hiệu và hồ sơ 6 kỹ năng",
    "roadmap.item.4.0.0.features.5":
        "Nhóm bạn: chuỗi ngày và bảng điểm chung",
    "roadmap.item.4.0.0.features.6":
        "Tổng kết tuần và năm, có thẻ để chia sẻ",
    "roadmap.item.4.0.0.features.7":
        "Đăng nhập Zalo; tiến trình chơi khách được giữ khi đăng nhập",
    "roadmap.item.4.0.0.features.8":
        "Sự kiện Giáng Sinh 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Chia sẻ qua Zalo trước tiên; đo hệ số lan truyền K mỗi tuần",
    "roadmap.item.4.0.0.improvements.2":
        "Giới hạn giờ chơi cho người dưới 18 tuổi trên mọi thiết bị",
    "roadmap.item.4.0.0.improvements.3":
        "Gọn hơn trên điện thoại: tấm trượt, accordion, tải dần",
    "roadmap.item.4.0.0.fixes.1":
        "Gỡ toàn bộ game bài và game cá cược",
    "roadmap.item.5.0.0.title":
        "Giai đoạn 2 · Mở cho studio game",
    "roadmap.item.5.0.0.description":
        "Studio game Việt nộp game, xem số liệu và nhận doanh thu; gói Plus cho người chơi muốn ủng hộ.",
    "roadmap.item.5.0.0.features.1":
        "Cổng Studio: nộp game, studio nhận 65% doanh thu trên lưu lượng Game9K",
    "roadmap.item.5.0.0.features.2":
        "Bảng số liệu cho studio và thử nghiệm mềm trước khi lên kệ",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: hỗ trợ studio, giải ngân theo mốc",
    "roadmap.item.5.0.0.features.4":
        "Gói Game9K Plus: bỏ quảng cáo và giữ lịch sử đầy đủ",
    "roadmap.item.5.0.0.features.5":
        "Thông báo đẩy cho thử thách hằng ngày (tự chọn bật)",
    "roadmap.item.5.0.0.improvements.1":
        "Phòng chơi chung qua link, sau khi có ý kiến luật sư",
    "roadmap.item.6.0.0.title":
        "Giai đoạn 3 · Game9K cho doanh nghiệp",
    "roadmap.item.6.0.0.description":
        "Đưa kho game đã tuyển chọn vào ứng dụng của đối tác (ví, ngân hàng, nhà mạng).",
    "roadmap.item.6.0.0.features.1":
        "Bản white-label cho 1–2 đối tác thử đầu tiên",
    "roadmap.item.6.0.0.features.2":
        "Trang Game9K cho doanh nghiệp công khai",
    "about.reasonsTitle":
        "10 lý do chơi trên Game9K",
    "about.reason1Title":
        "Tiếng Việt từ gốc",
    "about.reason1Text":
        "Giao diện, tìm kiếm và hướng dẫn bằng tiếng Việt, kèm 11 ngôn ngữ khác.",
    "about.reason2Title":
        "Game mở nhanh được ưu tiên",
    "about.reason2Text":
        "Thời gian tải được đo và tính vào điểm chất lượng; game chậm tự xuống kệ.",
    "about.reason3Title":
        "Làm cho điện thoại trước",
    "about.reason3Text":
        "Không cần cài đặt; trang tải dần, nút to, form mở dạng tấm trượt từ đáy.",
    "about.reason4Title":
        "Kệ game tuyển chọn, điểm công khai",
    "about.reason4Text":
        "Mỗi game có điểm Q; bấm vào để xem vì sao game được lên kệ.",
    "about.reason5Title":
        "Thấy mình tiến bộ",
    "about.reason5Text":
        "Cấp độ, kỷ lục, 6 kỹ năng, chuỗi ngày và tổng kết năm, gom từ mọi game bạn chơi.",
    "about.reason6Title":
        "Rủ bạn qua Zalo",
    "about.reason6Text":
        "Gửi thẻ kết quả hoặc link thách đấu; nhóm bạn có chuỗi ngày và bảng điểm chung.",
    "about.reason7Title":
        "Mỗi ngày một thử thách",
    "about.reason7Text":
        "Thử thách hằng ngày, chuỗi ngày có ngày nghỉ, và sự kiện theo mùa như Giáng Sinh.",
    "about.reason8Title":
        "Đúng luật Việt Nam",
    "about.reason8Text":
        "Giới hạn giờ chơi cho người dưới 18 tuổi; không game bài, không cá cược.",
    "about.reason9Title":
        "Chơi ngay, tài khoản để sau",
    "about.reason9Text":
        "Tiến trình lưu trên máy bạn; đăng nhập Zalo khi muốn giữ nó trên mọi thiết bị.",
    "about.reason10Title":
        "Minh bạch, không câu người dùng bằng tiền",
    "about.reason10Text":
        "Công thức tuyển chọn công khai; không thưởng tiền cho giới thiệu, không số người dùng ảo.",
    "adm.tabCuration":
        "Duyệt game",
    "cur.shelf.FEATURED":
        "Nổi bật",
    "cur.shelf.SHELF":
        "Trên kệ",
    "cur.shelf.TRIAL":
        "Đang thử",
    "cur.shelf.HIDDEN":
        "Tạm ẩn",
    "cur.shelf.REMOVED":
        "Đã gỡ",
    "cur.all":
        "Tất cả",
    "cur.search":
        "Tìm theo tên game…",
    "cur.snapshot":
        "Điểm Q tính ngày {date}",
    "cur.loadError":
        "Không tải được danh sách.",
    "cur.empty":
        "Không có game nào khớp.",
    "cur.page":
        "Trang {page}/{pages}",
    "cur.prev":
        "Trước",
    "cur.next":
        "Sau",
    "cur.sessions":
        "{n} lượt tải / 28 ngày",
    "cur.colShelf":
        "Kệ",
    "cur.colAge":
        "Độ tuổi",
    "cur.ageAll":
        "Mọi lứa tuổi",
    "cur.colSkill1":
        "Kỹ năng chính",
    "cur.colSkill2":
        "Kỹ năng phụ",
    "cur.noSkill":
        "Không có",
    "cur.colPanel":
        "Điểm hội đồng P (0–100)",
    "cur.reason":
        "Lý do (lưu cho đội quản trị)",
    "cur.save":
        "Lưu",
    "cur.saved":
        "Đã lưu",
    "cur.error":
        "Không lưu được",
    "cur.reasonRequired":
        "Cần ghi lý do khi ẩn hoặc gỡ game",
};

const en: Catalogue = {
    "nav.home":
        "Home",
    "nav.search":
        "Search",
    "nav.openSearch":
        "Open search",
    "nav.closeSearch":
        "Close search",
    "nav.menu":
        "Menu",
    "nav.searchPlaceholder":
        "Search games...",
    "nav.signIn":
        "Sign In",
    "nav.language":
        "Language",
    "nav.languageChange":
        "Change language",
    "theme.enableLight":
        "Enable light mode",
    "theme.enableDark":
        "Enable dark mode",
    "footer.navigation":
        "Navigation",
    "footer.legal":
        "Legal",
    "footer.about":
        "About",
    "footer.terms":
        "Terms of Service",
    "footer.privacy":
        "Privacy Policy",
    "footer.aboutGame9K":
        "About Game9K",
    "footer.roadmap":
        "Roadmap",
    "footer.rights":
        "All rights reserved.",
    "footer.poweredBy":
        "Games data is powered by",
    "home.title":
        "Game9K",
    "home.trending":
        "Trending Now",
    "home.bestOf2024":
        "Best of 2026",
    "home.recentlyReleased":
        "Recently Released",
    "home.comingSoon":
        "Coming Soon",
    "home.unavailableTitle":
        "Game catalog is temporarily unavailable",
    "home.unavailableText":
        "We couldn't reach the game data provider. The rest of the site works normally — please try again in a few minutes.",
    "games.none":
        "No games found",
    "intro.subtitle":
        "**A to-do list of games \"worth playing\"** you already own or plan to play but have not had time to start or finish. It helps you **manage your personal library** and decide which game comes first and which comes later, so your list never feels overwhelming or gets forgotten. Most useful **before or while** you play (track progress: Not started, Playing, Completed, Paused).",
    "intro.joinGamers":
        "Join the gamer community",
    "intro.openBacklog":
        "Open my to-do list",
    "intro.f1Title":
        "Your \"worth playing\" to-do list",
    "intro.f1Text":
        "Organize your ever-growing collection of games with ease",
    "intro.f2Title":
        "Track Progress",
    "intro.f2Text":
        "Monitor your gaming journey and completion status",
    "intro.f3Title":
        "Discover Games",
    "intro.f3Text":
        "Find your next favorite game from our extensive database",
    "intro.f4Title":
        "XP & Family",
    "intro.f4Text":
        "Earn XP, level up, and play together in a shared family",
    "intro.f5Title":
        "Connect with Players",
    "intro.f5Text":
        "Share your gaming experiences with the community",
    "intro.f6Title":
        "Game Reviews",
    "intro.f6Text":
        "Read and write reviews to help other gamers decide",
    "intro.gamesInDatabase":
        "Arcade games",
    "intro.priceMonitoring":
        "Play anytime, anywhere",
    "intro.free":
        "Free",
    "intro.forever":
        "Forever",
    "signIn.title":
        "Welcome to Game9K",
    "signIn.join":
        "Join our gaming community",
    "signIn.google":
        "Sign in with Google",
    "signIn.discord":
        "Sign in with Discord",
    "signIn.backHome":
        "Back to home",
    "signIn.discordUnavailable":
        "Discord is not configured on Game9K yet. Please sign in with Google.",
    "signIn.failed":
        "Sign-in failed. Please try again.",
    "signIn.moreSoon":
        "More sign-in methods coming soon!",
    "signIn.featureProgress":
        "Track your gaming progress",
    "signIn.featureDiscover":
        "Discover new games",
    "signIn.featureShare":
        "Share your gaming journey",
    "status.played":
        "Completed",
    "status.playing":
        "Playing",
    "status.dropped":
        "Paused",
    "status.planToPlay":
        "Not started",
    "status.set":
        "Set as",
    "status.remove":
        "Click to remove status",
    "search.title":
        "Search Games",
    "search.placeholder":
        "Search for games, genres, or themes...",
    "search.button":
        "Search",
    "search.resultsFor":
        "{count} results for “{term}”",
    "search.searchingFor":
        "Still looking for results for “{term}”",
    "search.filtersActive":
        "{count} filters active",
    "search.filters":
        "Filters",
    "search.openFilters":
        "Open Filters",
    "search.applyFilters":
        "Apply Filters",
    "search.noResultsLine":
        "Search finished — no games match “{term}” yet",
    "search.noGamesTitle":
        "No results yet",
    "search.noGamesText":
        "No games match “{term}”. Try another keyword, or clear some filters.",
    "search.clear":
        "Clear Search",
    "search.startTitle":
        "Start Your Search",
    "search.startText":
        "Enter a game name, genre, or theme to discover amazing games.",
    "filters.genres":
        "Genres",
    "filters.themes":
        "Themes",
    "filters.platforms":
        "Platforms",
    "filters.perspectives":
        "Perspectives",
    "filters.gameModes":
        "Game Modes",
    "profile.memberSince":
        "Member since {date}",
    "profile.allStatuses":
        "All",
    "profile.games":
        "Games",
    "profile.reviews":
        "Reviews",
    "profile.searchPlaceholder":
        "Search games...",
    "profile.noGamesYetTitle":
        "No Games Yet",
    "profile.noGamesYetText":
        "This user hasn't added any games to their collection yet.",
    "profile.noGamesFoundTitle":
        "No Games Found",
    "profile.noGamesFoundSearch":
        "No games found for “{term}” in {category}.",
    "profile.noGamesInCategory":
        "No games in {category} yet.",
    "profile.loadingGames":
        "Loading games...",
    "profile.previous":
        "Previous",
    "profile.next":
        "Next",
    "profile.pageOf":
        "Page {page} of {total}",
    "profile.suspended":
        "Account Suspended",
    "profile.suspendedText":
        "This user has been banned and cannot access the site.",
    "profile.unknown":
        "Unknown",
    "settings.title":
        "Profile Settings",
    "settings.displayName":
        "Display Name",
    "settings.displayNamePlaceholder":
        "Enter your display name",
    "settings.displayNameHelp":
        "This is how your name will appear to other users",
    "settings.username":
        "Username",
    "settings.usernamePlaceholder":
        "Enter your username",
    "settings.usernameAvailable":
        "Username is available",
    "settings.usernameTaken":
        "Username is already taken",
    "settings.usernameHelp":
        "Must be 3-255 characters. Only letters, numbers, underscores (_), and hyphens (-) are allowed. No spaces.",
    "settings.bio":
        "Bio",
    "settings.bioPlaceholder":
        "Tell others about yourself...",
    "settings.bioCounter":
        "{count}/500 characters",
    "settings.publicProfile":
        "Make my profile public",
    "settings.publicProfileHelp":
        "When enabled, other users can view your profile and game collection",
    "settings.publicReviews":
        "Make all my reviews public",
    "settings.publicReviewsHelp":
        "When on, other people can read the reviews you write on game pages. When off, only you and administrators can see them — independent of the profile setting above.",
    "settings.save":
        "Save Changes",
    "settings.saving":
        "Saving...",
    "settings.loading":
        "Loading...",
    "settings.updated":
        "Profile updated successfully!",
    "settings.updateFailed":
        "Failed to update profile",
    "settings.updateError":
        "An error occurred while updating your profile",
    "settings.invalidUsername":
        "Invalid username format",
    "settings.invalidResponse":
        "Server error: Invalid response format",
    "error.title":
        "Something went wrong!",
    "error.text":
        "We encountered an unexpected error: {name}",
    "error.retry":
        "Try Again",
    "error.or":
        "or",
    "error.home":
        "Go back to Home",
    "notFound.title":
        "404 - Page Not Found",
    "notFound.text":
        "Sorry, we couldn't find the page you're looking for.",
    "roadmap.title":
        "Game9K Roadmap",
    "roadmap.subtitle":
        "Track the evolution of Game9K through our chronological updates. From the initial release to upcoming planned features.",
    "roadmap.statusCompleted":
        "Completed",
    "roadmap.statusInProgress":
        "In Progress",
    "roadmap.statusPlanned":
        "Planned",
    "roadmap.categoryMajor":
        "Major",
    "roadmap.categoryMinor":
        "Minor",
    "roadmap.categoryPatch":
        "Patch",
    "roadmap.newFeatures":
        "New Features",
    "roadmap.improvements":
        "Improvements",
    "roadmap.fixes":
        "Fixes",
    "roadmap.contribute":
        "Want to contribute to Game9K development?",
    "roadmap.item.3.0.0.title":
        "Future Features",
    "roadmap.item.3.0.0.description":
        "Planned features for the next major version.",
    "roadmap.item.3.0.0.features.1":
        "Social features and friend system",
    "roadmap.item.3.0.0.features.2":
        "Export your game to-do list to a file",
    "roadmap.item.3.0.0.features.3":
        "Custom achievements system",
    "roadmap.item.3.0.0.features.4":
        "Integration with more gaming platforms",
    "roadmap.item.3.0.0.features.5":
        "Advanced game analytics and statistics",
    "roadmap.item.3.0.0.features.6":
        "Custom tags system",
    "roadmap.item.3.0.0.features.7":
        "Game recommendations based on preferences",
    "roadmap.item.3.0.0.features.8":
        "XP/HP and daily streak system (gamification)",
    "roadmap.item.3.0.0.features.9":
        "Family corner: a parent view alongside the player progress",
    "roadmap.item.3.0.0.improvements.1":
        "Enhanced user dashboard with personalized insights",
    "roadmap.item.3.0.0.improvements.2":
        "Improved mobile experience",
    "roadmap.item.3.0.0.improvements.3":
        "Advanced filtering and search capabilities",
    "roadmap.item.2.0.0.title":
        "Complete Platform Remaster",
    "roadmap.item.2.0.0.description":
        "Major redesign and feature expansion with comprehensive user management and review system.",
    "roadmap.item.2.0.0.features.1":
        "Complete design remasterization with modern UI/UX",
    "roadmap.item.2.0.0.features.2":
        "Advanced review system with text reviews and 1-5 star ratings",
    "roadmap.item.2.0.0.features.3":
        "Comprehensive administration dashboard",
    "roadmap.item.2.0.0.features.4":
        "User reporting system for reviews and profiles",
    "roadmap.item.2.0.0.features.5":
        "New authentication methods: Discord and Steam integration",
    "roadmap.item.2.0.0.features.6":
        "Enhanced user profile system with biography and privacy settings",
    "roadmap.item.2.0.0.features.7":
        "Public/private profile options",
    "roadmap.item.2.0.0.features.8":
        "User review history in profiles",
    "roadmap.item.2.0.0.features.9":
        "Admin ticket system for managing reports",
    "roadmap.item.2.0.0.features.10":
        "User ban/suspension system",
    "roadmap.item.2.0.0.features.11":
        "Updated Terms of Service and Privacy Policy",
    "roadmap.item.2.0.0.features.12":
        "New roadmap page for platform evolution tracking",
    "roadmap.item.2.0.0.improvements.1":
        "Simplified to-do list system with only 4 possible states",
    "roadmap.item.2.0.0.improvements.2":
        "Streamlined game status selection process",
    "roadmap.item.2.0.0.improvements.3":
        "Direct status selection from game cards without opening game page",
    "roadmap.item.2.0.0.improvements.4":
        "Remastered user profile with comprehensive editing options",
    "roadmap.item.2.0.0.improvements.5":
        "Enhanced home page with better onboarding for new users",
    "roadmap.item.2.0.0.improvements.6":
        "Improved navigation and user experience",
    "roadmap.item.2.0.0.improvements.7":
        "Better mobile responsiveness",
    "roadmap.item.2.0.0.improvements.8":
        "Optimized performance and loading times",
    "roadmap.item.2.0.0.fixes.1":
        "Resolved various UI inconsistencies",
    "roadmap.item.2.0.0.fixes.2":
        "Fixed authentication edge cases",
    "roadmap.item.2.0.0.fixes.3":
        "Improved error handling and user feedback",
    "roadmap.item.2.0.0.fixes.4":
        "Database optimization for better performance",
    "roadmap.item.1.0.0.title":
        "Real-time Price Comparison Release",
    "roadmap.item.1.0.0.description":
        "Official release featuring real-time price comparison and significant user experience improvements.",
    "roadmap.item.1.0.0.features.1":
        "Real-time price comparison system",
    "roadmap.item.1.0.0.features.2":
        "Success and error notification system",
    "roadmap.item.1.0.0.features.3":
        "Default user image template",
    "roadmap.item.1.0.0.features.4":
        "Server-side user data fetching",
    "roadmap.item.1.0.0.improvements.1":
        "Improved game status update modal interface",
    "roadmap.item.1.0.0.improvements.2":
        "Profile page and user menu improvements",
    "roadmap.item.1.0.0.improvements.3":
        "Performance optimization with server-side fetching",
    "roadmap.item.1.0.0.fixes.1":
        "Cleanup of unnecessary files",
    "roadmap.item.1.0.0.fixes.2":
        "UI and responsiveness fixes",
    "roadmap.item.beta-6.title":
        "Legal and Policies",
    "roadmap.item.beta-6.description":
        "Addition of legal pages and privacy policies.",
    "roadmap.item.beta-6.features.1":
        "Terms of Service",
    "roadmap.item.beta-6.features.2":
        "Privacy Policy",
    "roadmap.item.beta-6.features.3":
        "Developer information in footer",
    "roadmap.item.beta-6.improvements.1":
        "Better legal navigation structure",
    "roadmap.item.beta-6.improvements.2":
        "Complete footer information",
    "roadmap.item.beta-5.title":
        "Game Management System",
    "roadmap.item.beta-5.description":
        "Complete game status management system implementation.",
    "roadmap.item.beta-5.features.1":
        "API to get game status by user",
    "roadmap.item.beta-5.features.2":
        "IGDB data integration for game listings",
    "roadmap.item.beta-5.features.3":
        "Reusable game card component",
    "roadmap.item.beta-5.features.4":
        "Pagination system for game lists",
    "roadmap.item.beta-5.improvements.1":
        "Optimized rate limiting (60 requests/minute)",
    "roadmap.item.beta-5.improvements.2":
        "Better component organization",
    "roadmap.item.beta-5.fixes.1":
        "Deploy fixes and image configuration",
    "roadmap.item.beta-5.fixes.2":
        "Database query optimization",
    "roadmap.item.beta-4.title":
        "User Profile System",
    "roadmap.item.beta-4.description":
        "Complete user profile system implementation.",
    "roadmap.item.beta-4.features.1":
        "User profile pages",
    "roadmap.item.beta-4.features.2":
        "Unique username system",
    "roadmap.item.beta-4.features.3":
        "Personalized home page",
    "roadmap.item.beta-4.features.4":
        "User settings page",
    "roadmap.item.beta-4.improvements.1":
        "Improved login interface",
    "roadmap.item.beta-4.improvements.2":
        "Better navigation experience",
    "roadmap.item.beta-4.fixes.1":
        "Settings page build fixes",
    "roadmap.item.beta-4.fixes.2":
        "Authentication validation in all routes",
    "roadmap.item.beta-3.title":
        "Prisma Migration",
    "roadmap.item.beta-3.description":
        "Complete database system migration to Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Complete Prisma ORM integration",
    "roadmap.item.beta-3.features.2":
        "Optimized database schema",
    "roadmap.item.beta-3.features.3":
        "NextAuth.js adapters with Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Better database connection management",
    "roadmap.item.beta-3.improvements.2":
        "Optimized queries for performance",
    "roadmap.item.beta-3.fixes.1":
        "Prisma deploy issues fixes",
    "roadmap.item.beta-3.fixes.2":
        "Authentication validation in API routes",
    "roadmap.item.beta-2.title":
        "Performance and UI Improvements",
    "roadmap.item.beta-2.description":
        "Performance optimizations and user interface improvements.",
    "roadmap.item.beta-2.improvements.1":
        "Replaced img tags with Next.js Image for better performance",
    "roadmap.item.beta-2.improvements.2":
        "Improved empty results component",
    "roadmap.item.beta-2.improvements.3":
        "Database connection optimization",
    "roadmap.item.beta-2.fixes.1":
        "Deploy fixes and IGDB proxy configuration",
    "roadmap.item.beta-2.fixes.2":
        "Auto-fill game status modal",
    "roadmap.item.beta-1.title":
        "Initial Beta Release",
    "roadmap.item.beta-1.description":
        "Initial beta version of Game9K with basic authentication and navigation features.",
    "roadmap.item.beta-1.features.1":
        "Basic Google OAuth authentication system",
    "roadmap.item.beta-1.features.2":
        "Responsive navbar with basic navigation",
    "roadmap.item.beta-1.features.3":
        "Game search system integrated with IGDB API",
    "roadmap.item.beta-1.features.4":
        "Game details page",
    "roadmap.item.beta-1.features.5":
        "Game status update system",
    "about.title":
        "About Game9K",
    "about.subtitle":
        "An instant-play game portal for everyone: open and play, see yourself improve, bring your friends.",
    "about.missionTitle":
        "Our Mission",
    "about.missionP1":
        "Game9K picks the best web games so you can play right away on a phone or computer, with nothing to install and no account needed.",
    "about.missionP2":
        "Every round counts: your records, streak and skills grow across every game, and one link is all it takes to bring friends along.",
    "about.communityTitle":
        "Community-Driven",
    "about.communityP1":
        "But Game9K is more than just a personal tracker; it's a community-driven platform built by players, for players.",
    "about.communityP2":
        "Whether you're looking to discover new titles, categorize your existing collection, or share your game lists with friends, Game9K has you covered. Our goal is to bring gamers together, fostering a space where you can share your gaming experiences and discover new ones.",
    "about.offerTitle":
        "What We Offer",
    "about.offer1Title":
        "Game Management",
    "about.offer1Text":
        "Organize your game collection with custom status tracking, progress monitoring, and personalized categories.",
    "about.offer2Title":
        "Discovery",
    "about.offer2Text":
        "Explore thousands of games with advanced search filters, trending titles, and personalized recommendations.",
    "about.offer3Title":
        "Community",
    "about.offer3Text":
        "Connect with fellow gamers, share your gaming journey, and discover new titles through community features.",
    "about.offer4Title":
        "Cross-Platform",
    "about.offer4Text":
        "Access your gaming library from anywhere with our responsive design that works on all devices.",
    "about.futureTitle":
        "Looking Forward",
    "about.futureP1":
        "Next, Game9K opens to Vietnamese game studios: submit games, see real numbers and keep most of the revenue.",
    "about.futureP2":
        "The full plan is on the Roadmap page. Have fun playing!",
    "about.contactTitle":
        "Get in Touch",
    "about.contactText":
        "Have suggestions, feedback, or just want to say hello? We'd love to hear from you!",
    "about.contactButton":
        "Contact Us",
    "nav.profile":
        "Profile",
    "nav.settings":
        "Settings",
    "nav.adminPanel":
        "Admin Panel",
    "nav.logout":
        "Logout",
    "settings.steamAccount":
        "Steam Account",
    "settings.steamLinked":
        "Steam linked successfully.",
    "settings.steamNotLinkedText":
        "Link your Steam account to sign in with Steam and use Steam-based features.",
    "settings.steamLink":
        "Link Steam",
    "settings.steamUnlink":
        "Unlink Steam",
    "settings.steamUnlinked":
        "Steam unlinked successfully.",
    "settings.steamLinkFailed":
        "Failed to link Steam account.",
    "settings.steamLinkError":
        "Unexpected error completing Steam linking.",
    "settings.steamUnlinkFailed":
        "Failed to unlink Steam.",
    "settings.steamUnlinkError":
        "Unexpected error unlinking Steam.",
    "settings.steamAlreadyLinked":
        "This Steam account is already linked to another account.",
    "gameinfo.ratings":
        "Ratings",
    "gameinfo.igdbCommunity":
        "IGDB Community",
    "gameinfo.igdbCritics":
        "IGDB Critics",
    "gameinfo.igdbRating":
        "IGDB Rating",
    "gameinfo.userReviews":
        "User Reviews",
    "gameinfo.gameDetails":
        "Game Details",
    "gameinfo.genres":
        "Genres",
    "gameinfo.themes":
        "Themes",
    "gameinfo.perspective":
        "Perspective",
    "gameinfo.gameModes":
        "Game Modes",
    "gameinfo.releaseDate":
        "Release Date",
    "gameinfo.platforms":
        "Platforms",
    "gameinfo.languageSupport":
        "Language Support",
    "gameinfo.filterLanguages":
        "Filter languages...",
    "gameinfo.noLanguages":
        "No languages found.",
    "gameinfo.involvedCompanies":
        "Involved Companies",
    "gameinfo.developer":
        "Developer",
    "gameinfo.porting":
        "Porting",
    "gameinfo.publisher":
        "Publisher",
    "gameinfo.supporting":
        "Supporting",
    "gameinfo.shareThisGame":
        "Share this game",
    "gamepage.summary":
        "Summary",
    "gamepage.story":
        "Story",
    "gamepage.bestDeals":
        "Best Deals",
    "gamepage.viewAllDeals":
        "View All {count} Deals",
    "gamepage.expandedGames":
        "Expanded Games",
    "gamepage.expansions":
        "Expansions",
    "gamepage.dlcs":
        "DLCs",
    "gamepage.bundles":
        "Bundles",
    "gamepage.remakes":
        "Remakes",
    "gamepage.remasters":
        "Remasters",
    "gamepage.parentGame":
        "Parent Game",
    "gamepage.standaloneExpansions":
        "Standalone Expansions",
    "gamepage.forks":
        "Forks",
    "gamepage.similarGames":
        "Similar Games",
    "reviews.title":
        "Reviews",
    "reviews.count":
        "{count} reviews for this game",
    "reviews.write":
        "Write Review",
    "reviews.loginToWrite":
        "Login to write a review",
    "reviews.emptyTitle":
        "Be the first to write a review!",
    "reviews.emptyText":
        "Share your opinion and help other players discover this game.",
    "reviews.loadingTitle":
        "Loading Reviews",
    "reviews.loadingText":
        "Fetching the latest reviews...",
    "reviews.errorTitle":
        "Error Loading Reviews",
    "reviews.tryAgain":
        "Try Again",
    "reviews.noneTitle":
        "No Reviews Yet",
    "reviews.noneText":
        "{username} hasn't written any reviews yet.",
    "reviews.updating":
        "Updating...",
    "reviews.sortDate":
        "Date",
    "reviews.sortRating":
        "Rating",
    "reviews.pageOf":
        "Page {page} of {total}",
    "reviews.previous":
        "Previous",
    "reviews.next":
        "Next",
    "reviews.edited":
        "edited",
    "reviews.noText":
        "No review text provided",
    "review.edit":
        "Edit",
    "review.delete":
        "Delete",
    "review.deleteAsAdmin":
        "Delete as Admin",
    "review.report":
        "Report",
    "review.ban":
        "Ban",
    "review.deleteTitle":
        "Delete Review",
    "review.cannotUndo":
        "This action cannot be undone",
    "review.deleteConfirm":
        "Are you sure you want to delete this review? This action is permanent and cannot be undone.",
    "review.deleteConfirmAdmin":
        "Are you sure you want to delete this review as administrator? This action is permanent and cannot be undone.",
    "review.showLess":
        "Show less",
    "review.showMore":
        "Show more",
    "review.reportTitle":
        "Report Review",
    "review.reportSubtitle":
        "Tell us why this review is inappropriate or abusive.",
    "review.reportReason":
        "Reason",
    "review.reportPlaceholder":
        "Describe the issue (e.g., harassment, hate speech, spam, etc.)",
    "review.reportSubmitted":
        "Report submitted. Thank you for helping keep the community safe.",
    "review.reportSubmit":
        "Submit Report",
    "review.reporting":
        "Reporting...",
    "review.banTitle":
        "Ban User",
    "review.banPermanent":
        "This action is permanent",
    "review.banConfirm":
        "Are you sure you want to ban the user {name}? This action will prevent the user from accessing any site functionality.",
    "review.banReasonLabel":
        "Ban reason:",
    "review.banReasonPlaceholder":
        "Write the ban reason...",
    "review.banning":
        "Banning...",
    "review.banAction":
        "Ban User",
    "review.banFailed":
        "Error banning user",
    "review.counter":
        "{count}/500 characters",
    "reviewform.editTitle":
        "Edit Review",
    "reviewform.writeTitle":
        "Write Review",
    "reviewform.editSubtitle":
        "Update your opinion about this game",
    "reviewform.writeSubtitle":
        "Share your opinion about this game",
    "reviewform.ratingLabel":
        "Rating *",
    "reviewform.opinionLabel":
        "Opinion (optional)",
    "reviewform.opinionPlaceholder":
        "Share your opinion about this game... (maximum 2000 characters)",
    "reviewform.opinionHelp":
        "Describe what you liked or disliked, game mechanics, graphics, story, etc.",
    "reviewform.publish":
        "Publish Review",
    "reviewform.update":
        "Update Review",
    "reviewform.saving":
        "Saving...",
    "reviewform.selectRating":
        "Please select a rating.",
    "share.text":
        "Check out {title} on Game9K!",
    "share.twitter":
        "Share on Twitter",
    "share.facebook":
        "Share on Facebook",
    "share.reddit":
        "Share on Reddit",
    "share.whatsapp":
        "Share on WhatsApp",
    "share.copy":
        "Copy link",
    "share.copied":
        "Link copied",
    "errors.gameNotFoundTitle":
        "UPS! Game Not Found",
    "errors.gameNotFoundText":
        "Sorry, we couldn't find the game you're looking for.",
    "errors.userNotFoundTitle":
        "UPS! User Not Found",
    "errors.userNotFoundText":
        "Sorry, we couldn't find the user you're looking for.",
    "errors.privateProfileTitle":
        "Private Profile",
    "errors.privateProfileText":
        "This profile is private and cannot be viewed.",
    "banned.title":
        "Account Suspended",
    "banned.text":
        "Your account has been suspended for violating the terms of use. You cannot access any site functionality.",
    "banned.contact":
        "If you believe this was an error, contact the support team.",
    "banned.signOut":
        "Sign Out",
    "adminView.title":
        "Admin View: This is a private profile",
    "adminView.text":
        "As an administrator, you can view all profiles regardless of privacy settings.",
    "legal.navTerms":
        "Terms of Service",
    "legal.navPrivacy":
        "Privacy Policy",
    "cancel":
        "Cancel",
    "review.close":
        "Close",
    "reviews.errorCreating":
        "Error creating review",
    "reviews.errorUpdating":
        "Error updating review",
    "reviews.errorDeleting":
        "Error deleting review",
    "reviews.pageLabel":
        "Page",
    "reviews.pageOfTail":
        "of {total}",
    "modal.trackProgress":
        "Track Your Progress",
    "modal.trackSubtitle":
        "Register your history with this game!",
    "modal.status":
        "Status",
    "modal.update":
        "Update Status",
    "modal.updating":
        "Updating...",
    "modal.updateSuccess":
        "Game status updated successfully",
    "modal.updateFailed":
        "Failed to update game status. Please try again.",
    "adm.pageTitle":
        "Admin Dashboard",
    "adm.pageSubtitle":
        "Manage users, reviews, and system settings",
    "adm.tabUsers":
        "User Management",
    "adm.tabReviews":
        "Review Management",
    "adm.tabReports":
        "Reports",
    "adm.tabStats":
        "System Statistics",
    "adm.tabSecurity":
        "Security Settings",
    "adm.tabAudit":
        "Audit Logs",
    "adm.loading":
        "Loading...",
    "adm.searchUsers":
        "Search users...",
    "adm.allRoles":
        "All Roles",
    "adm.roleUsers":
        "Users",
    "adm.roleAdmins":
        "Admins",
    "adm.allStatus":
        "All Status",
    "adm.statusActive":
        "Active",
    "adm.statusBanned":
        "Banned",
    "adm.usersFound":
        "{count} users found",
    "adm.adminBadge":
        "Admin",
    "adm.bannedBadge":
        "Banned",
    "adm.joined":
        "Joined {when}",
    "adm.reviewsCount":
        "{count} reviews",
    "adm.gamesCount":
        "{count} games",
    "adm.banUser":
        "Ban User",
    "adm.unbanUser":
        "Unban User",
    "adm.banTitle":
        "Ban User",
    "adm.banWillBan":
        "This will ban {name} permanently",
    "adm.banReasonLabel":
        "Ban Reason:",
    "adm.banReasonPlaceholder":
        "Enter the reason for banning this user...",
    "adm.banning":
        "Banning...",
    "adm.searchReviews":
        "Search reviews...",
    "adm.allRatings":
        "All Ratings",
    "adm.stars":
        "{count} Stars",
    "adm.allReviews":
        "All Reviews",
    "adm.edited":
        "Edited",
    "adm.original":
        "Original",
    "adm.reviewsFound":
        "{count} reviews found",
    "adm.reviewForGame":
        "Review for Game ID:",
    "adm.deleteReview":
        "Delete review",
    "adm.reports":
        "Reports",
    "adm.filterAll":
        "All",
    "adm.filterPending":
        "Pending",
    "adm.filterResolved":
        "Resolved",
    "adm.filterDismissed":
        "Dismissed",
    "adm.colReporter":
        "Reporter",
    "adm.colTarget":
        "Target",
    "adm.colReportedUser":
        "Reported User",
    "adm.colReason":
        "Reason",
    "adm.colStatus":
        "Status",
    "adm.colCreated":
        "Created",
    "adm.colNotes":
        "Notes",
    "adm.colActions":
        "Actions",
    "adm.noReports":
        "No reports found",
    "adm.openTarget":
        "Open target ↗",
    "adm.viewNotes":
        "View notes",
    "adm.resolve":
        "Resolve",
    "adm.dismiss":
        "Dismiss",
    "adm.total":
        "Total: {count}",
    "adm.prev":
        "Prev",
    "adm.next":
        "Next",
    "adm.pageOf":
        "Page {page} / {total}",
    "adm.resolveReport":
        "Resolve Report",
    "adm.dismissReport":
        "Dismiss Report",
    "adm.addNotes":
        "Add optional notes to document your decision.",
    "adm.resolutionNotes":
        "Resolution notes",
    "adm.resolutionPlaceholder":
        "Describe the action taken or provide context (optional)",
    "adm.charsCounter":
        "{count}/1000 characters",
    "adm.saving":
        "Saving...",
    "adm.notesTitle":
        "Resolution Notes",
    "adm.notesSubtitle":
        "Provided by the moderator when resolving/dismissing.",
    "adm.close":
        "Close",
    "adm.reportResolved":
        "Report resolved successfully",
    "adm.reportDismissed":
        "Report dismissed successfully",
    "adm.reportUpdateFailed":
        "Failed to update report",
    "adm.statsTitle":
        "System Statistics",
    "adm.statsSubtitle":
        "Overview of platform activity and user engagement",
    "adm.statsFailed":
        "Failed to load statistics",
    "adm.totalUsers":
        "Total Users",
    "adm.registeredUsers":
        "Registered users",
    "adm.activeUsers":
        "Active Users",
    "adm.nonBanned":
        "Non-banned users",
    "adm.bannedUsers":
        "Banned Users",
    "adm.suspendedAccounts":
        "Suspended accounts",
    "adm.totalReviews":
        "Total Reviews",
    "adm.allReviewsLabel":
        "All reviews",
    "adm.gamesTracked":
        "Games Tracked",
    "adm.gamesWithStatus":
        "Games with status",
    "adm.averageRating":
        "Average Rating",
    "adm.overallRating":
        "Overall rating",
    "adm.reviewsThisMonth":
        "Reviews This Month",
    "adm.newReviews":
        "New reviews",
    "adm.newUsersThisMonth":
        "New Users This Month",
    "adm.recentRegistrations":
        "Recent registrations",
    "adm.userActivity":
        "User Activity",
    "adm.activeVsBanned":
        "Active vs Banned Users",
    "adm.percentActive":
        "{value}% active",
    "adm.reviewActivity":
        "Review Activity",
    "adm.reviewsPerUser":
        "Reviews per User",
    "adm.avgSuffix":
        "avg",
    "adm.monthlyGrowth":
        "Monthly Growth",
    "adm.reviewsAdded":
        "+{count} reviews",
    "adm.securityTitle":
        "Security Settings",
    "adm.securitySubtitle":
        "Monitor and manage security features and test protection mechanisms",
    "adm.activeFeatures":
        "Active Security Features",
    "adm.securityTests":
        "Security Tests",
    "adm.expected":
        "Expected:",
    "adm.runTest":
        "Run Test",
    "adm.testing":
        "Testing...",
    "adm.recommendations":
        "Security Recommendations",
    "adm.f1Title":
        "XSS Protection",
    "adm.f1Desc":
        "DOMPurify sanitization for all user-generated content",
    "adm.f2Title":
        "Input Validation",
    "adm.f2Desc":
        "Server-side validation with Zod schemas",
    "adm.f3Title":
        "Role-Based Access Control",
    "adm.f3Desc":
        "Admin-only actions with server-side verification",
    "adm.f4Title":
        "User Banning System",
    "adm.f4Desc":
        "Complete account suspension with data cleanup",
    "adm.f5Title":
        "Content Sanitization",
    "adm.f5Desc":
        "Automatic removal of dangerous HTML/JavaScript",
    "adm.f6Title":
        "Session Management",
    "adm.f6Desc":
        "Secure authentication with NextAuth.js",
    "adm.featureStatus":
        "Active",
    "adm.t1Name":
        "XSS Script Injection",
    "adm.t1Desc":
        "Test for <script> tag injection",
    "adm.t1Expected":
        "Blocked and sanitized",
    "adm.t2Name":
        "JavaScript Protocol",
    "adm.t2Desc":
        "Test for javascript: protocol in links",
    "adm.t2Expected":
        "Protocol removed",
    "adm.t3Name":
        "Event Handlers",
    "adm.t3Desc":
        "Test for onclick, onerror handlers",
    "adm.t3Expected":
        "Event handlers removed",
    "adm.t4Name":
        "Iframe Injection",
    "adm.t4Desc":
        "Test for iframe tag injection",
    "adm.t4Expected":
        "Iframe tag removed",
    "adm.testPassed":
        "Test passed! Sanitized content: {content}",
    "adm.testFailed":
        "Test failed: {error}",
    "adm.testError":
        "Error running security test",
    "adm.r1Title":
        "Regular Security Audits",
    "adm.r1Desc":
        "Conduct periodic security reviews and penetration testing",
    "adm.r2Title":
        "Monitor User Activity",
    "adm.r2Desc":
        "Track suspicious patterns and unusual user behavior",
    "adm.r3Title":
        "Keep Dependencies Updated",
    "adm.r3Desc":
        "Regularly update all packages and dependencies",
    "adm.r4Title":
        "Backup Strategy",
    "adm.r4Desc":
        "Implement regular database backups and disaster recovery plans",
    "adm.auditTitle":
        "Audit Logs",
    "adm.auditSubtitle":
        "View all admin actions for security and compliance purposes",
    "adm.filterByAction":
        "Filter by action...",
    "adm.filterByAdminId":
        "Filter by admin ID (UUID format)...",
    "adm.invalidUuid":
        "Invalid UUID format. Expected: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "All Types",
    "adm.typeUser":
        "User",
    "adm.typeReview":
        "Review",
    "adm.typeSystem":
        "System",
    "adm.logsFound":
        "{count} logs found • Page {page} of {total}",
    "adm.labelAdmin":
        "Admin:",
    "adm.labelTarget":
        "Target:",
    "adm.labelDetails":
        "Details:",
    "adm.reportLoadFailed":
        "Failed to load reports",
    "adm.banError":
        "Error banning user",
    "adm.unbanError":
        "Error unbanning user",
    "adm.deleteReviewError":
        "Error deleting review",
    "adm.actionUserBanned":
        "User Banned",
    "adm.actionUserUnbanned":
        "User Unbanned",
    "adm.actionReviewDeleted":
        "Review Deleted",
    "adm.actionAdminLogin":
        "Admin Login",
    "adm.typeGame":
        "Game",
    "adm.previous":
        "Previous",
    "a11y.homeLink":
        "Go to home page",
    "a11y.profilePicture":
        "Profile picture",
    "a11y.userProfileImage":
        "{name} — profile image",
    "a11y.gameScreenshot":
        "Game screenshot",
    "a11y.screenshotIndex":
        "Game screenshot {index}",
    "a11y.prevScreenshots":
        "Previous screenshots",
    "a11y.nextScreenshots":
        "Next screenshots",
    "rating.clickToViewReviews":
        "Click to view reviews",
    "rating.reviewCount":
        "({count} reviews)",
    "rating.excellent":
        "Excellent",
    "rating.veryGood":
        "Very Good",
    "rating.good":
        "Good",
    "rating.regular":
        "Average",
    "rating.bad":
        "Poor",
    "search.loading":
        "Loading...",
    "search.minChars":
        "Please enter at least 3 characters to search.",
    "search.viewMore":
        "View more results...",
    "search.shortcut":
        "Shortcut: {key} + K",
    "search.arcadeTitle":
        "Instant-play games",
    "search.arcadeCount":
        "{count} instant-play games",
    "search.arcadeHeading":
        "Instant-play games ({count})",
    "search.plan.heading":
        "Personalized Game Plan",
    "search.plan.forTerm":
        "For: {term}",
    "search.plan.stage1":
        "Stage 1 — Warm-up & First Spark",
    "search.plan.stage1Desc":
        "5 min · easy start, the first screen is almost always winnable",
    "search.plan.stage2":
        "Stage 2 — Core Skills",
    "search.plan.stage2Desc":
        "10 min · games that embed the exact skills you target",
    "search.plan.stage3":
        "Stage 3 — Practice & Connection",
    "search.plan.stage3Desc":
        "5 min · a gentle mission, wrapped up with a shareable Highlight Card",
    "search.plan.stageMinutes":
        "{minutes} min",
    "search.plan.start":
        "Start Stage 1 now",
    "search.plan.share":
        "Share this plan",
    "search.plan.copied":
        "Link copied!",
    "search.plan.familyTipTitle":
        "Reflect:",
    "search.plan.familyTip":
        "Which challenge in today's games took the most patience?",
    "search.plan.empty":
        "Not enough signal to build a plan yet — try describing your goal more specifically.",
    "search.plan.badge":
        "Create a Game Plan from this description →",
    "search.plan.verseCard":
        "Light Card · {ref}",
    "search.plan.pick1":
        "Instant play, the first screen is almost always winnable",
    "search.plan.pick2":
        "Matches the exact skills in your description",
    "search.plan.pick3":
        "Warm and creative — a gentle close to the session",
    "search.plan.privacy":
        "Suggestions run on your device — no data leaves your phone.",
    "search.plan.progressChip":
        "{done}/{total} stages",
    "search.plan.continueStage":
        "Continue Stage {n}",
    "search.plan.completeTitle":
        "🎉 Journey complete!",
    "search.plan.completeSub":
        "{minutes} fun minutes — all 3 stages done.",
    "search.plan.actionTitle":
        "Live it out:",
    "search.plan.sendParents":
        "Send to a friend",
    "search.plan.backToPlan":
        "Back to plan",
    "search.plan.sharedLabel":
        "A friend shared this plan with you:",
    "search.plan.retrySearch":
        "Try describing again",
    "play.planBar.stage":
        "Stage {n}/3",
    "play.planBar.done":
        "Finished ✓",
    "play.planBar.back":
        "Back to plan",
    "nav.passport":
        "Passport",
    "passport.title":
        "Explorer Passport",
    "passport.subtitle":
        "{plans} journeys taken on this device",
    "passport.badgesTitle":
        "Badges",
    "passport.shield":
        "Weekly Shield — sick days cost nothing",
    "passport.xpNote":
        "XP Loyalty — spend it voting for the next virtuous game on the Launchpad",
    "passport.empty":
        "No journeys on this device yet — try creating a Game Plan!",
    "passport.cta":
        "Create a Game Plan",
    "passport.open":
        "View Passport",
    "passport.badge1Name":
        "First Spark",
    "passport.badge1Desc":
        "Complete your first journey (3/3 stages)",
    "passport.badge2Name":
        "Number Wizard",
    "passport.badge2Desc":
        "5 journeys with the Math axis",
    "passport.badge3Name":
        "Good Friend",
    "passport.badge3Desc":
        "5 journeys with the sharing & teamwork axis",
    "passport.badge4Name":
        "Good Listener",
    "passport.badge4Desc":
        "3 journeys with the listening axis (Lc 11,28)",
    "passport.badge5Name":
        "Creator",
    "passport.badge5Desc":
        "3 journeys with the creativity axis (St 1,27)",
    "passport.badge6Name":
        "Messenger",
    "passport.badge6Desc":
        "Share 10 plans with friends",
    "nav.playground":
        "Playground",
    "playground.title":
        "Curation Playground",
    "playground.subtitle":
        "Game9K Portal reviews games against 5 criteria — all on-device, straight from the catalogue.",
    "playground.stepOf":
        "Step {current}/{total}",
    "playground.criteriaTitle":
        "Portal criteria",
    "playground.c1":
        "Complete profile — title + description",
    "playground.c2":
        "Carries a skill or virtue axis",
    "playground.c3":
        "Safe image (HTTPS)",
    "playground.c4":
        "Sandbox-ready (HTTPS)",
    "playground.c5":
        "Description has real detail",
    "playground.score":
        "{passed}/5 criteria met",
    "playground.verdict":
        "Meets the Game9K Portal bar",
    "playground.verdictFail":
        "Below the bar — needs another look",
    "playground.next":
        "Next game",
    "playground.play":
        "Play now",
    "playground.note":
        "The criteria run on this very page — no API calls while viewing, no data leaves the device.",
    "pagination.prev":
        "Previous page",
    "pagination.next":
        "Next page",
    "pagination.page":
        "Page {n}",
    "search.igdbTitle":
        "Games on IGDB",
    "game.unknownName":
        "Unknown Name",
    "game.unknownCategory":
        "Unknown Category",
    "game.unknownGenre":
        "Unknown Genre",
    "game.unknownPlatforms":
        "Unknown Platforms",
    "game.unknownReleaseDate":
        "Unknown Release Date",
    "game.releasedOn":
        "Released: {date}",
    "game.releasedYear":
        "Released {year}",
    "signIn.steam":
        "Sign in with Steam",
    "auth.errorTitle":
        "Oops, something went wrong.",
    "auth.errorBackPrefix":
        "To try signing in again, ",
    "auth.successTitle":
        "You're signed in!",
    "auth.successBackPrefix":
        "Your records and streak are now kept on every device. To go to the home page, ",
    "auth.clickHere":
        "click here",
    "modal.selectStatus":
        "Please select a status",
    "error.profileLoad":
        "An error occurred while loading the profile. Please try again later.",
    "review.you":
        "You",
    "review.adminView":
        "Admin View",
    "review.anonymousUser":
        "Anonymous User",
    "review.unknownUser":
        "User",
    "review.reportSubmitFailed":
        "Failed to submit report",
    "review.reportSubmitError":
        "Error submitting report",
    "review.reportSubmitSuccess":
        "Report submitted. Thank you for helping keep the community safe.",
    "settings.usernameRequired":
        "Username is required",
    "settings.usernameTooShort":
        "Username must be at least 3 characters long",
    "settings.usernameTooLong":
        "Username must be less than 255 characters",
    "settings.usernameCharset":
        "Username can only contain letters, numbers, underscores (_), and hyphens (-). No spaces allowed.",
    "settings.usernameStart":
        "Username must start with a letter or number",
    "settings.usernameEnd":
        "Username must end with a letter or number",
    "a11y.gameCover":
        "{name} cover image",
    "a11y.storeLogo":
        "{name} logo",
    "err.reviewExists":
        "You have already reviewed this game",
    "err.reviewNotFound":
        "Review not found",
    "err.reviewInvalid":
        "Invalid review content",
    "err.reviewTooLong":
        "Review content cannot exceed 2000 characters",
    "err.reviewDangerous":
        "Review content contains potentially dangerous code",
    "err.reviewRewritten":
        "Review content was heavily modified during sanitization",
    "err.reportDuplicate":
        "You have already reported this content",
    "err.reportTargetMissing":
        "Reported content not found",
    "err.banAdmin":
        "Admin accounts cannot be suspended",
    "err.banAlready":
        "This account is already suspended",
    "err.unbanNotBanned":
        "This account is not suspended",
    "err.userNotFound":
        "User not found",
    "err.usernameTaken":
        "That username is already taken",
    "err.unauthorized":
        "Please sign in to do that",
    "err.forbidden":
        "You do not have permission to do that",
    "err.generic":
        "Something went wrong. Please try again later.",
    "err.validation":
        "The data sent was not valid",
    "err.jsonBody":
        "The request could not be read",
    "err.reviewsLoadFailed":
        "Reviews could not be loaded. Please try again later.",
    "meta.title":
        "Game9K — Your \"worth playing\" game to-do list",
    "meta.description":
        "Game9K turns your ever-growing game library into a \"worth playing\" to-do list: mark games as Not started, Playing, Completed or Paused, decide what to play first and compare prices before you buy.",
    "meta.keywordBacklog":
        "game to-do list",
    "meta.keywordVideoGames":
        "video games",
    "meta.keywordTracker":
        "game tracker",
    "a11y.ogImage":
        "Game9K logo",
    "confirm":
        "Confirm",
    "working":
        "Working…",
    "a11y.profileMenu":
        "Open profile menu",
    "play.title":
        "Instant-play arcade",
    "play.subtitle":
        "{count} free browser games, no install. A second catalogue — you can still add them to your \"worth playing\" to-do list and review them like any IGDB game.",
    "play.nav":
        "Play",
    "play.sourceArcade":
        "Source: Game9K — embedded games you can still add to your to-do list and review",
    "play.sourceIgdb":
        "Source: IGDB — games you track in your to-do list",
    "play.searchPlaceholder":
        "Search instant games...",
    "play.noResults":
        "No games match that search.",
    "play.play":
        "Play",
    "play.loading":
        "Loading the game…",
    "play.blockedTitle":
        "This game blocks embedding",
    "play.blockedText":
        "The publisher sets X-Frame-Options, so the game cannot run in a frame.",
    "play.backToCatalog":
        "Back to the catalogue",
    "play.allGames":
        "All",
    "play.gameCount":
        "{count} games",
    "play.notFound":
        "That game could not be found.",
    "play.externalNote":
        "The game runs on the publisher’s infrastructure, not Game9K’s.",
    "play.category.puzzle":
        "Puzzle",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Match-3",
    "play.category.mahjong":
        "Mahjong",
    "play.category.cards":
        "Cards & Memory",
    "play.category.quiz":
        "Trivia",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Adventure",
    "play.category.platform":
        "Platformer",
    "play.category.shooter":
        "Shooter",
    "play.category.racing":
        "Racing",
    "play.category.sports":
        "Sports",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Fashion & Makeup",
    "play.showLess":
        "Show less",
    "play.browseAll":
        "Browse all {count} games",
    "play.scrollPrev":
        "Scroll left",
    "play.scrollNext":
        "Scroll right",
    "play.resultsFor":
        "{count} results for “{term}”",
    "play.chooseCategory":
        "Choose a category",
    "play.chooseCategoryAll":
        "All categories ({count} games)",
    "play.categoryLabel":
        "Category",
    "play.sourceLabel":
        "Source",
    "play.recentTitle":
        "Recently played on this site:",
    "play.recentCount":
        "{count} games played",
    "nav.gamification":
        "Level & badges",
    "gamif.title":
        "Your gaming journey",
    "gamif.subtitle":
        "XP for every round, new game, personal best and daily challenge. You only compete with yourself.",
    "gamif.signInTitle":
        "Sign in to use the family corner",
    "gamif.signInText":
        "Your XP, streak and badges above are saved on this device. Sign in to keep them across devices and see your XP history.",
    "gamif.hud.level":
        "Level",
    "gamif.hud.xp":
        "Total XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Streak",
    "gamif.hud.hpNote":
        "5 hearts, one regenerates every 30 minutes. HP is a soft budget — at zero you can still browse and edit your list.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP to next level",
    "gamif.hud.streakDays":
        "{count} days in a row",
    "gamif.rules.title":
        "How XP works",
    "gamif.rules.note":
        "Every point is awarded server-side with an idempotency key — clicking twice never pays twice.",
    "gamif.ledger.title":
        "Recent activity",
    "gamif.ledger.empty":
        "No activity yet. Set a game to “Playing” to start earning XP.",
    "gamif.family.title":
        "Family corner",
    "gamif.family.subtitle":
        "Opt in so a parent can follow your progress — only when you choose, and you stay in control.",
    "gamif.family.hint13":
        "For ages 13 and over. No public leaderboard, no detailed session logs.",
    "gamif.family.optIn":
        "Turn on the family corner",
    "gamif.family.optedIn":
        "On",
    "gamif.family.optOut":
        "Turn off and delete family data",
    "gamif.family.nickname":
        "Nickname",
    "gamif.family.nicknamePlaceholder":
        "Name shown to your family (not your real name)",
    "gamif.family.inviteTitle":
        "Create an invite code",
    "gamif.family.invitePlayer":
        "I’m the player",
    "gamif.family.inviteParent":
        "I’m the parent",
    "gamif.family.generate":
        "Generate code",
    "gamif.family.codeNote":
        "One-use code, expires in 24 hours. Share it in person or in a private message — never in a URL.",
    "gamif.family.codeActiveUntil":
        "Valid until {time} — a new code can only be created after this one expires or is used.",
    "gamif.family.acceptTitle":
        "Enter an invite code",
    "gamif.family.accept":
        "Accept",
    "gamif.family.linksTitle":
        "Family links",
    "gamif.family.linksEmpty":
        "No links yet.",
    "gamif.family.asPlayer":
        "Linked to a parent",
    "gamif.family.asParent":
        "Players you follow",
    "gamif.family.pause":
        "Pause sharing",
    "gamif.family.resume":
        "Resume sharing",
    "gamif.family.unlink":
        "Unlink",
    "gamif.family.paused":
        "Sharing paused",
    "gamif.family.suggestionsTitle":
        "Suggestions for you",
    "gamif.family.suggestionsEmpty":
        "No suggestions yet.",
    "gamif.family.dismiss":
        "Dismiss",
    "gamif.family.dismissedTitle":
        "Games you dismissed",
    "gamif.family.restore":
        "Restore",
    "gamif.family.overviewTitle":
        "Player overview",
    "gamif.family.overviewButton":
        "View overview",
    "gamif.family.overviewEmpty":
        "No overview data yet.",
    "gamif.family.participation":
        "Participation points",
    "gamif.family.participationNote":
        "One point per game per UTC day, max 10/day. This counts participation, not completion.",
    "gamif.family.suggestTitle":
        "Suggest a game",
    "gamif.family.toneGentle":
        "Gentle",
    "gamif.family.toneDirect":
        "Direct",
    "gamif.family.suggestButton":
        "Send suggestion",
    "gamif.family.suggested":
        "Suggestion sent",
    "gamif.loading":
        "Loading…",
    "gamif.error":
        "Could not load the data. Please try again.",
    "gamif.event.GAME_STARTED":
        "Started playing",
    "gamif.event.GAME_COMPLETED":
        "Completed a game",
    "gamif.event.REVIEW_CREATED":
        "Wrote a review",
    "gamif.event.THINKING_GAME_PLAYED":
        "Played a thinking game",
    "gamif.event.SESSION_ABANDONED":
        "Abandoned a session",
    "gamif.hud.hpDecayNote":
        "A full day with no activity: −1 heart. Leaving a thinking game after 2+ minutes without changing its status: −1 heart. Never below 0.",
    "settings.gamificationTitle":
        "XP/HP & family corner",
    "settings.gamificationHelp":
        "See your level, hearts and turn the parent family corner on or off.",
    "settings.gamificationOpen":
        "Open",
    "gamif.family.qrLabel":
        "Family invite QR code",
    "gamif.family.qrHint":
        "Scan with a camera: not a member yet? They register with this invitation; already a member? The code opens ready for a one-tap family link.",
    "gamif.family.scanButton":
        "Scan with camera",
    "gamif.family.scanTitle":
        "Scan an invite QR code",
    "gamif.family.scanClose":
        "Close",
    "gamif.family.scanHint":
        "Hold the QR code inside the frame.",
    "gamif.family.scanStarting":
        "Opening the camera…",
    "gamif.family.scanNotInvite":
        "That QR code is not a family invite.",
    "gamif.family.scanPermissionDenied":
        "Camera permission was denied. Allow camera access in your browser settings and try again.",
    "gamif.family.scanNoCamera":
        "No camera was found on this device.",
    "gamif.family.scanUnsupported":
        "This browser does not support camera scanning.",
    "gamif.family.scanInsecure":
        "The camera only works on a secure connection (HTTPS).",
    "gamif.family.scanError":
        "Could not open the camera. Please try again.",
    "gamif.family.refreshLinks":
        "Refresh",
    "gamif.family.thinkingPlayed":
        "Thinking games played",
    "gamif.family.listSummary":
        "List summary",
    "gamif.family.suggestionSummary":
        "Game suggestions",
    "gamif.family.suggestionPendingCount":
        "Pending",
    "gamif.family.suggestionPlayedCount":
        "Played",
    "gamif.family.suggestionDismissedCount":
        "Dismissed",
    "gamif.family.parentInviteHint":
        "You don’t need to opt in to invite: a parent shares nothing. The player opts in before accepting.",
    "home.aboutLink":
        "Learn more about Game9K →",
    "play.slowTitle":
        "Loading slowly. Try a lighter game?",
    "play.roundDoneAsk":
        "Round over?",
    "result.title":
        "Round over",
    "result.score":
        "This round",
    "result.best":
        "Personal best",
    "result.newBest":
        "New personal best!",
    "result.overBest":
        "+{delta} over your old best",
    "result.firstBest":
        "Your first record in this game",
    "result.noScore":
        "This game doesn't report scores yet. The round still counts.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "{days}-day streak",
    "result.playAgain":
        "Play again",
    "result.challenge":
        "Challenge a friend",
    "result.share":
        "Share",
    "result.close":
        "Close",
    "result.offline":
        "Offline · will sync when you're back online",
    "result.linkCopied":
        "Link copied",
    "result.challengeText":
        "I scored {score} in {game} on Game9K. Can you beat it?",
    "result.shareText":
        "Play {game} instantly on Game9K, no install needed.",
    "save.text":
        "Your progress is saved on this device. Sign in to keep your records and streak on any device.",
    "save.signIn":
        "Sign in",
    "save.later":
        "Later",
    "save.done":
        "Saved {count} rounds to your account",
    "save.doneNoRounds":
        "This device's progress is now on your account",
    "gamif.event.ROUND_FINISHED":
        "Finished a round",
    "gamif.event.NEW_GAME_TRIED":
        "Tried a new game",
    "gamif.event.PERSONAL_BEST":
        "Beat a personal best",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Daily challenge done",
    "gamif.event.STREAK_MILESTONE":
        "Streak milestone (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Duplicate reward removed when merging progress",
    "gamif.rules.cap":
        "max {cap}/day",
    "gamif.longestStreak":
        "Longest: {count} days",
    "gamif.restDayNote":
        "One rest day a week is automatic and never breaks your streak.",
    "gamif.guestNote":
        "You're playing as a guest: progress is saved on this device.",
    "badges.title":
        "Badges",
    "badges.next":
        "Next: {target}",
    "badges.maxed":
        "Top tier reached",
    "badges.plans":
        "Practice plan badges",
    "badge.explorer.name":
        "Explorer",
    "badge.explorer.desc":
        "Play {target} different games",
    "badge.persistent.name":
        "Persistent",
    "badge.persistent.desc":
        "Keep a {target}-day streak",
    "badge.recorder.name":
        "Record breaker",
    "badge.recorder.desc":
        "Beat {target} personal bests",
    "badge.guide.name":
        "Guide",
    "badge.guide.desc":
        "{target} friends you invited come back on another day",
    "daily.title":
        "Today's challenge",
    "daily.subtitle":
        "One game, one small goal each day. Finish it for +20 XP and keep your streak.",
    "daily.goal.ROUNDS":
        "Play {target} rounds of {game}",
    "daily.goal.PLAY_MINUTES":
        "Play {game} for {target} minutes",
    "daily.goal.SCORE":
        "Score {target} in {game}",
    "daily.reward":
        "+20 XP when done",
    "daily.play":
        "Play now",
    "daily.done":
        "Done for today",
    "daily.progressRounds":
        "{n}/{target} rounds",
    "daily.progressMinutes":
        "{n}/{target} min",
    "daily.progressScore":
        "Best today: {n}",
    "daily.none":
        "No challenge today yet. Check back soon.",
    "daily.week":
        "Last 7 days",
    "daily.syncNote":
        "Progress updates a few seconds after each round.",
    "daily.reminder":
        "You haven't played today. One round keeps your {days}-day streak.",
    "daily.reminderStart":
        "Today's challenge is waiting for you.",
    "daily.dismiss":
        "Hide",
    "daily.open":
        "See the challenge",
    "nav.daily":
        "Challenge",
    "skill.MEMORY":
        "Memory",
    "skill.LOGIC":
        "Logic",
    "skill.REFLEX":
        "Reflexes",
    "skill.LANGUAGE":
        "Language",
    "skill.MATH":
        "Math",
    "skill.CREATIVITY":
        "Creativity",
    "home.shelf.continue":
        "Continue playing",
    "home.shelf.quick":
        "5-minute breaks",
    "home.shelf.quickSub":
        "Jump in; each round takes a few minutes.",
    "home.shelf.brain":
        "Train memory and logic",
    "home.shelf.brainSub":
        "Puzzles, matching, mahjong and number games.",
    "home.shelf.friends":
        "Play with friends",
    "home.shelf.friendsSub":
        "Games with a score your friends can try to beat.",
    "home.shelf.fresh":
        "New on the shelf",
    "home.shelf.freshSub":
        "On a 30-day trial — your play helps decide.",
    "home.categories":
        "By category",
    "home.allGames":
        "See all games",
    "home.awaited":
        "Games worth waiting for",
    "share.title":
        "Share",
    "share.titleChallenge":
        "Challenge friends",
    "share.close":
        "Close",
    "share.copiedZalo":
        "Link copied. Paste it into a Zalo chat.",
    "share.copiedMessenger":
        "Link copied. Paste it into Messenger.",
    "share.copiedTiktok":
        "Link copied. Paste it into a TikTok message.",
    "share.failed":
        "Couldn't make the link. Please try again.",
    "share.resultText":
        "I just scored {score} in {game} on Game9K.",
    "landing.opening":
        "Opening {game}…",
    "landing.openingHome":
        "Opening Game9K…",
    "landing.open":
        "Open now",
    "landing.unknown":
        "This link no longer exists, but the games are still here.",
    "landing.home":
        "Go to the home page",
    "challenge.title":
        "Challenge",
    "challenge.friend":
        "Your friend",
    "challenge.headline":
        "{name} scored {score} in {game}. Can you beat it?",
    "challenge.lowerBetter":
        "In this game, lower is better.",
    "challenge.accept":
        "Accept the challenge",
    "challenge.expired":
        "This challenge has expired.",
    "challenge.playGame":
        "Play this game",
    "challenge.daysLeft":
        "{days} days left",
    "challenge.yourBest":
        "Your best: {score}",
    "challenge.beaten":
        "You beat {name}!",
    "challenge.behind":
        "{n} points to go.",
    "challenge.rematch":
        "Challenge back",
    "challenge.own":
        "This is your challenge. Send the link to friends.",
    "challenge.target":
        "Score to beat: {score}",
    "challenge.accepted":
        "Challenge accepted. Every round in the next 7 days counts.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Copy link",
    "sheet.more":
        "More…",
    "sheet.copied":
        "Link copied.",
    "challenge.beatenAnon":
        "You beat the challenge score!",
    "mych.title":
        "My challenges",
    "mych.sent":
        "Sent",
    "mych.taken":
        "Accepted",
    "mych.empty":
        "No challenges yet. Play a game with a score, then tap “Challenge”.",
    "mych.stats":
        "{n} accepted · {b} beat you",
    "mych.guestNote":
        "These are this device's challenges. Sign in to keep your history on every device.",
    "mych.open":
        "Open",
    "mych.expired":
        "Expired",
    "mych.notPlayed":
        "Not played yet",
    "signIn.zalo":
        "Sign in with Zalo",
    "signIn.tagline":
        "Keep your records and streak on every device",
    "signIn.otherWays":
        "Other ways",
    "signIn.guestNote":
        "What you've played on this device moves into your account.",
    "time.warnGame":
        "{minutes} min left for this game today",
    "time.warnDay":
        "{minutes} min left for today",
    "time.ok":
        "Got it",
    "time.hitTitle":
        "That's enough play for today",
    "time.hitGame":
        "You've played this game for 60 minutes today. See you tomorrow!",
    "time.hitDay":
        "You've played 180 minutes on Game9K today. See you tomorrow!",
    "time.ageTitle":
        "This game is for players over 18",
    "time.ageBlocked":
        "Try another game from the home page.",
    "time.seeToday":
        "See play time",
    "time.breakTitle":
        "Time for a short break?",
    "time.breakText":
        "You've played for 60 minutes straight. Stand up, drink some water, rest your eyes, then come back.",
    "time.breakContinue":
        "Keep playing",
    "time.title":
        "Play time",
    "time.allDevices":
        "Counted across every device you sign in on.",
    "time.thisDevice":
        "Counted on this device. Sign in to combine all your devices.",
    "time.today":
        "Today",
    "time.week":
        "Last 7 days",
    "time.minutes":
        "{n} min",
    "time.none":
        "You haven't played yet today.",
    "time.minorRule":
        "Under-18 accounts: up to 60 minutes per game and 180 minutes per day (Decree 147).",
    "age.title":
        "What year were you born?",
    "age.why":
        "Game9K needs your birth year to apply the play-time rules for under-18s. We don't ask for the day or month and never show your birth year to anyone.",
    "age.yearLabel":
        "Birth year",
    "age.pick":
        "Pick a year",
    "age.minorNote":
        "Your account will be limited to 60 minutes per game and 180 minutes per day, and your profile stays private.",
    "age.confirm":
        "Confirm",
    "age.changeRule":
        "You can change your birth year once every 30 days on the Play time page.",
    "age.adminRule":
        "Changing to over 18 needs an admin's approval.",
    "age.failed":
        "Couldn't save. Please try again.",
    "age.save":
        "Save",
    "age.saved":
        "Saved.",
    "age.pendingAdmin":
        "Request sent. An admin will review it soon.",
    "age.pendingYear":
        "Waiting for approval: {year}.",
    "age.tooSoon":
        "You changed it recently. You can change it again from {date}.",
    "friends.title":
        "Friend groups",
    "friends.subtitle":
        "Race for XP every week with friends and family. No chat, and nobody sees your play time.",
    "friends.signInText":
        "Sign in to create or join a friend group.",
    "friends.members":
        "{n} members",
    "friends.paused":
        "sharing paused",
    "friends.empty":
        "You're not in any group yet. Create one or enter a friend's code.",
    "friends.nickname":
        "Nickname in the group",
    "friends.nicknameHint":
        "e.g. Mia, Uncle Tom",
    "friends.privacy":
        "The group only sees your nickname, streak, this week's XP and the record you pin.",
    "friends.joinTitle":
        "Join with a code",
    "friends.code":
        "Invite code",
    "friends.join":
        "Join",
    "friends.previewLine":
        "Group “{name}” · {n} members",
    "friends.createTitle":
        "Create a group",
    "friends.groupName":
        "Group name",
    "friends.groupNameHint":
        "e.g. Class 10A, The family",
    "friends.create":
        "Create",
    "friends.err.tooMany":
        "You can be in up to 5 groups. Leave one first.",
    "friends.err.full":
        "This group already has 50 members and is full.",
    "friends.err.invite":
        "That code is wrong, expired or revoked.",
    "friends.err.name":
        "Please enter a name and nickname.",
    "friends.err.notMember":
        "You're not in this group.",
    "friends.err.slow":
        "Slow down a little and try again.",
    "friends.err.generic":
        "Something went wrong. Please try again.",
    "friends.back":
        "Friend groups",
    "friends.weekNote":
        "Weekly board starts on Monday",
    "friends.board":
        "This week's XP",
    "friends.owner":
        "owner",
    "friends.you":
        "you",
    "friends.pausedOther":
        "Sharing paused",
    "friends.streak":
        "🔥 {n} days",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Invite people",
    "friends.inviteRule":
        "A code works for 24 hours and up to 49 uses. You can revoke it any time.",
    "friends.qrLabel":
        "Scan to join",
    "friends.expires":
        "Expires {time}",
    "friends.copyLink":
        "Copy invite link",
    "friends.newCode":
        "New invite code",
    "friends.inviteLine":
        "Live code: {used}/{max} uses · expires {time}",
    "friends.revoke":
        "Revoke",
    "friends.mySettings":
        "Your settings",
    "friends.pauseLabel":
        "Pause sharing XP, streak and records with this group",
    "friends.leave":
        "Leave group",
    "friends.leaveAsk":
        "Leave this group?",
    "friends.leaveOwner":
        "Leave? Ownership passes to the earliest member.",
    "friends.leaveLast":
        "You're the last member. Leaving deletes the group. Continue?",
    "nav.friends":
        "Friends",
    "play.hiddenTitle":
        "Game temporarily hidden",
    "play.hiddenText":
        "This game is being reviewed and can't be played on Game9K for now. Try another one.",
    "play.hiddenSuggest":
        "You might like",
    "games.sortBy":
        "Sort by",
    "games.sortQ":
        "Quality",
    "games.sortNew":
        "Newest",
    "games.sortPopular":
        "Most played this week",
    "skills.title":
        "Skill profile",
    "skills.intro":
        "Each week your best scores are compared with everyone who played the same games in the last 28 days, on a 0–100 scale. There is no overall score.",
    "skills.thisDevice":
        "This device's profile. Sign in to keep it on every device.",
    "skills.playMore":
        "Play more to see",
    "skills.latest":
        "Latest week",
    "skills.week":
        "Week of {date}",
    "skills.noScore":
        "No score",
    "skills.table":
        "Show as a table",
    "skills.weekCol":
        "Week",
    "skills.practiceTitle":
        "Practise {skill}",
    "skills.practiceIntro":
        "This is your lowest skill right now. Try a 3-stage plan or a game you haven't played:",
    "skills.planCta":
        "{skill} practice plan",
    "skills.empty":
        "No skill scores yet. Scores are worked out every night once you play at least 3 rounds of skill-tagged games in a week.",
    "skills.offline":
        "Couldn't load the profile. Try again later.",
    "skills.chartLabel":
        "{skill}: 12-week scores",
    "nav.skills":
        "Skills",
    "recap.title":
        "Recap",
    "recap.weekTitle":
        "Week {from} – {to}",
    "recap.weekEmpty":
        "You didn't play last week. See you this week!",
    "recap.rounds":
        "rounds",
    "recap.minutes":
        "minutes played",
    "recap.days":
        "days played",
    "recap.records":
        "new records",
    "recap.newGames":
        "new games tried",
    "recap.streak":
        "day streak now",
    "recap.topGame":
        "Played most",
    "recap.improved":
        "Most improved: {skill} (+{n})",
    "recap.yearTitle":
        "Your {year}",
    "recap.yearOpen":
        "Open until 15 February — in time for Tết.",
    "recap.gamesPlayed":
        "games played",
    "recap.longest":
        "longest streak (days)",
    "recap.topGames":
        "Most played games",
    "recap.topSkill":
        "Standout skill: {skill}",
    "recap.cardAlt":
        "{year} recap card",
    "recap.download":
        "Download image",
    "recap.share":
        "Share",
    "recap.shareText":
        "My {year} on Game9K: {rounds} rounds, {games} games. How about you?",
    "recap.publicNote":
        "The shared image leaves out play time and skill scores.",
    "recap.signInToShare":
        "Sign in to share your year.",
    "quality.trial":
        "On trial",
    "quality.badgeLabel":
        "Quality score {q}. Why this game is on the shelf",
    "quality.trialLabel":
        "Game on trial. Why this game is on the shelf",
    "quality.sheetTitle":
        "Why this game is on the shelf",
    "quality.sheetIntro":
        "Q (0–100) is worked out every night from how people played this game over 28 days, compared with the whole catalogue.",
    "quality.trialBody":
        "This game has fewer than 200 sessions in 28 days, not enough for a Q score. While on trial it still passes the same legal, safety and technical gates as every game on the shelf.",
    "quality.E":
        "Engagement",
    "quality.D":
        "Self-improvement",
    "quality.S":
        "Social & sharing",
    "quality.T":
        "Technical",
    "quality.P":
        "Polish & fun",
    "quality.M":
        "Economic health",
    "quality.E.hint":
        "Time and rounds per player, next-day return",
    "quality.S.hint":
        "Shares per 1,000 sessions, result cards",
    "quality.P.hint":
        "Curation panel score",
    "quality.neutral":
        "Not measured yet: neutral value for now",
    "quality.weight":
        "weight {w}%",
    "quality.close":
        "Close",
    "reminder.label":
        "Daily challenge reminder",
    "reminder.help":
        "From 7 pm, if you haven't played today, a small note shows in the app. No email, no push. Saved on this device.",
    "reminder.off":
        "Turn off",
    "pin.add":
        "Pin record",
    "pin.remove":
        "Unpin",
    "pin.done":
        "Pinned to your profile.",
    "pin.limit":
        "You've pinned 3 games. Unpin one first.",
    "pin.noRecord":
        "No synced record for this game yet. Try again in a moment.",
    "pin.error":
        "Couldn't pin. Try again later.",
    "profile.highlights":
        "Highlights",
    "profile.level":
        "Level",
    "profile.longestStreak":
        "longest streak (days)",
    "profile.gamesPlayed":
        "games played",
    "profile.pinned":
        "Pinned records",
    "profile.points":
        "{n} points",
    "play.removedTitle":
        "Game removed",
    "play.removedText":
        "Game9K has no card games and no games built on gambling. Try another one.",
    "play.showMore":
        "Show more",
    "event.xmas.title":
        "Christmas 2026",
    "event.xmas.subtitle":
        "14 days, one winter game a day, from 18 to 31 December. Play with your friend group and earn the Christmas 2026 badge.",
    "event.phase.upcoming":
        "Starts in {n} days",
    "event.phase.live":
        "Happening now",
    "event.phase.ended":
        "Ended",
    "event.today":
        "Today's challenge",
    "event.todayDone":
        "Done! +100 event points. See you tomorrow.",
    "event.calendar":
        "14-day calendar",
    "event.locked":
        "Not open yet",
    "event.points":
        "{n} pts",
    "event.myScore":
        "Your points",
    "event.daysDone":
        "{n}/{total} days done",
    "event.badgeProgress":
        "Complete the challenge on {target} days to earn the Christmas 2026 badge",
    "event.badgeEarned":
        "You earned the Christmas 2026 badge",
    "event.rules.title":
        "How points work",
    "event.rules.challenge":
        "Complete the day's challenge: +100 points",
    "event.rules.rounds":
        "Each round you play that day: +10 points, up to +50 a day",
    "event.rules.fair":
        "No prizes, no fees, no betting. Points are only for comparing with your friend group.",
    "event.boards":
        "Friend group boards",
    "event.boards.signIn":
        "Sign in to see the board with your friend groups",
    "event.boards.empty":
        "You are not in a friend group yet. Create one and invite your friends.",
    "event.boards.create":
        "Create a group",
    "event.boards.paused":
        "Sharing paused",
    "event.boards.you":
        "you",
    "event.banner.upcoming":
        "Christmas 2026 starts in {n} days: 14 days, 14 winter games",
    "event.banner.live":
        "Christmas 2026 is on: day {day}/{total}",
    "event.banner.cta":
        "See the event",
    "event.ended.note":
        "The event has ended. Thanks for playing with Game9K!",
    "event.error":
        "Could not load the event. Try again in a few minutes.",
    "badge.christmas2026.name":
        "Christmas 2026",
    "badge.christmas2026.desc":
        "Complete the challenge on {target} days of Christmas 2026",
    "adm.tabGrowth":
        "Growth",
    "growth.weekly":
        "Weekly K-factor",
    "growth.kTarget":
        "Phase 1 K target: {low}–{high}",
    "growth.week":
        "Week",
    "growth.active":
        "Active players",
    "growth.shareClicks":
        "Shares",
    "growth.invitesPerActive":
        "Invites per player",
    "growth.firstPlays":
        "New players from links",
    "growth.conversion":
        "Conversion",
    "growth.kStrict":
        "Strict K",
    "growth.channels":
        "Share funnel by channel (8 weeks)",
    "growth.channel":
        "Channel",
    "growth.links":
        "Links created",
    "growth.opens":
        "Link opens",
    "growth.qualified":
        "Came back another day",
    "growth.retention":
        "Retention D1 / D7 / D30",
    "growth.retentionNote":
        "New players from the last 90 days; the number in brackets is how many are old enough to count.",
    "growth.bySource":
        "By source",
    "growth.byGame":
        "By first game played",
    "growth.source.link":
        "From a share link",
    "growth.source.direct":
        "Direct",
    "growth.players":
        "Players",
    "growth.empty":
        "No data yet.",
    "growth.error":
        "Could not load growth figures.",
    "reviewPrompt.text":
        "You've played {game} 3 times. How many stars would you give it?",
    "reviewPrompt.guest":
        "Sign in to rate this game and help others find good ones.",
    "reviewPrompt.write":
        "Write a review",
    "nav.pcConsole":
        "PC/console games",
    "pc.title":
        "PC & console games",
    "pc.lead":
        "Track the PC and console games you play or plan to play, and compare prices before you buy.",
    "pc.searchPlaceholder":
        "Search PC/console games…",
    "pc.popular":
        "Popular right now",
    "gamepage.foldInfo":
        "Details",
    "gamepage.foldAbout":
        "About",
    "gamepage.foldRelated":
        "Related games",
    "roadmap.item.4.0.0.title":
        "Phase 1 · Play now, get better, bring friends",
    "roadmap.item.4.0.0.description":
        "Game9K for every player: open and play, see your progress, and bring friends with one link.",
    "roadmap.item.4.0.0.features.1":
        "1,500+ instant-play games, curated by a quality score Q",
    "roadmap.item.4.0.0.features.2":
        "Result cards, records and friend challenges by link",
    "roadmap.item.4.0.0.features.3":
        "Daily challenge and a streak with rest days",
    "roadmap.item.4.0.0.features.4":
        "Levels, XP, badges and a six-skill profile",
    "roadmap.item.4.0.0.features.5":
        "Friend groups: shared streaks and leaderboards",
    "roadmap.item.4.0.0.features.6":
        "Weekly and yearly recaps with a card to share",
    "roadmap.item.4.0.0.features.7":
        "Zalo sign-in; guest progress is kept when you sign in",
    "roadmap.item.4.0.0.features.8":
        "Christmas 2026 event",
    "roadmap.item.4.0.0.improvements.1":
        "Zalo-first sharing; the K factor is measured weekly",
    "roadmap.item.4.0.0.improvements.2":
        "Play-time limits for under-18s on every device",
    "roadmap.item.4.0.0.improvements.3":
        "Tidier on phones: bottom sheets, accordions, progressive loading",
    "roadmap.item.4.0.0.fixes.1":
        "Removed every card and gambling game",
    "roadmap.item.5.0.0.title":
        "Phase 2 · Open to game studios",
    "roadmap.item.5.0.0.description":
        "Vietnamese studios submit games, see their numbers and earn revenue; a Plus plan for players who want to support.",
    "roadmap.item.5.0.0.features.1":
        "Studio portal: submit games, studios keep 65% of revenue on Game9K traffic",
    "roadmap.item.5.0.0.features.2":
        "Studio dashboard and a soft test before going on the shelf",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: studio funding released by milestones",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: no ads and full history",
    "roadmap.item.5.0.0.features.5":
        "Push reminders for the daily challenge (opt-in)",
    "roadmap.item.5.0.0.improvements.1":
        "Play-together rooms by link, once legal review is done",
    "roadmap.item.6.0.0.title":
        "Phase 3 · Game9K for business",
    "roadmap.item.6.0.0.description":
        "Bringing the curated catalogue into partners' apps (wallets, banks, carriers).",
    "roadmap.item.6.0.0.features.1":
        "A white-label build for the first one or two pilot partners",
    "roadmap.item.6.0.0.features.2":
        "A public Game9K for business page",
    "about.reasonsTitle":
        "10 reasons to play on Game9K",
    "about.reason1Title":
        "Vietnamese at the core",
    "about.reason1Text":
        "Interface, search and help in Vietnamese, plus 11 other languages.",
    "about.reason2Title":
        "Fast games come first",
    "about.reason2Text":
        "Load time is measured and counts toward the quality score; slow games drop down the shelf.",
    "about.reason3Title":
        "Built for phones first",
    "about.reason3Text":
        "Nothing to install; pages load progressively, with big buttons and bottom-sheet forms.",
    "about.reason4Title":
        "A curated shelf with open scores",
    "about.reason4Text":
        "Every game carries a Q score; tap it to see why the game made the shelf.",
    "about.reason5Title":
        "See yourself improve",
    "about.reason5Text":
        "Levels, records, six skills, streaks and a yearly recap, gathered from every game you play.",
    "about.reason6Title":
        "Bring friends via Zalo",
    "about.reason6Text":
        "Send a result card or a challenge link; friend groups share streaks and leaderboards.",
    "about.reason7Title":
        "A challenge every day",
    "about.reason7Text":
        "A daily challenge, a streak with rest days, and seasonal events like Christmas.",
    "about.reason8Title":
        "Within Vietnamese law",
    "about.reason8Text":
        "Play-time limits for under-18s; no card games, no gambling.",
    "about.reason9Title":
        "Play now, account later",
    "about.reason9Text":
        "Progress is saved on your device; sign in with Zalo when you want it on every device.",
    "about.reason10Title":
        "Transparent, no cash for clicks",
    "about.reason10Text":
        "The curation formula is public; no cash rewards for referrals, no inflated user numbers.",
    "adm.tabCuration":
        "Game review",
    "cur.shelf.FEATURED":
        "Featured",
    "cur.shelf.SHELF":
        "On shelf",
    "cur.shelf.TRIAL":
        "Trial",
    "cur.shelf.HIDDEN":
        "Hidden",
    "cur.shelf.REMOVED":
        "Removed",
    "cur.all":
        "All",
    "cur.search":
        "Search by game name…",
    "cur.snapshot":
        "Q computed on {date}",
    "cur.loadError":
        "Couldn't load the list.",
    "cur.empty":
        "No games match.",
    "cur.page":
        "Page {page}/{pages}",
    "cur.prev":
        "Previous",
    "cur.next":
        "Next",
    "cur.sessions":
        "{n} loads / 28 days",
    "cur.colShelf":
        "Shelf",
    "cur.colAge":
        "Age",
    "cur.ageAll":
        "All ages",
    "cur.colSkill1":
        "Main skill",
    "cur.colSkill2":
        "Second skill",
    "cur.noSkill":
        "None",
    "cur.colPanel":
        "Panel score P (0–100)",
    "cur.reason":
        "Reason (kept for the admin team)",
    "cur.save":
        "Save",
    "cur.saved":
        "Saved",
    "cur.error":
        "Couldn't save",
    "cur.reasonRequired":
        "A reason is needed to hide or remove a game",
};

const zh: Catalogue = {
    "nav.home":
        "首页",
    "nav.search":
        "搜索",
    "nav.openSearch":
        "打开搜索",
    "nav.closeSearch":
        "关闭搜索",
    "nav.menu":
        "菜单",
    "nav.searchPlaceholder":
        "搜索游戏...",
    "nav.signIn":
        "登录",
    "nav.language":
        "语言",
    "nav.languageChange":
        "切换语言",
    "theme.enableLight":
        "启用浅色模式",
    "theme.enableDark":
        "启用深色模式",
    "footer.navigation":
        "导航",
    "footer.legal":
        "法律",
    "footer.about":
        "关于",
    "footer.terms":
        "服务条款",
    "footer.privacy":
        "隐私政策",
    "footer.aboutGame9K":
        "关于 Game9K",
    "footer.roadmap":
        "路线图",
    "footer.rights":
        "保留所有权利。",
    "footer.poweredBy":
        "游戏数据由以下提供",
    "home.title":
        "Game9K",
    "home.trending":
        "当前热门",
    "home.bestOf2024":
        "2026 年度最佳",
    "home.recentlyReleased":
        "最新发布",
    "home.comingSoon":
        "即将推出",
    "home.unavailableTitle":
        "游戏目录暂时无法使用",
    "home.unavailableText":
        "无法连接到游戏数据提供商。网站其他部分运行正常 —— 请几分钟后重试。",
    "games.none":
        "未找到游戏",
    "intro.subtitle":
        "**「值得玩」的游戏待办清单**：收录你已拥有或打算玩、但还没时间开始或还没通关的游戏。帮你**管理个人游戏库**，安排先玩哪款、后玩哪款，不再感到无从下手，也不会漏掉心仪之作。最常用于**游玩之前或游玩过程中**（跟踪进度：未开始、正在玩、已完成、已暂停）。",
    "intro.joinGamers":
        "加入玩家社区",
    "intro.openBacklog":
        "打开我的待办清单",
    "intro.f1Title":
        "「值得玩」游戏待办清单",
    "intro.f1Text":
        "轻松整理不断增长的game收藏",
    "intro.f2Title":
        "追踪进度",
    "intro.f2Text":
        "掌握您的游戏历程与完成状态",
    "intro.f3Title":
        "发现游戏",
    "intro.f3Text":
        "从我们庞大的数据库中寻找下一款心头好",
    "intro.f4Title":
        "经验值与家庭",
    "intro.f4Text":
        "赚取经验值、升级，和好友在共享家庭中一起玩",
    "intro.f5Title":
        "与其他玩家交流",
    "intro.f5Text":
        "与社区分享您的游戏体验",
    "intro.f6Title":
        "游戏评测",
    "intro.f6Text":
        "阅读和撰写评测，帮助其他玩家做决定",
    "intro.gamesInDatabase":
        "街机游戏",
    "intro.priceMonitoring":
        "随时随地游玩",
    "intro.free":
        "免费",
    "intro.forever":
        "永久免费",
    "signIn.title":
        "欢迎来到 Game9K",
    "signIn.join":
        "加入我们的游戏社区",
    "signIn.google":
        "使用 Google 登录",
    "signIn.discord":
        "使用 Discord 登录",
    "signIn.backHome":
        "返回首页",
    "signIn.discordUnavailable":
        "Game9K 目前尚未配置 Discord，请使用 Google 登录。",
    "signIn.failed":
        "登录失败，请重试。",
    "signIn.moreSoon":
        "更多登录方式即将推出！",
    "signIn.featureProgress":
        "追踪您的游戏进度",
    "signIn.featureDiscover":
        "发现新游戏",
    "signIn.featureShare":
        "分享您的游戏历程",
    "status.played":
        "已完成",
    "status.playing":
        "正在玩",
    "status.dropped":
        "已暂停",
    "status.planToPlay":
        "未开始",
    "status.set":
        "设为",
    "status.remove":
        "点击取消状态",
    "search.title":
        "搜索游戏",
    "search.placeholder":
        "搜索游戏、类型或主题...",
    "search.button":
        "搜索",
    "search.resultsFor":
        "“{term}”共有 {count} 个结果",
    "search.searchingFor":
        "仍在查找“{term}”的结果",
    "search.filtersActive":
        "已启用 {count} 个筛选条件",
    "search.filters":
        "筛选",
    "search.openFilters":
        "打开筛选",
    "search.applyFilters":
        "应用筛选",
    "search.noResultsLine":
        "搜索完成 — 暂无游戏匹配“{term}”",
    "search.noGamesTitle":
        "暂无结果",
    "search.noGamesText":
        "没有游戏匹配“{term}”。换个关键词或减少筛选条件。",
    "search.clear":
        "清除搜索",
    "search.startTitle":
        "开始搜索",
    "search.startText":
        "输入游戏名称、类型或主题，发现精彩游戏。",
    "filters.genres":
        "类型",
    "filters.themes":
        "主题",
    "filters.platforms":
        "平台",
    "filters.perspectives":
        "视角",
    "filters.gameModes":
        "游戏模式",
    "profile.memberSince":
        "加入于 {date}",
    "profile.allStatuses":
        "全部",
    "profile.games":
        "游戏",
    "profile.reviews":
        "评价",
    "profile.searchPlaceholder":
        "搜索游戏...",
    "profile.noGamesYetTitle":
        "还没有游戏",
    "profile.noGamesYetText":
        "该用户还没有把任何游戏加入收藏。",
    "profile.noGamesFoundTitle":
        "未找到游戏",
    "profile.noGamesFoundSearch":
        "在“{category}”中未找到“{term}”。",
    "profile.noGamesInCategory":
        "“{category}”中还没有游戏。",
    "profile.loadingGames":
        "正在加载游戏...",
    "profile.previous":
        "上一页",
    "profile.next":
        "下一页",
    "profile.pageOf":
        "第 {page} 页，共 {total} 页",
    "profile.suspended":
        "账号已被停用",
    "profile.suspendedText":
        "该用户已被封禁，无法访问本站。",
    "profile.unknown":
        "未知",
    "settings.title":
        "个人资料设置",
    "settings.displayName":
        "显示名称",
    "settings.displayNamePlaceholder":
        "输入你的显示名称",
    "settings.displayNameHelp":
        "其他用户看到的就是这个名称",
    "settings.username":
        "用户名",
    "settings.usernamePlaceholder":
        "输入你的用户名",
    "settings.usernameAvailable":
        "用户名可以使用",
    "settings.usernameTaken":
        "用户名已被占用",
    "settings.usernameHelp":
        "长度必须为 3-255 个字符。仅允许字母、数字、下划线（_）和连字符（-）。不能包含空格。",
    "settings.bio":
        "简介",
    "settings.bioPlaceholder":
        "介绍一下你自己...",
    "settings.bioCounter":
        "{count}/500 个字符",
    "settings.publicProfile":
        "将我的个人资料设为公开",
    "settings.publicProfileHelp":
        "开启后，其他用户可以查看你的个人资料和游戏收藏",
    "settings.publicReviews":
        "将我的所有评测设为公开",
    "settings.publicReviewsHelp":
        "开启后，其他人可以阅读你在游戏页面写的评测；关闭后只有你和管理员可见——与上面的个人资料设置相互独立。",
    "settings.save":
        "保存更改",
    "settings.saving":
        "正在保存...",
    "settings.loading":
        "正在加载...",
    "settings.updated":
        "个人资料更新成功！",
    "settings.updateFailed":
        "更新个人资料失败",
    "settings.updateError":
        "更新个人资料时发生错误",
    "settings.invalidUsername":
        "用户名格式无效",
    "settings.invalidResponse":
        "服务器错误：响应格式无效",
    "error.title":
        "出错了！",
    "error.text":
        "我们遇到了一个意外错误：{name}",
    "error.retry":
        "重试",
    "error.or":
        "或者",
    "error.home":
        "返回首页",
    "notFound.title":
        "404 - 页面未找到",
    "notFound.text":
        "抱歉，我们找不到你要找的页面。",
    "roadmap.title":
        "Game9K 路线图",
    "roadmap.subtitle":
        "通过按时间排列的更新记录，追踪 Game9K 的发展。从最初发布到即将推出的功能。",
    "roadmap.statusCompleted":
        "已完成",
    "roadmap.statusInProgress":
        "进行中",
    "roadmap.statusPlanned":
        "计划中",
    "roadmap.categoryMajor":
        "主要",
    "roadmap.categoryMinor":
        "次要",
    "roadmap.categoryPatch":
        "修补",
    "roadmap.newFeatures":
        "新功能",
    "roadmap.improvements":
        "改进",
    "roadmap.fixes":
        "修复",
    "roadmap.contribute":
        "想为 Game9K 的开发做出贡献？",
    "roadmap.item.3.0.0.title":
        "未来功能",
    "roadmap.item.3.0.0.description":
        "下一个大版本的计划功能。",
    "roadmap.item.3.0.0.features.1":
        "社交功能与好友系统",
    "roadmap.item.3.0.0.features.2":
        "导出「值得玩」游戏待办清单",
    "roadmap.item.3.0.0.features.3":
        "自定义成就系统",
    "roadmap.item.3.0.0.features.4":
        "接入更多游戏平台",
    "roadmap.item.3.0.0.features.5":
        "高级游戏数据分析与统计",
    "roadmap.item.3.0.0.features.6":
        "自定义标签系统",
    "roadmap.item.3.0.0.features.7":
        "基于偏好的游戏推荐",
    "roadmap.item.3.0.0.features.8":
        "XP/HP 与每日连续记录系统（游戏化）",
    "roadmap.item.3.0.0.features.9":
        "家庭角落：家长一同关注玩家的进度",
    "roadmap.item.3.0.0.improvements.1":
        "更个性化的用户面板",
    "roadmap.item.3.0.0.improvements.2":
        "改进移动端体验",
    "roadmap.item.3.0.0.improvements.3":
        "更强大的筛选与搜索",
    "roadmap.item.2.0.0.title":
        "平台全面重构",
    "roadmap.item.2.0.0.description":
        "全面重新设计并扩展功能，配备完整的用户管理与评价系统。",
    "roadmap.item.2.0.0.features.1":
        "以现代界面全面重做设计",
    "roadmap.item.2.0.0.features.2":
        "支持文字评价与 1-5 星评分的高级评价系统",
    "roadmap.item.2.0.0.features.3":
        "完整的管理后台",
    "roadmap.item.2.0.0.features.4":
        "针对评价与个人资料的举报系统",
    "roadmap.item.2.0.0.features.5":
        "新增登录方式：Discord 与 Steam",
    "roadmap.item.2.0.0.features.6":
        "个人资料支持简介与隐私设置",
    "roadmap.item.2.0.0.features.7":
        "公开／私密个人资料选项",
    "roadmap.item.2.0.0.features.8":
        "在个人资料中显示评价历史",
    "roadmap.item.2.0.0.features.9":
        "管理员举报处理系统",
    "roadmap.item.2.0.0.features.10":
        "用户封禁与停用系统",
    "roadmap.item.2.0.0.features.11":
        "更新服务条款与隐私政策",
    "roadmap.item.2.0.0.features.12":
        "新增用于跟踪平台演进的路线图页面",
    "roadmap.item.2.0.0.improvements.1":
        "简化待办清单系统，仅保留 4 种状态",
    "roadmap.item.2.0.0.improvements.2":
        "精简游戏状态选择流程",
    "roadmap.item.2.0.0.improvements.3":
        "可直接在游戏卡片上选择状态，无需打开游戏页面",
    "roadmap.item.2.0.0.improvements.4":
        "重新设计的个人资料，提供更多编辑选项",
    "roadmap.item.2.0.0.improvements.5":
        "为新用户改进首页引导",
    "roadmap.item.2.0.0.improvements.6":
        "改进导航与使用体验",
    "roadmap.item.2.0.0.improvements.7":
        "优化移动端适配",
    "roadmap.item.2.0.0.improvements.8":
        "提升性能与加载速度",
    "roadmap.item.2.0.0.fixes.1":
        "修复多处界面不一致",
    "roadmap.item.2.0.0.fixes.2":
        "修复登录边界情况",
    "roadmap.item.2.0.0.fixes.3":
        "改进错误处理与用户提示",
    "roadmap.item.2.0.0.fixes.4":
        "优化数据库性能",
    "roadmap.item.1.0.0.title":
        "实时价格比较发布",
    "roadmap.item.1.0.0.description":
        "正式版本，带来实时价格比较与显著的体验改进。",
    "roadmap.item.1.0.0.features.1":
        "实时价格比较系统",
    "roadmap.item.1.0.0.features.2":
        "成功与错误通知系统",
    "roadmap.item.1.0.0.features.3":
        "默认用户头像",
    "roadmap.item.1.0.0.features.4":
        "服务端获取用户数据",
    "roadmap.item.1.0.0.improvements.1":
        "改进游戏状态更新弹窗界面",
    "roadmap.item.1.0.0.improvements.2":
        "改进个人资料页与用户菜单",
    "roadmap.item.1.0.0.improvements.3":
        "借助服务端获取优化性能",
    "roadmap.item.1.0.0.fixes.1":
        "清理无用文件",
    "roadmap.item.1.0.0.fixes.2":
        "修复界面与响应式问题",
    "roadmap.item.beta-6.title":
        "法务与政策",
    "roadmap.item.beta-6.description":
        "新增法务页面与隐私政策。",
    "roadmap.item.beta-6.features.1":
        "服务条款",
    "roadmap.item.beta-6.features.2":
        "隐私政策",
    "roadmap.item.beta-6.features.3":
        "页脚中的开发者信息",
    "roadmap.item.beta-6.improvements.1":
        "更清晰的法务导航结构",
    "roadmap.item.beta-6.improvements.2":
        "完善页脚信息",
    "roadmap.item.beta-5.title":
        "游戏管理系统",
    "roadmap.item.beta-5.description":
        "完成游戏状态管理系统。",
    "roadmap.item.beta-5.features.1":
        "按用户获取游戏状态的 API",
    "roadmap.item.beta-5.features.2":
        "为游戏列表接入 IGDB 数据",
    "roadmap.item.beta-5.features.3":
        "可复用的游戏卡片组件",
    "roadmap.item.beta-5.features.4":
        "游戏列表分页系统",
    "roadmap.item.beta-5.improvements.1":
        "优化请求频率限制（60 次/分钟）",
    "roadmap.item.beta-5.improvements.2":
        "更好的组件组织",
    "roadmap.item.beta-5.fixes.1":
        "修复部署问题与图片配置",
    "roadmap.item.beta-5.fixes.2":
        "优化数据库查询",
    "roadmap.item.beta-4.title":
        "用户个人资料系统",
    "roadmap.item.beta-4.description":
        "完成用户个人资料系统。",
    "roadmap.item.beta-4.features.1":
        "用户个人资料页",
    "roadmap.item.beta-4.features.2":
        "唯一用户名系统",
    "roadmap.item.beta-4.features.3":
        "个性化首页",
    "roadmap.item.beta-4.features.4":
        "用户设置页",
    "roadmap.item.beta-4.improvements.1":
        "改进登录界面",
    "roadmap.item.beta-4.improvements.2":
        "更好的导航体验",
    "roadmap.item.beta-4.fixes.1":
        "修复设置页构建问题",
    "roadmap.item.beta-4.fixes.2":
        "在所有路由中校验登录状态",
    "roadmap.item.beta-3.title":
        "迁移至 Prisma",
    "roadmap.item.beta-3.description":
        "将数据库系统完整迁移到 Prisma ORM。",
    "roadmap.item.beta-3.features.1":
        "完整集成 Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "优化数据库结构",
    "roadmap.item.beta-3.features.3":
        "NextAuth.js 与 Prisma 适配器",
    "roadmap.item.beta-3.improvements.1":
        "更好的数据库连接管理",
    "roadmap.item.beta-3.improvements.2":
        "优化查询以提升性能",
    "roadmap.item.beta-3.fixes.1":
        "修复 Prisma 部署问题",
    "roadmap.item.beta-3.fixes.2":
        "在 API 中校验登录状态",
    "roadmap.item.beta-2.title":
        "性能与界面改进",
    "roadmap.item.beta-2.description":
        "性能优化与用户界面改进。",
    "roadmap.item.beta-2.improvements.1":
        "用 Next.js Image 替代 img 标签以提升性能",
    "roadmap.item.beta-2.improvements.2":
        "改进空结果组件",
    "roadmap.item.beta-2.improvements.3":
        "优化数据库连接",
    "roadmap.item.beta-2.fixes.1":
        "修复部署问题与 IGDB 代理配置",
    "roadmap.item.beta-2.fixes.2":
        "自动填充游戏状态弹窗",
    "roadmap.item.beta-1.title":
        "首个 Beta 版本",
    "roadmap.item.beta-1.description":
        "Game9K 的首个 Beta 版本，具备基础登录与导航功能。",
    "roadmap.item.beta-1.features.1":
        "基础 Google OAuth 登录",
    "roadmap.item.beta-1.features.2":
        "具备基础导航的响应式导航栏",
    "roadmap.item.beta-1.features.3":
        "接入 IGDB API 的游戏搜索",
    "roadmap.item.beta-1.features.4":
        "游戏详情页",
    "roadmap.item.beta-1.features.5":
        "游戏状态更新系统",
    "about.title":
        "关于 Game9K",
    "about.subtitle":
        "面向所有人的即玩游戏门户：打开即玩，看见进步，约上朋友。",
    "about.missionTitle":
        "我们的使命",
    "about.missionP1":
        "Game9K 精选最好的网页游戏，手机或电脑上即点即玩，无需安装，也无需账号。",
    "about.missionP2":
        "每一局都算数：你的纪录、连续天数和技能在所有游戏中累积，一条链接就能约上朋友。",
    "about.communityTitle":
        "由社区驱动",
    "about.communityP1":
        "但 Game9K 不只是一个个人工具；它是一个由玩家打造、为玩家服务的社区平台。",
    "about.communityP2":
        "无论你想发现新游戏、整理已有收藏，还是与朋友分享游戏清单，Game9K 都能满足你。我们的目标是把玩家聚在一起，打造一个分享游戏体验、发现新体验的空间。",
    "about.offerTitle":
        "我们提供什么",
    "about.offer1Title":
        "游戏管理",
    "about.offer1Text":
        "通过自定义状态跟踪、进度监控和个性化分类来整理你的游戏收藏。",
    "about.offer2Title":
        "发现",
    "about.offer2Text":
        "通过高级搜索筛选、热门游戏和个性化推荐探索数千款游戏。",
    "about.offer3Title":
        "社区",
    "about.offer3Text":
        "与其他玩家交流，分享你的游戏旅程，并通过社区功能发现新游戏。",
    "about.offer4Title":
        "跨平台",
    "about.offer4Text":
        "我们的响应式设计适用于所有设备，随时随地访问你的游戏库。",
    "about.futureTitle":
        "展望未来",
    "about.futureP1":
        "接下来，Game9K 将向越南游戏工作室开放：提交游戏、查看真实数据、拿走大部分收入。",
    "about.futureP2":
        "完整计划请见路线图页面。玩得开心！",
    "about.contactTitle":
        "联系我们",
    "about.contactText":
        "有建议、反馈，或者只是想打个招呼？我们很乐意听到你的声音！",
    "about.contactButton":
        "联系我们",
    "nav.profile":
        "个人资料",
    "nav.settings":
        "设置",
    "nav.adminPanel":
        "管理面板",
    "nav.logout":
        "退出登录",
    "settings.steamAccount":
        "Steam 账号",
    "settings.steamLinked":
        "Steam 关联成功。",
    "settings.steamNotLinkedText":
        "关联 Steam 账号即可用 Steam 登录并使用基于 Steam 的功能。",
    "settings.steamLink":
        "关联 Steam",
    "settings.steamUnlink":
        "解除关联",
    "settings.steamUnlinked":
        "已解除 Steam 关联。",
    "settings.steamLinkFailed":
        "关联 Steam 账号失败。",
    "settings.steamLinkError":
        "关联 Steam 时发生意外错误。",
    "settings.steamUnlinkFailed":
        "解除 Steam 关联失败。",
    "settings.steamUnlinkError":
        "解除 Steam 关联时发生意外错误。",
    "settings.steamAlreadyLinked":
        "该 Steam 账号已关联到其他账号。",
    "gameinfo.ratings":
        "评分",
    "gameinfo.igdbCommunity":
        "IGDB 社区",
    "gameinfo.igdbCritics":
        "IGDB 媒体",
    "gameinfo.igdbRating":
        "IGDB 评分",
    "gameinfo.userReviews":
        "玩家评价",
    "gameinfo.gameDetails":
        "游戏详情",
    "gameinfo.genres":
        "类型",
    "gameinfo.themes":
        "主题",
    "gameinfo.perspective":
        "视角",
    "gameinfo.gameModes":
        "游戏模式",
    "gameinfo.releaseDate":
        "发行日期",
    "gameinfo.platforms":
        "平台",
    "gameinfo.languageSupport":
        "支持语言",
    "gameinfo.filterLanguages":
        "筛选语言...",
    "gameinfo.noLanguages":
        "未找到语言。",
    "gameinfo.involvedCompanies":
        "参与公司",
    "gameinfo.developer":
        "开发",
    "gameinfo.porting":
        "移植",
    "gameinfo.publisher":
        "发行",
    "gameinfo.supporting":
        "支持",
    "gameinfo.shareThisGame":
        "分享这款游戏",
    "gamepage.summary":
        "简介",
    "gamepage.story":
        "剧情",
    "gamepage.bestDeals":
        "最佳优惠",
    "gamepage.viewAllDeals":
        "查看全部 {count} 个优惠",
    "gamepage.expandedGames":
        "扩展游戏",
    "gamepage.expansions":
        "资料片",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "捆绑包",
    "gamepage.remakes":
        "重制版",
    "gamepage.remasters":
        "复刻版",
    "gamepage.parentGame":
        "母游戏",
    "gamepage.standaloneExpansions":
        "独立资料片",
    "gamepage.forks":
        "衍生作",
    "gamepage.similarGames":
        "相似游戏",
    "reviews.title":
        "评价",
    "reviews.count":
        "这款游戏有 {count} 条评价",
    "reviews.write":
        "写评价",
    "reviews.loginToWrite":
        "登录后写评价",
    "reviews.emptyTitle":
        "来写第一条评价吧！",
    "reviews.emptyText":
        "分享你的看法，帮助其他玩家发现这款游戏。",
    "reviews.loadingTitle":
        "正在加载评价",
    "reviews.loadingText":
        "正在获取最新评价...",
    "reviews.errorTitle":
        "评价加载失败",
    "reviews.tryAgain":
        "重试",
    "reviews.noneTitle":
        "还没有评价",
    "reviews.noneText":
        "{username} 还没有写过评价。",
    "reviews.updating":
        "正在更新...",
    "reviews.sortDate":
        "日期",
    "reviews.sortRating":
        "评分",
    "reviews.pageOf":
        "第 {page} 页，共 {total} 页",
    "reviews.previous":
        "上一页",
    "reviews.next":
        "下一页",
    "reviews.edited":
        "已编辑",
    "reviews.noText":
        "没有评价内容",
    "review.edit":
        "编辑",
    "review.delete":
        "删除",
    "review.deleteAsAdmin":
        "以管理员身份删除",
    "review.report":
        "举报",
    "review.ban":
        "封禁",
    "review.deleteTitle":
        "删除评价",
    "review.cannotUndo":
        "此操作无法撤销",
    "review.deleteConfirm":
        "确定要删除这条评价吗？此操作是永久性的，无法撤销。",
    "review.deleteConfirmAdmin":
        "确定要以管理员身份删除这条评价吗？此操作是永久性的，无法撤销。",
    "review.showLess":
        "收起",
    "review.showMore":
        "展开",
    "review.reportTitle":
        "举报评价",
    "review.reportSubtitle":
        "告诉我们这条评价为何不当或带有攻击性。",
    "review.reportReason":
        "原因",
    "review.reportPlaceholder":
        "描述问题（例如：骚扰、仇恨言论、垃圾信息等）",
    "review.reportSubmitted":
        "举报已提交。感谢你帮助维护社区安全。",
    "review.reportSubmit":
        "提交举报",
    "review.reporting":
        "正在提交...",
    "review.banTitle":
        "封禁用户",
    "review.banPermanent":
        "此操作是永久性的",
    "review.banConfirm":
        "确定要封禁用户 {name} 吗？此操作将阻止该用户访问站点的任何功能。",
    "review.banReasonLabel":
        "封禁原因：",
    "review.banReasonPlaceholder":
        "填写封禁原因...",
    "review.banning":
        "正在封禁...",
    "review.banAction":
        "封禁用户",
    "review.banFailed":
        "封禁用户失败",
    "review.counter":
        "{count}/500 个字符",
    "reviewform.editTitle":
        "编辑评价",
    "reviewform.writeTitle":
        "写评价",
    "reviewform.editSubtitle":
        "更新你对这款游戏的看法",
    "reviewform.writeSubtitle":
        "分享你对这款游戏的看法",
    "reviewform.ratingLabel":
        "评分 *",
    "reviewform.opinionLabel":
        "看法（可选）",
    "reviewform.opinionPlaceholder":
        "分享你对这款游戏的看法...（最多 2000 个字符）",
    "reviewform.opinionHelp":
        "描述你喜欢或不喜欢的部分：玩法、画面、剧情等。",
    "reviewform.publish":
        "发布评价",
    "reviewform.update":
        "更新评价",
    "reviewform.saving":
        "正在保存...",
    "reviewform.selectRating":
        "请选择评分。",
    "share.text":
        "在 Game9K 上看看 {title}！",
    "share.twitter":
        "分享到 Twitter",
    "share.facebook":
        "分享到 Facebook",
    "share.reddit":
        "分享到 Reddit",
    "share.whatsapp":
        "分享到 WhatsApp",
    "share.copy":
        "复制链接",
    "share.copied":
        "链接已复制",
    "errors.gameNotFoundTitle":
        "哎呀！未找到游戏",
    "errors.gameNotFoundText":
        "抱歉，我们找不到你要找的游戏。",
    "errors.userNotFoundTitle":
        "哎呀！未找到用户",
    "errors.userNotFoundText":
        "抱歉，我们找不到你要找的用户。",
    "errors.privateProfileTitle":
        "私密资料",
    "errors.privateProfileText":
        "该资料为私密，无法查看。",
    "banned.title":
        "账号已被停用",
    "banned.text":
        "你的账号因违反使用条款已被停用。你无法访问站点的任何功能。",
    "banned.contact":
        "如果你认为这是误判，请联系支持团队。",
    "banned.signOut":
        "退出登录",
    "adminView.title":
        "管理员视图：这是私密资料",
    "adminView.text":
        "作为管理员，无论隐私设置如何，你都可以查看所有资料。",
    "legal.navTerms":
        "服务条款",
    "legal.navPrivacy":
        "隐私政策",
    "cancel":
        "取消",
    "review.close":
        "关闭",
    "reviews.errorCreating":
        "创建评价出错",
    "reviews.errorUpdating":
        "更新评价出错",
    "reviews.errorDeleting":
        "删除评价出错",
    "reviews.pageLabel":
        "第",
    "reviews.pageOfTail":
        "/ 共 {total} 页",
    "modal.trackProgress":
        "记录你的进度",
    "modal.trackSubtitle":
        "记录你与这款游戏的历程！",
    "modal.status":
        "状态",
    "modal.update":
        "更新状态",
    "modal.updating":
        "正在更新...",
    "modal.updateSuccess":
        "游戏状态已更新",
    "modal.updateFailed":
        "更新游戏状态失败，请重试。",
    "adm.pageTitle":
        "管理面板",
    "adm.pageSubtitle":
        "管理用户、评价和系统设置",
    "adm.tabUsers":
        "用户管理",
    "adm.tabReviews":
        "评价管理",
    "adm.tabReports":
        "举报",
    "adm.tabStats":
        "系统统计",
    "adm.tabSecurity":
        "安全设置",
    "adm.tabAudit":
        "审计日志",
    "adm.loading":
        "正在加载...",
    "adm.searchUsers":
        "搜索用户...",
    "adm.allRoles":
        "所有角色",
    "adm.roleUsers":
        "用户",
    "adm.roleAdmins":
        "管理员",
    "adm.allStatus":
        "所有状态",
    "adm.statusActive":
        "正常",
    "adm.statusBanned":
        "已封禁",
    "adm.usersFound":
        "找到 {count} 位用户",
    "adm.adminBadge":
        "管理员",
    "adm.bannedBadge":
        "已封禁",
    "adm.joined":
        "加入于 {when}",
    "adm.reviewsCount":
        "{count} 条评价",
    "adm.gamesCount":
        "{count} 款游戏",
    "adm.banUser":
        "封禁用户",
    "adm.unbanUser":
        "解除封禁",
    "adm.banTitle":
        "封禁用户",
    "adm.banWillBan":
        "这将永久封禁 {name}",
    "adm.banReasonLabel":
        "封禁原因：",
    "adm.banReasonPlaceholder":
        "请输入封禁该用户的原因...",
    "adm.banning":
        "正在封禁...",
    "adm.searchReviews":
        "搜索评价...",
    "adm.allRatings":
        "所有评分",
    "adm.stars":
        "{count} 星",
    "adm.allReviews":
        "所有评价",
    "adm.edited":
        "已编辑",
    "adm.original":
        "原始",
    "adm.reviewsFound":
        "找到 {count} 条评价",
    "adm.reviewForGame":
        "游戏 ID 的评价：",
    "adm.deleteReview":
        "删除评价",
    "adm.reports":
        "举报",
    "adm.filterAll":
        "全部",
    "adm.filterPending":
        "待处理",
    "adm.filterResolved":
        "已解决",
    "adm.filterDismissed":
        "已忽略",
    "adm.colReporter":
        "举报人",
    "adm.colTarget":
        "对象",
    "adm.colReportedUser":
        "被举报用户",
    "adm.colReason":
        "原因",
    "adm.colStatus":
        "状态",
    "adm.colCreated":
        "时间",
    "adm.colNotes":
        "备注",
    "adm.colActions":
        "操作",
    "adm.noReports":
        "没有举报",
    "adm.openTarget":
        "打开对象 ↗",
    "adm.viewNotes":
        "查看备注",
    "adm.resolve":
        "解决",
    "adm.dismiss":
        "忽略",
    "adm.total":
        "共 {count} 条",
    "adm.prev":
        "上一页",
    "adm.next":
        "下一页",
    "adm.pageOf":
        "第 {page} 页，共 {total} 页",
    "adm.resolveReport":
        "解决举报",
    "adm.dismissReport":
        "忽略举报",
    "adm.addNotes":
        "可添加备注记录你的决定。",
    "adm.resolutionNotes":
        "处理备注",
    "adm.resolutionPlaceholder":
        "描述采取的操作或补充背景（可选）",
    "adm.charsCounter":
        "{count}/1000 个字符",
    "adm.saving":
        "正在保存...",
    "adm.notesTitle":
        "处理备注",
    "adm.notesSubtitle":
        "由版主在处理/忽略时填写。",
    "adm.close":
        "关闭",
    "adm.reportResolved":
        "举报已解决",
    "adm.reportDismissed":
        "举报已忽略",
    "adm.reportUpdateFailed":
        "更新举报失败",
    "adm.statsTitle":
        "系统统计",
    "adm.statsSubtitle":
        "平台活跃度与用户参与度概览",
    "adm.statsFailed":
        "统计加载失败",
    "adm.totalUsers":
        "用户总数",
    "adm.registeredUsers":
        "已注册用户",
    "adm.activeUsers":
        "活跃用户",
    "adm.nonBanned":
        "未被封禁的用户",
    "adm.bannedUsers":
        "被封禁用户",
    "adm.suspendedAccounts":
        "被停用的账号",
    "adm.totalReviews":
        "评价总数",
    "adm.allReviewsLabel":
        "全部评价",
    "adm.gamesTracked":
        "已记录游戏",
    "adm.gamesWithStatus":
        "有状态的游戏",
    "adm.averageRating":
        "平均评分",
    "adm.overallRating":
        "总体评分",
    "adm.reviewsThisMonth":
        "本月评价",
    "adm.newReviews":
        "新评价",
    "adm.newUsersThisMonth":
        "本月新用户",
    "adm.recentRegistrations":
        "近期注册",
    "adm.userActivity":
        "用户活跃度",
    "adm.activeVsBanned":
        "活跃与被封禁用户",
    "adm.percentActive":
        "{value}% 活跃",
    "adm.reviewActivity":
        "评价活跃度",
    "adm.reviewsPerUser":
        "人均评价数",
    "adm.avgSuffix":
        "平均",
    "adm.monthlyGrowth":
        "月度增长",
    "adm.reviewsAdded":
        "+{count} 条评价",
    "adm.securityTitle":
        "安全设置",
    "adm.securitySubtitle":
        "监控和管理安全功能，测试防护机制",
    "adm.activeFeatures":
        "已启用的安全功能",
    "adm.securityTests":
        "安全测试",
    "adm.expected":
        "预期：",
    "adm.runTest":
        "运行测试",
    "adm.testing":
        "测试中...",
    "adm.recommendations":
        "安全建议",
    "adm.f1Title":
        "XSS 防护",
    "adm.f1Desc":
        "使用 DOMPurify 清理所有用户生成内容",
    "adm.f2Title":
        "输入校验",
    "adm.f2Desc":
        "使用 Zod schema 进行服务端校验",
    "adm.f3Title":
        "基于角色的访问控制",
    "adm.f3Desc":
        "仅限管理员的操作，并在服务端验证",
    "adm.f4Title":
        "用户封禁系统",
    "adm.f4Desc":
        "完整停用账号并清理数据",
    "adm.f5Title":
        "内容清理",
    "adm.f5Desc":
        "自动移除危险的 HTML/JavaScript",
    "adm.f6Title":
        "会话管理",
    "adm.f6Desc":
        "使用 NextAuth.js 进行安全认证",
    "adm.featureStatus":
        "已启用",
    "adm.t1Name":
        "XSS 脚本注入",
    "adm.t1Desc":
        "测试 <script> 标签注入",
    "adm.t1Expected":
        "被拦截并清理",
    "adm.t2Name":
        "JavaScript 协议",
    "adm.t2Desc":
        "测试链接中的 javascript: 协议",
    "adm.t2Expected":
        "协议被移除",
    "adm.t3Name":
        "事件处理器",
    "adm.t3Desc":
        "测试 onclick、onerror 处理器",
    "adm.t3Expected":
        "事件处理器被移除",
    "adm.t4Name":
        "Iframe 注入",
    "adm.t4Desc":
        "测试 iframe 标签注入",
    "adm.t4Expected":
        "iframe 标签被移除",
    "adm.testPassed":
        "测试通过！清理后的内容：{content}",
    "adm.testFailed":
        "测试失败：{error}",
    "adm.testError":
        "运行安全测试时出错",
    "adm.r1Title":
        "定期安全审计",
    "adm.r1Desc":
        "定期进行安全审查和渗透测试",
    "adm.r2Title":
        "监控用户活动",
    "adm.r2Desc":
        "跟踪可疑模式和异常用户行为",
    "adm.r3Title":
        "保持依赖更新",
    "adm.r3Desc":
        "定期更新所有软件包和依赖",
    "adm.r4Title":
        "备份策略",
    "adm.r4Desc":
        "实施定期数据库备份和灾难恢复计划",
    "adm.auditTitle":
        "审计日志",
    "adm.auditSubtitle":
        "查看所有管理员操作，用于安全与合规",
    "adm.filterByAction":
        "按操作筛选...",
    "adm.filterByAdminId":
        "按管理员 ID 筛选（UUID 格式）...",
    "adm.invalidUuid":
        "UUID 格式无效。示例：xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "所有类型",
    "adm.typeUser":
        "用户",
    "adm.typeReview":
        "评价",
    "adm.typeSystem":
        "系统",
    "adm.logsFound":
        "找到 {count} 条日志 • 第 {page} 页，共 {total} 页",
    "adm.labelAdmin":
        "管理员：",
    "adm.labelTarget":
        "对象：",
    "adm.labelDetails":
        "详情：",
    "adm.reportLoadFailed":
        "加载举报失败",
    "adm.banError":
        "封禁用户时出错",
    "adm.unbanError":
        "解除封禁时出错",
    "adm.deleteReviewError":
        "删除评论时出错",
    "adm.actionUserBanned":
        "已封禁用户",
    "adm.actionUserUnbanned":
        "已解除封禁",
    "adm.actionReviewDeleted":
        "已删除评论",
    "adm.actionAdminLogin":
        "管理员登录",
    "adm.typeGame":
        "游戏",
    "adm.previous":
        "上一页",
    "a11y.homeLink":
        "返回首页",
    "a11y.profilePicture":
        "头像",
    "a11y.userProfileImage":
        "{name} — 头像",
    "a11y.gameScreenshot":
        "游戏截图",
    "a11y.screenshotIndex":
        "游戏截图 {index}",
    "a11y.prevScreenshots":
        "上一组截图",
    "a11y.nextScreenshots":
        "下一组截图",
    "rating.clickToViewReviews":
        "点击查看评论",
    "rating.reviewCount":
        "（{count} 条评论）",
    "rating.excellent":
        "极佳",
    "rating.veryGood":
        "很好",
    "rating.good":
        "好",
    "rating.regular":
        "一般",
    "rating.bad":
        "差",
    "search.loading":
        "加载中...",
    "search.minChars":
        "请至少输入 3 个字符再进行搜索。",
    "search.viewMore":
        "查看更多结果...",
    "search.shortcut":
        "快捷键：{key} + K",
    "search.arcadeTitle":
        "即玩小游戏",
    "search.arcadeCount":
        "{count} 款即玩小游戏",
    "search.arcadeHeading":
        "即玩小游戏（{count}）",
    "search.plan.heading":
        "个性化游戏计划",
    "search.plan.forTerm":
        "针对：{term}",
    "search.plan.stage1":
        "第 1 站 — 热身与初触灵感",
    "search.plan.stage1Desc":
        "5 分钟 · 轻松开局，首屏几乎必胜",
    "search.plan.stage2":
        "第 2 站 — 核心技能",
    "search.plan.stage2Desc":
        "10 分钟 · 精准嵌入你所需技能的游戏",
    "search.plan.stage3":
        "第 3 站 — 实践与连接",
    "search.plan.stage3Desc":
        "5 分钟 · 轻松任务，以可分享的高光卡收尾",
    "search.plan.stageMinutes":
        "{minutes} 分钟",
    "search.plan.start":
        "立即开始第 1 站",
    "search.plan.share":
        "分享此计划",
    "search.plan.copied":
        "链接已复制！",
    "search.plan.familyTipTitle":
        "回想一下：",
    "search.plan.familyTip":
        "今天游戏里哪个挑战最考验你的耐心？",
    "search.plan.empty":
        "信号不足，暂时无法生成计划 — 请更具体地描述你的目标。",
    "search.plan.badge":
        "用这段描述生成游戏计划 →",
    "search.plan.verseCard":
        "光之卡 · {ref}",
    "search.plan.pick1":
        "即点即玩，首屏几乎必胜",
    "search.plan.pick2":
        "精准匹配你描述中的技能",
    "search.plan.pick3":
        "温暖有创意 — 轻松收尾本次游玩",
    "search.plan.privacy":
        "建议在你的设备上运行 — 数据不会离开你的手机。",
    "search.plan.progressChip":
        "{done}/{total} 站",
    "search.plan.continueStage":
        "继续第 {n} 站",
    "search.plan.completeTitle":
        "🎉 路程完成！",
    "search.plan.completeSub":
        "{minutes} 分钟快乐时光 — 3 站全部完成。",
    "search.plan.actionTitle":
        "在生活中实践：",
    "search.plan.sendParents":
        "发给朋友",
    "search.plan.backToPlan":
        "返回计划",
    "search.plan.sharedLabel":
        "一位朋友与你分享了这个路线：",
    "search.plan.retrySearch":
        "重新描述",
    "play.planBar.stage":
        "第 {n}/3 站",
    "play.planBar.done":
        "已完成 ✓",
    "play.planBar.back":
        "返回计划",
    "nav.passport":
        "护照",
    "passport.title":
        "探险家护照",
    "passport.subtitle":
        "本设备上已走过的 {plans} 段旅程",
    "passport.badgesTitle":
        "徽章",
    "passport.shield":
        "每周盾牌 — 生病休息不损失任何东西",
    "passport.xpNote":
        "XP Loyalty — 用于在 Launchpad 投票选出下一款善意游戏",
    "passport.empty":
        "本设备还没有旅程 — 先创建一个游戏计划吧！",
    "passport.cta":
        "创建游戏计划",
    "passport.open":
        "查看护照",
    "passport.badge1Name":
        "启程者",
    "passport.badge1Desc":
        "完成第一段旅程（3/3 站）",
    "passport.badge2Name":
        "数学小达人",
    "passport.badge2Desc":
        "5 段含数学轴的旅程",
    "passport.badge3Name":
        "好朋友",
    "passport.badge3Desc":
        "5 段含分享与协作轴的旅程",
    "passport.badge4Name":
        "好听众",
    "passport.badge4Desc":
        "3 段含聆听轴的旅程（Lc 11,28）",
    "passport.badge5Name":
        "创造者",
    "passport.badge5Desc":
        "3 段含创造轴的旅程（St 1,27）",
    "passport.badge6Name":
        "传信人",
    "passport.badge6Desc":
        "与朋友分享 10 条路线",
    "nav.playground":
        "游乐场",
    "playground.title":
        "游戏评审游乐场",
    "playground.subtitle":
        "Game9K Portal 按 5 条标准评审游戏 — 全程在设备上运行，数据来自游戏目录。",
    "playground.stepOf":
        "第 {current}/{total} 步",
    "playground.criteriaTitle":
        "Portal 标准",
    "playground.c1":
        "资料完整 — 标题 + 简介",
    "playground.c2":
        "带技能或美德轴",
    "playground.c3":
        "图片安全（HTTPS）",
    "playground.c4":
        "可沙箱运行（HTTPS）",
    "playground.c5":
        "简介足够详细",
    "playground.score":
        "达到 {passed}/5 条标准",
    "playground.verdict":
        "达到 Game9K Portal 标准",
    "playground.verdictFail":
        "未达标 — 需再检查",
    "playground.next":
        "下一个游戏",
    "playground.play":
        "开始游戏",
    "playground.note":
        "标准就在本页运行 — 查看时不调用任何 API，数据不离开设备。",
    "pagination.prev":
        "上一页",
    "pagination.next":
        "下一页",
    "pagination.page":
        "第 {n} 页",
    "search.igdbTitle":
        "IGDB 游戏",
    "game.unknownName":
        "未知名称",
    "game.unknownCategory":
        "未知类型",
    "game.unknownGenre":
        "未知类型",
    "game.unknownPlatforms":
        "未知平台",
    "game.unknownReleaseDate":
        "未知发行日期",
    "game.releasedOn":
        "发行：{date}",
    "game.releasedYear":
        "发行于 {year}",
    "signIn.steam":
        "使用 Steam 登录",
    "auth.errorTitle":
        "抱歉，出了点问题。",
    "auth.errorBackPrefix":
        "要重新登录，",
    "auth.successTitle":
        "登录成功！",
    "auth.successBackPrefix":
        "你的纪录和连续天数现在会在所有设备上保留。返回首页，",
    "auth.clickHere":
        "请点击此处",
    "modal.selectStatus":
        "请选择一个状态",
    "error.profileLoad":
        "加载个人资料时出错，请稍后再试。",
    "review.you":
        "你",
    "review.adminView":
        "管理员视图",
    "review.anonymousUser":
        "匿名用户",
    "review.unknownUser":
        "用户",
    "review.reportSubmitFailed":
        "提交举报失败",
    "review.reportSubmitError":
        "举报时出错",
    "review.reportSubmitSuccess":
        "举报已提交，感谢你帮助维护社区安全。",
    "settings.usernameRequired":
        "请输入用户名",
    "settings.usernameTooShort":
        "用户名至少需要 3 个字符",
    "settings.usernameTooLong":
        "用户名不能超过 255 个字符",
    "settings.usernameCharset":
        "用户名只能包含字母、数字、下划线（_）和连字符（-），不能包含空格。",
    "settings.usernameStart":
        "用户名必须以字母或数字开头",
    "settings.usernameEnd":
        "用户名必须以字母或数字结尾",
    "a11y.gameCover":
        "{name} 封面图",
    "a11y.storeLogo":
        "{name} 标志",
    "err.reviewExists":
        "你已评价过这款游戏",
    "err.reviewNotFound":
        "未找到评价",
    "err.reviewInvalid":
        "评价内容无效",
    "err.reviewTooLong":
        "评价内容不能超过 2000 个字符",
    "err.reviewDangerous":
        "评价内容包含可能有害的代码",
    "err.reviewRewritten":
        "评价内容在清理过程中被大幅修改",
    "err.reportDuplicate":
        "你已举报过此内容",
    "err.reportTargetMissing":
        "未找到被举报的内容",
    "err.banAdmin":
        "无法停用管理员账号",
    "err.banAlready":
        "该账号已被停用",
    "err.unbanNotBanned":
        "该账号未被停用",
    "err.userNotFound":
        "未找到用户",
    "err.usernameTaken":
        "该用户名已被使用",
    "err.unauthorized":
        "请先登录后再操作",
    "err.forbidden":
        "你没有执行此操作的权限",
    "err.generic":
        "出现问题，请稍后重试。",
    "err.validation":
        "提交的数据无效",
    "err.jsonBody":
        "无法读取请求内容",
    "err.reviewsLoadFailed":
        "无法加载评价，请稍后重试。",
    "meta.title":
        "Game9K — 你的「值得玩」游戏待办清单",
    "meta.description":
        "Game9K 把你的游戏库变成「值得玩」的待办清单：标记未开始、正在玩、已完成或已暂停的游戏，决定先玩哪款，并在购买前比较价格。",
    "meta.keywordBacklog":
        "游戏待办清单",
    "meta.keywordVideoGames":
        "电子游戏",
    "meta.keywordTracker":
        "游戏追踪",
    "a11y.ogImage":
        "Game9K 标志",
    "confirm":
        "确认",
    "working":
        "处理中…",
    "a11y.profileMenu":
        "打开个人资料菜单",
    "play.title":
        "即玩游戏厅",
    "play.subtitle":
        "{count} 款免费浏览器游戏，无需安装。这是第二个目录——你同样可以把它们加入「值得玩」游戏待办清单并评价，就像 IGDB 游戏一样。",
    "play.nav":
        "即玩",
    "play.sourceArcade":
        "来源：Game9K — 内嵌游戏，同样可以加入待办清单并评价",
    "play.sourceIgdb":
        "来源：IGDB — 你在待办清单中跟踪的游戏",
    "play.searchPlaceholder":
        "搜索即玩游戏...",
    "play.noResults":
        "没有匹配的游戏。",
    "play.play":
        "开始游戏",
    "play.loading":
        "正在加载游戏…",
    "play.blockedTitle":
        "该游戏不允许内嵌",
    "play.blockedText":
        "发行方设置了 X-Frame-Options，游戏无法在框架中运行。",
    "play.backToCatalog":
        "返回目录",
    "play.allGames":
        "全部",
    "play.gameCount":
        "{count} 款游戏",
    "play.notFound":
        "找不到该游戏。",
    "play.externalNote":
        "游戏运行在发行方的基础设施上，而非 Game9K。",
    "play.category.puzzle":
        "益智",
    "play.category.arcade":
        "街机",
    "play.category.match3":
        "三消",
    "play.category.mahjong":
        "麻将",
    "play.category.cards":
        "纸牌与记忆",
    "play.category.quiz":
        "问答",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "冒险",
    "play.category.platform":
        "平台跳跃",
    "play.category.shooter":
        "射击",
    "play.category.racing":
        "赛车",
    "play.category.sports":
        "体育",
    "play.category.stickman":
        "火柴人",
    "play.category.girls":
        "时尚与化妆",
    "play.showLess":
        "收起",
    "play.browseAll":
        "浏览全部 {count} 款游戏",
    "play.scrollPrev":
        "向左滚动",
    "play.scrollNext":
        "向右滚动",
    "play.resultsFor":
        "“{term}”的搜索结果（{count}）",
    "play.chooseCategory":
        "选择分类",
    "play.chooseCategoryAll":
        "全部分类（{count} 个游戏）",
    "play.categoryLabel":
        "分类",
    "play.sourceLabel":
        "来源",
    "play.recentTitle":
        "最近玩过的游戏：",
    "play.recentCount":
        "已玩过 {count} 款",
    "nav.gamification":
        "等级与徽章",
    "gamif.title":
        "你的游戏旅程",
    "gamif.subtitle":
        "每局、新游戏、个人最佳和每日挑战都能获得 XP。只和自己比。",
    "gamif.signInTitle":
        "登录以使用家庭角",
    "gamif.signInText":
        "上面的 XP、连续天数和徽章已保存在本设备。登录可跨设备保留并查看 XP 记录。",
    "gamif.hud.level":
        "等级",
    "gamif.hud.xp":
        "总 XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "连续天数",
    "gamif.hud.hpNote":
        "5 颗心，每 30 分钟恢复 1 颗。HP 是温和的预算——没心时仍可浏览和编辑清单。",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP 升级下一级",
    "gamif.hud.streakDays":
        "连续 {count} 天",
    "gamif.rules.title":
        "XP 获取方式",
    "gamif.rules.note":
        "所有点数由服务器发放并带幂等键——重复点击不会重复发放。",
    "gamif.ledger.title":
        "最近动态",
    "gamif.ledger.empty":
        "还没有动态。把一款游戏设为“正在玩”即可开始获得 XP。",
    "gamif.family.title":
        "家庭角落",
    "gamif.family.subtitle":
        "选择开启后，家长才可查看你的进度——完全由你掌控。",
    "gamif.family.hint13":
        "适合 13 岁及以上。没有公开排行榜，也不记录详细游玩日志。",
    "gamif.family.optIn":
        "开启家庭角落",
    "gamif.family.optedIn":
        "已开启",
    "gamif.family.optOut":
        "关闭并删除家庭数据",
    "gamif.family.nickname":
        "昵称",
    "gamif.family.nicknamePlaceholder":
        "给家人看的名字（无需真名）",
    "gamif.family.inviteTitle":
        "生成邀请码",
    "gamif.family.invitePlayer":
        "我是玩家",
    "gamif.family.inviteParent":
        "我是家长",
    "gamif.family.generate":
        "生成",
    "gamif.family.codeNote":
        "一次性码，24 小时后失效。请当面或私聊分享，切勿放进网址。",
    "gamif.family.codeActiveUntil":
        "有效期至 {time} — 此码过期或被使用后才能创建新码。",
    "gamif.family.acceptTitle":
        "输入邀请码",
    "gamif.family.accept":
        "接受",
    "gamif.family.linksTitle":
        "家庭关联",
    "gamif.family.linksEmpty":
        "还没有关联。",
    "gamif.family.asPlayer":
        "关联的家长",
    "gamif.family.asParent":
        "你关注的玩家",
    "gamif.family.pause":
        "暂停分享",
    "gamif.family.resume":
        "恢复分享",
    "gamif.family.unlink":
        "取消关联",
    "gamif.family.paused":
        "分享已暂停",
    "gamif.family.suggestionsTitle":
        "给你的建议",
    "gamif.family.suggestionsEmpty":
        "还没有建议。",
    "gamif.family.dismiss":
        "忽略",
    "gamif.family.dismissedTitle":
        "你已忽略的游戏",
    "gamif.family.restore":
        "恢复",
    "gamif.family.overviewTitle":
        "玩家概览",
    "gamif.family.overviewButton":
        "查看概览",
    "gamif.family.overviewEmpty":
        "还没有概览数据。",
    "gamif.family.participation":
        "参与分",
    "gamif.family.participationNote":
        "每款游戏每 UTC 日 1 分，每天最多 10 分。这只记录参与，不代表完成。",
    "gamif.family.suggestTitle":
        "推荐一款游戏",
    "gamif.family.toneGentle":
        "温和",
    "gamif.family.toneDirect":
        "直接",
    "gamif.family.suggestButton":
        "发送建议",
    "gamif.family.suggested":
        "建议已发送",
    "gamif.loading":
        "加载中…",
    "gamif.error":
        "无法加载数据，请重试。",
    "gamif.event.GAME_STARTED":
        "开始游玩",
    "gamif.event.GAME_COMPLETED":
        "完成游戏",
    "gamif.event.REVIEW_CREATED":
        "写了评价",
    "gamif.event.THINKING_GAME_PLAYED":
        "玩了思维类游戏",
    "gamif.event.SESSION_ABANDONED":
        "中途离开",
    "gamif.hud.hpDecayNote":
        "整天没有活动：−1 心。离开思维类游戏超过 2 分钟且未更改状态：−1 心。不会低于 0。",
    "settings.gamificationTitle":
        "XP/HP 与家庭角落",
    "settings.gamificationHelp":
        "查看等级、心，并开启或关闭家长家庭角落。",
    "settings.gamificationOpen":
        "打开",
    "gamif.family.qrLabel":
        "家庭邀请二维码",
    "gamif.family.qrHint":
        "用相机扫描：未注册的用户将凭此邀请注册成为成员；已注册的成员会直接打开码，一键应用家庭连接。",
    "gamif.family.scanButton":
        "用相机扫描",
    "gamif.family.scanTitle":
        "扫描邀请二维码",
    "gamif.family.scanClose":
        "关闭",
    "gamif.family.scanHint":
        "把二维码放在框内。",
    "gamif.family.scanStarting":
        "正在打开相机…",
    "gamif.family.scanNotInvite":
        "该二维码不是家庭邀请码。",
    "gamif.family.scanPermissionDenied":
        "相机权限被拒绝。请在浏览器设置中允许相机后重试。",
    "gamif.family.scanNoCamera":
        "此设备上未找到相机。",
    "gamif.family.scanUnsupported":
        "此浏览器不支持相机扫描。",
    "gamif.family.scanInsecure":
        "相机只能在安全连接（HTTPS）下使用。",
    "gamif.family.scanError":
        "无法打开相机，请重试。",
    "gamif.family.refreshLinks":
        "刷新",
    "gamif.family.thinkingPlayed":
        "玩过的思维类游戏",
    "gamif.family.listSummary":
        "清单摘要",
    "gamif.family.suggestionSummary":
        "游戏建议",
    "gamif.family.suggestionPendingCount":
        "待处理",
    "gamif.family.suggestionPlayedCount":
        "已游玩",
    "gamif.family.suggestionDismissedCount":
        "已忽略",
    "gamif.family.parentInviteHint":
        "邀请前无需开启：家长不分享任何数据，由玩家在接受邀请前开启。",
    "home.aboutLink":
        "进一步了解 Game9K →",
    "play.slowTitle":
        "加载较慢，试试更轻量的游戏？",
    "play.roundDoneAsk":
        "这一局结束了？",
    "result.title":
        "本局结束",
    "result.score":
        "本局得分",
    "result.best":
        "个人最佳",
    "result.newBest":
        "新的个人最佳！",
    "result.overBest":
        "比旧纪录高 {delta}",
    "result.firstBest":
        "这是你在本游戏的第一个纪录",
    "result.noScore":
        "该游戏暂不提供分数，本局仍计入。",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "连续 {days} 天",
    "result.playAgain":
        "再玩一次",
    "result.challenge":
        "挑战好友",
    "result.share":
        "分享",
    "result.close":
        "关闭",
    "result.offline":
        "离线中 · 联网后同步",
    "result.linkCopied":
        "链接已复制",
    "result.challengeText":
        "我在 Game9K 的 {game} 中得了 {score} 分，你能超过吗？",
    "result.shareText":
        "在 Game9K 上即玩 {game}，无需安装。",
    "save.text":
        "你的进度保存在本设备上。登录即可在任何设备上保留纪录和连续天数。",
    "save.signIn":
        "登录",
    "save.later":
        "稍后",
    "save.done":
        "已将 {count} 局保存到你的账户",
    "save.doneNoRounds":
        "本设备的进度已关联到你的账户",
    "gamif.event.ROUND_FINISHED":
        "完成一局",
    "gamif.event.NEW_GAME_TRIED":
        "尝试新游戏",
    "gamif.event.PERSONAL_BEST":
        "刷新个人最佳",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "完成每日挑战",
    "gamif.event.STREAK_MILESTONE":
        "连续天数里程碑（7、30、100）",
    "gamif.event.MERGE_DEDUP":
        "合并进度时移除重复奖励",
    "gamif.rules.cap":
        "每天最多 {cap} 次",
    "gamif.longestStreak":
        "最长：{count} 天",
    "gamif.restDayNote":
        "每周自动有 1 天休息日，不会中断连续天数。",
    "gamif.guestNote":
        "你正以访客身份游玩：进度保存在本设备。",
    "badges.title":
        "徽章",
    "badges.next":
        "下一级：{target}",
    "badges.maxed":
        "已达最高级",
    "badges.plans":
        "练习路线徽章",
    "badge.explorer.name":
        "探索者",
    "badge.explorer.desc":
        "玩 {target} 款不同的游戏",
    "badge.persistent.name":
        "坚持不懈",
    "badge.persistent.desc":
        "保持连续 {target} 天",
    "badge.recorder.name":
        "纪录达人",
    "badge.recorder.desc":
        "刷新 {target} 次个人最佳",
    "badge.guide.name":
        "引路人",
    "badge.guide.desc":
        "你邀请的 {target} 位朋友在另一天回来玩",
    "daily.title":
        "今日挑战",
    "daily.subtitle":
        "每天一款游戏、一个小目标。完成可得 +20 XP 并保持连续天数。",
    "daily.goal.ROUNDS":
        "玩 {target} 局 {game}",
    "daily.goal.PLAY_MINUTES":
        "玩 {game} {target} 分钟",
    "daily.goal.SCORE":
        "在 {game} 中得到 {target} 分",
    "daily.reward":
        "完成可得 +20 XP",
    "daily.play":
        "立即开玩",
    "daily.done":
        "今日已完成",
    "daily.progressRounds":
        "{n}/{target} 局",
    "daily.progressMinutes":
        "{n}/{target} 分钟",
    "daily.progressScore":
        "今日最佳：{n}",
    "daily.none":
        "今天暂无挑战，稍后再来。",
    "daily.week":
        "最近 7 天",
    "daily.syncNote":
        "每局结束几秒后更新进度。",
    "daily.reminder":
        "你今天还没玩。玩一局即可保持 {days} 天连续。",
    "daily.reminderStart":
        "今日挑战正在等你。",
    "daily.dismiss":
        "隐藏",
    "daily.open":
        "查看挑战",
    "nav.daily":
        "挑战",
    "skill.MEMORY":
        "记忆",
    "skill.LOGIC":
        "逻辑",
    "skill.REFLEX":
        "反应",
    "skill.LANGUAGE":
        "语言",
    "skill.MATH":
        "数学",
    "skill.CREATIVITY":
        "创造力",
    "home.shelf.continue":
        "继续游戏",
    "home.shelf.quick":
        "5 分钟小憩",
    "home.shelf.quickSub":
        "即点即玩，每局只需几分钟。",
    "home.shelf.brain":
        "锻炼记忆与逻辑",
    "home.shelf.brainSub":
        "解谜、配对、麻将和数字游戏。",
    "home.shelf.friends":
        "和朋友一起玩",
    "home.shelf.friendsSub":
        "有分数，可挑战好友超越。",
    "home.shelf.fresh":
        "新上架",
    "home.shelf.freshSub":
        "30 天试玩中，你的游玩帮助决定去留。",
    "home.categories":
        "按类别",
    "home.allGames":
        "查看全部游戏",
    "home.awaited":
        "值得期待的游戏",
    "share.title":
        "分享",
    "share.titleChallenge":
        "挑战好友",
    "share.close":
        "关闭",
    "share.copiedZalo":
        "链接已复制，请粘贴到 Zalo 聊天中。",
    "share.copiedMessenger":
        "链接已复制，请粘贴到 Messenger。",
    "share.copiedTiktok":
        "链接已复制，请粘贴到 TikTok 私信。",
    "share.failed":
        "无法生成链接，请重试。",
    "share.resultText":
        "我刚在 Game9K 的 {game} 中得了 {score} 分。",
    "landing.opening":
        "正在打开 {game}…",
    "landing.openingHome":
        "正在打开 Game9K…",
    "landing.open":
        "立即打开",
    "landing.unknown":
        "此链接已失效，但游戏仍在等你。",
    "landing.home":
        "返回首页",
    "challenge.title":
        "挑战",
    "challenge.friend":
        "你的朋友",
    "challenge.headline":
        "{name} 在 {game} 中得了 {score} 分。你能超越吗？",
    "challenge.lowerBetter":
        "此游戏分数越低越好。",
    "challenge.accept":
        "接受挑战",
    "challenge.expired":
        "此挑战已过期。",
    "challenge.playGame":
        "玩这个游戏",
    "challenge.daysLeft":
        "还剩 {days} 天",
    "challenge.yourBest":
        "你的最佳：{score}",
    "challenge.beaten":
        "你超越了 {name}！",
    "challenge.behind":
        "还差 {n} 分。",
    "challenge.rematch":
        "反向挑战",
    "challenge.own":
        "这是你发起的挑战，把链接发给朋友吧。",
    "challenge.target":
        "目标分数：{score}",
    "challenge.accepted":
        "已接受挑战。7 天内的每局都计入。",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "复制链接",
    "sheet.more":
        "更多…",
    "sheet.copied":
        "链接已复制。",
    "challenge.beatenAnon":
        "你超越了挑战分数！",
    "mych.title":
        "我的挑战",
    "mych.sent":
        "我发起的",
    "mych.taken":
        "我接受的",
    "mych.empty":
        "还没有挑战。玩一局有分数的游戏，然后点“挑战好友”。",
    "mych.stats":
        "{n} 人接受 · {b} 人超越",
    "mych.guestNote":
        "这是本设备的挑战记录。登录可在所有设备上保留。",
    "mych.open":
        "打开",
    "mych.expired":
        "已过期",
    "mych.notPlayed":
        "尚未游玩",
    "signIn.zalo":
        "使用 Zalo 登录",
    "signIn.tagline":
        "在所有设备上保留你的纪录和连续天数",
    "signIn.otherWays":
        "其他方式",
    "signIn.guestNote":
        "你在此设备上的进度会转入你的账户。",
    "time.warnGame":
        "今天这个游戏还剩 {minutes} 分钟",
    "time.warnDay":
        "今天还剩 {minutes} 分钟",
    "time.ok":
        "知道了",
    "time.hitTitle":
        "今天玩得够多了",
    "time.hitGame":
        "你今天已经玩这个游戏 60 分钟了。明天见！",
    "time.hitDay":
        "你今天已在 Game9K 玩了 180 分钟。明天见！",
    "time.ageTitle":
        "此游戏仅限 18 岁以上玩家",
    "time.ageBlocked":
        "去首页试试别的游戏吧。",
    "time.seeToday":
        "查看游戏时间",
    "time.breakTitle":
        "休息一下吧？",
    "time.breakText":
        "你已经连续玩了 60 分钟。站起来喝点水，让眼睛休息一下再回来。",
    "time.breakContinue":
        "继续玩",
    "time.title":
        "游戏时间",
    "time.allDevices":
        "统计你登录的所有设备。",
    "time.thisDevice":
        "仅统计此设备。登录即可合并所有设备。",
    "time.today":
        "今天",
    "time.week":
        "过去 7 天",
    "time.minutes":
        "{n} 分钟",
    "time.none":
        "你今天还没玩过游戏。",
    "time.minorRule":
        "未满 18 岁账户：每个游戏最多 60 分钟，每天最多 180 分钟（第 147 号法令）。",
    "age.title":
        "你是哪一年出生的？",
    "age.why":
        "Game9K 需要你的出生年份来执行未满 18 岁的游戏时间规定。我们不询问日月，也不会向任何人显示。",
    "age.yearLabel":
        "出生年份",
    "age.pick":
        "选择年份",
    "age.minorNote":
        "你的账户将限制每个游戏 60 分钟、每天 180 分钟，资料保持私密。",
    "age.confirm":
        "确认",
    "age.changeRule":
        "你可以在“游戏时间”页面每 30 天修改一次出生年份。",
    "age.adminRule":
        "改为 18 岁以上需要管理员审核。",
    "age.failed":
        "保存失败，请重试。",
    "age.save":
        "保存",
    "age.saved":
        "已保存。",
    "age.pendingAdmin":
        "请求已发送，管理员会尽快审核。",
    "age.pendingYear":
        "待审核：{year} 年。",
    "age.tooSoon":
        "你最近修改过，{date} 起可再次修改。",
    "friends.title":
        "好友群组",
    "friends.subtitle":
        "每周和朋友家人比拼 XP。没有聊天，也没人看到你的游戏时间。",
    "friends.signInText":
        "登录后即可创建或加入好友群组。",
    "friends.members":
        "{n} 人",
    "friends.paused":
        "已暂停分享",
    "friends.empty":
        "你还没有加入任何群组。创建一个或输入朋友的邀请码。",
    "friends.nickname":
        "群内昵称",
    "friends.nicknameHint":
        "例如：小娜",
    "friends.privacy":
        "群组只能看到你的昵称、连续天数、本周 XP 和你置顶的纪录。",
    "friends.joinTitle":
        "用邀请码加入",
    "friends.code":
        "邀请码",
    "friends.join":
        "加入",
    "friends.previewLine":
        "群组“{name}” · {n} 人",
    "friends.createTitle":
        "创建群组",
    "friends.groupName":
        "群组名称",
    "friends.groupNameHint":
        "例如：10A 班",
    "friends.create":
        "创建",
    "friends.err.tooMany":
        "每人最多加入 5 个群组，请先退出一个。",
    "friends.err.full":
        "该群组已满 50 人。",
    "friends.err.invite":
        "邀请码错误、已过期或已撤销。",
    "friends.err.name":
        "请输入名称和昵称。",
    "friends.err.notMember":
        "你不在这个群组中。",
    "friends.err.slow":
        "请稍后再试。",
    "friends.err.generic":
        "出错了，请重试。",
    "friends.back":
        "好友群组",
    "friends.weekNote":
        "周榜从周一开始",
    "friends.board":
        "本周 XP",
    "friends.owner":
        "群主",
    "friends.you":
        "你",
    "friends.pausedOther":
        "暂停分享中",
    "friends.streak":
        "🔥 {n} 天",
    "friends.pinned":
        "📌 {game}：{score}",
    "friends.inviteTitle":
        "邀请他人",
    "friends.inviteRule":
        "邀请码有效 24 小时，最多使用 49 次，可随时撤销。",
    "friends.qrLabel":
        "扫码加入",
    "friends.expires":
        "{time} 过期",
    "friends.copyLink":
        "复制邀请链接",
    "friends.newCode":
        "生成邀请码",
    "friends.inviteLine":
        "有效邀请码：{used}/{max} 次 · {time} 过期",
    "friends.revoke":
        "撤销",
    "friends.mySettings":
        "你的设置",
    "friends.pauseLabel":
        "暂停向此群组分享 XP、连续天数和纪录",
    "friends.leave":
        "退出群组",
    "friends.leaveAsk":
        "退出此群组？",
    "friends.leaveOwner":
        "退出？群主将转给最早加入的成员。",
    "friends.leaveLast":
        "你是最后一位成员，退出将删除群组。继续？",
    "nav.friends":
        "好友",
    "play.hiddenTitle":
        "游戏暂时隐藏",
    "play.hiddenText":
        "该游戏正在复审，暂时无法在 Game9K 上玩。试试别的游戏吧。",
    "play.hiddenSuggest":
        "你可能会喜欢",
    "games.sortBy":
        "排序",
    "games.sortQ":
        "质量",
    "games.sortNew":
        "最新",
    "games.sortPopular":
        "本周最多人玩",
    "skills.title":
        "技能档案",
    "skills.intro":
        "每周将你的最佳成绩与过去 28 天玩过同一游戏的所有玩家比较，按 0–100 计分。没有总分。",
    "skills.thisDevice":
        "这是本设备的档案。登录即可在所有设备上保留。",
    "skills.playMore":
        "多玩几局即可看到",
    "skills.latest":
        "最近一周",
    "skills.week":
        "{date} 当周",
    "skills.noScore":
        "暂无分数",
    "skills.table":
        "以表格查看",
    "skills.weekCol":
        "周",
    "skills.practiceTitle":
        "练习{skill}",
    "skills.practiceIntro":
        "这是你目前最弱的技能。试试三阶段计划，或一款没玩过的游戏：",
    "skills.planCta":
        "{skill}练习计划",
    "skills.empty":
        "还没有技能分数。每周玩至少 3 局带技能标签的游戏后，分数会在每晚计算。",
    "skills.offline":
        "无法加载档案，请稍后再试。",
    "skills.chartLabel":
        "{skill}：12 周分数",
    "nav.skills":
        "技能",
    "recap.title":
        "回顾",
    "recap.weekTitle":
        "{from} – {to} 周",
    "recap.weekEmpty":
        "上周你没有玩。本周见！",
    "recap.rounds":
        "局",
    "recap.minutes":
        "游戏分钟",
    "recap.days":
        "游戏天数",
    "recap.records":
        "新纪录",
    "recap.newGames":
        "尝试的新游戏",
    "recap.streak":
        "当前连续天数",
    "recap.topGame":
        "玩得最多",
    "recap.improved":
        "进步最大：{skill}（+{n}）",
    "recap.yearTitle":
        "你的 {year} 年",
    "recap.yearOpen":
        "开放至 2 月 15 日，正好赶上春节。",
    "recap.gamesPlayed":
        "玩过的游戏",
    "recap.longest":
        "最长连续天数",
    "recap.topGames":
        "玩得最多的游戏",
    "recap.topSkill":
        "突出技能：{skill}",
    "recap.cardAlt":
        "{year} 年回顾卡片",
    "recap.download":
        "下载图片",
    "recap.share":
        "分享",
    "recap.shareText":
        "我在 Game9K 的 {year} 年：{rounds} 局，{games} 款游戏。你呢？",
    "recap.publicNote":
        "分享的图片不含游戏时长和技能分数。",
    "recap.signInToShare":
        "登录即可分享年度回顾。",
    "quality.trial":
        "试用中",
    "quality.badgeLabel":
        "质量分 {q}。为什么这款游戏上架",
    "quality.trialLabel":
        "游戏试运行中。为什么这款游戏上架",
    "quality.sheetTitle":
        "为什么这款游戏上架",
    "quality.sheetIntro":
        "Q（0–100）每晚根据过去 28 天大家玩这款游戏的情况与全库比较计算。",
    "quality.trialBody":
        "这款游戏 28 天内不足 200 次打开，还没有 Q 分。试运行期间，它同样通过了所有上架游戏的法律、安全和技术关卡。",
    "quality.E":
        "吸引力",
    "quality.D":
        "自我提升",
    "quality.S":
        "社交与传播",
    "quality.T":
        "技术",
    "quality.P":
        "精致与乐趣",
    "quality.M":
        "经济健康",
    "quality.E.hint":
        "人均时长与局数、次日回访",
    "quality.S.hint":
        "每千次打开的分享数、结果卡",
    "quality.P.hint":
        "评审团评分",
    "quality.neutral":
        "尚未测量：暂用中性值",
    "quality.weight":
        "权重 {w}%",
    "quality.close":
        "关闭",
    "reminder.label":
        "每日挑战提醒",
    "reminder.help":
        "晚上 7 点后若今天还没玩，应用内会出现一条小提示。不发邮件、不推送。保存在本设备。",
    "reminder.off":
        "关闭提醒",
    "pin.add":
        "置顶纪录",
    "pin.remove":
        "取消置顶",
    "pin.done":
        "已置顶到个人资料。",
    "pin.limit":
        "已置顶 3 款游戏，请先取消一个。",
    "pin.noRecord":
        "该游戏还没有已同步的纪录，请稍后再试。",
    "pin.error":
        "置顶失败，请稍后再试。",
    "profile.highlights":
        "成就",
    "profile.level":
        "等级",
    "profile.longestStreak":
        "最长连续天数",
    "profile.gamesPlayed":
        "玩过的游戏",
    "profile.pinned":
        "置顶纪录",
    "profile.points":
        "{n} 分",
    "play.removedTitle":
        "游戏已下架",
    "play.removedText":
        "Game9K 不提供纸牌游戏和带赌博元素的游戏。换个游戏试试吧。",
    "play.showMore":
        "显示更多",
    "event.xmas.title":
        "2026 圣诞节",
    "event.xmas.subtitle":
        "12 月 18 日至 31 日，共 14 天，每天一款冬季游戏。和好友群组一起玩，赢取 2026 圣诞徽章。",
    "event.phase.upcoming":
        "{n} 天后开始",
    "event.phase.live":
        "进行中",
    "event.phase.ended":
        "已结束",
    "event.today":
        "今日挑战",
    "event.todayDone":
        "完成！活动积分 +100。明天见。",
    "event.calendar":
        "14 天日历",
    "event.locked":
        "未开放",
    "event.points":
        "{n} 分",
    "event.myScore":
        "你的积分",
    "event.daysDone":
        "已完成 {n}/{total} 天",
    "event.badgeProgress":
        "完成 {target} 天的挑战即可获得 2026 圣诞徽章",
    "event.badgeEarned":
        "你已获得 2026 圣诞徽章",
    "event.rules.title":
        "积分规则",
    "event.rules.challenge":
        "完成当日挑战：+100 分",
    "event.rules.rounds":
        "当天每玩一局：+10 分，每天最多 +50",
    "event.rules.fair":
        "无奖品、无费用、无投注。积分仅用于和好友群组比较。",
    "event.boards":
        "好友群组排行",
    "event.boards.signIn":
        "登录以查看好友群组排行",
    "event.boards.empty":
        "你还没有好友群组。创建一个并邀请朋友吧。",
    "event.boards.create":
        "创建群组",
    "event.boards.paused":
        "已暂停分享",
    "event.boards.you":
        "你",
    "event.banner.upcoming":
        "2026 圣诞节 {n} 天后开始：14 天，14 款冬季游戏",
    "event.banner.live":
        "2026 圣诞节进行中：第 {day}/{total} 天",
    "event.banner.cta":
        "查看活动",
    "event.ended.note":
        "活动已结束。感谢你在 Game9K 游玩！",
    "event.error":
        "无法加载活动，请稍后再试。",
    "badge.christmas2026.name":
        "2026 圣诞节",
    "badge.christmas2026.desc":
        "在 2026 圣诞活动中完成 {target} 天挑战",
    "adm.tabGrowth":
        "增长",
    "growth.weekly":
        "每周 K 系数",
    "growth.kTarget":
        "第一阶段 K 目标：{low}–{high}",
    "growth.week":
        "周",
    "growth.active":
        "活跃玩家",
    "growth.shareClicks":
        "分享次数",
    "growth.invitesPerActive":
        "人均邀请",
    "growth.firstPlays":
        "通过链接的新玩家",
    "growth.conversion":
        "转化率",
    "growth.kStrict":
        "严格 K",
    "growth.channels":
        "按渠道的分享漏斗（8 周）",
    "growth.channel":
        "渠道",
    "growth.links":
        "生成的链接",
    "growth.opens":
        "链接打开次数",
    "growth.qualified":
        "隔天回访",
    "growth.retention":
        "留存 D1 / D7 / D30",
    "growth.retentionNote":
        "过去 90 天的新玩家；括号内为可计算的人数。",
    "growth.bySource":
        "按来源",
    "growth.byGame":
        "按首个游戏",
    "growth.source.link":
        "来自分享链接",
    "growth.source.direct":
        "直接访问",
    "growth.players":
        "玩家",
    "growth.empty":
        "暂无数据。",
    "growth.error":
        "无法加载增长数据。",
    "reviewPrompt.text":
        "你已玩了 {game} 3 局。给它几颗星？",
    "reviewPrompt.guest":
        "登录后即可评价此游戏，帮助他人找到好游戏。",
    "reviewPrompt.write":
        "写评价",
    "nav.pcConsole":
        "PC/主机游戏",
    "pc.title":
        "PC 与主机游戏",
    "pc.lead":
        "记录你在玩或想玩的 PC/主机游戏，购买前比较价格。",
    "pc.searchPlaceholder":
        "搜索 PC/主机游戏…",
    "pc.popular":
        "当下热门",
    "gamepage.foldInfo":
        "详情",
    "gamepage.foldAbout":
        "简介",
    "gamepage.foldRelated":
        "相关游戏",
    "roadmap.item.4.0.0.title":
        "第一阶段 · 即玩、进步、约朋友",
    "roadmap.item.4.0.0.description":
        "面向所有玩家的 Game9K：打开即玩，看见自己的进步，一条链接约朋友。",
    "roadmap.item.4.0.0.features.1":
        "1500+ 款即玩游戏，按质量分 Q 精选",
    "roadmap.item.4.0.0.features.2":
        "成绩卡、纪录和链接好友挑战",
    "roadmap.item.4.0.0.features.3":
        "每日挑战和带休息日的连续天数",
    "roadmap.item.4.0.0.features.4":
        "等级、XP、徽章和六项技能档案",
    "roadmap.item.4.0.0.features.5":
        "好友群组：共同连续天数和排行榜",
    "roadmap.item.4.0.0.features.6":
        "每周和年度总结，附可分享卡片",
    "roadmap.item.4.0.0.features.7":
        "Zalo 登录；登录后保留游客进度",
    "roadmap.item.4.0.0.features.8":
        "2026 圣诞活动",
    "roadmap.item.4.0.0.improvements.1":
        "优先 Zalo 分享；每周衡量 K 系数",
    "roadmap.item.4.0.0.improvements.2":
        "18 岁以下玩家的全设备时长限制",
    "roadmap.item.4.0.0.improvements.3":
        "手机端更简洁：底部弹层、折叠面板、渐进加载",
    "roadmap.item.4.0.0.fixes.1":
        "移除所有棋牌和博彩类游戏",
    "roadmap.item.5.0.0.title":
        "第二阶段 · 向游戏工作室开放",
    "roadmap.item.5.0.0.description":
        "越南工作室提交游戏、查看数据并获得收入；为想支持的玩家推出 Plus 方案。",
    "roadmap.item.5.0.0.features.1":
        "工作室门户：提交游戏，Game9K 流量收入工作室得 65%",
    "roadmap.item.5.0.0.features.2":
        "工作室数据面板和上架前的软测试",
    "roadmap.item.5.0.0.features.3":
        "Launchpad：按里程碑拨款支持工作室",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus：去广告并保留完整历史",
    "roadmap.item.5.0.0.features.5":
        "每日挑战推送提醒（可选开启）",
    "roadmap.item.5.0.0.improvements.1":
        "法律审核完成后推出链接组队房间",
    "roadmap.item.6.0.0.title":
        "第三阶段 · 企业版 Game9K",
    "roadmap.item.6.0.0.description":
        "将精选游戏库接入合作伙伴应用（钱包、银行、运营商）。",
    "roadmap.item.6.0.0.features.1":
        "为首批 1–2 个试点合作伙伴提供白标版本",
    "roadmap.item.6.0.0.features.2":
        "公开的企业版 Game9K 页面",
    "about.reasonsTitle":
        "在 Game9K 上玩的 10 个理由",
    "about.reason1Title":
        "以越南语为本",
    "about.reason1Text":
        "界面、搜索和帮助均有越南语，另有 11 种语言。",
    "about.reason2Title":
        "加载快的游戏优先",
    "about.reason2Text":
        "加载时间被计入质量分；慢的游戏会自动下沉。",
    "about.reason3Title":
        "手机优先设计",
    "about.reason3Text":
        "无需安装；页面渐进加载，按钮大，表单从底部弹出。",
    "about.reason4Title":
        "精选货架，分数公开",
    "about.reason4Text":
        "每款游戏都有 Q 分；点开即可看到它为何上架。",
    "about.reason5Title":
        "看见自己的进步",
    "about.reason5Text":
        "等级、纪录、六项技能、连续天数和年度总结，汇总自你玩过的每款游戏。",
    "about.reason6Title":
        "通过 Zalo 约朋友",
    "about.reason6Text":
        "发送成绩卡或挑战链接；好友群组共享连续天数和排行榜。",
    "about.reason7Title":
        "每天一个挑战",
    "about.reason7Text":
        "每日挑战、带休息日的连续天数，以及圣诞等季节活动。",
    "about.reason8Title":
        "遵守越南法律",
    "about.reason8Text":
        "18 岁以下限制游戏时长；无棋牌、无博彩。",
    "about.reason9Title":
        "先玩，账号以后再说",
    "about.reason9Text":
        "进度保存在你的设备上；想在所有设备同步时再用 Zalo 登录。",
    "about.reason10Title":
        "透明，不用现金诱导",
    "about.reason10Text":
        "精选公式公开；邀请不发现金，用户数不注水。",
    "adm.tabCuration":
        "游戏审核",
    "cur.shelf.FEATURED":
        "精选",
    "cur.shelf.SHELF":
        "已上架",
    "cur.shelf.TRIAL":
        "试运行",
    "cur.shelf.HIDDEN":
        "已隐藏",
    "cur.shelf.REMOVED":
        "已移除",
    "cur.all":
        "全部",
    "cur.search":
        "按游戏名搜索…",
    "cur.snapshot":
        "Q 计算于 {date}",
    "cur.loadError":
        "无法加载列表。",
    "cur.empty":
        "没有匹配的游戏。",
    "cur.page":
        "第 {page}/{pages} 页",
    "cur.prev":
        "上一页",
    "cur.next":
        "下一页",
    "cur.sessions":
        "{n} 次加载 / 28 天",
    "cur.colShelf":
        "货架",
    "cur.colAge":
        "年龄",
    "cur.ageAll":
        "所有年龄",
    "cur.colSkill1":
        "主要技能",
    "cur.colSkill2":
        "次要技能",
    "cur.noSkill":
        "无",
    "cur.colPanel":
        "评审分 P (0–100)",
    "cur.reason":
        "原因（供管理团队记录）",
    "cur.save":
        "保存",
    "cur.saved":
        "已保存",
    "cur.error":
        "保存失败",
    "cur.reasonRequired":
        "隐藏或移除游戏需要填写原因",
};

const es: Catalogue = {
    "nav.home":
        "Inicio",
    "nav.search":
        "Buscar",
    "nav.openSearch":
        "Abrir búsqueda",
    "nav.closeSearch":
        "Cerrar búsqueda",
    "nav.menu":
        "Menú",
    "nav.searchPlaceholder":
        "Buscar juegos...",
    "nav.signIn":
        "Iniciar sesión",
    "nav.language":
        "Idioma",
    "nav.languageChange":
        "Cambiar idioma",
    "theme.enableLight":
        "Activar modo claro",
    "theme.enableDark":
        "Activar modo oscuro",
    "footer.navigation":
        "Navegación",
    "footer.legal":
        "Legal",
    "footer.about":
        "Acerca de",
    "footer.terms":
        "Términos del servicio",
    "footer.privacy":
        "Política de privacidad",
    "footer.aboutGame9K":
        "Acerca de Game9K",
    "footer.roadmap":
        "Hoja de ruta",
    "footer.rights":
        "Todos los derechos reservados.",
    "footer.poweredBy":
        "Los datos de juegos son proporcionados por",
    "home.title":
        "Game9K",
    "home.trending":
        "Tendencias ahora",
    "home.bestOf2024":
        "Lo mejor de 2026",
    "home.recentlyReleased":
        "Recién lanzados",
    "home.comingSoon":
        "Próximamente",
    "home.unavailableTitle":
        "El catálogo de juegos no está disponible temporalmente",
    "home.unavailableText":
        "No pudimos conectar con el proveedor de datos de juegos. El resto del sitio funciona con normalidad — inténtalo de nuevo en unos minutos.",
    "games.none":
        "No se encontraron juegos",
    "intro.subtitle":
        "**Una lista de tareas de juegos \"que valen la pena\"**: los que ya tienes o piensas jugar pero aún no has podido empezar o terminar. Te ayuda a **gestionar tu biblioteca personal** y a decidir qué juego va primero y cuál después, para que la lista no te abrume ni se te escape nada. Se usa sobre todo **antes o durante** el juego (sigue tu progreso: Sin empezar, Jugando, Completado, En pausa).",
    "intro.joinGamers":
        "Únete a la comunidad de jugadores",
    "intro.openBacklog":
        "Abrir mi lista de tareas",
    "intro.f1Title":
        "Tu lista de juegos \"que valen la pena\"",
    "intro.f1Text":
        "Organiza tu colección de juegos en constante crecimiento con facilidad",
    "intro.f2Title":
        "Sigue tu progreso",
    "intro.f2Text":
        "Controla tu trayectoria de juego y tu estado de finalización",
    "intro.f3Title":
        "Descubre juegos",
    "intro.f3Text":
        "Encuentra tu próximo juego favorito en nuestra extensa base de datos",
    "intro.f4Title":
        "XP y familia",
    "intro.f4Text":
        "Gana XP, sube de nivel y juega en familia con amigos",
    "intro.f5Title":
        "Conecta con jugadores",
    "intro.f5Text":
        "Comparte tus experiencias de juego con la comunidad",
    "intro.f6Title":
        "Reseñas de juegos",
    "intro.f6Text":
        "Lee y escribe reseñas para ayudar a otros jugadores a decidir",
    "intro.gamesInDatabase":
        "Juegos de arcade",
    "intro.priceMonitoring":
        "Juega cuando quieras",
    "intro.free":
        "Gratis",
    "intro.forever":
        "Para siempre",
    "signIn.title":
        "Bienvenido a Game9K",
    "signIn.join":
        "Únete a nuestra comunidad gamer",
    "signIn.google":
        "Iniciar sesión con Google",
    "signIn.discord":
        "Iniciar sesión con Discord",
    "signIn.backHome":
        "Volver al inicio",
    "signIn.discordUnavailable":
        "Discord aún no está configurado en Game9K. Inicia sesión con Google.",
    "signIn.failed":
        "No se pudo iniciar sesión. Inténtalo de nuevo.",
    "signIn.moreSoon":
        "¡Más métodos de inicio de sesión próximamente!",
    "signIn.featureProgress":
        "Sigue tu progreso de juego",
    "signIn.featureDiscover":
        "Descubre nuevos juegos",
    "signIn.featureShare":
        "Comparte tu trayectoria de juego",
    "status.played":
        "Completado",
    "status.playing":
        "Jugando",
    "status.dropped":
        "En pausa",
    "status.planToPlay":
        "Sin empezar",
    "status.set":
        "Marcar como",
    "status.remove":
        "Haz clic para quitar el estado",
    "search.title":
        "Buscar juegos",
    "search.placeholder":
        "Busca juegos, géneros o temas...",
    "search.button":
        "Buscar",
    "search.resultsFor":
        "{count} resultados para “{term}”",
    "search.searchingFor":
        "Aún buscando resultados para “{term}”",
    "search.filtersActive":
        "{count} filtros activos",
    "search.filters":
        "Filtros",
    "search.openFilters":
        "Abrir filtros",
    "search.applyFilters":
        "Aplicar filtros",
    "search.noResultsLine":
        "Búsqueda terminada: ningún juego coincide con “{term}”",
    "search.noGamesTitle":
        "Aún sin resultados",
    "search.noGamesText":
        "Ningún juego coincide con “{term}”. Prueba otra palabra clave o quita filtros.",
    "search.clear":
        "Borrar búsqueda",
    "search.startTitle":
        "Empieza tu búsqueda",
    "search.startText":
        "Introduce el nombre de un juego, un género o un tema para descubrir juegos increíbles.",
    "filters.genres":
        "Géneros",
    "filters.themes":
        "Temas",
    "filters.platforms":
        "Plataformas",
    "filters.perspectives":
        "Perspectivas",
    "filters.gameModes":
        "Modos de juego",
    "profile.memberSince":
        "Miembro desde {date}",
    "profile.allStatuses":
        "Todos",
    "profile.games":
        "Juegos",
    "profile.reviews":
        "Reseñas",
    "profile.searchPlaceholder":
        "Buscar juegos...",
    "profile.noGamesYetTitle":
        "Aún no hay juegos",
    "profile.noGamesYetText":
        "Este usuario todavía no ha añadido ningún juego a su colección.",
    "profile.noGamesFoundTitle":
        "No se encontraron juegos",
    "profile.noGamesFoundSearch":
        "No se encontraron juegos para “{term}” en {category}.",
    "profile.noGamesInCategory":
        "Aún no hay juegos en {category}.",
    "profile.loadingGames":
        "Cargando juegos...",
    "profile.previous":
        "Anterior",
    "profile.next":
        "Siguiente",
    "profile.pageOf":
        "Página {page} de {total}",
    "profile.suspended":
        "Cuenta suspendida",
    "profile.suspendedText":
        "Este usuario ha sido bloqueado y no puede acceder al sitio.",
    "profile.unknown":
        "Desconocido",
    "settings.title":
        "Ajustes del perfil",
    "settings.displayName":
        "Nombre visible",
    "settings.displayNamePlaceholder":
        "Introduce tu nombre visible",
    "settings.displayNameHelp":
        "Así verán tu nombre los demás usuarios",
    "settings.username":
        "Nombre de usuario",
    "settings.usernamePlaceholder":
        "Introduce tu nombre de usuario",
    "settings.usernameAvailable":
        "El nombre de usuario está disponible",
    "settings.usernameTaken":
        "El nombre de usuario ya está en uso",
    "settings.usernameHelp":
        "Debe tener entre 3 y 255 caracteres. Solo se permiten letras, números, guiones bajos (_) y guiones (-). Sin espacios.",
    "settings.bio":
        "Biografía",
    "settings.bioPlaceholder":
        "Cuéntales algo sobre ti...",
    "settings.bioCounter":
        "{count}/500 caracteres",
    "settings.publicProfile":
        "Hacer público mi perfil",
    "settings.publicProfileHelp":
        "Cuando está activado, otros usuarios pueden ver tu perfil y tu colección de juegos",
    "settings.publicReviews":
        "Hacer públicas todas mis reseñas",
    "settings.publicReviewsHelp":
        "Si está activado, otras personas pueden leer las reseñas que escribes en las páginas de los juegos. Si está desactivado, solo tú y los administradores pueden verlas, independientemente del ajuste de perfil de arriba.",
    "settings.save":
        "Guardar cambios",
    "settings.saving":
        "Guardando...",
    "settings.loading":
        "Cargando...",
    "settings.updated":
        "¡Perfil actualizado correctamente!",
    "settings.updateFailed":
        "No se pudo actualizar el perfil",
    "settings.updateError":
        "Se produjo un error al actualizar tu perfil",
    "settings.invalidUsername":
        "Formato de nombre de usuario no válido",
    "settings.invalidResponse":
        "Error del servidor: formato de respuesta no válido",
    "error.title":
        "¡Algo salió mal!",
    "error.text":
        "Hemos encontrado un error inesperado: {name}",
    "error.retry":
        "Reintentar",
    "error.or":
        "o",
    "error.home":
        "Volver al inicio",
    "notFound.title":
        "404 - Página no encontrada",
    "notFound.text":
        "Lo sentimos, no encontramos la página que buscas.",
    "roadmap.title":
        "Hoja de ruta de Game9K",
    "roadmap.subtitle":
        "Sigue la evolución de Game9K a través de nuestras actualizaciones cronológicas. Desde el lanzamiento inicial hasta las próximas funciones.",
    "roadmap.statusCompleted":
        "Completado",
    "roadmap.statusInProgress":
        "En curso",
    "roadmap.statusPlanned":
        "Planificado",
    "roadmap.categoryMajor":
        "Mayor",
    "roadmap.categoryMinor":
        "Menor",
    "roadmap.categoryPatch":
        "Parche",
    "roadmap.newFeatures":
        "Nuevas funciones",
    "roadmap.improvements":
        "Mejoras",
    "roadmap.fixes":
        "Correcciones",
    "roadmap.contribute":
        "¿Quieres contribuir al desarrollo de Game9K?",
    "roadmap.item.3.0.0.title":
        "Funciones futuras",
    "roadmap.item.3.0.0.description":
        "Funciones previstas para la próxima versión principal.",
    "roadmap.item.3.0.0.features.1":
        "Funciones sociales y sistema de amigos",
    "roadmap.item.3.0.0.features.2":
        "Exportación de tu lista de juegos \"que valen la pena\"",
    "roadmap.item.3.0.0.features.3":
        "Sistema de logros personalizados",
    "roadmap.item.3.0.0.features.4":
        "Integración con más plataformas de juegos",
    "roadmap.item.3.0.0.features.5":
        "Análisis y estadísticas avanzadas",
    "roadmap.item.3.0.0.features.6":
        "Sistema de etiquetas personalizadas",
    "roadmap.item.3.0.0.features.7":
        "Recomendaciones según tus preferencias",
    "roadmap.item.3.0.0.features.8":
        "Sistema de XP/HP y racha diaria (gamificación)",
    "roadmap.item.3.0.0.features.9":
        "Rincón familiar: vista para padres junto al progreso del jugador",
    "roadmap.item.3.0.0.improvements.1":
        "Panel de usuario con información más personalizada",
    "roadmap.item.3.0.0.improvements.2":
        "Mejor experiencia en el móvil",
    "roadmap.item.3.0.0.improvements.3":
        "Filtros y búsqueda avanzados",
    "roadmap.item.2.0.0.title":
        "Remodelación completa de la plataforma",
    "roadmap.item.2.0.0.description":
        "Rediseño integral y ampliación de funciones, con gestión de usuarios y sistema de reseñas completo.",
    "roadmap.item.2.0.0.features.1":
        "Rediseño completo con una interfaz moderna",
    "roadmap.item.2.0.0.features.2":
        "Sistema de reseñas avanzado con texto y valoración de 1 a 5 estrellas",
    "roadmap.item.2.0.0.features.3":
        "Panel de administración completo",
    "roadmap.item.2.0.0.features.4":
        "Sistema de reportes de reseñas y perfiles",
    "roadmap.item.2.0.0.features.5":
        "Nuevos métodos de acceso: Discord y Steam",
    "roadmap.item.2.0.0.features.6":
        "Perfil con biografía y ajustes de privacidad",
    "roadmap.item.2.0.0.features.7":
        "Perfil público o privado",
    "roadmap.item.2.0.0.features.8":
        "Historial de reseñas en el perfil",
    "roadmap.item.2.0.0.features.9":
        "Sistema de tickets para gestionar reportes",
    "roadmap.item.2.0.0.features.10":
        "Sistema de bloqueo y suspensión de usuarios",
    "roadmap.item.2.0.0.features.11":
        "Términos del servicio y Política de privacidad actualizados",
    "roadmap.item.2.0.0.features.12":
        "Nueva página de hoja de ruta para seguir la evolución",
    "roadmap.item.2.0.0.improvements.1":
        "Sistema de lista simplificado con solo 4 estados",
    "roadmap.item.2.0.0.improvements.2":
        "Proceso de cambio de estado más ágil",
    "roadmap.item.2.0.0.improvements.3":
        "Cambiar el estado desde la tarjeta del juego sin abrir la ficha",
    "roadmap.item.2.0.0.improvements.4":
        "Perfil renovado con más opciones de edición",
    "roadmap.item.2.0.0.improvements.5":
        "Página de inicio con mejor bienvenida para nuevos usuarios",
    "roadmap.item.2.0.0.improvements.6":
        "Navegación y experiencia de uso mejoradas",
    "roadmap.item.2.0.0.improvements.7":
        "Mejor adaptación al móvil",
    "roadmap.item.2.0.0.improvements.8":
        "Rendimiento y tiempos de carga optimizados",
    "roadmap.item.2.0.0.fixes.1":
        "Corregidas varias inconsistencias de interfaz",
    "roadmap.item.2.0.0.fixes.2":
        "Corregidos casos límite de autenticación",
    "roadmap.item.2.0.0.fixes.3":
        "Mejor gestión de errores y avisos al usuario",
    "roadmap.item.2.0.0.fixes.4":
        "Optimización de la base de datos",
    "roadmap.item.1.0.0.title":
        "Lanzamiento de comparación de precios en tiempo real",
    "roadmap.item.1.0.0.description":
        "Versión oficial con comparación de precios en tiempo real y mejoras notables de experiencia.",
    "roadmap.item.1.0.0.features.1":
        "Sistema de comparación de precios en tiempo real",
    "roadmap.item.1.0.0.features.2":
        "Notificaciones de éxito y de error",
    "roadmap.item.1.0.0.features.3":
        "Imagen de usuario por defecto",
    "roadmap.item.1.0.0.features.4":
        "Obtención de datos del usuario en el servidor",
    "roadmap.item.1.0.0.improvements.1":
        "Ventana de cambio de estado más clara",
    "roadmap.item.1.0.0.improvements.2":
        "Mejoras en el perfil y el menú de usuario",
    "roadmap.item.1.0.0.improvements.3":
        "Rendimiento optimizado con carga en el servidor",
    "roadmap.item.1.0.0.fixes.1":
        "Limpieza de archivos innecesarios",
    "roadmap.item.1.0.0.fixes.2":
        "Correcciones de interfaz y de adaptación",
    "roadmap.item.beta-6.title":
        "Legal y políticas",
    "roadmap.item.beta-6.description":
        "Añadidas las páginas legales y las políticas de privacidad.",
    "roadmap.item.beta-6.features.1":
        "Términos del servicio",
    "roadmap.item.beta-6.features.2":
        "Política de privacidad",
    "roadmap.item.beta-6.features.3":
        "Información del desarrollador en el pie",
    "roadmap.item.beta-6.improvements.1":
        "Mejor estructura de navegación legal",
    "roadmap.item.beta-6.improvements.2":
        "Información completa en el pie",
    "roadmap.item.beta-5.title":
        "Sistema de gestión de juegos",
    "roadmap.item.beta-5.description":
        "Implementación completa del sistema de estados de juego.",
    "roadmap.item.beta-5.features.1":
        "API para obtener el estado de un juego por usuario",
    "roadmap.item.beta-5.features.2":
        "Integración de datos de IGDB para los listados",
    "roadmap.item.beta-5.features.3":
        "Componente de tarjeta de juego reutilizable",
    "roadmap.item.beta-5.features.4":
        "Paginación en las listas de juegos",
    "roadmap.item.beta-5.improvements.1":
        "Límite de peticiones optimizado (60 por minuto)",
    "roadmap.item.beta-5.improvements.2":
        "Mejor organización de componentes",
    "roadmap.item.beta-5.fixes.1":
        "Correcciones de despliegue y configuración de imágenes",
    "roadmap.item.beta-5.fixes.2":
        "Optimización de consultas a la base de datos",
    "roadmap.item.beta-4.title":
        "Sistema de perfil de usuario",
    "roadmap.item.beta-4.description":
        "Implementación completa del sistema de perfiles.",
    "roadmap.item.beta-4.features.1":
        "Páginas de perfil",
    "roadmap.item.beta-4.features.2":
        "Sistema de nombre de usuario único",
    "roadmap.item.beta-4.features.3":
        "Página de inicio personalizada",
    "roadmap.item.beta-4.features.4":
        "Página de ajustes del usuario",
    "roadmap.item.beta-4.improvements.1":
        "Interfaz de acceso mejorada",
    "roadmap.item.beta-4.improvements.2":
        "Mejor experiencia de navegación",
    "roadmap.item.beta-4.fixes.1":
        "Correcciones de compilación en ajustes",
    "roadmap.item.beta-4.fixes.2":
        "Validación de sesión en todas las rutas",
    "roadmap.item.beta-3.title":
        "Migración a Prisma",
    "roadmap.item.beta-3.description":
        "Migración completa de la base de datos a Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Integración completa de Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Esquema de base de datos optimizado",
    "roadmap.item.beta-3.features.3":
        "Adaptadores de NextAuth.js con Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Mejor gestión de conexiones",
    "roadmap.item.beta-3.improvements.2":
        "Consultas optimizadas para rendir más",
    "roadmap.item.beta-3.fixes.1":
        "Correcciones de despliegue de Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Validación de sesión en las API",
    "roadmap.item.beta-2.title":
        "Mejoras de rendimiento e interfaz",
    "roadmap.item.beta-2.description":
        "Optimizaciones de rendimiento y mejoras de interfaz.",
    "roadmap.item.beta-2.improvements.1":
        "Sustituidas las etiquetas img por Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "Mejor componente de resultados vacíos",
    "roadmap.item.beta-2.improvements.3":
        "Optimización de la conexión a la base de datos",
    "roadmap.item.beta-2.fixes.1":
        "Correcciones de despliegue y del proxy de IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Autorrelleno del estado en la ventana",
    "roadmap.item.beta-1.title":
        "Primera versión beta",
    "roadmap.item.beta-1.description":
        "Primera versión beta de Game9K con acceso y navegación básicos.",
    "roadmap.item.beta-1.features.1":
        "Acceso básico con Google OAuth",
    "roadmap.item.beta-1.features.2":
        "Barra de navegación adaptable",
    "roadmap.item.beta-1.features.3":
        "Buscador de juegos integrado con la API de IGDB",
    "roadmap.item.beta-1.features.4":
        "Página de detalles del juego",
    "roadmap.item.beta-1.features.5":
        "Sistema de cambio de estado",
    "about.title":
        "Sobre Game9K",
    "about.subtitle":
        "Un portal de juegos al instante para todos: abre y juega, mira cómo mejoras, invita a tus amigos.",
    "about.missionTitle":
        "Nuestra misión",
    "about.missionP1":
        "Game9K elige los mejores juegos web para que juegues al momento en el móvil o el ordenador, sin instalar nada ni crear cuenta.",
    "about.missionP2":
        "Cada partida cuenta: tus récords, tu racha y tus habilidades crecen en todos los juegos, y basta un enlace para invitar a tus amigos.",
    "about.communityTitle":
        "Impulsado por la comunidad",
    "about.communityP1":
        "Pero Game9K es más que un gestor personal; es una plataforma impulsada por la comunidad, creada por jugadores para jugadores.",
    "about.communityP2":
        "Tanto si buscas descubrir nuevos títulos, clasificar tu colección actual o compartir tus listas con amigos, Game9K lo tiene cubierto. Nuestro objetivo es unir a los jugadores y crear un espacio donde compartir experiencias y descubrir otras nuevas.",
    "about.offerTitle":
        "Qué ofrecemos",
    "about.offer1Title":
        "Gestión de juegos",
    "about.offer1Text":
        "Organiza tu colección con estados personalizados, seguimiento del progreso y categorías propias.",
    "about.offer2Title":
        "Descubrimiento",
    "about.offer2Text":
        "Explora miles de juegos con filtros de búsqueda avanzados, títulos en tendencia y recomendaciones personalizadas.",
    "about.offer3Title":
        "Comunidad",
    "about.offer3Text":
        "Conecta con otros jugadores, comparte tu trayectoria y descubre nuevos títulos gracias a las funciones de la comunidad.",
    "about.offer4Title":
        "Multiplataforma",
    "about.offer4Text":
        "Accede a tu biblioteca desde cualquier lugar con nuestro diseño adaptable que funciona en todos los dispositivos.",
    "about.futureTitle":
        "Mirando al futuro",
    "about.futureP1":
        "Lo siguiente: Game9K se abre a los estudios vietnamitas para enviar juegos, ver datos reales y quedarse con la mayor parte de los ingresos.",
    "about.futureP2":
        "El plan completo está en la página Hoja de ruta. ¡Diviértete!",
    "about.contactTitle":
        "Contacta con nosotros",
    "about.contactText":
        "¿Tienes sugerencias, comentarios o simplemente quieres saludar? ¡Nos encantará saber de ti!",
    "about.contactButton":
        "Escríbenos",
    "nav.profile":
        "Perfil",
    "nav.settings":
        "Ajustes",
    "nav.adminPanel":
        "Panel de administración",
    "nav.logout":
        "Cerrar sesión",
    "settings.steamAccount":
        "Cuenta de Steam",
    "settings.steamLinked":
        "Steam vinculado correctamente.",
    "settings.steamNotLinkedText":
        "Vincula tu cuenta de Steam para iniciar sesión con Steam y usar sus funciones.",
    "settings.steamLink":
        "Vincular Steam",
    "settings.steamUnlink":
        "Desvincular Steam",
    "settings.steamUnlinked":
        "Steam desvinculado correctamente.",
    "settings.steamLinkFailed":
        "No se pudo vincular la cuenta de Steam.",
    "settings.steamLinkError":
        "Error inesperado al vincular Steam.",
    "settings.steamUnlinkFailed":
        "No se pudo desvincular Steam.",
    "settings.steamUnlinkError":
        "Error inesperado al desvincular Steam.",
    "settings.steamAlreadyLinked":
        "Esta cuenta de Steam ya está vinculada a otra cuenta.",
    "gameinfo.ratings":
        "Puntuaciones",
    "gameinfo.igdbCommunity":
        "Comunidad de IGDB",
    "gameinfo.igdbCritics":
        "Crítica de IGDB",
    "gameinfo.igdbRating":
        "Puntuación IGDB",
    "gameinfo.userReviews":
        "Reseñas de usuarios",
    "gameinfo.gameDetails":
        "Detalles del juego",
    "gameinfo.genres":
        "Géneros",
    "gameinfo.themes":
        "Temas",
    "gameinfo.perspective":
        "Perspectiva",
    "gameinfo.gameModes":
        "Modos de juego",
    "gameinfo.releaseDate":
        "Fecha de lanzamiento",
    "gameinfo.platforms":
        "Plataformas",
    "gameinfo.languageSupport":
        "Idiomas compatibles",
    "gameinfo.filterLanguages":
        "Filtrar idiomas...",
    "gameinfo.noLanguages":
        "No se encontraron idiomas.",
    "gameinfo.involvedCompanies":
        "Empresas participantes",
    "gameinfo.developer":
        "Desarrollador",
    "gameinfo.porting":
        "Portabilidad",
    "gameinfo.publisher":
        "Distribuidor",
    "gameinfo.supporting":
        "Apoyo",
    "gameinfo.shareThisGame":
        "Compartir este juego",
    "gamepage.summary":
        "Resumen",
    "gamepage.story":
        "Historia",
    "gamepage.bestDeals":
        "Mejores ofertas",
    "gamepage.viewAllDeals":
        "Ver las {count} ofertas",
    "gamepage.expandedGames":
        "Juegos ampliados",
    "gamepage.expansions":
        "Expansiones",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "Packs",
    "gamepage.remakes":
        "Remakes",
    "gamepage.remasters":
        "Remasterizaciones",
    "gamepage.parentGame":
        "Juego original",
    "gamepage.standaloneExpansions":
        "Expansiones independientes",
    "gamepage.forks":
        "Derivados",
    "gamepage.similarGames":
        "Juegos similares",
    "reviews.title":
        "Reseñas",
    "reviews.count":
        "{count} reseñas de este juego",
    "reviews.write":
        "Escribir reseña",
    "reviews.loginToWrite":
        "Inicia sesión para escribir una reseña",
    "reviews.emptyTitle":
        "¡Sé el primero en escribir una reseña!",
    "reviews.emptyText":
        "Comparte tu opinión y ayuda a otros jugadores a descubrir este juego.",
    "reviews.loadingTitle":
        "Cargando reseñas",
    "reviews.loadingText":
        "Obteniendo las reseñas más recientes...",
    "reviews.errorTitle":
        "Error al cargar las reseñas",
    "reviews.tryAgain":
        "Reintentar",
    "reviews.noneTitle":
        "Aún no hay reseñas",
    "reviews.noneText":
        "{username} todavía no ha escrito ninguna reseña.",
    "reviews.updating":
        "Actualizando...",
    "reviews.sortDate":
        "Fecha",
    "reviews.sortRating":
        "Puntuación",
    "reviews.pageOf":
        "Página {page} de {total}",
    "reviews.previous":
        "Anterior",
    "reviews.next":
        "Siguiente",
    "reviews.edited":
        "editada",
    "reviews.noText":
        "No se ha aportado texto de reseña",
    "review.edit":
        "Editar",
    "review.delete":
        "Eliminar",
    "review.deleteAsAdmin":
        "Eliminar como admin",
    "review.report":
        "Denunciar",
    "review.ban":
        "Bloquear",
    "review.deleteTitle":
        "Eliminar reseña",
    "review.cannotUndo":
        "Esta acción no se puede deshacer",
    "review.deleteConfirm":
        "¿Seguro que quieres eliminar esta reseña? La acción es permanente y no se puede deshacer.",
    "review.deleteConfirmAdmin":
        "¿Seguro que quieres eliminar esta reseña como administrador? La acción es permanente y no se puede deshacer.",
    "review.showLess":
        "Mostrar menos",
    "review.showMore":
        "Mostrar más",
    "review.reportTitle":
        "Denunciar reseña",
    "review.reportSubtitle":
        "Cuéntanos por qué esta reseña es inadecuada o abusiva.",
    "review.reportReason":
        "Motivo",
    "review.reportPlaceholder":
        "Describe el problema (p. ej., acoso, discurso de odio, spam...)",
    "review.reportSubmitted":
        "Denuncia enviada. Gracias por ayudar a mantener la comunidad segura.",
    "review.reportSubmit":
        "Enviar denuncia",
    "review.reporting":
        "Enviando...",
    "review.banTitle":
        "Bloquear usuario",
    "review.banPermanent":
        "Esta acción es permanente",
    "review.banConfirm":
        "¿Seguro que quieres bloquear al usuario {name}? Esta acción le impedirá acceder a cualquier función del sitio.",
    "review.banReasonLabel":
        "Motivo del bloqueo:",
    "review.banReasonPlaceholder":
        "Escribe el motivo del bloqueo...",
    "review.banning":
        "Bloqueando...",
    "review.banAction":
        "Bloquear usuario",
    "review.banFailed":
        "Error al bloquear al usuario",
    "review.counter":
        "{count}/500 caracteres",
    "reviewform.editTitle":
        "Editar reseña",
    "reviewform.writeTitle":
        "Escribir reseña",
    "reviewform.editSubtitle":
        "Actualiza tu opinión sobre este juego",
    "reviewform.writeSubtitle":
        "Comparte tu opinión sobre este juego",
    "reviewform.ratingLabel":
        "Puntuación *",
    "reviewform.opinionLabel":
        "Opinión (opcional)",
    "reviewform.opinionPlaceholder":
        "Comparte tu opinión sobre este juego... (máximo 2000 caracteres)",
    "reviewform.opinionHelp":
        "Describe lo que te gustó o no: mecánicas, gráficos, historia, etc.",
    "reviewform.publish":
        "Publicar reseña",
    "reviewform.update":
        "Actualizar reseña",
    "reviewform.saving":
        "Guardando...",
    "reviewform.selectRating":
        "Selecciona una puntuación.",
    "share.text":
        "¡Echa un vistazo a {title} en Game9K!",
    "share.twitter":
        "Compartir en Twitter",
    "share.facebook":
        "Compartir en Facebook",
    "share.reddit":
        "Compartir en Reddit",
    "share.whatsapp":
        "Compartir en WhatsApp",
    "share.copy":
        "Copiar enlace",
    "share.copied":
        "Enlace copiado",
    "errors.gameNotFoundTitle":
        "¡UPS! Juego no encontrado",
    "errors.gameNotFoundText":
        "Lo sentimos, no encontramos el juego que buscas.",
    "errors.userNotFoundTitle":
        "¡UPS! Usuario no encontrado",
    "errors.userNotFoundText":
        "Lo sentimos, no encontramos el usuario que buscas.",
    "errors.privateProfileTitle":
        "Perfil privado",
    "errors.privateProfileText":
        "Este perfil es privado y no se puede ver.",
    "banned.title":
        "Cuenta suspendida",
    "banned.text":
        "Tu cuenta ha sido suspendida por infringir las condiciones de uso. No puedes acceder a ninguna función del sitio.",
    "banned.contact":
        "Si crees que se trata de un error, contacta con el equipo de soporte.",
    "banned.signOut":
        "Cerrar sesión",
    "adminView.title":
        "Vista de administrador: este es un perfil privado",
    "adminView.text":
        "Como administrador, puedes ver todos los perfiles independientemente de su privacidad.",
    "legal.navTerms":
        "Condiciones del servicio",
    "legal.navPrivacy":
        "Política de privacidad",
    "cancel":
        "Cancelar",
    "review.close":
        "Cerrar",
    "reviews.errorCreating":
        "Error al crear la reseña",
    "reviews.errorUpdating":
        "Error al actualizar la reseña",
    "reviews.errorDeleting":
        "Error al eliminar la reseña",
    "reviews.pageLabel":
        "Página",
    "reviews.pageOfTail":
        "de {total}",
    "modal.trackProgress":
        "Sigue tu progreso",
    "modal.trackSubtitle":
        "¡Registra tu historial con este juego!",
    "modal.status":
        "Estado",
    "modal.update":
        "Actualizar estado",
    "modal.updating":
        "Actualizando...",
    "modal.updateSuccess":
        "Estado del juego actualizado",
    "modal.updateFailed":
        "No se pudo actualizar el estado del juego. Inténtalo de nuevo.",
    "adm.pageTitle":
        "Panel de administración",
    "adm.pageSubtitle":
        "Gestiona usuarios, reseñas y ajustes del sistema",
    "adm.tabUsers":
        "Gestión de usuarios",
    "adm.tabReviews":
        "Gestión de reseñas",
    "adm.tabReports":
        "Denuncias",
    "adm.tabStats":
        "Estadísticas del sistema",
    "adm.tabSecurity":
        "Ajustes de seguridad",
    "adm.tabAudit":
        "Registros de auditoría",
    "adm.loading":
        "Cargando...",
    "adm.searchUsers":
        "Buscar usuarios...",
    "adm.allRoles":
        "Todos los roles",
    "adm.roleUsers":
        "Usuarios",
    "adm.roleAdmins":
        "Administradores",
    "adm.allStatus":
        "Todos los estados",
    "adm.statusActive":
        "Activo",
    "adm.statusBanned":
        "Bloqueado",
    "adm.usersFound":
        "{count} usuarios encontrados",
    "adm.adminBadge":
        "Admin",
    "adm.bannedBadge":
        "Bloqueado",
    "adm.joined":
        "Se unió {when}",
    "adm.reviewsCount":
        "{count} reseñas",
    "adm.gamesCount":
        "{count} juegos",
    "adm.banUser":
        "Bloquear usuario",
    "adm.unbanUser":
        "Desbloquear usuario",
    "adm.banTitle":
        "Bloquear usuario",
    "adm.banWillBan":
        "Esto bloqueará permanentemente a {name}",
    "adm.banReasonLabel":
        "Motivo del bloqueo:",
    "adm.banReasonPlaceholder":
        "Escribe el motivo para bloquear a este usuario...",
    "adm.banning":
        "Bloqueando...",
    "adm.searchReviews":
        "Buscar reseñas...",
    "adm.allRatings":
        "Todas las puntuaciones",
    "adm.stars":
        "{count} estrellas",
    "adm.allReviews":
        "Todas las reseñas",
    "adm.edited":
        "Editada",
    "adm.original":
        "Original",
    "adm.reviewsFound":
        "{count} reseñas encontradas",
    "adm.reviewForGame":
        "Reseña del juego con ID:",
    "adm.deleteReview":
        "Eliminar reseña",
    "adm.reports":
        "Denuncias",
    "adm.filterAll":
        "Todas",
    "adm.filterPending":
        "Pendientes",
    "adm.filterResolved":
        "Resueltas",
    "adm.filterDismissed":
        "Descartadas",
    "adm.colReporter":
        "Denunciante",
    "adm.colTarget":
        "Objetivo",
    "adm.colReportedUser":
        "Usuario denunciado",
    "adm.colReason":
        "Motivo",
    "adm.colStatus":
        "Estado",
    "adm.colCreated":
        "Creada",
    "adm.colNotes":
        "Notas",
    "adm.colActions":
        "Acciones",
    "adm.noReports":
        "No se encontraron denuncias",
    "adm.openTarget":
        "Abrir objetivo ↗",
    "adm.viewNotes":
        "Ver notas",
    "adm.resolve":
        "Resolver",
    "adm.dismiss":
        "Descartar",
    "adm.total":
        "Total: {count}",
    "adm.prev":
        "Anterior",
    "adm.next":
        "Siguiente",
    "adm.pageOf":
        "Página {page} / {total}",
    "adm.resolveReport":
        "Resolver denuncia",
    "adm.dismissReport":
        "Descartar denuncia",
    "adm.addNotes":
        "Añade notas opcionales para documentar tu decisión.",
    "adm.resolutionNotes":
        "Notas de resolución",
    "adm.resolutionPlaceholder":
        "Describe la acción tomada o aporta contexto (opcional)",
    "adm.charsCounter":
        "{count}/1000 caracteres",
    "adm.saving":
        "Guardando...",
    "adm.notesTitle":
        "Notas de resolución",
    "adm.notesSubtitle":
        "Aportadas por el moderador al resolver o descartar.",
    "adm.close":
        "Cerrar",
    "adm.reportResolved":
        "Denuncia resuelta correctamente",
    "adm.reportDismissed":
        "Denuncia descartada correctamente",
    "adm.reportUpdateFailed":
        "No se pudo actualizar la denuncia",
    "adm.statsTitle":
        "Estadísticas del sistema",
    "adm.statsSubtitle":
        "Resumen de la actividad de la plataforma y la participación de usuarios",
    "adm.statsFailed":
        "No se pudieron cargar las estadísticas",
    "adm.totalUsers":
        "Usuarios totales",
    "adm.registeredUsers":
        "Usuarios registrados",
    "adm.activeUsers":
        "Usuarios activos",
    "adm.nonBanned":
        "Usuarios no bloqueados",
    "adm.bannedUsers":
        "Usuarios bloqueados",
    "adm.suspendedAccounts":
        "Cuentas suspendidas",
    "adm.totalReviews":
        "Reseñas totales",
    "adm.allReviewsLabel":
        "Todas las reseñas",
    "adm.gamesTracked":
        "Juegos registrados",
    "adm.gamesWithStatus":
        "Juegos con estado",
    "adm.averageRating":
        "Puntuación media",
    "adm.overallRating":
        "Puntuación global",
    "adm.reviewsThisMonth":
        "Reseñas este mes",
    "adm.newReviews":
        "Reseñas nuevas",
    "adm.newUsersThisMonth":
        "Usuarios nuevos este mes",
    "adm.recentRegistrations":
        "Registros recientes",
    "adm.userActivity":
        "Actividad de usuarios",
    "adm.activeVsBanned":
        "Activos frente a bloqueados",
    "adm.percentActive":
        "{value}% activos",
    "adm.reviewActivity":
        "Actividad de reseñas",
    "adm.reviewsPerUser":
        "Reseñas por usuario",
    "adm.avgSuffix":
        "media",
    "adm.monthlyGrowth":
        "Crecimiento mensual",
    "adm.reviewsAdded":
        "+{count} reseñas",
    "adm.securityTitle":
        "Ajustes de seguridad",
    "adm.securitySubtitle":
        "Supervisa y gestiona las funciones de seguridad y prueba los mecanismos de protección",
    "adm.activeFeatures":
        "Funciones de seguridad activas",
    "adm.securityTests":
        "Pruebas de seguridad",
    "adm.expected":
        "Esperado:",
    "adm.runTest":
        "Ejecutar prueba",
    "adm.testing":
        "Probando...",
    "adm.recommendations":
        "Recomendaciones de seguridad",
    "adm.f1Title":
        "Protección XSS",
    "adm.f1Desc":
        "Saneamiento con DOMPurify para todo el contenido generado por usuarios",
    "adm.f2Title":
        "Validación de entrada",
    "adm.f2Desc":
        "Validación en el servidor con esquemas Zod",
    "adm.f3Title":
        "Control de acceso por roles",
    "adm.f3Desc":
        "Acciones solo para administradores con verificación en el servidor",
    "adm.f4Title":
        "Sistema de bloqueo de usuarios",
    "adm.f4Desc":
        "Suspensión completa de cuentas con limpieza de datos",
    "adm.f5Title":
        "Saneamiento de contenido",
    "adm.f5Desc":
        "Eliminación automática de HTML/JavaScript peligroso",
    "adm.f6Title":
        "Gestión de sesiones",
    "adm.f6Desc":
        "Autenticación segura con NextAuth.js",
    "adm.featureStatus":
        "Activo",
    "adm.t1Name":
        "Inyección de script XSS",
    "adm.t1Desc":
        "Prueba de inyección de etiquetas <script>",
    "adm.t1Expected":
        "Bloqueado y saneado",
    "adm.t2Name":
        "Protocolo JavaScript",
    "adm.t2Desc":
        "Prueba del protocolo javascript: en enlaces",
    "adm.t2Expected":
        "Protocolo eliminado",
    "adm.t3Name":
        "Manejadores de eventos",
    "adm.t3Desc":
        "Prueba de manejadores onclick, onerror",
    "adm.t3Expected":
        "Manejadores eliminados",
    "adm.t4Name":
        "Inyección de iframe",
    "adm.t4Desc":
        "Prueba de inyección de etiquetas iframe",
    "adm.t4Expected":
        "Etiqueta iframe eliminada",
    "adm.testPassed":
        "¡Prueba superada! Contenido saneado: {content}",
    "adm.testFailed":
        "Prueba fallida: {error}",
    "adm.testError":
        "Error al ejecutar la prueba de seguridad",
    "adm.r1Title":
        "Auditorías de seguridad periódicas",
    "adm.r1Desc":
        "Realiza revisiones de seguridad y pruebas de penetración periódicas",
    "adm.r2Title":
        "Supervisar la actividad de usuarios",
    "adm.r2Desc":
        "Detecta patrones sospechosos y comportamientos inusuales",
    "adm.r3Title":
        "Mantener las dependencias actualizadas",
    "adm.r3Desc":
        "Actualiza regularmente todos los paquetes y dependencias",
    "adm.r4Title":
        "Estrategia de copias de seguridad",
    "adm.r4Desc":
        "Implanta copias de seguridad periódicas de la base de datos y planes de recuperación",
    "adm.auditTitle":
        "Registros de auditoría",
    "adm.auditSubtitle":
        "Consulta todas las acciones de administración para seguridad y cumplimiento",
    "adm.filterByAction":
        "Filtrar por acción...",
    "adm.filterByAdminId":
        "Filtrar por ID de admin (formato UUID)...",
    "adm.invalidUuid":
        "Formato de UUID no válido. Esperado: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Todos los tipos",
    "adm.typeUser":
        "Usuario",
    "adm.typeReview":
        "Reseña",
    "adm.typeSystem":
        "Sistema",
    "adm.logsFound":
        "{count} registros encontrados • Página {page} de {total}",
    "adm.labelAdmin":
        "Admin:",
    "adm.labelTarget":
        "Objetivo:",
    "adm.labelDetails":
        "Detalles:",
    "adm.reportLoadFailed":
        "No se pudieron cargar los reportes",
    "adm.banError":
        "Error al banear al usuario",
    "adm.unbanError":
        "Error al desbanear al usuario",
    "adm.deleteReviewError":
        "Error al eliminar la reseña",
    "adm.actionUserBanned":
        "Usuario baneado",
    "adm.actionUserUnbanned":
        "Usuario desbaneado",
    "adm.actionReviewDeleted":
        "Reseña eliminada",
    "adm.actionAdminLogin":
        "Inicio de sesión de admin",
    "adm.typeGame":
        "Juego",
    "adm.previous":
        "Anterior",
    "a11y.homeLink":
        "Ir a la página de inicio",
    "a11y.profilePicture":
        "Foto de perfil",
    "a11y.userProfileImage":
        "{name} — foto de perfil",
    "a11y.gameScreenshot":
        "Captura de pantalla del juego",
    "a11y.screenshotIndex":
        "Captura de pantalla {index}",
    "a11y.prevScreenshots":
        "Capturas anteriores",
    "a11y.nextScreenshots":
        "Capturas siguientes",
    "rating.clickToViewReviews":
        "Haz clic para ver las reseñas",
    "rating.reviewCount":
        "({count} reseñas)",
    "rating.excellent":
        "Excelente",
    "rating.veryGood":
        "Muy bueno",
    "rating.good":
        "Bueno",
    "rating.regular":
        "Regular",
    "rating.bad":
        "Malo",
    "search.loading":
        "Cargando...",
    "search.minChars":
        "Introduce al menos 3 caracteres para buscar.",
    "search.viewMore":
        "Ver más resultados...",
    "search.shortcut":
        "Atajo: {key} + K",
    "search.arcadeTitle":
        "Juegos para jugar ya",
    "search.arcadeCount":
        "{count} juegos para jugar ya",
    "search.arcadeHeading":
        "Juegos para jugar ya ({count})",
    "search.plan.heading":
        "Plan de juego personalizado",
    "search.plan.forTerm":
        "Para: {term}",
    "search.plan.stage1":
        "Etapa 1 — Calentamiento y primera chispa",
    "search.plan.stage1Desc":
        "5 min · inicio fácil, la primera pantalla casi siempre se gana",
    "search.plan.stage2":
        "Etapa 2 — Habilidades clave",
    "search.plan.stage2Desc":
        "10 min · juegos que integran justo las habilidades que buscas",
    "search.plan.stage3":
        "Etapa 3 — Práctica y conexión",
    "search.plan.stage3Desc":
        "5 min · una misión tranquila que termina con una Tarjeta Destacada para compartir",
    "search.plan.stageMinutes":
        "{minutes} min",
    "search.plan.start":
        "Empezar Etapa 1 ahora",
    "search.plan.share":
        "Compartir este plan",
    "search.plan.copied":
        "¡Enlace copiado!",
    "search.plan.familyTipTitle":
        "Para pensar:",
    "search.plan.familyTip":
        "¿Qué desafío de hoy te exigió más paciencia?",
    "search.plan.empty":
        "Aún no hay suficiente señal para crear un plan — describe tu objetivo con más detalle.",
    "search.plan.badge":
        "Crear un Plan de juego con esta descripción →",
    "search.plan.verseCard":
        "Tarjeta de Luz · {ref}",
    "search.plan.pick1":
        "Juego instantáneo, la primera pantalla casi siempre se gana",
    "search.plan.pick2":
        "Coincide con las habilidades de tu descripción",
    "search.plan.pick3":
        "Cálido y creativo — un cierre suave de la sesión",
    "search.plan.privacy":
        "Las sugerencias se ejecutan en tu dispositivo — ningún dato sale de tu teléfono.",
    "search.plan.progressChip":
        "{done}/{total} etapas",
    "search.plan.continueStage":
        "Continuar Etapa {n}",
    "search.plan.completeTitle":
        "🎉 ¡Plan completado!",
    "search.plan.completeSub":
        "{minutes} minutos de diversión — 3 etapas completas.",
    "search.plan.actionTitle":
        "Ponlo en práctica:",
    "search.plan.sendParents":
        "Enviar a un amigo",
    "search.plan.backToPlan":
        "Volver al plan",
    "search.plan.sharedLabel":
        "Un amigo compartió este plan contigo:",
    "search.plan.retrySearch":
        "Intentar describir de nuevo",
    "play.planBar.stage":
        "Etapa {n}/3",
    "play.planBar.done":
        "Terminado ✓",
    "play.planBar.back":
        "Volver al plan",
    "nav.passport":
        "Pasaporte",
    "passport.title":
        "Pasaporte de Explorador",
    "passport.subtitle":
        "{plans} recorridos hechos en este dispositivo",
    "passport.badgesTitle":
        "Insignias",
    "passport.shield":
        "Escudo Semanal — enfermarte no cuesta nada",
    "passport.xpNote":
        "XP Loyalty — úsalo para votar el próximo juego virtuoso en el Launchpad",
    "passport.empty":
        "Aún no hay recorridos en este dispositivo — ¡crea un Plan de juego!",
    "passport.cta":
        "Crear un Plan de juego",
    "passport.open":
        "Ver pasaporte",
    "passport.badge1Name":
        "Primera chispa",
    "passport.badge1Desc":
        "Completa tu primer recorrido (3/3 etapas)",
    "passport.badge2Name":
        "Mago de los números",
    "passport.badge2Desc":
        "5 recorridos con el eje Matemáticas",
    "passport.badge3Name":
        "Buen amigo",
    "passport.badge3Desc":
        "5 recorridos con el eje compartir y colaborar",
    "passport.badge4Name":
        "Buen oyente",
    "passport.badge4Desc":
        "3 recorridos con el eje escucha (Lc 11,28)",
    "passport.badge5Name":
        "Creador",
    "passport.badge5Desc":
        "3 recorridos con el eje creatividad (St 1,27)",
    "passport.badge6Name":
        "Mensajero",
    "passport.badge6Desc":
        "Comparte 10 planes con amigos",
    "nav.playground":
        "Patio",
    "playground.title":
        "Patio de Curaduría",
    "playground.subtitle":
        "Game9K Portal revisa juegos con 5 criterios — todo en el dispositivo, desde el catálogo.",
    "playground.stepOf":
        "Paso {current}/{total}",
    "playground.criteriaTitle":
        "Criterios Portal",
    "playground.c1":
        "Perfil completo — título + descripción",
    "playground.c2":
        "Tiene eje de habilidad o virtud",
    "playground.c3":
        "Imagen segura (HTTPS)",
    "playground.c4":
        "Listo para sandbox (HTTPS)",
    "playground.c5":
        "Descripción con detalle real",
    "playground.score":
        "{passed}/5 criterios cumplidos",
    "playground.verdict":
        "Cumple el estándar de Game9K Portal",
    "playground.verdictFail":
        "No cumple — hay que revisarlo",
    "playground.next":
        "Siguiente juego",
    "playground.play":
        "Jugar ahora",
    "playground.note":
        "Los criterios corren en esta misma página — sin llamadas API al ver, sin datos fuera del dispositivo.",
    "pagination.prev":
        "Página anterior",
    "pagination.next":
        "Página siguiente",
    "pagination.page":
        "Página {n}",
    "search.igdbTitle":
        "Juegos de IGDB",
    "game.unknownName":
        "Nombre desconocido",
    "game.unknownCategory":
        "Categoría desconocida",
    "game.unknownGenre":
        "Género desconocido",
    "game.unknownPlatforms":
        "Plataformas desconocidas",
    "game.unknownReleaseDate":
        "Fecha de lanzamiento desconocida",
    "game.releasedOn":
        "Lanzado: {date}",
    "game.releasedYear":
        "Lanzado en {year}",
    "signIn.steam":
        "Iniciar sesión con Steam",
    "auth.errorTitle":
        "Vaya, algo salió mal.",
    "auth.errorBackPrefix":
        "Para intentar iniciar sesión de nuevo, ",
    "auth.successTitle":
        "¡Has iniciado sesión!",
    "auth.successBackPrefix":
        "Tus récords y tu racha ahora se guardan en todos tus dispositivos. Para ir al inicio, ",
    "auth.clickHere":
        "haz clic aquí",
    "modal.selectStatus":
        "Selecciona un estado",
    "error.profileLoad":
        "Ocurrió un error al cargar el perfil. Inténtalo de nuevo más tarde.",
    "review.you":
        "Tú",
    "review.adminView":
        "Vista de administrador",
    "review.anonymousUser":
        "Usuario anónimo",
    "review.unknownUser":
        "Usuario",
    "review.reportSubmitFailed":
        "No se pudo enviar el reporte",
    "review.reportSubmitError":
        "Error al enviar el reporte",
    "review.reportSubmitSuccess":
        "Reporte enviado. Gracias por ayudar a mantener la comunidad segura.",
    "settings.usernameRequired":
        "El nombre de usuario es obligatorio",
    "settings.usernameTooShort":
        "El nombre de usuario debe tener al menos 3 caracteres",
    "settings.usernameTooLong":
        "El nombre de usuario debe tener menos de 255 caracteres",
    "settings.usernameCharset":
        "El nombre de usuario solo puede contener letras, números, guiones bajos (_) y guiones (-). No se permiten espacios.",
    "settings.usernameStart":
        "El nombre de usuario debe empezar por una letra o un número",
    "settings.usernameEnd":
        "El nombre de usuario debe terminar en una letra o un número",
    "a11y.gameCover":
        "Carátula de {name}",
    "a11y.storeLogo":
        "Logotipo de {name}",
    "err.reviewExists":
        "Ya has reseñado este juego",
    "err.reviewNotFound":
        "Reseña no encontrada",
    "err.reviewInvalid":
        "El contenido de la reseña no es válido",
    "err.reviewTooLong":
        "La reseña no puede superar los 2000 caracteres",
    "err.reviewDangerous":
        "La reseña contiene código potencialmente peligroso",
    "err.reviewRewritten":
        "La reseña se modificó demasiado al depurarla",
    "err.reportDuplicate":
        "Ya has denunciado este contenido",
    "err.reportTargetMissing":
        "No se encontró el contenido denunciado",
    "err.banAdmin":
        "No se pueden suspender cuentas de administrador",
    "err.banAlready":
        "Esta cuenta ya está suspendida",
    "err.unbanNotBanned":
        "Esta cuenta no está suspendida",
    "err.userNotFound":
        "Usuario no encontrado",
    "err.usernameTaken":
        "Ese nombre de usuario ya está en uso",
    "err.unauthorized":
        "Inicia sesión para hacer eso",
    "err.forbidden":
        "No tienes permiso para hacer eso",
    "err.generic":
        "Algo salió mal. Inténtalo de nuevo más tarde.",
    "err.validation":
        "Los datos enviados no son válidos",
    "err.jsonBody":
        "No se pudo leer la solicitud",
    "err.reviewsLoadFailed":
        "No se pudieron cargar las reseñas. Inténtalo de nuevo más tarde.",
    "meta.title":
        "Game9K — tu lista de tareas de juegos \"que valen la pena\"",
    "meta.description":
        "Game9K convierte tu biblioteca de juegos en una lista de tareas de juegos \"que valen la pena\": marca Sin empezar, Jugando, Completado o En pausa, decide qué jugar primero y compara precios antes de comprar.",
    "meta.keywordBacklog":
        "lista de tareas de juegos",
    "meta.keywordVideoGames":
        "videojuegos",
    "meta.keywordTracker":
        "gestor de juegos",
    "a11y.ogImage":
        "Logotipo de Game9K",
    "confirm":
        "Confirmar",
    "working":
        "Procesando…",
    "a11y.profileMenu":
        "Abrir menú de perfil",
    "play.title":
        "Arcade para jugar al instante",
    "play.subtitle":
        "{count} juegos gratuitos de navegador, sin instalar. Un segundo catálogo: también puedes añadirlos a tu lista de juegos \"que valen la pena\" y reseñarlos como cualquier juego de IGDB.",
    "play.nav":
        "Jugar",
    "play.sourceArcade":
        "Fuente: Game9K — juegos incrustados que también puedes guardar en tu lista y reseñar",
    "play.sourceIgdb":
        "Fuente: IGDB — juegos que sigues en tu lista",
    "play.searchPlaceholder":
        "Buscar juegos instantáneos...",
    "play.noResults":
        "Ningún juego coincide con la búsqueda.",
    "play.play":
        "Jugar",
    "play.loading":
        "Cargando el juego…",
    "play.blockedTitle":
        "Este juego bloquea la inserción",
    "play.blockedText":
        "El editor establece X-Frame-Options, así que el juego no puede ejecutarse en un marco.",
    "play.backToCatalog":
        "Volver al catálogo",
    "play.allGames":
        "Todos",
    "play.gameCount":
        "{count} juegos",
    "play.notFound":
        "No se encontró ese juego.",
    "play.externalNote":
        "El juego se ejecuta en la infraestructura del editor, no en la de Game9K.",
    "play.category.puzzle":
        "Puzles",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Match-3",
    "play.category.mahjong":
        "Mahjong",
    "play.category.cards":
        "Cartas y memoria",
    "play.category.quiz":
        "Trivia",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Aventura",
    "play.category.platform":
        "Plataformas",
    "play.category.shooter":
        "Disparos",
    "play.category.racing":
        "Carreras",
    "play.category.sports":
        "Deportes",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Moda y maquillaje",
    "play.showLess":
        "Mostrar menos",
    "play.browseAll":
        "Ver los {count} juegos",
    "play.scrollPrev":
        "Desplazar a la izquierda",
    "play.scrollNext":
        "Desplazar a la derecha",
    "play.resultsFor":
        "{count} resultados para “{term}”",
    "play.chooseCategory":
        "Elige una categoría",
    "play.chooseCategoryAll":
        "Todas las categorías ({count} juegos)",
    "play.categoryLabel":
        "Categoría",
    "play.sourceLabel":
        "Fuente",
    "play.recentTitle":
        "Jugados recientemente en este sitio:",
    "play.recentCount":
        "{count} juegos jugados",
    "nav.gamification":
        "Nivel e insignias",
    "gamif.title":
        "Tu trayectoria de juego",
    "gamif.subtitle":
        "XP por cada ronda, juego nuevo, récord y reto diario. Solo compites contigo.",
    "gamif.signInTitle":
        "Inicia sesión para usar el rincón familiar",
    "gamif.signInText":
        "Tu XP, racha e insignias se guardan en este dispositivo. Inicia sesión para conservarlos y ver tu historial de XP.",
    "gamif.hud.level":
        "Nivel",
    "gamif.hud.xp":
        "XP total",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Racha",
    "gamif.hud.hpNote":
        "5 corazones, uno se regenera cada 30 minutos. El HP es un presupuesto suave: a cero aún puedes ver y editar tu lista.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP para el siguiente nivel",
    "gamif.hud.streakDays":
        "{count} días seguidos",
    "gamif.rules.title":
        "Cómo se gana XP",
    "gamif.rules.note":
        "Todos los puntos se conceden en el servidor con clave de idempotencia: pulsar dos veces nunca paga dos veces.",
    "gamif.ledger.title":
        "Actividad reciente",
    "gamif.ledger.empty":
        "Sin actividad todavía. Marca un juego como “Jugando” para empezar a ganar XP.",
    "gamif.family.title":
        "Rincón familiar",
    "gamif.family.subtitle":
        "Actívalo para que un familiar siga tu progreso: solo si tú lo eliges y siempre bajo tu control.",
    "gamif.family.hint13":
        "Para mayores de 13 años. Sin clasificación pública ni registro detallado de sesiones.",
    "gamif.family.optIn":
        "Activar el rincón familiar",
    "gamif.family.optedIn":
        "Activado",
    "gamif.family.optOut":
        "Desactivar y borrar datos familiares",
    "gamif.family.nickname":
        "Apodo",
    "gamif.family.nicknamePlaceholder":
        "Nombre visible para tu familia (no hace falta el real)",
    "gamif.family.inviteTitle":
        "Crear un código de invitación",
    "gamif.family.invitePlayer":
        "Soy el jugador",
    "gamif.family.inviteParent":
        "Soy el familiar",
    "gamif.family.generate":
        "Generar código",
    "gamif.family.codeNote":
        "Código de un solo uso, caduca en 24 horas. Compártelo en persona o por mensaje privado, nunca en una URL.",
    "gamif.family.codeActiveUntil":
        "Válido hasta {time} — solo se puede crear un código nuevo cuando este venza o se use.",
    "gamif.family.acceptTitle":
        "Introduce un código de invitación",
    "gamif.family.accept":
        "Aceptar",
    "gamif.family.linksTitle":
        "Vínculos familiares",
    "gamif.family.linksEmpty":
        "Todavía no hay vínculos.",
    "gamif.family.asPlayer":
        "Vinculado a un familiar",
    "gamif.family.asParent":
        "Jugadores que sigues",
    "gamif.family.pause":
        "Pausar uso compartido",
    "gamif.family.resume":
        "Reanudar uso compartido",
    "gamif.family.unlink":
        "Desvincular",
    "gamif.family.paused":
        "Uso compartido pausado",
    "gamif.family.suggestionsTitle":
        "Sugerencias para ti",
    "gamif.family.suggestionsEmpty":
        "Todavía no hay sugerencias.",
    "gamif.family.dismiss":
        "Descartar",
    "gamif.family.dismissedTitle":
        "Juegos que descartaste",
    "gamif.family.restore":
        "Restaurar",
    "gamif.family.overviewTitle":
        "Resumen del jugador",
    "gamif.family.overviewButton":
        "Ver resumen",
    "gamif.family.overviewEmpty":
        "Aún no hay datos de resumen.",
    "gamif.family.participation":
        "Puntos de participación",
    "gamif.family.participationNote":
        "Un punto por juego y día UTC, máx. 10 al día. Cuenta participación, no finalización.",
    "gamif.family.suggestTitle":
        "Sugerir un juego",
    "gamif.family.toneGentle":
        "Suave",
    "gamif.family.toneDirect":
        "Directo",
    "gamif.family.suggestButton":
        "Enviar sugerencia",
    "gamif.family.suggested":
        "Sugerencia enviada",
    "gamif.loading":
        "Cargando…",
    "gamif.error":
        "No se pudieron cargar los datos. Inténtalo de nuevo.",
    "gamif.event.GAME_STARTED":
        "Empezaste a jugar",
    "gamif.event.GAME_COMPLETED":
        "Juego completado",
    "gamif.event.REVIEW_CREATED":
        "Reseña escrita",
    "gamif.event.THINKING_GAME_PLAYED":
        "Juego de ingenio jugado",
    "gamif.event.SESSION_ABANDONED":
        "Sesión abandonada",
    "gamif.hud.hpDecayNote":
        "Un día completo sin actividad: −1 corazón. Salir de un juego de ingenio tras 2+ minutos sin cambiar su estado: −1 corazón. Nunca baja de 0.",
    "settings.gamificationTitle":
        "XP/HP y rincón familiar",
    "settings.gamificationHelp":
        "Consulta tu nivel, corazones y activa o desactiva el rincón familiar para padres.",
    "settings.gamificationOpen":
        "Abrir",
    "gamif.family.qrLabel":
        "Código QR de invitación familiar",
    "gamif.family.qrHint":
        "Escanea con la cámara: quien aún no esté registrado se registra con esta invitación; si ya es miembro, el código queda listo para aplicar el vínculo familiar con un toque.",
    "gamif.family.scanButton":
        "Escanear con cámara",
    "gamif.family.scanTitle":
        "Escanear el QR de invitación",
    "gamif.family.scanClose":
        "Cerrar",
    "gamif.family.scanHint":
        "Coloca el código QR dentro del marco.",
    "gamif.family.scanStarting":
        "Abriendo la cámara…",
    "gamif.family.scanNotInvite":
        "Ese código QR no es una invitación familiar.",
    "gamif.family.scanPermissionDenied":
        "Se denegó el permiso de cámara. Permite el acceso en el navegador e inténtalo de nuevo.",
    "gamif.family.scanNoCamera":
        "No se encontró ninguna cámara en este dispositivo.",
    "gamif.family.scanUnsupported":
        "Este navegador no admite el escaneo con cámara.",
    "gamif.family.scanInsecure":
        "La cámara solo funciona en una conexión segura (HTTPS).",
    "gamif.family.scanError":
        "No se pudo abrir la cámara. Inténtalo de nuevo.",
    "gamif.family.refreshLinks":
        "Actualizar",
    "gamif.family.thinkingPlayed":
        "Juegos de ingenio jugados",
    "gamif.family.listSummary":
        "Resumen de la lista",
    "gamif.family.suggestionSummary":
        "Sugerencias de juegos",
    "gamif.family.suggestionPendingCount":
        "Pendientes",
    "gamif.family.suggestionPlayedCount":
        "Jugados",
    "gamif.family.suggestionDismissedCount":
        "Descartados",
    "gamif.family.parentInviteHint":
        "No necesitas activarlo para invitar: un familiar no comparte nada; el jugador lo activa antes de aceptar.",
    "home.aboutLink":
        "Más sobre Game9K →",
    "play.slowTitle":
        "Carga lenta. ¿Probar un juego más ligero?",
    "play.roundDoneAsk":
        "¿Terminó la ronda?",
    "result.title":
        "Fin de la ronda",
    "result.score":
        "Esta ronda",
    "result.best":
        "Récord personal",
    "result.newBest":
        "¡Nuevo récord personal!",
    "result.overBest":
        "+{delta} sobre tu récord anterior",
    "result.firstBest":
        "Tu primer récord en este juego",
    "result.noScore":
        "Este juego aún no informa puntuaciones. La ronda cuenta igual.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Racha de {days} días",
    "result.playAgain":
        "Jugar otra vez",
    "result.challenge":
        "Reta a un amigo",
    "result.share":
        "Compartir",
    "result.close":
        "Cerrar",
    "result.offline":
        "Sin conexión · se sincronizará al volver",
    "result.linkCopied":
        "Enlace copiado",
    "result.challengeText":
        "Hice {score} puntos en {game} en Game9K. ¿Me superas?",
    "result.shareText":
        "Juega a {game} al instante en Game9K, sin instalar nada.",
    "save.text":
        "Tu progreso se guarda en este dispositivo. Inicia sesión para conservar récords y racha en cualquier dispositivo.",
    "save.signIn":
        "Iniciar sesión",
    "save.later":
        "Más tarde",
    "save.done":
        "{count} rondas guardadas en tu cuenta",
    "save.doneNoRounds":
        "El progreso de este dispositivo ya está en tu cuenta",
    "gamif.event.ROUND_FINISHED":
        "Terminaste una ronda",
    "gamif.event.NEW_GAME_TRIED":
        "Probaste un juego nuevo",
    "gamif.event.PERSONAL_BEST":
        "Superaste tu récord",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Reto diario completado",
    "gamif.event.STREAK_MILESTONE":
        "Hito de racha (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Recompensa duplicada eliminada al fusionar",
    "gamif.rules.cap":
        "máx. {cap}/día",
    "gamif.longestStreak":
        "Más larga: {count} días",
    "gamif.restDayNote":
        "Un día de descanso a la semana es automático y no rompe tu racha.",
    "gamif.guestNote":
        "Juegas como invitado: el progreso se guarda en este dispositivo.",
    "badges.title":
        "Insignias",
    "badges.next":
        "Siguiente: {target}",
    "badges.maxed":
        "Nivel máximo alcanzado",
    "badges.plans":
        "Insignias de planes de práctica",
    "badge.explorer.name":
        "Explorador",
    "badge.explorer.desc":
        "Juega {target} juegos distintos",
    "badge.persistent.name":
        "Constante",
    "badge.persistent.desc":
        "Mantén una racha de {target} días",
    "badge.recorder.name":
        "Rompe récords",
    "badge.recorder.desc":
        "Supera {target} récords personales",
    "badge.guide.name":
        "Guía",
    "badge.guide.desc":
        "{target} amigos invitados vuelven otro día",
    "daily.title":
        "Reto de hoy",
    "daily.subtitle":
        "Un juego y una meta pequeña al día. Complétalo: +20 XP y mantienes la racha.",
    "daily.goal.ROUNDS":
        "Juega {target} rondas de {game}",
    "daily.goal.PLAY_MINUTES":
        "Juega a {game} durante {target} minutos",
    "daily.goal.SCORE":
        "Consigue {target} puntos en {game}",
    "daily.reward":
        "+20 XP al completarlo",
    "daily.play":
        "Jugar ahora",
    "daily.done":
        "Completado hoy",
    "daily.progressRounds":
        "{n}/{target} rondas",
    "daily.progressMinutes":
        "{n}/{target} min",
    "daily.progressScore":
        "Mejor de hoy: {n}",
    "daily.none":
        "Aún no hay reto hoy. Vuelve pronto.",
    "daily.week":
        "Últimos 7 días",
    "daily.syncNote":
        "El progreso se actualiza unos segundos después de cada ronda.",
    "daily.reminder":
        "Hoy no has jugado. Una ronda mantiene tu racha de {days} días.",
    "daily.reminderStart":
        "El reto de hoy te espera.",
    "daily.dismiss":
        "Ocultar",
    "daily.open":
        "Ver el reto",
    "nav.daily":
        "Reto",
    "skill.MEMORY":
        "Memoria",
    "skill.LOGIC":
        "Lógica",
    "skill.REFLEX":
        "Reflejos",
    "skill.LANGUAGE":
        "Lenguaje",
    "skill.MATH":
        "Matemáticas",
    "skill.CREATIVITY":
        "Creatividad",
    "home.shelf.continue":
        "Seguir jugando",
    "home.shelf.quick":
        "Pausas de 5 minutos",
    "home.shelf.quickSub":
        "Entra y juega; cada ronda dura unos minutos.",
    "home.shelf.brain":
        "Entrena memoria y lógica",
    "home.shelf.brainSub":
        "Puzles, parejas, mahjong y números.",
    "home.shelf.friends":
        "Juega con amigos",
    "home.shelf.friendsSub":
        "Con puntuación para retar a tus amigos.",
    "home.shelf.fresh":
        "Recién llegados",
    "home.shelf.freshSub":
        "En prueba 30 días: tu juego ayuda a decidir.",
    "home.categories":
        "Por categoría",
    "home.allGames":
        "Ver todos los juegos",
    "home.awaited":
        "Juegos muy esperados",
    "share.title":
        "Compartir",
    "share.titleChallenge":
        "Reta a tus amigos",
    "share.close":
        "Cerrar",
    "share.copiedZalo":
        "Enlace copiado. Pégalo en un chat de Zalo.",
    "share.copiedMessenger":
        "Enlace copiado. Pégalo en Messenger.",
    "share.copiedTiktok":
        "Enlace copiado. Pégalo en un mensaje de TikTok.",
    "share.failed":
        "No se pudo crear el enlace. Inténtalo de nuevo.",
    "share.resultText":
        "Acabo de sacar {score} puntos en {game} en Game9K.",
    "landing.opening":
        "Abriendo {game}…",
    "landing.openingHome":
        "Abriendo Game9K…",
    "landing.open":
        "Abrir ahora",
    "landing.unknown":
        "Este enlace ya no existe, pero los juegos siguen aquí.",
    "landing.home":
        "Ir al inicio",
    "challenge.title":
        "Reto",
    "challenge.friend":
        "Tu amigo",
    "challenge.headline":
        "{name} sacó {score} en {game}. ¿Puedes superarlo?",
    "challenge.lowerBetter":
        "En este juego, menos es mejor.",
    "challenge.accept":
        "Aceptar el reto",
    "challenge.expired":
        "Este reto ha caducado.",
    "challenge.playGame":
        "Jugar a este juego",
    "challenge.daysLeft":
        "Quedan {days} días",
    "challenge.yourBest":
        "Tu mejor marca: {score}",
    "challenge.beaten":
        "¡Superaste a {name}!",
    "challenge.behind":
        "Te faltan {n} puntos.",
    "challenge.rematch":
        "Devolver el reto",
    "challenge.own":
        "Este es tu reto. Envía el enlace a tus amigos.",
    "challenge.target":
        "Puntuación a superar: {score}",
    "challenge.accepted":
        "Reto aceptado. Cuentan todas las rondas de los próximos 7 días.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Copiar enlace",
    "sheet.more":
        "Más…",
    "sheet.copied":
        "Enlace copiado.",
    "challenge.beatenAnon":
        "¡Superaste la puntuación del reto!",
    "mych.title":
        "Mis retos",
    "mych.sent":
        "Enviados",
    "mych.taken":
        "Aceptados",
    "mych.empty":
        "Aún no hay retos. Juega a algo con puntuación y pulsa «Retar».",
    "mych.stats":
        "{n} aceptaron · {b} te superaron",
    "mych.guestNote":
        "Son los retos de este dispositivo. Inicia sesión para conservarlos en todos.",
    "mych.open":
        "Abrir",
    "mych.expired":
        "Caducado",
    "mych.notPlayed":
        "Sin jugar",
    "signIn.zalo":
        "Iniciar sesión con Zalo",
    "signIn.tagline":
        "Conserva tus récords y tu racha en todos tus dispositivos",
    "signIn.otherWays":
        "Otras opciones",
    "signIn.guestNote":
        "Lo que has jugado en este dispositivo pasará a tu cuenta.",
    "time.warnGame":
        "Quedan {minutes} min para este juego hoy",
    "time.warnDay":
        "Quedan {minutes} min por hoy",
    "time.ok":
        "Entendido",
    "time.hitTitle":
        "Suficiente por hoy",
    "time.hitGame":
        "Hoy has jugado 60 minutos a este juego. ¡Hasta mañana!",
    "time.hitDay":
        "Hoy has jugado 180 minutos en Game9K. ¡Hasta mañana!",
    "time.ageTitle":
        "Este juego es para mayores de 18",
    "time.ageBlocked":
        "Prueba otro juego desde la página de inicio.",
    "time.seeToday":
        "Ver tiempo de juego",
    "time.breakTitle":
        "¿Un descanso?",
    "time.breakText":
        "Llevas 60 minutos seguidos. Levántate, bebe agua, descansa la vista y vuelve.",
    "time.breakContinue":
        "Seguir jugando",
    "time.title":
        "Tiempo de juego",
    "time.allDevices":
        "Cuenta todos los dispositivos donde inicias sesión.",
    "time.thisDevice":
        "Cuenta este dispositivo. Inicia sesión para unir todos.",
    "time.today":
        "Hoy",
    "time.week":
        "Últimos 7 días",
    "time.minutes":
        "{n} min",
    "time.none":
        "Hoy aún no has jugado.",
    "time.minorRule":
        "Cuentas de menores de 18: hasta 60 min por juego y 180 min al día (Decreto 147).",
    "age.title":
        "¿En qué año naciste?",
    "age.why":
        "Game9K necesita tu año de nacimiento para aplicar las reglas de tiempo a menores de 18. No pedimos día ni mes y no lo mostramos a nadie.",
    "age.yearLabel":
        "Año de nacimiento",
    "age.pick":
        "Elige un año",
    "age.minorNote":
        "Tu cuenta tendrá un límite de 60 min por juego y 180 min al día, y tu perfil será privado.",
    "age.confirm":
        "Confirmar",
    "age.changeRule":
        "Puedes cambiar tu año de nacimiento una vez cada 30 días en Tiempo de juego.",
    "age.adminRule":
        "Cambiar a mayor de 18 requiere aprobación de un administrador.",
    "age.failed":
        "No se pudo guardar. Inténtalo de nuevo.",
    "age.save":
        "Guardar",
    "age.saved":
        "Guardado.",
    "age.pendingAdmin":
        "Solicitud enviada. Un administrador la revisará pronto.",
    "age.pendingYear":
        "Pendiente de aprobación: {year}.",
    "age.tooSoon":
        "Lo cambiaste hace poco. Podrás cambiarlo desde el {date}.",
    "friends.title":
        "Grupos de amigos",
    "friends.subtitle":
        "Compite por XP cada semana con amigos y familia. Sin chat y nadie ve tu tiempo de juego.",
    "friends.signInText":
        "Inicia sesión para crear o unirte a un grupo.",
    "friends.members":
        "{n} miembros",
    "friends.paused":
        "compartir en pausa",
    "friends.empty":
        "Aún no estás en ningún grupo. Crea uno o introduce el código de un amigo.",
    "friends.nickname":
        "Apodo en el grupo",
    "friends.nicknameHint":
        "p. ej.: Mia",
    "friends.privacy":
        "El grupo solo ve tu apodo, racha, XP de esta semana y el récord que fijes.",
    "friends.joinTitle":
        "Unirse con un código",
    "friends.code":
        "Código",
    "friends.join":
        "Unirse",
    "friends.previewLine":
        "Grupo «{name}» · {n} miembros",
    "friends.createTitle":
        "Crear un grupo",
    "friends.groupName":
        "Nombre del grupo",
    "friends.groupNameHint":
        "p. ej.: Clase 10A",
    "friends.create":
        "Crear",
    "friends.err.tooMany":
        "Puedes estar en 5 grupos como máximo. Sal de uno primero.",
    "friends.err.full":
        "Este grupo ya tiene 50 miembros y está lleno.",
    "friends.err.invite":
        "El código es incorrecto, caducó o fue revocado.",
    "friends.err.name":
        "Escribe un nombre y un apodo.",
    "friends.err.notMember":
        "No estás en este grupo.",
    "friends.err.slow":
        "Ve más despacio e inténtalo de nuevo.",
    "friends.err.generic":
        "Algo salió mal. Inténtalo de nuevo.",
    "friends.back":
        "Grupos",
    "friends.weekNote":
        "El ranking semanal empieza el lunes",
    "friends.board":
        "XP de esta semana",
    "friends.owner":
        "admin",
    "friends.you":
        "tú",
    "friends.pausedOther":
        "Compartir en pausa",
    "friends.streak":
        "🔥 {n} días",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Invitar",
    "friends.inviteRule":
        "El código vale 24 horas y hasta 49 usos. Puedes revocarlo cuando quieras.",
    "friends.qrLabel":
        "Escanea para unirte",
    "friends.expires":
        "Caduca {time}",
    "friends.copyLink":
        "Copiar enlace",
    "friends.newCode":
        "Nuevo código",
    "friends.inviteLine":
        "Código activo: {used}/{max} usos · caduca {time}",
    "friends.revoke":
        "Revocar",
    "friends.mySettings":
        "Tus ajustes",
    "friends.pauseLabel":
        "Pausar compartir XP, racha y récords con este grupo",
    "friends.leave":
        "Salir del grupo",
    "friends.leaveAsk":
        "¿Salir de este grupo?",
    "friends.leaveOwner":
        "¿Salir? El grupo pasará al miembro más antiguo.",
    "friends.leaveLast":
        "Eres el último. Salir borra el grupo. ¿Continuar?",
    "nav.friends":
        "Amigos",
    "play.hiddenTitle":
        "Juego oculto temporalmente",
    "play.hiddenText":
        "Este juego está en revisión y no se puede jugar en Game9K por ahora. Prueba otro.",
    "play.hiddenSuggest":
        "Te puede gustar",
    "games.sortBy":
        "Ordenar",
    "games.sortQ":
        "Calidad",
    "games.sortNew":
        "Más nuevos",
    "games.sortPopular":
        "Más jugados esta semana",
    "skills.title":
        "Perfil de habilidades",
    "skills.intro":
        "Cada semana tus mejores marcas se comparan con todos los que jugaron los mismos juegos en los últimos 28 días, en una escala de 0 a 100. No hay puntuación total.",
    "skills.thisDevice":
        "Perfil de este dispositivo. Inicia sesión para conservarlo en todos.",
    "skills.playMore":
        "Juega más para verlo",
    "skills.latest":
        "Última semana",
    "skills.week":
        "Semana del {date}",
    "skills.noScore":
        "Sin puntuación",
    "skills.table":
        "Ver como tabla",
    "skills.weekCol":
        "Semana",
    "skills.practiceTitle":
        "Practica {skill}",
    "skills.practiceIntro":
        "Es tu habilidad más baja ahora mismo. Prueba un plan de 3 etapas o un juego que no hayas jugado:",
    "skills.planCta":
        "Plan para {skill}",
    "skills.empty":
        "Aún no hay puntuaciones. Se calculan cada noche cuando juegas al menos 3 rondas de juegos con habilidad en una semana.",
    "skills.offline":
        "No se pudo cargar el perfil. Inténtalo más tarde.",
    "skills.chartLabel":
        "{skill}: puntuaciones de 12 semanas",
    "nav.skills":
        "Habilidades",
    "recap.title":
        "Resumen",
    "recap.weekTitle":
        "Semana {from} – {to}",
    "recap.weekEmpty":
        "No jugaste la semana pasada. ¡Nos vemos esta semana!",
    "recap.rounds":
        "rondas",
    "recap.minutes":
        "minutos jugados",
    "recap.days":
        "días jugados",
    "recap.records":
        "nuevos récords",
    "recap.newGames":
        "juegos nuevos probados",
    "recap.streak":
        "días de racha actual",
    "recap.topGame":
        "Más jugado",
    "recap.improved":
        "Más mejorada: {skill} (+{n})",
    "recap.yearTitle":
        "Tu {year}",
    "recap.yearOpen":
        "Disponible hasta el 15 de febrero, a tiempo para el Tết.",
    "recap.gamesPlayed":
        "juegos jugados",
    "recap.longest":
        "racha más larga (días)",
    "recap.topGames":
        "Juegos más jugados",
    "recap.topSkill":
        "Habilidad destacada: {skill}",
    "recap.cardAlt":
        "Tarjeta del resumen {year}",
    "recap.download":
        "Descargar imagen",
    "recap.share":
        "Compartir",
    "recap.shareText":
        "Mi {year} en Game9K: {rounds} rondas, {games} juegos. ¿Y tú?",
    "recap.publicNote":
        "La imagen compartida no incluye tiempo de juego ni puntuaciones.",
    "recap.signInToShare":
        "Inicia sesión para compartir tu año.",
    "quality.trial":
        "En prueba",
    "quality.badgeLabel":
        "Puntuación de calidad {q}. Por qué este juego está en la estantería",
    "quality.trialLabel":
        "Juego en prueba. Por qué está en la estantería",
    "quality.sheetTitle":
        "Por qué este juego está en la estantería",
    "quality.sheetIntro":
        "Q (0–100) se calcula cada noche según cómo se jugó este juego en 28 días, comparado con todo el catálogo.",
    "quality.trialBody":
        "Este juego tiene menos de 200 sesiones en 28 días, no basta para un Q. Mientras está en prueba pasa los mismos filtros legales, de seguridad y técnicos que todos.",
    "quality.E":
        "Enganche",
    "quality.D":
        "Superación",
    "quality.S":
        "Social y compartir",
    "quality.T":
        "Técnica",
    "quality.P":
        "Pulido y diversión",
    "quality.M":
        "Salud económica",
    "quality.E.hint":
        "Tiempo y rondas por jugador, regreso al día siguiente",
    "quality.S.hint":
        "Compartidos por cada 1.000 sesiones, tarjetas de resultado",
    "quality.P.hint":
        "Puntuación del panel",
    "quality.neutral":
        "Aún sin medir: valor neutro por ahora",
    "quality.weight":
        "peso {w}%",
    "quality.close":
        "Cerrar",
    "reminder.label":
        "Recordatorio del reto diario",
    "reminder.help":
        "Desde las 19:00, si hoy no has jugado, aparece un aviso discreto en la app. Sin email ni notificaciones. Se guarda en este dispositivo.",
    "reminder.off":
        "Desactivar",
    "pin.add":
        "Fijar récord",
    "pin.remove":
        "Quitar",
    "pin.done":
        "Fijado en tu perfil.",
    "pin.limit":
        "Ya tienes 3 juegos fijados. Quita uno primero.",
    "pin.noRecord":
        "Aún no hay un récord sincronizado. Inténtalo en un momento.",
    "pin.error":
        "No se pudo fijar. Inténtalo más tarde.",
    "profile.highlights":
        "Logros",
    "profile.level":
        "Nivel",
    "profile.longestStreak":
        "racha más larga (días)",
    "profile.gamesPlayed":
        "juegos jugados",
    "profile.pinned":
        "Récords fijados",
    "profile.points":
        "{n} puntos",
    "play.removedTitle":
        "Juego retirado",
    "play.removedText":
        "Game9K no tiene juegos de cartas ni juegos basados en apuestas. Prueba otro.",
    "play.showMore":
        "Ver más",
    "event.xmas.title":
        "Navidad 2026",
    "event.xmas.subtitle":
        "14 días, un juego de invierno al día, del 18 al 31 de diciembre. Juega con tu grupo de amigos y gana la insignia Navidad 2026.",
    "event.phase.upcoming":
        "Empieza en {n} días",
    "event.phase.live":
        "En curso",
    "event.phase.ended":
        "Terminado",
    "event.today":
        "Reto de hoy",
    "event.todayDone":
        "¡Hecho! +100 puntos del evento. Hasta mañana.",
    "event.calendar":
        "Calendario de 14 días",
    "event.locked":
        "Aún no disponible",
    "event.points":
        "{n} pts",
    "event.myScore":
        "Tus puntos",
    "event.daysDone":
        "{n}/{total} días completados",
    "event.badgeProgress":
        "Completa el reto {target} días para ganar la insignia Navidad 2026",
    "event.badgeEarned":
        "Has ganado la insignia Navidad 2026",
    "event.rules.title":
        "Cómo se puntúa",
    "event.rules.challenge":
        "Completa el reto del día: +100 puntos",
    "event.rules.rounds":
        "Cada partida del día: +10 puntos, hasta +50 al día",
    "event.rules.fair":
        "Sin premios, sin pagos, sin apuestas. Los puntos solo sirven para compararte con tu grupo de amigos.",
    "event.boards":
        "Clasificación de grupos",
    "event.boards.signIn":
        "Inicia sesión para ver la clasificación con tus grupos",
    "event.boards.empty":
        "Aún no estás en un grupo de amigos. Crea uno e invita a tus amigos.",
    "event.boards.create":
        "Crear grupo",
    "event.boards.paused":
        "Compartir en pausa",
    "event.boards.you":
        "tú",
    "event.banner.upcoming":
        "Navidad 2026 empieza en {n} días: 14 días, 14 juegos de invierno",
    "event.banner.live":
        "Navidad 2026 en curso: día {day}/{total}",
    "event.banner.cta":
        "Ver evento",
    "event.ended.note":
        "El evento ha terminado. ¡Gracias por jugar en Game9K!",
    "event.error":
        "No se pudo cargar el evento. Inténtalo en unos minutos.",
    "badge.christmas2026.name":
        "Navidad 2026",
    "badge.christmas2026.desc":
        "Completa el reto {target} días en Navidad 2026",
    "adm.tabGrowth":
        "Crecimiento",
    "growth.weekly":
        "Factor K semanal",
    "growth.kTarget":
        "Objetivo de K fase 1: {low}–{high}",
    "growth.week":
        "Semana",
    "growth.active":
        "Jugadores activos",
    "growth.shareClicks":
        "Compartidos",
    "growth.invitesPerActive":
        "Invitaciones por jugador",
    "growth.firstPlays":
        "Nuevos jugadores por enlace",
    "growth.conversion":
        "Conversión",
    "growth.kStrict":
        "K estricto",
    "growth.channels":
        "Embudo de compartidos por canal (8 semanas)",
    "growth.channel":
        "Canal",
    "growth.links":
        "Enlaces creados",
    "growth.opens":
        "Aperturas",
    "growth.qualified":
        "Volvieron otro día",
    "growth.retention":
        "Retención D1 / D7 / D30",
    "growth.retentionNote":
        "Jugadores nuevos de los últimos 90 días; entre paréntesis, cuántos tienen edad suficiente para contar.",
    "growth.bySource":
        "Por origen",
    "growth.byGame":
        "Por primer juego",
    "growth.source.link":
        "Desde un enlace",
    "growth.source.direct":
        "Directo",
    "growth.players":
        "Jugadores",
    "growth.empty":
        "Aún no hay datos.",
    "growth.error":
        "No se pudieron cargar los datos de crecimiento.",
    "reviewPrompt.text":
        "Has jugado {game} 3 veces. ¿Cuántas estrellas le das?",
    "reviewPrompt.guest":
        "Inicia sesión para valorar este juego y ayudar a otros a elegir.",
    "reviewPrompt.write":
        "Escribir reseña",
    "nav.pcConsole":
        "Juegos de PC/consola",
    "pc.title":
        "Juegos de PC y consola",
    "pc.lead":
        "Sigue los juegos de PC y consola que juegas o quieres jugar, y compara precios antes de comprar.",
    "pc.searchPlaceholder":
        "Buscar juegos de PC/consola…",
    "pc.popular":
        "Populares ahora",
    "gamepage.foldInfo":
        "Detalles",
    "gamepage.foldAbout":
        "Acerca de",
    "gamepage.foldRelated":
        "Juegos relacionados",
    "roadmap.item.4.0.0.title":
        "Fase 1 · Juega ya, mejora, invita amigos",
    "roadmap.item.4.0.0.description":
        "Game9K para todos: abre y juega, ve tu progreso e invita amigos con un enlace.",
    "roadmap.item.4.0.0.features.1":
        "Más de 1.500 juegos al instante, seleccionados por la puntuación de calidad Q",
    "roadmap.item.4.0.0.features.2":
        "Tarjetas de resultado, récords y retos a amigos por enlace",
    "roadmap.item.4.0.0.features.3":
        "Reto diario y racha con días de descanso",
    "roadmap.item.4.0.0.features.4":
        "Niveles, XP, insignias y perfil de seis habilidades",
    "roadmap.item.4.0.0.features.5":
        "Grupos de amigos: rachas y clasificaciones compartidas",
    "roadmap.item.4.0.0.features.6":
        "Resúmenes semanales y anuales con tarjeta para compartir",
    "roadmap.item.4.0.0.features.7":
        "Inicio de sesión con Zalo; el progreso de invitado se conserva",
    "roadmap.item.4.0.0.features.8":
        "Evento de Navidad 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Compartir primero por Zalo; el factor K se mide cada semana",
    "roadmap.item.4.0.0.improvements.2":
        "Límites de tiempo para menores de 18 en todos los dispositivos",
    "roadmap.item.4.0.0.improvements.3":
        "Más ordenado en el móvil: paneles inferiores, acordeones, carga progresiva",
    "roadmap.item.4.0.0.fixes.1":
        "Retirados todos los juegos de cartas y de apuestas",
    "roadmap.item.5.0.0.title":
        "Fase 2 · Abierto a estudios de juegos",
    "roadmap.item.5.0.0.description":
        "Los estudios vietnamitas envían juegos, ven sus datos y ganan ingresos; plan Plus para quien quiera apoyar.",
    "roadmap.item.5.0.0.features.1":
        "Portal de estudios: envía juegos; el estudio recibe el 65% de los ingresos del tráfico de Game9K",
    "roadmap.item.5.0.0.features.2":
        "Panel para estudios y prueba suave antes de publicar",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: financiación por hitos para estudios",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: sin anuncios e historial completo",
    "roadmap.item.5.0.0.features.5":
        "Avisos push del reto diario (opcionales)",
    "roadmap.item.5.0.0.improvements.1":
        "Salas para jugar juntos por enlace, tras la revisión legal",
    "roadmap.item.6.0.0.title":
        "Fase 3 · Game9K para empresas",
    "roadmap.item.6.0.0.description":
        "Llevar el catálogo seleccionado a las apps de socios (billeteras, bancos, operadoras).",
    "roadmap.item.6.0.0.features.1":
        "Versión white-label para los primeros 1–2 socios piloto",
    "roadmap.item.6.0.0.features.2":
        "Página pública de Game9K para empresas",
    "about.reasonsTitle":
        "10 razones para jugar en Game9K",
    "about.reason1Title":
        "Vietnamita de origen",
    "about.reason1Text":
        "Interfaz, búsqueda y ayuda en vietnamita, y en otros 11 idiomas.",
    "about.reason2Title":
        "Primero los juegos rápidos",
    "about.reason2Text":
        "El tiempo de carga se mide y cuenta en la puntuación de calidad; los juegos lentos bajan.",
    "about.reason3Title":
        "Pensado primero para el móvil",
    "about.reason3Text":
        "Nada que instalar; páginas que cargan poco a poco, botones grandes y formularios en panel inferior.",
    "about.reason4Title":
        "Estantería seleccionada con puntuaciones abiertas",
    "about.reason4Text":
        "Cada juego tiene una puntuación Q; tócala para ver por qué está en la estantería.",
    "about.reason5Title":
        "Mira cómo mejoras",
    "about.reason5Text":
        "Niveles, récords, seis habilidades, rachas y resumen anual, de todos los juegos que juegas.",
    "about.reason6Title":
        "Invita amigos por Zalo",
    "about.reason6Text":
        "Envía una tarjeta de resultado o un enlace de reto; los grupos comparten rachas y clasificaciones.",
    "about.reason7Title":
        "Un reto cada día",
    "about.reason7Text":
        "Reto diario, racha con días de descanso y eventos de temporada como Navidad.",
    "about.reason8Title":
        "Dentro de la ley vietnamita",
    "about.reason8Text":
        "Límites de tiempo para menores de 18; sin juegos de cartas ni apuestas.",
    "about.reason9Title":
        "Juega ya, la cuenta después",
    "about.reason9Text":
        "El progreso se guarda en tu dispositivo; inicia sesión con Zalo cuando lo quieras en todos.",
    "about.reason10Title":
        "Transparente, sin pagar por clics",
    "about.reason10Text":
        "La fórmula de selección es pública; sin premios en dinero por invitar ni cifras infladas.",
    "adm.tabCuration":
        "Revisión de juegos",
    "cur.shelf.FEATURED":
        "Destacado",
    "cur.shelf.SHELF":
        "En estantería",
    "cur.shelf.TRIAL":
        "En prueba",
    "cur.shelf.HIDDEN":
        "Oculto",
    "cur.shelf.REMOVED":
        "Retirado",
    "cur.all":
        "Todos",
    "cur.search":
        "Buscar por nombre…",
    "cur.snapshot":
        "Q calculado el {date}",
    "cur.loadError":
        "No se pudo cargar la lista.",
    "cur.empty":
        "Ningún juego coincide.",
    "cur.page":
        "Página {page}/{pages}",
    "cur.prev":
        "Anterior",
    "cur.next":
        "Siguiente",
    "cur.sessions":
        "{n} cargas / 28 días",
    "cur.colShelf":
        "Estantería",
    "cur.colAge":
        "Edad",
    "cur.ageAll":
        "Todas las edades",
    "cur.colSkill1":
        "Habilidad principal",
    "cur.colSkill2":
        "Habilidad secundaria",
    "cur.noSkill":
        "Ninguna",
    "cur.colPanel":
        "Puntuación del panel P (0–100)",
    "cur.reason":
        "Motivo (para el equipo de administración)",
    "cur.save":
        "Guardar",
    "cur.saved":
        "Guardado",
    "cur.error":
        "No se pudo guardar",
    "cur.reasonRequired":
        "Hace falta un motivo para ocultar o retirar un juego",
};

const hi: Catalogue = {
    "nav.home":
        "होम",
    "nav.search":
        "खोजें",
    "nav.openSearch":
        "खोज खोलें",
    "nav.closeSearch":
        "खोज बंद करें",
    "nav.menu":
        "मेन्यू",
    "nav.searchPlaceholder":
        "गेम खोजें...",
    "nav.signIn":
        "साइन इन करें",
    "nav.language":
        "भाषा",
    "nav.languageChange":
        "भाषा बदलें",
    "theme.enableLight":
        "लाइट मोड चालू करें",
    "theme.enableDark":
        "डार्क मोड चालू करें",
    "footer.navigation":
        "नेविगेशन",
    "footer.legal":
        "कानूनी",
    "footer.about":
        "परिचय",
    "footer.terms":
        "सेवा की शर्तें",
    "footer.privacy":
        "गोपनीयता नीति",
    "footer.aboutGame9K":
        "Game9K के बारे में",
    "footer.roadmap":
        "रोडमैप",
    "footer.rights":
        "सर्वाधिकार सुरक्षित।",
    "footer.poweredBy":
        "गेम डेटा यहाँ से प्राप्त",
    "home.title":
        "Game9K",
    "home.trending":
        "अभी ट्रेंडिंग",
    "home.bestOf2024":
        "2026 के सर्वश्रेष्ठ",
    "home.recentlyReleased":
        "हाल ही में रिलीज़",
    "home.comingSoon":
        "जल्द आ रहा है",
    "home.unavailableTitle":
        "गेम कैटलॉग अस्थायी रूप से अनुपलब्ध है",
    "home.unavailableText":
        "हम गेम डेटा प्रदाता से संपर्क नहीं कर सके। साइट का बाकी हिस्सा सामान्य रूप से काम कर रहा है — कृपया कुछ मिनट बाद पुनः प्रयास करें।",
    "games.none":
        "कोई गेम नहीं मिला",
    "intro.subtitle":
        "**\"खेलने लायक\" गेम की एक to-do सूची**, जो आपके पास पहले से हैं या जिन्हें आप खेलने की सोच रखते हैं, पर शुरू करने या पूरा करने का समय नहीं मिला। यह आपकी **निजी लाइब्रेरी संभालने** और तय करने में मदद करती है कि कौन-सा गेम पहले खेलें और कौन-सा बाद में, ताकि न अधिक बोझ लगे और न कोई गेम छूटे। आमतौर पर **खेलने से पहले या खेलते समय** उपयोगी (प्रगति ट्रैक करें: शुरू नहीं किया, खेल रहे हैं, पूरा हुआ, रुका हुआ)।",
    "intro.joinGamers":
        "गेमर समुदाय से जुड़ें",
    "intro.openBacklog":
        "मेरी to-do सूची खोलें",
    "intro.f1Title":
        "\"खेलने लायक\" गेम की to-do सूची",
    "intro.f1Text":
        "अपने बढ़ते गेम संग्रह को आसानी से व्यवस्थित करें",
    "intro.f2Title":
        "प्रगति ट्रैक करें",
    "intro.f2Text":
        "अपनी गेमिंग यात्रा और पूर्णता स्थिति पर नज़र रखें",
    "intro.f3Title":
        "गेम खोजें",
    "intro.f3Text":
        "हमारे विस्तृत डेटाबेस से अपना अगला पसंदीदा गेम खोजें",
    "intro.f4Title":
        "XP और परिवार",
    "intro.f4Text":
        "XP कमाएँ, लेवल बढ़ें और दोस्तों के साथ परिवार में खेलें",
    "intro.f5Title":
        "खिलाड़ियों से जुड़ें",
    "intro.f5Text":
        "अपने गेमिंग अनुभव समुदाय के साथ साझा करें",
    "intro.f6Title":
        "गेम समीक्षाएँ",
    "intro.f6Text":
        "अन्य गेमर्स को निर्णय लेने में मदद करने के लिए समीक्षाएँ पढ़ें और लिखें",
    "intro.gamesInDatabase":
        "आर्केड गेम",
    "intro.priceMonitoring":
        "कभी भी कहीं भी खेलें",
    "intro.free":
        "मुफ़्त",
    "intro.forever":
        "हमेशा के लिए",
    "signIn.title":
        "Game9K में आपका स्वागत है",
    "signIn.join":
        "हमारे गेमिंग समुदाय से जुड़ें",
    "signIn.google":
        "Google से साइन इन करें",
    "signIn.discord":
        "Discord से साइन इन करें",
    "signIn.backHome":
        "होम पर वापस जाएँ",
    "signIn.discordUnavailable":
        "Game9K पर Discord अभी कॉन्फ़िगर नहीं है। कृपया Google से साइन इन करें।",
    "signIn.failed":
        "साइन इन विफल रहा। कृपया फिर से प्रयास करें।",
    "signIn.moreSoon":
        "और साइन-इन तरीके जल्द आ रहे हैं!",
    "signIn.featureProgress":
        "अपनी गेमिंग प्रगति ट्रैक करें",
    "signIn.featureDiscover":
        "नए गेम खोजें",
    "signIn.featureShare":
        "अपनी गेमिंग यात्रा साझा करें",
    "status.played":
        "पूरा हुआ",
    "status.playing":
        "खेल रहे हैं",
    "status.dropped":
        "रुका हुआ",
    "status.planToPlay":
        "शुरू नहीं किया",
    "status.set":
        "इस रूप में सेट करें",
    "status.remove":
        "स्थिति हटाने के लिए क्लिक करें",
    "search.title":
        "गेम खोजें",
    "search.placeholder":
        "गेम, शैली या थीम खोजें...",
    "search.button":
        "खोजें",
    "search.resultsFor":
        "“{term}” के लिए {count} परिणाम",
    "search.searchingFor":
        "“{term}” के लिए अभी भी परिणाम खोजे जा रहे हैं",
    "search.filtersActive":
        "{count} फ़िल्टर सक्रिय",
    "search.filters":
        "फ़िल्टर",
    "search.openFilters":
        "फ़िल्टर खोलें",
    "search.applyFilters":
        "फ़िल्टर लागू करें",
    "search.noResultsLine":
        "खोज पूरी हुई — “{term}” से कोई गेम मेल नहीं खाता",
    "search.noGamesTitle":
        "अभी कोई परिणाम नहीं",
    "search.noGamesText":
        "“{term}” से कोई गेम मेल नहीं खाता। दूसरा शब्द आज़माएँ या फ़िल्टर हटाएँ।",
    "search.clear":
        "खोज साफ़ करें",
    "search.startTitle":
        "खोज शुरू करें",
    "search.startText":
        "शानदार गेम खोजने के लिए गेम का नाम, शैली या थीम दर्ज करें।",
    "filters.genres":
        "शैलियाँ",
    "filters.themes":
        "थीम",
    "filters.platforms":
        "प्लेटफ़ॉर्म",
    "filters.perspectives":
        "दृष्टिकोण",
    "filters.gameModes":
        "गेम मोड",
    "profile.memberSince":
        "{date} से सदस्य",
    "profile.allStatuses":
        "सभी",
    "profile.games":
        "गेम",
    "profile.reviews":
        "समीक्षाएँ",
    "profile.searchPlaceholder":
        "गेम खोजें...",
    "profile.noGamesYetTitle":
        "अभी कोई गेम नहीं",
    "profile.noGamesYetText":
        "इस उपयोगकर्ता ने अभी तक अपने संग्रह में कोई गेम नहीं जोड़ा है।",
    "profile.noGamesFoundTitle":
        "कोई गेम नहीं मिला",
    "profile.noGamesFoundSearch":
        "{category} में “{term}” के लिए कोई गेम नहीं मिला।",
    "profile.noGamesInCategory":
        "{category} में अभी कोई गेम नहीं है।",
    "profile.loadingGames":
        "गेम लोड हो रहे हैं...",
    "profile.previous":
        "पिछला",
    "profile.next":
        "अगला",
    "profile.pageOf":
        "पृष्ठ {page} / {total}",
    "profile.suspended":
        "खाता निलंबित",
    "profile.suspendedText":
        "यह उपयोगकर्ता प्रतिबंधित है और साइट नहीं खोल सकता।",
    "profile.unknown":
        "अज्ञात",
    "settings.title":
        "प्रोफ़ाइल सेटिंग्स",
    "settings.displayName":
        "प्रदर्शित नाम",
    "settings.displayNamePlaceholder":
        "अपना प्रदर्शित नाम दर्ज करें",
    "settings.displayNameHelp":
        "अन्य उपयोगकर्ताओं को आपका नाम इस तरह दिखेगा",
    "settings.username":
        "उपयोगकर्ता नाम",
    "settings.usernamePlaceholder":
        "अपना उपयोगकर्ता नाम दर्ज करें",
    "settings.usernameAvailable":
        "उपयोगकर्ता नाम उपलब्ध है",
    "settings.usernameTaken":
        "उपयोगकर्ता नाम पहले से लिया गया है",
    "settings.usernameHelp":
        "3-255 अक्षर होने चाहिए। केवल अक्षर, अंक, अंडरस्कोर (_) और हाइफ़न (-) की अनुमति है। कोई स्पेस नहीं।",
    "settings.bio":
        "परिचय",
    "settings.bioPlaceholder":
        "अपने बारे में कुछ बताएँ...",
    "settings.bioCounter":
        "{count}/500 अक्षर",
    "settings.publicProfile":
        "मेरी प्रोफ़ाइल सार्वजनिक करें",
    "settings.publicProfileHelp":
        "चालू होने पर अन्य उपयोगकर्ता आपकी प्रोफ़ाइल और गेम संग्रह देख सकते हैं",
    "settings.publicReviews":
        "मेरी सभी समीक्षाएँ सार्वजनिक करें",
    "settings.publicReviewsHelp":
        "चालू होने पर दूसरे लोग गेम पेजों पर लिखी आपकी समीक्षाएँ पढ़ सकते हैं। बंद होने पर केवल आप और एडमिन उन्हें देख सकते हैं — ऊपर की प्रोफ़ाइल सेटिंग से स्वतंत्र।",
    "settings.save":
        "परिवर्तन सहेजें",
    "settings.saving":
        "सहेजा जा रहा है...",
    "settings.loading":
        "लोड हो रहा है...",
    "settings.updated":
        "प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!",
    "settings.updateFailed":
        "प्रोफ़ाइल अपडेट नहीं हो सकी",
    "settings.updateError":
        "आपकी प्रोफ़ाइल अपडेट करते समय त्रुटि हुई",
    "settings.invalidUsername":
        "उपयोगकर्ता नाम का प्रारूप अमान्य है",
    "settings.invalidResponse":
        "सर्वर त्रुटि: अमान्य प्रतिक्रिया प्रारूप",
    "error.title":
        "कुछ गड़बड़ हो गई!",
    "error.text":
        "हमें एक अप्रत्याशित त्रुटि मिली: {name}",
    "error.retry":
        "पुनः प्रयास करें",
    "error.or":
        "या",
    "error.home":
        "होम पर वापस जाएँ",
    "notFound.title":
        "404 - पृष्ठ नहीं मिला",
    "notFound.text":
        "क्षमा करें, आप जो पृष्ठ खोज रहे हैं वह हमें नहीं मिला।",
    "roadmap.title":
        "Game9K रोडमैप",
    "roadmap.subtitle":
        "कालक्रम के अनुसार अपडेट के ज़रिये Game9K के विकास को देखें। पहले रिलीज़ से लेकर आने वाली सुविधाओं तक।",
    "roadmap.statusCompleted":
        "पूर्ण",
    "roadmap.statusInProgress":
        "प्रगति पर",
    "roadmap.statusPlanned":
        "योजनाबद्ध",
    "roadmap.categoryMajor":
        "प्रमुख",
    "roadmap.categoryMinor":
        "गौण",
    "roadmap.categoryPatch":
        "पैच",
    "roadmap.newFeatures":
        "नई सुविधाएँ",
    "roadmap.improvements":
        "सुधार",
    "roadmap.fixes":
        "ठीक किए गए",
    "roadmap.contribute":
        "Game9K के विकास में योगदान देना चाहते हैं?",
    "roadmap.item.3.0.0.title":
        "भविष्य की सुविधाएँ",
    "roadmap.item.3.0.0.description":
        "अगले बड़े संस्करण के लिए नियोजित सुविधाएँ।",
    "roadmap.item.3.0.0.features.1":
        "सोशल सुविधाएँ और मित्र सिस्टम",
    "roadmap.item.3.0.0.features.2":
        "\"खेलने लायक\" गेम to-do सूची निर्यात करना",
    "roadmap.item.3.0.0.features.3":
        "मनपसंद उपलब्धियों वाला सिस्टम",
    "roadmap.item.3.0.0.features.4":
        "और भी गेमिंग प्लेटफ़ॉर्म जोड़ना",
    "roadmap.item.3.0.0.features.5":
        "उन्नत गेम विश्लेषण और आँकड़े",
    "roadmap.item.3.0.0.features.6":
        "अपने टैग बनाने वाला सिस्टम",
    "roadmap.item.3.0.0.features.7":
        "पसंद के आधार पर गेम सुझाव",
    "roadmap.item.3.0.0.features.8":
        "XP/HP और दैनिक स्ट्रीक प्रणाली (गेमिफ़िकेशन)",
    "roadmap.item.3.0.0.features.9":
        "परिवार कोना: खिलाड़ी की प्रगति के साथ अभिभावक दृश्य",
    "roadmap.item.3.0.0.improvements.1":
        "अधिक निजीकृत यूज़र डैशबोर्ड",
    "roadmap.item.3.0.0.improvements.2":
        "मोबाइल पर बेहतर अनुभव",
    "roadmap.item.3.0.0.improvements.3":
        "उन्नत फ़िल्टर और खोज",
    "roadmap.item.2.0.0.title":
        "प्लेटफ़ॉर्म का पूर्ण नवीनीकरण",
    "roadmap.item.2.0.0.description":
        "पूरी तरह नया डिज़ाइन और विस्तारित सुविधाएँ, साथ में यूज़र प्रबंधन और समीक्षा सिस्टम।",
    "roadmap.item.2.0.0.features.1":
        "आधुनिक इंटरफ़ेस के साथ पूरा नया डिज़ाइन",
    "roadmap.item.2.0.0.features.2":
        "लिखित समीक्षा और 1-5 स्टार रेटिंग वाला उन्नत सिस्टम",
    "roadmap.item.2.0.0.features.3":
        "पूरा प्रशासन डैशबोर्ड",
    "roadmap.item.2.0.0.features.4":
        "समीक्षाओं और प्रोफ़ाइल की रिपोर्ट करने की सुविधा",
    "roadmap.item.2.0.0.features.5":
        "लॉगिन के नए तरीके: Discord और Steam",
    "roadmap.item.2.0.0.features.6":
        "जीवनी और प्राइवेसी सेटिंग वाली प्रोफ़ाइल",
    "roadmap.item.2.0.0.features.7":
        "प्रोफ़ाइल सार्वजनिक या निजी रखने का विकल्प",
    "roadmap.item.2.0.0.features.8":
        "प्रोफ़ाइल में समीक्षाओं का इतिहास",
    "roadmap.item.2.0.0.features.9":
        "रिपोर्ट संभालने के लिए एडमिन टिकट सिस्टम",
    "roadmap.item.2.0.0.features.10":
        "यूज़र को बैन या निलंबित करने की सुविधा",
    "roadmap.item.2.0.0.features.11":
        "अद्यतन सेवा शर्तें और गोपनीयता नीति",
    "roadmap.item.2.0.0.features.12":
        "विकास को दिखाने वाला नया रोडमैप पेज",
    "roadmap.item.2.0.0.improvements.1":
        "to-do सूची प्रणाली सरल, केवल 4 स्थितियाँ",
    "roadmap.item.2.0.0.improvements.2":
        "गेम की स्थिति चुनने की प्रक्रिया आसान",
    "roadmap.item.2.0.0.improvements.3":
        "गेम पेज खोले बिना कार्ड से ही स्थिति बदलना",
    "roadmap.item.2.0.0.improvements.4":
        "अधिक संपादन विकल्पों वाली नई प्रोफ़ाइल",
    "roadmap.item.2.0.0.improvements.5":
        "नए यूज़र के लिए बेहतर होम पेज",
    "roadmap.item.2.0.0.improvements.6":
        "बेहतर नेविगेशन और अनुभव",
    "roadmap.item.2.0.0.improvements.7":
        "मोबाइल पर बेहतर अनुकूलन",
    "roadmap.item.2.0.0.improvements.8":
        "प्रदर्शन और लोड समय में सुधार",
    "roadmap.item.2.0.0.fixes.1":
        "इंटरफ़ेस की कई असंगतियाँ ठीक कीं",
    "roadmap.item.2.0.0.fixes.2":
        "लॉगिन की विशेष स्थितियाँ ठीक कीं",
    "roadmap.item.2.0.0.fixes.3":
        "त्रुटि प्रबंधन और संदेश बेहतर किए",
    "roadmap.item.2.0.0.fixes.4":
        "डेटाबेस का अनुकूलन",
    "roadmap.item.1.0.0.title":
        "रीयल-टाइम कीमत तुलना की रिलीज़",
    "roadmap.item.1.0.0.description":
        "आधिकारिक रिलीज़, जिसमें रीयल-टाइम कीमत तुलना और अनुभव में बड़े सुधार हैं।",
    "roadmap.item.1.0.0.features.1":
        "रीयल-टाइम कीमत तुलना सिस्टम",
    "roadmap.item.1.0.0.features.2":
        "सफलता और त्रुटि की सूचनाएँ",
    "roadmap.item.1.0.0.features.3":
        "डिफ़ॉल्ट यूज़र तस्वीर",
    "roadmap.item.1.0.0.features.4":
        "सर्वर से यूज़र डेटा लाना",
    "roadmap.item.1.0.0.improvements.1":
        "गेम स्थिति अपडेट विंडो बेहतर",
    "roadmap.item.1.0.0.improvements.2":
        "प्रोफ़ाइल पेज और यूज़र मेनू में सुधार",
    "roadmap.item.1.0.0.improvements.3":
        "सर्वर से डेटा लाकर प्रदर्शन सुधारा",
    "roadmap.item.1.0.0.fixes.1":
        "अनावश्यक फ़ाइलों की सफ़ाई",
    "roadmap.item.1.0.0.fixes.2":
        "इंटरफ़ेस और मोबाइल दृश्य की मरम्मत",
    "roadmap.item.beta-6.title":
        "कानूनी जानकारी और नीतियाँ",
    "roadmap.item.beta-6.description":
        "कानूनी पेज और गोपनीयता नीतियाँ जोड़ी गईं।",
    "roadmap.item.beta-6.features.1":
        "सेवा शर्तें",
    "roadmap.item.beta-6.features.2":
        "गोपनीयता नीति",
    "roadmap.item.beta-6.features.3":
        "फ़ुटर में डेवलपर की जानकारी",
    "roadmap.item.beta-6.improvements.1":
        "कानूनी पेजों का बेहतर ढाँचा",
    "roadmap.item.beta-6.improvements.2":
        "फ़ुटर की पूरी जानकारी",
    "roadmap.item.beta-5.title":
        "गेम प्रबंधन सिस्टम",
    "roadmap.item.beta-5.description":
        "गेम की स्थिति प्रबंधन का पूरा सिस्टम बनाया गया।",
    "roadmap.item.beta-5.features.1":
        "यूज़र के अनुसार गेम की स्थिति देने वाला API",
    "roadmap.item.beta-5.features.2":
        "गेम सूचियों के लिए IGDB डेटा",
    "roadmap.item.beta-5.features.3":
        "दोबारा इस्तेमाल होने वाला गेम कार्ड",
    "roadmap.item.beta-5.features.4":
        "गेम सूचियों में पेजिंग",
    "roadmap.item.beta-5.improvements.1":
        "अनुरोध सीमा का अनुकूलन (60 प्रति मिनट)",
    "roadmap.item.beta-5.improvements.2":
        "कंपोनेंट का बेहतर संगठन",
    "roadmap.item.beta-5.fixes.1":
        "डिप्लॉय और इमेज कॉन्फ़िगरेशन की मरम्मत",
    "roadmap.item.beta-5.fixes.2":
        "डेटाबेस क्वेरी का अनुकूलन",
    "roadmap.item.beta-4.title":
        "यूज़र प्रोफ़ाइल सिस्टम",
    "roadmap.item.beta-4.description":
        "यूज़र प्रोफ़ाइल सिस्टम पूरा बनाया गया।",
    "roadmap.item.beta-4.features.1":
        "यूज़र प्रोफ़ाइल पेज",
    "roadmap.item.beta-4.features.2":
        "अद्वितीय यूज़रनेम सिस्टम",
    "roadmap.item.beta-4.features.3":
        "व्यक्तिगत होम पेज",
    "roadmap.item.beta-4.features.4":
        "यूज़र सेटिंग्स पेज",
    "roadmap.item.beta-4.improvements.1":
        "लॉगिन इंटरफ़ेस बेहतर",
    "roadmap.item.beta-4.improvements.2":
        "बेहतर नेविगेशन अनुभव",
    "roadmap.item.beta-4.fixes.1":
        "सेटिंग्स पेज के बिल्ड की मरम्मत",
    "roadmap.item.beta-4.fixes.2":
        "हर रूट पर लॉगिन की जाँच",
    "roadmap.item.beta-3.title":
        "Prisma पर स्थानांतरण",
    "roadmap.item.beta-3.description":
        "डेटाबेस को पूरी तरह Prisma ORM पर ले जाया गया।",
    "roadmap.item.beta-3.features.1":
        "Prisma ORM का पूरा एकीकरण",
    "roadmap.item.beta-3.features.2":
        "अनुकूलित डेटाबेस स्कीमा",
    "roadmap.item.beta-3.features.3":
        "Prisma के साथ NextAuth.js अडैप्टर",
    "roadmap.item.beta-3.improvements.1":
        "डेटाबेस कनेक्शन का बेहतर प्रबंधन",
    "roadmap.item.beta-3.improvements.2":
        "प्रदर्शन के लिए क्वेरी अनुकूलित",
    "roadmap.item.beta-3.fixes.1":
        "Prisma डिप्लॉय की मरम्मत",
    "roadmap.item.beta-3.fixes.2":
        "API में लॉगिन की जाँच",
    "roadmap.item.beta-2.title":
        "प्रदर्शन और इंटरफ़ेस सुधार",
    "roadmap.item.beta-2.description":
        "प्रदर्शन का अनुकूलन और इंटरफ़ेस में सुधार।",
    "roadmap.item.beta-2.improvements.1":
        "बेहतर प्रदर्शन के लिए img की जगह Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "खाली परिणाम वाला कंपोनेंट बेहतर",
    "roadmap.item.beta-2.improvements.3":
        "डेटाबेस कनेक्शन का अनुकूलन",
    "roadmap.item.beta-2.fixes.1":
        "डिप्लॉय और IGDB प्रॉक्सी की मरम्मत",
    "roadmap.item.beta-2.fixes.2":
        "विंडो में स्थिति का ऑटो-फ़िल",
    "roadmap.item.beta-1.title":
        "पहला बीटा संस्करण",
    "roadmap.item.beta-1.description":
        "Game9K का पहला बीटा संस्करण, साथ में बुनियादी लॉगिन और नेविगेशन।",
    "roadmap.item.beta-1.features.1":
        "बुनियादी Google OAuth लॉगिन",
    "roadmap.item.beta-1.features.2":
        "रेस्पॉन्सिव नेविगेशन बार",
    "roadmap.item.beta-1.features.3":
        "IGDB API से जुड़ी गेम खोज",
    "roadmap.item.beta-1.features.4":
        "गेम विवरण पेज",
    "roadmap.item.beta-1.features.5":
        "गेम स्थिति अपडेट सिस्टम",
    "about.title":
        "Game9K के बारे में",
    "about.subtitle":
        "सबके लिए तुरंत खेलने वाला गेम पोर्टल: खोलें और खेलें, अपनी प्रगति देखें, दोस्तों को बुलाएँ।",
    "about.missionTitle":
        "हमारा मिशन",
    "about.missionP1":
        "Game9K सबसे अच्छे वेब गेम चुनता है ताकि आप फ़ोन या कंप्यूटर पर तुरंत खेल सकें, बिना इंस्टॉल और बिना अकाउंट।",
    "about.missionP2":
        "हर राउंड मायने रखता है: आपके रिकॉर्ड, स्ट्रीक और कौशल हर गेम में बढ़ते हैं, और दोस्तों को बुलाने के लिए एक लिंक काफ़ी है।",
    "about.communityTitle":
        "समुदाय-संचालित",
    "about.communityP1":
        "लेकिन Game9K सिर्फ़ निजी ट्रैकर नहीं है; यह खिलाड़ियों द्वारा खिलाड़ियों के लिए बनाया गया समुदाय-संचालित मंच है।",
    "about.communityP2":
        "चाहे आप नए गेम खोजना चाहें, अपना मौजूदा संग्रह वर्गीकृत करना चाहें, या दोस्तों के साथ अपनी गेम सूची साझा करना चाहें, Game9K आपके लिए है। हमारा लक्ष्य गेमर्स को जोड़ना है, ऐसी जगह बनाना जहाँ आप अपने अनुभव साझा करें और नए अनुभव खोजें।",
    "about.offerTitle":
        "हम क्या देते हैं",
    "about.offer1Title":
        "गेम प्रबंधन",
    "about.offer1Text":
        "कस्टम स्थिति ट्रैकिंग, प्रगति निगरानी और व्यक्तिगत श्रेणियों के साथ अपना गेम संग्रह व्यवस्थित करें।",
    "about.offer2Title":
        "खोज",
    "about.offer2Text":
        "उन्नत खोज फ़िल्टर, ट्रेंडिंग गेम और व्यक्तिगत सुझावों के साथ हज़ारों गेम खोजें।",
    "about.offer3Title":
        "समुदाय",
    "about.offer3Text":
        "साथी गेमर्स से जुड़ें, अपनी गेमिंग यात्रा साझा करें और समुदाय सुविधाओं से नए गेम खोजें।",
    "about.offer4Title":
        "क्रॉस-प्लेटफ़ॉर्म",
    "about.offer4Text":
        "हमारे रिस्पॉन्सिव डिज़ाइन के साथ कहीं से भी अपनी गेम लाइब्रेरी खोलें, जो हर डिवाइस पर काम करता है।",
    "about.futureTitle":
        "आगे की ओर",
    "about.futureP1":
        "आगे Game9K वियतनामी गेम स्टूडियो के लिए खुलेगा: गेम भेजें, असली आँकड़े देखें और कमाई का बड़ा हिस्सा पाएँ।",
    "about.futureP2":
        "पूरा प्लान रोडमैप पेज पर है। मज़े से खेलें!",
    "about.contactTitle":
        "संपर्क करें",
    "about.contactText":
        "सुझाव, प्रतिक्रिया है, या बस हैलो कहना है? हमें आपसे सुनना अच्छा लगेगा!",
    "about.contactButton":
        "हमसे संपर्क करें",
    "nav.profile":
        "प्रोफ़ाइल",
    "nav.settings":
        "सेटिंग्स",
    "nav.adminPanel":
        "एडमिन पैनल",
    "nav.logout":
        "लॉग आउट",
    "settings.steamAccount":
        "Steam खाता",
    "settings.steamLinked":
        "Steam सफलतापूर्वक जुड़ा।",
    "settings.steamNotLinkedText":
        "Steam से साइन इन करने और Steam आधारित सुविधाएँ पाने के लिए अपना Steam खाता जोड़ें।",
    "settings.steamLink":
        "Steam जोड़ें",
    "settings.steamUnlink":
        "Steam हटाएँ",
    "settings.steamUnlinked":
        "Steam सफलतापूर्वक हटाया गया।",
    "settings.steamLinkFailed":
        "Steam खाता जोड़ना विफल रहा।",
    "settings.steamLinkError":
        "Steam जोड़ते समय अप्रत्याशित त्रुटि।",
    "settings.steamUnlinkFailed":
        "Steam हटाना विफल रहा।",
    "settings.steamUnlinkError":
        "Steam हटाते समय अप्रत्याशित त्रुटि।",
    "settings.steamAlreadyLinked":
        "यह Steam खाता पहले से किसी दूसरे खाते से जुड़ा है।",
    "gameinfo.ratings":
        "रेटिंग",
    "gameinfo.igdbCommunity":
        "IGDB समुदाय",
    "gameinfo.igdbCritics":
        "IGDB समीक्षक",
    "gameinfo.igdbRating":
        "IGDB रेटिंग",
    "gameinfo.userReviews":
        "उपयोगकर्ता समीक्षाएँ",
    "gameinfo.gameDetails":
        "गेम विवरण",
    "gameinfo.genres":
        "शैलियाँ",
    "gameinfo.themes":
        "थीम",
    "gameinfo.perspective":
        "दृष्टिकोण",
    "gameinfo.gameModes":
        "गेम मोड",
    "gameinfo.releaseDate":
        "रिलीज़ तिथि",
    "gameinfo.platforms":
        "प्लेटफ़ॉर्म",
    "gameinfo.languageSupport":
        "भाषा समर्थन",
    "gameinfo.filterLanguages":
        "भाषाएँ फ़िल्टर करें...",
    "gameinfo.noLanguages":
        "कोई भाषा नहीं मिली।",
    "gameinfo.involvedCompanies":
        "शामिल कंपनियाँ",
    "gameinfo.developer":
        "डेवलपर",
    "gameinfo.porting":
        "पोर्टिंग",
    "gameinfo.publisher":
        "प्रकाशक",
    "gameinfo.supporting":
        "सहायक",
    "gameinfo.shareThisGame":
        "यह गेम साझा करें",
    "gamepage.summary":
        "सारांश",
    "gamepage.story":
        "कहानी",
    "gamepage.bestDeals":
        "सबसे अच्छे ऑफ़र",
    "gamepage.viewAllDeals":
        "सभी {count} ऑफ़र देखें",
    "gamepage.expandedGames":
        "विस्तारित गेम",
    "gamepage.expansions":
        "विस्तार",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "बंडल",
    "gamepage.remakes":
        "रीमेक",
    "gamepage.remasters":
        "रीमास्टर",
    "gamepage.parentGame":
        "मूल गेम",
    "gamepage.standaloneExpansions":
        "स्वतंत्र विस्तार",
    "gamepage.forks":
        "शाखाएँ",
    "gamepage.similarGames":
        "मिलते-जुलते गेम",
    "reviews.title":
        "समीक्षाएँ",
    "reviews.count":
        "इस गेम की {count} समीक्षाएँ",
    "reviews.write":
        "समीक्षा लिखें",
    "reviews.loginToWrite":
        "समीक्षा लिखने के लिए साइन इन करें",
    "reviews.emptyTitle":
        "पहली समीक्षा आप लिखें!",
    "reviews.emptyText":
        "अपनी राय साझा करें और दूसरे खिलाड़ियों को यह गेम खोजने में मदद करें।",
    "reviews.loadingTitle":
        "समीक्षाएँ लोड हो रही हैं",
    "reviews.loadingText":
        "नवीनतम समीक्षाएँ लाई जा रही हैं...",
    "reviews.errorTitle":
        "समीक्षाएँ लोड नहीं हो सकीं",
    "reviews.tryAgain":
        "पुनः प्रयास करें",
    "reviews.noneTitle":
        "अभी कोई समीक्षा नहीं",
    "reviews.noneText":
        "{username} ने अभी तक कोई समीक्षा नहीं लिखी है।",
    "reviews.updating":
        "अपडेट हो रहा है...",
    "reviews.sortDate":
        "तिथि",
    "reviews.sortRating":
        "रेटिंग",
    "reviews.pageOf":
        "पृष्ठ {page} / {total}",
    "reviews.previous":
        "पिछला",
    "reviews.next":
        "अगला",
    "reviews.edited":
        "संपादित",
    "reviews.noText":
        "कोई समीक्षा पाठ नहीं दिया गया",
    "review.edit":
        "संपादित करें",
    "review.delete":
        "हटाएँ",
    "review.deleteAsAdmin":
        "एडमिन के रूप में हटाएँ",
    "review.report":
        "रिपोर्ट करें",
    "review.ban":
        "प्रतिबंध",
    "review.deleteTitle":
        "समीक्षा हटाएँ",
    "review.cannotUndo":
        "यह क्रिया पूर्ववत नहीं की जा सकती",
    "review.deleteConfirm":
        "क्या आप वाकई यह समीक्षा हटाना चाहते हैं? यह क्रिया स्थायी है और पूर्ववत नहीं हो सकती।",
    "review.deleteConfirmAdmin":
        "क्या आप वाकई एडमिन के रूप में यह समीक्षा हटाना चाहते हैं? यह क्रिया स्थायी है और पूर्ववत नहीं हो सकती।",
    "review.showLess":
        "कम दिखाएँ",
    "review.showMore":
        "और दिखाएँ",
    "review.reportTitle":
        "समीक्षा रिपोर्ट करें",
    "review.reportSubtitle":
        "बताएँ कि यह समीक्षा अनुचित या अपमानजनक क्यों है।",
    "review.reportReason":
        "कारण",
    "review.reportPlaceholder":
        "समस्या का वर्णन करें (जैसे उत्पीड़न, घृणास्पद भाषण, स्पैम आदि)",
    "review.reportSubmitted":
        "रिपोर्ट भेज दी गई। समुदाय को सुरक्षित रखने में मदद के लिए धन्यवाद।",
    "review.reportSubmit":
        "रिपोर्ट भेजें",
    "review.reporting":
        "भेजा जा रहा है...",
    "review.banTitle":
        "उपयोगकर्ता पर प्रतिबंध",
    "review.banPermanent":
        "यह क्रिया स्थायी है",
    "review.banConfirm":
        "क्या आप वाकई उपयोगकर्ता {name} पर प्रतिबंध लगाना चाहते हैं? इससे उपयोगकर्ता साइट की किसी भी सुविधा का उपयोग नहीं कर पाएगा।",
    "review.banReasonLabel":
        "प्रतिबंध का कारण:",
    "review.banReasonPlaceholder":
        "प्रतिबंध का कारण लिखें...",
    "review.banning":
        "प्रतिबंध लगाया जा रहा है...",
    "review.banAction":
        "उपयोगकर्ता पर प्रतिबंध",
    "review.banFailed":
        "उपयोगकर्ता पर प्रतिबंध नहीं लगाया जा सका",
    "review.counter":
        "{count}/500 अक्षर",
    "reviewform.editTitle":
        "समीक्षा संपादित करें",
    "reviewform.writeTitle":
        "समीक्षा लिखें",
    "reviewform.editSubtitle":
        "इस गेम के बारे में अपनी राय अपडेट करें",
    "reviewform.writeSubtitle":
        "इस गेम के बारे में अपनी राय साझा करें",
    "reviewform.ratingLabel":
        "रेटिंग *",
    "reviewform.opinionLabel":
        "राय (वैकल्पिक)",
    "reviewform.opinionPlaceholder":
        "इस गेम के बारे में अपनी राय साझा करें... (अधिकतम 2000 अक्षर)",
    "reviewform.opinionHelp":
        "बताएँ कि आपको क्या पसंद आया या नहीं: गेमप्ले, ग्राफ़िक्स, कहानी आदि।",
    "reviewform.publish":
        "समीक्षा प्रकाशित करें",
    "reviewform.update":
        "समीक्षा अपडेट करें",
    "reviewform.saving":
        "सहेजा जा रहा है...",
    "reviewform.selectRating":
        "कृपया रेटिंग चुनें।",
    "share.text":
        "Game9K पर {title} देखें!",
    "share.twitter":
        "Twitter पर साझा करें",
    "share.facebook":
        "Facebook पर साझा करें",
    "share.reddit":
        "Reddit पर साझा करें",
    "share.whatsapp":
        "WhatsApp पर साझा करें",
    "share.copy":
        "लिंक कॉपी करें",
    "share.copied":
        "लिंक कॉपी हो गया",
    "errors.gameNotFoundTitle":
        "ओह! गेम नहीं मिला",
    "errors.gameNotFoundText":
        "क्षमा करें, आप जो गेम खोज रहे हैं वह हमें नहीं मिला।",
    "errors.userNotFoundTitle":
        "ओह! उपयोगकर्ता नहीं मिला",
    "errors.userNotFoundText":
        "क्षमा करें, आप जो उपयोगकर्ता खोज रहे हैं वह हमें नहीं मिला।",
    "errors.privateProfileTitle":
        "निजी प्रोफ़ाइल",
    "errors.privateProfileText":
        "यह प्रोफ़ाइल निजी है और इसे देखा नहीं जा सकता।",
    "banned.title":
        "खाता निलंबित",
    "banned.text":
        "उपयोग की शर्तों का उल्लंघन करने के कारण आपका खाता निलंबित कर दिया गया है। आप साइट की किसी भी सुविधा का उपयोग नहीं कर सकते।",
    "banned.contact":
        "यदि आपको लगता है कि यह गलती से हुआ है, तो सहायता टीम से संपर्क करें।",
    "banned.signOut":
        "लॉग आउट",
    "adminView.title":
        "एडमिन दृश्य: यह एक निजी प्रोफ़ाइल है",
    "adminView.text":
        "एडमिनिस्ट्रेटर के रूप में आप गोपनीयता सेटिंग्स की परवाह किए बिना सभी प्रोफ़ाइल देख सकते हैं।",
    "legal.navTerms":
        "सेवा की शर्तें",
    "legal.navPrivacy":
        "गोपनीयता नीति",
    "cancel":
        "रद्द करें",
    "review.close":
        "बंद करें",
    "reviews.errorCreating":
        "समीक्षा बनाने में त्रुटि",
    "reviews.errorUpdating":
        "समीक्षा अपडेट करने में त्रुटि",
    "reviews.errorDeleting":
        "समीक्षा हटाने में त्रुटि",
    "reviews.pageLabel":
        "पृष्ठ",
    "reviews.pageOfTail":
        "/ {total}",
    "modal.trackProgress":
        "अपनी प्रगति ट्रैक करें",
    "modal.trackSubtitle":
        "इस गेम के साथ अपना इतिहास दर्ज करें!",
    "modal.status":
        "स्थिति",
    "modal.update":
        "स्थिति अपडेट करें",
    "modal.updating":
        "अपडेट हो रहा है...",
    "modal.updateSuccess":
        "गेम स्थिति सफलतापूर्वक अपडेट हुई",
    "modal.updateFailed":
        "गेम स्थिति अपडेट नहीं हो सकी। कृपया पुनः प्रयास करें।",
    "adm.pageTitle":
        "एडमिन डैशबोर्ड",
    "adm.pageSubtitle":
        "उपयोगकर्ता, समीक्षाएँ और सिस्टम सेटिंग्स प्रबंधित करें",
    "adm.tabUsers":
        "उपयोगकर्ता प्रबंधन",
    "adm.tabReviews":
        "समीक्षा प्रबंधन",
    "adm.tabReports":
        "रिपोर्ट",
    "adm.tabStats":
        "सिस्टम आँकड़े",
    "adm.tabSecurity":
        "सुरक्षा सेटिंग्स",
    "adm.tabAudit":
        "ऑडिट लॉग",
    "adm.loading":
        "लोड हो रहा है...",
    "adm.searchUsers":
        "उपयोगकर्ता खोजें...",
    "adm.allRoles":
        "सभी भूमिकाएँ",
    "adm.roleUsers":
        "उपयोगकर्ता",
    "adm.roleAdmins":
        "एडमिन",
    "adm.allStatus":
        "सभी स्थितियाँ",
    "adm.statusActive":
        "सक्रिय",
    "adm.statusBanned":
        "प्रतिबंधित",
    "adm.usersFound":
        "{count} उपयोगकर्ता मिले",
    "adm.adminBadge":
        "एडमिन",
    "adm.bannedBadge":
        "प्रतिबंधित",
    "adm.joined":
        "{when} को जुड़े",
    "adm.reviewsCount":
        "{count} समीक्षाएँ",
    "adm.gamesCount":
        "{count} गेम",
    "adm.banUser":
        "उपयोगकर्ता पर प्रतिबंध",
    "adm.unbanUser":
        "प्रतिबंध हटाएँ",
    "adm.banTitle":
        "उपयोगकर्ता पर प्रतिबंध",
    "adm.banWillBan":
        "इससे {name} पर स्थायी रूप से प्रतिबंध लग जाएगा",
    "adm.banReasonLabel":
        "प्रतिबंध का कारण:",
    "adm.banReasonPlaceholder":
        "इस उपयोगकर्ता पर प्रतिबंध लगाने का कारण दर्ज करें...",
    "adm.banning":
        "प्रतिबंध लगाया जा रहा है...",
    "adm.searchReviews":
        "समीक्षाएँ खोजें...",
    "adm.allRatings":
        "सभी रेटिंग",
    "adm.stars":
        "{count} स्टार",
    "adm.allReviews":
        "सभी समीक्षाएँ",
    "adm.edited":
        "संपादित",
    "adm.original":
        "मूल",
    "adm.reviewsFound":
        "{count} समीक्षाएँ मिलीं",
    "adm.reviewForGame":
        "गेम ID की समीक्षा:",
    "adm.deleteReview":
        "समीक्षा हटाएँ",
    "adm.reports":
        "रिपोर्ट",
    "adm.filterAll":
        "सभी",
    "adm.filterPending":
        "लंबित",
    "adm.filterResolved":
        "निपटाई गई",
    "adm.filterDismissed":
        "खारिज",
    "adm.colReporter":
        "रिपोर्ट करने वाला",
    "adm.colTarget":
        "लक्ष्य",
    "adm.colReportedUser":
        "रिपोर्ट किया गया उपयोगकर्ता",
    "adm.colReason":
        "कारण",
    "adm.colStatus":
        "स्थिति",
    "adm.colCreated":
        "बनाई गई",
    "adm.colNotes":
        "नोट्स",
    "adm.colActions":
        "क्रियाएँ",
    "adm.noReports":
        "कोई रिपोर्ट नहीं मिली",
    "adm.openTarget":
        "लक्ष्य खोलें ↗",
    "adm.viewNotes":
        "नोट्स देखें",
    "adm.resolve":
        "निपटाएँ",
    "adm.dismiss":
        "खारिज करें",
    "adm.total":
        "कुल: {count}",
    "adm.prev":
        "पिछला",
    "adm.next":
        "अगला",
    "adm.pageOf":
        "पृष्ठ {page} / {total}",
    "adm.resolveReport":
        "रिपोर्ट निपटाएँ",
    "adm.dismissReport":
        "रिपोर्ट खारिज करें",
    "adm.addNotes":
        "अपने निर्णय को दर्ज करने के लिए वैकल्पिक नोट्स जोड़ें।",
    "adm.resolutionNotes":
        "निपटान नोट्स",
    "adm.resolutionPlaceholder":
        "की गई कार्रवाई का वर्णन करें या संदर्भ दें (वैकल्पिक)",
    "adm.charsCounter":
        "{count}/1000 अक्षर",
    "adm.saving":
        "सहेजा जा रहा है...",
    "adm.notesTitle":
        "निपटान नोट्स",
    "adm.notesSubtitle":
        "निपटाते/खारिज करते समय मॉडरेटर द्वारा दिए गए।",
    "adm.close":
        "बंद करें",
    "adm.reportResolved":
        "रिपोर्ट सफलतापूर्वक निपटाई गई",
    "adm.reportDismissed":
        "रिपोर्ट सफलतापूर्वक खारिज की गई",
    "adm.reportUpdateFailed":
        "रिपोर्ट अपडेट नहीं हो सकी",
    "adm.statsTitle":
        "सिस्टम आँकड़े",
    "adm.statsSubtitle":
        "प्लेटफ़ॉर्म गतिविधि और उपयोगकर्ता सहभागिता का अवलोकन",
    "adm.statsFailed":
        "आँकड़े लोड नहीं हो सके",
    "adm.totalUsers":
        "कुल उपयोगकर्ता",
    "adm.registeredUsers":
        "पंजीकृत उपयोगकर्ता",
    "adm.activeUsers":
        "सक्रिय उपयोगकर्ता",
    "adm.nonBanned":
        "गैर-प्रतिबंधित उपयोगकर्ता",
    "adm.bannedUsers":
        "प्रतिबंधित उपयोगकर्ता",
    "adm.suspendedAccounts":
        "निलंबित खाते",
    "adm.totalReviews":
        "कुल समीक्षाएँ",
    "adm.allReviewsLabel":
        "सभी समीक्षाएँ",
    "adm.gamesTracked":
        "ट्रैक किए गए गेम",
    "adm.gamesWithStatus":
        "स्थिति वाले गेम",
    "adm.averageRating":
        "औसत रेटिंग",
    "adm.overallRating":
        "समग्र रेटिंग",
    "adm.reviewsThisMonth":
        "इस माह की समीक्षाएँ",
    "adm.newReviews":
        "नई समीक्षाएँ",
    "adm.newUsersThisMonth":
        "इस माह के नए उपयोगकर्ता",
    "adm.recentRegistrations":
        "हाल के पंजीकरण",
    "adm.userActivity":
        "उपयोगकर्ता गतिविधि",
    "adm.activeVsBanned":
        "सक्रिय बनाम प्रतिबंधित उपयोगकर्ता",
    "adm.percentActive":
        "{value}% सक्रिय",
    "adm.reviewActivity":
        "समीक्षा गतिविधि",
    "adm.reviewsPerUser":
        "प्रति उपयोगकर्ता समीक्षाएँ",
    "adm.avgSuffix":
        "औसत",
    "adm.monthlyGrowth":
        "मासिक वृद्धि",
    "adm.reviewsAdded":
        "+{count} समीक्षाएँ",
    "adm.securityTitle":
        "सुरक्षा सेटिंग्स",
    "adm.securitySubtitle":
        "सुरक्षा सुविधाओं की निगरानी करें और सुरक्षा तंत्र का परीक्षण करें",
    "adm.activeFeatures":
        "सक्रिय सुरक्षा सुविधाएँ",
    "adm.securityTests":
        "सुरक्षा परीक्षण",
    "adm.expected":
        "अपेक्षित:",
    "adm.runTest":
        "परीक्षण चलाएँ",
    "adm.testing":
        "परीक्षण हो रहा है...",
    "adm.recommendations":
        "सुरक्षा सुझाव",
    "adm.f1Title":
        "XSS सुरक्षा",
    "adm.f1Desc":
        "सभी उपयोगकर्ता-जनित सामग्री के लिए DOMPurify सैनिटाइज़ेशन",
    "adm.f2Title":
        "इनपुट सत्यापन",
    "adm.f2Desc":
        "Zod स्कीमा के साथ सर्वर-साइड सत्यापन",
    "adm.f3Title":
        "भूमिका-आधारित पहुँच नियंत्रण",
    "adm.f3Desc":
        "केवल एडमिन के लिए क्रियाएँ, सर्वर-साइड सत्यापन के साथ",
    "adm.f4Title":
        "उपयोगकर्ता प्रतिबंध प्रणाली",
    "adm.f4Desc":
        "डेटा सफ़ाई के साथ पूर्ण खाता निलंबन",
    "adm.f5Title":
        "सामग्री सैनिटाइज़ेशन",
    "adm.f5Desc":
        "खतरनाक HTML/JavaScript का स्वचालित निष्कासन",
    "adm.f6Title":
        "सत्र प्रबंधन",
    "adm.f6Desc":
        "NextAuth.js के साथ सुरक्षित प्रमाणीकरण",
    "adm.featureStatus":
        "सक्रिय",
    "adm.t1Name":
        "XSS स्क्रिप्ट इंजेक्शन",
    "adm.t1Desc":
        "<script> टैग इंजेक्शन का परीक्षण",
    "adm.t1Expected":
        "अवरुद्ध और सैनिटाइज़्ड",
    "adm.t2Name":
        "JavaScript प्रोटोकॉल",
    "adm.t2Desc":
        "लिंक में javascript: प्रोटोकॉल का परीक्षण",
    "adm.t2Expected":
        "प्रोटोकॉल हटाया गया",
    "adm.t3Name":
        "इवेंट हैंडलर",
    "adm.t3Desc":
        "onclick, onerror हैंडलर का परीक्षण",
    "adm.t3Expected":
        "इवेंट हैंडलर हटाए गए",
    "adm.t4Name":
        "Iframe इंजेक्शन",
    "adm.t4Desc":
        "iframe टैग इंजेक्शन का परीक्षण",
    "adm.t4Expected":
        "iframe टैग हटाया गया",
    "adm.testPassed":
        "परीक्षण सफल! सैनिटाइज़्ड सामग्री: {content}",
    "adm.testFailed":
        "परीक्षण विफल: {error}",
    "adm.testError":
        "सुरक्षा परीक्षण चलाते समय त्रुटि",
    "adm.r1Title":
        "नियमित सुरक्षा ऑडिट",
    "adm.r1Desc":
        "समय-समय पर सुरक्षा समीक्षा और पेनेट्रेशन परीक्षण करें",
    "adm.r2Title":
        "उपयोगकर्ता गतिविधि पर नज़र",
    "adm.r2Desc":
        "संदिग्ध पैटर्न और असामान्य व्यवहार ट्रैक करें",
    "adm.r3Title":
        "निर्भरताएँ अद्यतन रखें",
    "adm.r3Desc":
        "सभी पैकेज और निर्भरताएँ नियमित रूप से अपडेट करें",
    "adm.r4Title":
        "बैकअप रणनीति",
    "adm.r4Desc":
        "नियमित डेटाबेस बैकअप और आपदा रिकवरी योजना लागू करें",
    "adm.auditTitle":
        "ऑडिट लॉग",
    "adm.auditSubtitle":
        "सुरक्षा और अनुपालन के लिए सभी एडमिन क्रियाएँ देखें",
    "adm.filterByAction":
        "क्रिया से फ़िल्टर करें...",
    "adm.filterByAdminId":
        "एडमिन ID से फ़िल्टर करें (UUID प्रारूप)...",
    "adm.invalidUuid":
        "अमान्य UUID प्रारूप। अपेक्षित: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "सभी प्रकार",
    "adm.typeUser":
        "उपयोगकर्ता",
    "adm.typeReview":
        "समीक्षा",
    "adm.typeSystem":
        "सिस्टम",
    "adm.logsFound":
        "{count} लॉग मिले • पृष्ठ {page} / {total}",
    "adm.labelAdmin":
        "एडमिन:",
    "adm.labelTarget":
        "लक्ष्य:",
    "adm.labelDetails":
        "विवरण:",
    "adm.reportLoadFailed":
        "रिपोर्ट लोड नहीं हो सकीं",
    "adm.banError":
        "उपयोगकर्ता पर प्रतिबंध लगाने में त्रुटि",
    "adm.unbanError":
        "प्रतिबंध हटाने में त्रुटि",
    "adm.deleteReviewError":
        "समीक्षा हटाने में त्रुटि",
    "adm.actionUserBanned":
        "उपयोगकर्ता प्रतिबंधित",
    "adm.actionUserUnbanned":
        "प्रतिबंध हटाया गया",
    "adm.actionReviewDeleted":
        "समीक्षा हटाई गई",
    "adm.actionAdminLogin":
        "एडमिन लॉगिन",
    "adm.typeGame":
        "गेम",
    "adm.previous":
        "पिछला",
    "a11y.homeLink":
        "होम पेज पर जाएँ",
    "a11y.profilePicture":
        "प्रोफ़ाइल तस्वीर",
    "a11y.userProfileImage":
        "{name} — प्रोफ़ाइल छवि",
    "a11y.gameScreenshot":
        "गेम स्क्रीनशॉट",
    "a11y.screenshotIndex":
        "गेम स्क्रीनशॉट {index}",
    "a11y.prevScreenshots":
        "पिछले स्क्रीनशॉट",
    "a11y.nextScreenshots":
        "अगले स्क्रीनशॉट",
    "rating.clickToViewReviews":
        "समीक्षाएँ देखने के लिए क्लिक करें",
    "rating.reviewCount":
        "({count} समीक्षाएँ)",
    "rating.excellent":
        "बेहतरीन",
    "rating.veryGood":
        "बहुत अच्छा",
    "rating.good":
        "अच्छा",
    "rating.regular":
        "साधारण",
    "rating.bad":
        "खराब",
    "search.loading":
        "लोड हो रहा है...",
    "search.minChars":
        "खोजने के लिए कम से कम 3 अक्षर दर्ज करें।",
    "search.viewMore":
        "और परिणाम देखें...",
    "search.shortcut":
        "शॉर्टकट: {key} + K",
    "search.arcadeTitle":
        "तुरंत खेलें",
    "search.arcadeCount":
        "{count} तुरंत खेलने वाले गेम",
    "search.arcadeHeading":
        "तुरंत खेलें ({count})",
    "search.plan.heading":
        "व्यक्तिगत गेम प्लान",
    "search.plan.forTerm":
        "के लिए: {term}",
    "search.plan.stage1":
        "चरण 1 — वार्म-अप और पहली चिंगारी",
    "search.plan.stage1Desc":
        "5 मिनट · आसान शुरुआत, पहली स्क्रीन लगभग हमेशा जीतने योग्य",
    "search.plan.stage2":
        "चरण 2 — मुख्य कौशल",
    "search.plan.stage2Desc":
        "10 मिनट · ऐसे गेम जो ठीक वही कौशल सिखाते हैं जिनकी आपको ज़रूरत है",
    "search.plan.stage3":
        "चरण 3 — अभ्यास और जुड़ाव",
    "search.plan.stage3Desc":
        "5 मिनट · हल्का मिशन, साझा करने लायक हाइलाइट कार्ड के साथ समापन",
    "search.plan.stageMinutes":
        "{minutes} मिनट",
    "search.plan.start":
        "अभी चरण 1 शुरू करें",
    "search.plan.share":
        "यह प्लान साझा करें",
    "search.plan.copied":
        "लिंक कॉपी हो गया!",
    "search.plan.familyTipTitle":
        "सोचिए:",
    "search.plan.familyTip":
        "आज के खेल में किस चुनौती ने सबसे ज़्यादा धैर्य माँगा?",
    "search.plan.empty":
        "अभी प्लान बनाने के लिए पर्याप्त संकेत नहीं — अपना लक्ष्य और विस्तार से बताएं।",
    "search.plan.badge":
        "इस विवरण से गेम प्लान बनाएं →",
    "search.plan.verseCard":
        "लाइट कार्ड · {ref}",
    "search.plan.pick1":
        "तुरंत खेलें, पहली स्क्रीन लगभग हमेशा जीतने योग्य",
    "search.plan.pick2":
        "आपके विवरण के कौशलों से मेल",
    "search.plan.pick3":
        "गर्मजोशी और रचनात्मक — सत्र का सहज अंत",
    "search.plan.privacy":
        "सुझाव आपके डिवाइस पर ही चलते हैं — कोई डेटा फ़ोन से बाहर नहीं जाता।",
    "search.plan.progressChip":
        "{done}/{total} चरण",
    "search.plan.continueStage":
        "चरण {n} जारी रखें",
    "search.plan.completeTitle":
        "🎉 यात्रा पूरी!",
    "search.plan.completeSub":
        "{minutes} मज़ेदार मिनट — तीनों चरण पूरे।",
    "search.plan.actionTitle":
        "ज़िंदगी में उतारें:",
    "search.plan.sendParents":
        "दोस्त को भेजें",
    "search.plan.backToPlan":
        "प्लान पर लौटें",
    "search.plan.sharedLabel":
        "एक दोस्त ने यह प्लान आपके साथ साझा किया:",
    "search.plan.retrySearch":
        "फिर से वर्णन करें",
    "play.planBar.stage":
        "चरण {n}/3",
    "play.planBar.done":
        "पूरा हुआ ✓",
    "play.planBar.back":
        "प्लान पर लौटें",
    "nav.passport":
        "पासपोर्ट",
    "passport.title":
        "खोजकर्ता पासपोर्ट",
    "passport.subtitle":
        "इस डिवाइस पर {plans} यात्राएँ",
    "passport.badgesTitle":
        "बैज",
    "passport.shield":
        "साप्ताहिक ढाल — बीमारी की छुट्टी का कोई नुकसान नहीं",
    "passport.xpNote":
        "XP Loyalty — Launchpad पर अगले नेक गेम के वोट में खर्च करें",
    "passport.empty":
        "इस डिवाइस पर अभी कोई यात्रा नहीं — गेम प्लान बनाकर देखें!",
    "passport.cta":
        "गेम प्लान बनाएं",
    "passport.open":
        "पासपोर्ट देखें",
    "passport.badge1Name":
        "पहली चिंगारी",
    "passport.badge1Desc":
        "पहली यात्रा पूरी करें (3/3 चरण)",
    "passport.badge2Name":
        "संख्या जादूगर",
    "passport.badge2Desc":
        "गणित-अक्ष वाली 5 यात्राएँ",
    "passport.badge3Name":
        "अच्छा दोस्त",
    "passport.badge3Desc":
        "साझा व टीमवर्क अक्ष वाली 5 यात्राएँ",
    "passport.badge4Name":
        "अच्छा श्रोता",
    "passport.badge4Desc":
        "श्रवण अक्ष वाली 3 यात्राएँ (Lc 11,28)",
    "passport.badge5Name":
        "रचनाकार",
    "passport.badge5Desc":
        "रचनात्मकता अक्ष वाली 3 यात्राएँ (St 1,27)",
    "passport.badge6Name":
        "संदेशवाहक",
    "passport.badge6Desc":
        "दोस्तों के साथ 10 प्लान साझा करें",
    "nav.playground":
        "प्लेग्राउंड",
    "playground.title":
        "क्यूरेशन प्लेग्राउंड",
    "playground.subtitle":
        "Game9K Portal 5 मानदंडों से गेम की समीक्षा करता है — सब कुछ डिवाइस पर, कैटलॉग से।",
    "playground.stepOf":
        "चरण {current}/{total}",
    "playground.criteriaTitle":
        "Portal मानदंड",
    "playground.c1":
        "पूरा प्रोफ़ाइल — नाम + विवरण",
    "playground.c2":
        "कौशल या सद्गुण अक्ष हो",
    "playground.c3":
        "सुरक्षित छवि (HTTPS)",
    "playground.c4":
        "सैंडबॉक्स-तैयार (HTTPS)",
    "playground.c5":
        "विवरण में असली बारीकी",
    "playground.score":
        "{passed}/5 मानदंड पूरे",
    "playground.verdict":
        "Game9K Portal मानक पूरा",
    "playground.verdictFail":
        "मानक पूरा नहीं — दोबारा देखें",
    "playground.next":
        "अगला गेम",
    "playground.play":
        "अभी खेलें",
    "playground.note":
        "मानदंड इसी पेज पर चलते हैं — देखते समय कोई API कॉल नहीं, डेटा डिवाइस से बाहर नहीं जाता।",
    "pagination.prev":
        "पिछला पृष्ठ",
    "pagination.next":
        "अगला पृष्ठ",
    "pagination.page":
        "पृष्ठ {n}",
    "search.igdbTitle":
        "IGDB के गेम",
    "game.unknownName":
        "अज्ञात नाम",
    "game.unknownCategory":
        "अज्ञात श्रेणी",
    "game.unknownGenre":
        "अज्ञात विधा",
    "game.unknownPlatforms":
        "अज्ञात प्लेटफ़ॉर्म",
    "game.unknownReleaseDate":
        "अज्ञात रिलीज़ तिथि",
    "game.releasedOn":
        "रिलीज़: {date}",
    "game.releasedYear":
        "{year} में रिलीज़",
    "signIn.steam":
        "Steam से साइन इन करें",
    "auth.errorTitle":
        "क्षमा करें, कुछ गड़बड़ हो गई।",
    "auth.errorBackPrefix":
        "फिर से साइन इन करने के लिए, ",
    "auth.successTitle":
        "आप साइन इन हो गए!",
    "auth.successBackPrefix":
        "आपके रिकॉर्ड और स्ट्रीक अब हर डिवाइस पर सुरक्षित हैं। होम पेज पर जाने के लिए, ",
    "auth.clickHere":
        "यहाँ क्लिक करें",
    "modal.selectStatus":
        "कृपया एक स्थिति चुनें",
    "error.profileLoad":
        "प्रोफ़ाइल लोड करते समय त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।",
    "review.you":
        "आप",
    "review.adminView":
        "एडमिन दृश्य",
    "review.anonymousUser":
        "अनाम उपयोगकर्ता",
    "review.unknownUser":
        "उपयोगकर्ता",
    "review.reportSubmitFailed":
        "रिपोर्ट सबमिट नहीं हो सकी",
    "review.reportSubmitError":
        "रिपोर्ट सबमिट करने में त्रुटि",
    "review.reportSubmitSuccess":
        "रिपोर्ट सबमिट हो गई। समुदाय को सुरक्षित रखने में मदद के लिए धन्यवाद।",
    "settings.usernameRequired":
        "उपयोगकर्ता नाम आवश्यक है",
    "settings.usernameTooShort":
        "उपयोगकर्ता नाम कम से कम 3 अक्षरों का होना चाहिए",
    "settings.usernameTooLong":
        "उपयोगकर्ता नाम 255 अक्षरों से कम होना चाहिए",
    "settings.usernameCharset":
        "उपयोगकर्ता नाम में केवल अक्षर, संख्याएँ, अंडरस्कोर (_) और हाइफ़न (-) हो सकते हैं। स्पेस की अनुमति नहीं है।",
    "settings.usernameStart":
        "उपयोगकर्ता नाम अक्षर या संख्या से शुरू होना चाहिए",
    "settings.usernameEnd":
        "उपयोगकर्ता नाम अक्षर या संख्या पर समाप्त होना चाहिए",
    "a11y.gameCover":
        "{name} कवर चित्र",
    "a11y.storeLogo":
        "{name} लोगो",
    "err.reviewExists":
        "आप इस गेम की समीक्षा पहले ही कर चुके हैं",
    "err.reviewNotFound":
        "समीक्षा नहीं मिली",
    "err.reviewInvalid":
        "समीक्षा की सामग्री मान्य नहीं है",
    "err.reviewTooLong":
        "समीक्षा 2000 अक्षरों से अधिक नहीं हो सकती",
    "err.reviewDangerous":
        "समीक्षा में संभावित हानिकारक कोड है",
    "err.reviewRewritten":
        "साफ़ करते समय समीक्षा बहुत अधिक बदल गई",
    "err.reportDuplicate":
        "आप इस सामग्री की शिकायत पहले ही कर चुके हैं",
    "err.reportTargetMissing":
        "शिकायत की गई सामग्री नहीं मिली",
    "err.banAdmin":
        "एडमिन खाते निलंबित नहीं किए जा सकते",
    "err.banAlready":
        "यह खाता पहले से निलंबित है",
    "err.unbanNotBanned":
        "यह खाता निलंबित नहीं है",
    "err.userNotFound":
        "उपयोगकर्ता नहीं मिला",
    "err.usernameTaken":
        "यह उपयोगकर्ता नाम पहले से लिया जा चुका है",
    "err.unauthorized":
        "यह करने के लिए साइन इन करें",
    "err.forbidden":
        "आपके पास यह करने की अनुमति नहीं है",
    "err.generic":
        "कुछ गलत हो गया। कृपया बाद में पुनः प्रयास करें।",
    "err.validation":
        "भेजा गया डेटा मान्य नहीं है",
    "err.jsonBody":
        "अनुरोध पढ़ा नहीं जा सका",
    "err.reviewsLoadFailed":
        "समीक्षाएँ लोड नहीं हो सकीं। कृपया बाद में पुनः प्रयास करें।",
    "meta.title":
        "Game9K — आपकी \"खेलने लायक\" गेम to-do सूची",
    "meta.description":
        "Game9K आपकी गेम लाइब्रेरी को \"खेलने लायक\" गेम to-do सूची बनाता है: खेल को शुरू नहीं किया, खेल रहे हैं, पूरा हुआ या रुका हुआ चिह्नित करें, तय करें कि पहले कौन-सा खेलें और खरीदने से पहले कीमतों की तुलना करें।",
    "meta.keywordBacklog":
        "गेम to-do सूची",
    "meta.keywordVideoGames":
        "वीडियो गेम",
    "meta.keywordTracker":
        "गेम ट्रैकर",
    "a11y.ogImage":
        "Game9K लोगो",
    "confirm":
        "पुष्टि करें",
    "working":
        "प्रोसेस हो रहा है…",
    "a11y.profileMenu":
        "प्रोफ़ाइल मेनू खोलें",
    "play.title":
        "तुरंत खेलें आर्केड",
    "play.subtitle":
        "{count} मुफ़्त ब्राउज़र गेम, इंस्टॉल की ज़रूरत नहीं। यह दूसरा कैटलॉग है — इन्हें भी आप IGDB गेम की तरह \"खेलने लायक\" गेम to-do सूची में जोड़ और समीक्षा कर सकते हैं।",
    "play.nav":
        "खेलें",
    "play.sourceArcade":
        "स्रोत: Game9K — एम्बेडेड गेम, इन्हें भी to-do सूची में जोड़ा और समीक्षा किया जा सकता है",
    "play.sourceIgdb":
        "स्रोत: IGDB — वे गेम जिन्हें आप to-do सूची में ट्रैक करते हैं",
    "play.searchPlaceholder":
        "तुरंत खेलें गेम खोजें...",
    "play.noResults":
        "इस खोज से कोई गेम नहीं मिला।",
    "play.play":
        "खेलें",
    "play.loading":
        "गेम लोड हो रहा है…",
    "play.blockedTitle":
        "यह गेम एम्बेड करने की अनुमति नहीं देता",
    "play.blockedText":
        "प्रकाशक X-Frame-Options सेट करता है, इसलिए गेम फ़्रेम में नहीं चल सकता।",
    "play.backToCatalog":
        "कैटलॉग पर लौटें",
    "play.allGames":
        "सभी",
    "play.gameCount":
        "{count} गेम",
    "play.notFound":
        "वह गेम नहीं मिला।",
    "play.externalNote":
        "यह गेम प्रकाशक के इंफ़्रास्ट्रक्चर पर चलता है, Game9K पर नहीं।",
    "play.category.puzzle":
        "पहेली",
    "play.category.arcade":
        "आर्केड",
    "play.category.match3":
        "मैच-3",
    "play.category.mahjong":
        "महजोंग",
    "play.category.cards":
        "कार्ड और स्मृति",
    "play.category.quiz":
        "सामान्य ज्ञान",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "रोमांच",
    "play.category.platform":
        "प्लेटफ़ॉर्मर",
    "play.category.shooter":
        "शूटर",
    "play.category.racing":
        "रेसिंग",
    "play.category.sports":
        "खेल",
    "play.category.stickman":
        "स्टिकमैन",
    "play.category.girls":
        "फ़ैशन और मेकअप",
    "play.showLess":
        "कम दिखाएँ",
    "play.browseAll":
        "सभी {count} गेम देखें",
    "play.scrollPrev":
        "बाईं ओर स्क्रॉल करें",
    "play.scrollNext":
        "दाईं ओर स्क्रॉल करें",
    "play.resultsFor":
        "“{term}” के लिए {count} परिणाम",
    "play.chooseCategory":
        "श्रेणी चुनें",
    "play.chooseCategoryAll":
        "सभी श्रेणियाँ ({count} गेम)",
    "play.categoryLabel":
        "श्रेणी",
    "play.sourceLabel":
        "स्रोत",
    "play.recentTitle":
        "हाल में खेले गए गेम:",
    "play.recentCount":
        "{count} गेम खेले",
    "nav.gamification":
        "लेवल और बैज",
    "gamif.title":
        "आपकी गेमिंग यात्रा",
    "gamif.subtitle":
        "हर राउंड, नए गेम, रिकॉर्ड और दैनिक चुनौती पर XP। मुकाबला सिर्फ़ ख़ुद से।",
    "gamif.signInTitle":
        "फ़ैमिली कॉर्नर के लिए साइन इन करें",
    "gamif.signInText":
        "ऊपर का XP, श्रृंखला और बैज इस डिवाइस पर सहेजे हैं। हर डिवाइस पर रखने और XP इतिहास देखने के लिए साइन इन करें।",
    "gamif.hud.level":
        "स्तर",
    "gamif.hud.xp":
        "कुल XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "लगातार दिन",
    "gamif.hud.hpNote":
        "5 दिल, हर 30 मिनट में एक वापस। HP एक सौम्य बजट है — शून्य होने पर भी आप सूची देख और बदल सकते हैं।",
    "gamif.hud.levelProgress":
        "अगले स्तर तक {xp} / {next} XP",
    "gamif.hud.streakDays":
        "लगातार {count} दिन",
    "gamif.rules.title":
        "XP कैसे मिलता है",
    "gamif.rules.note":
        "हर अंक सर्वर पर idempotency key के साथ मिलता है — दो बार क्लिक करने पर दोगुना नहीं मिलता।",
    "gamif.ledger.title":
        "हाल की गतिविधि",
    "gamif.ledger.empty":
        "अभी कोई गतिविधि नहीं। XP पाने के लिए कोई गेम “खेल रहे हैं” पर सेट करें।",
    "gamif.family.title":
        "परिवार कोना",
    "gamif.family.subtitle":
        "सक्रिय करें ताकि अभिभावक आपकी प्रगति देख सकें — केवल जब आप चुनें, नियंत्रण आपके पास।",
    "gamif.family.hint13":
        "13 वर्ष और उससे ऊपर के लिए। कोई सार्वजनिक लीडरबोर्ड नहीं, न ही विस्तृत सत्र लॉग।",
    "gamif.family.optIn":
        "परिवार कोना चालू करें",
    "gamif.family.optedIn":
        "चालू है",
    "gamif.family.optOut":
        "बंद करें और परिवार डेटा हटाएँ",
    "gamif.family.nickname":
        "उपनाम",
    "gamif.family.nicknamePlaceholder":
        "परिवार को दिखने वाला नाम (असली नाम ज़रूरी नहीं)",
    "gamif.family.inviteTitle":
        "आमंत्रण कोड बनाएँ",
    "gamif.family.invitePlayer":
        "मैं खिलाड़ी हूँ",
    "gamif.family.inviteParent":
        "मैं अभिभावक हूँ",
    "gamif.family.generate":
        "कोड बनाएँ",
    "gamif.family.codeNote":
        "एक बार का कोड, 24 घंटे में समाप्त। आमने-सामने या निजी संदेश में साझा करें — URL में कभी नहीं।",
    "gamif.family.codeActiveUntil":
        "{time} तक मान्य — यह कोड समाप्त या उपयोग होने के बाद ही नया कोड बन सकता है।",
    "gamif.family.acceptTitle":
        "आमंत्रण कोड दर्ज करें",
    "gamif.family.accept":
        "स्वीकार करें",
    "gamif.family.linksTitle":
        "परिवार लिंक",
    "gamif.family.linksEmpty":
        "अभी कोई लिंक नहीं।",
    "gamif.family.asPlayer":
        "अभिभावक से जुड़ा",
    "gamif.family.asParent":
        "आपके खिलाड़ी",
    "gamif.family.pause":
        "साझा करना रोकें",
    "gamif.family.resume":
        "साझा करना फिर शुरू करें",
    "gamif.family.unlink":
        "लिंक हटाएँ",
    "gamif.family.paused":
        "साझा करना रुका है",
    "gamif.family.suggestionsTitle":
        "आपके लिए सुझाव",
    "gamif.family.suggestionsEmpty":
        "अभी कोई सुझाव नहीं।",
    "gamif.family.dismiss":
        "अनदेखा करें",
    "gamif.family.dismissedTitle":
        "आपके द्वारा हटाए गए गेम",
    "gamif.family.restore":
        "बहाल करें",
    "gamif.family.overviewTitle":
        "खिलाड़ी का अवलोकन",
    "gamif.family.overviewButton":
        "अवलोकन देखें",
    "gamif.family.overviewEmpty":
        "अभी अवलोकन डेटा नहीं।",
    "gamif.family.participation":
        "भागीदारी अंक",
    "gamif.family.participationNote":
        "प्रति गेम प्रति UTC दिन एक अंक, अधिकतम 10/दिन। यह भागीदारी है, पूर्णता नहीं।",
    "gamif.family.suggestTitle":
        "गेम सुझाएँ",
    "gamif.family.toneGentle":
        "सौम्य",
    "gamif.family.toneDirect":
        "सीधा",
    "gamif.family.suggestButton":
        "सुझाव भेजें",
    "gamif.family.suggested":
        "सुझाव भेजा गया",
    "gamif.loading":
        "लोड हो रहा है…",
    "gamif.error":
        "डेटा लोड नहीं हो सका। कृपया पुनः प्रयास करें।",
    "gamif.event.GAME_STARTED":
        "खेलना शुरू किया",
    "gamif.event.GAME_COMPLETED":
        "गेम पूरा किया",
    "gamif.event.REVIEW_CREATED":
        "समीक्षा लिखी",
    "gamif.event.THINKING_GAME_PLAYED":
        "सोच-वाला गेम खेला",
    "gamif.event.SESSION_ABANDONED":
        "सत्र छोड़ दिया",
    "gamif.hud.hpDecayNote":
        "पूरे दिन कोई गतिविधि नहीं: −1 दिल। 2+ मिनट बाद सोच-वाला गेम बिना स्थिति बदले छोड़ना: −1 दिल। कभी 0 से नीचे नहीं।",
    "settings.gamificationTitle":
        "XP/HP और परिवार कोना",
    "settings.gamificationHelp":
        "अपना स्तर, दिल देखें और अभिभावक परिवार कोना चालू/बंद करें।",
    "settings.gamificationOpen":
        "खोलें",
    "gamif.family.qrLabel":
        "परिवार आमंत्रण QR कोड",
    "gamif.family.qrHint":
        "कैमरे से स्कैन करें: जिसने अभी पंजीकरण नहीं किया है वह इस निमंत्रण के साथ सदस्य बनेगा; पहले से सदस्य होने पर कोड तैयार मिलेगा — एक टैप में परिवार लिंक लागू करें।",
    "gamif.family.scanButton":
        "कैमरे से स्कैन करें",
    "gamif.family.scanTitle":
        "आमंत्रण QR स्कैन करें",
    "gamif.family.scanClose":
        "बंद करें",
    "gamif.family.scanHint":
        "QR कोड को फ़्रेम के बीच रखें।",
    "gamif.family.scanStarting":
        "कैमरा खुल रहा है…",
    "gamif.family.scanNotInvite":
        "यह QR कोड परिवार का आमंत्रण नहीं है।",
    "gamif.family.scanPermissionDenied":
        "कैमरा अनुमति अस्वीकृत। ब्राउज़र सेटिंग में फ़ोटो अनुमति दें फिर पुनः प्रयास करें।",
    "gamif.family.scanNoCamera":
        "इस डिवाइस पर कोई कैमरा नहीं मिला।",
    "gamif.family.scanUnsupported":
        "यह ब्राउज़र कैमरा स्कैन का समर्थन नहीं करता।",
    "gamif.family.scanInsecure":
        "कैमरा केवल सुरक्षित कनेक्शन (HTTPS) पर काम करता है।",
    "gamif.family.scanError":
        "कैमरा नहीं खुल सका। कृपया पुनः प्रयास करें।",
    "gamif.family.refreshLinks":
        "रीफ़्रेश करें",
    "gamif.family.thinkingPlayed":
        "खेले गए सोच-वाले गेम",
    "gamif.family.listSummary":
        "सूची का सार",
    "gamif.family.suggestionSummary":
        "गेम सुझाव",
    "gamif.family.suggestionPendingCount":
        "लंबित",
    "gamif.family.suggestionPlayedCount":
        "खेले गए",
    "gamif.family.suggestionDismissedCount":
        "अनदेखे किए",
    "gamif.family.parentInviteHint":
        "आमंत्रित करने के लिए सक्रिय करना ज़रूरी नहीं: अभिभावक कुछ साझा नहीं करते; स्वीकारने से पहले खिलाड़ी सक्रिय करता है।",
    "home.aboutLink":
        "Game9K के बारे में और जानें →",
    "play.slowTitle":
        "धीरे लोड हो रहा है। हल्का गेम आज़माएँ?",
    "play.roundDoneAsk":
        "राउंड ख़त्म?",
    "result.title":
        "राउंड समाप्त",
    "result.score":
        "इस राउंड का स्कोर",
    "result.best":
        "व्यक्तिगत सर्वश्रेष्ठ",
    "result.newBest":
        "नया व्यक्तिगत रिकॉर्ड!",
    "result.overBest":
        "पुराने रिकॉर्ड से +{delta}",
    "result.firstBest":
        "इस गेम में आपका पहला रिकॉर्ड",
    "result.noScore":
        "यह गेम अभी स्कोर नहीं बताता। राउंड फिर भी गिना जाएगा।",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "{days} दिन की लगातार श्रृंखला",
    "result.playAgain":
        "फिर से खेलें",
    "result.challenge":
        "दोस्त को चुनौती दें",
    "result.share":
        "शेयर करें",
    "result.close":
        "बंद करें",
    "result.offline":
        "ऑफ़लाइन · ऑनलाइन होने पर सिंक होगा",
    "result.linkCopied":
        "लिंक कॉपी हो गया",
    "result.challengeText":
        "मैंने Game9K पर {game} में {score} अंक बनाए। क्या आप हरा सकते हैं?",
    "result.shareText":
        "Game9K पर {game} तुरंत खेलें, इंस्टॉल की ज़रूरत नहीं।",
    "save.text":
        "आपकी प्रगति इस डिवाइस पर सहेजी है। किसी भी डिवाइस पर रिकॉर्ड और श्रृंखला रखने के लिए साइन इन करें।",
    "save.signIn":
        "साइन इन करें",
    "save.later":
        "बाद में",
    "save.done":
        "{count} राउंड आपके खाते में सहेजे गए",
    "save.doneNoRounds":
        "इस डिवाइस की प्रगति अब आपके खाते में है",
    "gamif.event.ROUND_FINISHED":
        "एक राउंड पूरा किया",
    "gamif.event.NEW_GAME_TRIED":
        "नया गेम आज़माया",
    "gamif.event.PERSONAL_BEST":
        "व्यक्तिगत रिकॉर्ड तोड़ा",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "दैनिक चुनौती पूरी",
    "gamif.event.STREAK_MILESTONE":
        "श्रृंखला पड़ाव (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "प्रगति मिलाते समय दोहरा इनाम हटाया",
    "gamif.rules.cap":
        "अधिकतम {cap}/दिन",
    "gamif.longestStreak":
        "सबसे लंबी: {count} दिन",
    "gamif.restDayNote":
        "हर हफ़्ते एक आराम का दिन अपने आप मिलता है, श्रृंखला नहीं टूटती।",
    "gamif.guestNote":
        "आप मेहमान के रूप में खेल रहे हैं: प्रगति इस डिवाइस पर सहेजी है।",
    "badges.title":
        "बैज",
    "badges.next":
        "अगला: {target}",
    "badges.maxed":
        "सबसे ऊँचा स्तर पाया",
    "badges.plans":
        "अभ्यास योजना बैज",
    "badge.explorer.name":
        "खोजी",
    "badge.explorer.desc":
        "{target} अलग-अलग गेम खेलें",
    "badge.persistent.name":
        "लगनशील",
    "badge.persistent.desc":
        "{target} दिन की श्रृंखला बनाएँ",
    "badge.recorder.name":
        "रिकॉर्ड तोड़ने वाला",
    "badge.recorder.desc":
        "{target} व्यक्तिगत रिकॉर्ड तोड़ें",
    "badge.guide.name":
        "मार्गदर्शक",
    "badge.guide.desc":
        "आपके बुलाए {target} दोस्त किसी और दिन लौटकर खेलें",
    "daily.title":
        "आज की चुनौती",
    "daily.subtitle":
        "हर दिन एक गेम, एक छोटा लक्ष्य। पूरा करें: +20 XP और श्रृंखला बनी रहे।",
    "daily.goal.ROUNDS":
        "{game} के {target} राउंड खेलें",
    "daily.goal.PLAY_MINUTES":
        "{game} को {target} मिनट खेलें",
    "daily.goal.SCORE":
        "{game} में {target} अंक पाएँ",
    "daily.reward":
        "पूरा होने पर +20 XP",
    "daily.play":
        "अभी खेलें",
    "daily.done":
        "आज पूरा हुआ",
    "daily.progressRounds":
        "{n}/{target} राउंड",
    "daily.progressMinutes":
        "{n}/{target} मिनट",
    "daily.progressScore":
        "आज का सर्वश्रेष्ठ: {n}",
    "daily.none":
        "आज अभी कोई चुनौती नहीं। जल्द लौटें।",
    "daily.week":
        "पिछले 7 दिन",
    "daily.syncNote":
        "हर राउंड के कुछ सेकंड बाद प्रगति अपडेट होती है।",
    "daily.reminder":
        "आज आपने नहीं खेला। एक राउंड से {days} दिन की श्रृंखला बनी रहेगी।",
    "daily.reminderStart":
        "आज की चुनौती आपका इंतज़ार कर रही है।",
    "daily.dismiss":
        "छिपाएँ",
    "daily.open":
        "चुनौती देखें",
    "nav.daily":
        "चुनौती",
    "skill.MEMORY":
        "स्मृति",
    "skill.LOGIC":
        "तर्क",
    "skill.REFLEX":
        "प्रतिक्रिया",
    "skill.LANGUAGE":
        "भाषा",
    "skill.MATH":
        "गणित",
    "skill.CREATIVITY":
        "रचनात्मकता",
    "home.shelf.continue":
        "खेलना जारी रखें",
    "home.shelf.quick":
        "5 मिनट का मनोरंजन",
    "home.shelf.quickSub":
        "तुरंत खेलें; हर राउंड कुछ मिनट का।",
    "home.shelf.brain":
        "स्मृति और तर्क का अभ्यास",
    "home.shelf.brainSub":
        "पहेलियाँ, मिलान, माहजोंग और संख्या खेल।",
    "home.shelf.friends":
        "दोस्तों के साथ खेलें",
    "home.shelf.friendsSub":
        "स्कोर वाले खेल, दोस्तों को चुनौती दें।",
    "home.shelf.fresh":
        "नए खेल",
    "home.shelf.freshSub":
        "30 दिन के परीक्षण में — आपका खेलना तय करेगा।",
    "home.categories":
        "श्रेणी के अनुसार",
    "home.allGames":
        "सभी गेम देखें",
    "home.awaited":
        "इंतज़ार के लायक गेम",
    "share.title":
        "शेयर करें",
    "share.titleChallenge":
        "दोस्तों को चुनौती दें",
    "share.close":
        "बंद करें",
    "share.copiedZalo":
        "लिंक कॉपी हो गया। Zalo चैट में पेस्ट करें।",
    "share.copiedMessenger":
        "लिंक कॉपी हो गया। Messenger में पेस्ट करें।",
    "share.copiedTiktok":
        "लिंक कॉपी हो गया। TikTok संदेश में पेस्ट करें।",
    "share.failed":
        "लिंक नहीं बन सका। फिर से कोशिश करें।",
    "share.resultText":
        "मैंने Game9K पर {game} में {score} अंक बनाए।",
    "landing.opening":
        "{game} खुल रहा है…",
    "landing.openingHome":
        "Game9K खुल रहा है…",
    "landing.open":
        "अभी खोलें",
    "landing.unknown":
        "यह लिंक अब नहीं है, पर गेम अब भी यहाँ हैं।",
    "landing.home":
        "होम पेज पर जाएँ",
    "challenge.title":
        "चुनौती",
    "challenge.friend":
        "आपका दोस्त",
    "challenge.headline":
        "{name} ने {game} में {score} अंक बनाए। क्या आप आगे निकल सकते हैं?",
    "challenge.lowerBetter":
        "इस गेम में कम अंक बेहतर हैं।",
    "challenge.accept":
        "चुनौती स्वीकार करें",
    "challenge.expired":
        "यह चुनौती समाप्त हो गई है।",
    "challenge.playGame":
        "यह गेम खेलें",
    "challenge.daysLeft":
        "{days} दिन बाकी",
    "challenge.yourBest":
        "आपका सर्वश्रेष्ठ: {score}",
    "challenge.beaten":
        "आपने {name} को पीछे छोड़ दिया!",
    "challenge.behind":
        "{n} अंक और चाहिए।",
    "challenge.rematch":
        "वापस चुनौती दें",
    "challenge.own":
        "यह आपकी चुनौती है। दोस्तों को लिंक भेजें।",
    "challenge.target":
        "पार करने का स्कोर: {score}",
    "challenge.accepted":
        "चुनौती स्वीकार। अगले 7 दिनों का हर राउंड गिना जाएगा।",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "लिंक कॉपी करें",
    "sheet.more":
        "और…",
    "sheet.copied":
        "लिंक कॉपी हो गया।",
    "challenge.beatenAnon":
        "आपने चुनौती का स्कोर पार कर लिया!",
    "mych.title":
        "मेरी चुनौतियाँ",
    "mych.sent":
        "भेजी गईं",
    "mych.taken":
        "स्वीकार की गईं",
    "mych.empty":
        "अभी कोई चुनौती नहीं। स्कोर वाला गेम खेलें, फिर “चुनौती दें” दबाएँ।",
    "mych.stats":
        "{n} ने स्वीकार किया · {b} आगे निकले",
    "mych.guestNote":
        "ये इस डिवाइस की चुनौतियाँ हैं। हर डिवाइस पर रखने के लिए साइन इन करें।",
    "mych.open":
        "खोलें",
    "mych.expired":
        "समाप्त",
    "mych.notPlayed":
        "अभी नहीं खेला",
    "signIn.zalo":
        "Zalo से साइन इन करें",
    "signIn.tagline":
        "अपने रिकॉर्ड और स्ट्रीक हर डिवाइस पर रखें",
    "signIn.otherWays":
        "अन्य तरीके",
    "signIn.guestNote":
        "इस डिवाइस पर आपकी प्रगति आपके खाते में चली जाएगी।",
    "time.warnGame":
        "आज इस गेम के लिए {minutes} मिनट बचे हैं",
    "time.warnDay":
        "आज के लिए {minutes} मिनट बचे हैं",
    "time.ok":
        "ठीक है",
    "time.hitTitle":
        "आज के लिए इतना काफ़ी है",
    "time.hitGame":
        "आज आपने यह गेम 60 मिनट खेला। कल मिलते हैं!",
    "time.hitDay":
        "आज आपने Game9K पर 180 मिनट खेला। कल मिलते हैं!",
    "time.ageTitle":
        "यह गेम 18 वर्ष से अधिक के लिए है",
    "time.ageBlocked":
        "होम पेज से कोई और गेम आज़माएँ।",
    "time.seeToday":
        "खेलने का समय देखें",
    "time.breakTitle":
        "थोड़ा आराम करें?",
    "time.breakText":
        "आप लगातार 60 मिनट से खेल रहे हैं। उठें, पानी पिएँ, आँखों को आराम दें, फिर लौटें।",
    "time.breakContinue":
        "खेलना जारी रखें",
    "time.title":
        "खेलने का समय",
    "time.allDevices":
        "आपके साइन-इन वाले सभी डिवाइस पर गिना गया।",
    "time.thisDevice":
        "इस डिवाइस पर गिना गया। सभी डिवाइस जोड़ने के लिए साइन इन करें।",
    "time.today":
        "आज",
    "time.week":
        "पिछले 7 दिन",
    "time.minutes":
        "{n} मिनट",
    "time.none":
        "आज आपने अभी तक नहीं खेला।",
    "time.minorRule":
        "18 से कम उम्र के खाते: प्रति गेम 60 मिनट और प्रतिदिन 180 मिनट तक (डिक्री 147)।",
    "age.title":
        "आप किस साल पैदा हुए?",
    "age.why":
        "18 से कम उम्र के लिए खेल-समय नियम लागू करने हेतु Game9K को जन्म वर्ष चाहिए। हम दिन-महीना नहीं पूछते और इसे किसी को नहीं दिखाते।",
    "age.yearLabel":
        "जन्म वर्ष",
    "age.pick":
        "वर्ष चुनें",
    "age.minorNote":
        "आपके खाते पर प्रति गेम 60 मिनट और प्रतिदिन 180 मिनट की सीमा होगी, प्रोफ़ाइल निजी रहेगी।",
    "age.confirm":
        "पुष्टि करें",
    "age.changeRule":
        "आप 'खेलने का समय' पेज पर हर 30 दिन में एक बार जन्म वर्ष बदल सकते हैं।",
    "age.adminRule":
        "18 से अधिक में बदलने के लिए एडमिन की मंज़ूरी चाहिए।",
    "age.failed":
        "सहेजा नहीं जा सका। फिर कोशिश करें।",
    "age.save":
        "सहेजें",
    "age.saved":
        "सहेजा गया।",
    "age.pendingAdmin":
        "अनुरोध भेजा गया। एडमिन जल्द समीक्षा करेंगे।",
    "age.pendingYear":
        "मंज़ूरी बाकी: {year}।",
    "age.tooSoon":
        "आपने हाल ही में बदला है। {date} से फिर बदल सकते हैं।",
    "friends.title":
        "मित्र समूह",
    "friends.subtitle":
        "हर हफ़्ते दोस्तों और परिवार के साथ XP की दौड़। कोई चैट नहीं, आपका खेल-समय कोई नहीं देखता।",
    "friends.signInText":
        "समूह बनाने या जुड़ने के लिए साइन इन करें।",
    "friends.members":
        "{n} सदस्य",
    "friends.paused":
        "साझा करना रुका है",
    "friends.empty":
        "आप अभी किसी समूह में नहीं हैं। एक बनाएँ या दोस्त का कोड डालें।",
    "friends.nickname":
        "समूह में उपनाम",
    "friends.nicknameHint":
        "जैसे: मिया",
    "friends.privacy":
        "समूह केवल आपका उपनाम, स्ट्रीक, इस हफ़्ते का XP और पिन किया रिकॉर्ड देखता है।",
    "friends.joinTitle":
        "कोड से जुड़ें",
    "friends.code":
        "आमंत्रण कोड",
    "friends.join":
        "जुड़ें",
    "friends.previewLine":
        "समूह “{name}” · {n} सदस्य",
    "friends.createTitle":
        "समूह बनाएँ",
    "friends.groupName":
        "समूह का नाम",
    "friends.groupNameHint":
        "जैसे: कक्षा 10A",
    "friends.create":
        "बनाएँ",
    "friends.err.tooMany":
        "आप अधिकतम 5 समूहों में रह सकते हैं। पहले एक छोड़ें।",
    "friends.err.full":
        "इस समूह में पहले से 50 सदस्य हैं, यह भरा है।",
    "friends.err.invite":
        "कोड गलत है, समाप्त हो गया या रद्द किया गया।",
    "friends.err.name":
        "कृपया नाम और उपनाम दर्ज करें।",
    "friends.err.notMember":
        "आप इस समूह में नहीं हैं।",
    "friends.err.slow":
        "थोड़ा रुककर फिर कोशिश करें।",
    "friends.err.generic":
        "कुछ गलत हुआ। फिर कोशिश करें।",
    "friends.back":
        "मित्र समूह",
    "friends.weekNote":
        "साप्ताहिक बोर्ड सोमवार से",
    "friends.board":
        "इस हफ़्ते का XP",
    "friends.owner":
        "मालिक",
    "friends.you":
        "आप",
    "friends.pausedOther":
        "साझा करना रुका है",
    "friends.streak":
        "🔥 {n} दिन",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "लोगों को आमंत्रित करें",
    "friends.inviteRule":
        "कोड 24 घंटे और अधिकतम 49 बार चलता है। कभी भी रद्द कर सकते हैं।",
    "friends.qrLabel":
        "जुड़ने के लिए स्कैन करें",
    "friends.expires":
        "{time} पर समाप्त",
    "friends.copyLink":
        "आमंत्रण लिंक कॉपी करें",
    "friends.newCode":
        "नया कोड",
    "friends.inviteLine":
        "सक्रिय कोड: {used}/{max} उपयोग · {time} पर समाप्त",
    "friends.revoke":
        "रद्द करें",
    "friends.mySettings":
        "आपकी सेटिंग्स",
    "friends.pauseLabel":
        "इस समूह के साथ XP, स्ट्रीक और रिकॉर्ड साझा करना रोकें",
    "friends.leave":
        "समूह छोड़ें",
    "friends.leaveAsk":
        "यह समूह छोड़ें?",
    "friends.leaveOwner":
        "छोड़ें? स्वामित्व सबसे पुराने सदस्य को मिलेगा।",
    "friends.leaveLast":
        "आप अंतिम सदस्य हैं। छोड़ने पर समूह हट जाएगा। जारी रखें?",
    "nav.friends":
        "मित्र",
    "play.hiddenTitle":
        "गेम अस्थायी रूप से छिपा है",
    "play.hiddenText":
        "इस गेम की समीक्षा हो रही है, अभी Game9K पर नहीं खेल सकते। कोई और आज़माएँ।",
    "play.hiddenSuggest":
        "आपको पसंद आ सकता है",
    "games.sortBy":
        "क्रमबद्ध करें",
    "games.sortQ":
        "गुणवत्ता",
    "games.sortNew":
        "नवीनतम",
    "games.sortPopular":
        "इस हफ़्ते सबसे ज़्यादा खेले गए",
    "skills.title":
        "कौशल प्रोफ़ाइल",
    "skills.intro":
        "हर सप्ताह आपके सर्वश्रेष्ठ स्कोर की तुलना पिछले 28 दिनों में वही गेम खेलने वाले सभी खिलाड़ियों से 0–100 पैमाने पर की जाती है। कोई कुल स्कोर नहीं है।",
    "skills.thisDevice":
        "इस डिवाइस की प्रोफ़ाइल। हर डिवाइस पर रखने के लिए साइन इन करें।",
    "skills.playMore":
        "देखने के लिए और खेलें",
    "skills.latest":
        "पिछला सप्ताह",
    "skills.week":
        "{date} का सप्ताह",
    "skills.noScore":
        "कोई स्कोर नहीं",
    "skills.table":
        "तालिका के रूप में देखें",
    "skills.weekCol":
        "सप्ताह",
    "skills.practiceTitle":
        "{skill} का अभ्यास",
    "skills.practiceIntro":
        "यह अभी आपका सबसे कम कौशल है। 3 चरणों वाली योजना या ऐसा गेम आज़माएँ जो आपने नहीं खेला:",
    "skills.planCta":
        "{skill} अभ्यास योजना",
    "skills.empty":
        "अभी कोई कौशल स्कोर नहीं। सप्ताह में कौशल-टैग वाले गेम के कम से कम 3 राउंड खेलने पर स्कोर हर रात बनते हैं।",
    "skills.offline":
        "प्रोफ़ाइल लोड नहीं हुई। बाद में फिर कोशिश करें।",
    "skills.chartLabel":
        "{skill}: 12 सप्ताह के स्कोर",
    "nav.skills":
        "कौशल",
    "recap.title":
        "सारांश",
    "recap.weekTitle":
        "सप्ताह {from} – {to}",
    "recap.weekEmpty":
        "पिछले सप्ताह आपने नहीं खेला। इस सप्ताह मिलते हैं!",
    "recap.rounds":
        "राउंड",
    "recap.minutes":
        "मिनट खेले",
    "recap.days":
        "दिन खेले",
    "recap.records":
        "नए रिकॉर्ड",
    "recap.newGames":
        "नए गेम आज़माए",
    "recap.streak":
        "दिन की मौजूदा लड़ी",
    "recap.topGame":
        "सबसे ज़्यादा खेला",
    "recap.improved":
        "सबसे ज़्यादा सुधार: {skill} (+{n})",
    "recap.yearTitle":
        "आपका {year}",
    "recap.yearOpen":
        "15 फ़रवरी तक खुला — टेट के समय तक।",
    "recap.gamesPlayed":
        "गेम खेले",
    "recap.longest":
        "सबसे लंबी लड़ी (दिन)",
    "recap.topGames":
        "सबसे ज़्यादा खेले गए गेम",
    "recap.topSkill":
        "प्रमुख कौशल: {skill}",
    "recap.cardAlt":
        "{year} सारांश कार्ड",
    "recap.download":
        "छवि डाउनलोड करें",
    "recap.share":
        "साझा करें",
    "recap.shareText":
        "Game9K पर मेरा {year}: {rounds} राउंड, {games} गेम। आपका?",
    "recap.publicNote":
        "साझा छवि में खेलने का समय और कौशल स्कोर नहीं होते।",
    "recap.signInToShare":
        "अपना साल साझा करने के लिए साइन इन करें।",
    "quality.trial":
        "परीक्षण में",
    "quality.badgeLabel":
        "गुणवत्ता स्कोर {q}। यह गेम शेल्फ़ पर क्यों है",
    "quality.trialLabel":
        "गेम परीक्षण में है। यह शेल्फ़ पर क्यों है",
    "quality.sheetTitle":
        "यह गेम शेल्फ़ पर क्यों है",
    "quality.sheetIntro":
        "Q (0–100) हर रात पिछले 28 दिनों में लोगों के इस गेम को खेलने के तरीके से, पूरे कैटलॉग की तुलना में निकाला जाता है।",
    "quality.trialBody":
        "इस गेम के 28 दिनों में 200 से कम सत्र हैं, Q के लिए काफ़ी नहीं। परीक्षण के दौरान भी यह हर गेम जैसी कानूनी, सुरक्षा और तकनीकी जाँच पास करता है।",
    "quality.E":
        "आकर्षण",
    "quality.D":
        "आत्म-विकास",
    "quality.S":
        "सामाजिक और साझा",
    "quality.T":
        "तकनीकी",
    "quality.P":
        "निखार और मज़ा",
    "quality.M":
        "आर्थिक स्वास्थ्य",
    "quality.E.hint":
        "प्रति खिलाड़ी समय और राउंड, अगले दिन वापसी",
    "quality.S.hint":
        "प्रति 1,000 सत्र साझा, परिणाम कार्ड",
    "quality.P.hint":
        "चयन पैनल का स्कोर",
    "quality.neutral":
        "अभी मापा नहीं: फ़िलहाल तटस्थ मान",
    "quality.weight":
        "भार {w}%",
    "quality.close":
        "बंद करें",
    "reminder.label":
        "दैनिक चुनौती रिमाइंडर",
    "reminder.help":
        "शाम 7 बजे के बाद, अगर आज नहीं खेला, तो ऐप में एक छोटा संदेश दिखता है। कोई ईमेल या पुश नहीं। इस डिवाइस पर सहेजा गया।",
    "reminder.off":
        "बंद करें",
    "pin.add":
        "रिकॉर्ड पिन करें",
    "pin.remove":
        "पिन हटाएँ",
    "pin.done":
        "आपकी प्रोफ़ाइल पर पिन हुआ।",
    "pin.limit":
        "आपने 3 गेम पिन किए हैं। पहले एक हटाएँ।",
    "pin.noRecord":
        "इस गेम का कोई सिंक रिकॉर्ड अभी नहीं। थोड़ी देर में फिर कोशिश करें।",
    "pin.error":
        "पिन नहीं हुआ। बाद में कोशिश करें।",
    "profile.highlights":
        "उपलब्धियाँ",
    "profile.level":
        "स्तर",
    "profile.longestStreak":
        "सबसे लंबी लड़ी (दिन)",
    "profile.gamesPlayed":
        "गेम खेले",
    "profile.pinned":
        "पिन किए रिकॉर्ड",
    "profile.points":
        "{n} अंक",
    "play.removedTitle":
        "गेम हटा दिया गया",
    "play.removedText":
        "Game9K पर ताश के खेल और जुए वाले खेल नहीं हैं। कोई दूसरा गेम आज़माएँ।",
    "play.showMore":
        "और दिखाएँ",
    "event.xmas.title":
        "क्रिसमस 2026",
    "event.xmas.subtitle":
        "18 से 31 दिसंबर तक 14 दिन, हर दिन एक सर्दियों का गेम। अपने दोस्तों के समूह के साथ खेलें और क्रिसमस 2026 बैज पाएँ।",
    "event.phase.upcoming":
        "{n} दिन में शुरू",
    "event.phase.live":
        "अभी चल रहा है",
    "event.phase.ended":
        "समाप्त",
    "event.today":
        "आज की चुनौती",
    "event.todayDone":
        "हो गया! +100 इवेंट पॉइंट। कल मिलते हैं।",
    "event.calendar":
        "14 दिन का कैलेंडर",
    "event.locked":
        "अभी नहीं खुला",
    "event.points":
        "{n} अंक",
    "event.myScore":
        "आपके अंक",
    "event.daysDone":
        "{n}/{total} दिन पूरे",
    "event.badgeProgress":
        "क्रिसमस 2026 बैज पाने के लिए {target} दिन चुनौती पूरी करें",
    "event.badgeEarned":
        "आपने क्रिसमस 2026 बैज पा लिया",
    "event.rules.title":
        "अंक कैसे मिलते हैं",
    "event.rules.challenge":
        "दिन की चुनौती पूरी करें: +100 अंक",
    "event.rules.rounds":
        "उस दिन हर राउंड: +10 अंक, रोज़ अधिकतम +50",
    "event.rules.fair":
        "कोई इनाम नहीं, कोई शुल्क नहीं, कोई दांव नहीं। अंक सिर्फ़ दोस्तों के समूह से तुलना के लिए हैं।",
    "event.boards":
        "दोस्तों के समूह की तालिका",
    "event.boards.signIn":
        "दोस्तों के समूह की तालिका देखने के लिए साइन इन करें",
    "event.boards.empty":
        "आप अभी किसी समूह में नहीं हैं। एक बनाएँ और दोस्तों को बुलाएँ।",
    "event.boards.create":
        "समूह बनाएँ",
    "event.boards.paused":
        "साझा करना रुका है",
    "event.boards.you":
        "आप",
    "event.banner.upcoming":
        "क्रिसमस 2026 {n} दिन में: 14 दिन, 14 सर्दियों के गेम",
    "event.banner.live":
        "क्रिसमस 2026 जारी: दिन {day}/{total}",
    "event.banner.cta":
        "इवेंट देखें",
    "event.ended.note":
        "इवेंट समाप्त हो गया। Game9K पर खेलने के लिए धन्यवाद!",
    "event.error":
        "इवेंट लोड नहीं हुआ। कुछ मिनट बाद फिर कोशिश करें।",
    "badge.christmas2026.name":
        "क्रिसमस 2026",
    "badge.christmas2026.desc":
        "क्रिसमस 2026 में {target} दिन चुनौती पूरी करें",
    "adm.tabGrowth":
        "वृद्धि",
    "growth.weekly":
        "साप्ताहिक K-फ़ैक्टर",
    "growth.kTarget":
        "चरण 1 K लक्ष्य: {low}–{high}",
    "growth.week":
        "सप्ताह",
    "growth.active":
        "सक्रिय खिलाड़ी",
    "growth.shareClicks":
        "शेयर",
    "growth.invitesPerActive":
        "प्रति खिलाड़ी आमंत्रण",
    "growth.firstPlays":
        "लिंक से नए खिलाड़ी",
    "growth.conversion":
        "रूपांतरण",
    "growth.kStrict":
        "सख़्त K",
    "growth.channels":
        "चैनल के अनुसार शेयर फ़नल (8 सप्ताह)",
    "growth.channel":
        "चैनल",
    "growth.links":
        "बनाए गए लिंक",
    "growth.opens":
        "लिंक खुले",
    "growth.qualified":
        "दूसरे दिन लौटे",
    "growth.retention":
        "रिटेंशन D1 / D7 / D30",
    "growth.retentionNote":
        "पिछले 90 दिनों के नए खिलाड़ी; कोष्ठक में गिनने योग्य संख्या है।",
    "growth.bySource":
        "स्रोत के अनुसार",
    "growth.byGame":
        "पहले खेले गए गेम के अनुसार",
    "growth.source.link":
        "शेयर लिंक से",
    "growth.source.direct":
        "सीधे",
    "growth.players":
        "खिलाड़ी",
    "growth.empty":
        "अभी कोई डेटा नहीं।",
    "growth.error":
        "वृद्धि के आँकड़े लोड नहीं हुए।",
    "reviewPrompt.text":
        "आपने {game} 3 बार खेला। इसे कितने स्टार देंगे?",
    "reviewPrompt.guest":
        "इस गेम को रेट करने और दूसरों की मदद के लिए साइन इन करें।",
    "reviewPrompt.write":
        "समीक्षा लिखें",
    "nav.pcConsole":
        "PC/कंसोल गेम",
    "pc.title":
        "PC और कंसोल गेम",
    "pc.lead":
        "जिन PC/कंसोल गेम को आप खेल रहे हैं या खेलना चाहते हैं उन्हें ट्रैक करें और खरीदने से पहले दाम तुलना करें।",
    "pc.searchPlaceholder":
        "PC/कंसोल गेम खोजें…",
    "pc.popular":
        "अभी लोकप्रिय",
    "gamepage.foldInfo":
        "विवरण",
    "gamepage.foldAbout":
        "परिचय",
    "gamepage.foldRelated":
        "संबंधित गेम",
    "roadmap.item.4.0.0.title":
        "चरण 1 · तुरंत खेलें, बेहतर बनें, दोस्तों को लाएँ",
    "roadmap.item.4.0.0.description":
        "हर खिलाड़ी के लिए Game9K: खोलें और खेलें, अपनी प्रगति देखें, एक लिंक से दोस्तों को बुलाएँ।",
    "roadmap.item.4.0.0.features.1":
        "1,500+ तुरंत खेलने वाले गेम, गुणवत्ता स्कोर Q से चुने गए",
    "roadmap.item.4.0.0.features.2":
        "रिज़ल्ट कार्ड, रिकॉर्ड और लिंक से दोस्तों को चुनौती",
    "roadmap.item.4.0.0.features.3":
        "रोज़ की चुनौती और आराम वाले दिनों के साथ स्ट्रीक",
    "roadmap.item.4.0.0.features.4":
        "लेवल, XP, बैज और छह कौशलों वाली प्रोफ़ाइल",
    "roadmap.item.4.0.0.features.5":
        "दोस्तों के समूह: साझा स्ट्रीक और लीडरबोर्ड",
    "roadmap.item.4.0.0.features.6":
        "साझा करने लायक कार्ड के साथ साप्ताहिक और सालाना सारांश",
    "roadmap.item.4.0.0.features.7":
        "Zalo से साइन इन; साइन इन करने पर गेस्ट प्रगति बनी रहती है",
    "roadmap.item.4.0.0.features.8":
        "क्रिसमस 2026 इवेंट",
    "roadmap.item.4.0.0.improvements.1":
        "पहले Zalo से साझा; K फ़ैक्टर हर हफ़्ते मापा जाता है",
    "roadmap.item.4.0.0.improvements.2":
        "18 से कम उम्र वालों के लिए हर डिवाइस पर खेलने की समय सीमा",
    "roadmap.item.4.0.0.improvements.3":
        "फ़ोन पर ज़्यादा साफ़: बॉटम शीट, अकॉर्डियन, धीरे-धीरे लोडिंग",
    "roadmap.item.4.0.0.fixes.1":
        "सभी कार्ड और जुए वाले गेम हटाए गए",
    "roadmap.item.5.0.0.title":
        "चरण 2 · गेम स्टूडियो के लिए खुला",
    "roadmap.item.5.0.0.description":
        "वियतनामी स्टूडियो गेम भेजें, आँकड़े देखें और कमाएँ; सपोर्ट करने वालों के लिए Plus प्लान।",
    "roadmap.item.5.0.0.features.1":
        "स्टूडियो पोर्टल: गेम भेजें, Game9K ट्रैफ़िक की कमाई का 65% स्टूडियो को",
    "roadmap.item.5.0.0.features.2":
        "स्टूडियो डैशबोर्ड और शेल्फ़ पर आने से पहले सॉफ़्ट टेस्ट",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: माइलस्टोन के हिसाब से स्टूडियो फ़ंडिंग",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: बिना विज्ञापन और पूरी हिस्ट्री",
    "roadmap.item.5.0.0.features.5":
        "रोज़ की चुनौती के पुश रिमाइंडर (चाहें तो चालू करें)",
    "roadmap.item.5.0.0.improvements.1":
        "कानूनी समीक्षा के बाद लिंक से साथ खेलने वाले रूम",
    "roadmap.item.6.0.0.title":
        "चरण 3 · व्यवसायों के लिए Game9K",
    "roadmap.item.6.0.0.description":
        "चुने हुए गेम कैटलॉग को पार्टनर ऐप्स (वॉलेट, बैंक, टेलीकॉम) में लाना।",
    "roadmap.item.6.0.0.features.1":
        "पहले 1–2 पायलट पार्टनर के लिए व्हाइट-लेबल बिल्ड",
    "roadmap.item.6.0.0.features.2":
        "व्यवसायों के लिए Game9K का सार्वजनिक पेज",
    "about.reasonsTitle":
        "Game9K पर खेलने के 10 कारण",
    "about.reason1Title":
        "मूल रूप से वियतनामी",
    "about.reason1Text":
        "इंटरफ़ेस, खोज और मदद वियतनामी में, साथ में 11 और भाषाएँ।",
    "about.reason2Title":
        "तेज़ गेम पहले",
    "about.reason2Text":
        "लोड समय मापा जाता है और गुणवत्ता स्कोर में गिना जाता है; धीमे गेम नीचे चले जाते हैं।",
    "about.reason3Title":
        "पहले फ़ोन के लिए बना",
    "about.reason3Text":
        "कुछ इंस्टॉल नहीं करना; पेज धीरे-धीरे लोड होते हैं, बड़े बटन और नीचे से खुलने वाले फ़ॉर्म।",
    "about.reason4Title":
        "चुनी हुई शेल्फ़, खुले स्कोर",
    "about.reason4Text":
        "हर गेम का Q स्कोर है; टैप करके देखें कि गेम शेल्फ़ पर क्यों है।",
    "about.reason5Title":
        "अपनी प्रगति देखें",
    "about.reason5Text":
        "लेवल, रिकॉर्ड, छह कौशल, स्ट्रीक और सालाना सारांश — आपके खेले हर गेम से।",
    "about.reason6Title":
        "Zalo से दोस्तों को बुलाएँ",
    "about.reason6Text":
        "रिज़ल्ट कार्ड या चुनौती लिंक भेजें; दोस्तों के समूह में साझा स्ट्रीक और लीडरबोर्ड।",
    "about.reason7Title":
        "हर दिन एक चुनौती",
    "about.reason7Text":
        "रोज़ की चुनौती, आराम वाले दिनों के साथ स्ट्रीक, और क्रिसमस जैसे मौसमी इवेंट।",
    "about.reason8Title":
        "वियतनामी क़ानून के भीतर",
    "about.reason8Text":
        "18 से कम उम्र वालों के लिए समय सीमा; कोई कार्ड गेम नहीं, कोई जुआ नहीं।",
    "about.reason9Title":
        "अभी खेलें, अकाउंट बाद में",
    "about.reason9Text":
        "प्रगति आपके डिवाइस पर सेव होती है; हर डिवाइस पर चाहिए तो Zalo से साइन इन करें।",
    "about.reason10Title":
        "पारदर्शी, क्लिक के बदले पैसा नहीं",
    "about.reason10Text":
        "चयन का फ़ॉर्मूला सार्वजनिक है; रेफ़रल पर नकद इनाम नहीं, बढ़ा-चढ़ाकर यूज़र संख्या नहीं।",
    "adm.tabCuration":
        "गेम समीक्षा",
    "cur.shelf.FEATURED":
        "फ़ीचर्ड",
    "cur.shelf.SHELF":
        "शेल्फ़ पर",
    "cur.shelf.TRIAL":
        "ट्रायल",
    "cur.shelf.HIDDEN":
        "छिपा",
    "cur.shelf.REMOVED":
        "हटाया गया",
    "cur.all":
        "सभी",
    "cur.search":
        "गेम के नाम से खोजें…",
    "cur.snapshot":
        "Q की गणना {date} को",
    "cur.loadError":
        "सूची लोड नहीं हो सकी।",
    "cur.empty":
        "कोई गेम मेल नहीं खाता।",
    "cur.page":
        "पेज {page}/{pages}",
    "cur.prev":
        "पिछला",
    "cur.next":
        "अगला",
    "cur.sessions":
        "{n} लोड / 28 दिन",
    "cur.colShelf":
        "शेल्फ़",
    "cur.colAge":
        "आयु",
    "cur.ageAll":
        "सभी आयु",
    "cur.colSkill1":
        "मुख्य कौशल",
    "cur.colSkill2":
        "दूसरा कौशल",
    "cur.noSkill":
        "कोई नहीं",
    "cur.colPanel":
        "पैनल स्कोर P (0–100)",
    "cur.reason":
        "कारण (एडमिन टीम के लिए)",
    "cur.save":
        "सेव करें",
    "cur.saved":
        "सेव हो गया",
    "cur.error":
        "सेव नहीं हुआ",
    "cur.reasonRequired":
        "गेम छिपाने या हटाने के लिए कारण ज़रूरी है",
};

const ar: Catalogue = {
    "nav.home":
        "الرئيسية",
    "nav.search":
        "بحث",
    "nav.openSearch":
        "فتح البحث",
    "nav.closeSearch":
        "إغلاق البحث",
    "nav.menu":
        "القائمة",
    "nav.searchPlaceholder":
        "ابحث عن الألعاب...",
    "nav.signIn":
        "تسجيل الدخول",
    "nav.language":
        "اللغة",
    "nav.languageChange":
        "تغيير اللغة",
    "theme.enableLight":
        "تفعيل الوضع الفاتح",
    "theme.enableDark":
        "تفعيل الوضع الداكن",
    "footer.navigation":
        "التنقل",
    "footer.legal":
        "قانوني",
    "footer.about":
        "حول",
    "footer.terms":
        "شروط الخدمة",
    "footer.privacy":
        "سياسة الخصوصية",
    "footer.aboutGame9K":
        "حول Game9K",
    "footer.roadmap":
        "خارطة الطريق",
    "footer.rights":
        "جميع الحقوق محفوظة.",
    "footer.poweredBy":
        "بيانات الألعاب مقدمة من",
    "home.title":
        "Game9K",
    "home.trending":
        "الرائج الآن",
    "home.bestOf2024":
        "الأفضل في 2026",
    "home.recentlyReleased":
        "صدر حديثًا",
    "home.comingSoon":
        "قريبًا",
    "home.unavailableTitle":
        "كتالوج الألعاب غير متاح مؤقتًا",
    "home.unavailableText":
        "تعذّر الوصول إلى مزوّد بيانات الألعاب. بقية الموقع تعمل بشكل طبيعي — يُرجى المحاولة بعد بضع دقائق.",
    "games.none":
        "لم يتم العثور على ألعاب",
    "intro.subtitle":
        "**قائمة مهام لألعاب \"تستحق اللعب\"** تملكها بالفعل أو تنوي لعبها لكن لم يتسنَّ لك البدء أو الإنهاء بعد. تساعدك على **إدارة مكتبتك الشخصية** وترتيب أيّ لعبة أولًا وأيّها لاحقًا، حتى لا تشعر بالتشتت ولا يفوتك شيء. تكون مفيدة غالبًا **قبل اللعب أو أثناءه** (تابع التقدم: لم تبدأ، ألعبها الآن، مكتملة، متوقفة مؤقتًا).",
    "intro.joinGamers":
        "انضم إلى مجتمع اللاعبين",
    "intro.openBacklog":
        "افتح قائمة مهامي",
    "intro.f1Title":
        "قائمة ألعابك \"التي تستحق اللعب\"",
    "intro.f1Text":
        "نظّم مجموعتك المتزايدة من الألعاب بسهولة",
    "intro.f2Title":
        "تابع تقدمك",
    "intro.f2Text":
        "راقب رحلتك في اللعب وحالة إنجازك",
    "intro.f3Title":
        "اكتشف الألعاب",
    "intro.f3Text":
        "اعثر على لعبتك المفضلة القادمة من قاعدتنا الواسعة",
    "intro.f4Title":
        "نقاط XP والعائلة",
    "intro.f4Text":
        "اجمع نقاط XP وارتقِ بالمستوى والعب مع أصدقائك في عائلة مشتركة",
    "intro.f5Title":
        "تواصل مع اللاعبين",
    "intro.f5Text":
        "شارك تجاربك في اللعب مع المجتمع",
    "intro.f6Title":
        "تقييمات الألعاب",
    "intro.f6Text":
        "اقرأ واكتب التقييمات لمساعدة اللاعبين الآخرين على القرار",
    "intro.gamesInDatabase":
        "ألعاب الأركيد",
    "intro.priceMonitoring":
        "العب في أي وقت وأي مكان",
    "intro.free":
        "مجانًا",
    "intro.forever":
        "إلى الأبد",
    "signIn.title":
        "مرحبًا بك في Game9K",
    "signIn.join":
        "انضم إلى مجتمع اللاعبين لدينا",
    "signIn.google":
        "تسجيل الدخول باستخدام Google",
    "signIn.discord":
        "تسجيل الدخول باستخدام Discord",
    "signIn.backHome":
        "العودة إلى الرئيسية",
    "signIn.discordUnavailable":
        "لم يتم إعداد Discord على Game9K بعد. الرجاء تسجيل الدخول باستخدام Google.",
    "signIn.failed":
        "فشل تسجيل الدخول. يرجى المحاولة مرة أخرى.",
    "signIn.moreSoon":
        "طرق تسجيل دخول أخرى قريبًا!",
    "signIn.featureProgress":
        "تابع تقدمك في اللعب",
    "signIn.featureDiscover":
        "اكتشف ألعابًا جديدة",
    "signIn.featureShare":
        "شارك رحلتك في اللعب",
    "status.played":
        "مكتملة",
    "status.playing":
        "ألعبها الآن",
    "status.dropped":
        "متوقفة مؤقتًا",
    "status.planToPlay":
        "لم تبدأ",
    "status.set":
        "تعيين كـ",
    "status.remove":
        "انقر لإزالة الحالة",
    "search.title":
        "البحث عن الألعاب",
    "search.placeholder":
        "ابحث عن ألعاب أو أنواع أو مواضيع...",
    "search.button":
        "بحث",
    "search.resultsFor":
        "{count} نتيجة عن ”{term}“",
    "search.searchingFor":
        "لا يزال البحث جارياً عن ”{term}“",
    "search.filtersActive":
        "{count} عامل تصفية نشط",
    "search.filters":
        "عوامل التصفية",
    "search.openFilters":
        "فتح عوامل التصفية",
    "search.applyFilters":
        "تطبيق عوامل التصفية",
    "search.noResultsLine":
        "انتهى البحث — لا ألعاب تطابق ”{term}“ حتى الآن",
    "search.noGamesTitle":
        "لا نتائج حتى الآن",
    "search.noGamesText":
        "لا ألعاب تطابق ”{term}“. جرّب كلمة أخرى أو أزل عوامل التصفية.",
    "search.clear":
        "مسح البحث",
    "search.startTitle":
        "ابدأ البحث",
    "search.startText":
        "أدخل اسم لعبة أو نوعًا أو موضوعًا لاكتشاف ألعاب رائعة.",
    "filters.genres":
        "الأنواع",
    "filters.themes":
        "المواضيع",
    "filters.platforms":
        "المنصات",
    "filters.perspectives":
        "زوايا الرؤية",
    "filters.gameModes":
        "أنماط اللعب",
    "profile.memberSince":
        "عضو منذ {date}",
    "profile.allStatuses":
        "الكل",
    "profile.games":
        "الألعاب",
    "profile.reviews":
        "المراجعات",
    "profile.searchPlaceholder":
        "ابحث عن ألعاب...",
    "profile.noGamesYetTitle":
        "لا توجد ألعاب بعد",
    "profile.noGamesYetText":
        "لم يضف هذا المستخدم أي ألعاب إلى مجموعته بعد.",
    "profile.noGamesFoundTitle":
        "لم يتم العثور على ألعاب",
    "profile.noGamesFoundSearch":
        "لم يتم العثور على ألعاب عن ”{term}“ في {category}.",
    "profile.noGamesInCategory":
        "لا توجد ألعاب في {category} بعد.",
    "profile.loadingGames":
        "جارٍ تحميل الألعاب...",
    "profile.previous":
        "السابق",
    "profile.next":
        "التالي",
    "profile.pageOf":
        "الصفحة {page} من {total}",
    "profile.suspended":
        "الحساب موقوف",
    "profile.suspendedText":
        "تم حظر هذا المستخدم ولا يمكنه الوصول إلى الموقع.",
    "profile.unknown":
        "غير معروف",
    "settings.title":
        "إعدادات الملف الشخصي",
    "settings.displayName":
        "الاسم المعروض",
    "settings.displayNamePlaceholder":
        "أدخل اسمك المعروض",
    "settings.displayNameHelp":
        "هكذا سيظهر اسمك للمستخدمين الآخرين",
    "settings.username":
        "اسم المستخدم",
    "settings.usernamePlaceholder":
        "أدخل اسم المستخدم",
    "settings.usernameAvailable":
        "اسم المستخدم متاح",
    "settings.usernameTaken":
        "اسم المستخدم مستخدم بالفعل",
    "settings.usernameHelp":
        "يجب أن يكون بين 3 و255 حرفًا. يُسمح بالحروف والأرقام والشرطة السفلية (_) والشرطة (-) فقط. بدون مسافات.",
    "settings.bio":
        "نبذة",
    "settings.bioPlaceholder":
        "أخبر الآخرين عن نفسك...",
    "settings.bioCounter":
        "{count}/500 حرف",
    "settings.publicProfile":
        "اجعل ملفي الشخصي عامًا",
    "settings.publicProfileHelp":
        "عند التفعيل، يمكن للمستخدمين الآخرين رؤية ملفك الشخصي ومجموعة ألعابك",
    "settings.publicReviews":
        "اجعل جميع مراجعاتي علنية",
    "settings.publicReviewsHelp":
        "عند التشغيل يمكن للآخرين قراءة المراجعات التي تكتبها في صفحات الألعاب، وعند الإيقاف لا يراها إلا أنت والمشرفون — بغض النظر عن إعداد الملف الشخصي أعلاه.",
    "settings.save":
        "حفظ التغييرات",
    "settings.saving":
        "جارٍ الحفظ...",
    "settings.loading":
        "جارٍ التحميل...",
    "settings.updated":
        "تم تحديث الملف الشخصي بنجاح!",
    "settings.updateFailed":
        "فشل تحديث الملف الشخصي",
    "settings.updateError":
        "حدث خطأ أثناء تحديث ملفك الشخصي",
    "settings.invalidUsername":
        "صيغة اسم المستخدم غير صالحة",
    "settings.invalidResponse":
        "خطأ في الخادم: صيغة استجابة غير صالحة",
    "error.title":
        "حدث خطأ ما!",
    "error.text":
        "واجهنا خطأً غير متوقع: {name}",
    "error.retry":
        "إعادة المحاولة",
    "error.or":
        "أو",
    "error.home":
        "العودة إلى الرئيسية",
    "notFound.title":
        "404 - الصفحة غير موجودة",
    "notFound.text":
        "عذرًا، لم نتمكن من العثور على الصفحة التي تبحث عنها.",
    "roadmap.title":
        "خطة تطوير Game9K",
    "roadmap.subtitle":
        "تابع تطور Game9K عبر تحديثاتنا الزمنية. من الإصدار الأول إلى الميزات القادمة.",
    "roadmap.statusCompleted":
        "مكتمل",
    "roadmap.statusInProgress":
        "قيد التنفيذ",
    "roadmap.statusPlanned":
        "مخطط له",
    "roadmap.categoryMajor":
        "رئيسي",
    "roadmap.categoryMinor":
        "ثانوي",
    "roadmap.categoryPatch":
        "إصلاح",
    "roadmap.newFeatures":
        "ميزات جديدة",
    "roadmap.improvements":
        "تحسينات",
    "roadmap.fixes":
        "إصلاحات",
    "roadmap.contribute":
        "تريد المساهمة في تطوير Game9K؟",
    "roadmap.item.3.0.0.title":
        "مزايا قادمة",
    "roadmap.item.3.0.0.description":
        "مزايا مخطّطة للإصدار الرئيسي القادم.",
    "roadmap.item.3.0.0.features.1":
        "ميزات اجتماعية ونظام أصدقاء",
    "roadmap.item.3.0.0.features.2":
        "تصدير قائمة ألعابك \"التي تستحق اللعب\"",
    "roadmap.item.3.0.0.features.3":
        "نظام إنجازات مخصّصة",
    "roadmap.item.3.0.0.features.4":
        "التكامل مع مزيد من منصّات الألعاب",
    "roadmap.item.3.0.0.features.5":
        "تحليلات وإحصاءات متقدّمة",
    "roadmap.item.3.0.0.features.6":
        "نظام وسوم مخصّصة",
    "roadmap.item.3.0.0.features.7":
        "اقتراحات ألعاب حسب تفضيلاتك",
    "roadmap.item.3.0.0.features.8":
        "نظام XP/HP وسلسلة الأيام (التلعيب)",
    "roadmap.item.3.0.0.features.9":
        "ركن العائلة: عرض للوالدين يواكب تقدم اللاعب",
    "roadmap.item.3.0.0.improvements.1":
        "لوحة مستخدم أكثر تخصيصًا",
    "roadmap.item.3.0.0.improvements.2":
        "تجربة أفضل على الهاتف",
    "roadmap.item.3.0.0.improvements.3":
        "تصفية وبحث متقدّمان",
    "roadmap.item.2.0.0.title":
        "إعادة بناء المنصّة بالكامل",
    "roadmap.item.2.0.0.description":
        "تصميم جديد شامل وتوسيع للمزايا، مع إدارة كاملة للمستخدمين ونظام تقييمات.",
    "roadmap.item.2.0.0.features.1":
        "إعادة تصميم كاملة بواجهة حديثة",
    "roadmap.item.2.0.0.features.2":
        "نظام تقييمات متقدّم مع نصوص وتقييم من ١ إلى ٥ نجوم",
    "roadmap.item.2.0.0.features.3":
        "لوحة إدارة كاملة",
    "roadmap.item.2.0.0.features.4":
        "نظام إبلاغ عن التقييمات والملفات الشخصية",
    "roadmap.item.2.0.0.features.5":
        "طرق دخول جديدة: Discord وSteam",
    "roadmap.item.2.0.0.features.6":
        "ملف شخصي مع نبذة وإعدادات خصوصية",
    "roadmap.item.2.0.0.features.7":
        "خيار ملف شخصي عام أو خاص",
    "roadmap.item.2.0.0.features.8":
        "سجل التقييمات داخل الملف الشخصي",
    "roadmap.item.2.0.0.features.9":
        "نظام تذاكر للمشرفين لمعالجة الإبلاغات",
    "roadmap.item.2.0.0.features.10":
        "نظام حظر وتعليق المستخدمين",
    "roadmap.item.2.0.0.features.11":
        "تحديث شروط الخدمة وسياسة الخصوصية",
    "roadmap.item.2.0.0.features.12":
        "صفحة خارطة طريق جديدة لمتابعة التطوّر",
    "roadmap.item.2.0.0.improvements.1":
        "نظام قائمة مهام مبسّط بأربع حالات فقط",
    "roadmap.item.2.0.0.improvements.2":
        "اختيار حالة اللعبة بخطوات أقل",
    "roadmap.item.2.0.0.improvements.3":
        "تغيير الحالة من بطاقة اللعبة دون فتح صفحتها",
    "roadmap.item.2.0.0.improvements.4":
        "ملف شخصي مُعاد تصميمه بخيارات تعديل أوسع",
    "roadmap.item.2.0.0.improvements.5":
        "صفحة رئيسية أفضل للمستخدمين الجدد",
    "roadmap.item.2.0.0.improvements.6":
        "تنقّل وتجربة استخدام أفضل",
    "roadmap.item.2.0.0.improvements.7":
        "توافق أفضل مع الهاتف",
    "roadmap.item.2.0.0.improvements.8":
        "تحسين الأداء وأوقات التحميل",
    "roadmap.item.2.0.0.fixes.1":
        "إصلاح عدة تفاوتات في الواجهة",
    "roadmap.item.2.0.0.fixes.2":
        "إصلاح حالات الدخول الحدّية",
    "roadmap.item.2.0.0.fixes.3":
        "تحسين معالجة الأخطاء ورسائل المستخدم",
    "roadmap.item.2.0.0.fixes.4":
        "تحسين قاعدة البيانات",
    "roadmap.item.1.0.0.title":
        "إصدار مقارنة الأسعار الفورية",
    "roadmap.item.1.0.0.description":
        "الإصدار الرسمي مع مقارنة أسعار فورية وتحسينات واضحة في التجربة.",
    "roadmap.item.1.0.0.features.1":
        "نظام مقارنة أسعار فورية",
    "roadmap.item.1.0.0.features.2":
        "إشعارات النجاح والأخطاء",
    "roadmap.item.1.0.0.features.3":
        "صورة مستخدم افتراضية",
    "roadmap.item.1.0.0.features.4":
        "جلب بيانات المستخدم من الخادم",
    "roadmap.item.1.0.0.improvements.1":
        "نافذة تحديث حالة اللعبة أوضح",
    "roadmap.item.1.0.0.improvements.2":
        "تحسينات في الملف الشخصي وقائمة المستخدم",
    "roadmap.item.1.0.0.improvements.3":
        "أداء أفضل بجلب البيانات من الخادم",
    "roadmap.item.1.0.0.fixes.1":
        "تنظيف ملفات غير ضرورية",
    "roadmap.item.1.0.0.fixes.2":
        "إصلاحات في الواجهة والتوافق مع الشاشات",
    "roadmap.item.beta-6.title":
        "الجوانب القانونية والسياسات",
    "roadmap.item.beta-6.description":
        "إضافة الصفحات القانونية وسياسات الخصوصية.",
    "roadmap.item.beta-6.features.1":
        "شروط الخدمة",
    "roadmap.item.beta-6.features.2":
        "سياسة الخصوصية",
    "roadmap.item.beta-6.features.3":
        "معلومات المطوّر في التذييل",
    "roadmap.item.beta-6.improvements.1":
        "بنية تنقّل أوضح للصفحات القانونية",
    "roadmap.item.beta-6.improvements.2":
        "استكمال معلومات التذييل",
    "roadmap.item.beta-5.title":
        "نظام إدارة الألعاب",
    "roadmap.item.beta-5.description":
        "تنفيذ كامل لنظام إدارة حالات الألعاب.",
    "roadmap.item.beta-5.features.1":
        "واجهة برمجية لجلب حالة لعبة حسب المستخدم",
    "roadmap.item.beta-5.features.2":
        "تكامل بيانات IGDB في قوائم الألعاب",
    "roadmap.item.beta-5.features.3":
        "مكوّن بطاقة لعبة قابل لإعادة الاستخدام",
    "roadmap.item.beta-5.features.4":
        "نظام ترقيم صفحات لقوائم الألعاب",
    "roadmap.item.beta-5.improvements.1":
        "تحسين حدّ الطلبات (٦٠ طلبًا في الدقيقة)",
    "roadmap.item.beta-5.improvements.2":
        "تنظيم أفضل للمكوّنات",
    "roadmap.item.beta-5.fixes.1":
        "إصلاحات النشر وإعداد الصور",
    "roadmap.item.beta-5.fixes.2":
        "تحسين استعلامات قاعدة البيانات",
    "roadmap.item.beta-4.title":
        "نظام الملف الشخصي",
    "roadmap.item.beta-4.description":
        "تنفيذ كامل لنظام الملفات الشخصية.",
    "roadmap.item.beta-4.features.1":
        "صفحات الملف الشخصي",
    "roadmap.item.beta-4.features.2":
        "نظام اسم مستخدم فريد",
    "roadmap.item.beta-4.features.3":
        "صفحة رئيسية مخصّصة",
    "roadmap.item.beta-4.features.4":
        "صفحة إعدادات المستخدم",
    "roadmap.item.beta-4.improvements.1":
        "واجهة دخول أفضل",
    "roadmap.item.beta-4.improvements.2":
        "تجربة تنقّل أفضل",
    "roadmap.item.beta-4.fixes.1":
        "إصلاحات بناء صفحة الإعدادات",
    "roadmap.item.beta-4.fixes.2":
        "التحقّق من الدخول في جميع المسارات",
    "roadmap.item.beta-3.title":
        "الانتقال إلى Prisma",
    "roadmap.item.beta-3.description":
        "نقل نظام قاعدة البيانات بالكامل إلى Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "تكامل كامل مع Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "مخطّط قاعدة بيانات محسّن",
    "roadmap.item.beta-3.features.3":
        "محوّلات NextAuth.js مع Prisma",
    "roadmap.item.beta-3.improvements.1":
        "إدارة أفضل لاتصالات قاعدة البيانات",
    "roadmap.item.beta-3.improvements.2":
        "استعلامات محسّنة للأداء",
    "roadmap.item.beta-3.fixes.1":
        "إصلاحات نشر Prisma",
    "roadmap.item.beta-3.fixes.2":
        "التحقّق من الدخول في الواجهات البرمجية",
    "roadmap.item.beta-2.title":
        "تحسينات الأداء والواجهة",
    "roadmap.item.beta-2.description":
        "تحسين الأداء وتطوير واجهة الاستخدام.",
    "roadmap.item.beta-2.improvements.1":
        "استبدال وسوم img بـ Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "مكوّن أفضل للنتائج الفارغة",
    "roadmap.item.beta-2.improvements.3":
        "تحسين اتصال قاعدة البيانات",
    "roadmap.item.beta-2.fixes.1":
        "إصلاحات النشر وإعداد وسيط IGDB",
    "roadmap.item.beta-2.fixes.2":
        "تعبئة حالة اللعبة تلقائيًا في النافذة",
    "roadmap.item.beta-1.title":
        "أول إصدار تجريبي",
    "roadmap.item.beta-1.description":
        "أول إصدار تجريبي من Game9K مع دخول وتنقّل أساسيين.",
    "roadmap.item.beta-1.features.1":
        "دخول أساسي عبر Google OAuth",
    "roadmap.item.beta-1.features.2":
        "شريط تنقّل متجاوب",
    "roadmap.item.beta-1.features.3":
        "بحث عن الألعاب متكامل مع IGDB API",
    "roadmap.item.beta-1.features.4":
        "صفحة تفاصيل اللعبة",
    "roadmap.item.beta-1.features.5":
        "نظام تحديث حالة اللعبة",
    "about.title":
        "حول Game9K",
    "about.subtitle":
        "بوابة ألعاب فورية للجميع: افتح والعب، شاهد تقدّمك، وادعُ أصدقاءك.",
    "about.missionTitle":
        "مهمتنا",
    "about.missionP1":
        "يختار Game9K أفضل ألعاب الويب لتلعبها فورًا على الهاتف أو الحاسوب، دون تثبيت ودون حساب.",
    "about.missionP2":
        "كل جولة محسوبة: أرقامك وسلسلتك ومهاراتك تنمو عبر كل الألعاب، ورابط واحد يكفي لدعوة أصدقائك.",
    "about.communityTitle":
        "بمحرّك المجتمع",
    "about.communityP1":
        "لكن Game9K أكثر من مجرد أداة شخصية؛ فهو منصة يقودها المجتمع، بناها لاعبون للاعبين.",
    "about.communityP2":
        "سواء كنت تبحث عن ألعاب جديدة، أو تصنيف مجموعتك الحالية، أو مشاركة قوائم ألعابك مع الأصدقاء، فإن Game9K يلبي حاجتك. هدفنا جمع اللاعبين معًا، وخلق مساحة تشارك فيها تجاربك وتكتشف تجارب جديدة.",
    "about.offerTitle":
        "ما نقدمه",
    "about.offer1Title":
        "إدارة الألعاب",
    "about.offer1Text":
        "نظّم مجموعتك مع تتبّع حالات مخصّص ومراقبة التقدم وتصنيفات شخصية.",
    "about.offer2Title":
        "الاكتشاف",
    "about.offer2Text":
        "استكشف آلاف الألعاب عبر عوامل تصفية بحث متقدمة وألعاب رائجة وتوصيات مخصّصة.",
    "about.offer3Title":
        "المجتمع",
    "about.offer3Text":
        "تواصل مع زملاء اللاعبين، وشارك رحلتك، واكتشف ألعابًا جديدة عبر ميزات المجتمع.",
    "about.offer4Title":
        "متعدد المنصات",
    "about.offer4Text":
        "افتح مكتبتك من أي مكان بتصميمنا المتجاوب الذي يعمل على جميع الأجهزة.",
    "about.futureTitle":
        "نظرة إلى المستقبل",
    "about.futureP1":
        "في المرحلة التالية ينفتح Game9K على استوديوهات الألعاب الفيتنامية: تقديم الألعاب ورؤية الأرقام الحقيقية والحصول على معظم الإيرادات.",
    "about.futureP2":
        "الخطة كاملة في صفحة خارطة الطريق. استمتع باللعب!",
    "about.contactTitle":
        "تواصل معنا",
    "about.contactText":
        "لديك اقتراحات أو ملاحظات أو تريد إلقاء التحية فقط؟ يسعدنا أن نسمع منك!",
    "about.contactButton":
        "اتصل بنا",
    "nav.profile":
        "الملف الشخصي",
    "nav.settings":
        "الإعدادات",
    "nav.adminPanel":
        "لوحة الإدارة",
    "nav.logout":
        "تسجيل الخروج",
    "settings.steamAccount":
        "حساب Steam",
    "settings.steamLinked":
        "تم ربط Steam بنجاح.",
    "settings.steamNotLinkedText":
        "اربط حساب Steam لتسجيل الدخول عبر Steam واستخدام الميزات المرتبطة به.",
    "settings.steamLink":
        "ربط Steam",
    "settings.steamUnlink":
        "إلغاء ربط Steam",
    "settings.steamUnlinked":
        "تم إلغاء ربط Steam بنجاح.",
    "settings.steamLinkFailed":
        "تعذّر ربط حساب Steam.",
    "settings.steamLinkError":
        "خطأ غير متوقع أثناء ربط Steam.",
    "settings.steamUnlinkFailed":
        "تعذّر إلغاء ربط Steam.",
    "settings.steamUnlinkError":
        "خطأ غير متوقع أثناء إلغاء ربط Steam.",
    "settings.steamAlreadyLinked":
        "حساب Steam هذا مرتبط بالفعل بحساب آخر.",
    "gameinfo.ratings":
        "التقييمات",
    "gameinfo.igdbCommunity":
        "مجتمع IGDB",
    "gameinfo.igdbCritics":
        "نقّاد IGDB",
    "gameinfo.igdbRating":
        "تقييم IGDB",
    "gameinfo.userReviews":
        "مراجعات اللاعبين",
    "gameinfo.gameDetails":
        "تفاصيل اللعبة",
    "gameinfo.genres":
        "الأنواع",
    "gameinfo.themes":
        "المواضيع",
    "gameinfo.perspective":
        "زاوية الرؤية",
    "gameinfo.gameModes":
        "أنماط اللعب",
    "gameinfo.releaseDate":
        "تاريخ الإصدار",
    "gameinfo.platforms":
        "المنصات",
    "gameinfo.languageSupport":
        "دعم اللغات",
    "gameinfo.filterLanguages":
        "تصفية اللغات...",
    "gameinfo.noLanguages":
        "لم يتم العثور على لغات.",
    "gameinfo.involvedCompanies":
        "الشركات المشاركة",
    "gameinfo.developer":
        "تطوير",
    "gameinfo.porting":
        "نقل",
    "gameinfo.publisher":
        "نشر",
    "gameinfo.supporting":
        "دعم",
    "gameinfo.shareThisGame":
        "شارك هذه اللعبة",
    "gamepage.summary":
        "ملخص",
    "gamepage.story":
        "القصة",
    "gamepage.bestDeals":
        "أفضل العروض",
    "gamepage.viewAllDeals":
        "عرض كل العروض ({count})",
    "gamepage.expandedGames":
        "ألعاب موسّعة",
    "gamepage.expansions":
        "التوسعات",
    "gamepage.dlcs":
        "إضافات",
    "gamepage.bundles":
        "الحزم",
    "gamepage.remakes":
        "إعادة الصنع",
    "gamepage.remasters":
        "النسخ المحسّنة",
    "gamepage.parentGame":
        "اللعبة الأصلية",
    "gamepage.standaloneExpansions":
        "توسعات مستقلة",
    "gamepage.forks":
        "ألعاب مشتقة",
    "gamepage.similarGames":
        "ألعاب مشابهة",
    "reviews.title":
        "المراجعات",
    "reviews.count":
        "{count} مراجعة لهذه اللعبة",
    "reviews.write":
        "اكتب مراجعة",
    "reviews.loginToWrite":
        "سجّل الدخول لكتابة مراجعة",
    "reviews.emptyTitle":
        "كن أول من يكتب مراجعة!",
    "reviews.emptyText":
        "شارك رأيك وساعد اللاعبين الآخرين على اكتشاف هذه اللعبة.",
    "reviews.loadingTitle":
        "جارٍ تحميل المراجعات",
    "reviews.loadingText":
        "جارٍ إحضار أحدث المراجعات...",
    "reviews.errorTitle":
        "خطأ في تحميل المراجعات",
    "reviews.tryAgain":
        "إعادة المحاولة",
    "reviews.noneTitle":
        "لا توجد مراجعات بعد",
    "reviews.noneText":
        "لم يكتب {username} أي مراجعة بعد.",
    "reviews.updating":
        "جارٍ التحديث...",
    "reviews.sortDate":
        "التاريخ",
    "reviews.sortRating":
        "التقييم",
    "reviews.pageOf":
        "الصفحة {page} من {total}",
    "reviews.previous":
        "السابق",
    "reviews.next":
        "التالي",
    "reviews.edited":
        "معدّلة",
    "reviews.noText":
        "لا يوجد نص للمراجعة",
    "review.edit":
        "تعديل",
    "review.delete":
        "حذف",
    "review.deleteAsAdmin":
        "حذف كمسؤول",
    "review.report":
        "إبلاغ",
    "review.ban":
        "حظر",
    "review.deleteTitle":
        "حذف المراجعة",
    "review.cannotUndo":
        "لا يمكن التراجع عن هذا الإجراء",
    "review.deleteConfirm":
        "هل تريد بالتأكيد حذف هذه المراجعة؟ هذا الإجراء دائم ولا يمكن التراجع عنه.",
    "review.deleteConfirmAdmin":
        "هل تريد بالتأكيد حذف هذه المراجعة بصفتك مسؤولًا؟ هذا الإجراء دائم ولا يمكن التراجع عنه.",
    "review.showLess":
        "عرض أقل",
    "review.showMore":
        "عرض المزيد",
    "review.reportTitle":
        "الإبلاغ عن مراجعة",
    "review.reportSubtitle":
        "أخبرنا لماذا هذه المراجعة غير لائقة أو مسيئة.",
    "review.reportReason":
        "السبب",
    "review.reportPlaceholder":
        "صف المشكلة (مثل التحرش، خطاب الكراهية، الرسائل المزعجة...)",
    "review.reportSubmitted":
        "تم إرسال الإبلاغ. شكرًا لمساعدتك في الحفاظ على أمان المجتمع.",
    "review.reportSubmit":
        "إرسال الإبلاغ",
    "review.reporting":
        "جارٍ الإرسال...",
    "review.banTitle":
        "حظر مستخدم",
    "review.banPermanent":
        "هذا الإجراء دائم",
    "review.banConfirm":
        "هل تريد بالتأكيد حظر المستخدم {name}؟ سيمنع هذا الإجراء المستخدم من الوصول إلى أي وظيفة في الموقع.",
    "review.banReasonLabel":
        "سبب الحظر:",
    "review.banReasonPlaceholder":
        "اكتب سبب الحظر...",
    "review.banning":
        "جارٍ الحظر...",
    "review.banAction":
        "حظر المستخدم",
    "review.banFailed":
        "تعذّر حظر المستخدم",
    "review.counter":
        "{count}/500 حرف",
    "reviewform.editTitle":
        "تعديل المراجعة",
    "reviewform.writeTitle":
        "كتابة مراجعة",
    "reviewform.editSubtitle":
        "حدّث رأيك في هذه اللعبة",
    "reviewform.writeSubtitle":
        "شارك رأيك في هذه اللعبة",
    "reviewform.ratingLabel":
        "التقييم *",
    "reviewform.opinionLabel":
        "رأيك (اختياري)",
    "reviewform.opinionPlaceholder":
        "شارك رأيك في هذه اللعبة... (بحد أقصى 2000 حرف)",
    "reviewform.opinionHelp":
        "صف ما أعجبك أو لم يعجبك: أسلوب اللعب، الرسوميات، القصة...",
    "reviewform.publish":
        "نشر المراجعة",
    "reviewform.update":
        "تحديث المراجعة",
    "reviewform.saving":
        "جارٍ الحفظ...",
    "reviewform.selectRating":
        "يرجى اختيار تقييم.",
    "share.text":
        "ألقِ نظرة على {title} على Game9K!",
    "share.twitter":
        "شارك على Twitter",
    "share.facebook":
        "شارك على Facebook",
    "share.reddit":
        "شارك على Reddit",
    "share.whatsapp":
        "شارك على WhatsApp",
    "share.copy":
        "نسخ الرابط",
    "share.copied":
        "تم نسخ الرابط",
    "errors.gameNotFoundTitle":
        "عذرًا! لم يتم العثور على اللعبة",
    "errors.gameNotFoundText":
        "عذرًا، لم نتمكن من العثور على اللعبة التي تبحث عنها.",
    "errors.userNotFoundTitle":
        "عذرًا! لم يتم العثور على المستخدم",
    "errors.userNotFoundText":
        "عذرًا، لم نتمكن من العثور على المستخدم الذي تبحث عنه.",
    "errors.privateProfileTitle":
        "ملف شخصي خاص",
    "errors.privateProfileText":
        "هذا الملف الشخصي خاص ولا يمكن عرضه.",
    "banned.title":
        "الحساب موقوف",
    "banned.text":
        "تم إيقاف حسابك بسبب مخالفة شروط الاستخدام. لا يمكنك الوصول إلى أي وظيفة في الموقع.",
    "banned.contact":
        "إذا كنت تعتقد أن هذا خطأ، فتواصل مع فريق الدعم.",
    "banned.signOut":
        "تسجيل الخروج",
    "adminView.title":
        "عرض المسؤول: هذا ملف شخصي خاص",
    "adminView.text":
        "بصفتك مسؤولًا، يمكنك عرض جميع الملفات الشخصية بغض النظر عن إعدادات الخصوصية.",
    "legal.navTerms":
        "شروط الخدمة",
    "legal.navPrivacy":
        "سياسة الخصوصية",
    "cancel":
        "إلغاء",
    "review.close":
        "إغلاق",
    "reviews.errorCreating":
        "خطأ في إنشاء المراجعة",
    "reviews.errorUpdating":
        "خطأ في تحديث المراجعة",
    "reviews.errorDeleting":
        "خطأ في حذف المراجعة",
    "reviews.pageLabel":
        "الصفحة",
    "reviews.pageOfTail":
        "من {total}",
    "modal.trackProgress":
        "تابع تقدمك",
    "modal.trackSubtitle":
        "سجّل تاريخك مع هذه اللعبة!",
    "modal.status":
        "الحالة",
    "modal.update":
        "تحديث الحالة",
    "modal.updating":
        "جارٍ التحديث...",
    "modal.updateSuccess":
        "تم تحديث حالة اللعبة بنجاح",
    "modal.updateFailed":
        "تعذّر تحديث حالة اللعبة. يرجى المحاولة مرة أخرى.",
    "adm.pageTitle":
        "لوحة الإدارة",
    "adm.pageSubtitle":
        "إدارة المستخدمين والمراجعات وإعدادات النظام",
    "adm.tabUsers":
        "إدارة المستخدمين",
    "adm.tabReviews":
        "إدارة المراجعات",
    "adm.tabReports":
        "الإبلاغات",
    "adm.tabStats":
        "إحصاءات النظام",
    "adm.tabSecurity":
        "إعدادات الأمان",
    "adm.tabAudit":
        "سجلات التدقيق",
    "adm.loading":
        "جارٍ التحميل...",
    "adm.searchUsers":
        "ابحث عن مستخدمين...",
    "adm.allRoles":
        "كل الأدوار",
    "adm.roleUsers":
        "المستخدمون",
    "adm.roleAdmins":
        "المسؤولون",
    "adm.allStatus":
        "كل الحالات",
    "adm.statusActive":
        "نشط",
    "adm.statusBanned":
        "محظور",
    "adm.usersFound":
        "تم العثور على {count} مستخدمًا",
    "adm.adminBadge":
        "مسؤول",
    "adm.bannedBadge":
        "محظور",
    "adm.joined":
        "انضم {when}",
    "adm.reviewsCount":
        "{count} مراجعة",
    "adm.gamesCount":
        "{count} لعبة",
    "adm.banUser":
        "حظر المستخدم",
    "adm.unbanUser":
        "إلغاء الحظر",
    "adm.banTitle":
        "حظر مستخدم",
    "adm.banWillBan":
        "سيؤدي هذا إلى حظر {name} نهائيًا",
    "adm.banReasonLabel":
        "سبب الحظر:",
    "adm.banReasonPlaceholder":
        "أدخل سبب حظر هذا المستخدم...",
    "adm.banning":
        "جارٍ الحظر...",
    "adm.searchReviews":
        "ابحث في المراجعات...",
    "adm.allRatings":
        "كل التقييمات",
    "adm.stars":
        "{count} نجوم",
    "adm.allReviews":
        "كل المراجعات",
    "adm.edited":
        "معدّلة",
    "adm.original":
        "أصلية",
    "adm.reviewsFound":
        "تم العثور على {count} مراجعة",
    "adm.reviewForGame":
        "مراجعة للعبة رقم:",
    "adm.deleteReview":
        "حذف المراجعة",
    "adm.reports":
        "الإبلاغات",
    "adm.filterAll":
        "الكل",
    "adm.filterPending":
        "قيد الانتظار",
    "adm.filterResolved":
        "تم حلها",
    "adm.filterDismissed":
        "تم تجاهلها",
    "adm.colReporter":
        "المُبلِّغ",
    "adm.colTarget":
        "الهدف",
    "adm.colReportedUser":
        "المستخدم المُبلَّغ عنه",
    "adm.colReason":
        "السبب",
    "adm.colStatus":
        "الحالة",
    "adm.colCreated":
        "تاريخ الإنشاء",
    "adm.colNotes":
        "ملاحظات",
    "adm.colActions":
        "الإجراءات",
    "adm.noReports":
        "لا توجد إبلاغات",
    "adm.openTarget":
        "فتح الهدف ↗",
    "adm.viewNotes":
        "عرض الملاحظات",
    "adm.resolve":
        "حل",
    "adm.dismiss":
        "تجاهل",
    "adm.total":
        "الإجمالي: {count}",
    "adm.prev":
        "السابق",
    "adm.next":
        "التالي",
    "adm.pageOf":
        "الصفحة {page} / {total}",
    "adm.resolveReport":
        "حل الإبلاغ",
    "adm.dismissReport":
        "تجاهل الإبلاغ",
    "adm.addNotes":
        "أضف ملاحظات اختيارية لتوثيق قرارك.",
    "adm.resolutionNotes":
        "ملاحظات الحل",
    "adm.resolutionPlaceholder":
        "صف الإجراء المتخذ أو أضف سياقًا (اختياري)",
    "adm.charsCounter":
        "{count}/1000 حرف",
    "adm.saving":
        "جارٍ الحفظ...",
    "adm.notesTitle":
        "ملاحظات الحل",
    "adm.notesSubtitle":
        "يقدّمها المشرف عند الحل أو التجاهل.",
    "adm.close":
        "إغلاق",
    "adm.reportResolved":
        "تم حل الإبلاغ بنجاح",
    "adm.reportDismissed":
        "تم تجاهل الإبلاغ بنجاح",
    "adm.reportUpdateFailed":
        "تعذّر تحديث الإبلاغ",
    "adm.statsTitle":
        "إحصاءات النظام",
    "adm.statsSubtitle":
        "نظرة عامة على نشاط المنصة وتفاعل المستخدمين",
    "adm.statsFailed":
        "تعذّر تحميل الإحصاءات",
    "adm.totalUsers":
        "إجمالي المستخدمين",
    "adm.registeredUsers":
        "المستخدمون المسجلون",
    "adm.activeUsers":
        "المستخدمون النشطون",
    "adm.nonBanned":
        "مستخدمون غير محظورين",
    "adm.bannedUsers":
        "المستخدمون المحظورون",
    "adm.suspendedAccounts":
        "حسابات موقوفة",
    "adm.totalReviews":
        "إجمالي المراجعات",
    "adm.allReviewsLabel":
        "كل المراجعات",
    "adm.gamesTracked":
        "الألعاب المتتبَّعة",
    "adm.gamesWithStatus":
        "ألعاب لها حالة",
    "adm.averageRating":
        "متوسط التقييم",
    "adm.overallRating":
        "التقييم العام",
    "adm.reviewsThisMonth":
        "مراجعات هذا الشهر",
    "adm.newReviews":
        "مراجعات جديدة",
    "adm.newUsersThisMonth":
        "مستخدمون جدد هذا الشهر",
    "adm.recentRegistrations":
        "تسجيلات حديثة",
    "adm.userActivity":
        "نشاط المستخدمين",
    "adm.activeVsBanned":
        "النشطون مقابل المحظورين",
    "adm.percentActive":
        "{value}% نشط",
    "adm.reviewActivity":
        "نشاط المراجعات",
    "adm.reviewsPerUser":
        "مراجعات لكل مستخدم",
    "adm.avgSuffix":
        "متوسط",
    "adm.monthlyGrowth":
        "النمو الشهري",
    "adm.reviewsAdded":
        "+{count} مراجعة",
    "adm.securityTitle":
        "إعدادات الأمان",
    "adm.securitySubtitle":
        "راقب ميزات الأمان وأدرها واختبر آليات الحماية",
    "adm.activeFeatures":
        "ميزات الأمان المفعّلة",
    "adm.securityTests":
        "اختبارات الأمان",
    "adm.expected":
        "المتوقع:",
    "adm.runTest":
        "تشغيل الاختبار",
    "adm.testing":
        "جارٍ الاختبار...",
    "adm.recommendations":
        "توصيات الأمان",
    "adm.f1Title":
        "الحماية من XSS",
    "adm.f1Desc":
        "تنقية كل المحتوى الذي ينشئه المستخدمون باستخدام DOMPurify",
    "adm.f2Title":
        "التحقق من المدخلات",
    "adm.f2Desc":
        "تحقق من جانب الخادم باستخدام مخططات Zod",
    "adm.f3Title":
        "التحكم بالوصول حسب الدور",
    "adm.f3Desc":
        "إجراءات للمسؤول فقط مع تحقق من جانب الخادم",
    "adm.f4Title":
        "نظام حظر المستخدمين",
    "adm.f4Desc":
        "إيقاف كامل للحساب مع تنظيف البيانات",
    "adm.f5Title":
        "تنقية المحتوى",
    "adm.f5Desc":
        "إزالة تلقائية لـ HTML/JavaScript الخطِرة",
    "adm.f6Title":
        "إدارة الجلسات",
    "adm.f6Desc":
        "مصادقة آمنة باستخدام NextAuth.js",
    "adm.featureStatus":
        "مفعّل",
    "adm.t1Name":
        "حقن سكربت XSS",
    "adm.t1Desc":
        "اختبار حقن وسم <script>",
    "adm.t1Expected":
        "محجوب ومنقّى",
    "adm.t2Name":
        "بروتوكول JavaScript",
    "adm.t2Desc":
        "اختبار بروتوكول javascript: في الروابط",
    "adm.t2Expected":
        "البروتوكول محذوف",
    "adm.t3Name":
        "معالِجات الأحداث",
    "adm.t3Desc":
        "اختبار معالِجات onclick و onerror",
    "adm.t3Expected":
        "المعالِجات محذوفة",
    "adm.t4Name":
        "حقن iframe",
    "adm.t4Desc":
        "اختبار حقن وسم iframe",
    "adm.t4Expected":
        "وسم iframe محذوف",
    "adm.testPassed":
        "نجح الاختبار! المحتوى المنقّى: {content}",
    "adm.testFailed":
        "فشل الاختبار: {error}",
    "adm.testError":
        "خطأ أثناء تشغيل اختبار الأمان",
    "adm.r1Title":
        "تدقيق أمني دوري",
    "adm.r1Desc":
        "أجرِ مراجعات أمنية واختبارات اختراق دورية",
    "adm.r2Title":
        "مراقبة نشاط المستخدمين",
    "adm.r2Desc":
        "تتبّع الأنماط المريبة والسلوك غير المعتاد",
    "adm.r3Title":
        "إبقاء التبعيات محدّثة",
    "adm.r3Desc":
        "حدّث كل الحزم والتبعيات بانتظام",
    "adm.r4Title":
        "استراتيجية النسخ الاحتياطي",
    "adm.r4Desc":
        "طبّق نسخًا احتياطيًا دوريًا لقاعدة البيانات وخطط التعافي من الكوارث",
    "adm.auditTitle":
        "سجلات التدقيق",
    "adm.auditSubtitle":
        "اطّلع على كل إجراءات المسؤولين لأغراض الأمان والامتثال",
    "adm.filterByAction":
        "تصفية حسب الإجراء...",
    "adm.filterByAdminId":
        "تصفية حسب معرّف المسؤول (صيغة UUID)...",
    "adm.invalidUuid":
        "صيغة UUID غير صالحة. المتوقع: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "كل الأنواع",
    "adm.typeUser":
        "مستخدم",
    "adm.typeReview":
        "مراجعة",
    "adm.typeSystem":
        "نظام",
    "adm.logsFound":
        "تم العثور على {count} سجل • الصفحة {page} / {total}",
    "adm.labelAdmin":
        "المسؤول:",
    "adm.labelTarget":
        "الهدف:",
    "adm.labelDetails":
        "التفاصيل:",
    "adm.reportLoadFailed":
        "تعذّر تحميل الإبلاغات",
    "adm.banError":
        "خطأ في حظر المستخدم",
    "adm.unbanError":
        "خطأ في إلغاء حظر المستخدم",
    "adm.deleteReviewError":
        "خطأ في حذف المراجعة",
    "adm.actionUserBanned":
        "تم حظر المستخدم",
    "adm.actionUserUnbanned":
        "تم إلغاء الحظر",
    "adm.actionReviewDeleted":
        "تم حذف المراجعة",
    "adm.actionAdminLogin":
        "تسجيل دخول المسؤول",
    "adm.typeGame":
        "لعبة",
    "adm.previous":
        "السابق",
    "a11y.homeLink":
        "الانتقال إلى الصفحة الرئيسية",
    "a11y.profilePicture":
        "صورة الملف الشخصي",
    "a11y.userProfileImage":
        "{name} — صورة الملف الشخصي",
    "a11y.gameScreenshot":
        "لقطة شاشة من اللعبة",
    "a11y.screenshotIndex":
        "لقطة الشاشة {index}",
    "a11y.prevScreenshots":
        "لقطات الشاشة السابقة",
    "a11y.nextScreenshots":
        "لقطات الشاشة التالية",
    "rating.clickToViewReviews":
        "انقر لعرض المراجعات",
    "rating.reviewCount":
        "({count} مراجعة)",
    "rating.excellent":
        "ممتاز",
    "rating.veryGood":
        "جيد جدًا",
    "rating.good":
        "جيد",
    "rating.regular":
        "متوسط",
    "rating.bad":
        "ضعيف",
    "search.loading":
        "جارٍ التحميل...",
    "search.minChars":
        "يرجى إدخال 3 أحرف على الأقل للبحث.",
    "search.viewMore":
        "عرض مزيد من النتائج...",
    "search.shortcut":
        "اختصار: {key} + K",
    "search.arcadeTitle":
        "ألعاب للعب فورًا",
    "search.arcadeCount":
        "{count} لعبة للعب فورًا",
    "search.arcadeHeading":
        "ألعاب للعب فورًا ({count})",
    "search.plan.heading":
        "خطة اللعب المخصصة",
    "search.plan.forTerm":
        "لـ: {term}",
    "search.plan.stage1":
        "المرحلة 1 — الإحماء والشعلة الأولى",
    "search.plan.stage1Desc":
        "5 دقائق · بداية سهلة، الشاشة الأولى قابلة للفوز تقريبًا دائمًا",
    "search.plan.stage2":
        "المرحلة 2 — المهارات الأساسية",
    "search.plan.stage2Desc":
        "10 دقائق · ألعاب تدمج بالضبط المهارات التي تستهدفها",
    "search.plan.stage3":
        "المرحلة 3 — التطبيق والتواصل",
    "search.plan.stage3Desc":
        "5 دقائق · مهمة خفيفة تنتهي ببطاقة لقطات قابلة للمشاركة",
    "search.plan.stageMinutes":
        "{minutes} دقائق",
    "search.plan.start":
        "ابدأ المرحلة 1 الآن",
    "search.plan.share":
        "مشاركة هذه الخطة",
    "search.plan.copied":
        "تم نسخ الرابط!",
    "search.plan.familyTipTitle":
        "تأمّل:",
    "search.plan.familyTip":
        "أي تحدٍّ في ألعاب اليوم تطلّب منك أكبر قدر من الصبر؟",
    "search.plan.empty":
        "لا توجد إشارة كافية لبناء خطة بعد — صف هدفك بوضوح أكبر.",
    "search.plan.badge":
        "إنشاء خطة لعب من هذا الوصف →",
    "search.plan.verseCard":
        "بطاقة النور · {ref}",
    "search.plan.pick1":
        "لعب فوري، الشاشة الأولى قابلة للفوز تقريبًا دائمًا",
    "search.plan.pick2":
        "يطابق المهارات المذكورة في وصفك",
    "search.plan.pick3":
        "دافئ وإبداعي — خاتمة هادئة للجلسة",
    "search.plan.privacy":
        "تعمل الاقتراحات على جهازك — لا تغادر أي بيانات هاتفك.",
    "search.plan.progressChip":
        "{done}/{total} مراحل",
    "search.plan.continueStage":
        "متابعة المرحلة {n}",
    "search.plan.completeTitle":
        "🎉 اكتملت الرحلة!",
    "search.plan.completeSub":
        "{minutes} دقيقة ممتعة — اكتملت المراحل الثلاث.",
    "search.plan.actionTitle":
        "طبّقه في الحياة:",
    "search.plan.sendParents":
        "أرسل إلى صديق",
    "search.plan.backToPlan":
        "العودة إلى الخطة",
    "search.plan.sharedLabel":
        "شاركك صديق هذه الخطة:",
    "search.plan.retrySearch":
        "حاول الوصف مجددًا",
    "play.planBar.stage":
        "المرحلة {n}/3",
    "play.planBar.done":
        "اكتمل ✓",
    "play.planBar.back":
        "العودة إلى الخطة",
    "nav.passport":
        "الجواز",
    "passport.title":
        "جواز سفر المستكشف",
    "passport.subtitle":
        "{plans} رحلة على هذا الجهاز",
    "passport.badgesTitle":
        "أوسمة",
    "passport.shield":
        "درع الأسبوع — إجازة المرض بلا خسارة",
    "passport.xpNote":
        "XP Loyalty — استخدمها للتصويت على اللعبة الفاضلة التالية في Launchpad",
    "passport.empty":
        "لا رحلات على هذا الجهاز بعد — أنشئ خطة لعب!",
    "passport.cta":
        "إنشاء خطة لعب",
    "passport.open":
        "عرض الجواز",
    "passport.badge1Name":
        "الشعلة الأولى",
    "passport.badge1Desc":
        "أكمل رحلتك الأولى (3/3 مراحل)",
    "passport.badge2Name":
        "ساحر الأرقام",
    "passport.badge2Desc":
        "5 رحلات بمحور الرياضيات",
    "passport.badge3Name":
        "صديق طيب",
    "passport.badge3Desc":
        "5 رحلات بمحور المشاركة والتعاون",
    "passport.badge4Name":
        "المستمع الجيد",
    "passport.badge4Desc":
        "3 رحلات بمحور الإصغاء (Lc 11,28)",
    "passport.badge5Name":
        "المبدع",
    "passport.badge5Desc":
        "3 رحلات بمحور الإبداع (St 1,27)",
    "passport.badge6Name":
        "الرسول",
    "passport.badge6Desc":
        "شارك 10 خطط مع الأصدقاء",
    "nav.playground":
        "ساحة اللعب",
    "playground.title":
        "ساحة التقييم",
    "playground.subtitle":
        "يراجع Game9K Portal الألعاب بـ 5 معايير — كل شيء على الجهاز، من الفهرس.",
    "playground.stepOf":
        "الخطوة {current}/{total}",
    "playground.criteriaTitle":
        "معايير Portal",
    "playground.c1":
        "ملف مكتمل — اسم + وصف",
    "playground.c2":
        "يحمل محور مهارة أو فضيلة",
    "playground.c3":
        "صورة آمنة (HTTPS)",
    "playground.c4":
        "جاهز للسندبوكس (HTTPS)",
    "playground.c5":
        "وصف بتفاصيل حقيقية",
    "playground.score":
        "{passed}/5 معايير محقق",
    "playground.verdict":
        "يحقق معيار Game9K Portal",
    "playground.verdictFail":
        "لا يحقق المعيار — يحتاج مراجعة",
    "playground.next":
        "اللعبة التالية",
    "playground.play":
        "العب الآن",
    "playground.note":
        "المعايير تعمل في هذه الصفحة نفسها — بلا نداءات API أثناء المشاهدة، وبلا بيانات تغادر الجهاز.",
    "pagination.prev":
        "الصفحة السابقة",
    "pagination.next":
        "الصفحة التالية",
    "pagination.page":
        "صفحة {n}",
    "search.igdbTitle":
        "ألعاب IGDB",
    "game.unknownName":
        "اسم غير معروف",
    "game.unknownCategory":
        "فئة غير معروفة",
    "game.unknownGenre":
        "نوع غير معروف",
    "game.unknownPlatforms":
        "منصات غير معروفة",
    "game.unknownReleaseDate":
        "تاريخ إصدار غير معروف",
    "game.releasedOn":
        "صدر: {date}",
    "game.releasedYear":
        "صدر في {year}",
    "signIn.steam":
        "تسجيل الدخول عبر Steam",
    "auth.errorTitle":
        "عذرًا، حدث خطأ ما.",
    "auth.errorBackPrefix":
        "لمحاولة تسجيل الدخول مرة أخرى، ",
    "auth.successTitle":
        "تم تسجيل الدخول!",
    "auth.successBackPrefix":
        "أصبحت أرقامك القياسية وسلسلة أيامك محفوظة على كل الأجهزة. للانتقال إلى الصفحة الرئيسية، ",
    "auth.clickHere":
        "انقر هنا",
    "modal.selectStatus":
        "يرجى اختيار حالة",
    "error.profileLoad":
        "حدث خطأ أثناء تحميل الملف الشخصي. يرجى المحاولة لاحقًا.",
    "review.you":
        "أنت",
    "review.adminView":
        "عرض المسؤول",
    "review.anonymousUser":
        "مستخدم مجهول",
    "review.unknownUser":
        "مستخدم",
    "review.reportSubmitFailed":
        "تعذّر إرسال الإبلاغ",
    "review.reportSubmitError":
        "خطأ في إرسال الإبلاغ",
    "review.reportSubmitSuccess":
        "تم إرسال الإبلاغ. شكرًا لمساعدتك في الحفاظ على أمان المجتمع.",
    "settings.usernameRequired":
        "اسم المستخدم مطلوب",
    "settings.usernameTooShort":
        "يجب أن يتكون اسم المستخدم من 3 أحرف على الأقل",
    "settings.usernameTooLong":
        "يجب أن يكون اسم المستخدم أقل من 255 حرفًا",
    "settings.usernameCharset":
        "يمكن أن يحتوي اسم المستخدم على الأحرف والأرقام والشرطة السفلية (_) والشرطة (-) فقط. لا يُسمح بالمسافات.",
    "settings.usernameStart":
        "يجب أن يبدأ اسم المستخدم بحرف أو رقم",
    "settings.usernameEnd":
        "يجب أن ينتهي اسم المستخدم بحرف أو رقم",
    "a11y.gameCover":
        "غلاف {name}",
    "a11y.storeLogo":
        "شعار {name}",
    "err.reviewExists":
        "لقد قيّمت هذه اللعبة بالفعل",
    "err.reviewNotFound":
        "لم يتم العثور على التقييم",
    "err.reviewInvalid":
        "محتوى التقييم غير صالح",
    "err.reviewTooLong":
        "لا يمكن أن يتجاوز التقييم 2000 حرف",
    "err.reviewDangerous":
        "يحتوي التقييم على تعليمات برمجية قد تكون ضارة",
    "err.reviewRewritten":
        "تم تعديل التقييم بشكل كبير أثناء التنقية",
    "err.reportDuplicate":
        "لقد أبلغت عن هذا المحتوى بالفعل",
    "err.reportTargetMissing":
        "لم يتم العثور على المحتوى المُبلَّغ عنه",
    "err.banAdmin":
        "لا يمكن تعليق حسابات المشرفين",
    "err.banAlready":
        "هذا الحساب معلّق بالفعل",
    "err.unbanNotBanned":
        "هذا الحساب غير معلّق",
    "err.userNotFound":
        "لم يتم العثور على المستخدم",
    "err.usernameTaken":
        "اسم المستخدم هذا مستخدم بالفعل",
    "err.unauthorized":
        "يرجى تسجيل الدخول للقيام بذلك",
    "err.forbidden":
        "ليس لديك إذن للقيام بذلك",
    "err.generic":
        "حدث خطأ ما. يرجى المحاولة لاحقًا.",
    "err.validation":
        "البيانات المرسلة غير صالحة",
    "err.jsonBody":
        "تعذّر قراءة الطلب",
    "err.reviewsLoadFailed":
        "تعذّر تحميل التقييمات. يرجى المحاولة لاحقًا.",
    "meta.title":
        "Game9K — قائمة مهام ألعابك \"التي تستحق اللعب\"",
    "meta.description":
        "يحوّل Game9K مكتبة ألعابك إلى قائمة مهام لألعاب \"تستحق اللعب\": سجّل اللعبة ولم تبدأ، ألعبها الآن، مكتملة أو متوقفة مؤقتًا، ورتّب أيّها أولًا، وقارن الأسعار قبل الشراء.",
    "meta.keywordBacklog":
        "قائمة مهام الألعاب",
    "meta.keywordVideoGames":
        "ألعاب الفيديو",
    "meta.keywordTracker":
        "متتبّع الألعاب",
    "a11y.ogImage":
        "شعار Game9K",
    "confirm":
        "تأكيد",
    "working":
        "جارٍ المعالجة…",
    "a11y.profileMenu":
        "فتح قائمة الملف الشخصي",
    "play.title":
        "أركيد اللعب الفوري",
    "play.subtitle":
        "{count} لعبة متصفح مجانية بدون تثبيت. هذا كتالوج ثانٍ — يمكنك أيضًا إضافتها إلى قائمة ألعابك \"التي تستحق اللعب\" وتقييمها مثل أي لعبة IGDB.",
    "play.nav":
        "العب",
    "play.sourceArcade":
        "المصدر: Game9K — ألعاب مضمّنة يمكن إضافتها إلى قائمة مهامك وتقييمها أيضًا",
    "play.sourceIgdb":
        "المصدر: IGDB — الألعاب التي تتابعها في قائمة مهامك",
    "play.searchPlaceholder":
        "ابحث عن ألعاب فورية...",
    "play.noResults":
        "لا توجد ألعاب مطابقة لهذا البحث.",
    "play.play":
        "العب",
    "play.loading":
        "جارٍ تحميل اللعبة…",
    "play.blockedTitle":
        "هذه اللعبة تمنع التضمين",
    "play.blockedText":
        "الناشر يضبط X-Frame-Options، لذا لا يمكن تشغيل اللعبة داخل إطار.",
    "play.backToCatalog":
        "العودة إلى الكتالوج",
    "play.allGames":
        "الكل",
    "play.gameCount":
        "{count} لعبة",
    "play.notFound":
        "لم يتم العثور على هذه اللعبة.",
    "play.externalNote":
        "تعمل اللعبة على بنية الناشر، لا على بنية Game9K.",
    "play.category.puzzle":
        "ألغاز",
    "play.category.arcade":
        "أركيد",
    "play.category.match3":
        "مطابقة ٣",
    "play.category.mahjong":
        "ماه جونغ",
    "play.category.cards":
        "أوراق وذاكرة",
    "play.category.quiz":
        "معلومات عامة",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "مغامرة",
    "play.category.platform":
        "منصات",
    "play.category.shooter":
        "تصويب",
    "play.category.racing":
        "سباقات",
    "play.category.sports":
        "رياضة",
    "play.category.stickman":
        "ستيكمان",
    "play.category.girls":
        "الموضة والمكياج",
    "play.showLess":
        "عرض أقل",
    "play.browseAll":
        "تصفّح كل الألعاب ({count})",
    "play.scrollPrev":
        "مرّر لليسار",
    "play.scrollNext":
        "مرّر لليمين",
    "play.resultsFor":
        "{count} نتيجة عن ”{term}“",
    "play.chooseCategory":
        "اختر فئة",
    "play.chooseCategoryAll":
        "كل الفئات ({count} لعبة)",
    "play.categoryLabel":
        "الفئة",
    "play.sourceLabel":
        "المصدر",
    "play.recentTitle":
        "الألعاب التي لعبتها مؤخراً:",
    "play.recentCount":
        "لعبت {count} لعبة",
    "nav.gamification":
        "المستوى والشارات",
    "gamif.title":
        "رحلتك في اللعب",
    "gamif.subtitle":
        "XP لكل جولة ولعبة جديدة ورقم شخصي وتحدٍّ يومي. تنافس نفسك فقط.",
    "gamif.signInTitle":
        "سجّل الدخول لاستخدام ركن العائلة",
    "gamif.signInText":
        "نقاط XP والسلسلة والشارات أعلاه محفوظة على هذا الجهاز. سجّل الدخول للاحتفاظ بها على أي جهاز ولرؤية سجل XP.",
    "gamif.hud.level":
        "المستوى",
    "gamif.hud.xp":
        "إجمالي XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "سلسلة الأيام",
    "gamif.hud.hpNote":
        "5 قلوب، يتجدّد قلب كل 30 دقيقة. HP ميزانية مرنة — عند الصفر يمكنك تصفّح قائمتك وتعديلها.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP للمستوى التالي",
    "gamif.hud.streakDays":
        "{count} يومًا متتاليًا",
    "gamif.rules.title":
        "كيف تكسب XP",
    "gamif.rules.note":
        "تُمنح كل نقطة على الخادم بمفتاح منع التكرار — النقر مرتين لا يضاعف النقاط.",
    "gamif.ledger.title":
        "النشاط الأخير",
    "gamif.ledger.empty":
        "لا نشاط بعد. اضبط لعبة على «ألعبها الآن» لتبدأ بكسب XP.",
    "gamif.family.title":
        "ركن العائلة",
    "gamif.family.subtitle":
        "فعّله ليتابع والد أو والدة تقدّمك — فقط عندما تختار، والتحكّم يبقى لك.",
    "gamif.family.hint13":
        "لمن هم في 13 عامًا فأكثر. لا لوحة ترتيب عامة ولا سجلات جلسات مفصّلة.",
    "gamif.family.optIn":
        "تفعيل ركن العائلة",
    "gamif.family.optedIn":
        "مفعّل",
    "gamif.family.optOut":
        "إيقاف وحذف بيانات العائلة",
    "gamif.family.nickname":
        "اللقب",
    "gamif.family.nicknamePlaceholder":
        "الاسم الظاهر لعائلتك (ليس بالضرورة الاسم الحقيقي)",
    "gamif.family.inviteTitle":
        "إنشاء رمز دعوة",
    "gamif.family.invitePlayer":
        "أنا اللاعب",
    "gamif.family.inviteParent":
        "أنا الوالد/ة",
    "gamif.family.generate":
        "إنشاء الرمز",
    "gamif.family.codeNote":
        "رمز يُستخدم مرة واحدة وينتهي خلال 24 ساعة. شاركه شخصيًا أو برسالة خاصة — لا تضعه في رابط.",
    "gamif.family.codeActiveUntil":
        "صالح حتى {time} — لا يمكن إنشاء رمز جديد إلا بعد انتهاء هذا الرمز أو استخدامه.",
    "gamif.family.acceptTitle":
        "أدخل رمز دعوة",
    "gamif.family.accept":
        "قبول",
    "gamif.family.linksTitle":
        "روابط العائلة",
    "gamif.family.linksEmpty":
        "لا توجد روابط بعد.",
    "gamif.family.asPlayer":
        "مرتبط بوالد/ة",
    "gamif.family.asParent":
        "اللاعبون الذين تتابعهم",
    "gamif.family.pause":
        "إيقاف المشاركة مؤقتًا",
    "gamif.family.resume":
        "استئناف المشاركة",
    "gamif.family.unlink":
        "إلغاء الربط",
    "gamif.family.paused":
        "المشاركة موقوفة",
    "gamif.family.suggestionsTitle":
        "اقتراحات لك",
    "gamif.family.suggestionsEmpty":
        "لا اقتراحات بعد.",
    "gamif.family.dismiss":
        "تجاهل",
    "gamif.family.dismissedTitle":
        "ألعاب تجاهلتها",
    "gamif.family.restore":
        "استعادة",
    "gamif.family.overviewTitle":
        "نظرة عامة على اللاعب",
    "gamif.family.overviewButton":
        "عرض النظرة العامة",
    "gamif.family.overviewEmpty":
        "لا بيانات نظرة عامة بعد.",
    "gamif.family.participation":
        "نقاط المشاركة",
    "gamif.family.participationNote":
        "نقطة لكل لعبة كل يوم UTC، بحد أقصى 10 يوميًا. هذه مشاركة لا إنجاز.",
    "gamif.family.suggestTitle":
        "اقتراح لعبة",
    "gamif.family.toneGentle":
        "بلطف",
    "gamif.family.toneDirect":
        "مباشر",
    "gamif.family.suggestButton":
        "إرسال الاقتراح",
    "gamif.family.suggested":
        "تم إرسال الاقتراح",
    "gamif.loading":
        "جارٍ التحميل…",
    "gamif.error":
        "تعذّر تحميل البيانات. حاول مرة أخرى.",
    "gamif.event.GAME_STARTED":
        "بدأت اللعب",
    "gamif.event.GAME_COMPLETED":
        "أكملت لعبة",
    "gamif.event.REVIEW_CREATED":
        "كتبت تقييمًا",
    "gamif.event.THINKING_GAME_PLAYED":
        "لعبت لعبة تفكير",
    "gamif.event.SESSION_ABANDONED":
        "تخلّيت عن جلسة",
    "gamif.hud.hpDecayNote":
        "يوم كامل بلا نشاط: −1 قلب. مغادرة لعبة تفكير بعد دقيقتين دون تغيير حالتها: −1 قلب. لا تنزل عن 0 أبدًا.",
    "settings.gamificationTitle":
        "XP/HP وركن العائلة",
    "settings.gamificationHelp":
        "اعرض مستواك وقلوبك وافتح ركن العائلة أو أغلقه.",
    "settings.gamificationOpen":
        "فتح",
    "gamif.family.qrLabel":
        "رمز QR لدعوة العائلة",
    "gamif.family.qrHint":
        "امسح بالكاميرا: من لم يسجّل بعد يسجّل كعضو بهذه الدعوة؛ ومن كان عضواً بالفعل يفتح الرمز جاهزاً لتطبيق رابط الأسرة بنقرة واحدة.",
    "gamif.family.scanButton":
        "مسح بالكاميرا",
    "gamif.family.scanTitle":
        "مسح رمز دعوة QR",
    "gamif.family.scanClose":
        "إغلاق",
    "gamif.family.scanHint":
        "ضع رمز QR داخل الإطار.",
    "gamif.family.scanStarting":
        "جارٍ فتح الكاميرا…",
    "gamif.family.scanNotInvite":
        "رمز QR هذا ليس دعوة عائلة.",
    "gamif.family.scanPermissionDenied":
        "تم رفض إذن الكاميرا. اسمح بالوصول إلى الكاميرا من إعدادات المتصفح وحاول مرة أخرى.",
    "gamif.family.scanNoCamera":
        "لم يُعثر على كاميرا على هذا الجهاز.",
    "gamif.family.scanUnsupported":
        "هذا المتصفح لا يدعم المسح بالكاميرا.",
    "gamif.family.scanInsecure":
        "الكاميرا تعمل فقط على اتصال آمن (HTTPS).",
    "gamif.family.scanError":
        "تعذّر فتح الكاميرا. حاول مرة أخرى.",
    "gamif.family.refreshLinks":
        "تحديث",
    "gamif.family.thinkingPlayed":
        "ألعاب التفكير التي لُعبت",
    "gamif.family.listSummary":
        "ملخّص القائمة",
    "gamif.family.suggestionSummary":
        "اقتراحات الألعاب",
    "gamif.family.suggestionPendingCount":
        "قيد الانتظار",
    "gamif.family.suggestionPlayedCount":
        "لُعبت",
    "gamif.family.suggestionDismissedCount":
        "تم تجاهلها",
    "gamif.family.parentInviteHint":
        "لا تحتاج إلى التفعيل للدعوة: الوالد/ة لا يشارك شيئًا، واللاعب يفعّل قبل القبول.",
    "home.aboutLink":
        "تعرّف أكثر على Game9K →",
    "play.slowTitle":
        "التحميل بطيء. هل تجرّب لعبة أخف؟",
    "play.roundDoneAsk":
        "انتهت الجولة؟",
    "result.title":
        "انتهت الجولة",
    "result.score":
        "نتيجة هذه الجولة",
    "result.best":
        "أفضل نتيجة شخصية",
    "result.newBest":
        "رقم شخصي جديد!",
    "result.overBest":
        "‎+{delta} عن رقمك السابق",
    "result.firstBest":
        "أول رقم لك في هذه اللعبة",
    "result.noScore":
        "هذه اللعبة لا ترسل النتائج بعد. الجولة محسوبة رغم ذلك.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "سلسلة {days} أيام",
    "result.playAgain":
        "العب مجددًا",
    "result.challenge":
        "تحدَّ صديقًا",
    "result.share":
        "مشاركة",
    "result.close":
        "إغلاق",
    "result.offline":
        "غير متصل · ستتم المزامنة عند عودة الاتصال",
    "result.linkCopied":
        "تم نسخ الرابط",
    "result.challengeText":
        "سجّلت {score} نقطة في {game} على Game9K. هل تتفوق عليّ؟",
    "result.shareText":
        "العب {game} فورًا على Game9K دون تثبيت.",
    "save.text":
        "تقدّمك محفوظ على هذا الجهاز. سجّل الدخول للاحتفاظ بأرقامك وسلسلتك على أي جهاز.",
    "save.signIn":
        "تسجيل الدخول",
    "save.later":
        "لاحقًا",
    "save.done":
        "تم حفظ {count} جولة في حسابك",
    "save.doneNoRounds":
        "أصبح تقدّم هذا الجهاز في حسابك",
    "gamif.event.ROUND_FINISHED":
        "أنهيت جولة",
    "gamif.event.NEW_GAME_TRIED":
        "جرّبت لعبة جديدة",
    "gamif.event.PERSONAL_BEST":
        "حطّمت رقمك الشخصي",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "أكملت تحدي اليوم",
    "gamif.event.STREAK_MILESTONE":
        "محطة السلسلة (7، 30، 100)",
    "gamif.event.MERGE_DEDUP":
        "إزالة مكافأة مكررة عند دمج التقدّم",
    "gamif.rules.cap":
        "حتى {cap} يوميًا",
    "gamif.longestStreak":
        "الأطول: {count} يوم",
    "gamif.restDayNote":
        "يوم راحة واحد أسبوعيًا تلقائي ولا يقطع سلسلتك.",
    "gamif.guestNote":
        "أنت تلعب كضيف: التقدّم محفوظ على هذا الجهاز.",
    "badges.title":
        "الشارات",
    "badges.next":
        "التالي: {target}",
    "badges.maxed":
        "بلغت أعلى مستوى",
    "badges.plans":
        "شارات خطط التدريب",
    "badge.explorer.name":
        "المستكشف",
    "badge.explorer.desc":
        "العب {target} لعبة مختلفة",
    "badge.persistent.name":
        "المثابر",
    "badge.persistent.desc":
        "حافظ على سلسلة {target} يوم",
    "badge.recorder.name":
        "محطّم الأرقام",
    "badge.recorder.desc":
        "حطّم {target} أرقام شخصية",
    "badge.guide.name":
        "المرشد",
    "badge.guide.desc":
        "{target} أصدقاء دعوتهم يعودون في يوم آخر",
    "daily.title":
        "تحدّي اليوم",
    "daily.subtitle":
        "لعبة وهدف صغير كل يوم. أكمله لتحصل على ‎+20 XP وتحافظ على سلسلتك.",
    "daily.goal.ROUNDS":
        "العب {target} جولات من {game}",
    "daily.goal.PLAY_MINUTES":
        "العب {game} لمدة {target} دقائق",
    "daily.goal.SCORE":
        "سجّل {target} نقطة في {game}",
    "daily.reward":
        "‎+20 XP عند الإكمال",
    "daily.play":
        "العب الآن",
    "daily.done":
        "اكتمل اليوم",
    "daily.progressRounds":
        "{n}/{target} جولات",
    "daily.progressMinutes":
        "{n}/{target} دقيقة",
    "daily.progressScore":
        "الأفضل اليوم: {n}",
    "daily.none":
        "لا يوجد تحدٍّ اليوم بعد. عُد قريبًا.",
    "daily.week":
        "آخر 7 أيام",
    "daily.syncNote":
        "يتحدّث التقدّم بعد ثوانٍ من كل جولة.",
    "daily.reminder":
        "لم تلعب اليوم. جولة واحدة تحافظ على سلسلة {days} أيام.",
    "daily.reminderStart":
        "تحدّي اليوم بانتظارك.",
    "daily.dismiss":
        "إخفاء",
    "daily.open":
        "عرض التحدّي",
    "nav.daily":
        "التحدّي",
    "skill.MEMORY":
        "الذاكرة",
    "skill.LOGIC":
        "المنطق",
    "skill.REFLEX":
        "ردّ الفعل",
    "skill.LANGUAGE":
        "اللغة",
    "skill.MATH":
        "الرياضيات",
    "skill.CREATIVITY":
        "الإبداع",
    "home.shelf.continue":
        "تابع اللعب",
    "home.shelf.quick":
        "استراحة 5 دقائق",
    "home.shelf.quickSub":
        "ادخل والعب؛ كل جولة بضع دقائق.",
    "home.shelf.brain":
        "درّب الذاكرة والمنطق",
    "home.shelf.brainSub":
        "ألغاز ومطابقة وماجونغ وأرقام.",
    "home.shelf.friends":
        "العب مع الأصدقاء",
    "home.shelf.friendsSub":
        "ألعاب بنتيجة يتحدّاها أصدقاؤك.",
    "home.shelf.fresh":
        "جديد على الرف",
    "home.shelf.freshSub":
        "تجربة 30 يومًا، ولعبك يساعد في القرار.",
    "home.categories":
        "حسب الفئة",
    "home.allGames":
        "عرض كل الألعاب",
    "home.awaited":
        "ألعاب تستحق الانتظار",
    "share.title":
        "مشاركة",
    "share.titleChallenge":
        "تحدَّ أصدقاءك",
    "share.close":
        "إغلاق",
    "share.copiedZalo":
        "تم نسخ الرابط. الصقه في محادثة Zalo.",
    "share.copiedMessenger":
        "تم نسخ الرابط. الصقه في Messenger.",
    "share.copiedTiktok":
        "تم نسخ الرابط. الصقه في رسالة TikTok.",
    "share.failed":
        "تعذّر إنشاء الرابط. حاول مرة أخرى.",
    "share.resultText":
        "حصلت للتو على {score} في {game} على Game9K.",
    "landing.opening":
        "جارٍ فتح {game}…",
    "landing.openingHome":
        "جارٍ فتح Game9K…",
    "landing.open":
        "افتح الآن",
    "landing.unknown":
        "هذا الرابط لم يعد موجودًا، لكن الألعاب ما زالت هنا.",
    "landing.home":
        "الذهاب إلى الصفحة الرئيسية",
    "challenge.title":
        "تحدٍّ",
    "challenge.friend":
        "صديقك",
    "challenge.headline":
        "حصل {name} على {score} في {game}. هل تتفوّق عليه؟",
    "challenge.lowerBetter":
        "في هذه اللعبة، الأقل أفضل.",
    "challenge.accept":
        "اقبل التحدّي",
    "challenge.expired":
        "انتهت صلاحية هذا التحدّي.",
    "challenge.playGame":
        "العب هذه اللعبة",
    "challenge.daysLeft":
        "متبقٍّ {days} أيام",
    "challenge.yourBest":
        "أفضل نتيجة لك: {score}",
    "challenge.beaten":
        "لقد تفوّقت على {name}!",
    "challenge.behind":
        "تبقّى {n} نقطة.",
    "challenge.rematch":
        "ردّ التحدّي",
    "challenge.own":
        "هذا تحدّيك. أرسل الرابط لأصدقائك.",
    "challenge.target":
        "النتيجة المطلوب تجاوزها: {score}",
    "challenge.accepted":
        "تم قبول التحدّي. كل جولة خلال 7 أيام تُحتسب.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "نسخ الرابط",
    "sheet.more":
        "المزيد…",
    "sheet.copied":
        "تم نسخ الرابط.",
    "challenge.beatenAnon":
        "لقد تجاوزت نتيجة التحدّي!",
    "mych.title":
        "تحدّياتي",
    "mych.sent":
        "أرسلتها",
    "mych.taken":
        "قبلتها",
    "mych.empty":
        "لا تحدّيات بعد. العب لعبة بنتيجة ثم اضغط «تحدَّ».",
    "mych.stats":
        "{n} قبلوا · {b} تفوّقوا",
    "mych.guestNote":
        "هذه تحدّيات هذا الجهاز. سجّل الدخول للاحتفاظ بها على كل الأجهزة.",
    "mych.open":
        "فتح",
    "mych.expired":
        "منتهٍ",
    "mych.notPlayed":
        "لم تُلعب بعد",
    "signIn.zalo":
        "تسجيل الدخول عبر Zalo",
    "signIn.tagline":
        "احتفظ بأرقامك القياسية وسلسلة أيامك على كل جهاز",
    "signIn.otherWays":
        "طرق أخرى",
    "signIn.guestNote":
        "ستنتقل ما لعبته على هذا الجهاز إلى حسابك.",
    "time.warnGame":
        "تبقّى {minutes} دقيقة لهذه اللعبة اليوم",
    "time.warnDay":
        "تبقّى {minutes} دقيقة لليوم",
    "time.ok":
        "حسنًا",
    "time.hitTitle":
        "يكفي لعب اليوم",
    "time.hitGame":
        "لعبت هذه اللعبة 60 دقيقة اليوم. نراك غدًا!",
    "time.hitDay":
        "لعبت 180 دقيقة على Game9K اليوم. نراك غدًا!",
    "time.ageTitle":
        "هذه اللعبة لمن تجاوزوا 18 عامًا",
    "time.ageBlocked":
        "جرّب لعبة أخرى من الصفحة الرئيسية.",
    "time.seeToday":
        "عرض وقت اللعب",
    "time.breakTitle":
        "استراحة قصيرة؟",
    "time.breakText":
        "لعبت 60 دقيقة متواصلة. قم واشرب الماء وأرح عينيك ثم عد.",
    "time.breakContinue":
        "متابعة اللعب",
    "time.title":
        "وقت اللعب",
    "time.allDevices":
        "محسوب على كل الأجهزة التي سجّلت الدخول بها.",
    "time.thisDevice":
        "محسوب على هذا الجهاز. سجّل الدخول لجمع كل أجهزتك.",
    "time.today":
        "اليوم",
    "time.week":
        "آخر 7 أيام",
    "time.minutes":
        "{n} دقيقة",
    "time.none":
        "لم تلعب اليوم بعد.",
    "time.minorRule":
        "حسابات من هم دون 18: حتى 60 دقيقة لكل لعبة و180 دقيقة يوميًا (المرسوم 147).",
    "age.title":
        "في أي سنة وُلدت؟",
    "age.why":
        "يحتاج Game9K إلى سنة ميلادك لتطبيق قواعد وقت اللعب لمن هم دون 18. لا نسأل عن اليوم أو الشهر ولا نعرضها لأحد.",
    "age.yearLabel":
        "سنة الميلاد",
    "age.pick":
        "اختر سنة",
    "age.minorNote":
        "سيُحدَّد حسابك بـ60 دقيقة لكل لعبة و180 دقيقة يوميًا، ويبقى ملفك خاصًا.",
    "age.confirm":
        "تأكيد",
    "age.changeRule":
        "يمكنك تغيير سنة ميلادك مرة كل 30 يومًا من صفحة وقت اللعب.",
    "age.adminRule":
        "التغيير إلى أكثر من 18 يحتاج موافقة مشرف.",
    "age.failed":
        "تعذّر الحفظ. حاول مرة أخرى.",
    "age.save":
        "حفظ",
    "age.saved":
        "تم الحفظ.",
    "age.pendingAdmin":
        "أُرسل الطلب. سيراجعه مشرف قريبًا.",
    "age.pendingYear":
        "بانتظار الموافقة: {year}.",
    "age.tooSoon":
        "غيّرته مؤخرًا. يمكنك تغييره مجددًا من {date}.",
    "friends.title":
        "مجموعات الأصدقاء",
    "friends.subtitle":
        "تنافس على XP كل أسبوع مع الأصدقاء والعائلة. بلا دردشة، ولا يرى أحد وقت لعبك.",
    "friends.signInText":
        "سجّل الدخول لإنشاء مجموعة أو الانضمام إليها.",
    "friends.members":
        "{n} أعضاء",
    "friends.paused":
        "المشاركة متوقفة",
    "friends.empty":
        "لست في أي مجموعة بعد. أنشئ واحدة أو أدخل رمز صديق.",
    "friends.nickname":
        "الاسم المستعار في المجموعة",
    "friends.nicknameHint":
        "مثلًا: ميا",
    "friends.privacy":
        "ترى المجموعة اسمك المستعار وسلسلتك وXP هذا الأسبوع والرقم الذي تثبّته فقط.",
    "friends.joinTitle":
        "انضم برمز",
    "friends.code":
        "رمز الدعوة",
    "friends.join":
        "انضمام",
    "friends.previewLine":
        "مجموعة «{name}» · {n} أعضاء",
    "friends.createTitle":
        "إنشاء مجموعة",
    "friends.groupName":
        "اسم المجموعة",
    "friends.groupNameHint":
        "مثلًا: الصف 10A",
    "friends.create":
        "إنشاء",
    "friends.err.tooMany":
        "يمكنك الانضمام إلى 5 مجموعات كحد أقصى. غادر واحدة أولًا.",
    "friends.err.full":
        "هذه المجموعة ممتلئة بـ50 عضوًا.",
    "friends.err.invite":
        "الرمز خاطئ أو منتهٍ أو مُلغى.",
    "friends.err.name":
        "أدخل اسمًا واسمًا مستعارًا.",
    "friends.err.notMember":
        "لست في هذه المجموعة.",
    "friends.err.slow":
        "تمهّل قليلًا وحاول مجددًا.",
    "friends.err.generic":
        "حدث خطأ. حاول مجددًا.",
    "friends.back":
        "المجموعات",
    "friends.weekNote":
        "يبدأ الترتيب الأسبوعي يوم الاثنين",
    "friends.board":
        "XP هذا الأسبوع",
    "friends.owner":
        "المالك",
    "friends.you":
        "أنت",
    "friends.pausedOther":
        "المشاركة متوقفة",
    "friends.streak":
        "🔥 {n} أيام",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "ادعُ آخرين",
    "friends.inviteRule":
        "الرمز صالح 24 ساعة وحتى 49 استخدامًا. يمكنك إلغاؤه في أي وقت.",
    "friends.qrLabel":
        "امسح للانضمام",
    "friends.expires":
        "ينتهي {time}",
    "friends.copyLink":
        "نسخ رابط الدعوة",
    "friends.newCode":
        "رمز جديد",
    "friends.inviteLine":
        "رمز فعّال: {used}/{max} · ينتهي {time}",
    "friends.revoke":
        "إلغاء",
    "friends.mySettings":
        "إعداداتك",
    "friends.pauseLabel":
        "إيقاف مشاركة XP والسلسلة والأرقام مع هذه المجموعة",
    "friends.leave":
        "مغادرة المجموعة",
    "friends.leaveAsk":
        "مغادرة هذه المجموعة؟",
    "friends.leaveOwner":
        "مغادرة؟ ستنتقل الملكية لأقدم عضو.",
    "friends.leaveLast":
        "أنت آخر عضو. المغادرة تحذف المجموعة. متابعة؟",
    "nav.friends":
        "الأصدقاء",
    "play.hiddenTitle":
        "اللعبة مخفية مؤقتًا",
    "play.hiddenText":
        "هذه اللعبة قيد المراجعة ولا يمكن لعبها على Game9K حاليًا. جرّب لعبة أخرى.",
    "play.hiddenSuggest":
        "قد يعجبك",
    "games.sortBy":
        "ترتيب",
    "games.sortQ":
        "الجودة",
    "games.sortNew":
        "الأحدث",
    "games.sortPopular":
        "الأكثر لعبًا هذا الأسبوع",
    "skills.title":
        "ملف المهارات",
    "skills.intro":
        "كل أسبوع تُقارن أفضل نتائجك بكل من لعب الألعاب نفسها خلال آخر 28 يومًا، على مقياس من 0 إلى 100. لا توجد نتيجة إجمالية.",
    "skills.thisDevice":
        "ملف هذا الجهاز. سجّل الدخول للاحتفاظ به على كل الأجهزة.",
    "skills.playMore":
        "العب أكثر لترى",
    "skills.latest":
        "آخر أسبوع",
    "skills.week":
        "أسبوع {date}",
    "skills.noScore":
        "لا نتيجة",
    "skills.table":
        "عرض كجدول",
    "skills.weekCol":
        "الأسبوع",
    "skills.practiceTitle":
        "تدرّب على {skill}",
    "skills.practiceIntro":
        "هذه أضعف مهاراتك الآن. جرّب خطة من 3 مراحل أو لعبة لم تلعبها:",
    "skills.planCta":
        "خطة تدريب {skill}",
    "skills.empty":
        "لا توجد نتائج مهارات بعد. تُحسب كل ليلة عندما تلعب 3 جولات على الأقل من ألعاب ذات مهارة خلال الأسبوع.",
    "skills.offline":
        "تعذّر تحميل الملف. حاول لاحقًا.",
    "skills.chartLabel":
        "{skill}: نتائج 12 أسبوعًا",
    "nav.skills":
        "المهارات",
    "recap.title":
        "ملخّص",
    "recap.weekTitle":
        "الأسبوع {from} – {to}",
    "recap.weekEmpty":
        "لم تلعب الأسبوع الماضي. نراك هذا الأسبوع!",
    "recap.rounds":
        "جولات",
    "recap.minutes":
        "دقائق لعب",
    "recap.days":
        "أيام لعب",
    "recap.records":
        "أرقام قياسية جديدة",
    "recap.newGames":
        "ألعاب جديدة جُرّبت",
    "recap.streak":
        "أيام السلسلة الحالية",
    "recap.topGame":
        "الأكثر لعبًا",
    "recap.improved":
        "الأكثر تحسنًا: {skill} (+{n})",
    "recap.yearTitle":
        "عامك {year}",
    "recap.yearOpen":
        "متاح حتى 15 فبراير، في الوقت المناسب لعيد تيت.",
    "recap.gamesPlayed":
        "ألعاب لُعبت",
    "recap.longest":
        "أطول سلسلة (أيام)",
    "recap.topGames":
        "أكثر الألعاب لعبًا",
    "recap.topSkill":
        "المهارة الأبرز: {skill}",
    "recap.cardAlt":
        "بطاقة ملخّص {year}",
    "recap.download":
        "تنزيل الصورة",
    "recap.share":
        "مشاركة",
    "recap.shareText":
        "عامي {year} على Game9K: {rounds} جولة، {games} لعبة. وأنت؟",
    "recap.publicNote":
        "الصورة المشتركة لا تتضمن وقت اللعب ولا نتائج المهارات.",
    "recap.signInToShare":
        "سجّل الدخول لمشاركة عامك.",
    "quality.trial":
        "قيد التجربة",
    "quality.badgeLabel":
        "درجة الجودة {q}. لماذا هذه اللعبة على الرف",
    "quality.trialLabel":
        "اللعبة قيد التجربة. لماذا هي على الرف",
    "quality.sheetTitle":
        "لماذا هذه اللعبة على الرف",
    "quality.sheetIntro":
        "يُحسب Q (0–100) كل ليلة من طريقة لعب الناس لهذه اللعبة خلال 28 يومًا مقارنةً بالكتالوج كله.",
    "quality.trialBody":
        "لدى هذه اللعبة أقل من 200 جلسة في 28 يومًا، وهذا لا يكفي لـ Q. وهي قيد التجربة تجتاز البوابات القانونية والأمنية والتقنية نفسها كغيرها.",
    "quality.E":
        "الجاذبية",
    "quality.D":
        "تطوير الذات",
    "quality.S":
        "اجتماعي ومشاركة",
    "quality.T":
        "الجانب التقني",
    "quality.P":
        "الإتقان والمتعة",
    "quality.M":
        "الصحة الاقتصادية",
    "quality.E.hint":
        "الوقت والجولات لكل لاعب، والعودة في اليوم التالي",
    "quality.S.hint":
        "المشاركات لكل 1000 جلسة، بطاقات النتيجة",
    "quality.P.hint":
        "تقييم لجنة الاختيار",
    "quality.neutral":
        "لم يُقَس بعد: قيمة محايدة مؤقتًا",
    "quality.weight":
        "الوزن {w}%",
    "quality.close":
        "إغلاق",
    "reminder.label":
        "تذكير التحدي اليومي",
    "reminder.help":
        "من الساعة 7 مساءً، إن لم تلعب اليوم تظهر ملاحظة صغيرة في التطبيق. بلا بريد ولا إشعارات. يُحفظ على هذا الجهاز.",
    "reminder.off":
        "إيقاف",
    "pin.add":
        "تثبيت الرقم القياسي",
    "pin.remove":
        "إلغاء التثبيت",
    "pin.done":
        "تم التثبيت في ملفك.",
    "pin.limit":
        "ثبّتَّ 3 ألعاب. ألغِ تثبيت واحدة أولًا.",
    "pin.noRecord":
        "لا يوجد رقم متزامن لهذه اللعبة بعد. حاول بعد قليل.",
    "pin.error":
        "تعذّر التثبيت. حاول لاحقًا.",
    "profile.highlights":
        "الإنجازات",
    "profile.level":
        "المستوى",
    "profile.longestStreak":
        "أطول سلسلة (أيام)",
    "profile.gamesPlayed":
        "ألعاب لُعبت",
    "profile.pinned":
        "أرقام مثبّتة",
    "profile.points":
        "{n} نقطة",
    "play.removedTitle":
        "تمت إزالة اللعبة",
    "play.removedText":
        "لا يضم Game9K ألعاب الورق ولا الألعاب القائمة على المراهنة. جرّب لعبة أخرى.",
    "play.showMore":
        "عرض المزيد",
    "event.xmas.title":
        "عيد الميلاد 2026",
    "event.xmas.subtitle":
        "14 يومًا، لعبة شتوية كل يوم، من 18 إلى 31 ديسمبر. العب مع مجموعة أصدقائك واحصل على شارة عيد الميلاد 2026.",
    "event.phase.upcoming":
        "يبدأ بعد {n} أيام",
    "event.phase.live":
        "جارٍ الآن",
    "event.phase.ended":
        "انتهى",
    "event.today":
        "تحدي اليوم",
    "event.todayDone":
        "تم! +100 نقطة في الحدث. نراك غدًا.",
    "event.calendar":
        "تقويم 14 يومًا",
    "event.locked":
        "لم يُفتح بعد",
    "event.points":
        "{n} نقطة",
    "event.myScore":
        "نقاطك",
    "event.daysDone":
        "{n}/{total} أيام مكتملة",
    "event.badgeProgress":
        "أكمل التحدي في {target} أيام لتحصل على شارة عيد الميلاد 2026",
    "event.badgeEarned":
        "حصلت على شارة عيد الميلاد 2026",
    "event.rules.title":
        "كيف تُحسب النقاط",
    "event.rules.challenge":
        "أكمل تحدي اليوم: +100 نقطة",
    "event.rules.rounds":
        "كل جولة في ذلك اليوم: +10 نقاط، بحد أقصى +50 يوميًا",
    "event.rules.fair":
        "لا جوائز ولا رسوم ولا مراهنات. النقاط للمقارنة مع مجموعة أصدقائك فقط.",
    "event.boards":
        "لوحات مجموعات الأصدقاء",
    "event.boards.signIn":
        "سجّل الدخول لرؤية الترتيب مع مجموعات أصدقائك",
    "event.boards.empty":
        "لست في أي مجموعة أصدقاء بعد. أنشئ واحدة وادعُ أصدقاءك.",
    "event.boards.create":
        "أنشئ مجموعة",
    "event.boards.paused":
        "المشاركة متوقفة",
    "event.boards.you":
        "أنت",
    "event.banner.upcoming":
        "عيد الميلاد 2026 يبدأ بعد {n} أيام: 14 يومًا و14 لعبة شتوية",
    "event.banner.live":
        "عيد الميلاد 2026 جارٍ: اليوم {day}/{total}",
    "event.banner.cta":
        "عرض الحدث",
    "event.ended.note":
        "انتهى الحدث. شكرًا للعب على Game9K!",
    "event.error":
        "تعذّر تحميل الحدث. حاول بعد دقائق.",
    "badge.christmas2026.name":
        "عيد الميلاد 2026",
    "badge.christmas2026.desc":
        "أكمل التحدي في {target} أيام خلال عيد الميلاد 2026",
    "adm.tabGrowth":
        "النمو",
    "growth.weekly":
        "معامل K الأسبوعي",
    "growth.kTarget":
        "هدف K للمرحلة 1: {low}–{high}",
    "growth.week":
        "الأسبوع",
    "growth.active":
        "اللاعبون النشطون",
    "growth.shareClicks":
        "المشاركات",
    "growth.invitesPerActive":
        "دعوات لكل لاعب",
    "growth.firstPlays":
        "لاعبون جدد عبر الروابط",
    "growth.conversion":
        "التحويل",
    "growth.kStrict":
        "K الصارم",
    "growth.channels":
        "قمع المشاركة حسب القناة (8 أسابيع)",
    "growth.channel":
        "القناة",
    "growth.links":
        "روابط منشأة",
    "growth.opens":
        "فتحات الرابط",
    "growth.qualified":
        "عادوا في يوم آخر",
    "growth.retention":
        "الاحتفاظ D1 / D7 / D30",
    "growth.retentionNote":
        "لاعبون جدد خلال آخر 90 يومًا؛ الرقم بين القوسين هو عدد من مرّ عليهم وقت كافٍ.",
    "growth.bySource":
        "حسب المصدر",
    "growth.byGame":
        "حسب أول لعبة",
    "growth.source.link":
        "من رابط مشاركة",
    "growth.source.direct":
        "مباشر",
    "growth.players":
        "اللاعبون",
    "growth.empty":
        "لا توجد بيانات بعد.",
    "growth.error":
        "تعذّر تحميل أرقام النمو.",
    "reviewPrompt.text":
        "لعبت {game} 3 مرات. كم نجمة تعطيها؟",
    "reviewPrompt.guest":
        "سجّل الدخول لتقييم هذه اللعبة ومساعدة الآخرين.",
    "reviewPrompt.write":
        "اكتب مراجعة",
    "nav.pcConsole":
        "ألعاب الحاسوب/المنصّات",
    "pc.title":
        "ألعاب الحاسوب والمنصّات",
    "pc.lead":
        "تابع ألعاب الحاسوب والمنصّات التي تلعبها أو تنوي لعبها، وقارن الأسعار قبل الشراء.",
    "pc.searchPlaceholder":
        "ابحث عن ألعاب الحاسوب/المنصّات…",
    "pc.popular":
        "الأكثر رواجًا الآن",
    "gamepage.foldInfo":
        "التفاصيل",
    "gamepage.foldAbout":
        "نبذة",
    "gamepage.foldRelated":
        "ألعاب ذات صلة",
    "roadmap.item.4.0.0.title":
        "المرحلة 1 · العب فورًا، تقدّم، ادعُ أصدقاءك",
    "roadmap.item.4.0.0.description":
        "Game9K لكل لاعب: افتح والعب، شاهد تقدّمك، وادعُ أصدقاءك برابط واحد.",
    "roadmap.item.4.0.0.features.1":
        "أكثر من 1500 لعبة فورية مختارة بمؤشر الجودة Q",
    "roadmap.item.4.0.0.features.2":
        "بطاقات النتائج والأرقام القياسية وتحدّي الأصدقاء برابط",
    "roadmap.item.4.0.0.features.3":
        "تحدٍّ يومي وسلسلة أيام مع أيام راحة",
    "roadmap.item.4.0.0.features.4":
        "مستويات ونقاط خبرة وشارات وملف من ست مهارات",
    "roadmap.item.4.0.0.features.5":
        "مجموعات الأصدقاء: سلاسل وترتيب مشترك",
    "roadmap.item.4.0.0.features.6":
        "ملخصات أسبوعية وسنوية مع بطاقة للمشاركة",
    "roadmap.item.4.0.0.features.7":
        "تسجيل الدخول عبر Zalo؛ يُحفظ تقدّم الضيف عند الدخول",
    "roadmap.item.4.0.0.features.8":
        "فعالية عيد الميلاد 2026",
    "roadmap.item.4.0.0.improvements.1":
        "المشاركة عبر Zalo أولًا؛ يُقاس معامل K أسبوعيًا",
    "roadmap.item.4.0.0.improvements.2":
        "حدود وقت اللعب لمن هم دون 18 على كل الأجهزة",
    "roadmap.item.4.0.0.improvements.3":
        "أرتب على الهاتف: ألواح سفلية وقوائم قابلة للطي وتحميل تدريجي",
    "roadmap.item.4.0.0.fixes.1":
        "إزالة جميع ألعاب الورق والقمار",
    "roadmap.item.5.0.0.title":
        "المرحلة 2 · الانفتاح على استوديوهات الألعاب",
    "roadmap.item.5.0.0.description":
        "تقدّم الاستوديوهات الفيتنامية ألعابها وترى أرقامها وتحقق الإيرادات؛ وخطة Plus لمن يريد الدعم.",
    "roadmap.item.5.0.0.features.1":
        "بوابة الاستوديو: قدّم ألعابك واحصل على 65% من إيرادات زيارات Game9K",
    "roadmap.item.5.0.0.features.2":
        "لوحة بيانات للاستوديو واختبار تمهيدي قبل العرض",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: تمويل الاستوديوهات على مراحل",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: بلا إعلانات مع السجل الكامل",
    "roadmap.item.5.0.0.features.5":
        "تنبيهات للتحدي اليومي (اختيارية)",
    "roadmap.item.5.0.0.improvements.1":
        "غرف لعب جماعي برابط بعد المراجعة القانونية",
    "roadmap.item.6.0.0.title":
        "المرحلة 3 · Game9K للأعمال",
    "roadmap.item.6.0.0.description":
        "إدخال المكتبة المختارة في تطبيقات الشركاء (المحافظ والبنوك وشركات الاتصالات).",
    "roadmap.item.6.0.0.features.1":
        "نسخة بعلامة الشريك لأول شريك أو شريكين تجريبيين",
    "roadmap.item.6.0.0.features.2":
        "صفحة عامة لـ Game9K للأعمال",
    "about.reasonsTitle":
        "10 أسباب للعب على Game9K",
    "about.reason1Title":
        "الفيتنامية من الأساس",
    "about.reason1Text":
        "الواجهة والبحث والمساعدة بالفيتنامية، مع 11 لغة أخرى.",
    "about.reason2Title":
        "الألعاب السريعة أولًا",
    "about.reason2Text":
        "يُقاس زمن التحميل ويدخل في مؤشر الجودة؛ وتتراجع الألعاب البطيئة.",
    "about.reason3Title":
        "مصمّم للهاتف أولًا",
    "about.reason3Text":
        "لا حاجة للتثبيت؛ صفحات تُحمَّل تدريجيًا وأزرار كبيرة ونماذج تنبثق من الأسفل.",
    "about.reason4Title":
        "رفّ مختار بدرجات معلنة",
    "about.reason4Text":
        "لكل لعبة درجة Q؛ اضغط عليها لترى سبب اختيارها.",
    "about.reason5Title":
        "شاهد تقدّمك",
    "about.reason5Text":
        "مستويات وأرقام قياسية وست مهارات وسلاسل وملخص سنوي من كل لعبة تلعبها.",
    "about.reason6Title":
        "ادعُ أصدقاءك عبر Zalo",
    "about.reason6Text":
        "أرسل بطاقة نتيجة أو رابط تحدٍّ؛ وتتشارك مجموعات الأصدقاء السلاسل والترتيب.",
    "about.reason7Title":
        "تحدٍّ كل يوم",
    "about.reason7Text":
        "تحدٍّ يومي وسلسلة بأيام راحة وفعاليات موسمية مثل عيد الميلاد.",
    "about.reason8Title":
        "ملتزم بالقانون الفيتنامي",
    "about.reason8Text":
        "حدود وقت للّاعبين دون 18؛ لا ألعاب ورق ولا قمار.",
    "about.reason9Title":
        "العب الآن والحساب لاحقًا",
    "about.reason9Text":
        "يُحفظ تقدّمك على جهازك؛ سجّل الدخول عبر Zalo متى أردته على كل الأجهزة.",
    "about.reason10Title":
        "شفافية بلا مكافآت مالية",
    "about.reason10Text":
        "معادلة الاختيار معلنة؛ لا مكافآت نقدية للإحالة ولا أرقام مستخدمين مضخّمة.",
    "adm.tabCuration":
        "مراجعة الألعاب",
    "cur.shelf.FEATURED":
        "مميّز",
    "cur.shelf.SHELF":
        "على الرف",
    "cur.shelf.TRIAL":
        "تجريبي",
    "cur.shelf.HIDDEN":
        "مخفي",
    "cur.shelf.REMOVED":
        "مُزال",
    "cur.all":
        "الكل",
    "cur.search":
        "ابحث باسم اللعبة…",
    "cur.snapshot":
        "حُسب Q في {date}",
    "cur.loadError":
        "تعذّر تحميل القائمة.",
    "cur.empty":
        "لا توجد ألعاب مطابقة.",
    "cur.page":
        "الصفحة {page}/{pages}",
    "cur.prev":
        "السابق",
    "cur.next":
        "التالي",
    "cur.sessions":
        "{n} تحميل / 28 يومًا",
    "cur.colShelf":
        "الرف",
    "cur.colAge":
        "العمر",
    "cur.ageAll":
        "كل الأعمار",
    "cur.colSkill1":
        "المهارة الرئيسية",
    "cur.colSkill2":
        "المهارة الثانوية",
    "cur.noSkill":
        "لا شيء",
    "cur.colPanel":
        "درجة اللجنة P (0–100)",
    "cur.reason":
        "السبب (لفريق الإدارة)",
    "cur.save":
        "حفظ",
    "cur.saved":
        "تم الحفظ",
    "cur.error":
        "تعذّر الحفظ",
    "cur.reasonRequired":
        "يلزم ذكر سبب لإخفاء لعبة أو إزالتها",
};

const fr: Catalogue = {
    "nav.home":
        "Accueil",
    "nav.search":
        "Rechercher",
    "nav.openSearch":
        "Ouvrir la recherche",
    "nav.closeSearch":
        "Fermer la recherche",
    "nav.menu":
        "Menu",
    "nav.searchPlaceholder":
        "Rechercher des jeux...",
    "nav.signIn":
        "Se connecter",
    "nav.language":
        "Langue",
    "nav.languageChange":
        "Changer de langue",
    "theme.enableLight":
        "Activer le mode clair",
    "theme.enableDark":
        "Activer le mode sombre",
    "footer.navigation":
        "Navigation",
    "footer.legal":
        "Mentions légales",
    "footer.about":
        "À propos",
    "footer.terms":
        "Conditions d'utilisation",
    "footer.privacy":
        "Politique de confidentialité",
    "footer.aboutGame9K":
        "À propos de Game9K",
    "footer.roadmap":
        "Feuille de route",
    "footer.rights":
        "Tous droits réservés.",
    "footer.poweredBy":
        "Les données de jeux sont fournies par",
    "home.title":
        "Game9K",
    "home.trending":
        "Tendances du moment",
    "home.bestOf2024":
        "Le meilleur de 2026",
    "home.recentlyReleased":
        "Sorties récentes",
    "home.comingSoon":
        "Bientôt disponible",
    "home.unavailableTitle":
        "Le catalogue de jeux est temporairement indisponible",
    "home.unavailableText":
        "Impossible de joindre le fournisseur de données de jeux. Le reste du site fonctionne normalement — réessayez dans quelques minutes.",
    "games.none":
        "Aucun jeu trouvé",
    "intro.subtitle":
        "**Une to-do list de jeux \"qui valent le coup\"**, que vous possédez déjà ou comptez jouer mais que vous n'avez pas encore eu le temps de commencer ou de finir. Elle vous aide à **gérer votre ludothèque personnelle** et à décider quel jeu jouer d'abord et lequel ensuite, pour ne plus être submergé ni rien oublier. Utile surtout **avant ou pendant** le jeu (suivez la progression : Pas commencé, En cours, Terminé, En pause).",
    "intro.joinGamers":
        "Rejoignez la communauté de joueurs",
    "intro.openBacklog":
        "Ouvrir ma to-do list",
    "intro.f1Title":
        "Votre to-do list de jeux \"qui valent le coup\"",
    "intro.f1Text":
        "Organisez facilement votre collection de jeux toujours plus grande",
    "intro.f2Title":
        "Suivez votre progression",
    "intro.f2Text":
        "Surveillez votre parcours de jeu et votre taux de complétion",
    "intro.f3Title":
        "Découvrez des jeux",
    "intro.f3Text":
        "Trouvez votre prochain jeu favori dans notre vaste base de données",
    "intro.f4Title":
        "XP et famille",
    "intro.f4Text":
        "Gagnez de l'XP, montez de niveau et jouez ensemble en famille",
    "intro.f5Title":
        "Échangez avec les joueurs",
    "intro.f5Text":
        "Partagez vos expériences de jeu avec la communauté",
    "intro.f6Title":
        "Critiques de jeux",
    "intro.f6Text":
        "Lisez et rédigez des critiques pour aider les autres joueurs à choisir",
    "intro.gamesInDatabase":
        "Jeux d'arcade",
    "intro.priceMonitoring":
        "Jouez où que vous soyez",
    "intro.free":
        "Gratuit",
    "intro.forever":
        "Pour toujours",
    "signIn.title":
        "Bienvenue sur Game9K",
    "signIn.join":
        "Rejoignez notre communauté de joueurs",
    "signIn.google":
        "Se connecter avec Google",
    "signIn.discord":
        "Se connecter avec Discord",
    "signIn.backHome":
        "Retour à l'accueil",
    "signIn.discordUnavailable":
        "Discord n'est pas encore configuré sur Game9K. Veuillez vous connecter avec Google.",
    "signIn.failed":
        "La connexion a échoué. Veuillez réessayer.",
    "signIn.moreSoon":
        "D'autres méthodes de connexion arrivent bientôt !",
    "signIn.featureProgress":
        "Suivez votre progression de jeu",
    "signIn.featureDiscover":
        "Découvrez de nouveaux jeux",
    "signIn.featureShare":
        "Partagez votre parcours de jeu",
    "status.played":
        "Terminé",
    "status.playing":
        "En cours",
    "status.dropped":
        "En pause",
    "status.planToPlay":
        "Pas commencé",
    "status.set":
        "Définir comme",
    "status.remove":
        "Cliquez pour retirer le statut",
    "search.title":
        "Rechercher des jeux",
    "search.placeholder":
        "Rechercher des jeux, genres ou thèmes...",
    "search.button":
        "Rechercher",
    "search.resultsFor":
        "{count} résultats pour « {term} »",
    "search.searchingFor":
        "Recherche toujours en cours pour « {term} »",
    "search.filtersActive":
        "{count} filtres actifs",
    "search.filters":
        "Filtres",
    "search.openFilters":
        "Ouvrir les filtres",
    "search.applyFilters":
        "Appliquer les filtres",
    "search.noResultsLine":
        "Recherche terminée : aucun jeu ne correspond à « {term} »",
    "search.noGamesTitle":
        "Pas encore de résultat",
    "search.noGamesText":
        "Aucun jeu ne correspond à « {term} ». Essayez un autre mot-clé ou retirez des filtres.",
    "search.clear":
        "Effacer la recherche",
    "search.startTitle":
        "Commencez votre recherche",
    "search.startText":
        "Saisissez un nom de jeu, un genre ou un thème pour découvrir des jeux formidables.",
    "filters.genres":
        "Genres",
    "filters.themes":
        "Thèmes",
    "filters.platforms":
        "Plateformes",
    "filters.perspectives":
        "Perspectives",
    "filters.gameModes":
        "Modes de jeu",
    "profile.memberSince":
        "Membre depuis {date}",
    "profile.allStatuses":
        "Tout",
    "profile.games":
        "Jeux",
    "profile.reviews":
        "Avis",
    "profile.searchPlaceholder":
        "Rechercher des jeux...",
    "profile.noGamesYetTitle":
        "Aucun jeu pour l'instant",
    "profile.noGamesYetText":
        "Cet utilisateur n'a encore ajouté aucun jeu à sa collection.",
    "profile.noGamesFoundTitle":
        "Aucun jeu trouvé",
    "profile.noGamesFoundSearch":
        "Aucun jeu trouvé pour « {term} » dans {category}.",
    "profile.noGamesInCategory":
        "Aucun jeu dans {category} pour l'instant.",
    "profile.loadingGames":
        "Chargement des jeux...",
    "profile.previous":
        "Précédent",
    "profile.next":
        "Suivant",
    "profile.pageOf":
        "Page {page} sur {total}",
    "profile.suspended":
        "Compte suspendu",
    "profile.suspendedText":
        "Cet utilisateur a été banni et ne peut plus accéder au site.",
    "profile.unknown":
        "Inconnu",
    "settings.title":
        "Paramètres du profil",
    "settings.displayName":
        "Nom affiché",
    "settings.displayNamePlaceholder":
        "Saisissez votre nom affiché",
    "settings.displayNameHelp":
        "C'est ainsi que votre nom apparaîtra aux autres utilisateurs",
    "settings.username":
        "Nom d'utilisateur",
    "settings.usernamePlaceholder":
        "Saisissez votre nom d'utilisateur",
    "settings.usernameAvailable":
        "Nom d'utilisateur disponible",
    "settings.usernameTaken":
        "Nom d'utilisateur déjà pris",
    "settings.usernameHelp":
        "Doit contenir entre 3 et 255 caractères. Seuls les lettres, chiffres, tirets bas (_) et tirets (-) sont autorisés. Pas d'espaces.",
    "settings.bio":
        "Bio",
    "settings.bioPlaceholder":
        "Parlez de vous aux autres...",
    "settings.bioCounter":
        "{count}/500 caractères",
    "settings.publicProfile":
        "Rendre mon profil public",
    "settings.publicProfileHelp":
        "Lorsqu'il est activé, les autres utilisateurs peuvent voir votre profil et votre collection de jeux",
    "settings.publicReviews":
        "Rendre tous mes avis publics",
    "settings.publicReviewsHelp":
        "Lorsque cette option est activée, les autres peuvent lire les avis que vous écrivez sur les pages de jeux. Sinon, seuls vous et les administrateurs peuvent les voir — indépendamment du réglage de profil ci-dessus.",
    "settings.save":
        "Enregistrer les modifications",
    "settings.saving":
        "Enregistrement...",
    "settings.loading":
        "Chargement...",
    "settings.updated":
        "Profil mis à jour avec succès !",
    "settings.updateFailed":
        "Échec de la mise à jour du profil",
    "settings.updateError":
        "Une erreur est survenue lors de la mise à jour de votre profil",
    "settings.invalidUsername":
        "Format de nom d'utilisateur invalide",
    "settings.invalidResponse":
        "Erreur serveur : format de réponse invalide",
    "error.title":
        "Une erreur est survenue !",
    "error.text":
        "Nous avons rencontré une erreur inattendue : {name}",
    "error.retry":
        "Réessayer",
    "error.or":
        "ou",
    "error.home":
        "Retour à l'accueil",
    "notFound.title":
        "404 - Page introuvable",
    "notFound.text":
        "Désolé, nous n'avons pas trouvé la page que vous cherchez.",
    "roadmap.title":
        "Feuille de route de Game9K",
    "roadmap.subtitle":
        "Suivez l'évolution de Game9K à travers nos mises à jour chronologiques. De la version initiale aux fonctionnalités à venir.",
    "roadmap.statusCompleted":
        "Terminé",
    "roadmap.statusInProgress":
        "En cours",
    "roadmap.statusPlanned":
        "Prévu",
    "roadmap.categoryMajor":
        "Majeur",
    "roadmap.categoryMinor":
        "Mineur",
    "roadmap.categoryPatch":
        "Correctif",
    "roadmap.newFeatures":
        "Nouvelles fonctionnalités",
    "roadmap.improvements":
        "Améliorations",
    "roadmap.fixes":
        "Corrections",
    "roadmap.contribute":
        "Vous voulez contribuer au développement de Game9K ?",
    "roadmap.item.3.0.0.title":
        "Fonctionnalités à venir",
    "roadmap.item.3.0.0.description":
        "Fonctionnalités prévues pour la prochaine version majeure.",
    "roadmap.item.3.0.0.features.1":
        "Fonctions sociales et système d'amis",
    "roadmap.item.3.0.0.features.2":
        "Export de votre to-do list de jeux \"qui valent le coup\"",
    "roadmap.item.3.0.0.features.3":
        "Système de succès personnalisés",
    "roadmap.item.3.0.0.features.4":
        "Intégration de nouvelles plateformes de jeux",
    "roadmap.item.3.0.0.features.5":
        "Analyses et statistiques avancées",
    "roadmap.item.3.0.0.features.6":
        "Système d'étiquettes personnalisées",
    "roadmap.item.3.0.0.features.7":
        "Recommandations selon vos goûts",
    "roadmap.item.3.0.0.features.8":
        "Système XP/HP et série quotidienne (gamification)",
    "roadmap.item.3.0.0.features.9":
        "Espace famille : vue parent accompagnant la progression du joueur",
    "roadmap.item.3.0.0.improvements.1":
        "Tableau de bord plus personnalisé",
    "roadmap.item.3.0.0.improvements.2":
        "Meilleure expérience mobile",
    "roadmap.item.3.0.0.improvements.3":
        "Filtres et recherche avancés",
    "roadmap.item.2.0.0.title":
        "Refonte complète de la plateforme",
    "roadmap.item.2.0.0.description":
        "Refonte majeure et extension des fonctionnalités, avec gestion des utilisateurs et système d'avis complet.",
    "roadmap.item.2.0.0.features.1":
        "Refonte complète avec une interface moderne",
    "roadmap.item.2.0.0.features.2":
        "Système d'avis avancé avec texte et note de 1 à 5 étoiles",
    "roadmap.item.2.0.0.features.3":
        "Tableau d'administration complet",
    "roadmap.item.2.0.0.features.4":
        "Système de signalement des avis et des profils",
    "roadmap.item.2.0.0.features.5":
        "Nouveaux moyens de connexion : Discord et Steam",
    "roadmap.item.2.0.0.features.6":
        "Profil avec biographie et réglages de confidentialité",
    "roadmap.item.2.0.0.features.7":
        "Profil public ou privé",
    "roadmap.item.2.0.0.features.8":
        "Historique des avis sur le profil",
    "roadmap.item.2.0.0.features.9":
        "Système de tickets pour traiter les signalements",
    "roadmap.item.2.0.0.features.10":
        "Système de bannissement et de suspension",
    "roadmap.item.2.0.0.features.11":
        "Conditions d'utilisation et politique de confidentialité mises à jour",
    "roadmap.item.2.0.0.features.12":
        "Nouvelle page de feuille de route pour suivre l'évolution",
    "roadmap.item.2.0.0.improvements.1":
        "To-do list simplifiée, seulement 4 états",
    "roadmap.item.2.0.0.improvements.2":
        "Sélection du statut plus rapide",
    "roadmap.item.2.0.0.improvements.3":
        "Changer le statut depuis la carte du jeu sans ouvrir la fiche",
    "roadmap.item.2.0.0.improvements.4":
        "Profil refondu avec plus d'options de modification",
    "roadmap.item.2.0.0.improvements.5":
        "Page d'accueil mieux pensée pour les nouveaux venus",
    "roadmap.item.2.0.0.improvements.6":
        "Navigation et expérience améliorées",
    "roadmap.item.2.0.0.improvements.7":
        "Meilleure adaptation au mobile",
    "roadmap.item.2.0.0.improvements.8":
        "Performance et temps de chargement optimisés",
    "roadmap.item.2.0.0.fixes.1":
        "Diverses incohérences d'interface corrigées",
    "roadmap.item.2.0.0.fixes.2":
        "Cas limites d'authentification corrigés",
    "roadmap.item.2.0.0.fixes.3":
        "Meilleure gestion des erreurs et des messages",
    "roadmap.item.2.0.0.fixes.4":
        "Optimisation de la base de données",
    "roadmap.item.1.0.0.title":
        "Sortie de la comparaison de prix en temps réel",
    "roadmap.item.1.0.0.description":
        "Version officielle avec comparaison de prix en temps réel et nettes améliorations de l'expérience.",
    "roadmap.item.1.0.0.features.1":
        "Comparaison de prix en temps réel",
    "roadmap.item.1.0.0.features.2":
        "Notifications de succès et d'erreur",
    "roadmap.item.1.0.0.features.3":
        "Image de profil par défaut",
    "roadmap.item.1.0.0.features.4":
        "Récupération des données utilisateur côté serveur",
    "roadmap.item.1.0.0.improvements.1":
        "Fenêtre de changement de statut plus claire",
    "roadmap.item.1.0.0.improvements.2":
        "Améliorations du profil et du menu utilisateur",
    "roadmap.item.1.0.0.improvements.3":
        "Performances optimisées côté serveur",
    "roadmap.item.1.0.0.fixes.1":
        "Suppression des fichiers inutiles",
    "roadmap.item.1.0.0.fixes.2":
        "Corrections d'interface et de responsive",
    "roadmap.item.beta-6.title":
        "Mentions légales et politiques",
    "roadmap.item.beta-6.description":
        "Ajout des pages légales et des politiques de confidentialité.",
    "roadmap.item.beta-6.features.1":
        "Conditions d'utilisation",
    "roadmap.item.beta-6.features.2":
        "Politique de confidentialité",
    "roadmap.item.beta-6.features.3":
        "Informations sur le développeur dans le pied de page",
    "roadmap.item.beta-6.improvements.1":
        "Meilleure structure de navigation légale",
    "roadmap.item.beta-6.improvements.2":
        "Informations complètes dans le pied de page",
    "roadmap.item.beta-5.title":
        "Système de gestion des jeux",
    "roadmap.item.beta-5.description":
        "Mise en place complète de la gestion des statuts de jeu.",
    "roadmap.item.beta-5.features.1":
        "API pour obtenir le statut d'un jeu par utilisateur",
    "roadmap.item.beta-5.features.2":
        "Intégration des données IGDB pour les listes",
    "roadmap.item.beta-5.features.3":
        "Composant de carte de jeu réutilisable",
    "roadmap.item.beta-5.features.4":
        "Pagination des listes de jeux",
    "roadmap.item.beta-5.improvements.1":
        "Limitation du débit optimisée (60 requêtes/minute)",
    "roadmap.item.beta-5.improvements.2":
        "Meilleure organisation des composants",
    "roadmap.item.beta-5.fixes.1":
        "Corrections de déploiement et de configuration des images",
    "roadmap.item.beta-5.fixes.2":
        "Optimisation des requêtes en base",
    "roadmap.item.beta-4.title":
        "Système de profil utilisateur",
    "roadmap.item.beta-4.description":
        "Mise en place complète du système de profils.",
    "roadmap.item.beta-4.features.1":
        "Pages de profil",
    "roadmap.item.beta-4.features.2":
        "Système de nom d'utilisateur unique",
    "roadmap.item.beta-4.features.3":
        "Page d'accueil personnalisée",
    "roadmap.item.beta-4.features.4":
        "Page de réglages",
    "roadmap.item.beta-4.improvements.1":
        "Interface de connexion améliorée",
    "roadmap.item.beta-4.improvements.2":
        "Meilleure expérience de navigation",
    "roadmap.item.beta-4.fixes.1":
        "Corrections de build sur les réglages",
    "roadmap.item.beta-4.fixes.2":
        "Vérification de session sur toutes les routes",
    "roadmap.item.beta-3.title":
        "Migration vers Prisma",
    "roadmap.item.beta-3.description":
        "Migration complète de la base de données vers Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Intégration complète de Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Schéma de base optimisé",
    "roadmap.item.beta-3.features.3":
        "Adaptateurs NextAuth.js avec Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Meilleure gestion des connexions",
    "roadmap.item.beta-3.improvements.2":
        "Requêtes optimisées pour la performance",
    "roadmap.item.beta-3.fixes.1":
        "Corrections de déploiement Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Vérification de session dans les API",
    "roadmap.item.beta-2.title":
        "Améliorations de performance et d'interface",
    "roadmap.item.beta-2.description":
        "Optimisations de performance et améliorations de l'interface.",
    "roadmap.item.beta-2.improvements.1":
        "Balises img remplacées par Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "Meilleur composant de résultats vides",
    "roadmap.item.beta-2.improvements.3":
        "Optimisation de la connexion à la base",
    "roadmap.item.beta-2.fixes.1":
        "Corrections de déploiement et du proxy IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Pré-remplissage du statut dans la fenêtre",
    "roadmap.item.beta-1.title":
        "Première version bêta",
    "roadmap.item.beta-1.description":
        "Première version bêta de Game9K avec connexion et navigation de base.",
    "roadmap.item.beta-1.features.1":
        "Connexion Google OAuth de base",
    "roadmap.item.beta-1.features.2":
        "Barre de navigation responsive",
    "roadmap.item.beta-1.features.3":
        "Recherche de jeux intégrée à l'API IGDB",
    "roadmap.item.beta-1.features.4":
        "Page de détails d'un jeu",
    "roadmap.item.beta-1.features.5":
        "Système de changement de statut",
    "about.title":
        "À propos de Game9K",
    "about.subtitle":
        "Un portail de jeux instantanés pour tous : ouvrez et jouez, progressez, invitez vos amis.",
    "about.missionTitle":
        "Notre mission",
    "about.missionP1":
        "Game9K sélectionne les meilleurs jeux web pour jouer tout de suite sur téléphone ou ordinateur, sans installation ni compte.",
    "about.missionP2":
        "Chaque partie compte : records, série et compétences progressent sur tous les jeux, et un lien suffit pour inviter vos amis.",
    "about.communityTitle":
        "Porté par la communauté",
    "about.communityP1":
        "Mais Game9K est plus qu'un simple outil personnel ; c'est une plateforme portée par la communauté, créée par des joueurs pour des joueurs.",
    "about.communityP2":
        "Que vous cherchiez à découvrir de nouveaux titres, à classer votre collection existante ou à partager vos listes avec vos amis, Game9K vous accompagne. Notre objectif est de rassembler les joueurs et de créer un espace où partager vos expériences et en découvrir de nouvelles.",
    "about.offerTitle":
        "Ce que nous proposons",
    "about.offer1Title":
        "Gestion des jeux",
    "about.offer1Text":
        "Organisez votre collection avec des statuts personnalisés, un suivi de progression et des catégories personnelles.",
    "about.offer2Title":
        "Découverte",
    "about.offer2Text":
        "Explorez des milliers de jeux grâce à des filtres avancés, des titres tendance et des recommandations personnalisées.",
    "about.offer3Title":
        "Communauté",
    "about.offer3Text":
        "Échangez avec d'autres joueurs, partagez votre parcours et découvrez de nouveaux titres grâce aux fonctions communautaires.",
    "about.offer4Title":
        "Multiplateforme",
    "about.offer4Text":
        "Accédez à votre bibliothèque depuis n'importe où grâce à notre design responsive qui fonctionne sur tous les appareils.",
    "about.futureTitle":
        "Vers l'avenir",
    "about.futureP1":
        "Prochaine étape : Game9K s'ouvre aux studios vietnamiens pour soumettre leurs jeux, voir de vrais chiffres et garder l'essentiel des revenus.",
    "about.futureP2":
        "Le plan complet est sur la page Feuille de route. Bon jeu !",
    "about.contactTitle":
        "Nous contacter",
    "about.contactText":
        "Des suggestions, des retours, ou simplement envie de dire bonjour ? Nous serions ravis de vous lire !",
    "about.contactButton":
        "Contactez-nous",
    "nav.profile":
        "Profil",
    "nav.settings":
        "Paramètres",
    "nav.adminPanel":
        "Panneau d'administration",
    "nav.logout":
        "Déconnexion",
    "settings.steamAccount":
        "Compte Steam",
    "settings.steamLinked":
        "Steam lié avec succès.",
    "settings.steamNotLinkedText":
        "Liez votre compte Steam pour vous connecter avec Steam et profiter des fonctionnalités associées.",
    "settings.steamLink":
        "Lier Steam",
    "settings.steamUnlink":
        "Délier Steam",
    "settings.steamUnlinked":
        "Steam délié avec succès.",
    "settings.steamLinkFailed":
        "Échec de la liaison du compte Steam.",
    "settings.steamLinkError":
        "Erreur inattendue lors de la liaison de Steam.",
    "settings.steamUnlinkFailed":
        "Échec de la déliaison de Steam.",
    "settings.steamUnlinkError":
        "Erreur inattendue lors de la déliaison de Steam.",
    "settings.steamAlreadyLinked":
        "Ce compte Steam est déjà lié à un autre compte.",
    "gameinfo.ratings":
        "Notes",
    "gameinfo.igdbCommunity":
        "Communauté IGDB",
    "gameinfo.igdbCritics":
        "Critiques IGDB",
    "gameinfo.igdbRating":
        "Note IGDB",
    "gameinfo.userReviews":
        "Avis des joueurs",
    "gameinfo.gameDetails":
        "Détails du jeu",
    "gameinfo.genres":
        "Genres",
    "gameinfo.themes":
        "Thèmes",
    "gameinfo.perspective":
        "Perspective",
    "gameinfo.gameModes":
        "Modes de jeu",
    "gameinfo.releaseDate":
        "Date de sortie",
    "gameinfo.platforms":
        "Plateformes",
    "gameinfo.languageSupport":
        "Langues disponibles",
    "gameinfo.filterLanguages":
        "Filtrer les langues...",
    "gameinfo.noLanguages":
        "Aucune langue trouvée.",
    "gameinfo.involvedCompanies":
        "Entreprises impliquées",
    "gameinfo.developer":
        "Développeur",
    "gameinfo.porting":
        "Portage",
    "gameinfo.publisher":
        "Éditeur",
    "gameinfo.supporting":
        "Soutien",
    "gameinfo.shareThisGame":
        "Partager ce jeu",
    "gamepage.summary":
        "Résumé",
    "gamepage.story":
        "Histoire",
    "gamepage.bestDeals":
        "Meilleures offres",
    "gamepage.viewAllDeals":
        "Voir les {count} offres",
    "gamepage.expandedGames":
        "Jeux étendus",
    "gamepage.expansions":
        "Extensions",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "Packs",
    "gamepage.remakes":
        "Remakes",
    "gamepage.remasters":
        "Remasters",
    "gamepage.parentGame":
        "Jeu d'origine",
    "gamepage.standaloneExpansions":
        "Extensions autonomes",
    "gamepage.forks":
        "Dérivés",
    "gamepage.similarGames":
        "Jeux similaires",
    "reviews.title":
        "Avis",
    "reviews.count":
        "{count} avis pour ce jeu",
    "reviews.write":
        "Écrire un avis",
    "reviews.loginToWrite":
        "Connectez-vous pour écrire un avis",
    "reviews.emptyTitle":
        "Soyez le premier à écrire un avis !",
    "reviews.emptyText":
        "Partagez votre avis et aidez les autres joueurs à découvrir ce jeu.",
    "reviews.loadingTitle":
        "Chargement des avis",
    "reviews.loadingText":
        "Récupération des derniers avis...",
    "reviews.errorTitle":
        "Erreur de chargement des avis",
    "reviews.tryAgain":
        "Réessayer",
    "reviews.noneTitle":
        "Aucun avis pour l'instant",
    "reviews.noneText":
        "{username} n'a encore écrit aucun avis.",
    "reviews.updating":
        "Mise à jour...",
    "reviews.sortDate":
        "Date",
    "reviews.sortRating":
        "Note",
    "reviews.pageOf":
        "Page {page} sur {total}",
    "reviews.previous":
        "Précédent",
    "reviews.next":
        "Suivant",
    "reviews.edited":
        "modifié",
    "reviews.noText":
        "Aucun texte d'avis fourni",
    "review.edit":
        "Modifier",
    "review.delete":
        "Supprimer",
    "review.deleteAsAdmin":
        "Supprimer en tant qu'admin",
    "review.report":
        "Signaler",
    "review.ban":
        "Bannir",
    "review.deleteTitle":
        "Supprimer l'avis",
    "review.cannotUndo":
        "Cette action est irréversible",
    "review.deleteConfirm":
        "Voulez-vous vraiment supprimer cet avis ? Cette action est définitive et irréversible.",
    "review.deleteConfirmAdmin":
        "Voulez-vous vraiment supprimer cet avis en tant qu'administrateur ? Cette action est définitive et irréversible.",
    "review.showLess":
        "Afficher moins",
    "review.showMore":
        "Afficher plus",
    "review.reportTitle":
        "Signaler l'avis",
    "review.reportSubtitle":
        "Dites-nous pourquoi cet avis est inapproprié ou injurieux.",
    "review.reportReason":
        "Motif",
    "review.reportPlaceholder":
        "Décrivez le problème (ex. : harcèlement, discours haineux, spam...)",
    "review.reportSubmitted":
        "Signalement envoyé. Merci d'aider à garder la communauté sûre.",
    "review.reportSubmit":
        "Envoyer le signalement",
    "review.reporting":
        "Envoi...",
    "review.banTitle":
        "Bannir l'utilisateur",
    "review.banPermanent":
        "Cette action est définitive",
    "review.banConfirm":
        "Voulez-vous vraiment bannir l'utilisateur {name} ? Cette action l'empêchera d'accéder à toutes les fonctionnalités du site.",
    "review.banReasonLabel":
        "Motif du bannissement :",
    "review.banReasonPlaceholder":
        "Saisissez le motif du bannissement...",
    "review.banning":
        "Bannissement...",
    "review.banAction":
        "Bannir l'utilisateur",
    "review.banFailed":
        "Impossible de bannir l'utilisateur",
    "review.counter":
        "{count}/500 caractères",
    "reviewform.editTitle":
        "Modifier l'avis",
    "reviewform.writeTitle":
        "Écrire un avis",
    "reviewform.editSubtitle":
        "Mettez à jour votre avis sur ce jeu",
    "reviewform.writeSubtitle":
        "Partagez votre avis sur ce jeu",
    "reviewform.ratingLabel":
        "Note *",
    "reviewform.opinionLabel":
        "Avis (facultatif)",
    "reviewform.opinionPlaceholder":
        "Partagez votre avis sur ce jeu... (2000 caractères maximum)",
    "reviewform.opinionHelp":
        "Décrivez ce que vous avez aimé ou non : gameplay, graphismes, histoire, etc.",
    "reviewform.publish":
        "Publier l'avis",
    "reviewform.update":
        "Mettre à jour l'avis",
    "reviewform.saving":
        "Enregistrement...",
    "reviewform.selectRating":
        "Veuillez choisir une note.",
    "share.text":
        "Découvrez {title} sur Game9K !",
    "share.twitter":
        "Partager sur Twitter",
    "share.facebook":
        "Partager sur Facebook",
    "share.reddit":
        "Partager sur Reddit",
    "share.whatsapp":
        "Partager sur WhatsApp",
    "share.copy":
        "Copier le lien",
    "share.copied":
        "Lien copié",
    "errors.gameNotFoundTitle":
        "Oups ! Jeu introuvable",
    "errors.gameNotFoundText":
        "Désolé, nous n'avons pas trouvé le jeu que vous cherchez.",
    "errors.userNotFoundTitle":
        "Oups ! Utilisateur introuvable",
    "errors.userNotFoundText":
        "Désolé, nous n'avons pas trouvé l'utilisateur que vous cherchez.",
    "errors.privateProfileTitle":
        "Profil privé",
    "errors.privateProfileText":
        "Ce profil est privé et ne peut pas être consulté.",
    "banned.title":
        "Compte suspendu",
    "banned.text":
        "Votre compte a été suspendu pour non-respect des conditions d'utilisation. Vous ne pouvez accéder à aucune fonctionnalité du site.",
    "banned.contact":
        "Si vous pensez qu'il s'agit d'une erreur, contactez l'équipe de support.",
    "banned.signOut":
        "Déconnexion",
    "adminView.title":
        "Vue administrateur : ce profil est privé",
    "adminView.text":
        "En tant qu'administrateur, vous pouvez consulter tous les profils quels que soient leurs paramètres de confidentialité.",
    "legal.navTerms":
        "Conditions d'utilisation",
    "legal.navPrivacy":
        "Politique de confidentialité",
    "cancel":
        "Annuler",
    "review.close":
        "Fermer",
    "reviews.errorCreating":
        "Erreur lors de la création de l'avis",
    "reviews.errorUpdating":
        "Erreur lors de la mise à jour de l'avis",
    "reviews.errorDeleting":
        "Erreur lors de la suppression de l'avis",
    "reviews.pageLabel":
        "Page",
    "reviews.pageOfTail":
        "sur {total}",
    "modal.trackProgress":
        "Suivez votre progression",
    "modal.trackSubtitle":
        "Enregistrez votre historique avec ce jeu !",
    "modal.status":
        "Statut",
    "modal.update":
        "Mettre à jour le statut",
    "modal.updating":
        "Mise à jour...",
    "modal.updateSuccess":
        "Statut du jeu mis à jour",
    "modal.updateFailed":
        "Échec de la mise à jour du statut. Veuillez réessayer.",
    "adm.pageTitle":
        "Panneau d'administration",
    "adm.pageSubtitle":
        "Gérez les utilisateurs, les avis et les paramètres du système",
    "adm.tabUsers":
        "Gestion des utilisateurs",
    "adm.tabReviews":
        "Gestion des avis",
    "adm.tabReports":
        "Signalements",
    "adm.tabStats":
        "Statistiques du système",
    "adm.tabSecurity":
        "Paramètres de sécurité",
    "adm.tabAudit":
        "Journaux d'audit",
    "adm.loading":
        "Chargement...",
    "adm.searchUsers":
        "Rechercher des utilisateurs...",
    "adm.allRoles":
        "Tous les rôles",
    "adm.roleUsers":
        "Utilisateurs",
    "adm.roleAdmins":
        "Administrateurs",
    "adm.allStatus":
        "Tous les statuts",
    "adm.statusActive":
        "Actif",
    "adm.statusBanned":
        "Banni",
    "adm.usersFound":
        "{count} utilisateurs trouvés",
    "adm.adminBadge":
        "Admin",
    "adm.bannedBadge":
        "Banni",
    "adm.joined":
        "Inscrit {when}",
    "adm.reviewsCount":
        "{count} avis",
    "adm.gamesCount":
        "{count} jeux",
    "adm.banUser":
        "Bannir l'utilisateur",
    "adm.unbanUser":
        "Débannir l'utilisateur",
    "adm.banTitle":
        "Bannir l'utilisateur",
    "adm.banWillBan":
        "Cela bannira définitivement {name}",
    "adm.banReasonLabel":
        "Motif du bannissement :",
    "adm.banReasonPlaceholder":
        "Saisissez le motif du bannissement de cet utilisateur...",
    "adm.banning":
        "Bannissement...",
    "adm.searchReviews":
        "Rechercher des avis...",
    "adm.allRatings":
        "Toutes les notes",
    "adm.stars":
        "{count} étoiles",
    "adm.allReviews":
        "Tous les avis",
    "adm.edited":
        "Modifié",
    "adm.original":
        "Original",
    "adm.reviewsFound":
        "{count} avis trouvés",
    "adm.reviewForGame":
        "Avis pour le jeu n° :",
    "adm.deleteReview":
        "Supprimer l'avis",
    "adm.reports":
        "Signalements",
    "adm.filterAll":
        "Tous",
    "adm.filterPending":
        "En attente",
    "adm.filterResolved":
        "Résolus",
    "adm.filterDismissed":
        "Rejetés",
    "adm.colReporter":
        "Signalé par",
    "adm.colTarget":
        "Cible",
    "adm.colReportedUser":
        "Utilisateur signalé",
    "adm.colReason":
        "Motif",
    "adm.colStatus":
        "Statut",
    "adm.colCreated":
        "Créé",
    "adm.colNotes":
        "Notes",
    "adm.colActions":
        "Actions",
    "adm.noReports":
        "Aucun signalement trouvé",
    "adm.openTarget":
        "Ouvrir la cible ↗",
    "adm.viewNotes":
        "Voir les notes",
    "adm.resolve":
        "Résoudre",
    "adm.dismiss":
        "Rejeter",
    "adm.total":
        "Total : {count}",
    "adm.prev":
        "Précédent",
    "adm.next":
        "Suivant",
    "adm.pageOf":
        "Page {page} / {total}",
    "adm.resolveReport":
        "Résoudre le signalement",
    "adm.dismissReport":
        "Rejeter le signalement",
    "adm.addNotes":
        "Ajoutez des notes facultatives pour documenter votre décision.",
    "adm.resolutionNotes":
        "Notes de résolution",
    "adm.resolutionPlaceholder":
        "Décrivez l'action effectuée ou apportez du contexte (facultatif)",
    "adm.charsCounter":
        "{count}/1000 caractères",
    "adm.saving":
        "Enregistrement...",
    "adm.notesTitle":
        "Notes de résolution",
    "adm.notesSubtitle":
        "Fournies par le modérateur lors de la résolution ou du rejet.",
    "adm.close":
        "Fermer",
    "adm.reportResolved":
        "Signalement résolu avec succès",
    "adm.reportDismissed":
        "Signalement rejeté avec succès",
    "adm.reportUpdateFailed":
        "Échec de la mise à jour du signalement",
    "adm.statsTitle":
        "Statistiques du système",
    "adm.statsSubtitle":
        "Aperçu de l'activité de la plateforme et de l'engagement des utilisateurs",
    "adm.statsFailed":
        "Échec du chargement des statistiques",
    "adm.totalUsers":
        "Utilisateurs totaux",
    "adm.registeredUsers":
        "Utilisateurs inscrits",
    "adm.activeUsers":
        "Utilisateurs actifs",
    "adm.nonBanned":
        "Utilisateurs non bannis",
    "adm.bannedUsers":
        "Utilisateurs bannis",
    "adm.suspendedAccounts":
        "Comptes suspendus",
    "adm.totalReviews":
        "Avis totaux",
    "adm.allReviewsLabel":
        "Tous les avis",
    "adm.gamesTracked":
        "Jeux suivis",
    "adm.gamesWithStatus":
        "Jeux avec statut",
    "adm.averageRating":
        "Note moyenne",
    "adm.overallRating":
        "Note globale",
    "adm.reviewsThisMonth":
        "Avis ce mois-ci",
    "adm.newReviews":
        "Nouveaux avis",
    "adm.newUsersThisMonth":
        "Nouveaux utilisateurs ce mois-ci",
    "adm.recentRegistrations":
        "Inscriptions récentes",
    "adm.userActivity":
        "Activité des utilisateurs",
    "adm.activeVsBanned":
        "Actifs vs bannis",
    "adm.percentActive":
        "{value}% actifs",
    "adm.reviewActivity":
        "Activité des avis",
    "adm.reviewsPerUser":
        "Avis par utilisateur",
    "adm.avgSuffix":
        "moy.",
    "adm.monthlyGrowth":
        "Croissance mensuelle",
    "adm.reviewsAdded":
        "+{count} avis",
    "adm.securityTitle":
        "Paramètres de sécurité",
    "adm.securitySubtitle":
        "Surveillez et gérez les fonctions de sécurité et testez les mécanismes de protection",
    "adm.activeFeatures":
        "Fonctions de sécurité actives",
    "adm.securityTests":
        "Tests de sécurité",
    "adm.expected":
        "Attendu :",
    "adm.runTest":
        "Lancer le test",
    "adm.testing":
        "Test en cours...",
    "adm.recommendations":
        "Recommandations de sécurité",
    "adm.f1Title":
        "Protection XSS",
    "adm.f1Desc":
        "Assainissement DOMPurify pour tout contenu généré par les utilisateurs",
    "adm.f2Title":
        "Validation des entrées",
    "adm.f2Desc":
        "Validation côté serveur avec des schémas Zod",
    "adm.f3Title":
        "Contrôle d'accès par rôle",
    "adm.f3Desc":
        "Actions réservées aux admins avec vérification côté serveur",
    "adm.f4Title":
        "Système de bannissement",
    "adm.f4Desc":
        "Suspension complète du compte avec nettoyage des données",
    "adm.f5Title":
        "Assainissement du contenu",
    "adm.f5Desc":
        "Suppression automatique du HTML/JavaScript dangereux",
    "adm.f6Title":
        "Gestion des sessions",
    "adm.f6Desc":
        "Authentification sécurisée avec NextAuth.js",
    "adm.featureStatus":
        "Actif",
    "adm.t1Name":
        "Injection de script XSS",
    "adm.t1Desc":
        "Test d'injection de balise <script>",
    "adm.t1Expected":
        "Bloqué et assaini",
    "adm.t2Name":
        "Protocole JavaScript",
    "adm.t2Desc":
        "Test du protocole javascript: dans les liens",
    "adm.t2Expected":
        "Protocole supprimé",
    "adm.t3Name":
        "Gestionnaires d'événements",
    "adm.t3Desc":
        "Test des gestionnaires onclick, onerror",
    "adm.t3Expected":
        "Gestionnaires supprimés",
    "adm.t4Name":
        "Injection d'iframe",
    "adm.t4Desc":
        "Test d'injection de balise iframe",
    "adm.t4Expected":
        "Balise iframe supprimée",
    "adm.testPassed":
        "Test réussi ! Contenu assaini : {content}",
    "adm.testFailed":
        "Test échoué : {error}",
    "adm.testError":
        "Erreur lors du test de sécurité",
    "adm.r1Title":
        "Audits de sécurité réguliers",
    "adm.r1Desc":
        "Effectuez des revues de sécurité et des tests d'intrusion périodiques",
    "adm.r2Title":
        "Surveiller l'activité des utilisateurs",
    "adm.r2Desc":
        "Repérez les schémas suspects et les comportements inhabituels",
    "adm.r3Title":
        "Maintenir les dépendances à jour",
    "adm.r3Desc":
        "Mettez régulièrement à jour tous les paquets et dépendances",
    "adm.r4Title":
        "Stratégie de sauvegarde",
    "adm.r4Desc":
        "Mettez en place des sauvegardes régulières et des plans de reprise après sinistre",
    "adm.auditTitle":
        "Journaux d'audit",
    "adm.auditSubtitle":
        "Consultez toutes les actions d'administration pour la sécurité et la conformité",
    "adm.filterByAction":
        "Filtrer par action...",
    "adm.filterByAdminId":
        "Filtrer par ID admin (format UUID)...",
    "adm.invalidUuid":
        "Format UUID invalide. Attendu : xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Tous les types",
    "adm.typeUser":
        "Utilisateur",
    "adm.typeReview":
        "Avis",
    "adm.typeSystem":
        "Système",
    "adm.logsFound":
        "{count} entrées trouvées • Page {page} sur {total}",
    "adm.labelAdmin":
        "Admin :",
    "adm.labelTarget":
        "Cible :",
    "adm.labelDetails":
        "Détails :",
    "adm.reportLoadFailed":
        "Échec du chargement des signalements",
    "adm.banError":
        "Erreur lors du bannissement",
    "adm.unbanError":
        "Erreur lors du débannissement",
    "adm.deleteReviewError":
        "Erreur lors de la suppression de l'avis",
    "adm.actionUserBanned":
        "Utilisateur banni",
    "adm.actionUserUnbanned":
        "Utilisateur débanni",
    "adm.actionReviewDeleted":
        "Avis supprimé",
    "adm.actionAdminLogin":
        "Connexion admin",
    "adm.typeGame":
        "Jeu",
    "adm.previous":
        "Précédent",
    "a11y.homeLink":
        "Aller à la page d'accueil",
    "a11y.profilePicture":
        "Photo de profil",
    "a11y.userProfileImage":
        "{name} — photo de profil",
    "a11y.gameScreenshot":
        "Capture d'écran du jeu",
    "a11y.screenshotIndex":
        "Capture d'écran {index}",
    "a11y.prevScreenshots":
        "Captures d'écran précédentes",
    "a11y.nextScreenshots":
        "Captures d'écran suivantes",
    "rating.clickToViewReviews":
        "Cliquez pour voir les avis",
    "rating.reviewCount":
        "({count} avis)",
    "rating.excellent":
        "Excellent",
    "rating.veryGood":
        "Très bon",
    "rating.good":
        "Bon",
    "rating.regular":
        "Moyen",
    "rating.bad":
        "Mauvais",
    "search.loading":
        "Chargement...",
    "search.minChars":
        "Saisissez au moins 3 caractères pour lancer la recherche.",
    "search.viewMore":
        "Voir plus de résultats...",
    "search.shortcut":
        "Raccourci : {key} + K",
    "search.arcadeTitle":
        "Jeux jouables tout de suite",
    "search.arcadeCount":
        "{count} jeux jouables tout de suite",
    "search.arcadeHeading":
        "Jeux jouables tout de suite ({count})",
    "search.plan.heading":
        "Plan de jeu personnalisé",
    "search.plan.forTerm":
        "Pour : {term}",
    "search.plan.stage1":
        "Étape 1 — Échauffement & première étincelle",
    "search.plan.stage1Desc":
        "5 min · début facile, le premier écran se gagne presque toujours",
    "search.plan.stage2":
        "Étape 2 — Compétences clés",
    "search.plan.stage2Desc":
        "10 min · des jeux qui intègrent exactement les compétences visées",
    "search.plan.stage3":
        "Étape 3 — Pratique & lien",
    "search.plan.stage3Desc":
        "5 min · une mission douce, conclue par une Carte Highlight à partager",
    "search.plan.stageMinutes":
        "{minutes} min",
    "search.plan.start":
        "Démarrer l'étape 1 maintenant",
    "search.plan.share":
        "Partager ce plan",
    "search.plan.copied":
        "Lien copié !",
    "search.plan.familyTipTitle":
        "À méditer :",
    "search.plan.familyTip":
        "Quel défi du jour vous a demandé le plus de patience ?",
    "search.plan.empty":
        "Pas encore assez de signal pour bâtir un plan — décrivez votre objectif plus précisément.",
    "search.plan.badge":
        "Créer un plan de jeu à partir de cette description →",
    "search.plan.verseCard":
        "Carte de Lumière · {ref}",
    "search.plan.pick1":
        "Jeu instantané, le premier écran se gagne presque toujours",
    "search.plan.pick2":
        "Correspond aux compétences de votre description",
    "search.plan.pick3":
        "Chaleureux et créatif — une fin de session en douceur",
    "search.plan.privacy":
        "Les suggestions s'exécutent sur votre appareil — aucune donnée ne quitte votre téléphone.",
    "search.plan.progressChip":
        "{done}/{total} étapes",
    "search.plan.continueStage":
        "Continuer l'étape {n}",
    "search.plan.completeTitle":
        "🎉 Parcours terminé !",
    "search.plan.completeSub":
        "{minutes} minutes de fun — les 3 étapes sont faites.",
    "search.plan.actionTitle":
        "À vivre au quotidien :",
    "search.plan.sendParents":
        "Envoyer à un ami",
    "search.plan.backToPlan":
        "Retour au plan",
    "search.plan.sharedLabel":
        "Un ami vous a partagé ce parcours :",
    "search.plan.retrySearch":
        "Réessayer de décrire",
    "play.planBar.stage":
        "Étape {n}/3",
    "play.planBar.done":
        "Terminé ✓",
    "play.planBar.back":
        "Retour au plan",
    "nav.passport":
        "Passeport",
    "passport.title":
        "Passeport d'Explorateur",
    "passport.subtitle":
        "{plans} parcours sur cet appareil",
    "passport.badgesTitle":
        "Badges",
    "passport.shield":
        "Bouclier Hebdo — un jour de maladie ne coûte rien",
    "passport.xpNote":
        "XP Loyalty — à dépenser pour voter le prochain jeu vertueux sur le Launchpad",
    "passport.empty":
        "Aucun parcours sur cet appareil — créez un plan de jeu !",
    "passport.cta":
        "Créer un plan de jeu",
    "passport.open":
        "Voir le passeport",
    "passport.badge1Name":
        "Première étincelle",
    "passport.badge1Desc":
        "Terminer son premier parcours (3/3 étapes)",
    "passport.badge2Name":
        "Mage des nombres",
    "passport.badge2Desc":
        "5 parcours avec l’axe Mathématiques",
    "passport.badge3Name":
        "Bon ami",
    "passport.badge3Desc":
        "5 parcours avec l’axe partage & coopération",
    "passport.badge4Name":
        "Bon auditeur",
    "passport.badge4Desc":
        "3 parcours avec l’axe écoute (Lc 11,28)",
    "passport.badge5Name":
        "Créateur",
    "passport.badge5Desc":
        "3 parcours avec l’axe créativité (St 1,27)",
    "passport.badge6Name":
        "Messager",
    "passport.badge6Desc":
        "Partagez 10 parcours avec des amis",
    "nav.playground":
        "Aire de jeu",
    "playground.title":
        "Aire de curation",
    "playground.subtitle":
        "Game9K Portal évalue les jeux selon 5 critères — sur l’appareil, directement depuis le catalogue.",
    "playground.stepOf":
        "Étape {current}/{total}",
    "playground.criteriaTitle":
        "Critères Portal",
    "playground.c1":
        "Profil complet — titre + description",
    "playground.c2":
        "Porte un axe compétence ou vertu",
    "playground.c3":
        "Image sûre (HTTPS)",
    "playground.c4":
        "Prêt pour sandbox (HTTPS)",
    "playground.c5":
        "Description avec vrais détails",
    "playground.score":
        "{passed}/5 critères remplis",
    "playground.verdict":
        "Atteint le standard Game9K Portal",
    "playground.verdictFail":
        "En deçà du standard — à revoir",
    "playground.next":
        "Jeu suivant",
    "playground.play":
        "Jouer",
    "playground.note":
        "Les critères tournent sur cette page — aucune API à la lecture, aucune donnée ne quitte l’appareil.",
    "pagination.prev":
        "Page précédente",
    "pagination.next":
        "Page suivante",
    "pagination.page":
        "Page {n}",
    "search.igdbTitle":
        "Jeux sur IGDB",
    "game.unknownName":
        "Nom inconnu",
    "game.unknownCategory":
        "Catégorie inconnue",
    "game.unknownGenre":
        "Genre inconnu",
    "game.unknownPlatforms":
        "Plateformes inconnues",
    "game.unknownReleaseDate":
        "Date de sortie inconnue",
    "game.releasedOn":
        "Sorti : {date}",
    "game.releasedYear":
        "Sorti en {year}",
    "signIn.steam":
        "Se connecter avec Steam",
    "auth.errorTitle":
        "Oups, une erreur est survenue.",
    "auth.errorBackPrefix":
        "Pour réessayer de vous connecter, ",
    "auth.successTitle":
        "Vous êtes connecté !",
    "auth.successBackPrefix":
        "Vos records et votre série sont désormais conservés sur tous vos appareils. Pour revenir à l'accueil, ",
    "auth.clickHere":
        "cliquez ici",
    "modal.selectStatus":
        "Veuillez sélectionner un statut",
    "error.profileLoad":
        "Une erreur est survenue lors du chargement du profil. Veuillez réessayer plus tard.",
    "review.you":
        "Vous",
    "review.adminView":
        "Vue administrateur",
    "review.anonymousUser":
        "Utilisateur anonyme",
    "review.unknownUser":
        "Utilisateur",
    "review.reportSubmitFailed":
        "Échec de l'envoi du signalement",
    "review.reportSubmitError":
        "Erreur lors de l'envoi du signalement",
    "review.reportSubmitSuccess":
        "Signalement envoyé. Merci d'aider à garder la communauté sûre.",
    "settings.usernameRequired":
        "Le nom d'utilisateur est obligatoire",
    "settings.usernameTooShort":
        "Le nom d'utilisateur doit contenir au moins 3 caractères",
    "settings.usernameTooLong":
        "Le nom d'utilisateur doit contenir moins de 255 caractères",
    "settings.usernameCharset":
        "Le nom d'utilisateur ne peut contenir que des lettres, des chiffres, des traits de soulignement (_) et des tirets (-). Les espaces ne sont pas autorisés.",
    "settings.usernameStart":
        "Le nom d'utilisateur doit commencer par une lettre ou un chiffre",
    "settings.usernameEnd":
        "Le nom d'utilisateur doit se terminer par une lettre ou un chiffre",
    "a11y.gameCover":
        "Jaquette de {name}",
    "a11y.storeLogo":
        "Logo {name}",
    "err.reviewExists":
        "Vous avez déjà évalué ce jeu",
    "err.reviewNotFound":
        "Avis introuvable",
    "err.reviewInvalid":
        "Le contenu de l'avis n'est pas valide",
    "err.reviewTooLong":
        "L'avis ne peut pas dépasser 2000 caractères",
    "err.reviewDangerous":
        "L'avis contient du code potentiellement dangereux",
    "err.reviewRewritten":
        "L'avis a été trop modifié lors du nettoyage",
    "err.reportDuplicate":
        "Vous avez déjà signalé ce contenu",
    "err.reportTargetMissing":
        "Contenu signalé introuvable",
    "err.banAdmin":
        "Les comptes administrateur ne peuvent pas être suspendus",
    "err.banAlready":
        "Ce compte est déjà suspendu",
    "err.unbanNotBanned":
        "Ce compte n'est pas suspendu",
    "err.userNotFound":
        "Utilisateur introuvable",
    "err.usernameTaken":
        "Ce nom d'utilisateur est déjà pris",
    "err.unauthorized":
        "Connectez-vous pour effectuer cette action",
    "err.forbidden":
        "Vous n'avez pas la permission de faire cela",
    "err.generic":
        "Une erreur est survenue. Veuillez réessayer plus tard.",
    "err.validation":
        "Les données envoyées ne sont pas valides",
    "err.jsonBody":
        "La requête n'a pas pu être lue",
    "err.reviewsLoadFailed":
        "Les avis n'ont pas pu être chargés. Veuillez réessayer plus tard.",
    "meta.title":
        "Game9K — votre to-do list de jeux \"qui valent le coup\"",
    "meta.description":
        "Game9K transforme votre ludothèque en to-do list de jeux \"qui valent le coup\" : marquez Pas commencé, En cours, Terminé ou En pause, décidez quel jeu jouer d'abord et comparez les prix avant d'acheter.",
    "meta.keywordBacklog":
        "to-do list de jeux",
    "meta.keywordVideoGames":
        "jeux vidéo",
    "meta.keywordTracker":
        "gestionnaire de jeux",
    "a11y.ogImage":
        "Logo Game9K",
    "confirm":
        "Confirmer",
    "working":
        "Traitement…",
    "a11y.profileMenu":
        "Ouvrir le menu du profil",
    "play.title":
        "Arcade à jouer immédiatement",
    "play.subtitle":
        "{count} jeux de navigateur gratuits, sans installation. Un second catalogue : vous pouvez aussi les ajouter à votre to-do list de jeux \"qui valent le coup\" et les évaluer comme un jeu IGDB.",
    "play.nav":
        "Jouer",
    "play.sourceArcade":
        "Source : Game9K — jeux intégrés, eux aussi ajoutables à votre to-do list et évaluables",
    "play.sourceIgdb":
        "Source : IGDB — les jeux que vous suivez dans votre to-do list",
    "play.searchPlaceholder":
        "Rechercher des jeux instantanés...",
    "play.noResults":
        "Aucun jeu ne correspond à cette recherche.",
    "play.play":
        "Jouer",
    "play.loading":
        "Chargement du jeu…",
    "play.blockedTitle":
        "Ce jeu refuse l’intégration",
    "play.blockedText":
        "L’éditeur définit X-Frame-Options : le jeu ne peut pas s’afficher dans un cadre.",
    "play.backToCatalog":
        "Retour au catalogue",
    "play.allGames":
        "Tous",
    "play.gameCount":
        "{count} jeux",
    "play.notFound":
        "Ce jeu est introuvable.",
    "play.externalNote":
        "Le jeu s’exécute sur l’infrastructure de l’éditeur, pas sur celle de Game9K.",
    "play.category.puzzle":
        "Réflexion",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Match-3",
    "play.category.mahjong":
        "Mahjong",
    "play.category.cards":
        "Cartes et mémoire",
    "play.category.quiz":
        "Quiz",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Aventure",
    "play.category.platform":
        "Plateforme",
    "play.category.shooter":
        "Tir",
    "play.category.racing":
        "Course",
    "play.category.sports":
        "Sport",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Mode & maquillage",
    "play.showLess":
        "Réduire",
    "play.browseAll":
        "Voir les {count} jeux",
    "play.scrollPrev":
        "Défiler à gauche",
    "play.scrollNext":
        "Défiler à droite",
    "play.resultsFor":
        "{count} résultats pour « {term} »",
    "play.chooseCategory":
        "Choisir une catégorie",
    "play.chooseCategoryAll":
        "Toutes les catégories ({count} jeux)",
    "play.categoryLabel":
        "Catégorie",
    "play.sourceLabel":
        "Source",
    "play.recentTitle":
        "Joués récemment sur ce site :",
    "play.recentCount":
        "{count} jeux joués",
    "nav.gamification":
        "Niveau et badges",
    "gamif.title":
        "Votre parcours de jeu",
    "gamif.subtitle":
        "Des XP pour chaque manche, nouveau jeu, record et défi du jour. Vous ne vous comparez qu'à vous-même.",
    "gamif.signInTitle":
        "Connectez-vous pour le coin famille",
    "gamif.signInText":
        "Vos XP, série et badges ci-dessus sont enregistrés sur cet appareil. Connectez-vous pour les garder partout et voir l'historique.",
    "gamif.hud.level":
        "Niveau",
    "gamif.hud.xp":
        "XP total",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Série",
    "gamif.hud.hpNote":
        "5 cœurs, un se régénère toutes les 30 minutes. Les HP sont un budget souple : à zéro, vous pouvez toujours parcourir et modifier votre liste.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP pour le niveau suivant",
    "gamif.hud.streakDays":
        "{count} jours d’affilée",
    "gamif.rules.title":
        "Comment gagner de l’XP",
    "gamif.rules.note":
        "Chaque point est attribué côté serveur avec une clé d’idempotence — cliquer deux fois ne paie jamais deux fois.",
    "gamif.ledger.title":
        "Activité récente",
    "gamif.ledger.empty":
        "Aucune activité. Passez un jeu en « En cours » pour commencer à gagner de l’XP.",
    "gamif.family.title":
        "Espace famille",
    "gamif.family.subtitle":
        "Activez-le pour qu’un parent suive votre progression — uniquement si vous le choisissez, et vous gardez le contrôle.",
    "gamif.family.hint13":
        "À partir de 13 ans. Pas de classement public, pas de journal détaillé des sessions.",
    "gamif.family.optIn":
        "Activer l’espace famille",
    "gamif.family.optedIn":
        "Activé",
    "gamif.family.optOut":
        "Désactiver et supprimer les données famille",
    "gamif.family.nickname":
        "Pseudo",
    "gamif.family.nicknamePlaceholder":
        "Nom affiché à votre famille (pas besoin du vrai nom)",
    "gamif.family.inviteTitle":
        "Créer un code d’invitation",
    "gamif.family.invitePlayer":
        "Je suis le joueur",
    "gamif.family.inviteParent":
        "Je suis le parent",
    "gamif.family.generate":
        "Générer le code",
    "gamif.family.codeNote":
        "Code à usage unique, valable 24 heures. Partagez-le en personne ou en message privé — jamais dans une URL.",
    "gamif.family.codeActiveUntil":
        "Valable jusqu'à {time} — un nouveau code ne pourra être créé qu'après l'expiration ou l'utilisation de celui-ci.",
    "gamif.family.acceptTitle":
        "Saisir un code d’invitation",
    "gamif.family.accept":
        "Accepter",
    "gamif.family.linksTitle":
        "Liens familiaux",
    "gamif.family.linksEmpty":
        "Aucun lien pour l’instant.",
    "gamif.family.asPlayer":
        "Lié à un parent",
    "gamif.family.asParent":
        "Joueurs suivis",
    "gamif.family.pause":
        "Mettre le partage en pause",
    "gamif.family.resume":
        "Reprendre le partage",
    "gamif.family.unlink":
        "Dissocier",
    "gamif.family.paused":
        "Partage en pause",
    "gamif.family.suggestionsTitle":
        "Suggestions pour vous",
    "gamif.family.suggestionsEmpty":
        "Aucune suggestion pour l’instant.",
    "gamif.family.dismiss":
        "Ignorer",
    "gamif.family.dismissedTitle":
        "Jeux que vous avez ignorés",
    "gamif.family.restore":
        "Rétablir",
    "gamif.family.overviewTitle":
        "Vue d’ensemble du joueur",
    "gamif.family.overviewButton":
        "Voir la vue d’ensemble",
    "gamif.family.overviewEmpty":
        "Pas encore de données.",
    "gamif.family.participation":
        "Points de participation",
    "gamif.family.participationNote":
        "Un point par jeu et par jour UTC, max 10/jour. Cela compte la participation, pas la complétion.",
    "gamif.family.suggestTitle":
        "Suggérer un jeu",
    "gamif.family.toneGentle":
        "En douceur",
    "gamif.family.toneDirect":
        "Direct",
    "gamif.family.suggestButton":
        "Envoyer la suggestion",
    "gamif.family.suggested":
        "Suggestion envoyée",
    "gamif.loading":
        "Chargement…",
    "gamif.error":
        "Impossible de charger les données. Réessayez.",
    "gamif.event.GAME_STARTED":
        "Partie commencée",
    "gamif.event.GAME_COMPLETED":
        "Jeu terminé",
    "gamif.event.REVIEW_CREATED":
        "Critique rédigée",
    "gamif.event.THINKING_GAME_PLAYED":
        "Jeu de réflexion joué",
    "gamif.event.SESSION_ABANDONED":
        "Session abandonnée",
    "gamif.hud.hpDecayNote":
        "Une journée entière sans activité : −1 cœur. Quitter un jeu de réflexion après 2 min sans changer son statut : −1 cœur. Jamais sous 0.",
    "settings.gamificationTitle":
        "XP/HP et espace famille",
    "settings.gamificationHelp":
        "Voir votre niveau, vos cœurs et activer ou désactiver l’espace famille.",
    "settings.gamificationOpen":
        "Ouvrir",
    "gamif.family.qrLabel":
        "QR code d’invitation famille",
    "gamif.family.qrHint":
        "Scannez à la caméra : ceux qui ne sont pas encore inscrits s'inscrivent avec cette invitation ; les membres déjà inscrits ouvrent le code prêt à appliquer le lien familial d'un seul geste.",
    "gamif.family.scanButton":
        "Scanner avec la caméra",
    "gamif.family.scanTitle":
        "Scanner le QR d’invitation",
    "gamif.family.scanClose":
        "Fermer",
    "gamif.family.scanHint":
        "Placez le QR dans le cadre.",
    "gamif.family.scanStarting":
        "Ouverture de la caméra…",
    "gamif.family.scanNotInvite":
        "Ce QR n’est pas une invitation famille.",
    "gamif.family.scanPermissionDenied":
        "Accès à la caméra refusé. Autorisez-le dans les réglages du navigateur puis réessayez.",
    "gamif.family.scanNoCamera":
        "Aucune caméra trouvée sur cet appareil.",
    "gamif.family.scanUnsupported":
        "Ce navigateur ne prend pas en charge le scan par caméra.",
    "gamif.family.scanInsecure":
        "La caméra ne fonctionne que sur une connexion sécurisée (HTTPS).",
    "gamif.family.scanError":
        "Impossible d’ouvrir la caméra. Réessayez.",
    "gamif.family.refreshLinks":
        "Actualiser",
    "gamif.family.thinkingPlayed":
        "Jeux de réflexion joués",
    "gamif.family.listSummary":
        "Résumé de la liste",
    "gamif.family.suggestionSummary":
        "Suggestions de jeux",
    "gamif.family.suggestionPendingCount":
        "En attente",
    "gamif.family.suggestionPlayedCount":
        "Joués",
    "gamif.family.suggestionDismissedCount":
        "Ignorés",
    "gamif.family.parentInviteHint":
        "Pas besoin d’activer pour inviter : un parent ne partage rien ; le joueur active avant d’accepter.",
    "home.aboutLink":
        "En savoir plus sur Game9K →",
    "play.slowTitle":
        "Chargement lent. Essayer un jeu plus léger ?",
    "play.roundDoneAsk":
        "Manche terminée ?",
    "result.title":
        "Fin de la manche",
    "result.score":
        "Cette manche",
    "result.best":
        "Record personnel",
    "result.newBest":
        "Nouveau record personnel !",
    "result.overBest":
        "+{delta} par rapport à l'ancien record",
    "result.firstBest":
        "Votre premier record dans ce jeu",
    "result.noScore":
        "Ce jeu ne transmet pas encore de score. La manche compte quand même.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Série de {days} jours",
    "result.playAgain":
        "Rejouer",
    "result.challenge":
        "Défier un ami",
    "result.share":
        "Partager",
    "result.close":
        "Fermer",
    "result.offline":
        "Hors ligne · synchronisation au retour du réseau",
    "result.linkCopied":
        "Lien copié",
    "result.challengeText":
        "J'ai fait {score} points à {game} sur Game9K. Tu fais mieux ?",
    "result.shareText":
        "Joue à {game} tout de suite sur Game9K, sans installation.",
    "save.text":
        "Votre progression est enregistrée sur cet appareil. Connectez-vous pour garder records et série partout.",
    "save.signIn":
        "Se connecter",
    "save.later":
        "Plus tard",
    "save.done":
        "{count} manches enregistrées sur votre compte",
    "save.doneNoRounds":
        "La progression de cet appareil est liée à votre compte",
    "gamif.event.ROUND_FINISHED":
        "Manche terminée",
    "gamif.event.NEW_GAME_TRIED":
        "Nouveau jeu essayé",
    "gamif.event.PERSONAL_BEST":
        "Record personnel battu",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Défi du jour réussi",
    "gamif.event.STREAK_MILESTONE":
        "Palier de série (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Récompense en double retirée lors de la fusion",
    "gamif.rules.cap":
        "max {cap}/jour",
    "gamif.longestStreak":
        "Record : {count} jours",
    "gamif.restDayNote":
        "Un jour de repos par semaine est automatique et ne casse pas la série.",
    "gamif.guestNote":
        "Vous jouez en invité : la progression est enregistrée sur cet appareil.",
    "badges.title":
        "Badges",
    "badges.next":
        "Suivant : {target}",
    "badges.maxed":
        "Palier maximal atteint",
    "badges.plans":
        "Badges des parcours d'entraînement",
    "badge.explorer.name":
        "Explorateur",
    "badge.explorer.desc":
        "Jouez à {target} jeux différents",
    "badge.persistent.name":
        "Persévérant",
    "badge.persistent.desc":
        "Tenez une série de {target} jours",
    "badge.recorder.name":
        "Briseur de records",
    "badge.recorder.desc":
        "Battez {target} records personnels",
    "badge.guide.name":
        "Guide",
    "badge.guide.desc":
        "{target} amis invités reviennent un autre jour",
    "daily.title":
        "Défi du jour",
    "daily.subtitle":
        "Un jeu, un petit objectif par jour. Réussi : +20 XP et votre série continue.",
    "daily.goal.ROUNDS":
        "Jouez {target} manches de {game}",
    "daily.goal.PLAY_MINUTES":
        "Jouez à {game} pendant {target} minutes",
    "daily.goal.SCORE":
        "Marquez {target} points à {game}",
    "daily.reward":
        "+20 XP une fois réussi",
    "daily.play":
        "Jouer",
    "daily.done":
        "Réussi aujourd'hui",
    "daily.progressRounds":
        "{n}/{target} manches",
    "daily.progressMinutes":
        "{n}/{target} min",
    "daily.progressScore":
        "Meilleur du jour : {n}",
    "daily.none":
        "Pas encore de défi aujourd'hui. Revenez bientôt.",
    "daily.week":
        "7 derniers jours",
    "daily.syncNote":
        "La progression se met à jour quelques secondes après chaque manche.",
    "daily.reminder":
        "Vous n'avez pas joué aujourd'hui. Une manche garde votre série de {days} jours.",
    "daily.reminderStart":
        "Le défi du jour vous attend.",
    "daily.dismiss":
        "Masquer",
    "daily.open":
        "Voir le défi",
    "nav.daily":
        "Défi",
    "skill.MEMORY":
        "Mémoire",
    "skill.LOGIC":
        "Logique",
    "skill.REFLEX":
        "Réflexes",
    "skill.LANGUAGE":
        "Langage",
    "skill.MATH":
        "Maths",
    "skill.CREATIVITY":
        "Créativité",
    "home.shelf.continue":
        "Reprendre",
    "home.shelf.quick":
        "Pauses de 5 minutes",
    "home.shelf.quickSub":
        "On lance et on joue : quelques minutes par manche.",
    "home.shelf.brain":
        "Mémoire et logique",
    "home.shelf.brainSub":
        "Énigmes, paires, mahjong et chiffres.",
    "home.shelf.friends":
        "À jouer entre amis",
    "home.shelf.friendsSub":
        "Avec un score que vos amis peuvent battre.",
    "home.shelf.fresh":
        "Nouveautés",
    "home.shelf.freshSub":
        "À l'essai 30 jours : vos parties aident à décider.",
    "home.categories":
        "Par catégorie",
    "home.allGames":
        "Voir tous les jeux",
    "home.awaited":
        "Jeux très attendus",
    "share.title":
        "Partager",
    "share.titleChallenge":
        "Défiez vos amis",
    "share.close":
        "Fermer",
    "share.copiedZalo":
        "Lien copié. Collez-le dans une discussion Zalo.",
    "share.copiedMessenger":
        "Lien copié. Collez-le dans Messenger.",
    "share.copiedTiktok":
        "Lien copié. Collez-le dans un message TikTok.",
    "share.failed":
        "Impossible de créer le lien. Réessayez.",
    "share.resultText":
        "Je viens de faire {score} à {game} sur Game9K.",
    "landing.opening":
        "Ouverture de {game}…",
    "landing.openingHome":
        "Ouverture de Game9K…",
    "landing.open":
        "Ouvrir",
    "landing.unknown":
        "Ce lien n'existe plus, mais les jeux sont toujours là.",
    "landing.home":
        "Aller à l'accueil",
    "challenge.title":
        "Défi",
    "challenge.friend":
        "Votre ami",
    "challenge.headline":
        "{name} a fait {score} à {game}. Saurez-vous faire mieux ?",
    "challenge.lowerBetter":
        "Dans ce jeu, moins c'est mieux.",
    "challenge.accept":
        "Relever le défi",
    "challenge.expired":
        "Ce défi a expiré.",
    "challenge.playGame":
        "Jouer à ce jeu",
    "challenge.daysLeft":
        "Encore {days} jours",
    "challenge.yourBest":
        "Votre meilleur : {score}",
    "challenge.beaten":
        "Vous avez battu {name} !",
    "challenge.behind":
        "Encore {n} points.",
    "challenge.rematch":
        "Relancer le défi",
    "challenge.own":
        "C'est votre défi. Envoyez le lien à vos amis.",
    "challenge.target":
        "Score à battre : {score}",
    "challenge.accepted":
        "Défi accepté. Chaque manche des 7 prochains jours compte.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Copier le lien",
    "sheet.more":
        "Plus…",
    "sheet.copied":
        "Lien copié.",
    "challenge.beatenAnon":
        "Vous avez battu le score du défi !",
    "mych.title":
        "Mes défis",
    "mych.sent":
        "Envoyés",
    "mych.taken":
        "Acceptés",
    "mych.empty":
        "Aucun défi pour l'instant. Jouez à un jeu avec score, puis touchez « Défier ».",
    "mych.stats":
        "{n} acceptés · {b} vous ont battu",
    "mych.guestNote":
        "Ce sont les défis de cet appareil. Connectez-vous pour les garder partout.",
    "mych.open":
        "Ouvrir",
    "mych.expired":
        "Expiré",
    "mych.notPlayed":
        "Pas encore joué",
    "signIn.zalo":
        "Se connecter avec Zalo",
    "signIn.tagline":
        "Gardez vos records et votre série sur tous vos appareils",
    "signIn.otherWays":
        "Autres options",
    "signIn.guestNote":
        "Votre progression sur cet appareil sera transférée sur votre compte.",
    "time.warnGame":
        "Encore {minutes} min pour ce jeu aujourd'hui",
    "time.warnDay":
        "Encore {minutes} min pour aujourd'hui",
    "time.ok":
        "Compris",
    "time.hitTitle":
        "Assez joué pour aujourd'hui",
    "time.hitGame":
        "Tu as joué 60 minutes à ce jeu aujourd'hui. À demain !",
    "time.hitDay":
        "Tu as joué 180 minutes sur Game9K aujourd'hui. À demain !",
    "time.ageTitle":
        "Ce jeu est réservé aux plus de 18 ans",
    "time.ageBlocked":
        "Essaie un autre jeu depuis l'accueil.",
    "time.seeToday":
        "Voir le temps de jeu",
    "time.breakTitle":
        "Une petite pause ?",
    "time.breakText":
        "Tu joues depuis 60 minutes d'affilée. Lève-toi, bois de l'eau, repose tes yeux, puis reviens.",
    "time.breakContinue":
        "Continuer",
    "time.title":
        "Temps de jeu",
    "time.allDevices":
        "Compté sur tous vos appareils connectés.",
    "time.thisDevice":
        "Compté sur cet appareil. Connectez-vous pour tout regrouper.",
    "time.today":
        "Aujourd'hui",
    "time.week":
        "7 derniers jours",
    "time.minutes":
        "{n} min",
    "time.none":
        "Tu n'as pas encore joué aujourd'hui.",
    "time.minorRule":
        "Comptes de moins de 18 ans : 60 min par jeu et 180 min par jour maximum (décret 147).",
    "age.title":
        "En quelle année es-tu né(e) ?",
    "age.why":
        "Game9K a besoin de ton année de naissance pour appliquer les règles de temps de jeu des moins de 18 ans. Ni jour ni mois, et elle n'est montrée à personne.",
    "age.yearLabel":
        "Année de naissance",
    "age.pick":
        "Choisir une année",
    "age.minorNote":
        "Ton compte sera limité à 60 min par jeu et 180 min par jour, et ton profil restera privé.",
    "age.confirm":
        "Confirmer",
    "age.changeRule":
        "Tu peux modifier ton année de naissance une fois tous les 30 jours dans Temps de jeu.",
    "age.adminRule":
        "Passer à plus de 18 ans nécessite l'accord d'un administrateur.",
    "age.failed":
        "Échec de l'enregistrement. Réessaie.",
    "age.save":
        "Enregistrer",
    "age.saved":
        "Enregistré.",
    "age.pendingAdmin":
        "Demande envoyée. Un administrateur l'examinera bientôt.",
    "age.pendingYear":
        "En attente d'approbation : {year}.",
    "age.tooSoon":
        "Modifié récemment. Tu pourras le changer à partir du {date}.",
    "friends.title":
        "Groupes d'amis",
    "friends.subtitle":
        "Course à l'XP chaque semaine entre amis et en famille. Pas de chat, et personne ne voit ton temps de jeu.",
    "friends.signInText":
        "Connecte-toi pour créer ou rejoindre un groupe.",
    "friends.members":
        "{n} membres",
    "friends.paused":
        "partage en pause",
    "friends.empty":
        "Tu n'es dans aucun groupe. Crées-en un ou saisis le code d'un ami.",
    "friends.nickname":
        "Pseudo dans le groupe",
    "friends.nicknameHint":
        "ex. : Mia",
    "friends.privacy":
        "Le groupe voit seulement ton pseudo, ta série, l'XP de la semaine et le record épinglé.",
    "friends.joinTitle":
        "Rejoindre avec un code",
    "friends.code":
        "Code d'invitation",
    "friends.join":
        "Rejoindre",
    "friends.previewLine":
        "Groupe « {name} » · {n} membres",
    "friends.createTitle":
        "Créer un groupe",
    "friends.groupName":
        "Nom du groupe",
    "friends.groupNameHint":
        "ex. : Classe de 2nde A",
    "friends.create":
        "Créer",
    "friends.err.tooMany":
        "5 groupes maximum. Quitte d'abord un groupe.",
    "friends.err.full":
        "Ce groupe a déjà 50 membres, il est complet.",
    "friends.err.invite":
        "Code incorrect, expiré ou révoqué.",
    "friends.err.name":
        "Saisis un nom et un pseudo.",
    "friends.err.notMember":
        "Tu n'es pas dans ce groupe.",
    "friends.err.slow":
        "Doucement, réessaie dans un instant.",
    "friends.err.generic":
        "Une erreur s'est produite. Réessaie.",
    "friends.back":
        "Groupes",
    "friends.weekNote":
        "Classement hebdo dès lundi",
    "friends.board":
        "XP de la semaine",
    "friends.owner":
        "créateur",
    "friends.you":
        "toi",
    "friends.pausedOther":
        "Partage en pause",
    "friends.streak":
        "🔥 {n} jours",
    "friends.pinned":
        "📌 {game} : {score}",
    "friends.inviteTitle":
        "Inviter",
    "friends.inviteRule":
        "Un code vaut 24 h et 49 utilisations max. Révocable à tout moment.",
    "friends.qrLabel":
        "Scanne pour rejoindre",
    "friends.expires":
        "Expire {time}",
    "friends.copyLink":
        "Copier le lien",
    "friends.newCode":
        "Nouveau code",
    "friends.inviteLine":
        "Code actif : {used}/{max} · expire {time}",
    "friends.revoke":
        "Révoquer",
    "friends.mySettings":
        "Tes réglages",
    "friends.pauseLabel":
        "Mettre en pause le partage d'XP, série et records avec ce groupe",
    "friends.leave":
        "Quitter le groupe",
    "friends.leaveAsk":
        "Quitter ce groupe ?",
    "friends.leaveOwner":
        "Quitter ? Le groupe passera au membre le plus ancien.",
    "friends.leaveLast":
        "Tu es le dernier membre. Quitter supprime le groupe. Continuer ?",
    "nav.friends":
        "Amis",
    "play.hiddenTitle":
        "Jeu masqué temporairement",
    "play.hiddenText":
        "Ce jeu est en cours de révision et n'est pas jouable sur Game9K pour l'instant. Essaie-en un autre.",
    "play.hiddenSuggest":
        "Tu aimeras peut-être",
    "games.sortBy":
        "Trier",
    "games.sortQ":
        "Qualité",
    "games.sortNew":
        "Nouveautés",
    "games.sortPopular":
        "Les plus joués cette semaine",
    "skills.title":
        "Profil de compétences",
    "skills.intro":
        "Chaque semaine, vos meilleurs scores sont comparés à tous ceux qui ont joué aux mêmes jeux ces 28 derniers jours, sur une échelle de 0 à 100. Il n'y a pas de score global.",
    "skills.thisDevice":
        "Profil de cet appareil. Connectez-vous pour le garder partout.",
    "skills.playMore":
        "Jouez encore pour voir",
    "skills.latest":
        "Dernière semaine",
    "skills.week":
        "Semaine du {date}",
    "skills.noScore":
        "Pas de score",
    "skills.table":
        "Voir en tableau",
    "skills.weekCol":
        "Semaine",
    "skills.practiceTitle":
        "Entraîner {skill}",
    "skills.practiceIntro":
        "C'est votre compétence la plus basse en ce moment. Essayez un parcours en 3 étapes ou un jeu inédit :",
    "skills.planCta":
        "Parcours {skill}",
    "skills.empty":
        "Pas encore de score. Les scores sont calculés chaque nuit dès 3 parties de jeux à compétence dans la semaine.",
    "skills.offline":
        "Impossible de charger le profil. Réessayez plus tard.",
    "skills.chartLabel":
        "{skill} : scores sur 12 semaines",
    "nav.skills":
        "Compétences",
    "recap.title":
        "Bilan",
    "recap.weekTitle":
        "Semaine du {from} au {to}",
    "recap.weekEmpty":
        "Vous n'avez pas joué la semaine dernière. À cette semaine !",
    "recap.rounds":
        "parties",
    "recap.minutes":
        "minutes de jeu",
    "recap.days":
        "jours de jeu",
    "recap.records":
        "nouveaux records",
    "recap.newGames":
        "nouveaux jeux essayés",
    "recap.streak":
        "jours de série en cours",
    "recap.topGame":
        "Le plus joué",
    "recap.improved":
        "Plus grand progrès : {skill} (+{n})",
    "recap.yearTitle":
        "Votre année {year}",
    "recap.yearOpen":
        "Ouvert jusqu'au 15 février, à temps pour le Têt.",
    "recap.gamesPlayed":
        "jeux joués",
    "recap.longest":
        "plus longue série (jours)",
    "recap.topGames":
        "Jeux les plus joués",
    "recap.topSkill":
        "Compétence phare : {skill}",
    "recap.cardAlt":
        "Carte bilan {year}",
    "recap.download":
        "Télécharger l'image",
    "recap.share":
        "Partager",
    "recap.shareText":
        "Mon année {year} sur Game9K : {rounds} parties, {games} jeux. Et vous ?",
    "recap.publicNote":
        "L'image partagée n'indique ni le temps de jeu ni les scores de compétence.",
    "recap.signInToShare":
        "Connectez-vous pour partager votre année.",
    "quality.trial":
        "En test",
    "quality.badgeLabel":
        "Score de qualité {q}. Pourquoi ce jeu est en rayon",
    "quality.trialLabel":
        "Jeu en test. Pourquoi il est en rayon",
    "quality.sheetTitle":
        "Pourquoi ce jeu est en rayon",
    "quality.sheetIntro":
        "Q (0–100) est calculé chaque nuit à partir de la façon dont on a joué à ce jeu sur 28 jours, comparé à tout le catalogue.",
    "quality.trialBody":
        "Ce jeu compte moins de 200 sessions sur 28 jours, pas assez pour un Q. Pendant le test, il passe les mêmes contrôles juridiques, de sécurité et techniques que les autres.",
    "quality.E":
        "Attrait",
    "quality.D":
        "Progression personnelle",
    "quality.S":
        "Social et partage",
    "quality.T":
        "Technique",
    "quality.P":
        "Finition et plaisir",
    "quality.M":
        "Santé économique",
    "quality.E.hint":
        "Temps et parties par joueur, retour le lendemain",
    "quality.S.hint":
        "Partages pour 1 000 sessions, cartes de résultat",
    "quality.P.hint":
        "Note du jury de sélection",
    "quality.neutral":
        "Pas encore mesuré : valeur neutre pour l'instant",
    "quality.weight":
        "poids {w} %",
    "quality.close":
        "Fermer",
    "reminder.label":
        "Rappel du défi du jour",
    "reminder.help":
        "Dès 19 h, si vous n'avez pas joué aujourd'hui, un petit rappel s'affiche dans l'app. Ni e-mail ni notification. Enregistré sur cet appareil.",
    "reminder.off":
        "Désactiver",
    "pin.add":
        "Épingler le record",
    "pin.remove":
        "Désépingler",
    "pin.done":
        "Épinglé sur votre profil.",
    "pin.limit":
        "3 jeux déjà épinglés. Retirez-en un d'abord.",
    "pin.noRecord":
        "Pas encore de record synchronisé. Réessayez dans un instant.",
    "pin.error":
        "Impossible d'épingler. Réessayez plus tard.",
    "profile.highlights":
        "Points forts",
    "profile.level":
        "Niveau",
    "profile.longestStreak":
        "plus longue série (jours)",
    "profile.gamesPlayed":
        "jeux joués",
    "profile.pinned":
        "Records épinglés",
    "profile.points":
        "{n} points",
    "play.removedTitle":
        "Jeu retiré",
    "play.removedText":
        "Game9K ne propose ni jeux de cartes ni jeux d'argent. Essayez-en un autre.",
    "play.showMore":
        "Voir plus",
    "event.xmas.title":
        "Noël 2026",
    "event.xmas.subtitle":
        "14 jours, un jeu d'hiver par jour, du 18 au 31 décembre. Jouez avec votre groupe d'amis et gagnez le badge Noël 2026.",
    "event.phase.upcoming":
        "Commence dans {n} jours",
    "event.phase.live":
        "En cours",
    "event.phase.ended":
        "Terminé",
    "event.today":
        "Défi du jour",
    "event.todayDone":
        "Fini ! +100 points d'événement. À demain.",
    "event.calendar":
        "Calendrier de 14 jours",
    "event.locked":
        "Pas encore ouvert",
    "event.points":
        "{n} pts",
    "event.myScore":
        "Vos points",
    "event.daysDone":
        "{n}/{total} jours réussis",
    "event.badgeProgress":
        "Réussissez le défi {target} jours pour gagner le badge Noël 2026",
    "event.badgeEarned":
        "Vous avez gagné le badge Noël 2026",
    "event.rules.title":
        "Comment marquer des points",
    "event.rules.challenge":
        "Réussissez le défi du jour : +100 points",
    "event.rules.rounds":
        "Chaque partie du jour : +10 points, jusqu'à +50 par jour",
    "event.rules.fair":
        "Pas de prix, pas de frais, pas de paris. Les points servent seulement à vous comparer à votre groupe d'amis.",
    "event.boards":
        "Classements entre amis",
    "event.boards.signIn":
        "Connectez-vous pour voir le classement avec vos groupes d'amis",
    "event.boards.empty":
        "Vous n'êtes dans aucun groupe d'amis. Créez-en un et invitez vos amis.",
    "event.boards.create":
        "Créer un groupe",
    "event.boards.paused":
        "Partage en pause",
    "event.boards.you":
        "vous",
    "event.banner.upcoming":
        "Noël 2026 commence dans {n} jours : 14 jours, 14 jeux d'hiver",
    "event.banner.live":
        "Noël 2026 en cours : jour {day}/{total}",
    "event.banner.cta":
        "Voir l'événement",
    "event.ended.note":
        "L'événement est terminé. Merci d'avoir joué sur Game9K !",
    "event.error":
        "Impossible de charger l'événement. Réessayez dans quelques minutes.",
    "badge.christmas2026.name":
        "Noël 2026",
    "badge.christmas2026.desc":
        "Réussissez le défi {target} jours pendant Noël 2026",
    "adm.tabGrowth":
        "Croissance",
    "growth.weekly":
        "Facteur K hebdomadaire",
    "growth.kTarget":
        "Objectif K phase 1 : {low}–{high}",
    "growth.week":
        "Semaine",
    "growth.active":
        "Joueurs actifs",
    "growth.shareClicks":
        "Partages",
    "growth.invitesPerActive":
        "Invitations par joueur",
    "growth.firstPlays":
        "Nouveaux joueurs via lien",
    "growth.conversion":
        "Conversion",
    "growth.kStrict":
        "K strict",
    "growth.channels":
        "Entonnoir de partage par canal (8 semaines)",
    "growth.channel":
        "Canal",
    "growth.links":
        "Liens créés",
    "growth.opens":
        "Ouvertures",
    "growth.qualified":
        "Revenus un autre jour",
    "growth.retention":
        "Rétention J1 / J7 / J30",
    "growth.retentionNote":
        "Nouveaux joueurs des 90 derniers jours ; entre parenthèses, ceux assez anciens pour compter.",
    "growth.bySource":
        "Par source",
    "growth.byGame":
        "Par premier jeu",
    "growth.source.link":
        "Via un lien partagé",
    "growth.source.direct":
        "Direct",
    "growth.players":
        "Joueurs",
    "growth.empty":
        "Pas encore de données.",
    "growth.error":
        "Impossible de charger les chiffres de croissance.",
    "reviewPrompt.text":
        "Vous avez joué 3 parties de {game}. Combien d'étoiles lui donnez-vous ?",
    "reviewPrompt.guest":
        "Connectez-vous pour noter ce jeu et aider les autres à choisir.",
    "reviewPrompt.write":
        "Écrire un avis",
    "nav.pcConsole":
        "Jeux PC/console",
    "pc.title":
        "Jeux PC et console",
    "pc.lead":
        "Suivez les jeux PC et console auxquels vous jouez ou voulez jouer, et comparez les prix avant d'acheter.",
    "pc.searchPlaceholder":
        "Rechercher un jeu PC/console…",
    "pc.popular":
        "Populaires en ce moment",
    "gamepage.foldInfo":
        "Détails",
    "gamepage.foldAbout":
        "À propos",
    "gamepage.foldRelated":
        "Jeux associés",
    "roadmap.item.4.0.0.title":
        "Phase 1 · Jouer tout de suite, progresser, inviter ses amis",
    "roadmap.item.4.0.0.description":
        "Game9K pour tous : ouvrez et jouez, voyez vos progrès, invitez vos amis avec un lien.",
    "roadmap.item.4.0.0.features.1":
        "Plus de 1 500 jeux instantanés, sélectionnés par un score de qualité Q",
    "roadmap.item.4.0.0.features.2":
        "Cartes de résultat, records et défis entre amis par lien",
    "roadmap.item.4.0.0.features.3":
        "Défi du jour et série avec jours de repos",
    "roadmap.item.4.0.0.features.4":
        "Niveaux, XP, badges et profil à six compétences",
    "roadmap.item.4.0.0.features.5":
        "Groupes d'amis : séries et classements partagés",
    "roadmap.item.4.0.0.features.6":
        "Récaps hebdomadaires et annuels avec carte à partager",
    "roadmap.item.4.0.0.features.7":
        "Connexion Zalo ; la progression invitée est conservée",
    "roadmap.item.4.0.0.features.8":
        "Événement de Noël 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Partage Zalo d'abord ; facteur K mesuré chaque semaine",
    "roadmap.item.4.0.0.improvements.2":
        "Limites de temps de jeu pour les moins de 18 ans sur tous les appareils",
    "roadmap.item.4.0.0.improvements.3":
        "Plus clair sur mobile : panneaux, accordéons, chargement progressif",
    "roadmap.item.4.0.0.fixes.1":
        "Retrait de tous les jeux de cartes et d'argent",
    "roadmap.item.5.0.0.title":
        "Phase 2 · Ouverture aux studios",
    "roadmap.item.5.0.0.description":
        "Les studios vietnamiens soumettent leurs jeux, voient leurs chiffres et touchent des revenus ; une offre Plus pour qui veut soutenir.",
    "roadmap.item.5.0.0.features.1":
        "Portail studio : soumettez vos jeux, 65 % des revenus du trafic Game9K pour le studio",
    "roadmap.item.5.0.0.features.2":
        "Tableau de bord studio et test discret avant la mise en rayon",
    "roadmap.item.5.0.0.features.3":
        "Launchpad : financement des studios par étapes",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus : sans pub et historique complet",
    "roadmap.item.5.0.0.features.5":
        "Rappels push du défi du jour (sur activation)",
    "roadmap.item.5.0.0.improvements.1":
        "Salons de jeu par lien, après avis juridique",
    "roadmap.item.6.0.0.title":
        "Phase 3 · Game9K pour les entreprises",
    "roadmap.item.6.0.0.description":
        "Intégrer le catalogue sélectionné aux applis partenaires (portefeuilles, banques, opérateurs).",
    "roadmap.item.6.0.0.features.1":
        "Version marque blanche pour les 1 ou 2 premiers partenaires pilotes",
    "roadmap.item.6.0.0.features.2":
        "Page publique Game9K pour les entreprises",
    "about.reasonsTitle":
        "10 raisons de jouer sur Game9K",
    "about.reason1Title":
        "Le vietnamien d'abord",
    "about.reason1Text":
        "Interface, recherche et aide en vietnamien, plus 11 autres langues.",
    "about.reason2Title":
        "Les jeux rapides d'abord",
    "about.reason2Text":
        "Le temps de chargement est mesuré et compte dans le score de qualité ; les jeux lents descendent.",
    "about.reason3Title":
        "Pensé d'abord pour le mobile",
    "about.reason3Text":
        "Rien à installer ; chargement progressif, gros boutons, formulaires en panneau bas.",
    "about.reason4Title":
        "Une sélection aux scores publics",
    "about.reason4Text":
        "Chaque jeu a un score Q ; touchez-le pour voir pourquoi il a été retenu.",
    "about.reason5Title":
        "Voyez vos progrès",
    "about.reason5Text":
        "Niveaux, records, six compétences, séries et récap annuel, sur tous vos jeux.",
    "about.reason6Title":
        "Invitez vos amis via Zalo",
    "about.reason6Text":
        "Envoyez une carte de résultat ou un lien de défi ; les groupes partagent séries et classements.",
    "about.reason7Title":
        "Un défi chaque jour",
    "about.reason7Text":
        "Défi du jour, série avec jours de repos et événements de saison comme Noël.",
    "about.reason8Title":
        "Dans le respect du droit vietnamien",
    "about.reason8Text":
        "Limites de temps pour les moins de 18 ans ; ni jeux de cartes ni jeux d'argent.",
    "about.reason9Title":
        "Jouez maintenant, le compte plus tard",
    "about.reason9Text":
        "La progression reste sur votre appareil ; connectez-vous avec Zalo pour l'avoir partout.",
    "about.reason10Title":
        "Transparent, pas d'argent contre des clics",
    "about.reason10Text":
        "La formule de sélection est publique ; pas de prime en argent au parrainage, pas de chiffres gonflés.",
    "adm.tabCuration":
        "Revue des jeux",
    "cur.shelf.FEATURED":
        "À la une",
    "cur.shelf.SHELF":
        "En rayon",
    "cur.shelf.TRIAL":
        "À l'essai",
    "cur.shelf.HIDDEN":
        "Masqué",
    "cur.shelf.REMOVED":
        "Retiré",
    "cur.all":
        "Tous",
    "cur.search":
        "Rechercher un jeu…",
    "cur.snapshot":
        "Q calculé le {date}",
    "cur.loadError":
        "Impossible de charger la liste.",
    "cur.empty":
        "Aucun jeu ne correspond.",
    "cur.page":
        "Page {page}/{pages}",
    "cur.prev":
        "Précédent",
    "cur.next":
        "Suivant",
    "cur.sessions":
        "{n} chargements / 28 j",
    "cur.colShelf":
        "Rayon",
    "cur.colAge":
        "Âge",
    "cur.ageAll":
        "Tout âge",
    "cur.colSkill1":
        "Compétence principale",
    "cur.colSkill2":
        "Compétence secondaire",
    "cur.noSkill":
        "Aucune",
    "cur.colPanel":
        "Note du jury P (0–100)",
    "cur.reason":
        "Motif (pour l'équipe d'administration)",
    "cur.save":
        "Enregistrer",
    "cur.saved":
        "Enregistré",
    "cur.error":
        "Échec de l'enregistrement",
    "cur.reasonRequired":
        "Un motif est requis pour masquer ou retirer un jeu",
};

const pt: Catalogue = {
    "nav.home":
        "Início",
    "nav.search":
        "Pesquisar",
    "nav.openSearch":
        "Abrir busca",
    "nav.closeSearch":
        "Fechar busca",
    "nav.menu":
        "Menu",
    "nav.searchPlaceholder":
        "Pesquisar jogos...",
    "nav.signIn":
        "Entrar",
    "nav.language":
        "Idioma",
    "nav.languageChange":
        "Alterar idioma",
    "theme.enableLight":
        "Ativar modo claro",
    "theme.enableDark":
        "Ativar modo escuro",
    "footer.navigation":
        "Navegação",
    "footer.legal":
        "Legal",
    "footer.about":
        "Sobre",
    "footer.terms":
        "Termos de Serviço",
    "footer.privacy":
        "Política de Privacidade",
    "footer.aboutGame9K":
        "Sobre o Game9K",
    "footer.roadmap":
        "Roteiro",
    "footer.rights":
        "Todos os direitos reservados.",
    "footer.poweredBy":
        "Os dados dos jogos são fornecidos por",
    "home.title":
        "Game9K",
    "home.trending":
        "Em alta agora",
    "home.bestOf2024":
        "O melhor de 2026",
    "home.recentlyReleased":
        "Lançados recentemente",
    "home.comingSoon":
        "Em breve",
    "home.unavailableTitle":
        "O catálogo de jogos está temporariamente indisponível",
    "home.unavailableText":
        "Não foi possível contactar o fornecedor de dados de jogos. O resto do site funciona normalmente — tente novamente em alguns minutos.",
    "games.none":
        "Nenhum jogo encontrado",
    "intro.subtitle":
        "**Uma lista de tarefas de jogos \"que valem a pena\"**: os que você já possui ou pretende jogar, mas ainda não teve tempo de começar ou terminar. Ajuda a **gerir a sua biblioteca pessoal** e a decidir qual jogo vem primeiro e qual vem depois, para a lista não te sobrecarregar nem deixar nada de fora. Costuma ser usada **antes ou durante** o jogo (acompanhe o progresso: Não iniciado, Jogando, Concluído, Em pausa).",
    "intro.joinGamers":
        "Junte-se à comunidade de gamers",
    "intro.openBacklog":
        "Abrir a minha lista de tarefas",
    "intro.f1Title":
        "A sua lista de jogos \"que valem a pena\"",
    "intro.f1Text":
        "Organize com facilidade sua coleção de jogos sempre crescente",
    "intro.f2Title":
        "Acompanhe o progresso",
    "intro.f2Text":
        "Monitorize sua jornada de jogo e o estado de conclusão",
    "intro.f3Title":
        "Descubra jogos",
    "intro.f3Text":
        "Encontre seu próximo jogo favorito na nossa ampla base de dados",
    "intro.f4Title":
        "XP e família",
    "intro.f4Text":
        "Ganhe XP, suba de nível e junte-se a amigos numa família partilhada",
    "intro.f5Title":
        "Conecte-se com jogadores",
    "intro.f5Text":
        "Compartilhe suas experiências de jogo com a comunidade",
    "intro.f6Title":
        "Análises de jogos",
    "intro.f6Text":
        "Leia e escreva análises para ajudar outros jogadores a decidir",
    "intro.gamesInDatabase":
        "Jogos de arcade",
    "intro.priceMonitoring":
        "Jogue a qualquer hora",
    "intro.free":
        "Grátis",
    "intro.forever":
        "Para sempre",
    "signIn.title":
        "Bem-vindo ao Game9K",
    "signIn.join":
        "Junte-se à nossa comunidade gamer",
    "signIn.google":
        "Entrar com Google",
    "signIn.discord":
        "Entrar com Discord",
    "signIn.backHome":
        "Voltar ao início",
    "signIn.discordUnavailable":
        "O Discord ainda não está configurado no Game9K. Entre com o Google.",
    "signIn.failed":
        "Falha ao entrar. Tente novamente.",
    "signIn.moreSoon":
        "Mais métodos de login em breve!",
    "signIn.featureProgress":
        "Acompanhe seu progresso de jogo",
    "signIn.featureDiscover":
        "Descubra novos jogos",
    "signIn.featureShare":
        "Compartilhe sua jornada de jogo",
    "status.played":
        "Concluído",
    "status.playing":
        "Jogando",
    "status.dropped":
        "Em pausa",
    "status.planToPlay":
        "Não iniciado",
    "status.set":
        "Definir como",
    "status.remove":
        "Clique para remover o estado",
    "search.title":
        "Pesquisar jogos",
    "search.placeholder":
        "Pesquise jogos, gêneros ou temas...",
    "search.button":
        "Pesquisar",
    "search.resultsFor":
        "{count} resultados para “{term}”",
    "search.searchingFor":
        "Ainda buscando resultados para “{term}”",
    "search.filtersActive":
        "{count} filtros ativos",
    "search.filters":
        "Filtros",
    "search.openFilters":
        "Abrir filtros",
    "search.applyFilters":
        "Aplicar filtros",
    "search.noResultsLine":
        "Busca concluída — nenhum jogo corresponde a “{term}”",
    "search.noGamesTitle":
        "Ainda sem resultados",
    "search.noGamesText":
        "Nenhum jogo corresponde a “{term}”. Tente outra palavra-chave ou remova filtros.",
    "search.clear":
        "Limpar pesquisa",
    "search.startTitle":
        "Comece sua pesquisa",
    "search.startText":
        "Digite o nome de um jogo, gênero ou tema para descobrir jogos incríveis.",
    "filters.genres":
        "Gêneros",
    "filters.themes":
        "Temas",
    "filters.platforms":
        "Plataformas",
    "filters.perspectives":
        "Perspectivas",
    "filters.gameModes":
        "Modos de jogo",
    "profile.memberSince":
        "Membro desde {date}",
    "profile.allStatuses":
        "Todos",
    "profile.games":
        "Jogos",
    "profile.reviews":
        "Avaliações",
    "profile.searchPlaceholder":
        "Pesquisar jogos...",
    "profile.noGamesYetTitle":
        "Nenhum jogo ainda",
    "profile.noGamesYetText":
        "Este usuário ainda não adicionou nenhum jogo à sua coleção.",
    "profile.noGamesFoundTitle":
        "Nenhum jogo encontrado",
    "profile.noGamesFoundSearch":
        "Nenhum jogo encontrado para “{term}” em {category}.",
    "profile.noGamesInCategory":
        "Nenhum jogo em {category} ainda.",
    "profile.loadingGames":
        "Carregando jogos...",
    "profile.previous":
        "Anterior",
    "profile.next":
        "Próximo",
    "profile.pageOf":
        "Página {page} de {total}",
    "profile.suspended":
        "Conta suspensa",
    "profile.suspendedText":
        "Este usuário foi banido e não pode acessar o site.",
    "profile.unknown":
        "Desconhecido",
    "settings.title":
        "Configurações do perfil",
    "settings.displayName":
        "Nome de exibição",
    "settings.displayNamePlaceholder":
        "Digite seu nome de exibição",
    "settings.displayNameHelp":
        "É assim que seu nome aparecerá para outros usuários",
    "settings.username":
        "Nome de usuário",
    "settings.usernamePlaceholder":
        "Digite seu nome de usuário",
    "settings.usernameAvailable":
        "Nome de usuário disponível",
    "settings.usernameTaken":
        "Nome de usuário já está em uso",
    "settings.usernameHelp":
        "Deve ter entre 3 e 255 caracteres. Apenas letras, números, sublinhados (_) e hifens (-) são permitidos. Sem espaços.",
    "settings.bio":
        "Biografia",
    "settings.bioPlaceholder":
        "Fale sobre você...",
    "settings.bioCounter":
        "{count}/500 caracteres",
    "settings.publicProfile":
        "Tornar meu perfil público",
    "settings.publicProfileHelp":
        "Quando ativado, outros usuários podem ver seu perfil e sua coleção de jogos",
    "settings.publicReviews":
        "Tornar todas as minhas análises públicas",
    "settings.publicReviewsHelp":
        "Quando ativado, outras pessoas podem ler as análises que você escreve nas páginas dos jogos. Quando desativado, apenas você e os administradores podem vê-las — independentemente da configuração de perfil acima.",
    "settings.save":
        "Salvar alterações",
    "settings.saving":
        "Salvando...",
    "settings.loading":
        "Carregando...",
    "settings.updated":
        "Perfil atualizado com sucesso!",
    "settings.updateFailed":
        "Falha ao atualizar o perfil",
    "settings.updateError":
        "Ocorreu um erro ao atualizar seu perfil",
    "settings.invalidUsername":
        "Formato de nome de usuário inválido",
    "settings.invalidResponse":
        "Erro do servidor: formato de resposta inválido",
    "error.title":
        "Algo deu errado!",
    "error.text":
        "Encontramos um erro inesperado: {name}",
    "error.retry":
        "Tentar novamente",
    "error.or":
        "ou",
    "error.home":
        "Voltar ao início",
    "notFound.title":
        "404 - Página não encontrada",
    "notFound.text":
        "Desculpe, não encontramos a página que você procura.",
    "roadmap.title":
        "Roteiro do Game9K",
    "roadmap.subtitle":
        "Acompanhe a evolução do Game9K pelas nossas atualizações cronológicas. Do lançamento inicial aos próximos recursos planejados.",
    "roadmap.statusCompleted":
        "Concluído",
    "roadmap.statusInProgress":
        "Em andamento",
    "roadmap.statusPlanned":
        "Planejado",
    "roadmap.categoryMajor":
        "Maior",
    "roadmap.categoryMinor":
        "Menor",
    "roadmap.categoryPatch":
        "Correção",
    "roadmap.newFeatures":
        "Novos recursos",
    "roadmap.improvements":
        "Melhorias",
    "roadmap.fixes":
        "Correções",
    "roadmap.contribute":
        "Quer contribuir com o desenvolvimento do Game9K?",
    "roadmap.item.3.0.0.title":
        "Funcionalidades futuras",
    "roadmap.item.3.0.0.description":
        "Funcionalidades previstas para a próxima versão principal.",
    "roadmap.item.3.0.0.features.1":
        "Funcionalidades sociais e sistema de amigos",
    "roadmap.item.3.0.0.features.2":
        "Exportação da sua lista de jogos \"que valem a pena\"",
    "roadmap.item.3.0.0.features.3":
        "Sistema de conquistas personalizadas",
    "roadmap.item.3.0.0.features.4":
        "Integração com mais plataformas de jogos",
    "roadmap.item.3.0.0.features.5":
        "Análises e estatísticas avançadas",
    "roadmap.item.3.0.0.features.6":
        "Sistema de etiquetas personalizadas",
    "roadmap.item.3.0.0.features.7":
        "Recomendações com base nas preferências",
    "roadmap.item.3.0.0.features.8":
        "Sistema de XP/HP e sequência diária (gamificação)",
    "roadmap.item.3.0.0.features.9":
        "Canto da família: visão dos pais ao lado do progresso do jogador",
    "roadmap.item.3.0.0.improvements.1":
        "Painel do utilizador com informação mais pessoal",
    "roadmap.item.3.0.0.improvements.2":
        "Melhor experiência no telemóvel",
    "roadmap.item.3.0.0.improvements.3":
        "Filtros e pesquisa avançados",
    "roadmap.item.2.0.0.title":
        "Remodelação completa da plataforma",
    "roadmap.item.2.0.0.description":
        "Redesenho integral e expansão de funcionalidades, com gestão de utilizadores e sistema de críticas completo.",
    "roadmap.item.2.0.0.features.1":
        "Redesenho completo com uma interface moderna",
    "roadmap.item.2.0.0.features.2":
        "Sistema de críticas avançado com texto e avaliação de 1 a 5 estrelas",
    "roadmap.item.2.0.0.features.3":
        "Painel de administração completo",
    "roadmap.item.2.0.0.features.4":
        "Sistema de denúncias de críticas e perfis",
    "roadmap.item.2.0.0.features.5":
        "Novos métodos de entrada: Discord e Steam",
    "roadmap.item.2.0.0.features.6":
        "Perfil com biografia e definições de privacidade",
    "roadmap.item.2.0.0.features.7":
        "Perfil público ou privado",
    "roadmap.item.2.0.0.features.8":
        "Histórico de críticas no perfil",
    "roadmap.item.2.0.0.features.9":
        "Sistema de tickets para gerir denúncias",
    "roadmap.item.2.0.0.features.10":
        "Sistema de banimento e suspensão",
    "roadmap.item.2.0.0.features.11":
        "Termos de Serviço e Política de Privacidade atualizados",
    "roadmap.item.2.0.0.features.12":
        "Nova página de roteiro para acompanhar a evolução",
    "roadmap.item.2.0.0.improvements.1":
        "Lista simplificada, apenas 4 estados",
    "roadmap.item.2.0.0.improvements.2":
        "Processo de escolha de estado mais rápido",
    "roadmap.item.2.0.0.improvements.3":
        "Alterar o estado direto do cartão do jogo, sem abrir a página",
    "roadmap.item.2.0.0.improvements.4":
        "Perfil renovado com mais opções de edição",
    "roadmap.item.2.0.0.improvements.5":
        "Página inicial com melhor acolhimento de novos utilizadores",
    "roadmap.item.2.0.0.improvements.6":
        "Navegação e experiência melhoradas",
    "roadmap.item.2.0.0.improvements.7":
        "Melhor adaptação ao telemóvel",
    "roadmap.item.2.0.0.improvements.8":
        "Desempenho e tempos de carregamento otimizados",
    "roadmap.item.2.0.0.fixes.1":
        "Corrigidas várias inconsistências de interface",
    "roadmap.item.2.0.0.fixes.2":
        "Corrigidos casos limite de autenticação",
    "roadmap.item.2.0.0.fixes.3":
        "Melhor tratamento de erros e avisos",
    "roadmap.item.2.0.0.fixes.4":
        "Otimização da base de dados",
    "roadmap.item.1.0.0.title":
        "Lançamento da comparação de preços em tempo real",
    "roadmap.item.1.0.0.description":
        "Versão oficial com comparação de preços em tempo real e melhorias claras na experiência.",
    "roadmap.item.1.0.0.features.1":
        "Sistema de comparação de preços em tempo real",
    "roadmap.item.1.0.0.features.2":
        "Notificações de sucesso e de erro",
    "roadmap.item.1.0.0.features.3":
        "Imagem de utilizador predefinida",
    "roadmap.item.1.0.0.features.4":
        "Obtenção de dados do utilizador no servidor",
    "roadmap.item.1.0.0.improvements.1":
        "Janela de atualização de estado mais clara",
    "roadmap.item.1.0.0.improvements.2":
        "Melhorias no perfil e no menu do utilizador",
    "roadmap.item.1.0.0.improvements.3":
        "Desempenho otimizado com carregamento no servidor",
    "roadmap.item.1.0.0.fixes.1":
        "Limpeza de ficheiros desnecessários",
    "roadmap.item.1.0.0.fixes.2":
        "Correções de interface e de responsividade",
    "roadmap.item.beta-6.title":
        "Legal e políticas",
    "roadmap.item.beta-6.description":
        "Adição das páginas legais e das políticas de privacidade.",
    "roadmap.item.beta-6.features.1":
        "Termos de Serviço",
    "roadmap.item.beta-6.features.2":
        "Política de Privacidade",
    "roadmap.item.beta-6.features.3":
        "Informação do programador no rodapé",
    "roadmap.item.beta-6.improvements.1":
        "Melhor estrutura de navegação legal",
    "roadmap.item.beta-6.improvements.2":
        "Informação completa no rodapé",
    "roadmap.item.beta-5.title":
        "Sistema de gestão de jogos",
    "roadmap.item.beta-5.description":
        "Implementação completa do sistema de estados dos jogos.",
    "roadmap.item.beta-5.features.1":
        "API para obter o estado de um jogo por utilizador",
    "roadmap.item.beta-5.features.2":
        "Integração de dados da IGDB nas listas",
    "roadmap.item.beta-5.features.3":
        "Componente de cartão de jogo reutilizável",
    "roadmap.item.beta-5.features.4":
        "Paginação nas listas de jogos",
    "roadmap.item.beta-5.improvements.1":
        "Limite de pedidos otimizado (60 por minuto)",
    "roadmap.item.beta-5.improvements.2":
        "Melhor organização dos componentes",
    "roadmap.item.beta-5.fixes.1":
        "Correções de implementação e configuração de imagens",
    "roadmap.item.beta-5.fixes.2":
        "Otimização de consultas à base de dados",
    "roadmap.item.beta-4.title":
        "Sistema de perfil de utilizador",
    "roadmap.item.beta-4.description":
        "Implementação completa do sistema de perfis.",
    "roadmap.item.beta-4.features.1":
        "Páginas de perfil",
    "roadmap.item.beta-4.features.2":
        "Sistema de nome de utilizador único",
    "roadmap.item.beta-4.features.3":
        "Página inicial personalizada",
    "roadmap.item.beta-4.features.4":
        "Página de definições",
    "roadmap.item.beta-4.improvements.1":
        "Interface de entrada melhorada",
    "roadmap.item.beta-4.improvements.2":
        "Melhor experiência de navegação",
    "roadmap.item.beta-4.fixes.1":
        "Correções de compilação nas definições",
    "roadmap.item.beta-4.fixes.2":
        "Validação de sessão em todas as rotas",
    "roadmap.item.beta-3.title":
        "Migração para Prisma",
    "roadmap.item.beta-3.description":
        "Migração completa da base de dados para Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Integração completa do Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Esquema de base de dados otimizado",
    "roadmap.item.beta-3.features.3":
        "Adaptadores NextAuth.js com Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Melhor gestão de ligações à base de dados",
    "roadmap.item.beta-3.improvements.2":
        "Consultas otimizadas para desempenho",
    "roadmap.item.beta-3.fixes.1":
        "Correções de implementação do Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Validação de sessão nas APIs",
    "roadmap.item.beta-2.title":
        "Melhorias de desempenho e interface",
    "roadmap.item.beta-2.description":
        "Otimizações de desempenho e melhorias de interface.",
    "roadmap.item.beta-2.improvements.1":
        "Etiquetas img substituídas por Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "Melhor componente de resultados vazios",
    "roadmap.item.beta-2.improvements.3":
        "Otimização da ligação à base de dados",
    "roadmap.item.beta-2.fixes.1":
        "Correções de implementação e do proxy IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Preenchimento automático do estado na janela",
    "roadmap.item.beta-1.title":
        "Primeira versão beta",
    "roadmap.item.beta-1.description":
        "Primeira versão beta do Game9K com entrada e navegação básicas.",
    "roadmap.item.beta-1.features.1":
        "Entrada básica com Google OAuth",
    "roadmap.item.beta-1.features.2":
        "Barra de navegação responsiva",
    "roadmap.item.beta-1.features.3":
        "Pesquisa de jogos integrada na API IGDB",
    "roadmap.item.beta-1.features.4":
        "Página de detalhes do jogo",
    "roadmap.item.beta-1.features.5":
        "Sistema de atualização de estado",
    "about.title":
        "Sobre o Game9K",
    "about.subtitle":
        "Um portal de jogos instantâneos para todos: abra e jogue, veja sua evolução, chame os amigos.",
    "about.missionTitle":
        "Nossa missão",
    "about.missionP1":
        "O Game9K escolhe os melhores jogos web para você jogar na hora, no celular ou no computador, sem instalar nada e sem conta.",
    "about.missionP2":
        "Cada partida conta: seus recordes, sequência e habilidades crescem em todos os jogos, e um link basta para chamar os amigos.",
    "about.communityTitle":
        "Feito pela comunidade",
    "about.communityP1":
        "Mas o Game9K é mais do que um rastreador pessoal; é uma plataforma movida pela comunidade, feita por jogadores para jogadores.",
    "about.communityP2":
        "Se você quer descobrir novos títulos, organizar sua coleção atual ou compartilhar suas listas com amigos, o Game9K tem o que você precisa. Nosso objetivo é unir jogadores e criar um espaço para compartilhar experiências e descobrir novas.",
    "about.offerTitle":
        "O que oferecemos",
    "about.offer1Title":
        "Gestão de jogos",
    "about.offer1Text":
        "Organize sua coleção com estados personalizados, acompanhamento de progresso e categorias próprias.",
    "about.offer2Title":
        "Descoberta",
    "about.offer2Text":
        "Explore milhares de jogos com filtros de busca avançados, títulos em alta e recomendações personalizadas.",
    "about.offer3Title":
        "Comunidade",
    "about.offer3Text":
        "Conecte-se com outros jogadores, compartilhe sua jornada e descubra novos títulos pelos recursos da comunidade.",
    "about.offer4Title":
        "Multiplataforma",
    "about.offer4Text":
        "Acesse sua biblioteca de qualquer lugar com nosso design responsivo que funciona em todos os dispositivos.",
    "about.futureTitle":
        "Olhando adiante",
    "about.futureP1":
        "A seguir, o Game9K se abre aos estúdios vietnamitas: enviar jogos, ver números reais e ficar com a maior parte da receita.",
    "about.futureP2":
        "O plano completo está na página Roteiro. Divirta-se!",
    "about.contactTitle":
        "Fale conosco",
    "about.contactText":
        "Tem sugestões, feedback ou só quer dizer olá? Adoraríamos ouvir você!",
    "about.contactButton":
        "Fale conosco",
    "nav.profile":
        "Perfil",
    "nav.settings":
        "Configurações",
    "nav.adminPanel":
        "Painel de administração",
    "nav.logout":
        "Sair",
    "settings.steamAccount":
        "Conta Steam",
    "settings.steamLinked":
        "Steam vinculada com sucesso.",
    "settings.steamNotLinkedText":
        "Vincule sua conta Steam para entrar com a Steam e usar os recursos relacionados.",
    "settings.steamLink":
        "Vincular Steam",
    "settings.steamUnlink":
        "Desvincular Steam",
    "settings.steamUnlinked":
        "Steam desvinculada com sucesso.",
    "settings.steamLinkFailed":
        "Falha ao vincular a conta Steam.",
    "settings.steamLinkError":
        "Erro inesperado ao vincular a Steam.",
    "settings.steamUnlinkFailed":
        "Falha ao desvincular a Steam.",
    "settings.steamUnlinkError":
        "Erro inesperado ao desvincular a Steam.",
    "settings.steamAlreadyLinked":
        "Esta conta Steam já está vinculada a outra conta.",
    "gameinfo.ratings":
        "Notas",
    "gameinfo.igdbCommunity":
        "Comunidade IGDB",
    "gameinfo.igdbCritics":
        "Crítica IGDB",
    "gameinfo.igdbRating":
        "Nota IGDB",
    "gameinfo.userReviews":
        "Avaliações dos jogadores",
    "gameinfo.gameDetails":
        "Detalhes do jogo",
    "gameinfo.genres":
        "Gêneros",
    "gameinfo.themes":
        "Temas",
    "gameinfo.perspective":
        "Perspectiva",
    "gameinfo.gameModes":
        "Modos de jogo",
    "gameinfo.releaseDate":
        "Data de lançamento",
    "gameinfo.platforms":
        "Plataformas",
    "gameinfo.languageSupport":
        "Idiomas suportados",
    "gameinfo.filterLanguages":
        "Filtrar idiomas...",
    "gameinfo.noLanguages":
        "Nenhum idioma encontrado.",
    "gameinfo.involvedCompanies":
        "Empresas envolvidas",
    "gameinfo.developer":
        "Desenvolvedora",
    "gameinfo.porting":
        "Portabilidade",
    "gameinfo.publisher":
        "Publicadora",
    "gameinfo.supporting":
        "Apoio",
    "gameinfo.shareThisGame":
        "Compartilhar este jogo",
    "gamepage.summary":
        "Resumo",
    "gamepage.story":
        "História",
    "gamepage.bestDeals":
        "Melhores ofertas",
    "gamepage.viewAllDeals":
        "Ver todas as {count} ofertas",
    "gamepage.expandedGames":
        "Jogos expandidos",
    "gamepage.expansions":
        "Expansões",
    "gamepage.dlcs":
        "DLCs",
    "gamepage.bundles":
        "Pacotes",
    "gamepage.remakes":
        "Refilmagens",
    "gamepage.remasters":
        "Remasterizações",
    "gamepage.parentGame":
        "Jogo original",
    "gamepage.standaloneExpansions":
        "Expansões independentes",
    "gamepage.forks":
        "Derivados",
    "gamepage.similarGames":
        "Jogos semelhantes",
    "reviews.title":
        "Avaliações",
    "reviews.count":
        "{count} avaliações deste jogo",
    "reviews.write":
        "Escrever avaliação",
    "reviews.loginToWrite":
        "Entre para escrever uma avaliação",
    "reviews.emptyTitle":
        "Seja o primeiro a avaliar!",
    "reviews.emptyText":
        "Compartilhe sua opinião e ajude outros jogadores a descobrir este jogo.",
    "reviews.loadingTitle":
        "Carregando avaliações",
    "reviews.loadingText":
        "Buscando as avaliações mais recentes...",
    "reviews.errorTitle":
        "Erro ao carregar avaliações",
    "reviews.tryAgain":
        "Tentar novamente",
    "reviews.noneTitle":
        "Nenhuma avaliação ainda",
    "reviews.noneText":
        "{username} ainda não escreveu nenhuma avaliação.",
    "reviews.updating":
        "Atualizando...",
    "reviews.sortDate":
        "Data",
    "reviews.sortRating":
        "Nota",
    "reviews.pageOf":
        "Página {page} de {total}",
    "reviews.previous":
        "Anterior",
    "reviews.next":
        "Próxima",
    "reviews.edited":
        "editada",
    "reviews.noText":
        "Nenhum texto de avaliação fornecido",
    "review.edit":
        "Editar",
    "review.delete":
        "Excluir",
    "review.deleteAsAdmin":
        "Excluir como admin",
    "review.report":
        "Denunciar",
    "review.ban":
        "Banir",
    "review.deleteTitle":
        "Excluir avaliação",
    "review.cannotUndo":
        "Esta ação não pode ser desfeita",
    "review.deleteConfirm":
        "Tem certeza de que deseja excluir esta avaliação? Esta ação é permanente e não pode ser desfeita.",
    "review.deleteConfirmAdmin":
        "Tem certeza de que deseja excluir esta avaliação como administrador? Esta ação é permanente e não pode ser desfeita.",
    "review.showLess":
        "Mostrar menos",
    "review.showMore":
        "Mostrar mais",
    "review.reportTitle":
        "Denunciar avaliação",
    "review.reportSubtitle":
        "Conte-nos por que esta avaliação é inadequada ou abusiva.",
    "review.reportReason":
        "Motivo",
    "review.reportPlaceholder":
        "Descreva o problema (ex.: assédio, discurso de ódio, spam...)",
    "review.reportSubmitted":
        "Denúncia enviada. Obrigado por ajudar a manter a comunidade segura.",
    "review.reportSubmit":
        "Enviar denúncia",
    "review.reporting":
        "Enviando...",
    "review.banTitle":
        "Banir usuário",
    "review.banPermanent":
        "Esta ação é permanente",
    "review.banConfirm":
        "Tem certeza de que deseja banir o usuário {name}? Esta ação impedirá o usuário de acessar qualquer funcionalidade do site.",
    "review.banReasonLabel":
        "Motivo do banimento:",
    "review.banReasonPlaceholder":
        "Escreva o motivo do banimento...",
    "review.banning":
        "Banindo...",
    "review.banAction":
        "Banir usuário",
    "review.banFailed":
        "Erro ao banir usuário",
    "review.counter":
        "{count}/500 caracteres",
    "reviewform.editTitle":
        "Editar avaliação",
    "reviewform.writeTitle":
        "Escrever avaliação",
    "reviewform.editSubtitle":
        "Atualize sua opinião sobre este jogo",
    "reviewform.writeSubtitle":
        "Compartilhe sua opinião sobre este jogo",
    "reviewform.ratingLabel":
        "Nota *",
    "reviewform.opinionLabel":
        "Opinião (opcional)",
    "reviewform.opinionPlaceholder":
        "Compartilhe sua opinião sobre este jogo... (máximo de 2000 caracteres)",
    "reviewform.opinionHelp":
        "Descreva o que você gostou ou não: jogabilidade, gráficos, história etc.",
    "reviewform.publish":
        "Publicar avaliação",
    "reviewform.update":
        "Atualizar avaliação",
    "reviewform.saving":
        "Salvando...",
    "reviewform.selectRating":
        "Escolha uma nota.",
    "share.text":
        "Confira {title} no Game9K!",
    "share.twitter":
        "Compartilhar no Twitter",
    "share.facebook":
        "Compartilhar no Facebook",
    "share.reddit":
        "Compartilhar no Reddit",
    "share.whatsapp":
        "Compartilhar no WhatsApp",
    "share.copy":
        "Copiar link",
    "share.copied":
        "Link copiado",
    "errors.gameNotFoundTitle":
        "Ops! Jogo não encontrado",
    "errors.gameNotFoundText":
        "Desculpe, não encontramos o jogo que você procura.",
    "errors.userNotFoundTitle":
        "Ops! Usuário não encontrado",
    "errors.userNotFoundText":
        "Desculpe, não encontramos o usuário que você procura.",
    "errors.privateProfileTitle":
        "Perfil privado",
    "errors.privateProfileText":
        "Este perfil é privado e não pode ser visualizado.",
    "banned.title":
        "Conta suspensa",
    "banned.text":
        "Sua conta foi suspensa por violar os termos de uso. Você não pode acessar nenhuma funcionalidade do site.",
    "banned.contact":
        "Se você acredita que isso foi um erro, entre em contato com a equipe de suporte.",
    "banned.signOut":
        "Sair",
    "adminView.title":
        "Visão de administrador: este é um perfil privado",
    "adminView.text":
        "Como administrador, você pode ver todos os perfis independentemente das configurações de privacidade.",
    "legal.navTerms":
        "Termos de Serviço",
    "legal.navPrivacy":
        "Política de Privacidade",
    "cancel":
        "Cancelar",
    "review.close":
        "Fechar",
    "reviews.errorCreating":
        "Erro ao criar avaliação",
    "reviews.errorUpdating":
        "Erro ao atualizar avaliação",
    "reviews.errorDeleting":
        "Erro ao excluir avaliação",
    "reviews.pageLabel":
        "Página",
    "reviews.pageOfTail":
        "de {total}",
    "modal.trackProgress":
        "Acompanhe seu progresso",
    "modal.trackSubtitle":
        "Registre seu histórico com este jogo!",
    "modal.status":
        "Status",
    "modal.update":
        "Atualizar status",
    "modal.updating":
        "Atualizando...",
    "modal.updateSuccess":
        "Status do jogo atualizado com sucesso",
    "modal.updateFailed":
        "Falha ao atualizar o status do jogo. Tente novamente.",
    "adm.pageTitle":
        "Painel de administração",
    "adm.pageSubtitle":
        "Gerencie usuários, avaliações e configurações do sistema",
    "adm.tabUsers":
        "Gestão de usuários",
    "adm.tabReviews":
        "Gestão de avaliações",
    "adm.tabReports":
        "Denúncias",
    "adm.tabStats":
        "Estatísticas do sistema",
    "adm.tabSecurity":
        "Configurações de segurança",
    "adm.tabAudit":
        "Registros de auditoria",
    "adm.loading":
        "Carregando...",
    "adm.searchUsers":
        "Pesquisar usuários...",
    "adm.allRoles":
        "Todas as funções",
    "adm.roleUsers":
        "Usuários",
    "adm.roleAdmins":
        "Administradores",
    "adm.allStatus":
        "Todos os status",
    "adm.statusActive":
        "Ativo",
    "adm.statusBanned":
        "Banido",
    "adm.usersFound":
        "{count} usuários encontrados",
    "adm.adminBadge":
        "Admin",
    "adm.bannedBadge":
        "Banido",
    "adm.joined":
        "Entrou {when}",
    "adm.reviewsCount":
        "{count} avaliações",
    "adm.gamesCount":
        "{count} jogos",
    "adm.banUser":
        "Banir usuário",
    "adm.unbanUser":
        "Desbanir usuário",
    "adm.banTitle":
        "Banir usuário",
    "adm.banWillBan":
        "Isso banirá {name} permanentemente",
    "adm.banReasonLabel":
        "Motivo do banimento:",
    "adm.banReasonPlaceholder":
        "Informe o motivo do banimento deste usuário...",
    "adm.banning":
        "Banindo...",
    "adm.searchReviews":
        "Pesquisar avaliações...",
    "adm.allRatings":
        "Todas as notas",
    "adm.stars":
        "{count} estrelas",
    "adm.allReviews":
        "Todas as avaliações",
    "adm.edited":
        "Editada",
    "adm.original":
        "Original",
    "adm.reviewsFound":
        "{count} avaliações encontradas",
    "adm.reviewForGame":
        "Avaliação do jogo ID:",
    "adm.deleteReview":
        "Excluir avaliação",
    "adm.reports":
        "Denúncias",
    "adm.filterAll":
        "Todas",
    "adm.filterPending":
        "Pendentes",
    "adm.filterResolved":
        "Resolvidas",
    "adm.filterDismissed":
        "Descartadas",
    "adm.colReporter":
        "Denunciante",
    "adm.colTarget":
        "Alvo",
    "adm.colReportedUser":
        "Usuário denunciado",
    "adm.colReason":
        "Motivo",
    "adm.colStatus":
        "Status",
    "adm.colCreated":
        "Criada",
    "adm.colNotes":
        "Notas",
    "adm.colActions":
        "Ações",
    "adm.noReports":
        "Nenhuma denúncia encontrada",
    "adm.openTarget":
        "Abrir alvo ↗",
    "adm.viewNotes":
        "Ver notas",
    "adm.resolve":
        "Resolver",
    "adm.dismiss":
        "Descartar",
    "adm.total":
        "Total: {count}",
    "adm.prev":
        "Anterior",
    "adm.next":
        "Próxima",
    "adm.pageOf":
        "Página {page} / {total}",
    "adm.resolveReport":
        "Resolver denúncia",
    "adm.dismissReport":
        "Descartar denúncia",
    "adm.addNotes":
        "Adicione notas opcionais para documentar sua decisão.",
    "adm.resolutionNotes":
        "Notas de resolução",
    "adm.resolutionPlaceholder":
        "Descreva a ação tomada ou forneça contexto (opcional)",
    "adm.charsCounter":
        "{count}/1000 caracteres",
    "adm.saving":
        "Salvando...",
    "adm.notesTitle":
        "Notas de resolução",
    "adm.notesSubtitle":
        "Fornecidas pelo moderador ao resolver ou descartar.",
    "adm.close":
        "Fechar",
    "adm.reportResolved":
        "Denúncia resolvida com sucesso",
    "adm.reportDismissed":
        "Denúncia descartada com sucesso",
    "adm.reportUpdateFailed":
        "Falha ao atualizar a denúncia",
    "adm.statsTitle":
        "Estatísticas do sistema",
    "adm.statsSubtitle":
        "Visão geral da atividade da plataforma e do engajamento dos usuários",
    "adm.statsFailed":
        "Falha ao carregar as estatísticas",
    "adm.totalUsers":
        "Total de usuários",
    "adm.registeredUsers":
        "Usuários registrados",
    "adm.activeUsers":
        "Usuários ativos",
    "adm.nonBanned":
        "Usuários não banidos",
    "adm.bannedUsers":
        "Usuários banidos",
    "adm.suspendedAccounts":
        "Contas suspensas",
    "adm.totalReviews":
        "Total de avaliações",
    "adm.allReviewsLabel":
        "Todas as avaliações",
    "adm.gamesTracked":
        "Jogos acompanhados",
    "adm.gamesWithStatus":
        "Jogos com status",
    "adm.averageRating":
        "Nota média",
    "adm.overallRating":
        "Nota geral",
    "adm.reviewsThisMonth":
        "Avaliações neste mês",
    "adm.newReviews":
        "Novas avaliações",
    "adm.newUsersThisMonth":
        "Novos usuários neste mês",
    "adm.recentRegistrations":
        "Registros recentes",
    "adm.userActivity":
        "Atividade dos usuários",
    "adm.activeVsBanned":
        "Ativos vs. banidos",
    "adm.percentActive":
        "{value}% ativos",
    "adm.reviewActivity":
        "Atividade de avaliações",
    "adm.reviewsPerUser":
        "Avaliações por usuário",
    "adm.avgSuffix":
        "média",
    "adm.monthlyGrowth":
        "Crescimento mensal",
    "adm.reviewsAdded":
        "+{count} avaliações",
    "adm.securityTitle":
        "Configurações de segurança",
    "adm.securitySubtitle":
        "Monitore e gerencie recursos de segurança e teste os mecanismos de proteção",
    "adm.activeFeatures":
        "Recursos de segurança ativos",
    "adm.securityTests":
        "Testes de segurança",
    "adm.expected":
        "Esperado:",
    "adm.runTest":
        "Executar teste",
    "adm.testing":
        "Testando...",
    "adm.recommendations":
        "Recomendações de segurança",
    "adm.f1Title":
        "Proteção XSS",
    "adm.f1Desc":
        "Sanitização com DOMPurify para todo conteúdo gerado por usuários",
    "adm.f2Title":
        "Validação de entrada",
    "adm.f2Desc":
        "Validação no servidor com esquemas Zod",
    "adm.f3Title":
        "Controle de acesso por função",
    "adm.f3Desc":
        "Ações exclusivas de admin com verificação no servidor",
    "adm.f4Title":
        "Sistema de banimento",
    "adm.f4Desc":
        "Suspensão completa da conta com limpeza de dados",
    "adm.f5Title":
        "Sanitização de conteúdo",
    "adm.f5Desc":
        "Remoção automática de HTML/JavaScript perigoso",
    "adm.f6Title":
        "Gestão de sessões",
    "adm.f6Desc":
        "Autenticação segura com NextAuth.js",
    "adm.featureStatus":
        "Ativo",
    "adm.t1Name":
        "Injeção de script XSS",
    "adm.t1Desc":
        "Teste de injeção de tag <script>",
    "adm.t1Expected":
        "Bloqueado e sanitizado",
    "adm.t2Name":
        "Protocolo JavaScript",
    "adm.t2Desc":
        "Teste do protocolo javascript: em links",
    "adm.t2Expected":
        "Protocolo removido",
    "adm.t3Name":
        "Manipuladores de eventos",
    "adm.t3Desc":
        "Teste de manipuladores onclick, onerror",
    "adm.t3Expected":
        "Manipuladores removidos",
    "adm.t4Name":
        "Injeção de iframe",
    "adm.t4Desc":
        "Teste de injeção de tag iframe",
    "adm.t4Expected":
        "Tag iframe removida",
    "adm.testPassed":
        "Teste aprovado! Conteúdo sanitizado: {content}",
    "adm.testFailed":
        "Teste falhou: {error}",
    "adm.testError":
        "Erro ao executar o teste de segurança",
    "adm.r1Title":
        "Auditorias de segurança periódicas",
    "adm.r1Desc":
        "Realize revisões de segurança e testes de invasão periódicos",
    "adm.r2Title":
        "Monitorar atividade dos usuários",
    "adm.r2Desc":
        "Acompanhe padrões suspeitos e comportamentos incomuns",
    "adm.r3Title":
        "Manter dependências atualizadas",
    "adm.r3Desc":
        "Atualize regularmente todos os pacotes e dependências",
    "adm.r4Title":
        "Estratégia de backup",
    "adm.r4Desc":
        "Implemente backups regulares do banco de dados e planos de recuperação de desastres",
    "adm.auditTitle":
        "Registros de auditoria",
    "adm.auditSubtitle":
        "Veja todas as ações administrativas para segurança e conformidade",
    "adm.filterByAction":
        "Filtrar por ação...",
    "adm.filterByAdminId":
        "Filtrar por ID de admin (formato UUID)...",
    "adm.invalidUuid":
        "Formato de UUID inválido. Esperado: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Todos os tipos",
    "adm.typeUser":
        "Usuário",
    "adm.typeReview":
        "Avaliação",
    "adm.typeSystem":
        "Sistema",
    "adm.logsFound":
        "{count} registros encontrados • Página {page} de {total}",
    "adm.labelAdmin":
        "Admin:",
    "adm.labelTarget":
        "Alvo:",
    "adm.labelDetails":
        "Detalhes:",
    "adm.reportLoadFailed":
        "Falha ao carregar as denúncias",
    "adm.banError":
        "Erro ao banir o usuário",
    "adm.unbanError":
        "Erro ao desbanir o usuário",
    "adm.deleteReviewError":
        "Erro ao excluir a avaliação",
    "adm.actionUserBanned":
        "Usuário banido",
    "adm.actionUserUnbanned":
        "Usuário desbanido",
    "adm.actionReviewDeleted":
        "Avaliação excluída",
    "adm.actionAdminLogin":
        "Login de admin",
    "adm.typeGame":
        "Jogo",
    "adm.previous":
        "Anterior",
    "a11y.homeLink":
        "Ir para a página inicial",
    "a11y.profilePicture":
        "Foto de perfil",
    "a11y.userProfileImage":
        "{name} — foto de perfil",
    "a11y.gameScreenshot":
        "Captura de tela do jogo",
    "a11y.screenshotIndex":
        "Captura de tela {index}",
    "a11y.prevScreenshots":
        "Capturas de tela anteriores",
    "a11y.nextScreenshots":
        "Próximas capturas de tela",
    "rating.clickToViewReviews":
        "Clique para ver as avaliações",
    "rating.reviewCount":
        "({count} avaliações)",
    "rating.excellent":
        "Excelente",
    "rating.veryGood":
        "Muito bom",
    "rating.good":
        "Bom",
    "rating.regular":
        "Regular",
    "rating.bad":
        "Ruim",
    "search.loading":
        "Carregando...",
    "search.minChars":
        "Digite pelo menos 3 caracteres para pesquisar.",
    "search.viewMore":
        "Ver mais resultados...",
    "search.shortcut":
        "Atalho: {key} + K",
    "search.arcadeTitle":
        "Jogos para jogar já",
    "search.arcadeCount":
        "{count} jogos para jogar já",
    "search.arcadeHeading":
        "Jogos para jogar já ({count})",
    "search.plan.heading":
        "Plano de jogo personalizado",
    "search.plan.forTerm":
        "Para: {term}",
    "search.plan.stage1":
        "Etapa 1 — Aquecimento e primeira faísca",
    "search.plan.stage1Desc":
        "5 min · início fácil, a primeira tela quase sempre se vence",
    "search.plan.stage2":
        "Etapa 2 — Habilidades essenciais",
    "search.plan.stage2Desc":
        "10 min · jogos que incorporam exatamente as habilidades alvo",
    "search.plan.stage3":
        "Etapa 3 — Prática e conexão",
    "search.plan.stage3Desc":
        "5 min · uma missão leve, encerrada com um Cartão de Destaque para compartilhar",
    "search.plan.stageMinutes":
        "{minutes} min",
    "search.plan.start":
        "Começar Etapa 1 agora",
    "search.plan.share":
        "Compartilhar este plano",
    "search.plan.copied":
        "Link copiado!",
    "search.plan.familyTipTitle":
        "Para refletir:",
    "search.plan.familyTip":
        "Qual desafio de hoje exigiu mais paciência?",
    "search.plan.empty":
        "Ainda não há sinal suficiente para montar um plano — descreva seu objetivo com mais detalhe.",
    "search.plan.badge":
        "Criar um Plano de jogo com esta descrição →",
    "search.plan.verseCard":
        "Cartão de Luz · {ref}",
    "search.plan.pick1":
        "Jogo instantâneo, a primeira tela quase sempre se vence",
    "search.plan.pick2":
        "Corresponde às habilidades da sua descrição",
    "search.plan.pick3":
        "Acolhedor e criativo — um fim de sessão suave",
    "search.plan.privacy":
        "As sugestões rodam no seu dispositivo — nenhum dado sai do seu telefone.",
    "search.plan.progressChip":
        "{done}/{total} etapas",
    "search.plan.continueStage":
        "Continuar Etapa {n}",
    "search.plan.completeTitle":
        "🎉 Jornada completa!",
    "search.plan.completeSub":
        "{minutes} minutos de diversão — 3 etapas concluídas.",
    "search.plan.actionTitle":
        "Viva na prática:",
    "search.plan.sendParents":
        "Enviar para um amigo",
    "search.plan.backToPlan":
        "Voltar ao plano",
    "search.plan.sharedLabel":
        "Um amigo compartilhou este plano com você:",
    "search.plan.retrySearch":
        "Tentar descrever de novo",
    "play.planBar.stage":
        "Etapa {n}/3",
    "play.planBar.done":
        "Concluído ✓",
    "play.planBar.back":
        "Voltar ao plano",
    "nav.passport":
        "Passaporte",
    "passport.title":
        "Passaporte de Explorador",
    "passport.subtitle":
        "{plans} jornadas neste dispositivo",
    "passport.badgesTitle":
        "Emblemas",
    "passport.shield":
        "Escudo Semanal — ficar doente não custa nada",
    "passport.xpNote":
        "XP Loyalty — use para votar no próximo jogo virtuoso no Launchpad",
    "passport.empty":
        "Nenhuma jornada neste dispositivo — crie um Plano de jogo!",
    "passport.cta":
        "Criar um Plano de jogo",
    "passport.open":
        "Ver passaporte",
    "passport.badge1Name":
        "Primeira faísca",
    "passport.badge1Desc":
        "Concluir a primeira jornada (3/3 etapas)",
    "passport.badge2Name":
        "Mago dos números",
    "passport.badge2Desc":
        "5 jornadas com o eixo Matemática",
    "passport.badge3Name":
        "Bom amigo",
    "passport.badge3Desc":
        "5 jornadas com o eixo partilha e cooperação",
    "passport.badge4Name":
        "Bom ouvinte",
    "passport.badge4Desc":
        "3 jornadas com o eixo escuta (Lc 11,28)",
    "passport.badge5Name":
        "Criador",
    "passport.badge5Desc":
        "3 jornadas com o eixo criatividade (St 1,27)",
    "passport.badge6Name":
        "Mensageiro",
    "passport.badge6Desc":
        "Compartilhe 10 planos com amigos",
    "nav.playground":
        "Pátio",
    "playground.title":
        "Pátio de Curadoria",
    "playground.subtitle":
        "O Game9K Portal avalia jogos com 5 critérios — tudo no dispositivo, direto do catálogo.",
    "playground.stepOf":
        "Passo {current}/{total}",
    "playground.criteriaTitle":
        "Critérios Portal",
    "playground.c1":
        "Perfil completo — título + descrição",
    "playground.c2":
        "Tem eixo de habilidade ou virtude",
    "playground.c3":
        "Imagem segura (HTTPS)",
    "playground.c4":
        "Pronto para sandbox (HTTPS)",
    "playground.c5":
        "Descrição com detalhe real",
    "playground.score":
        "{passed}/5 critérios cumpridos",
    "playground.verdict":
        "Cumpre o padrão Game9K Portal",
    "playground.verdictFail":
        "Abaixo do padrão — precisa revisão",
    "playground.next":
        "Próximo jogo",
    "playground.play":
        "Jogar agora",
    "playground.note":
        "Os critérios rodam nesta própria página — sem chamadas API ao ver, sem dados saindo do dispositivo.",
    "pagination.prev":
        "Página anterior",
    "pagination.next":
        "Próxima página",
    "pagination.page":
        "Página {n}",
    "search.igdbTitle":
        "Jogos da IGDB",
    "game.unknownName":
        "Nome desconhecido",
    "game.unknownCategory":
        "Categoria desconhecida",
    "game.unknownGenre":
        "Gênero desconhecido",
    "game.unknownPlatforms":
        "Plataformas desconhecidas",
    "game.unknownReleaseDate":
        "Data de lançamento desconhecida",
    "game.releasedOn":
        "Lançado: {date}",
    "game.releasedYear":
        "Lançado em {year}",
    "signIn.steam":
        "Entrar com Steam",
    "auth.errorTitle":
        "Opa, algo deu errado.",
    "auth.errorBackPrefix":
        "Para tentar entrar de novo, ",
    "auth.successTitle":
        "Você entrou!",
    "auth.successBackPrefix":
        "Seus recordes e sua sequência agora ficam salvos em todos os aparelhos. Para ir à página inicial, ",
    "auth.clickHere":
        "clique aqui",
    "modal.selectStatus":
        "Selecione um status",
    "error.profileLoad":
        "Ocorreu um erro ao carregar o perfil. Tente novamente mais tarde.",
    "review.you":
        "Você",
    "review.adminView":
        "Visão de administrador",
    "review.anonymousUser":
        "Usuário anônimo",
    "review.unknownUser":
        "Usuário",
    "review.reportSubmitFailed":
        "Falha ao enviar a denúncia",
    "review.reportSubmitError":
        "Erro ao enviar a denúncia",
    "review.reportSubmitSuccess":
        "Denúncia enviada. Obrigado por ajudar a manter a comunidade segura.",
    "settings.usernameRequired":
        "O nome de usuário é obrigatório",
    "settings.usernameTooShort":
        "O nome de usuário deve ter pelo menos 3 caracteres",
    "settings.usernameTooLong":
        "O nome de usuário deve ter menos de 255 caracteres",
    "settings.usernameCharset":
        "O nome de usuário pode conter apenas letras, números, sublinhados (_) e hífens (-). Espaços não são permitidos.",
    "settings.usernameStart":
        "O nome de usuário deve começar com uma letra ou número",
    "settings.usernameEnd":
        "O nome de usuário deve terminar com uma letra ou número",
    "a11y.gameCover":
        "Capa de {name}",
    "a11y.storeLogo":
        "Logotipo de {name}",
    "err.reviewExists":
        "Já avaliaste este jogo",
    "err.reviewNotFound":
        "Avaliação não encontrada",
    "err.reviewInvalid":
        "O conteúdo da avaliação não é válido",
    "err.reviewTooLong":
        "A avaliação não pode exceder 2000 caracteres",
    "err.reviewDangerous":
        "A avaliação contém código potencialmente perigoso",
    "err.reviewRewritten":
        "A avaliação foi demasiado alterada na limpeza",
    "err.reportDuplicate":
        "Já denunciaste este conteúdo",
    "err.reportTargetMissing":
        "Conteúdo denunciado não encontrado",
    "err.banAdmin":
        "Não é possível suspender contas de administrador",
    "err.banAlready":
        "Esta conta já está suspensa",
    "err.unbanNotBanned":
        "Esta conta não está suspensa",
    "err.userNotFound":
        "Utilizador não encontrado",
    "err.usernameTaken":
        "Esse nome de utilizador já está em uso",
    "err.unauthorized":
        "Inicia sessão para fazer isso",
    "err.forbidden":
        "Não tens permissão para fazer isso",
    "err.generic":
        "Algo correu mal. Tenta novamente mais tarde.",
    "err.validation":
        "Os dados enviados não são válidos",
    "err.jsonBody":
        "Não foi possível ler o pedido",
    "err.reviewsLoadFailed":
        "Não foi possível carregar as avaliações. Tenta novamente mais tarde.",
    "meta.title":
        "Game9K — a sua lista de tarefas de jogos \"que valem a pena\"",
    "meta.description":
        "O Game9K transforma a tua biblioteca de jogos numa lista de tarefas de jogos \"que valem a pena\": marca Não iniciado, Jogando, Concluído ou Em pausa, decide que jogo jogar primeiro e compara preços antes de comprar.",
    "meta.keywordBacklog":
        "lista de tarefas de jogos",
    "meta.keywordVideoGames":
        "videojogos",
    "meta.keywordTracker":
        "gestor de jogos",
    "a11y.ogImage":
        "Logotipo do Game9K",
    "confirm":
        "Confirmar",
    "working":
        "Processando…",
    "a11y.profileMenu":
        "Abrir menu do perfil",
    "play.title":
        "Arcade para jogar na hora",
    "play.subtitle":
        "{count} jogos gratuitos de navegador, sem instalar. Um segundo catálogo: você também pode adicioná-los à sua lista de jogos \"que valem a pena\" e avaliá-los como qualquer jogo do IGDB.",
    "play.nav":
        "Jogar",
    "play.sourceArcade":
        "Fonte: Game9K — jogos incorporados que também podem ser salvos na sua lista e avaliados",
    "play.sourceIgdb":
        "Fonte: IGDB — jogos que você acompanha na sua lista",
    "play.searchPlaceholder":
        "Buscar jogos instantâneos...",
    "play.noResults":
        "Nenhum jogo corresponde à busca.",
    "play.play":
        "Jogar",
    "play.loading":
        "Carregando o jogo…",
    "play.blockedTitle":
        "Este jogo bloqueia a incorporação",
    "play.blockedText":
        "O publicador define X-Frame-Options, então o jogo não roda em um quadro.",
    "play.backToCatalog":
        "Voltar ao catálogo",
    "play.allGames":
        "Todos",
    "play.gameCount":
        "{count} jogos",
    "play.notFound":
        "Esse jogo não foi encontrado.",
    "play.externalNote":
        "O jogo roda na infraestrutura do publicador, não na da Game9K.",
    "play.category.puzzle":
        "Quebra-cabeça",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Match-3",
    "play.category.mahjong":
        "Mahjong",
    "play.category.cards":
        "Cartas e memória",
    "play.category.quiz":
        "Trivia",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Aventura",
    "play.category.platform":
        "Plataforma",
    "play.category.shooter":
        "Tiro",
    "play.category.racing":
        "Corrida",
    "play.category.sports":
        "Esportes",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Moda e maquiagem",
    "play.showLess":
        "Mostrar menos",
    "play.browseAll":
        "Ver todos os {count} jogos",
    "play.scrollPrev":
        "Rolar para a esquerda",
    "play.scrollNext":
        "Rolar para a direita",
    "play.resultsFor":
        "{count} resultados para “{term}”",
    "play.chooseCategory":
        "Escolha uma categoria",
    "play.chooseCategoryAll":
        "Todas as categorias ({count} jogos)",
    "play.categoryLabel":
        "Categoria",
    "play.sourceLabel":
        "Fonte",
    "play.recentTitle":
        "Jogados recentemente neste site:",
    "play.recentCount":
        "{count} jogos jogados",
    "nav.gamification":
        "Nível e emblemas",
    "gamif.title":
        "A sua jornada de jogo",
    "gamif.subtitle":
        "XP por cada rodada, jogo novo, recorde e desafio diário. Você só compete consigo.",
    "gamif.signInTitle":
        "Entre para usar o cantinho da família",
    "gamif.signInText":
        "Seu XP, sequência e emblemas acima estão salvos neste aparelho. Entre para mantê-los em qualquer aparelho e ver o histórico de XP.",
    "gamif.hud.level":
        "Nível",
    "gamif.hud.xp":
        "XP total",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Sequência",
    "gamif.hud.hpNote":
        "5 corações, um regenera a cada 30 minutos. O HP é um orçamento suave — a zero ainda podes ver e editar a tua lista.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP para o próximo nível",
    "gamif.hud.streakDays":
        "{count} dias seguidos",
    "gamif.rules.title":
        "Como ganhar XP",
    "gamif.rules.note":
        "Cada ponto é atribuído no servidor com chave de idempotência — clicar duas vezes nunca paga duas vezes.",
    "gamif.ledger.title":
        "Atividade recente",
    "gamif.ledger.empty":
        "Sem atividade. Marca um jogo como “Jogando” para começar a ganhar XP.",
    "gamif.family.title":
        "Canto da família",
    "gamif.family.subtitle":
        "Ativa para que um familiar acompanhe o teu progresso — só se escolheres, e o controlo é teu.",
    "gamif.family.hint13":
        "Para maiores de 13 anos. Sem classificação pública nem registo detalhado de sessões.",
    "gamif.family.optIn":
        "Ativar o canto da família",
    "gamif.family.optedIn":
        "Ativo",
    "gamif.family.optOut":
        "Desativar e apagar dados de família",
    "gamif.family.nickname":
        "Alcunha",
    "gamif.family.nicknamePlaceholder":
        "Nome mostrado à família (não precisa ser o real)",
    "gamif.family.inviteTitle":
        "Criar um código de convite",
    "gamif.family.invitePlayer":
        "Sou o jogador",
    "gamif.family.inviteParent":
        "Sou o familiar",
    "gamif.family.generate":
        "Gerar código",
    "gamif.family.codeNote":
        "Código de uso único, expira em 24 horas. Partilha-o pessoalmente ou por mensagem privada — nunca num URL.",
    "gamif.family.codeActiveUntil":
        "Válido até {time} — um novo código só pode ser criado depois que este expirar ou for usado.",
    "gamif.family.acceptTitle":
        "Introduzir um código de convite",
    "gamif.family.accept":
        "Aceitar",
    "gamif.family.linksTitle":
        "Ligações de família",
    "gamif.family.linksEmpty":
        "Ainda sem ligações.",
    "gamif.family.asPlayer":
        "Ligado a um familiar",
    "gamif.family.asParent":
        "Jogadores que acompanhas",
    "gamif.family.pause":
        "Pausar partilha",
    "gamif.family.resume":
        "Retomar partilha",
    "gamif.family.unlink":
        "Desvincular",
    "gamif.family.paused":
        "Partilha pausada",
    "gamif.family.suggestionsTitle":
        "Sugestões para ti",
    "gamif.family.suggestionsEmpty":
        "Ainda sem sugestões.",
    "gamif.family.dismiss":
        "Ignorar",
    "gamif.family.dismissedTitle":
        "Jogos que ignoraste",
    "gamif.family.restore":
        "Restaurar",
    "gamif.family.overviewTitle":
        "Visão geral do jogador",
    "gamif.family.overviewButton":
        "Ver visão geral",
    "gamif.family.overviewEmpty":
        "Ainda sem dados.",
    "gamif.family.participation":
        "Pontos de participação",
    "gamif.family.participationNote":
        "Um ponto por jogo por dia UTC, máx. 10/dia. Conta participação, não conclusão.",
    "gamif.family.suggestTitle":
        "Sugerir um jogo",
    "gamif.family.toneGentle":
        "Suave",
    "gamif.family.toneDirect":
        "Direto",
    "gamif.family.suggestButton":
        "Enviar sugestão",
    "gamif.family.suggested":
        "Sugestão enviada",
    "gamif.loading":
        "A carregar…",
    "gamif.error":
        "Não foi possível carregar os dados. Tenta novamente.",
    "gamif.event.GAME_STARTED":
        "Começaste a jogar",
    "gamif.event.GAME_COMPLETED":
        "Jogo concluído",
    "gamif.event.REVIEW_CREATED":
        "Avaliação escrita",
    "gamif.event.THINKING_GAME_PLAYED":
        "Jogaste um jogo de raciocínio",
    "gamif.event.SESSION_ABANDONED":
        "Sessão abandonada",
    "gamif.hud.hpDecayNote":
        "Um dia inteiro sem atividade: −1 coração. Sair de um jogo de raciocínio após 2+ min sem mudar o estado: −1 coração. Nunca abaixo de 0.",
    "settings.gamificationTitle":
        "XP/HP e canto da família",
    "settings.gamificationHelp":
        "Vê o teu nível, corações e liga ou desliga o canto da família.",
    "settings.gamificationOpen":
        "Abrir",
    "gamif.family.qrLabel":
        "Código QR de convite de família",
    "gamif.family.qrHint":
        "Escaneie com a câmera: quem ainda não é membro se registra com este convite; quem já é membro abre o código pronto para aplicar o vínculo familiar com um toque.",
    "gamif.family.scanButton":
        "Ler com a câmara",
    "gamif.family.scanTitle":
        "Ler o QR de convite",
    "gamif.family.scanClose":
        "Fechar",
    "gamif.family.scanHint":
        "Coloque o QR dentro da moldura.",
    "gamif.family.scanStarting":
        "A abrir a câmara…",
    "gamif.family.scanNotInvite":
        "Este QR não é um convite de família.",
    "gamif.family.scanPermissionDenied":
        "Permissão de câmara recusada. Ative o acesso nas definições do navegador e tente novamente.",
    "gamif.family.scanNoCamera":
        "Não foi encontrada nenhuma câmara neste dispositivo.",
    "gamif.family.scanUnsupported":
        "Este navegador não suporta leitura por câmara.",
    "gamif.family.scanInsecure":
        "A câmara só funciona numa ligação segura (HTTPS).",
    "gamif.family.scanError":
        "Não foi possível abrir a câmara. Tenta novamente.",
    "gamif.family.refreshLinks":
        "Atualizar",
    "gamif.family.thinkingPlayed":
        "Jogos de raciocínio jogados",
    "gamif.family.listSummary":
        "Resumo da lista",
    "gamif.family.suggestionSummary":
        "Sugestões de jogos",
    "gamif.family.suggestionPendingCount":
        "Pendentes",
    "gamif.family.suggestionPlayedCount":
        "Jogados",
    "gamif.family.suggestionDismissedCount":
        "Ignorados",
    "gamif.family.parentInviteHint":
        "Não precisas de ativar para convidar: um familiar não partilha nada; o jogador ativa antes de aceitar.",
    "home.aboutLink":
        "Saiba mais sobre o Game9K →",
    "play.slowTitle":
        "Carregando devagar. Tentar um jogo mais leve?",
    "play.roundDoneAsk":
        "Rodada terminou?",
    "result.title":
        "Fim da rodada",
    "result.score":
        "Esta rodada",
    "result.best":
        "Recorde pessoal",
    "result.newBest":
        "Novo recorde pessoal!",
    "result.overBest":
        "+{delta} acima do recorde anterior",
    "result.firstBest":
        "Seu primeiro recorde neste jogo",
    "result.noScore":
        "Este jogo ainda não informa pontuação. A rodada conta mesmo assim.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Sequência de {days} dias",
    "result.playAgain":
        "Jogar de novo",
    "result.challenge":
        "Desafiar um amigo",
    "result.share":
        "Compartilhar",
    "result.close":
        "Fechar",
    "result.offline":
        "Offline · sincroniza quando voltar a conexão",
    "result.linkCopied":
        "Link copiado",
    "result.challengeText":
        "Fiz {score} pontos em {game} no Game9K. Consegue me superar?",
    "result.shareText":
        "Jogue {game} na hora no Game9K, sem instalar nada.",
    "save.text":
        "Seu progresso está salvo neste aparelho. Entre para manter recordes e sequência em qualquer aparelho.",
    "save.signIn":
        "Entrar",
    "save.later":
        "Depois",
    "save.done":
        "{count} rodadas salvas na sua conta",
    "save.doneNoRounds":
        "O progresso deste aparelho agora está na sua conta",
    "gamif.event.ROUND_FINISHED":
        "Terminou uma rodada",
    "gamif.event.NEW_GAME_TRIED":
        "Experimentou um jogo novo",
    "gamif.event.PERSONAL_BEST":
        "Bateu um recorde pessoal",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Desafio diário concluído",
    "gamif.event.STREAK_MILESTONE":
        "Marco de sequência (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Recompensa duplicada removida ao mesclar",
    "gamif.rules.cap":
        "máx. {cap}/dia",
    "gamif.longestStreak":
        "Maior: {count} dias",
    "gamif.restDayNote":
        "Um dia de descanso por semana é automático e não quebra a sequência.",
    "gamif.guestNote":
        "Você está jogando como convidado: o progresso fica salvo neste aparelho.",
    "badges.title":
        "Emblemas",
    "badges.next":
        "Próximo: {target}",
    "badges.maxed":
        "Nível máximo alcançado",
    "badges.plans":
        "Emblemas dos planos de treino",
    "badge.explorer.name":
        "Explorador",
    "badge.explorer.desc":
        "Jogue {target} jogos diferentes",
    "badge.persistent.name":
        "Persistente",
    "badge.persistent.desc":
        "Mantenha uma sequência de {target} dias",
    "badge.recorder.name":
        "Quebra-recordes",
    "badge.recorder.desc":
        "Bata {target} recordes pessoais",
    "badge.guide.name":
        "Guia",
    "badge.guide.desc":
        "{target} amigos convidados voltam em outro dia",
    "daily.title":
        "Desafio de hoje",
    "daily.subtitle":
        "Um jogo e uma meta pequena por dia. Complete: +20 XP e mantenha a sequência.",
    "daily.goal.ROUNDS":
        "Jogue {target} rodadas de {game}",
    "daily.goal.PLAY_MINUTES":
        "Jogue {game} por {target} minutos",
    "daily.goal.SCORE":
        "Faça {target} pontos em {game}",
    "daily.reward":
        "+20 XP ao concluir",
    "daily.play":
        "Jogar agora",
    "daily.done":
        "Concluído hoje",
    "daily.progressRounds":
        "{n}/{target} rodadas",
    "daily.progressMinutes":
        "{n}/{target} min",
    "daily.progressScore":
        "Melhor de hoje: {n}",
    "daily.none":
        "Ainda não há desafio hoje. Volte logo.",
    "daily.week":
        "Últimos 7 dias",
    "daily.syncNote":
        "O progresso atualiza alguns segundos após cada rodada.",
    "daily.reminder":
        "Você não jogou hoje. Uma rodada mantém sua sequência de {days} dias.",
    "daily.reminderStart":
        "O desafio de hoje está esperando.",
    "daily.dismiss":
        "Ocultar",
    "daily.open":
        "Ver o desafio",
    "nav.daily":
        "Desafio",
    "skill.MEMORY":
        "Memória",
    "skill.LOGIC":
        "Lógica",
    "skill.REFLEX":
        "Reflexos",
    "skill.LANGUAGE":
        "Linguagem",
    "skill.MATH":
        "Matemática",
    "skill.CREATIVITY":
        "Criatividade",
    "home.shelf.continue":
        "Continuar jogando",
    "home.shelf.quick":
        "Pausas de 5 minutos",
    "home.shelf.quickSub":
        "Entre e jogue; cada rodada leva poucos minutos.",
    "home.shelf.brain":
        "Treine memória e lógica",
    "home.shelf.brainSub":
        "Quebra-cabeças, pares, mahjong e números.",
    "home.shelf.friends":
        "Jogue com amigos",
    "home.shelf.friendsSub":
        "Com pontuação para desafiar amigos.",
    "home.shelf.fresh":
        "Novidades",
    "home.shelf.freshSub":
        "Em teste por 30 dias: seu jogo ajuda a decidir.",
    "home.categories":
        "Por categoria",
    "home.allGames":
        "Ver todos os jogos",
    "home.awaited":
        "Jogos aguardados",
    "share.title":
        "Compartilhar",
    "share.titleChallenge":
        "Desafie amigos",
    "share.close":
        "Fechar",
    "share.copiedZalo":
        "Link copiado. Cole em uma conversa do Zalo.",
    "share.copiedMessenger":
        "Link copiado. Cole no Messenger.",
    "share.copiedTiktok":
        "Link copiado. Cole em uma mensagem do TikTok.",
    "share.failed":
        "Não foi possível criar o link. Tente de novo.",
    "share.resultText":
        "Acabei de fazer {score} pontos em {game} no Game9K.",
    "landing.opening":
        "Abrindo {game}…",
    "landing.openingHome":
        "Abrindo Game9K…",
    "landing.open":
        "Abrir agora",
    "landing.unknown":
        "Este link não existe mais, mas os jogos continuam aqui.",
    "landing.home":
        "Ir para o início",
    "challenge.title":
        "Desafio",
    "challenge.friend":
        "Seu amigo",
    "challenge.headline":
        "{name} fez {score} em {game}. Você consegue superar?",
    "challenge.lowerBetter":
        "Neste jogo, menos é melhor.",
    "challenge.accept":
        "Aceitar o desafio",
    "challenge.expired":
        "Este desafio expirou.",
    "challenge.playGame":
        "Jogar este jogo",
    "challenge.daysLeft":
        "Faltam {days} dias",
    "challenge.yourBest":
        "Seu melhor: {score}",
    "challenge.beaten":
        "Você superou {name}!",
    "challenge.behind":
        "Faltam {n} pontos.",
    "challenge.rematch":
        "Desafiar de volta",
    "challenge.own":
        "Este é o seu desafio. Envie o link aos amigos.",
    "challenge.target":
        "Pontuação a superar: {score}",
    "challenge.accepted":
        "Desafio aceito. Toda rodada nos próximos 7 dias conta.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Copiar link",
    "sheet.more":
        "Mais…",
    "sheet.copied":
        "Link copiado.",
    "challenge.beatenAnon":
        "Você superou a pontuação do desafio!",
    "mych.title":
        "Meus desafios",
    "mych.sent":
        "Enviados",
    "mych.taken":
        "Aceitos",
    "mych.empty":
        "Nenhum desafio ainda. Jogue algo com pontuação e toque em “Desafiar”.",
    "mych.stats":
        "{n} aceitaram · {b} superaram",
    "mych.guestNote":
        "Estes são os desafios deste aparelho. Entre para mantê-los em todos.",
    "mych.open":
        "Abrir",
    "mych.expired":
        "Expirado",
    "mych.notPlayed":
        "Ainda não jogado",
    "signIn.zalo":
        "Entrar com Zalo",
    "signIn.tagline":
        "Mantenha seus recordes e sua sequência em todos os aparelhos",
    "signIn.otherWays":
        "Outras opções",
    "signIn.guestNote":
        "O que você jogou neste aparelho vai para a sua conta.",
    "time.warnGame":
        "Restam {minutes} min para este jogo hoje",
    "time.warnDay":
        "Restam {minutes} min por hoje",
    "time.ok":
        "Entendi",
    "time.hitTitle":
        "Chega de jogar por hoje",
    "time.hitGame":
        "Você jogou este jogo por 60 minutos hoje. Até amanhã!",
    "time.hitDay":
        "Você jogou 180 minutos no Game9K hoje. Até amanhã!",
    "time.ageTitle":
        "Este jogo é para maiores de 18",
    "time.ageBlocked":
        "Experimente outro jogo na página inicial.",
    "time.seeToday":
        "Ver tempo de jogo",
    "time.breakTitle":
        "Que tal uma pausa?",
    "time.breakText":
        "Você jogou 60 minutos seguidos. Levante, beba água, descanse os olhos e volte.",
    "time.breakContinue":
        "Continuar jogando",
    "time.title":
        "Tempo de jogo",
    "time.allDevices":
        "Contado em todos os aparelhos em que você entrou.",
    "time.thisDevice":
        "Contado neste aparelho. Entre para juntar todos.",
    "time.today":
        "Hoje",
    "time.week":
        "Últimos 7 dias",
    "time.minutes":
        "{n} min",
    "time.none":
        "Você ainda não jogou hoje.",
    "time.minorRule":
        "Contas de menores de 18: até 60 min por jogo e 180 min por dia (Decreto 147).",
    "age.title":
        "Em que ano você nasceu?",
    "age.why":
        "O Game9K precisa do seu ano de nascimento para aplicar as regras de tempo de jogo para menores de 18. Não pedimos dia nem mês e não mostramos a ninguém.",
    "age.yearLabel":
        "Ano de nascimento",
    "age.pick":
        "Escolha o ano",
    "age.minorNote":
        "Sua conta terá limite de 60 min por jogo e 180 min por dia, e seu perfil ficará privado.",
    "age.confirm":
        "Confirmar",
    "age.changeRule":
        "Você pode mudar o ano de nascimento uma vez a cada 30 dias em Tempo de jogo.",
    "age.adminRule":
        "Mudar para maior de 18 precisa da aprovação de um administrador.",
    "age.failed":
        "Não foi possível salvar. Tente de novo.",
    "age.save":
        "Salvar",
    "age.saved":
        "Salvo.",
    "age.pendingAdmin":
        "Pedido enviado. Um administrador vai analisar em breve.",
    "age.pendingYear":
        "Aguardando aprovação: {year}.",
    "age.tooSoon":
        "Você mudou recentemente. Pode mudar de novo a partir de {date}.",
    "friends.title":
        "Grupos de amigos",
    "friends.subtitle":
        "Dispute XP toda semana com amigos e família. Sem chat, e ninguém vê seu tempo de jogo.",
    "friends.signInText":
        "Entre para criar ou entrar em um grupo.",
    "friends.members":
        "{n} membros",
    "friends.paused":
        "compartilhamento pausado",
    "friends.empty":
        "Você ainda não está em nenhum grupo. Crie um ou digite o código de um amigo.",
    "friends.nickname":
        "Apelido no grupo",
    "friends.nicknameHint":
        "ex.: Mia",
    "friends.privacy":
        "O grupo só vê seu apelido, sequência, XP da semana e o recorde fixado.",
    "friends.joinTitle":
        "Entrar com código",
    "friends.code":
        "Código de convite",
    "friends.join":
        "Entrar",
    "friends.previewLine":
        "Grupo “{name}” · {n} membros",
    "friends.createTitle":
        "Criar grupo",
    "friends.groupName":
        "Nome do grupo",
    "friends.groupNameHint":
        "ex.: Turma 10A",
    "friends.create":
        "Criar",
    "friends.err.tooMany":
        "Você pode estar em até 5 grupos. Saia de um primeiro.",
    "friends.err.full":
        "Este grupo já tem 50 membros e está cheio.",
    "friends.err.invite":
        "Código errado, expirado ou revogado.",
    "friends.err.name":
        "Digite um nome e um apelido.",
    "friends.err.notMember":
        "Você não está neste grupo.",
    "friends.err.slow":
        "Calma, tente de novo em instantes.",
    "friends.err.generic":
        "Algo deu errado. Tente de novo.",
    "friends.back":
        "Grupos",
    "friends.weekNote":
        "Ranking semanal começa na segunda",
    "friends.board":
        "XP da semana",
    "friends.owner":
        "dono",
    "friends.you":
        "você",
    "friends.pausedOther":
        "Compartilhamento pausado",
    "friends.streak":
        "🔥 {n} dias",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Convidar",
    "friends.inviteRule":
        "O código vale 24 horas e até 49 usos. Pode revogar quando quiser.",
    "friends.qrLabel":
        "Escaneie para entrar",
    "friends.expires":
        "Expira {time}",
    "friends.copyLink":
        "Copiar link",
    "friends.newCode":
        "Novo código",
    "friends.inviteLine":
        "Código ativo: {used}/{max} usos · expira {time}",
    "friends.revoke":
        "Revogar",
    "friends.mySettings":
        "Suas configurações",
    "friends.pauseLabel":
        "Pausar compartilhamento de XP, sequência e recordes com este grupo",
    "friends.leave":
        "Sair do grupo",
    "friends.leaveAsk":
        "Sair deste grupo?",
    "friends.leaveOwner":
        "Sair? O grupo passa para o membro mais antigo.",
    "friends.leaveLast":
        "Você é o último. Sair apaga o grupo. Continuar?",
    "nav.friends":
        "Amigos",
    "play.hiddenTitle":
        "Jogo oculto temporariamente",
    "play.hiddenText":
        "Este jogo está em revisão e não pode ser jogado no Game9K por enquanto. Experimente outro.",
    "play.hiddenSuggest":
        "Você pode gostar",
    "games.sortBy":
        "Ordenar",
    "games.sortQ":
        "Qualidade",
    "games.sortNew":
        "Mais novos",
    "games.sortPopular":
        "Mais jogados da semana",
    "skills.title":
        "Perfil de habilidades",
    "skills.intro":
        "Toda semana suas melhores marcas são comparadas com todos que jogaram os mesmos jogos nos últimos 28 dias, numa escala de 0 a 100. Não há pontuação geral.",
    "skills.thisDevice":
        "Perfil deste dispositivo. Entre para mantê-lo em todos.",
    "skills.playMore":
        "Jogue mais para ver",
    "skills.latest":
        "Última semana",
    "skills.week":
        "Semana de {date}",
    "skills.noScore":
        "Sem pontuação",
    "skills.table":
        "Ver como tabela",
    "skills.weekCol":
        "Semana",
    "skills.practiceTitle":
        "Praticar {skill}",
    "skills.practiceIntro":
        "Esta é sua habilidade mais baixa agora. Tente um plano de 3 etapas ou um jogo que você não jogou:",
    "skills.planCta":
        "Plano de {skill}",
    "skills.empty":
        "Ainda sem pontuações. Elas são calculadas toda noite quando você joga pelo menos 3 rodadas de jogos com habilidade na semana.",
    "skills.offline":
        "Não foi possível carregar o perfil. Tente mais tarde.",
    "skills.chartLabel":
        "{skill}: pontuações de 12 semanas",
    "nav.skills":
        "Habilidades",
    "recap.title":
        "Retrospectiva",
    "recap.weekTitle":
        "Semana {from} – {to}",
    "recap.weekEmpty":
        "Você não jogou na semana passada. Até esta semana!",
    "recap.rounds":
        "rodadas",
    "recap.minutes":
        "minutos jogados",
    "recap.days":
        "dias jogados",
    "recap.records":
        "novos recordes",
    "recap.newGames":
        "jogos novos testados",
    "recap.streak":
        "dias de sequência atual",
    "recap.topGame":
        "Mais jogado",
    "recap.improved":
        "Maior evolução: {skill} (+{n})",
    "recap.yearTitle":
        "Seu {year}",
    "recap.yearOpen":
        "Aberto até 15 de fevereiro, a tempo do Tết.",
    "recap.gamesPlayed":
        "jogos jogados",
    "recap.longest":
        "maior sequência (dias)",
    "recap.topGames":
        "Jogos mais jogados",
    "recap.topSkill":
        "Habilidade de destaque: {skill}",
    "recap.cardAlt":
        "Cartão da retrospectiva {year}",
    "recap.download":
        "Baixar imagem",
    "recap.share":
        "Compartilhar",
    "recap.shareText":
        "Meu {year} no Game9K: {rounds} rodadas, {games} jogos. E você?",
    "recap.publicNote":
        "A imagem compartilhada não mostra tempo de jogo nem pontuações.",
    "recap.signInToShare":
        "Entre para compartilhar seu ano.",
    "quality.trial":
        "Em teste",
    "quality.badgeLabel":
        "Nota de qualidade {q}. Por que este jogo está na prateleira",
    "quality.trialLabel":
        "Jogo em teste. Por que está na prateleira",
    "quality.sheetTitle":
        "Por que este jogo está na prateleira",
    "quality.sheetIntro":
        "Q (0–100) é calculado toda noite a partir de como as pessoas jogaram este jogo em 28 dias, comparado ao catálogo todo.",
    "quality.trialBody":
        "Este jogo tem menos de 200 sessões em 28 dias, não o bastante para um Q. Em teste, ele passa pelos mesmos filtros legais, de segurança e técnicos que os demais.",
    "quality.E":
        "Engajamento",
    "quality.D":
        "Desenvolvimento pessoal",
    "quality.S":
        "Social e compartilhamento",
    "quality.T":
        "Técnica",
    "quality.P":
        "Acabamento e diversão",
    "quality.M":
        "Saúde econômica",
    "quality.E.hint":
        "Tempo e rodadas por jogador, retorno no dia seguinte",
    "quality.S.hint":
        "Compartilhamentos por 1.000 sessões, cartões de resultado",
    "quality.P.hint":
        "Nota do painel de curadoria",
    "quality.neutral":
        "Ainda não medido: valor neutro por ora",
    "quality.weight":
        "peso {w}%",
    "quality.close":
        "Fechar",
    "reminder.label":
        "Lembrete do desafio diário",
    "reminder.help":
        "A partir das 19h, se você não jogou hoje, um aviso discreto aparece no app. Sem e-mail nem push. Salvo neste dispositivo.",
    "reminder.off":
        "Desativar",
    "pin.add":
        "Fixar recorde",
    "pin.remove":
        "Desafixar",
    "pin.done":
        "Fixado no seu perfil.",
    "pin.limit":
        "Você já fixou 3 jogos. Desafixe um antes.",
    "pin.noRecord":
        "Ainda não há recorde sincronizado. Tente em instantes.",
    "pin.error":
        "Não foi possível fixar. Tente mais tarde.",
    "profile.highlights":
        "Destaques",
    "profile.level":
        "Nível",
    "profile.longestStreak":
        "maior sequência (dias)",
    "profile.gamesPlayed":
        "jogos jogados",
    "profile.pinned":
        "Recordes fixados",
    "profile.points":
        "{n} pontos",
    "play.removedTitle":
        "Jogo removido",
    "play.removedText":
        "O Game9K não tem jogos de cartas nem jogos de apostas. Experimente outro.",
    "play.showMore":
        "Ver mais",
    "event.xmas.title":
        "Natal 2026",
    "event.xmas.subtitle":
        "14 dias, um jogo de inverno por dia, de 18 a 31 de dezembro. Jogue com seu grupo de amigos e ganhe o emblema Natal 2026.",
    "event.phase.upcoming":
        "Começa em {n} dias",
    "event.phase.live":
        "Acontecendo agora",
    "event.phase.ended":
        "Encerrado",
    "event.today":
        "Desafio de hoje",
    "event.todayDone":
        "Feito! +100 pontos do evento. Até amanhã.",
    "event.calendar":
        "Calendário de 14 dias",
    "event.locked":
        "Ainda fechado",
    "event.points":
        "{n} pts",
    "event.myScore":
        "Seus pontos",
    "event.daysDone":
        "{n}/{total} dias concluídos",
    "event.badgeProgress":
        "Conclua o desafio em {target} dias para ganhar o emblema Natal 2026",
    "event.badgeEarned":
        "Você ganhou o emblema Natal 2026",
    "event.rules.title":
        "Como funcionam os pontos",
    "event.rules.challenge":
        "Conclua o desafio do dia: +100 pontos",
    "event.rules.rounds":
        "Cada rodada do dia: +10 pontos, até +50 por dia",
    "event.rules.fair":
        "Sem prêmios, sem taxas, sem apostas. Os pontos servem só para comparar com seu grupo de amigos.",
    "event.boards":
        "Placar dos grupos",
    "event.boards.signIn":
        "Entre para ver o placar com seus grupos de amigos",
    "event.boards.empty":
        "Você ainda não está em um grupo de amigos. Crie um e convide seus amigos.",
    "event.boards.create":
        "Criar grupo",
    "event.boards.paused":
        "Compartilhamento pausado",
    "event.boards.you":
        "você",
    "event.banner.upcoming":
        "Natal 2026 começa em {n} dias: 14 dias, 14 jogos de inverno",
    "event.banner.live":
        "Natal 2026 acontecendo: dia {day}/{total}",
    "event.banner.cta":
        "Ver evento",
    "event.ended.note":
        "O evento terminou. Obrigado por jogar no Game9K!",
    "event.error":
        "Não foi possível carregar o evento. Tente em alguns minutos.",
    "badge.christmas2026.name":
        "Natal 2026",
    "badge.christmas2026.desc":
        "Conclua o desafio em {target} dias no Natal 2026",
    "adm.tabGrowth":
        "Crescimento",
    "growth.weekly":
        "Fator K semanal",
    "growth.kTarget":
        "Meta de K fase 1: {low}–{high}",
    "growth.week":
        "Semana",
    "growth.active":
        "Jogadores ativos",
    "growth.shareClicks":
        "Compartilhamentos",
    "growth.invitesPerActive":
        "Convites por jogador",
    "growth.firstPlays":
        "Novos jogadores por link",
    "growth.conversion":
        "Conversão",
    "growth.kStrict":
        "K estrito",
    "growth.channels":
        "Funil de compartilhamento por canal (8 semanas)",
    "growth.channel":
        "Canal",
    "growth.links":
        "Links criados",
    "growth.opens":
        "Aberturas",
    "growth.qualified":
        "Voltaram outro dia",
    "growth.retention":
        "Retenção D1 / D7 / D30",
    "growth.retentionNote":
        "Novos jogadores dos últimos 90 dias; entre parênteses, quantos já podem ser contados.",
    "growth.bySource":
        "Por origem",
    "growth.byGame":
        "Pelo primeiro jogo",
    "growth.source.link":
        "Por link compartilhado",
    "growth.source.direct":
        "Direto",
    "growth.players":
        "Jogadores",
    "growth.empty":
        "Ainda sem dados.",
    "growth.error":
        "Não foi possível carregar os números de crescimento.",
    "reviewPrompt.text":
        "Você jogou {game} 3 vezes. Quantas estrelas você dá?",
    "reviewPrompt.guest":
        "Entre para avaliar este jogo e ajudar outros a escolher.",
    "reviewPrompt.write":
        "Escrever avaliação",
    "nav.pcConsole":
        "Jogos de PC/console",
    "pc.title":
        "Jogos de PC e console",
    "pc.lead":
        "Acompanhe os jogos de PC e console que você joga ou quer jogar e compare preços antes de comprar.",
    "pc.searchPlaceholder":
        "Buscar jogos de PC/console…",
    "pc.popular":
        "Populares agora",
    "gamepage.foldInfo":
        "Detalhes",
    "gamepage.foldAbout":
        "Sobre",
    "gamepage.foldRelated":
        "Jogos relacionados",
    "roadmap.item.4.0.0.title":
        "Fase 1 · Jogue já, evolua, chame os amigos",
    "roadmap.item.4.0.0.description":
        "Game9K para todos: abra e jogue, veja seu progresso e chame amigos com um link.",
    "roadmap.item.4.0.0.features.1":
        "Mais de 1.500 jogos instantâneos, selecionados pela nota de qualidade Q",
    "roadmap.item.4.0.0.features.2":
        "Cartões de resultado, recordes e desafios entre amigos por link",
    "roadmap.item.4.0.0.features.3":
        "Desafio diário e sequência com dias de folga",
    "roadmap.item.4.0.0.features.4":
        "Níveis, XP, insígnias e perfil de seis habilidades",
    "roadmap.item.4.0.0.features.5":
        "Grupos de amigos: sequências e placares compartilhados",
    "roadmap.item.4.0.0.features.6":
        "Resumos semanais e anuais com cartão para compartilhar",
    "roadmap.item.4.0.0.features.7":
        "Login com Zalo; o progresso de convidado é mantido",
    "roadmap.item.4.0.0.features.8":
        "Evento de Natal 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Compartilhamento pelo Zalo primeiro; fator K medido toda semana",
    "roadmap.item.4.0.0.improvements.2":
        "Limite de tempo de jogo para menores de 18 em todos os aparelhos",
    "roadmap.item.4.0.0.improvements.3":
        "Mais organizado no celular: painéis inferiores, acordeões, carregamento gradual",
    "roadmap.item.4.0.0.fixes.1":
        "Removidos todos os jogos de cartas e de apostas",
    "roadmap.item.5.0.0.title":
        "Fase 2 · Aberto para estúdios de jogos",
    "roadmap.item.5.0.0.description":
        "Estúdios vietnamitas enviam jogos, veem seus números e recebem receita; plano Plus para quem quiser apoiar.",
    "roadmap.item.5.0.0.features.1":
        "Portal de estúdios: envie jogos; o estúdio fica com 65% da receita do tráfego do Game9K",
    "roadmap.item.5.0.0.features.2":
        "Painel para estúdios e teste suave antes de ir para a vitrine",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: financiamento de estúdios por marcos",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: sem anúncios e histórico completo",
    "roadmap.item.5.0.0.features.5":
        "Lembretes push do desafio diário (opcional)",
    "roadmap.item.5.0.0.improvements.1":
        "Salas para jogar junto por link, após análise jurídica",
    "roadmap.item.6.0.0.title":
        "Fase 3 · Game9K para empresas",
    "roadmap.item.6.0.0.description":
        "Levar o catálogo selecionado aos apps de parceiros (carteiras, bancos, operadoras).",
    "roadmap.item.6.0.0.features.1":
        "Versão white-label para os primeiros 1–2 parceiros-piloto",
    "roadmap.item.6.0.0.features.2":
        "Página pública do Game9K para empresas",
    "about.reasonsTitle":
        "10 motivos para jogar no Game9K",
    "about.reason1Title":
        "Vietnamita de origem",
    "about.reason1Text":
        "Interface, busca e ajuda em vietnamita, além de outros 11 idiomas.",
    "about.reason2Title":
        "Jogos rápidos primeiro",
    "about.reason2Text":
        "O tempo de carregamento é medido e entra na nota de qualidade; jogos lentos descem na vitrine.",
    "about.reason3Title":
        "Feito primeiro para o celular",
    "about.reason3Text":
        "Nada para instalar; páginas carregam aos poucos, botões grandes e formulários em painel inferior.",
    "about.reason4Title":
        "Vitrine selecionada com notas abertas",
    "about.reason4Text":
        "Cada jogo tem uma nota Q; toque para ver por que ele está na vitrine.",
    "about.reason5Title":
        "Veja sua evolução",
    "about.reason5Text":
        "Níveis, recordes, seis habilidades, sequências e resumo anual, de todos os seus jogos.",
    "about.reason6Title":
        "Chame amigos pelo Zalo",
    "about.reason6Text":
        "Envie um cartão de resultado ou link de desafio; grupos de amigos compartilham sequências e placares.",
    "about.reason7Title":
        "Um desafio por dia",
    "about.reason7Text":
        "Desafio diário, sequência com folgas e eventos sazonais como o Natal.",
    "about.reason8Title":
        "Dentro da lei vietnamita",
    "about.reason8Text":
        "Limite de tempo para menores de 18; sem jogos de cartas, sem apostas.",
    "about.reason9Title":
        "Jogue agora, conta depois",
    "about.reason9Text":
        "O progresso fica no seu aparelho; entre com o Zalo quando quiser em todos.",
    "about.reason10Title":
        "Transparente, sem dinheiro por cliques",
    "about.reason10Text":
        "A fórmula de seleção é pública; sem prêmio em dinheiro por indicação, sem números inflados.",
    "adm.tabCuration":
        "Revisão de jogos",
    "cur.shelf.FEATURED":
        "Destaque",
    "cur.shelf.SHELF":
        "Na vitrine",
    "cur.shelf.TRIAL":
        "Em teste",
    "cur.shelf.HIDDEN":
        "Oculto",
    "cur.shelf.REMOVED":
        "Removido",
    "cur.all":
        "Todos",
    "cur.search":
        "Buscar pelo nome…",
    "cur.snapshot":
        "Q calculado em {date}",
    "cur.loadError":
        "Não foi possível carregar a lista.",
    "cur.empty":
        "Nenhum jogo corresponde.",
    "cur.page":
        "Página {page}/{pages}",
    "cur.prev":
        "Anterior",
    "cur.next":
        "Próxima",
    "cur.sessions":
        "{n} carregamentos / 28 dias",
    "cur.colShelf":
        "Vitrine",
    "cur.colAge":
        "Idade",
    "cur.ageAll":
        "Todas as idades",
    "cur.colSkill1":
        "Habilidade principal",
    "cur.colSkill2":
        "Habilidade secundária",
    "cur.noSkill":
        "Nenhuma",
    "cur.colPanel":
        "Nota do painel P (0–100)",
    "cur.reason":
        "Motivo (para a equipe de administração)",
    "cur.save":
        "Salvar",
    "cur.saved":
        "Salvo",
    "cur.error":
        "Não foi possível salvar",
    "cur.reasonRequired":
        "É preciso um motivo para ocultar ou remover um jogo",
};

const ru: Catalogue = {
    "nav.home":
        "Главная",
    "nav.search":
        "Поиск",
    "nav.openSearch":
        "Открыть поиск",
    "nav.closeSearch":
        "Закрыть поиск",
    "nav.menu":
        "Меню",
    "nav.searchPlaceholder":
        "Поиск игр...",
    "nav.signIn":
        "Войти",
    "nav.language":
        "Язык",
    "nav.languageChange":
        "Сменить язык",
    "theme.enableLight":
        "Включить светлую тему",
    "theme.enableDark":
        "Включить тёмную тему",
    "footer.navigation":
        "Навигация",
    "footer.legal":
        "Правовая информация",
    "footer.about":
        "О проекте",
    "footer.terms":
        "Условия обслуживания",
    "footer.privacy":
        "Политика конфиденциальности",
    "footer.aboutGame9K":
        "О Game9K",
    "footer.roadmap":
        "План развития",
    "footer.rights":
        "Все права защищены.",
    "footer.poweredBy":
        "Данные об играх предоставлены",
    "home.title":
        "Game9K",
    "home.trending":
        "В тренде сейчас",
    "home.bestOf2024":
        "Лучшее за 2026",
    "home.recentlyReleased":
        "Недавно вышли",
    "home.comingSoon":
        "Скоро",
    "home.unavailableTitle":
        "Каталог игр временно недоступен",
    "home.unavailableText":
        "Не удалось связаться с поставщиком данных об играх. Остальная часть сайта работает нормально — попробуйте через несколько минут.",
    "games.none":
        "Игры не найдены",
    "intro.subtitle":
        "**Список дел из игр, «в которые стоит сыграть»**: те, что у вас уже есть или которые вы планируете, но ещё не успели начать или пройти. Помогает **вести личную библиотеку** и решать, какую игру пройти первой, а какую — потом, чтобы не растеряться и ничего не упустить. Обычно нужен **до или во время** игры (следите за прогрессом: Не начато, Прохожу, Пройдено, На паузе).",
    "intro.joinGamers":
        "Присоединяйтесь к сообществу игроков",
    "intro.openBacklog":
        "Открыть мой список дел",
    "intro.f1Title":
        "Список игр, «в которые стоит сыграть»",
    "intro.f1Text":
        "Легко организуйте постоянно растущую коллекцию игр",
    "intro.f2Title":
        "Отслеживайте прогресс",
    "intro.f2Text":
        "Следите за своим игровым путём и статусом прохождения",
    "intro.f3Title":
        "Открывайте игры",
    "intro.f3Text":
        "Найдите следующую любимую игру в нашей обширной базе",
    "intro.f4Title":
        "XP и семья",
    "intro.f4Text":
        "Зарабатывайте XP, повышайте уровень и играйте вместе с семьёй",
    "intro.f5Title":
        "Общайтесь с игроками",
    "intro.f5Text":
        "Делитесь игровым опытом с сообществом",
    "intro.f6Title":
        "Обзоры игр",
    "intro.f6Text":
        "Читайте и пишите обзоры, помогая другим игрокам с выбором",
    "intro.gamesInDatabase":
        "Аркадные игры",
    "intro.priceMonitoring":
        "Играйте в любое время",
    "intro.free":
        "Бесплатно",
    "intro.forever":
        "Навсегда",
    "signIn.title":
        "Добро пожаловать в Game9K",
    "signIn.join":
        "Присоединяйтесь к нашему игровому сообществу",
    "signIn.google":
        "Войти через Google",
    "signIn.discord":
        "Войти через Discord",
    "signIn.backHome":
        "Вернуться на главную",
    "signIn.discordUnavailable":
        "Discord ещё не настроен в Game9K. Войдите через Google.",
    "signIn.failed":
        "Не удалось войти. Попробуйте ещё раз.",
    "signIn.moreSoon":
        "Другие способы входа скоро появятся!",
    "signIn.featureProgress":
        "Отслеживайте игровой прогресс",
    "signIn.featureDiscover":
        "Открывайте новые игры",
    "signIn.featureShare":
        "Делитесь своим игровым путём",
    "status.played":
        "Пройдено",
    "status.playing":
        "Прохожу",
    "status.dropped":
        "На паузе",
    "status.planToPlay":
        "Не начато",
    "status.set":
        "Отметить как",
    "status.remove":
        "Нажмите, чтобы снять статус",
    "search.title":
        "Поиск игр",
    "search.placeholder":
        "Искать игры, жанры или темы...",
    "search.button":
        "Найти",
    "search.resultsFor":
        "{count} результатов по запросу «{term}»",
    "search.searchingFor":
        "Всё ещё ищем результаты по запросу «{term}»",
    "search.filtersActive":
        "Активных фильтров: {count}",
    "search.filters":
        "Фильтры",
    "search.openFilters":
        "Открыть фильтры",
    "search.applyFilters":
        "Применить фильтры",
    "search.noResultsLine":
        "Поиск завершён — игр по запросу «{term}» нет",
    "search.noGamesTitle":
        "Пока без результатов",
    "search.noGamesText":
        "Ни одна игра не подходит под «{term}». Попробуйте другое слово или снимите фильтры.",
    "search.clear":
        "Очистить поиск",
    "search.startTitle":
        "Начните поиск",
    "search.startText":
        "Введите название игры, жанр или тему, чтобы найти что-то классное.",
    "filters.genres":
        "Жанры",
    "filters.themes":
        "Темы",
    "filters.platforms":
        "Платформы",
    "filters.perspectives":
        "Камера",
    "filters.gameModes":
        "Режимы игры",
    "profile.memberSince":
        "Участник с {date}",
    "profile.allStatuses":
        "Все",
    "profile.games":
        "Игры",
    "profile.reviews":
        "Отзывы",
    "profile.searchPlaceholder":
        "Поиск игр...",
    "profile.noGamesYetTitle":
        "Игр пока нет",
    "profile.noGamesYetText":
        "Этот пользователь ещё не добавил ни одной игры в свою коллекцию.",
    "profile.noGamesFoundTitle":
        "Игры не найдены",
    "profile.noGamesFoundSearch":
        "Не найдено игр по запросу «{term}» в разделе {category}.",
    "profile.noGamesInCategory":
        "В разделе {category} пока нет игр.",
    "profile.loadingGames":
        "Загрузка игр...",
    "profile.previous":
        "Назад",
    "profile.next":
        "Вперёд",
    "profile.pageOf":
        "Страница {page} из {total}",
    "profile.suspended":
        "Аккаунт заблокирован",
    "profile.suspendedText":
        "Этот пользователь забанен и не может заходить на сайт.",
    "profile.unknown":
        "Неизвестно",
    "settings.title":
        "Настройки профиля",
    "settings.displayName":
        "Отображаемое имя",
    "settings.displayNamePlaceholder":
        "Введите отображаемое имя",
    "settings.displayNameHelp":
        "Так ваше имя увидят другие пользователи",
    "settings.username":
        "Имя пользователя",
    "settings.usernamePlaceholder":
        "Введите имя пользователя",
    "settings.usernameAvailable":
        "Имя пользователя свободно",
    "settings.usernameTaken":
        "Имя пользователя уже занято",
    "settings.usernameHelp":
        "От 3 до 255 символов. Допускаются только буквы, цифры, подчёркивания (_) и дефисы (-). Без пробелов.",
    "settings.bio":
        "О себе",
    "settings.bioPlaceholder":
        "Расскажите о себе...",
    "settings.bioCounter":
        "{count}/500 символов",
    "settings.publicProfile":
        "Сделать профиль публичным",
    "settings.publicProfileHelp":
        "Когда включено, другие пользователи видят ваш профиль и коллекцию игр",
    "settings.publicReviews":
        "Сделать все мои отзывы публичными",
    "settings.publicReviewsHelp":
        "Если включено, другие пользователи могут читать ваши отзывы на страницах игр. Если выключено, их видят только вы и администраторы — независимо от настройки профиля выше.",
    "settings.save":
        "Сохранить изменения",
    "settings.saving":
        "Сохранение...",
    "settings.loading":
        "Загрузка...",
    "settings.updated":
        "Профиль успешно обновлён!",
    "settings.updateFailed":
        "Не удалось обновить профиль",
    "settings.updateError":
        "При обновлении профиля произошла ошибка",
    "settings.invalidUsername":
        "Неверный формат имени пользователя",
    "settings.invalidResponse":
        "Ошибка сервера: неверный формат ответа",
    "error.title":
        "Что-то пошло не так!",
    "error.text":
        "Произошла непредвиденная ошибка: {name}",
    "error.retry":
        "Повторить",
    "error.or":
        "или",
    "error.home":
        "Вернуться на главную",
    "notFound.title":
        "404 — Страница не найдена",
    "notFound.text":
        "Извините, мы не смогли найти страницу, которую вы ищете.",
    "roadmap.title":
        "План развития Game9K",
    "roadmap.subtitle":
        "Следите за развитием Game9K по нашим хронологическим обновлениям. От первого релиза до будущих функций.",
    "roadmap.statusCompleted":
        "Готово",
    "roadmap.statusInProgress":
        "В работе",
    "roadmap.statusPlanned":
        "Запланировано",
    "roadmap.categoryMajor":
        "Крупное",
    "roadmap.categoryMinor":
        "Небольшое",
    "roadmap.categoryPatch":
        "Патч",
    "roadmap.newFeatures":
        "Новые функции",
    "roadmap.improvements":
        "Улучшения",
    "roadmap.fixes":
        "Исправления",
    "roadmap.contribute":
        "Хотите помочь в разработке Game9K?",
    "roadmap.item.3.0.0.title":
        "Будущие возможности",
    "roadmap.item.3.0.0.description":
        "Запланированные возможности следующей крупной версии.",
    "roadmap.item.3.0.0.features.1":
        "Социальные функции и система друзей",
    "roadmap.item.3.0.0.features.2":
        "Экспорт списка игр, «в которые стоит сыграть»",
    "roadmap.item.3.0.0.features.3":
        "Система собственных достижений",
    "roadmap.item.3.0.0.features.4":
        "Интеграция с другими игровыми платформами",
    "roadmap.item.3.0.0.features.5":
        "Расширенная аналитика и статистика",
    "roadmap.item.3.0.0.features.6":
        "Система собственных тегов",
    "roadmap.item.3.0.0.features.7":
        "Рекомендации игр по вашим предпочтениям",
    "roadmap.item.3.0.0.features.8":
        "Система XP/HP и ежедневных серий (геймификация)",
    "roadmap.item.3.0.0.features.9":
        "Семейный уголок: родительский просмотр рядом с прогрессом игрока",
    "roadmap.item.3.0.0.improvements.1":
        "Более персональная панель пользователя",
    "roadmap.item.3.0.0.improvements.2":
        "Улучшенная работа на телефоне",
    "roadmap.item.3.0.0.improvements.3":
        "Расширенные фильтры и поиск",
    "roadmap.item.2.0.0.title":
        "Полное обновление платформы",
    "roadmap.item.2.0.0.description":
        "Масштабный редизайн и расширение функций, включая управление пользователями и систему отзывов.",
    "roadmap.item.2.0.0.features.1":
        "Полный редизайн с современным интерфейсом",
    "roadmap.item.2.0.0.features.2":
        "Продвинутая система отзывов с текстом и оценкой от 1 до 5 звёзд",
    "roadmap.item.2.0.0.features.3":
        "Полная панель администратора",
    "roadmap.item.2.0.0.features.4":
        "Система жалоб на отзывы и профили",
    "roadmap.item.2.0.0.features.5":
        "Новые способы входа: Discord и Steam",
    "roadmap.item.2.0.0.features.6":
        "Профиль с биографией и настройками приватности",
    "roadmap.item.2.0.0.features.7":
        "Открытый или закрытый профиль",
    "roadmap.item.2.0.0.features.8":
        "История отзывов в профиле",
    "roadmap.item.2.0.0.features.9":
        "Система обращений для рассмотрения жалоб",
    "roadmap.item.2.0.0.features.10":
        "Система блокировки и приостановки пользователей",
    "roadmap.item.2.0.0.features.11":
        "Обновлённые условия использования и политика конфиденциальности",
    "roadmap.item.2.0.0.features.12":
        "Страница плана развития платформы",
    "roadmap.item.2.0.0.improvements.1":
        "Упрощённая система списка дел: всего 4 статуса",
    "roadmap.item.2.0.0.improvements.2":
        "Более быстрый выбор статуса игры",
    "roadmap.item.2.0.0.improvements.3":
        "Смена статуса прямо с карточки игры, без перехода на страницу",
    "roadmap.item.2.0.0.improvements.4":
        "Обновлённый профиль с расширенным редактированием",
    "roadmap.item.2.0.0.improvements.5":
        "Главная страница удобнее для новых пользователей",
    "roadmap.item.2.0.0.improvements.6":
        "Улучшенные навигация и опыт использования",
    "roadmap.item.2.0.0.improvements.7":
        "Лучшая адаптация под мобильные",
    "roadmap.item.2.0.0.improvements.8":
        "Оптимизированные производительность и загрузка",
    "roadmap.item.2.0.0.fixes.1":
        "Исправлены различные несоответствия интерфейса",
    "roadmap.item.2.0.0.fixes.2":
        "Исправлены граничные случаи входа",
    "roadmap.item.2.0.0.fixes.3":
        "Улучшены обработка ошибок и сообщения",
    "roadmap.item.2.0.0.fixes.4":
        "Оптимизация базы данных",
    "roadmap.item.1.0.0.title":
        "Выпуск сравнения цен в реальном времени",
    "roadmap.item.1.0.0.description":
        "Официальный выпуск со сравнением цен в реальном времени и заметными улучшениями.",
    "roadmap.item.1.0.0.features.1":
        "Сравнение цен в реальном времени",
    "roadmap.item.1.0.0.features.2":
        "Уведомления об успехе и ошибках",
    "roadmap.item.1.0.0.features.3":
        "Стандартное изображение пользователя",
    "roadmap.item.1.0.0.features.4":
        "Загрузка данных пользователя на сервере",
    "roadmap.item.1.0.0.improvements.1":
        "Более понятное окно смены статуса игры",
    "roadmap.item.1.0.0.improvements.2":
        "Улучшения профиля и меню пользователя",
    "roadmap.item.1.0.0.improvements.3":
        "Оптимизация за счёт серверной загрузки",
    "roadmap.item.1.0.0.fixes.1":
        "Удалены ненужные файлы",
    "roadmap.item.1.0.0.fixes.2":
        "Исправления интерфейса и адаптивности",
    "roadmap.item.beta-6.title":
        "Правовая информация и политики",
    "roadmap.item.beta-6.description":
        "Добавлены правовые страницы и политики конфиденциальности.",
    "roadmap.item.beta-6.features.1":
        "Условия использования",
    "roadmap.item.beta-6.features.2":
        "Политика конфиденциальности",
    "roadmap.item.beta-6.features.3":
        "Информация о разработчике в подвале",
    "roadmap.item.beta-6.improvements.1":
        "Более понятная структура правовых страниц",
    "roadmap.item.beta-6.improvements.2":
        "Полная информация в подвале",
    "roadmap.item.beta-5.title":
        "Система управления играми",
    "roadmap.item.beta-5.description":
        "Полностью реализовано управление статусами игр.",
    "roadmap.item.beta-5.features.1":
        "API для получения статуса игры по пользователю",
    "roadmap.item.beta-5.features.2":
        "Данные IGDB в списках игр",
    "roadmap.item.beta-5.features.3":
        "Переиспользуемая карточка игры",
    "roadmap.item.beta-5.features.4":
        "Постраничная навигация в списках",
    "roadmap.item.beta-5.improvements.1":
        "Оптимизирован лимит запросов (60 в минуту)",
    "roadmap.item.beta-5.improvements.2":
        "Лучшая структура компонентов",
    "roadmap.item.beta-5.fixes.1":
        "Исправления развёртывания и настройки изображений",
    "roadmap.item.beta-5.fixes.2":
        "Оптимизация запросов к базе данных",
    "roadmap.item.beta-4.title":
        "Система профилей",
    "roadmap.item.beta-4.description":
        "Полностью реализована система профилей пользователей.",
    "roadmap.item.beta-4.features.1":
        "Страницы профилей",
    "roadmap.item.beta-4.features.2":
        "Система уникальных имён пользователей",
    "roadmap.item.beta-4.features.3":
        "Персональная главная страница",
    "roadmap.item.beta-4.features.4":
        "Страница настроек",
    "roadmap.item.beta-4.improvements.1":
        "Улучшенный интерфейс входа",
    "roadmap.item.beta-4.improvements.2":
        "Более удобная навигация",
    "roadmap.item.beta-4.fixes.1":
        "Исправления сборки страницы настроек",
    "roadmap.item.beta-4.fixes.2":
        "Проверка входа на всех маршрутах",
    "roadmap.item.beta-3.title":
        "Переход на Prisma",
    "roadmap.item.beta-3.description":
        "Полный перенос базы данных на Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Полная интеграция Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Оптимизированная схема базы данных",
    "roadmap.item.beta-3.features.3":
        "Адаптеры NextAuth.js с Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Лучшее управление соединениями с базой",
    "roadmap.item.beta-3.improvements.2":
        "Оптимизированные запросы",
    "roadmap.item.beta-3.fixes.1":
        "Исправления развёртывания Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Проверка входа в API",
    "roadmap.item.beta-2.title":
        "Улучшения производительности и интерфейса",
    "roadmap.item.beta-2.description":
        "Оптимизация производительности и доработка интерфейса.",
    "roadmap.item.beta-2.improvements.1":
        "Теги img заменены на Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "Улучшен компонент пустых результатов",
    "roadmap.item.beta-2.improvements.3":
        "Оптимизировано подключение к базе данных",
    "roadmap.item.beta-2.fixes.1":
        "Исправления развёртывания и прокси IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Автозаполнение статуса в окне",
    "roadmap.item.beta-1.title":
        "Первая бета-версия",
    "roadmap.item.beta-1.description":
        "Первая бета-версия Game9K с базовым входом и навигацией.",
    "roadmap.item.beta-1.features.1":
        "Базовый вход через Google OAuth",
    "roadmap.item.beta-1.features.2":
        "Адаптивная панель навигации",
    "roadmap.item.beta-1.features.3":
        "Поиск игр через IGDB API",
    "roadmap.item.beta-1.features.4":
        "Страница сведений об игре",
    "roadmap.item.beta-1.features.5":
        "Система обновления статуса игры",
    "about.title":
        "О Game9K",
    "about.subtitle":
        "Портал мгновенных игр для всех: открыл и играешь, видишь свой рост, зовёшь друзей.",
    "about.missionTitle":
        "Наша миссия",
    "about.missionP1":
        "Game9K отбирает лучшие веб-игры, чтобы вы играли сразу на телефоне или компьютере — без установки и без аккаунта.",
    "about.missionP2":
        "Каждый раунд на счету: рекорды, серия и навыки растут во всех играх, а чтобы позвать друзей, хватит одной ссылки.",
    "about.communityTitle":
        "Создано сообществом",
    "about.communityP1":
        "Но Game9K — это больше, чем личный трекер; это платформа, движимая сообществом, созданная игроками для игроков.",
    "about.communityP2":
        "Ищете ли вы новые игры, хотите упорядочить текущую коллекцию или поделиться списками с друзьями — Game9K вам поможет. Наша цель — объединять игроков и создавать пространство, где можно делиться опытом и находить новый.",
    "about.offerTitle":
        "Что мы предлагаем",
    "about.offer1Title":
        "Управление играми",
    "about.offer1Text":
        "Организуйте коллекцию с помощью настраиваемых статусов, отслеживания прогресса и собственных категорий.",
    "about.offer2Title":
        "Открытия",
    "about.offer2Text":
        "Исследуйте тысячи игр с расширенными фильтрами, популярными новинками и персональными рекомендациями.",
    "about.offer3Title":
        "Сообщество",
    "about.offer3Text":
        "Общайтесь с другими игроками, делитесь своим путём и находите новые игры благодаря функциям сообщества.",
    "about.offer4Title":
        "Кроссплатформенность",
    "about.offer4Text":
        "Открывайте свою библиотеку откуда угодно — наш адаптивный дизайн работает на всех устройствах.",
    "about.futureTitle":
        "Взгляд вперёд",
    "about.futureP1":
        "Дальше Game9K откроется для вьетнамских студий: публикация игр, реальная статистика и большая часть дохода.",
    "about.futureP2":
        "Весь план — на странице «Дорожная карта». Приятной игры!",
    "about.contactTitle":
        "Связаться с нами",
    "about.contactText":
        "Есть предложения, отзывы или просто хотите поздороваться? Мы будем рады услышать вас!",
    "about.contactButton":
        "Написать нам",
    "nav.profile":
        "Профиль",
    "nav.settings":
        "Настройки",
    "nav.adminPanel":
        "Панель администратора",
    "nav.logout":
        "Выйти",
    "settings.steamAccount":
        "Аккаунт Steam",
    "settings.steamLinked":
        "Steam успешно привязан.",
    "settings.steamNotLinkedText":
        "Привяжите аккаунт Steam, чтобы входить через Steam и пользоваться связанными функциями.",
    "settings.steamLink":
        "Привязать Steam",
    "settings.steamUnlink":
        "Отвязать Steam",
    "settings.steamUnlinked":
        "Steam успешно отвязан.",
    "settings.steamLinkFailed":
        "Не удалось привязать аккаунт Steam.",
    "settings.steamLinkError":
        "Неожиданная ошибка при привязке Steam.",
    "settings.steamUnlinkFailed":
        "Не удалось отвязать Steam.",
    "settings.steamUnlinkError":
        "Неожиданная ошибка при отвязке Steam.",
    "settings.steamAlreadyLinked":
        "Этот аккаунт Steam уже привязан к другому аккаунту.",
    "gameinfo.ratings":
        "Оценки",
    "gameinfo.igdbCommunity":
        "Сообщество IGDB",
    "gameinfo.igdbCritics":
        "Критики IGDB",
    "gameinfo.igdbRating":
        "Рейтинг IGDB",
    "gameinfo.userReviews":
        "Отзывы игроков",
    "gameinfo.gameDetails":
        "Подробности игры",
    "gameinfo.genres":
        "Жанры",
    "gameinfo.themes":
        "Темы",
    "gameinfo.perspective":
        "Камера",
    "gameinfo.gameModes":
        "Режимы игры",
    "gameinfo.releaseDate":
        "Дата выхода",
    "gameinfo.platforms":
        "Платформы",
    "gameinfo.languageSupport":
        "Поддержка языков",
    "gameinfo.filterLanguages":
        "Фильтр языков...",
    "gameinfo.noLanguages":
        "Языки не найдены.",
    "gameinfo.involvedCompanies":
        "Компании-участники",
    "gameinfo.developer":
        "Разработчик",
    "gameinfo.porting":
        "Портирование",
    "gameinfo.publisher":
        "Издатель",
    "gameinfo.supporting":
        "Поддержка",
    "gameinfo.shareThisGame":
        "Поделиться игрой",
    "gamepage.summary":
        "Описание",
    "gamepage.story":
        "Сюжет",
    "gamepage.bestDeals":
        "Лучшие предложения",
    "gamepage.viewAllDeals":
        "Показать все предложения ({count})",
    "gamepage.expandedGames":
        "Расширенные игры",
    "gamepage.expansions":
        "Дополнения",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "Наборы",
    "gamepage.remakes":
        "Ремейки",
    "gamepage.remasters":
        "Ремастеры",
    "gamepage.parentGame":
        "Исходная игра",
    "gamepage.standaloneExpansions":
        "Отдельные дополнения",
    "gamepage.forks":
        "Ответвления",
    "gamepage.similarGames":
        "Похожие игры",
    "reviews.title":
        "Отзывы",
    "reviews.count":
        "Отзывов об этой игре: {count}",
    "reviews.write":
        "Написать отзыв",
    "reviews.loginToWrite":
        "Войдите, чтобы написать отзыв",
    "reviews.emptyTitle":
        "Станьте первым, кто оставит отзыв!",
    "reviews.emptyText":
        "Поделитесь мнением и помогите другим игрокам открыть эту игру.",
    "reviews.loadingTitle":
        "Загрузка отзывов",
    "reviews.loadingText":
        "Получаем последние отзывы...",
    "reviews.errorTitle":
        "Не удалось загрузить отзывы",
    "reviews.tryAgain":
        "Повторить",
    "reviews.noneTitle":
        "Отзывов пока нет",
    "reviews.noneText":
        "{username} ещё не написал ни одного отзыва.",
    "reviews.updating":
        "Обновление...",
    "reviews.sortDate":
        "Дата",
    "reviews.sortRating":
        "Оценка",
    "reviews.pageOf":
        "Страница {page} из {total}",
    "reviews.previous":
        "Назад",
    "reviews.next":
        "Вперёд",
    "reviews.edited":
        "изменён",
    "reviews.noText":
        "Текст отзыва не указан",
    "review.edit":
        "Изменить",
    "review.delete":
        "Удалить",
    "review.deleteAsAdmin":
        "Удалить как админ",
    "review.report":
        "Пожаловаться",
    "review.ban":
        "Забанить",
    "review.deleteTitle":
        "Удалить отзыв",
    "review.cannotUndo":
        "Это действие нельзя отменить",
    "review.deleteConfirm":
        "Вы уверены, что хотите удалить этот отзыв? Действие необратимо.",
    "review.deleteConfirmAdmin":
        "Вы уверены, что хотите удалить этот отзыв как администратор? Действие необратимо.",
    "review.showLess":
        "Свернуть",
    "review.showMore":
        "Показать полностью",
    "review.reportTitle":
        "Жалоба на отзыв",
    "review.reportSubtitle":
        "Расскажите, почему этот отзыв неуместен или оскорбителен.",
    "review.reportReason":
        "Причина",
    "review.reportPlaceholder":
        "Опишите проблему (например, домогательства, разжигание ненависти, спам...)",
    "review.reportSubmitted":
        "Жалоба отправлена. Спасибо, что помогаете сохранять сообщество безопасным.",
    "review.reportSubmit":
        "Отправить жалобу",
    "review.reporting":
        "Отправка...",
    "review.banTitle":
        "Заблокировать пользователя",
    "review.banPermanent":
        "Это действие необратимо",
    "review.banConfirm":
        "Вы уверены, что хотите забанить пользователя {name}? Он потеряет доступ ко всем функциям сайта.",
    "review.banReasonLabel":
        "Причина блокировки:",
    "review.banReasonPlaceholder":
        "Укажите причину блокировки...",
    "review.banning":
        "Блокировка...",
    "review.banAction":
        "Заблокировать пользователя",
    "review.banFailed":
        "Не удалось заблокировать пользователя",
    "review.counter":
        "{count}/500 символов",
    "reviewform.editTitle":
        "Изменить отзыв",
    "reviewform.writeTitle":
        "Написать отзыв",
    "reviewform.editSubtitle":
        "Обновите своё мнение об этой игре",
    "reviewform.writeSubtitle":
        "Поделитесь мнением об этой игре",
    "reviewform.ratingLabel":
        "Оценка *",
    "reviewform.opinionLabel":
        "Мнение (необязательно)",
    "reviewform.opinionPlaceholder":
        "Поделитесь мнением об этой игре... (максимум 2000 символов)",
    "reviewform.opinionHelp":
        "Опишите, что понравилось или не понравилось: геймплей, графика, сюжет и т. д.",
    "reviewform.publish":
        "Опубликовать отзыв",
    "reviewform.update":
        "Обновить отзыв",
    "reviewform.saving":
        "Сохранение...",
    "reviewform.selectRating":
        "Пожалуйста, выберите оценку.",
    "share.text":
        "Посмотрите {title} на Game9K!",
    "share.twitter":
        "Поделиться в Twitter",
    "share.facebook":
        "Поделиться в Facebook",
    "share.reddit":
        "Поделиться в Reddit",
    "share.whatsapp":
        "Поделиться в WhatsApp",
    "share.copy":
        "Скопировать ссылку",
    "share.copied":
        "Ссылка скопирована",
    "errors.gameNotFoundTitle":
        "Упс! Игра не найдена",
    "errors.gameNotFoundText":
        "Извините, мы не смогли найти игру, которую вы ищете.",
    "errors.userNotFoundTitle":
        "Упс! Пользователь не найден",
    "errors.userNotFoundText":
        "Извините, мы не смогли найти пользователя, которого вы ищете.",
    "errors.privateProfileTitle":
        "Закрытый профиль",
    "errors.privateProfileText":
        "Этот профиль закрыт и не может быть просмотрен.",
    "banned.title":
        "Аккаунт заблокирован",
    "banned.text":
        "Ваш аккаунт заблокирован за нарушение условий использования. Доступ к функциям сайта закрыт.",
    "banned.contact":
        "Если вы считаете, что это ошибка, свяжитесь со службой поддержки.",
    "banned.signOut":
        "Выйти",
    "adminView.title":
        "Просмотр администратора: это закрытый профиль",
    "adminView.text":
        "Как администратор вы можете просматривать все профили независимо от настроек приватности.",
    "legal.navTerms":
        "Условия использования",
    "legal.navPrivacy":
        "Политика конфиденциальности",
    "cancel":
        "Отмена",
    "review.close":
        "Закрыть",
    "reviews.errorCreating":
        "Ошибка при создании отзыва",
    "reviews.errorUpdating":
        "Ошибка при обновлении отзыва",
    "reviews.errorDeleting":
        "Ошибка при удалении отзыва",
    "reviews.pageLabel":
        "Страница",
    "reviews.pageOfTail":
        "из {total}",
    "modal.trackProgress":
        "Отслеживайте свой прогресс",
    "modal.trackSubtitle":
        "Запишите свою историю в этой игре!",
    "modal.status":
        "Статус",
    "modal.update":
        "Обновить статус",
    "modal.updating":
        "Обновление...",
    "modal.updateSuccess":
        "Статус игры обновлён",
    "modal.updateFailed":
        "Не удалось обновить статус игры. Попробуйте ещё раз.",
    "adm.pageTitle":
        "Панель администратора",
    "adm.pageSubtitle":
        "Управление пользователями, отзывами и настройками системы",
    "adm.tabUsers":
        "Управление пользователями",
    "adm.tabReviews":
        "Управление отзывами",
    "adm.tabReports":
        "Жалобы",
    "adm.tabStats":
        "Статистика системы",
    "adm.tabSecurity":
        "Настройки безопасности",
    "adm.tabAudit":
        "Журнал аудита",
    "adm.loading":
        "Загрузка...",
    "adm.searchUsers":
        "Поиск пользователей...",
    "adm.allRoles":
        "Все роли",
    "adm.roleUsers":
        "Пользователи",
    "adm.roleAdmins":
        "Администраторы",
    "adm.allStatus":
        "Все статусы",
    "adm.statusActive":
        "Активен",
    "adm.statusBanned":
        "Заблокирован",
    "adm.usersFound":
        "Найдено пользователей: {count}",
    "adm.adminBadge":
        "Админ",
    "adm.bannedBadge":
        "Заблокирован",
    "adm.joined":
        "Регистрация {when}",
    "adm.reviewsCount":
        "Отзывов: {count}",
    "adm.gamesCount":
        "Игр: {count}",
    "adm.banUser":
        "Заблокировать пользователя",
    "adm.unbanUser":
        "Разблокировать пользователя",
    "adm.banTitle":
        "Блокировка пользователя",
    "adm.banWillBan":
        "Это навсегда заблокирует {name}",
    "adm.banReasonLabel":
        "Причина блокировки:",
    "adm.banReasonPlaceholder":
        "Укажите причину блокировки этого пользователя...",
    "adm.banning":
        "Блокировка...",
    "adm.searchReviews":
        "Поиск отзывов...",
    "adm.allRatings":
        "Все оценки",
    "adm.stars":
        "{count} звёзд",
    "adm.allReviews":
        "Все отзывы",
    "adm.edited":
        "Изменён",
    "adm.original":
        "Исходный",
    "adm.reviewsFound":
        "Найдено отзывов: {count}",
    "adm.reviewForGame":
        "Отзыв об игре ID:",
    "adm.deleteReview":
        "Удалить отзыв",
    "adm.reports":
        "Жалобы",
    "adm.filterAll":
        "Все",
    "adm.filterPending":
        "В ожидании",
    "adm.filterResolved":
        "Решённые",
    "adm.filterDismissed":
        "Отклонённые",
    "adm.colReporter":
        "Автор жалобы",
    "adm.colTarget":
        "Объект",
    "adm.colReportedUser":
        "Нарушитель",
    "adm.colReason":
        "Причина",
    "adm.colStatus":
        "Статус",
    "adm.colCreated":
        "Создана",
    "adm.colNotes":
        "Заметки",
    "adm.colActions":
        "Действия",
    "adm.noReports":
        "Жалобы не найдены",
    "adm.openTarget":
        "Открыть объект ↗",
    "adm.viewNotes":
        "Смотреть заметки",
    "adm.resolve":
        "Решить",
    "adm.dismiss":
        "Отклонить",
    "adm.total":
        "Всего: {count}",
    "adm.prev":
        "Назад",
    "adm.next":
        "Далее",
    "adm.pageOf":
        "Страница {page} / {total}",
    "adm.resolveReport":
        "Решить жалобу",
    "adm.dismissReport":
        "Отклонить жалобу",
    "adm.addNotes":
        "Добавьте необязательные заметки к вашему решению.",
    "adm.resolutionNotes":
        "Заметки к решению",
    "adm.resolutionPlaceholder":
        "Опишите принятые меры или добавьте контекст (необязательно)",
    "adm.charsCounter":
        "{count}/1000 символов",
    "adm.saving":
        "Сохранение...",
    "adm.notesTitle":
        "Заметки к решению",
    "adm.notesSubtitle":
        "Оставлены модератором при решении или отклонении.",
    "adm.close":
        "Закрыть",
    "adm.reportResolved":
        "Жалоба успешно решена",
    "adm.reportDismissed":
        "Жалоба успешно отклонена",
    "adm.reportUpdateFailed":
        "Не удалось обновить жалобу",
    "adm.reportLoadFailed":
        "Не удалось загрузить жалобы",
    "adm.statsTitle":
        "Статистика системы",
    "adm.statsSubtitle":
        "Обзор активности платформы и вовлечённости пользователей",
    "adm.statsFailed":
        "Не удалось загрузить статистику",
    "adm.totalUsers":
        "Всего пользователей",
    "adm.registeredUsers":
        "Зарегистрированные пользователи",
    "adm.activeUsers":
        "Активные пользователи",
    "adm.nonBanned":
        "Незаблокированные пользователи",
    "adm.bannedUsers":
        "Заблокированные пользователи",
    "adm.suspendedAccounts":
        "Приостановленные аккаунты",
    "adm.totalReviews":
        "Всего отзывов",
    "adm.allReviewsLabel":
        "Все отзывы",
    "adm.gamesTracked":
        "Отслеживаемые игры",
    "adm.gamesWithStatus":
        "Игры со статусом",
    "adm.averageRating":
        "Средняя оценка",
    "adm.overallRating":
        "Общая оценка",
    "adm.reviewsThisMonth":
        "Отзывы за этот месяц",
    "adm.newReviews":
        "Новые отзывы",
    "adm.newUsersThisMonth":
        "Новые пользователи за этот месяц",
    "adm.recentRegistrations":
        "Недавние регистрации",
    "adm.userActivity":
        "Активность пользователей",
    "adm.activeVsBanned":
        "Активные и заблокированные",
    "adm.percentActive":
        "{value}% активных",
    "adm.reviewActivity":
        "Активность отзывов",
    "adm.reviewsPerUser":
        "Отзывов на пользователя",
    "adm.avgSuffix":
        "сред.",
    "adm.monthlyGrowth":
        "Месячный рост",
    "adm.reviewsAdded":
        "+{count} отзывов",
    "adm.securityTitle":
        "Настройки безопасности",
    "adm.securitySubtitle":
        "Отслеживайте функции безопасности и проверяйте механизмы защиты",
    "adm.activeFeatures":
        "Активные функции безопасности",
    "adm.securityTests":
        "Тесты безопасности",
    "adm.expected":
        "Ожидается:",
    "adm.runTest":
        "Запустить тест",
    "adm.testing":
        "Тестирование...",
    "adm.recommendations":
        "Рекомендации по безопасности",
    "adm.f1Title":
        "Защита от XSS",
    "adm.f1Desc":
        "Очистка DOMPurify для всего пользовательского контента",
    "adm.f2Title":
        "Проверка ввода",
    "adm.f2Desc":
        "Серверная проверка со схемами Zod",
    "adm.f3Title":
        "Доступ на основе ролей",
    "adm.f3Desc":
        "Действия только для админов с серверной проверкой",
    "adm.f4Title":
        "Система блокировки",
    "adm.f4Desc":
        "Полная приостановка аккаунта с очисткой данных",
    "adm.f5Title":
        "Очистка контента",
    "adm.f5Desc":
        "Автоматическое удаление опасного HTML/JavaScript",
    "adm.f6Title":
        "Управление сессиями",
    "adm.f6Desc":
        "Безопасная аутентификация с NextAuth.js",
    "adm.featureStatus":
        "Активно",
    "adm.t1Name":
        "Внедрение XSS-скрипта",
    "adm.t1Desc":
        "Проверка внедрения тега <script>",
    "adm.t1Expected":
        "Заблокировано и очищено",
    "adm.t2Name":
        "Протокол JavaScript",
    "adm.t2Desc":
        "Проверка протокола javascript: в ссылках",
    "adm.t2Expected":
        "Протокол удалён",
    "adm.t3Name":
        "Обработчики событий",
    "adm.t3Desc":
        "Проверка обработчиков onclick, onerror",
    "adm.t3Expected":
        "Обработчики удалены",
    "adm.t4Name":
        "Внедрение iframe",
    "adm.t4Desc":
        "Проверка внедрения тега iframe",
    "adm.t4Expected":
        "Тег iframe удалён",
    "adm.testPassed":
        "Тест пройден! Очищенный контент: {content}",
    "adm.testFailed":
        "Тест не пройден: {error}",
    "adm.testError":
        "Ошибка при запуске теста безопасности",
    "adm.r1Title":
        "Регулярные аудиты безопасности",
    "adm.r1Desc":
        "Проводите периодические проверки безопасности и пентесты",
    "adm.r2Title":
        "Следите за активностью",
    "adm.r2Desc":
        "Отслеживайте подозрительные схемы и необычное поведение",
    "adm.r3Title":
        "Обновляйте зависимости",
    "adm.r3Desc":
        "Регулярно обновляйте все пакеты и зависимости",
    "adm.r4Title":
        "Стратегия резервного копирования",
    "adm.r4Desc":
        "Настройте регулярные резервные копии базы данных и план восстановления",
    "adm.auditTitle":
        "Журнал аудита",
    "adm.auditSubtitle":
        "Просмотр всех действий администраторов для безопасности и соответствия",
    "adm.filterByAction":
        "Фильтр по действию...",
    "adm.filterByAdminId":
        "Фильтр по ID админа (формат UUID)...",
    "adm.invalidUuid":
        "Неверный формат UUID. Ожидается: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Все типы",
    "adm.typeUser":
        "Пользователь",
    "adm.typeReview":
        "Отзыв",
    "adm.typeSystem":
        "Система",
    "adm.logsFound":
        "Найдено записей: {count} • Страница {page} из {total}",
    "adm.labelAdmin":
        "Админ:",
    "adm.labelTarget":
        "Объект:",
    "adm.labelDetails":
        "Детали:",
    "adm.banError":
        "Не удалось заблокировать пользователя",
    "adm.unbanError":
        "Не удалось разблокировать пользователя",
    "adm.deleteReviewError":
        "Не удалось удалить отзыв",
    "adm.actionUserBanned":
        "Пользователь заблокирован",
    "adm.actionUserUnbanned":
        "Пользователь разблокирован",
    "adm.actionReviewDeleted":
        "Отзыв удалён",
    "adm.actionAdminLogin":
        "Вход администратора",
    "adm.typeGame":
        "Игра",
    "adm.previous":
        "Назад",
    "a11y.homeLink":
        "Перейти на главную страницу",
    "a11y.profilePicture":
        "Фото профиля",
    "a11y.userProfileImage":
        "{name} — изображение профиля",
    "a11y.gameScreenshot":
        "Скриншот игры",
    "a11y.screenshotIndex":
        "Скриншот {index}",
    "a11y.prevScreenshots":
        "Предыдущие скриншоты",
    "a11y.nextScreenshots":
        "Следующие скриншоты",
    "rating.clickToViewReviews":
        "Нажмите, чтобы посмотреть отзывы",
    "rating.reviewCount":
        "({count} отзывов)",
    "rating.excellent":
        "Отлично",
    "rating.veryGood":
        "Очень хорошо",
    "rating.good":
        "Хорошо",
    "rating.regular":
        "Средне",
    "rating.bad":
        "Плохо",
    "search.loading":
        "Загрузка...",
    "search.minChars":
        "Введите не менее 3 символов для поиска.",
    "search.viewMore":
        "Показать больше результатов...",
    "search.shortcut":
        "Сочетание: {key} + K",
    "search.arcadeTitle":
        "Игры для игры сразу",
    "search.arcadeCount":
        "{count} игр для игры сразу",
    "search.arcadeHeading":
        "Игры для игры сразу ({count})",
    "search.plan.heading":
        "Персональный план игры",
    "search.plan.forTerm":
        "Для: {term}",
    "search.plan.stage1":
        "Этап 1 — Разминка и первая искра",
    "search.plan.stage1Desc":
        "5 мин · лёгкое начало, первый экран почти всегда выигрывается",
    "search.plan.stage2":
        "Этап 2 — Основные навыки",
    "search.plan.stage2Desc":
        "10 мин · игры, развивающие именно нужные навыки",
    "search.plan.stage3":
        "Этап 3 — Практика и связь",
    "search.plan.stage3Desc":
        "5 мин · лёгкое задание и карточка-хайлайт, которой можно поделиться",
    "search.plan.stageMinutes":
        "{minutes} мин",
    "search.plan.start":
        "Начать этап 1 сейчас",
    "search.plan.share":
        "Поделиться планом",
    "search.plan.copied":
        "Ссылка скопирована!",
    "search.plan.familyTipTitle":
        "Подумайте:",
    "search.plan.familyTip":
        "Какое испытание сегодня потребовало больше всего терпения?",
    "search.plan.empty":
        "Пока недостаточно данных для плана — опишите цель подробнее.",
    "search.plan.badge":
        "Создать план игры из описания →",
    "search.plan.verseCard":
        "Карточка Света · {ref}",
    "search.plan.pick1":
        "Мгновенный старт, первый экран почти всегда выигрывается",
    "search.plan.pick2":
        "Соответствует навыкам из вашего описания",
    "search.plan.pick3":
        "Тепло и творчество — мягкое завершение сессии",
    "search.plan.privacy":
        "Подсказки работают на вашем устройстве — данные не покидают телефон.",
    "search.plan.progressChip":
        "{done}/{total} этапов",
    "search.plan.continueStage":
        "Продолжить этап {n}",
    "search.plan.completeTitle":
        "🎉 Путь завершён!",
    "search.plan.completeSub":
        "{minutes} минут веселья — все 3 этапа пройдены.",
    "search.plan.actionTitle":
        "Примени в жизни:",
    "search.plan.sendParents":
        "Отправить другу",
    "search.plan.backToPlan":
        "К плану",
    "search.plan.sharedLabel":
        "Друг поделился с вами этим планом:",
    "search.plan.retrySearch":
        "Описать заново",
    "play.planBar.stage":
        "Этап {n}/3",
    "play.planBar.done":
        "Готово ✓",
    "play.planBar.back":
        "К плану",
    "nav.passport":
        "Паспорт",
    "passport.title":
        "Паспорт Искателя",
    "passport.subtitle":
        "{plans} путешествий на этом устройстве",
    "passport.badgesTitle":
        "Награды",
    "passport.shield":
        "Еженедельный щит — болезнь ничего не стоит",
    "passport.xpNote":
        "XP Loyalty — тратьте на голосование за следующую добрую игру в Launchpad",
    "passport.empty":
        "На этом устройстве пока нет путешествий — создайте план игры!",
    "passport.cta":
        "Создать план игры",
    "passport.open":
        "Открыть паспорт",
    "passport.badge1Name":
        "Первая искра",
    "passport.badge1Desc":
        "Пройти первое путешествие (3/3 этапа)",
    "passport.badge2Name":
        "Мастер чисел",
    "passport.badge2Desc":
        "5 путешествий с осью математики",
    "passport.badge3Name":
        "Хороший друг",
    "passport.badge3Desc":
        "5 путешествий с осью дружбы и команды",
    "passport.badge4Name":
        "Хороший слушатель",
    "passport.badge4Desc":
        "3 путешествия с осью слушания (Lc 11,28)",
    "passport.badge5Name":
        "Творец",
    "passport.badge5Desc":
        "3 путешествия с осью творчества (St 1,27)",
    "passport.badge6Name":
        "Вестник",
    "passport.badge6Desc":
        "Поделитесь 10 планами с друзьями",
    "nav.playground":
        "Площадка",
    "playground.title":
        "Площадка отбора",
    "playground.subtitle":
        "Game9K Portal оценивает игры по 5 критериям — на устройстве, прямо из каталога.",
    "playground.stepOf":
        "Шаг {current}/{total}",
    "playground.criteriaTitle":
        "Критерии Portal",
    "playground.c1":
        "Полное описание — название + текст",
    "playground.c2":
        "Есть ось навыка или добродетели",
    "playground.c3":
        "Безопасная картинка (HTTPS)",
    "playground.c4":
        "Готово к sandbox (HTTPS)",
    "playground.c5":
        "В описании есть детали",
    "playground.score":
        "{passed}/5 критериев выполнено",
    "playground.verdict":
        "Соответствует стандарту Game9K Portal",
    "playground.verdictFail":
        "Ниже стандарта — нужен повторный просмотр",
    "playground.next":
        "Следующая игра",
    "playground.play":
        "Играть",
    "playground.note":
        "Критерии работают на этой же странице — без API-запросов при просмотре, данные не покидают устройство.",
    "pagination.prev":
        "Предыдущая страница",
    "pagination.next":
        "Следующая страница",
    "pagination.page":
        "Страница {n}",
    "search.igdbTitle":
        "Игры IGDB",
    "game.unknownName":
        "Название неизвестно",
    "game.unknownCategory":
        "Категория неизвестна",
    "game.unknownGenre":
        "Жанр неизвестен",
    "game.unknownPlatforms":
        "Платформы неизвестны",
    "game.unknownReleaseDate":
        "Дата выхода неизвестна",
    "game.releasedOn":
        "Выход: {date}",
    "game.releasedYear":
        "Выход в {year}",
    "signIn.steam":
        "Войти через Steam",
    "auth.errorTitle":
        "Увы, что-то пошло не так.",
    "auth.errorBackPrefix":
        "Чтобы снова попробовать войти, ",
    "auth.successTitle":
        "Вы вошли!",
    "auth.successBackPrefix":
        "Ваши рекорды и серия дней теперь сохраняются на всех устройствах. Чтобы перейти на главную, ",
    "auth.clickHere":
        "нажмите здесь",
    "modal.selectStatus":
        "Пожалуйста, выберите статус",
    "error.profileLoad":
        "При загрузке профиля произошла ошибка. Повторите попытку позже.",
    "review.you":
        "Вы",
    "review.adminView":
        "Режим администратора",
    "review.anonymousUser":
        "Анонимный пользователь",
    "review.unknownUser":
        "Пользователь",
    "review.reportSubmitFailed":
        "Не удалось отправить жалобу",
    "review.reportSubmitError":
        "Ошибка при отправке жалобы",
    "review.reportSubmitSuccess":
        "Жалоба отправлена. Спасибо, что помогаете сохранять сообщество безопасным.",
    "settings.usernameRequired":
        "Укажите имя пользователя",
    "settings.usernameTooShort":
        "Имя пользователя должно содержать не менее 3 символов",
    "settings.usernameTooLong":
        "Имя пользователя должно быть короче 255 символов",
    "settings.usernameCharset":
        "Имя пользователя может содержать только буквы, цифры, подчёркивания (_) и дефисы (-). Пробелы не допускаются.",
    "settings.usernameStart":
        "Имя пользователя должно начинаться с буквы или цифры",
    "settings.usernameEnd":
        "Имя пользователя должно заканчиваться буквой или цифрой",
    "a11y.gameCover":
        "Обложка {name}",
    "a11y.storeLogo":
        "Логотип {name}",
    "err.reviewExists":
        "Вы уже оставили отзыв на эту игру",
    "err.reviewNotFound":
        "Отзыв не найден",
    "err.reviewInvalid":
        "Недопустимое содержание отзыва",
    "err.reviewTooLong":
        "Отзыв не может превышать 2000 символов",
    "err.reviewDangerous":
        "Отзыв содержит потенциально опасный код",
    "err.reviewRewritten":
        "Отзыв слишком сильно изменился при очистке",
    "err.reportDuplicate":
        "Вы уже пожаловались на этот материал",
    "err.reportTargetMissing":
        "Материал жалобы не найден",
    "err.banAdmin":
        "Нельзя заблокировать учётную запись администратора",
    "err.banAlready":
        "Эта учётная запись уже заблокирована",
    "err.unbanNotBanned":
        "Эта учётная запись не заблокирована",
    "err.userNotFound":
        "Пользователь не найден",
    "err.usernameTaken":
        "Это имя пользователя уже занято",
    "err.unauthorized":
        "Войдите, чтобы это сделать",
    "err.forbidden":
        "У вас нет прав на это действие",
    "err.generic":
        "Что-то пошло не так. Повторите попытку позже.",
    "err.validation":
        "Отправленные данные недействительны",
    "err.jsonBody":
        "Не удалось прочитать запрос",
    "err.reviewsLoadFailed":
        "Не удалось загрузить отзывы. Повторите попытку позже.",
    "meta.title":
        "Game9K — список игр, «в которые стоит сыграть»",
    "meta.description":
        "Game9K превращает вашу игровую библиотеку в список дел из игр, «в которые стоит сыграть»: отмечайте Не начато, Прохожу, Пройдено или На паузе, решайте, что пройти первым, и сравнивайте цены до покупки.",
    "meta.keywordBacklog":
        "список дел из игр",
    "meta.keywordVideoGames":
        "видеоигры",
    "meta.keywordTracker":
        "трекер игр",
    "a11y.ogImage":
        "Логотип Game9K",
    "confirm":
        "Подтвердить",
    "working":
        "Обработка…",
    "a11y.profileMenu":
        "Открыть меню профиля",
    "play.title":
        "Аркада для мгновенной игры",
    "play.subtitle":
        "{count} бесплатных браузерных игр без установки. Это второй каталог — их тоже можно добавить в список игр, «в которые стоит сыграть», и оценить, как любую игру из IGDB.",
    "play.nav":
        "Играть",
    "play.sourceArcade":
        "Источник: Game9K — встроенные игры, их тоже можно добавить в список дел и оценить",
    "play.sourceIgdb":
        "Источник: IGDB — игры, которые вы ведёте в своём списке дел",
    "play.searchPlaceholder":
        "Поиск игр для мгновенной игры...",
    "play.noResults":
        "Ни одна игра не совпала с поиском.",
    "play.play":
        "Играть",
    "play.loading":
        "Загрузка игры…",
    "play.blockedTitle":
        "Эта игра запрещает встраивание",
    "play.blockedText":
        "Издатель задаёт X-Frame-Options, поэтому игра не запускается внутри рамки.",
    "play.backToCatalog":
        "Назад к каталогу",
    "play.allGames":
        "Все",
    "play.gameCount":
        "{count} игр",
    "play.notFound":
        "Эта игра не найдена.",
    "play.externalNote":
        "Игра работает на инфраструктуре издателя, а не Game9K.",
    "play.category.puzzle":
        "Головоломки",
    "play.category.arcade":
        "Аркада",
    "play.category.match3":
        "Три в ряд",
    "play.category.mahjong":
        "Маджонг",
    "play.category.cards":
        "Карты и память",
    "play.category.quiz":
        "Викторина",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Приключения",
    "play.category.platform":
        "Платформер",
    "play.category.shooter":
        "Шутеры",
    "play.category.racing":
        "Гонки",
    "play.category.sports":
        "Спорт",
    "play.category.stickman":
        "Стикмен",
    "play.category.girls":
        "Мода и макияж",
    "play.showLess":
        "Свернуть",
    "play.browseAll":
        "Все {count} игр",
    "play.scrollPrev":
        "Прокрутить влево",
    "play.scrollNext":
        "Прокрутить вправо",
    "play.resultsFor":
        "{count} результатов по запросу «{term}»",
    "play.chooseCategory":
        "Выберите категорию",
    "play.chooseCategoryAll":
        "Все категории ({count} игр)",
    "play.categoryLabel":
        "Категория",
    "play.sourceLabel":
        "Источник",
    "play.recentTitle":
        "Недавно сыгранные игры:",
    "play.recentCount":
        "Сыграно игр: {count}",
    "nav.gamification":
        "Уровень и значки",
    "gamif.title":
        "Ваш игровой путь",
    "gamif.subtitle":
        "XP за каждый раунд, новую игру, рекорд и ежедневное задание. Соревнуйтесь только с собой.",
    "gamif.signInTitle":
        "Войдите, чтобы открыть семейный уголок",
    "gamif.signInText":
        "XP, серия и значки выше сохранены на этом устройстве. Войдите, чтобы сохранить их везде и видеть историю XP.",
    "gamif.hud.level":
        "Уровень",
    "gamif.hud.xp":
        "Всего XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Серия",
    "gamif.hud.hpNote":
        "5 сердец, одно восстанавливается каждые 30 минут. HP — мягкий лимит: при нуле список всё равно доступен.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP до следующего уровня",
    "gamif.hud.streakDays":
        "{count} дней подряд",
    "gamif.rules.title":
        "Как получить XP",
    "gamif.rules.note":
        "Каждое очко начисляется на сервере с ключом идемпотентности — двойной клик не удваивает награду.",
    "gamif.ledger.title":
        "Последние события",
    "gamif.ledger.empty":
        "Пока пусто. Переведите игру в «Прохожу», чтобы начать получать XP.",
    "gamif.family.title":
        "Семейный уголок",
    "gamif.family.subtitle":
        "Включите, чтобы родитель видел ваш прогресс — только по вашему выбору и под вашим контролем.",
    "gamif.family.hint13":
        "Для лиц от 13 лет. Без публичного рейтинга и подробных журналов сессий.",
    "gamif.family.optIn":
        "Включить семейный уголок",
    "gamif.family.optedIn":
        "Включено",
    "gamif.family.optOut":
        "Выключить и удалить семейные данные",
    "gamif.family.nickname":
        "Никнейм",
    "gamif.family.nicknamePlaceholder":
        "Имя для семьи (не обязательно настоящее)",
    "gamif.family.inviteTitle":
        "Создать код-приглашение",
    "gamif.family.invitePlayer":
        "Я игрок",
    "gamif.family.inviteParent":
        "Я родитель",
    "gamif.family.generate":
        "Создать код",
    "gamif.family.codeNote":
        "Одноразовый код, действует 24 часа. Передайте лично или в личном сообщении — не в ссылке.",
    "gamif.family.codeActiveUntil":
        "Действует до {time} — новый код можно создать только после истечения срока или использования этого.",
    "gamif.family.acceptTitle":
        "Введите код-приглашение",
    "gamif.family.accept":
        "Принять",
    "gamif.family.linksTitle":
        "Семейные связи",
    "gamif.family.linksEmpty":
        "Пока нет связей.",
    "gamif.family.asPlayer":
        "Связан с родителем",
    "gamif.family.asParent":
        "Ваши игроки",
    "gamif.family.pause":
        "Приостановить доступ",
    "gamif.family.resume":
        "Возобновить доступ",
    "gamif.family.unlink":
        "Отвязать",
    "gamif.family.paused":
        "Доступ приостановлен",
    "gamif.family.suggestionsTitle":
        "Предложения для вас",
    "gamif.family.suggestionsEmpty":
        "Пока нет предложений.",
    "gamif.family.dismiss":
        "Отклонить",
    "gamif.family.dismissedTitle":
        "Игры, которые вы отклонили",
    "gamif.family.restore":
        "Вернуть",
    "gamif.family.overviewTitle":
        "Обзор игрока",
    "gamif.family.overviewButton":
        "Показать обзор",
    "gamif.family.overviewEmpty":
        "Пока нет данных.",
    "gamif.family.participation":
        "Баллы участия",
    "gamif.family.participationNote":
        "Одно очко за игру в сутки UTC, максимум 10 в день. Это участие, а не завершение.",
    "gamif.family.suggestTitle":
        "Предложить игру",
    "gamif.family.toneGentle":
        "Мягко",
    "gamif.family.toneDirect":
        "Прямо",
    "gamif.family.suggestButton":
        "Отправить",
    "gamif.family.suggested":
        "Предложение отправлено",
    "gamif.loading":
        "Загрузка…",
    "gamif.error":
        "Не удалось загрузить данные. Попробуйте снова.",
    "gamif.event.GAME_STARTED":
        "Начало игры",
    "gamif.event.GAME_COMPLETED":
        "Игра пройдена",
    "gamif.event.REVIEW_CREATED":
        "Отзыв написан",
    "gamif.event.THINKING_GAME_PLAYED":
        "Игра для ума",
    "gamif.event.SESSION_ABANDONED":
        "Сессия брошена",
    "gamif.hud.hpDecayNote":
        "Целый день без активности: −1 сердце. Уход из игры для ума после 2+ минут без смены статуса: −1 сердце. Никогда не ниже 0.",
    "settings.gamificationTitle":
        "XP/HP и семейный уголок",
    "settings.gamificationHelp":
        "Уровень, сердца и включение семейного уголка для родителей.",
    "settings.gamificationOpen":
        "Открыть",
    "gamif.family.qrLabel":
        "QR-код семейного приглашения",
    "gamif.family.qrHint":
        "Сканируйте камерой: незарегистрированные регистрируются по этому приглашению; уже зарегистрированные открывают код, готовый применить семейную связь в одно нажатие.",
    "gamif.family.scanButton":
        "Сканировать камерой",
    "gamif.family.scanTitle":
        "Сканировать QR-код приглашения",
    "gamif.family.scanClose":
        "Закрыть",
    "gamif.family.scanHint":
        "Поместите QR-код в рамку.",
    "gamif.family.scanStarting":
        "Открываем камеру…",
    "gamif.family.scanNotInvite":
        "Этот QR-код не является семейным приглашением.",
    "gamif.family.scanPermissionDenied":
        "Доступ к камере запрещён. Разрешите его в настройках браузера и попробуйте снова.",
    "gamif.family.scanNoCamera":
        "Камера на этом устройстве не найдена.",
    "gamif.family.scanUnsupported":
        "Этот браузер не поддерживает сканирование камерой.",
    "gamif.family.scanInsecure":
        "Камера работает только по защищённому соединению (HTTPS).",
    "gamif.family.scanError":
        "Не удалось открыть камеру. Попробуйте снова.",
    "gamif.family.refreshLinks":
        "Обновить",
    "gamif.family.thinkingPlayed":
        "Сыграно игр для ума",
    "gamif.family.listSummary":
        "Сводка списка",
    "gamif.family.suggestionSummary":
        "Предложения игр",
    "gamif.family.suggestionPendingCount":
        "Ожидают",
    "gamif.family.suggestionPlayedCount":
        "Сыграны",
    "gamif.family.suggestionDismissedCount":
        "Отклонены",
    "gamif.family.parentInviteHint":
        "Включать ничего не нужно, чтобы пригласить: родитель ничего не публикует, а игрок включает до принятия.",
    "home.aboutLink":
        "Подробнее о Game9K →",
    "play.slowTitle":
        "Медленная загрузка. Попробовать игру полегче?",
    "play.roundDoneAsk":
        "Раунд окончен?",
    "result.title":
        "Раунд окончен",
    "result.score":
        "Этот раунд",
    "result.best":
        "Личный рекорд",
    "result.newBest":
        "Новый личный рекорд!",
    "result.overBest":
        "+{delta} к прошлому рекорду",
    "result.firstBest":
        "Ваш первый рекорд в этой игре",
    "result.noScore":
        "Эта игра пока не передаёт очки. Раунд всё равно засчитан.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Серия: {days} дн.",
    "result.playAgain":
        "Сыграть ещё",
    "result.challenge":
        "Бросить вызов другу",
    "result.share":
        "Поделиться",
    "result.close":
        "Закрыть",
    "result.offline":
        "Нет сети · синхронизируем при подключении",
    "result.linkCopied":
        "Ссылка скопирована",
    "result.challengeText":
        "Я набрал {score} очков в {game} на Game9K. Сможешь больше?",
    "result.shareText":
        "Играй в {game} прямо сейчас на Game9K, без установки.",
    "save.text":
        "Ваш прогресс сохранён на этом устройстве. Войдите, чтобы сохранить рекорды и серию на любом устройстве.",
    "save.signIn":
        "Войти",
    "save.later":
        "Позже",
    "save.done":
        "{count} раунд(ов) сохранено в аккаунте",
    "save.doneNoRounds":
        "Прогресс этого устройства теперь в вашем аккаунте",
    "gamif.event.ROUND_FINISHED":
        "Завершён раунд",
    "gamif.event.NEW_GAME_TRIED":
        "Новая игра",
    "gamif.event.PERSONAL_BEST":
        "Побит личный рекорд",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Ежедневное задание выполнено",
    "gamif.event.STREAK_MILESTONE":
        "Рубеж серии (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Повторная награда снята при объединении",
    "gamif.rules.cap":
        "до {cap} в день",
    "gamif.longestStreak":
        "Лучшая: {count} дн.",
    "gamif.restDayNote":
        "Один день отдыха в неделю автоматически и не прерывает серию.",
    "gamif.guestNote":
        "Вы играете как гость: прогресс сохранён на этом устройстве.",
    "badges.title":
        "Значки",
    "badges.next":
        "Далее: {target}",
    "badges.maxed":
        "Достигнут высший уровень",
    "badges.plans":
        "Значки планов тренировок",
    "badge.explorer.name":
        "Исследователь",
    "badge.explorer.desc":
        "Сыграйте в {target} разных игр",
    "badge.persistent.name":
        "Упорный",
    "badge.persistent.desc":
        "Держите серию {target} дн.",
    "badge.recorder.name":
        "Рекордсмен",
    "badge.recorder.desc":
        "Побейте {target} личных рекордов",
    "badge.guide.name":
        "Проводник",
    "badge.guide.desc":
        "{target} приглашённых друзей вернулись в другой день",
    "daily.title":
        "Задание дня",
    "daily.subtitle":
        "Каждый день одна игра и небольшая цель. Выполните: +20 XP и серия продолжается.",
    "daily.goal.ROUNDS":
        "Сыграйте {target} раунда в {game}",
    "daily.goal.PLAY_MINUTES":
        "Играйте в {game} {target} минут",
    "daily.goal.SCORE":
        "Наберите {target} очков в {game}",
    "daily.reward":
        "+20 XP за выполнение",
    "daily.play":
        "Играть",
    "daily.done":
        "Выполнено сегодня",
    "daily.progressRounds":
        "{n}/{target} раундов",
    "daily.progressMinutes":
        "{n}/{target} мин",
    "daily.progressScore":
        "Лучшее сегодня: {n}",
    "daily.none":
        "Сегодня задания пока нет. Загляните позже.",
    "daily.week":
        "Последние 7 дней",
    "daily.syncNote":
        "Прогресс обновляется через несколько секунд после раунда.",
    "daily.reminder":
        "Сегодня вы ещё не играли. Один раунд сохранит серию в {days} дн.",
    "daily.reminderStart":
        "Задание дня ждёт вас.",
    "daily.dismiss":
        "Скрыть",
    "daily.open":
        "Открыть задание",
    "nav.daily":
        "Задание",
    "skill.MEMORY":
        "Память",
    "skill.LOGIC":
        "Логика",
    "skill.REFLEX":
        "Реакция",
    "skill.LANGUAGE":
        "Язык",
    "skill.MATH":
        "Математика",
    "skill.CREATIVITY":
        "Креативность",
    "home.shelf.continue":
        "Продолжить",
    "home.shelf.quick":
        "Отдых на 5 минут",
    "home.shelf.quickSub":
        "Сразу в игру: раунд занимает пару минут.",
    "home.shelf.brain":
        "Память и логика",
    "home.shelf.brainSub":
        "Головоломки, пары, маджонг и числа.",
    "home.shelf.friends":
        "Играйте с друзьями",
    "home.shelf.friendsSub":
        "Есть счёт — бросьте вызов друзьям.",
    "home.shelf.fresh":
        "Новинки",
    "home.shelf.freshSub":
        "На пробе 30 дней — ваша игра поможет решить.",
    "home.categories":
        "По жанрам",
    "home.allGames":
        "Все игры",
    "home.awaited":
        "Ожидаемые игры",
    "share.title":
        "Поделиться",
    "share.titleChallenge":
        "Бросить вызов друзьям",
    "share.close":
        "Закрыть",
    "share.copiedZalo":
        "Ссылка скопирована. Вставьте её в чат Zalo.",
    "share.copiedMessenger":
        "Ссылка скопирована. Вставьте её в Messenger.",
    "share.copiedTiktok":
        "Ссылка скопирована. Вставьте её в сообщение TikTok.",
    "share.failed":
        "Не удалось создать ссылку. Попробуйте ещё раз.",
    "share.resultText":
        "Я только что набрал {score} в {game} на Game9K.",
    "landing.opening":
        "Открываем {game}…",
    "landing.openingHome":
        "Открываем Game9K…",
    "landing.open":
        "Открыть",
    "landing.unknown":
        "Ссылка больше не действует, но игры по-прежнему здесь.",
    "landing.home":
        "На главную",
    "challenge.title":
        "Вызов",
    "challenge.friend":
        "Ваш друг",
    "challenge.headline":
        "{name} набрал {score} в {game}. Сможете лучше?",
    "challenge.lowerBetter":
        "В этой игре чем меньше, тем лучше.",
    "challenge.accept":
        "Принять вызов",
    "challenge.expired":
        "Срок вызова истёк.",
    "challenge.playGame":
        "Играть в эту игру",
    "challenge.daysLeft":
        "Осталось {days} дн.",
    "challenge.yourBest":
        "Ваш лучший: {score}",
    "challenge.beaten":
        "Вы обошли {name}!",
    "challenge.behind":
        "Осталось {n} очков.",
    "challenge.rematch":
        "Ответный вызов",
    "challenge.own":
        "Это ваш вызов. Отправьте ссылку друзьям.",
    "challenge.target":
        "Нужно побить: {score}",
    "challenge.accepted":
        "Вызов принят. Засчитываются все раунды за 7 дней.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Копировать ссылку",
    "sheet.more":
        "Ещё…",
    "sheet.copied":
        "Ссылка скопирована.",
    "challenge.beatenAnon":
        "Вы побили счёт вызова!",
    "mych.title":
        "Мои вызовы",
    "mych.sent":
        "Отправленные",
    "mych.taken":
        "Принятые",
    "mych.empty":
        "Вызовов пока нет. Сыграйте в игру со счётом и нажмите «Бросить вызов».",
    "mych.stats":
        "{n} приняли · {b} обошли",
    "mych.guestNote":
        "Это вызовы с этого устройства. Войдите, чтобы сохранить их везде.",
    "mych.open":
        "Открыть",
    "mych.expired":
        "Истёк",
    "mych.notPlayed":
        "Ещё не сыграно",
    "signIn.zalo":
        "Войти через Zalo",
    "signIn.tagline":
        "Сохраняйте рекорды и серию дней на всех устройствах",
    "signIn.otherWays":
        "Другие способы",
    "signIn.guestNote":
        "Прогресс на этом устройстве перейдёт в ваш аккаунт.",
    "time.warnGame":
        "Осталось {minutes} мин для этой игры сегодня",
    "time.warnDay":
        "На сегодня осталось {minutes} мин",
    "time.ok":
        "Понятно",
    "time.hitTitle":
        "На сегодня хватит",
    "time.hitGame":
        "Сегодня вы играли в эту игру 60 минут. До завтра!",
    "time.hitDay":
        "Сегодня вы играли в Game9K 180 минут. До завтра!",
    "time.ageTitle":
        "Эта игра для игроков старше 18 лет",
    "time.ageBlocked":
        "Попробуйте другую игру на главной.",
    "time.seeToday":
        "Время игры",
    "time.breakTitle":
        "Небольшой перерыв?",
    "time.breakText":
        "Вы играете 60 минут подряд. Встаньте, выпейте воды, дайте отдых глазам и возвращайтесь.",
    "time.breakContinue":
        "Продолжить",
    "time.title":
        "Время игры",
    "time.allDevices":
        "Учитываются все устройства, где вы вошли.",
    "time.thisDevice":
        "Учитывается это устройство. Войдите, чтобы объединить все.",
    "time.today":
        "Сегодня",
    "time.week":
        "Последние 7 дней",
    "time.minutes":
        "{n} мин",
    "time.none":
        "Сегодня вы ещё не играли.",
    "time.minorRule":
        "Аккаунты младше 18: до 60 минут на игру и 180 минут в день (Указ 147).",
    "age.title":
        "В каком году вы родились?",
    "age.why":
        "Game9K нужен год рождения, чтобы применять правила времени игры для младше 18. Мы не спрашиваем день и месяц и никому его не показываем.",
    "age.yearLabel":
        "Год рождения",
    "age.pick":
        "Выберите год",
    "age.minorNote":
        "У аккаунта будет лимит 60 минут на игру и 180 минут в день, профиль останется закрытым.",
    "age.confirm":
        "Подтвердить",
    "age.changeRule":
        "Год рождения можно менять раз в 30 дней на странице «Время игры».",
    "age.adminRule":
        "Изменение на старше 18 требует одобрения администратора.",
    "age.failed":
        "Не удалось сохранить. Попробуйте ещё раз.",
    "age.save":
        "Сохранить",
    "age.saved":
        "Сохранено.",
    "age.pendingAdmin":
        "Запрос отправлен. Администратор скоро его рассмотрит.",
    "age.pendingYear":
        "Ожидает одобрения: {year}.",
    "age.tooSoon":
        "Вы недавно меняли. Снова можно с {date}.",
    "friends.title":
        "Группы друзей",
    "friends.subtitle":
        "Соревнуйтесь за XP каждую неделю с друзьями и семьёй. Без чата, время игры никто не видит.",
    "friends.signInText":
        "Войдите, чтобы создать группу или вступить в неё.",
    "friends.members":
        "Участников: {n}",
    "friends.paused":
        "обмен приостановлен",
    "friends.empty":
        "Вы пока не в группе. Создайте её или введите код друга.",
    "friends.nickname":
        "Ник в группе",
    "friends.nicknameHint":
        "например: Мия",
    "friends.privacy":
        "Группа видит только ник, серию, XP за неделю и закреплённый рекорд.",
    "friends.joinTitle":
        "Вступить по коду",
    "friends.code":
        "Код приглашения",
    "friends.join":
        "Вступить",
    "friends.previewLine":
        "Группа «{name}» · {n}",
    "friends.createTitle":
        "Создать группу",
    "friends.groupName":
        "Название группы",
    "friends.groupNameHint":
        "например: 10А",
    "friends.create":
        "Создать",
    "friends.err.tooMany":
        "Можно состоять максимум в 5 группах. Сначала выйдите из одной.",
    "friends.err.full":
        "В группе уже 50 человек, мест нет.",
    "friends.err.invite":
        "Код неверный, истёк или отозван.",
    "friends.err.name":
        "Введите название и ник.",
    "friends.err.notMember":
        "Вы не в этой группе.",
    "friends.err.slow":
        "Не так быстро, попробуйте снова.",
    "friends.err.generic":
        "Что-то пошло не так. Попробуйте снова.",
    "friends.back":
        "Группы",
    "friends.weekNote":
        "Неделя начинается с понедельника",
    "friends.board":
        "XP за неделю",
    "friends.owner":
        "владелец",
    "friends.you":
        "вы",
    "friends.pausedOther":
        "Обмен приостановлен",
    "friends.streak":
        "🔥 {n} дн.",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Пригласить",
    "friends.inviteRule":
        "Код действует 24 часа и до 49 раз. Можно отозвать в любой момент.",
    "friends.qrLabel":
        "Сканируйте, чтобы вступить",
    "friends.expires":
        "Истекает {time}",
    "friends.copyLink":
        "Скопировать ссылку",
    "friends.newCode":
        "Новый код",
    "friends.inviteLine":
        "Код: {used}/{max} · истекает {time}",
    "friends.revoke":
        "Отозвать",
    "friends.mySettings":
        "Ваши настройки",
    "friends.pauseLabel":
        "Приостановить показ XP, серии и рекордов этой группе",
    "friends.leave":
        "Выйти из группы",
    "friends.leaveAsk":
        "Выйти из группы?",
    "friends.leaveOwner":
        "Выйти? Группа перейдёт самому раннему участнику.",
    "friends.leaveLast":
        "Вы последний участник. Выход удалит группу. Продолжить?",
    "nav.friends":
        "Друзья",
    "play.hiddenTitle":
        "Игра временно скрыта",
    "play.hiddenText":
        "Игра на проверке и пока недоступна на Game9K. Попробуйте другую.",
    "play.hiddenSuggest":
        "Вам может понравиться",
    "games.sortBy":
        "Сортировка",
    "games.sortQ":
        "Качество",
    "games.sortNew":
        "Новые",
    "games.sortPopular":
        "Популярное за неделю",
    "skills.title":
        "Профиль навыков",
    "skills.intro":
        "Каждую неделю ваши рекорды сравниваются со всеми, кто играл в те же игры за последние 28 дней, по шкале 0–100. Общего балла нет.",
    "skills.thisDevice":
        "Профиль этого устройства. Войдите, чтобы сохранить его везде.",
    "skills.playMore":
        "Играйте больше, чтобы увидеть",
    "skills.latest":
        "Последняя неделя",
    "skills.week":
        "Неделя {date}",
    "skills.noScore":
        "Нет балла",
    "skills.table":
        "Показать таблицей",
    "skills.weekCol":
        "Неделя",
    "skills.practiceTitle":
        "Тренируйте: {skill}",
    "skills.practiceIntro":
        "Сейчас это ваш самый слабый навык. Попробуйте план из 3 этапов или новую игру:",
    "skills.planCta":
        "План: {skill}",
    "skills.empty":
        "Пока нет баллов. Они считаются каждую ночь, когда вы сыграете хотя бы 3 раунда игр с навыком за неделю.",
    "skills.offline":
        "Не удалось загрузить профиль. Попробуйте позже.",
    "skills.chartLabel":
        "{skill}: баллы за 12 недель",
    "nav.skills":
        "Навыки",
    "recap.title":
        "Итоги",
    "recap.weekTitle":
        "Неделя {from} – {to}",
    "recap.weekEmpty":
        "На прошлой неделе вы не играли. Ждём на этой!",
    "recap.rounds":
        "раундов",
    "recap.minutes":
        "минут игры",
    "recap.days":
        "дней игры",
    "recap.records":
        "новых рекордов",
    "recap.newGames":
        "новых игр",
    "recap.streak":
        "дней серии сейчас",
    "recap.topGame":
        "Чаще всего",
    "recap.improved":
        "Больше всего вырос: {skill} (+{n})",
    "recap.yearTitle":
        "Ваш {year} год",
    "recap.yearOpen":
        "Открыто до 15 февраля — как раз к Тету.",
    "recap.gamesPlayed":
        "игр сыграно",
    "recap.longest":
        "самая длинная серия (дней)",
    "recap.topGames":
        "Самые любимые игры",
    "recap.topSkill":
        "Сильный навык: {skill}",
    "recap.cardAlt":
        "Карточка итогов {year}",
    "recap.download":
        "Скачать изображение",
    "recap.share":
        "Поделиться",
    "recap.shareText":
        "Мой {year} в Game9K: {rounds} раундов, {games} игр. А у вас?",
    "recap.publicNote":
        "В изображении нет времени игры и баллов навыков.",
    "recap.signInToShare":
        "Войдите, чтобы поделиться итогами года.",
    "quality.trial":
        "На пробе",
    "quality.badgeLabel":
        "Оценка качества {q}. Почему игра на полке",
    "quality.trialLabel":
        "Игра на пробе. Почему она на полке",
    "quality.sheetTitle":
        "Почему эта игра на полке",
    "quality.sheetIntro":
        "Q (0–100) считается каждую ночь по тому, как люди играли в эту игру за 28 дней, в сравнении со всем каталогом.",
    "quality.trialBody":
        "У этой игры меньше 200 сессий за 28 дней — для Q мало. На пробе она проходит те же юридические, защитные и технические проверки, что и все.",
    "quality.E":
        "Вовлечённость",
    "quality.D":
        "Саморазвитие",
    "quality.S":
        "Общение и репосты",
    "quality.T":
        "Техника",
    "quality.P":
        "Качество и веселье",
    "quality.M":
        "Экономика",
    "quality.E.hint":
        "Время и раунды на игрока, возврат на след. день",
    "quality.S.hint":
        "Репосты на 1000 сессий, карточки результата",
    "quality.P.hint":
        "Оценка отборочной комиссии",
    "quality.neutral":
        "Пока не измеряется: нейтральное значение",
    "quality.weight":
        "вес {w}%",
    "quality.close":
        "Закрыть",
    "reminder.label":
        "Напоминание о задании дня",
    "reminder.help":
        "С 19:00, если вы сегодня не играли, в приложении появится короткая подсказка. Без писем и пушей. Хранится на этом устройстве.",
    "reminder.off":
        "Отключить",
    "pin.add":
        "Закрепить рекорд",
    "pin.remove":
        "Открепить",
    "pin.done":
        "Закреплено в профиле.",
    "pin.limit":
        "Уже закреплено 3 игры. Сначала открепите одну.",
    "pin.noRecord":
        "Рекорд ещё не синхронизирован. Попробуйте чуть позже.",
    "pin.error":
        "Не удалось закрепить. Попробуйте позже.",
    "profile.highlights":
        "Достижения",
    "profile.level":
        "Уровень",
    "profile.longestStreak":
        "самая длинная серия (дней)",
    "profile.gamesPlayed":
        "игр сыграно",
    "profile.pinned":
        "Закреплённые рекорды",
    "profile.points":
        "{n} очков",
    "play.removedTitle":
        "Игра удалена",
    "play.removedText":
        "На Game9K нет карточных игр и игр с элементами азарта. Попробуйте другую.",
    "play.showMore":
        "Показать ещё",
    "event.xmas.title":
        "Рождество 2026",
    "event.xmas.subtitle":
        "14 дней, каждый день — зимняя игра, с 18 по 31 декабря. Играйте с группой друзей и получите значок «Рождество 2026».",
    "event.phase.upcoming":
        "Начнётся через {n} дн.",
    "event.phase.live":
        "Идёт сейчас",
    "event.phase.ended":
        "Завершено",
    "event.today":
        "Задание дня",
    "event.todayDone":
        "Готово! +100 очков события. До завтра.",
    "event.calendar":
        "Календарь на 14 дней",
    "event.locked":
        "Ещё закрыто",
    "event.points":
        "{n} очк.",
    "event.myScore":
        "Ваши очки",
    "event.daysDone":
        "Выполнено дней: {n}/{total}",
    "event.badgeProgress":
        "Выполните задание {target} дней, чтобы получить значок «Рождество 2026»",
    "event.badgeEarned":
        "Вы получили значок «Рождество 2026»",
    "event.rules.title":
        "Как начисляются очки",
    "event.rules.challenge":
        "Выполните задание дня: +100 очков",
    "event.rules.rounds":
        "Каждый раунд за день: +10 очков, не более +50 в день",
    "event.rules.fair":
        "Без призов, без оплаты, без ставок. Очки нужны только для сравнения с группой друзей.",
    "event.boards":
        "Таблицы групп друзей",
    "event.boards.signIn":
        "Войдите, чтобы увидеть таблицу с группами друзей",
    "event.boards.empty":
        "Вы ещё не в группе друзей. Создайте её и пригласите друзей.",
    "event.boards.create":
        "Создать группу",
    "event.boards.paused":
        "Показ приостановлен",
    "event.boards.you":
        "вы",
    "event.banner.upcoming":
        "Рождество 2026 через {n} дн.: 14 дней, 14 зимних игр",
    "event.banner.live":
        "Рождество 2026 идёт: день {day}/{total}",
    "event.banner.cta":
        "К событию",
    "event.ended.note":
        "Событие завершилось. Спасибо, что играли в Game9K!",
    "event.error":
        "Не удалось загрузить событие. Попробуйте через несколько минут.",
    "badge.christmas2026.name":
        "Рождество 2026",
    "badge.christmas2026.desc":
        "Выполните задание {target} дней во время «Рождества 2026»",
    "adm.tabGrowth":
        "Рост",
    "growth.weekly":
        "K-фактор по неделям",
    "growth.kTarget":
        "Цель K, этап 1: {low}–{high}",
    "growth.week":
        "Неделя",
    "growth.active":
        "Активные игроки",
    "growth.shareClicks":
        "Отправки",
    "growth.invitesPerActive":
        "Приглашений на игрока",
    "growth.firstPlays":
        "Новые игроки по ссылке",
    "growth.conversion":
        "Конверсия",
    "growth.kStrict":
        "Строгий K",
    "growth.channels":
        "Воронка отправок по каналам (8 недель)",
    "growth.channel":
        "Канал",
    "growth.links":
        "Создано ссылок",
    "growth.opens":
        "Открытия",
    "growth.qualified":
        "Вернулись в другой день",
    "growth.retention":
        "Удержание D1 / D7 / D30",
    "growth.retentionNote":
        "Новые игроки за 90 дней; в скобках — сколько из них можно учитывать.",
    "growth.bySource":
        "По источнику",
    "growth.byGame":
        "По первой игре",
    "growth.source.link":
        "По ссылке",
    "growth.source.direct":
        "Напрямую",
    "growth.players":
        "Игроки",
    "growth.empty":
        "Данных пока нет.",
    "growth.error":
        "Не удалось загрузить данные о росте.",
    "reviewPrompt.text":
        "Вы сыграли в {game} 3 раза. Сколько звёзд поставите?",
    "reviewPrompt.guest":
        "Войдите, чтобы оценить игру и помочь другим выбрать.",
    "reviewPrompt.write":
        "Написать отзыв",
    "nav.pcConsole":
        "Игры для ПК/консолей",
    "pc.title":
        "Игры для ПК и консолей",
    "pc.lead":
        "Отмечайте игры для ПК и консолей, в которые играете или хотите сыграть, и сравнивайте цены перед покупкой.",
    "pc.searchPlaceholder":
        "Поиск игр для ПК/консолей…",
    "pc.popular":
        "Популярное сейчас",
    "gamepage.foldInfo":
        "Сведения",
    "gamepage.foldAbout":
        "Об игре",
    "gamepage.foldRelated":
        "Похожие игры",
    "roadmap.item.4.0.0.title":
        "Этап 1 · Играй сразу, расти, зови друзей",
    "roadmap.item.4.0.0.description":
        "Game9K для всех: открыл и играешь, видишь свой прогресс, зовёшь друзей одной ссылкой.",
    "roadmap.item.4.0.0.features.1":
        "Более 1500 мгновенных игр, отобранных по оценке качества Q",
    "roadmap.item.4.0.0.features.2":
        "Карточки результатов, рекорды и вызовы друзьям по ссылке",
    "roadmap.item.4.0.0.features.3":
        "Ежедневное испытание и серия дней с днями отдыха",
    "roadmap.item.4.0.0.features.4":
        "Уровни, опыт, значки и профиль из шести навыков",
    "roadmap.item.4.0.0.features.5":
        "Группы друзей: общие серии и таблицы лидеров",
    "roadmap.item.4.0.0.features.6":
        "Итоги недели и года с карточкой для публикации",
    "roadmap.item.4.0.0.features.7":
        "Вход через Zalo; прогресс гостя сохраняется при входе",
    "roadmap.item.4.0.0.features.8":
        "Рождественское событие 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Сначала Zalo; коэффициент K измеряется каждую неделю",
    "roadmap.item.4.0.0.improvements.2":
        "Ограничение времени игры для младше 18 на всех устройствах",
    "roadmap.item.4.0.0.improvements.3":
        "Аккуратнее на телефоне: нижние панели, аккордеоны, постепенная загрузка",
    "roadmap.item.4.0.0.fixes.1":
        "Удалены все карточные и азартные игры",
    "roadmap.item.5.0.0.title":
        "Этап 2 · Открыто для игровых студий",
    "roadmap.item.5.0.0.description":
        "Вьетнамские студии публикуют игры, видят статистику и зарабатывают; подписка Plus для тех, кто хочет поддержать.",
    "roadmap.item.5.0.0.features.1":
        "Портал студий: публикуйте игры, студии получают 65% дохода с трафика Game9K",
    "roadmap.item.5.0.0.features.2":
        "Панель студии и мягкий тест перед выходом на витрину",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: финансирование студий по этапам",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: без рекламы и с полной историей",
    "roadmap.item.5.0.0.features.5":
        "Push-напоминания о ежедневном испытании (по желанию)",
    "roadmap.item.5.0.0.improvements.1":
        "Комнаты для совместной игры по ссылке — после юридической проверки",
    "roadmap.item.6.0.0.title":
        "Этап 3 · Game9K для бизнеса",
    "roadmap.item.6.0.0.description":
        "Встраивание отобранного каталога в приложения партнёров (кошельки, банки, операторы).",
    "roadmap.item.6.0.0.features.1":
        "White-label-версия для первых 1–2 пилотных партнёров",
    "roadmap.item.6.0.0.features.2":
        "Публичная страница Game9K для бизнеса",
    "about.reasonsTitle":
        "10 причин играть на Game9K",
    "about.reason1Title":
        "Вьетнамский в основе",
    "about.reason1Text":
        "Интерфейс, поиск и справка на вьетнамском и ещё 11 языках.",
    "about.reason2Title":
        "Быстрые игры — в приоритете",
    "about.reason2Text":
        "Время загрузки измеряется и входит в оценку качества; медленные игры опускаются ниже.",
    "about.reason3Title":
        "Сначала — для телефона",
    "about.reason3Text":
        "Ничего не нужно устанавливать; страницы грузятся постепенно, крупные кнопки, формы снизу экрана.",
    "about.reason4Title":
        "Отобранная витрина с открытыми оценками",
    "about.reason4Text":
        "У каждой игры есть оценка Q — нажмите, чтобы узнать, почему её выбрали.",
    "about.reason5Title":
        "Видите свой рост",
    "about.reason5Text":
        "Уровни, рекорды, шесть навыков, серии и итоги года — по всем вашим играм.",
    "about.reason6Title":
        "Зовите друзей через Zalo",
    "about.reason6Text":
        "Отправьте карточку результата или ссылку-вызов; группы друзей делят серии и таблицы лидеров.",
    "about.reason7Title":
        "Испытание каждый день",
    "about.reason7Text":
        "Ежедневное испытание, серия с днями отдыха и сезонные события вроде Рождества.",
    "about.reason8Title":
        "В рамках закона Вьетнама",
    "about.reason8Text":
        "Ограничение времени для младше 18; без карточных и азартных игр.",
    "about.reason9Title":
        "Играйте сейчас, аккаунт потом",
    "about.reason9Text":
        "Прогресс хранится на устройстве; войдите через Zalo, чтобы он был на всех устройствах.",
    "about.reason10Title":
        "Прозрачно, без денег за клики",
    "about.reason10Text":
        "Формула отбора открыта; никаких денежных бонусов за приглашения и накрученных цифр.",
    "adm.tabCuration":
        "Отбор игр",
    "cur.shelf.FEATURED":
        "Избранное",
    "cur.shelf.SHELF":
        "На витрине",
    "cur.shelf.TRIAL":
        "На пробе",
    "cur.shelf.HIDDEN":
        "Скрыто",
    "cur.shelf.REMOVED":
        "Удалено",
    "cur.all":
        "Все",
    "cur.search":
        "Поиск по названию…",
    "cur.snapshot":
        "Q рассчитан {date}",
    "cur.loadError":
        "Не удалось загрузить список.",
    "cur.empty":
        "Нет подходящих игр.",
    "cur.page":
        "Страница {page}/{pages}",
    "cur.prev":
        "Назад",
    "cur.next":
        "Далее",
    "cur.sessions":
        "{n} загрузок / 28 дн.",
    "cur.colShelf":
        "Витрина",
    "cur.colAge":
        "Возраст",
    "cur.ageAll":
        "Для всех",
    "cur.colSkill1":
        "Основной навык",
    "cur.colSkill2":
        "Доп. навык",
    "cur.noSkill":
        "Нет",
    "cur.colPanel":
        "Оценка жюри P (0–100)",
    "cur.reason":
        "Причина (для команды модераторов)",
    "cur.save":
        "Сохранить",
    "cur.saved":
        "Сохранено",
    "cur.error":
        "Не удалось сохранить",
    "cur.reasonRequired":
        "Чтобы скрыть или удалить игру, укажите причину",
};

const ja: Catalogue = {
    "nav.home":
        "ホーム",
    "nav.search":
        "検索",
    "nav.openSearch":
        "検索を開く",
    "nav.closeSearch":
        "検索を閉じる",
    "nav.menu":
        "メニュー",
    "nav.searchPlaceholder":
        "ゲームを検索...",
    "nav.signIn":
        "ログイン",
    "nav.language":
        "言語",
    "nav.languageChange":
        "言語を変更",
    "theme.enableLight":
        "ライトモードを有効にする",
    "theme.enableDark":
        "ダークモードを有効にする",
    "footer.navigation":
        "ナビゲーション",
    "footer.legal":
        "法的情報",
    "footer.about":
        "概要",
    "footer.terms":
        "利用規約",
    "footer.privacy":
        "プライバシーポリシー",
    "footer.aboutGame9K":
        "Game9K について",
    "footer.roadmap":
        "ロードマップ",
    "footer.rights":
        "All rights reserved.",
    "footer.poweredBy":
        "ゲームデータの提供元",
    "home.title":
        "Game9K",
    "home.trending":
        "いま人気",
    "home.bestOf2024":
        "2026年のベスト",
    "home.recentlyReleased":
        "新着リリース",
    "home.comingSoon":
        "近日発売",
    "home.unavailableTitle":
        "ゲームカタログは一時的に利用できません",
    "home.unavailableText":
        "ゲームデータ提供元に接続できませんでした。サイトの他の部分は通常どおり動作しています — 数分後に再試行してください。",
    "games.none":
        "ゲームが見つかりません",
    "intro.subtitle":
        "**「プレイする価値あり」なゲームの to-do リスト**。すでに持っている、またはプレイ予定だけど、まだ始める時間もクリアする時間もないゲームをまとめます。**個人のライブラリを管理**し、どのゲームを先に、どれを後にプレイするかを決められるので、圧倒されたり見落としたりしません。**プレイ前やプレイ中**に使うのがおすすめ（進捗を記録：未着手、プレイ中、クリア済み、一時停止）。",
    "intro.joinGamers":
        "ゲーマーコミュニティに参加",
    "intro.openBacklog":
        "マイ to-do リストを開く",
    "intro.f1Title":
        "「プレイする価値あり」ゲームの to-do リスト",
    "intro.f1Text":
        "増え続けるゲームコレクションを簡単に整理",
    "intro.f2Title":
        "進捗を追跡",
    "intro.f2Text":
        "ゲームの歩みとクリア状況をモニタリング",
    "intro.f3Title":
        "ゲームを発見",
    "intro.f3Text":
        "充実したデータベースから次に夢中になるゲームを見つけよう",
    "intro.f4Title":
        "XPと家族",
    "intro.f4Text":
        "XPを獲得してレベルアップし、友達と家族で一緒にプレイ",
    "intro.f5Title":
        "プレイヤーとつながる",
    "intro.f5Text":
        "ゲーム体験をコミュニティと共有",
    "intro.f6Title":
        "ゲームレビュー",
    "intro.f6Text":
        "レビューを読んだり書いたりして、他のプレイヤーの判断を助けよう",
    "intro.gamesInDatabase":
        "アーケードゲーム",
    "intro.priceMonitoring":
        "いつでもどこでもプレイ",
    "intro.free":
        "無料",
    "intro.forever":
        "永久に",
    "signIn.title":
        "Game9K へようこそ",
    "signIn.join":
        "ゲーミングコミュニティに参加しましょう",
    "signIn.google":
        "Google でログイン",
    "signIn.discord":
        "Discord でログイン",
    "signIn.backHome":
        "ホームに戻る",
    "signIn.discordUnavailable":
        "Game9K では Discord がまだ設定されていません。Google でログインしてください。",
    "signIn.failed":
        "ログインに失敗しました。もう一度お試しください。",
    "signIn.moreSoon":
        "その他のログイン方法も近日公開予定です！",
    "signIn.featureProgress":
        "ゲームの進捗を追跡",
    "signIn.featureDiscover":
        "新しいゲームを発見",
    "signIn.featureShare":
        "ゲームの歩みを共有",
    "status.played":
        "クリア済み",
    "status.playing":
        "プレイ中",
    "status.dropped":
        "一時停止",
    "status.planToPlay":
        "未着手",
    "status.set":
        "次に設定：",
    "status.remove":
        "クリックしてステータスを解除",
    "search.title":
        "ゲームを検索",
    "search.placeholder":
        "ゲーム、ジャンル、テーマを検索...",
    "search.button":
        "検索",
    "search.resultsFor":
        "「{term}」の検索結果：{count} 件",
    "search.searchingFor":
        "「{term}」の結果をまだ検索中です",
    "search.filtersActive":
        "{count} 件のフィルターが有効",
    "search.filters":
        "フィルター",
    "search.openFilters":
        "フィルターを開く",
    "search.applyFilters":
        "フィルターを適用",
    "search.noResultsLine":
        "検索完了 — 「{term}」に合うゲームはまだありません",
    "search.noGamesTitle":
        "まだ結果がありません",
    "search.noGamesText":
        "「{term}」に合うゲームがありません。別のキーワードを試すか、フィルターを外してください。",
    "search.clear":
        "検索をクリア",
    "search.startTitle":
        "検索を始めましょう",
    "search.startText":
        "ゲーム名、ジャンル、テーマを入力して素晴らしいゲームを見つけましょう。",
    "filters.genres":
        "ジャンル",
    "filters.themes":
        "テーマ",
    "filters.platforms":
        "プラットフォーム",
    "filters.perspectives":
        "視点",
    "filters.gameModes":
        "ゲームモード",
    "profile.memberSince":
        "{date} からメンバー",
    "profile.allStatuses":
        "すべて",
    "profile.games":
        "ゲーム",
    "profile.reviews":
        "レビュー",
    "profile.searchPlaceholder":
        "ゲームを検索...",
    "profile.noGamesYetTitle":
        "まだゲームがありません",
    "profile.noGamesYetText":
        "このユーザーはまだコレクションにゲームを追加していません。",
    "profile.noGamesFoundTitle":
        "ゲームが見つかりません",
    "profile.noGamesFoundSearch":
        "{category} に「{term}」に一致するゲームはありません。",
    "profile.noGamesInCategory":
        "{category} にはまだゲームがありません。",
    "profile.loadingGames":
        "ゲームを読み込み中...",
    "profile.previous":
        "前へ",
    "profile.next":
        "次へ",
    "profile.pageOf":
        "{total} ページ中 {page} ページ",
    "profile.suspended":
        "アカウント停止中",
    "profile.suspendedText":
        "このユーザーは禁止されており、サイトにアクセスできません。",
    "profile.unknown":
        "不明",
    "settings.title":
        "プロフィール設定",
    "settings.displayName":
        "表示名",
    "settings.displayNamePlaceholder":
        "表示名を入力",
    "settings.displayNameHelp":
        "他のユーザーにはこの名前で表示されます",
    "settings.username":
        "ユーザー名",
    "settings.usernamePlaceholder":
        "ユーザー名を入力",
    "settings.usernameAvailable":
        "このユーザー名は使用できます",
    "settings.usernameTaken":
        "このユーザー名は既に使われています",
    "settings.usernameHelp":
        "3〜255 文字。使用できるのは英数字、アンダースコア（_）、ハイフン（-）のみです。スペースは使えません。",
    "settings.bio":
        "自己紹介",
    "settings.bioPlaceholder":
        "自己紹介を書いてみましょう...",
    "settings.bioCounter":
        "{count}/500 文字",
    "settings.publicProfile":
        "プロフィールを公開する",
    "settings.publicProfileHelp":
        "有効にすると、他のユーザーがあなたのプロフィールとゲームコレクションを閲覧できます",
    "settings.publicReviews":
        "すべてのレビューを公開する",
    "settings.publicReviewsHelp":
        "オンにすると、ゲームページに書いたレビューを他の人が読めるようになります。オフにすると、あなたと管理者だけが閲覧できます（上記のプロフィール設定とは独立しています）。",
    "settings.save":
        "変更を保存",
    "settings.saving":
        "保存中...",
    "settings.loading":
        "読み込み中...",
    "settings.updated":
        "プロフィールを更新しました！",
    "settings.updateFailed":
        "プロフィールの更新に失敗しました",
    "settings.updateError":
        "プロフィールの更新中にエラーが発生しました",
    "settings.invalidUsername":
        "ユーザー名の形式が正しくありません",
    "settings.invalidResponse":
        "サーバーエラー：応答の形式が正しくありません",
    "error.title":
        "問題が発生しました！",
    "error.text":
        "予期しないエラーが発生しました：{name}",
    "error.retry":
        "再試行",
    "error.or":
        "または",
    "error.home":
        "ホームに戻る",
    "notFound.title":
        "404 - ページが見つかりません",
    "notFound.text":
        "申し訳ありません。お探しのページは見つかりませんでした。",
    "roadmap.title":
        "Game9K ロードマップ",
    "roadmap.subtitle":
        "時系列のアップデートで Game9K の進化を追いかけましょう。最初のリリースから今後の機能まで。",
    "roadmap.statusCompleted":
        "完了",
    "roadmap.statusInProgress":
        "進行中",
    "roadmap.statusPlanned":
        "予定",
    "roadmap.categoryMajor":
        "メジャー",
    "roadmap.categoryMinor":
        "マイナー",
    "roadmap.categoryPatch":
        "パッチ",
    "roadmap.newFeatures":
        "新機能",
    "roadmap.improvements":
        "改善",
    "roadmap.fixes":
        "修正",
    "roadmap.contribute":
        "Game9K の開発に貢献しませんか？",
    "roadmap.item.3.0.0.title":
        "今後の機能",
    "roadmap.item.3.0.0.description":
        "次のメジャーバージョンで予定している機能。",
    "roadmap.item.3.0.0.features.1":
        "ソーシャル機能とフレンドシステム",
    "roadmap.item.3.0.0.features.2":
        "「プレイする価値あり」ゲームの to-do リストをエクスポート",
    "roadmap.item.3.0.0.features.3":
        "カスタム実績システム",
    "roadmap.item.3.0.0.features.4":
        "より多くのゲームプラットフォームとの連携",
    "roadmap.item.3.0.0.features.5":
        "高度なゲーム分析と統計",
    "roadmap.item.3.0.0.features.6":
        "カスタムタグシステム",
    "roadmap.item.3.0.0.features.7":
        "好みに合わせたゲームのおすすめ",
    "roadmap.item.3.0.0.features.8":
        "XP/HP と連続記録のシステム（ゲーミフィケーション）",
    "roadmap.item.3.0.0.features.9":
        "ファミリーコーナー：プレイヤーの進捗を保護者が見守るビュー",
    "roadmap.item.3.0.0.improvements.1":
        "よりパーソナルなユーザーダッシュボード",
    "roadmap.item.3.0.0.improvements.2":
        "モバイルでの体験を改善",
    "roadmap.item.3.0.0.improvements.3":
        "高度な絞り込みと検索",
    "roadmap.item.2.0.0.title":
        "プラットフォーム全面リニューアル",
    "roadmap.item.2.0.0.description":
        "モダンなデザインへの全面刷新と機能拡張、ユーザー管理とレビュー機能を整備。",
    "roadmap.item.2.0.0.features.1":
        "モダンな UI への全面的なデザイン刷新",
    "roadmap.item.2.0.0.features.2":
        "テキストと 1〜5 つ星評価に対応したレビュー機能",
    "roadmap.item.2.0.0.features.3":
        "管理者向けダッシュボード",
    "roadmap.item.2.0.0.features.4":
        "レビューとプロフィールの通報機能",
    "roadmap.item.2.0.0.features.5":
        "新しいログイン方法：Discord と Steam",
    "roadmap.item.2.0.0.features.6":
        "自己紹介とプライバシー設定を備えたプロフィール",
    "roadmap.item.2.0.0.features.7":
        "プロフィールの公開・非公開設定",
    "roadmap.item.2.0.0.features.8":
        "プロフィールでのレビュー履歴の表示",
    "roadmap.item.2.0.0.features.9":
        "通報対応のための管理者チケット",
    "roadmap.item.2.0.0.features.10":
        "ユーザーの利用停止・凍結機能",
    "roadmap.item.2.0.0.features.11":
        "利用規約とプライバシーポリシーの更新",
    "roadmap.item.2.0.0.features.12":
        "進化を追える新しいロードマップページ",
    "roadmap.item.2.0.0.improvements.1":
        "to-do リストを簡素化し 4 つの状態のみに",
    "roadmap.item.2.0.0.improvements.2":
        "ゲームの状態をより少ない手順で選択",
    "roadmap.item.2.0.0.improvements.3":
        "ゲームページを開かずカードから状態を変更",
    "roadmap.item.2.0.0.improvements.4":
        "編集項目を増やしたプロフィールの刷新",
    "roadmap.item.2.0.0.improvements.5":
        "初めての人にやさしいホームページ",
    "roadmap.item.2.0.0.improvements.6":
        "ナビゲーションと使い勝手の改善",
    "roadmap.item.2.0.0.improvements.7":
        "モバイル表示の最適化",
    "roadmap.item.2.0.0.improvements.8":
        "パフォーマンスと読み込み時間の最適化",
    "roadmap.item.2.0.0.fixes.1":
        "UI のさまざまな不整合を修正",
    "roadmap.item.2.0.0.fixes.2":
        "ログインの例外ケースを修正",
    "roadmap.item.2.0.0.fixes.3":
        "エラー処理とメッセージを改善",
    "roadmap.item.2.0.0.fixes.4":
        "データベースの最適化",
    "roadmap.item.1.0.0.title":
        "リアルタイム価格比較のリリース",
    "roadmap.item.1.0.0.description":
        "リアルタイムの価格比較と使い勝手の大幅な改善を備えた正式版。",
    "roadmap.item.1.0.0.features.1":
        "リアルタイム価格比較システム",
    "roadmap.item.1.0.0.features.2":
        "成功・エラーの通知",
    "roadmap.item.1.0.0.features.3":
        "デフォルトのユーザー画像",
    "roadmap.item.1.0.0.features.4":
        "サーバー側でのユーザーデータ取得",
    "roadmap.item.1.0.0.improvements.1":
        "ゲーム状態の更新ウィンドウを改善",
    "roadmap.item.1.0.0.improvements.2":
        "プロフィールページとユーザーメニューの改善",
    "roadmap.item.1.0.0.improvements.3":
        "サーバー側取得によるパフォーマンス最適化",
    "roadmap.item.1.0.0.fixes.1":
        "不要なファイルの整理",
    "roadmap.item.1.0.0.fixes.2":
        "UI とレスポンシブ表示の修正",
    "roadmap.item.beta-6.title":
        "法務とポリシー",
    "roadmap.item.beta-6.description":
        "法務ページとプライバシーポリシーを追加。",
    "roadmap.item.beta-6.features.1":
        "利用規約",
    "roadmap.item.beta-6.features.2":
        "プライバシーポリシー",
    "roadmap.item.beta-6.features.3":
        "フッターの開発者情報",
    "roadmap.item.beta-6.improvements.1":
        "法務ページのナビゲーションを整理",
    "roadmap.item.beta-6.improvements.2":
        "フッター情報の充実",
    "roadmap.item.beta-5.title":
        "ゲーム管理システム",
    "roadmap.item.beta-5.description":
        "ゲームの状態管理システムを実装。",
    "roadmap.item.beta-5.features.1":
        "ユーザーごとのゲーム状態を取得する API",
    "roadmap.item.beta-5.features.2":
        "ゲーム一覧への IGDB データ連携",
    "roadmap.item.beta-5.features.3":
        "再利用可能なゲームカード",
    "roadmap.item.beta-5.features.4":
        "ゲーム一覧のページネーション",
    "roadmap.item.beta-5.improvements.1":
        "レート制限を最適化（毎分 60 リクエスト）",
    "roadmap.item.beta-5.improvements.2":
        "コンポーネント構成の整理",
    "roadmap.item.beta-5.fixes.1":
        "デプロイと画像設定の修正",
    "roadmap.item.beta-5.fixes.2":
        "データベースクエリの最適化",
    "roadmap.item.beta-4.title":
        "ユーザープロフィールシステム",
    "roadmap.item.beta-4.description":
        "ユーザープロフィール機能を実装。",
    "roadmap.item.beta-4.features.1":
        "プロフィールページ",
    "roadmap.item.beta-4.features.2":
        "ユニークなユーザー名の仕組み",
    "roadmap.item.beta-4.features.3":
        "パーソナライズされたホーム",
    "roadmap.item.beta-4.features.4":
        "ユーザー設定ページ",
    "roadmap.item.beta-4.improvements.1":
        "ログイン画面の改善",
    "roadmap.item.beta-4.improvements.2":
        "より使いやすいナビゲーション",
    "roadmap.item.beta-4.fixes.1":
        "設定ページのビルド修正",
    "roadmap.item.beta-4.fixes.2":
        "すべてのルートでのログイン確認",
    "roadmap.item.beta-3.title":
        "Prisma への移行",
    "roadmap.item.beta-3.description":
        "データベースを Prisma ORM へ全面移行。",
    "roadmap.item.beta-3.features.1":
        "Prisma ORM の完全な導入",
    "roadmap.item.beta-3.features.2":
        "最適化されたデータベーススキーマ",
    "roadmap.item.beta-3.features.3":
        "Prisma を使った NextAuth.js アダプター",
    "roadmap.item.beta-3.improvements.1":
        "データベース接続の管理を改善",
    "roadmap.item.beta-3.improvements.2":
        "パフォーマンスのためのクエリ最適化",
    "roadmap.item.beta-3.fixes.1":
        "Prisma のデプロイ問題を修正",
    "roadmap.item.beta-3.fixes.2":
        "API でのログイン確認",
    "roadmap.item.beta-2.title":
        "パフォーマンスと UI の改善",
    "roadmap.item.beta-2.description":
        "パフォーマンスの最適化と UI の改善。",
    "roadmap.item.beta-2.improvements.1":
        "img タグを Next.js Image に置き換え",
    "roadmap.item.beta-2.improvements.2":
        "空の結果表示コンポーネントを改善",
    "roadmap.item.beta-2.improvements.3":
        "データベース接続の最適化",
    "roadmap.item.beta-2.fixes.1":
        "デプロイと IGDB プロキシ設定の修正",
    "roadmap.item.beta-2.fixes.2":
        "ウィンドウ内の状態の自動入力",
    "roadmap.item.beta-1.title":
        "最初のベータ版",
    "roadmap.item.beta-1.description":
        "基本的なログインとナビゲーションを備えた Game9K 最初のベータ版。",
    "roadmap.item.beta-1.features.1":
        "Google OAuth による基本ログイン",
    "roadmap.item.beta-1.features.2":
        "レスポンシブなナビゲーションバー",
    "roadmap.item.beta-1.features.3":
        "IGDB API と連携したゲーム検索",
    "roadmap.item.beta-1.features.4":
        "ゲーム詳細ページ",
    "roadmap.item.beta-1.features.5":
        "ゲーム状態の更新機能",
    "about.title":
        "Game9K について",
    "about.subtitle":
        "みんなのためのすぐ遊べるゲームポータル：開いて遊び、上達を実感し、友だちを誘おう。",
    "about.missionTitle":
        "私たちの使命",
    "about.missionP1":
        "Game9K は最高のウェブゲームを厳選。スマホでもPCでも、インストール不要・アカウント不要ですぐ遊べます。",
    "about.missionP2":
        "1回1回が記録に：記録、連続日数、スキルはすべてのゲームで積み上がり、リンク一つで友だちを誘えます。",
    "about.communityTitle":
        "コミュニティ主導",
    "about.communityP1":
        "しかし Game9K は単なる個人用トラッカーではありません。プレイヤーがプレイヤーのために作った、コミュニティ主導のプラットフォームです。",
    "about.communityP2":
        "新しいタイトルを探すのも、今のコレクションを分類するのも、友達とゲームリストを共有するのも、Game9K にお任せください。私たちの目標はプレイヤーをつなぎ、体験を共有し新しい体験を見つけられる場をつくることです。",
    "about.offerTitle":
        "提供しているもの",
    "about.offer1Title":
        "ゲーム管理",
    "about.offer1Text":
        "カスタムステータス、進捗の記録、自分だけのカテゴリでゲームコレクションを整理できます。",
    "about.offer2Title":
        "発見",
    "about.offer2Text":
        "高度な検索フィルター、話題のタイトル、パーソナライズされたおすすめで数千のゲームを探せます。",
    "about.offer3Title":
        "コミュニティ",
    "about.offer3Text":
        "他のプレイヤーとつながり、ゲームの歩みを共有し、コミュニティ機能で新しいタイトルを見つけましょう。",
    "about.offer4Title":
        "クロスプラットフォーム",
    "about.offer4Text":
        "あらゆるデバイスで動くレスポンシブデザインなので、どこからでもゲームライブラリにアクセスできます。",
    "about.futureTitle":
        "これから",
    "about.futureP1":
        "次は、ベトナムのゲームスタジオに開放します。ゲームを投稿し、実際の数値を見て、収益の大部分を受け取れます。",
    "about.futureP2":
        "計画の全体はロードマップのページにあります。楽しく遊んでね！",
    "about.contactTitle":
        "お問い合わせ",
    "about.contactText":
        "提案や感想、ただ挨拶したいだけでも大歓迎です。ぜひお聞かせください！",
    "about.contactButton":
        "お問い合わせ",
    "nav.profile":
        "プロフィール",
    "nav.settings":
        "設定",
    "nav.adminPanel":
        "管理パネル",
    "nav.logout":
        "ログアウト",
    "settings.steamAccount":
        "Steam アカウント",
    "settings.steamLinked":
        "Steam を連携しました。",
    "settings.steamNotLinkedText":
        "Steam アカウントを連携すると、Steam でログインでき、関連機能を利用できます。",
    "settings.steamLink":
        "Steam を連携",
    "settings.steamUnlink":
        "Steam の連携を解除",
    "settings.steamUnlinked":
        "Steam の連携を解除しました。",
    "settings.steamLinkFailed":
        "Steam アカウントの連携に失敗しました。",
    "settings.steamLinkError":
        "Steam の連携中に予期しないエラーが発生しました。",
    "settings.steamUnlinkFailed":
        "Steam の連携解除に失敗しました。",
    "settings.steamUnlinkError":
        "Steam の連携解除中に予期しないエラーが発生しました。",
    "settings.steamAlreadyLinked":
        "この Steam アカウントは既に別のアカウントに連携されています。",
    "gameinfo.ratings":
        "評価",
    "gameinfo.igdbCommunity":
        "IGDB コミュニティ",
    "gameinfo.igdbCritics":
        "IGDB レビュー",
    "gameinfo.igdbRating":
        "IGDB 評価",
    "gameinfo.userReviews":
        "プレイヤーのレビュー",
    "gameinfo.gameDetails":
        "ゲーム詳細",
    "gameinfo.genres":
        "ジャンル",
    "gameinfo.themes":
        "テーマ",
    "gameinfo.perspective":
        "視点",
    "gameinfo.gameModes":
        "ゲームモード",
    "gameinfo.releaseDate":
        "発売日",
    "gameinfo.platforms":
        "プラットフォーム",
    "gameinfo.languageSupport":
        "対応言語",
    "gameinfo.filterLanguages":
        "言語を絞り込む...",
    "gameinfo.noLanguages":
        "言語が見つかりません。",
    "gameinfo.involvedCompanies":
        "関与企業",
    "gameinfo.developer":
        "開発",
    "gameinfo.porting":
        "移植",
    "gameinfo.publisher":
        "販売",
    "gameinfo.supporting":
        "協力",
    "gameinfo.shareThisGame":
        "このゲームを共有",
    "gamepage.summary":
        "概要",
    "gamepage.story":
        "ストーリー",
    "gamepage.bestDeals":
        "おすすめセール",
    "gamepage.viewAllDeals":
        "{count} 件のセールをすべて見る",
    "gamepage.expandedGames":
        "拡張ゲーム",
    "gamepage.expansions":
        "拡張パック",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "バンドル",
    "gamepage.remakes":
        "リメイク",
    "gamepage.remasters":
        "リマスター",
    "gamepage.parentGame":
        "原作ゲーム",
    "gamepage.standaloneExpansions":
        "独立拡張",
    "gamepage.forks":
        "派生作品",
    "gamepage.similarGames":
        "類似ゲーム",
    "reviews.title":
        "レビュー",
    "reviews.count":
        "このゲームのレビュー {count} 件",
    "reviews.write":
        "レビューを書く",
    "reviews.loginToWrite":
        "ログインしてレビューを書く",
    "reviews.emptyTitle":
        "最初のレビューを書いてみましょう！",
    "reviews.emptyText":
        "感想を共有して、他のプレイヤーがこのゲームを見つける手助けをしましょう。",
    "reviews.loadingTitle":
        "レビューを読み込み中",
    "reviews.loadingText":
        "最新のレビューを取得しています...",
    "reviews.errorTitle":
        "レビューの読み込みに失敗しました",
    "reviews.tryAgain":
        "再試行",
    "reviews.noneTitle":
        "まだレビューはありません",
    "reviews.noneText":
        "{username} はまだレビューを書いていません。",
    "reviews.updating":
        "更新中...",
    "reviews.sortDate":
        "日付",
    "reviews.sortRating":
        "評価",
    "reviews.pageOf":
        "{total} ページ中 {page} ページ",
    "reviews.previous":
        "前へ",
    "reviews.next":
        "次へ",
    "reviews.edited":
        "編集済み",
    "reviews.noText":
        "レビュー本文はありません",
    "review.edit":
        "編集",
    "review.delete":
        "削除",
    "review.deleteAsAdmin":
        "管理者として削除",
    "review.report":
        "報告",
    "review.ban":
        "BAN",
    "review.deleteTitle":
        "レビューを削除",
    "review.cannotUndo":
        "この操作は取り消せません",
    "review.deleteConfirm":
        "このレビューを削除しますか？この操作は元に戻せません。",
    "review.deleteConfirmAdmin":
        "管理者としてこのレビューを削除しますか？この操作は元に戻せません。",
    "review.showLess":
        "折りたたむ",
    "review.showMore":
        "もっと見る",
    "review.reportTitle":
        "レビューを報告",
    "review.reportSubtitle":
        "このレビューが不適切または攻撃的な理由を教えてください。",
    "review.reportReason":
        "理由",
    "review.reportPlaceholder":
        "問題を説明してください（例：嫌がらせ、ヘイトスピーチ、スパムなど）",
    "review.reportSubmitted":
        "報告を送信しました。コミュニティの安全にご協力いただきありがとうございます。",
    "review.reportSubmit":
        "報告を送信",
    "review.reporting":
        "送信中...",
    "review.banTitle":
        "ユーザーをBAN",
    "review.banPermanent":
        "この操作は永続的です",
    "review.banConfirm":
        "ユーザー {name} をBANしますか？この操作により、ユーザーはサイトのすべての機能にアクセスできなくなります。",
    "review.banReasonLabel":
        "BANの理由：",
    "review.banReasonPlaceholder":
        "BANの理由を入力...",
    "review.banning":
        "BAN中...",
    "review.banAction":
        "ユーザーをBAN",
    "review.banFailed":
        "ユーザーのBANに失敗しました",
    "review.counter":
        "{count}/500 文字",
    "reviewform.editTitle":
        "レビューを編集",
    "reviewform.writeTitle":
        "レビューを書く",
    "reviewform.editSubtitle":
        "このゲームへの感想を更新",
    "reviewform.writeSubtitle":
        "このゲームへの感想を共有",
    "reviewform.ratingLabel":
        "評価 *",
    "reviewform.opinionLabel":
        "感想（任意）",
    "reviewform.opinionPlaceholder":
        "このゲームの感想を書いてください...（最大 2000 文字）",
    "reviewform.opinionHelp":
        "良かった点や気になった点、ゲーム性、グラフィック、ストーリーなどを書いてください。",
    "reviewform.publish":
        "レビューを投稿",
    "reviewform.update":
        "レビューを更新",
    "reviewform.saving":
        "保存中...",
    "reviewform.selectRating":
        "評価を選択してください。",
    "share.text":
        "Game9K で {title} をチェック！",
    "share.twitter":
        "Twitter で共有",
    "share.facebook":
        "Facebook で共有",
    "share.reddit":
        "Reddit で共有",
    "share.whatsapp":
        "WhatsApp で共有",
    "share.copy":
        "リンクをコピー",
    "share.copied":
        "リンクをコピーしました",
    "errors.gameNotFoundTitle":
        "おっと！ゲームが見つかりません",
    "errors.gameNotFoundText":
        "申し訳ありません。お探しのゲームは見つかりませんでした。",
    "errors.userNotFoundTitle":
        "おっと！ユーザーが見つかりません",
    "errors.userNotFoundText":
        "申し訳ありません。お探しのユーザーは見つかりませんでした。",
    "errors.privateProfileTitle":
        "非公開プロフィール",
    "errors.privateProfileText":
        "このプロフィールは非公開のため表示できません。",
    "banned.title":
        "アカウント停止中",
    "banned.text":
        "利用規約に違反したため、アカウントは停止されました。サイトのすべての機能にアクセスできません。",
    "banned.contact":
        "誤りだと思われる場合は、サポートチームにお問い合わせください。",
    "banned.signOut":
        "ログアウト",
    "adminView.title":
        "管理者ビュー：これは非公開プロフィールです",
    "adminView.text":
        "管理者はプライバシー設定に関係なく、すべてのプロフィールを閲覧できます。",
    "legal.navTerms":
        "利用規約",
    "legal.navPrivacy":
        "プライバシーポリシー",
    "cancel":
        "キャンセル",
    "review.close":
        "閉じる",
    "reviews.errorCreating":
        "レビューの作成に失敗しました",
    "reviews.errorUpdating":
        "レビューの更新に失敗しました",
    "reviews.errorDeleting":
        "レビューの削除に失敗しました",
    "reviews.pageLabel":
        "ページ",
    "reviews.pageOfTail":
        "/ {total}",
    "modal.trackProgress":
        "進行状況を記録",
    "modal.trackSubtitle":
        "このゲームの履歴を記録しましょう！",
    "modal.status":
        "ステータス",
    "modal.update":
        "ステータスを更新",
    "modal.updating":
        "更新中...",
    "modal.updateSuccess":
        "ゲームのステータスを更新しました",
    "modal.updateFailed":
        "ステータスの更新に失敗しました。もう一度お試しください。",
    "adm.pageTitle":
        "管理者ダッシュボード",
    "adm.pageSubtitle":
        "ユーザー、レビュー、システム設定を管理します",
    "adm.tabUsers":
        "ユーザー管理",
    "adm.tabReviews":
        "レビュー管理",
    "adm.tabReports":
        "通報",
    "adm.tabStats":
        "システム統計",
    "adm.tabSecurity":
        "セキュリティ設定",
    "adm.tabAudit":
        "監査ログ",
    "adm.loading":
        "読み込み中...",
    "adm.searchUsers":
        "ユーザーを検索...",
    "adm.allRoles":
        "すべての役割",
    "adm.roleUsers":
        "ユーザー",
    "adm.roleAdmins":
        "管理者",
    "adm.allStatus":
        "すべての状態",
    "adm.statusActive":
        "有効",
    "adm.statusBanned":
        "利用停止",
    "adm.usersFound":
        "{count} 人のユーザーが見つかりました",
    "adm.adminBadge":
        "管理者",
    "adm.bannedBadge":
        "利用停止",
    "adm.joined":
        "{when} に登録",
    "adm.reviewsCount":
        "レビュー {count} 件",
    "adm.gamesCount":
        "ゲーム {count} 件",
    "adm.banUser":
        "ユーザーを停止",
    "adm.unbanUser":
        "停止を解除",
    "adm.banTitle":
        "ユーザーを停止",
    "adm.banWillBan":
        "{name} を永久に利用停止します",
    "adm.banReasonLabel":
        "停止理由:",
    "adm.banReasonPlaceholder":
        "このユーザーを停止する理由を入力してください...",
    "adm.banning":
        "停止中...",
    "adm.searchReviews":
        "レビューを検索...",
    "adm.allRatings":
        "すべての評価",
    "adm.stars":
        "星 {count} 個",
    "adm.allReviews":
        "すべてのレビュー",
    "adm.edited":
        "編集済み",
    "adm.original":
        "原文",
    "adm.reviewsFound":
        "{count} 件のレビューが見つかりました",
    "adm.reviewForGame":
        "ゲーム ID のレビュー:",
    "adm.deleteReview":
        "レビューを削除",
    "adm.reports":
        "通報",
    "adm.filterAll":
        "すべて",
    "adm.filterPending":
        "保留中",
    "adm.filterResolved":
        "解決済み",
    "adm.filterDismissed":
        "却下済み",
    "adm.colReporter":
        "通報者",
    "adm.colTarget":
        "対象",
    "adm.colReportedUser":
        "通報されたユーザー",
    "adm.colReason":
        "理由",
    "adm.colStatus":
        "状態",
    "adm.colCreated":
        "作成日時",
    "adm.colNotes":
        "メモ",
    "adm.colActions":
        "操作",
    "adm.noReports":
        "通報はありません",
    "adm.openTarget":
        "対象を開く ↗",
    "adm.viewNotes":
        "メモを見る",
    "adm.resolve":
        "解決",
    "adm.dismiss":
        "却下",
    "adm.total":
        "合計: {count}",
    "adm.prev":
        "前へ",
    "adm.next":
        "次へ",
    "adm.pageOf":
        "{total} ページ中 {page} ページ",
    "adm.resolveReport":
        "通報を解決",
    "adm.dismissReport":
        "通報を却下",
    "adm.addNotes":
        "判断を記録するための任意のメモを追加できます。",
    "adm.resolutionNotes":
        "解決メモ",
    "adm.resolutionPlaceholder":
        "実施した対応や背景を記入してください（任意）",
    "adm.charsCounter":
        "{count}/1000 文字",
    "adm.saving":
        "保存中...",
    "adm.notesTitle":
        "解決メモ",
    "adm.notesSubtitle":
        "解決または却下の際にモデレーターが記入します。",
    "adm.close":
        "閉じる",
    "adm.reportResolved":
        "通報を解決しました",
    "adm.reportDismissed":
        "通報を却下しました",
    "adm.reportUpdateFailed":
        "通報を更新できませんでした",
    "adm.reportLoadFailed":
        "通報を読み込めませんでした",
    "adm.statsTitle":
        "システム統計",
    "adm.statsSubtitle":
        "プラットフォームの活動とユーザーの関与の概要",
    "adm.statsFailed":
        "統計を読み込めませんでした",
    "adm.totalUsers":
        "総ユーザー数",
    "adm.registeredUsers":
        "登録ユーザー",
    "adm.activeUsers":
        "有効ユーザー",
    "adm.nonBanned":
        "停止されていないユーザー",
    "adm.bannedUsers":
        "停止中のユーザー",
    "adm.suspendedAccounts":
        "停止中のアカウント",
    "adm.totalReviews":
        "総レビュー数",
    "adm.allReviewsLabel":
        "すべてのレビュー",
    "adm.gamesTracked":
        "追跡中のゲーム",
    "adm.gamesWithStatus":
        "ステータス付きゲーム",
    "adm.averageRating":
        "平均評価",
    "adm.overallRating":
        "総合評価",
    "adm.reviewsThisMonth":
        "今月のレビュー",
    "adm.newReviews":
        "新しいレビュー",
    "adm.newUsersThisMonth":
        "今月の新規ユーザー",
    "adm.recentRegistrations":
        "最近の登録",
    "adm.userActivity":
        "ユーザー活動",
    "adm.activeVsBanned":
        "有効と停止の比較",
    "adm.percentActive":
        "{value}% が有効",
    "adm.reviewActivity":
        "レビュー活動",
    "adm.reviewsPerUser":
        "ユーザーあたりのレビュー",
    "adm.avgSuffix":
        "平均",
    "adm.monthlyGrowth":
        "月間成長",
    "adm.reviewsAdded":
        "+{count} 件のレビュー",
    "adm.securityTitle":
        "セキュリティ設定",
    "adm.securitySubtitle":
        "セキュリティ機能を監視・管理し、保護機構をテストします",
    "adm.activeFeatures":
        "有効なセキュリティ機能",
    "adm.securityTests":
        "セキュリティテスト",
    "adm.expected":
        "期待される結果:",
    "adm.runTest":
        "テストを実行",
    "adm.testing":
        "テスト中...",
    "adm.recommendations":
        "セキュリティ推奨事項",
    "adm.f1Title":
        "XSS 対策",
    "adm.f1Desc":
        "ユーザー生成コンテンツすべてに DOMPurify でサニタイズ",
    "adm.f2Title":
        "入力検証",
    "adm.f2Desc":
        "Zod スキーマによるサーバー側検証",
    "adm.f3Title":
        "ロールベースのアクセス制御",
    "adm.f3Desc":
        "サーバー側検証を伴う管理者専用の操作",
    "adm.f4Title":
        "ユーザー停止システム",
    "adm.f4Desc":
        "データのクリーンアップを伴う完全なアカウント停止",
    "adm.f5Title":
        "コンテンツのサニタイズ",
    "adm.f5Desc":
        "危険な HTML/JavaScript を自動的に削除",
    "adm.f6Title":
        "セッション管理",
    "adm.f6Desc":
        "NextAuth.js による安全な認証",
    "adm.featureStatus":
        "有効",
    "adm.t1Name":
        "XSS スクリプト挿入",
    "adm.t1Desc":
        "<script> タグの挿入をテスト",
    "adm.t1Expected":
        "ブロックしてサニタイズ",
    "adm.t2Name":
        "JavaScript プロトコル",
    "adm.t2Desc":
        "リンク内の javascript: プロトコルをテスト",
    "adm.t2Expected":
        "プロトコルを削除",
    "adm.t3Name":
        "イベントハンドラ",
    "adm.t3Desc":
        "onclick、onerror ハンドラをテスト",
    "adm.t3Expected":
        "ハンドラを削除",
    "adm.t4Name":
        "iframe 挿入",
    "adm.t4Desc":
        "iframe タグの挿入をテスト",
    "adm.t4Expected":
        "iframe タグを削除",
    "adm.testPassed":
        "テスト成功！サニタイズ後の内容: {content}",
    "adm.testFailed":
        "テスト失敗: {error}",
    "adm.testError":
        "セキュリティテストの実行中にエラーが発生しました",
    "adm.r1Title":
        "定期的なセキュリティ監査",
    "adm.r1Desc":
        "定期的なセキュリティレビューとペネトレーションテストを実施する",
    "adm.r2Title":
        "ユーザー活動の監視",
    "adm.r2Desc":
        "不審なパターンや異常な行動を追跡する",
    "adm.r3Title":
        "依存関係を最新に保つ",
    "adm.r3Desc":
        "すべてのパッケージと依存関係を定期的に更新する",
    "adm.r4Title":
        "バックアップ戦略",
    "adm.r4Desc":
        "定期的なデータベースのバックアップと災害復旧計画を導入する",
    "adm.auditTitle":
        "監査ログ",
    "adm.auditSubtitle":
        "セキュリティとコンプライアンスのためにすべての管理者操作を表示",
    "adm.filterByAction":
        "操作で絞り込み...",
    "adm.filterByAdminId":
        "管理者 ID で絞り込み（UUID 形式）...",
    "adm.invalidUuid":
        "UUID の形式が正しくありません。期待される形式: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "すべての種類",
    "adm.typeUser":
        "ユーザー",
    "adm.typeReview":
        "レビュー",
    "adm.typeSystem":
        "システム",
    "adm.logsFound":
        "{count} 件のログ • {total} ページ中 {page} ページ",
    "adm.labelAdmin":
        "管理者:",
    "adm.labelTarget":
        "対象:",
    "adm.labelDetails":
        "詳細:",
    "adm.banError":
        "ユーザーを停止できませんでした",
    "adm.unbanError":
        "停止を解除できませんでした",
    "adm.deleteReviewError":
        "レビューを削除できませんでした",
    "adm.actionUserBanned":
        "ユーザーを停止",
    "adm.actionUserUnbanned":
        "ユーザーの停止を解除",
    "adm.actionReviewDeleted":
        "レビューを削除",
    "adm.actionAdminLogin":
        "管理者ログイン",
    "adm.typeGame":
        "ゲーム",
    "adm.previous":
        "前へ",
    "a11y.homeLink":
        "ホームページへ移動",
    "a11y.profilePicture":
        "プロフィール画像",
    "a11y.userProfileImage":
        "{name} — プロフィール画像",
    "a11y.gameScreenshot":
        "ゲームのスクリーンショット",
    "a11y.screenshotIndex":
        "スクリーンショット {index}",
    "a11y.prevScreenshots":
        "前のスクリーンショット",
    "a11y.nextScreenshots":
        "次のスクリーンショット",
    "rating.clickToViewReviews":
        "クリックしてレビューを見る",
    "rating.reviewCount":
        "（{count} 件のレビュー）",
    "rating.excellent":
        "最高",
    "rating.veryGood":
        "とても良い",
    "rating.good":
        "良い",
    "rating.regular":
        "普通",
    "rating.bad":
        "いまいち",
    "search.loading":
        "読み込み中...",
    "search.minChars":
        "検索するには 3 文字以上入力してください。",
    "search.viewMore":
        "さらに結果を見る...",
    "search.shortcut":
        "ショートカット: {key} + K",
    "search.arcadeTitle":
        "すぐ遊べるゲーム",
    "search.arcadeCount":
        "すぐ遊べるゲーム {count} 本",
    "search.arcadeHeading":
        "すぐ遊べるゲーム（{count}）",
    "search.plan.heading":
        "パーソナルゲームプラン",
    "search.plan.forTerm":
        "対象: {term}",
    "search.plan.stage1":
        "ステージ1 — ウォームアップと最初のきっかけ",
    "search.plan.stage1Desc":
        "5分 · やさしい開始、初スクリーンはほぼ必ず勝てる",
    "search.plan.stage2":
        "ステージ2 — コアスキル",
    "search.plan.stage2Desc":
        "10分 · 目標のスキルをそのまま組み込んだゲーム",
    "search.plan.stage3":
        "ステージ3 — 実践とつながり",
    "search.plan.stage3Desc":
        "5分 · 軽いミッション、シェアできるハイライトカードで締めくくり",
    "search.plan.stageMinutes":
        "{minutes}分",
    "search.plan.start":
        "ステージ1を今すぐ始める",
    "search.plan.share":
        "このプランを共有",
    "search.plan.copied":
        "リンクをコピーしました！",
    "search.plan.familyTipTitle":
        "振り返り：",
    "search.plan.familyTip":
        "今日のゲームで一番根気が必要だったチャレンジは？",
    "search.plan.empty":
        "まだプランを組める材料が不足 — 目標をもう少し具体的に。",
    "search.plan.badge":
        "この説明からゲームプランを作る →",
    "search.plan.verseCard":
        "ライトカード · {ref}",
    "search.plan.pick1":
        "すぐ遊べる、初スクリーンはほぼ必ず勝てる",
    "search.plan.pick2":
        "あなたの説明のスキルに一致",
    "search.plan.pick3":
        "温かく創造的に — 遊びをやさしく締めくくる",
    "search.plan.privacy":
        "提案は端末内で動作 — データは電話から出ません。",
    "search.plan.progressChip":
        "{done}/{total} ステージ",
    "search.plan.continueStage":
        "ステージ {n} を続ける",
    "search.plan.completeTitle":
        "🎉 旅路完了！",
    "search.plan.completeSub":
        "{minutes}分の楽しさ — 3ステージ全部クリア。",
    "search.plan.actionTitle":
        "暮らしの中で実践：",
    "search.plan.sendParents":
        "友だちに送る",
    "search.plan.backToPlan":
        "プランに戻る",
    "search.plan.sharedLabel":
        "友だちがこのプランをシェアしました：",
    "search.plan.retrySearch":
        "もう一度記述する",
    "play.planBar.stage":
        "ステージ {n}/3",
    "play.planBar.done":
        "完了 ✓",
    "play.planBar.back":
        "プランに戻る",
    "nav.passport":
        "パスポート",
    "passport.title":
        "探検家のパスポート",
    "passport.subtitle":
        "この端末での旅 {plans} 本",
    "passport.badgesTitle":
        "バッジ",
    "passport.shield":
        "週間シールド — 休んでもペナルティなし",
    "passport.xpNote":
        "XP Loyalty — Launchpadで次の善意のゲームに投票に使える",
    "passport.empty":
        "この端末にはまだ旅がありません — ゲームプランを作ってみて！",
    "passport.cta":
        "ゲームプランを作る",
    "passport.open":
        "パスポートを見る",
    "passport.badge1Name":
        "はじまりの火花",
    "passport.badge1Desc":
        "最初の旅を完了（3/3ステージ）",
    "passport.badge2Name":
        "数の魔法使い",
    "passport.badge2Desc":
        "数学の軸を持つ旅 5 本",
    "passport.badge3Name":
        "やさしい友",
    "passport.badge3Desc":
        "分かち合い・協力の軸を持つ旅 5 本",
    "passport.badge4Name":
        "聞き上手",
    "passport.badge4Desc":
        "傾聴の軸を持つ旅 3 本（Lc 11,28）",
    "passport.badge5Name":
        "創造主",
    "passport.badge5Desc":
        "創造の軸を持つ旅 3 本（St 1,27）",
    "passport.badge6Name":
        "伝令",
    "passport.badge6Desc":
        "10個のプランを友だちとシェア",
    "nav.playground":
        "プレイグラウンド",
    "playground.title":
        "キュレーション Playground",
    "playground.subtitle":
        "Game9K Portal が5つの基準でゲームを審査 — すべて端末上で、カタログから。",
    "playground.stepOf":
        "ステップ {current}/{total}",
    "playground.criteriaTitle":
        "Portal の基準",
    "playground.c1":
        "プロフィール完備 — タイトル＋説明",
    "playground.c2":
        "スキル/美徳の軸がある",
    "playground.c3":
        "画像は安全（HTTPS）",
    "playground.c4":
        "サンドボックス対応（HTTPS）",
    "playground.c5":
        "説明に具体的な詳細",
    "playground.score":
        "{passed}/5 基準を満たす",
    "playground.verdict":
        "Game9K Portal 基準を満たす",
    "playground.verdictFail":
        "基準未達 — 見直しが必要",
    "playground.next":
        "次のゲーム",
    "playground.play":
        "今すぐ遊ぶ",
    "playground.note":
        "基準はこのページ内で実行 — 表示中のAPI呼び出しなし、データは端末から出ません。",
    "pagination.prev":
        "前のページ",
    "pagination.next":
        "次のページ",
    "pagination.page":
        "{n} ページ目",
    "search.igdbTitle":
        "IGDB のゲーム",
    "game.unknownName":
        "名前不明",
    "game.unknownCategory":
        "カテゴリ不明",
    "game.unknownGenre":
        "ジャンル不明",
    "game.unknownPlatforms":
        "プラットフォーム不明",
    "game.unknownReleaseDate":
        "発売日不明",
    "game.releasedOn":
        "発売: {date}",
    "game.releasedYear":
        "{year} 年発売",
    "signIn.steam":
        "Steam でサインイン",
    "auth.errorTitle":
        "問題が発生しました。",
    "auth.errorBackPrefix":
        "もう一度ログインするには、",
    "auth.successTitle":
        "ログインしました！",
    "auth.successBackPrefix":
        "記録と連続日数はすべての端末で保持されます。ホームに戻るには、",
    "auth.clickHere":
        "こちらをクリック",
    "modal.selectStatus":
        "ステータスを選択してください",
    "error.profileLoad":
        "プロフィールの読み込み中にエラーが発生しました。後でもう一度お試しください。",
    "review.you":
        "あなた",
    "review.adminView":
        "管理者ビュー",
    "review.anonymousUser":
        "匿名ユーザー",
    "review.unknownUser":
        "ユーザー",
    "review.reportSubmitFailed":
        "通報を送信できませんでした",
    "review.reportSubmitError":
        "通報の送信中にエラーが発生しました",
    "review.reportSubmitSuccess":
        "通報を送信しました。コミュニティの安全にご協力いただきありがとうございます。",
    "settings.usernameRequired":
        "ユーザー名を入力してください",
    "settings.usernameTooShort":
        "ユーザー名は 3 文字以上で入力してください",
    "settings.usernameTooLong":
        "ユーザー名は 255 文字未満で入力してください",
    "settings.usernameCharset":
        "ユーザー名に使えるのは英数字、アンダースコア（_）、ハイフン（-）のみです。スペースは使用できません。",
    "settings.usernameStart":
        "ユーザー名は英数字で始めてください",
    "settings.usernameEnd":
        "ユーザー名は英数字で終えてください",
    "a11y.gameCover":
        "{name} のカバー画像",
    "a11y.storeLogo":
        "{name} のロゴ",
    "err.reviewExists":
        "このゲームはすでにレビュー済みです",
    "err.reviewNotFound":
        "レビューが見つかりません",
    "err.reviewInvalid":
        "レビューの内容が無効です",
    "err.reviewTooLong":
        "レビューは2000文字以内で入力してください",
    "err.reviewDangerous":
        "レビューに危険な可能性のあるコードが含まれています",
    "err.reviewRewritten":
        "クリーンアップ時にレビューが大きく変更されました",
    "err.reportDuplicate":
        "このコンテンツはすでに通報済みです",
    "err.reportTargetMissing":
        "通報対象のコンテンツが見つかりません",
    "err.banAdmin":
        "管理者アカウントは停止できません",
    "err.banAlready":
        "このアカウントはすでに停止されています",
    "err.unbanNotBanned":
        "このアカウントは停止されていません",
    "err.userNotFound":
        "ユーザーが見つかりません",
    "err.usernameTaken":
        "このユーザー名はすでに使われています",
    "err.unauthorized":
        "実行するにはサインインしてください",
    "err.forbidden":
        "この操作を行う権限がありません",
    "err.generic":
        "問題が発生しました。しばらくしてからもう一度お試しください。",
    "err.validation":
        "送信されたデータが無効です",
    "err.jsonBody":
        "リクエストを読み取れませんでした",
    "err.reviewsLoadFailed":
        "レビューを読み込めませんでした。しばらくしてからもう一度お試しください。",
    "meta.title":
        "Game9K — 「プレイする価値あり」ゲームの to-do リスト",
    "meta.description":
        "Game9K はあなたのゲームライブラリを「プレイする価値あり」ゲームの to-do リストに変えます。未着手・プレイ中・クリア済み・一時停止で記録し、どれを先にプレイするか決めて、購入前に価格を比較できます。",
    "meta.keywordBacklog":
        "ゲーム to-do リスト",
    "meta.keywordVideoGames":
        "テレビゲーム",
    "meta.keywordTracker":
        "ゲーム管理",
    "a11y.ogImage":
        "Game9K のロゴ",
    "confirm":
        "確認",
    "working":
        "処理中…",
    "a11y.profileMenu":
        "プロフィールメニューを開く",
    "play.title":
        "すぐ遊べるアーケード",
    "play.subtitle":
        "インストール不要の無料ブラウザゲーム {count} 本。2 つ目のカタログですが、IGDB のゲームと同じように「プレイする価値あり」ゲームの to-do リストに追加し、レビューできます。",
    "play.nav":
        "遊ぶ",
    "play.sourceArcade":
        "提供元：Game9K — 埋め込みゲームですが、to-do リスト追加とレビューができます",
    "play.sourceIgdb":
        "提供元：IGDB — to-do リストで管理しているゲーム",
    "play.searchPlaceholder":
        "即玩ゲームを検索...",
    "play.noResults":
        "一致するゲームがありません。",
    "play.play":
        "プレイ",
    "play.loading":
        "ゲームを読み込み中…",
    "play.blockedTitle":
        "このゲームは埋め込みを許可していません",
    "play.blockedText":
        "配信元が X-Frame-Options を設定しているため、フレーム内では動作しません。",
    "play.backToCatalog":
        "カタログに戻る",
    "play.allGames":
        "すべて",
    "play.gameCount":
        "{count} 本",
    "play.notFound":
        "そのゲームは見つかりませんでした。",
    "play.externalNote":
        "このゲームは配信元の環境で動作し、Game9K の環境では動作しません。",
    "play.category.puzzle":
        "パズル",
    "play.category.arcade":
        "アーケード",
    "play.category.match3":
        "マッチ3",
    "play.category.mahjong":
        "麻雀",
    "play.category.cards":
        "カードと記憶",
    "play.category.quiz":
        "クイズ",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "アドベンチャー",
    "play.category.platform":
        "プラットフォーマー",
    "play.category.shooter":
        "シューティング",
    "play.category.racing":
        "レース",
    "play.category.sports":
        "スポーツ",
    "play.category.stickman":
        "スティックマン",
    "play.category.girls":
        "ファッション＆メイク",
    "play.showLess":
        "折りたたむ",
    "play.browseAll":
        "{count} 本すべてを見る",
    "play.scrollPrev":
        "左へスクロール",
    "play.scrollNext":
        "右へスクロール",
    "play.resultsFor":
        "「{term}」の検索結果（{count} 件）",
    "play.chooseCategory":
        "カテゴリを選ぶ",
    "play.chooseCategoryAll":
        "すべてのカテゴリ（{count} 件）",
    "play.categoryLabel":
        "カテゴリー",
    "play.sourceLabel":
        "提供元",
    "play.recentTitle":
        "このサイトで最近遊んだゲーム：",
    "play.recentCount":
        "{count} 本プレイ済み",
    "nav.gamification":
        "レベルとバッジ",
    "gamif.title":
        "あなたのゲームの歩み",
    "gamif.subtitle":
        "ラウンド、新しいゲーム、自己ベスト、デイリーチャレンジでXP。比べるのは自分だけ。",
    "gamif.signInTitle":
        "ファミリーコーナーを使うにはログイン",
    "gamif.signInText":
        "上のXP・連続日数・バッジはこの端末に保存されています。ログインすると端末をまたいで保持し、XP履歴も見られます。",
    "gamif.hud.level":
        "レベル",
    "gamif.hud.xp":
        "合計 XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "連続日数",
    "gamif.hud.hpNote":
        "ハートは5つ、30分ごとに1つ回復。HP はやさしい予算で、0でも一覧の閲覧・編集はできます。",
    "gamif.hud.levelProgress":
        "次のレベルまで {xp} / {next} XP",
    "gamif.hud.streakDays":
        "{count} 日連続",
    "gamif.rules.title":
        "XP のしくみ",
    "gamif.rules.note":
        "すべてのポイントは冪等キー付きでサーバーが付与します。二度押しても二重には付きません。",
    "gamif.ledger.title":
        "最近のアクティビティ",
    "gamif.ledger.empty":
        "まだアクティビティはありません。ゲームを「プレイ中」にすると XP がもらえます。",
    "gamif.family.title":
        "ファミリーコーナー",
    "gamif.family.subtitle":
        "保護者が進捗を見守れるようオプトインします。選んだときだけで、常に自分で管理できます。",
    "gamif.family.hint13":
        "13歳以上向け。公開ランキングや詳細なセッション記録はありません。",
    "gamif.family.optIn":
        "ファミリーコーナーをオンにする",
    "gamif.family.optedIn":
        "オン",
    "gamif.family.optOut":
        "オフにして家族データを削除",
    "gamif.family.nickname":
        "ニックネーム",
    "gamif.family.nicknamePlaceholder":
        "家族に表示される名前（本名でなくてOK）",
    "gamif.family.inviteTitle":
        "招待コードを作る",
    "gamif.family.invitePlayer":
        "私はプレイヤー",
    "gamif.family.inviteParent":
        "私は保護者",
    "gamif.family.generate":
        "コードを作成",
    "gamif.family.codeNote":
        "1回限り、24時間で失効。対面か個別メッセージで共有し、URL には入れないでください。",
    "gamif.family.codeActiveUntil":
        "{time} まで有効 — このコードが期限切れまたは使用された後でのみ新しいコードを作成できます。",
    "gamif.family.acceptTitle":
        "招待コードを入力",
    "gamif.family.accept":
        "承認",
    "gamif.family.linksTitle":
        "ファミリー連携",
    "gamif.family.linksEmpty":
        "まだ連携はありません。",
    "gamif.family.asPlayer":
        "保護者との連携",
    "gamif.family.asParent":
        "見守っているプレイヤー",
    "gamif.family.pause":
        "共有を一時停止",
    "gamif.family.resume":
        "共有を再開",
    "gamif.family.unlink":
        "連携解除",
    "gamif.family.paused":
        "共有は一時停止中",
    "gamif.family.suggestionsTitle":
        "あなたへのおすすめ",
    "gamif.family.suggestionsEmpty":
        "まだ提案はありません。",
    "gamif.family.dismiss":
        "閉じる",
    "gamif.family.dismissedTitle":
        "閉じたゲーム",
    "gamif.family.restore":
        "戻す",
    "gamif.family.overviewTitle":
        "プレイヤーの概要",
    "gamif.family.overviewButton":
        "概要を見る",
    "gamif.family.overviewEmpty":
        "まだデータがありません。",
    "gamif.family.participation":
        "参加ポイント",
    "gamif.family.participationNote":
        "1日(UTC)1ゲームにつき1点、最大10点。参加の記録であり、完了ではありません。",
    "gamif.family.suggestTitle":
        "ゲームを提案",
    "gamif.family.toneGentle":
        "やさしく",
    "gamif.family.toneDirect":
        "はっきり",
    "gamif.family.suggestButton":
        "提案を送る",
    "gamif.family.suggested":
        "提案を送信しました",
    "gamif.loading":
        "読み込み中…",
    "gamif.error":
        "データを読み込めませんでした。もう一度お試しください。",
    "gamif.event.GAME_STARTED":
        "プレイ開始",
    "gamif.event.GAME_COMPLETED":
        "ゲームをクリア",
    "gamif.event.REVIEW_CREATED":
        "レビューを書いた",
    "gamif.event.THINKING_GAME_PLAYED":
        "思考系ゲームをプレイ",
    "gamif.event.SESSION_ABANDONED":
        "セッションを中断",
    "gamif.hud.hpDecayNote":
        "丸1日活動がないと −1 ハート。思考系ゲームを2分以上プレイして状態を変えずに離れると −1 ハート。0未満にはなりません。",
    "settings.gamificationTitle":
        "XP/HP とファミリーコーナー",
    "settings.gamificationHelp":
        "レベルとハートを確認し、保護者向けファミリーコーナーを切り替えます。",
    "settings.gamificationOpen":
        "開く",
    "gamif.family.qrLabel":
        "家族招待 QR コード",
    "gamif.family.qrHint":
        "カメラでスキャン：未登録の方はこの招待で会員登録、登録済みの方はコードが開いてワンタップで家族リンクを適用できます。",
    "gamif.family.scanButton":
        "カメラでスキャン",
    "gamif.family.scanTitle":
        "招待 QR をスキャン",
    "gamif.family.scanClose":
        "閉じる",
    "gamif.family.scanHint":
        "QR を枠の中に入れてください。",
    "gamif.family.scanStarting":
        "カメラを起動中…",
    "gamif.family.scanNotInvite":
        "この QR は家族の招待コードではありません。",
    "gamif.family.scanPermissionDenied":
        "カメラ権限が拒否されました。ブラウザ設定で許可してから再試行してください。",
    "gamif.family.scanNoCamera":
        "この端末にカメラが見つかりません。",
    "gamif.family.scanUnsupported":
        "このブラウザはカメラ読み取りに対応していません。",
    "gamif.family.scanInsecure":
        "カメラは安全な接続（HTTPS）でのみ動作します。",
    "gamif.family.scanError":
        "カメラを開けませんでした。もう一度お試しください。",
    "gamif.family.refreshLinks":
        "更新",
    "gamif.family.thinkingPlayed":
        "プレイした思考系ゲーム",
    "gamif.family.listSummary":
        "リストの概要",
    "gamif.family.suggestionSummary":
        "ゲームの提案",
    "gamif.family.suggestionPendingCount":
        "保留中",
    "gamif.family.suggestionPlayedCount":
        "プレイ済み",
    "gamif.family.suggestionDismissedCount":
        "閉じられた",
    "gamif.family.parentInviteHint":
        "招待するだけならオンにする必要はありません。保護者は何も共有せず、プレイヤーが承認前にオンにします。",
    "home.aboutLink":
        "Game9K について詳しく →",
    "play.slowTitle":
        "読み込みが遅いです。軽いゲームを試しますか？",
    "play.roundDoneAsk":
        "ラウンド終了？",
    "result.title":
        "ラウンド終了",
    "result.score":
        "今回のスコア",
    "result.best":
        "自己ベスト",
    "result.newBest":
        "自己ベスト更新！",
    "result.overBest":
        "前回のベストより +{delta}",
    "result.firstBest":
        "このゲームで初めての記録",
    "result.noScore":
        "このゲームはまだスコアを送信しません。ラウンドはカウントされます。",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "{days}日連続",
    "result.playAgain":
        "もう一度",
    "result.challenge":
        "友だちに挑戦",
    "result.share":
        "シェア",
    "result.close":
        "閉じる",
    "result.offline":
        "オフライン・接続時に同期します",
    "result.linkCopied":
        "リンクをコピーしました",
    "result.challengeText":
        "Game9Kの{game}で{score}点取ったよ。超えられる？",
    "result.shareText":
        "Game9Kで{game}をすぐプレイ。インストール不要。",
    "save.text":
        "進行状況はこの端末に保存されています。ログインすると記録と連続日数をどの端末でも保持できます。",
    "save.signIn":
        "ログイン",
    "save.later":
        "あとで",
    "save.done":
        "{count}ラウンドをアカウントに保存しました",
    "save.doneNoRounds":
        "この端末の進行状況をアカウントに紐づけました",
    "gamif.event.ROUND_FINISHED":
        "ラウンドを完了",
    "gamif.event.NEW_GAME_TRIED":
        "新しいゲームに挑戦",
    "gamif.event.PERSONAL_BEST":
        "自己ベスト更新",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "デイリーチャレンジ達成",
    "gamif.event.STREAK_MILESTONE":
        "連続日数の節目（7・30・100）",
    "gamif.event.MERGE_DEDUP":
        "進行状況の統合で重複報酬を削除",
    "gamif.rules.cap":
        "1日最大{cap}回",
    "gamif.longestStreak":
        "最長：{count}日",
    "gamif.restDayNote":
        "週に1日の休みは自動で、連続記録は途切れません。",
    "gamif.guestNote":
        "ゲストとしてプレイ中：進行状況はこの端末に保存されます。",
    "badges.title":
        "バッジ",
    "badges.next":
        "次：{target}",
    "badges.maxed":
        "最高ランク達成",
    "badges.plans":
        "練習プランのバッジ",
    "badge.explorer.name":
        "探検家",
    "badge.explorer.desc":
        "{target}種類のゲームを遊ぶ",
    "badge.persistent.name":
        "継続の達人",
    "badge.persistent.desc":
        "{target}日連続を達成",
    "badge.recorder.name":
        "記録破り",
    "badge.recorder.desc":
        "自己ベストを{target}回更新",
    "badge.guide.name":
        "案内人",
    "badge.guide.desc":
        "招待した友だち{target}人が別の日にも遊ぶ",
    "daily.title":
        "今日のチャレンジ",
    "daily.subtitle":
        "毎日1つのゲームと小さな目標。達成で+20 XP、連続記録も継続。",
    "daily.goal.ROUNDS":
        "{game}を{target}ラウンド遊ぶ",
    "daily.goal.PLAY_MINUTES":
        "{game}を{target}分遊ぶ",
    "daily.goal.SCORE":
        "{game}で{target}点を取る",
    "daily.reward":
        "達成で+20 XP",
    "daily.play":
        "今すぐ遊ぶ",
    "daily.done":
        "今日は達成済み",
    "daily.progressRounds":
        "{n}/{target}ラウンド",
    "daily.progressMinutes":
        "{n}/{target}分",
    "daily.progressScore":
        "今日のベスト：{n}",
    "daily.none":
        "今日のチャレンジはまだありません。",
    "daily.week":
        "直近7日",
    "daily.syncNote":
        "進捗は各ラウンドの数秒後に更新されます。",
    "daily.reminder":
        "今日はまだ遊んでいません。1ラウンドで{days}日連続を守れます。",
    "daily.reminderStart":
        "今日のチャレンジが待っています。",
    "daily.dismiss":
        "非表示",
    "daily.open":
        "チャレンジを見る",
    "nav.daily":
        "チャレンジ",
    "skill.MEMORY":
        "記憶",
    "skill.LOGIC":
        "論理",
    "skill.REFLEX":
        "反射神経",
    "skill.LANGUAGE":
        "言語",
    "skill.MATH":
        "算数",
    "skill.CREATIVITY":
        "創造力",
    "home.shelf.continue":
        "続きから遊ぶ",
    "home.shelf.quick":
        "5分間の息抜き",
    "home.shelf.quickSub":
        "すぐ遊べて、1ラウンド数分。",
    "home.shelf.brain":
        "記憶力と論理を鍛える",
    "home.shelf.brainSub":
        "パズル、ペア合わせ、麻雀、数字。",
    "home.shelf.friends":
        "友だちと遊ぶ",
    "home.shelf.friendsSub":
        "スコアで友だちに挑戦できる。",
    "home.shelf.fresh":
        "新着",
    "home.shelf.freshSub":
        "30日間のお試し中。あなたのプレイが決め手に。",
    "home.categories":
        "カテゴリ別",
    "home.allGames":
        "すべてのゲーム",
    "home.awaited":
        "期待の新作",
    "share.title":
        "シェア",
    "share.titleChallenge":
        "友だちに挑戦",
    "share.close":
        "閉じる",
    "share.copiedZalo":
        "リンクをコピーしました。Zaloのチャットに貼り付けてください。",
    "share.copiedMessenger":
        "リンクをコピーしました。Messengerに貼り付けてください。",
    "share.copiedTiktok":
        "リンクをコピーしました。TikTokのメッセージに貼り付けてください。",
    "share.failed":
        "リンクを作成できませんでした。もう一度お試しください。",
    "share.resultText":
        "Game9Kの{game}で{score}点を取りました。",
    "landing.opening":
        "{game}を開いています…",
    "landing.openingHome":
        "Game9Kを開いています…",
    "landing.open":
        "今すぐ開く",
    "landing.unknown":
        "このリンクは無効ですが、ゲームはここにあります。",
    "landing.home":
        "ホームへ",
    "challenge.title":
        "チャレンジ",
    "challenge.friend":
        "あなたの友だち",
    "challenge.headline":
        "{name}が{game}で{score}点。超えられる？",
    "challenge.lowerBetter":
        "このゲームは低いほど良いスコアです。",
    "challenge.accept":
        "挑戦を受ける",
    "challenge.expired":
        "このチャレンジは期限切れです。",
    "challenge.playGame":
        "このゲームで遊ぶ",
    "challenge.daysLeft":
        "残り{days}日",
    "challenge.yourBest":
        "あなたのベスト：{score}",
    "challenge.beaten":
        "{name}を超えました！",
    "challenge.behind":
        "あと{n}点。",
    "challenge.rematch":
        "挑戦し返す",
    "challenge.own":
        "これはあなたのチャレンジです。友だちにリンクを送りましょう。",
    "challenge.target":
        "目標スコア：{score}",
    "challenge.accepted":
        "挑戦を受けました。7日間のすべてのラウンドが対象です。",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "リンクをコピー",
    "sheet.more":
        "その他…",
    "sheet.copied":
        "リンクをコピーしました。",
    "challenge.beatenAnon":
        "チャレンジのスコアを超えました！",
    "mych.title":
        "マイチャレンジ",
    "mych.sent":
        "送った挑戦",
    "mych.taken":
        "受けた挑戦",
    "mych.empty":
        "まだ挑戦はありません。スコアのあるゲームで遊んで「挑戦」をタップ。",
    "mych.stats":
        "{n}人が受けた · {b}人が超えた",
    "mych.guestNote":
        "この端末の挑戦です。ログインするとすべての端末で残せます。",
    "mych.open":
        "開く",
    "mych.expired":
        "期限切れ",
    "mych.notPlayed":
        "未プレイ",
    "signIn.zalo":
        "Zaloでログイン",
    "signIn.tagline":
        "記録と連続日数をすべての端末で引き継ごう",
    "signIn.otherWays":
        "その他の方法",
    "signIn.guestNote":
        "この端末での進行状況はアカウントに引き継がれます。",
    "time.warnGame":
        "今日このゲームはあと{minutes}分",
    "time.warnDay":
        "今日はあと{minutes}分",
    "time.ok":
        "わかった",
    "time.hitTitle":
        "今日はここまで",
    "time.hitGame":
        "今日はこのゲームを60分遊びました。また明日！",
    "time.hitDay":
        "今日はGame9Kで180分遊びました。また明日！",
    "time.ageTitle":
        "このゲームは18歳以上向けです",
    "time.ageBlocked":
        "ホームで別のゲームを試してみよう。",
    "time.seeToday":
        "プレイ時間を見る",
    "time.breakTitle":
        "ちょっと休憩しよう",
    "time.breakText":
        "60分続けて遊びました。立ち上がって水を飲み、目を休めてから戻ろう。",
    "time.breakContinue":
        "続ける",
    "time.title":
        "プレイ時間",
    "time.allDevices":
        "ログインしたすべての端末で集計。",
    "time.thisDevice":
        "この端末のみ集計。ログインで全端末を合算。",
    "time.today":
        "今日",
    "time.week":
        "過去7日間",
    "time.minutes":
        "{n}分",
    "time.none":
        "今日はまだ遊んでいません。",
    "time.minorRule":
        "18歳未満のアカウント：1ゲーム60分・1日180分まで（政令147号）。",
    "age.title":
        "生まれた年は？",
    "age.why":
        "18歳未満のプレイ時間ルールを適用するため、Game9Kは生まれ年が必要です。日月は聞かず、誰にも表示しません。",
    "age.yearLabel":
        "生まれ年",
    "age.pick":
        "年を選択",
    "age.minorNote":
        "1ゲーム60分・1日180分の制限がかかり、プロフィールは非公開になります。",
    "age.confirm":
        "確認",
    "age.changeRule":
        "生まれ年は「プレイ時間」ページで30日に1回変更できます。",
    "age.adminRule":
        "18歳以上への変更には管理者の承認が必要です。",
    "age.failed":
        "保存できませんでした。もう一度お試しください。",
    "age.save":
        "保存",
    "age.saved":
        "保存しました。",
    "age.pendingAdmin":
        "申請を送りました。管理者が確認します。",
    "age.pendingYear":
        "承認待ち：{year}年",
    "age.tooSoon":
        "最近変更しました。{date}から再度変更できます。",
    "friends.title":
        "フレンドグループ",
    "friends.subtitle":
        "友だちや家族と毎週XPを競おう。チャットなし、プレイ時間は誰にも見えません。",
    "friends.signInText":
        "グループの作成・参加にはログインが必要です。",
    "friends.members":
        "{n}人",
    "friends.paused":
        "共有を一時停止中",
    "friends.empty":
        "まだグループがありません。作成するか友だちのコードを入力しよう。",
    "friends.nickname":
        "グループでのニックネーム",
    "friends.nicknameHint":
        "例：ミア",
    "friends.privacy":
        "グループに見えるのはニックネーム、連続日数、今週のXP、ピン留めした記録だけ。",
    "friends.joinTitle":
        "コードで参加",
    "friends.code":
        "招待コード",
    "friends.join":
        "参加",
    "friends.previewLine":
        "グループ「{name}」・{n}人",
    "friends.createTitle":
        "グループを作成",
    "friends.groupName":
        "グループ名",
    "friends.groupNameHint":
        "例：10年A組",
    "friends.create":
        "作成",
    "friends.err.tooMany":
        "参加できるのは最大5グループです。先に1つ退出してください。",
    "friends.err.full":
        "このグループは50人で満員です。",
    "friends.err.invite":
        "コードが違うか、期限切れか、取り消されています。",
    "friends.err.name":
        "名前とニックネームを入力してください。",
    "friends.err.notMember":
        "このグループのメンバーではありません。",
    "friends.err.slow":
        "少し待ってからもう一度。",
    "friends.err.generic":
        "エラーが発生しました。もう一度お試しください。",
    "friends.back":
        "グループ",
    "friends.weekNote":
        "週間ランキングは月曜から",
    "friends.board":
        "今週のXP",
    "friends.owner":
        "オーナー",
    "friends.you":
        "あなた",
    "friends.pausedOther":
        "共有一時停止中",
    "friends.streak":
        "🔥 {n}日",
    "friends.pinned":
        "📌 {game}：{score}",
    "friends.inviteTitle":
        "招待する",
    "friends.inviteRule":
        "コードは24時間・最大49回有効。いつでも取り消せます。",
    "friends.qrLabel":
        "スキャンして参加",
    "friends.expires":
        "{time}に期限切れ",
    "friends.copyLink":
        "招待リンクをコピー",
    "friends.newCode":
        "招待コードを作成",
    "friends.inviteLine":
        "有効なコード：{used}/{max}回・{time}まで",
    "friends.revoke":
        "取り消す",
    "friends.mySettings":
        "あなたの設定",
    "friends.pauseLabel":
        "このグループへのXP・連続日数・記録の共有を一時停止",
    "friends.leave":
        "グループを退出",
    "friends.leaveAsk":
        "このグループを退出しますか？",
    "friends.leaveOwner":
        "退出しますか？オーナー権限は最古参メンバーに移ります。",
    "friends.leaveLast":
        "最後のメンバーです。退出するとグループは削除されます。続けますか？",
    "nav.friends":
        "フレンド",
    "play.hiddenTitle":
        "ゲームは一時非公開です",
    "play.hiddenText":
        "このゲームは見直し中のため、現在Game9Kでは遊べません。別のゲームを試してね。",
    "play.hiddenSuggest":
        "こちらもおすすめ",
    "games.sortBy":
        "並べ替え",
    "games.sortQ":
        "品質",
    "games.sortNew":
        "新着",
    "games.sortPopular":
        "今週の人気",
    "skills.title":
        "スキルプロフィール",
    "skills.intro":
        "毎週、あなたのベスト記録を過去28日間に同じゲームを遊んだ全員と0〜100で比較します。総合スコアはありません。",
    "skills.thisDevice":
        "この端末のプロフィールです。ログインするとすべての端末で保持されます。",
    "skills.playMore":
        "もっと遊ぶと表示されます",
    "skills.latest":
        "直近の週",
    "skills.week":
        "{date} の週",
    "skills.noScore":
        "スコアなし",
    "skills.table":
        "表で見る",
    "skills.weekCol":
        "週",
    "skills.practiceTitle":
        "{skill}を鍛える",
    "skills.practiceIntro":
        "今いちばん低いスキルです。3ステップのプランか、まだ遊んでいないゲームを試しましょう：",
    "skills.planCta":
        "{skill}の練習プラン",
    "skills.empty":
        "まだスコアはありません。週にスキル付きゲームを3回以上遊ぶと、毎晩計算されます。",
    "skills.offline":
        "プロフィールを読み込めませんでした。後でもう一度お試しください。",
    "skills.chartLabel":
        "{skill}：12週間のスコア",
    "nav.skills":
        "スキル",
    "recap.title":
        "まとめ",
    "recap.weekTitle":
        "{from} – {to} の週",
    "recap.weekEmpty":
        "先週は遊んでいません。今週お待ちしています！",
    "recap.rounds":
        "回",
    "recap.minutes":
        "分プレイ",
    "recap.days":
        "日プレイ",
    "recap.records":
        "新記録",
    "recap.newGames":
        "新しく遊んだゲーム",
    "recap.streak":
        "日連続（現在）",
    "recap.topGame":
        "いちばん遊んだ",
    "recap.improved":
        "いちばん伸びた：{skill}（+{n}）",
    "recap.yearTitle":
        "あなたの{year}年",
    "recap.yearOpen":
        "2月15日まで公開。テトに間に合います。",
    "recap.gamesPlayed":
        "遊んだゲーム",
    "recap.longest":
        "最長連続日数",
    "recap.topGames":
        "よく遊んだゲーム",
    "recap.topSkill":
        "得意なスキル：{skill}",
    "recap.cardAlt":
        "{year}年まとめカード",
    "recap.download":
        "画像を保存",
    "recap.share":
        "シェア",
    "recap.shareText":
        "Game9Kでの私の{year}年：{rounds}回、{games}本。あなたは？",
    "recap.publicNote":
        "シェア画像にはプレイ時間とスキルスコアは含まれません。",
    "recap.signInToShare":
        "ログインすると1年のまとめをシェアできます。",
    "quality.trial":
        "お試し中",
    "quality.badgeLabel":
        "品質スコア {q}。このゲームが棚にある理由",
    "quality.trialLabel":
        "お試し中のゲーム。棚にある理由",
    "quality.sheetTitle":
        "このゲームが棚にある理由",
    "quality.sheetIntro":
        "Q（0〜100）は、過去28日間の遊ばれ方をカタログ全体と比べて毎晩計算します。",
    "quality.trialBody":
        "このゲームは28日間で200セッション未満のため、まだQがありません。お試し中も、他のゲームと同じ法務・安全・技術の審査を通過しています。",
    "quality.E":
        "惹きつけ",
    "quality.D":
        "成長",
    "quality.S":
        "ソーシャル・共有",
    "quality.T":
        "技術",
    "quality.P":
        "完成度・楽しさ",
    "quality.M":
        "経済的健全性",
    "quality.E.hint":
        "1人あたりの時間と回数、翌日の再訪",
    "quality.S.hint":
        "1,000セッションあたりの共有、結果カード",
    "quality.P.hint":
        "選考パネルの評価",
    "quality.neutral":
        "未計測：当面は中立値",
    "quality.weight":
        "比重 {w}%",
    "quality.close":
        "閉じる",
    "reminder.label":
        "デイリーチャレンジのリマインダー",
    "reminder.help":
        "19時以降、今日まだ遊んでいなければアプリ内に小さな案内が出ます。メールやプッシュ通知はなし。この端末に保存されます。",
    "reminder.off":
        "オフにする",
    "pin.add":
        "記録をピン留め",
    "pin.remove":
        "ピンを外す",
    "pin.done":
        "プロフィールにピン留めしました。",
    "pin.limit":
        "3本までです。先に1本外してください。",
    "pin.noRecord":
        "同期済みの記録がまだありません。少し後でお試しください。",
    "pin.error":
        "ピン留めできませんでした。後でお試しください。",
    "profile.highlights":
        "ハイライト",
    "profile.level":
        "レベル",
    "profile.longestStreak":
        "最長連続日数",
    "profile.gamesPlayed":
        "遊んだゲーム",
    "profile.pinned":
        "ピン留めした記録",
    "profile.points":
        "{n}点",
    "play.removedTitle":
        "ゲームは削除されました",
    "play.removedText":
        "Game9K にはカードゲームや賭けの要素があるゲームはありません。別のゲームをどうぞ。",
    "play.showMore":
        "もっと見る",
    "event.xmas.title":
        "クリスマス 2026",
    "event.xmas.subtitle":
        "12月18日から31日までの14日間、毎日ひとつの冬のゲーム。フレンドグループと遊んでクリスマス 2026 バッジを手に入れよう。",
    "event.phase.upcoming":
        "あと{n}日で開始",
    "event.phase.live":
        "開催中",
    "event.phase.ended":
        "終了",
    "event.today":
        "今日のチャレンジ",
    "event.todayDone":
        "クリア！イベントポイント +100。また明日。",
    "event.calendar":
        "14日間カレンダー",
    "event.locked":
        "まだ開いていません",
    "event.points":
        "{n} pt",
    "event.myScore":
        "あなたのポイント",
    "event.daysDone":
        "{n}/{total}日達成",
    "event.badgeProgress":
        "{target}日チャレンジを達成するとクリスマス 2026 バッジがもらえます",
    "event.badgeEarned":
        "クリスマス 2026 バッジを獲得しました",
    "event.rules.title":
        "ポイントのルール",
    "event.rules.challenge":
        "その日のチャレンジ達成：+100ポイント",
    "event.rules.rounds":
        "その日の1プレイごとに+10ポイント（1日最大+50）",
    "event.rules.fair":
        "賞品なし、料金なし、賭けなし。ポイントはフレンドグループとの比較のためだけです。",
    "event.boards":
        "フレンドグループの順位",
    "event.boards.signIn":
        "サインインしてフレンドグループの順位を見る",
    "event.boards.empty":
        "まだフレンドグループがありません。作って友だちを招待しよう。",
    "event.boards.create":
        "グループを作る",
    "event.boards.paused":
        "共有を一時停止中",
    "event.boards.you":
        "あなた",
    "event.banner.upcoming":
        "クリスマス 2026 まであと{n}日：14日間で14の冬のゲーム",
    "event.banner.live":
        "クリスマス 2026 開催中：{day}/{total}日目",
    "event.banner.cta":
        "イベントを見る",
    "event.ended.note":
        "イベントは終了しました。Game9K で遊んでくれてありがとう！",
    "event.error":
        "イベントを読み込めませんでした。数分後にもう一度お試しください。",
    "badge.christmas2026.name":
        "クリスマス 2026",
    "badge.christmas2026.desc":
        "クリスマス 2026 期間中に{target}日チャレンジを達成",
    "adm.tabGrowth":
        "成長",
    "growth.weekly":
        "週ごとのK係数",
    "growth.kTarget":
        "フェーズ1のK目標：{low}–{high}",
    "growth.week":
        "週",
    "growth.active":
        "アクティブプレイヤー",
    "growth.shareClicks":
        "シェア数",
    "growth.invitesPerActive":
        "1人あたり招待数",
    "growth.firstPlays":
        "リンク経由の新規プレイヤー",
    "growth.conversion":
        "コンバージョン",
    "growth.kStrict":
        "厳密K",
    "growth.channels":
        "チャネル別シェアファネル（8週間）",
    "growth.channel":
        "チャネル",
    "growth.links":
        "作成リンク",
    "growth.opens":
        "リンクを開いた数",
    "growth.qualified":
        "別の日に再訪",
    "growth.retention":
        "継続率 D1 / D7 / D30",
    "growth.retentionNote":
        "過去90日の新規プレイヤー。括弧内は集計対象になった人数。",
    "growth.bySource":
        "流入元別",
    "growth.byGame":
        "最初に遊んだゲーム別",
    "growth.source.link":
        "シェアリンクから",
    "growth.source.direct":
        "直接",
    "growth.players":
        "プレイヤー",
    "growth.empty":
        "データはまだありません。",
    "growth.error":
        "成長データを読み込めませんでした。",
    "reviewPrompt.text":
        "{game}を3回プレイしました。星いくつ？",
    "reviewPrompt.guest":
        "サインインしてこのゲームを評価し、みんなのゲーム選びを手伝おう。",
    "reviewPrompt.write":
        "レビューを書く",
    "nav.pcConsole":
        "PC/家庭用ゲーム",
    "pc.title":
        "PC・家庭用ゲーム",
    "pc.lead":
        "プレイ中・プレイ予定の PC/家庭用ゲームを記録し、購入前に価格を比較しよう。",
    "pc.searchPlaceholder":
        "PC/家庭用ゲームを検索…",
    "pc.popular":
        "いま人気",
    "gamepage.foldInfo":
        "詳細",
    "gamepage.foldAbout":
        "概要",
    "gamepage.foldRelated":
        "関連ゲーム",
    "roadmap.item.4.0.0.title":
        "フェーズ1 · すぐ遊ぶ、上達する、友だちを誘う",
    "roadmap.item.4.0.0.description":
        "すべてのプレイヤーのための Game9K：開いてすぐ遊び、上達を実感し、リンク一つで友だちを誘える。",
    "roadmap.item.4.0.0.features.1":
        "1,500本以上のすぐ遊べるゲームを品質スコアQで厳選",
    "roadmap.item.4.0.0.features.2":
        "リザルトカード、記録、リンクで友だちに挑戦",
    "roadmap.item.4.0.0.features.3":
        "デイリーチャレンジと休みの日がある連続記録",
    "roadmap.item.4.0.0.features.4":
        "レベル、XP、バッジ、6つのスキルプロフィール",
    "roadmap.item.4.0.0.features.5":
        "友だちグループ：共有の連続記録とランキング",
    "roadmap.item.4.0.0.features.6":
        "シェアできるカード付きの週・年まとめ",
    "roadmap.item.4.0.0.features.7":
        "Zalo ログイン；ゲストの進行状況はログイン時に引き継ぎ",
    "roadmap.item.4.0.0.features.8":
        "クリスマス2026イベント",
    "roadmap.item.4.0.0.improvements.1":
        "Zalo優先の共有；K係数を毎週計測",
    "roadmap.item.4.0.0.improvements.2":
        "18歳未満のプレイ時間制限（全端末）",
    "roadmap.item.4.0.0.improvements.3":
        "スマホでより見やすく：ボトムシート、アコーディオン、段階的読み込み",
    "roadmap.item.4.0.0.fixes.1":
        "カード・ギャンブル系ゲームをすべて削除",
    "roadmap.item.5.0.0.title":
        "フェーズ2 · ゲームスタジオに開放",
    "roadmap.item.5.0.0.description":
        "ベトナムのスタジオがゲームを投稿し、数値を見て収益を得る；応援したいプレイヤー向けの Plus。",
    "roadmap.item.5.0.0.features.1":
        "スタジオポータル：ゲームを投稿、Game9K流入の収益の65%をスタジオへ",
    "roadmap.item.5.0.0.features.2":
        "スタジオ用ダッシュボードと棚に並ぶ前のソフトテスト",
    "roadmap.item.5.0.0.features.3":
        "Launchpad：マイルストーンごとのスタジオ支援",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus：広告なし・全履歴",
    "roadmap.item.5.0.0.features.5":
        "デイリーチャレンジのプッシュ通知（任意）",
    "roadmap.item.5.0.0.improvements.1":
        "法的確認後にリンクで一緒に遊べるルーム",
    "roadmap.item.6.0.0.title":
        "フェーズ3 · 企業向け Game9K",
    "roadmap.item.6.0.0.description":
        "厳選カタログをパートナーのアプリ（ウォレット、銀行、通信会社）へ。",
    "roadmap.item.6.0.0.features.1":
        "最初の1〜2社のパイロット向けホワイトラベル版",
    "roadmap.item.6.0.0.features.2":
        "企業向け Game9K の公開ページ",
    "about.reasonsTitle":
        "Game9K で遊ぶ10の理由",
    "about.reason1Title":
        "ベトナム語ファースト",
    "about.reason1Text":
        "画面・検索・ヘルプはベトナム語、ほか11言語に対応。",
    "about.reason2Title":
        "速いゲームを優先",
    "about.reason2Text":
        "読み込み時間を計測して品質スコアに反映。遅いゲームは棚の下へ。",
    "about.reason3Title":
        "スマホ優先の設計",
    "about.reason3Text":
        "インストール不要。段階的に読み込み、大きなボタン、下から開くフォーム。",
    "about.reason4Title":
        "厳選の棚とスコア公開",
    "about.reason4Text":
        "各ゲームにQスコア。タップすると棚に並んだ理由がわかります。",
    "about.reason5Title":
        "上達が見える",
    "about.reason5Text":
        "レベル、記録、6つのスキル、連続日数、年間まとめを全ゲームから集計。",
    "about.reason6Title":
        "Zaloで友だちを誘う",
    "about.reason6Text":
        "リザルトカードや挑戦リンクを送ろう。友だちグループで連続記録とランキングを共有。",
    "about.reason7Title":
        "毎日ひとつのチャレンジ",
    "about.reason7Text":
        "デイリーチャレンジ、休める連続記録、クリスマスなどの季節イベント。",
    "about.reason8Title":
        "ベトナムの法律を順守",
    "about.reason8Text":
        "18歳未満はプレイ時間を制限。カードゲーム・ギャンブルなし。",
    "about.reason9Title":
        "今すぐ遊んで、アカウントは後で",
    "about.reason9Text":
        "進行状況は端末に保存。全端末で使いたくなったら Zalo でログイン。",
    "about.reason10Title":
        "透明性、現金で釣らない",
    "about.reason10Text":
        "厳選の計算式は公開。紹介で現金を配らず、ユーザー数を水増ししない。",
    "adm.tabCuration":
        "ゲーム審査",
    "cur.shelf.FEATURED":
        "注目",
    "cur.shelf.SHELF":
        "棚に掲載",
    "cur.shelf.TRIAL":
        "お試し",
    "cur.shelf.HIDDEN":
        "非表示",
    "cur.shelf.REMOVED":
        "削除済み",
    "cur.all":
        "すべて",
    "cur.search":
        "ゲーム名で検索…",
    "cur.snapshot":
        "Q算出日 {date}",
    "cur.loadError":
        "一覧を読み込めませんでした。",
    "cur.empty":
        "該当するゲームはありません。",
    "cur.page":
        "{page}/{pages} ページ",
    "cur.prev":
        "前へ",
    "cur.next":
        "次へ",
    "cur.sessions":
        "{n} 回読み込み / 28日",
    "cur.colShelf":
        "棚",
    "cur.colAge":
        "年齢",
    "cur.ageAll":
        "全年齢",
    "cur.colSkill1":
        "主スキル",
    "cur.colSkill2":
        "副スキル",
    "cur.noSkill":
        "なし",
    "cur.colPanel":
        "審査スコア P (0–100)",
    "cur.reason":
        "理由（管理チーム用の記録）",
    "cur.save":
        "保存",
    "cur.saved":
        "保存しました",
    "cur.error":
        "保存できませんでした",
    "cur.reasonRequired":
        "非表示・削除には理由が必要です",
};

const ko: Catalogue = {
    "nav.home":
        "홈",
    "nav.search":
        "검색",
    "nav.openSearch":
        "검색 열기",
    "nav.closeSearch":
        "검색 닫기",
    "nav.menu":
        "메뉴",
    "nav.searchPlaceholder":
        "게임 검색...",
    "nav.signIn":
        "로그인",
    "nav.language":
        "언어",
    "nav.languageChange":
        "언어 변경",
    "theme.enableLight":
        "라이트 모드 켜기",
    "theme.enableDark":
        "다크 모드 켜기",
    "footer.navigation":
        "탐색",
    "footer.legal":
        "법적 고지",
    "footer.about":
        "소개",
    "footer.terms":
        "서비스 약관",
    "footer.privacy":
        "개인정보 처리방침",
    "footer.aboutGame9K":
        "Game9K 소개",
    "footer.roadmap":
        "로드맵",
    "footer.rights":
        "모든 권리 보유.",
    "footer.poweredBy":
        "게임 데이터 제공",
    "home.title":
        "Game9K",
    "home.trending":
        "지금 인기",
    "home.bestOf2024":
        "2026 최고작",
    "home.recentlyReleased":
        "최근 출시",
    "home.comingSoon":
        "출시 예정",
    "home.unavailableTitle":
        "게임 카탈로그를 일시적으로 사용할 수 없습니다",
    "home.unavailableText":
        "게임 데이터 제공업체에 연결하지 못했습니다. 사이트의 나머지 부분은 정상적으로 작동합니다 — 몇 분 후 다시 시도해 주세요.",
    "games.none":
        "게임을 찾을 수 없습니다",
    "intro.subtitle":
        "**이미 보유하고 있거나 플레이할 예정이지만 아직 시작하거나 끝낼 시간이 없는 \"해 볼 만한\" 게임의 to-do 리스트**입니다. **개인 라이브러리를 관리**하고 어떤 게임을 먼저, 어떤 게임을 나중에 할지 정할 수 있어 부담스럽지 않고 놓치는 게임도 없습니다. 주로 **플레이 전이나 플레이 중**에 사용합니다(진행 상황 추적: 시작 전, 플레이 중, 완료, 일시정지).",
    "intro.joinGamers":
        "게이머 커뮤니티에 함께하세요",
    "intro.openBacklog":
        "내 to-do 리스트 열기",
    "intro.f1Title":
        "\"해 볼 만한\" 게임 to-do 리스트",
    "intro.f1Text":
        "계속 늘어나는 게임 컬렉션을 손쉽게 정리하세요",
    "intro.f2Title":
        "진행 상황 추적",
    "intro.f2Text":
        "게임 여정과 완료 상태를 모니터링하세요",
    "intro.f3Title":
        "게임 발견",
    "intro.f3Text":
        "방대한 데이터베이스에서 다음 최애 게임을 찾아보세요",
    "intro.f4Title":
        "XP와 패밀리",
    "intro.f4Text":
        "XP를 얻고 레벨업하며 친구들과 패밀리에서 함께 플레이",
    "intro.f5Title":
        "플레이어와 소통",
    "intro.f5Text":
        "게임 경험을 커뮤니티와 공유하세요",
    "intro.f6Title":
        "게임 리뷰",
    "intro.f6Text":
        "리뷰를 읽고 작성하여 다른 게이머의 선택을 도우세요",
    "intro.gamesInDatabase":
        "아케이드 게임",
    "intro.priceMonitoring":
        "언제 어디서나 플레이",
    "intro.free":
        "무료",
    "intro.forever":
        "영구 무료",
    "signIn.title":
        "Game9K에 오신 것을 환영합니다",
    "signIn.join":
        "게이밍 커뮤니티에 참여하세요",
    "signIn.google":
        "Google로 로그인",
    "signIn.discord":
        "Discord로 로그인",
    "signIn.backHome":
        "홈으로 돌아가기",
    "signIn.discordUnavailable":
        "Game9K에 Discord가 아직 설정되지 않았습니다. Google로 로그인해 주세요.",
    "signIn.failed":
        "로그인에 실패했습니다. 다시 시도해 주세요.",
    "signIn.moreSoon":
        "더 많은 로그인 방법이 곧 제공됩니다!",
    "signIn.featureProgress":
        "게임 진행 상황 추적",
    "signIn.featureDiscover":
        "새로운 게임 발견",
    "signIn.featureShare":
        "게임 여정 공유",
    "status.played":
        "완료",
    "status.playing":
        "플레이 중",
    "status.dropped":
        "일시정지",
    "status.planToPlay":
        "시작 전",
    "status.set":
        "다음으로 설정:",
    "status.remove":
        "클릭하여 상태 해제",
    "search.title":
        "게임 검색",
    "search.placeholder":
        "게임, 장르, 테마 검색...",
    "search.button":
        "검색",
    "search.resultsFor":
        "“{term}” 검색 결과 {count}개",
    "search.searchingFor":
        "“{term}”에 대한 결과를 계속 찾는 중입니다",
    "search.filtersActive":
        "활성 필터 {count}개",
    "search.filters":
        "필터",
    "search.openFilters":
        "필터 열기",
    "search.applyFilters":
        "필터 적용",
    "search.noResultsLine":
        "검색 완료 — “{term}”에 맞는 게임이 아직 없어요",
    "search.noGamesTitle":
        "아직 결과 없음",
    "search.noGamesText":
        "“{term}”에 맞는 게임이 없어요. 다른 검색어를 쓰거나 필터를 줄여 보세요.",
    "search.clear":
        "검색 지우기",
    "search.startTitle":
        "검색을 시작하세요",
    "search.startText":
        "게임 이름, 장르 또는 테마를 입력해 멋진 게임을 찾아보세요.",
    "filters.genres":
        "장르",
    "filters.themes":
        "테마",
    "filters.platforms":
        "플랫폼",
    "filters.perspectives":
        "시점",
    "filters.gameModes":
        "게임 모드",
    "profile.memberSince":
        "{date}부터 활동",
    "profile.allStatuses":
        "전체",
    "profile.games":
        "게임",
    "profile.reviews":
        "리뷰",
    "profile.searchPlaceholder":
        "게임 검색...",
    "profile.noGamesYetTitle":
        "아직 게임이 없습니다",
    "profile.noGamesYetText":
        "이 사용자는 아직 컬렉션에 게임을 추가하지 않았습니다.",
    "profile.noGamesFoundTitle":
        "게임을 찾을 수 없습니다",
    "profile.noGamesFoundSearch":
        "{category}에서 “{term}”에 해당하는 게임이 없습니다.",
    "profile.noGamesInCategory":
        "{category}에 아직 게임이 없습니다.",
    "profile.loadingGames":
        "게임 불러오는 중...",
    "profile.previous":
        "이전",
    "profile.next":
        "다음",
    "profile.pageOf":
        "{total}페이지 중 {page}페이지",
    "profile.suspended":
        "계정 정지됨",
    "profile.suspendedText":
        "이 사용자는 차단되어 사이트에 접근할 수 없습니다.",
    "profile.unknown":
        "알 수 없음",
    "settings.title":
        "프로필 설정",
    "settings.displayName":
        "표시 이름",
    "settings.displayNamePlaceholder":
        "표시 이름을 입력하세요",
    "settings.displayNameHelp":
        "다른 사용자에게 이 이름으로 표시됩니다",
    "settings.username":
        "사용자 이름",
    "settings.usernamePlaceholder":
        "사용자 이름을 입력하세요",
    "settings.usernameAvailable":
        "사용 가능한 사용자 이름입니다",
    "settings.usernameTaken":
        "이미 사용 중인 사용자 이름입니다",
    "settings.usernameHelp":
        "3~255자여야 합니다. 영문자, 숫자, 밑줄(_), 하이픈(-)만 허용되며 공백은 사용할 수 없습니다.",
    "settings.bio":
        "소개",
    "settings.bioPlaceholder":
        "자신을 소개해 주세요...",
    "settings.bioCounter":
        "{count}/500자",
    "settings.publicProfile":
        "내 프로필 공개하기",
    "settings.publicProfileHelp":
        "켜면 다른 사용자가 내 프로필과 게임 컬렉션을 볼 수 있습니다",
    "settings.publicReviews":
        "내 리뷰 모두 공개하기",
    "settings.publicReviewsHelp":
        "켜면 게임 페이지에 작성한 리뷰를 다른 사람이 읽을 수 있습니다. 끄면 본인과 관리자만 볼 수 있으며, 위의 프로필 설정과는 별개입니다.",
    "settings.save":
        "변경사항 저장",
    "settings.saving":
        "저장 중...",
    "settings.loading":
        "불러오는 중...",
    "settings.updated":
        "프로필이 업데이트되었습니다!",
    "settings.updateFailed":
        "프로필 업데이트에 실패했습니다",
    "settings.updateError":
        "프로필을 업데이트하는 중 오류가 발생했습니다",
    "settings.invalidUsername":
        "사용자 이름 형식이 올바르지 않습니다",
    "settings.invalidResponse":
        "서버 오류: 응답 형식이 올바르지 않습니다",
    "error.title":
        "문제가 발생했습니다!",
    "error.text":
        "예기치 않은 오류가 발생했습니다: {name}",
    "error.retry":
        "다시 시도",
    "error.or":
        "또는",
    "error.home":
        "홈으로 돌아가기",
    "notFound.title":
        "404 - 페이지를 찾을 수 없습니다",
    "notFound.text":
        "죄송합니다. 찾으시는 페이지를 찾을 수 없습니다.",
    "roadmap.title":
        "Game9K 로드맵",
    "roadmap.subtitle":
        "시간순 업데이트로 Game9K의 발전 과정을 확인하세요. 첫 출시부터 앞으로의 기능까지.",
    "roadmap.statusCompleted":
        "완료",
    "roadmap.statusInProgress":
        "진행 중",
    "roadmap.statusPlanned":
        "예정",
    "roadmap.categoryMajor":
        "주요",
    "roadmap.categoryMinor":
        "부수",
    "roadmap.categoryPatch":
        "패치",
    "roadmap.newFeatures":
        "새 기능",
    "roadmap.improvements":
        "개선",
    "roadmap.fixes":
        "수정",
    "roadmap.contribute":
        "Game9K 개발에 기여하고 싶으신가요?",
    "roadmap.item.3.0.0.title":
        "향후 기능",
    "roadmap.item.3.0.0.description":
        "다음 메이저 버전에 예정된 기능입니다.",
    "roadmap.item.3.0.0.features.1":
        "소셜 기능과 친구 시스템",
    "roadmap.item.3.0.0.features.2":
        "\"해 볼 만한\" 게임 to-do 리스트 내보내기",
    "roadmap.item.3.0.0.features.3":
        "사용자 지정 업적 시스템",
    "roadmap.item.3.0.0.features.4":
        "더 많은 게임 플랫폼 연동",
    "roadmap.item.3.0.0.features.5":
        "고급 게임 분석과 통계",
    "roadmap.item.3.0.0.features.6":
        "사용자 지정 태그 시스템",
    "roadmap.item.3.0.0.features.7":
        "취향에 맞춘 게임 추천",
    "roadmap.item.3.0.0.features.8":
        "XP/HP 및 연속 기록 시스템(게이미피케이션)",
    "roadmap.item.3.0.0.features.9":
        "패밀리 코너: 플레이어 진행 상황을 함께 보는 보호자 뷰",
    "roadmap.item.3.0.0.improvements.1":
        "더 개인화된 사용자 대시보드",
    "roadmap.item.3.0.0.improvements.2":
        "모바일 경험 개선",
    "roadmap.item.3.0.0.improvements.3":
        "고급 필터와 검색",
    "roadmap.item.2.0.0.title":
        "플랫폼 전면 리뉴얼",
    "roadmap.item.2.0.0.description":
        "현대적인 디자인으로 전면 개편하고 기능을 확장했으며, 사용자 관리와 리뷰 시스템을 갖췄습니다.",
    "roadmap.item.2.0.0.features.1":
        "현대적인 UI로 전면 디자인 개편",
    "roadmap.item.2.0.0.features.2":
        "텍스트 리뷰와 1~5점 별점을 지원하는 리뷰 시스템",
    "roadmap.item.2.0.0.features.3":
        "관리자 대시보드",
    "roadmap.item.2.0.0.features.4":
        "리뷰와 프로필 신고 시스템",
    "roadmap.item.2.0.0.features.5":
        "새로운 로그인 방식: Discord, Steam",
    "roadmap.item.2.0.0.features.6":
        "소개글과 공개 범위 설정이 있는 프로필",
    "roadmap.item.2.0.0.features.7":
        "프로필 공개·비공개 선택",
    "roadmap.item.2.0.0.features.8":
        "프로필에서 리뷰 기록 확인",
    "roadmap.item.2.0.0.features.9":
        "신고 처리를 위한 관리자 티켓",
    "roadmap.item.2.0.0.features.10":
        "사용자 차단·정지 시스템",
    "roadmap.item.2.0.0.features.11":
        "이용약관 및 개인정보 처리방침 개정",
    "roadmap.item.2.0.0.features.12":
        "발전 과정을 볼 수 있는 새 로드맵 페이지",
    "roadmap.item.2.0.0.improvements.1":
        "to-do 리스트를 4개 상태로 단순화",
    "roadmap.item.2.0.0.improvements.2":
        "게임 상태를 더 적은 단계로 선택",
    "roadmap.item.2.0.0.improvements.3":
        "게임 페이지를 열지 않고 카드에서 상태 변경",
    "roadmap.item.2.0.0.improvements.4":
        "편집 항목이 늘어난 프로필 개편",
    "roadmap.item.2.0.0.improvements.5":
        "처음 온 사용자를 위한 홈 화면 개선",
    "roadmap.item.2.0.0.improvements.6":
        "내비게이션과 사용성 개선",
    "roadmap.item.2.0.0.improvements.7":
        "모바일 대응 개선",
    "roadmap.item.2.0.0.improvements.8":
        "성능과 로딩 시간 최적화",
    "roadmap.item.2.0.0.fixes.1":
        "여러 UI 불일치 수정",
    "roadmap.item.2.0.0.fixes.2":
        "로그인 예외 상황 수정",
    "roadmap.item.2.0.0.fixes.3":
        "오류 처리와 안내 문구 개선",
    "roadmap.item.2.0.0.fixes.4":
        "데이터베이스 최적화",
    "roadmap.item.1.0.0.title":
        "실시간 가격 비교 출시",
    "roadmap.item.1.0.0.description":
        "실시간 가격 비교와 사용성 개선을 담은 정식 버전입니다.",
    "roadmap.item.1.0.0.features.1":
        "실시간 가격 비교 시스템",
    "roadmap.item.1.0.0.features.2":
        "성공·오류 알림",
    "roadmap.item.1.0.0.features.3":
        "기본 사용자 이미지",
    "roadmap.item.1.0.0.features.4":
        "서버에서 사용자 데이터 불러오기",
    "roadmap.item.1.0.0.improvements.1":
        "게임 상태 변경 창 개선",
    "roadmap.item.1.0.0.improvements.2":
        "프로필 페이지와 사용자 메뉴 개선",
    "roadmap.item.1.0.0.improvements.3":
        "서버 로딩으로 성능 최적화",
    "roadmap.item.1.0.0.fixes.1":
        "불필요한 파일 정리",
    "roadmap.item.1.0.0.fixes.2":
        "UI와 반응형 수정",
    "roadmap.item.beta-6.title":
        "법적 고지와 정책",
    "roadmap.item.beta-6.description":
        "법적 고지 페이지와 개인정보 처리방침을 추가했습니다.",
    "roadmap.item.beta-6.features.1":
        "이용약관",
    "roadmap.item.beta-6.features.2":
        "개인정보 처리방침",
    "roadmap.item.beta-6.features.3":
        "푸터의 개발자 정보",
    "roadmap.item.beta-6.improvements.1":
        "법적 페이지 내비게이션 구조 개선",
    "roadmap.item.beta-6.improvements.2":
        "푸터 정보 보완",
    "roadmap.item.beta-5.title":
        "게임 관리 시스템",
    "roadmap.item.beta-5.description":
        "게임 상태 관리 시스템을 완성했습니다.",
    "roadmap.item.beta-5.features.1":
        "사용자별 게임 상태 조회 API",
    "roadmap.item.beta-5.features.2":
        "게임 목록에 IGDB 데이터 연동",
    "roadmap.item.beta-5.features.3":
        "재사용 가능한 게임 카드 컴포넌트",
    "roadmap.item.beta-5.features.4":
        "게임 목록 페이지네이션",
    "roadmap.item.beta-5.improvements.1":
        "요청 제한 최적화(분당 60회)",
    "roadmap.item.beta-5.improvements.2":
        "컴포넌트 구조 개선",
    "roadmap.item.beta-5.fixes.1":
        "배포와 이미지 설정 수정",
    "roadmap.item.beta-5.fixes.2":
        "데이터베이스 쿼리 최적화",
    "roadmap.item.beta-4.title":
        "사용자 프로필 시스템",
    "roadmap.item.beta-4.description":
        "사용자 프로필 시스템을 구현했습니다.",
    "roadmap.item.beta-4.features.1":
        "사용자 프로필 페이지",
    "roadmap.item.beta-4.features.2":
        "고유 사용자 이름 시스템",
    "roadmap.item.beta-4.features.3":
        "개인화된 홈 화면",
    "roadmap.item.beta-4.features.4":
        "사용자 설정 페이지",
    "roadmap.item.beta-4.improvements.1":
        "로그인 화면 개선",
    "roadmap.item.beta-4.improvements.2":
        "더 나은 내비게이션 경험",
    "roadmap.item.beta-4.fixes.1":
        "설정 페이지 빌드 오류 수정",
    "roadmap.item.beta-4.fixes.2":
        "모든 경로에서 로그인 검사",
    "roadmap.item.beta-3.title":
        "Prisma 마이그레이션",
    "roadmap.item.beta-3.description":
        "데이터베이스를 Prisma ORM으로 전면 이전했습니다.",
    "roadmap.item.beta-3.features.1":
        "Prisma ORM 완전 연동",
    "roadmap.item.beta-3.features.2":
        "최적화된 데이터베이스 스키마",
    "roadmap.item.beta-3.features.3":
        "Prisma 기반 NextAuth.js 어댑터",
    "roadmap.item.beta-3.improvements.1":
        "데이터베이스 연결 관리 개선",
    "roadmap.item.beta-3.improvements.2":
        "성능을 위한 쿼리 최적화",
    "roadmap.item.beta-3.fixes.1":
        "Prisma 배포 문제 수정",
    "roadmap.item.beta-3.fixes.2":
        "API에서 로그인 검사",
    "roadmap.item.beta-2.title":
        "성능과 UI 개선",
    "roadmap.item.beta-2.description":
        "성능을 최적화하고 UI를 개선했습니다.",
    "roadmap.item.beta-2.improvements.1":
        "img 태그를 Next.js Image로 교체",
    "roadmap.item.beta-2.improvements.2":
        "빈 결과 컴포넌트 개선",
    "roadmap.item.beta-2.improvements.3":
        "데이터베이스 연결 최적화",
    "roadmap.item.beta-2.fixes.1":
        "배포와 IGDB 프록시 설정 수정",
    "roadmap.item.beta-2.fixes.2":
        "창에서 게임 상태 자동 채우기",
    "roadmap.item.beta-1.title":
        "첫 베타 버전",
    "roadmap.item.beta-1.description":
        "기본 로그인과 내비게이션을 갖춘 Game9K의 첫 베타 버전입니다.",
    "roadmap.item.beta-1.features.1":
        "기본 Google OAuth 로그인",
    "roadmap.item.beta-1.features.2":
        "반응형 내비게이션 바",
    "roadmap.item.beta-1.features.3":
        "IGDB API 연동 게임 검색",
    "roadmap.item.beta-1.features.4":
        "게임 상세 페이지",
    "roadmap.item.beta-1.features.5":
        "게임 상태 변경 시스템",
    "about.title":
        "Game9K 소개",
    "about.subtitle":
        "모두를 위한 즉시 플레이 게임 포털: 열면 바로 플레이, 성장 확인, 친구 초대.",
    "about.missionTitle":
        "우리의 사명",
    "about.missionP1":
        "Game9K는 최고의 웹 게임을 골라 휴대폰이나 컴퓨터에서 설치도 계정도 없이 바로 즐길 수 있게 합니다.",
    "about.missionP2":
        "모든 판이 쌓입니다: 기록, 연속 일수, 기술이 모든 게임에서 자라고, 링크 하나면 친구를 부를 수 있어요.",
    "about.communityTitle":
        "커뮤니티 중심",
    "about.communityP1":
        "하지만 Game9K는 개인용 트래커 그 이상입니다. 플레이어가 플레이어를 위해 만든 커뮤니티 중심 플랫폼입니다.",
    "about.communityP2":
        "새로운 작품을 찾든, 기존 컬렉션을 분류하든, 친구와 게임 목록을 공유하든 Game9K가 도와드립니다. 우리의 목표는 게이머를 하나로 모으고, 경험을 나누고 새로운 경험을 발견하는 공간을 만드는 것입니다.",
    "about.offerTitle":
        "제공하는 것",
    "about.offer1Title":
        "게임 관리",
    "about.offer1Text":
        "사용자 지정 상태, 진행 상황 추적, 개인화된 분류로 게임 컬렉션을 정리하세요.",
    "about.offer2Title":
        "발견",
    "about.offer2Text":
        "고급 검색 필터, 인기 작품, 맞춤 추천으로 수천 개의 게임을 탐색하세요.",
    "about.offer3Title":
        "커뮤니티",
    "about.offer3Text":
        "다른 게이머와 연결되고 게임 여정을 공유하며 커뮤니티 기능으로 새 작품을 발견하세요.",
    "about.offer4Title":
        "크로스 플랫폼",
    "about.offer4Text":
        "모든 기기에서 작동하는 반응형 디자인으로 어디서나 게임 라이브러리에 접속하세요.",
    "about.futureTitle":
        "앞으로",
    "about.futureP1":
        "다음 단계로 Game9K는 베트남 게임 스튜디오에 문을 엽니다: 게임 제출, 실제 지표 확인, 수익 대부분 지급.",
    "about.futureP2":
        "전체 계획은 로드맵 페이지에 있어요. 즐겁게 플레이하세요!",
    "about.contactTitle":
        "문의하기",
    "about.contactText":
        "제안이나 의견이 있으시거나 그냥 인사를 하고 싶으신가요? 언제든 들려주세요!",
    "about.contactButton":
        "문의하기",
    "nav.profile":
        "프로필",
    "nav.settings":
        "설정",
    "nav.adminPanel":
        "관리자 패널",
    "nav.logout":
        "로그아웃",
    "settings.steamAccount":
        "Steam 계정",
    "settings.steamLinked":
        "Steam이 연동되었습니다.",
    "settings.steamNotLinkedText":
        "Steam 계정을 연동하면 Steam으로 로그인하고 관련 기능을 사용할 수 있습니다.",
    "settings.steamLink":
        "Steam 연동",
    "settings.steamUnlink":
        "Steam 연동 해제",
    "settings.steamUnlinked":
        "Steam 연동이 해제되었습니다.",
    "settings.steamLinkFailed":
        "Steam 계정 연동에 실패했습니다.",
    "settings.steamLinkError":
        "Steam 연동 중 예기치 않은 오류가 발생했습니다.",
    "settings.steamUnlinkFailed":
        "Steam 연동 해제에 실패했습니다.",
    "settings.steamUnlinkError":
        "Steam 연동 해제 중 예기치 않은 오류가 발생했습니다.",
    "settings.steamAlreadyLinked":
        "이 Steam 계정은 이미 다른 계정에 연동되어 있습니다.",
    "gameinfo.ratings":
        "평점",
    "gameinfo.igdbCommunity":
        "IGDB 커뮤니티",
    "gameinfo.igdbCritics":
        "IGDB 평론",
    "gameinfo.igdbRating":
        "IGDB 평점",
    "gameinfo.userReviews":
        "플레이어 리뷰",
    "gameinfo.gameDetails":
        "게임 정보",
    "gameinfo.genres":
        "장르",
    "gameinfo.themes":
        "테마",
    "gameinfo.perspective":
        "시점",
    "gameinfo.gameModes":
        "게임 모드",
    "gameinfo.releaseDate":
        "출시일",
    "gameinfo.platforms":
        "플랫폼",
    "gameinfo.languageSupport":
        "지원 언어",
    "gameinfo.filterLanguages":
        "언어 필터...",
    "gameinfo.noLanguages":
        "언어를 찾을 수 없습니다.",
    "gameinfo.involvedCompanies":
        "참여 기업",
    "gameinfo.developer":
        "개발",
    "gameinfo.porting":
        "이식",
    "gameinfo.publisher":
        "배급",
    "gameinfo.supporting":
        "지원",
    "gameinfo.shareThisGame":
        "이 게임 공유하기",
    "gamepage.summary":
        "요약",
    "gamepage.story":
        "스토리",
    "gamepage.bestDeals":
        "최고의 할인",
    "gamepage.viewAllDeals":
        "할인 {count}개 모두 보기",
    "gamepage.expandedGames":
        "확장 게임",
    "gamepage.expansions":
        "확장팩",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "번들",
    "gamepage.remakes":
        "리메이크",
    "gamepage.remasters":
        "리마스터",
    "gamepage.parentGame":
        "원작 게임",
    "gamepage.standaloneExpansions":
        "독립 확장팩",
    "gamepage.forks":
        "파생작",
    "gamepage.similarGames":
        "비슷한 게임",
    "reviews.title":
        "리뷰",
    "reviews.count":
        "이 게임의 리뷰 {count}개",
    "reviews.write":
        "리뷰 작성",
    "reviews.loginToWrite":
        "로그인하고 리뷰 작성하기",
    "reviews.emptyTitle":
        "첫 리뷰를 남겨 보세요!",
    "reviews.emptyText":
        "의견을 공유해 다른 플레이어가 이 게임을 발견하도록 도와주세요.",
    "reviews.loadingTitle":
        "리뷰 불러오는 중",
    "reviews.loadingText":
        "최신 리뷰를 가져오는 중...",
    "reviews.errorTitle":
        "리뷰를 불러오지 못했습니다",
    "reviews.tryAgain":
        "다시 시도",
    "reviews.noneTitle":
        "아직 리뷰가 없습니다",
    "reviews.noneText":
        "{username}님이 아직 리뷰를 작성하지 않았습니다.",
    "reviews.updating":
        "업데이트 중...",
    "reviews.sortDate":
        "날짜",
    "reviews.sortRating":
        "평점",
    "reviews.pageOf":
        "{total}페이지 중 {page}페이지",
    "reviews.previous":
        "이전",
    "reviews.next":
        "다음",
    "reviews.edited":
        "수정됨",
    "reviews.noText":
        "리뷰 내용이 없습니다",
    "review.edit":
        "수정",
    "review.delete":
        "삭제",
    "review.deleteAsAdmin":
        "관리자로 삭제",
    "review.report":
        "신고",
    "review.ban":
        "차단",
    "review.deleteTitle":
        "리뷰 삭제",
    "review.cannotUndo":
        "이 작업은 되돌릴 수 없습니다",
    "review.deleteConfirm":
        "이 리뷰를 삭제하시겠습니까? 이 작업은 영구적이며 되돌릴 수 없습니다.",
    "review.deleteConfirmAdmin":
        "관리자 권한으로 이 리뷰를 삭제하시겠습니까? 이 작업은 영구적이며 되돌릴 수 없습니다.",
    "review.showLess":
        "접기",
    "review.showMore":
        "더 보기",
    "review.reportTitle":
        "리뷰 신고",
    "review.reportSubtitle":
        "이 리뷰가 부적절하거나 모욕적인 이유를 알려주세요.",
    "review.reportReason":
        "사유",
    "review.reportPlaceholder":
        "문제를 설명해 주세요 (예: 괴롭힘, 혐오 발언, 스팸 등)",
    "review.reportSubmitted":
        "신고가 접수되었습니다. 커뮤니티 안전에 도움을 주셔서 감사합니다.",
    "review.reportSubmit":
        "신고 접수",
    "review.reporting":
        "전송 중...",
    "review.banTitle":
        "사용자 차단",
    "review.banPermanent":
        "이 작업은 영구적입니다",
    "review.banConfirm":
        "{name} 사용자를 차단하시겠습니까? 이 작업을 하면 사용자는 사이트의 모든 기능에 접근할 수 없습니다.",
    "review.banReasonLabel":
        "차단 사유:",
    "review.banReasonPlaceholder":
        "차단 사유를 입력하세요...",
    "review.banning":
        "차단 중...",
    "review.banAction":
        "사용자 차단",
    "review.banFailed":
        "사용자를 차단하지 못했습니다",
    "review.counter":
        "{count}/500자",
    "reviewform.editTitle":
        "리뷰 수정",
    "reviewform.writeTitle":
        "리뷰 작성",
    "reviewform.editSubtitle":
        "이 게임에 대한 의견을 업데이트하세요",
    "reviewform.writeSubtitle":
        "이 게임에 대한 의견을 공유하세요",
    "reviewform.ratingLabel":
        "평점 *",
    "reviewform.opinionLabel":
        "의견 (선택)",
    "reviewform.opinionPlaceholder":
        "이 게임에 대한 의견을 공유하세요... (최대 2000자)",
    "reviewform.opinionHelp":
        "좋았던 점이나 아쉬웠던 점, 게임성, 그래픽, 스토리 등을 적어 주세요.",
    "reviewform.publish":
        "리뷰 게시",
    "reviewform.update":
        "리뷰 업데이트",
    "reviewform.saving":
        "저장 중...",
    "reviewform.selectRating":
        "평점을 선택해 주세요.",
    "share.text":
        "Game9K에서 {title}을(를) 확인해 보세요!",
    "share.twitter":
        "Twitter에 공유",
    "share.facebook":
        "Facebook에 공유",
    "share.reddit":
        "Reddit에 공유",
    "share.whatsapp":
        "WhatsApp에 공유",
    "share.copy":
        "링크 복사",
    "share.copied":
        "링크가 복사되었습니다",
    "errors.gameNotFoundTitle":
        "앗! 게임을 찾을 수 없습니다",
    "errors.gameNotFoundText":
        "죄송합니다. 찾으시는 게임을 찾을 수 없습니다.",
    "errors.userNotFoundTitle":
        "앗! 사용자를 찾을 수 없습니다",
    "errors.userNotFoundText":
        "죄송합니다. 찾으시는 사용자를 찾을 수 없습니다.",
    "errors.privateProfileTitle":
        "비공개 프로필",
    "errors.privateProfileText":
        "이 프로필은 비공개라 볼 수 없습니다.",
    "banned.title":
        "계정 정지됨",
    "banned.text":
        "이용 약관을 위반하여 계정이 정지되었습니다. 사이트의 어떤 기능도 사용할 수 없습니다.",
    "banned.contact":
        "오류라고 생각되면 지원팀에 문의하세요.",
    "banned.signOut":
        "로그아웃",
    "adminView.title":
        "관리자 보기: 비공개 프로필입니다",
    "adminView.text":
        "관리자는 공개 설정과 관계없이 모든 프로필을 볼 수 있습니다.",
    "legal.navTerms":
        "이용 약관",
    "legal.navPrivacy":
        "개인정보 처리방침",
    "cancel":
        "취소",
    "review.close":
        "닫기",
    "reviews.errorCreating":
        "리뷰 작성 중 오류",
    "reviews.errorUpdating":
        "리뷰 수정 중 오류",
    "reviews.errorDeleting":
        "리뷰 삭제 중 오류",
    "reviews.pageLabel":
        "페이지",
    "reviews.pageOfTail":
        "/ {total}",
    "modal.trackProgress":
        "진행 상황 기록",
    "modal.trackSubtitle":
        "이 게임과의 기록을 남겨 보세요!",
    "modal.status":
        "상태",
    "modal.update":
        "상태 업데이트",
    "modal.updating":
        "업데이트 중...",
    "modal.updateSuccess":
        "게임 상태가 업데이트되었습니다",
    "modal.updateFailed":
        "게임 상태 업데이트에 실패했습니다. 다시 시도해 주세요.",
    "adm.pageTitle":
        "관리자 대시보드",
    "adm.pageSubtitle":
        "사용자, 리뷰 및 시스템 설정을 관리합니다",
    "adm.tabUsers":
        "사용자 관리",
    "adm.tabReviews":
        "리뷰 관리",
    "adm.tabReports":
        "신고",
    "adm.tabStats":
        "시스템 통계",
    "adm.tabSecurity":
        "보안 설정",
    "adm.tabAudit":
        "감사 로그",
    "adm.loading":
        "불러오는 중...",
    "adm.searchUsers":
        "사용자 검색...",
    "adm.allRoles":
        "모든 역할",
    "adm.roleUsers":
        "사용자",
    "adm.roleAdmins":
        "관리자",
    "adm.allStatus":
        "모든 상태",
    "adm.statusActive":
        "활성",
    "adm.statusBanned":
        "차단됨",
    "adm.usersFound":
        "사용자 {count}명 찾음",
    "adm.adminBadge":
        "관리자",
    "adm.bannedBadge":
        "차단됨",
    "adm.joined":
        "{when} 가입",
    "adm.reviewsCount":
        "리뷰 {count}개",
    "adm.gamesCount":
        "게임 {count}개",
    "adm.banUser":
        "사용자 차단",
    "adm.unbanUser":
        "차단 해제",
    "adm.banTitle":
        "사용자 차단",
    "adm.banWillBan":
        "{name}님을 영구적으로 차단합니다",
    "adm.banReasonLabel":
        "차단 사유:",
    "adm.banReasonPlaceholder":
        "이 사용자를 차단하는 사유를 입력하세요...",
    "adm.banning":
        "차단 중...",
    "adm.searchReviews":
        "리뷰 검색...",
    "adm.allRatings":
        "모든 평점",
    "adm.stars":
        "별점 {count}개",
    "adm.allReviews":
        "모든 리뷰",
    "adm.edited":
        "수정됨",
    "adm.original":
        "원본",
    "adm.reviewsFound":
        "리뷰 {count}개 찾음",
    "adm.reviewForGame":
        "게임 ID 리뷰:",
    "adm.deleteReview":
        "리뷰 삭제",
    "adm.reports":
        "신고",
    "adm.filterAll":
        "전체",
    "adm.filterPending":
        "대기 중",
    "adm.filterResolved":
        "해결됨",
    "adm.filterDismissed":
        "기각됨",
    "adm.colReporter":
        "신고자",
    "adm.colTarget":
        "대상",
    "adm.colReportedUser":
        "신고된 사용자",
    "adm.colReason":
        "사유",
    "adm.colStatus":
        "상태",
    "adm.colCreated":
        "생성일",
    "adm.colNotes":
        "메모",
    "adm.colActions":
        "작업",
    "adm.noReports":
        "신고가 없습니다",
    "adm.openTarget":
        "대상 열기 ↗",
    "adm.viewNotes":
        "메모 보기",
    "adm.resolve":
        "해결",
    "adm.dismiss":
        "기각",
    "adm.total":
        "전체: {count}",
    "adm.prev":
        "이전",
    "adm.next":
        "다음",
    "adm.pageOf":
        "{total}페이지 중 {page}페이지",
    "adm.resolveReport":
        "신고 해결",
    "adm.dismissReport":
        "신고 기각",
    "adm.addNotes":
        "결정을 기록할 선택적 메모를 추가하세요.",
    "adm.resolutionNotes":
        "해결 메모",
    "adm.resolutionPlaceholder":
        "취한 조치를 설명하거나 맥락을 제공하세요 (선택)",
    "adm.charsCounter":
        "{count}/1000자",
    "adm.saving":
        "저장 중...",
    "adm.notesTitle":
        "해결 메모",
    "adm.notesSubtitle":
        "해결 또는 기각 시 운영자가 작성합니다.",
    "adm.close":
        "닫기",
    "adm.reportResolved":
        "신고가 해결되었습니다",
    "adm.reportDismissed":
        "신고가 기각되었습니다",
    "adm.reportUpdateFailed":
        "신고를 업데이트하지 못했습니다",
    "adm.reportLoadFailed":
        "신고를 불러오지 못했습니다",
    "adm.statsTitle":
        "시스템 통계",
    "adm.statsSubtitle":
        "플랫폼 활동과 사용자 참여 개요",
    "adm.statsFailed":
        "통계를 불러오지 못했습니다",
    "adm.totalUsers":
        "총 사용자",
    "adm.registeredUsers":
        "등록된 사용자",
    "adm.activeUsers":
        "활성 사용자",
    "adm.nonBanned":
        "차단되지 않은 사용자",
    "adm.bannedUsers":
        "차단된 사용자",
    "adm.suspendedAccounts":
        "정지된 계정",
    "adm.totalReviews":
        "총 리뷰",
    "adm.allReviewsLabel":
        "모든 리뷰",
    "adm.gamesTracked":
        "추적 중인 게임",
    "adm.gamesWithStatus":
        "상태가 있는 게임",
    "adm.averageRating":
        "평균 평점",
    "adm.overallRating":
        "전체 평점",
    "adm.reviewsThisMonth":
        "이번 달 리뷰",
    "adm.newReviews":
        "새 리뷰",
    "adm.newUsersThisMonth":
        "이번 달 신규 사용자",
    "adm.recentRegistrations":
        "최근 가입",
    "adm.userActivity":
        "사용자 활동",
    "adm.activeVsBanned":
        "활성 대 차단",
    "adm.percentActive":
        "{value}% 활성",
    "adm.reviewActivity":
        "리뷰 활동",
    "adm.reviewsPerUser":
        "사용자당 리뷰",
    "adm.avgSuffix":
        "평균",
    "adm.monthlyGrowth":
        "월간 성장",
    "adm.reviewsAdded":
        "+{count} 리뷰",
    "adm.securityTitle":
        "보안 설정",
    "adm.securitySubtitle":
        "보안 기능을 모니터링하고 보호 메커니즘을 테스트합니다",
    "adm.activeFeatures":
        "활성 보안 기능",
    "adm.securityTests":
        "보안 테스트",
    "adm.expected":
        "예상 결과:",
    "adm.runTest":
        "테스트 실행",
    "adm.testing":
        "테스트 중...",
    "adm.recommendations":
        "보안 권장 사항",
    "adm.f1Title":
        "XSS 보호",
    "adm.f1Desc":
        "모든 사용자 생성 콘텐츠에 DOMPurify 정화 적용",
    "adm.f2Title":
        "입력 검증",
    "adm.f2Desc":
        "Zod 스키마를 사용한 서버 측 검증",
    "adm.f3Title":
        "역할 기반 접근 제어",
    "adm.f3Desc":
        "서버 측 검증을 동반한 관리자 전용 작업",
    "adm.f4Title":
        "사용자 차단 시스템",
    "adm.f4Desc":
        "데이터 정리를 동반한 완전한 계정 정지",
    "adm.f5Title":
        "콘텐츠 정화",
    "adm.f5Desc":
        "위험한 HTML/JavaScript 자동 제거",
    "adm.f6Title":
        "세션 관리",
    "adm.f6Desc":
        "NextAuth.js를 통한 안전한 인증",
    "adm.featureStatus":
        "활성",
    "adm.t1Name":
        "XSS 스크립트 주입",
    "adm.t1Desc":
        "<script> 태그 주입 테스트",
    "adm.t1Expected":
        "차단 및 정화됨",
    "adm.t2Name":
        "JavaScript 프로토콜",
    "adm.t2Desc":
        "링크의 javascript: 프로토콜 테스트",
    "adm.t2Expected":
        "프로토콜 제거됨",
    "adm.t3Name":
        "이벤트 핸들러",
    "adm.t3Desc":
        "onclick, onerror 핸들러 테스트",
    "adm.t3Expected":
        "핸들러 제거됨",
    "adm.t4Name":
        "iframe 주입",
    "adm.t4Desc":
        "iframe 태그 주입 테스트",
    "adm.t4Expected":
        "iframe 태그 제거됨",
    "adm.testPassed":
        "테스트 통과! 정화된 콘텐츠: {content}",
    "adm.testFailed":
        "테스트 실패: {error}",
    "adm.testError":
        "보안 테스트 실행 중 오류 발생",
    "adm.r1Title":
        "정기 보안 감사",
    "adm.r1Desc":
        "정기적인 보안 검토와 모의 해킹을 수행하세요",
    "adm.r2Title":
        "사용자 활동 모니터링",
    "adm.r2Desc":
        "의심스러운 패턴과 비정상적인 행동을 추적하세요",
    "adm.r3Title":
        "의존성 최신화 유지",
    "adm.r3Desc":
        "모든 패키지와 의존성을 정기적으로 업데이트하세요",
    "adm.r4Title":
        "백업 전략",
    "adm.r4Desc":
        "정기적인 데이터베이스 백업과 재해 복구 계획을 수립하세요",
    "adm.auditTitle":
        "감사 로그",
    "adm.auditSubtitle":
        "보안 및 규정 준수를 위해 모든 관리자 작업을 확인합니다",
    "adm.filterByAction":
        "작업으로 필터링...",
    "adm.filterByAdminId":
        "관리자 ID로 필터링 (UUID 형식)...",
    "adm.invalidUuid":
        "UUID 형식이 올바르지 않습니다. 예상: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "모든 유형",
    "adm.typeUser":
        "사용자",
    "adm.typeReview":
        "리뷰",
    "adm.typeSystem":
        "시스템",
    "adm.logsFound":
        "로그 {count}개 • {total}페이지 중 {page}페이지",
    "adm.labelAdmin":
        "관리자:",
    "adm.labelTarget":
        "대상:",
    "adm.labelDetails":
        "세부 정보:",
    "adm.banError":
        "사용자를 차단하지 못했습니다",
    "adm.unbanError":
        "사용자 차단을 해제하지 못했습니다",
    "adm.deleteReviewError":
        "리뷰를 삭제하지 못했습니다",
    "adm.actionUserBanned":
        "사용자 차단",
    "adm.actionUserUnbanned":
        "사용자 차단 해제",
    "adm.actionReviewDeleted":
        "리뷰 삭제",
    "adm.actionAdminLogin":
        "관리자 로그인",
    "adm.typeGame":
        "게임",
    "adm.previous":
        "이전",
    "a11y.homeLink":
        "홈 페이지로 이동",
    "a11y.profilePicture":
        "프로필 사진",
    "a11y.userProfileImage":
        "{name} — 프로필 이미지",
    "a11y.gameScreenshot":
        "게임 스크린샷",
    "a11y.screenshotIndex":
        "스크린샷 {index}",
    "a11y.prevScreenshots":
        "이전 스크린샷",
    "a11y.nextScreenshots":
        "다음 스크린샷",
    "rating.clickToViewReviews":
        "클릭하여 리뷰 보기",
    "rating.reviewCount":
        "(리뷰 {count}개)",
    "rating.excellent":
        "최고",
    "rating.veryGood":
        "매우 좋음",
    "rating.good":
        "좋음",
    "rating.regular":
        "보통",
    "rating.bad":
        "나쁨",
    "search.loading":
        "불러오는 중...",
    "search.minChars":
        "검색하려면 3자 이상 입력하세요.",
    "search.viewMore":
        "결과 더 보기...",
    "search.shortcut":
        "단축키: {key} + K",
    "search.arcadeTitle":
        "바로 플레이 게임",
    "search.arcadeCount":
        "바로 플레이 게임 {count}개",
    "search.arcadeHeading":
        "바로 플레이 게임 ({count})",
    "search.plan.heading":
        "맞춤형 게임 플랜",
    "search.plan.forTerm":
        "대상: {term}",
    "search.plan.stage1":
        "스테이지 1 — 워밍업과 첫 영감",
    "search.plan.stage1Desc":
        "5분 · 쉬운 시작, 첫 화면은 거의 항상 이길 수 있어요",
    "search.plan.stage2":
        "스테이지 2 — 핵심 기술",
    "search.plan.stage2Desc":
        "10분 · 필요한 기술을 그대로 담은 게임",
    "search.plan.stage3":
        "스테이지 3 — 실천과 유대",
    "search.plan.stage3Desc":
        "5분 · 가벼운 미션, 공유할 수 있는 하이라이트 카드로 마무리",
    "search.plan.stageMinutes":
        "{minutes}분",
    "search.plan.start":
        "스테이지 1 지금 시작",
    "search.plan.share":
        "이 플랜 공유",
    "search.plan.copied":
        "링크가 복사됐어요!",
    "search.plan.familyTipTitle":
        "돌아보기:",
    "search.plan.familyTip":
        "오늘 게임에서 가장 인내심이 필요했던 도전은 무엇이었나요?",
    "search.plan.empty":
        "플랜을 만들 신호가 부족해요 — 목표를 더 구체적으로 적어주세요.",
    "search.plan.badge":
        "이 설명으로 게임 플랜 만들기 →",
    "search.plan.verseCard":
        "빛의 카드 · {ref}",
    "search.plan.pick1":
        "바로 플레이, 첫 화면은 거의 항상 이길 수 있어요",
    "search.plan.pick2":
        "설명한 기술에 딱 맞아요",
    "search.plan.pick3":
        "따뜻하고 창의적으로 — 세션을 부드럽게 마무리",
    "search.plan.privacy":
        "제안은 기기에서 실행돼요 — 데이터는 휴대폰을 떠나지 않아요.",
    "search.plan.progressChip":
        "{done}/{total} 스테이지",
    "search.plan.continueStage":
        "스테이지 {n} 이어가기",
    "search.plan.completeTitle":
        "🎉 여정 완료!",
    "search.plan.completeSub":
        "{minutes}분의 즐거움 — 3스테이지 모두 완료.",
    "search.plan.actionTitle":
        "생활 속에서 실천:",
    "search.plan.sendParents":
        "친구에게 보내기",
    "search.plan.backToPlan":
        "플랜으로 돌아가기",
    "search.plan.sharedLabel":
        "친구가 이 플랜을 공유했어요:",
    "search.plan.retrySearch":
        "다시 설명하기",
    "play.planBar.stage":
        "스테이지 {n}/3",
    "play.planBar.done":
        "완료 ✓",
    "play.planBar.back":
        "플랜으로 돌아가기",
    "nav.passport":
        "여권",
    "passport.title":
        "탐험가 여권",
    "passport.subtitle":
        "이 기기에서 다닌 여정 {plans}개",
    "passport.badgesTitle":
        "배지",
    "passport.shield":
        "주간 실드 — 아파도 잃는 것 없음",
    "passport.xpNote":
        "XP Loyalty — 런치패드에서 다음 착한 게임에 투표에 사용",
    "passport.empty":
        "이 기기엔 아직 여정이 없어요 — 게임 플랜을 만들어 보세요!",
    "passport.cta":
        "게임 플랜 만들기",
    "passport.open":
        "여권 보기",
    "passport.badge1Name":
        "첫 불씨",
    "passport.badge1Desc":
        "첫 여정 완주 (3/3 스테이지)",
    "passport.badge2Name":
        "숫자 마법사",
    "passport.badge2Desc":
        "수학 축 여정 5개",
    "passport.badge3Name":
        "친절한 친구",
    "passport.badge3Desc":
        "나눔·협력 축 여정 5개",
    "passport.badge4Name":
        "좋은 청취자",
    "passport.badge4Desc":
        "경청 축 여정 3개 (Lc 11,28)",
    "passport.badge5Name":
        "창작자",
    "passport.badge5Desc":
        "창의 축 여정 3개 (St 1,27)",
    "passport.badge6Name":
        "전령",
    "passport.badge6Desc":
        "친구와 플랜 10개 공유하기",
    "nav.playground":
        "플레이그라운드",
    "playground.title":
        "큐레이션 플레이그라운드",
    "playground.subtitle":
        "Game9K Portal가 5개 기준으로 게임을 심사 — 전부 기기에서, 카탈로그 데이터로.",
    "playground.stepOf":
        "스텝 {current}/{total}",
    "playground.criteriaTitle":
        "Portal 기준",
    "playground.c1":
        "프로필 완비 — 제목 + 설명",
    "playground.c2":
        "기술 또는 미덕 축이 있음",
    "playground.c3":
        "안전한 이미지 (HTTPS)",
    "playground.c4":
        "샌드박스 준비 (HTTPS)",
    "playground.c5":
        "설명에 실제 세부사항",
    "playground.score":
        "기준 {passed}/5 충족",
    "playground.verdict":
        "Game9K Portal 기준 충족",
    "playground.verdictFail":
        "기준 미달 — 재검토 필요",
    "playground.next":
        "다음 게임",
    "playground.play":
        "지금 시작",
    "playground.note":
        "기준은 이 페이지에서 실행 — 열람 중 API 호출 없음, 데이터가 기기를 떠나지 않음.",
    "pagination.prev":
        "이전 페이지",
    "pagination.next":
        "다음 페이지",
    "pagination.page":
        "{n} 페이지",
    "search.igdbTitle":
        "IGDB 게임",
    "game.unknownName":
        "이름 없음",
    "game.unknownCategory":
        "분류 없음",
    "game.unknownGenre":
        "장르 없음",
    "game.unknownPlatforms":
        "플랫폼 없음",
    "game.unknownReleaseDate":
        "출시일 없음",
    "game.releasedOn":
        "출시: {date}",
    "game.releasedYear":
        "{year}년 출시",
    "signIn.steam":
        "Steam으로 로그인",
    "auth.errorTitle":
        "죄송합니다. 문제가 발생했습니다.",
    "auth.errorBackPrefix":
        "다시 로그인하려면 ",
    "auth.successTitle":
        "로그인되었어요!",
    "auth.successBackPrefix":
        "기록과 연속 일수가 이제 모든 기기에 저장돼요. 홈으로 가려면 ",
    "auth.clickHere":
        "여기를 클릭하세요",
    "modal.selectStatus":
        "상태를 선택하세요",
    "error.profileLoad":
        "프로필을 불러오는 중 오류가 발생했습니다. 나중에 다시 시도하세요.",
    "review.you":
        "나",
    "review.adminView":
        "관리자 보기",
    "review.anonymousUser":
        "익명 사용자",
    "review.unknownUser":
        "사용자",
    "review.reportSubmitFailed":
        "신고를 보내지 못했습니다",
    "review.reportSubmitError":
        "신고 전송 중 오류 발생",
    "review.reportSubmitSuccess":
        "신고가 접수되었습니다. 커뮤니티 안전에 도움을 주셔서 감사합니다.",
    "settings.usernameRequired":
        "사용자 이름을 입력하세요",
    "settings.usernameTooShort":
        "사용자 이름은 3자 이상이어야 합니다",
    "settings.usernameTooLong":
        "사용자 이름은 255자 미만이어야 합니다",
    "settings.usernameCharset":
        "사용자 이름에는 문자, 숫자, 밑줄(_), 하이픈(-)만 사용할 수 있습니다. 공백은 사용할 수 없습니다.",
    "settings.usernameStart":
        "사용자 이름은 문자나 숫자로 시작해야 합니다",
    "settings.usernameEnd":
        "사용자 이름은 문자나 숫자로 끝나야 합니다",
    "a11y.gameCover":
        "{name} 커버 이미지",
    "a11y.storeLogo":
        "{name} 로고",
    "err.reviewExists":
        "이미 이 게임을 평가했습니다",
    "err.reviewNotFound":
        "리뷰를 찾을 수 없습니다",
    "err.reviewInvalid":
        "리뷰 내용이 올바르지 않습니다",
    "err.reviewTooLong":
        "리뷰는 2000자를 넘을 수 없습니다",
    "err.reviewDangerous":
        "리뷰에 위험할 수 있는 코드가 포함되어 있습니다",
    "err.reviewRewritten":
        "정리 과정에서 리뷰가 너무 많이 변경되었습니다",
    "err.reportDuplicate":
        "이미 이 콘텐츠를 신고했습니다",
    "err.reportTargetMissing":
        "신고된 콘텐츠를 찾을 수 없습니다",
    "err.banAdmin":
        "관리자 계정은 정지할 수 없습니다",
    "err.banAlready":
        "이미 정지된 계정입니다",
    "err.unbanNotBanned":
        "정지되지 않은 계정입니다",
    "err.userNotFound":
        "사용자를 찾을 수 없습니다",
    "err.usernameTaken":
        "이미 사용 중인 사용자 이름입니다",
    "err.unauthorized":
        "실행하려면 로그인하세요",
    "err.forbidden":
        "이 작업을 수행할 권한이 없습니다",
    "err.generic":
        "문제가 발생했습니다. 나중에 다시 시도하세요.",
    "err.validation":
        "보낸 데이터가 올바르지 않습니다",
    "err.jsonBody":
        "요청을 읽을 수 없습니다",
    "err.reviewsLoadFailed":
        "리뷰를 불러오지 못했습니다. 나중에 다시 시도하세요.",
    "meta.title":
        "Game9K — \"해 볼 만한\" 게임 to-do 리스트",
    "meta.description":
        "Game9K는 게임 라이브러리를 \"해 볼 만한\" 게임 to-do 리스트로 바꿔 줍니다. 시작 전, 플레이 중, 완료, 일시정지로 표시하고 무엇을 먼저 할지 정하며, 구매 전에 가격을 비교하세요.",
    "meta.keywordBacklog":
        "게임 to-do 리스트",
    "meta.keywordVideoGames":
        "비디오 게임",
    "meta.keywordTracker":
        "게임 트래커",
    "a11y.ogImage":
        "Game9K 로고",
    "confirm":
        "확인",
    "working":
        "처리 중…",
    "a11y.profileMenu":
        "프로필 메뉴 열기",
    "play.title":
        "바로 플레이 아케이드",
    "play.subtitle":
        "설치 없이 즐기는 무료 브라우저 게임 {count}개. 두 번째 카탈로그이지만 IGDB 게임처럼 \"해 볼 만한\" 게임 to-do 리스트에 추가하고 리뷰할 수 있습니다.",
    "play.nav":
        "플레이",
    "play.sourceArcade":
        "출처: Game9K — 임베드 게임이지만 to-do 리스트 추가와 리뷰가 가능합니다",
    "play.sourceIgdb":
        "출처: IGDB — to-do 리스트에서 관리하는 게임",
    "play.searchPlaceholder":
        "바로 플레이 게임 검색...",
    "play.noResults":
        "검색과 일치하는 게임이 없습니다.",
    "play.play":
        "플레이",
    "play.loading":
        "게임을 불러오는 중…",
    "play.blockedTitle":
        "이 게임은 임베드를 차단합니다",
    "play.blockedText":
        "배급사가 X-Frame-Options를 설정해 프레임 안에서는 실행되지 않습니다.",
    "play.backToCatalog":
        "카탈로그로 돌아가기",
    "play.allGames":
        "전체",
    "play.gameCount":
        "{count}개",
    "play.notFound":
        "해당 게임을 찾을 수 없습니다.",
    "play.externalNote":
        "게임은 배급사의 인프라에서 실행되며 Game9K의 인프라가 아닙니다.",
    "play.category.puzzle":
        "퍼즐",
    "play.category.arcade":
        "아케이드",
    "play.category.match3":
        "매치 3",
    "play.category.mahjong":
        "마작",
    "play.category.cards":
        "카드와 기억",
    "play.category.quiz":
        "퀴즈",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "어드벤처",
    "play.category.platform":
        "플랫포머",
    "play.category.shooter":
        "슈팅",
    "play.category.racing":
        "레이싱",
    "play.category.sports":
        "스포츠",
    "play.category.stickman":
        "스틱맨",
    "play.category.girls":
        "패션 & 메이크업",
    "play.showLess":
        "접기",
    "play.browseAll":
        "게임 {count}개 모두 보기",
    "play.scrollPrev":
        "왼쪽으로 스크롤",
    "play.scrollNext":
        "오른쪽으로 스크롤",
    "play.resultsFor":
        "“{term}” 검색 결과 {count}개",
    "play.chooseCategory":
        "카테고리 선택",
    "play.chooseCategoryAll":
        "모든 카테고리 ({count}개)",
    "play.categoryLabel":
        "카테고리",
    "play.sourceLabel":
        "출처",
    "play.recentTitle":
        "이 사이트에서 최근 플레이한 게임:",
    "play.recentCount":
        "{count}개 플레이함",
    "nav.gamification":
        "레벨 & 배지",
    "gamif.title":
        "당신의 게임 여정",
    "gamif.subtitle":
        "라운드, 새 게임, 개인 기록, 오늘의 도전마다 XP. 경쟁 상대는 나 자신뿐.",
    "gamif.signInTitle":
        "가족 코너를 쓰려면 로그인하세요",
    "gamif.signInText":
        "위의 XP, 연속 일수, 배지는 이 기기에 저장돼 있어요. 로그인하면 기기를 바꿔도 유지되고 XP 기록도 볼 수 있어요.",
    "gamif.hud.level":
        "레벨",
    "gamif.hud.xp":
        "총 XP",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "연속 일수",
    "gamif.hud.hpNote":
        "하트 5개, 30분마다 1개 회복. HP는 부드러운 예산이라 0이어도 목록을 보고 편집할 수 있습니다.",
    "gamif.hud.levelProgress":
        "다음 레벨까지 {xp} / {next} XP",
    "gamif.hud.streakDays":
        "{count}일 연속",
    "gamif.rules.title":
        "XP 획득 방법",
    "gamif.rules.note":
        "모든 점수는 멱등 키와 함께 서버에서 지급됩니다 — 두 번 눌러도 두 배가 되지 않습니다.",
    "gamif.ledger.title":
        "최근 활동",
    "gamif.ledger.empty":
        "아직 활동이 없습니다. 게임을 '플레이 중'으로 바꾸면 XP를 받기 시작합니다.",
    "gamif.family.title":
        "패밀리 코너",
    "gamif.family.subtitle":
        "보호자가 진행 상황을 볼 수 있도록 켭니다 — 선택할 때만, 통제권은 본인에게 있습니다.",
    "gamif.family.hint13":
        "13세 이상 대상. 공개 순위표나 상세 세션 기록은 없습니다.",
    "gamif.family.optIn":
        "패밀리 코너 켜기",
    "gamif.family.optedIn":
        "켜짐",
    "gamif.family.optOut":
        "끄고 가족 데이터 삭제",
    "gamif.family.nickname":
        "닉네임",
    "gamif.family.nicknamePlaceholder":
        "가족에게 보이는 이름(실명 아니어도 됨)",
    "gamif.family.inviteTitle":
        "초대 코드 만들기",
    "gamif.family.invitePlayer":
        "나는 플레이어",
    "gamif.family.inviteParent":
        "나는 보호자",
    "gamif.family.generate":
        "코드 생성",
    "gamif.family.codeNote":
        "1회용 코드, 24시간 후 만료. 직접 또는 비밀 메시지로 공유하고 URL에는 넣지 마세요.",
    "gamif.family.codeActiveUntil":
        "{time}까지 유효 — 이 코드가 만료되었거나 사용된 후에만 새 코드를 만들 수 있습니다.",
    "gamif.family.acceptTitle":
        "초대 코드 입력",
    "gamif.family.accept":
        "수락",
    "gamif.family.linksTitle":
        "가족 연결",
    "gamif.family.linksEmpty":
        "아직 연결이 없습니다.",
    "gamif.family.asPlayer":
        "연결된 보호자",
    "gamif.family.asParent":
        "함께 보는 플레이어",
    "gamif.family.pause":
        "공유 일시중지",
    "gamif.family.resume":
        "공유 재개",
    "gamif.family.unlink":
        "연결 해제",
    "gamif.family.paused":
        "공유 일시중지됨",
    "gamif.family.suggestionsTitle":
        "나를 위한 제안",
    "gamif.family.suggestionsEmpty":
        "아직 제안이 없습니다.",
    "gamif.family.dismiss":
        "무시",
    "gamif.family.dismissedTitle":
        "무시한 게임",
    "gamif.family.restore":
        "복원",
    "gamif.family.overviewTitle":
        "플레이어 개요",
    "gamif.family.overviewButton":
        "개요 보기",
    "gamif.family.overviewEmpty":
        "아직 개요 데이터가 없습니다.",
    "gamif.family.participation":
        "참여 점수",
    "gamif.family.participationNote":
        "UTC 기준 하루 게임당 1점, 하루 최대 10점. 참여 기록이며 완료가 아닙니다.",
    "gamif.family.suggestTitle":
        "게임 제안",
    "gamif.family.toneGentle":
        "부드럽게",
    "gamif.family.toneDirect":
        "직접",
    "gamif.family.suggestButton":
        "제안 보내기",
    "gamif.family.suggested":
        "제안을 보냈습니다",
    "gamif.loading":
        "불러오는 중…",
    "gamif.error":
        "데이터를 불러오지 못했습니다. 다시 시도하세요.",
    "gamif.event.GAME_STARTED":
        "플레이 시작",
    "gamif.event.GAME_COMPLETED":
        "게임 완료",
    "gamif.event.REVIEW_CREATED":
        "리뷰 작성",
    "gamif.event.THINKING_GAME_PLAYED":
        "사고력 게임 플레이",
    "gamif.event.SESSION_ABANDONED":
        "세션 중단",
    "gamif.hud.hpDecayNote":
        "하루 종일 활동이 없으면 −1 하트. 사고력 게임을 2분 이상 하고 상태를 바꾸지 않고 나가면 −1 하트. 0 아래로는 내려가지 않습니다.",
    "settings.gamificationTitle":
        "XP/HP 및 패밀리 코너",
    "settings.gamificationHelp":
        "레벨과 하트를 보고 보호자 패밀리 코너를 켜거나 끕니다.",
    "settings.gamificationOpen":
        "열기",
    "gamif.family.qrLabel":
        "가족 초대 QR 코드",
    "gamif.family.qrHint":
        "카메라로 스캔: 미가입자는 이 초대로 회원가입하고, 이미 회원이면 코드가 준비되어 한 번 탭으로 가족 연결을 적용합니다.",
    "gamif.family.scanButton":
        "카메라로 스캔",
    "gamif.family.scanTitle":
        "초대 QR 코드 스캔",
    "gamif.family.scanClose":
        "닫기",
    "gamif.family.scanHint":
        "QR 코드를 틀 안에 맞추세요.",
    "gamif.family.scanStarting":
        "카메라 여는 중…",
    "gamif.family.scanNotInvite":
        "이 QR 코드는 가족 초대 코드가 아닙니다.",
    "gamif.family.scanPermissionDenied":
        "카메라 권한이 거부되었습니다. 브라우저 설정에서 허용한 뒤 다시 시도하세요.",
    "gamif.family.scanNoCamera":
        "이 기기에서 카메라를 찾을 수 없습니다.",
    "gamif.family.scanUnsupported":
        "이 브라우저는 카메라 스캔을 지원하지 않습니다.",
    "gamif.family.scanInsecure":
        "카메라는 보안 연결(HTTPS)에서만 작동합니다.",
    "gamif.family.scanError":
        "카메라를 열지 못했습니다. 다시 시도하세요.",
    "gamif.family.refreshLinks":
        "새로고침",
    "gamif.family.thinkingPlayed":
        "플레이한 사고력 게임",
    "gamif.family.listSummary":
        "목록 요약",
    "gamif.family.suggestionSummary":
        "게임 제안",
    "gamif.family.suggestionPendingCount":
        "대기 중",
    "gamif.family.suggestionPlayedCount":
        "플레이함",
    "gamif.family.suggestionDismissedCount":
        "무시됨",
    "gamif.family.parentInviteHint":
        "초대만 하려면 켤 필요 없습니다. 보호자는 아무것도 공유하지 않고, 플레이어가 수락 전에 켭니다.",
    "home.aboutLink":
        "Game9K에 대해 더 알아보기 →",
    "play.slowTitle":
        "로딩이 느립니다. 더 가벼운 게임을 해볼까요?",
    "play.roundDoneAsk":
        "라운드 끝?",
    "result.title":
        "라운드 종료",
    "result.score":
        "이번 점수",
    "result.best":
        "개인 최고 기록",
    "result.newBest":
        "개인 최고 기록 경신!",
    "result.overBest":
        "이전 기록보다 +{delta}",
    "result.firstBest":
        "이 게임의 첫 기록",
    "result.noScore":
        "이 게임은 아직 점수를 보내지 않아요. 라운드는 기록됩니다.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "{days}일 연속",
    "result.playAgain":
        "다시 하기",
    "result.challenge":
        "친구에게 도전",
    "result.share":
        "공유",
    "result.close":
        "닫기",
    "result.offline":
        "오프라인 · 연결되면 동기화됩니다",
    "result.linkCopied":
        "링크 복사됨",
    "result.challengeText":
        "Game9K {game}에서 {score}점 냈어. 이길 수 있어?",
    "result.shareText":
        "Game9K에서 {game}을 바로 플레이하세요. 설치 필요 없음.",
    "save.text":
        "진행 상황이 이 기기에 저장되어 있어요. 로그인하면 기기를 바꿔도 기록과 연속 일수가 유지됩니다.",
    "save.signIn":
        "로그인",
    "save.later":
        "나중에",
    "save.done":
        "{count}개 라운드를 계정에 저장했어요",
    "save.doneNoRounds":
        "이 기기의 진행 상황이 계정에 연결됐어요",
    "gamif.event.ROUND_FINISHED":
        "라운드 완료",
    "gamif.event.NEW_GAME_TRIED":
        "새 게임 도전",
    "gamif.event.PERSONAL_BEST":
        "개인 기록 경신",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "오늘의 도전 완료",
    "gamif.event.STREAK_MILESTONE":
        "연속 기록 달성 (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "진행 병합 시 중복 보상 제거",
    "gamif.rules.cap":
        "하루 최대 {cap}회",
    "gamif.longestStreak":
        "최장: {count}일",
    "gamif.restDayNote":
        "매주 하루 쉬는 날이 자동으로 있어 연속 기록이 끊기지 않아요.",
    "gamif.guestNote":
        "게스트로 플레이 중: 진행 상황은 이 기기에 저장돼요.",
    "badges.title":
        "배지",
    "badges.next":
        "다음: {target}",
    "badges.maxed":
        "최고 단계 달성",
    "badges.plans":
        "연습 계획 배지",
    "badge.explorer.name":
        "탐험가",
    "badge.explorer.desc":
        "서로 다른 게임 {target}개 플레이",
    "badge.persistent.name":
        "꾸준함",
    "badge.persistent.desc":
        "{target}일 연속 달성",
    "badge.recorder.name":
        "기록 제조기",
    "badge.recorder.desc":
        "개인 기록 {target}회 경신",
    "badge.guide.name":
        "길잡이",
    "badge.guide.desc":
        "초대한 친구 {target}명이 다른 날 다시 플레이",
    "daily.title":
        "오늘의 도전",
    "daily.subtitle":
        "매일 게임 하나, 작은 목표 하나. 완료하면 +20 XP, 연속 기록 유지.",
    "daily.goal.ROUNDS":
        "{game} {target}라운드 플레이",
    "daily.goal.PLAY_MINUTES":
        "{game} {target}분 플레이",
    "daily.goal.SCORE":
        "{game}에서 {target}점 달성",
    "daily.reward":
        "완료 시 +20 XP",
    "daily.play":
        "지금 플레이",
    "daily.done":
        "오늘 완료",
    "daily.progressRounds":
        "{n}/{target}라운드",
    "daily.progressMinutes":
        "{n}/{target}분",
    "daily.progressScore":
        "오늘 최고: {n}",
    "daily.none":
        "오늘의 도전이 아직 없어요. 곧 다시 와 주세요.",
    "daily.week":
        "최근 7일",
    "daily.syncNote":
        "진행 상황은 라운드 후 몇 초 뒤에 반영돼요.",
    "daily.reminder":
        "오늘 아직 안 했어요. 한 라운드면 {days}일 연속 기록을 지켜요.",
    "daily.reminderStart":
        "오늘의 도전이 기다리고 있어요.",
    "daily.dismiss":
        "숨기기",
    "daily.open":
        "도전 보기",
    "nav.daily":
        "도전",
    "skill.MEMORY":
        "기억력",
    "skill.LOGIC":
        "논리",
    "skill.REFLEX":
        "반사신경",
    "skill.LANGUAGE":
        "언어",
    "skill.MATH":
        "수학",
    "skill.CREATIVITY":
        "창의력",
    "home.shelf.continue":
        "이어서 플레이",
    "home.shelf.quick":
        "5분 휴식",
    "home.shelf.quickSub":
        "바로 시작, 한 라운드 몇 분.",
    "home.shelf.brain":
        "기억력과 논리 훈련",
    "home.shelf.brainSub":
        "퍼즐, 짝 맞추기, 마작, 숫자 게임.",
    "home.shelf.friends":
        "친구와 함께",
    "home.shelf.friendsSub":
        "점수로 친구에게 도전하세요.",
    "home.shelf.fresh":
        "새로 들어온 게임",
    "home.shelf.freshSub":
        "30일 체험 중, 플레이가 결정에 도움돼요.",
    "home.categories":
        "카테고리별",
    "home.allGames":
        "전체 게임 보기",
    "home.awaited":
        "기대작",
    "share.title":
        "공유",
    "share.titleChallenge":
        "친구에게 도전",
    "share.close":
        "닫기",
    "share.copiedZalo":
        "링크를 복사했어요. Zalo 채팅에 붙여 넣으세요.",
    "share.copiedMessenger":
        "링크를 복사했어요. Messenger에 붙여 넣으세요.",
    "share.copiedTiktok":
        "링크를 복사했어요. TikTok 메시지에 붙여 넣으세요.",
    "share.failed":
        "링크를 만들지 못했어요. 다시 시도해 주세요.",
    "share.resultText":
        "Game9K {game}에서 {score}점을 받았어요.",
    "landing.opening":
        "{game} 여는 중…",
    "landing.openingHome":
        "Game9K 여는 중…",
    "landing.open":
        "지금 열기",
    "landing.unknown":
        "이 링크는 더 이상 없지만 게임은 그대로예요.",
    "landing.home":
        "홈으로",
    "challenge.title":
        "도전",
    "challenge.friend":
        "친구",
    "challenge.headline":
        "{name}님이 {game}에서 {score}점을 받았어요. 넘을 수 있나요?",
    "challenge.lowerBetter":
        "이 게임은 낮을수록 좋아요.",
    "challenge.accept":
        "도전 수락",
    "challenge.expired":
        "이 도전은 만료됐어요.",
    "challenge.playGame":
        "이 게임 플레이",
    "challenge.daysLeft":
        "{days}일 남음",
    "challenge.yourBest":
        "내 최고: {score}",
    "challenge.beaten":
        "{name}님을 넘었어요!",
    "challenge.behind":
        "{n}점 남았어요.",
    "challenge.rematch":
        "다시 도전장 보내기",
    "challenge.own":
        "내가 보낸 도전이에요. 친구에게 링크를 보내세요.",
    "challenge.target":
        "넘어야 할 점수: {score}",
    "challenge.accepted":
        "도전을 수락했어요. 7일 동안의 모든 라운드가 반영돼요.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "링크 복사",
    "sheet.more":
        "더보기…",
    "sheet.copied":
        "링크를 복사했어요.",
    "challenge.beatenAnon":
        "도전 점수를 넘었어요!",
    "mych.title":
        "내 도전",
    "mych.sent":
        "보낸 도전",
    "mych.taken":
        "받은 도전",
    "mych.empty":
        "아직 도전이 없어요. 점수가 있는 게임을 하고 ‘도전’을 누르세요.",
    "mych.stats":
        "{n}명 수락 · {b}명이 넘음",
    "mych.guestNote":
        "이 기기의 도전이에요. 로그인하면 모든 기기에 남아요.",
    "mych.open":
        "열기",
    "mych.expired":
        "만료",
    "mych.notPlayed":
        "아직 안 함",
    "signIn.zalo":
        "Zalo로 로그인",
    "signIn.tagline":
        "모든 기기에서 기록과 연속 기록을 유지하세요",
    "signIn.otherWays":
        "다른 방법",
    "signIn.guestNote":
        "이 기기에서 플레이한 기록이 계정으로 옮겨집니다.",
    "time.warnGame":
        "오늘 이 게임은 {minutes}분 남았어요",
    "time.warnDay":
        "오늘은 {minutes}분 남았어요",
    "time.ok":
        "알겠어요",
    "time.hitTitle":
        "오늘은 여기까지",
    "time.hitGame":
        "오늘 이 게임을 60분 했어요. 내일 만나요!",
    "time.hitDay":
        "오늘 Game9K에서 180분 했어요. 내일 만나요!",
    "time.ageTitle":
        "이 게임은 18세 이상용이에요",
    "time.ageBlocked":
        "홈에서 다른 게임을 해 보세요.",
    "time.seeToday":
        "플레이 시간 보기",
    "time.breakTitle":
        "잠깐 쉬어 갈까요?",
    "time.breakText":
        "60분 연속으로 했어요. 일어나서 물 마시고 눈을 쉬게 한 뒤 돌아오세요.",
    "time.breakContinue":
        "계속하기",
    "time.title":
        "플레이 시간",
    "time.allDevices":
        "로그인한 모든 기기를 합산해요.",
    "time.thisDevice":
        "이 기기만 집계해요. 로그인하면 모든 기기를 합쳐요.",
    "time.today":
        "오늘",
    "time.week":
        "지난 7일",
    "time.minutes":
        "{n}분",
    "time.none":
        "오늘은 아직 플레이하지 않았어요.",
    "time.minorRule":
        "18세 미만 계정: 게임당 60분, 하루 180분까지(시행령 147호).",
    "age.title":
        "몇 년생인가요?",
    "age.why":
        "18세 미만 플레이 시간 규정을 적용하려면 출생 연도가 필요해요. 날짜와 월은 묻지 않으며 누구에게도 보여주지 않아요.",
    "age.yearLabel":
        "출생 연도",
    "age.pick":
        "연도 선택",
    "age.minorNote":
        "게임당 60분, 하루 180분 제한이 적용되고 프로필은 비공개로 유지돼요.",
    "age.confirm":
        "확인",
    "age.changeRule":
        "출생 연도는 플레이 시간 페이지에서 30일에 한 번 바꿀 수 있어요.",
    "age.adminRule":
        "18세 이상으로 바꾸려면 관리자 승인이 필요해요.",
    "age.failed":
        "저장하지 못했어요. 다시 시도해 주세요.",
    "age.save":
        "저장",
    "age.saved":
        "저장했어요.",
    "age.pendingAdmin":
        "요청을 보냈어요. 관리자가 곧 확인해요.",
    "age.pendingYear":
        "승인 대기 중: {year}년",
    "age.tooSoon":
        "최근에 바꿨어요. {date}부터 다시 바꿀 수 있어요.",
    "friends.title":
        "친구 그룹",
    "friends.subtitle":
        "친구, 가족과 매주 XP 경쟁. 채팅 없음, 플레이 시간은 아무도 못 봐요.",
    "friends.signInText":
        "그룹을 만들거나 참여하려면 로그인하세요.",
    "friends.members":
        "{n}명",
    "friends.paused":
        "공유 일시중지",
    "friends.empty":
        "아직 그룹이 없어요. 만들거나 친구 코드를 입력하세요.",
    "friends.nickname":
        "그룹 닉네임",
    "friends.nicknameHint":
        "예: 미아",
    "friends.privacy":
        "그룹에는 닉네임, 연속 기록, 이번 주 XP, 고정한 기록만 보여요.",
    "friends.joinTitle":
        "코드로 참여",
    "friends.code":
        "초대 코드",
    "friends.join":
        "참여",
    "friends.previewLine":
        "그룹 “{name}” · {n}명",
    "friends.createTitle":
        "그룹 만들기",
    "friends.groupName":
        "그룹 이름",
    "friends.groupNameHint":
        "예: 10학년 A반",
    "friends.create":
        "만들기",
    "friends.err.tooMany":
        "최대 5개 그룹까지 참여할 수 있어요. 먼저 하나를 나가세요.",
    "friends.err.full":
        "이 그룹은 50명으로 가득 찼어요.",
    "friends.err.invite":
        "코드가 틀렸거나 만료 또는 취소되었어요.",
    "friends.err.name":
        "이름과 닉네임을 입력하세요.",
    "friends.err.notMember":
        "이 그룹의 멤버가 아니에요.",
    "friends.err.slow":
        "잠시 후 다시 시도하세요.",
    "friends.err.generic":
        "문제가 생겼어요. 다시 시도하세요.",
    "friends.back":
        "친구 그룹",
    "friends.weekNote":
        "주간 순위는 월요일부터",
    "friends.board":
        "이번 주 XP",
    "friends.owner":
        "방장",
    "friends.you":
        "나",
    "friends.pausedOther":
        "공유 일시중지",
    "friends.streak":
        "🔥 {n}일",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "초대하기",
    "friends.inviteRule":
        "코드는 24시간, 최대 49회 사용 가능하며 언제든 취소할 수 있어요.",
    "friends.qrLabel":
        "스캔해서 참여",
    "friends.expires":
        "{time} 만료",
    "friends.copyLink":
        "초대 링크 복사",
    "friends.newCode":
        "초대 코드 만들기",
    "friends.inviteLine":
        "사용 중인 코드: {used}/{max}회 · {time} 만료",
    "friends.revoke":
        "취소",
    "friends.mySettings":
        "내 설정",
    "friends.pauseLabel":
        "이 그룹과 XP, 연속 기록, 기록 공유 일시중지",
    "friends.leave":
        "그룹 나가기",
    "friends.leaveAsk":
        "이 그룹을 나갈까요?",
    "friends.leaveOwner":
        "나갈까요? 방장 권한은 가장 먼저 들어온 멤버에게 넘어가요.",
    "friends.leaveLast":
        "마지막 멤버예요. 나가면 그룹이 삭제돼요. 계속할까요?",
    "nav.friends":
        "친구",
    "play.hiddenTitle":
        "게임이 잠시 숨겨졌어요",
    "play.hiddenText":
        "이 게임은 검토 중이라 지금은 Game9K에서 할 수 없어요. 다른 게임을 해 보세요.",
    "play.hiddenSuggest":
        "이런 게임은 어때요",
    "games.sortBy":
        "정렬",
    "games.sortQ":
        "품질",
    "games.sortNew":
        "최신",
    "games.sortPopular":
        "이번 주 인기",
    "skills.title":
        "기술 프로필",
    "skills.intro":
        "매주 최고 기록을 최근 28일 동안 같은 게임을 한 모든 사람과 0–100 척도로 비교합니다. 종합 점수는 없습니다.",
    "skills.thisDevice":
        "이 기기의 프로필입니다. 로그인하면 모든 기기에 유지됩니다.",
    "skills.playMore":
        "더 플레이하면 볼 수 있어요",
    "skills.latest":
        "최근 주",
    "skills.week":
        "{date} 주",
    "skills.noScore":
        "점수 없음",
    "skills.table":
        "표로 보기",
    "skills.weekCol":
        "주",
    "skills.practiceTitle":
        "{skill} 연습",
    "skills.practiceIntro":
        "지금 가장 낮은 기술이에요. 3단계 플랜이나 아직 안 해 본 게임을 해 보세요:",
    "skills.planCta":
        "{skill} 연습 플랜",
    "skills.empty":
        "아직 기술 점수가 없어요. 한 주에 기술 태그 게임을 3판 이상 하면 매일 밤 계산돼요.",
    "skills.offline":
        "프로필을 불러오지 못했어요. 나중에 다시 시도해 주세요.",
    "skills.chartLabel":
        "{skill}: 12주 점수",
    "nav.skills":
        "기술",
    "recap.title":
        "요약",
    "recap.weekTitle":
        "{from} – {to} 주",
    "recap.weekEmpty":
        "지난주에는 플레이하지 않았어요. 이번 주에 만나요!",
    "recap.rounds":
        "판",
    "recap.minutes":
        "분 플레이",
    "recap.days":
        "일 플레이",
    "recap.records":
        "새 기록",
    "recap.newGames":
        "새로 해 본 게임",
    "recap.streak":
        "일 연속 (현재)",
    "recap.topGame":
        "가장 많이 플레이",
    "recap.improved":
        "가장 많이 성장: {skill} (+{n})",
    "recap.yearTitle":
        "나의 {year}년",
    "recap.yearOpen":
        "2월 15일까지 열려 있어요. 뗏(설) 시즌에 딱 맞춰요.",
    "recap.gamesPlayed":
        "플레이한 게임",
    "recap.longest":
        "최장 연속 일수",
    "recap.topGames":
        "가장 많이 한 게임",
    "recap.topSkill":
        "돋보인 기술: {skill}",
    "recap.cardAlt":
        "{year} 요약 카드",
    "recap.download":
        "이미지 저장",
    "recap.share":
        "공유",
    "recap.shareText":
        "Game9K에서 나의 {year}년: {rounds}판, {games}개 게임. 당신은?",
    "recap.publicNote":
        "공유 이미지에는 플레이 시간과 기술 점수가 없어요.",
    "recap.signInToShare":
        "로그인하면 한 해 요약을 공유할 수 있어요.",
    "quality.trial":
        "시험 중",
    "quality.badgeLabel":
        "품질 점수 {q}. 이 게임이 진열된 이유",
    "quality.trialLabel":
        "시험 중인 게임. 진열된 이유",
    "quality.sheetTitle":
        "이 게임이 진열된 이유",
    "quality.sheetIntro":
        "Q(0–100)는 최근 28일 동안 이 게임이 어떻게 플레이됐는지 전체 카탈로그와 비교해 매일 밤 계산해요.",
    "quality.trialBody":
        "이 게임은 28일 동안 200회 미만으로 열려 Q 점수가 아직 없어요. 시험 중에도 다른 게임과 같은 법률·안전·기술 기준을 통과했어요.",
    "quality.E":
        "몰입도",
    "quality.D":
        "자기 발전",
    "quality.S":
        "소셜·공유",
    "quality.T":
        "기술",
    "quality.P":
        "완성도·재미",
    "quality.M":
        "경제적 건전성",
    "quality.E.hint":
        "1인당 시간·판 수, 다음 날 재방문",
    "quality.S.hint":
        "1,000회당 공유 수, 결과 카드",
    "quality.P.hint":
        "선정 패널 점수",
    "quality.neutral":
        "아직 측정 전: 임시 중립값",
    "quality.weight":
        "가중치 {w}%",
    "quality.close":
        "닫기",
    "reminder.label":
        "일일 챌린지 알림",
    "reminder.help":
        "오후 7시부터 오늘 아직 플레이하지 않았다면 앱 안에 작은 알림이 떠요. 이메일·푸시 없음. 이 기기에 저장돼요.",
    "reminder.off":
        "끄기",
    "pin.add":
        "기록 고정",
    "pin.remove":
        "고정 해제",
    "pin.done":
        "프로필에 고정했어요.",
    "pin.limit":
        "이미 3개를 고정했어요. 먼저 하나를 해제하세요.",
    "pin.noRecord":
        "아직 동기화된 기록이 없어요. 잠시 후 다시 시도하세요.",
    "pin.error":
        "고정하지 못했어요. 나중에 다시 시도하세요.",
    "profile.highlights":
        "하이라이트",
    "profile.level":
        "레벨",
    "profile.longestStreak":
        "최장 연속 일수",
    "profile.gamesPlayed":
        "플레이한 게임",
    "profile.pinned":
        "고정한 기록",
    "profile.points":
        "{n}점",
    "play.removedTitle":
        "게임이 삭제되었어요",
    "play.removedText":
        "Game9K에는 카드 게임과 도박 요소가 있는 게임이 없어요. 다른 게임을 해 보세요.",
    "play.showMore":
        "더 보기",
    "event.xmas.title":
        "크리스마스 2026",
    "event.xmas.subtitle":
        "12월 18일부터 31일까지 14일 동안 매일 겨울 게임 하나. 친구 그룹과 함께 플레이하고 크리스마스 2026 배지를 받으세요.",
    "event.phase.upcoming":
        "{n}일 후 시작",
    "event.phase.live":
        "진행 중",
    "event.phase.ended":
        "종료",
    "event.today":
        "오늘의 도전",
    "event.todayDone":
        "완료! 이벤트 포인트 +100. 내일 만나요.",
    "event.calendar":
        "14일 캘린더",
    "event.locked":
        "아직 열리지 않음",
    "event.points":
        "{n}점",
    "event.myScore":
        "내 점수",
    "event.daysDone":
        "{n}/{total}일 완료",
    "event.badgeProgress":
        "{target}일 동안 도전을 완료하면 크리스마스 2026 배지를 받아요",
    "event.badgeEarned":
        "크리스마스 2026 배지를 받았어요",
    "event.rules.title":
        "점수 계산 방법",
    "event.rules.challenge":
        "그날의 도전 완료: +100점",
    "event.rules.rounds":
        "그날 판마다 +10점, 하루 최대 +50점",
    "event.rules.fair":
        "상품 없음, 요금 없음, 베팅 없음. 점수는 친구 그룹과 비교하는 용도일 뿐이에요.",
    "event.boards":
        "친구 그룹 순위",
    "event.boards.signIn":
        "로그인하면 친구 그룹 순위를 볼 수 있어요",
    "event.boards.empty":
        "아직 친구 그룹이 없어요. 그룹을 만들고 친구를 초대하세요.",
    "event.boards.create":
        "그룹 만들기",
    "event.boards.paused":
        "공유 일시 중지",
    "event.boards.you":
        "나",
    "event.banner.upcoming":
        "크리스마스 2026까지 {n}일: 14일, 14개의 겨울 게임",
    "event.banner.live":
        "크리스마스 2026 진행 중: {day}/{total}일째",
    "event.banner.cta":
        "이벤트 보기",
    "event.ended.note":
        "이벤트가 끝났어요. Game9K에서 함께해 주셔서 고마워요!",
    "event.error":
        "이벤트를 불러오지 못했어요. 몇 분 후 다시 시도하세요.",
    "badge.christmas2026.name":
        "크리스마스 2026",
    "badge.christmas2026.desc":
        "크리스마스 2026 동안 {target}일 도전 완료",
    "adm.tabGrowth":
        "성장",
    "growth.weekly":
        "주간 K 계수",
    "growth.kTarget":
        "1단계 K 목표: {low}–{high}",
    "growth.week":
        "주",
    "growth.active":
        "활성 플레이어",
    "growth.shareClicks":
        "공유 수",
    "growth.invitesPerActive":
        "1인당 초대",
    "growth.firstPlays":
        "링크로 온 신규 플레이어",
    "growth.conversion":
        "전환율",
    "growth.kStrict":
        "엄격한 K",
    "growth.channels":
        "채널별 공유 퍼널(8주)",
    "growth.channel":
        "채널",
    "growth.links":
        "생성된 링크",
    "growth.opens":
        "링크 열람",
    "growth.qualified":
        "다른 날 재방문",
    "growth.retention":
        "리텐션 D1 / D7 / D30",
    "growth.retentionNote":
        "최근 90일 신규 플레이어. 괄호 안은 집계 가능한 인원입니다.",
    "growth.bySource":
        "유입 경로별",
    "growth.byGame":
        "첫 게임별",
    "growth.source.link":
        "공유 링크로",
    "growth.source.direct":
        "직접 방문",
    "growth.players":
        "플레이어",
    "growth.empty":
        "아직 데이터가 없어요.",
    "growth.error":
        "성장 데이터를 불러오지 못했어요.",
    "reviewPrompt.text":
        "{game}을(를) 3판 했어요. 별 몇 개를 줄까요?",
    "reviewPrompt.guest":
        "로그인하고 이 게임을 평가해 다른 사람들을 도와주세요.",
    "reviewPrompt.write":
        "리뷰 쓰기",
    "nav.pcConsole":
        "PC/콘솔 게임",
    "pc.title":
        "PC·콘솔 게임",
    "pc.lead":
        "플레이 중이거나 할 예정인 PC·콘솔 게임을 기록하고 구매 전에 가격을 비교하세요.",
    "pc.searchPlaceholder":
        "PC/콘솔 게임 검색…",
    "pc.popular":
        "지금 인기",
    "gamepage.foldInfo":
        "정보",
    "gamepage.foldAbout":
        "소개",
    "gamepage.foldRelated":
        "관련 게임",
    "roadmap.item.4.0.0.title":
        "1단계 · 바로 플레이, 성장, 친구 초대",
    "roadmap.item.4.0.0.description":
        "모두를 위한 Game9K: 열면 바로 플레이, 성장이 보이고, 링크 하나로 친구 초대.",
    "roadmap.item.4.0.0.features.1":
        "품질 점수 Q로 고른 즉시 플레이 게임 1,500개 이상",
    "roadmap.item.4.0.0.features.2":
        "결과 카드, 기록, 링크로 친구에게 도전",
    "roadmap.item.4.0.0.features.3":
        "일일 도전과 휴식일이 있는 연속 기록",
    "roadmap.item.4.0.0.features.4":
        "레벨, XP, 배지, 6가지 기술 프로필",
    "roadmap.item.4.0.0.features.5":
        "친구 그룹: 함께하는 연속 기록과 순위표",
    "roadmap.item.4.0.0.features.6":
        "공유 카드가 있는 주간·연간 결산",
    "roadmap.item.4.0.0.features.7":
        "Zalo 로그인; 로그인하면 게스트 진행 상황이 유지돼요",
    "roadmap.item.4.0.0.features.8":
        "2026 크리스마스 이벤트",
    "roadmap.item.4.0.0.improvements.1":
        "Zalo 우선 공유; K 계수를 매주 측정",
    "roadmap.item.4.0.0.improvements.2":
        "모든 기기에서 18세 미만 플레이 시간 제한",
    "roadmap.item.4.0.0.improvements.3":
        "휴대폰에서 더 깔끔하게: 하단 시트, 아코디언, 점진적 로딩",
    "roadmap.item.4.0.0.fixes.1":
        "카드·도박 게임 전부 삭제",
    "roadmap.item.5.0.0.title":
        "2단계 · 게임 스튜디오에 개방",
    "roadmap.item.5.0.0.description":
        "베트남 스튜디오가 게임을 제출하고 지표를 보고 수익을 얻어요; 응원하고 싶은 플레이어를 위한 Plus.",
    "roadmap.item.5.0.0.features.1":
        "스튜디오 포털: 게임 제출, Game9K 트래픽 수익의 65%는 스튜디오에",
    "roadmap.item.5.0.0.features.2":
        "스튜디오 대시보드와 진열 전 소프트 테스트",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: 마일스톤별 스튜디오 지원금",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: 광고 없음, 전체 기록",
    "roadmap.item.5.0.0.features.5":
        "일일 도전 푸시 알림(선택)",
    "roadmap.item.5.0.0.improvements.1":
        "법률 검토 후 링크로 함께 하는 방",
    "roadmap.item.6.0.0.title":
        "3단계 · 기업용 Game9K",
    "roadmap.item.6.0.0.description":
        "엄선된 카탈로그를 파트너 앱(지갑, 은행, 통신사)에 제공.",
    "roadmap.item.6.0.0.features.1":
        "첫 1–2개 파일럿 파트너용 화이트 라벨 버전",
    "roadmap.item.6.0.0.features.2":
        "기업용 Game9K 공개 페이지",
    "about.reasonsTitle":
        "Game9K에서 플레이할 10가지 이유",
    "about.reason1Title":
        "베트남어 중심",
    "about.reason1Text":
        "인터페이스, 검색, 도움말을 베트남어와 11개 언어로 제공.",
    "about.reason2Title":
        "빠른 게임 우선",
    "about.reason2Text":
        "로딩 시간을 측정해 품질 점수에 반영하고, 느린 게임은 아래로 내려가요.",
    "about.reason3Title":
        "휴대폰 우선 설계",
    "about.reason3Text":
        "설치 필요 없음; 점진적 로딩, 큰 버튼, 하단 시트 양식.",
    "about.reason4Title":
        "엄선된 진열대와 공개 점수",
    "about.reason4Text":
        "모든 게임에 Q 점수가 있어요. 눌러서 진열된 이유를 확인하세요.",
    "about.reason5Title":
        "성장을 눈으로",
    "about.reason5Text":
        "레벨, 기록, 6가지 기술, 연속 기록, 연간 결산을 모든 게임에서 모아요.",
    "about.reason6Title":
        "Zalo로 친구 초대",
    "about.reason6Text":
        "결과 카드나 도전 링크를 보내세요. 친구 그룹은 연속 기록과 순위표를 함께해요.",
    "about.reason7Title":
        "매일 하나의 도전",
    "about.reason7Text":
        "일일 도전, 휴식일 있는 연속 기록, 크리스마스 같은 시즌 이벤트.",
    "about.reason8Title":
        "베트남 법 준수",
    "about.reason8Text":
        "18세 미만 플레이 시간 제한; 카드 게임·도박 없음.",
    "about.reason9Title":
        "지금 플레이, 계정은 나중에",
    "about.reason9Text":
        "진행 상황은 기기에 저장돼요. 모든 기기에서 쓰려면 Zalo로 로그인하세요.",
    "about.reason10Title":
        "투명함, 돈으로 유인하지 않음",
    "about.reason10Text":
        "선정 공식은 공개돼요. 추천 현금 보상도, 부풀린 사용자 수도 없어요.",
    "adm.tabCuration":
        "게임 심사",
    "cur.shelf.FEATURED":
        "추천",
    "cur.shelf.SHELF":
        "진열 중",
    "cur.shelf.TRIAL":
        "시험 중",
    "cur.shelf.HIDDEN":
        "숨김",
    "cur.shelf.REMOVED":
        "삭제됨",
    "cur.all":
        "전체",
    "cur.search":
        "게임 이름으로 검색…",
    "cur.snapshot":
        "Q 계산일 {date}",
    "cur.loadError":
        "목록을 불러오지 못했어요.",
    "cur.empty":
        "일치하는 게임이 없어요.",
    "cur.page":
        "{page}/{pages} 페이지",
    "cur.prev":
        "이전",
    "cur.next":
        "다음",
    "cur.sessions":
        "{n}회 로딩 / 28일",
    "cur.colShelf":
        "진열",
    "cur.colAge":
        "연령",
    "cur.ageAll":
        "전체 이용가",
    "cur.colSkill1":
        "주 기술",
    "cur.colSkill2":
        "보조 기술",
    "cur.noSkill":
        "없음",
    "cur.colPanel":
        "심사 점수 P (0–100)",
    "cur.reason":
        "사유 (관리팀 기록용)",
    "cur.save":
        "저장",
    "cur.saved":
        "저장됨",
    "cur.error":
        "저장하지 못했어요",
    "cur.reasonRequired":
        "숨기거나 삭제하려면 사유가 필요해요",
};

const it: Catalogue = {
    "nav.home":
        "Home",
    "nav.search":
        "Cerca",
    "nav.openSearch":
        "Apri ricerca",
    "nav.closeSearch":
        "Chiudi ricerca",
    "nav.menu":
        "Menu",
    "nav.searchPlaceholder":
        "Cerca giochi...",
    "nav.signIn":
        "Accedi",
    "nav.language":
        "Lingua",
    "nav.languageChange":
        "Cambia lingua",
    "theme.enableLight":
        "Attiva modalità chiara",
    "theme.enableDark":
        "Attiva modalità scura",
    "footer.navigation":
        "Navigazione",
    "footer.legal":
        "Note legali",
    "footer.about":
        "Informazioni",
    "footer.terms":
        "Termini di servizio",
    "footer.privacy":
        "Informativa sulla privacy",
    "footer.aboutGame9K":
        "Informazioni su Game9K",
    "footer.roadmap":
        "Roadmap",
    "footer.rights":
        "Tutti i diritti riservati.",
    "footer.poweredBy":
        "I dati sui giochi sono forniti da",
    "home.title":
        "Game9K",
    "home.trending":
        "Di tendenza ora",
    "home.bestOf2024":
        "Il meglio del 2026",
    "home.recentlyReleased":
        "Usciti di recente",
    "home.comingSoon":
        "In arrivo",
    "home.unavailableTitle":
        "Il catalogo giochi è temporaneamente non disponibile",
    "home.unavailableText":
        "Impossibile raggiungere il fornitore di dati sui giochi. Il resto del sito funziona normalmente — riprova tra qualche minuto.",
    "games.none":
        "Nessun gioco trovato",
    "intro.subtitle":
        "**Una to-do list di giochi \"che meritano\"**: quelli che possiedi già o che intendi giocare ma non hai ancora avuto tempo di iniziare o finire. Ti aiuta a **gestire la tua libreria personale** e a decidere quale gioco fare prima e quale dopo, per non sentirti sopraffatto e non perdere nulla. Si usa soprattutto **prima o durante** il gioco (monitora i progressi: Non iniziato, In corso, Completato, In pausa).",
    "intro.joinGamers":
        "Unisciti alla community di gamer",
    "intro.openBacklog":
        "Apri la mia to-do list",
    "intro.f1Title":
        "La tua to-do list di giochi \"che meritano\"",
    "intro.f1Text":
        "Organizza facilmente la tua collezione di giochi sempre più ampia",
    "intro.f2Title":
        "Monitora i progressi",
    "intro.f2Text":
        "Segui il tuo percorso di gioco e lo stato di completamento",
    "intro.f3Title":
        "Scopri giochi",
    "intro.f3Text":
        "Trova il tuo prossimo gioco preferito nella nostra ampia banca dati",
    "intro.f4Title":
        "XP e famiglia",
    "intro.f4Text":
        "Guadagna XP, sali di livello e gioca insieme agli amici in una famiglia condivisa",
    "intro.f5Title":
        "Connettiti con i giocatori",
    "intro.f5Text":
        "Condividi le tue esperienze di gioco con la community",
    "intro.f6Title":
        "Recensioni dei giochi",
    "intro.f6Text":
        "Leggi e scrivi recensioni per aiutare altri giocatori a scegliere",
    "intro.gamesInDatabase":
        "Giochi arcade",
    "intro.priceMonitoring":
        "Gioca quando e dove vuoi",
    "intro.free":
        "Gratis",
    "intro.forever":
        "Per sempre",
    "signIn.title":
        "Benvenuto su Game9K",
    "signIn.join":
        "Unisciti alla nostra community di giocatori",
    "signIn.google":
        "Accedi con Google",
    "signIn.discord":
        "Accedi con Discord",
    "signIn.backHome":
        "Torna alla home",
    "signIn.discordUnavailable":
        "Discord non è ancora configurato su Game9K. Accedi con Google.",
    "signIn.failed":
        "Accesso non riuscito. Riprova.",
    "signIn.moreSoon":
        "Altri metodi di accesso in arrivo!",
    "signIn.featureProgress":
        "Monitora i tuoi progressi di gioco",
    "signIn.featureDiscover":
        "Scopri nuovi giochi",
    "signIn.featureShare":
        "Condividi il tuo percorso di gioco",
    "status.played":
        "Completato",
    "status.playing":
        "In corso",
    "status.dropped":
        "In pausa",
    "status.planToPlay":
        "Non iniziato",
    "status.set":
        "Imposta come",
    "status.remove":
        "Clicca per rimuovere lo stato",
    "search.title":
        "Cerca giochi",
    "search.placeholder":
        "Cerca giochi, generi o temi...",
    "search.button":
        "Cerca",
    "search.resultsFor":
        "{count} risultati per “{term}”",
    "search.searchingFor":
        "Sto ancora cercando risultati per “{term}”",
    "search.filtersActive":
        "{count} filtri attivi",
    "search.filters":
        "Filtri",
    "search.openFilters":
        "Apri filtri",
    "search.applyFilters":
        "Applica filtri",
    "search.noResultsLine":
        "Ricerca terminata: nessun gioco corrisponde a “{term}”",
    "search.noGamesTitle":
        "Ancora nessun risultato",
    "search.noGamesText":
        "Nessun gioco corrisponde a “{term}”. Prova un'altra parola o rimuovi filtri.",
    "search.clear":
        "Cancella ricerca",
    "search.startTitle":
        "Inizia la ricerca",
    "search.startText":
        "Inserisci il nome di un gioco, un genere o un tema per scoprire giochi fantastici.",
    "filters.genres":
        "Generi",
    "filters.themes":
        "Temi",
    "filters.platforms":
        "Piattaforme",
    "filters.perspectives":
        "Prospettive",
    "filters.gameModes":
        "Modalità di gioco",
    "profile.memberSince":
        "Membro dal {date}",
    "profile.allStatuses":
        "Tutti",
    "profile.games":
        "Giochi",
    "profile.reviews":
        "Recensioni",
    "profile.searchPlaceholder":
        "Cerca giochi...",
    "profile.noGamesYetTitle":
        "Ancora nessun gioco",
    "profile.noGamesYetText":
        "Questo utente non ha ancora aggiunto giochi alla sua collezione.",
    "profile.noGamesFoundTitle":
        "Nessun gioco trovato",
    "profile.noGamesFoundSearch":
        "Nessun gioco trovato per “{term}” in {category}.",
    "profile.noGamesInCategory":
        "Ancora nessun gioco in {category}.",
    "profile.loadingGames":
        "Caricamento giochi...",
    "profile.previous":
        "Precedente",
    "profile.next":
        "Successivo",
    "profile.pageOf":
        "Pagina {page} di {total}",
    "profile.suspended":
        "Account sospeso",
    "profile.suspendedText":
        "Questo utente è stato bannato e non può accedere al sito.",
    "profile.unknown":
        "Sconosciuto",
    "settings.title":
        "Impostazioni profilo",
    "settings.displayName":
        "Nome visualizzato",
    "settings.displayNamePlaceholder":
        "Inserisci il tuo nome visualizzato",
    "settings.displayNameHelp":
        "È così che il tuo nome apparirà agli altri utenti",
    "settings.username":
        "Nome utente",
    "settings.usernamePlaceholder":
        "Inserisci il tuo nome utente",
    "settings.usernameAvailable":
        "Nome utente disponibile",
    "settings.usernameTaken":
        "Nome utente già in uso",
    "settings.usernameHelp":
        "Deve contenere da 3 a 255 caratteri. Sono ammessi solo lettere, numeri, trattini bassi (_) e trattini (-). Nessuno spazio.",
    "settings.bio":
        "Bio",
    "settings.bioPlaceholder":
        "Racconta qualcosa di te...",
    "settings.bioCounter":
        "{count}/500 caratteri",
    "settings.publicProfile":
        "Rendi pubblico il mio profilo",
    "settings.publicProfileHelp":
        "Se attivo, gli altri utenti possono vedere il tuo profilo e la tua collezione di giochi",
    "settings.publicReviews":
        "Rendi pubblica tutte le mie recensioni",
    "settings.publicReviewsHelp":
        "Se attivo, altre persone possono leggere le recensioni che scrivi nelle pagine dei giochi. Se disattivo, solo tu e gli amministratori potete vederle — indipendentemente dall'impostazione del profilo qui sopra.",
    "settings.save":
        "Salva modifiche",
    "settings.saving":
        "Salvataggio...",
    "settings.loading":
        "Caricamento...",
    "settings.updated":
        "Profilo aggiornato con successo!",
    "settings.updateFailed":
        "Impossibile aggiornare il profilo",
    "settings.updateError":
        "Si è verificato un errore durante l'aggiornamento del profilo",
    "settings.invalidUsername":
        "Formato del nome utente non valido",
    "settings.invalidResponse":
        "Errore del server: formato di risposta non valido",
    "error.title":
        "Qualcosa è andato storto!",
    "error.text":
        "Si è verificato un errore imprevisto: {name}",
    "error.retry":
        "Riprova",
    "error.or":
        "oppure",
    "error.home":
        "Torna alla home",
    "notFound.title":
        "404 - Pagina non trovata",
    "notFound.text":
        "Spiacenti, non abbiamo trovato la pagina che cerchi.",
    "roadmap.title":
        "Roadmap di Game9K",
    "roadmap.subtitle":
        "Segui l'evoluzione di Game9K attraverso i nostri aggiornamenti cronologici. Dal rilascio iniziale alle funzionalità in arrivo.",
    "roadmap.statusCompleted":
        "Completato",
    "roadmap.statusInProgress":
        "In corso",
    "roadmap.statusPlanned":
        "Pianificato",
    "roadmap.categoryMajor":
        "Maggiore",
    "roadmap.categoryMinor":
        "Minore",
    "roadmap.categoryPatch":
        "Patch",
    "roadmap.newFeatures":
        "Nuove funzionalità",
    "roadmap.improvements":
        "Miglioramenti",
    "roadmap.fixes":
        "Correzioni",
    "roadmap.contribute":
        "Vuoi contribuire allo sviluppo di Game9K?",
    "roadmap.item.3.0.0.title":
        "Funzionalità future",
    "roadmap.item.3.0.0.description":
        "Funzionalità previste per la prossima versione principale.",
    "roadmap.item.3.0.0.features.1":
        "Funzioni social e sistema di amici",
    "roadmap.item.3.0.0.features.2":
        "Esportazione della to-do list di giochi \"che meritano\"",
    "roadmap.item.3.0.0.features.3":
        "Sistema di obiettivi personalizzati",
    "roadmap.item.3.0.0.features.4":
        "Integrazione con altre piattaforme di gioco",
    "roadmap.item.3.0.0.features.5":
        "Analisi e statistiche avanzate",
    "roadmap.item.3.0.0.features.6":
        "Sistema di etichette personalizzate",
    "roadmap.item.3.0.0.features.7":
        "Consigli basati sui tuoi gusti",
    "roadmap.item.3.0.0.features.8":
        "Sistema XP/HP e serie giornaliera (gamification)",
    "roadmap.item.3.0.0.features.9":
        "Angolo famiglia: vista per i genitori accanto ai progressi del giocatore",
    "roadmap.item.3.0.0.improvements.1":
        "Pannello utente con dati più personalizzati",
    "roadmap.item.3.0.0.improvements.2":
        "Migliore esperienza su mobile",
    "roadmap.item.3.0.0.improvements.3":
        "Filtri e ricerca avanzati",
    "roadmap.item.2.0.0.title":
        "Restyling completo della piattaforma",
    "roadmap.item.2.0.0.description":
        "Ridisegno completo ed espansione delle funzionalità, con gestione utenti e sistema di recensioni.",
    "roadmap.item.2.0.0.features.1":
        "Ridisegno completo con un'interfaccia moderna",
    "roadmap.item.2.0.0.features.2":
        "Sistema di recensioni avanzato con testo e voto da 1 a 5 stelle",
    "roadmap.item.2.0.0.features.3":
        "Pannello di amministrazione completo",
    "roadmap.item.2.0.0.features.4":
        "Sistema di segnalazione di recensioni e profili",
    "roadmap.item.2.0.0.features.5":
        "Nuovi metodi di accesso: Discord e Steam",
    "roadmap.item.2.0.0.features.6":
        "Profilo con biografia e impostazioni sulla privacy",
    "roadmap.item.2.0.0.features.7":
        "Profilo pubblico o privato",
    "roadmap.item.2.0.0.features.8":
        "Cronologia delle recensioni nel profilo",
    "roadmap.item.2.0.0.features.9":
        "Sistema di ticket per gestire le segnalazioni",
    "roadmap.item.2.0.0.features.10":
        "Sistema di ban e sospensione degli utenti",
    "roadmap.item.2.0.0.features.11":
        "Termini di servizio e Informativa sulla privacy aggiornati",
    "roadmap.item.2.0.0.features.12":
        "Nuova pagina della roadmap per seguire l'evoluzione",
    "roadmap.item.2.0.0.improvements.1":
        "To-do list semplificata, solo 4 stati",
    "roadmap.item.2.0.0.improvements.2":
        "Scelta dello stato più rapida",
    "roadmap.item.2.0.0.improvements.3":
        "Cambio di stato dalla scheda del gioco senza aprire la pagina",
    "roadmap.item.2.0.0.improvements.4":
        "Profilo rinnovato con più opzioni di modifica",
    "roadmap.item.2.0.0.improvements.5":
        "Home page pensata per chi arriva la prima volta",
    "roadmap.item.2.0.0.improvements.6":
        "Navigazione ed esperienza migliorate",
    "roadmap.item.2.0.0.improvements.7":
        "Migliore adattamento al mobile",
    "roadmap.item.2.0.0.improvements.8":
        "Prestazioni e tempi di caricamento ottimizzati",
    "roadmap.item.2.0.0.fixes.1":
        "Corrette diverse incoerenze dell'interfaccia",
    "roadmap.item.2.0.0.fixes.2":
        "Corretti i casi limite di autenticazione",
    "roadmap.item.2.0.0.fixes.3":
        "Gestione degli errori e messaggi migliorata",
    "roadmap.item.2.0.0.fixes.4":
        "Ottimizzazione del database",
    "roadmap.item.1.0.0.title":
        "Rilascio del confronto prezzi in tempo reale",
    "roadmap.item.1.0.0.description":
        "Versione ufficiale con confronto prezzi in tempo reale e netti miglioramenti dell'esperienza.",
    "roadmap.item.1.0.0.features.1":
        "Confronto prezzi in tempo reale",
    "roadmap.item.1.0.0.features.2":
        "Notifiche di successo e di errore",
    "roadmap.item.1.0.0.features.3":
        "Immagine utente predefinita",
    "roadmap.item.1.0.0.features.4":
        "Recupero dei dati utente lato server",
    "roadmap.item.1.0.0.improvements.1":
        "Finestra di aggiornamento dello stato più chiara",
    "roadmap.item.1.0.0.improvements.2":
        "Miglioramenti al profilo e al menu utente",
    "roadmap.item.1.0.0.improvements.3":
        "Prestazioni ottimizzate con il caricamento lato server",
    "roadmap.item.1.0.0.fixes.1":
        "Rimozione di file inutili",
    "roadmap.item.1.0.0.fixes.2":
        "Correzioni di interfaccia e responsive",
    "roadmap.item.beta-6.title":
        "Note legali e informative",
    "roadmap.item.beta-6.description":
        "Aggiunta delle pagine legali e delle informative sulla privacy.",
    "roadmap.item.beta-6.features.1":
        "Termini di servizio",
    "roadmap.item.beta-6.features.2":
        "Informativa sulla privacy",
    "roadmap.item.beta-6.features.3":
        "Informazioni sullo sviluppatore nel footer",
    "roadmap.item.beta-6.improvements.1":
        "Struttura di navigazione legale più chiara",
    "roadmap.item.beta-6.improvements.2":
        "Informazioni complete nel footer",
    "roadmap.item.beta-5.title":
        "Sistema di gestione dei giochi",
    "roadmap.item.beta-5.description":
        "Implementazione completa del sistema di stati dei giochi.",
    "roadmap.item.beta-5.features.1":
        "API per ottenere lo stato di un gioco per utente",
    "roadmap.item.beta-5.features.2":
        "Integrazione dei dati IGDB negli elenchi",
    "roadmap.item.beta-5.features.3":
        "Componente scheda gioco riutilizzabile",
    "roadmap.item.beta-5.features.4":
        "Paginazione degli elenchi di giochi",
    "roadmap.item.beta-5.improvements.1":
        "Limite di richieste ottimizzato (60 al minuto)",
    "roadmap.item.beta-5.improvements.2":
        "Migliore organizzazione dei componenti",
    "roadmap.item.beta-5.fixes.1":
        "Correzioni di deploy e configurazione immagini",
    "roadmap.item.beta-5.fixes.2":
        "Ottimizzazione delle query al database",
    "roadmap.item.beta-4.title":
        "Sistema di profilo utente",
    "roadmap.item.beta-4.description":
        "Implementazione completa del sistema di profili.",
    "roadmap.item.beta-4.features.1":
        "Pagine profilo",
    "roadmap.item.beta-4.features.2":
        "Sistema di nome utente univoco",
    "roadmap.item.beta-4.features.3":
        "Home page personalizzata",
    "roadmap.item.beta-4.features.4":
        "Pagina delle impostazioni",
    "roadmap.item.beta-4.improvements.1":
        "Interfaccia di accesso migliorata",
    "roadmap.item.beta-4.improvements.2":
        "Migliore esperienza di navigazione",
    "roadmap.item.beta-4.fixes.1":
        "Correzioni di build nelle impostazioni",
    "roadmap.item.beta-4.fixes.2":
        "Verifica della sessione in tutte le rotte",
    "roadmap.item.beta-3.title":
        "Migrazione a Prisma",
    "roadmap.item.beta-3.description":
        "Migrazione completa del database a Prisma ORM.",
    "roadmap.item.beta-3.features.1":
        "Integrazione completa di Prisma ORM",
    "roadmap.item.beta-3.features.2":
        "Schema del database ottimizzato",
    "roadmap.item.beta-3.features.3":
        "Adapter NextAuth.js con Prisma",
    "roadmap.item.beta-3.improvements.1":
        "Migliore gestione delle connessioni",
    "roadmap.item.beta-3.improvements.2":
        "Query ottimizzate per le prestazioni",
    "roadmap.item.beta-3.fixes.1":
        "Correzioni di deploy di Prisma",
    "roadmap.item.beta-3.fixes.2":
        "Verifica della sessione nelle API",
    "roadmap.item.beta-2.title":
        "Miglioramenti a prestazioni e interfaccia",
    "roadmap.item.beta-2.description":
        "Ottimizzazioni delle prestazioni e miglioramenti dell'interfaccia.",
    "roadmap.item.beta-2.improvements.1":
        "Tag img sostituiti da Next.js Image",
    "roadmap.item.beta-2.improvements.2":
        "Componente dei risultati vuoti migliorato",
    "roadmap.item.beta-2.improvements.3":
        "Ottimizzazione della connessione al database",
    "roadmap.item.beta-2.fixes.1":
        "Correzioni di deploy e del proxy IGDB",
    "roadmap.item.beta-2.fixes.2":
        "Precompilazione dello stato nella finestra",
    "roadmap.item.beta-1.title":
        "Prima versione beta",
    "roadmap.item.beta-1.description":
        "Prima versione beta di Game9K con accesso e navigazione di base.",
    "roadmap.item.beta-1.features.1":
        "Accesso di base con Google OAuth",
    "roadmap.item.beta-1.features.2":
        "Barra di navigazione responsive",
    "roadmap.item.beta-1.features.3":
        "Ricerca giochi integrata con l'API IGDB",
    "roadmap.item.beta-1.features.4":
        "Pagina di dettaglio del gioco",
    "roadmap.item.beta-1.features.5":
        "Sistema di aggiornamento dello stato",
    "about.title":
        "Informazioni su Game9K",
    "about.subtitle":
        "Un portale di giochi istantanei per tutti: apri e gioca, vedi i tuoi progressi, invita gli amici.",
    "about.missionTitle":
        "La nostra missione",
    "about.missionP1":
        "Game9K sceglie i migliori giochi web da giocare subito su telefono o computer, senza installare nulla e senza account.",
    "about.missionP2":
        "Ogni partita conta: record, serie e abilità crescono in tutti i giochi, e basta un link per invitare gli amici.",
    "about.communityTitle":
        "Guidato dalla community",
    "about.communityP1":
        "Ma Game9K è più di un semplice tracker personale: è una piattaforma guidata dalla community, creata dai giocatori per i giocatori.",
    "about.communityP2":
        "Che tu voglia scoprire nuovi titoli, classificare la tua collezione o condividere le tue liste con gli amici, Game9K fa per te. Il nostro obiettivo è unire i giocatori, creando uno spazio in cui condividere le tue esperienze e scoprirne di nuove.",
    "about.offerTitle":
        "Cosa offriamo",
    "about.offer1Title":
        "Gestione dei giochi",
    "about.offer1Text":
        "Organizza la tua collezione con stati personalizzati, monitoraggio dei progressi e categorie su misura.",
    "about.offer2Title":
        "Scoperta",
    "about.offer2Text":
        "Esplora migliaia di giochi con filtri di ricerca avanzati, titoli di tendenza e consigli personalizzati.",
    "about.offer3Title":
        "Community",
    "about.offer3Text":
        "Connettiti con altri giocatori, condividi il tuo percorso e scopri nuovi titoli grazie alle funzioni della community.",
    "about.offer4Title":
        "Multipiattaforma",
    "about.offer4Text":
        "Accedi alla tua libreria da ovunque con il nostro design responsive che funziona su tutti i dispositivi.",
    "about.futureTitle":
        "Guardando avanti",
    "about.futureP1":
        "Prossimo passo: Game9K si apre agli studi vietnamiti per inviare giochi, vedere dati reali e tenere gran parte dei ricavi.",
    "about.futureP2":
        "Il piano completo è nella pagina Roadmap. Buon divertimento!",
    "about.contactTitle":
        "Contattaci",
    "about.contactText":
        "Hai suggerimenti, feedback o vuoi solo salutarci? Ci farebbe piacere sentirti!",
    "about.contactButton":
        "Contattaci",
    "nav.profile":
        "Profilo",
    "nav.settings":
        "Impostazioni",
    "nav.adminPanel":
        "Pannello di amministrazione",
    "nav.logout":
        "Esci",
    "settings.steamAccount":
        "Account Steam",
    "settings.steamLinked":
        "Steam collegato con successo.",
    "settings.steamNotLinkedText":
        "Collega il tuo account Steam per accedere con Steam e usare le funzioni correlate.",
    "settings.steamLink":
        "Collega Steam",
    "settings.steamUnlink":
        "Scollega Steam",
    "settings.steamUnlinked":
        "Steam scollegato con successo.",
    "settings.steamLinkFailed":
        "Impossibile collegare l'account Steam.",
    "settings.steamLinkError":
        "Errore imprevisto durante il collegamento di Steam.",
    "settings.steamUnlinkFailed":
        "Impossibile scollegare Steam.",
    "settings.steamUnlinkError":
        "Errore imprevisto durante lo scollegamento di Steam.",
    "settings.steamAlreadyLinked":
        "Questo account Steam è già collegato a un altro account.",
    "gameinfo.ratings":
        "Valutazioni",
    "gameinfo.igdbCommunity":
        "Community IGDB",
    "gameinfo.igdbCritics":
        "Critica IGDB",
    "gameinfo.igdbRating":
        "Voto IGDB",
    "gameinfo.userReviews":
        "Recensioni dei giocatori",
    "gameinfo.gameDetails":
        "Dettagli del gioco",
    "gameinfo.genres":
        "Generi",
    "gameinfo.themes":
        "Temi",
    "gameinfo.perspective":
        "Prospettiva",
    "gameinfo.gameModes":
        "Modalità di gioco",
    "gameinfo.releaseDate":
        "Data di uscita",
    "gameinfo.platforms":
        "Piattaforme",
    "gameinfo.languageSupport":
        "Lingue supportate",
    "gameinfo.filterLanguages":
        "Filtra le lingue...",
    "gameinfo.noLanguages":
        "Nessuna lingua trovata.",
    "gameinfo.involvedCompanies":
        "Aziende coinvolte",
    "gameinfo.developer":
        "Sviluppo",
    "gameinfo.porting":
        "Porting",
    "gameinfo.publisher":
        "Pubblicazione",
    "gameinfo.supporting":
        "Supporto",
    "gameinfo.shareThisGame":
        "Condividi questo gioco",
    "gamepage.summary":
        "Riassunto",
    "gamepage.story":
        "Storia",
    "gamepage.bestDeals":
        "Migliori offerte",
    "gamepage.viewAllDeals":
        "Vedi tutte le {count} offerte",
    "gamepage.expandedGames":
        "Giochi estesi",
    "gamepage.expansions":
        "Espansioni",
    "gamepage.dlcs":
        "DLC",
    "gamepage.bundles":
        "Bundle",
    "gamepage.remakes":
        "Remake",
    "gamepage.remasters":
        "Remaster",
    "gamepage.parentGame":
        "Gioco originale",
    "gamepage.standaloneExpansions":
        "Espansioni autonome",
    "gamepage.forks":
        "Derivati",
    "gamepage.similarGames":
        "Giochi simili",
    "reviews.title":
        "Recensioni",
    "reviews.count":
        "{count} recensioni per questo gioco",
    "reviews.write":
        "Scrivi una recensione",
    "reviews.loginToWrite":
        "Accedi per scrivere una recensione",
    "reviews.emptyTitle":
        "Scrivi la prima recensione!",
    "reviews.emptyText":
        "Condividi la tua opinione e aiuta altri giocatori a scoprire questo gioco.",
    "reviews.loadingTitle":
        "Caricamento recensioni",
    "reviews.loadingText":
        "Recupero delle recensioni più recenti...",
    "reviews.errorTitle":
        "Errore nel caricamento delle recensioni",
    "reviews.tryAgain":
        "Riprova",
    "reviews.noneTitle":
        "Ancora nessuna recensione",
    "reviews.noneText":
        "{username} non ha ancora scritto recensioni.",
    "reviews.updating":
        "Aggiornamento...",
    "reviews.sortDate":
        "Data",
    "reviews.sortRating":
        "Voto",
    "reviews.pageOf":
        "Pagina {page} di {total}",
    "reviews.previous":
        "Precedente",
    "reviews.next":
        "Successiva",
    "reviews.edited":
        "modificata",
    "reviews.noText":
        "Nessun testo della recensione",
    "review.edit":
        "Modifica",
    "review.delete":
        "Elimina",
    "review.deleteAsAdmin":
        "Elimina come admin",
    "review.report":
        "Segnala",
    "review.ban":
        "Banna",
    "review.deleteTitle":
        "Elimina recensione",
    "review.cannotUndo":
        "Questa azione non può essere annullata",
    "review.deleteConfirm":
        "Vuoi davvero eliminare questa recensione? L'azione è permanente e irreversibile.",
    "review.deleteConfirmAdmin":
        "Vuoi davvero eliminare questa recensione come amministratore? L'azione è permanente e irreversibile.",
    "review.showLess":
        "Mostra meno",
    "review.showMore":
        "Mostra di più",
    "review.reportTitle":
        "Segnala recensione",
    "review.reportSubtitle":
        "Dicci perché questa recensione è inappropriata o offensiva.",
    "review.reportReason":
        "Motivo",
    "review.reportPlaceholder":
        "Descrivi il problema (es. molestie, incitamento all'odio, spam...)",
    "review.reportSubmitted":
        "Segnalazione inviata. Grazie per aiutarci a mantenere sicura la community.",
    "review.reportSubmit":
        "Invia segnalazione",
    "review.reporting":
        "Invio...",
    "review.banTitle":
        "Banna utente",
    "review.banPermanent":
        "Questa azione è permanente",
    "review.banConfirm":
        "Vuoi davvero bannare l'utente {name}? Questa azione gli impedirà di accedere a qualsiasi funzione del sito.",
    "review.banReasonLabel":
        "Motivo del ban:",
    "review.banReasonPlaceholder":
        "Scrivi il motivo del ban...",
    "review.banning":
        "Ban in corso...",
    "review.banAction":
        "Banna utente",
    "review.banFailed":
        "Impossibile bannare l'utente",
    "review.counter":
        "{count}/500 caratteri",
    "reviewform.editTitle":
        "Modifica recensione",
    "reviewform.writeTitle":
        "Scrivi recensione",
    "reviewform.editSubtitle":
        "Aggiorna la tua opinione su questo gioco",
    "reviewform.writeSubtitle":
        "Condividi la tua opinione su questo gioco",
    "reviewform.ratingLabel":
        "Voto *",
    "reviewform.opinionLabel":
        "Opinione (facoltativa)",
    "reviewform.opinionPlaceholder":
        "Condividi la tua opinione su questo gioco... (massimo 2000 caratteri)",
    "reviewform.opinionHelp":
        "Descrivi cosa ti è piaciuto o meno: gameplay, grafica, storia, ecc.",
    "reviewform.publish":
        "Pubblica recensione",
    "reviewform.update":
        "Aggiorna recensione",
    "reviewform.saving":
        "Salvataggio...",
    "reviewform.selectRating":
        "Seleziona un voto.",
    "share.text":
        "Dai un'occhiata a {title} su Game9K!",
    "share.twitter":
        "Condividi su Twitter",
    "share.facebook":
        "Condividi su Facebook",
    "share.reddit":
        "Condividi su Reddit",
    "share.whatsapp":
        "Condividi su WhatsApp",
    "share.copy":
        "Copia link",
    "share.copied":
        "Link copiato",
    "errors.gameNotFoundTitle":
        "Ops! Gioco non trovato",
    "errors.gameNotFoundText":
        "Spiacenti, non abbiamo trovato il gioco che cerchi.",
    "errors.userNotFoundTitle":
        "Ops! Utente non trovato",
    "errors.userNotFoundText":
        "Spiacenti, non abbiamo trovato l'utente che cerchi.",
    "errors.privateProfileTitle":
        "Profilo privato",
    "errors.privateProfileText":
        "Questo profilo è privato e non può essere visualizzato.",
    "banned.title":
        "Account sospeso",
    "banned.text":
        "Il tuo account è stato sospeso per violazione dei termini d'uso. Non puoi accedere a nessuna funzione del sito.",
    "banned.contact":
        "Se ritieni che si tratti di un errore, contatta il team di supporto.",
    "banned.signOut":
        "Esci",
    "adminView.title":
        "Vista amministratore: questo è un profilo privato",
    "adminView.text":
        "Come amministratore puoi vedere tutti i profili indipendentemente dalle impostazioni di privacy.",
    "legal.navTerms":
        "Termini di servizio",
    "legal.navPrivacy":
        "Informativa sulla privacy",
    "cancel":
        "Annulla",
    "review.close":
        "Chiudi",
    "reviews.errorCreating":
        "Errore nella creazione della recensione",
    "reviews.errorUpdating":
        "Errore nell'aggiornamento della recensione",
    "reviews.errorDeleting":
        "Errore nell'eliminazione della recensione",
    "reviews.pageLabel":
        "Pagina",
    "reviews.pageOfTail":
        "di {total}",
    "modal.trackProgress":
        "Monitora i tuoi progressi",
    "modal.trackSubtitle":
        "Registra la tua storia con questo gioco!",
    "modal.status":
        "Stato",
    "modal.update":
        "Aggiorna stato",
    "modal.updating":
        "Aggiornamento...",
    "modal.updateSuccess":
        "Stato del gioco aggiornato",
    "modal.updateFailed":
        "Impossibile aggiornare lo stato del gioco. Riprova.",
    "adm.pageTitle":
        "Pannello di amministrazione",
    "adm.pageSubtitle":
        "Gestisci utenti, recensioni e impostazioni di sistema",
    "adm.tabUsers":
        "Gestione utenti",
    "adm.tabReviews":
        "Gestione recensioni",
    "adm.tabReports":
        "Segnalazioni",
    "adm.tabStats":
        "Statistiche di sistema",
    "adm.tabSecurity":
        "Impostazioni di sicurezza",
    "adm.tabAudit":
        "Log di audit",
    "adm.loading":
        "Caricamento...",
    "adm.searchUsers":
        "Cerca utenti...",
    "adm.allRoles":
        "Tutti i ruoli",
    "adm.roleUsers":
        "Utenti",
    "adm.roleAdmins":
        "Amministratori",
    "adm.allStatus":
        "Tutti gli stati",
    "adm.statusActive":
        "Attivo",
    "adm.statusBanned":
        "Bannato",
    "adm.usersFound":
        "{count} utenti trovati",
    "adm.adminBadge":
        "Admin",
    "adm.bannedBadge":
        "Bannato",
    "adm.joined":
        "Iscritto {when}",
    "adm.reviewsCount":
        "{count} recensioni",
    "adm.gamesCount":
        "{count} giochi",
    "adm.banUser":
        "Banna utente",
    "adm.unbanUser":
        "Rimuovi ban",
    "adm.banTitle":
        "Banna utente",
    "adm.banWillBan":
        "Questo bannerà definitivamente {name}",
    "adm.banReasonLabel":
        "Motivo del ban:",
    "adm.banReasonPlaceholder":
        "Inserisci il motivo del ban di questo utente...",
    "adm.banning":
        "Ban in corso...",
    "adm.searchReviews":
        "Cerca recensioni...",
    "adm.allRatings":
        "Tutti i voti",
    "adm.stars":
        "{count} stelle",
    "adm.allReviews":
        "Tutte le recensioni",
    "adm.edited":
        "Modificata",
    "adm.original":
        "Originale",
    "adm.reviewsFound":
        "{count} recensioni trovate",
    "adm.reviewForGame":
        "Recensione per il gioco ID:",
    "adm.deleteReview":
        "Elimina recensione",
    "adm.reports":
        "Segnalazioni",
    "adm.filterAll":
        "Tutte",
    "adm.filterPending":
        "In attesa",
    "adm.filterResolved":
        "Risolte",
    "adm.filterDismissed":
        "Archiviate",
    "adm.colReporter":
        "Segnalante",
    "adm.colTarget":
        "Destinazione",
    "adm.colReportedUser":
        "Utente segnalato",
    "adm.colReason":
        "Motivo",
    "adm.colStatus":
        "Stato",
    "adm.colCreated":
        "Creata",
    "adm.colNotes":
        "Note",
    "adm.colActions":
        "Azioni",
    "adm.noReports":
        "Nessuna segnalazione trovata",
    "adm.openTarget":
        "Apri destinazione ↗",
    "adm.viewNotes":
        "Vedi note",
    "adm.resolve":
        "Risolvi",
    "adm.dismiss":
        "Archivia",
    "adm.total":
        "Totale: {count}",
    "adm.prev":
        "Prec.",
    "adm.next":
        "Succ.",
    "adm.pageOf":
        "Pagina {page} / {total}",
    "adm.resolveReport":
        "Risolvi segnalazione",
    "adm.dismissReport":
        "Archivia segnalazione",
    "adm.addNotes":
        "Aggiungi note facoltative per documentare la tua decisione.",
    "adm.resolutionNotes":
        "Note di risoluzione",
    "adm.resolutionPlaceholder":
        "Descrivi l'azione intrapresa o aggiungi contesto (facoltativo)",
    "adm.charsCounter":
        "{count}/1000 caratteri",
    "adm.saving":
        "Salvataggio...",
    "adm.notesTitle":
        "Note di risoluzione",
    "adm.notesSubtitle":
        "Fornite dal moderatore al momento della risoluzione o dell'archiviazione.",
    "adm.close":
        "Chiudi",
    "adm.reportResolved":
        "Segnalazione risolta correttamente",
    "adm.reportDismissed":
        "Segnalazione archiviata correttamente",
    "adm.reportUpdateFailed":
        "Impossibile aggiornare la segnalazione",
    "adm.reportLoadFailed":
        "Impossibile caricare le segnalazioni",
    "adm.statsTitle":
        "Statistiche di sistema",
    "adm.statsSubtitle":
        "Panoramica dell'attività della piattaforma e del coinvolgimento degli utenti",
    "adm.statsFailed":
        "Impossibile caricare le statistiche",
    "adm.totalUsers":
        "Utenti totali",
    "adm.registeredUsers":
        "Utenti registrati",
    "adm.activeUsers":
        "Utenti attivi",
    "adm.nonBanned":
        "Utenti non bannati",
    "adm.bannedUsers":
        "Utenti bannati",
    "adm.suspendedAccounts":
        "Account sospesi",
    "adm.totalReviews":
        "Recensioni totali",
    "adm.allReviewsLabel":
        "Tutte le recensioni",
    "adm.gamesTracked":
        "Giochi monitorati",
    "adm.gamesWithStatus":
        "Giochi con stato",
    "adm.averageRating":
        "Voto medio",
    "adm.overallRating":
        "Voto complessivo",
    "adm.reviewsThisMonth":
        "Recensioni di questo mese",
    "adm.newReviews":
        "Nuove recensioni",
    "adm.newUsersThisMonth":
        "Nuovi utenti di questo mese",
    "adm.recentRegistrations":
        "Registrazioni recenti",
    "adm.userActivity":
        "Attività degli utenti",
    "adm.activeVsBanned":
        "Attivi vs bannati",
    "adm.percentActive":
        "{value}% attivi",
    "adm.reviewActivity":
        "Attività delle recensioni",
    "adm.reviewsPerUser":
        "Recensioni per utente",
    "adm.avgSuffix":
        "media",
    "adm.monthlyGrowth":
        "Crescita mensile",
    "adm.reviewsAdded":
        "+{count} recensioni",
    "adm.securityTitle":
        "Impostazioni di sicurezza",
    "adm.securitySubtitle":
        "Monitora e gestisci le funzioni di sicurezza e testa i meccanismi di protezione",
    "adm.activeFeatures":
        "Funzioni di sicurezza attive",
    "adm.securityTests":
        "Test di sicurezza",
    "adm.expected":
        "Previsto:",
    "adm.runTest":
        "Esegui test",
    "adm.testing":
        "Test in corso...",
    "adm.recommendations":
        "Raccomandazioni di sicurezza",
    "adm.f1Title":
        "Protezione XSS",
    "adm.f1Desc":
        "Sanificazione DOMPurify per tutti i contenuti generati dagli utenti",
    "adm.f2Title":
        "Validazione dell'input",
    "adm.f2Desc":
        "Validazione lato server con schemi Zod",
    "adm.f3Title":
        "Controllo degli accessi per ruolo",
    "adm.f3Desc":
        "Azioni riservate agli admin con verifica lato server",
    "adm.f4Title":
        "Sistema di ban degli utenti",
    "adm.f4Desc":
        "Sospensione completa dell'account con pulizia dei dati",
    "adm.f5Title":
        "Sanificazione dei contenuti",
    "adm.f5Desc":
        "Rimozione automatica di HTML/JavaScript pericolosi",
    "adm.f6Title":
        "Gestione delle sessioni",
    "adm.f6Desc":
        "Autenticazione sicura con NextAuth.js",
    "adm.featureStatus":
        "Attivo",
    "adm.t1Name":
        "Iniezione di script XSS",
    "adm.t1Desc":
        "Test di iniezione del tag <script>",
    "adm.t1Expected":
        "Bloccato e sanificato",
    "adm.t2Name":
        "Protocollo JavaScript",
    "adm.t2Desc":
        "Test del protocollo javascript: nei link",
    "adm.t2Expected":
        "Protocollo rimosso",
    "adm.t3Name":
        "Gestori di eventi",
    "adm.t3Desc":
        "Test dei gestori onclick, onerror",
    "adm.t3Expected":
        "Gestori rimossi",
    "adm.t4Name":
        "Iniezione di iframe",
    "adm.t4Desc":
        "Test di iniezione del tag iframe",
    "adm.t4Expected":
        "Tag iframe rimosso",
    "adm.testPassed":
        "Test superato! Contenuto sanificato: {content}",
    "adm.testFailed":
        "Test fallito: {error}",
    "adm.testError":
        "Errore durante l'esecuzione del test di sicurezza",
    "adm.r1Title":
        "Audit di sicurezza regolari",
    "adm.r1Desc":
        "Esegui revisioni di sicurezza e penetration test periodici",
    "adm.r2Title":
        "Monitora l'attività degli utenti",
    "adm.r2Desc":
        "Tieni traccia di schemi sospetti e comportamenti insoliti",
    "adm.r3Title":
        "Mantieni aggiornate le dipendenze",
    "adm.r3Desc":
        "Aggiorna regolarmente tutti i pacchetti e le dipendenze",
    "adm.r4Title":
        "Strategia di backup",
    "adm.r4Desc":
        "Implementa backup regolari del database e piani di disaster recovery",
    "adm.auditTitle":
        "Log di audit",
    "adm.auditSubtitle":
        "Visualizza tutte le azioni degli amministratori per sicurezza e conformità",
    "adm.filterByAction":
        "Filtra per azione...",
    "adm.filterByAdminId":
        "Filtra per ID admin (formato UUID)...",
    "adm.invalidUuid":
        "Formato UUID non valido. Previsto: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "adm.allTypes":
        "Tutti i tipi",
    "adm.typeUser":
        "Utente",
    "adm.typeReview":
        "Recensione",
    "adm.typeSystem":
        "Sistema",
    "adm.logsFound":
        "{count} log trovati • Pagina {page} di {total}",
    "adm.labelAdmin":
        "Admin:",
    "adm.labelTarget":
        "Destinazione:",
    "adm.labelDetails":
        "Dettagli:",
    "adm.banError":
        "Impossibile bannare l'utente",
    "adm.unbanError":
        "Impossibile rimuovere il ban",
    "adm.deleteReviewError":
        "Impossibile eliminare la recensione",
    "adm.actionUserBanned":
        "Utente bannato",
    "adm.actionUserUnbanned":
        "Ban rimosso",
    "adm.actionReviewDeleted":
        "Recensione eliminata",
    "adm.actionAdminLogin":
        "Accesso admin",
    "adm.typeGame":
        "Gioco",
    "adm.previous":
        "Precedente",
    "a11y.homeLink":
        "Vai alla pagina iniziale",
    "a11y.profilePicture":
        "Immagine del profilo",
    "a11y.userProfileImage":
        "{name} — immagine del profilo",
    "a11y.gameScreenshot":
        "Screenshot del gioco",
    "a11y.screenshotIndex":
        "Screenshot {index}",
    "a11y.prevScreenshots":
        "Screenshot precedenti",
    "a11y.nextScreenshots":
        "Screenshot successivi",
    "rating.clickToViewReviews":
        "Clicca per vedere le recensioni",
    "rating.reviewCount":
        "({count} recensioni)",
    "rating.excellent":
        "Eccellente",
    "rating.veryGood":
        "Molto buono",
    "rating.good":
        "Buono",
    "rating.regular":
        "Nella media",
    "rating.bad":
        "Scarso",
    "search.loading":
        "Caricamento...",
    "search.minChars":
        "Inserisci almeno 3 caratteri per cercare.",
    "search.viewMore":
        "Vedi altri risultati...",
    "search.shortcut":
        "Scorciatoia: {key} + K",
    "search.arcadeTitle":
        "Giochi da giocare subito",
    "search.arcadeCount":
        "{count} giochi da giocare subito",
    "search.arcadeHeading":
        "Giochi da giocare subito ({count})",
    "search.plan.heading":
        "Piano di gioco personalizzato",
    "search.plan.forTerm":
        "Per: {term}",
    "search.plan.stage1":
        "Fase 1 — Riscaldamento & prima scintilla",
    "search.plan.stage1Desc":
        "5 min · inizio facile, il primo schermo si vince quasi sempre",
    "search.plan.stage2":
        "Fase 2 — Competenze chiave",
    "search.plan.stage2Desc":
        "10 min · giochi che integrano esattamente le skills cercate",
    "search.plan.stage3":
        "Fase 3 — Pratica & connessione",
    "search.plan.stage3Desc":
        "5 min · una missione leggera che si chiude con una Scheda Highlight da condividere",
    "search.plan.stageMinutes":
        "{minutes} min",
    "search.plan.start":
        "Inizia Fase 1 ora",
    "search.plan.share":
        "Condividi questo piano",
    "search.plan.copied":
        "Link copiato!",
    "search.plan.familyTipTitle":
        "Rifletti:",
    "search.plan.familyTip":
        "Quale sfida di oggi ti ha richiesto più pazienza?",
    "search.plan.empty":
        "Segnali insufficienti per costruire un piano — descrivi l’obiettivo con più dettaglio.",
    "search.plan.badge":
        "Crea un piano di gioco da questa descrizione →",
    "search.plan.verseCard":
        "Card di Luce · {ref}",
    "search.plan.pick1":
        "Gioco istantaneo, il primo schermo si vince quasi sempre",
    "search.plan.pick2":
        "Corrisponde alle skill della tua descrizione",
    "search.plan.pick3":
        "Caldo e creativo — una chiusura dolce della sessione",
    "search.plan.privacy":
        "I suggerimenti girano sul tuo dispositivo — nessun dato lascia il telefono.",
    "search.plan.progressChip":
        "{done}/{total} fasi",
    "search.plan.continueStage":
        "Continua Fase {n}",
    "search.plan.completeTitle":
        "🎉 Percorso completato!",
    "search.plan.completeSub":
        "{minutes} minuti di divertimento — 3 fasi fatte.",
    "search.plan.actionTitle":
        "Vivila nella vita:",
    "search.plan.sendParents":
        "Invia a un amico",
    "search.plan.backToPlan":
        "Torna al piano",
    "search.plan.sharedLabel":
        "Un amico ha condiviso con te questo percorso:",
    "search.plan.retrySearch":
        "Riprova a descrivere",
    "play.planBar.stage":
        "Fase {n}/3",
    "play.planBar.done":
        "Fatto ✓",
    "play.planBar.back":
        "Torna al piano",
    "nav.passport":
        "Passaporto",
    "passport.title":
        "Passaporto dell’Esploratore",
    "passport.subtitle":
        "{plans} viaggi su questo dispositivo",
    "passport.badgesTitle":
        "Distintivi",
    "passport.shield":
        "Scudo Settimanale — ammalarsi non costa nulla",
    "passport.xpNote":
        "XP Loyalty — da spendere per votare il prossimo gioco virtuoso sul Launchpad",
    "passport.empty":
        "Nessun viaggio su questo dispositivo — crea un piano di gioco!",
    "passport.cta":
        "Crea un piano di gioco",
    "passport.open":
        "Vedi passaporto",
    "passport.badge1Name":
        "Prima scintilla",
    "passport.badge1Desc":
        "Completa il primo viaggio (3/3 fasi)",
    "passport.badge2Name":
        "Mago dei numeri",
    "passport.badge2Desc":
        "5 viaggi con l’asse Matematica",
    "passport.badge3Name":
        "Buon amico",
    "passport.badge3Desc":
        "5 viaggi con l’asse condivisione e cooperazione",
    "passport.badge4Name":
        "Buon ascoltatore",
    "passport.badge4Desc":
        "3 viaggi con l’asse ascolto (Lc 11,28)",
    "passport.badge5Name":
        "Creatore",
    "passport.badge5Desc":
        "3 viaggi con l’asse creatività (St 1,27)",
    "passport.badge6Name":
        "Messaggero",
    "passport.badge6Desc":
        "Condividi 10 percorsi con gli amici",
    "nav.playground":
        "Area di gioco",
    "playground.title":
        "Area di curatela",
    "playground.subtitle":
        "Game9K Portal valuta i giochi con 5 criteri — tutto sul dispositivo, dal catalogo.",
    "playground.stepOf":
        "Passo {current}/{total}",
    "playground.criteriaTitle":
        "Criteri Portal",
    "playground.c1":
        "Profilo completo — titolo + descrizione",
    "playground.c2":
        "Ha un asse abilità o virtù",
    "playground.c3":
        "Immagine sicura (HTTPS)",
    "playground.c4":
        "Pronto per sandbox (HTTPS)",
    "playground.c5":
        "Descrizione con dettagli reali",
    "playground.score":
        "{passed}/5 criteri soddisfatti",
    "playground.verdict":
        "Risponde allo standard Game9K Portal",
    "playground.verdictFail":
        "Sotto lo standard — da rivedere",
    "playground.next":
        "Gioco successivo",
    "playground.play":
        "Gioca ora",
    "playground.note":
        "I criteri girano in questa pagina — nessuna API durante la visione, nessun dato lascia il dispositivo.",
    "pagination.prev":
        "Pagina precedente",
    "pagination.next":
        "Pagina successiva",
    "pagination.page":
        "Pagina {n}",
    "search.igdbTitle":
        "Giochi su IGDB",
    "game.unknownName":
        "Nome sconosciuto",
    "game.unknownCategory":
        "Categoria sconosciuta",
    "game.unknownGenre":
        "Genere sconosciuto",
    "game.unknownPlatforms":
        "Piattaforme sconosciute",
    "game.unknownReleaseDate":
        "Data di uscita sconosciuta",
    "game.releasedOn":
        "Uscito: {date}",
    "game.releasedYear":
        "Uscito nel {year}",
    "signIn.steam":
        "Accedi con Steam",
    "auth.errorTitle":
        "Ops, qualcosa è andato storto.",
    "auth.errorBackPrefix":
        "Per riprovare ad accedere, ",
    "auth.successTitle":
        "Accesso effettuato!",
    "auth.successBackPrefix":
        "I tuoi record e la tua serie ora restano su ogni dispositivo. Per tornare alla home, ",
    "auth.clickHere":
        "clicca qui",
    "modal.selectStatus":
        "Seleziona uno stato",
    "error.profileLoad":
        "Si è verificato un errore durante il caricamento del profilo. Riprova più tardi.",
    "review.you":
        "Tu",
    "review.adminView":
        "Vista amministratore",
    "review.anonymousUser":
        "Utente anonimo",
    "review.unknownUser":
        "Utente",
    "review.reportSubmitFailed":
        "Impossibile inviare la segnalazione",
    "review.reportSubmitError":
        "Errore durante l'invio della segnalazione",
    "review.reportSubmitSuccess":
        "Segnalazione inviata. Grazie per aiutarci a mantenere sicura la community.",
    "settings.usernameRequired":
        "Il nome utente è obbligatorio",
    "settings.usernameTooShort":
        "Il nome utente deve contenere almeno 3 caratteri",
    "settings.usernameTooLong":
        "Il nome utente deve contenere meno di 255 caratteri",
    "settings.usernameCharset":
        "Il nome utente può contenere solo lettere, numeri, trattini bassi (_) e trattini (-). Gli spazi non sono consentiti.",
    "settings.usernameStart":
        "Il nome utente deve iniziare con una lettera o un numero",
    "settings.usernameEnd":
        "Il nome utente deve terminare con una lettera o un numero",
    "a11y.gameCover":
        "Copertina di {name}",
    "a11y.storeLogo":
        "Logo di {name}",
    "err.reviewExists":
        "Hai già recensito questo gioco",
    "err.reviewNotFound":
        "Recensione non trovata",
    "err.reviewInvalid":
        "Il contenuto della recensione non è valido",
    "err.reviewTooLong":
        "La recensione non può superare i 2000 caratteri",
    "err.reviewDangerous":
        "La recensione contiene codice potenzialmente dannoso",
    "err.reviewRewritten":
        "La recensione è stata modificata troppo durante la pulizia",
    "err.reportDuplicate":
        "Hai già segnalato questo contenuto",
    "err.reportTargetMissing":
        "Contenuto segnalato non trovato",
    "err.banAdmin":
        "Gli account amministratore non possono essere sospesi",
    "err.banAlready":
        "Questo account è già sospeso",
    "err.unbanNotBanned":
        "Questo account non è sospeso",
    "err.userNotFound":
        "Utente non trovato",
    "err.usernameTaken":
        "Questo nome utente è già in uso",
    "err.unauthorized":
        "Accedi per eseguire questa azione",
    "err.forbidden":
        "Non hai il permesso di farlo",
    "err.generic":
        "Si è verificato un problema. Riprova più tardi.",
    "err.validation":
        "I dati inviati non sono validi",
    "err.jsonBody":
        "Impossibile leggere la richiesta",
    "err.reviewsLoadFailed":
        "Impossibile caricare le recensioni. Riprova più tardi.",
    "meta.title":
        "Game9K — la tua to-do list di giochi \"che meritano\"",
    "meta.description":
        "Game9K trasforma la tua libreria di giochi in una to-do list di giochi \"che meritano\": segna Non iniziato, In corso, Completato o In pausa, decidi quale giocare prima e confronta i prezzi prima di acquistare.",
    "meta.keywordBacklog":
        "to-do list di giochi",
    "meta.keywordVideoGames":
        "videogiochi",
    "meta.keywordTracker":
        "gestore di giochi",
    "a11y.ogImage":
        "Logo di Game9K",
    "confirm":
        "Conferma",
    "working":
        "Elaborazione…",
    "a11y.profileMenu":
        "Apri il menu del profilo",
    "play.title":
        "Arcade da giocare subito",
    "play.subtitle":
        "{count} giochi browser gratuiti, senza installazione. Un secondo catalogo: puoi comunque aggiungerli alla tua to-do list di giochi \"che meritano\" e recensirli come un gioco IGDB.",
    "play.nav":
        "Gioca",
    "play.sourceArcade":
        "Fonte: Game9K — giochi incorporati, anche loro aggiungibili alla to-do list e recensibili",
    "play.sourceIgdb":
        "Fonte: IGDB — giochi che segui nella tua to-do list",
    "play.searchPlaceholder":
        "Cerca giochi istantanei...",
    "play.noResults":
        "Nessun gioco corrisponde alla ricerca.",
    "play.play":
        "Gioca",
    "play.loading":
        "Caricamento del gioco…",
    "play.blockedTitle":
        "Questo gioco blocca l’incorporamento",
    "play.blockedText":
        "L’editore imposta X-Frame-Options, quindi il gioco non funziona in un riquadro.",
    "play.backToCatalog":
        "Torna al catalogo",
    "play.allGames":
        "Tutti",
    "play.gameCount":
        "{count} giochi",
    "play.notFound":
        "Impossibile trovare quel gioco.",
    "play.externalNote":
        "Il gioco gira sull’infrastruttura dell’editore, non su quella di Game9K.",
    "play.category.puzzle":
        "Rompicapo",
    "play.category.arcade":
        "Arcade",
    "play.category.match3":
        "Match-3",
    "play.category.mahjong":
        "Mahjong",
    "play.category.cards":
        "Carte e memoria",
    "play.category.quiz":
        "Quiz",
    "play.category.2048":
        "2048",
    "play.category.adventure":
        "Avventura",
    "play.category.platform":
        "Piattaforme",
    "play.category.shooter":
        "Sparatutto",
    "play.category.racing":
        "Corse",
    "play.category.sports":
        "Sport",
    "play.category.stickman":
        "Stickman",
    "play.category.girls":
        "Moda e trucco",
    "play.showLess":
        "Mostra meno",
    "play.browseAll":
        "Sfoglia tutti i {count} giochi",
    "play.scrollPrev":
        "Scorri a sinistra",
    "play.scrollNext":
        "Scorri a destra",
    "play.resultsFor":
        "{count} risultati per “{term}”",
    "play.chooseCategory":
        "Scegli una categoria",
    "play.chooseCategoryAll":
        "Tutte le categorie ({count} giochi)",
    "play.categoryLabel":
        "Categoria",
    "play.sourceLabel":
        "Fonte",
    "play.recentTitle":
        "Ultimi giocati in questo sito:",
    "play.recentCount":
        "{count} giochi giocati",
    "nav.gamification":
        "Livello e badge",
    "gamif.title":
        "Il tuo percorso di gioco",
    "gamif.subtitle":
        "XP per ogni turno, gioco nuovo, record e sfida del giorno. Ti confronti solo con te stesso.",
    "gamif.signInTitle":
        "Accedi per usare l'angolo famiglia",
    "gamif.signInText":
        "XP, serie e badge qui sopra sono salvati su questo dispositivo. Accedi per tenerli ovunque e vedere la cronologia XP.",
    "gamif.hud.level":
        "Livello",
    "gamif.hud.xp":
        "XP totali",
    "gamif.hud.hp":
        "HP",
    "gamif.hud.streak":
        "Serie",
    "gamif.hud.hpNote":
        "5 cuori, uno si rigenera ogni 30 minuti. Gli HP sono un budget morbido: a zero puoi comunque sfogliare e modificare la lista.",
    "gamif.hud.levelProgress":
        "{xp} / {next} XP al livello successivo",
    "gamif.hud.streakDays":
        "{count} giorni di fila",
    "gamif.rules.title":
        "Come si guadagna XP",
    "gamif.rules.note":
        "Ogni punto è assegnato lato server con chiave di idempotenza: due clic non pagano mai due volte.",
    "gamif.ledger.title":
        "Attività recente",
    "gamif.ledger.empty":
        "Ancora nessuna attività. Imposta un gioco su «In corso» per iniziare a guadagnare XP.",
    "gamif.family.title":
        "Angolo famiglia",
    "gamif.family.subtitle":
        "Attivalo perché un genitore segua i tuoi progressi: solo se lo scegli tu e sempre sotto il tuo controllo.",
    "gamif.family.hint13":
        "Dai 13 anni in su. Nessuna classifica pubblica, nessun registro dettagliato delle sessioni.",
    "gamif.family.optIn":
        "Attiva l’angolo famiglia",
    "gamif.family.optedIn":
        "Attivo",
    "gamif.family.optOut":
        "Disattiva ed elimina i dati famiglia",
    "gamif.family.nickname":
        "Soprannome",
    "gamif.family.nicknamePlaceholder":
        "Nome mostrato alla famiglia (non serve il vero nome)",
    "gamif.family.inviteTitle":
        "Crea un codice d’invito",
    "gamif.family.invitePlayer":
        "Sono il giocatore",
    "gamif.family.inviteParent":
        "Sono il genitore",
    "gamif.family.generate":
        "Genera codice",
    "gamif.family.codeNote":
        "Codice monouso, scade in 24 ore. Condividilo di persona o in un messaggio privato, mai in un URL.",
    "gamif.family.codeActiveUntil":
        "Valido fino a {time} — un nuovo codice può essere creato solo dopo la scadenza o l'uso di questo.",
    "gamif.family.acceptTitle":
        "Inserisci un codice d’invito",
    "gamif.family.accept":
        "Accetta",
    "gamif.family.linksTitle":
        "Collegamenti famiglia",
    "gamif.family.linksEmpty":
        "Ancora nessun collegamento.",
    "gamif.family.asPlayer":
        "Collegato a un genitore",
    "gamif.family.asParent":
        "Giocatori che segui",
    "gamif.family.pause":
        "Sospendi condivisione",
    "gamif.family.resume":
        "Riprendi condivisione",
    "gamif.family.unlink":
        "Scollega",
    "gamif.family.paused":
        "Condivisione in pausa",
    "gamif.family.suggestionsTitle":
        "Suggerimenti per te",
    "gamif.family.suggestionsEmpty":
        "Ancora nessun suggerimento.",
    "gamif.family.dismiss":
        "Ignora",
    "gamif.family.dismissedTitle":
        "Giochi che hai ignorato",
    "gamif.family.restore":
        "Ripristina",
    "gamif.family.overviewTitle":
        "Panoramica del giocatore",
    "gamif.family.overviewButton":
        "Vedi panoramica",
    "gamif.family.overviewEmpty":
        "Ancora nessun dato.",
    "gamif.family.participation":
        "Punti partecipazione",
    "gamif.family.participationNote":
        "Un punto per gioco al giorno UTC, max 10/giorno. Conta la partecipazione, non il completamento.",
    "gamif.family.suggestTitle":
        "Suggerisci un gioco",
    "gamif.family.toneGentle":
        "Delicato",
    "gamif.family.toneDirect":
        "Diretto",
    "gamif.family.suggestButton":
        "Invia suggerimento",
    "gamif.family.suggested":
        "Suggerimento inviato",
    "gamif.loading":
        "Caricamento…",
    "gamif.error":
        "Impossibile caricare i dati. Riprova.",
    "gamif.event.GAME_STARTED":
        "Iniziato a giocare",
    "gamif.event.GAME_COMPLETED":
        "Gioco completato",
    "gamif.event.REVIEW_CREATED":
        "Recensione scritta",
    "gamif.event.THINKING_GAME_PLAYED":
        "Giocato a un gioco di ragionamento",
    "gamif.event.SESSION_ABANDONED":
        "Sessione abbandonata",
    "gamif.hud.hpDecayNote":
        "Un giorno intero senza attività: −1 cuore. Lasciare un gioco di ragionamento dopo 2+ minuti senza cambiarne lo stato: −1 cuore. Mai sotto 0.",
    "settings.gamificationTitle":
        "XP/HP e angolo famiglia",
    "settings.gamificationHelp":
        "Vedi livello, cuori e attiva o disattiva l’angolo famiglia.",
    "settings.gamificationOpen":
        "Apri",
    "gamif.family.qrLabel":
        "Codice QR invito famiglia",
    "gamif.family.qrHint":
        "Scansiona con la fotocamera: chi non è ancora iscritto si registra con questo invito; chi è già membro apre il codice pronto per applicare il collegamento familiare con un tocco.",
    "gamif.family.scanButton":
        "Scansiona con la fotocamera",
    "gamif.family.scanTitle":
        "Scansiona il QR d’invito",
    "gamif.family.scanClose":
        "Chiudi",
    "gamif.family.scanHint":
        "Inquadra il QR nel riquadro.",
    "gamif.family.scanStarting":
        "Apertura fotocamera…",
    "gamif.family.scanNotInvite":
        "Questo QR non è un invito famiglia.",
    "gamif.family.scanPermissionDenied":
        "Permesso fotocamera negato. Abilitalo nelle impostazioni del browser e riprova.",
    "gamif.family.scanNoCamera":
        "Nessuna fotocamera trovata su questo dispositivo.",
    "gamif.family.scanUnsupported":
        "Questo browser non supporta la scansione con fotocamera.",
    "gamif.family.scanInsecure":
        "La fotocamera funziona solo su connessione sicura (HTTPS).",
    "gamif.family.scanError":
        "Impossibile aprire la fotocamera. Riprova.",
    "gamif.family.refreshLinks":
        "Aggiorna",
    "gamif.family.thinkingPlayed":
        "Giochi di ragionamento giocati",
    "gamif.family.listSummary":
        "Riepilogo della lista",
    "gamif.family.suggestionSummary":
        "Suggerimenti di giochi",
    "gamif.family.suggestionPendingCount":
        "In attesa",
    "gamif.family.suggestionPlayedCount":
        "Giocati",
    "gamif.family.suggestionDismissedCount":
        "Ignorati",
    "gamif.family.parentInviteHint":
        "Non serve attivarlo per invitare: un genitore non condivide nulla; il giocatore attiva prima di accettare.",
    "home.aboutLink":
        "Scopri di più su Game9K →",
    "play.slowTitle":
        "Caricamento lento. Provare un gioco più leggero?",
    "play.roundDoneAsk":
        "Turno finito?",
    "result.title":
        "Fine del turno",
    "result.score":
        "Questo turno",
    "result.best":
        "Record personale",
    "result.newBest":
        "Nuovo record personale!",
    "result.overBest":
        "+{delta} rispetto al record precedente",
    "result.firstBest":
        "Il tuo primo record in questo gioco",
    "result.noScore":
        "Questo gioco non invia ancora il punteggio. Il turno conta comunque.",
    "result.xp":
        "+{xp} XP",
    "result.streak":
        "Serie di {days} giorni",
    "result.playAgain":
        "Gioca ancora",
    "result.challenge":
        "Sfida un amico",
    "result.share":
        "Condividi",
    "result.close":
        "Chiudi",
    "result.offline":
        "Offline · si sincronizzerà al ritorno della rete",
    "result.linkCopied":
        "Link copiato",
    "result.challengeText":
        "Ho fatto {score} punti a {game} su Game9K. Riesci a battermi?",
    "result.shareText":
        "Gioca subito a {game} su Game9K, senza installare nulla.",
    "save.text":
        "I tuoi progressi sono salvati su questo dispositivo. Accedi per mantenere record e serie su ogni dispositivo.",
    "save.signIn":
        "Accedi",
    "save.later":
        "Più tardi",
    "save.done":
        "{count} turni salvati nel tuo account",
    "save.doneNoRounds":
        "I progressi di questo dispositivo sono ora nel tuo account",
    "gamif.event.ROUND_FINISHED":
        "Turno completato",
    "gamif.event.NEW_GAME_TRIED":
        "Nuovo gioco provato",
    "gamif.event.PERSONAL_BEST":
        "Record personale battuto",
    "gamif.event.DAILY_CHALLENGE_DONE":
        "Sfida del giorno completata",
    "gamif.event.STREAK_MILESTONE":
        "Traguardo di serie (7, 30, 100)",
    "gamif.event.MERGE_DEDUP":
        "Ricompensa duplicata rimossa nell'unione",
    "gamif.rules.cap":
        "max {cap}/giorno",
    "gamif.longestStreak":
        "Più lunga: {count} giorni",
    "gamif.restDayNote":
        "Un giorno di riposo a settimana è automatico e non interrompe la serie.",
    "gamif.guestNote":
        "Stai giocando come ospite: i progressi sono salvati su questo dispositivo.",
    "badges.title":
        "Badge",
    "badges.next":
        "Prossimo: {target}",
    "badges.maxed":
        "Livello massimo raggiunto",
    "badges.plans":
        "Badge dei percorsi di allenamento",
    "badge.explorer.name":
        "Esploratore",
    "badge.explorer.desc":
        "Gioca a {target} giochi diversi",
    "badge.persistent.name":
        "Costante",
    "badge.persistent.desc":
        "Mantieni una serie di {target} giorni",
    "badge.recorder.name":
        "Batti-record",
    "badge.recorder.desc":
        "Batti {target} record personali",
    "badge.guide.name":
        "Guida",
    "badge.guide.desc":
        "{target} amici invitati tornano un altro giorno",
    "daily.title":
        "Sfida di oggi",
    "daily.subtitle":
        "Ogni giorno un gioco e un piccolo obiettivo. Completalo: +20 XP e la serie continua.",
    "daily.goal.ROUNDS":
        "Gioca {target} turni di {game}",
    "daily.goal.PLAY_MINUTES":
        "Gioca a {game} per {target} minuti",
    "daily.goal.SCORE":
        "Fai {target} punti a {game}",
    "daily.reward":
        "+20 XP al completamento",
    "daily.play":
        "Gioca ora",
    "daily.done":
        "Completata oggi",
    "daily.progressRounds":
        "{n}/{target} turni",
    "daily.progressMinutes":
        "{n}/{target} min",
    "daily.progressScore":
        "Migliore di oggi: {n}",
    "daily.none":
        "Ancora nessuna sfida oggi. Torna presto.",
    "daily.week":
        "Ultimi 7 giorni",
    "daily.syncNote":
        "I progressi si aggiornano pochi secondi dopo ogni turno.",
    "daily.reminder":
        "Oggi non hai ancora giocato. Un turno mantiene la serie di {days} giorni.",
    "daily.reminderStart":
        "La sfida di oggi ti aspetta.",
    "daily.dismiss":
        "Nascondi",
    "daily.open":
        "Vedi la sfida",
    "nav.daily":
        "Sfida",
    "skill.MEMORY":
        "Memoria",
    "skill.LOGIC":
        "Logica",
    "skill.REFLEX":
        "Riflessi",
    "skill.LANGUAGE":
        "Linguaggio",
    "skill.MATH":
        "Matematica",
    "skill.CREATIVITY":
        "Creatività",
    "home.shelf.continue":
        "Continua a giocare",
    "home.shelf.quick":
        "Pause da 5 minuti",
    "home.shelf.quickSub":
        "Entra e gioca: pochi minuti a turno.",
    "home.shelf.brain":
        "Allena memoria e logica",
    "home.shelf.brainSub":
        "Rompicapi, coppie, mahjong e numeri.",
    "home.shelf.friends":
        "Gioca con gli amici",
    "home.shelf.friendsSub":
        "Con un punteggio da far battere agli amici.",
    "home.shelf.fresh":
        "Novità",
    "home.shelf.freshSub":
        "In prova 30 giorni: il tuo gioco aiuta a decidere.",
    "home.categories":
        "Per categoria",
    "home.allGames":
        "Vedi tutti i giochi",
    "home.awaited":
        "Giochi attesi",
    "share.title":
        "Condividi",
    "share.titleChallenge":
        "Sfida gli amici",
    "share.close":
        "Chiudi",
    "share.copiedZalo":
        "Link copiato. Incollalo in una chat Zalo.",
    "share.copiedMessenger":
        "Link copiato. Incollalo in Messenger.",
    "share.copiedTiktok":
        "Link copiato. Incollalo in un messaggio TikTok.",
    "share.failed":
        "Impossibile creare il link. Riprova.",
    "share.resultText":
        "Ho appena fatto {score} punti a {game} su Game9K.",
    "landing.opening":
        "Apertura di {game}…",
    "landing.openingHome":
        "Apertura di Game9K…",
    "landing.open":
        "Apri ora",
    "landing.unknown":
        "Questo link non esiste più, ma i giochi sono ancora qui.",
    "landing.home":
        "Vai alla home",
    "challenge.title":
        "Sfida",
    "challenge.friend":
        "Il tuo amico",
    "challenge.headline":
        "{name} ha fatto {score} a {game}. Riesci a superarlo?",
    "challenge.lowerBetter":
        "In questo gioco, meno è meglio.",
    "challenge.accept":
        "Accetta la sfida",
    "challenge.expired":
        "Questa sfida è scaduta.",
    "challenge.playGame":
        "Gioca a questo gioco",
    "challenge.daysLeft":
        "Ancora {days} giorni",
    "challenge.yourBest":
        "Il tuo migliore: {score}",
    "challenge.beaten":
        "Hai battuto {name}!",
    "challenge.behind":
        "Mancano {n} punti.",
    "challenge.rematch":
        "Rilancia la sfida",
    "challenge.own":
        "Questa è la tua sfida. Invia il link agli amici.",
    "challenge.target":
        "Punteggio da battere: {score}",
    "challenge.accepted":
        "Sfida accettata. Contano tutti i turni dei prossimi 7 giorni.",
    "sheet.zalo":
        "Zalo",
    "sheet.messenger":
        "Messenger",
    "sheet.facebook":
        "Facebook",
    "sheet.tiktok":
        "TikTok",
    "sheet.copy":
        "Copia link",
    "sheet.more":
        "Altro…",
    "sheet.copied":
        "Link copiato.",
    "challenge.beatenAnon":
        "Hai superato il punteggio della sfida!",
    "mych.title":
        "Le mie sfide",
    "mych.sent":
        "Inviate",
    "mych.taken":
        "Accettate",
    "mych.empty":
        "Nessuna sfida per ora. Gioca a un gioco con punteggio e tocca «Sfida».",
    "mych.stats":
        "{n} accettate · {b} ti hanno superato",
    "mych.guestNote":
        "Sono le sfide di questo dispositivo. Accedi per conservarle ovunque.",
    "mych.open":
        "Apri",
    "mych.expired":
        "Scaduta",
    "mych.notPlayed":
        "Non ancora giocata",
    "signIn.zalo":
        "Accedi con Zalo",
    "signIn.tagline":
        "Conserva record e serie su ogni dispositivo",
    "signIn.otherWays":
        "Altri metodi",
    "signIn.guestNote":
        "I progressi su questo dispositivo passeranno al tuo account.",
    "time.warnGame":
        "Restano {minutes} min per questo gioco oggi",
    "time.warnDay":
        "Restano {minutes} min per oggi",
    "time.ok":
        "Ho capito",
    "time.hitTitle":
        "Per oggi basta così",
    "time.hitGame":
        "Oggi hai giocato 60 minuti a questo gioco. A domani!",
    "time.hitDay":
        "Oggi hai giocato 180 minuti su Game9K. A domani!",
    "time.ageTitle":
        "Questo gioco è per maggiori di 18 anni",
    "time.ageBlocked":
        "Prova un altro gioco dalla home.",
    "time.seeToday":
        "Vedi tempo di gioco",
    "time.breakTitle":
        "Una piccola pausa?",
    "time.breakText":
        "Hai giocato 60 minuti di fila. Alzati, bevi acqua, riposa gli occhi e torna.",
    "time.breakContinue":
        "Continua",
    "time.title":
        "Tempo di gioco",
    "time.allDevices":
        "Conteggiato su tutti i dispositivi con accesso.",
    "time.thisDevice":
        "Conteggiato su questo dispositivo. Accedi per unirli tutti.",
    "time.today":
        "Oggi",
    "time.week":
        "Ultimi 7 giorni",
    "time.minutes":
        "{n} min",
    "time.none":
        "Oggi non hai ancora giocato.",
    "time.minorRule":
        "Account under 18: massimo 60 min per gioco e 180 min al giorno (Decreto 147).",
    "age.title":
        "In che anno sei nato/a?",
    "age.why":
        "Game9K ha bisogno dell'anno di nascita per applicare le regole sul tempo di gioco per i minori di 18 anni. Non chiediamo giorno e mese e non lo mostriamo a nessuno.",
    "age.yearLabel":
        "Anno di nascita",
    "age.pick":
        "Scegli l'anno",
    "age.minorNote":
        "Il tuo account avrà un limite di 60 min per gioco e 180 min al giorno, e il profilo resterà privato.",
    "age.confirm":
        "Conferma",
    "age.changeRule":
        "Puoi cambiare l'anno di nascita una volta ogni 30 giorni in Tempo di gioco.",
    "age.adminRule":
        "Passare a più di 18 anni richiede l'approvazione di un amministratore.",
    "age.failed":
        "Impossibile salvare. Riprova.",
    "age.save":
        "Salva",
    "age.saved":
        "Salvato.",
    "age.pendingAdmin":
        "Richiesta inviata. Un amministratore la esaminerà presto.",
    "age.pendingYear":
        "In attesa di approvazione: {year}.",
    "age.tooSoon":
        "L'hai cambiato di recente. Potrai cambiarlo dal {date}.",
    "friends.title":
        "Gruppi di amici",
    "friends.subtitle":
        "Gara di XP ogni settimana con amici e famiglia. Niente chat, nessuno vede il tuo tempo di gioco.",
    "friends.signInText":
        "Accedi per creare o entrare in un gruppo.",
    "friends.members":
        "{n} membri",
    "friends.paused":
        "condivisione in pausa",
    "friends.empty":
        "Non sei ancora in un gruppo. Creane uno o inserisci il codice di un amico.",
    "friends.nickname":
        "Soprannome nel gruppo",
    "friends.nicknameHint":
        "es. Mia",
    "friends.privacy":
        "Il gruppo vede solo soprannome, serie, XP della settimana e record fissato.",
    "friends.joinTitle":
        "Entra con un codice",
    "friends.code":
        "Codice invito",
    "friends.join":
        "Entra",
    "friends.previewLine":
        "Gruppo «{name}» · {n} membri",
    "friends.createTitle":
        "Crea un gruppo",
    "friends.groupName":
        "Nome del gruppo",
    "friends.groupNameHint":
        "es. Classe 10A",
    "friends.create":
        "Crea",
    "friends.err.tooMany":
        "Puoi stare in massimo 5 gruppi. Esci prima da uno.",
    "friends.err.full":
        "Il gruppo ha già 50 membri ed è pieno.",
    "friends.err.invite":
        "Codice errato, scaduto o revocato.",
    "friends.err.name":
        "Inserisci nome e soprannome.",
    "friends.err.notMember":
        "Non sei in questo gruppo.",
    "friends.err.slow":
        "Rallenta e riprova.",
    "friends.err.generic":
        "Qualcosa è andato storto. Riprova.",
    "friends.back":
        "Gruppi",
    "friends.weekNote":
        "La classifica settimanale parte lunedì",
    "friends.board":
        "XP della settimana",
    "friends.owner":
        "proprietario",
    "friends.you":
        "tu",
    "friends.pausedOther":
        "Condivisione in pausa",
    "friends.streak":
        "🔥 {n} giorni",
    "friends.pinned":
        "📌 {game}: {score}",
    "friends.inviteTitle":
        "Invita",
    "friends.inviteRule":
        "Il codice vale 24 ore e fino a 49 usi. Puoi revocarlo quando vuoi.",
    "friends.qrLabel":
        "Scansiona per entrare",
    "friends.expires":
        "Scade {time}",
    "friends.copyLink":
        "Copia link",
    "friends.newCode":
        "Nuovo codice",
    "friends.inviteLine":
        "Codice attivo: {used}/{max} usi · scade {time}",
    "friends.revoke":
        "Revoca",
    "friends.mySettings":
        "Le tue impostazioni",
    "friends.pauseLabel":
        "Sospendi la condivisione di XP, serie e record con questo gruppo",
    "friends.leave":
        "Esci dal gruppo",
    "friends.leaveAsk":
        "Uscire da questo gruppo?",
    "friends.leaveOwner":
        "Uscire? Il gruppo passerà al membro più vecchio.",
    "friends.leaveLast":
        "Sei l'ultimo membro. Uscendo il gruppo verrà eliminato. Continuare?",
    "nav.friends":
        "Amici",
    "play.hiddenTitle":
        "Gioco temporaneamente nascosto",
    "play.hiddenText":
        "Questo gioco è in revisione e per ora non si può giocare su Game9K. Provane un altro.",
    "play.hiddenSuggest":
        "Potrebbe piacerti",
    "games.sortBy":
        "Ordina",
    "games.sortQ":
        "Qualità",
    "games.sortNew":
        "Più recenti",
    "games.sortPopular":
        "I più giocati della settimana",
    "skills.title":
        "Profilo abilità",
    "skills.intro":
        "Ogni settimana i tuoi record vengono confrontati con tutti quelli che hanno giocato agli stessi giochi negli ultimi 28 giorni, su una scala da 0 a 100. Non c'è un punteggio totale.",
    "skills.thisDevice":
        "Profilo di questo dispositivo. Accedi per tenerlo su tutti.",
    "skills.playMore":
        "Gioca ancora per vederlo",
    "skills.latest":
        "Ultima settimana",
    "skills.week":
        "Settimana del {date}",
    "skills.noScore":
        "Nessun punteggio",
    "skills.table":
        "Mostra come tabella",
    "skills.weekCol":
        "Settimana",
    "skills.practiceTitle":
        "Allena {skill}",
    "skills.practiceIntro":
        "È la tua abilità più bassa ora. Prova un percorso in 3 tappe o un gioco che non hai ancora provato:",
    "skills.planCta":
        "Percorso {skill}",
    "skills.empty":
        "Nessun punteggio ancora. Vengono calcolati ogni notte quando giochi almeno 3 partite di giochi con abilità in una settimana.",
    "skills.offline":
        "Impossibile caricare il profilo. Riprova più tardi.",
    "skills.chartLabel":
        "{skill}: punteggi di 12 settimane",
    "nav.skills":
        "Abilità",
    "recap.title":
        "Riepilogo",
    "recap.weekTitle":
        "Settimana {from} – {to}",
    "recap.weekEmpty":
        "La settimana scorsa non hai giocato. Ci vediamo questa settimana!",
    "recap.rounds":
        "partite",
    "recap.minutes":
        "minuti di gioco",
    "recap.days":
        "giorni di gioco",
    "recap.records":
        "nuovi record",
    "recap.newGames":
        "nuovi giochi provati",
    "recap.streak":
        "giorni di serie attuale",
    "recap.topGame":
        "Il più giocato",
    "recap.improved":
        "Più migliorata: {skill} (+{n})",
    "recap.yearTitle":
        "Il tuo {year}",
    "recap.yearOpen":
        "Aperto fino al 15 febbraio, in tempo per il Tết.",
    "recap.gamesPlayed":
        "giochi giocati",
    "recap.longest":
        "serie più lunga (giorni)",
    "recap.topGames":
        "Giochi più giocati",
    "recap.topSkill":
        "Abilità di spicco: {skill}",
    "recap.cardAlt":
        "Scheda riepilogo {year}",
    "recap.download":
        "Scarica immagine",
    "recap.share":
        "Condividi",
    "recap.shareText":
        "Il mio {year} su Game9K: {rounds} partite, {games} giochi. E tu?",
    "recap.publicNote":
        "L'immagine condivisa non mostra tempo di gioco né punteggi.",
    "recap.signInToShare":
        "Accedi per condividere il tuo anno.",
    "quality.trial":
        "In prova",
    "quality.badgeLabel":
        "Punteggio qualità {q}. Perché questo gioco è sullo scaffale",
    "quality.trialLabel":
        "Gioco in prova. Perché è sullo scaffale",
    "quality.sheetTitle":
        "Perché questo gioco è sullo scaffale",
    "quality.sheetIntro":
        "Q (0–100) viene calcolato ogni notte da come si è giocato a questo gioco in 28 giorni, rispetto all'intero catalogo.",
    "quality.trialBody":
        "Questo gioco ha meno di 200 sessioni in 28 giorni, non basta per un Q. In prova supera comunque gli stessi controlli legali, di sicurezza e tecnici degli altri.",
    "quality.E":
        "Coinvolgimento",
    "quality.D":
        "Crescita personale",
    "quality.S":
        "Social e condivisione",
    "quality.T":
        "Tecnica",
    "quality.P":
        "Cura e divertimento",
    "quality.M":
        "Salute economica",
    "quality.E.hint":
        "Tempo e partite per giocatore, ritorno il giorno dopo",
    "quality.S.hint":
        "Condivisioni ogni 1.000 sessioni, schede risultato",
    "quality.P.hint":
        "Voto della giuria",
    "quality.neutral":
        "Non ancora misurato: valore neutro per ora",
    "quality.weight":
        "peso {w}%",
    "quality.close":
        "Chiudi",
    "reminder.label":
        "Promemoria sfida del giorno",
    "reminder.help":
        "Dalle 19, se oggi non hai giocato, compare un piccolo avviso nell'app. Niente email né notifiche push. Salvato su questo dispositivo.",
    "reminder.off":
        "Disattiva",
    "pin.add":
        "Fissa record",
    "pin.remove":
        "Rimuovi",
    "pin.done":
        "Fissato sul profilo.",
    "pin.limit":
        "Hai già fissato 3 giochi. Rimuovine uno prima.",
    "pin.noRecord":
        "Nessun record sincronizzato. Riprova tra poco.",
    "pin.error":
        "Impossibile fissare. Riprova più tardi.",
    "profile.highlights":
        "In evidenza",
    "profile.level":
        "Livello",
    "profile.longestStreak":
        "serie più lunga (giorni)",
    "profile.gamesPlayed":
        "giochi giocati",
    "profile.pinned":
        "Record fissati",
    "profile.points":
        "{n} punti",
    "play.removedTitle":
        "Gioco rimosso",
    "play.removedText":
        "Game9K non ha giochi di carte né giochi d'azzardo. Provane un altro.",
    "play.showMore":
        "Mostra altri",
    "event.xmas.title":
        "Natale 2026",
    "event.xmas.subtitle":
        "14 giorni, un gioco invernale al giorno, dal 18 al 31 dicembre. Gioca con il tuo gruppo di amici e ottieni il badge Natale 2026.",
    "event.phase.upcoming":
        "Inizia tra {n} giorni",
    "event.phase.live":
        "In corso",
    "event.phase.ended":
        "Terminato",
    "event.today":
        "Sfida di oggi",
    "event.todayDone":
        "Fatto! +100 punti evento. A domani.",
    "event.calendar":
        "Calendario di 14 giorni",
    "event.locked":
        "Non ancora aperto",
    "event.points":
        "{n} pt",
    "event.myScore":
        "I tuoi punti",
    "event.daysDone":
        "{n}/{total} giorni completati",
    "event.badgeProgress":
        "Completa la sfida per {target} giorni per ottenere il badge Natale 2026",
    "event.badgeEarned":
        "Hai ottenuto il badge Natale 2026",
    "event.rules.title":
        "Come funzionano i punti",
    "event.rules.challenge":
        "Completa la sfida del giorno: +100 punti",
    "event.rules.rounds":
        "Ogni partita del giorno: +10 punti, fino a +50 al giorno",
    "event.rules.fair":
        "Niente premi, niente costi, niente scommesse. I punti servono solo per confrontarti con il tuo gruppo di amici.",
    "event.boards":
        "Classifiche dei gruppi",
    "event.boards.signIn":
        "Accedi per vedere la classifica con i tuoi gruppi",
    "event.boards.empty":
        "Non sei ancora in un gruppo di amici. Creane uno e invita i tuoi amici.",
    "event.boards.create":
        "Crea un gruppo",
    "event.boards.paused":
        "Condivisione in pausa",
    "event.boards.you":
        "tu",
    "event.banner.upcoming":
        "Natale 2026 inizia tra {n} giorni: 14 giorni, 14 giochi invernali",
    "event.banner.live":
        "Natale 2026 in corso: giorno {day}/{total}",
    "event.banner.cta":
        "Vedi evento",
    "event.ended.note":
        "L'evento è terminato. Grazie per aver giocato su Game9K!",
    "event.error":
        "Impossibile caricare l'evento. Riprova tra qualche minuto.",
    "badge.christmas2026.name":
        "Natale 2026",
    "badge.christmas2026.desc":
        "Completa la sfida per {target} giorni durante Natale 2026",
    "adm.tabGrowth":
        "Crescita",
    "growth.weekly":
        "Fattore K settimanale",
    "growth.kTarget":
        "Obiettivo K fase 1: {low}–{high}",
    "growth.week":
        "Settimana",
    "growth.active":
        "Giocatori attivi",
    "growth.shareClicks":
        "Condivisioni",
    "growth.invitesPerActive":
        "Inviti per giocatore",
    "growth.firstPlays":
        "Nuovi giocatori da link",
    "growth.conversion":
        "Conversione",
    "growth.kStrict":
        "K rigoroso",
    "growth.channels":
        "Funnel di condivisione per canale (8 settimane)",
    "growth.channel":
        "Canale",
    "growth.links":
        "Link creati",
    "growth.opens":
        "Aperture",
    "growth.qualified":
        "Tornati un altro giorno",
    "growth.retention":
        "Retention D1 / D7 / D30",
    "growth.retentionNote":
        "Nuovi giocatori degli ultimi 90 giorni; tra parentesi quanti sono conteggiabili.",
    "growth.bySource":
        "Per fonte",
    "growth.byGame":
        "Per primo gioco",
    "growth.source.link":
        "Da link condiviso",
    "growth.source.direct":
        "Diretto",
    "growth.players":
        "Giocatori",
    "growth.empty":
        "Ancora nessun dato.",
    "growth.error":
        "Impossibile caricare i dati di crescita.",
    "reviewPrompt.text":
        "Hai giocato a {game} 3 volte. Quante stelle gli dai?",
    "reviewPrompt.guest":
        "Accedi per valutare questo gioco e aiutare gli altri a scegliere.",
    "reviewPrompt.write":
        "Scrivi una recensione",
    "nav.pcConsole":
        "Giochi PC/console",
    "pc.title":
        "Giochi PC e console",
    "pc.lead":
        "Tieni traccia dei giochi PC e console che giochi o vuoi giocare e confronta i prezzi prima di comprare.",
    "pc.searchPlaceholder":
        "Cerca giochi PC/console…",
    "pc.popular":
        "Popolari ora",
    "gamepage.foldInfo":
        "Dettagli",
    "gamepage.foldAbout":
        "Informazioni",
    "gamepage.foldRelated":
        "Giochi correlati",
    "roadmap.item.4.0.0.title":
        "Fase 1 · Gioca subito, migliora, invita gli amici",
    "roadmap.item.4.0.0.description":
        "Game9K per tutti: apri e gioca, vedi i tuoi progressi, invita gli amici con un link.",
    "roadmap.item.4.0.0.features.1":
        "Oltre 1.500 giochi istantanei, selezionati con il punteggio di qualità Q",
    "roadmap.item.4.0.0.features.2":
        "Schede risultato, record e sfide agli amici via link",
    "roadmap.item.4.0.0.features.3":
        "Sfida quotidiana e serie con giorni di riposo",
    "roadmap.item.4.0.0.features.4":
        "Livelli, XP, badge e profilo a sei abilità",
    "roadmap.item.4.0.0.features.5":
        "Gruppi di amici: serie e classifiche condivise",
    "roadmap.item.4.0.0.features.6":
        "Riepiloghi settimanali e annuali con scheda da condividere",
    "roadmap.item.4.0.0.features.7":
        "Accesso con Zalo; i progressi da ospite restano all'accesso",
    "roadmap.item.4.0.0.features.8":
        "Evento di Natale 2026",
    "roadmap.item.4.0.0.improvements.1":
        "Condivisione prima su Zalo; fattore K misurato ogni settimana",
    "roadmap.item.4.0.0.improvements.2":
        "Limiti di tempo di gioco per i minori di 18 anni su ogni dispositivo",
    "roadmap.item.4.0.0.improvements.3":
        "Più ordinato sul telefono: pannelli, fisarmoniche, caricamento progressivo",
    "roadmap.item.4.0.0.fixes.1":
        "Rimossi tutti i giochi di carte e d'azzardo",
    "roadmap.item.5.0.0.title":
        "Fase 2 · Aperto agli studi di giochi",
    "roadmap.item.5.0.0.description":
        "Gli studi vietnamiti inviano giochi, vedono i dati e guadagnano; piano Plus per chi vuole sostenere.",
    "roadmap.item.5.0.0.features.1":
        "Portale studi: invia giochi, allo studio il 65% dei ricavi dal traffico Game9K",
    "roadmap.item.5.0.0.features.2":
        "Dashboard per studi e test leggero prima dello scaffale",
    "roadmap.item.5.0.0.features.3":
        "Launchpad: finanziamento agli studi per traguardi",
    "roadmap.item.5.0.0.features.4":
        "Game9K Plus: senza pubblicità e cronologia completa",
    "roadmap.item.5.0.0.features.5":
        "Notifiche push per la sfida quotidiana (facoltative)",
    "roadmap.item.5.0.0.improvements.1":
        "Stanze per giocare insieme via link, dopo la verifica legale",
    "roadmap.item.6.0.0.title":
        "Fase 3 · Game9K per le aziende",
    "roadmap.item.6.0.0.description":
        "Portare il catalogo selezionato nelle app dei partner (wallet, banche, operatori).",
    "roadmap.item.6.0.0.features.1":
        "Versione white-label per i primi 1–2 partner pilota",
    "roadmap.item.6.0.0.features.2":
        "Pagina pubblica Game9K per le aziende",
    "about.reasonsTitle":
        "10 motivi per giocare su Game9K",
    "about.reason1Title":
        "Vietnamita alla base",
    "about.reason1Text":
        "Interfaccia, ricerca e guida in vietnamita, più altre 11 lingue.",
    "about.reason2Title":
        "Prima i giochi veloci",
    "about.reason2Text":
        "Il tempo di caricamento è misurato e conta nel punteggio di qualità; i giochi lenti scendono.",
    "about.reason3Title":
        "Pensato prima per il telefono",
    "about.reason3Text":
        "Niente da installare; caricamento progressivo, pulsanti grandi, moduli dal basso.",
    "about.reason4Title":
        "Scaffale selezionato con punteggi pubblici",
    "about.reason4Text":
        "Ogni gioco ha un punteggio Q; toccalo per vedere perché è in scaffale.",
    "about.reason5Title":
        "Guarda i tuoi progressi",
    "about.reason5Text":
        "Livelli, record, sei abilità, serie e riepilogo annuale da tutti i tuoi giochi.",
    "about.reason6Title":
        "Invita amici su Zalo",
    "about.reason6Text":
        "Invia una scheda risultato o un link sfida; i gruppi condividono serie e classifiche.",
    "about.reason7Title":
        "Una sfida ogni giorno",
    "about.reason7Text":
        "Sfida quotidiana, serie con giorni di riposo ed eventi stagionali come il Natale.",
    "about.reason8Title":
        "Nel rispetto della legge vietnamita",
    "about.reason8Text":
        "Limiti di tempo per i minori di 18 anni; niente giochi di carte né d'azzardo.",
    "about.reason9Title":
        "Gioca ora, l'account dopo",
    "about.reason9Text":
        "I progressi restano sul dispositivo; accedi con Zalo quando li vuoi ovunque.",
    "about.reason10Title":
        "Trasparente, niente soldi per i clic",
    "about.reason10Text":
        "La formula di selezione è pubblica; niente premi in denaro per gli inviti, niente numeri gonfiati.",
    "adm.tabCuration":
        "Revisione giochi",
    "cur.shelf.FEATURED":
        "In evidenza",
    "cur.shelf.SHELF":
        "In scaffale",
    "cur.shelf.TRIAL":
        "In prova",
    "cur.shelf.HIDDEN":
        "Nascosto",
    "cur.shelf.REMOVED":
        "Rimosso",
    "cur.all":
        "Tutti",
    "cur.search":
        "Cerca per nome…",
    "cur.snapshot":
        "Q calcolato il {date}",
    "cur.loadError":
        "Impossibile caricare l'elenco.",
    "cur.empty":
        "Nessun gioco corrisponde.",
    "cur.page":
        "Pagina {page}/{pages}",
    "cur.prev":
        "Precedente",
    "cur.next":
        "Successivo",
    "cur.sessions":
        "{n} caricamenti / 28 giorni",
    "cur.colShelf":
        "Scaffale",
    "cur.colAge":
        "Età",
    "cur.ageAll":
        "Tutte le età",
    "cur.colSkill1":
        "Abilità principale",
    "cur.colSkill2":
        "Abilità secondaria",
    "cur.noSkill":
        "Nessuna",
    "cur.colPanel":
        "Punteggio giuria P (0–100)",
    "cur.reason":
        "Motivo (per il team di amministrazione)",
    "cur.save":
        "Salva",
    "cur.saved":
        "Salvato",
    "cur.error":
        "Salvataggio non riuscito",
    "cur.reasonRequired":
        "Serve un motivo per nascondere o rimuovere un gioco",
};

export const translations: Record<LocaleCode, Catalogue> = {
    vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it,
};

export { vi as baseCatalogue };

/**
 * Whether a locale actually defines a key.
 *
 * Added for the PlayCombo arcade: some of its strings are optional in a locale
 * (a category name nobody has translated yet) and the UI needs to fall back to a
 * readable English label instead of printing the raw key on screen.
 */
export function translationExists(locale: LocaleCode, key: string): boolean {
    return Object.prototype.hasOwnProperty.call(translations[locale], key);
}
