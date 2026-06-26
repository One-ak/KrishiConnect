-- Sample seed data for KrishiConnect.
-- Create two Supabase Auth users first, then replace these UUIDs with their auth.users IDs.
-- If the IDs do not exist in auth.users, this seed safely skips inserts.

do $$
declare
  admin_id uuid := '00000000-0000-4000-8000-000000000001';
  agent_id uuid := '00000000-0000-4000-8000-000000000002';
  farmer_id uuid := '10000000-0000-4000-8000-000000000001';
begin
  if not exists (select 1 from auth.users where id in (admin_id, agent_id)) then
    raise notice 'Seed skipped: replace admin_id and agent_id with real auth.users IDs.';
    return;
  end if;

  insert into public.users (id, role, full_name, phone, assigned_region, approval_status, approved_at)
  values
    (admin_id, 'admin', 'Aarav Sharma', '+91 98765 43210', 'All India', 'approved', now()),
    (agent_id, 'field_agent', 'Meera Patil', '+91 98765 43211', 'Maharashtra / Pune', 'approved', now())
  on conflict (id) do update set
    role = excluded.role,
    full_name = excluded.full_name,
    phone = excluded.phone,
    assigned_region = excluded.assigned_region;

  insert into public.farmers (
    id,
    farmer_code,
    full_name,
    age,
    gender,
    phone,
    alternate_phone,
    aadhaar_last4,
    family_members,
    education,
    distributor_name,
    retailer_name,
    created_by
  )
  values (
    farmer_id,
    'KC-MA-PUN-840221',
    'Ramesh Jadhav',
    46,
    'Male',
    '9876543210',
    '9876543211',
    '1234',
    5,
    'Secondary',
    'Sahyadri Agro Distributors',
    'Manchar Krishi Kendra',
    agent_id
  ) on conflict (id) do nothing;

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
    farmer_id,
    'Maharashtra',
    'Pune',
    'Junnar',
    'Manchar',
    '410503',
    'Near gram panchayat office, Manchar',
    19.0042,
    73.9435
  ) on conflict (farmer_id) do nothing;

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
    farmer_id,
    4.5,
    'acre',
    'owned',
    'Drip irrigation',
    'Borewell',
    true,
    array['Sprayer', 'Drip kit', 'Manual tools'],
    array['Tractor', 'Pump set'],
    'Mixed',
    'Certified',
    '42 quintals'
  ) on conflict (farmer_id) do nothing;

  insert into public.crops (farmer_id, crop_name, season, production_estimate)
  values
    (farmer_id, 'Sugarcane', 'Annual', '38 tonnes'),
    (farmer_id, 'Onion', 'Rabi', '80 quintals')
  on conflict do nothing;

  insert into public.farmer_problems (farmer_id, problem_type, description)
  values
    (farmer_id, 'Water shortage', 'Summer borewell yield is low.'),
    (farmer_id, 'Low market price', 'Onion prices fluctuate heavily.')
  on conflict do nothing;
end $$;
