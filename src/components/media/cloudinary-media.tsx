import Image from "next/image";
import { buildCloudinaryUrl } from "@/lib/cloudinary/client";
import { cn } from "@/lib/cn";
import type { MediaType } from "@/schemas/post";

interface CloudinaryMediaProps {
  src?: string | null;
  publicId?: string | null;
  mediaType?: MediaType;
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
  alt,
  className,
  width = 800,
  height = 480,
  fill = false,
  sizes,
  priority = false,
}: CloudinaryMediaProps) {
  const cloudinaryUrl = publicId
    ? buildCloudinaryUrl(publicId, mediaType, {
        width: mediaType === "image" ? width : undefined,
        height: mediaType === "image" ? height : undefined,
        crop: mediaType === "image" ? "fill" : undefined,
        quality: "auto",
        format: "auto",
      })
    : null;

  const resolvedUrl = cloudinaryUrl ?? src ?? null;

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
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={resolvedUrl}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
    />
  );
}
