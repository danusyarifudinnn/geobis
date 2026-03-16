"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Store, TreePine, Paintbrush, Lightbulb, UserRound, Coins, ChefHat, CheckCircle2, XCircle, TrendingUp, ShoppingBag, ShoppingCart, Percent, HeartHandshake, Leaf, Gift, QrCode, AlertCircle, Mail, User, Phone, Filter, Heart, Info, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { ProvinceDetailData } from "./page";
import { useCart } from "@/context/CartContext";

interface ProvinceClientProps {
    provinceName: string;
    content: ProvinceDetailData;
    slug: string;
    isLiveData?: boolean;
}

const IconMap: Record<string, any> = {
    store: Store,
    paintbrush: Paintbrush,
    tree: TreePine,
    lightbulb: Lightbulb,
    sprout: Leaf,
    user: UserRound,
    wallet: Coins,
    "chef-hat": ChefHat,
    trending: TrendingUp
};

export default function ProvinceClient({ provinceName, content, slug, isLiveData = false }: ProvinceClientProps) {
    const router = useRouter();
    const { addItem } = useCart();
    const [isHampersMode, setIsHampersMode] = useState(false);
    const [redirectingProduct, setRedirectingProduct] = useState<string | null>(null);

    // Advanced Payment State
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [paymentStep, setPaymentStep] = useState<'details' | 'processing' | 'qris' | 'error'>('details');
    const [customerInfo, setCustomerInfo] = useState({ name: '', email: '', mobile: '' });
    const [qrisData, setQrisData] = useState<{ image: string, data: string } | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [isMaintenance, setIsMaintenance] = useState(false);

    const [activeCategory, setActiveCategory] = useState<string>('Semua');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [userRole, setUserRole] = useState<string | null>(null);

    // Fetch user role on mount
    useEffect(() => {
        const fetchRole = async () => {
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
        };
        fetchRole();
    }, []);

    const checkAccess = () => {
        if (!userRole) {
            // Not logged in or loading, let handle functions handle redirect
            return true;
        }
        if (userRole !== 'user') {
            alert('Hanya akun dengan peran User yang dapat melakukan pembelian atau menambah keranjang.');
            return false;
        }
        return true;
    };

    const handleAddToCart = async (product: any) => {
        if (!checkAccess()) return;

        // Add to global cart
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            vendor: product.vendor,
            image: product.image,
            mayarLink: product.mayarLink
        });

        // Show immediate feedback
        setRedirectingProduct(product.id + '-cart');
        setTimeout(() => setRedirectingProduct(null), 1000);
    };

    const handleBeli = async (product: any) => {
        if (!checkAccess()) return;

        console.log("[GeoBis Checkout] Starting process for:", product.name);
        setErrorMessage(null);

        // 🟢 DIRECT REDIRECT FOR LIVE PRODUCTS (Mitra/Partner links)
        if (product.mayarLink && product.mayarLink !== 'https://mayar.id') {
            console.log("[GeoBis Checkout] Live Partner Link Detected. Redirecting to:", product.mayarLink);
            window.location.href = product.mayarLink;
            return;
        }

        try {
            // Role Check: Mitra cannot buy products
            if (isLiveData) {
                const { createClient } = await import('@/utils/supabase/client');
                const supabase = createClient();
                const { data: { session } } = await supabase.auth.getSession();

                if (!session?.user) {
                    router.push(`/auth/login?next=/explore/${slug}`);
                    return;
                }

                if (session?.user) {
                    const { data: roleData } = await supabase
                        .from('app_users')
                        .select('role')
                        .eq('id', session.user.id)
                        .single();

                    if (roleData?.role === 'mitra') {
                        alert('Akun dengan peran Mitra tidak dapat melakukan pembelian produk.');
                        return; // Block checkout
                    }
                }
            }

            setRedirectingProduct(product.id);

            const payload = {
                name: product.name,
                amount: Number(product.price),
                description: `Pembayaran ${product.name} via GeoBis SaaS`
            };

            console.log("[GeoBis Checkout] POST /api/checkout with payload:", payload);

            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            // Read text first to handle potential non-JSON errors
            const textResponse = await response.text();
            let data;
            try {
                data = JSON.parse(textResponse);
            } catch (e) {
                console.error("[GeoBis Checkout] JSON Parse Error. Raw response:", textResponse);
                throw new Error(`Server returned invalid response: ${textResponse.substring(0, 50)}...`);
            }

            if (response.ok && data.link) {
                console.log("[GeoBis Checkout] Success! Redirecting to:", data.link);
                window.location.href = data.link;
            } else {
                const errorMsg = data.error || "Gagal membangun jalur pembayaran Mayar.";
                console.error("[GeoBis Checkout] API Rejection:", errorMsg);
                alert(`Checkout Gagal: ${errorMsg}`);
                setErrorMessage(errorMsg);

                if (isLiveData) {
                    setSelectedProduct(product);
                    setShowCheckoutModal(true);
                    setPaymentStep('error');
                }
            }
        } catch (err: any) {
            console.error("[GeoBis Checkout] Critical Failure:", err);
            alert(`Sistem Checkout Error: ${err.message}`);
            setErrorMessage(`Gagal: ${err.message}`);
        } finally {
            setRedirectingProduct(null);
        }
    };

    const handleDirectPayment = async () => {
        if (!customerInfo.name || !customerInfo.email) {
            setErrorMessage("Harap lengkapi nama dan email.");
            return;
        }

        setPaymentStep('processing');
        try {
            const payload = {
                ...customerInfo,
                amount: Number(selectedProduct.price),
                product_id: selectedProduct.id
            };

            console.log("[GeoBis Direct] POST /api/payment/create with payload:", payload);

            const response = await fetch('/api/payment/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await response.json();
            if (response.ok && data.link) {
                console.log("[GeoBis Direct] Redirection Found:", data.link);
                window.location.href = data.link;
            } else {
                const errorMsg = data.error || "Gagal membangun link pembayaran.";
                alert(`Error: ${errorMsg}`);
                setPaymentStep('error');
                setErrorMessage(errorMsg);
            }
        } catch (err: any) {
            console.error("[GeoBis Direct] Execution Error:", err);
            alert(`Network Crash: ${err.message}`);
            setPaymentStep('error');
            setErrorMessage("Koneksi gateway terputus.");
        }
    };

    const handleQRISPayment = async () => {
        setPaymentStep('processing');
        try {
            const response = await fetch('/api/payment/qris', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: selectedProduct.price,
                    name: customerInfo.name || "GeoBis Customer"
                })
            });

            const data = await response.json();
            if (data.success) {
                setQrisData({ image: data.qr_image, data: data.qr_data });
                setPaymentStep('qris');
            } else {
                setPaymentStep('error');
                setErrorMessage("Gagal membuat kode QRIS.");
            }
        } catch (err) {
            setPaymentStep('error');
            setErrorMessage("Koneksi terputus.");
        }
    };

    // Filter Katalog Editorial
    const displayedKatalog = content.katalogUnggulan.filter((item: any) => {
        const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        if (!matchSearch) return false;

        if (activeCategory === 'Semua') return true;
        if (activeCategory === 'Hampers' && item.isHampers) return true;
        // In this MVP data, we infer category by keywords in name for demonstration
        const name = item.name.toLowerCase();
        if (activeCategory === 'Kuliner' && (name.includes('kopi') || name.includes('keripik') || name.includes('sambal') || name.includes('pie') || name.includes('susu') || name.includes('bakpia') || name.includes('wedang') || name.includes('lumpia') || name.includes('intip'))) return true;
        if (activeCategory === 'Kriya' && (name.includes('ukir') || name.includes('gerabah') || name.includes('kursi') || name.includes('bambu') || name.includes('cincin') || name.includes('perak') || name.includes('lampu') || name.includes('rajut') || name.includes('vas') || name.includes('pendant') || name.includes('tas') || name.includes('toples'))) return true;
        if (activeCategory === 'Fashion' && (name.includes('batik') || name.includes('sepatu') || name.includes('jaket') || name.includes('hijab') || name.includes('baju') || name.includes('kemeja') || name.includes('sarung') || name.includes('denim'))) return true;
        return false;
    });


    const fadeIn: any = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
    };

    const CATEGORIES = ['Semua', 'Kuliner', 'Kriya', 'Fashion', 'Hampers'];

    return (
        <div className="w-full bg-canvas text-indigo selection:bg-sogan/30 font-sans pb-0">
            <AnimatePresence>
                {redirectingProduct && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-indigo text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-indigo/20"
                    >
                        <div className="w-6 h-6 border-2 border-bata border-t-transparent rounded-full animate-spin"></div>
                        <div className="flex flex-col">
                            <span className="font-medium">Mengamankan Jalur Pembayaran...</span>
                            <span className="text-xs text-white/70">Membuka Gerbang Mayar.id</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* 1. HEADER HERO */}
            <section className="relative w-full h-[70vh] min-h-[650px] flex flex-col justify-end pt-48 pb-24 px-6 md:px-12">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-indigo/70 mix-blend-multiply z-10" />
                    {/* Ramadhan Pattern Overlay */}
                    <div className="absolute inset-0 pattern-opacity-5 z-[5]" />
                    <img
                        src={content.heroImg || "https://images.unsplash.com/photo-1555899434-94d1368aa7af?q=80&w=2000&auto=format&fit=crop"}
                        alt={`Ekonomi ${provinceName}`}
                        className="w-full h-full object-cover object-center"
                    />
                </div>

                <div className="relative z-10 max-w-7xl mx-auto w-full">
                    <Link
                        href="/explore"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 font-sans text-[10px] md:text-xs tracking-widest uppercase mb-10 group transition-all border border-white/20"
                    >
                        <ArrowLeft className="w-3 h-3 md:w-4 md:h-4 group-hover:-translate-x-1 transition-transform" />
                        Peta Ekonomi Nusantara
                    </Link>

                    <motion.div initial="hidden" animate="visible" variants={fadeIn} className="flex flex-col gap-4">
                        <div className="flex items-center gap-4 mb-2">
                            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold tracking-widest uppercase border border-emerald-500/30">
                                Zona Ekonomi Aktual
                            </span>
                        </div>
                        <h1 className="font-serif text-5xl md:text-7xl lg:text-[90px] text-canvas leading-none tracking-tight">
                            {provinceName}
                        </h1>
                        <p className="text-white/80 max-w-2xl text-lg md:text-xl font-light mt-4 leading-relaxed">
                            {content.profilEkonomi}
                        </p>
                    </motion.div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-6 md:px-12 py-20 space-y-20">
                {/* 2. COMMERCIAL BENTO GRID */}
                <section>
                    <div className="flex flex-col gap-4 mb-10">
                        <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase flex items-center gap-2">
                            <TrendingUp size={14} /> Eko-Sistem Bisnis
                        </span>
                        <h2 className="font-serif text-4xl text-indigo">Peta Potensi Regional</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[minmax(200px,auto)]">
                        {/* Peluang Investasi - Besar */}
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="md:col-span-8 bg-indigo text-canvas rounded-[2rem] p-10 flex flex-col justify-between shadow-lg relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity rotate-12 group-hover:rotate-0 duration-700">
                                <TrendingUp size={160} />
                            </div>
                            <div className="relative z-10">
                                <div className="w-12 h-12 bg-sogan/20 rounded-2xl flex items-center justify-center text-sogan mb-6">
                                    <Lightbulb size={24} />
                                </div>
                                <h3 className="font-serif text-3xl mb-4">Peluang Investasi</h3>
                                <p className="text-canvas/80 text-lg leading-relaxed font-light max-w-xl">
                                    {content.peluangInvestasi}
                                </p>
                            </div>
                            <div className="relative z-10 mt-10 flex gap-3 flex-wrap">
                                {content.funFacts.map((fact, i) => (
                                    <span key={i} className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium tracking-wide">
                                        ✨ {fact}
                                    </span>
                                ))}
                            </div>
                        </motion.div>

                        {/* Zakat & Sedekah - Ramadhan Vibe Box */}
                        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className="md:col-span-4 bg-emerald-900 text-emerald-50 rounded-[2rem] p-10 flex flex-col justify-center items-center text-center shadow-lg relative overflow-hidden pattern-opacity-5">
                            <div className="w-16 h-16 bg-emerald-800 rounded-full flex items-center justify-center text-emerald-300 mb-6 border border-emerald-700/50">
                                <HeartHandshake size={32} />
                            </div>
                            <h3 className="font-serif text-2xl mb-3">Zakat & Sedekah</h3>
                            <p className="text-emerald-100/70 text-sm leading-relaxed mb-6">
                                Berkah Ramadhan dari tanah {provinceName}. Salurkan zakat dan sedekah untuk pemberdayaan UMKM lokal.
                            </p>
                            <a href="https://mayar.id" target="_blank" rel="noopener noreferrer" className="w-full py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20 text-center block text-sm">
                                Tunaikan Sekarang
                            </a>
                        </motion.div>

                        {/* Sentra Produksi Items */}
                        {content.sentraProduksi.map((sentra, idx) => {
                            const IconComp = IconMap[sentra.icon] || Store;
                            return (
                                <motion.div key={idx} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeIn} className={`bg-white border border-indigo/5 rounded-[2rem] p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow md:col-span-${idx === 0 ? '4' : '4'}`}>
                                    <div className="w-12 h-12 bg-sogan/10 rounded-2xl flex items-center justify-center text-sogan mb-6">
                                        <IconComp size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-serif text-xl text-indigo mb-2">{sentra.name}</h3>
                                        <p className="text-indigo/60 text-sm leading-relaxed font-light">{sentra.desc}</p>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </section>

                {/* 3. KATALOG PRODUK EDITORIAL "SHOP THE LOOK" */}
                <section>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-indigo/10 pb-6">
                        <div className="flex flex-col gap-4">
                            <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase flex items-center gap-2">
                                <ShoppingBag size={14} /> Etalase Kurasi
                            </span>
                            <h2 className="font-serif text-4xl text-indigo italic">Shop The Look: {provinceName}</h2>
                        </div>

                        {/* Search & Filters */}
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                            {/* Search Bar */}
                            <div className="relative w-full md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo/40" size={16} />
                                <input
                                    type="text"
                                    placeholder="Cari produk..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-indigo/10 rounded-full text-sm font-light text-indigo focus:outline-none focus:border-bata/50 focus:ring-1 focus:ring-bata/50 transition-all shadow-sm"
                                />
                            </div>

                            {/* Editorial Filters */}
                            <div className="flex flex-wrap items-center gap-2">
                                {CATEGORIES.map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setActiveCategory(cat)}
                                        className={`px-5 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 ${activeCategory === cat ? (cat === 'Hampers' ? 'bg-emerald-600 text-white shadow-md' : 'bg-indigo text-white shadow-md') : 'bg-white text-indigo border border-indigo/10 hover:border-indigo/30'}`}
                                    >
                                        {cat === 'Hampers' && <Gift size={12} className="inline mr-2 mb-0.5" />}
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {displayedKatalog.length === 0 ? (
                        <div className="w-full py-20 flex flex-col items-center justify-center text-center bg-indigo/5 rounded-3xl border border-indigo/10 mt-6">
                            <Store className="w-16 h-16 text-indigo/30 mb-6" />
                            <h3 className="font-serif text-2xl md:text-3xl text-indigo mb-3 italic">Belum ada mitra di {provinceName}</h3>
                            <p className="text-indigo/60 font-light max-w-md mb-8">
                                Sedang mencari produk lokal dari daerah ini? Jadilah pelopor UMKM digital pertama yang membuka etalase di {provinceName}.
                            </p>
                            <Link href="/mitra" className="px-8 py-4 bg-bata text-white rounded-full font-bold text-xs uppercase tracking-widest shadow-xl hover:bg-indigo transition-colors flex items-center gap-2">
                                Jadi Mitra Pertama <ArrowRight size={16} />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[300px] mt-6">
                            <AnimatePresence mode="popLayout">
                                {displayedKatalog.map((item, index) => {
                                    // Dynamic masonry-like sizing (every 3rd item is large)
                                    const isLarge = index % 5 === 0;
                                    const spanClass = isLarge ? "md:col-span-2 md:row-span-2" : "col-span-1 row-span-1";

                                    return (
                                        <motion.div
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            transition={{ duration: 0.4, ease: "easeOut" }}
                                            key={item.id}
                                            className={`relative bg-indigo/5 rounded-3xl overflow-hidden border border-indigo/5 shadow-sm hover:shadow-xl transition-all group ${spanClass} cursor-pointer`}
                                            onClick={() => router.push(`/product/${item.id}`)}
                                        >
                                            {/* Background Image Layer */}
                                            <div className="absolute inset-0">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-[1.5s] ease-out" />
                                                <div className="absolute inset-0 bg-gradient-to-t from-indigo/90 via-indigo/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
                                            </div>

                                            {item.isHampers && (
                                                <div className="absolute top-6 right-6 bg-emerald-500 text-white text-[9px] font-bold tracking-[0.2em] uppercase px-4 py-2 rounded-full shadow-lg z-10 backdrop-blur-md bg-opacity-90">
                                                    Special Ramadhan
                                                </div>
                                            )}

                                            {/* Content Layer */}
                                            <div className="absolute inset-0 p-6 md:p-8 flex flex-col justify-end z-10">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">{item.vendor}</span>
                                                    {isLiveData && (
                                                        <span className="flex items-center gap-1 text-[8px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 uppercase tracking-widest">
                                                            <CheckCircle2 size={10} /> Verified
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className={`font-serif text-white leading-tight mb-4 ${isLarge ? 'text-3xl md:text-5xl italic' : 'text-2xl'}`}>{item.name}</h3>

                                                <div className="flex flex-col gap-3 mt-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleAddToCart(item); }}
                                                            className={`flex-1 py-3 rounded-xl font-medium tracking-wide flex items-center justify-center gap-2 transition-all duration-300 ${redirectingProduct === item.id + '-cart'
                                                                ? 'bg-emerald-500 text-white'
                                                                : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
                                                                }`}
                                                        >
                                                            {redirectingProduct === item.id + '-cart' ? (
                                                                <CheckCircle2 size={16} />
                                                            ) : (
                                                                <ShoppingBag size={16} />
                                                            )}
                                                            <span className="text-xs">Keranjang</span>
                                                        </button>

                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); handleBeli(item); }}
                                                            className="flex-[1.5] py-3 bg-bata text-white rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-indigo transition-all flex items-center justify-center gap-2 shadow-lg"
                                                        >
                                                            Beli Sekarang <ArrowRight size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Powered By Mayar Badge */}
                                            <div className={`absolute top-6 left-6 backdrop-blur-md text-[8px] uppercase tracking-widest px-3 py-1 rounded-full border font-medium ${isLiveData ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30' : 'bg-white/10 text-white/50 border-white/10'}`}>
                                                {isLiveData ? 'Live • Mayar Checkout' : 'Mayar Checkout'}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    )}
                </section>
            </main>

            {/* 4. CHECKOUT MODAL */}
            <AnimatePresence>
                {showCheckoutModal && selectedProduct && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-indigo/90 backdrop-blur-xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-canvas w-full max-w-xl rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/20 relative"
                        >
                            <button
                                onClick={() => setShowCheckoutModal(false)}
                                className="absolute top-6 right-6 w-10 h-10 rounded-full bg-indigo/5 flex items-center justify-center text-indigo/40 hover:bg-red-50 hover:text-red-500 transition-colors z-20"
                            >
                                <XCircle size={24} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-2">
                                {/* Product Preview */}
                                <div className="bg-indigo p-10 flex flex-col justify-between relative overflow-hidden">
                                    <div className="absolute inset-0 pattern-opacity-5 opacity-10" />
                                    <div className="relative z-10">
                                        <img src={selectedProduct.image} className="w-24 h-24 object-cover rounded-2xl mb-6 shadow-xl border border-white/10" alt="" />
                                        <h3 className="font-serif text-3xl text-white italic leading-tight mb-2">{selectedProduct.name}</h3>
                                        <p className="text-white/60 text-xs uppercase tracking-widest">{selectedProduct.vendor}</p>
                                    </div>
                                    <div className="relative z-10 mt-10">
                                        <span className="text-emerald-400 text-3xl font-bold">{formatCurrency(selectedProduct.price)}</span>
                                    </div>
                                </div>

                                {/* Payment Steps */}
                                <div className="p-10 bg-canvas">
                                    {paymentStep === 'details' && (
                                        <div className="space-y-6">
                                            <div>
                                                <h4 className="font-serif text-2xl text-indigo mb-2">Informasi Pembeli</h4>
                                                <p className="text-xs text-indigo/50 tracking-wider">Lengkapi data untuk mengamankan pesanan Anda.</p>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="relative">
                                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={18} />
                                                    <input
                                                        type="text"
                                                        placeholder="Nama Lengkap"
                                                        value={customerInfo.name}
                                                        onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                                                        className="w-full pl-12 pr-4 py-3 bg-indigo/5 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-bata/20 focus:border-bata outline-none transition-all text-sm"
                                                    />
                                                </div>
                                                <div className="relative">
                                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={18} />
                                                    <input
                                                        type="email"
                                                        placeholder="Alamat Email"
                                                        value={customerInfo.email}
                                                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                                                        className="w-full pl-12 pr-4 py-3 bg-indigo/5 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-bata/20 focus:border-bata outline-none transition-all text-sm"
                                                    />
                                                </div>
                                                <div className="relative">
                                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={18} />
                                                    <input
                                                        type="tel"
                                                        placeholder="Nomor WhatsApp"
                                                        value={customerInfo.mobile}
                                                        onChange={(e) => setCustomerInfo({ ...customerInfo, mobile: e.target.value })}
                                                        className="w-full pl-12 pr-4 py-3 bg-indigo/5 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-bata/20 focus:border-bata outline-none transition-all text-sm"
                                                    />
                                                </div>
                                            </div>

                                            {errorMessage && (
                                                <div className="flex items-center gap-2 text-red-500 text-xs bg-red-50 p-3 rounded-lg border border-red-100 italic">
                                                    <AlertCircle size={14} /> {errorMessage}
                                                </div>
                                            )}

                                            <div className="flex flex-col gap-3 pt-4">
                                                <button
                                                    onClick={handleDirectPayment}
                                                    className="w-full py-4 bg-indigo text-white rounded-xl font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-bata transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo/20"
                                                >
                                                    Beli via Mayar <ArrowRight size={14} />
                                                </button>
                                                <button
                                                    onClick={handleQRISPayment}
                                                    className="w-full py-4 bg-white border border-indigo/10 text-indigo rounded-xl font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-indigo hover:text-white transition-all flex items-center justify-center gap-2"
                                                >
                                                    Quick Pay QRIS <QrCode size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {paymentStep === 'processing' && (
                                        <div className="h-full flex flex-col items-center justify-center text-center py-10">
                                            <div className="w-16 h-16 border-4 border-bata border-t-transparent rounded-full animate-spin mb-6" />
                                            <h4 className="font-serif text-2xl text-indigo mb-2 italic">Mengamankan Jalur...</h4>
                                            <p className="text-sm text-indigo/50 px-6">Mohon tunggu sebentar, kami sedang menghubungkan pesanan Anda ke gateway Mayar.id.</p>
                                        </div>
                                    )}

                                    {paymentStep === 'qris' && qrisData && (
                                        <div className="flex flex-col items-center justify-center text-center gap-6">
                                            <div className="bg-white p-4 rounded-3xl shadow-xl border border-indigo/5">
                                                <img src={qrisData.image} alt="QRIS" className="w-48 h-48" />
                                            </div>
                                            <div>
                                                <h4 className="font-serif text-2xl text-indigo mb-1">Pindai QRIS</h4>
                                                <p className="text-xs text-indigo/50 uppercase tracking-widest mb-4">Mendukung Seluruh E-Wallet & Bank</p>
                                                <div className="flex items-center gap-2 justify-center text-[10px] bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-100">
                                                    <CheckCircle2 size={12} /> Scan untuk bayar instan
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => setPaymentStep('details')}
                                                className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 hover:text-indigo transition-colors"
                                            >
                                                Kembali
                                            </button>
                                        </div>
                                    )}

                                    {paymentStep === 'error' && (
                                        <div className="h-full flex flex-col items-center justify-center text-center py-10">
                                            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
                                                <AlertCircle size={32} />
                                            </div>
                                            <h4 className="font-serif text-2xl text-red-600 mb-2 italic">Terjadi Kendala</h4>
                                            <p className="text-sm text-indigo/50 px-6 mb-8">{errorMessage}</p>
                                            <button
                                                onClick={() => setPaymentStep('details')}
                                                className="px-8 py-3 bg-indigo text-white rounded-full text-[10px] font-bold uppercase tracking-widest"
                                            >
                                                Coba Lagi
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Maintenance State */}
            {isMaintenance && (
                <div className="fixed inset-0 z-[200] bg-indigo flex items-center justify-center p-6">
                    <div className="max-w-md text-center flex flex-col items-center">
                        <div className="w-20 h-20 bg-sogan/10 text-sogan rounded-full flex items-center justify-center mb-6">
                            <AlertCircle size={40} />
                        </div>
                        <h2 className="font-serif text-3xl text-white mb-4 italic">Layanan Sedang Dioptimalkan</h2>
                        <p className="text-white/60 font-light mb-8">
                            Kami sedang melakukan pemeliharaan pada integrasi Mayar.id untuk memberikan pengalaman belanja yang lebih lancar. Harap kembali beberapa saat lagi.
                        </p>
                        <button onClick={() => window.location.reload()} className="px-8 py-4 bg-bata text-white rounded-full font-bold uppercase tracking-widest text-xs">
                            Muat Ulang Halaman
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
