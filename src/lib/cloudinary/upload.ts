import type { MediaType } from "@/schemas/post";

export interface UploadedCloudinaryAsset {
  url: string;
  publicId: string;
  mediaType: MediaType;
}

interface SignatureResponse {
  cloudName: string;
  apiKey: string;
  folder: string;
  resourceType: MediaType;
  timestamp: number;
  signature: string;
}

/**
 * Requests a short-lived signed upload payload from `/api/media/signature`
 * and uploads an image or video directly from the browser to Cloudinary.
 */
export async function uploadMediaToCloudinary(
  file: File,
  allowedTypes: MediaType[] = ["image", "video"]
): Promise<UploadedCloudinaryAsset> {
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");

  if (!isImage && !isVideo) {
    throw new Error("Please select an image or video file.");
  }

  const resourceType: MediaType = isVideo ? "video" : "image";
  if (!allowedTypes.includes(resourceType)) {
    throw new Error(`Only ${allowedTypes.join(" or ")} files are supported here.`);
  }

  const sigRes = await fetch("/api/media/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resourceType }),
  });

  const sigJson = (await sigRes.json()) as SignatureResponse & {
    error?: string;
  };

  if (!sigRes.ok) {
    throw new Error(sigJson.error ?? "Unable to initialize Cloudinary upload.");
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
    throw new Error(uploadJson.error?.message ?? "Cloudinary upload failed.");
  }

  return {
    url: uploadJson.secure_url,
    publicId: uploadJson.public_id,
    mediaType: resourceType,
  };
}
