-- ============================================================================
-- CHALITA · esquema inicial (Supabase / Postgres)
-- Principios: RLS en TODO · privacidad en 4 capas · lecturas públicas vía snapshot en el borde.
-- ⚠ Escrito para revisión: aún no se ha ejecutado contra una instancia real.
-- ============================================================================

create extension if not exists pgcrypto;

-- ── Perfiles (uno por cuenta de Auth). NO guarda nombre real ni código de analítica (capa 1). ──
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  alias       text not null check (char_length(alias) between 2 and 24),
  role        text not null default 'consumer' check (role in ('consumer','owner','admin')),
  age_range   text,
  cats        text[] not null default '{}',
  consents    jsonb  not null default '{}'::jsonb,   -- {tos, privacy, cookies, analytics}
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, alias, role, age_range, cats, consents)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'alias',''), split_part(new.email,'@',1)),
    case when new.raw_user_meta_data->>'role' = 'owner' then 'owner' else 'consumer' end,  -- 'admin' solo se asigna a mano
    new.raw_user_meta_data->>'age_range',
    coalesce(array(select jsonb_array_elements_text(new.raw_user_meta_data->'cats')), '{}'),
    coalesce(new.raw_user_meta_data->'consents', '{}'::jsonb)
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ── Negocios / eventos ───────────────────────────────────────────────────────
create table public.businesses (
  id         text primary key default gen_random_uuid()::text,
  owner_id   uuid references auth.users(id) on delete set null,
  kind       text not null default 'negocio' check (kind in ('negocio','evento')),
  name       text not null check (char_length(name) between 2 and 60),
  cat        text not null check (cat in ('gastronomia','entretenimiento','turismo','deporte','eventos')),
  sub        text,
  descr      text check (char_length(descr) <= 280),
  lat        double precision not null check (lat between -19.4 and -18.7),   -- polígono de trabajo (P-010)
  lng        double precision not null check (lng between -65.6 and -64.9),
  addr       text, zone text,
  hours      text,
  weekly     text,
  whatsapp   text,
  social     jsonb not null default '{}'::jsonb,
  delivery   text[] not null default '{}',
  tags       text[] not null default '{}',
  price      smallint default 0,
  photo      text,                              -- URL de Supabase Storage (no base64)
  folders    jsonb not null default '[]'::jsonb,
  status     text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  verified   boolean not null default false,
  premium    boolean not null default false,
  featured   boolean not null default false,   -- pin con corona (geo-publicidad)
  note       text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.businesses (status, cat);
create index on public.businesses (owner_id);

-- Los dueños no pueden auto-aprobarse ni activar premium/destacado: solo admin.
create or replace function public.guard_business_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.status := old.status; new.verified := old.verified; new.premium := old.premium; new.featured := old.featured; new.owner_id := old.owner_id; new.note := old.note;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger business_guard before update on public.businesses for each row execute function public.guard_business_update();

create or replace function public.force_pending() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then new.status := 'pending'; new.verified := false; new.premium := false; new.featured := false; end if;
  return new;
end $$;
create trigger business_insert_guard before insert on public.businesses for each row execute function public.force_pending();

-- Vista pública: solo aprobados, sin owner_id ni notas internas. Es lo que lee el snapshot del borde.
create view public.places_public with (security_invoker = false) as
  select id, kind, name, cat, sub, descr as "desc", lat, lng, addr, zone, hours, weekly, whatsapp, social, delivery, tags, price,
         photo, folders, verified, premium, featured
  from public.businesses where status = 'approved';
grant select on public.places_public to anon, authenticated;

create or replace function public.moderate_business(p_id text, p_status text, p_note text default '') returns public.businesses
language plpgsql security definer set search_path = public as $$
declare r public.businesses;
begin
  if not public.is_admin() then raise exception 'Solo el equipo puede moderar negocios.'; end if;
  update public.businesses set status = p_status, verified = (p_status = 'approved'), note = p_note where id = p_id returning * into r;
  return r;
end $$;

-- ── Favoritos y reportes ─────────────────────────────────────────────────────
create table public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  place_id text not null,
  reporter uuid default auth.uid() references auth.users(id) on delete set null,
  reason text not null, note text check (char_length(note) <= 400),
  status text not null default 'open' check (status in ('open','dismissed','actioned')),
  created_at timestamptz not null default now()
);

