import type { MetadataRoute } from 'next';

/** Lets a phone add Game9K to its home screen and open it full screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Game9K',
        short_name: 'Game9K',
        description: 'Game hay chọn lọc, chơi ngay, cả nhà cùng chơi.',
        id: '/',
        start_url: '/',
        display: 'standalone',
        background_color: '#1c1917',
        theme_color: '#7c3aed',
        lang: 'vi',
        categories: ['games', 'entertainment', 'kids'],
        icons: [
            { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        shortcuts: [
            { name: 'Chơi ngay', url: '/play' },
            { name: 'Thử thách hôm nay', url: '/daily' },
        ],
    };
}
