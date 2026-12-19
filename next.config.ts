import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Allows project screenshots from any https host (set in the admin panel).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Tree-shake icon/animation libraries so only what we import ships.
  experimental: { optimizePackageImports: ["lucide-react", "framer-motion"] },
};

export default nextConfig;
