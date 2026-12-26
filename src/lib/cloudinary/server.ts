import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { getCloudinaryEnv, isCloudinaryConfigured } from "@/config/env";
import type { CloudinarySignatureRequest } from "@/schemas/media";

function configureCloudinary() {
  const env = getCloudinaryEnv();
  if (
    !env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error(
      "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  cloudinary.config({
    cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return env;
}

export function createSignedUploadParams(input: CloudinarySignatureRequest) {
  if (!isCloudinaryConfigured()) {
    return null;
  }

  const env = configureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const folder = input.folder ?? env.CLOUDINARY_UPLOAD_FOLDER;

  const paramsToSign = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    env.CLOUDINARY_API_SECRET as string
  );

  return {
    cloudName: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME as string,
    apiKey: env.CLOUDINARY_API_KEY as string,
    folder,
    resourceType: input.resourceType,
    timestamp,
    signature,
  };
}
