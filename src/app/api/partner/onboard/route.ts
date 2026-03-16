import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        const { name, email, mobile } = payload;

        if (!name || !email) {
            return NextResponse.json({ success: false, error: "Name and Email are required for onboarding" }, { status: 400 });
        }

        const mayarApiUrl = process.env.MAYAR_API_URL;
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            return NextResponse.json({ success: false, error: "API Credentials missing" }, { status: 500 });
        }

        // Mayar customer/partner creation endpoint
        const endpoint = `${mayarApiUrl}/customer/create`;

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name,
                email,
                mobile: mobile || '',
                notes: "GeoBis UMKM Partner Onboarding"
            })
        });

        if (!response.ok) {
            return NextResponse.json({ success: false, error: "Partner onboarding failed" }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json({ success: true, customer_id: data.data.id });

    } catch (error) {
        console.error("[Geobis Onboarding Error]", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
