import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    try {
        const mayarApiUrl = process.env.MAYAR_API_URL; // https://api.mayar.id/hl/v1
        const mayarApiKey = process.env.MAYAR_API_KEY;

        if (!mayarApiUrl || !mayarApiKey) {
            console.error('[GeoBis Products] Missing MAYAR_API_URL or MAYAR_API_KEY in .env.local');
            return NextResponse.json(
                { error: 'Konfigurasi server tidak lengkap', data: [] },
                { status: 500 }
            );
        }

        // Mayar Headless API: GET /hl/v1/product/list
        // Docs: https://docs.mayar.id/api-reference/product/productpage
        const endpoint = `${mayarApiUrl}/product/list?page=1&pageSize=100`;
        console.log(`[GeoBis Products] Fetching: GET ${endpoint}`);

        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${mayarApiKey}`,
                'Content-Type': 'application/json',
            },
            next: { revalidate: 3600 }
        });

        // Safe parsing
        const rawText = await response.text();
        let data: any;
        try {
            data = JSON.parse(rawText);
        } catch {
            console.error('[GeoBis Products] Mayar returned non-JSON:', rawText.substring(0, 200));
            return NextResponse.json(
                { error: 'Respons tidak valid dari Mayar gateway', data: [] },
                { status: 502 }
            );
        }

        if (!response.ok) {
            const errMsg = data?.messages?.[0]?.message || data?.message || 'Mayar upstream error';
            console.warn(`[GeoBis Products] Mayar error (${response.status}): ${errMsg}`);
            return NextResponse.json(
                { error: errMsg, data: [] },
                { status: response.status }
            );
        }

        console.log('[GeoBis Products] Mayar API Connection: Success');
        return NextResponse.json({
            success: true,
            data: data.data || []
        });

    } catch (error: any) {
        console.error('[GeoBis Products] Internal Error:', error.message);
        return NextResponse.json(
            { error: 'Internal Server Error', data: [] },
            { status: 500 }
        );
    }
}
