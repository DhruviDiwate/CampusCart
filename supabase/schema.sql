-- CampusCart Supabase Schema (Database + Auth + Storage + RLS)
-- Run this in your Supabase SQL Editor when connecting a live Supabase project.

-- 1. Profiles table (linked to auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  campus_email text not null,
  department text default 'Computer Science',
  graduation_year text default '2027',
  campus_name text default 'Main Campus',
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Automatically provision a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, campus_email, department, graduation_year)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'department', 'Computer Science'),
    coalesce(new.raw_user_meta_data->>'graduation_year', '2027')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Products table
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  seller_id uuid references public.profiles(id) on delete cascade not null,
  seller_name text not null,
  seller_department text default 'Verified Campus Student',
  seller_badge text default 'Verified .edu',
  title text not null,
  description text not null,
  price numeric(10, 2) not null check (price > 0),
  sample_retail_price numeric(10, 2),
  category text not null,
  condition text not null check (condition in ('New', 'Like New', 'Good', 'Fair')),
  meetup_location text default 'Student Union Atrium',
  image_url text,
  specs jsonb default '{}'::jsonb,
  status text default 'active' check (status in ('active', 'sold')),
  featured boolean default false,
  is_sample boolean default false,
  created_at timestamptz default now()
);

alter table public.products enable row level security;

drop policy if exists "Products are viewable by everyone" on public.products;
create policy "Products are viewable by everyone"
  on public.products for select using (true);

drop policy if exists "Authenticated users can insert products" on public.products;
create policy "Authenticated users can insert products"
  on public.products for insert with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update their own products" on public.products;
create policy "Sellers can update their own products"
  on public.products for update using (auth.uid() = seller_id) with check (auth.uid() = seller_id);

drop policy if exists "Sellers can delete their own products" on public.products;
create policy "Sellers can delete their own products"
  on public.products for delete using (auth.uid() = seller_id);

-- 3. Saved Products (Wishlist) table
-- product_id is stored as text so both live UUID products and demo catalog IDs can be wishlisted cleanly
create table if not exists public.saved_products (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  product_id text not null,
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

alter table public.saved_products enable row level security;

drop policy if exists "Users can view their own saved products" on public.saved_products;
create policy "Users can view their own saved products"
  on public.saved_products for select using (auth.uid() = user_id);

drop policy if exists "Users can save products" on public.saved_products;
create policy "Users can save products"
  on public.saved_products for insert with check (auth.uid() = user_id);

drop policy if exists "Users can unsave products" on public.saved_products;
create policy "Users can unsave products"
  on public.saved_products for delete using (auth.uid() = user_id);

-- 4. Enquiries table
create table if not exists public.enquiries (
  id uuid default gen_random_uuid() primary key,
  product_id text not null,
  product_title text not null,
  buyer_id uuid references auth.users on delete cascade not null,
  buyer_name text not null,
  buyer_email text not null,
  seller_id text,
  seller_name text not null,
  message text not null,
  offer_price numeric(10, 2),
  status text default 'pending' check (status in ('pending', 'replied', 'closed')),
  reply_note text,
  created_at timestamptz default now()
);

alter table public.enquiries enable row level security;

drop policy if exists "Users can view enquiries they sent or received" on public.enquiries;
create policy "Users can view enquiries they sent or received"
  on public.enquiries for select using (
    auth.uid() = buyer_id or auth.uid()::text = seller_id
  );

drop policy if exists "Authenticated users can send enquiries" on public.enquiries;
create policy "Authenticated users can send enquiries"
  on public.enquiries for insert with check (auth.uid() = buyer_id);

drop policy if exists "Participants can update enquiry status" on public.enquiries;
create policy "Participants can update enquiry status"
  on public.enquiries for update using (
    auth.uid() = buyer_id or auth.uid()::text = seller_id
  );

-- 5. Storage bucket for product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Product images are publicly accessible" on storage.objects;
create policy "Product images are publicly accessible"
  on storage.objects for select using (bucket_id = 'product-images');

drop policy if exists "Authenticated users can upload product images" on storage.objects;
create policy "Authenticated users can upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own product images" on storage.objects;
create policy "Users can delete their own product images"
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
