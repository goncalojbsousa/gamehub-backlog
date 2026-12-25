/**
 * Con số và câu chữ dễ đổi của phim, gom một chỗ. Đổi ở đây rồi chỉ dựng lại cảnh dùng nó:
 *   node tools/brand/chip-film/render.cjs 90s --only c03 --aspect 169,916,11
 *   node tools/brand/chip-film/render.cjs 60s --only c03 --aspect 169,916
 * (--only dựng lại khung của một cảnh rồi ghép vào file mp4 đang có, không dựng cả phim.)
 */
module.exports = {
    /** Số game: "hơn 1.970 game" ở mọi nơi (luật 01, chủ dự án chốt 20/12/2026). */
    games: {
        label: { vi: 'Hơn 1.970 game tuyển chọn · Miễn phí', en: '1,970+ hand-picked games · Free' },
        line: { vi: 'Đây là Game9K. Hơn 1.970 game hay đã chọn lọc,', en: 'This is Game9K. Over 1,970 hand-picked games,' },
    },
    /** Cảnh 7 phim 90s: câu thứ hai khớp với Trái Đất 3D thật quay được (mây trôi quanh làng; cối xay gió chưa hiện ở nhóm mẫu). Chủ dự án duyệt 20/12/2026. */
    earthLine: { vi: 'Nhìn kìa, mây đang trôi quanh làng mình!', en: 'Look, clouds are drifting over our village!' },
};
