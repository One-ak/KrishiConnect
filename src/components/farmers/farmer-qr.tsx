"use client";

import QRCode from "qrcode";
import Image from "next/image";
import { useEffect, useState } from "react";

export function FarmerQr({ value }: { value: string }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(value, {
      margin: 1,
      width: 160,
      color: {
        dark: "#166534",
        light: "#ffffff",
      },
    }).then(setSrc);
  }, [value]);

  if (!src) {
    return <div className="size-40 animate-pulse rounded-md bg-muted" />;
  }

  return (
    <Image
      alt={`QR code for ${value}`}
      className="rounded-md border bg-white p-2"
      height={160}
      src={src}
      width={160}
    />
  );
}
