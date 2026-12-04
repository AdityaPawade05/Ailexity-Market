import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  // Self-contained build for PM2/Nginx deploys (no Vercel platform involved).
  output: "standalone",
  experimental: {
    // src/proxy.ts runs on every /api route, and Next buffers request bodies
    // that pass through the proxy — by default only the first 10 MB, which
    // silently truncated larger uploads. Allow the full upload size
    // (MAX_UPLOAD_BYTES = 100 MB in src/lib/upload-storage.ts) plus multipart
    // overhead. Nginx's client_max_body_size must be at least this.
    proxyClientMaxBodySize: "101mb",
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
