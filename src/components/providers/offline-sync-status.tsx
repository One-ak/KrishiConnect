"use client";

import { CloudOff, RefreshCw, Wifi } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import {
  bumpPendingAttempt,
  getPendingSubmissions,
  removePendingSubmission,
} from "@/lib/offline/queue";
import { submitFarmer } from "@/lib/farmer-submit";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineSyncStatus() {
  const online = useOnlineStatus();
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const syncingRef = useRef(false);
  const failureToastShownRef = useRef(false);

  useEffect(() => {
    const refresh = () => setPending(getPendingSubmissions().length);
    refresh();
    window.addEventListener("krishiconnect-queue-changed", refresh);
    return () => window.removeEventListener("krishiconnect-queue-changed", refresh);
  }, []);

  useEffect(() => {
    if (!online || pending === 0 || syncingRef.current) return;
    let cancelled = false;

    async function sync() {
      const submissions = getPendingSubmissions();
      if (submissions.length === 0) return;

      syncingRef.current = true;
      setSyncing(true);
      let synced = 0;
      let failed = 0;

      for (const item of submissions) {
        try {
          await submitFarmer(item.payload, {
            showDuplicateToast: false,
            showSuccessToast: false,
          });
          removePendingSubmission(item.id);
          synced += 1;
        } catch (error) {
          console.error("Offline sync failed", error);
          failed += 1;
          bumpPendingAttempt(item.id);
        }
      }

      if (cancelled) return;

      const remaining = getPendingSubmissions().length;
      setPending(remaining);
      setSyncing(false);
      syncingRef.current = false;

      if (synced > 0 && remaining === 0) {
        failureToastShownRef.current = false;
        toast.success("Offline sync complete");
      } else if (synced > 0) {
        failureToastShownRef.current = false;
        toast.warning(`${synced} offline record synced. ${remaining} still pending.`);
      } else if (failed > 0 && !failureToastShownRef.current) {
        failureToastShownRef.current = true;
        toast.error("Offline sync failed. Pending records will retry later.");
      }
    }

    void sync();
    return () => {
      cancelled = true;
    };
  }, [online, pending]);

  useEffect(() => {
    if (pending === 0) {
      failureToastShownRef.current = false;
    }
  }, [pending]);

  if (!online) {
    return (
      <Badge variant="warning">
        <CloudOff className="mr-1 size-3" />
        Offline {pending ? `(${pending})` : ""}
      </Badge>
    );
  }

  if (syncing) {
    return (
      <Badge variant="info">
        <RefreshCw className="mr-1 size-3 animate-spin" />
        Syncing
      </Badge>
    );
  }

  return (
    <Badge variant="secondary">
      <Wifi className="mr-1 size-3" />
      Online {pending ? `(${pending} pending)` : ""}
    </Badge>
  );
}
