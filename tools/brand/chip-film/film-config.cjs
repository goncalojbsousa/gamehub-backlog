/**
 * Con số và câu chữ dễ đổi của phim, gom một chỗ. Đổi ở đây rồi chỉ dựng lại cảnh dùng nó:
 *   node tools/brand/chip-film/render.cjs 90s --only c03 --aspect 169,916,11
 *   node tools/brand/chip-film/render.cjs 60s --only c03 --aspect 169,916
 * (--only dựng lại khung của một cảnh rồi ghép vào file mp4 đang có, không dựng cả phim.)
 */
module.exports = {
    /** Số game: theo giao diện thật /play ngày 19/12/2026 ("339 game miễn phí chọn từ hơn 20.000 game"). */
    games: {
        label: { vi: '339 game chọn từ hơn 20.000 · Miễn phí', en: '339 games picked from 20,000+ · Free' },
        line: { vi: 'Đây là Game9K. 339 game hay, chọn từ hơn 20.000 game,', en: 'This is Game9K. 339 great games, picked from over 20,000,' },
    },
};
