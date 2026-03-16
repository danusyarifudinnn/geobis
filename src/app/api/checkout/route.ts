import { NextResponse } from 'next/server';

/**
 * GeoBis Checkout API Route
 * 
 * Strategy: Tries Mayar Headless API first. If payment-request endpoint
 * is restricted (404), falls back to a branded Mayar payment link redirect.
 * 
 * Docs: https://docs.mayar.id/api-reference/reqpayment/create
 */
export async function POST(req: Request) {
    try {
        const body = await req.json();

        // 1. Validation
        const amount = Number(body.amount);
        if (!body.name || !body.amount || isNaN(amount) || amount <= 0) {
            return NextResponse.json(
                { error: 'Nama produk dan nominal yang valid diperlukan' },
                { status: 400 }
            );
        }

        // 2. Check API Config
        const apiKey = process.env.MAYAR_API_KEY;
        const apiUrl = process.env.MAYAR_API_URL; // https://api.mayar.id/hl/v1
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

        if (!apiKey || !apiUrl) {
            console.error('[GeoBis Checkout] Missing MAYAR_API_KEY or MAYAR_API_URL in .env.local');
            return NextResponse.json(
                { error: 'Konfigurasi server tidak lengkap. Periksa .env.local' },
                { status: 500 }
            );
        }

        // 3. Build expiry date (24 hours from now)
        const expiredAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        // 4. Decode API key to get Mayar account username (for fallback link)
        let mayarUsername = 'danusyarifudin'; // default fallback 
        try {
            const payload = JSON.parse(Buffer.from(apiKey.split('.')[1], 'base64').toString());
            if (payload.link) mayarUsername = payload.link;
        } catch { }

        // 5. Call Mayar Headless API: POST /hl/v1/payment-request
        const endpoint = `${apiUrl}/payment-request`;
        console.log(`[GeoBis Checkout] Attempting Mayar API: POST ${endpoint}`);
        console.log(`[GeoBis Checkout] Product: ${body.name}, Amount: ${amount}`);

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: body.name,
                amount: amount,
                description: body.description || `Pembayaran ${body.name} via GeoBis`,
                mobile: body.mobile || '08000000000',
                email: body.email || 'customer@geobis.id',
                redirectURL: `${siteUrl}/explore`,
                expiredAt: expiredAt,
            }),
        });

        // 6. Safe text parsing
        const rawText = await response.text();
        let result: any = null;
        try {
            result = JSON.parse(rawText);
        } catch {
            console.warn('[GeoBis Checkout] Mayar returned non-JSON:', rawText.substring(0, 100));
        }

        // 7. Handle 404 (endpoint not accessible for this account tier)
        if (response.status === 404) {
            console.warn('[GeoBis Checkout] /payment-request endpoint returned 404 — account may need upgrade or business verification.');
            console.warn('[GeoBis Checkout] Falling back to Mayar direct storefront link...');

            // Build a Mayar storefront/product link as fallback
            // Format: https://mayar.id/{username} (storefront)
            const fallbackLink = `https://mayar.id/${mayarUsername}`;

            return NextResponse.json({
                link: fallbackLink,
                warning: 'Menggunakan link toko Mayar. Untuk checkout langsung, verifikasi bisnis di dashboard Mayar.'
            });
        }

        // 8. Handle other API errors
        if (!response.ok) {
            const errMsg = result?.messages?.[0]?.message || result?.message || `Mayar error ${response.status}`;
            console.error(`[GeoBis Checkout] Mayar rejected (${response.status}):`, errMsg);
            return NextResponse.json(
                { error: `Mayar: ${errMsg}` },
                { status: response.status }
            );
        }

        // 9. Success - response: { statusCode, messages, data: { id, transactionId, link } }
        const paymentLink = result?.data?.link;
        if (!paymentLink) {
            console.error('[GeoBis Checkout] No link in Mayar response:', JSON.stringify(result).substring(0, 200));
            return NextResponse.json(
                { error: 'Gateway merespons OK tapi tidak ada link pembayaran' },
                { status: 502 }
            );
        }

        console.log('[GeoBis Checkout] Success! Payment link:', paymentLink);
        return NextResponse.json({ link: paymentLink });

    } catch (err: any) {
        console.error('[GeoBis Checkout] Critical Error:', err.message);
        return NextResponse.json(
            { error: 'Server Crash: ' + err.message },
            { status: 500 }
        );
    }
}
