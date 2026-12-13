import type { LocaleCode } from './locales';

/**
 * UI string catalogue for the 12 supported locales.
 *
 * Scope: the interface itself - navigation, search and filters, game detail
 * pages, reviews and review moderation dialogs, the profile and
 * profile-settings screens, roadmap, about, the legal navigation, error/404
 * screens, the sign-in screen, the landing hero with its feature grid and
 * statistics, the homepage section headings, and the catalog-unavailable banner.
 *
 * Game data (titles, genres, prices, publisher names) comes from IGDB/CheapShark
 * and is intentionally not translated here.
 *
 * The binding legal documents themselves (terms of service, privacy policy
 * bodies) are also left in their original language on purpose - machine
 * translating a contract is a liability, not a feature.
 *
 * Strings may carry `{placeholder}` tokens; `t(key, params)` in
 * languageContext replaces them at render time.
 *
 * Keys are typed from the Vietnamese entry so every locale is forced to define
 * the full set - a missing key becomes a compile error, not a silent fallback.
 */
const vi = {
    "nav.home":
        "Trang chủ",
    "nav.search":
        "Tìm kiếm",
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
    "footer.aboutGameHub":
        "Về GameHub",
    "footer.roadmap":
        "Lộ trình",
    "footer.rights":
        "Bảo lưu mọi quyền.",
    "footer.poweredBy":
        "Dữ liệu game được cung cấp bởi",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Bạn đồng hành quản lý thư viện game của bạn.",
    "home.trending":
        "🔥 Xu hướng hiện nay",
    "home.bestOf2024":
        "🏆 Hay nhất 2024",
    "home.recentlyReleased":
        "🆕 Mới phát hành",
    "home.comingSoon":
        "🚀 Sắp ra mắt",
    "home.unavailableTitle":
        "Danh mục game tạm thời không khả dụng",
    "home.unavailableText":
        "Không thể kết nối tới nhà cung cấp dữ liệu game. Phần còn lại của trang vẫn hoạt động bình thường — vui lòng thử lại sau vài phút.",
    "games.none":
        "Không tìm thấy game nào",
    "intro.subtitle":
        "Bạn đồng hành hoàn hảo để quản lý thư viện game. Sắp xếp, theo dõi và khám phá — tất cả trong một nơi!",
    "intro.joinGamers":
        "Tham gia cùng hàng nghìn game thủ",
    "intro.f1Title":
        "Quản lý backlog của bạn",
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
        "So sánh giá",
    "intro.f4Text":
        "Nhận ưu đãi tốt nhất và theo dõi lịch sử giá",
    "intro.f5Title":
        "Kết nối với người chơi",
    "intro.f5Text":
        "Chia sẻ trải nghiệm chơi game của bạn với cộng đồng",
    "intro.f6Title":
        "Đánh giá game",
    "intro.f6Text":
        "Đọc và viết đánh giá để giúp người chơi khác quyết định",
    "intro.gamesInDatabase":
        "Game trong cơ sở dữ liệu",
    "intro.priceMonitoring":
        "Theo dõi giá",
    "intro.free":
        "Miễn phí",
    "intro.forever":
        "Mãi mãi",
    "signIn.title":
        "Chào mừng đến GameHub",
    "signIn.join":
        "Tham gia cộng đồng game thủ của chúng tôi",
    "signIn.google":
        "Đăng nhập bằng Google",
    "signIn.discord":
        "Đăng nhập bằng Discord",
    "signIn.backHome":
        "Về trang chủ",
    "signIn.moreSoon":
        "Các phương thức đăng nhập khác sẽ sớm ra mắt!",
    "signIn.featureProgress":
        "Theo dõi tiến độ chơi game",
    "signIn.featureDiscover":
        "Khám phá game mới",
    "signIn.featureShare":
        "Chia sẻ hành trình chơi game",
    "status.played":
        "Đã chơi",
    "status.playing":
        "Đang chơi",
    "status.dropped":
        "Đã bỏ",
    "status.planToPlay":
        "Dự định chơi",
    "status.set":
        "Đặt thành",
    "status.remove":
        "Nhấn để bỏ trạng thái",
    "search.title":
        "🔍 Tìm kiếm game",
    "search.placeholder":
        "Tìm game, thể loại hoặc chủ đề...",
    "search.button":
        "Tìm",
    "search.resultsFor":
        "{count} kết quả cho “{term}”",
    "search.noResultsFor":
        "Không có kết quả cho “{term}”",
    "search.filtersActive":
        "{count} bộ lọc đang bật",
    "search.filters":
        "Bộ lọc",
    "search.openFilters":
        "Mở bộ lọc",
    "search.applyFilters":
        "Áp dụng bộ lọc",
    "search.noGamesTitle":
        "Không tìm thấy game",
    "search.noGamesText":
        "Không tìm thấy game nào cho “{term}”. Hãy thử điều chỉnh bộ lọc hoặc từ khoá tìm kiếm.",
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
        "Lộ trình GameHub",
    "roadmap.subtitle":
        "Theo dõi quá trình phát triển của GameHub Backlog qua từng bản cập nhật theo thời gian. Từ phiên bản đầu tiên đến những tính năng sắp ra mắt.",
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
        "Muốn đóng góp cho GameHub?",
    "roadmap.visitGithub":
        "Ghé kho GitHub của chúng tôi",
    "about.title":
        "Về GameHub",
    "about.subtitle":
        "Người bạn đồng hành hoàn hảo để sắp xếp, khám phá và chia sẻ hành trình chơi game của bạn",
    "about.missionTitle":
        "🎯 Sứ mệnh của chúng tôi",
    "about.missionP1":
        "Chào mừng đến với GameHub Backlog! Chúng tôi rất vui khi có bạn ở đây. Về bản chất, GameHub Backlog là một công cụ theo dõi backlog game, giúp bạn quản lý thư viện game ngày càng lớn của mình.",
    "about.missionP2":
        "Chúng tôi hiểu rằng việc gom một danh sách game “để dành chơi sau” rất dễ, rồi đến lúc nhìn lại thì thấy quá tải. GameHub đơn giản hoá quá trình đó, để bạn sắp xếp, ưu tiên và quản lý game ở một nơi duy nhất.",
    "about.communityTitle":
        "🤝 Do cộng đồng xây dựng",
    "about.communityP1":
        "Nhưng GameHub Backlog không chỉ là công cụ cá nhân; đây là nền tảng do người chơi xây dựng, vì người chơi.",
    "about.communityP2":
        "Dù bạn muốn khám phá tựa game mới, phân loại bộ sưu tập hiện có hay chia sẻ danh sách game với bạn bè, GameHub đều đáp ứng được. Mục tiêu của chúng tôi là gắn kết game thủ, tạo nên không gian để bạn chia sẻ trải nghiệm và tìm ra trải nghiệm mới.",
    "about.offerTitle":
        "✨ Chúng tôi mang lại gì",
    "about.offer1Title":
        "📚 Quản lý game",
    "about.offer1Text":
        "Sắp xếp bộ sưu tập game với trạng thái tuỳ chỉnh, theo dõi tiến độ và phân loại cá nhân hoá.",
    "about.offer2Title":
        "🔍 Khám phá",
    "about.offer2Text":
        "Khám phá hàng nghìn game với bộ lọc tìm kiếm nâng cao, tựa game xu hướng và gợi ý cá nhân hoá.",
    "about.offer3Title":
        "👥 Cộng đồng",
    "about.offer3Text":
        "Kết nối với game thủ khác, chia sẻ hành trình chơi game và khám phá tựa game mới qua các tính năng cộng đồng.",
    "about.offer4Title":
        "📱 Đa nền tảng",
    "about.offer4Text":
        "Truy cập thư viện game từ bất cứ đâu nhờ thiết kế responsive hoạt động trên mọi thiết bị.",
    "about.futureTitle":
        "🚀 Hướng tới tương lai",
    "about.futureP1":
        "Hãy đồng hành cùng chúng tôi khi GameHub Backlog tiếp tục được nâng cấp, bổ sung tính năng mới và cải thiện dựa trên phản hồi của bạn.",
    "about.futureP2":
        "Cùng nhau, hãy làm cho thế giới game ngăn nắp và thú vị hơn. Chúc bạn chơi game vui vẻ!",
    "about.contactTitle":
        "💬 Liên hệ",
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
        "Xem {title} trên GameHub!",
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
    "banned.reason":
        "Lý do:",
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
};

