import * as THREE from 'three';

// Game9K: vân gỗ, vải, bậu cửa cũ (không nơi nào gọi) đã gỡ; vân bề mặt nay dùng lõi chung
// src/lib/procedural-textures qua ../three/SurfaceTextures.ts (docs/nghiep-vu/69-pocket-world-van-be-mat.md).

export function createRoomEnvTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0.0, '#7c6d9c');
  grad.addColorStop(0.42, '#b9a3c9');
  grad.addColorStop(0.55, '#d6c3b8');
  grad.addColorStop(1.0, '#423632');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const winX = width * 0.22;
  const winY = height * 0.22;
  const winW = width * 0.16;
  const winH = height * 0.28;

  const glow = ctx.createRadialGradient(
    winX + winW * 0.5,
    winY + winH * 0.5,
    6,
    winX + winW * 0.5,
    winY + winH * 0.5,
    winW * 1.4,
  );
  glow.addColorStop(0, 'rgba(255, 238, 214, 0.75)');
  glow.addColorStop(0.5, 'rgba(235, 205, 225, 0.28)');
  glow.addColorStop(1, 'rgba(180, 160, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255, 247, 235, 0.85)';
  const gap = 5;
  const pw = (winW - gap) / 2;
  const ph = (winH - gap) / 2;
  ctx.fillRect(winX, winY, pw, ph);
  ctx.fillRect(winX + pw + gap, winY, pw, ph);
  ctx.fillRect(winX, winY + ph + gap, pw, ph);
  ctx.fillRect(winX + pw + gap, winY + ph + gap, pw, ph);

  const envTex = new THREE.CanvasTexture(canvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  return envTex;
}
