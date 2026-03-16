// ============================================================
// GeoBis Partner System — Data, Types & LocalStorage Helpers
// ============================================================

export type PartnerPackage = 'starter' | 'pro' | 'korporasi';

export interface PartnerProduct {
    id: string;
    name: string;
    price: number;
    description: string;
    category: string;
    image: string;
    vendor: string;
    isHampers?: boolean;
    createdAt: string;
}

export interface PartnerData {
    // Identity
    storeName: string;
    ownerName: string;
    email: string;
    mobile: string;
    category: string;
    // Location
    province: string;       // e.g. "Bali"
    provinceSlug: string;   // e.g. "bali"
    // Package
    packageId: PartnerPackage;
    // Status
    status: 'pending' | 'active';
    joinedAt: string;
}

// ─── Package Definitions ───────────────────────────────────────

export const PARTNER_PACKAGES: Record<PartnerPackage, {
    id: PartnerPackage;
    name: string;
    price: number;
    priceLabel: string;
    productLimit: number | null;
    features: string[];
    highlighted: boolean;
    mayarLink: string;
}> = {
    starter: {
        id: 'starter',
        name: 'Starter',
        price: 0,
        priceLabel: 'Gratis',
        productLimit: 5,
        features: [
            'Etalase hingga 5 Produk',
            'Tampil di 1 Provinsi',
            'Integrasi Mayar Checkout',
            'Dukungan Komunitas',
        ],
        highlighted: false,
        mayarLink: '', // Free, no payment
    },
    pro: {
        id: 'pro',
        name: 'Profesional',
        price: 99000,
        priceLabel: 'Rp 99.000 / bulan',
        productLimit: 20,
        features: [
            'Etalase hingga 20 Produk',
            'Prioritas Tampil di Peta',
            'Dashboard Analitik',
            'Tampil di 3 Provinsi',
            'Dukungan CS Prioritas',
        ],
        highlighted: true,
        mayarLink: 'https://danusyarifudin.myr.id/pl/paket-mitra-profesional', // Updated with real Mayar payment link
    },
    korporasi: {
        id: 'korporasi',
        name: 'Korporasi',
        price: -1,
        priceLabel: 'Custom — Hubungi Kami',
        productLimit: null, // unlimited
        features: [
            'Produk Unlimited',
            'Tampil di Semua Provinsi',
            'API Gateway Khusus',
            'Account Manager Dedikasi',
            'Integrasi Logistik Kustom',
        ],
        highlighted: false,
        mayarLink: '/contact',
    },
};

// ─── Province List ─────────────────────────────────────────────

export interface Province {
    name: string;
    slug: string;
    pulau: string;
}

export const PROVINCES: Province[] = [
    // Sumatera
    { name: 'Aceh', slug: 'aceh', pulau: 'Sumatera' },
    { name: 'Sumatera Utara', slug: 'sumatera-utara', pulau: 'Sumatera' },
    { name: 'Sumatera Barat', slug: 'sumatera-barat', pulau: 'Sumatera' },
    { name: 'Riau', slug: 'riau', pulau: 'Sumatera' },
    { name: 'Kepulauan Riau', slug: 'kepulauan-riau', pulau: 'Sumatera' },
    { name: 'Jambi', slug: 'jambi', pulau: 'Sumatera' },
    { name: 'Sumatera Selatan', slug: 'sumatera-selatan', pulau: 'Sumatera' },
    { name: 'Kepulauan Bangka Belitung', slug: 'bangka-belitung', pulau: 'Sumatera' },
    { name: 'Bengkulu', slug: 'bengkulu', pulau: 'Sumatera' },
    { name: 'Lampung', slug: 'lampung', pulau: 'Sumatera' },
    // Jawa
    { name: 'Banten', slug: 'banten', pulau: 'Jawa' },
    { name: 'DKI Jakarta', slug: 'dki-jakarta', pulau: 'Jawa' },
    { name: 'Jawa Barat', slug: 'jawa-barat', pulau: 'Jawa' },
    { name: 'Jawa Tengah', slug: 'jawa-tengah', pulau: 'Jawa' },
    { name: 'DI Yogyakarta', slug: 'yogyakarta', pulau: 'Jawa' },
    { name: 'Jawa Timur', slug: 'jawa-timur', pulau: 'Jawa' },
    // Bali & Nusa Tenggara
    { name: 'Bali', slug: 'bali', pulau: 'Bali & NT' },
    { name: 'Nusa Tenggara Barat', slug: 'nusa-tenggara-barat', pulau: 'Bali & NT' },
    { name: 'Nusa Tenggara Timur', slug: 'nusa-tenggara-timur', pulau: 'Bali & NT' },
    // Kalimantan
    { name: 'Kalimantan Barat', slug: 'kalimantan-barat', pulau: 'Kalimantan' },
    { name: 'Kalimantan Tengah', slug: 'kalimantan-tengah', pulau: 'Kalimantan' },
    { name: 'Kalimantan Selatan', slug: 'kalimantan-selatan', pulau: 'Kalimantan' },
    { name: 'Kalimantan Timur', slug: 'kalimantan-timur', pulau: 'Kalimantan' },
    { name: 'Kalimantan Utara', slug: 'kalimantan-utara', pulau: 'Kalimantan' },
    // Sulawesi
    { name: 'Sulawesi Utara', slug: 'sulawesi-utara', pulau: 'Sulawesi' },
    { name: 'Gorontalo', slug: 'gorontalo', pulau: 'Sulawesi' },
    { name: 'Sulawesi Tengah', slug: 'sulawesi-tengah', pulau: 'Sulawesi' },
    { name: 'Sulawesi Barat', slug: 'sulawesi-barat', pulau: 'Sulawesi' },
    { name: 'Sulawesi Selatan', slug: 'sulawesi-selatan', pulau: 'Sulawesi' },
    { name: 'Sulawesi Tenggara', slug: 'sulawesi-tenggara', pulau: 'Sulawesi' },
    // Maluku & Papua
    { name: 'Maluku', slug: 'maluku', pulau: 'Maluku' },
    { name: 'Maluku Utara', slug: 'maluku-utara', pulau: 'Maluku' },
    { name: 'Papua Barat Daya', slug: 'papua-barat-daya', pulau: 'Papua' },
    { name: 'Papua Barat', slug: 'papua-barat', pulau: 'Papua' },
    { name: 'Papua', slug: 'papua', pulau: 'Papua' },
    { name: 'Papua Pegunungan', slug: 'papua-pegunungan', pulau: 'Papua' },
    { name: 'Papua Tengah', slug: 'papua-tengah', pulau: 'Papua' },
    { name: 'Papua Selatan', slug: 'papua-selatan', pulau: 'Papua' },
];

// ─── LocalStorage Helpers ───────────────────────────────────────

const PARTNER_KEY = 'geobis_partner_data';
const PRODUCTS_KEY = 'geobis_partner_products';

export function savePartnerData(data: PartnerData): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PARTNER_KEY, JSON.stringify(data));
}

export function getPartnerData(): PartnerData | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(PARTNER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function clearPartnerData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(PARTNER_KEY);
    localStorage.removeItem(PRODUCTS_KEY);
}

export function savePartnerProducts(products: PartnerProduct[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getPartnerProducts(): PartnerProduct[] {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(PRODUCTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function generateProductId(): string {
    return `prod_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);
}
