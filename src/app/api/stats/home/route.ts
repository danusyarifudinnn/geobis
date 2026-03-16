import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export async function GET() {
    try {
        const supabase = createServerClient();

        // 1. Fetch 5 latest active products
        const { data: latestProducts, error: productsError } = await supabase
            .from('products')
            .select(`
                id,
                name,
                price,
                image_url,
                store_name,
                province_slug,
                mayar_payment_link
            `)
            .eq('is_active', true)
            .order('created_at', { ascending: false })
            .limit(5);

        if (productsError) {
            console.error('[Stats API] Products fetch error:', productsError);
        }

        // 2. Fetch partner count
        const { count: partnerCount, error: countError } = await supabase
            .from('partners')
            .select('*', { count: 'exact', head: true });

        if (countError) {
            console.error('[Stats API] Partner count error:', countError);
        }

        return NextResponse.json({
            success: true,
            latestProducts: latestProducts || [],
            partnerCount: partnerCount || 0
        });

    } catch (err: any) {
        console.error('[Stats API] Error:', err.message);
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
