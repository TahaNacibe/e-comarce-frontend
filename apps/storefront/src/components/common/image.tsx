import Image, { type ImageProps } from "next/image";
import type { ImageAsset } from "@repo/shared";
import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "alt" | "width" | "height"> & { image: ImageAsset; alt?: string; fill?: boolean; sizes?: string };

/** next/image wrapper for ImageAsset: custom Cloudinary loader, always sized, tile-colored background as placeholder. */
export function Img({ image, alt, fill, sizes = "(min-width: 1024px) 25vw, 50vw", className, ...rest }: Props) {
  const text = alt ?? image.alt ?? "";
  return fill
    ? <Image src={image.url} alt={text} fill sizes={sizes} className={cn("bg-tile object-cover", className)} {...rest} />
    : <Image src={image.url} alt={text} width={image.width} height={image.height} sizes={sizes} className={cn("bg-tile", className)} {...rest} />;
}
