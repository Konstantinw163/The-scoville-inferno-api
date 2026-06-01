create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    description text,
    price numeric(10,2) not null check (price >= 0),
    category text,
    image_url text,
    origin text,
    scoville integer check (scoville >= 0),
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    email text not null unique,
    password_hash text not null,
    role text not null default 'user' check (role in ('user', 'admin')),
    created_at timestamptz default now() not null
);

create table if not exists public.carts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null unique,
    items jsonb not null default '[]'::jsonb,
    updated_at timestamptz default now() not null
);

create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    products jsonb not null,
    total numeric(10,2) not null check (total >= 0),
    full_name text not null,
    phone_number text not null,
    city text not null,
    shipping_address text not null,
    status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Delivered', 'Shipped')),
    payment_method text not null default 'Debit Card' check (payment_method in ('Debit Card', 'Digital Wallet', 'Cash On Delivery')),
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);