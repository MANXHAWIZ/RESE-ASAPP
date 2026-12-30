-- Conexión con Google Business Profile: cuentas autorizadas y reseñas copiadas de Google.
-- Se puede ejecutar más de una vez sin dañar datos.

create table if not exists google_connections (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  -- Cifrado por la app (AES-256-GCM); nunca se guarda en texto plano.
  refresh_token_encrypted text not null,
  created_at timestamptz not null default now()
);

alter table businesses add column if not exists google_connection_id uuid references google_connections(id) on delete set null;
alter table businesses add column if not exists google_location text check (google_location ~ '^locations/[0-9]+$');
alter table businesses add column if not exists google_rating numeric(2, 1);
alter table businesses add column if not exists google_review_count integer;
alter table businesses add column if not exists google_synced_at timestamptz;

create table if not exists google_reviews (
  business_id uuid not null references businesses(id) on delete cascade,
  review_id text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  author text,
  reply text,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  synced_at timestamptz not null,
  primary key (business_id, review_id)
);
create index if not exists google_reviews_recent_idx on google_reviews (business_id, created_at desc);

alter table google_connections enable row level security;
alter table google_reviews enable row level security;
grant select, insert, update, delete on google_connections, google_reviews to service_role;
revoke all on google_connections, google_reviews from anon, authenticated;
