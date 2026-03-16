import { mockProvinceDetails, getProvinceSlug, indonesianProvinces } from "@/data/mapData";
import ProvinceClient from "./ProvinceClient";
import { fetchMayarProducts } from "@/lib/mayar";

// Required for next export to generate static HTML pages for all slugs
export function generateStaticParams() {
    return indonesianProvinces.map((prov) => ({
        slug: getProvinceSlug(prov.name),
    }));
}

const formatSlug = (slug: string) => {
    return slug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export interface ProvinceDetailData {
    profilEkonomi: string;
    peluangInvestasi: string;
    funFacts: string[];
    heroImg?: string;
    sentraProduksi: { name: string; desc: string; icon: string }[];
    katalogUnggulan: {
        id: string;
        name: string;
        vendor: string;
        price: number;
        image: string;
        isHampers: boolean;
        mayarLink: string;
    }[];
}

export const PROVINCE_DATA: Record<string, ProvinceDetailData> = {
    'jawa-timur': {
        profilEkonomi: "Jawa Timur merupakan urat nadi industri manufaktur dan perdagangan di Indonesia Timur. Dengan dukungan infrastruktur pelabuhan interkoneksi, provinsi ini menjadi magnet utama bagi sektor UMKM kreatif, pengolahan makanan, hingga kerajinan ekspor.",
        peluangInvestasi: "Meningkatnya permintaan global terhadap produk wood-crafting dan fashion kulit. Terdapat dukungan insentif fiskal dari Pemprov bagi investor ekonomi kreatif.",
        funFacts: ["Menyumbang 15% PDB Nasional", "Memiliki >1 Juta UMKM Teregistrasi", "Sentra ekspor furniture ukir terbesar"],
        heroImg: "https://images.unsplash.com/photo-1588668214407-6ea9a6d8c272?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Sentra Kulit Tanggulangin", desc: "Pusat produksi tas, sepatu, dan aksesoris kulit premium Sidoarjo.", icon: "store" },
            { name: "Kampung Batik Jetis", desc: "Komunitas pengrajin batik tulis khas Sidoarjo beromzet miliaran.", icon: "paintbrush" },
            { name: "Pusat Kerajinan Mebel Jepara", desc: "Ekosistem perajin kayu dengan pasar ekspor hingga ke Eropa.", icon: "tree" }
        ],
        katalogUnggulan: [],
    },
    'bali': {
        profilEkonomi: "Ekonomi Bali bukan hanya pariwisata. Ini adalah etalase global untuk keanggunan kerajinan tangan, sustainable fashion, dan pertanian organik Nusantara. Pasar internasional yang datang langsung ke pulau ini menciptakan peluang B2C yang sangat masif.",
        peluangInvestasi: "Permintaan tinggi pada natural health products, resort-wear fashion, dan bisnis oleh-oleh artisan untuk turis mancanegara.",
        funFacts: ["Marketplace alami turis dunia", "Pusat UMKM Silver & Gold Crafting", "Pasar ekspor Kopi Kintamani"],
        heroImg: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Desa Celuk", desc: "Sentra perhiasan perak dan emas artisan nomor satu di Pulau Dewata.", icon: "lightbulb" },
            { name: "Pasar Seni Sukawati", desc: "Hub perdagangan berbagai karya seni dari seluruh penjuru Bali.", icon: "store" },
            { name: "Agrowisata Kintamani", desc: "Pusat pengembangan Kopi Kintamani yang mendunia.", icon: "sprout" }
        ],
        katalogUnggulan: [],
    },
    'dki-jakarta': {
        profilEkonomi: "Pusat gravitasi ekonomi Indonesia. DKI Jakarta merupakan melting pot dimana tren komersial, aglomerasi bisnis teknologi, dan industri kreatif gaya hidup modern bertemu.",
        peluangInvestasi: "Meningkatnya tren 'Urban Lifestyle' memunculkan peluang emas untuk produk fesyen kontemporer, makanan artisan (F&B), dan agensi digital kreatif.",
        funFacts: ["Menyumbang hampir 20% PDB Nasional", "Pusat startup & Tech Hub", "Pusat e-Commerce Indonesia"],
        heroImg: "https://images.unsplash.com/photo-1555899434-94d1368aa7af?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Pasar Tanah Abang", desc: "Pusat grosir tekstil dan fashion terbesar se-Asia Tenggara.", icon: "store" },
            { name: "Kawasan Kota Tua", desc: "Pusat pengembangan industri pariwisata heritage dan ekonomi kreatif.", icon: "lightbulb" },
            { name: "Sentra Primer M-Bloc", desc: "Ruang kolaboratif dan inkubator bagi ratusan UMKM gaya hidup Jakarta.", icon: "trending" }
        ],
        katalogUnggulan: [],
    },
    'jawa-barat': {
        profilEkonomi: "Pusat industri manufaktur tekstil, pengolahan agro-industri, dan industri kreatif kontemporer. Jawa Barat ditopang oleh kedekatannya dengan ibukota dan kekayaan lahan pertanian pegunungan.",
        peluangInvestasi: "Meningkatnya tren konsumsi fashion muslim/hijab modern dan produk makanan olahan organik/healthy-food asal dataran tinggi.",
        funFacts: ["Provinsi dengan populasi terbesar", "Pusat Fashion Muslim Nasional", "Penghasil Teh Terbesar"],
        heroImg: "https://images.unsplash.com/photo-1628186171804-b9b94090b8da?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Kawasan Garmen Majalaya", desc: "Salah satu sentra produksi tekstil dan tenun tertua di Indonesia.", icon: "store" },
            { name: "Cibaduyut Shoes Factory", desc: "Distrik ekonomi pengrajin sepatu berbahan dasar kulit di Bandung.", icon: "paintbrush" },
            { name: "Perkebunan Teh Puncak", desc: "Sentra agroindustri teh yang telah diekspor ke berbagai belahan dunia.", icon: "tree" }
        ],
        katalogUnggulan: [],
    },
    'yogyakarta': {
        profilEkonomi: "Jantung kebudayaan Jawa yang bertransformasi menjadi poros industri kriya, fashion etnik, seni rupa, dan ekraf. Ekosistem pendidikan yang padat melahirkan banyak sociopreneur dan inovasi produk budaya kekinian.",
        peluangInvestasi: "Permintaan tinggi untuk ekspor komoditas perak Kotagede, gerabah estetik Kasongan, dan busana batik fusi kontemporer.",
        funFacts: ["Gudang Creative Hub", "Pusat Kerajinan Perak RI", "Tingkat Pariwisata Budaya #1"],
        heroImg: "https://images.unsplash.com/photo-1584824486516-055ea0515286?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Desa Wisata Kasongan", desc: "Habitat asli para seniman dan produsen gerabah kelas dunia.", icon: "store" },
            { name: "Jalan Malioboro", desc: "Koridor ritel dan pusat oleh-oleh ekonomi UMKM terpadat di Jogja.", icon: "paintbrush" },
            { name: "Kotagede Silver District", desc: "Ekosistem perajin perhiasan perak warisan kejayaan kerajaan Mataram.", icon: "lightbulb" }
        ],
        katalogUnggulan: [],
    },
    'jawa-tengah': {
        profilEkonomi: "Menjadi lumbung padi nasional sekaligus kiblat dari industri tekstil batik tulis dunia. Infrastruktur Jawa Tengah memadukan kekuatan pariwisata candi dan industri pengolahan kayu ekspor.",
        peluangInvestasi: "Permintaan tinggi pada tekstil 'slow fashion' (Batik Solo/Pekalongan) dan kriya kayu solid bersertifikat untuk konstruksi hunian.",
        funFacts: ["Kota Batik Dunia (Pekalongan)", "Sumbangan Ekspor Kayu & Mebel Masif", "Pertumbuhan Koridor Industri Kendal"],
        heroImg: "https://images.unsplash.com/photo-1627883266978-e87f551c9d2c?q=80&w=2000&auto=format&fit=crop",
        sentraProduksi: [
            { name: "Kampung Batik Laweyan", desc: "Pusat UMKM fashion batik dengan nilai historis tinggi di Surakarta.", icon: "store" },
            { name: "Pabrik Garmen Pekalongan", desc: "Klaster konveksi tekstil muslim dan batik cap terbesar.", icon: "paintbrush" },
            { name: "Sentra Kriya Tembaga Cepogo", desc: "Pusat seni kriya logam Boyolali yang menembus pasar Eropa.", icon: "lightbulb" }
        ],
        katalogUnggulan: [],
    }
};