const en: Catalogue = {
    "nav.home":
        "Home",
    "nav.search":
        "Search",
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
    "footer.aboutGameHub":
        "About GameHub",
    "footer.roadmap":
        "Roadmap",
    "footer.rights":
        "All rights reserved.",
    "footer.poweredBy":
        "Games data is powered by",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Your ultimate companion for managing your gaming library.",
    "home.trending":
        "🔥 Trending Now",
    "home.bestOf2024":
        "🏆 Best of 2024",
    "home.recentlyReleased":
        "🆕 Recently Released",
    "home.comingSoon":
        "🚀 Coming Soon",
    "home.unavailableTitle":
        "Game catalog is temporarily unavailable",
    "home.unavailableText":
        "We couldn't reach the game data provider. The rest of the site works normally — please try again in a few minutes.",
    "games.none":
        "No games found",
    "intro.subtitle":
        "Your ultimate companion for managing your gaming library. Organize, track, and discover - all in one place!",
    "intro.joinGamers":
        "Join thousands of gamers",
    "intro.f1Title":
        "Manage Your Backlog",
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
        "Compare Prices",
    "intro.f4Text":
        "Get the best deals and track price history",
    "intro.f5Title":
        "Connect with Players",
    "intro.f5Text":
        "Share your gaming experiences with the community",
    "intro.f6Title":
        "Game Reviews",
    "intro.f6Text":
        "Read and write reviews to help other gamers decide",
    "intro.gamesInDatabase":
        "Games in Database",
    "intro.priceMonitoring":
        "Price Monitoring",
    "intro.free":
        "Free",
    "intro.forever":
        "Forever",
    "signIn.title":
        "Welcome to GameHub",
    "signIn.join":
        "Join our gaming community",
    "signIn.google":
        "Sign in with Google",
    "signIn.discord":
        "Sign in with Discord",
    "signIn.backHome":
        "Back to home",
    "signIn.moreSoon":
        "More sign-in methods coming soon!",
    "signIn.featureProgress":
        "Track your gaming progress",
    "signIn.featureDiscover":
        "Discover new games",
    "signIn.featureShare":
        "Share your gaming journey",
    "status.played":
        "Played",
    "status.playing":
        "Playing",
    "status.dropped":
        "Dropped",
    "status.planToPlay":
        "Plan to play",
    "status.set":
        "Set as",
    "status.remove":
        "Click to remove status",
    "search.title":
        "🔍 Search Games",
    "search.placeholder":
        "Search for games, genres, or themes...",
    "search.button":
        "Search",
    "search.resultsFor":
        "{count} results for “{term}”",
    "search.noResultsFor":
        "No results for “{term}”",
    "search.filtersActive":
        "{count} filters active",
    "search.filters":
        "Filters",
    "search.openFilters":
        "Open Filters",
    "search.applyFilters":
        "Apply Filters",
    "search.noGamesTitle":
        "No Games Found",
    "search.noGamesText":
        "No games found for “{term}”. Try adjusting your filters or search terms.",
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
        "GameHub Roadmap",
    "roadmap.subtitle":
        "Track the evolution of GameHub Backlog through our chronological updates. From the initial release to upcoming planned features.",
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
        "Want to contribute to GameHub development?",
    "roadmap.visitGithub":
        "Visit our GitHub repository",
    "about.title":
        "About GameHub",
    "about.subtitle":
        "Your ultimate gaming companion for organizing, discovering, and sharing your gaming journey",
    "about.missionTitle":
        "🎯 Our Mission",
    "about.missionP1":
        "Welcome to GameHub Backlog! We're thrilled to have you here. At its core, GameHub Backlog is a game backlog tracker designed to help you keep track of your ever-growing library of video games.",
    "about.missionP2":
        "We understand how easy it is to accumulate a list of games you plan to “play someday,” only to find it becoming overwhelming. GameHub simplifies the process, allowing you to organize, prioritize, and manage your games in one convenient location.",
    "about.communityTitle":
        "🤝 Community-Driven",
    "about.communityP1":
        "But GameHub Backlog is more than just a personal tracker; it's a community-driven platform built by players, for players.",
    "about.communityP2":
        "Whether you're looking to discover new titles, categorize your existing collection, or share your game lists with friends, GameHub has you covered. Our goal is to bring gamers together, fostering a space where you can share your gaming experiences and discover new ones.",
    "about.offerTitle":
        "✨ What We Offer",
    "about.offer1Title":
        "📚 Game Management",
    "about.offer1Text":
        "Organize your game collection with custom status tracking, progress monitoring, and personalized categories.",
    "about.offer2Title":
        "🔍 Discovery",
    "about.offer2Text":
        "Explore thousands of games with advanced search filters, trending titles, and personalized recommendations.",
    "about.offer3Title":
        "👥 Community",
    "about.offer3Text":
        "Connect with fellow gamers, share your gaming journey, and discover new titles through community features.",
    "about.offer4Title":
        "📱 Cross-Platform",
    "about.offer4Text":
        "Access your gaming library from anywhere with our responsive design that works on all devices.",
    "about.futureTitle":
        "🚀 Looking Forward",
    "about.futureP1":
        "Join us on this journey as we continue to enhance GameHub Backlog, adding new features and improving the platform based on your feedback.",
    "about.futureP2":
        "Together, let's make the world of gaming more organized and enjoyable. Happy gaming!",
    "about.contactTitle":
        "💬 Get in Touch",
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
        "Check out {title} on GameHub!",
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
    "banned.reason":
        "Reason:",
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
};

const zh: Catalogue = {
    "nav.home":
        "首页",
    "nav.search":
        "搜索",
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
    "footer.aboutGameHub":
        "关于 GameHub",
    "footer.roadmap":
        "路线图",
    "footer.rights":
        "保留所有权利。",
    "footer.poweredBy":
        "游戏数据由以下提供",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "管理您游戏库的终极伙伴。",
    "home.trending":
        "🔥 当前热门",
    "home.bestOf2024":
        "🏆 2024 年度最佳",
    "home.recentlyReleased":
        "🆕 最新发布",
    "home.comingSoon":
        "🚀 即将推出",
    "home.unavailableTitle":
        "游戏目录暂时无法使用",
    "home.unavailableText":
        "无法连接到游戏数据提供商。网站其他部分运行正常 —— 请几分钟后重试。",
    "games.none":
        "未找到游戏",
    "intro.subtitle":
        "管理您游戏库的终极伙伴。整理、追踪与探索 —— 一站搞定！",
    "intro.joinGamers":
        "加入数千名玩家",
    "intro.f1Title":
        "管理您的待玩清单",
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
        "比较价格",
    "intro.f4Text":
        "获取最优惠的价格并追踪价格历史",
    "intro.f5Title":
        "与其他玩家交流",
    "intro.f5Text":
        "与社区分享您的游戏体验",
    "intro.f6Title":
        "游戏评测",
    "intro.f6Text":
        "阅读和撰写评测，帮助其他玩家做决定",
    "intro.gamesInDatabase":
        "数据库中的游戏",
    "intro.priceMonitoring":
        "价格监控",
    "intro.free":
        "免费",
    "intro.forever":
        "永久免费",
    "signIn.title":
        "欢迎来到 GameHub",
    "signIn.join":
        "加入我们的游戏社区",
    "signIn.google":
        "使用 Google 登录",
    "signIn.discord":
        "使用 Discord 登录",
    "signIn.backHome":
        "返回首页",
    "signIn.moreSoon":
        "更多登录方式即将推出！",
    "signIn.featureProgress":
        "追踪您的游戏进度",
    "signIn.featureDiscover":
        "发现新游戏",
    "signIn.featureShare":
        "分享您的游戏历程",
    "status.played":
        "已玩",
    "status.playing":
        "正在玩",
    "status.dropped":
        "已放弃",
    "status.planToPlay":
        "计划玩",
    "status.set":
        "设为",
    "status.remove":
        "点击取消状态",
    "search.title":
        "🔍 搜索游戏",
    "search.placeholder":
        "搜索游戏、类型或主题...",
    "search.button":
        "搜索",
    "search.resultsFor":
        "“{term}”共有 {count} 个结果",
    "search.noResultsFor":
        "“{term}”没有结果",
    "search.filtersActive":
        "已启用 {count} 个筛选条件",
    "search.filters":
        "筛选",
    "search.openFilters":
        "打开筛选",
    "search.applyFilters":
        "应用筛选",
    "search.noGamesTitle":
        "未找到游戏",
    "search.noGamesText":
        "未找到“{term}”相关的游戏。请尝试调整筛选条件或搜索关键词。",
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
        "GameHub 路线图",
    "roadmap.subtitle":
        "通过按时间排列的更新记录，追踪 GameHub Backlog 的发展。从最初发布到即将推出的功能。",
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
        "想为 GameHub 的开发做出贡献？",
    "roadmap.visitGithub":
        "访问我们的 GitHub 仓库",
    "about.title":
        "关于 GameHub",
    "about.subtitle":
        "整理、发现并分享你的游戏旅程的终极伙伴",
    "about.missionTitle":
        "🎯 我们的使命",
    "about.missionP1":
        "欢迎来到 GameHub Backlog！我们很高兴你的到来。GameHub Backlog 本质上是一个游戏待玩清单工具，帮助你管理不断增长的游戏库。",
    "about.missionP2":
        "我们明白，列出一堆“以后要玩”的游戏是多么容易，然后发现它变得让人不堪重负。GameHub 简化了这个过程，让你能在一个地方整理、排序和管理你的游戏。",
    "about.communityTitle":
        "🤝 由社区驱动",
    "about.communityP1":
        "但 GameHub Backlog 不只是一个个人工具；它是一个由玩家打造、为玩家服务的社区平台。",
    "about.communityP2":
        "无论你想发现新游戏、整理已有收藏，还是与朋友分享游戏清单，GameHub 都能满足你。我们的目标是把玩家聚在一起，打造一个分享游戏体验、发现新体验的空间。",
    "about.offerTitle":
        "✨ 我们提供什么",
    "about.offer1Title":
        "📚 游戏管理",
    "about.offer1Text":
        "通过自定义状态跟踪、进度监控和个性化分类来整理你的游戏收藏。",
    "about.offer2Title":
        "🔍 发现",
    "about.offer2Text":
        "通过高级搜索筛选、热门游戏和个性化推荐探索数千款游戏。",
    "about.offer3Title":
        "👥 社区",
    "about.offer3Text":
        "与其他玩家交流，分享你的游戏旅程，并通过社区功能发现新游戏。",
    "about.offer4Title":
        "📱 跨平台",
    "about.offer4Text":
        "我们的响应式设计适用于所有设备，随时随地访问你的游戏库。",
    "about.futureTitle":
        "🚀 展望未来",
    "about.futureP1":
        "加入我们的旅程，我们会持续改进 GameHub Backlog，根据你的反馈添加新功能并优化平台。",
    "about.futureP2":
        "让我们一起让游戏世界更有条理、更有乐趣。祝你游戏愉快！",
    "about.contactTitle":
        "💬 联系我们",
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
        "在 GameHub 上看看 {title}！",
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
    "banned.reason":
        "原因：",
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
};

