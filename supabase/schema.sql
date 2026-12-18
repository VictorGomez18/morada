create table if not exists public.products (
  slug text primary key,
  name text not null,
  category text not null,
  price numeric not null,
  description text not null default '',
  width_cm numeric not null,
  depth_cm numeric not null,
  height_cm numeric not null,
  material text not null default '',
  color text not null default '',
  image_url text not null,
  image_prompt text not null default '',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "catalogo publico" on public.products for select using (true);
