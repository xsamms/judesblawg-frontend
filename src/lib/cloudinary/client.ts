import type { MediaType } from "@/schemas/post";

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "limit";
  quality?: "auto" | number;
  format?: "auto" | "webp" | "avif" | "mp4";
}

/**
 * Builds an optimized Cloudinary delivery URL for either images or videos.
 */
export function buildCloudinaryUrl(
  publicId: string,
  resourceType: MediaType = "image",
  options: CloudinaryTransformOptions = {}
): string | null {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloudName || !publicId) return null;

  const transforms: string[] = [];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);
  transforms.push(`q_${options.quality ?? "auto"}`);
  transforms.push(`f_${options.format ?? "auto"}`);

  const transformSegment = transforms.join(",");
  const cleanPublicId = publicId.replace(/^\/+/, "");

  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/${resourceType}/upload/${transformSegment}/${cleanPublicId}`;
}
