/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cap-api-v1.onrender.com",
      },
    ],
  },
};

export default nextConfig;