const es: Catalogue = {
    "nav.home":
        "Inicio",
    "nav.search":
        "Buscar",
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
    "footer.aboutGameHub":
        "Acerca de GameHub",
    "footer.roadmap":
        "Hoja de ruta",
    "footer.rights":
        "Todos los derechos reservados.",
    "footer.poweredBy":
        "Los datos de juegos son proporcionados por",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Tu compañero definitivo para gestionar tu biblioteca de juegos.",
    "home.trending":
        "🔥 Tendencias ahora",
    "home.bestOf2024":
        "🏆 Lo mejor de 2024",
    "home.recentlyReleased":
        "🆕 Recién lanzados",
    "home.comingSoon":
        "🚀 Próximamente",
    "home.unavailableTitle":
        "El catálogo de juegos no está disponible temporalmente",
    "home.unavailableText":
        "No pudimos conectar con el proveedor de datos de juegos. El resto del sitio funciona con normalidad — inténtalo de nuevo en unos minutos.",
    "games.none":
        "No se encontraron juegos",
    "intro.subtitle":
        "Tu compañero definitivo para gestionar tu biblioteca de juegos. ¡Organiza, sigue y descubre, todo en un solo lugar!",
    "intro.joinGamers":
        "Únete a miles de jugadores",
    "intro.f1Title":
        "Gestiona tu backlog",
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
        "Compara precios",
    "intro.f4Text":
        "Consigue las mejores ofertas y sigue el historial de precios",
    "intro.f5Title":
        "Conecta con jugadores",
    "intro.f5Text":
        "Comparte tus experiencias de juego con la comunidad",
    "intro.f6Title":
        "Reseñas de juegos",
    "intro.f6Text":
        "Lee y escribe reseñas para ayudar a otros jugadores a decidir",
    "intro.gamesInDatabase":
        "Juegos en la base de datos",
    "intro.priceMonitoring":
        "Seguimiento de precios",
    "intro.free":
        "Gratis",
    "intro.forever":
        "Para siempre",
    "signIn.title":
        "Bienvenido a GameHub",
    "signIn.join":
        "Únete a nuestra comunidad gamer",
    "signIn.google":
        "Iniciar sesión con Google",
    "signIn.discord":
        "Iniciar sesión con Discord",
    "signIn.backHome":
        "Volver al inicio",
    "signIn.moreSoon":
        "¡Más métodos de inicio de sesión próximamente!",
    "signIn.featureProgress":
        "Sigue tu progreso de juego",
    "signIn.featureDiscover":
        "Descubre nuevos juegos",
    "signIn.featureShare":
        "Comparte tu trayectoria de juego",
    "status.played":
        "Jugado",
    "status.playing":
        "Jugando",
    "status.dropped":
        "Abandonado",
    "status.planToPlay":
        "Por jugar",
    "status.set":
        "Marcar como",
    "status.remove":
        "Haz clic para quitar el estado",
    "search.title":
        "🔍 Buscar juegos",
    "search.placeholder":
        "Busca juegos, géneros o temas...",
    "search.button":
        "Buscar",
    "search.resultsFor":
        "{count} resultados para “{term}”",
    "search.noResultsFor":
        "Sin resultados para “{term}”",
    "search.filtersActive":
        "{count} filtros activos",
    "search.filters":
        "Filtros",
    "search.openFilters":
        "Abrir filtros",
    "search.applyFilters":
        "Aplicar filtros",
    "search.noGamesTitle":
        "No se encontraron juegos",
    "search.noGamesText":
        "No se encontraron juegos para “{term}”. Prueba a ajustar los filtros o los términos de búsqueda.",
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
        "Hoja de ruta de GameHub",
    "roadmap.subtitle":
        "Sigue la evolución de GameHub Backlog a través de nuestras actualizaciones cronológicas. Desde el lanzamiento inicial hasta las próximas funciones.",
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
        "¿Quieres contribuir al desarrollo de GameHub?",
    "roadmap.visitGithub":
        "Visita nuestro repositorio de GitHub",
    "about.title":
        "Sobre GameHub",
    "about.subtitle":
        "Tu compañero definitivo para organizar, descubrir y compartir tu trayectoria como jugador",
    "about.missionTitle":
        "🎯 Nuestra misión",
    "about.missionP1":
        "¡Bienvenido a GameHub Backlog! Nos alegra tenerte aquí. En esencia, GameHub Backlog es un gestor de juegos pendientes diseñado para ayudarte a controlar tu biblioteca de videojuegos, que no deja de crecer.",
    "about.missionP2":
        "Sabemos lo fácil que es acumular una lista de juegos que planeas “jugar algún día” y acabar sintiéndote desbordado. GameHub simplifica el proceso y te permite organizar, priorizar y gestionar tus juegos en un solo lugar.",
    "about.communityTitle":
        "🤝 Impulsado por la comunidad",
    "about.communityP1":
        "Pero GameHub Backlog es más que un gestor personal; es una plataforma impulsada por la comunidad, creada por jugadores para jugadores.",
    "about.communityP2":
        "Tanto si buscas descubrir nuevos títulos, clasificar tu colección actual o compartir tus listas con amigos, GameHub lo tiene cubierto. Nuestro objetivo es unir a los jugadores y crear un espacio donde compartir experiencias y descubrir otras nuevas.",
    "about.offerTitle":
        "✨ Qué ofrecemos",
    "about.offer1Title":
        "📚 Gestión de juegos",
    "about.offer1Text":
        "Organiza tu colección con estados personalizados, seguimiento del progreso y categorías propias.",
    "about.offer2Title":
        "🔍 Descubrimiento",
    "about.offer2Text":
        "Explora miles de juegos con filtros de búsqueda avanzados, títulos en tendencia y recomendaciones personalizadas.",
    "about.offer3Title":
        "👥 Comunidad",
    "about.offer3Text":
        "Conecta con otros jugadores, comparte tu trayectoria y descubre nuevos títulos gracias a las funciones de la comunidad.",
    "about.offer4Title":
        "📱 Multiplataforma",
    "about.offer4Text":
        "Accede a tu biblioteca desde cualquier lugar con nuestro diseño adaptable que funciona en todos los dispositivos.",
    "about.futureTitle":
        "🚀 Mirando al futuro",
    "about.futureP1":
        "Acompáñanos en este camino mientras seguimos mejorando GameHub Backlog, añadiendo funciones y perfeccionando la plataforma con tus comentarios.",
    "about.futureP2":
        "Juntos haremos que el mundo de los videojuegos sea más ordenado y divertido. ¡Feliz partida!",
    "about.contactTitle":
        "💬 Contacta con nosotros",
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
        "¡Echa un vistazo a {title} en GameHub!",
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
    "banned.reason":
        "Motivo:",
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
};

const hi: Catalogue = {
    "nav.home":
        "होम",
    "nav.search":
        "खोजें",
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
    "footer.aboutGameHub":
        "GameHub के बारे में",
    "footer.roadmap":
        "रोडमैप",
    "footer.rights":
        "सर्वाधिकार सुरक्षित।",
    "footer.poweredBy":
        "गेम डेटा यहाँ से प्राप्त",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "अपनी गेम लाइब्रेरी प्रबंधित करने का सर्वोत्तम साथी।",
    "home.trending":
        "🔥 अभी ट्रेंडिंग",
    "home.bestOf2024":
        "🏆 2024 के सर्वश्रेष्ठ",
    "home.recentlyReleased":
        "🆕 हाल ही में रिलीज़",
    "home.comingSoon":
        "🚀 जल्द आ रहा है",
    "home.unavailableTitle":
        "गेम कैटलॉग अस्थायी रूप से अनुपलब्ध है",
    "home.unavailableText":
        "हम गेम डेटा प्रदाता से संपर्क नहीं कर सके। साइट का बाकी हिस्सा सामान्य रूप से काम कर रहा है — कृपया कुछ मिनट बाद पुनः प्रयास करें।",
    "games.none":
        "कोई गेम नहीं मिला",
    "intro.subtitle":
        "अपनी गेम लाइब्रेरी प्रबंधित करने का सर्वोत्तम साथी। व्यवस्थित करें, ट्रैक करें और खोजें — सब एक ही जगह!",
    "intro.joinGamers":
        "हज़ारों गेमर्स से जुड़ें",
    "intro.f1Title":
        "अपना बैकलॉग प्रबंधित करें",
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
        "कीमतों की तुलना करें",
    "intro.f4Text":
        "सर्वोत्तम डील्स पाएँ और कीमत इतिहास ट्रैक करें",
    "intro.f5Title":
        "खिलाड़ियों से जुड़ें",
    "intro.f5Text":
        "अपने गेमिंग अनुभव समुदाय के साथ साझा करें",
    "intro.f6Title":
        "गेम समीक्षाएँ",
    "intro.f6Text":
        "अन्य गेमर्स को निर्णय लेने में मदद करने के लिए समीक्षाएँ पढ़ें और लिखें",
    "intro.gamesInDatabase":
        "डेटाबेस में गेम",
    "intro.priceMonitoring":
        "कीमत निगरानी",
    "intro.free":
        "मुफ़्त",
    "intro.forever":
        "हमेशा के लिए",
    "signIn.title":
        "GameHub में आपका स्वागत है",
    "signIn.join":
        "हमारे गेमिंग समुदाय से जुड़ें",
    "signIn.google":
        "Google से साइन इन करें",
    "signIn.discord":
        "Discord से साइन इन करें",
    "signIn.backHome":
        "होम पर वापस जाएँ",
    "signIn.moreSoon":
        "और साइन-इन तरीके जल्द आ रहे हैं!",
    "signIn.featureProgress":
        "अपनी गेमिंग प्रगति ट्रैक करें",
    "signIn.featureDiscover":
        "नए गेम खोजें",
    "signIn.featureShare":
        "अपनी गेमिंग यात्रा साझा करें",
    "status.played":
        "खेला",
    "status.playing":
        "खेल रहे हैं",
    "status.dropped":
        "छोड़ दिया",
    "status.planToPlay":
        "खेलने की योजना",
    "status.set":
        "इस रूप में सेट करें",
    "status.remove":
        "स्थिति हटाने के लिए क्लिक करें",
    "search.title":
        "🔍 गेम खोजें",
    "search.placeholder":
        "गेम, शैली या थीम खोजें...",
    "search.button":
        "खोजें",
    "search.resultsFor":
        "“{term}” के लिए {count} परिणाम",
    "search.noResultsFor":
        "“{term}” के लिए कोई परिणाम नहीं",
    "search.filtersActive":
        "{count} फ़िल्टर सक्रिय",
    "search.filters":
        "फ़िल्टर",
    "search.openFilters":
        "फ़िल्टर खोलें",
    "search.applyFilters":
        "फ़िल्टर लागू करें",
    "search.noGamesTitle":
        "कोई गेम नहीं मिला",
    "search.noGamesText":
        "“{term}” के लिए कोई गेम नहीं मिला। फ़िल्टर या खोज शब्द बदलकर देखें।",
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
        "GameHub रोडमैप",
    "roadmap.subtitle":
        "कालक्रम के अनुसार अपडेट के ज़रिये GameHub Backlog के विकास को देखें। पहले रिलीज़ से लेकर आने वाली सुविधाओं तक।",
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
        "GameHub के विकास में योगदान देना चाहते हैं?",
    "roadmap.visitGithub":
        "हमारा GitHub रिपॉज़िटरी देखें",
    "about.title":
        "GameHub के बारे में",
    "about.subtitle":
        "आपकी गेमिंग यात्रा को व्यवस्थित करने, खोजने और साझा करने का बेहतरीन साथी",
    "about.missionTitle":
        "🎯 हमारा मिशन",
    "about.missionP1":
        "GameHub Backlog में आपका स्वागत है! हमें खुशी है कि आप यहाँ हैं। मूल रूप से GameHub Backlog एक गेम बैकलॉग ट्रैकर है, जो आपकी लगातार बढ़ती वीडियो गेम लाइब्रेरी को संभालने में मदद करता है।",
    "about.missionP2":
        "हम समझते हैं कि “कभी तो खेलेंगे” वाले गेम की सूची बनाना कितना आसान है, और फिर वह कितनी भारी लगने लगती है। GameHub इस प्रक्रिया को आसान बनाता है, ताकि आप अपने गेम एक ही जगह पर व्यवस्थित, प्राथमिकता-अनुसार और प्रबंधित कर सकें।",
    "about.communityTitle":
        "🤝 समुदाय-संचालित",
    "about.communityP1":
        "लेकिन GameHub Backlog सिर्फ़ निजी ट्रैकर नहीं है; यह खिलाड़ियों द्वारा खिलाड़ियों के लिए बनाया गया समुदाय-संचालित मंच है।",
    "about.communityP2":
        "चाहे आप नए गेम खोजना चाहें, अपना मौजूदा संग्रह वर्गीकृत करना चाहें, या दोस्तों के साथ अपनी गेम सूची साझा करना चाहें, GameHub आपके लिए है। हमारा लक्ष्य गेमर्स को जोड़ना है, ऐसी जगह बनाना जहाँ आप अपने अनुभव साझा करें और नए अनुभव खोजें।",
    "about.offerTitle":
        "✨ हम क्या देते हैं",
    "about.offer1Title":
        "📚 गेम प्रबंधन",
    "about.offer1Text":
        "कस्टम स्थिति ट्रैकिंग, प्रगति निगरानी और व्यक्तिगत श्रेणियों के साथ अपना गेम संग्रह व्यवस्थित करें।",
    "about.offer2Title":
        "🔍 खोज",
    "about.offer2Text":
        "उन्नत खोज फ़िल्टर, ट्रेंडिंग गेम और व्यक्तिगत सुझावों के साथ हज़ारों गेम खोजें।",
    "about.offer3Title":
        "👥 समुदाय",
    "about.offer3Text":
        "साथी गेमर्स से जुड़ें, अपनी गेमिंग यात्रा साझा करें और समुदाय सुविधाओं से नए गेम खोजें।",
    "about.offer4Title":
        "📱 क्रॉस-प्लेटफ़ॉर्म",
    "about.offer4Text":
        "हमारे रिस्पॉन्सिव डिज़ाइन के साथ कहीं से भी अपनी गेम लाइब्रेरी खोलें, जो हर डिवाइस पर काम करता है।",
    "about.futureTitle":
        "🚀 आगे की ओर",
    "about.futureP1":
        "इस सफ़र में हमारे साथ रहें, जब हम GameHub Backlog को बेहतर बनाते रहेंगे, आपकी प्रतिक्रिया के आधार पर नई सुविधाएँ जोड़ते और मंच सुधारते रहेंगे।",
    "about.futureP2":
        "मिलकर गेमिंग की दुनिया को और व्यवस्थित और मज़ेदार बनाएँ। खेलते रहें!",
    "about.contactTitle":
        "💬 संपर्क करें",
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
        "GameHub पर {title} देखें!",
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
    "banned.reason":
        "कारण:",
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
};

