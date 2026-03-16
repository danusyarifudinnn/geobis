"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Plus, Store, MapPin, Package, Trash2, CheckCircle2, AlertCircle,
    ArrowRight, TrendingUp, Crown, LogOut, Tag, ShoppingBag, X,
    ExternalLink, ChevronRight, Link2, HelpCircle, Mail, RefreshCw
} from "lucide-react";
import { PARTNER_PACKAGES, PartnerPackage, formatCurrency } from "@/lib/partner";
import { DbPartner, DbProduct } from "@/lib/supabase";
import { createClient } from "@/utils/supabase/client";

const PRODUCT_CATEGORIES = ['Fashion & Etnik', 'Kuliner', 'Kriya / Kerajinan', 'Hampers', 'Jasa & Layanan', 'Agrikultur', 'Lainnya'];

const fadeUpInitial = { opacity: 0, y: 20 };
const fadeUpAnimate = { opacity: 1, y: 0 };
const fadeUpTransition = { duration: 0.5, ease: "easeOut" as const };

// ─── Mayar Guide Modal ─────────────────────────────────────────
function MayarGuideModal({ onClose }: { onClose: () => void }) {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-6 py-10" onClick={onClose}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-[2rem] p-8 max-w-lg w-full shadow-2xl max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-serif text-xl text-indigo">Cara Buat Link Pembayaran Mayar</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-indigo/5 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"><X size={16} /></button>
                </div>
                <div className="space-y-5">
                    {[
                        { step: '1', title: 'Buat akun Mayar.id', desc: 'Daftar di mayar.id/register menggunakan email bisnis kamu. Akun baru sudah bisa langsung digunakan.', link: 'https://mayar.id/register' },
                        { step: '2', title: 'Verifikasi identitas', desc: 'Masuk ke dashboard Mayar → Settings → Business Verification. Upload KTP dan data bisnis agar bisa menerima pembayaran.' },
                        { step: '3', title: 'Buat produk baru', desc: 'Di dashboard Mayar → Products → Create New Product. Isi nama, harga, deskripsi, dan foto produkmu.' },
                        { step: '4', title: 'Copy link produk', desc: 'Setelah produk dibuat, Mayar memberikan link seperti: https://mayar.id/namamu/nama-produk atau https://namamu.myr.id/p/slug. Copy link ini.' },
                        { step: '5', title: 'Paste di form GeoBis', desc: 'Tempel link Mayar tersebut di kolom "Link Pembayaran Mayar" saat menambahkan produk di GeoBis. Uang dari pembeli langsung masuk ke rekeningmu.' },
                    ].map((s) => (
                        <div key={s.step} className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-indigo text-white text-sm font-bold flex items-center justify-center flex-shrink-0">{s.step}</div>
                            <div>
                                <p className="font-semibold text-indigo text-sm mb-1">{s.title}</p>
                                <p className="text-indigo/60 text-sm font-light leading-relaxed">{s.desc}</p>
                                {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer" className="text-bata text-xs font-medium hover:underline mt-1 block">{s.link} →</a>}
                            </div>
                        </div>
                    ))}
                </div>
                <a href="https://mayar.id" target="_blank" rel="noopener noreferrer"
                    className="mt-6 w-full flex items-center justify-center gap-2 py-3 bg-indigo text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-bata transition-colors">
                    Buka Mayar.id <ExternalLink size={13} />
                </a>
            </motion.div>
        </motion.div>
    );
}

// ─── Main Dashboard ────────────────────────────────────────────
const supabase = createClient();

