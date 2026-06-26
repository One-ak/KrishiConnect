import imageCompression from "browser-image-compression";

import {
  allowedAttachmentMimeTypes,
  type FileAttachment,
} from "@/lib/validations/farmer";

const fileTypeLabels: Record<string, string> = {
  farmer_photo: "Farmer Photo",
  aadhaar_front: "Aadhaar Front",
  aadhaar_back: "Aadhaar Back",
  land_photo: "Land Photo",
  crop_photo: "Crop Photo",
};

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function isAllowedImageMimeType(
  value: string,
): value is (typeof allowedAttachmentMimeTypes)[number] {
  return allowedAttachmentMimeTypes.includes(
    value as (typeof allowedAttachmentMimeTypes)[number],
  );
}

export async function compressImageToAttachment(
  file: File,
  fileType: FileAttachment["fileType"],
): Promise<FileAttachment> {
  if (!isAllowedImageMimeType(file.type)) {
    throw new Error("Only JPEG, PNG, or WebP images can be uploaded.");
  }

  const compressed = await imageCompression(file, {
    maxSizeMB: 0.85,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    initialQuality: 0.78,
  });

  return {
    dataUrl: await blobToDataUrl(compressed),
    fileName: `${fileTypeLabels[fileType] ?? fileType}-${Date.now()}.jpg`,
    fileType,
    mimeType: isAllowedImageMimeType(compressed.type)
      ? compressed.type
      : "image/jpeg",
  };
}

export async function dataUrlToBlob(dataUrl: string) {
  const response = await fetch(dataUrl);
  return response.blob();
}
