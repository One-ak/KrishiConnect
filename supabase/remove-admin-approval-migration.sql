-- Remove account approval gating:
-- - All existing accounts become approved.
-- - New auth signups create approved public profiles.
-- - Approval review triggers and policies are removed.
-- - Admin roles can only come from auth.users.raw_app_meta_data.role, not
--   user-editable signup metadata.

alter table public.users
  alter column approval_status set default 'approved';

update public.users
set
  approval_status = 'approved',
  approved_at = coalesce(approved_at, now()),
  approved_by = null
where approval_status <> 'approved';

create or replace function private.current_user_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select role
      from public.users
      where id = auth.uid()
    ),
    'field_agent'::public.app_role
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
    new.raw_user_meta_data ->> 'assigned_region',
    'approved',
    now()
  )
  on conflict (id) do update set
    role = coalesce(requested_role, public.users.role),
    full_name = excluded.full_name,
    phone = excluded.phone,
    assigned_region = excluded.assigned_region,
    approval_status = 'approved',
    approved_at = coalesce(public.users.approved_at, now());
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update of raw_user_meta_data, raw_app_meta_data on auth.users
  for each row execute function private.handle_new_user();

drop trigger if exists guard_user_approval_update on public.users;
drop function if exists private.guard_user_approval_update();

drop policy if exists "First admins can approve users" on public.users;
drop policy if exists "Admins can review users" on public.users;

revoke update (approval_status, approved_by, approved_at) on public.users from authenticated;
drop function if exists private.can_approve_users();