const ar: Catalogue = {
    "nav.home":
        "الرئيسية",
    "nav.search":
        "بحث",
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
    "footer.aboutGameHub":
        "حول GameHub",
    "footer.roadmap":
        "خارطة الطريق",
    "footer.rights":
        "جميع الحقوق محفوظة.",
    "footer.poweredBy":
        "بيانات الألعاب مقدمة من",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "رفيقك الأمثل لإدارة مكتبة ألعابك.",
    "home.trending":
        "🔥 الرائج الآن",
    "home.bestOf2024":
        "🏆 الأفضل في 2024",
    "home.recentlyReleased":
        "🆕 صدر حديثًا",
    "home.comingSoon":
        "🚀 قريبًا",
    "home.unavailableTitle":
        "كتالوج الألعاب غير متاح مؤقتًا",
    "home.unavailableText":
        "تعذّر الوصول إلى مزوّد بيانات الألعاب. بقية الموقع تعمل بشكل طبيعي — يُرجى المحاولة بعد بضع دقائق.",
    "games.none":
        "لم يتم العثور على ألعاب",
    "intro.subtitle":
        "رفيقك الأمثل لإدارة مكتبة ألعابك. نظّم وتابع واكتشف — كل ذلك في مكان واحد!",
    "intro.joinGamers":
        "انضم إلى آلاف اللاعبين",
    "intro.f1Title":
        "نظّم قائمة ألعابك",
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
        "قارن الأسعار",
    "intro.f4Text":
        "احصل على أفضل العروض وتابع تاريخ الأسعار",
    "intro.f5Title":
        "تواصل مع اللاعبين",
    "intro.f5Text":
        "شارك تجاربك في اللعب مع المجتمع",
    "intro.f6Title":
        "تقييمات الألعاب",
    "intro.f6Text":
        "اقرأ واكتب التقييمات لمساعدة اللاعبين الآخرين على القرار",
    "intro.gamesInDatabase":
        "لعبة في قاعدة البيانات",
    "intro.priceMonitoring":
        "مراقبة الأسعار",
    "intro.free":
        "مجانًا",
    "intro.forever":
        "إلى الأبد",
    "signIn.title":
        "مرحبًا بك في GameHub",
    "signIn.join":
        "انضم إلى مجتمع اللاعبين لدينا",
    "signIn.google":
        "تسجيل الدخول باستخدام Google",
    "signIn.discord":
        "تسجيل الدخول باستخدام Discord",
    "signIn.backHome":
        "العودة إلى الرئيسية",
    "signIn.moreSoon":
        "طرق تسجيل دخول أخرى قريبًا!",
    "signIn.featureProgress":
        "تابع تقدمك في اللعب",
    "signIn.featureDiscover":
        "اكتشف ألعابًا جديدة",
    "signIn.featureShare":
        "شارك رحلتك في اللعب",
    "status.played":
        "تم اللعب",
    "status.playing":
        "ألعبه الآن",
    "status.dropped":
        "متروك",
    "status.planToPlay":
        "أخطط للعب",
    "status.set":
        "تعيين كـ",
    "status.remove":
        "انقر لإزالة الحالة",
    "search.title":
        "🔍 البحث عن الألعاب",
    "search.placeholder":
        "ابحث عن ألعاب أو أنواع أو مواضيع...",
    "search.button":
        "بحث",
    "search.resultsFor":
        "{count} نتيجة عن ”{term}“",
    "search.noResultsFor":
        "لا نتائج عن ”{term}“",
    "search.filtersActive":
        "{count} عامل تصفية نشط",
    "search.filters":
        "عوامل التصفية",
    "search.openFilters":
        "فتح عوامل التصفية",
    "search.applyFilters":
        "تطبيق عوامل التصفية",
    "search.noGamesTitle":
        "لم يتم العثور على ألعاب",
    "search.noGamesText":
        "لم يتم العثور على ألعاب عن ”{term}“. جرّب تعديل عوامل التصفية أو كلمات البحث.",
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
        "خطة تطوير GameHub",
    "roadmap.subtitle":
        "تابع تطور GameHub Backlog عبر تحديثاتنا الزمنية. من الإصدار الأول إلى الميزات القادمة.",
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
        "تريد المساهمة في تطوير GameHub؟",
    "roadmap.visitGithub":
        "زر مستودعنا على GitHub",
    "about.title":
        "حول GameHub",
    "about.subtitle":
        "رفيقك المثالي لتنظيم رحلتك في الألعاب واكتشافها ومشاركتها",
    "about.missionTitle":
        "🎯 مهمتنا",
    "about.missionP1":
        "مرحبًا بك في GameHub Backlog! يسعدنا وجودك هنا. في جوهره، GameHub Backlog أداة لتتبّع قائمة الألعاب المؤجلة، صُممت لمساعدتك في إدارة مكتبتك المتنامية من ألعاب الفيديو.",
    "about.missionP2":
        "ندرك كم هو سهل أن تجمع قائمة ألعاب تنوي ”لعبها يومًا ما“ ثم تجدها مرهقة. يبسّط GameHub هذه العملية، ليتيح لك التنظيم والترتيب حسب الأولوية وإدارة ألعابك في مكان واحد.",
    "about.communityTitle":
        "🤝 بمحرّك المجتمع",
    "about.communityP1":
        "لكن GameHub Backlog أكثر من مجرد أداة شخصية؛ فهو منصة يقودها المجتمع، بناها لاعبون للاعبين.",
    "about.communityP2":
        "سواء كنت تبحث عن ألعاب جديدة، أو تصنيف مجموعتك الحالية، أو مشاركة قوائم ألعابك مع الأصدقاء، فإن GameHub يلبي حاجتك. هدفنا جمع اللاعبين معًا، وخلق مساحة تشارك فيها تجاربك وتكتشف تجارب جديدة.",
    "about.offerTitle":
        "✨ ما نقدمه",
    "about.offer1Title":
        "📚 إدارة الألعاب",
    "about.offer1Text":
        "نظّم مجموعتك مع تتبّع حالات مخصّص ومراقبة التقدم وتصنيفات شخصية.",
    "about.offer2Title":
        "🔍 الاكتشاف",
    "about.offer2Text":
        "استكشف آلاف الألعاب عبر عوامل تصفية بحث متقدمة وألعاب رائجة وتوصيات مخصّصة.",
    "about.offer3Title":
        "👥 المجتمع",
    "about.offer3Text":
        "تواصل مع زملاء اللاعبين، وشارك رحلتك، واكتشف ألعابًا جديدة عبر ميزات المجتمع.",
    "about.offer4Title":
        "📱 متعدد المنصات",
    "about.offer4Text":
        "افتح مكتبتك من أي مكان بتصميمنا المتجاوب الذي يعمل على جميع الأجهزة.",
    "about.futureTitle":
        "🚀 نظرة إلى المستقبل",
    "about.futureP1":
        "انضم إلينا في هذه الرحلة بينما نواصل تطوير GameHub Backlog، بإضافة ميزات وتحسين المنصة وفقًا لملاحظاتك.",
    "about.futureP2":
        "لنعمل معًا على جعل عالم الألعاب أكثر تنظيمًا ومتعة. لعبًا ممتعًا!",
    "about.contactTitle":
        "💬 تواصل معنا",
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
        "ألقِ نظرة على {title} على GameHub!",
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
    "banned.reason":
        "السبب:",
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
};

