-- KrishiConnect security hardening patch for existing Supabase projects.
-- Run this in the Supabase SQL editor after reviewing the comments.

create or replace function private.can_access_farmer(target_farmer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.farmers f
    left join public.addresses a on a.farmer_id = f.id
    left join public.users u on u.id = auth.uid()
    where f.id = target_farmer
      and coalesce(u.approval_status, 'rejected'::public.approval_status) = 'approved'
      and (
        private.current_user_role() = 'admin'
        or f.created_by = auth.uid()
        or u.assigned_region = 'All India'
        or u.assigned_region ilike '%' || coalesce(a.state, '') || '%'
        or u.assigned_region ilike '%' || coalesce(a.district, '') || '%'
      )
  );
$$;

create or replace function private.can_write_farmer(target_farmer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.farmers f
    join public.users u on u.id = auth.uid()
    where f.id = target_farmer
      and u.approval_status = 'approved'
      and (
        u.role = 'admin'
        or f.created_by = auth.uid()
      )
  );
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role public.app_role := null;
begin
  if new.raw_app_meta_data ->> 'role' in ('admin', 'field_agent') then
    requested_role := (new.raw_app_meta_data ->> 'role')::public.app_role;
  end if;

  insert into public.users (
    id,
    role,
    full_name,
    phone,
    assigned_region,
    approval_status,
    approved_at
  )
  values (
    new.id,
    coalesce(requested_role, 'field_agent'::public.app_role),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    null,
    'approved',
    now()
  )
  on conflict (id) do update set
    role = coalesce(requested_role, public.users.role),
    full_name = excluded.full_name,
    phone = excluded.phone,
    assigned_region = public.users.assigned_region,
    approval_status = 'approved',
    approved_at = coalesce(public.users.approved_at, now());
  return new;
end;
$$;

