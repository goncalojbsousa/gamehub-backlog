/**
 * Game9K · cấu hình Supabase Realtime cho game nhà làm chơi chung (Xe ủi tuyết).
 *
 * coopEnabled: công tắc nhanh. false = ẩn nút "Chơi cùng bạn" trong game và ở ô
 * "Game Noel nổi bật" (trang chủ, /events), link ?room= mở game chơi một mình.
 * Dùng khi dự án Supabase gần hết hạn mức Realtime. Sửa rồi deploy lại.
 *
 * Khoá "publishable" được thiết kế để nằm ở trình duyệt (như NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY):
 * chỉ mở kênh Realtime công khai, không đọc/ghi được bảng nào ngoài RLS cho phép.
 * KHÔNG bao giờ đặt service key ở đây.
 *
 * File này vừa là script của game (window.G9K_REALTIME), vừa được
 * src/components/season/season-feature.tsx import (module.exports) để đọc công tắc.
 */
var G9K_REALTIME_CONFIG = {
    coopEnabled: true,
    // Đường chính: WebRTC ngang hàng qua PeerJS (máy chủ PeerJS công cộng chỉ để bắt tay; dữ liệu
    // đi thẳng giữa các máy, không tốn tin Supabase). false = chỉ dùng Supabase như trước.
    p2p: true,
    // Chỉ STUN (miễn phí). Máy không nối thẳng được (4G có CGNAT, mạng công ty) đi đường Supabase.
    iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }],
    // Địa chỉ một API của Game9K trả mật khẩu TURN tạm thời (mảng RTCIceServer). Để trống = không TURN.
    // KHÔNG đặt khoá TURN cố định ở đây (ai mở trang cũng đọc được).
    turnCredentialsUrl: '',
    // null = máy chủ PeerJS công cộng (0.peerjs.com). Test dùng máy chủ cục bộ: { host, port, path, secure }.
    peerServer: null,
    // Trạm P2P mở một cầu sang Supabase để người phải đi đường Supabase vẫn chơi chung phòng.
    bridge: true,
    // Đường dự phòng: Supabase Realtime (khoá publishable).
    url: 'https://dqvyocmurgutmcksexts.supabase.co',
    key: 'sb_publishable_qVHqmaq4Mf8CmmtHHY_O5A_CHJOPvnu',
};
if (typeof window !== 'undefined') window.G9K_REALTIME = G9K_REALTIME_CONFIG;
if (typeof module !== 'undefined' && module.exports) module.exports = G9K_REALTIME_CONFIG;
