import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

/**
 * Mayar Webhook Handler
 * POST /api/webhook/mayar
 *
 * Called by Mayar.id when a payment is confirmed.
 * Auto-upgrades partner role from 'pending' to 'active'.
 *
 * Setup: Di dashboard Mayar → Settings → Webhook → add URL:
 *   https://yourdomain.com/api/webhook/mayar
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();

        console.log('[GeoBis Webhook] Received Mayar event:', JSON.stringify(body).substring(0, 300));

        // Mayar webhook payload structure:
        // { event: "payment.success", data: { customer: { email }, amount, status, ... } }
        const event = body?.event || body?.type;
        const data = body?.data || body;

        // Only process successful payment events
        const isPaymentSuccess = event === 'payment.success' ||
            event === 'invoice.paid' ||
            data?.status === 'paid' ||
            data?.status === 'settlement';

        if (!isPaymentSuccess) {
            console.log('[GeoBis Webhook] Non-payment event, skipping:', event);
            return NextResponse.json({ received: true, skipped: true });
        }

        // Extract customer email from various possible Mayar payload structures
        const customerEmail =
            data?.customer?.email ||
            data?.buyer_email ||
            data?.email ||
            body?.customer_email;

        if (!customerEmail) {
            console.warn('[GeoBis Webhook] No customer email in payload:', JSON.stringify(body).substring(0, 200));
            return NextResponse.json({ received: true, error: 'No email in payload' });
        }

        const supabase = createServerClient();

        // 1. Check if it's a new lead (Clean DB approach)
        console.log(`[GeoBis Webhook] Looking for lead with email: ${customerEmail}`);
        const { data: lead, error: leadError } = await supabase
            .from('partner_leads')
            .select('*')
            .eq('email', customerEmail.toLowerCase())
            .single();

        let partnerId = lead?.id;

        if (!leadError && lead) {
            console.log(`[GeoBis Webhook] Found lead for ${customerEmail}. Converting to Partner...`);

            // Create partner from lead
            const { error: insertError } = await supabase
                .from('partners')
                .upsert({
                    id: lead.id,
                    email: lead.email,
                    owner_name: lead.owner_name,
                    store_name: lead.store_name,
                    whatsapp: lead.whatsapp,
                    category: lead.category,
                    province: lead.province,
                    province_slug: lead.province_slug,
                    package_id: lead.package_id,
                    status: 'active',
                    store_address: lead.store_address,
                });

            if (insertError) {
                console.error('[GeoBis Webhook] Failed to convert lead to partner:', insertError);
                return NextResponse.json({ received: true, error: insertError.message }, { status: 500 });
            }

            // Cleanup lead
            await supabase.from('partner_leads').delete().eq('id', lead.id);
            console.log(`[GeoBis Webhook] Lead converted successfully for ${customerEmail}`);
        } else {
            // 2. Fallback: Check if already in partners table (Legacy or update flow)
            console.log(`[GeoBis Webhook] No lead found for ${customerEmail}. Checking partners table...`);
            const { data: partner, error: findError } = await supabase
                .from('partners')
                .select('id, email, status, package_id')
                .eq('email', customerEmail.toLowerCase())
                .single();

            if (findError || !partner) {
                console.warn('[GeoBis Webhook] No lead or partner found for email:', customerEmail);
                return NextResponse.json({ received: true, not_a_partner: true });
            }

            partnerId = partner.id;

            // Update status if not already active
            if (partner.status !== 'active') {
                const { error: updateError } = await supabase
                    .from('partners')
                    .update({ status: 'active' })
                    .eq('id', partner.id);

                if (updateError) {
                    console.error('[GeoBis Webhook] Failed to activate existing partner:', updateError);
                    return NextResponse.json({ received: true, error: updateError.message }, { status: 500 });
                }
            }
        }

        // 🟢 SYNC ROLE: Ensure user has 'mitra' role
        if (partnerId) {
            console.log(`[GeoBis Webhook] Syncing roles for user ${partnerId}...`);
            await supabase.from('app_users').update({ role: 'mitra' }).eq('id', partnerId);
            await supabase.auth.admin.updateUserById(partnerId, { app_metadata: { role: 'mitra' } });
        }

        console.log(`[GeoBis Webhook] ✅ Process complete for: ${customerEmail}`);
        return NextResponse.json({ received: true, activated: true, email: customerEmail });

    } catch (err: any) {
        console.error('[GeoBis Webhook] Error:', err.message);
        // Always return 200 to Mayar so they don't retry indefinitely
        return NextResponse.json({ received: true, error: err.message });
    }
}
