"use client";

import { motion } from "framer-motion";
import { Scale, CheckCircle, AlertCircle, Info, ArrowLeft } from "lucide-react";
import Link from "next/link";

const fadeUpInitial = { opacity: 0, y: 20 };
const fadeUpAnimate = { opacity: 1, y: 0 };
const fadeUpTransition = { duration: 0.5, ease: "easeOut" as const };

export default function TermsPage() {
    return (
        <div className="relative min-h-screen bg-canvas text-indigo font-sans selection:bg-bata/20">
            {/* Pattern Overlay */}
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />

            {/* Navigation Header */}
            <div className="fixed top-0 left-0 right-0 z-50 px-6 py-6 flex items-center justify-between">
                <Link href="/" className="group flex items-center gap-3 bg-white/80 backdrop-blur-md border border-indigo/5 px-5 py-2.5 rounded-2xl shadow-sm hover:shadow-md transition-all">
                    <ArrowLeft size={16} className="text-indigo group-hover:-translate-x-1 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Kembali</span>
                </Link>
                <div className="font-serif text-2xl italic tracking-tighter">GeoBis.</div>
            </div>

            <main className="relative z-10 pt-32 pb-24 max-w-4xl mx-auto px-6">
                {/* Hero Header */}
                <motion.div
                    initial={fadeUpInitial}
                    animate={fadeUpAnimate}
                    transition={fadeUpTransition}
                    className="text-center mb-16"
                >
                    <div className="w-16 h-16 bg-indigo/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo">
                        <Scale size={32} />
                    </div>
                    <h1 className="font-serif text-4xl md:text-5xl italic mb-4">Ketentuan Layanan</h1>
                    <p className="text-indigo/40 text-sm font-light max-w-lg mx-auto leading-relaxed">
                        Dengan menggunakan platform GeoBis, Anda menyetujui seluruh ketentuan yang tercantum di bawah ini untuk menciptakan ekosistem UMKM yang sehat.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo/20">
                        <span>Efektif Sejak: 8 Maret 2026</span>
                    </div>
                </motion.div>

                {/* Content Sections */}
                <div className="space-y-10">
                    {/* Intro */}
                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="bg-white rounded-[2rem] p-8 md:p-12 border border-indigo/5 shadow-sm"
                    >
                        <h2 className="font-serif text-2xl mb-6">1. Umum</h2>
                        <div className="space-y-4 text-indigo/60 text-sm font-light leading-relaxed">
                            <p>
                                GeoBis adalah platform agregator UMKM yang memungkinkan pelaku usaha (Mitra) untuk menampilkan produk dan jasa mereka pada peta ekonomi digital Indonesia.
                            </p>
                            <p>
                                Kami menyediakan jembatan informasi antara pembeli dan penjual, di mana transaksi diselesaikan secara langsung melalui sistem pembayaran pihak ketiga (Mayar.id).
                            </p>
                        </div>
                    </motion.section>

                    {/* Mitra Obligations */}
                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="bg-white rounded-[2rem] p-8 md:p-12 border border-indigo/5 shadow-sm"
                    >
                        <h2 className="font-serif text-2xl mb-6">2. Kewajiban Mitra</h2>
                        <ul className="space-y-4">
                            {[
                                "Mitra wajib memberikan informasi yang jujur mengenai identitas, lokasi toko, dan deskripsi produk.",
                                "Mitra bertanggung jawab penuh atas kualitas produk dan pelayanan purna jual kepada pembeli.",
                                "Mitra setuju untuk menggunakan link pembayaran Mayar yang valid dan telah terverifikasi.",
                                "Dilarang menampilkan produk ilegal, produk bajakan, atau konten yang melanggar norma hukum di Indonesia."
                            ].map((text, i) => (
                                <li key={i} className="flex gap-4">
                                    <CheckCircle size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-indigo/70 text-sm font-light leading-relaxed">{text}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.section>

                    {/* Payments & Refunds */}
                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                    >
                        <div className="bg-white rounded-[2rem] p-8 border border-indigo/5 shadow-sm">
                            <div className="w-10 h-10 bg-indigo/5 rounded-xl flex items-center justify-center text-indigo mb-6">
                                <Info size={20} />
                            </div>
                            <h2 className="font-serif text-xl mb-4">Pembayaran</h2>
                            <p className="text-indigo/60 text-xs leading-relaxed font-light">
                                Seluruh transaksi diproses langsung oleh Mayar.id. GeoBis tidak memotong biaya transaksi tambahan dari nilai produk Mitra, namun biaya standar platform Mayar mungkin berlaku sesuai kebijakan mereka.
                            </p>
                        </div>
                        <div className="bg-white rounded-[2rem] p-8 border border-indigo/5 shadow-sm">
                            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500 mb-6">
                                <AlertCircle size={20} />
                            </div>
                            <h2 className="font-serif text-xl mb-4">Pembatalan</h2>
                            <p className="text-indigo/60 text-xs leading-relaxed font-light">
                                Kebijakan pengembalian dana (refund) atau pembatalan pesanan ditentukan sepenuhnya oleh masing-masing Mitra. GeoBis tidak bertanggung jawab atas sengketa transaksi antara pembeli dan mitra.
                            </p>
                        </div>
                    </motion.section>

                    {/* Account Termination */}
                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="bg-white rounded-[2rem] p-8 md:p-12 border border-indigo/5 shadow-sm"
                    >
                        <h2 className="font-serif text-2xl mb-6">3. Penghapusan Akun</h2>
                        <p className="text-indigo/60 text-sm font-light leading-relaxed">
                            GeoBis berhak menangguhkan atau menghapus akun Mitra jika terbukti melanggar syarat dan ketentuan ini, melakukan penipuan, atau mendapatkan laporan negatif yang valid dari pengguna lain.
                        </p>
                    </motion.section>
                </div>
            </main>

            <footer className="py-12 border-t border-indigo/5 text-center">
                <p className="text-[10px] text-indigo/20 font-bold uppercase tracking-[0.3em]">
                    © 2026 GeoBis — Digitalisasi Ekonomi Nusantara
                </p>
            </footer>
        </div>
    );
}
