/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  swcMinify: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  compiler: {
    styledComponents: true,
  },
  async headers() {
    return [
      {
        // Unpublished notes: keep out of search indexes and opt out of AI training/TDM.
        source: '/n/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, noai, noimageai' },
          { key: 'tdm-reservation', value: '1' },
        ],
      },
    ];
  },
};
