import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        const { name, email, amount, mobile, product_id } = payload;

        if (!amount || !name || !email) {
            return NextResponse.json({ success: false, error: "Missing required payment fields" }, { status: 400 });
        }

        const mayarApiUrl = process.env.MAYAR_API_URL;
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            return NextResponse.json({ success: false, error: "API Credentials missing" }, { status: 500 });
        }

        // Mayar direct payment endpoint
        const endpoint = `${mayarApiUrl}/payment/create/direct`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                email,
                amount,
                mobile,
                description: `Payment for GeoBis Product ${product_id || ''}`,
                callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/api/payment/callback`,
                redirect_url: `${process.env.NEXT_PUBLIC_SITE_URL}/profile/transactions`,
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            return NextResponse.json({ success: false, error: errorData.message || "Payment creation failed" }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json({ success: true, link: data.data.link });

    } catch (error) {
        console.error("[Geobis Payment Error]", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
