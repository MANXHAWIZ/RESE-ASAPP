-- Avisos al celular: llaves de envío (Web Push / VAPID) y celulares que activaron los avisos.
-- Se puede ejecutar más de una vez sin dañar datos.

-- Una sola fila. La app crea las llaves la primera vez; si se borran, hay que volver a activar los avisos en cada celular.
create table if not exists push_keys (
  id boolean primary key default true check (id),
  public_key text not null,
  private_key text not null
);

create table if not exists push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 2000),
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

alter table push_keys enable row level security;
alter table push_subscriptions enable row level security;
grant select, insert, update, delete on push_keys, push_subscriptions to service_role;
revoke all on push_keys, push_subscriptions from anon, authenticated;
