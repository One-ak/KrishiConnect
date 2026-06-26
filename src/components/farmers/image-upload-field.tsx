"use client";

import { Camera, ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { compressImageToAttachment } from "@/lib/image-compression";
import type { FileAttachment } from "@/lib/validations/farmer";

export const uploadSlots: Array<{
  type: FileAttachment["fileType"];
  label: string;
}> = [
  { type: "farmer_photo", label: "Farmer Photo" },
  { type: "aadhaar_front", label: "Aadhaar Front" },
  { type: "aadhaar_back", label: "Aadhaar Back" },
  { type: "land_photo", label: "Land Photo" },
  { type: "crop_photo", label: "Crop Photo" },
];

export function ImageUploadField({
  attachments,
  onChange,
}: {
  attachments: FileAttachment[];
  onChange: (attachments: FileAttachment[]) => void;
}) {
  const [busySlot, setBusySlot] = useState<string | null>(null);

  async function handleFile(fileType: FileAttachment["fileType"], file?: File) {
    if (!file) return;
    setBusySlot(fileType);
    try {
      const attachment = await compressImageToAttachment(file, fileType);
      onChange([
        ...attachments.filter((item) => item.fileType !== fileType),
        attachment,
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setBusySlot(null);
    }
  }

  function remove(fileType: FileAttachment["fileType"]) {
    onChange(attachments.filter((item) => item.fileType !== fileType));
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {uploadSlots.map((slot) => {
        const attachment = attachments.find((item) => item.fileType === slot.type);
        return (
          <div key={slot.type} className="rounded-md border bg-background/70 p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Label>{slot.label}</Label>
              {attachment ? (
                <Button size="icon" type="button" variant="ghost" onClick={() => remove(slot.type)}>
                  <X className="size-4" />
                </Button>
              ) : null}
            </div>
            {attachment ? (
              <div className="relative h-36 overflow-hidden rounded-md border">
                <Image
                  alt={slot.label}
                  className="object-cover"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  src={attachment.dataUrl}
                />
              </div>
            ) : (
              <label className="flex h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed bg-muted/50 text-sm text-muted-foreground transition hover:bg-muted">
                {slot.type.includes("photo") ? <Camera className="size-5" /> : <ImagePlus className="size-5" />}
                {busySlot === slot.type ? "Compressing..." : "Tap to capture or upload"}
                <input
                  accept="image/*"
                  capture={slot.type === "farmer_photo" || slot.type === "crop_photo" ? "environment" : undefined}
                  className="sr-only"
                  type="file"
                  onChange={(event) => handleFile(slot.type, event.target.files?.[0])}
                />
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}
