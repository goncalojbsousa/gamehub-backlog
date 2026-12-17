// Thứ tự cảnh và thời lượng (giây) của từng bản. Theo docs/video/08-phim-gia-tri-cot-loi.md mục 4.
export const VERSIONS = {
    '90': [['s01', 5], ['s02', 9], ['s03', 10], ['s04', 12], ['s05', 12], ['s06', 8], ['s07', 12], ['s08', 7], ['s09', 9], ['s10', 6]],
    '30': [['s02', 5], ['s03', 5], ['s04', 6], ['s07', 6], ['s09', 4], ['s10', 4]],
    '15': [['s02', 4], ['s07', 5], ['s10', 6]],
};
export const FPS = 30;
/** Thời gian hoà cảnh (giây) quanh mỗi điểm nối. */
export const XF = 0.35;
