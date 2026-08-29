-- UnaKo / CKCM Queuing System
-- Run in Supabase SQL Editor, or: psql "$DATABASE_URL" -f supabase/schema.sql

create extension if not exists pgcrypto;
create extension if not exists citext;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

do $$ begin
  create type public.login_role as enum ('admin', 'teller', 'registrar');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.queue_status as enum ('waiting', 'serving', 'completed');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.active_status as enum ('active', 'inactive');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.employment_type as enum ('full_time', 'part_time');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.membership_type as enum ('faculty', 'staff');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.offices (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  permissions text,
  status public.active_status not null default 'active',
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email citext not null unique,
  first_name text,
  middle_name text,
  last_name text,
  address text,
  login_role public.login_role not null,
  status public.active_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.designations (
  id uuid primary key default gen_random_uuid(),
  office_id uuid references public.offices (id) on delete set null,
  name text not null unique,
  role_label text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles (id) on delete set null,
  designation_id uuid references public.designations (id) on delete set null,
  name text not null,
  email citext not null unique,
  employer_number text unique,
  membership public.membership_type,
  hire_date date,
  office_location text,
  employment_type public.employment_type,
  employment_status public.active_status not null default 'active',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.transaction_types (
  id uuid primary key default gen_random_uuid(),
  office_id uuid not null references public.offices (id) on delete cascade,
  name text not null,
  status public.active_status not null default 'active',
  created_at timestamptz not null default now(),
  unique (office_id, name)
);

create table if not exists public.service_windows (
  id uuid primary key default gen_random_uuid(),
  office_id uuid not null references public.offices (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (office_id, name)
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_id text unique,
  name text not null,
  email citext,
  created_at timestamptz not null default now()
);

create table if not exists public.queue_sequences (
  office_id uuid primary key references public.offices (id) on delete cascade,
  prefix text not null,
  last_number integer not null default 100
);

create table if not exists public.queue_tickets (
  id uuid primary key default gen_random_uuid(),
  queue_number text not null unique,
  prefix text not null,
  number_seq integer not null,
  office_id uuid not null references public.offices (id) on delete restrict,
  transaction_type_id uuid not null references public.transaction_types (id) on delete restrict,
  service_window_id uuid references public.service_windows (id) on delete set null,
  student_id uuid references public.students (id) on delete set null,
  customer_name text,
  customer_email citext,
  student_number text,
  status public.queue_status not null default 'waiting',
  assigned_employee_id uuid references public.employees (id) on delete set null,
  registered_at timestamptz not null default now(),
  called_at timestamptz,
  completed_at timestamptz
);

create index if not exists queue_tickets_office_status_idx
  on public.queue_tickets (office_id, status, registered_at);

create index if not exists queue_tickets_window_status_idx
  on public.queue_tickets (service_window_id, status);

create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  office_id uuid references public.offices (id) on delete cascade,
  name text not null,
  value text not null,
  status public.active_status not null default 'active',
  unique (office_id, name) nulls not distinct
);

create table if not exists public.presentation_slides (
  id uuid primary key default gen_random_uuid(),
  office_id uuid not null references public.offices (id) on delete cascade,
  title text not null,
  description text not null,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique (office_id, sort_order)
);

-- ---------------------------------------------------------------------------
-- Queue number helper
-- ---------------------------------------------------------------------------

create or replace function public.next_queue_number(p_office_id uuid)
returns text
language plpgsql
as $$
declare
  v_prefix text;
  v_next integer;
begin
  update public.queue_sequences
     set last_number = last_number + 1
   where office_id = p_office_id
   returning prefix, last_number into v_prefix, v_next;

  if not found then
    raise exception 'No queue sequence for office %', p_office_id;
  end if;

  return v_prefix || '-' || v_next::text;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security (public can read live queue; writes later via service role)
-- ---------------------------------------------------------------------------

alter table public.offices enable row level security;
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.designations enable row level security;
alter table public.employees enable row level security;
alter table public.transaction_types enable row level security;
alter table public.service_windows enable row level security;
alter table public.students enable row level security;
alter table public.queue_sequences enable row level security;
alter table public.queue_tickets enable row level security;
alter table public.settings enable row level security;
alter table public.presentation_slides enable row level security;

drop policy if exists offices_public_read on public.offices;
create policy offices_public_read on public.offices for select using (true);

drop policy if exists roles_public_read on public.roles;
create policy roles_public_read on public.roles for select using (true);

drop policy if exists transaction_types_public_read on public.transaction_types;
create policy transaction_types_public_read on public.transaction_types for select using (true);

drop policy if exists service_windows_public_read on public.service_windows;
create policy service_windows_public_read on public.service_windows for select using (true);

drop policy if exists queue_tickets_public_read on public.queue_tickets;
create policy queue_tickets_public_read on public.queue_tickets for select using (true);

drop policy if exists slides_public_read on public.presentation_slides;
create policy slides_public_read on public.presentation_slides for select using (true);

drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings for select using (true);

drop policy if exists designations_public_read on public.designations;
create policy designations_public_read on public.designations for select using (true);

drop policy if exists employees_public_read on public.employees;
create policy employees_public_read on public.employees for select using (true);
