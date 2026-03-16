import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// GET /api/products/partner?partnerId=xxx — Get all products for a partner
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const partnerId = searchParams.get('partnerId');

        if (!partnerId) {
            return NextResponse.json({ success: false, error: 'partnerId required' }, { status: 400 });
        }

        const supabase = createServerClient();
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('partner_id', partnerId)
            .eq('is_active', true)
            .order('created_at', { ascending: false });

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, products: data || [] });

    } catch (err: any) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}

// POST /api/products/partner — Add a new product
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { partnerId, storeName, provinceSlug, name, price, description, category, imageUrl, mayarPaymentLink, isHampers } = body;

        if (!partnerId || !name || !price || !mayarPaymentLink) {
            return NextResponse.json({ success: false, error: 'partnerId, name, price, dan mayarPaymentLink wajib diisi' }, { status: 400 });
        }

        // Validate Mayar link format (Support mayar.id and myr.id)
        const isMayarLink = mayarPaymentLink.startsWith('https://mayar.id/') ||
            (mayarPaymentLink.startsWith('https://') && mayarPaymentLink.includes('.myr.id/'));

        if (!isMayarLink) {
            return NextResponse.json({
                success: false,
                error: 'Link pembayaran harus dari Mayar (contoh: mayar.id/... atau myr.id/...)'
            }, { status: 400 });
        }

        const supabase = createServerClient();

        // Check partner product limit
        const { data: partner } = await supabase
            .from('partners')
            .select('package_id')
            .eq('id', partnerId)
            .single();

        if (partner) {
            const { count } = await supabase
                .from('products')
                .select('id', { count: 'exact', head: true })
                .eq('partner_id', partnerId)
                .eq('is_active', true);

            const limits: Record<string, number | null> = { starter: 5, pro: 20, korporasi: null };
            const limit = limits[partner.package_id];
            if (limit !== null && (count ?? 0) >= limit) {
                return NextResponse.json({
                    success: false,
                    error: `Batas produk paket ${partner.package_id} (${limit} produk) sudah tercapai. Upgrade paket untuk menambah lebih banyak.`
                }, { status: 403 });
            }
        }

        const { data, error } = await supabase
            .from('products')
            .insert({
                partner_id: partnerId,
                store_name: storeName,
                province_slug: provinceSlug,
                name,
                price: Number(price),
                description,
                category,
                image_url: imageUrl || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80',
                mayar_payment_link: mayarPaymentLink,
                is_hampers: Boolean(isHampers),
                is_active: true,
            })
            .select()
            .single();

        if (error) {
            console.error('[GeoBis Products] Insert error:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, product: data });

    } catch (err: any) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}

// DELETE /api/products/partner?productId=xxx — Soft delete a product
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const partnerId = searchParams.get('partnerId');

        if (!productId || !partnerId) {
            return NextResponse.json({ success: false, error: 'productId and partnerId required' }, { status: 400 });
        }

        const supabase = createServerClient();
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', productId)
            .eq('partner_id', partnerId); // Security: only delete own products

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (err: any) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
