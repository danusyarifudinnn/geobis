import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

/**
 * GET /api/products/province/[slug]
 * Fetch all active products for a specific province slug from Supabase.
 * Used by the explore/[slug] page to show real partner products.
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        if (!slug) {
            return NextResponse.json({ success: false, error: 'Province slug required' }, { status: 400 });
        }

        const supabase = createServerClient();

        const { data, error } = await supabase
            .from('products')
            .select(`
                id,
                name,
                price,
                description,
                category,
                image_url,
                mayar_payment_link,
                is_hampers,
                store_name,
                province_slug,
                created_at
            `)
            .eq('province_slug', slug)
            .eq('is_active', true)
            .order('created_at', { ascending: false });

        if (error) {
            console.error(`[GeoBis Province Products] Error fetching ${slug}:`, error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, products: data || [], province: slug });

    } catch (err: any) {
        console.error('[GeoBis Province Products] Error:', err.message);
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
