import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Client-side Supabase client (uses anon key)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client with service role (bypasses RLS)
export function createServerClient() {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    return createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false }
    });
}

// ─── Database Types ───────────────────────────────────────────

export interface DbPartner {
    id: string;
    email: string;
    owner_name: string;
    store_name: string;
    mobile: string | null;
    category: string;
    province: string;
    province_slug: string;
    package_id: 'starter' | 'pro' | 'korporasi';
    role: 'mitra' | 'admin';
    status: 'pending' | 'active';
    store_address: string | null;
    store_lat: number | null;
    store_lng: number | null;
    mayar_customer_id: string | null;
    joined_at: string;
    created_at: string;
}

export interface DbProduct {
    id: string;
    partner_id: string;
    store_name: string;
    province_slug: string;
    name: string;
    price: number;
    description: string;
    category: string;
    image_url: string;
    mayar_payment_link: string;
    is_hampers: boolean;
    is_active: boolean;
    created_at: string;
}
