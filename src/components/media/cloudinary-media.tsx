import Image from "next/image";
import {
  applyCloudinaryTransformsToUrl,
  buildCloudinaryUrl,
  CLOUDINARY_MEDIA_PRESETS,
  type CloudinaryMediaVariant,
} from "@/lib/cloudinary/client";
import { cn } from "@/lib/cn";
import type { MediaType } from "@/schemas/post";

interface CloudinaryMediaProps {
  src?: string | null;
  publicId?: string | null;
  mediaType?: MediaType;
  variant?: CloudinaryMediaVariant;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
}

export function CloudinaryMedia({
  src,
  publicId,
  mediaType = "image",
  variant = "card",
  alt,
  className,
  width,
  height,
  fill = false,
  sizes,
  priority = false,
}: CloudinaryMediaProps) {
  const preset = CLOUDINARY_MEDIA_PRESETS[variant];
  const targetWidth = width ?? preset.width;
  const targetHeight = height ?? preset.height;

  const transformOptions =
    mediaType === "image"
      ? {
          width: targetWidth,
          height: targetHeight,
          crop: preset.crop,
          gravity: preset.gravity,
          quality: "auto" as const,
          format: "auto" as const,
        }
      : {
          quality: "auto" as const,
          format: "auto" as const,
        };

  let resolvedUrl: string | null = null;
  if (publicId) {
    resolvedUrl = buildCloudinaryUrl(publicId, mediaType, transformOptions);
  }
  if (!resolvedUrl && src) {
    resolvedUrl =
      mediaType === "image"
        ? applyCloudinaryTransformsToUrl(src, transformOptions)
        : src;
  }

  if (!resolvedUrl) {
    return null;
  }

  if (mediaType === "video") {
    return (
      <video
        src={resolvedUrl}
        controls
        playsInline
        preload="metadata"
        aria-label={alt}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={resolvedUrl}
        alt={alt}
        fill
        sizes={sizes ?? "(max-width: 768px) 100vw, 50vw"}
        priority={priority}
        className={cn("object-cover object-center", className)}
      />
    );
  }

  return (
    <Image
      src={resolvedUrl}
      alt={alt}
      width={targetWidth}
      height={targetHeight}
      sizes={sizes}
      priority={priority}
      className={cn("object-cover object-center", className)}
    />
  );
}
