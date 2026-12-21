import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["@repo/shared"],
  reactStrictMode: true,
  poweredByHeader: false,
  images: { loader: "custom", loaderFile: "./src/lib/cloudinary.ts" },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
  experimental: { optimizePackageImports: ["lucide-react", "motion"] },
};
export default config;
