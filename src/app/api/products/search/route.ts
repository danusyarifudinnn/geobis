import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q');

        if (!query) {
            return NextResponse.json({ success: false, error: "Missing query parameter" }, { status: 400 });
        }

        const mayarApiUrl = process.env.MAYAR_API_URL;
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            return NextResponse.json({ success: false, error: "API Credentials missing" }, { status: 500 });
        }

        // Mayar product search endpoint
        const endpoint = `${mayarApiUrl}/product/search?q=${encodeURIComponent(query)}`;

        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            return NextResponse.json({ success: false, error: "Search failed" }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json({ success: true, data: data.data || [] });

    } catch (error) {
        console.error("[Geobis API Search Error]", error);
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
