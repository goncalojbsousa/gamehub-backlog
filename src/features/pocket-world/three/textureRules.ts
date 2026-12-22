/*
 * Game9K · Luật phủ vân bề mặt trong Pocket World (docs/nghiep-vu/69-pocket-world-van-be-mat.md).
 * Tệp nhỏ, không kéo lõi vân vào chunk của cảnh: lõi chỉ nạp qua import('./SurfaceTextures').
 */
import { WORLD_THEMES, type WorldThemeId } from '../types/themes';

/**
 * Địa hình chỉ phủ vân khi là hành tinh nhóm do người chơi nặn: các chủ đề thường và Trái Đất của nhóm
 * (thế giới đồ chơi người chơi tự nặn núi, hồ, không phải bản đồ Trái Đất thật).
 * Chủ đề mang tên một hành tinh thật khác (Sao Thuỷ … Sao Hải Vương) giữ màu phẳng: không bịa bề mặt hành tinh thật.
 * Mặt Trời, Mặt Trăng và hành tinh trong không gian (SpacePlanets.ts) không bao giờ phủ vân.
 */
export function terrainTexturesAllowed(themeId: WorldThemeId): boolean {
  const theme = WORLD_THEMES.find((t) => t.id === themeId);
  return !theme || theme.category !== 'planets' || theme.id === 'earth';
}
