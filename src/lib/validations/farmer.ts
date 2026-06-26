import { z } from "zod";

export const allowedAttachmentFileTypes = [
  "farmer_photo",
  "aadhaar_front",
  "aadhaar_back",
  "land_photo",
  "crop_photo",
] as const;

export const allowedAttachmentMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const fileAttachmentSchema = z.object({
  dataUrl: z
    .string()
    .max(2_000_000, "Compressed image is too large")
    .regex(
      /^data:image\/(jpeg|png|webp);base64,/,
      "Attachment must be a compressed image data URL",
    ),
  fileName: z.string().trim().min(1).max(160),
  fileType: z.enum(allowedAttachmentFileTypes),
  mimeType: z.enum(allowedAttachmentMimeTypes),
});

const booleanField = z.preprocess(
  (value) => value === true || value === "true",
  z.boolean(),
);
const optionalText = z.string().trim().optional().default("");
const optionalAadhaar = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d{12}$/.test(value),
    "Aadhaar must be 12 digits",
  )
  .default("");
const optionalPincode = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d{6}$/.test(value),
    "Pincode must be 6 digits",
  )
  .default("");
const optionalCoordinate = (min: number, max: number) =>
  z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.coerce.number().min(min).max(max).nullable(),
  );
const defaultedNumber = (fallback: number, min: number, max: number) =>
  z.preprocess(
    (value) => (value === "" || value === undefined ? fallback : value),
    z.coerce.number().int().min(min).max(max),
  );
const requiredText = (message: string) => z.string().trim().min(1, message);

export const farmerFormSchema = z.object({
  full_name: z.string().trim().min(2, "Full name is required"),
  age: defaultedNumber(35, 18, 110),
  gender: optionalText,
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit Indian phone number"),
  alternate_phone: optionalText,
  aadhaar_number: optionalAadhaar,
  family_members: defaultedNumber(4, 1, 40),
  education: optionalText,
  state: requiredText("State is required"),
  district: requiredText("City / District is required"),
  distributor_name: optionalText,
  retailer_name: optionalText,
  tehsil: requiredText("Tehsil is required"),
  village: requiredText("Village is required"),
  pincode: optionalPincode,
  full_address: optionalText,
  latitude: optionalCoordinate(-90, 90),
  longitude: optionalCoordinate(-180, 180),
  land_size: z.preprocess(
    (value) => (value === "" || value === undefined ? 1 : value),
    z.coerce.number().positive(),
  ),
  land_unit: z.enum(["acre", "hectare"]),
  land_type: z.enum(["owned", "leased", "owned_and_leased"]),
  main_crops: z.array(z.string()).default([]),
  secondary_crops: z.array(z.string()).default([]),
  seasonal_crops: z.array(z.string()).default([]),
  annual_production_estimate: optionalText,
  irrigation_type: optionalText,
  water_source: optionalText,
  tractor_available: booleanField,
  tools_used: z.array(z.string()).default([]),
  machinery: z.array(z.string()).default([]),
  fertilizer_type: optionalText,
  seed_type: optionalText,
  problems: z.array(z.string()).default([]),
  custom_problem: optionalText,
  bank_account_available: booleanField,
  kcc_loan: booleanField,
  insurance: booleanField,
  government_scheme_usage: optionalText,
  files: z.array(fileAttachmentSchema).default([]),
});

export type FarmerFormValues = z.infer<typeof farmerFormSchema>;
export type FileAttachment = z.infer<typeof fileAttachmentSchema>;

export const defaultFarmerValues: FarmerFormValues = {
  full_name: "",
  age: 35,
  gender: "",
  phone: "",
  alternate_phone: "",
  aadhaar_number: "",
  family_members: 4,
  education: "",
  state: "",
  district: "",
  distributor_name: "",
  retailer_name: "",
  tehsil: "",
  village: "",
  pincode: "",
  full_address: "",
  latitude: null,
  longitude: null,
  land_size: 1,
  land_unit: "acre",
  land_type: "owned",
  main_crops: [],
  secondary_crops: [],
  seasonal_crops: [],
  annual_production_estimate: "",
  irrigation_type: "",
  water_source: "",
  tractor_available: false,
  tools_used: [],
  machinery: [],
  fertilizer_type: "",
  seed_type: "",
  problems: [],
  custom_problem: "",
  bank_account_available: true,
  kcc_loan: false,
  insurance: false,
  government_scheme_usage: "",
  files: [],
};
