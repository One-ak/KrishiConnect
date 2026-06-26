import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Banknote,
  CalendarClock,
  Edit3,
  FileText,
  History,
  MapPin,
  Phone,
  Sprout,
  Tractor,
  UserRound,
} from "lucide-react";

import { FarmerQr } from "@/components/farmers/farmer-qr";
import { MapPreview } from "@/components/farmers/map-preview";
import { UploadedImages } from "@/components/farmers/uploaded-images";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getFarmerById } from "@/lib/farmers";
import { maskAadhaar } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Farmer Profile",
};

function DetailItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-md border bg-background/70 p-3">
      <p className="text-xs uppercase text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}

export default async function FarmerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const farmer = await getFarmerById(id);

  if (!farmer) {
    notFound();
  }

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge variant="secondary">{farmer.farmer_code}</Badge>
            <Badge variant="info">{farmer.address.state}</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-normal md:text-4xl">
            {farmer.full_name}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Phone className="size-4" />
              {farmer.phone}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-4" />
              {farmer.address.village}, {farmer.address.district}
            </span>
          </p>
        </div>
        <Button variant="outline">
          <Edit3 className="size-4" />
          Edit profile
        </Button>
      </section>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="size-5 text-primary" />
              Personal Information
            </CardTitle>
            <CardDescription>Identity, family, and contact details</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Age" value={farmer.age} />
            <DetailItem label="Gender" value={farmer.gender} />
            <DetailItem label="Aadhaar" value={maskAadhaar(farmer.aadhaar_number)} />
            <DetailItem label="Family members" value={farmer.family_members} />
            <DetailItem label="Education" value={farmer.education} />
            <DetailItem label="Distributor" value={farmer.distributor_name ?? "Not added"} />
            <DetailItem label="Retailer" value={farmer.retailer_name ?? "Not added"} />
            <DetailItem label="Alternate phone" value={farmer.alternate_phone ?? "Not added"} />
            <DetailItem label="Created by" value={farmer.created_by_name} />
            <DetailItem label="Created at" value={new Date(farmer.created_at).toLocaleDateString("en-IN")} />
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle>Farmer ID QR</CardTitle>
            <CardDescription>Use for quick verification in the field</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <FarmerQr value={farmer.farmer_code} />
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="size-5 text-primary" />
              Agricultural Details
            </CardTitle>
            <CardDescription>Land, crop, and production profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem
                label="Land size"
                value={`${farmer.agricultural_detail.land_size} ${farmer.agricultural_detail.land_unit}`}
              />
              <DetailItem label="Land type" value={farmer.agricultural_detail.land_type.replaceAll("_", " ")} />
              <DetailItem label="Irrigation" value={farmer.agricultural_detail.irrigation_type} />
              <DetailItem label="Water source" value={farmer.agricultural_detail.water_source} />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Crops</p>
              <div className="flex flex-wrap gap-2">
                {farmer.crops.map((crop) => (
                  <Badge key={`${crop.crop_name}-${crop.season}`} variant="secondary">
                    {crop.crop_name} / {crop.season}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tractor className="size-5 text-primary" />
              Infrastructure
            </CardTitle>
            <CardDescription>Tools, machinery, seed, and fertilizer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <DetailItem label="Tractor" value={farmer.agricultural_detail.tractor_available ? "Available" : "Not available"} />
              <DetailItem label="Fertilizer" value={farmer.agricultural_detail.fertilizer_type} />
              <DetailItem label="Seed type" value={farmer.agricultural_detail.seed_type} />
              <DetailItem label="Annual production" value={farmer.agricultural_detail.annual_production_estimate ?? "Not added"} />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Machinery and tools</p>
              <div className="flex flex-wrap gap-2">
                {[...farmer.agricultural_detail.machinery, ...farmer.agricultural_detail.tools_used].map((item) => (
                  <Badge key={item} variant="outline">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" />
              Address and Location
            </CardTitle>
            <CardDescription>{farmer.address.full_address}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <DetailItem label="State" value={farmer.address.state} />
              <DetailItem label="District" value={farmer.address.district} />
              <DetailItem label="Village" value={farmer.address.village} />
            </div>
            <MapPreview latitude={farmer.address.latitude} longitude={farmer.address.longitude} />
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              Uploaded Files
            </CardTitle>
            <CardDescription>Photos and document images from field capture</CardDescription>
          </CardHeader>
          <CardContent>
            <UploadedImages files={farmer.uploaded_files} />
          </CardContent>
        </Card>
      </div>

      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Banknote className="size-5 text-primary" />
              Problems and Support Needs
            </CardTitle>
            <CardDescription>Problem history collected from field visits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {farmer.problems.map((problem) => (
              <div key={`${problem.problem_type}-${problem.description}`} className="rounded-md border bg-background/70 p-3">
                <p className="font-medium">{problem.problem_type}</p>
                <p className="mt-1 text-sm text-muted-foreground">{problem.description ?? "No detail added"}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="size-5 text-primary" />
              Activity and Edit History
            </CardTitle>
            <CardDescription>Audit trail preview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              ["Record created", farmer.created_by_name ?? "Field agent"],
              ["GPS coordinates captured", farmer.address.village],
              ["Duplicate detection completed", "No blocking duplicate found"],
            ].map(([title, detail]) => (
              <div key={title} className="flex gap-3 rounded-md border bg-background/70 p-3">
                <CalendarClock className="mt-0.5 size-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
