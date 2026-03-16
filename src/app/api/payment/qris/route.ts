import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        const { amount, name } = payload;

        if (!amount) {
            return NextResponse.json({ success: false, error: "Amount is required for QRIS generation" }, { status: 400 });
        }

        const mayarApiUrl = process.env.MAYAR_API_URL;
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            return NextResponse.json({ success: false, error: "API Credentials missing" }, { status: 500 });
        }

        // Mayar dynamic QRIS endpoint
        const endpoint = `${mayarApiUrl}/res/v1/qrcode/dynamic`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                amount,
                name: name || "GeoBis Quick Pay",
                description: "Dynamic QRIS Payment for GeoBis",
            })
        });

        if (!response.ok) {
            return NextResponse.json({ success: false, error: "QRIS generation failed" }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json({ success: true, qr_data: data.data.qr_data, qr_image: data.data.qr_image });

    } catch (error) {
        console.error("[Geobis QRIS Error]", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
