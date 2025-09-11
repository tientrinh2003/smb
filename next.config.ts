/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/video_feed",
        destination: "http://localhost:5000/video_feed",
      },
    ];
  },
};

module.exports = nextConfig;