const fr: Catalogue = {
    "nav.home":
        "Accueil",
    "nav.search":
        "Rechercher",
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
    "footer.aboutGameHub":
        "À propos de GameHub",
    "footer.roadmap":
        "Feuille de route",
    "footer.rights":
        "Tous droits réservés.",
    "footer.poweredBy":
        "Les données de jeux sont fournies par",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Votre compagnon idéal pour gérer votre ludothèque.",
    "home.trending":
        "🔥 Tendances du moment",
    "home.bestOf2024":
        "🏆 Le meilleur de 2024",
    "home.recentlyReleased":
        "🆕 Sorties récentes",
    "home.comingSoon":
        "🚀 Bientôt disponible",
    "home.unavailableTitle":
        "Le catalogue de jeux est temporairement indisponible",
    "home.unavailableText":
        "Impossible de joindre le fournisseur de données de jeux. Le reste du site fonctionne normalement — réessayez dans quelques minutes.",
    "games.none":
        "Aucun jeu trouvé",
    "intro.subtitle":
        "Votre compagnon idéal pour gérer votre ludothèque. Organisez, suivez et découvrez — tout au même endroit !",
    "intro.joinGamers":
        "Rejoignez des milliers de joueurs",
    "intro.f1Title":
        "Gérez votre backlog",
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
        "Comparez les prix",
    "intro.f4Text":
        "Obtenez les meilleures offres et suivez l’historique des prix",
    "intro.f5Title":
        "Échangez avec les joueurs",
    "intro.f5Text":
        "Partagez vos expériences de jeu avec la communauté",
    "intro.f6Title":
        "Critiques de jeux",
    "intro.f6Text":
        "Lisez et rédigez des critiques pour aider les autres joueurs à choisir",
    "intro.gamesInDatabase":
        "Jeux dans la base",
    "intro.priceMonitoring":
        "Suivi des prix",
    "intro.free":
        "Gratuit",
    "intro.forever":
        "Pour toujours",
    "signIn.title":
        "Bienvenue sur GameHub",
    "signIn.join":
        "Rejoignez notre communauté de joueurs",
    "signIn.google":
        "Se connecter avec Google",
    "signIn.discord":
        "Se connecter avec Discord",
    "signIn.backHome":
        "Retour à l'accueil",
    "signIn.moreSoon":
        "D'autres méthodes de connexion arrivent bientôt !",
    "signIn.featureProgress":
        "Suivez votre progression de jeu",
    "signIn.featureDiscover":
        "Découvrez de nouveaux jeux",
    "signIn.featureShare":
        "Partagez votre parcours de jeu",
    "status.played":
        "Joué",
    "status.playing":
        "En cours",
    "status.dropped":
        "Abandonné",
    "status.planToPlay":
        "À jouer",
    "status.set":
        "Définir comme",
    "status.remove":
        "Cliquez pour retirer le statut",
    "search.title":
        "🔍 Rechercher des jeux",
    "search.placeholder":
        "Rechercher des jeux, genres ou thèmes...",
    "search.button":
        "Rechercher",
    "search.resultsFor":
        "{count} résultats pour « {term} »",
    "search.noResultsFor":
        "Aucun résultat pour « {term} »",
    "search.filtersActive":
        "{count} filtres actifs",
    "search.filters":
        "Filtres",
    "search.openFilters":
        "Ouvrir les filtres",
    "search.applyFilters":
        "Appliquer les filtres",
    "search.noGamesTitle":
        "Aucun jeu trouvé",
    "search.noGamesText":
        "Aucun jeu trouvé pour « {term} ». Essayez de modifier les filtres ou les termes de recherche.",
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
        "Feuille de route de GameHub",
    "roadmap.subtitle":
        "Suivez l'évolution de GameHub Backlog à travers nos mises à jour chronologiques. De la version initiale aux fonctionnalités à venir.",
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
        "Vous voulez contribuer au développement de GameHub ?",
    "roadmap.visitGithub":
        "Visitez notre dépôt GitHub",
    "about.title":
        "À propos de GameHub",
    "about.subtitle":
        "Votre compagnon idéal pour organiser, découvrir et partager votre parcours de joueur",
    "about.missionTitle":
        "🎯 Notre mission",
    "about.missionP1":
        "Bienvenue sur GameHub Backlog ! Nous sommes ravis de vous accueillir. Au fond, GameHub Backlog est un outil de suivi de backlog conçu pour vous aider à gérer votre bibliothèque de jeux vidéo qui ne cesse de grandir.",
    "about.missionP2":
        "Nous savons à quel point il est facile d'accumuler une liste de jeux que vous prévoyez de « jouer un jour », avant de la trouver écrasante. GameHub simplifie ce processus et vous permet d'organiser, de prioriser et de gérer vos jeux au même endroit.",
    "about.communityTitle":
        "🤝 Porté par la communauté",
    "about.communityP1":
        "Mais GameHub Backlog est plus qu'un simple outil personnel ; c'est une plateforme portée par la communauté, créée par des joueurs pour des joueurs.",
    "about.communityP2":
        "Que vous cherchiez à découvrir de nouveaux titres, à classer votre collection existante ou à partager vos listes avec vos amis, GameHub vous accompagne. Notre objectif est de rassembler les joueurs et de créer un espace où partager vos expériences et en découvrir de nouvelles.",
    "about.offerTitle":
        "✨ Ce que nous proposons",
    "about.offer1Title":
        "📚 Gestion des jeux",
    "about.offer1Text":
        "Organisez votre collection avec des statuts personnalisés, un suivi de progression et des catégories personnelles.",
    "about.offer2Title":
        "🔍 Découverte",
    "about.offer2Text":
        "Explorez des milliers de jeux grâce à des filtres avancés, des titres tendance et des recommandations personnalisées.",
    "about.offer3Title":
        "👥 Communauté",
    "about.offer3Text":
        "Échangez avec d'autres joueurs, partagez votre parcours et découvrez de nouveaux titres grâce aux fonctions communautaires.",
    "about.offer4Title":
        "📱 Multiplateforme",
    "about.offer4Text":
        "Accédez à votre bibliothèque depuis n'importe où grâce à notre design responsive qui fonctionne sur tous les appareils.",
    "about.futureTitle":
        "🚀 Vers l'avenir",
    "about.futureP1":
        "Rejoignez-nous dans cette aventure tandis que nous continuons d'améliorer GameHub Backlog, en ajoutant des fonctionnalités et en perfectionnant la plateforme selon vos retours.",
    "about.futureP2":
        "Ensemble, rendons le monde du jeu vidéo plus ordonné et plus agréable. Bon jeu !",
    "about.contactTitle":
        "💬 Nous contacter",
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
        "Découvrez {title} sur GameHub !",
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
    "banned.reason":
        "Motif :",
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
};

