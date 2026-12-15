/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.igdb.com',
            },
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh4.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh5.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh6.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'cdn.discordapp.com',
            },
            {
                protocol: 'https',
                hostname: 'www.cheapshark.com',
            },
        ],
        unoptimized: true, // Disables Next.js image optimization
    },
    async redirects() {
        return [
            // B4: the Explorer Passport now lives on the level page.
            { source: '/passport', destination: '/gamification#badges', permanent: true },
        ];
    },
};

export default nextConfig;
