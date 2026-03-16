import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        const { licenseKey } = payload;

        if (!licenseKey) {
            return NextResponse.json({ success: false, error: "License key is required" }, { status: 400 });
        }

        const mayarApiUrl = process.env.MAYAR_API_URL;
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            return NextResponse.json({ success: false, error: "API Credentials missing" }, { status: 500 });
        }

        // Mayar SaaS license verify endpoint
        const endpoint = `${mayarApiUrl}/saas/v1/license/verify`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                license_key: licenseKey
            })
        });

        if (!response.ok) {
            // For SaaS verify, we might want to return false instead of a hard error
            return NextResponse.json({ success: true, isValid: false });
        }

        const data = await response.json();
        return NextResponse.json({ success: true, isValid: data.data.is_valid });

    } catch (error) {
        console.error("[Geobis License Error]", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
