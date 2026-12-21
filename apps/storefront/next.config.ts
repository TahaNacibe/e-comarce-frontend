import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { existsSync } from "node:fs";
import path from "node:path";

const i18nPath = existsSync(path.resolve(process.cwd(), "src/i18n/request.ts"))
  ? path.resolve(process.cwd(), "src/i18n/request.ts")
  : path.resolve(process.cwd(), "apps/storefront/src/i18n/request.ts");
const withNextIntl = createNextIntlPlugin(i18nPath);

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
export default withNextIntl(config);
