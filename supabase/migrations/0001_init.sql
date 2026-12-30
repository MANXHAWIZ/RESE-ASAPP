-- Esquema inicial: negocios, comentarios privados y eventos (visitas por QR/NFC y clics a Google).
-- La app accede solo desde el servidor con la clave secreta (rol service_role); RLS activo y sin políticas públicas.

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  google_place_id text,
  city text,
  created_at timestamptz not null default now()
);

create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  rating smallint check (rating between 1 and 5),
  message text not null check (char_length(message) between 1 and 2000),
  contact text check (char_length(contact) <= 200),
  employee text,
  created_at timestamptz not null default now()
);
create index if not exists feedback_business_idx on feedback (business_id, created_at desc);

create table if not exists events (
  id bigint generated always as identity primary key,
  business_id uuid not null references businesses(id) on delete cascade,
  type text not null check (type in ('visit', 'google_click', 'feedback')),
  employee text,
  created_at timestamptz not null default now()
);
create index if not exists events_business_idx on events (business_id, type, created_at desc);

alter table businesses enable row level security;
alter table feedback enable row level security;
alter table events enable row level security;

-- Los proyectos nuevos de Supabase ya no dan estos permisos automáticamente.
grant select, insert, update, delete on businesses, feedback, events to service_role;
revoke all on businesses, feedback, events from anon, authenticated;

-- Negocio de ejemplo que enlaza la página de inicio.
insert into businesses (slug, name, city)
values ('cafe-la-esquina', 'Café La Esquina', 'Medellín')
on conflict (slug) do nothing;