-- ── Analítica (capas 1–4) ────────────────────────────────────────────────────
-- Sin user_id: el código vive solo en el dispositivo (no existe unión código↔cuenta en el servidor).
create table public.events (
  id bigint generated always as identity primary key,
  code text not null check (code ~ '^[A-Z]{3}[0-9]{3}$'),
  type text not null check (type in ('view','search','filter','save','contact','directions','surprise')),
  place_id text, cat text,
  how smallint not null check (how between 0 and 167),    -- hora de la semana (0–167), no timestamp exacto
  zone text,                                              -- ~1 km, solo si el usuario compartió ubicación
  day date not null default current_date
);
create index on public.events (day);
create index on public.events (place_id, type);

create table public.event_rollups (                       -- capa 4: agregados históricos, irreversibles
  day date not null, cat text, how smallint, zone text, type text,
  n_events int not null, n_codes int not null,
  primary key (day, cat, how, zone, type)
);

-- Capa 3 + 4: borra detalle > 90 días y conserva solo agregados con umbral (capa 2: ≥ 20 códigos).
create or replace function public.rollup_events(retention_days int default 90, min_codes int default 20) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.event_rollups (day, cat, how, zone, type, n_events, n_codes)
  select day, coalesce(cat,''), how, coalesce(zone,''), type, count(*), count(distinct code)
  from public.events where day < current_date - retention_days
  group by day, coalesce(cat,''), how, coalesce(zone,''), type
  having count(distinct code) >= min_codes
  on conflict do nothing;
  delete from public.events where day < current_date - retention_days;   -- el crudo se destruye siempre
end $$;
-- Programar: select cron.schedule('chalita-rollup','0 3 * * *','select public.rollup_events()');  (extensión pg_cron)

-- Estadísticas del PROPIO negocio (premium): solo el dueño las ve.
create or replace function public.business_stats(p_place text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare ok boolean;
begin
  select exists (select 1 from public.businesses b where b.id = p_place and (b.owner_id = auth.uid() or public.is_admin())) into ok;
  if not ok then raise exception 'Sin acceso a estas estadísticas.'; end if;
  return jsonb_build_object(
    'views',  (select count(*) from public.events where place_id = p_place and type = 'view'),
    'clicks', (select count(*) from public.events where place_id = p_place and type in ('contact','directions')),
    'saves',  (select count(*) from public.events where place_id = p_place and type = 'save'),
    'series', coalesce((select jsonb_object_agg(to_char(day,'MM-DD'), c) from (select day, count(*) c from public.events where place_id = p_place group by day) s), '{}'::jsonb));
end $$;

-- ── RLS ──────────────────────────────────────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.businesses     enable row level security;
alter table public.favorites      enable row level security;
alter table public.reports        enable row level security;
alter table public.events         enable row level security;
alter table public.event_rollups  enable row level security;

create policy profiles_self   on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy profiles_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy biz_owner_read   on public.businesses for select using (owner_id = auth.uid() or public.is_admin());
create policy biz_owner_insert on public.businesses for insert with check (owner_id = auth.uid());
create policy biz_owner_update on public.businesses for update using (owner_id = auth.uid() or public.is_admin());

create policy fav_own on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy rep_insert on public.reports for insert with check (auth.uid() is not null);
create policy rep_admin  on public.reports for select using (public.is_admin());
create policy rep_admin_u on public.reports for update using (public.is_admin());

-- events: cualquiera puede INSERTAR (con consentimiento en el cliente); nadie puede LEER filas crudas (solo vía funciones).
create policy ev_insert on public.events for insert with check (true);
create policy rollups_admin on public.event_rollups for select using (public.is_admin());
