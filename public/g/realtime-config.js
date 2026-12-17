/**
 * Game9K · cấu hình Supabase Realtime cho game nhà làm chơi chung (Xe ủi tuyết).
 * Khoá "publishable" được thiết kế để nằm ở trình duyệt (như NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY):
 * chỉ mở kênh Realtime công khai, không đọc/ghi được bảng nào ngoài RLS cho phép.
 * KHÔNG bao giờ đặt service key ở đây. Đổi dự án Supabase thì sửa hai dòng dưới.
 * Chỉ tải khi người chơi vào phòng (snow-plow.js → loadCoopScripts).
 */
window.G9K_REALTIME = {
    url: 'https://dqvyocmurgutmcksexts.supabase.co',
    key: 'sb_publishable_qVHqmaq4Mf8CmmtHHY_O5A_CHJOPvnu',
};
