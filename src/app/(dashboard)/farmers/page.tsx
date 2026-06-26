import type { Metadata } from "next";

import { FarmerDirectory } from "@/components/farmers/farmer-directory";
import { LocalizedText } from "@/components/layout/localized-text";
import { Badge } from "@/components/ui/badge";
import { getFarmers } from "@/lib/farmers";

export const metadata: Metadata = {
  title: "Farmers",
};

export default async function FarmersPage() {
  const farmers = await getFarmers();

  return (
    <div className="min-w-0 space-y-6">
      <section>
        <Badge variant="secondary">
          <LocalizedText id="scaleBadge" />
        </Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal md:text-4xl">
          <LocalizedText id="farmerRecords" />
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <LocalizedText id="farmerRecordsIntro" />
        </p>
      </section>
      <FarmerDirectory farmers={farmers} />
    </div>
  );
}