create or replace function public.create_farmer_secure(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  new_farmer_id uuid := gen_random_uuid();
  aadhaar text := payload ->> 'aadhaar_number';
  encryption_secret text := current_setting('app.aadhaar_secret', true);
  crop text;
  problem text;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated';
  end if;

  if aadhaar is not null
    and aadhaar <> ''
    and (
      nullif(encryption_secret, '') is null
      or encryption_secret = 'replace-in-production'
    )
  then
    raise exception 'aadhaar_secret_not_configured';
  end if;

  insert into public.farmers (
    id,
    farmer_code,
    full_name,
    age,
    gender,
    phone,
    alternate_phone,
    aadhaar_number_encrypted,
    aadhaar_last4,
    family_members,
    education,
    distributor_name,
    retailer_name,
    created_by
  )
  values (
    new_farmer_id,
    'KC-' || upper(left(payload ->> 'state', 2)) || '-' || upper(left(payload ->> 'district', 3)) || '-' || upper(right(replace(new_farmer_id::text, '-', ''), 6)),
    payload ->> 'full_name',
    (payload ->> 'age')::int,
    payload ->> 'gender',
    payload ->> 'phone',
    nullif(payload ->> 'alternate_phone', ''),
    case when aadhaar is null or aadhaar = '' then null else extensions.pgp_sym_encrypt(aadhaar, encryption_secret) end,
    case when aadhaar is null or aadhaar = '' then null else right(aadhaar, 4) end,
    (payload ->> 'family_members')::int,
    payload ->> 'education',
    nullif(payload ->> 'distributor_name', ''),
    nullif(payload ->> 'retailer_name', ''),
    auth.uid()
  );

  insert into public.addresses (
    farmer_id,
    state,
    district,
    tehsil,
    village,
    pincode,
    full_address,
    latitude,
    longitude
  )
  values (
    new_farmer_id,
    payload ->> 'state',
    payload ->> 'district',
    payload ->> 'tehsil',
    payload ->> 'village',
    payload ->> 'pincode',
    payload ->> 'full_address',
    nullif(payload ->> 'latitude', '')::double precision,
    nullif(payload ->> 'longitude', '')::double precision
  );

  insert into public.agricultural_details (
    farmer_id,
    land_size,
    land_unit,
    land_type,
    irrigation_type,
    water_source,
    tractor_available,
    tools_used,
    machinery,
    fertilizer_type,
    seed_type,
    annual_production_estimate
  )
  values (
    new_farmer_id,
    (payload ->> 'land_size')::numeric,
    (payload ->> 'land_unit')::public.land_unit,
    (payload ->> 'land_type')::public.land_type,
    payload ->> 'irrigation_type',
    payload ->> 'water_source',
    coalesce((payload ->> 'tractor_available')::boolean, false),
    coalesce(array(select jsonb_array_elements_text(payload -> 'tools_used')), '{}'::text[]),
    coalesce(array(select jsonb_array_elements_text(payload -> 'machinery')), '{}'::text[]),
    payload ->> 'fertilizer_type',
    payload ->> 'seed_type',
    nullif(payload ->> 'annual_production_estimate', '')
  );

  for crop in select jsonb_array_elements_text(coalesce(payload -> 'main_crops', '[]'::jsonb)) loop
    insert into public.crops (farmer_id, crop_name, season, production_estimate)
    values (new_farmer_id, crop, 'Main', nullif(payload ->> 'annual_production_estimate', ''));
  end loop;

  for crop in select jsonb_array_elements_text(coalesce(payload -> 'secondary_crops', '[]'::jsonb)) loop
    insert into public.crops (farmer_id, crop_name, season, production_estimate)
    values (new_farmer_id, crop, 'Secondary', nullif(payload ->> 'annual_production_estimate', ''));
  end loop;

  for crop in select jsonb_array_elements_text(coalesce(payload -> 'seasonal_crops', '[]'::jsonb)) loop
    insert into public.crops (farmer_id, crop_name, season, production_estimate)
    values (new_farmer_id, crop, 'Seasonal', nullif(payload ->> 'annual_production_estimate', ''));
  end loop;

  for problem in select jsonb_array_elements_text(coalesce(payload -> 'problems', '[]'::jsonb)) loop
    insert into public.farmer_problems (farmer_id, problem_type)
    values (new_farmer_id, problem);
  end loop;

  if nullif(payload ->> 'custom_problem', '') is not null then
    insert into public.farmer_problems (farmer_id, problem_type, description)
    values (new_farmer_id, 'Custom', payload ->> 'custom_problem');
  end if;

  insert into public.financial_details (
    farmer_id,
    bank_account_available,
    kcc_loan,
    insurance,
    government_scheme_usage
  )
  values (
    new_farmer_id,
    coalesce((payload ->> 'bank_account_available')::boolean, false),
    coalesce((payload ->> 'kcc_loan')::boolean, false),
    coalesce((payload ->> 'insurance')::boolean, false),
    nullif(payload ->> 'government_scheme_usage', '')
  );

  insert into public.audit_logs (actor_id, farmer_id, action, metadata, device_info)
  values (auth.uid(), new_farmer_id, 'farmer.created', jsonb_build_object('source', 'web_form'), '{}'::jsonb);

  return new_farmer_id;
end;
$$;

grant execute on function private.can_write_farmer(uuid) to authenticated;

revoke update on public.farmers from authenticated;
grant update (
  full_name,
  age,
  gender,
  phone,
  alternate_phone,
  family_members,
  education,
  distributor_name,
  retailer_name,
  updated_at
) on public.farmers to authenticated;

drop policy if exists "Farmers editable by authorized users" on public.farmers;
create policy "Farmers editable by authorized users"
on public.farmers for update to authenticated
using (private.can_write_farmer(id))
with check (private.can_write_farmer(id));

drop policy if exists "Addresses inserted for owned farmer" on public.addresses;
create policy "Addresses inserted for owned farmer"
on public.addresses for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Addresses updated with farmer access" on public.addresses;
create policy "Addresses updated with farmer access"
on public.addresses for update to authenticated
using (private.can_write_farmer(farmer_id))
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Agriculture inserted with farmer access" on public.agricultural_details;
create policy "Agriculture inserted with farmer access"
on public.agricultural_details for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Agriculture updated with farmer access" on public.agricultural_details;
create policy "Agriculture updated with farmer access"
on public.agricultural_details for update to authenticated
using (private.can_write_farmer(farmer_id))
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Crops inserted with farmer access" on public.crops;
create policy "Crops inserted with farmer access"
on public.crops for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Problems inserted with farmer access" on public.farmer_problems;
create policy "Problems inserted with farmer access"
on public.farmer_problems for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Financial details inserted with farmer access" on public.financial_details;
create policy "Financial details inserted with farmer access"
on public.financial_details for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Uploaded files inserted with farmer access" on public.uploaded_files;
create policy "Uploaded files inserted with farmer access"
on public.uploaded_files for insert to authenticated
with check (private.can_write_farmer(farmer_id));

drop policy if exists "Users can read authorized farmer files" on storage.objects;
create policy "Users can read authorized farmer files"
on storage.objects for select to authenticated
using (
  bucket_id = 'farmer-documents'
  and (
    private.current_user_role() = 'admin'
    or (storage.foldername(name))[1] = auth.uid()::text
    or (
      coalesce((storage.foldername(name))[2], '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and private.can_access_farmer(((storage.foldername(name))[2])::uuid)
    )
  )
);
