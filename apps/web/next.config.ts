import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  devIndicators: false,
  reactStrictMode: true,
  transpilePackages: ['@finlay/design-tokens'],
};

export default nextConfig;
