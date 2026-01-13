/**
 * Next.js Configuration
 *
 * Rewrites API requests to backend server during development
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:5038"
          }/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
