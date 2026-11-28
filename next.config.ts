import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image serves modern formats (AVIF/WebP) at the right size for each screen.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 1080],
    imageSizes: [64, 96, 128, 196, 256, 384],
    // Item photos stored in Supabase Storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
};

export default nextConfig;
