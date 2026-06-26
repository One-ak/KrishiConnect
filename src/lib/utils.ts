import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number | null | undefined) {
  return new Intl.NumberFormat("en-IN").format(value ?? 0);
}

export function formatPercent(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 1,
    style: "percent",
  }).format(value);
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function maskAadhaar(value?: string | null) {
  if (!value) return "Not added";
  const digits = value.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `XXXX XXXX ${digits.slice(-4)}`;
}

export function farmerCodeFromParts(state: string, district: string, idSeed: string) {
  const statePart = state.slice(0, 2).toUpperCase().padEnd(2, "X");
  const districtPart = district.slice(0, 3).toUpperCase().padEnd(3, "X");
  const tail = idSeed.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
  return `KC-${statePart}-${districtPart}-${tail || Date.now().toString().slice(-6)}`;
}
