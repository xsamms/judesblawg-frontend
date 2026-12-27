"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  applyCloudinaryTransformsToUrl,
  CLOUDINARY_MEDIA_PRESETS,
} from "@/lib/cloudinary/client";
import { prepareImageForUpload } from "@/lib/cloudinary/image-prep";
import {
  uploadMediaToCloudinary,
  type UploadedCloudinaryAsset,
} from "@/lib/cloudinary/upload";

export type UploadedArtwork = UploadedCloudinaryAsset;

interface FeaturedArtworkUploadProps {
  value: UploadedArtwork | null;
  onChange: (artwork: UploadedArtwork | null) => void;
}

export function FeaturedArtworkUpload({
  value,
  onChange,
}: FeaturedArtworkUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoLines, setInfoLines] = useState<string[]>([]);
  const [warning, setWarning] = useState<string | null>(null);

  const handleUpload = async (rawFile: File) => {
    setError(null);
    setInfoLines([]);
    setWarning(null);
    setIsUploading(true);

    try {
      let fileToUpload = rawFile;

      if (rawFile.type.startsWith("image/")) {
        const prepared = await prepareImageForUpload(rawFile);
        fileToUpload = prepared.file;

        const notes: string[] = [];
        if (prepared.originalWidth > 0) {
          notes.push(
            prepared.wasResized
              ? `Optimized from ${prepared.originalWidth}×${prepared.originalHeight} to ${prepared.finalWidth}×${prepared.finalHeight} px.`
              : `Uploaded at ${prepared.originalWidth}×${prepared.originalHeight} px.`
          );
        }
        notes.push(
          "Smart-cropped automatically via Cloudinary (g_auto) for Hero, Card & Related views."
        );
        setInfoLines(notes);

        const warnings: string[] = [];
        if (prepared.isLowRes) {
          warnings.push(
            "This image is smaller than 640×360 px and may look slightly soft on large hero banners."
          );
        }
        if (prepared.aspectRatioNote) {
          warnings.push(prepared.aspectRatioNote);
        }
        if (warnings.length > 0) {
          setWarning(warnings.join(" "));
        }
      }

      const asset = await uploadMediaToCloudinary(fileToUpload, [
        "image",
        "video",
      ]);
      onChange(asset);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload cover artwork."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void handleUpload(file);
    }
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleUpload(file);
    }
  };

  const heroPreviewUrl =
    value && value.mediaType === "image"
      ? applyCloudinaryTransformsToUrl(value.url, CLOUDINARY_MEDIA_PRESETS.hero)
      : value?.url;
  const cardPreviewUrl =
    value && value.mediaType === "image"
      ? applyCloudinaryTransformsToUrl(
          value.url,
          CLOUDINARY_MEDIA_PRESETS.archiveGrid
        )
      : value?.url;

  return (
    <div className="flex flex-col gap-4 border border-on-surface bg-surface-bright p-6">
      <h3 className="border-b border-on-surface pb-2 font-label-caps text-label-caps font-bold uppercase text-on-surface">
        Featured Artwork
      </h3>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {value ? (
        <div className="space-y-3">
          <div className="relative overflow-hidden border border-on-surface bg-surface-container-high">
            {value.mediaType === "video" ? (
              <video
                src={value.url}
                controls
                className="aspect-[16/9] w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={heroPreviewUrl}
                alt="Uploaded featured artwork hero preview"
                className="aspect-[16/9] w-full object-cover object-center"
              />
            )}
            <button
              type="button"
              aria-label="Remove artwork"
              onClick={() => {
                onChange(null);
                setInfoLines([]);
                setWarning(null);
              }}
              className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center border border-on-surface bg-surface text-on-surface transition-colors hover:bg-primary-container hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {value.mediaType === "image" && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="overflow-hidden border border-surface-dim bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroPreviewUrl}
                    alt="16:9 hero crop preview"
                    className="aspect-[16/9] w-full object-cover object-center"
                  />
                </div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
                  Hero (16:9)
                </p>
              </div>
              <div className="space-y-1">
                <div className="overflow-hidden border border-surface-dim bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cardPreviewUrl}
                    alt="16:10 card crop preview"
                    className="aspect-[16/10] w-full object-cover object-center"
                  />
                </div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
                  Card (16:10)
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          className="flex h-32 cursor-pointer flex-col items-center justify-center border border-dashed border-on-surface px-4 text-center transition-colors hover:bg-surface-container"
        >
          {isUploading ? (
            <>
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-primary" />
              <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                Optimizing & Uploading...
              </span>
            </>
          ) : (
            <>
              <ImagePlus
                aria-hidden="true"
                className="mb-2 h-6 w-6 text-secondary"
              />
              <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                Upload Cover Image
              </span>
              <span className="mt-1 text-xs text-secondary">
                Auto-resized & smart-cropped for all blog sizes
              </span>
            </>
          )}
        </div>
      )}

      {infoLines.length > 0 && (
        <p className="text-xs leading-relaxed text-on-surface-variant">
          {infoLines.join(" ")}
        </p>
      )}

      {warning && (
        <p
          role="status"
          className="border border-outline bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant"
        >
          {warning}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="border border-error bg-error-container px-3 py-2 text-xs text-on-error-container"
        >
          {error}
        </p>
      )}
    </div>
  );
}