export default function MitraDashboardPage() {
    const router = useRouter();
    const [partner, setPartner] = useState<DbPartner | null>(null);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [profileForm, setProfileForm] = useState({
        store_name: '',
        owner_name: '',
        category: '',
        province: '',
        province_slug: '',
        store_address: '',
    });
    const [products, setProducts] = useState<DbProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [showMayarGuide, setShowMayarGuide] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [savingProduct, setSavingProduct] = useState(false);
    const [formError, setFormError] = useState('');
    const [authError, setAuthError] = useState('');

    const [form, setForm] = useState({
        name: '', price: '', description: '', category: PRODUCT_CATEGORIES[0],
        imageUrl: '', mayarPaymentLink: '', isHampers: false,
    });

    const loadPartnerProducts = useCallback(async (partnerId: string) => {
        const res = await fetch(`/api/products/partner?partnerId=${partnerId}`);
        const data = await res.json();
        if (data.success) setProducts(data.products);
    }, []);

    useEffect(() => {
        let isMounted = true;

        const checkAuthAndRole = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session?.user) {
                if (isMounted) {
                    setAuthError('Silakan masuk dengan Google untuk mengakses dashboard.');
                    setLoading(false);
                }
                return;
            }

            // 1. Check metadata (JWT) first - fastest
            const metaRole = session.user.app_metadata?.role;

            // 2. Check app_users table
            const { data: userData, error: userError } = await supabase
                .from('app_users')
                .select('role')
                .eq('id', session.user.id)
                .maybeSingle();

            // 3. Check partners table (Ultimate source of truth for dashboard)
            console.log('[Dashboard] Fetching partner for ID:', session.user.id);
            let { data: partnerData, error: partnerError } = await supabase
                .from('partners')
                .select('*')
                .eq('id', session.user.id)
                .maybeSingle();

            if (partnerError) {
                console.error('[Dashboard] Partner fetch error:', partnerError);
            }

            // Fallback: If not found by ID, try email (might be a legacy account)
            if (!partnerData && !partnerError) {
                console.warn('[Dashboard] Partner not found by ID, trying email fallback...');
                const { data: fallbackData } = await supabase
                    .from('partners')
                    .select('*')
                    .eq('email', session.user.email)
                    .maybeSingle();

                if (fallbackData) {
                    console.log('[Dashboard] Found partner via email fallback. ID mismatch detected.');
                    partnerData = fallbackData;
                }
            }

            const hasRole = (metaRole === 'mitra' || metaRole === 'admin' || userData?.role === 'mitra' || userData?.role === 'admin' || !!partnerData);

            if (!hasRole) {
                console.warn('[Dashboard] No mitra role detected for user:', session.user.email);
                router.push('/mitra');
                return;
            }

            if (isMounted) {
                console.log('[Dashboard] Auth/Role State:', {
                    metaRole,
                    userRole: userData?.role,
                    hasPartner: !!partnerData,
                    partnerStatus: partnerData?.status,
                    partnerId: partnerData?.id,
                    userId: session.user.id
                });

                if (!partnerData) {
                    setAuthError(`Data kemitraan tidak ditemukan (Error: ${partnerError?.message || 'RLS? (ID: ' + session.user.id.substring(0, 8) + '...)'}).`);
                } else if (partnerData.status === 'pending') {
                    setAuthError('Akun kamu masih pending. Selesaikan pembayaran atau tunggu konfirmasi.');
                } else {
                    setPartner(partnerData);
                    setProfileForm({
                        store_name: partnerData.store_name,
                        owner_name: partnerData.owner_name,
                        category: partnerData.category,
                        province: partnerData.province,
                        province_slug: partnerData.province_slug,
                        store_address: partnerData.store_address || '',
                    });
                    loadPartnerProducts(partnerData.id);
                }
                setLoading(false);
            }
        };

        checkAuthAndRole();

        return () => {
            isMounted = false;
        };
    }, [router, loadPartnerProducts]);


    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/');
    };

    const handleAddProduct = async () => {
        if (!form.name || !form.price || !form.description || !form.mayarPaymentLink) {
            setFormError('Nama, harga, deskripsi, dan link Mayar wajib diisi.');
            return;
        }
        setSavingProduct(true);
        setFormError('');

        try {
            const res = await fetch('/api/products/partner', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    partnerId: partner!.id,
                    storeName: partner!.store_name,
                    provinceSlug: partner!.province_slug,
                    name: form.name,
                    price: form.price,
                    description: form.description,
                    category: form.category,
                    imageUrl: form.imageUrl,
                    mayarPaymentLink: form.mayarPaymentLink,
                    isHampers: form.isHampers,
                })
            });
            const data = await res.json();
            if (!data.success) {
                setFormError(data.error || 'Gagal menyimpan produk');
                return;
            }
            await loadPartnerProducts(partner!.id);
            setForm({ name: '', price: '', description: '', category: PRODUCT_CATEGORIES[0], imageUrl: '', mayarPaymentLink: '', isHampers: false });
            setShowAddForm(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch {
            setFormError('Koneksi gagal, coba lagi.');
        } finally {
            setSavingProduct(false);
        }
    };

    const handleDeleteProduct = async (productId: string) => {
        await fetch(`/api/products/partner?productId=${productId}&partnerId=${partner!.id}`, { method: 'DELETE' });
        setProducts(prev => prev.filter(p => p.id !== productId));
        setDeleteConfirm(null);
    };

    const handleUpdateProfile = async () => {
        setSavingProduct(true);
        setFormError('');
        try {
            const res = await fetch('/api/partners', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    storeName: profileForm.store_name,
                    ownerName: profileForm.owner_name,
                    category: profileForm.category,
                    storeAddress: profileForm.store_address,
                })
            });
            const data = await res.json();
            if (!data.success) {
                setFormError(data.error || 'Gagal memperbarui profil');
                return;
            }
            setPartner(data.partner);
            setIsEditingProfile(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch {
            setFormError('Koneksi gagal, coba lagi.');
        } finally {
            setSavingProduct(false);
        }
    };

    if (loading) {
        return <div className="min-h-screen bg-canvas flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-indigo/20 border-t-indigo rounded-full animate-spin" />
        </div>;
    }

    if (authError || !partner) {
        return (
            <div className="min-h-screen bg-canvas flex items-center justify-center px-6">
                <div className="bg-white rounded-[2.5rem] p-10 md:p-14 max-w-md w-full shadow-2xl border border-indigo/5 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-5 text-red-500">
                        <AlertCircle size={28} />
                    </div>
                    <h1 className="font-serif text-2xl text-indigo mb-3">Akses Ditolak</h1>
                    <p className="text-indigo/60 text-sm mb-8">{authError || 'Sesi tidak valid.'}</p>
                    <button onClick={() => router.push('/auth/login?next=/mitra/dashboard')}
                        className="w-full py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-bata transition-colors shadow-lg">
                        Masuk ke Akun
                    </button>
                    <div className="mt-6">
                        <Link href="/" className="text-xs text-indigo/40 hover:text-indigo transition-colors flex items-center justify-center gap-2">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const pkg = PARTNER_PACKAGES[partner.package_id as PartnerPackage];

    if (partner.status === 'pending') {
        return (
            <div className="relative min-h-screen bg-canvas text-indigo font-sans flex items-center justify-center px-6">
                <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-[2.5rem] p-10 md:p-14 max-w-lg w-full shadow-2xl border border-indigo/5 text-center relative z-10">
                    <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-amber-500">
                        <Package size={36} />
                    </div>
                    <h1 className="font-serif text-3xl text-indigo mb-4">Menunggu Pembayaran</h1>
                    <p className="text-indigo/60 text-sm mb-8 leading-relaxed">
                        Terima kasih telah mendaftar paket <strong className="text-indigo">{pkg?.name}</strong>.
                        Untuk mulai berjualan di GeoBis, silakan selesaikan pembayaran terlebih dahulu melalui Mayar.id.
                    </p>
                    <div className="space-y-4">
                        <a href={pkg?.mayarLink} target="_blank" rel="noopener noreferrer"
                            className="w-full flex items-center justify-center gap-3 py-4 bg-indigo text-white rounded-xl font-bold text-xs tracking-widest uppercase hover:bg-bata transition-all shadow-lg">
                            Selesaikan Pembayaran <ExternalLink size={16} />
                        </a>
                        <button onClick={handleLogout} className="w-full py-4 text-xs font-bold text-indigo/40 hover:text-red-500 transition-colors uppercase tracking-widest">
                            Keluar Sementara
                        </button>
                    </div>
                    <div className="mt-8 pt-8 border-t border-indigo/5">
                        <p className="text-[11px] text-indigo/40 italic">
                            Otomatis aktif setelah pembayaran dikonfirmasi. <br />
                            Sudah bayar? Tunggu beberapa menit atau Hubungi CS kami.
                        </p>
                    </div>
                </motion.div>
            </div>
        );
    }

    const limit = pkg?.productLimit;
    const usedSlots = products.length;
    const isAtLimit = limit !== null && usedSlots >= limit;
    const usagePercent = limit ? Math.min((usedSlots / limit) * 100, 100) : 0;

    return (
        <div className="relative min-h-screen bg-canvas text-indigo font-sans">
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />

            {/* Mayar Guide Modal */}
            <AnimatePresence>{showMayarGuide && <MayarGuideModal onClose={() => setShowMayarGuide(false)} />}</AnimatePresence>


            <div className="pt-24 pb-20 max-w-7xl mx-auto px-6 md:px-12 relative z-10">

                {/* WELCOME BANNER */}
                <motion.section initial={fadeUpInitial} animate={fadeUpAnimate} transition={fadeUpTransition} className="mb-10">
                    <div className="bg-indigo text-white rounded-[2rem] p-8 md:p-10 relative overflow-hidden">
                        <div className="absolute -right-16 -top-16 opacity-5"><Store size={300} /></div>
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <p className="text-white/50 text-[10px] uppercase tracking-widest mb-2">Selamat Datang,</p>
                                <h1 className="font-serif text-3xl md:text-4xl italic mb-1">{partner.store_name}</h1>
                                <p className="text-white/60 text-sm">{partner.owner_name} · {partner.email}</p>
                                <div className="flex flex-wrap gap-2 mt-4">
                                    <span className="flex items-center gap-1.5 text-[11px] bg-white/10 px-3 py-1.5 rounded-full"><MapPin size={11} className="text-emerald-400" />{partner.province}</span>
                                    {partner.store_address && <span className="flex items-center gap-1.5 text-[11px] bg-white/10 px-3 py-1.5 rounded-full">{partner.store_address}</span>}
                                    <span className="flex items-center gap-1.5 text-[11px] bg-white/10 px-3 py-1.5 rounded-full"><Tag size={11} className="text-sogan" />{partner.category}</span>
                                    <span className="flex items-center gap-1.5 text-[11px] bg-emerald-500/20 text-emerald-300 px-3 py-1.5 rounded-full border border-emerald-500/30"><CheckCircle2 size={11} /> Aktif</span>
                                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${partner.package_id === 'pro' ? 'bg-bata/20 text-bata' : partner.package_id === 'korporasi' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-white/60'}`}>
                                        Paket {pkg?.name}
                                    </span>
                                    <button onClick={() => setIsEditingProfile(true)} className="flex items-center gap-1.5 text-[11px] bg-white/10 px-3 py-1.5 rounded-full hover:bg-white/20 transition-colors">
                                        <Plus size={11} className="rotate-45" /> Edit Profil
                                    </button>
                                </div>
                            </div>
                            <Link href={`/explore/${partner.province_slug}`} className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-white text-indigo rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-emerald-50 transition-colors shadow-xl">
                                Lihat di Peta <ExternalLink size={14} />
                            </Link>
                        </div>
                    </div>
                </motion.section>

                <AnimatePresence>
                    {isEditingProfile && (
                        <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-10 overflow-hidden">
                            <div className="bg-white border-2 border-indigo/10 rounded-[2rem] p-8 shadow-xl">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="font-serif text-2xl text-indigo">Edit Profil Toko</h2>
                                    <button onClick={() => setIsEditingProfile(false)} className="w-8 h-8 rounded-full bg-indigo/5 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"><X size={16} /></button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Nama Toko *</label>
                                        <input type="text" value={profileForm.store_name} onChange={(e) => setProfileForm({ ...profileForm, store_name: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-indigo/20 text-sm transition-all" />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Nama Pemilik *</label>
                                        <input type="text" value={profileForm.owner_name} onChange={(e) => setProfileForm({ ...profileForm, owner_name: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-indigo/20 text-sm transition-all" />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Kategori Bisnis *</label>
                                        <select value={profileForm.category} onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-indigo/20 text-sm transition-all appearance-none cursor-pointer">
                                            {PRODUCT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Alamat Toko (opsional)</label>
                                        <input type="text" value={profileForm.store_address} onChange={(e) => setProfileForm({ ...profileForm, store_address: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-indigo/20 text-sm transition-all" />
                                    </div>
                                </div>
                                {formError && <div className="mt-4 flex items-center gap-2 text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl"><AlertCircle size={16} />{formError}</div>}
                                <div className="mt-8 flex items-center justify-end gap-3">
                                    <button onClick={() => setIsEditingProfile(false)} className="px-6 py-3 text-sm text-indigo/40 hover:text-indigo transition-colors">Batal</button>
                                    <button onClick={handleUpdateProfile} disabled={savingProduct}
                                        className="px-8 py-3 bg-indigo text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-bata transition-colors shadow-lg flex items-center gap-2 disabled:opacity-50">
                                        {savingProduct ? <><RefreshCw size={13} className="animate-spin" />Menyimpan...</> : 'Simpan Perubahan'}
                                    </button>
                                </div>
                            </div>
                        </motion.section>
                    )}
                </AnimatePresence>

                {/* STATS */}
                <motion.div initial={fadeUpInitial} animate={fadeUpAnimate} transition={fadeUpTransition} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Produk', value: usedSlots, icon: ShoppingBag },
                        { label: 'Limit Paket', value: limit !== null ? `${limit} produk` : 'Unlimited', icon: Package },
                        { label: 'Provinsi', value: partner.province, icon: MapPin },
                        { label: 'Paket', value: pkg?.name, icon: partner.package_id === 'korporasi' ? Crown : TrendingUp },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white rounded-2xl p-6 border border-indigo/5 shadow-sm">
                            <div className="w-9 h-9 rounded-xl bg-indigo/5 flex items-center justify-center mb-4 text-indigo"><stat.icon size={18} /></div>
                            <p className="text-[10px] text-indigo/40 uppercase tracking-widest mb-1">{stat.label}</p>
                            <p className="font-serif text-2xl text-indigo truncate">{stat.value}</p>
                        </div>
                    ))}
                </motion.div>

                {/* USAGE BAR */}
                {limit !== null && (
                    <motion.div initial={fadeUpInitial} animate={fadeUpAnimate} transition={fadeUpTransition} className="mb-8">
                        <div className="bg-white rounded-2xl p-6 border border-indigo/5">
                            <div className="flex items-center justify-between mb-3">
                                <p className="text-sm font-medium">Kapasitas Etalase</p>
                                <p className="text-sm font-bold">{usedSlots} / {limit} produk</p>
                            </div>
                            <div className="w-full h-2.5 bg-indigo/5 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full transition-all duration-700 ${usagePercent >= 90 ? 'bg-red-400' : usagePercent >= 70 ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${usagePercent}%` }} />
                            </div>
                            {isAtLimit && (
                                <div className="mt-4 flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                                    <div className="flex items-center gap-2 text-amber-700 text-sm"><AlertCircle size={16} />Batas produk tercapai — upgrade paket</div>
                                    <Link href="/mitra" className="flex items-center gap-1 text-xs font-bold uppercase text-bata"><ChevronRight size={14} />Upgrade</Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* PRODUCTS SECTION */}
                <motion.section initial={fadeUpInitial} animate={fadeUpAnimate} transition={fadeUpTransition}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="font-serif text-2xl text-indigo">Produk & Jasa Kamu</h2>
                            <p className="text-indigo/40 text-sm font-light mt-1">Tampil di explore/{partner.province_slug} untuk semua pengunjung</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setShowMayarGuide(true)} className="flex items-center gap-2 px-4 py-2.5 border border-indigo/10 text-indigo rounded-xl text-xs font-medium hover:bg-indigo/5 transition-colors">
                                <HelpCircle size={15} /> Cara buat link Mayar
                            </button>
                            {!isAtLimit && (
                                <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 px-6 py-3 bg-bata text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo transition-colors shadow-lg">
                                    <Plus size={16} /> Tambah Produk
                                </button>
                            )}
                        </div>
                    </div>

                    <AnimatePresence>
                        {saveSuccess && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                className="mb-4 flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl px-4 py-3 text-sm">
                                <CheckCircle2 size={16} /> Produk berhasil ditambahkan! Sekarang tampil di halaman explore.
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Empty state */}
                    {products.length === 0 && !showAddForm && (
                        <div className="bg-white rounded-[2rem] border-2 border-dashed border-indigo/10 p-16 text-center">
                            <ShoppingBag size={40} className="text-indigo/20 mx-auto mb-4" />
                            <h3 className="font-serif text-xl text-indigo mb-2">Etalasemu Masih Kosong</h3>
                            <p className="text-indigo/40 text-sm font-light mb-4">Tambahkan produk agar tampil di peta ekonomi {partner.province}.</p>
                            <button onClick={() => setShowMayarGuide(true)} className="text-bata text-sm font-medium hover:underline flex items-center gap-1 mx-auto mb-4"><HelpCircle size={15} />Belum punya link Mayar? Lihat panduan</button>
                            <button onClick={() => setShowAddForm(true)} className="inline-flex items-center gap-2 px-6 py-3 bg-indigo text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-bata transition-colors">
                                <Plus size={16} /> Tambah Produk Pertama
                            </button>
                        </div>
                    )}

                    {/* Add Form */}
                    <AnimatePresence>
                        {showAddForm && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="bg-white border-2 border-bata/20 rounded-[2rem] p-8 mb-6 shadow-xl">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-serif text-xl text-indigo">Tambah Produk / Jasa Baru</h3>
                                    <button onClick={() => setShowAddForm(false)} className="w-8 h-8 rounded-full bg-indigo/5 flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors"><X size={16} /></button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Nama & Harga */}
                                    {[
                                        { label: 'Nama Produk *', placeholder: 'Cth: Batik Tulis Kawung Premium', field: 'name', type: 'text' },
                                        { label: 'Harga (Rp) *', placeholder: 'Cth: 250000', field: 'price', type: 'number' },
                                    ].map(({ label, placeholder, field, type }) => (
                                        <div key={field}>
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">{label}</label>
                                            <input type={type} placeholder={placeholder} value={(form as any)[field]}
                                                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                                                className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                        </div>
                                    ))}
                                    {/* Deskripsi */}
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Deskripsi Produk *</label>
                                        <textarea placeholder="Ceritakan produk atau jasamu..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                                            rows={3} className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all resize-none" />
                                    </div>
                                    {/* Kategori */}
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">Kategori</label>
                                        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all appearance-none cursor-pointer">
                                            {PRODUCT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </div>
                                    {/* Image URL */}
                                    <div>
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 block mb-2">URL Foto Produk (opsional)</label>
                                        <input type="url" placeholder="https://..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                                            className="w-full px-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                    </div>
                                    {/* Mayar Link — CRITICAL FIELD */}
                                    <div className="md:col-span-2">
                                        <div className="flex items-center justify-between mb-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-indigo/40">Link Pembayaran Mayar *</label>
                                            <button type="button" onClick={() => setShowMayarGuide(true)} className="text-[10px] text-bata font-medium hover:underline flex items-center gap-1">
                                                <HelpCircle size={12} /> Cara buat link Mayar
                                            </button>
                                        </div>
                                        <div className="relative">
                                            <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo/30" size={15} />
                                            <input type="url" placeholder="https://mayar.id/... atau https://...myr.id/..." value={form.mayarPaymentLink}
                                                onChange={(e) => setForm({ ...form, mayarPaymentLink: e.target.value })}
                                                className="w-full pl-10 pr-4 py-3 bg-indigo/5 rounded-xl outline-none focus:ring-2 focus:ring-bata/20 text-sm transition-all" />
                                        </div>
                                        <p className="text-[11px] text-indigo/40 mt-1.5">Pembeli akan diarahkan ke link ini untuk menyelesaikan pembayaran. Uang langsung masuk ke rekening Mayarmu.</p>
                                    </div>
                                    {/* Hampers toggle */}
                                    <div className="flex items-center gap-3">
                                        <button type="button" onClick={() => setForm({ ...form, isHampers: !form.isHampers })}
                                            className={`w-10 h-6 rounded-full transition-all duration-300 ${form.isHampers ? 'bg-emerald-500' : 'bg-indigo/20'}`}>
                                            <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform mx-0.5 ${form.isHampers ? 'translate-x-4' : 'translate-x-0'}`} />
                                        </button>
                                        <span className="text-sm text-indigo/60">Tandai sebagai Hampers / Kado Spesial</span>
                                    </div>
                                </div>
                                {formError && <div className="mt-4 flex items-center gap-2 text-red-500 text-sm bg-red-50 px-4 py-3 rounded-xl"><AlertCircle size={16} />{formError}</div>}
                                <div className="mt-6 flex items-center justify-end gap-3">
                                    <button onClick={() => setShowAddForm(false)} className="px-6 py-3 text-sm text-indigo/40 hover:text-indigo transition-colors">Batal</button>
                                    <button onClick={handleAddProduct} disabled={savingProduct}
                                        className="px-8 py-3 bg-indigo text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-bata transition-colors shadow-lg flex items-center gap-2 disabled:opacity-50">
                                        {savingProduct ? <><RefreshCw size={13} className="animate-spin" />Menyimpan...</> : <><Plus size={13} />Simpan Produk</>}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Products Grid */}
                    {products.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            <AnimatePresence>
                                {products.map((product, i) => (
                                    <motion.div key={product.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: i * 0.04 }} className="bg-white rounded-2xl border border-indigo/5 shadow-sm overflow-hidden group hover:shadow-lg transition-all">
                                        <div className="relative h-44 overflow-hidden bg-indigo/10">
                                            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                            {product.is_hampers && <span className="absolute top-3 left-3 px-3 py-1 bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-widest rounded-full">Hampers</span>}
                                            <AnimatePresence>
                                                {deleteConfirm === product.id && (
                                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                                        className="absolute inset-0 bg-red-900/90 flex flex-col items-center justify-center gap-3">
                                                        <p className="text-white text-sm font-medium">Hapus produk ini?</p>
                                                        <div className="flex gap-2">
                                                            <button onClick={() => handleDeleteProduct(product.id)} className="px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-bold">Ya, Hapus</button>
                                                            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 bg-white/20 text-white rounded-lg text-xs font-bold">Batal</button>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                        <div className="p-5">
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <div>
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-indigo/40 mb-1">{product.category}</p>
                                                    <h3 className="font-serif text-lg text-indigo leading-snug">{product.name}</h3>
                                                </div>
                                                <button onClick={() => setDeleteConfirm(product.id)} className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo/5 flex items-center justify-center text-indigo/30 hover:bg-red-50 hover:text-red-500 transition-colors">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                            <p className="text-indigo/50 text-xs font-light leading-relaxed mb-3 line-clamp-2">{product.description}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-indigo text-lg">{formatCurrency(product.price)}</span>
                                                <a href={product.mayar_payment_link} target="_blank" rel="noopener noreferrer"
                                                    className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full hover:bg-emerald-100 transition-colors flex items-center gap-1">
                                                    Live <ExternalLink size={10} />
                                                </a>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            {!isAtLimit && (
                                <button onClick={() => setShowAddForm(true)} className="bg-indigo/5 rounded-2xl border-2 border-dashed border-indigo/10 flex flex-col items-center justify-center min-h-[280px] hover:bg-indigo/10 hover:border-indigo/20 transition-all group">
                                    <div className="w-12 h-12 rounded-full bg-indigo/10 flex items-center justify-center mb-3 group-hover:bg-bata group-hover:text-white transition-all text-indigo"><Plus size={22} /></div>
                                    <p className="text-sm font-medium text-indigo/40 group-hover:text-indigo transition-colors">Tambah Produk</p>
                                </button>
                            )}
                        </div>
                    )}
                </motion.section>

                {/* UPGRADE CTA */}
                {partner.package_id === 'starter' && (
                    <motion.section initial={fadeUpInitial} animate={fadeUpAnimate} transition={fadeUpTransition} className="mt-12">
                        <div className="bg-gradient-to-br from-indigo via-indigo to-bata text-white rounded-[2rem] p-8 md:p-10 relative overflow-hidden">
                            <div className="absolute -right-10 -bottom-10 opacity-10"><TrendingUp size={200} /></div>
                            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                                <div>
                                    <p className="text-white/50 text-[10px] uppercase tracking-widest mb-2">Upgrade Paket</p>
                                    <h3 className="font-serif text-2xl md:text-3xl mb-2">Tampil Lebih Luas dengan Pro</h3>
                                    <p className="text-white/70 text-sm font-light">Hingga 20 produk, prioritas tampil di peta, dan 3 provinsi sekaligus.</p>
                                </div>
                                <Link href="/mitra" className="flex-shrink-0 flex items-center gap-2 px-7 py-4 bg-white text-indigo rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-bata hover:text-white transition-all shadow-xl">
                                    Upgrade ke Pro <ArrowRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </motion.section>
                )}
            </div>
        </div>
    );
}
