import { toast } from "sonner";

import type { FarmerFormValues } from "@/lib/validations/farmer";

const queueKey = "krishiconnect-pending-farmers";
const draftKey = "krishiconnect-farmer-draft";
const maxPendingAgeMs = 7 * 24 * 60 * 60 * 1000;

export type PendingSubmission = {
  id: string;
  payload: FarmerFormValues;
  createdAt: string;
  attempts: number;
};

function readQueue(): PendingSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const items = JSON.parse(
      window.localStorage.getItem(queueKey) ?? "[]",
    ) as PendingSubmission[];
    const now = Date.now();

    return items.filter((item) => {
      const createdAt = Date.parse(item.createdAt);
      return Number.isFinite(createdAt) && now - createdAt <= maxPendingAgeMs;
    });
  } catch {
    return [];
  }
}

function writeQueue(items: PendingSubmission[]) {
  try {
    window.localStorage.setItem(queueKey, JSON.stringify(items));
    window.dispatchEvent(new Event("krishiconnect-queue-changed"));
  } catch {
    toast.error(
      "Could not save offline data on this device. Remove images or sync pending records first.",
    );
    throw new Error("Offline storage quota exceeded.");
  }
}

function submissionKey(payload: FarmerFormValues) {
  const aadhaar = payload.aadhaar_number?.replace(/\D/g, "");
  const phone = payload.phone?.replace(/\D/g, "");
  return aadhaar || phone || `${payload.full_name}-${payload.village}`.toLowerCase();
}

export function saveDraft(values: FarmerFormValues) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      draftKey,
      JSON.stringify({ ...values, aadhaar_number: "", files: [] }),
    );
  } catch {
    // Draft autosave is best-effort; explicit offline queueing reports errors.
  }
}

export function loadDraft(): FarmerFormValues | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(draftKey);
    const draft = raw ? (JSON.parse(raw) as FarmerFormValues) : null;
    return draft ? { ...draft, aadhaar_number: "", files: [] } : null;
  } catch {
    return null;
  }
}

export function clearDraft() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(draftKey);
}

export function enqueueSubmission(payload: FarmerFormValues) {
  const items = readQueue();
  const key = submissionKey(payload);
  const existing = items.find((item) => submissionKey(item.payload) === key);

  if (existing) {
    toast.info("This farmer is already waiting to sync.");
    return existing;
  }

  const item: PendingSubmission = {
    id: crypto.randomUUID(),
    payload,
    createdAt: new Date().toISOString(),
    attempts: 0,
  };
  writeQueue([item, ...items]);
  toast.warning("Saved offline. It will sync when internet returns.");
  return item;
}

export function getPendingSubmissions() {
  return readQueue();
}

export function removePendingSubmission(id: string) {
  writeQueue(readQueue().filter((item) => item.id !== id));
}

export function bumpPendingAttempt(id: string) {
  writeQueue(
    readQueue().map((item) =>
      item.id === id ? { ...item, attempts: item.attempts + 1 } : item,
    ),
  );
}
