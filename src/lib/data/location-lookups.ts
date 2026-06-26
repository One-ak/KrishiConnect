export type LocationLookupOption = {
  id?: number | string;
  name: string;
  code?: string;
};

export type VillageLookupOption = LocationLookupOption & {
  pincode: string;
};

const locationApiBase = process.env.NEXT_PUBLIC_LOCATION_API_BASE?.replace(
  /\/$/,
  "",
);

export function locationKey(name: string) {
  return name.trim().toLocaleLowerCase("en-IN").replace(/\s+/g, " ");
}

export function titleCaseLocation(name: string) {
  return name
    .trim()
    .toLocaleLowerCase("en-IN")
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("en-IN"))
    .replace(/\bAnd\b/g, "and")
    .replace(/\bOf\b/g, "of");
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

async function fetchLocationApi<T>(
  path: string,
  params?: Record<string, string | number>,
) {
  if (!locationApiBase) {
    throw new Error("Location API fallback is not configured.");
  }

  const url = new URL(`${locationApiBase}${path}`);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const response = await fetch(url.toString(), {
    cache: "force-cache",
  });

  if (!response.ok) {
    throw new Error(`Location API returned ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchExternalStates(): Promise<LocationLookupOption[]> {
  const payload = await fetchLocationApi<{ data?: { states?: unknown[] } }>(
    "/locations/states",
  );

  return asArray(payload.data?.states)
    .map((item) => item as Record<string, unknown>)
    .map((item) => ({
      code: String(item.code ?? ""),
      id:
        typeof item.id === "number" || typeof item.id === "string"
          ? item.id
          : undefined,
      name: titleCaseLocation(String(item.name ?? "")),
    }))
    .filter((item) => item.name);
}

export async function fetchExternalDistricts(
  stateId: number | string,
): Promise<LocationLookupOption[]> {
  const payload = await fetchLocationApi<{ data?: { districts?: unknown[] } }>(
    "/locations/districts",
    { state_id: stateId },
  );

  return asArray(payload.data?.districts)
    .map((item) => item as Record<string, unknown>)
    .map((item) => ({
      id:
        typeof item.id === "number" || typeof item.id === "string"
          ? item.id
          : undefined,
      name: titleCaseLocation(String(item.name ?? "")),
    }))
    .filter((item) => item.name);
}

export async function fetchExternalTehsils(
  districtId: number | string,
): Promise<LocationLookupOption[]> {
  const payload = await fetchLocationApi<{ data?: { talukas?: unknown[] } }>(
    "/locations/talukas",
    { district_id: districtId },
  );

  return asArray(payload.data?.talukas)
    .map((item) => item as Record<string, unknown>)
    .map((item) => ({
      code: String(item.code ?? item.taluka_code ?? ""),
      id:
        typeof item.id === "number" || typeof item.id === "string"
          ? item.id
          : undefined,
      name: titleCaseLocation(String(item.name ?? "")),
    }))
    .filter((item) => item.name);
}

export async function fetchExternalVillages({
  district,
  state,
  tehsil,
}: {
  district: string;
  state: string;
  tehsil: string;
}): Promise<VillageLookupOption[]> {
  const payload = await fetchLocationApi<{ data?: { villages?: unknown[] } }>(
    "/locations/villages",
    {
      district,
      state: state.toLocaleUpperCase("en-IN"),
      taluka: tehsil,
    },
  );

  return asArray(payload.data?.villages)
    .map((item) => item as Record<string, unknown>)
    .map((item) => ({
      code: String(item.code ?? item.village_code ?? ""),
      id:
        typeof item.id === "number" || typeof item.id === "string"
          ? item.id
          : undefined,
      name: titleCaseLocation(String(item.name ?? "")),
      pincode: String(item.pincode ?? ""),
    }))
    .filter((item) => item.name);
}
