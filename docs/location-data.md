# India Location Data

KrishiConnect loads State -> City/District -> Tehsil -> Village options lazily so the browser does not download a giant India-wide village list on first page load.

## State and City/District Seed

Run `supabase/location-district-master-seed.sql` after the main schema to preload all 36 India states and union territories plus 785 City/District options. The seed is generated from the Bharatlas LGD Districts 2024 dataset.

To refresh the file from a downloaded LGD districts GeoJSON:

```bash
npm run locations:district-seed -- /path/to/LGD_Districts.geojson supabase/location-district-master-seed.sql
```

## Full Data Source

Use an LGD-compatible village CSV that contains at least:

- `state_name`
- `district_name`
- `sub-district_name`
- `village_name`

The importer also accepts code columns such as `state_code`, `district_code`, `sub-district_code`, and `village_code`, plus an optional `pincode` column.

Useful full-data sources:

- Dataful LGD dataset: https://dataful.in/datasets/21838/
- Official OGD Census village directory: https://www.data.gov.in/catalog/complete-villages-directory-indiastatedistrictsub-district-level-census-2011

## Import Command

Set a server-only service role key, then import the CSV:

```bash
SUPABASE_URL=https://your-project-ref.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
npm run locations:import -- /path/to/lgd-villages.csv
```

Do not put `SUPABASE_SERVICE_ROLE_KEY` in any `NEXT_PUBLIC_` variable. It must stay server-side only.

## Runtime Behavior

The registration form first uses local seed data for instant fallback. When Supabase is configured and location tables are populated, it calls:

- `get_location_states`
- `get_location_districts`
- `get_location_tehsils`
- `get_location_villages`

The full India City/District list comes from `location_district_master`. Full tehsil and village lists should come from Supabase after importing the LGD village CSV into `location_master`. An optional browser fallback can be enabled with `NEXT_PUBLIC_LOCATION_API_BASE`, but keep it empty unless the endpoint is healthy and sends CORS headers.
