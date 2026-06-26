"use client";

import { FileImage } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import type { UploadedFile } from "@/lib/types";

type DisplayFile = UploadedFile & {
  url: string;
};

export function UploadedImages({ files }: { files: UploadedFile[] }) {
  const [displayFiles, setDisplayFiles] = useState<DisplayFile[]>([]);

  useEffect(() => {
    async function resolveFiles() {
      if (files.length === 0) return;
      try {
        const supabase = createClient();
        const resolved = await Promise.all(
          files.map(async (file) => {
            if (file.file_url.startsWith("http") || file.file_url.startsWith("data:")) {
              return { ...file, url: file.file_url };
            }
            const { data } = await supabase.storage
              .from("farmer-documents")
              .createSignedUrl(file.file_url, 60 * 10);
            return { ...file, url: data?.signedUrl ?? "" };
          }),
        );
        setDisplayFiles(resolved.filter((file) => file.url));
      } catch {
        setDisplayFiles([]);
      }
    }

    void resolveFiles();
  }, [files]);

  if (files.length === 0) {
    return (
      <div className="rounded-md border bg-background/70 p-5 text-sm text-muted-foreground">
        No uploaded images yet.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(displayFiles.length ? displayFiles : files.map((file) => ({ ...file, url: "" }))).map(
        (file) => (
          <div key={`${file.file_type}-${file.file_url}`} className="rounded-md border bg-background/70 p-3">
            <p className="mb-2 text-sm font-medium capitalize">{file.file_type.replaceAll("_", " ")}</p>
            {file.url ? (
              <div className="relative h-40 overflow-hidden rounded-md">
                <Image alt={file.file_type} className="object-cover" fill src={file.url} />
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <FileImage className="size-6" />
              </div>
            )}
          </div>
        ),
      )}
    </div>
  );
}
