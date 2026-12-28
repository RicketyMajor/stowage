-- Identity: companies, profiles, memberships and module permissions, isolated per company by rls.
-- Writes other than the columns granted below go through the rpc in the next migration.

-- tables

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 80),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  locale text not null check (
    char_length(locale) between 2 and 35
    and locale ~ '^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$'
  ),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (
    full_name = btrim(full_name) and char_length(full_name) between 1 and 80
  ),
  email text not null,
  created_at timestamptz not null default now()
);

create table public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  company_id uuid not null references public.companies (id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  created_at timestamptz not null default now()
);

create index memberships_company_id_idx on public.memberships (company_id);

create table public.member_permissions (
  user_id uuid not null references public.memberships (user_id) on delete cascade,
  module text not null check (module in ('catalog', 'stock', 'reports', 'staff', 'settings')),
  primary key (user_id, module)
);

alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.member_permissions enable row level security;

-- privileges: this project's default acl grants every new public table to anon and
-- authenticated, so take it all back and grant only reads plus the editable columns.

revoke all on table public.companies, public.profiles, public.memberships,
  public.member_permissions from anon, authenticated;

grant select on table public.companies, public.profiles, public.memberships,
  public.member_permissions to authenticated;

grant update (name, currency, locale) on table public.companies to authenticated;
grant update (full_name) on table public.profiles to authenticated;

-- helpers for the policies: security definer, so they read memberships without going
-- through its rls; private is not exposed by the data api.

create function private.current_company_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.company_id
  from public.memberships m
  where m.user_id = (select auth.uid())
$$;

create function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.user_id = (select auth.uid())
      and m.role = 'owner'
  )
$$;

create function private.has_module(module text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    where m.user_id = (select auth.uid())
      and (
        m.role = 'owner'
        or exists (
          select 1
          from public.member_permissions p
          where p.user_id = m.user_id
            and p.module = has_module.module
        )
      )
  )
$$;

revoke execute on function private.current_company_id(), private.is_owner(),
  private.has_module(text) from public;
grant execute on function private.current_company_id(), private.is_owner(),
  private.has_module(text) to authenticated;

-- policies: one per command and role; helpers wrapped in (select ...) run once per statement.

create policy companies_select on public.companies
  for select to authenticated
  using (id = (select private.current_company_id()));

create policy companies_update on public.companies
  for update to authenticated
  using (
    id = (select private.current_company_id())
    and (select private.has_module('settings'))
  )
  with check (
    id = (select private.current_company_id())
    and (select private.has_module('settings'))
  );

create policy profiles_select on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or id in (
      select m.user_id
      from public.memberships m
      where m.company_id = (select private.current_company_id())
    )
  );

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy memberships_select on public.memberships
  for select to authenticated
  using (company_id = (select private.current_company_id()));

create policy member_permissions_select on public.member_permissions
  for select to authenticated
  using (
    user_id in (
      select m.user_id
      from public.memberships m
      where m.company_id = (select private.current_company_id())
    )
  );
