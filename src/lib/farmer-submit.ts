"use client";

import { toast } from "sonner";

import { dataUrlToBlob } from "@/lib/image-compression";
import { createClient } from "@/lib/supabase/client";
import {
  allowedAttachmentMimeTypes,
  type FarmerFormValues,
} from "@/lib/validations/farmer";

type SubmitFarmerOptions = {
  showDuplicateToast?: boolean;
  showSuccessToast?: boolean;
};

export function getSubmitErrorMessage(
  error: unknown,
  fallback = "Could not save farmer record",
) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "object" && error !== null) {
    const possibleError = error as {
      details?: unknown;
      hint?: unknown;
      message?: unknown;
    };
    const message =
      typeof possibleError.message === "string" ? possibleError.message : "";
    const details =
      typeof possibleError.details === "string" ? possibleError.details : "";
    const hint =
      typeof possibleError.hint === "string" ? possibleError.hint : "";
    return [message, details, hint].filter(Boolean).join(" ") || fallback;
  }

  return fallback;
}

function aadhaarLast4(aadhaar: string) {
  return aadhaar.replace(/\D/g, "").slice(-4);
}

function extensionForMimeType(mimeType: string) {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const earthRadius = 6_371_000;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const deltaLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const deltaLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function detectDuplicates(values: FarmerFormValues) {
  const supabase = createClient();
  const last4 = aadhaarLast4(values.aadhaar_number);
  const duplicateFilters = [`phone.eq.${values.phone}`];

  if (last4) {
    duplicateFilters.push(`aadhaar_last4.eq.${last4}`);
  }

  const { data } = await supabase
    .from("farmers")
    .select(
      "id, full_name, phone, aadhaar_last4, addresses(latitude, longitude)",
    )
    .or(duplicateFilters.join(","))
    .limit(10);

  const directMatches =
    data?.map((row) => ({
      id: row.id,
      name: row.full_name,
      reason:
        row.phone === values.phone
          ? "Phone number match"
          : "Aadhaar last four match",
    })) ?? [];

  if (values.latitude == null || values.longitude == null) {
    return directMatches;
  }

  const { data: nearbyRows } = await supabase
    .from("farmers")
    .select("id, full_name, addresses(latitude, longitude)")
    .limit(100);

  const proximityMatches =
    nearbyRows
      ?.filter((row) => {
        const address = Array.isArray(row.addresses)
          ? row.addresses[0]
          : row.addresses;
        if (!address?.latitude || !address.longitude) return false;
        return (
          distanceMeters(
            { latitude: values.latitude!, longitude: values.longitude! },
            {
              latitude: Number(address.latitude),
              longitude: Number(address.longitude),
            },
          ) < 100
        );
      })
      .map((row) => ({
        id: row.id,
        name: row.full_name,
        reason: "GPS proximity under 100m",
      })) ?? [];

  return [...directMatches, ...proximityMatches];
}

async function uploadFiles(
  farmerId: string,
  values: FarmerFormValues,
  userId: string,
) {
  const supabase = createClient();
  const uploadedFiles: Array<{
    farmer_id: string;
    file_type: string;
    file_url: string;
    storage_path: string;
  }> = [];
  const uploadedPaths: string[] = [];

  try {
    for (const file of values.files) {
      if (
        !allowedAttachmentMimeTypes.includes(
          file.mimeType as (typeof allowedAttachmentMimeTypes)[number],
        )
      ) {
        throw new Error("Only JPEG, PNG, or WebP images can be uploaded.");
      }

      const blob = await dataUrlToBlob(file.dataUrl);
      const extension = extensionForMimeType(file.mimeType);
      const path = `${userId}/${farmerId}/${file.fileType}-${Date.now()}.${extension}`;
      const { error } = await supabase.storage
        .from("farmer-documents")
        .upload(path, blob, { contentType: file.mimeType, upsert: false });

      if (error) throw error;
      uploadedPaths.push(path);
      uploadedFiles.push({
        farmer_id: farmerId,
        file_type: file.fileType,
        file_url: path,
        storage_path: path,
      });
    }

    if (uploadedFiles.length > 0) {
      const { error } = await supabase
        .from("uploaded_files")
        .insert(uploadedFiles);
      if (error) throw error;
    }
  } catch (error) {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("farmer-documents").remove(uploadedPaths);
    }
    throw error;
  }
}

async function createWithRpc(values: FarmerFormValues) {
  const supabase = createClient();
  const payload: Partial<FarmerFormValues> = { ...values };
  delete payload.files;
  const { data, error } = await supabase.rpc("create_farmer_secure", {
    payload,
  } as never);

  if (error) throw error;
  return data as string;
}

async function syncChannelFields(farmerId: string, values: FarmerFormValues) {
  const supabase = createClient();
  const { error } = await supabase
    .from("farmers")
    .update({
      distributor_name: values.distributor_name || null,
      retailer_name: values.retailer_name || null,
    })
    .eq("id", farmerId);

  if (error) {
    console.warn("Farmer channel field update skipped", error);
  }
}

export async function submitFarmer(
  values: FarmerFormValues,
  options: SubmitFarmerOptions = {},
) {
  const { showDuplicateToast = true, showSuccessToast = true } = options;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in to save farmer records.");
  }

  const duplicates = await detectDuplicates(values);
  if (duplicates.length > 0 && showDuplicateToast) {
    toast.warning(
      `Possible duplicate: ${duplicates[0].name} (${duplicates[0].reason})`,
    );
  }

  let farmerId: string;
  try {
    farmerId = await createWithRpc(values);
  } catch (error) {
    throw new Error(
      `Could not save farmer record. ${getSubmitErrorMessage(error)}`,
    );
  }

  await syncChannelFields(farmerId, values);

  try {
    await uploadFiles(farmerId, values, user.id);
  } catch (error) {
    console.error("Farmer file upload failed", error);
    if (showSuccessToast) {
      toast.warning(
        `Farmer saved, but file upload failed: ${getSubmitErrorMessage(error)}`,
      );
    }
    return farmerId;
  }

  if (showSuccessToast) {
    toast.success("Farmer record uploaded successfully");
  }
  return farmerId;
}
