/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Disable ESLint during Next.js builds
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
