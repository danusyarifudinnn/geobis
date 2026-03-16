// Using the standard Web Fetch API in Next.js Server Components
import { headers } from 'next/headers';

export interface MayarProduct {
    id: string;
    name: string;
    description: string;
    price: number;
    image_url: string;
    link: string; // The checkout url from Mayar
    category: string;
    tags: string[];
    isHampers?: boolean;
    vendor?: string;
}

/**
 * Searches products from Mayar using the /product/search endpoint.
 */
export async function searchMayarProducts(query: string): Promise<MayarProduct[] | null> {
    try {
        const port = process.env.PORT || '3000';
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${port}`;

        const endpoint = `${baseUrl}/api/products/search?q=${encodeURIComponent(query)}`;

        const response = await fetch(endpoint, {
            method: 'GET',
            next: { revalidate: 60 },
        });

        if (!response.ok) return null;
        const resBody = await response.json();
        if (!resBody.success || !resBody.data) return null;

        return resBody.data.map((item: any) => ({
            id: item.id || crypto.randomUUID(),
            name: item.name,
            description: item.description || '',
            price: item.price,
            image_url: item.featured_image || item.image_url || "https://images.unsplash.com/photo-1555899434-94d1368aa7af?auto=format&fit=crop",
            link: item.link || item.checkout_url,
            category: item.category || 'Kuliner',
            tags: item.tags || [],
            isHampers: item.tags?.includes('hampers') || false,
            vendor: item.vendor?.name || 'UMKM Lokal Nusantara'
        }));
    } catch (error) {
        console.error("[Geobis Search] Error:", error);
        return null;
    }
}

/**
 * Verifies a partner's SaaS license via Mayar.
 */
export async function verifyPartnerLicense(licenseKey: string): Promise<boolean> {
    try {
        const port = process.env.PORT || '3000';
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${port}`;

        const response = await fetch(`${baseUrl}/api/partner/license`, {
            method: 'POST',
            body: JSON.stringify({ licenseKey }),
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) return false;
        const data = await response.json();
        return data.isValid === true;
    } catch {
        return false;
    }
}

/**
 * Fetches products from our internal Next.js `/api/products` endpoint.
 * This securely abstracts the API key away from the execution context.
 */
export async function fetchMayarProducts(provinceSlug: string): Promise<MayarProduct[] | null> {
    try {
        const port = process.env.PORT || '3000';
        // Dynamically detect host to avoid 404s when dev server starts on 3001 etc.
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${port}`;

        const endpoint = `${baseUrl}/api/products`;

        console.log(`[GeoBis] Fetching products for ${provinceSlug} from ${endpoint}`);

        const response = await fetch(endpoint, {
            method: 'GET',
            next: { revalidate: 3600 },
        });

        if (!response.ok) {
            console.warn(`[Geobis Data] Internal API 404/500: ${response.status} at ${endpoint}`);
            return null;
        }

        const resBody = await response.json();

        if (!resBody.success || !resBody.data) {
            console.warn(`[Geobis Data] Internal API returned error state:`, resBody);
            return null;
        }

        const rawProducts = Array.isArray(resBody.data) ? resBody.data : [];

        const products: MayarProduct[] = rawProducts.map((item: any) => ({
            id: item.id || crypto.randomUUID(),
            name: item.name,
            description: item.description || '',
            price: item.price,
            image_url: item.featured_image || item.image_url || "https://images.unsplash.com/photo-1555899434-94d1368aa7af?auto=format&fit=crop",
            link: item.link || item.checkout_url,
            category: item.category || 'Kuliner',
            tags: item.tags || [],
            isHampers: item.tags?.includes('hampers') || false,
            vendor: item.vendor?.name || 'UMKM Lokal Nusantara'
        }));

        const targetLabel = provinceSlug.replace('-', ' ').toLowerCase();

        const provinceProducts = products.filter(p =>
            p.category?.toLowerCase() === targetLabel ||
            p.tags?.some(tag => tag.toLowerCase() === targetLabel) ||
            p.name?.toLowerCase().includes(targetLabel)
        );

        return provinceProducts;

    } catch (error) {
        console.error("[Geobis Data] Critical Fetch Failure:", error);
        return null;
    }
}
