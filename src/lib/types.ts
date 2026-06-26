export type UserRole = "admin" | "field_agent";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export type AppUser = {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string | null;
  assigned_region: string | null;
  approval_status: ApprovalStatus;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
};

export type CropDetail = {
  crop_name: string;
  season: string;
  production_estimate: string | null;
};

export type FarmerProblem = {
  problem_type: string;
  description?: string | null;
};

export type UploadedFile = {
  file_type: string;
  file_url: string;
};

export type FarmerRecord = {
  id: string;
  farmer_code: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  alternate_phone?: string | null;
  aadhaar_number?: string | null;
  family_members: number;
  education: string;
  distributor_name?: string | null;
  retailer_name?: string | null;
  created_by: string;
  created_at: string;
  created_by_name?: string;
  address: {
    state: string;
    district: string;
    tehsil: string;
    village: string;
    pincode: string;
    full_address: string;
    latitude: number | null;
    longitude: number | null;
  };
  agricultural_detail: {
    land_size: number;
    land_unit: "acre" | "hectare";
    land_type: "owned" | "leased" | "owned_and_leased";
    irrigation_type: string;
    water_source: string;
    machinery: string[];
    fertilizer_type: string;
    seed_type: string;
    tools_used: string[];
    tractor_available: boolean;
    annual_production_estimate: string | null;
  };
  crops: CropDetail[];
  problems: FarmerProblem[];
  uploaded_files: UploadedFile[];
};

export type DashboardSummary = {
  totalFarmers: number;
  totalVillages: number;
  totalDistricts: number;
  totalFieldAgents: number;
  farmersAddedToday: number;
  totalVisits: number;
  pendingUploads: number;
  syncedOffline: number;
  cropStats: Array<{ name: string; value: number }>;
  stateStats: Array<{ name: string; value: number }>;
  irrigationStats: Array<{ name: string; value: number }>;
  recentFarmers: FarmerRecord[];
};
