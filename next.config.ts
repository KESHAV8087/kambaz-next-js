import type { NextConfig } from "next";

// The browser calls /kambaz-api/... on this same site, and Next.js forwards those
// requests to the Express server. The session cookie is then first-party, so it
// works in incognito windows and browsers that block third-party cookies.
const API_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER ?? "http://localhost:4000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/kambaz-api/:path*",
        destination: `${API_SERVER}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
