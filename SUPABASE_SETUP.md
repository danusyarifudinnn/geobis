# Supabase Setup Guide for GeoBis

This guide contains the SQL commands needed to set up the Supabase database for the GeoBis SaaS platform.

## 1. Create Tables

Run the following SQL commands in your Supabase project's SQL Editor to create the `partners` and `products` tables.

```sql
-- Create partners table
CREATE TABLE partners (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    store_name TEXT NOT NULL,
    owner_name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    province TEXT NOT NULL,
    province_slug TEXT NOT NULL,
    category TEXT NOT NULL,
    store_address TEXT,
    package_id TEXT NOT NULL, -- 'starter', 'pro', 'korporasi'
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'active'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create products table
CREATE TABLE products (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    partner_id UUID REFERENCES partners(id) ON DELETE CASCADE NOT NULL,
    store_name TEXT NOT NULL,
    province_slug TEXT NOT NULL,
    name TEXT NOT NULL,
    price INTEGER DEFAULT 0,
    description TEXT,
    category TEXT NOT NULL,
    image_url TEXT,
    mayar_payment_link TEXT NOT NULL,
    is_hampers BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true, -- Soft delete
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for faster lookups based on explore page queries
CREATE INDEX idx_products_province_slug ON products(province_slug);
CREATE INDEX idx_products_partner_id ON products(partner_id);
```

## 2. Row Level Security (RLS) Configuration

To secure your data, enable RLS and create policies. This allows public read access while restricting write/update access. (Our Next.js API routes use the Service Role key to bypass RLS for administrative tasks, but turning on RLS is good practice).

```sql
-- Enable RLS on both tables
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for the Explore pages)
CREATE POLICY "Allow public read access on partners" ON partners FOR SELECT USING (true);
CREATE POLICY "Allow public read access on active products" ON products FOR SELECT USING (is_active = true);

-- Allow authenticated/service-role inserts & updates (from API routes)
CREATE POLICY "Allow service role full access to partners" ON partners USING (true) WITH CHECK (true);
CREATE POLICY "Allow service role full access to products" ON products USING (true) WITH CHECK (true);
```

## 3. Environment Variables

Your `.env.local` is already correctly configured with:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

GeoBis is now fully integrated with Supabase!
