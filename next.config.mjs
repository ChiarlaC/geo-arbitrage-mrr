/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // HTTP redirects and headers are managed by the static host (see docs/P0-DEPLOYMENT.md).
  // Image optimization
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Performance optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
