# Panduan Setup: Supabase Auth, Google OAuth & Role (RBAC)

Berikut adalah panduan lengkap dan perintah SQL untuk mengatur sistem Autentikasi menggunakan Google OAuth beserta pembuatan tabel role terpadu di Supabase.

## 1. Konfigurasi Google OAuth di Supabase
Sebelum menjalankan SQL, kamu harus mengaktifkan Google Provider di dashboard Supabase kamu:
1. Masuk ke **Supabase Dashboard** -> **Authentication** -> **Providers**.
2. Pilih **Google** dan aktifkan (Enable).
3. Kamu akan diminta memasukkan `Client ID` dan `Client Secret`.
4. Buka [Google Cloud Console](https://console.cloud.google.com/):
   - Buat Project baru (misal: GeoBis Auth).
   - Masuk ke **APIs & Services** -> **OAuth consent screen** (Pilih External, isi nama aplikasi dan email).
   - Masuk ke **Credentials** -> **Create Credentials** -> **OAuth client ID**.
   - Pilih tipe aplikasi **Web application**.
   - Di bagian **Authorized origin URIs**, masukkan URL Supabase kamu (misal: `https://tstyuykcqktnottfoshk.supabase.co`).
   - Di bagian **Authorized redirect URIs**, masukkan URL callback Supabase ini: `https://tstyuykcqktnottfoshk.supabase.co/auth/v1/callback`.
   - Simpan, lalu copy **Client ID** dan **Client Secret** ke dashboard Supabase tadi.
   - Klik **Save** di Supabase.

---

## 2. Perintah SQL: Tabel Users & Trigger Role Otomatis
Jalankan SQL berikut di menu **SQL Editor** Supabase. Script ini akan membuat tabel `app_users` untuk menyimpan role (sebagai user, mitra, atau admin) dan secara otomatis menambahkan user baru ke tabel ini setiap kali ada yang login via Google.

```sql
-- 1. Buat custom tipe ENUM untuk role pengguna
CREATE TYPE user_role AS ENUM ('user', 'mitra', 'admin');

-- 2. Buat tabel app_users yang terhubung langsung ke sistem Auth Supabase
CREATE TABLE app_users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    role user_role DEFAULT 'user'::user_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Aktifkan Row Level Security (RLS) di tabel app_users
ALTER TABLE app_users ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policy: Users hanya bisa melihat dan mengedit data mereka sendiri
CREATE POLICY "Users view own profile" ON app_users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON app_users FOR UPDATE USING (auth.uid() = id);

-- FIX RECURSION: Gunakan auth.jwt() agar tidak looping saat cek role admin
CREATE POLICY "Admin view all profiles" ON app_users FOR SELECT USING (
  (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

-- 5. Buat fungsi Trigger untuk otomatis memasukkan data ke app_users saat user baru login pertamakali via Google
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.app_users (id, email, full_name, avatar_url, role)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    'user' -- default role adalah 'user'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Pasang fungsi Trigger ke sistem auth.users Supabase
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

---

## 3. Update Relasi Tabel `partners` & `products` (Migrasi dari skema sebelumnya)

Karena sekarang kita menggunakan `app_users`, tabel `partners` harus diubah agar tersambung ke `app_users.id` yang asli dari Google Auth.
Jalankan perintah ini **HANYA JIKA** kamu belum memiliki data penting di tabel partners/products. Jika sudah ada data, tabel harus dikosongkan terlebih dahulu karena relasi _foreign key_ akan diubah.

```sql
-- HAPUS SEMUA DATA SEMENTARA (Karena relasi berubah, pastikan ini hanya dilakukan di tahap development)
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE partners CASCADE;

-- Ubah id di partners agar nyambung ke auth.users
ALTER TABLE partners DROP CONSTRAINT IF EXISTS partners_pkey CASCADE;
ALTER TABLE partners ALTER COLUMN id SET DATA TYPE UUID;
ALTER TABLE partners ADD PRIMARY KEY (id);
ALTER TABLE partners ADD CONSTRAINT fk_user_id FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- RLS Update untuk Partners & Products menggunakan auth.uid()
ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Partner cuma bisa CRUD data tokonya sendiri
CREATE POLICY "Mitra manage own store" ON partners USING (auth.uid() = id);
-- Produk cuma bisa di-CRUD oleh pemilik (mitra)
CREATE POLICY "Mitra manage own products" ON products USING (
  partner_id = auth.uid()
);

-- Public tetap bisa Read (Untuk halaman Explore)
CREATE POLICY "Public read partners" ON partners FOR SELECT USING (true);
CREATE POLICY "Public read active products" ON products FOR SELECT USING (is_active = true);
```

Setelah SQL ini selesai dijalankan, kabari saya! Saya akan mengubah kode Next.js nya (Navbar, guard, login otomatis, dan pencegahan mitra membeli produk) sesuai skema ini.
