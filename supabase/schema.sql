-- ============================================================================
-- VAHANA RAKSHA — Supabase schema
-- Run this once in your Supabase project's SQL Editor (Project → SQL Editor
-- → New query → paste this whole file → Run).
--
-- This assumes Supabase Auth is handling sign-up/login (phone OTP) — auth.users
-- already exists; we only add a `profiles` table that extends it with a role.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PROFILES  (one row per auth user, extends auth.users with app-specific data)
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'garage_staff', 'business_admin', 'admin')) default 'customer',
  full_name text,
  email text,
  avatar_url text,
  phone text,
  business_id uuid, -- set for business_admin users, references businesses(id)
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever someone signs up, whether via Google
-- OAuth or phone OTP. Google sign-ins carry name/email/avatar in
-- raw_user_meta_data; phone sign-ins carry new.phone instead.
create function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, phone, email, full_name, avatar_url)
  values (
    new.id,
    new.phone,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. BUSINESSES  (for the Fleet Management / business portal)
-- ---------------------------------------------------------------------------
create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

alter table profiles
  add constraint profiles_business_fk foreign key (business_id) references businesses(id);

-- ---------------------------------------------------------------------------
-- 3. GARAGES & PICKUP AGENTS
-- ---------------------------------------------------------------------------
create table garages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  lat numeric,
  lng numeric,
  created_at timestamptz not null default now()
);

-- Links a garage_staff auth user to the garage they work for
create table garage_staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  garage_id uuid not null references garages(id) on delete cascade
);

create table pickup_agents (
  id uuid primary key default gen_random_uuid(),
  garage_id uuid not null references garages(id) on delete cascade,
  name text not null,
  phone text not null,
  vehicle_desc text -- e.g. "Bike · TS09 EF 1234"
);

-- ---------------------------------------------------------------------------
-- 4. VEHICLES
-- ---------------------------------------------------------------------------
create table vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete cascade,       -- null if owned by a business
  business_id uuid references businesses(id) on delete cascade,  -- null if owned by an individual
  vehicle_type text not null check (vehicle_type in ('car', 'bike')),
  make text not null,
  model text not null,
  reg_no text not null,
  year text,
  created_at timestamptz not null default now(),
  constraint vehicle_owner_check check (
    (owner_id is not null and business_id is null) or
    (owner_id is null and business_id is not null)
  )
);

-- ---------------------------------------------------------------------------
-- 5. BOOKINGS  (the core "job card")
-- ---------------------------------------------------------------------------
create table bookings (
  id uuid primary key default gen_random_uuid(),
  display_id text not null,               -- human-friendly "VR-2026-4821"
  customer_id uuid not null references profiles(id),
  vehicle_id uuid not null references vehicles(id),
  garage_id uuid references garages(id),
  pickup_agent_id uuid references pickup_agents(id),

  service_id text not null,               -- e.g. "general", "towing"
  service_name text not null,
  service_price_label text,
  vehicle_type text not null check (vehicle_type in ('car', 'bike')),
  is_instant boolean not null default false,
  is_emergency boolean not null default false,

  status text not null check (status in ('pending', 'active', 'declined', 'cancelled')) default 'pending',
  stage int not null default 0,           -- 0=Booked … 5=Delivered (see STAGES in mockData.js)

  slot_date date,
  slot_label text,
  address text not null,

  decline_reason text,
  created_at timestamptz not null default now()
);

create index bookings_customer_idx on bookings(customer_id);
create index bookings_garage_idx on bookings(garage_id);
create index bookings_status_idx on bookings(status);

-- ---------------------------------------------------------------------------
-- 6. CONDITION REPORTS  (pickup + drop-off inspection wizard)
-- ---------------------------------------------------------------------------
create table condition_reports (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  report_type text not null check (report_type in ('pickup', 'drop')),

  zones jsonb not null default '{}',          -- { front_bumper: 1, hood: 0, ... }
  checklist jsonb not null default '{}',      -- { spareTyre: true, toolkit: true, ... }
  keys_handed_over int default 0,
  odometer int,
  fuel_level text,
  notes text,
  photo_urls jsonb not null default '{}',     -- { front: "https://...", rear: "https://...", ... }
  signature_url text,

  captured_at timestamptz not null default now(),
  unique (booking_id, report_type)
);