const DEFAULT_CONTENT: ProvinceDetailData = {
    profilEkonomi: "Provinsi ini tengah mengakselerasi potensi ekonomi digital dan pemberdayaan sektor UMKM, membuka gerbang untuk kolaborasi B2B maupun B2C di ruang lingkup nasional.",
    peluangInvestasi: "Meningkatnya literasi digital memacu tren baru investasi UMKM dan distribusi hasil bumi secara online.",
    funFacts: ["Potensi pasar terus berkembang", "Adaptasi Go-Digital sangat tinggi", "Pusat distribusi logistik baru"],
    heroImg: "https://images.unsplash.com/photo-1555899434-94d1368aa7af?q=80&w=2000&auto=format&fit=crop",
    sentraProduksi: [
        { name: "Pusat Bisnis Daerah", desc: "Sentra produksi yang menghidupkan perekonomian wilayah lokal setempat.", icon: "store" }
    ],
    katalogUnggulan: [],
};

export default async function ProvinceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const defaultParams = await params;
    const slug = defaultParams.slug;

    let content = PROVINCE_DATA[slug] || DEFAULT_CONTENT;

    // ── 1. Fetch real Mitra products from Supabase ──────────────
    let supabaseProducts: ProvinceDetailData['katalogUnggulan'] = [];
    try {
        const port = process.env.PORT || '3000';
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:${port}`;
        const res = await fetch(`${baseUrl}/api/products/province/${slug}`, {
            next: { revalidate: 60 } // Refresh every 60s
        });
        if (res.ok) {
            const data = await res.json();
            if (data.success && Array.isArray(data.products)) {
                supabaseProducts = data.products.map((p: any) => ({
                    id: p.id,
                    name: p.name,
                    vendor: p.store_name || 'UMKM Nusantara',
                    price: p.price,
                    image: p.image_url || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80',
                    isHampers: Boolean(p.is_hampers),
                    mayarLink: p.mayar_payment_link || 'https://mayar.id',
                }));
            }
        }
    } catch (e) {
        console.warn('[GeoBis Explore] Could not fetch Supabase products:', e);
    }

    // ── 2. Fetch Mayar API products (fallback catalog) ──────────
    const mayarData = await fetchMayarProducts(slug);
    const isLiveData = mayarData !== null || supabaseProducts.length > 0;

    // ── 3. Merge: Supabase (real mitra) first, then static/Mayar catalog ──
    const staticCatalog = isLiveData && mayarData && mayarData.length > 0
        ? mayarData.map(mp => ({
            id: mp.id,
            name: mp.name,
            vendor: mp.vendor || 'UMKM Nusantara',
            price: mp.price,
            image: mp.image_url,
            isHampers: Boolean(mp.isHampers),
            mayarLink: mp.link || 'https://mayar.id',
        }))
        : content.katalogUnggulan;

    content = {
        ...content,
        katalogUnggulan: [...supabaseProducts, ...staticCatalog],
    };

    const provinceKey = Object.keys(mockProvinceDetails).find((key) => key === slug);
    const provinceName = provinceKey ? mockProvinceDetails[provinceKey].name : formatSlug(slug);

    return <ProvinceClient provinceName={provinceName} content={content} slug={slug} isLiveData={isLiveData} />;
}
