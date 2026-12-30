create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read their own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Owner profile: a single row
create table public.owner_profile (
  id boolean primary key default true check (id),
  full_name text not null default '',
  profession text not null default '',
  education text not null default '',
  about text not null default '',
  photo_url text,
  payee_name text not null default '',
  iban text not null default '',
  bank_name text not null default '',
  whatsapp_number text not null default '',
  updated_at timestamptz not null default now()
);
grant select on public.owner_profile to anon;
grant select, update on public.owner_profile to authenticated;
grant all on public.owner_profile to service_role;
alter table public.owner_profile enable row level security;
create policy "Anyone reads owner profile (anon)" on public.owner_profile for select to anon using (true);
create policy "Anyone reads owner profile (auth)" on public.owner_profile for select to authenticated using (true);
create policy "Admin updates owner profile" on public.owner_profile for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));

insert into public.owner_profile (id, full_name, payee_name, iban, bank_name, whatsapp_number)
values (true, 'Sezer Demirel', 'Sezer Demirel', 'TR820006701000000099192374', 'Yapı Kredi', '905459130528');

-- Services
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(12,2) not null default 0 check (price >= 0),
  delivery_note text not null default '',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index services_created_at_idx on public.services (created_at, id);
grant select on public.services to anon;
grant select, insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "Public reads active services" on public.services for select to anon using (is_active);
create policy "Signed-in reads services" on public.services for select to authenticated
  using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin inserts services" on public.services for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin updates services" on public.services for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes services" on public.services for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Packages
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(12,2) not null default 0 check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index packages_created_at_idx on public.packages (created_at, id);
grant select on public.packages to anon;
grant select, insert, update, delete on public.packages to authenticated;
grant all on public.packages to service_role;
alter table public.packages enable row level security;
create policy "Public reads active packages" on public.packages for select to anon using (is_active);
create policy "Signed-in reads packages" on public.packages for select to authenticated
  using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admin inserts packages" on public.packages for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin updates packages" on public.packages for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes packages" on public.packages for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.package_services (
  package_id uuid not null references public.packages(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  primary key (package_id, service_id)
);
create index package_services_service_id_idx on public.package_services (service_id);
grant select on public.package_services to anon;
grant select, insert, delete on public.package_services to authenticated;
grant all on public.package_services to service_role;
alter table public.package_services enable row level security;
create policy "Public reads package contents (anon)" on public.package_services for select to anon using (true);
create policy "Public reads package contents (auth)" on public.package_services for select to authenticated using (true);
create policy "Admin inserts package contents" on public.package_services for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes package contents" on public.package_services for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Payment notifications (orders)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no integer generated always as identity,
  customer_name text not null,
  customer_phone text not null default '',
  note text not null default '',
  total numeric(12,2) not null default 0,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index orders_created_at_idx on public.orders (created_at desc, id);
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "Admin reads orders" on public.orders for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin updates orders" on public.orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admin deletes orders" on public.orders for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  kind text not null,
  item_id uuid,
  name text not null,
  price numeric(12,2) not null default 0,
  details text not null default '',
  delivery_request text not null default ''
);
create index order_items_order_id_idx on public.order_items (order_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Admin reads order items" on public.order_items for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Submission counter for the public payment-notification form
create table public.request_counters (
  key text primary key,
  attempts int not null,
  window_start timestamptz not null default now()
);
alter table public.request_counters enable row level security;
revoke all on public.request_counters from anon, authenticated;
grant all on public.request_counters to service_role;

create function public.take_request_slot(_key text, _limit int, _window interval)
returns boolean
language sql
set search_path = ''
as $$
  insert into public.request_counters as a (key, attempts) values (_key, 1)
  on conflict (key) do update set
    attempts = case when a.window_start < now() - _window then 1 else a.attempts + 1 end,
    window_start = case when a.window_start < now() - _window then now() else a.window_start end
  returning a.attempts <= _limit;
$$;
revoke execute on function public.take_request_slot(text, int, interval) from public, anon, authenticated;
grant execute on function public.take_request_slot(text, int, interval) to service_role;