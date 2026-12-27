export interface PreparedImageInfo {
  file: File;
  originalWidth: number;
  originalHeight: number;
  finalWidth: number;
  finalHeight: number;
  wasResized: boolean;
  isLowRes: boolean;
  aspectRatioNote: string | null;
}

const MAX_DIMENSION = 2000;
const MIN_RECOMMENDED_WIDTH = 640;
const MIN_RECOMMENDED_HEIGHT = 360;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB threshold for client downscale

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image dimensions."));
    };
    img.src = objectUrl;
  });
}

function getAspectRatioNote(width: number, height: number): string | null {
  const ratio = width / height;
  if (ratio < 0.85) {
    return "Portrait image detected — Cloudinary will smart-crop around the main subject for landscape blog slots.";
  }
  if (ratio > 2.6) {
    return "Ultra-wide banner detected — Cloudinary will smart-crop the sides to fit standard blog cards.";
  }
  return null;
}

/**
 * Inspects an image before uploading to Cloudinary:
 * - Downscales oversized images (>2000px or >4 MB) proportionally via canvas
 *   to preserve sharpness without hitting payload limits.
 * - Flags very small images so editors know they may look soft in hero slots.
 * - Preserves animated GIFs and SVGs untouched so animation/vectors aren't lost.
 */
export async function prepareImageForUpload(
  file: File
): Promise<PreparedImageInfo> {
  const skipResize =
    !file.type.startsWith("image/") ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml";

  if (skipResize) {
    return {
      file,
      originalWidth: 0,
      originalHeight: 0,
      finalWidth: 0,
      finalHeight: 0,
      wasResized: false,
      isLowRes: false,
      aspectRatioNote: null,
    };
  }

  const img = await loadImageElement(file);
  const originalWidth = img.naturalWidth;
  const originalHeight = img.naturalHeight;
  const isLowRes =
    originalWidth < MIN_RECOMMENDED_WIDTH ||
    originalHeight < MIN_RECOMMENDED_HEIGHT;
  const aspectRatioNote = getAspectRatioNote(originalWidth, originalHeight);

  const exceedsMaxDim =
    originalWidth > MAX_DIMENSION || originalHeight > MAX_DIMENSION;
  const exceedsSize = file.size > MAX_UPLOAD_BYTES;

  if (!exceedsMaxDim && !exceedsSize) {
    return {
      file,
      originalWidth,
      originalHeight,
      finalWidth: originalWidth,
      finalHeight: originalHeight,
      wasResized: false,
      isLowRes,
      aspectRatioNote,
    };
  }

  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(originalWidth, originalHeight)
  );
  const finalWidth = Math.max(1, Math.round(originalWidth * scale));
  const finalHeight = Math.max(1, Math.round(originalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = finalWidth;
  canvas.height = finalHeight;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return {
      file,
      originalWidth,
      originalHeight,
      finalWidth: originalWidth,
      finalHeight: originalHeight,
      wasResized: false,
      isLowRes,
      aspectRatioNote,
    };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, finalWidth, finalHeight);

  const outputType =
    file.type === "image/png" ? "image/png" : "image/webp";

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outputType, 0.9)
  );

  if (!blob || blob.size >= file.size) {
    return {
      file,
      originalWidth,
      originalHeight,
      finalWidth: originalWidth,
      finalHeight: originalHeight,
      wasResized: false,
      isLowRes,
      aspectRatioNote,
    };
  }

  const ext = outputType === "image/png" ? "png" : "webp";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  const resizedFile = new File([blob], `${baseName}.${ext}`, {
    type: outputType,
    lastModified: Date.now(),
  });

  return {
    file: resizedFile,
    originalWidth,
    originalHeight,
    finalWidth,
    finalHeight,
    wasResized: true,
    isLowRes,
    aspectRatioNote,
  };
}
