"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { prepareImageForUpload } from "@/lib/cloudinary/image-prep";
import { uploadMediaToCloudinary } from "@/lib/cloudinary/upload";

interface LinkDialogProps {
  initialText: string;
  onInsert: (payload: { url: string; text: string }) => void;
  onClose: () => void;
}

export function InsertLinkDialog({
  initialText,
  onInsert,
  onClose,
}: LinkDialogProps) {
  const [url, setUrl] = useState("https://");
  const [text, setText] = useState(initialText);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = () => {
    const trimmedUrl = url.trim();
    if (!/^https?:\/\/\S+|^mailto:\S+/i.test(trimmedUrl)) {
      setError("Enter a valid http://, https://, or mailto: URL.");
      return;
    }
    onInsert({ url: trimmedUrl, text: text.trim() || trimmedUrl });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Insert hyperlink"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border border-on-surface bg-surface-container-lowest p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-on-surface pb-3">
          <h3 className="font-label-caps text-label-caps font-bold uppercase text-on-surface">
            Insert Link
          </h3>
          <button
            type="button"
            aria-label="Close link dialog"
            onClick={onClose}
            className="cursor-pointer p-1 text-on-surface-variant hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="editor-link-text"
              className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
            >
              Display Text
            </label>
            <input
              id="editor-link-text"
              type="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="e.g. Supreme Court Ruling (2024)"
              className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="editor-link-url"
              className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
            >
              URL
            </label>
            <input
              id="editor-link-url"
              type="url"
              autoFocus
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleConfirm();
                }
              }}
              placeholder="https://example.com/citation"
              className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="border border-error bg-error-container px-3 py-2 text-xs text-on-error-container"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="cursor-pointer bg-primary-container px-4 py-2 font-label-caps text-label-caps uppercase text-on-primary hover:bg-primary"
            >
              Insert Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ImageDialogProps {
  onInsert: (payload: { url: string; alt: string; caption: string }) => void;
  onClose: () => void;
}

export function InsertImageDialog({ onInsert, onClose }: ImageDialogProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const prepared = await prepareImageForUpload(file);
      const asset = await uploadMediaToCloudinary(prepared.file, ["image"]);
      setUrl(asset.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleConfirm = () => {
    const trimmedUrl = url.trim();
    if (!/^https?:\/\/\S+/i.test(trimmedUrl)) {
      setError("Upload an image or provide a valid https:// image URL.");
      return;
    }
    onInsert({
      url: trimmedUrl,
      alt: alt.trim() || "Article image",
      caption: caption.trim(),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Insert image"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border border-on-surface bg-surface-container-lowest p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-on-surface pb-3">
          <h3 className="font-label-caps text-label-caps font-bold uppercase text-on-surface">
            Insert Image
          </h3>
          <button
            type="button"
            aria-label="Close image dialog"
            onClick={onClose}
            className="cursor-pointer p-1 text-on-surface-variant hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(event) => void handleFileChange(event)}
            className="hidden"
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-on-surface py-4 font-label-caps text-label-caps uppercase text-on-surface-variant transition-colors hover:bg-surface-container disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Uploading to Cloudinary...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4 text-secondary" />
                Upload Image to Cloudinary
              </>
            )}
          </button>

          <div>
            <label
              htmlFor="editor-img-url"
              className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
            >
              Or Image URL
            </label>
            <input
              id="editor-img-url"
              type="url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://res.cloudinary.com/..."
              className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="editor-img-alt"
              className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
            >
              Alt Text (SEO & Accessibility)
            </label>
            <input
              id="editor-img-alt"
              type="text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Describe the image clearly"
              className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="editor-img-caption"
              className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
            >
              Caption (Optional)
            </label>
            <input
              id="editor-img-caption"
              type="text"
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Figure 1: Courtroom summary"
              className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="border border-error bg-error-container px-3 py-2 text-xs text-on-error-container"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isUploading}
              onClick={handleConfirm}
              className="cursor-pointer bg-primary-container px-4 py-2 font-label-caps text-label-caps uppercase text-on-primary hover:bg-primary disabled:opacity-60"
            >
              Insert Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TableDialogProps {
  onInsert: (payload: {
    rows: number;
    cols: number;
    includeHeader: boolean;
  }) => void;
  onClose: () => void;
}

export function InsertTableDialog({ onInsert, onClose }: TableDialogProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [includeHeader, setIncludeHeader] = useState(true);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Insert table"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm border border-on-surface bg-surface-container-lowest p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-on-surface pb-3">
          <h3 className="font-label-caps text-label-caps font-bold uppercase text-on-surface">
            Insert Table
          </h3>
          <button
            type="button"
            aria-label="Close table dialog"
            onClick={onClose}
            className="cursor-pointer p-1 text-on-surface-variant hover:text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="editor-table-rows"
                className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
              >
                Rows
              </label>
              <input
                id="editor-table-rows"
                type="number"
                min={1}
                max={20}
                value={rows}
                onChange={(event) =>
                  setRows(
                    Math.min(20, Math.max(1, Number(event.target.value) || 1))
                  )
                }
                className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="editor-table-cols"
                className="mb-1 block font-label-caps text-label-caps uppercase text-on-surface-variant"
              >
                Columns
              </label>
              <input
                id="editor-table-cols"
                type="number"
                min={1}
                max={10}
                value={cols}
                onChange={(event) =>
                  setCols(
                    Math.min(10, Math.max(1, Number(event.target.value) || 1))
                  )
                }
                className="w-full border border-on-surface bg-transparent px-3 py-2 font-body-md text-body-md focus:border-primary-container focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 font-body-md text-body-md text-on-surface">
            <input
              type="checkbox"
              checked={includeHeader}
              onChange={(event) => setIncludeHeader(event.target.checked)}
              className="h-4 w-4 rounded-sm border-on-surface text-primary focus:ring-primary"
            />
            Include header row
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps uppercase text-on-surface hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onInsert({ rows, cols, includeHeader })}
              className="cursor-pointer bg-primary-container px-4 py-2 font-label-caps text-label-caps uppercase text-on-primary hover:bg-primary"
            >
              Insert Table
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
