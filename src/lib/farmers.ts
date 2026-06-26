import { buildDemoSummary, demoFarmers } from "@/lib/data/mock";
import { isDemoModeEnabled, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type {
  CropDetail,
  DashboardSummary,
  FarmerProblem,
  FarmerRecord,
} from "@/lib/types";

type FarmerRow = Record<string, unknown> & {
  id: string;
  farmer_code: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  alternate_phone: string | null;
  aadhaar_last4: string | null;
  family_members: number;
  education: string;
  distributor_name: string | null;
  retailer_name: string | null;
  created_by: string;
  created_at: string;
  users?: { full_name: string } | null;
  addresses?: Record<string, unknown>[] | Record<string, unknown> | null;
  agricultural_details?:
    | Record<string, unknown>[]
    | Record<string, unknown>
    | null;
  crops?: CropDetail[] | null;
  farmer_problems?: FarmerProblem[] | null;
  uploaded_files?: Array<{ file_type: string; file_url: string }> | null;
};

function firstRelation<T>(value: T[] | T | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function mapFarmer(row: FarmerRow): FarmerRecord {
  const address = firstRelation(row.addresses);
  const agriculture = firstRelation(row.agricultural_details);

  return {
    id: row.id,
    farmer_code: row.farmer_code,
    full_name: row.full_name,
    age: row.age,
    gender: row.gender,
    phone: row.phone,
    alternate_phone: row.alternate_phone,
    aadhaar_number: row.aadhaar_last4 ? `********${row.aadhaar_last4}` : null,
    family_members: row.family_members,
    education: row.education,
    distributor_name: row.distributor_name,
    retailer_name: row.retailer_name,
    created_by: row.created_by,
    created_by_name: row.users?.full_name ?? "Field agent",
    created_at: row.created_at,
    address: {
      state: String(address?.state ?? ""),
      district: String(address?.district ?? ""),
      tehsil: String(address?.tehsil ?? ""),
      village: String(address?.village ?? ""),
      pincode: String(address?.pincode ?? ""),
      full_address: String(address?.full_address ?? ""),
      latitude: typeof address?.latitude === "number" ? address.latitude : null,
      longitude:
        typeof address?.longitude === "number" ? address.longitude : null,
    },
    agricultural_detail: {
      land_size: Number(agriculture?.land_size ?? 0),
      land_unit: agriculture?.land_unit === "hectare" ? "hectare" : "acre",
      land_type:
        agriculture?.land_type === "leased"
          ? "leased"
          : agriculture?.land_type === "owned_and_leased"
            ? "owned_and_leased"
            : "owned",
      irrigation_type: String(agriculture?.irrigation_type ?? ""),
      water_source: String(agriculture?.water_source ?? ""),
      machinery: asStringArray(agriculture?.machinery),
      fertilizer_type: String(agriculture?.fertilizer_type ?? ""),
      seed_type: String(agriculture?.seed_type ?? ""),
      tools_used: asStringArray(agriculture?.tools_used),
      tractor_available: Boolean(agriculture?.tractor_available),
      annual_production_estimate: agriculture?.annual_production_estimate
        ? String(agriculture.annual_production_estimate)
        : null,
    },
    crops: row.crops ?? [],
    problems: row.farmer_problems ?? [],
    uploaded_files: row.uploaded_files ?? [],
  };
}

const farmerSelect = `
  *,
  users:created_by(full_name),
  addresses(*),
  agricultural_details(*),
  crops(crop_name, season, production_estimate),
  farmer_problems(problem_type, description),
  uploaded_files(file_type, file_url)
`;

export async function getFarmers(): Promise<FarmerRecord[]> {
  if (!isSupabaseConfigured()) {
    return isDemoModeEnabled() ? demoFarmers : [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("farmers")
    .select(farmerSelect)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return isDemoModeEnabled() ? demoFarmers : [];
  }

  return (data as unknown as FarmerRow[]).map(mapFarmer);
}

export async function getFarmerById(id: string): Promise<FarmerRecord | null> {
  if (!isSupabaseConfigured()) {
    if (!isDemoModeEnabled()) {
      return null;
    }

    return (
      demoFarmers.find((farmer) => farmer.id === id) ?? demoFarmers[0] ?? null
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("farmers")
    .select(farmerSelect)
    .eq("id", id)
    .single();

  if (error || !data) {
    return null;
  }

  return mapFarmer(data as unknown as FarmerRow);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const farmers = await getFarmers();
  return buildDemoSummary(farmers);
}
