import ProductClient from "./ProductClient";
import { createServerClient } from "@/lib/supabase";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const defaultParams = await params;
    const { id } = defaultParams;

    const supabase = createServerClient();

    // 1. Fetch from Supabase
    const { data: dbProduct } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    let product = null;

    if (dbProduct) {
        product = {
            id: dbProduct.id,
            name: dbProduct.name,
            vendor: dbProduct.store_name || 'UMKM Nusantara',
            price: dbProduct.price,
            image: dbProduct.image_url || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da',
            mayarLink: dbProduct.mayar_payment_link,
            description: dbProduct.description || 'Produk unggulan dari mitra GeoBis.',
            province_slug: dbProduct.province_slug
        };
    } else {
        // Fallback for unmatched MVP IDs or mock data
        product = {
            id,
            name: "Karya Artisan Lokal Nusantara",
            vendor: "UMKM Kreatif",
            price: 150000,
            image: 'https://images.unsplash.com/photo-1627883266978-e87f551c9d2c?w=1000',
            mayarLink: 'https://mayar.id',
            description: 'Jelajahi keaslian produk lokal Nusantara yang dibuat langsung oleh pengrajin terbaik daerah. Memberdayakan kreativitas pengusaha mikro dan kualitas yang terjamin.',
            province_slug: 'jawa-tengah'
        };
    }

    // 2. Fetch similar products from the same province
    let similarProducts: any[] = [];
    if (product?.province_slug) {
        const { data: similar } = await supabase
            .from('products')
            .select('id, name, store_name, price, image_url, mayar_payment_link')
            .eq('province_slug', product.province_slug)
            .neq('id', id)
            .limit(4);

        if (similar && similar.length > 0) {
            similarProducts = similar.map((p: any) => ({
                id: p.id,
                name: p.name,
                vendor: p.store_name || "UMKM Nusantara",
                price: Number(p.price),
                image: p.image_url || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da',
                mayarLink: p.mayar_payment_link
            }));
        }

        // Pad with generic mock items if not enough similar products
        if (similarProducts.length < 4) {
            const fallbackSimilars = [
                { id: 'm1', name: 'Tas Rajut Etnik Premium', vendor: 'UMKM Kriya Nusantara', price: 120000, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=500', mayarLink: 'https://mayar.id' },
                { id: 'm2', name: 'Kopi Arabika Roastery Lokal', vendor: 'Kopi Desa', price: 85000, image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?w=500', mayarLink: 'https://mayar.id' },
                { id: 'm3', name: 'Kain Tenun Tangan Asli', vendor: 'Tenun Nusantara', price: 250000, image: 'https://images.unsplash.com/photo-1605814561008-01d7add5aab6?w=500', mayarLink: 'https://mayar.id' },
                { id: 'm4', name: 'Keripik Tempe Renyah', vendor: 'Kuliner Ibu', price: 25000, image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500', mayarLink: 'https://mayar.id' }
            ];
            const needed = 4 - similarProducts.length;
            similarProducts = [...similarProducts, ...fallbackSimilars.slice(0, needed)];
        }
    }

    return <ProductClient product={product} similarProducts={similarProducts} />;
}
