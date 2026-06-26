#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { parse } from "@fast-csv/parse";
import { createClient } from "@supabase/supabase-js";

const inputPath = process.argv[2];
const chunkSize = Number(process.env.LOCATION_IMPORT_CHUNK_SIZE ?? 1000);
const supabaseUrl =
  process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!inputPath) {
  console.error("Usage: npm run locations:import -- /path/to/lgd-villages.csv");
  process.exit(1);
}

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.",
  );
  process.exit(1);
}

const resolvedPath = path.resolve(inputPath);
if (!fs.existsSync(resolvedPath)) {
  console.error(`CSV file not found: ${resolvedPath}`);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

const stateHindiNames = {
  "Andaman And Nicobar Islands": "अंडमान और निकोबार द्वीपसमूह",
  "Andaman and Nicobar Islands": "अंडमान और निकोबार द्वीपसमूह",
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  Assam: "असम",
  Bihar: "बिहार",
  Chandigarh: "चंडीगढ़",
  Chhattisgarh: "छत्तीसगढ़",
  "Dadra And Nagar Haveli And Daman And Diu":
    "दादरा और नगर हवेली और दमन और दीव",
  "Dadra and Nagar Haveli and Daman and Diu":
    "दादरा और नगर हवेली और दमन और दीव",
  Delhi: "दिल्ली",
  Goa: "गोवा",
  Gujarat: "गुजरात",
  Haryana: "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jammu And Kashmir": "जम्मू और कश्मीर",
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

function clean(value) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

function parseNumber(value) {
  const cleanValue = clean(value);
  return cleanValue ? Number(cleanValue) : null;
}

function normaliseHeader(row, names) {
  for (const name of names) {
    if (row[name] != null && row[name] !== "") return row[name];
  }
  return "";
}

function mapRow(row) {
  const state = clean(
    normaliseHeader(row, ["state_name", "State", "state", "STATE_NAME"]),
  );
  const district = clean(
    normaliseHeader(row, [
      "district_name",
      "District",
      "district",
      "DISTRICT_NAME",
    ]),
  );
  const tehsil = clean(
    normaliseHeader(row, [
      "sub-district_name",
      "sub_district_name",
      "subdistrict_name",
      "Sub District",
      "Sub-District",
      "SUB_DISTRICT_NAME",
    ]),
  );
  const village = clean(
    normaliseHeader(row, [
      "village_name",
      "Village",
      "village",
      "VILLAGE_NAME",
    ]),
  );

  if (!state || !district || !tehsil || !village) return null;

  return {
    state_code: parseNumber(
      normaliseHeader(row, ["state_code", "State Code", "STATE_CODE"]),
    ),
    state,
    state_hi: stateHindiNames[state] ?? state,
    district_code: parseNumber(
      normaliseHeader(row, ["district_code", "District Code", "DISTRICT_CODE"]),
    ),
    district,
    subdistrict_code: parseNumber(
      normaliseHeader(row, [
        "sub-district_code",
        "sub_district_code",
        "subdistrict_code",
        "Sub District Code",
        "SUB_DISTRICT_CODE",
      ]),
    ),
    tehsil,
    village_code: parseNumber(
      normaliseHeader(row, ["village_code", "Village Code", "VILLAGE_CODE"]),
    ),
    village,
    pincode: clean(
      normaliseHeader(row, ["pincode", "pin_code", "PINCODE", "Pin Code"]),
    ),
  };
}

async function upsertChunk(rows, stats) {
  if (!rows.length) return;

  const rowsWithVillageCode = rows.filter((row) => row.village_code != null);
  const rowsWithoutVillageCode = rows.filter((row) => row.village_code == null);

  if (rowsWithVillageCode.length) {
    const { error } = await supabase
      .from("location_master")
      .upsert(rowsWithVillageCode, {
        onConflict: "village_code",
      });

    if (error) throw error;
  }

  if (rowsWithoutVillageCode.length) {
    const { error } = await supabase
      .from("location_master")
      .upsert(rowsWithoutVillageCode, {
        onConflict: "state,district,tehsil,village,pincode",
      });

    if (error) throw error;
  }

  stats.imported += rows.length;
  console.log(`Imported ${stats.imported.toLocaleString()} rows...`);
}

async function main() {
  const stats = { imported: 0, skipped: 0 };
  let chunk = [];

  const stream = fs
    .createReadStream(resolvedPath)
    .pipe(parse({ headers: true, ignoreEmpty: true, trim: true }));

  for await (const row of stream) {
    const mapped = mapRow(row);
    if (!mapped) {
      stats.skipped += 1;
      continue;
    }

    chunk.push(mapped);

    if (chunk.length >= chunkSize) {
      await upsertChunk(chunk, stats);
      chunk = [];
    }
  }

  await upsertChunk(chunk, stats);
  console.log(
    `Done. Imported ${stats.imported.toLocaleString()} rows; skipped ${stats.skipped.toLocaleString()} incomplete rows.`,
  );
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
