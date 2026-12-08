-- ACM Student Chapter — UET New Campus
-- Site configuration table (Gamathon event info, deadlines, stalls, games, rule books)
-- and public storage bucket for admin-uploaded rule book PDFs & game cover images.

create table if not exists public.site_configs (
  key text primary key,
  data jsonb not null,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists site_configs_set_updated_at on public.site_configs;
create trigger site_configs_set_updated_at
  before update on public.site_configs
  for each row execute function public.set_updated_at();

alter table public.site_configs enable row level security;
revoke all on table public.site_configs from anon, authenticated;
grant select, insert, update, delete on table public.site_configs to service_role;

-- Public storage bucket for rule book PDFs & game cover images uploaded from /admin
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gamathon-assets',
  'gamathon-assets',
  true,
  15728640,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