const pt: Catalogue = {
    "nav.home":
        "Início",
    "nav.search":
        "Pesquisar",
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
    "footer.aboutGameHub":
        "Sobre o GameHub",
    "footer.roadmap":
        "Roteiro",
    "footer.rights":
        "Todos os direitos reservados.",
    "footer.poweredBy":
        "Os dados dos jogos são fornecidos por",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Seu companheiro definitivo para gerenciar sua biblioteca de jogos.",
    "home.trending":
        "🔥 Em alta agora",
    "home.bestOf2024":
        "🏆 O melhor de 2024",
    "home.recentlyReleased":
        "🆕 Lançados recentemente",
    "home.comingSoon":
        "🚀 Em breve",
    "home.unavailableTitle":
        "O catálogo de jogos está temporariamente indisponível",
    "home.unavailableText":
        "Não foi possível contactar o fornecedor de dados de jogos. O resto do site funciona normalmente — tente novamente em alguns minutos.",
    "games.none":
        "Nenhum jogo encontrado",
    "intro.subtitle":
        "Seu companheiro definitivo para gerenciar sua biblioteca de jogos. Organize, acompanhe e descubra — tudo num só lugar!",
    "intro.joinGamers":
        "Junte-se a milhares de jogadores",
    "intro.f1Title":
        "Gerencie seu backlog",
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
        "Compare preços",
    "intro.f4Text":
        "Obtenha as melhores ofertas e acompanhe o histórico de preços",
    "intro.f5Title":
        "Conecte-se com jogadores",
    "intro.f5Text":
        "Compartilhe suas experiências de jogo com a comunidade",
    "intro.f6Title":
        "Análises de jogos",
    "intro.f6Text":
        "Leia e escreva análises para ajudar outros jogadores a decidir",
    "intro.gamesInDatabase":
        "Jogos na base de dados",
    "intro.priceMonitoring":
        "Monitorização de preços",
    "intro.free":
        "Grátis",
    "intro.forever":
        "Para sempre",
    "signIn.title":
        "Bem-vindo ao GameHub",
    "signIn.join":
        "Junte-se à nossa comunidade gamer",
    "signIn.google":
        "Entrar com Google",
    "signIn.discord":
        "Entrar com Discord",
    "signIn.backHome":
        "Voltar ao início",
    "signIn.moreSoon":
        "Mais métodos de login em breve!",
    "signIn.featureProgress":
        "Acompanhe seu progresso de jogo",
    "signIn.featureDiscover":
        "Descubra novos jogos",
    "signIn.featureShare":
        "Compartilhe sua jornada de jogo",
    "status.played":
        "Jogado",
    "status.playing":
        "Jogando",
    "status.dropped":
        "Abandonado",
    "status.planToPlay":
        "Planejo jogar",
    "status.set":
        "Definir como",
    "status.remove":
        "Clique para remover o estado",
    "search.title":
        "🔍 Pesquisar jogos",
    "search.placeholder":
        "Pesquise jogos, gêneros ou temas...",
    "search.button":
        "Pesquisar",
    "search.resultsFor":
        "{count} resultados para “{term}”",
    "search.noResultsFor":
        "Nenhum resultado para “{term}”",
    "search.filtersActive":
        "{count} filtros ativos",
    "search.filters":
        "Filtros",
    "search.openFilters":
        "Abrir filtros",
    "search.applyFilters":
        "Aplicar filtros",
    "search.noGamesTitle":
        "Nenhum jogo encontrado",
    "search.noGamesText":
        "Nenhum jogo encontrado para “{term}”. Tente ajustar os filtros ou os termos de pesquisa.",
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
        "Roteiro do GameHub",
    "roadmap.subtitle":
        "Acompanhe a evolução do GameHub Backlog pelas nossas atualizações cronológicas. Do lançamento inicial aos próximos recursos planejados.",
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
        "Quer contribuir com o desenvolvimento do GameHub?",
    "roadmap.visitGithub":
        "Visite nosso repositório no GitHub",
    "about.title":
        "Sobre o GameHub",
    "about.subtitle":
        "Seu companheiro definitivo para organizar, descobrir e compartilhar sua jornada nos games",
    "about.missionTitle":
        "🎯 Nossa missão",
    "about.missionP1":
        "Bem-vindo ao GameHub Backlog! Ficamos felizes com sua presença. No fundo, o GameHub Backlog é um rastreador de backlog criado para ajudar você a administrar sua biblioteca de jogos, que só cresce.",
    "about.missionP2":
        "Sabemos como é fácil acumular uma lista de jogos que você planeja “jogar algum dia” e depois sentir que é demais. O GameHub simplifica o processo, permitindo organizar, priorizar e gerenciar seus jogos em um só lugar.",
    "about.communityTitle":
        "🤝 Feito pela comunidade",
    "about.communityP1":
        "Mas o GameHub Backlog é mais do que um rastreador pessoal; é uma plataforma movida pela comunidade, feita por jogadores para jogadores.",
    "about.communityP2":
        "Se você quer descobrir novos títulos, organizar sua coleção atual ou compartilhar suas listas com amigos, o GameHub tem o que você precisa. Nosso objetivo é unir jogadores e criar um espaço para compartilhar experiências e descobrir novas.",
    "about.offerTitle":
        "✨ O que oferecemos",
    "about.offer1Title":
        "📚 Gestão de jogos",
    "about.offer1Text":
        "Organize sua coleção com estados personalizados, acompanhamento de progresso e categorias próprias.",
    "about.offer2Title":
        "🔍 Descoberta",
    "about.offer2Text":
        "Explore milhares de jogos com filtros de busca avançados, títulos em alta e recomendações personalizadas.",
    "about.offer3Title":
        "👥 Comunidade",
    "about.offer3Text":
        "Conecte-se com outros jogadores, compartilhe sua jornada e descubra novos títulos pelos recursos da comunidade.",
    "about.offer4Title":
        "📱 Multiplataforma",
    "about.offer4Text":
        "Acesse sua biblioteca de qualquer lugar com nosso design responsivo que funciona em todos os dispositivos.",
    "about.futureTitle":
        "🚀 Olhando adiante",
    "about.futureP1":
        "Junte-se a nós nesta jornada enquanto continuamos melhorando o GameHub Backlog, adicionando recursos e aprimorando a plataforma com base no seu feedback.",
    "about.futureP2":
        "Juntos, vamos tornar o mundo dos games mais organizado e divertido. Boa jogatina!",
    "about.contactTitle":
        "💬 Fale conosco",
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
        "Confira {title} no GameHub!",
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
    "banned.reason":
        "Motivo:",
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
};

const ru: Catalogue = {
    "nav.home":
        "Главная",
    "nav.search":
        "Поиск",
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
    "footer.aboutGameHub":
        "О GameHub",
    "footer.roadmap":
        "План развития",
    "footer.rights":
        "Все права защищены.",
    "footer.poweredBy":
        "Данные об играх предоставлены",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Ваш идеальный помощник для управления игровой библиотекой.",
    "home.trending":
        "🔥 В тренде сейчас",
    "home.bestOf2024":
        "🏆 Лучшее за 2024",
    "home.recentlyReleased":
        "🆕 Недавно вышли",
    "home.comingSoon":
        "🚀 Скоро",
    "home.unavailableTitle":
        "Каталог игр временно недоступен",
    "home.unavailableText":
        "Не удалось связаться с поставщиком данных об играх. Остальная часть сайта работает нормально — попробуйте через несколько минут.",
    "games.none":
        "Игры не найдены",
    "intro.subtitle":
        "Ваш идеальный помощник для управления игровой библиотекой. Организуйте, отслеживайте и открывайте новое — всё в одном месте!",
    "intro.joinGamers":
        "Присоединяйтесь к тысячам игроков",
    "intro.f1Title":
        "Управляйте своим списком",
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
        "Сравнивайте цены",
    "intro.f4Text":
        "Получайте лучшие предложения и следите за историей цен",
    "intro.f5Title":
        "Общайтесь с игроками",
    "intro.f5Text":
        "Делитесь игровым опытом с сообществом",
    "intro.f6Title":
        "Обзоры игр",
    "intro.f6Text":
        "Читайте и пишите обзоры, помогая другим игрокам с выбором",
    "intro.gamesInDatabase":
        "Игр в базе данных",
    "intro.priceMonitoring":
        "Отслеживание цен",
    "intro.free":
        "Бесплатно",
    "intro.forever":
        "Навсегда",
    "signIn.title":
        "Добро пожаловать в GameHub",
    "signIn.join":
        "Присоединяйтесь к нашему игровому сообществу",
    "signIn.google":
        "Войти через Google",
    "signIn.discord":
        "Войти через Discord",
    "signIn.backHome":
        "Вернуться на главную",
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
        "Брошено",
    "status.planToPlay":
        "Планирую пройти",
    "status.set":
        "Отметить как",
    "status.remove":
        "Нажмите, чтобы снять статус",
    "search.title":
        "🔍 Поиск игр",
    "search.placeholder":
        "Искать игры, жанры или темы...",
    "search.button":
        "Найти",
    "search.resultsFor":
        "{count} результатов по запросу «{term}»",
    "search.noResultsFor":
        "Ничего не найдено по запросу «{term}»",
    "search.filtersActive":
        "Активных фильтров: {count}",
    "search.filters":
        "Фильтры",
    "search.openFilters":
        "Открыть фильтры",
    "search.applyFilters":
        "Применить фильтры",
    "search.noGamesTitle":
        "Игры не найдены",
    "search.noGamesText":
        "Не найдено игр по запросу «{term}». Попробуйте изменить фильтры или условия поиска.",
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
        "План развития GameHub",
    "roadmap.subtitle":
        "Следите за развитием GameHub Backlog по нашим хронологическим обновлениям. От первого релиза до будущих функций.",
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
        "Хотите помочь в разработке GameHub?",
    "roadmap.visitGithub":
        "Зайдите в наш репозиторий на GitHub",
    "about.title":
        "О GameHub",
    "about.subtitle":
        "Ваш идеальный спутник для организации, поиска и обмена своим игровым опытом",
    "about.missionTitle":
        "🎯 Наша миссия",
    "about.missionP1":
        "Добро пожаловать в GameHub Backlog! Мы рады видеть вас здесь. По сути, GameHub Backlog — это трекер отложенных игр, созданный помочь вам управлять постоянно растущей библиотекой видеоигр.",
    "about.missionP2":
        "Мы понимаем, как легко накопить список игр, которые вы планируете «когда-нибудь пройти», а потом понять, что он подавляет. GameHub упрощает процесс: вы можете упорядочивать, расставлять приоритеты и управлять играми в одном месте.",
    "about.communityTitle":
        "🤝 Создано сообществом",
    "about.communityP1":
        "Но GameHub Backlog — это больше, чем личный трекер; это платформа, движимая сообществом, созданная игроками для игроков.",
    "about.communityP2":
        "Ищете ли вы новые игры, хотите упорядочить текущую коллекцию или поделиться списками с друзьями — GameHub вам поможет. Наша цель — объединять игроков и создавать пространство, где можно делиться опытом и находить новый.",
    "about.offerTitle":
        "✨ Что мы предлагаем",
    "about.offer1Title":
        "📚 Управление играми",
    "about.offer1Text":
        "Организуйте коллекцию с помощью настраиваемых статусов, отслеживания прогресса и собственных категорий.",
    "about.offer2Title":
        "🔍 Открытия",
    "about.offer2Text":
        "Исследуйте тысячи игр с расширенными фильтрами, популярными новинками и персональными рекомендациями.",
    "about.offer3Title":
        "👥 Сообщество",
    "about.offer3Text":
        "Общайтесь с другими игроками, делитесь своим путём и находите новые игры благодаря функциям сообщества.",
    "about.offer4Title":
        "📱 Кроссплатформенность",
    "about.offer4Text":
        "Открывайте свою библиотеку откуда угодно — наш адаптивный дизайн работает на всех устройствах.",
    "about.futureTitle":
        "🚀 Взгляд вперёд",
    "about.futureP1":
        "Присоединяйтесь к нам: мы продолжаем улучшать GameHub Backlog, добавляем функции и дорабатываем платформу с учётом ваших отзывов.",
    "about.futureP2":
        "Вместе сделаем мир игр более организованным и приятным. Удачной игры!",
    "about.contactTitle":
        "💬 Связаться с нами",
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
        "Посмотрите {title} на GameHub!",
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
    "banned.reason":
        "Причина:",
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
};

