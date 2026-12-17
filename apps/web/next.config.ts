import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@aldetic/ui', '@aldetic/config', '@aldetic/ai', '@aldetic/db', '@aldetic/billing'],
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
