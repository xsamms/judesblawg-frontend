"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import type { MediaType } from "@/schemas/post";

export interface UploadedArtwork {
  url: string;
  publicId: string;
  mediaType: MediaType;
}

interface FeaturedArtworkUploadProps {
  value: UploadedArtwork | null;
  onChange: (artwork: UploadedArtwork | null) => void;
}

interface SignatureResponse {
  cloudName: string;
  apiKey: string;
  folder: string;
  resourceType: MediaType;
  timestamp: number;
  signature: string;
}

export function FeaturedArtworkUpload({
  value,
  onChange,
}: FeaturedArtworkUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = async (file: File) => {
    setError(null);
    const isVideo = file.type.startsWith("video/");
    const isImage = file.type.startsWith("image/");

    if (!isImage && !isVideo) {
      setError("Please select an image or video file.");
      return;
    }

    const resourceType: MediaType = isVideo ? "video" : "image";
    setIsUploading(true);

    try {
      const sigRes = await fetch("/api/media/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resourceType }),
      });

      const sigJson = (await sigRes.json()) as SignatureResponse & {
        error?: string;
      };

      if (!sigRes.ok) {
        throw new Error(
          sigJson.error ?? "Unable to initialize Cloudinary upload."
        );
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", sigJson.apiKey);
      formData.append("timestamp", String(sigJson.timestamp));
      formData.append("signature", sigJson.signature);
      formData.append("folder", sigJson.folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(sigJson.cloudName)}/${resourceType}/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      const uploadJson = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploadJson.secure_url || !uploadJson.public_id) {
        throw new Error(
          uploadJson.error?.message ?? "Cloudinary upload failed."
        );
      }

      onChange({
        url: uploadJson.secure_url,
        publicId: uploadJson.public_id,
        mediaType: resourceType,
      });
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
      void uploadFile(file);
    }
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void uploadFile(file);
    }
  };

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
        <div className="relative overflow-hidden border border-on-surface bg-surface-container-high">
          {value.mediaType === "video" ? (
            <video
              src={value.url}
              controls
              className="h-44 w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value.url}
              alt="Uploaded featured artwork"
              className="h-44 w-full object-cover"
            />
          )}
          <button
            type="button"
            aria-label="Remove artwork"
            onClick={() => onChange(null)}
            className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center border border-on-surface bg-surface text-on-surface transition-colors hover:bg-primary-container hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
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
          className="flex h-32 cursor-pointer flex-col items-center justify-center border border-dashed border-on-surface text-center transition-colors hover:bg-surface-container"
        >
          {isUploading ? (
            <>
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-primary" />
              <span className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                Uploading to Cloudinary...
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
                Image or Video • Cloudinary
              </span>
            </>
          )}
        </div>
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
