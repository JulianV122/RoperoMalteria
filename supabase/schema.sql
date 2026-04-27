-- ============================================================================
-- Ropero de Corazones — Esquema completo
-- Ejecutar este archivo en el SQL Editor de Supabase (una sola vez).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Tablas
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id          text primary key,
  name        text not null,
  sort_order  int  not null default 0
);

create table if not exists public.subcategories (
  id           uuid primary key default gen_random_uuid(),
  category_id  text not null references public.categories(id) on delete cascade,
  name         text not null,
  slug         text not null,
  sort_order   int  not null default 0,
  created_at   timestamptz not null default now(),
  unique (category_id, slug)
);

create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  description     text,
  category_id     text not null references public.categories(id),
  subcategory_id  uuid references public.subcategories(id) on delete set null,
  visible         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists products_category_idx     on public.products(category_id);
create index if not exists products_subcategory_idx  on public.products(subcategory_id);
create index if not exists products_visible_idx      on public.products(visible);

create table if not exists public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  storage_path  text not null,
  sort_order    int  not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists product_images_product_idx on public.product_images(product_id);

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  role        text not null default 'editor' check (role in ('admin','editor')),
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Trigger: auto-crear profile al registrarse y refrescar updated_at
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email, 'editor')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch_updated on public.products;
create trigger products_touch_updated
before update on public.products
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Helper: ¿es admin?
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_editor_or_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','editor')
  );
$$;

-- ---------------------------------------------------------------------------
-- 4. Row-Level Security
-- ---------------------------------------------------------------------------

alter table public.categories     enable row level security;
alter table public.subcategories  enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.profiles       enable row level security;

-- categories: lectura pública, sin modificación desde la app
drop policy if exists "categories_select_all" on public.categories;
create policy "categories_select_all" on public.categories
  for select using (true);

-- subcategories: lectura pública, CUD para editores/admin
drop policy if exists "subcategories_select_all" on public.subcategories;
create policy "subcategories_select_all" on public.subcategories
  for select using (true);

drop policy if exists "subcategories_cud_editor" on public.subcategories;
create policy "subcategories_cud_editor" on public.subcategories
  for all using (public.is_editor_or_admin())
          with check (public.is_editor_or_admin());

-- products: público ve solo visibles; editores/admin ven todos y mandan CUD
drop policy if exists "products_select_visible" on public.products;
create policy "products_select_visible" on public.products
  for select using (visible = true or public.is_editor_or_admin());

drop policy if exists "products_cud_editor" on public.products;
create policy "products_cud_editor" on public.products
  for all using (public.is_editor_or_admin())
          with check (public.is_editor_or_admin());

-- product_images: lectura pública si el producto es visible (o si es editor)
drop policy if exists "product_images_select" on public.product_images;
create policy "product_images_select" on public.product_images
  for select using (
    public.is_editor_or_admin() or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.visible = true
    )
  );

drop policy if exists "product_images_cud_editor" on public.product_images;
create policy "product_images_cud_editor" on public.product_images
  for all using (public.is_editor_or_admin())
          with check (public.is_editor_or_admin());

-- profiles: cada uno ve su propio profile; admin ve todos; admin gestiona roles
drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin())
            with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete using (public.is_admin());

-- (no policy de INSERT — los profiles se crean por trigger)

-- ---------------------------------------------------------------------------
-- 5. Storage bucket "products" (fotos)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do update set public = true;

drop policy if exists "products_bucket_read" on storage.objects;
create policy "products_bucket_read" on storage.objects
  for select using (bucket_id = 'products');

drop policy if exists "products_bucket_write" on storage.objects;
create policy "products_bucket_write" on storage.objects
  for insert with check (bucket_id = 'products' and public.is_editor_or_admin());

drop policy if exists "products_bucket_update" on storage.objects;
create policy "products_bucket_update" on storage.objects
  for update using (bucket_id = 'products' and public.is_editor_or_admin());

drop policy if exists "products_bucket_delete" on storage.objects;
create policy "products_bucket_delete" on storage.objects
  for delete using (bucket_id = 'products' and public.is_editor_or_admin());

-- ---------------------------------------------------------------------------
-- 6. Seed: categorías + subcategorías
-- ---------------------------------------------------------------------------

insert into public.categories (id, name, sort_order) values
  ('mujeres', 'Mujeres', 1),
  ('hombres', 'Hombres', 2),
  ('ninos',   'Niños',   3)
on conflict (id) do update set name = excluded.name, sort_order = excluded.sort_order;

with subcats(slug, name, sort_order) as (
  values
    ('chaquetas',     'Chaquetas',       1),
    ('camisas',       'Camisas',         2),
    ('camisetas',     'Camisetas',       3),
    ('blusas',        'Blusas',          4),
    ('vestidos',      'Vestidos',        5),
    ('chalecos',      'Chalecos',        6),
    ('sombreros',     'Sombreros',       7),
    ('gorras',        'Gorras',          8),
    ('gorros',        'Gorros',          9),
    ('abrigos',       'Abrigos',        10),
    ('blazers',       'Blazers',        11),
    ('sueteres',      'Suéteres',       12),
    ('pantalones',    'Pantalones',     13),
    ('pantalonetas',  'Pantalonetas',   14),
    ('faldas',        'Faldas',         15),
    ('shorts',        'Shorts',         16),
    ('bermudas',      'Bermudas',       17),
    ('vestidos-bano', 'Vestidos de baño',18),
    ('zapatos',       'Zapatos',        19)
)
insert into public.subcategories (category_id, slug, name, sort_order)
select c.id, s.slug, s.name, s.sort_order
from (values ('mujeres'), ('hombres'), ('ninos')) c(id)
cross join subcats s
on conflict (category_id, slug) do nothing;

-- ============================================================================
-- BOOTSTRAP DEL ADMIN
-- ----------------------------------------------------------------------------
-- 1. Crea tu primer usuario en Auth → Users → Add user (con email + password).
-- 2. Vuelve aquí y ejecuta (reemplaza el email):
--
--    update public.profiles set role = 'admin'
--    where email = 'tu-email@ejemplo.com';
--
-- ============================================================================
