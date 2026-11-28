import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // next/image serves modern formats (AVIF/WebP) at the right size for each screen.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 1080],
    imageSizes: [64, 96, 128, 196, 256, 384],
    // When photos move to cloud storage (step 2), add its host here, e.g.
    // remotePatterns: [{ protocol: "https", hostname: "your-bucket.supabase.co" }],
  },
};

export default nextConfig;