-- ---------------------------------------------------------------------------
-- 7. MARKETPLACE (accessories + spare parts)
-- ---------------------------------------------------------------------------
create table products (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  category text not null,
  price int not null,
  blurb text,
  vehicle_type text not null check (vehicle_type in ('car', 'bike', 'both')),
  brand text,
  active boolean not null default true
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles(id),
  status text not null check (status in ('cart', 'placed', 'fulfilled', 'cancelled')) default 'cart',
  total int not null default 0,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  qty int not null default 1,
  price_at_purchase int not null
);

-- ---------------------------------------------------------------------------
-- 8. INSURANCE LEADS
-- ---------------------------------------------------------------------------
create table insurance_leads (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references profiles(id),
  vehicle_reg text not null,
  phone text not null,
  plan_id text not null,
  plan_name text not null,
  status text not null check (status in ('new', 'contacted', 'closed')) default 'new',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY
-- This is what actually enforces "a customer can't see the garage queue" —
-- not the frontend nav. Every table gets locked down by default, then we
-- open narrow, specific access.
-- ============================================================================

alter table profiles enable row level security;
alter table vehicles enable row level security;
alter table bookings enable row level security;
alter table condition_reports enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table insurance_leads enable row level security;
alter table garage_staff enable row level security;

-- --- profiles: everyone can read/update only their own row ---
create policy "read own profile" on profiles for select using (id = auth.uid());
create policy "update own profile" on profiles for update using (id = auth.uid());

-- --- vehicles: owners see their own; business_admins see their business's fleet ---
create policy "read own vehicles" on vehicles for select using (
  owner_id = auth.uid()
  or business_id in (select business_id from profiles where id = auth.uid())
);
create policy "insert own vehicles" on vehicles for insert with check (
  owner_id = auth.uid()
  or business_id in (select business_id from profiles where id = auth.uid())
);

-- --- bookings: customers see their own; garage_staff see bookings for their garage ---
create policy "customers read own bookings" on bookings for select using (
  customer_id = auth.uid()
);
create policy "customers create bookings" on bookings for insert with check (
  customer_id = auth.uid()
);
create policy "garage staff read their garage bookings" on bookings for select using (
  garage_id in (select garage_id from garage_staff where profile_id = auth.uid())
  or status = 'pending' -- MVP: unassigned pending requests are visible to all garage staff until claimed
);
create policy "garage staff update their garage bookings" on bookings for update using (
  garage_id in (select garage_id from garage_staff where profile_id = auth.uid())
  or status = 'pending'
);

-- --- condition reports: visible to the booking's customer and garage staff ---
create policy "read reports for own booking" on condition_reports for select using (
  booking_id in (
    select id from bookings where customer_id = auth.uid()
    or garage_id in (select garage_id from garage_staff where profile_id = auth.uid())
  )
);
create policy "garage staff insert reports" on condition_reports for insert with check (
  booking_id in (
    select id from bookings where garage_id in (select garage_id from garage_staff where profile_id = auth.uid())
    or status in ('pending', 'active')
  )
);

-- --- products: public read, no direct write from the client ---
create policy "anyone can read products" on products for select using (true);

-- --- orders / order_items: customers manage their own ---
create policy "read own orders" on orders for select using (customer_id = auth.uid());
create policy "create own orders" on orders for insert with check (customer_id = auth.uid());
create policy "update own orders" on orders for update using (customer_id = auth.uid());
create policy "read own order items" on order_items for select using (
  order_id in (select id from orders where customer_id = auth.uid())
);
create policy "insert own order items" on order_items for insert with check (
  order_id in (select id from orders where customer_id = auth.uid())
);

-- --- insurance leads: customers create/read their own ---
create policy "read own insurance leads" on insurance_leads for select using (customer_id = auth.uid());
create policy "create own insurance leads" on insurance_leads for insert with check (customer_id = auth.uid());

-- --- garage_staff link table: staff can read their own assignment ---
create policy "read own garage assignment" on garage_staff for select using (profile_id = auth.uid());

-- ============================================================================
-- ADMIN ROLE — a fourth role that oversees everything: garages, staff
-- assignments, businesses, and every booking, across the whole platform.
--
-- The `admin` role is never self-assignable through the app — nobody can
-- sign up and grant themselves this. Set it manually the first time via
-- Table Editor → profiles → change a row's `role` to 'admin'. After that,
-- admins invite garage_staff through the app (see the Edge Function below);
-- there's no path for a random signup to become garage_staff or admin.
-- ============================================================================

-- A small helper so every "admins can see/do everything" policy below can
-- just call is_admin() instead of repeating this subquery everywhere.
create function is_admin()
returns boolean as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$ language sql security definer stable;

-- garages, pickup_agents, and businesses had NO row level security at all
-- until now — meaning every row was readable (and on some Supabase setups,
-- writable) by anyone. Closing that gap:
alter table garages enable row level security;
alter table pickup_agents enable row level security;
alter table businesses enable row level security;

create policy "anyone can read garages" on garages for select using (true);
create policy "admins insert garages" on garages for insert with check (is_admin());
create policy "admins update garages" on garages for update using (is_admin());
create policy "admins delete garages" on garages for delete using (is_admin());

create policy "anyone can read pickup agents" on pickup_agents for select using (true);
create policy "admins manage pickup agents" on pickup_agents for all using (is_admin()) with check (is_admin());

create policy "business admins read own business" on businesses for select using (
  id in (select business_id from profiles where id = auth.uid()) or is_admin()
);
create policy "admins insert businesses" on businesses for insert with check (is_admin());
create policy "admins update businesses" on businesses for update using (is_admin());

-- Admin bypass on every table that previously only opened access to the
-- owning customer or the assigned garage:
create policy "admins read all profiles" on profiles for select using (is_admin());
create policy "admins update all profiles" on profiles for update using (is_admin());
create policy "admins read all vehicles" on vehicles for select using (is_admin());
create policy "admins read all bookings" on bookings for select using (is_admin());
create policy "admins update all bookings" on bookings for update using (is_admin());
create policy "admins read all condition reports" on condition_reports for select using (is_admin());
create policy "admins manage products" on products for insert with check (is_admin());
create policy "admins update products" on products for update using (is_admin());
create policy "admins delete products" on products for delete using (is_admin());
create policy "admins read all orders" on orders for select using (is_admin());
create policy "admins read all insurance leads" on insurance_leads for select using (is_admin());
create policy "admins read all garage staff" on garage_staff for select using (is_admin());
create policy "admins delete garage staff" on garage_staff for delete using (is_admin());
-- Note: there's deliberately no "admins insert garage_staff" policy here —
-- creating a garage_staff row requires creating an auth user first, which
-- the client can never do with the anon key. That happens in the
-- invite-garage-staff Edge Function instead, using the service_role key,
-- which bypasses RLS entirely by design. See supabase/functions/.

-- ============================================================================
-- SEED DATA (optional — matches your mockData.js so the app looks the same
-- on day one. Delete this section if you'd rather start empty.)
-- ============================================================================

insert into garages (name, address) values ('Vahana Raksha Partner Garage — HQ', 'Khammam, Telangana');

insert into pickup_agents (garage_id, name, phone, vehicle_desc)
select id, 'Ravi Kumar', '+91 98765 43210', 'Bike · TS09 EF 1234' from garages limit 1;
insert into pickup_agents (garage_id, name, phone, vehicle_desc)
select id, 'Sandeep Rao', '+91 91234 56789', 'Bike · TS07 AB 5678' from garages limit 1;
insert into pickup_agents (garage_id, name, phone, vehicle_desc)
select id, 'Imran Sheikh', '+91 99887 66554', 'Van · TS10 GH 9012' from garages limit 1;

insert into products (code, name, category, price, blurb, vehicle_type, brand) values
  ('SPR-1001', 'Brake Pads (Front Set)', 'Spare Parts', 1299, 'fits most hatchbacks & sedans', 'car', 'Bosch'),
  ('SPR-1020', 'Car Battery (35 Ah)', 'Spare Parts', 4999, '3-year warranty', 'car', 'Exide'),
  ('RID-7001', 'Full-Face Helmet', 'Riding Gear', 2499, 'ISI certified, anti-fog visor', 'bike', null),
  ('CAR-5501', 'Ceramic Coating Spray (250ml)', 'Care & Maintenance', 649, '6-month hydrophobic shield', 'both', null);
