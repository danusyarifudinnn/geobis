import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createServerClient } from '@/lib/supabase'; // Using Service Role for admin updates

// POST /api/partners — Register a new mitra
export async function POST(request: Request) {
    try {
        const supabaseAuth = await createClient();
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { id, email, ownerName, storeName, mobile, category, province, provinceSlug, packageId, storeAddress } = body;

        if (!id || id !== user.id) {
            return NextResponse.json({ success: false, error: 'User ID mismatch' }, { status: 403 });
        }

        if (!email || !ownerName || !storeName || !province || !packageId) {
            return NextResponse.json({ success: false, error: 'Data tidak lengkap' }, { status: 400 });
        }

        const supabaseService = createServerClient();

        // 🟢 PAYMENT-FIRST LOGIC: 
        // Starter = auto active (langsung masuk 'partners')
        // Pro = masuk 'partner_leads' (draft) sampai dibayar
        const isPaid = packageId === 'pro';

        if (isPaid) {
            console.log(`[Partners API] Saving lead for user ${user.id} (${email})...`);

            const { error: leadError } = await supabaseService
                .from('partner_leads')
                .upsert({
                    id: user.id,
                    email: email.toLowerCase(),
                    owner_name: ownerName,
                    store_name: storeName,
                    whatsapp: mobile || "",
                    category,
                    province,
                    province_slug: provinceSlug,
                    package_id: packageId,
                    store_address: storeAddress || "",
                });

            if (leadError) {
                console.error('[Partners API] Lead save error:', leadError);
                return NextResponse.json({ success: false, error: 'Gagal menyiapkan pendaftaran. Pastikan tabel `partner_leads` sudah dibuat.' }, { status: 500 });
            }

            return NextResponse.json({ success: true, status: 'pending_payment', isLead: true });
        }

        // 🔵 STARTER LOGIC (Immediate Activation)
        console.log(`[Partners API] Creating direct entry for Starter package: ${email}`);

        // 1. Insert into partners
        const { data, error } = await supabaseService
            .from('partners')
            .upsert({
                id: user.id,
                email: email.toLowerCase(),
                owner_name: ownerName,
                store_name: storeName,
                whatsapp: mobile || "",
                category,
                province,
                province_slug: provinceSlug,
                package_id: packageId,
                status: 'active',
                store_address: storeAddress || "",
            })
            .select('id, status')
            .single();

        if (error) {
            console.error('[GeoBis Partners] Supabase insert error:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        // 2. Starter = active immediately, sync role
        console.log(`[Partners API] Syncing role for Starter user ${user.id}...`);

        await supabaseService.from('app_users').update({ role: 'mitra' }).eq('id', user.id);
        await supabaseService.auth.admin.updateUserById(user.id, { app_metadata: { role: 'mitra' } });

        return NextResponse.json({ success: true, partnerId: data.id, status: data.status });

    } catch (err: any) {
        console.error('[GeoBis Partners] Error:', err.message);
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}

// GET /api/partners — Get partner by ID (for session verification)
export async function GET(request: Request) {
    try {
        const supabaseAuth = await createClient();
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const supabaseService = createServerClient();

        // 1. Try to find in active partners
        let { data, error } = await supabaseService
            .from('partners')
            .select('*')
            .eq('id', user.id)
            .single();

        if (data && !error) {
            return NextResponse.json({ success: true, partner: data });
        }

        // 2. If not found, check if they are in partner_leads (pending payment)
        console.log(`[Partners API] Partner not found, checking leads for ${user.id}...`);
        const { data: lead, error: leadError } = await supabaseService
            .from('partner_leads')
            .select('*')
            .eq('id', user.id)
            .single();

        if (lead && !leadError) {
            return NextResponse.json({
                success: true,
                partner: {
                    ...lead,
                    status: 'pending' // Force status for UI consistency
                },
                isLead: true
            });
        }

        return NextResponse.json({ success: false, error: 'Mitra tidak ditemukan' }, { status: 404 });

    } catch (err: any) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
// PUT /api/partners — Update partner profile
export async function PUT(request: Request) {
    try {
        const supabaseAuth = await createClient();
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { storeName, ownerName, category, storeAddress } = body;

        if (!storeName || !ownerName || !category) {
            return NextResponse.json({ success: false, error: 'Data tidak lengkap' }, { status: 400 });
        }

        const supabaseService = createServerClient();

        const { data, error } = await supabaseService
            .from('partners')
            .update({
                store_name: storeName,
                owner_name: ownerName,
                category: category,
                store_address: storeAddress || "",
            })
            .eq('id', user.id)
            .select()
            .single();

        if (error) {
            console.error('[GeoBis Partners] Update error:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, partner: data });

    } catch (err: any) {
        return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
    }
}
