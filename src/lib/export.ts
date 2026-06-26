import type { FarmerRecord } from "@/lib/types";

const formulaPrefixPattern = /^[\s]*[=+\-@]/;

export function escapeSpreadsheetValue(value: unknown) {
  const text = String(value ?? "");
  return formulaPrefixPattern.test(text) ? `'${text}` : text;
}

export function escapeSpreadsheetRow<T extends Record<string, unknown>>(row: T) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      typeof value === "number" ? value : escapeSpreadsheetValue(value),
    ]),
  ) as T;
}

export function flattenFarmers(farmers: FarmerRecord[]) {
  return farmers.map((farmer) => ({
    "Farmer Code": farmer.farmer_code,
    Name: farmer.full_name,
    Age: farmer.age,
    Gender: farmer.gender,
    Phone: farmer.phone,
    "Alternate Phone": farmer.alternate_phone ?? "",
    Aadhaar: farmer.aadhaar_number ?? "",
    "Family Members": farmer.family_members,
    Education: farmer.education,
    Distributor: farmer.distributor_name ?? "",
    Retailer: farmer.retailer_name ?? "",
    State: farmer.address.state,
    District: farmer.address.district,
    Tehsil: farmer.address.tehsil,
    Village: farmer.address.village,
    Pincode: farmer.address.pincode,
    "Land Size": farmer.agricultural_detail.land_size,
    "Land Unit": farmer.agricultural_detail.land_unit,
    "Land Type": farmer.agricultural_detail.land_type,
    Crops: farmer.crops.map((crop) => crop.crop_name).join(", "),
    "Irrigation Type": farmer.agricultural_detail.irrigation_type,
    Problems: farmer.problems.map((problem) => problem.problem_type).join(", "),
    "Field Agent": farmer.created_by_name ?? "",
    "Date Added": farmer.created_at,
  }));
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
