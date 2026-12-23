import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Mode ditentukan saat build. Alamat databasenya sendiri tidak pernah ikut ke browser.
  env: { NEXT_PUBLIC_LIVE: process.env.DATABASE_URL ? '1' : '' },
  // Vercel membatasi kiriman 4,5 MB. Gambar sudah dikecilkan di browser.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ],
    },
  ],
};

export default nextConfig;
