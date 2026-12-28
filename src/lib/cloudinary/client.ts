import type { MediaType } from "@/schemas/post";

export type CloudinaryGravity = "auto" | "auto:subject" | "face" | "center";

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "scale" | "limit" | "thumb";
  gravity?: CloudinaryGravity;
  quality?: "auto" | number;
  format?: "auto" | "webp" | "avif" | "jpg" | "mp4";
}

export type CloudinaryMediaVariant =
  | "hero"
  | "card"
  | "archiveGrid"
  | "archiveList"
  | "related"
  | "og";

/**
 * Exact target renditions for every blog image display slot.
 * Using `crop: "fill"` + `gravity: "auto"` tells Cloudinary to smart-crop around
 * the most important subject/face so very tall, wide, large, or small uploads
 * fit cleanly without cutting off key details.
 */
export const CLOUDINARY_MEDIA_PRESETS: Record<
  CloudinaryMediaVariant,
  { width: number; height: number; crop: "fill"; gravity: CloudinaryGravity }
> = {
  hero: { width: 1200, height: 675, crop: "fill", gravity: "auto" }, // 16:9
  card: { width: 720, height: 384, crop: "fill", gravity: "auto" }, // ~15:8
  archiveGrid: { width: 720, height: 450, crop: "fill", gravity: "auto" }, // 16:10
  archiveList: { width: 576, height: 440, crop: "fill", gravity: "auto" }, // ~4:3
  related: { width: 520, height: 320, crop: "fill", gravity: "auto" }, // ~16:10
  og: { width: 1200, height: 630, crop: "fill", gravity: "auto" }, // 1.91:1 Open Graph / WhatsApp
};

function serializeTransforms(options: CloudinaryTransformOptions): string {
  const transforms: string[] = [];
  if (options.width) transforms.push(`w_${options.width}`);
  if (options.height) transforms.push(`h_${options.height}`);
  if (options.crop) transforms.push(`c_${options.crop}`);
  if (options.gravity && (options.crop === "fill" || options.crop === "thumb")) {
    transforms.push(`g_${options.gravity}`);
  }
  transforms.push(`q_${options.quality ?? "auto"}`);
  transforms.push(`f_${options.format ?? "auto"}`);
  return transforms.join(",");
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

  const transformSegment = serializeTransforms(options);
  const cleanPublicId = publicId.replace(/^\/+/, "");

  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/${resourceType}/upload/${transformSegment}/${cleanPublicId}`;
}

/**
 * Injects smart-crop/optimization transformations into an existing
 * `res.cloudinary.com/.../upload/...` URL if one is already stored on the post.
 */
export function applyCloudinaryTransformsToUrl(
  url: string,
  options: CloudinaryTransformOptions
): string {
  if (!url.includes("res.cloudinary.com/") || !url.includes("/upload/")) {
    return url;
  }

  const marker = "/upload/";
  const idx = url.indexOf(marker);
  if (idx === -1) return url;

  const prefix = url.slice(0, idx + marker.length);
  const remainder = url.slice(idx + marker.length);

  // Strip any existing transform segment before `v<timestamp>/` or asset id.
  const versionMatch = remainder.match(/(?:^|\/)(v\d+\/.+)$/);
  const tail = versionMatch ? versionMatch[1] : remainder;

  return `${prefix}${serializeTransforms(options)}/${tail}`;
}

function replaceExtensionWithJpg(path: string): string {
  if (/\.[a-z0-9]+$/i.test(path)) {
    return path.replace(/\.[a-z0-9]+$/i, ".jpg");
  }
  return `${path}.jpg`;
}

/**
 * Builds a WhatsApp/Open Graph compatible 1200x630 JPEG URL for a post's
 * featured image (or video poster frame). WhatsApp requires standard HTTPS
 * JPEG/PNG images (it often ignores WebP, AVIF, and video files).
 */
export function buildOgImageUrl(options: {
  src?: string | null;
  publicId?: string | null;
  mediaType?: MediaType;
}): string | null {
  const { src, publicId, mediaType = "image" } = options;
  const preset = CLOUDINARY_MEDIA_PRESETS.og;
  const baseTransform = serializeTransforms({
    ...preset,
    quality: "auto",
    format: "jpg",
  });
  const transformSegment =
    mediaType === "video" ? `so_0,${baseTransform}` : baseTransform;

  if (publicId) {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (cloudName) {
      const resourceType = mediaType === "video" ? "video" : "image";
      const cleanPublicId = replaceExtensionWithJpg(
        publicId.replace(/^\/+/, "")
      );
      return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/${resourceType}/upload/${transformSegment}/${cleanPublicId}`;
    }
  }

  if (!src) return null;

  if (src.includes("res.cloudinary.com/") && src.includes("/upload/")) {
    const marker = "/upload/";
    const idx = src.indexOf(marker);
    const prefix = src.slice(0, idx + marker.length);
    const remainder = src.slice(idx + marker.length);
    const versionMatch = remainder.match(/(?:^|\/)(v\d+\/.+)$/);
    const rawTail = versionMatch ? versionMatch[1] : remainder;
    const isVideoUrl = prefix.includes("/video/upload/") || mediaType === "video";
    const videoSegment = isVideoUrl ? `so_0,${baseTransform}` : transformSegment;
    return `${prefix}${videoSegment}/${replaceExtensionWithJpg(rawTail)}`;
  }

  return src;
}
