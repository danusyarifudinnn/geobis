"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Store, ShieldCheck, CheckCircle2, ChevronRight, Share2, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

export default function ProductClient({ product, similarProducts }: { product: any, similarProducts: any[] }) {
    const router = useRouter();
    const { addItem } = useCart();
    const [userRole, setUserRole] = useState<string | null>(null);
    const [redirectingProduct, setRedirectingProduct] = useState<boolean>(false);

    useEffect(() => {
        const fetchRole = async () => {
            try {
                const { createClient } = await import('@/utils/supabase/client');
                const supabase = createClient();
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user) {
                    const { data } = await supabase
                        .from('app_users')
                        .select('role')
                        .eq('id', session.user.id)
                        .single();
                    setUserRole(data?.role || 'user');
                }
            } catch (e) {
                console.warn(e);
            }
        };
        fetchRole();
    }, []);

    const checkAccess = () => {
        if (!userRole) return true;
        if (userRole !== 'user') {
            alert('Hanya akun dengan peran User yang dapat melakukan pembelian atau menambah keranjang.');
            return false;
        }
        return true;
    };

    const handleAddToCart = () => {
        if (!checkAccess()) return;
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            vendor: product.vendor,
            image: product.image,
            mayarLink: product.mayarLink
        });
        setRedirectingProduct(true);
        setTimeout(() => setRedirectingProduct(false), 1500);
    };

    const handleBuyNow = () => {
        if (!checkAccess()) return;
        if (product.mayarLink && product.mayarLink !== 'https://mayar.id') {
            window.location.href = product.mayarLink;
        } else {
            alert('Produk ini belum menyediakan link pembayaran langsung.');
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    return (
        <div className="min-h-screen bg-canvas pt-32 pb-24 text-indigo selection:bg-sogan/30 font-sans">
            {/* Breadcrumb Navigation */}
            <div className="max-w-7xl mx-auto px-6 mb-8 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo/60">
                <Link href="/" className="hover:text-bata transition-colors">Beranda</Link>
                <ChevronRight size={14} />
                <Link href={`/explore/${product.province_slug}`} className="hover:text-bata transition-colors">Eksplorasi</Link>
                <ChevronRight size={14} />
                <span className="text-bata line-clamp-1">{product.name}</span>
            </div>

            {/* Main Product Layout */}
            <div className="max-w-7xl mx-auto px-6 mb-24">
                <div className="bg-white rounded-[2rem] shadow-sm border border-indigo/5 overflow-hidden flex flex-col md:flex-row">

                    {/* Left: Product Image */}
                    <div className="w-full md:w-1/2 relative bg-indigo/5 md:border-r border-indigo/10 p-6 md:p-12 flex items-center justify-center min-h-[400px]">
                        <div className="absolute inset-0 pattern-opacity-5" />
                        <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-2xl">
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                unoptimized
                                className="object-cover hover:scale-105 transition-transform duration-700"
                            />
                        </div>
                    </div>

                    {/* Right: Product Details */}
                    <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="px-3 py-1 bg-sogan/10 text-sogan text-[10px] uppercase font-bold tracking-widest rounded-full">
                                {product.vendor}
                            </span>
                        </div>

                        <h1 className="font-serif text-3xl md:text-5xl text-indigo leading-tight mb-4">
                            {product.name}
                        </h1>

                        <div className="flex items-center gap-4 mb-6">
                            <div className="flex items-center text-bata">
                                {[1, 2, 3, 4, 5].map(i => <Star key={i} size={16} fill="currentColor" />)}
                            </div>
                            <span className="text-sm text-indigo/60 font-medium border-l border-indigo/20 pl-4">32 Terjual</span>
                        </div>

                        <div className="text-4xl md:text-5xl font-bold text-bata tracking-tight mb-8">
                            {formatCurrency(product.price)}
                        </div>

                        <div className="flex flex-col gap-4 mb-10 pt-8 border-t border-indigo/10">
                            <button
                                onClick={handleBuyNow}
                                className="w-full py-4 bg-bata text-white rounded-xl font-bold uppercase tracking-widest text-sm hover:bg-indigo hover:shadow-xl transition-all flex items-center justify-center gap-2"
                            >
                                <ShoppingBag size={18} /> Beli Sekarang
                            </button>
                            <button
                                onClick={handleAddToCart}
                                className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-2 border ${redirectingProduct ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-indigo border-indigo/20 hover:border-bata hover:text-bata'}`}
                            >
                                {redirectingProduct ? <CheckCircle2 size={18} /> : <Store size={18} />}
                                {redirectingProduct ? 'Ditambahkan ke Keranjang' : 'Masukkan Keranjang'}
                            </button>
                        </div>

                        <div className="flex items-center gap-6 text-sm font-medium text-indigo/60 bg-indigo/5 p-4 rounded-xl border border-indigo/10">
                            <div className="flex items-center gap-2">
                                <ShieldCheck size={18} className="text-emerald-600" />
                                <span>Terverifikasi</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Store size={18} className="text-sogan" />
                                <span>Pengrajin Lokal</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Product Description */}
            <div className="max-w-4xl mx-auto px-6 mb-32">
                <div className="flex items-center gap-4 mb-8">
                    <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase">Detail Lengkap</span>
                    <div className="h-[1px] flex-1 bg-sogan/30" />
                </div>
                <h2 className="font-serif text-4xl text-indigo mb-6 italic">Deskripsi Produk</h2>
                <div className="prose prose-indigo max-w-none text-indigo/80 font-light leading-relaxed text-lg whitespace-pre-line">
                    {product.description}
                </div>
            </div>

            {/* Similar Products */}
            <div className="max-w-7xl mx-auto px-6 mb-20 border-t border-indigo/10 pt-20">
                <div className="text-center mb-12">
                    <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase block mb-4">Eksplorasi</span>
                    <h2 className="font-serif text-3xl md:text-4xl text-indigo italic">Produk Serupa dari Provinsi Ini</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {similarProducts.map((item) => (
                        <div key={item.id}
                            className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-indigo/10 hover:shadow-xl transition-all cursor-pointer"
                            onClick={() => router.push(`/product/${item.id}`)}
                        >
                            <div className="relative aspect-square overflow-hidden bg-indigo/5">
                                <Image
                                    src={item.image}
                                    alt={item.name}
                                    fill
                                    unoptimized
                                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                                <div className="absolute top-4 left-4 z-20 px-3 py-1 bg-white/90 backdrop-blur-sm text-sogan text-[10px] font-bold tracking-widest uppercase rounded-full shadow-sm">
                                    {item.vendor}
                                </div>
                            </div>
                            <div className="p-6">
                                <h3 className="font-serif text-xl text-indigo mb-2 line-clamp-2">{item.name}</h3>
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-bata tracking-wide">{formatCurrency(item.price)}</span>
                                    <div className="w-8 h-8 rounded-full bg-indigo/5 flex items-center justify-center group-hover:bg-bata group-hover:text-white transition-colors">
                                        <ArrowLeft className="w-4 h-4 rotate-180" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