const ja: Catalogue = {
    "nav.home":
        "ホーム",
    "nav.search":
        "検索",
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
    "footer.aboutGameHub":
        "GameHub について",
    "footer.roadmap":
        "ロードマップ",
    "footer.rights":
        "All rights reserved.",
    "footer.poweredBy":
        "ゲームデータの提供元",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "ゲームライブラリ管理のための最高の相棒。",
    "home.trending":
        "🔥 いま人気",
    "home.bestOf2024":
        "🏆 2024年のベスト",
    "home.recentlyReleased":
        "🆕 新着リリース",
    "home.comingSoon":
        "🚀 近日発売",
    "home.unavailableTitle":
        "ゲームカタログは一時的に利用できません",
    "home.unavailableText":
        "ゲームデータ提供元に接続できませんでした。サイトの他の部分は通常どおり動作しています — 数分後に再試行してください。",
    "games.none":
        "ゲームが見つかりません",
    "intro.subtitle":
        "ゲームライブラリ管理のための最高の相棒。整理・追跡・発見をすべて一か所で！",
    "intro.joinGamers":
        "数千人のゲーマーに参加しましょう",
    "intro.f1Title":
        "バックログを管理",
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
        "価格を比較",
    "intro.f4Text":
        "最安値を手に入れ、価格履歴を追跡",
    "intro.f5Title":
        "プレイヤーとつながる",
    "intro.f5Text":
        "ゲーム体験をコミュニティと共有",
    "intro.f6Title":
        "ゲームレビュー",
    "intro.f6Text":
        "レビューを読んだり書いたりして、他のプレイヤーの判断を助けよう",
    "intro.gamesInDatabase":
        "データベース内のゲーム",
    "intro.priceMonitoring":
        "価格モニタリング",
    "intro.free":
        "無料",
    "intro.forever":
        "永久に",
    "signIn.title":
        "GameHub へようこそ",
    "signIn.join":
        "ゲーミングコミュニティに参加しましょう",
    "signIn.google":
        "Google でログイン",
    "signIn.discord":
        "Discord でログイン",
    "signIn.backHome":
        "ホームに戻る",
    "signIn.moreSoon":
        "その他のログイン方法も近日公開予定です！",
    "signIn.featureProgress":
        "ゲームの進捗を追跡",
    "signIn.featureDiscover":
        "新しいゲームを発見",
    "signIn.featureShare":
        "ゲームの歩みを共有",
    "status.played":
        "プレイ済み",
    "status.playing":
        "プレイ中",
    "status.dropped":
        "中断",
    "status.planToPlay":
        "プレイ予定",
    "status.set":
        "次に設定：",
    "status.remove":
        "クリックしてステータスを解除",
    "search.title":
        "🔍 ゲームを検索",
    "search.placeholder":
        "ゲーム、ジャンル、テーマを検索...",
    "search.button":
        "検索",
    "search.resultsFor":
        "「{term}」の検索結果：{count} 件",
    "search.noResultsFor":
        "「{term}」の結果はありません",
    "search.filtersActive":
        "{count} 件のフィルターが有効",
    "search.filters":
        "フィルター",
    "search.openFilters":
        "フィルターを開く",
    "search.applyFilters":
        "フィルターを適用",
    "search.noGamesTitle":
        "ゲームが見つかりません",
    "search.noGamesText":
        "「{term}」に一致するゲームは見つかりませんでした。フィルターや検索語を変更してみてください。",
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
        "GameHub ロードマップ",
    "roadmap.subtitle":
        "時系列のアップデートで GameHub Backlog の進化を追いかけましょう。最初のリリースから今後の機能まで。",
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
        "GameHub の開発に貢献しませんか？",
    "roadmap.visitGithub":
        "GitHub リポジトリを見る",
    "about.title":
        "GameHub について",
    "about.subtitle":
        "ゲームの歩みを整理し、発見し、共有するための最高の相棒",
    "about.missionTitle":
        "🎯 私たちの使命",
    "about.missionP1":
        "GameHub Backlog へようこそ！お越しいただき嬉しく思います。GameHub Backlog は本質的に、増え続けるビデオゲームのライブラリを管理するための積みゲートラッカーです。",
    "about.missionP2":
        "「いつかやろう」と思ってゲームを積んでいき、気づけば手に負えなくなる——その大変さはよく分かっています。GameHub はその流れをシンプルにし、一か所で整理・優先順位づけ・管理ができるようにします。",
    "about.communityTitle":
        "🤝 コミュニティ主導",
    "about.communityP1":
        "しかし GameHub Backlog は単なる個人用トラッカーではありません。プレイヤーがプレイヤーのために作った、コミュニティ主導のプラットフォームです。",
    "about.communityP2":
        "新しいタイトルを探すのも、今のコレクションを分類するのも、友達とゲームリストを共有するのも、GameHub にお任せください。私たちの目標はプレイヤーをつなぎ、体験を共有し新しい体験を見つけられる場をつくることです。",
    "about.offerTitle":
        "✨ 提供しているもの",
    "about.offer1Title":
        "📚 ゲーム管理",
    "about.offer1Text":
        "カスタムステータス、進捗の記録、自分だけのカテゴリでゲームコレクションを整理できます。",
    "about.offer2Title":
        "🔍 発見",
    "about.offer2Text":
        "高度な検索フィルター、話題のタイトル、パーソナライズされたおすすめで数千のゲームを探せます。",
    "about.offer3Title":
        "👥 コミュニティ",
    "about.offer3Text":
        "他のプレイヤーとつながり、ゲームの歩みを共有し、コミュニティ機能で新しいタイトルを見つけましょう。",
    "about.offer4Title":
        "📱 クロスプラットフォーム",
    "about.offer4Text":
        "あらゆるデバイスで動くレスポンシブデザインなので、どこからでもゲームライブラリにアクセスできます。",
    "about.futureTitle":
        "🚀 これから",
    "about.futureP1":
        "これからも GameHub Backlog を改善し、皆さんのフィードバックをもとに新機能の追加とプラットフォームの向上を続けます。ぜひ一緒に歩んでください。",
    "about.futureP2":
        "一緒にゲームの世界をもっと整理された楽しい場所にしましょう。よいゲームライフを！",
    "about.contactTitle":
        "💬 お問い合わせ",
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
        "GameHub で {title} をチェック！",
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
    "banned.reason":
        "理由：",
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
};

const ko: Catalogue = {
    "nav.home":
        "홈",
    "nav.search":
        "검색",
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
    "footer.aboutGameHub":
        "GameHub 소개",
    "footer.roadmap":
        "로드맵",
    "footer.rights":
        "모든 권리 보유.",
    "footer.poweredBy":
        "게임 데이터 제공",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "게임 라이브러리 관리를 위한 최고의 파트너.",
    "home.trending":
        "🔥 지금 인기",
    "home.bestOf2024":
        "🏆 2024 최고작",
    "home.recentlyReleased":
        "🆕 최근 출시",
    "home.comingSoon":
        "🚀 출시 예정",
    "home.unavailableTitle":
        "게임 카탈로그를 일시적으로 사용할 수 없습니다",
    "home.unavailableText":
        "게임 데이터 제공업체에 연결하지 못했습니다. 사이트의 나머지 부분은 정상적으로 작동합니다 — 몇 분 후 다시 시도해 주세요.",
    "games.none":
        "게임을 찾을 수 없습니다",
    "intro.subtitle":
        "게임 라이브러리 관리를 위한 최고의 파트너. 정리하고 추적하고 발견하세요 — 모두 한곳에서!",
    "intro.joinGamers":
        "수천 명의 게이머와 함께하세요",
    "intro.f1Title":
        "백로그 관리",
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
        "가격 비교",
    "intro.f4Text":
        "최고의 할인을 받고 가격 기록을 추적하세요",
    "intro.f5Title":
        "플레이어와 소통",
    "intro.f5Text":
        "게임 경험을 커뮤니티와 공유하세요",
    "intro.f6Title":
        "게임 리뷰",
    "intro.f6Text":
        "리뷰를 읽고 작성하여 다른 게이머의 선택을 도우세요",
    "intro.gamesInDatabase":
        "데이터베이스 내 게임",
    "intro.priceMonitoring":
        "가격 모니터링",
    "intro.free":
        "무료",
    "intro.forever":
        "영구 무료",
    "signIn.title":
        "GameHub에 오신 것을 환영합니다",
    "signIn.join":
        "게이밍 커뮤니티에 참여하세요",
    "signIn.google":
        "Google로 로그인",
    "signIn.discord":
        "Discord로 로그인",
    "signIn.backHome":
        "홈으로 돌아가기",
    "signIn.moreSoon":
        "더 많은 로그인 방법이 곧 제공됩니다!",
    "signIn.featureProgress":
        "게임 진행 상황 추적",
    "signIn.featureDiscover":
        "새로운 게임 발견",
    "signIn.featureShare":
        "게임 여정 공유",
    "status.played":
        "플레이함",
    "status.playing":
        "플레이 중",
    "status.dropped":
        "중단함",
    "status.planToPlay":
        "플레이 예정",
    "status.set":
        "다음으로 설정:",
    "status.remove":
        "클릭하여 상태 해제",
    "search.title":
        "🔍 게임 검색",
    "search.placeholder":
        "게임, 장르, 테마 검색...",
    "search.button":
        "검색",
    "search.resultsFor":
        "“{term}” 검색 결과 {count}개",
    "search.noResultsFor":
        "“{term}”에 대한 결과 없음",
    "search.filtersActive":
        "활성 필터 {count}개",
    "search.filters":
        "필터",
    "search.openFilters":
        "필터 열기",
    "search.applyFilters":
        "필터 적용",
    "search.noGamesTitle":
        "게임을 찾을 수 없습니다",
    "search.noGamesText":
        "“{term}”에 해당하는 게임이 없습니다. 필터나 검색어를 조정해 보세요.",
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
        "GameHub 로드맵",
    "roadmap.subtitle":
        "시간순 업데이트로 GameHub Backlog의 발전 과정을 확인하세요. 첫 출시부터 앞으로의 기능까지.",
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
        "GameHub 개발에 기여하고 싶으신가요?",
    "roadmap.visitGithub":
        "GitHub 저장소 방문하기",
    "about.title":
        "GameHub 소개",
    "about.subtitle":
        "게임 여정을 정리하고 발견하고 공유하는 최고의 동반자",
    "about.missionTitle":
        "🎯 우리의 사명",
    "about.missionP1":
        "GameHub Backlog에 오신 것을 환영합니다! 이 자리에 계셔서 기쁩니다. 본질적으로 GameHub Backlog는 계속 늘어나는 비디오 게임 라이브러리를 관리하도록 돕는 백로그 트래커입니다.",
    "about.missionP2":
        "“언젠가 하지” 하며 게임 목록을 쌓아두다가 어느새 벅차지는 경험, 잘 압니다. GameHub는 그 과정을 단순하게 만들어 한곳에서 정리하고 우선순위를 정하고 관리할 수 있게 합니다.",
    "about.communityTitle":
        "🤝 커뮤니티 중심",
    "about.communityP1":
        "하지만 GameHub Backlog는 개인용 트래커 그 이상입니다. 플레이어가 플레이어를 위해 만든 커뮤니티 중심 플랫폼입니다.",
    "about.communityP2":
        "새로운 작품을 찾든, 기존 컬렉션을 분류하든, 친구와 게임 목록을 공유하든 GameHub가 도와드립니다. 우리의 목표는 게이머를 하나로 모으고, 경험을 나누고 새로운 경험을 발견하는 공간을 만드는 것입니다.",
    "about.offerTitle":
        "✨ 제공하는 것",
    "about.offer1Title":
        "📚 게임 관리",
    "about.offer1Text":
        "사용자 지정 상태, 진행 상황 추적, 개인화된 분류로 게임 컬렉션을 정리하세요.",
    "about.offer2Title":
        "🔍 발견",
    "about.offer2Text":
        "고급 검색 필터, 인기 작품, 맞춤 추천으로 수천 개의 게임을 탐색하세요.",
    "about.offer3Title":
        "👥 커뮤니티",
    "about.offer3Text":
        "다른 게이머와 연결되고 게임 여정을 공유하며 커뮤니티 기능으로 새 작품을 발견하세요.",
    "about.offer4Title":
        "📱 크로스 플랫폼",
    "about.offer4Text":
        "모든 기기에서 작동하는 반응형 디자인으로 어디서나 게임 라이브러리에 접속하세요.",
    "about.futureTitle":
        "🚀 앞으로",
    "about.futureP1":
        "GameHub Backlog를 계속 개선하며 여러분의 피드백을 바탕으로 새 기능을 추가하고 플랫폼을 발전시켜 나가겠습니다. 함께해 주세요.",
    "about.futureP2":
        "함께 게임 세상을 더 정돈되고 즐거운 곳으로 만들어요. 즐거운 게임 되세요!",
    "about.contactTitle":
        "💬 문의하기",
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
        "GameHub에서 {title}을(를) 확인해 보세요!",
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
    "banned.reason":
        "사유:",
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
};

