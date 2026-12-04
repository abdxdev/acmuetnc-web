-- ACM Student Chapter — UET New Campus
-- Initial schema for event registrations (with JazzCash payment records & proofs),
-- contact inquiries, and society membership applications.

-- Shared updated_at trigger helper (SECURITY INVOKER, locked search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- 1. Event Registrations & JazzCash Payment Records
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  pass_code text not null unique,
  submitted_at timestamptz not null default now(),
  event_id text not null,
  event_name text not null,
  category text not null,
  track_id text,
  track_label text,
  fee_pkr integer not null default 0 check (fee_pkr >= 0),
  payment_status text not null check (
    payment_status in (
      'FREE_CONFIRMED',
      'PROOF_SUBMITTED_PENDING_VERIFY',
      'PAYMENT_VERIFIED',
      'PAYMENT_REJECTED'
    )
  ),
  full_name text not null,
  email text not null,
  phone text not null,
  university text not null,
  roll_number text not null default '',
  team_name text,
  teammates text[] not null default '{}',
  game_tag text,
  jazzcash_tid text,
  jazzcash_sender text,
  proof_storage_bucket text,
  proof_storage_path text,
  verified_by text,
  verified_at timestamptz,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists event_registrations_event_id_idx
  on public.event_registrations (event_id);

create index if not exists event_registrations_payment_status_idx
  on public.event_registrations (payment_status);

create index if not exists event_registrations_jazzcash_tid_idx
  on public.event_registrations (jazzcash_tid)
  where jazzcash_tid is not null;

create index if not exists event_registrations_submitted_at_idx
  on public.event_registrations (submitted_at desc);

drop trigger if exists event_registrations_set_updated_at on public.event_registrations;
create trigger event_registrations_set_updated_at
  before update on public.event_registrations
  for each row execute function public.set_updated_at();

-- 2. Contact Desk Inquiries
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  submitted_at timestamptz not null default now(),
  topic text not null,
  routed_desk text not null,
  full_name text not null,
  email text not null,
  phone text,
  organization text not null,
  message text not null,
  status text not null default 'OPEN' check (
    status in ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED')
  ),
  email_delivered boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_inquiries_topic_idx
  on public.contact_inquiries (topic);

create index if not exists contact_inquiries_status_idx
  on public.contact_inquiries (status);

create index if not exists contact_inquiries_submitted_at_idx
  on public.contact_inquiries (submitted_at desc);

drop trigger if exists contact_inquiries_set_updated_at on public.contact_inquiries;
create trigger contact_inquiries_set_updated_at
  before update on public.contact_inquiries
  for each row execute function public.set_updated_at();

-- 3. Society Membership Applications (/join)
create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique,
  submitted_at timestamptz not null default now(),
  wing text not null,
  wing_label text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  roll_number text not null,
  department text not null,
  semester text not null,
  portfolio_url text,
  motivation text not null,
  status text not null default 'PENDING' check (
    status in ('PENDING', 'SHORTLISTED', 'ACCEPTED', 'REJECTED')
  ),
  email_delivered boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists membership_applications_wing_idx
  on public.membership_applications (wing);

create index if not exists membership_applications_status_idx
  on public.membership_applications (status);

create index if not exists membership_applications_submitted_at_idx
  on public.membership_applications (submitted_at desc);

drop trigger if exists membership_applications_set_updated_at on public.membership_applications;
create trigger membership_applications_set_updated_at
  before update on public.membership_applications
  for each row execute function public.set_updated_at();

-- 4. Private Storage Bucket for JazzCash Payment Proof Screenshots
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 5. Defense-in-Depth Security: Enable RLS & Revoke Direct Public Data API Grants
-- All reads/writes pass through validated Next.js API Route Handlers using SUPABASE_SECRET_KEY.
alter table public.event_registrations enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.membership_applications enable row level security;

revoke all on table public.event_registrations from anon, authenticated;
revoke all on table public.contact_inquiries from anon, authenticated;
revoke all on table public.membership_applications from anon, authenticated;

grant select, insert, update, delete on table public.event_registrations to service_role;
grant select, insert, update, delete on table public.contact_inquiries to service_role;
grant select, insert, update, delete on table public.membership_applications to service_role;
