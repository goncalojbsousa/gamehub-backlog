// Chip Giao Hàng (Chip Courier): build ra public/g/chip-courier/ thành bundle tĩnh.
// Không CDN, không gọi mạng: mọi tệp (JS, CSS, font) nằm cùng thư mục với index.html.
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // Preact thay React lúc build (cùng API, nhẹ hơn khoảng 40 kB gzip); mã game vẫn viết như React.
  resolve: {
    alias: {
      react: 'preact/compat',
      'react-dom/client': 'preact/compat/client',
      'react-dom': 'preact/compat',
      'react/jsx-runtime': 'preact/jsx-runtime',
    },
  },
  build: {
    outDir: '../../public/g/chip-courier',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
    reportCompressedSize: true,
    modulePreload: { polyfill: false },
    // Tên tệp cố định, chữ thường tiếng Anh (skill game9k-english-urls): game.js, game.css, fonts/…
    rollupOptions: {
      output: {
        entryFileNames: 'game.js',
        chunkFileNames: (c) => (c.facadeModuleId?.includes('/src/locales/') ? 'locales/[name].js' : '[name].js'),
        assetFileNames: (info) =>
          (info.names?.[0] ?? '').endsWith('.woff2') ? 'fonts/[name][extname]' : 'game[extname]',
      },
    },
  },
});
