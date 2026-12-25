import type { MetadataRoute } from 'next';

/** Lets a phone add Game9K to its home screen and open it full screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Game9K',
        short_name: 'Game9K',
        description: 'Game hay chọn lọc, chơi ngay, cả nhà cùng chơi.',
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#0B1026',
        theme_color: '#1E1B4B',
        lang: 'vi',
        dir: 'ltr',
        categories: ['games', 'entertainment', 'kids'],
        icons: [
            { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
        shortcuts: [
            { name: 'Chơi ngay', url: '/play' },
            { name: 'Thử thách hôm nay', url: '/daily' },
            { name: 'Sự kiện', url: '/events' },
        ],
    };
}
