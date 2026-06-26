import type { DashboardSummary, FarmerRecord } from "@/lib/types";

export const demoUsers = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    role: "admin",
    full_name: "Aarav Sharma",
    phone: "+91 98765 43210",
    assigned_region: "All India",
    approval_status: "approved",
    approved_by: null,
    approved_at: "2026-01-02T09:00:00.000Z",
    created_at: "2026-01-02T09:00:00.000Z",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    role: "field_agent",
    full_name: "Meera Patil",
    phone: "+91 98765 43211",
    assigned_region: "Maharashtra / Pune",
    approval_status: "approved",
    approved_by: "00000000-0000-4000-8000-000000000001",
    approved_at: "2026-01-04T09:00:00.000Z",
    created_at: "2026-01-04T09:00:00.000Z",
  },
] as const;

export const demoFarmers: FarmerRecord[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    farmer_code: "KC-MA-PUN-840221",
    full_name: "Ramesh Jadhav",
    age: 46,
    gender: "Male",
    phone: "9876543210",
    alternate_phone: "9876543211",
    aadhaar_number: "123412341234",
    family_members: 5,
    education: "Secondary",
    distributor_name: "Sahyadri Agro Distributors",
    retailer_name: "Manchar Krishi Kendra",
    created_by: demoUsers[1].id,
    created_by_name: "Meera Patil",
    created_at: new Date().toISOString(),
    address: {
      state: "Maharashtra",
      district: "Pune",
      tehsil: "Junnar",
      village: "Manchar",
      pincode: "410503",
      full_address: "Near gram panchayat office, Manchar",
      latitude: 19.0042,
      longitude: 73.9435,
    },
    agricultural_detail: {
      land_size: 4.5,
      land_unit: "acre",
      land_type: "owned",
      irrigation_type: "Drip irrigation",
      water_source: "Borewell",
      machinery: ["Tractor", "Pump set"],
      fertilizer_type: "Mixed",
      seed_type: "Certified",
      tools_used: ["Sprayer", "Drip kit", "Manual tools"],
      tractor_available: true,
      annual_production_estimate: "42 quintals",
    },
    crops: [
      {
        crop_name: "Sugarcane",
        season: "Annual",
        production_estimate: "38 tonnes",
      },
      {
        crop_name: "Onion",
        season: "Rabi",
        production_estimate: "80 quintals",
      },
    ],
    problems: [
      {
        problem_type: "Water shortage",
        description: "Summer borewell yield is low.",
      },
      {
        problem_type: "Low market price",
        description: "Onion prices fluctuate heavily.",
      },
    ],
    uploaded_files: [],
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    farmer_code: "KC-PU-LUD-922019",
    full_name: "Gurpreet Singh",
    age: 39,
    gender: "Male",
    phone: "9876543212",
    alternate_phone: null,
    aadhaar_number: "223412341234",
    family_members: 6,
    education: "Higher secondary",
    distributor_name: "Punjab Agro Traders",
    retailer_name: "Jagraon Kisan Store",
    created_by: demoUsers[1].id,
    created_by_name: "Meera Patil",
    created_at: "2026-05-19T10:30:00.000Z",
    address: {
      state: "Punjab",
      district: "Ludhiana",
      tehsil: "Khanna",
      village: "Jagraon",
      pincode: "142026",
      full_address: "Ward 2, village road, Jagraon",
      latitude: 30.7873,
      longitude: 75.4732,
    },
    agricultural_detail: {
      land_size: 8,
      land_unit: "acre",
      land_type: "owned_and_leased",
      irrigation_type: "Tube well",
      water_source: "Borewell",
      machinery: ["Tractor", "Harvester", "Cultivator"],
      fertilizer_type: "Chemical",
      seed_type: "Hybrid",
      tools_used: ["Seed drill", "Harvester", "Sprayer"],
      tractor_available: true,
      annual_production_estimate: "120 quintals",
    },
    crops: [
      {
        crop_name: "Wheat",
        season: "Rabi",
        production_estimate: "90 quintals",
      },
      {
        crop_name: "Rice",
        season: "Kharif",
        production_estimate: "110 quintals",
      },
    ],
    problems: [{ problem_type: "Fertilizer cost", description: null }],
    uploaded_files: [],
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    farmer_code: "KC-KA-MAN-112203",
    full_name: "Lakshmi Gowda",
    age: 52,
    gender: "Female",
    phone: "9876543213",
    alternate_phone: "9876543214",
    aadhaar_number: "323412341234",
    family_members: 4,
    education: "Primary",
    distributor_name: "Cauvery Agro Distributors",
    retailer_name: "Pandavapura Krishi Store",
    created_by: demoUsers[1].id,
    created_by_name: "Meera Patil",
    created_at: "2026-05-18T06:45:00.000Z",
    address: {
      state: "Karnataka",
      district: "Mandya",
      tehsil: "Maddur",
      village: "Pandavapura",
      pincode: "571434",
      full_address: "Canal road, Pandavapura",
      latitude: 12.5008,
      longitude: 76.6739,
    },
    agricultural_detail: {
      land_size: 2.8,
      land_unit: "hectare",
      land_type: "leased",
      irrigation_type: "Canal",
      water_source: "Canal",
      machinery: ["Pump set"],
      fertilizer_type: "Organic",
      seed_type: "Local",
      tools_used: ["Manual tools", "Sprayer"],
      tractor_available: false,
      annual_production_estimate: "64 quintals",
    },
    crops: [
      {
        crop_name: "Rice",
        season: "Kharif",
        production_estimate: "62 quintals",
      },
      {
        crop_name: "Sugarcane",
        season: "Annual",
        production_estimate: "24 tonnes",
      },
    ],
    problems: [
      {
        problem_type: "Transportation problems",
        description: "Nearest mandi is far.",
      },
    ],
    uploaded_files: [],
  },
];

export function buildDemoSummary(farmers = demoFarmers): DashboardSummary {
  const unique = (selector: (farmer: FarmerRecord) => string) =>
    new Set(farmers.map(selector)).size;

  const tally = (items: string[]) =>
    Object.entries(
      items.filter(Boolean).reduce<Record<string, number>>((acc, item) => {
        acc[item] = (acc[item] ?? 0) + 1;
        return acc;
      }, {}),
    ).map(([name, value]) => ({ name, value }));

  return {
    totalFarmers: farmers.length,
    totalVillages: unique((farmer) => farmer.address.village),
    totalDistricts: unique((farmer) => farmer.address.district),
    totalFieldAgents: 14,
    farmersAddedToday: 8,
    totalVisits: 126,
    pendingUploads: 3,
    syncedOffline: 42,
    cropStats: tally(
      farmers.flatMap((farmer) => farmer.crops.map((crop) => crop.crop_name)),
    ),
    stateStats: tally(farmers.map((farmer) => farmer.address.state)),
    irrigationStats: tally(
      farmers.map((farmer) => farmer.agricultural_detail.irrigation_type),
    ),
    recentFarmers: farmers.slice(0, 5),
  };
}
