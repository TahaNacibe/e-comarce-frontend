import type { ImageLoaderProps } from "next/image";

/**
 * Custom next/image loader.
 * - data: URIs (mocks, placeholders) pass through untouched.
 * - Cloudinary delivery URLs get f_auto,q_auto,w_<w> injected after /upload/.
 * - Any other URL is returned as is.
 */
export default function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith("data:") || src.startsWith("blob:")) return src;
  const marker = "/upload/";
  const i = src.indexOf(marker);
  if (src.includes("res.cloudinary.com") && i !== -1) {
    const t = `f_auto,q_${quality ?? "auto"},w_${width},c_limit`;
    return `${src.slice(0, i + marker.length)}${t}/${src.slice(i + marker.length)}`;
  }
  return src;
}
