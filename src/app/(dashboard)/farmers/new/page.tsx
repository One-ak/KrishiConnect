import type { Metadata } from "next";

import { FarmerRegistrationForm } from "@/components/farmers/farmer-registration-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Register Farmer",
};

export default function NewFarmerPage() {
  return (
    <div className="min-w-0 space-y-6">
      <section>
        <Badge variant="secondary">Form-first workflow</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal md:text-4xl">
          Register Farmer
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Capture identity, land, crop, infrastructure, problems, financial, GPS, and image data in
          one resilient multi-step flow.
        </p>
      </section>
      <FarmerRegistrationForm />
    </div>
  );
}