const it: Catalogue = {
    "nav.home":
        "Home",
    "nav.search":
        "Cerca",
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
    "footer.aboutGameHub":
        "Informazioni su GameHub",
    "footer.roadmap":
        "Roadmap",
    "footer.rights":
        "Tutti i diritti riservati.",
    "footer.poweredBy":
        "I dati sui giochi sono forniti da",
    "home.title":
        "GameHub Backlog",
    "home.subtitle":
        "Il tuo compagno ideale per gestire la tua libreria di giochi.",
    "home.trending":
        "🔥 Di tendenza ora",
    "home.bestOf2024":
        "🏆 Il meglio del 2024",
    "home.recentlyReleased":
        "🆕 Usciti di recente",
    "home.comingSoon":
        "🚀 In arrivo",
    "home.unavailableTitle":
        "Il catalogo giochi è temporaneamente non disponibile",
    "home.unavailableText":
        "Impossibile raggiungere il fornitore di dati sui giochi. Il resto del sito funziona normalmente — riprova tra qualche minuto.",
    "games.none":
        "Nessun gioco trovato",
    "intro.subtitle":
        "Il tuo compagno ideale per gestire la tua libreria di giochi. Organizza, monitora e scopri — tutto in un unico posto!",
    "intro.joinGamers":
        "Unisciti a migliaia di giocatori",
    "intro.f1Title":
        "Gestisci il tuo backlog",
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
        "Confronta i prezzi",
    "intro.f4Text":
        "Ottieni le migliori offerte e monitora lo storico dei prezzi",
    "intro.f5Title":
        "Connettiti con i giocatori",
    "intro.f5Text":
        "Condividi le tue esperienze di gioco con la community",
    "intro.f6Title":
        "Recensioni dei giochi",
    "intro.f6Text":
        "Leggi e scrivi recensioni per aiutare altri giocatori a scegliere",
    "intro.gamesInDatabase":
        "Giochi nel database",
    "intro.priceMonitoring":
        "Monitoraggio prezzi",
    "intro.free":
        "Gratis",
    "intro.forever":
        "Per sempre",
    "signIn.title":
        "Benvenuto su GameHub",
    "signIn.join":
        "Unisciti alla nostra community di giocatori",
    "signIn.google":
        "Accedi con Google",
    "signIn.discord":
        "Accedi con Discord",
    "signIn.backHome":
        "Torna alla home",
    "signIn.moreSoon":
        "Altri metodi di accesso in arrivo!",
    "signIn.featureProgress":
        "Monitora i tuoi progressi di gioco",
    "signIn.featureDiscover":
        "Scopri nuovi giochi",
    "signIn.featureShare":
        "Condividi il tuo percorso di gioco",
    "status.played":
        "Giocato",
    "status.playing":
        "In corso",
    "status.dropped":
        "Abbandonato",
    "status.planToPlay":
        "Da giocare",
    "status.set":
        "Imposta come",
    "status.remove":
        "Clicca per rimuovere lo stato",
    "search.title":
        "🔍 Cerca giochi",
    "search.placeholder":
        "Cerca giochi, generi o temi...",
    "search.button":
        "Cerca",
    "search.resultsFor":
        "{count} risultati per “{term}”",
    "search.noResultsFor":
        "Nessun risultato per “{term}”",
    "search.filtersActive":
        "{count} filtri attivi",
    "search.filters":
        "Filtri",
    "search.openFilters":
        "Apri filtri",
    "search.applyFilters":
        "Applica filtri",
    "search.noGamesTitle":
        "Nessun gioco trovato",
    "search.noGamesText":
        "Nessun gioco trovato per “{term}”. Prova a modificare i filtri o i termini di ricerca.",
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
        "Roadmap di GameHub",
    "roadmap.subtitle":
        "Segui l'evoluzione di GameHub Backlog attraverso i nostri aggiornamenti cronologici. Dal rilascio iniziale alle funzionalità in arrivo.",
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
        "Vuoi contribuire allo sviluppo di GameHub?",
    "roadmap.visitGithub":
        "Visita il nostro repository GitHub",
    "about.title":
        "Informazioni su GameHub",
    "about.subtitle":
        "Il compagno definitivo per organizzare, scoprire e condividere il tuo percorso videoludico",
    "about.missionTitle":
        "🎯 La nostra missione",
    "about.missionP1":
        "Benvenuto in GameHub Backlog! Siamo felici di averti qui. In sostanza, GameHub Backlog è un tracker per i giochi in arretrato, pensato per aiutarti a gestire la tua libreria di videogiochi in continua crescita.",
    "about.missionP2":
        "Sappiamo quanto sia facile accumulare una lista di giochi che intendi “giocare un giorno” e poi sentirsi sopraffatti. GameHub semplifica il processo, permettendoti di organizzare, dare priorità e gestire i tuoi giochi in un unico posto.",
    "about.communityTitle":
        "🤝 Guidato dalla community",
    "about.communityP1":
        "Ma GameHub Backlog è più di un semplice tracker personale: è una piattaforma guidata dalla community, creata dai giocatori per i giocatori.",
    "about.communityP2":
        "Che tu voglia scoprire nuovi titoli, classificare la tua collezione o condividere le tue liste con gli amici, GameHub fa per te. Il nostro obiettivo è unire i giocatori, creando uno spazio in cui condividere le tue esperienze e scoprirne di nuove.",
    "about.offerTitle":
        "✨ Cosa offriamo",
    "about.offer1Title":
        "📚 Gestione dei giochi",
    "about.offer1Text":
        "Organizza la tua collezione con stati personalizzati, monitoraggio dei progressi e categorie su misura.",
    "about.offer2Title":
        "🔍 Scoperta",
    "about.offer2Text":
        "Esplora migliaia di giochi con filtri di ricerca avanzati, titoli di tendenza e consigli personalizzati.",
    "about.offer3Title":
        "👥 Community",
    "about.offer3Text":
        "Connettiti con altri giocatori, condividi il tuo percorso e scopri nuovi titoli grazie alle funzioni della community.",
    "about.offer4Title":
        "📱 Multipiattaforma",
    "about.offer4Text":
        "Accedi alla tua libreria da ovunque con il nostro design responsive che funziona su tutti i dispositivi.",
    "about.futureTitle":
        "🚀 Guardando avanti",
    "about.futureP1":
        "Unisciti a noi in questo viaggio mentre continuiamo a migliorare GameHub Backlog, aggiungendo nuove funzionalità e perfezionando la piattaforma in base ai tuoi feedback.",
    "about.futureP2":
        "Insieme, rendiamo il mondo dei videogiochi più ordinato e divertente. Buon gaming!",
    "about.contactTitle":
        "💬 Contattaci",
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
        "Dai un'occhiata a {title} su GameHub!",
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
    "banned.reason":
        "Motivo:",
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
};

export type TranslationKey = keyof typeof vi;

type Catalogue = Record<TranslationKey, string>;

export const translations: Record<LocaleCode, Catalogue> = {
    vi, en, zh, es, hi, ar, fr, pt, ru, ja, ko, it,
};

export { vi as baseCatalogue };
