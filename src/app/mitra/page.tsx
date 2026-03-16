"use client";

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight, ArrowLeft, CheckCircle2, Store, TrendingUp, ShieldCheck,
    MapPin, Search, Package, User, Mail, Phone, Tag, Sparkles, Crown, Building2,
    ChevronDown, AlertCircle, Home
} from "lucide-react";
import { PROVINCES, PARTNER_PACKAGES, PartnerPackage, Province, formatCurrency } from "@/lib/partner";
import { createClient } from "@/utils/supabase/client";

const CATEGORIES = ['Fashion & Etnik', 'Kuliner / Makanan Olahan', 'Kriya / Kerajinan Tangan', 'Hampers & Seserahan', 'Jasa & Layanan', 'Agrikultur', 'Lainnya'];

const fadeUp: any = {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: -16, transition: { duration: 0.3 } }
};

const STEPS = ['Provinsi', 'Paket', 'Info Bisnis', 'Aktivasi'];

const PACKAGE_ICONS: Record<PartnerPackage, any> = {
    starter: Package,
    pro: TrendingUp,
    korporasi: Crown,
};

export default function MitraPage() {
    const router = useRouter();
    const supabase = createClient();
    const [step, setStep] = useState(-1); // -1 = Auth check
    const [user, setUser] = useState<any>(null);

    // Step 0
    const [search, setSearch] = useState('');
    const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);

    // Step 1
    const [selectedPackage, setSelectedPackage] = useState<PartnerPackage | null>(null);

    // Step 2
    const [form, setForm] = useState({
        storeName: '', ownerName: '', email: '', mobile: '',
        category: CATEGORIES[0], storeAddress: ''
    });
    const [formError, setFormError] = useState('');

    // Step 3 - activation
    const [activating, setActivating] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) {
                setStep(-2); // -2 = Need Login
                return;
            }

            const { data: roleData } = await supabase
                .from('app_users')
                .select('role')
                .eq('id', session.user.id)
                .single();

            if (roleData?.role === 'mitra') {
                router.push('/mitra/dashboard');
                return;
            }

            setUser(session.user);
            setForm(prev => ({ ...prev, email: session.user.email || '' }));
            setStep(0);
        };
        checkAuth();
    }, [supabase, router]);

    const handleLoginRedirect = async () => {
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/auth/v1/callback` }
        });
    };

    const filteredProvinces = useMemo(() => {
        if (!search) return PROVINCES;
        const q = search.toLowerCase();
        return PROVINCES.filter(p => p.name.toLowerCase().includes(q) || p.pulau.toLowerCase().includes(q));
    }, [search]);

    const grouped = useMemo(() => {
        const g: Record<string, Province[]> = {};
        filteredProvinces.forEach(p => {
            if (!g[p.pulau]) g[p.pulau] = [];
            g[p.pulau].push(p);
        });
        return g;
    }, [filteredProvinces]);

    const validateStep2 = () => {
        if (!form.storeName || !form.email || !form.ownerName) {
            setFormError('Nama toko, nama pemilik, dan email wajib diisi.');
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            setFormError('Format email tidak valid.');
            return false;
        }
        setFormError('');
        return true;
    };

    const handleActivate = async () => {
        if (!selectedProvince || !selectedPackage || !user) return;
        setActivating(true);

        try {
            const res = await fetch('/api/partners', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user.id, // Explicitly pass the Auth ID
                    email: form.email,
                    ownerName: form.ownerName,
                    storeName: form.storeName,
                    mobile: form.mobile,
                    category: form.category,
                    province: selectedProvince.name,
                    provinceSlug: selectedProvince.slug,
                    packageId: selectedPackage,
                    storeAddress: form.storeAddress,
                })
            });

            const data = await res.json();

            if (!data.success) {
                setFormError(data.error || 'Gagal mendaftar. Coba lagi.');
                setActivating(false);
                setStep(2);
                return;
            }

            const pkg = PARTNER_PACKAGES[selectedPackage];

            if (selectedPackage === 'starter') {
                router.push('/mitra/dashboard');
            } else if (selectedPackage === 'korporasi') {
                router.push('/contact');
            } else {
                // For Pro package, always redirect to Mayar if status is pending
                window.location.href = pkg.mayarLink;
            }
        } catch (err) {
            setFormError('Koneksi gagal, coba lagi.');
            setActivating(false);
            setStep(2);
        }
    };

    if (step === -1) {
        return <div className="min-h-screen bg-canvas flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo/20 border-t-indigo rounded-full animate-spin" />
        </div>;
    }

    if (step === -2) {
        return (
            <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-6 relative overflow-hidden">
                <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />
                <motion.div initial="initial" animate="animate" variants={fadeUp} className="bg-white rounded-[2.5rem] p-10 md:p-14 max-w-md w-full shadow-2xl border border-indigo/5 text-center relative z-10">
                    <div className="w-16 h-16 bg-indigo/5 rounded-2xl flex items-center justify-center mx-auto mb-5 text-indigo">
                        <User size={28} />
                    </div>
                    <h1 className="font-serif text-2xl text-indigo mb-3">Login Dibutuhkan</h1>
                    <p className="text-indigo/60 text-sm mb-8 leading-relaxed">Untuk mendaftar sebagai mitra dan membuka toko, silakan masuk ke akun Anda terlebih dahulu.</p>
                    <button onClick={() => router.push('/auth/login?next=/mitra')}
                        className="w-full py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-bata transition-colors shadow-lg">
                        Masuk ke Akun
                    </button>
                    <div className="mt-6">
                        <Link href="/" className="text-xs text-indigo/40 hover:text-indigo transition-colors flex items-center justify-center gap-2">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen bg-canvas text-indigo font-sans overflow-x-hidden">
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />

            {/* HERO */}
            <section className="relative pt-36 pb-16 px-6 md:px-12 max-w-7xl mx-auto z-10 text-center">
                <motion.div initial="initial" animate="animate" variants={fadeUp}>
                    <span className="text-[10px] font-bold tracking-[0.5em] text-sogan uppercase mb-4 block">Kemitraan GeoBis</span>
                    <h1 className="font-serif text-5xl md:text-7xl leading-[1.1] text-indigo mb-6 italic">
                        Bawa Produk Lokalmu<br className="hidden md:block" />
                        <span className="not-italic"> ke Panggung Nasional.</span>
                    </h1>
                    <p className="text-xl text-indigo/60 font-light max-w-2xl mx-auto leading-relaxed">
                        Daftarkan toko UMKM-mu dalam menit. Pilih provinsi, pilih paket, dan langsung tampil di peta ekonomi Nusantara.
                    </p>
                </motion.div>
            </section>

            {/* WIZARD */}
            <section className="max-w-4xl mx-auto px-6 md:px-12 pb-32 relative z-10">

                {/* Step Indicator */}
                <div className="flex items-center justify-center gap-0 mb-12">
                    {STEPS.map((label, i) => (
                        <div key={label} className="flex items-center">
                            <div className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-500 ${i === step ? 'bg-indigo text-white shadow-lg' : i < step ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo/5 text-indigo/30'}`}>
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${i < step ? 'bg-emerald-500 text-white' : ''}`}>
                                    {i < step ? <CheckCircle2 size={12} /> : i + 1}
                                </span>
                                <span className="text-[10px] font-bold tracking-widest uppercase hidden sm:block">{label}</span>
                            </div>
                            {i < STEPS.length - 1 && <div className={`w-6 md:w-10 h-[1px] mx-1 transition-colors ${i < step ? 'bg-emerald-400' : 'bg-indigo/10'}`} />}
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">

                    {/* STEP 0: PILIH PROVINSI */}
                    {step === 0 && (
                        <motion.div key="step0" variants={fadeUp} initial="initial" animate="animate" exit="exit">
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-indigo/5">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-indigo/5 rounded-2xl flex items-center justify-center"><MapPin size={22} className="text-indigo" /></div>
                                    <div>
                                        <h2 className="font-serif text-2xl text-indigo">Pilih Provinsi Tokomu</h2>
                                        <p className="text-indigo/50 text-sm font-light">Produkmu akan tampil di peta provinsi ini</p>
                                    </div>
                                </div>
                                <div className="relative mb-6">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={18} />
                                    <input type="text" placeholder="Cari provinsi atau pulau..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3.5 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                </div>
                                <div className="max-h-[420px] overflow-y-auto space-y-6 pr-2">
                                    {Object.entries(grouped).map(([pulau, provinces]) => (
                                        <div key={pulau}>
                                            <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-indigo/30 mb-3">{pulau}</p>
                                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                                {provinces.map(p => (
                                                    <button key={p.slug} onClick={() => setSelectedProvince(p)}
                                                        className={`text-left px-4 py-3 rounded-xl text-sm font-medium transition-all border ${selectedProvince?.slug === p.slug ? 'bg-indigo text-white border-indigo shadow-lg' : 'bg-white border-indigo/10 text-indigo hover:border-indigo/30'}`}>
                                                        {selectedProvince?.slug === p.slug && <CheckCircle2 size={12} className="inline mr-1.5 mb-0.5" />}
                                                        {p.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-8 flex justify-end">
                                    <button onClick={() => selectedProvince && setStep(1)} disabled={!selectedProvince}
                                        className="px-8 py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-3 hover:bg-bata transition-colors shadow-lg disabled:opacity-30 disabled:cursor-not-allowed">
                                        {selectedProvince ? `Lanjut dengan ${selectedProvince.name}` : 'Pilih Provinsi Dulu'} <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 1: PILIH PAKET */}
                    {step === 1 && (
                        <motion.div key="step1" variants={fadeUp} initial="initial" animate="animate" exit="exit">
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-indigo/5">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-indigo/5 rounded-2xl flex items-center justify-center"><ShieldCheck size={22} className="text-indigo" /></div>
                                    <div>
                                        <h2 className="font-serif text-2xl text-indigo">Pilih Paket Kemitraan</h2>
                                        <p className="text-indigo/50 text-sm font-light">Untuk provinsi <strong className="text-indigo font-medium">{selectedProvince?.name}</strong></p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {Object.values(PARTNER_PACKAGES).map(pkg => {
                                        const Icon = PACKAGE_ICONS[pkg.id];
                                        const isSelected = selectedPackage === pkg.id;
                                        return (
                                            <button key={pkg.id} onClick={() => setSelectedPackage(pkg.id)}
                                                className={`relative text-left rounded-2xl p-7 border-2 transition-all duration-300 flex flex-col ${isSelected ? 'border-indigo bg-indigo text-white shadow-2xl scale-[1.02]' : pkg.highlighted ? 'border-bata/30 bg-bata/5 hover:border-bata/60' : 'border-indigo/10 bg-white hover:border-indigo/30'}`}>
                                                {pkg.highlighted && !isSelected && <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-bata text-white text-[9px] font-bold tracking-widest uppercase rounded-full">Paling Populer</span>}
                                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 ${isSelected ? 'bg-white/20' : 'bg-indigo/5 text-indigo'}`}>
                                                    <Icon size={20} className={isSelected ? 'text-white' : ''} />
                                                </div>
                                                <span className={`text-[10px] font-bold tracking-widest uppercase mb-2 ${isSelected ? 'text-white/70' : 'text-sogan'}`}>{pkg.name}</span>
                                                <p className={`font-serif text-xl font-bold mb-5 leading-tight ${isSelected ? 'text-white' : 'text-indigo'}`}>{pkg.priceLabel}</p>
                                                <ul className="space-y-2.5 flex-grow">
                                                    {pkg.features.map((f, i) => (
                                                        <li key={i} className={`flex items-start gap-2 text-[13px] ${isSelected ? 'text-white/80' : 'text-indigo/60'}`}>
                                                            <CheckCircle2 size={14} className={`mt-0.5 flex-shrink-0 ${isSelected ? 'text-emerald-300' : 'text-emerald-500'}`} />{f}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </button>
                                        );
                                    })}
                                </div>
                                <div className="mt-8 flex items-center justify-between">
                                    <button onClick={() => setStep(0)} className="flex items-center gap-2 text-indigo/40 hover:text-indigo text-sm font-medium"><ArrowLeft size={16} /> Kembali</button>
                                    <button onClick={() => selectedPackage && setStep(2)} disabled={!selectedPackage}
                                        className="px-8 py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-3 hover:bg-bata transition-colors shadow-lg disabled:opacity-30 disabled:cursor-not-allowed">
                                        Lanjut <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 2: INFO BISNIS */}
                    {step === 2 && (
                        <motion.div key="step2" variants={fadeUp} initial="initial" animate="animate" exit="exit">
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-indigo/5">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-indigo/5 rounded-2xl flex items-center justify-center"><Store size={22} className="text-indigo" /></div>
                                    <div>
                                        <h2 className="font-serif text-2xl text-indigo">Info Bisnis Kamu</h2>
                                        <p className="text-indigo/50 text-sm font-light">Paket <strong className="text-indigo">{PARTNER_PACKAGES[selectedPackage!]?.name}</strong> · {selectedProvince?.name}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {[
                                        { icon: Store, placeholder: 'Nama Toko / Bisnis *', field: 'storeName', type: 'text' },
                                        { icon: User, placeholder: 'Nama Pemilik *', field: 'ownerName', type: 'text' },
                                        { icon: Mail, placeholder: 'Email Aktif *', field: 'email', type: 'email' },
                                        { icon: Phone, placeholder: 'No. WhatsApp (opsional)', field: 'mobile', type: 'tel' },
                                    ].map(({ icon: Icon, placeholder, field, type }) => (
                                        <div key={field} className="relative">
                                            <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={16} />
                                            <input type={type} placeholder={placeholder} value={(form as any)[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full pl-11 pr-4 py-3.5 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                        </div>
                                    ))}
                                    <div className="relative md:col-span-2">
                                        <Home className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={16} />
                                        <input type="text" placeholder="Alamat Toko (Jl., Kecamatan, Kota) — opsional"
                                            value={form.storeAddress} onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
                                            className="w-full pl-11 pr-4 py-3.5 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                    </div>
                                    <div className="relative md:col-span-2">
                                        <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={16} />
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo/30 pointer-events-none" size={16} />
                                        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                                            className="w-full pl-11 pr-10 py-3.5 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all appearance-none cursor-pointer">
                                            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </div>
                                {formError && <div className="mt-4 flex items-center gap-2 text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl border border-red-100"><AlertCircle size={16} />{formError}</div>}
                                <div className="mt-8 flex items-center justify-between">
                                    <button onClick={() => setStep(1)} className="flex items-center gap-2 text-indigo/40 hover:text-indigo text-sm font-medium"><ArrowLeft size={16} /> Kembali</button>
                                    <button onClick={() => { if (validateStep2()) setStep(3); }}
                                        className="px-8 py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-3 hover:bg-bata transition-colors shadow-lg">
                                        Review & Aktivasi <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP 3: RINGKASAN */}
                    {step === 3 && selectedProvince && selectedPackage && (
                        <motion.div key="step3" variants={fadeUp} initial="initial" animate="animate" exit="exit">
                            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-indigo/5">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600"><Sparkles size={22} /></div>
                                    <div>
                                        <h2 className="font-serif text-2xl text-indigo">Ringkasan Pendaftaran</h2>
                                        <p className="text-indigo/50 text-sm font-light">Periksa kembali sebelum mengaktifkan</p>
                                    </div>
                                </div>
                                <div className="bg-indigo text-white rounded-2xl p-8 mb-6 relative overflow-hidden">
                                    <div className="absolute -right-10 -top-10 opacity-5"><Building2 size={200} /></div>
                                    <div className="relative z-10 grid grid-cols-2 gap-6">
                                        {[
                                            { label: 'Nama Toko', value: form.storeName },
                                            { label: 'Pemilik', value: form.ownerName },
                                            { label: 'Email', value: form.email },
                                            { label: 'Provinsi', value: selectedProvince.name },
                                            { label: 'Paket', value: PARTNER_PACKAGES[selectedPackage].name },
                                            { label: 'Total Bayar', value: PARTNER_PACKAGES[selectedPackage].price === 0 ? 'Gratis' : PARTNER_PACKAGES[selectedPackage].price === -1 ? 'Hubungi Kami' : formatCurrency(PARTNER_PACKAGES[selectedPackage].price) },
                                        ].map(({ label, value }) => (
                                            <div key={label}>
                                                <p className="text-white/50 text-[10px] uppercase tracking-widest mb-1">{label}</p>
                                                <p className="font-medium">{value}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {selectedPackage === 'pro' && (
                                    <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
                                        <AlertCircle size={18} className="flex-shrink-0 mt-0.5 text-amber-500" />
                                        <p>Kamu akan diarahkan ke halaman pembayaran Mayar.id. Setelah pembayaran dikonfirmasi, dashboard mitra otomatis aktif.</p>
                                    </div>
                                )}
                                {selectedPackage === 'starter' && (
                                    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6 text-sm text-emerald-800">
                                        <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5 text-emerald-500" />
                                        <p>Paket Starter gratis — dashboard langsung aktif setelah klik tombol!</p>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <button onClick={() => setStep(2)} className="flex items-center gap-2 text-indigo/40 hover:text-indigo text-sm font-medium"><ArrowLeft size={16} /> Kembali</button>
                                    <button onClick={handleActivate} disabled={activating}
                                        className="px-8 py-4 bg-bata text-white rounded-xl font-bold text-xs tracking-widest uppercase flex items-center gap-3 hover:bg-indigo transition-colors shadow-xl disabled:opacity-60">
                                        {activating ? 'Mendaftar...' : selectedPackage === 'starter' ? 'Aktifkan Sekarang' : selectedPackage === 'korporasi' ? 'Hubungi Tim Kami' : 'Lanjut ke Pembayaran'}
                                        <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </section>

            {/* STATS STRIP */}
            <section className="relative z-10 bg-indigo py-16 px-6 md:px-12">
                <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                    {[{ icon: Store, label: '500+', sub: 'UMKM Mitra' }, { icon: MapPin, label: '38', sub: 'Provinsi' }, { icon: ShieldCheck, label: '100%', sub: 'Terverifikasi' }, { icon: TrendingUp, label: '24 Jam', sub: 'Aktivasi Cepat' }].map((s, i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                            <s.icon size={28} className="text-sogan" />
                            <p className="font-serif text-3xl">{s.label}</p>
                            <p className="text-white/50 text-xs uppercase tracking-widest">{s.sub}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="max-w-3xl mx-auto px-6 py-20 relative z-10 text-center">
                <p className="text-indigo/40 text-sm mb-3">Sudah pernah daftar sebagai mitra?</p>
                <Link href="/mitra/dashboard" className="inline-flex items-center gap-2 px-6 py-3 border border-indigo/20 rounded-full text-indigo text-sm font-medium hover:bg-indigo hover:text-white transition-all">
                    <Store size={16} /> Masuk ke Dashboard Mitra
                </Link>
            </section>
        </div>
    );
}
