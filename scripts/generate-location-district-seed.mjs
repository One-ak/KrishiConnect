#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const inputPath = process.argv[2] ?? "/tmp/LGD_Districts.geojson";
const outputPath =
  process.argv[3] ?? "supabase/location-district-master-seed.sql";

const stateAliases = {
  "ANDAMAN & NICOBAR": "Andaman and Nicobar Islands",
  "ANDHRA PRADESH": "Andhra Pradesh",
  "ARUNACHAL PRADESH": "Arunachal Pradesh",
  ASSAM: "Assam",
  BIHAR: "Bihar",
  CHANDIGARH: "Chandigarh",
  CHHATTISGARH: "Chhattisgarh",
  "DADRA,NAGAR HAVELI,DAMAN & DIU":
    "Dadra and Nagar Haveli and Daman and Diu",
  DELHI: "Delhi",
  GOA: "Goa",
  GUJARAT: "Gujarat",
  HARYANA: "Haryana",
  "HIMACHAL PRADESH": "Himachal Pradesh",
  "JAMMU & KASHMIR": "Jammu and Kashmir",
  JHARKHAND: "Jharkhand",
  KARNATAKA: "Karnataka",
  KERALA: "Kerala",
  LADAKH: "Ladakh",
  LAKSHADWEEP: "Lakshadweep",
  "MADHYA PRADESH": "Madhya Pradesh",
  MAHARASHTRA: "Maharashtra",
  MANIPUR: "Manipur",
  MEGHALAYA: "Meghalaya",
  MIZORAM: "Mizoram",
  NAGALAND: "Nagaland",
  ODISHA: "Odisha",
  PUDUCHERRY: "Puducherry",
  PUNJAB: "Punjab",
  RAJASTHAN: "Rajasthan",
  SIKKIM: "Sikkim",
  "TAMIL NADU": "Tamil Nadu",
  TELANGANA: "Telangana",
  TRIPURA: "Tripura",
  "UTTAR PRADESH": "Uttar Pradesh",
  UTTARAKHAND: "Uttarakhand",
  "WEST BENGAL": "West Bengal",
};

const stateHindiNames = {
  "Andaman and Nicobar Islands": "अंडमान और निकोबार द्वीपसमूह",
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  Assam: "असम",
  Bihar: "बिहार",
  Chandigarh: "चंडीगढ़",
  Chhattisgarh: "छत्तीसगढ़",
  "Dadra and Nagar Haveli and Daman and Diu":
    "दादरा और नगर हवेली और दमन और दीव",
  Delhi: "दिल्ली",
  Goa: "गोवा",
  Gujarat: "गुजरात",
  Haryana: "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jammu and Kashmir": "जम्मू और कश्मीर",
  Jharkhand: "झारखंड",
  Karnataka: "कर्नाटक",
  Kerala: "केरल",
  Ladakh: "लद्दाख",
  Lakshadweep: "लक्षद्वीप",
  "Madhya Pradesh": "मध्य प्रदेश",
  Maharashtra: "महाराष्ट्र",
  Manipur: "मणिपुर",
  Meghalaya: "मेघालय",
  Mizoram: "मिजोरम",
  Nagaland: "नागालैंड",
  Odisha: "ओडिशा",
  Puducherry: "पुदुच्चेरी",
  Punjab: "पंजाब",
  Rajasthan: "राजस्थान",
  Sikkim: "सिक्किम",
  "Tamil Nadu": "तमिलनाडु",
  Telangana: "तेलंगाना",
  Tripura: "त्रिपुरा",
  "Uttar Pradesh": "उत्तर प्रदेश",
  Uttarakhand: "उत्तराखंड",
  "West Bengal": "पश्चिम बंगाल",
};

const districtAliases = {
  Ahmadabad: "Ahmedabad",
  "East Singhbum": "East Singhbhum",
  "Itanagar capital complex": "Itanagar Capital",
  "Kamrup Metro": "Kamrup Metropolitan",
  "Lakshadweep District": "Lakshadweep",
  "Leh Ladakh": "Leh",
  Pondicherry: "Puducherry",
  "South Andamans": "South Andaman",
  Visakhapatanam: "Visakhapatnam",
};

const delhiDistrictAliases = new Set([
  "Central",
  "East",
  "North",
  "North East",
  "North West",
  "South",
  "South East",
  "South West",
  "West",
]);

function clean(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function parseNumber(value) {
  const cleaned = clean(value);
  if (!cleaned) return null;

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function sql(value) {
  if (value == null) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function normaliseState(value) {
  const raw = clean(value).toUpperCase();
  return stateAliases[raw] ?? clean(value);
}

function normaliseDistrict(value, state) {
  const district = clean(value);
  if (state === "Delhi" && delhiDistrictAliases.has(district)) {
    return `${district} Delhi`;
  }

  return districtAliases[district] ?? district;
}

const resolvedInputPath = path.resolve(inputPath);
if (!fs.existsSync(resolvedInputPath)) {
  console.error(`GeoJSON file not found: ${resolvedInputPath}`);
  process.exit(1);
}

const featureCollection = JSON.parse(fs.readFileSync(resolvedInputPath, "utf8"));
const rowsByKey = new Map();

for (const feature of featureCollection.features ?? []) {
  const properties = feature.properties ?? {};
  const state = normaliseState(properties.stname);
  const district = normaliseDistrict(properties.dtname ?? properties.Dist, state);

  if (!state || !district) continue;

  rowsByKey.set(`${state}\u0000${district}`, {
    state_code: parseNumber(properties.state_lgd ?? properties.stcode11),
    state,
    state_hi: stateHindiNames[state] ?? state,
    district_code: parseNumber(properties.dist_lgd ?? properties.dtcode11),
    district,
  });
}

const rows = [...rowsByKey.values()].sort(
  (a, b) =>
    a.state.localeCompare(b.state) || a.district.localeCompare(b.district),
);

const values = rows
  .map(
    (row) =>
      `  (${row.state_code ?? "null"}, ${sql(row.state)}, ${sql(row.state_hi)}, ${row.district_code ?? "null"}, ${sql(row.district)})`,
  )
  .join(",\n");

const contents = `-- Full India State -> City/District seed for KrishiConnect.
-- Source: Bharatlas LGD Districts (2024), derived from India's Local Government Directory.
-- Dataset: https://bharatlas.com/view/lgd_districts
-- Rows: ${rows.length}

insert into public.location_district_master (
  state_code,
  state,
  state_hi,
  district_code,
  district
)
values
${values}
on conflict (state, district) do update set
  state_code = excluded.state_code,
  state_hi = excluded.state_hi,
  district_code = excluded.district_code;
`;

const resolvedOutputPath = path.resolve(outputPath);
fs.mkdirSync(path.dirname(resolvedOutputPath), { recursive: true });
fs.writeFileSync(resolvedOutputPath, contents);

console.log(
  `Wrote ${rows.length.toLocaleString()} state/city-district rows to ${resolvedOutputPath}`,
);
