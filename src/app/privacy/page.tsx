"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Lock, Eye, FileText, ArrowLeft } from "lucide-react";
import Link from "next/link";

const fadeUpInitial = { opacity: 0, y: 20 };
const fadeUpAnimate = { opacity: 1, y: 0 };
const fadeUpTransition = { duration: 0.5, ease: "easeOut" as const };

export default function PrivacyPage() {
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
                    <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-600">
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className="font-serif text-4xl md:text-5xl italic mb-4">Kebijakan Privasi</h1>
                    <p className="text-indigo/40 text-sm font-light max-w-lg mx-auto leading-relaxed">
                        Kami sangat menghargai privasi Anda. Halaman ini menjelaskan bagaimana kami mengumpulkan, menggunakan, dan melindungi data Anda di GeoBis.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-indigo/20">
                        <span>Terakhir Diperbarui: 8 Maret 2026</span>
                    </div>
                </motion.div>

                {/* Content Sections */}
                <div className="space-y-12">
                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="bg-white rounded-[2rem] p-8 md:p-12 border border-indigo/5 shadow-sm"
                    >
                        <div className="flex items-start gap-5 mb-6">
                            <div className="w-10 h-10 bg-indigo/5 rounded-xl flex items-center justify-center text-indigo flex-shrink-0">
                                <FileText size={20} />
                            </div>
                            <div>
                                <h2 className="font-serif text-2xl mb-2">Data yang Kami Kumpulkan</h2>
                                <p className="text-indigo/60 text-sm leading-relaxed font-light">
                                    Untuk memberikan layanan terbaik sebagai platform agregator UMKM, GeoBis mengumpulkan informasi sebagai berikut:
                                </p>
                            </div>
                        </div>
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-15">
                            {[
                                { title: "Informasi Identitas", desc: "Nama lengkap, alamat email, dan identitas autentikasi melalui Google atau email." },
                                { title: "Informasi Bisnis", desc: "Nama toko, kategori produk, lokasi fisik (untuk map), dan link pembayaran Mayar." },
                                { title: "Data Penggunaan", desc: "Informasi mengenai cara Anda berinteraksi dengan peta dan katalog GeoBis." },
                                { title: "Data Geografis", desc: "Pilihan provinsi dan koordinat toko yang Anda daftarkan sebagai Mitra." },
                            ].map((item, i) => (
                                <li key={i} className="bg-canvas/50 p-5 rounded-2xl border border-indigo/5">
                                    <p className="font-bold text-[11px] uppercase tracking-widest text-bata mb-2">{item.title}</p>
                                    <p className="text-indigo/60 text-xs font-light leading-relaxed">{item.desc}</p>
                                </li>
                            ))}
                        </ul>
                    </motion.section>

                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8"
                    >
                        <div className="bg-white rounded-[2rem] p-8 border border-indigo/5 shadow-sm">
                            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6">
                                <Eye size={20} />
                            </div>
                            <h2 className="font-serif text-2xl mb-4">Penggunaan Data</h2>
                            <p className="text-indigo/60 text-sm leading-relaxed font-light">
                                Data Anda digunakan sepenuhnya untuk operasional GeoBis, termasuk pendaftaran mitra, verifikasi pembayaran via Mayar, dan menampilkan produk Anda kepada calon pembeli di seluruh Indonesia.
                            </p>
                        </div>
                        <div className="bg-white rounded-[2rem] p-8 border border-indigo/5 shadow-sm">
                            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 mb-6">
                                <Lock size={20} />
                            </div>
                            <h2 className="font-serif text-2xl mb-4">Keamanan Data</h2>
                            <p className="text-indigo/60 text-sm leading-relaxed font-light">
                                Kami menggunakan infrastruktur Supabase yang aman untuk menyimpan data Anda. GeoBis tidak pernah menyimpan password Anda secara mentah dan selalu menggunakan enkripsi standar industri.
                            </p>
                        </div>
                    </motion.section>

                    <motion.section
                        initial={fadeUpInitial}
                        whileInView={fadeUpAnimate}
                        viewport={{ once: true }}
                        className="text-center p-12 bg-indigo rounded-[3rem] text-white overflow-hidden relative"
                    >
                        <div className="absolute -right-10 -bottom-10 opacity-5 font-serif italic text-8xl">Privacy</div>
                        <h2 className="font-serif text-3xl italic mb-6">Ada pertanyaan?</h2>
                        <p className="text-white/60 text-sm font-light mb-8 max-w-md mx-auto leading-relaxed">
                            Jika Anda memiliki kekhawatiran mengenai privasi Anda di GeoBis, jangan ragu untuk menghubungi kami.
                        </p>
                        <Link href="/contact" className="inline-flex items-center gap-2 px-8 py-4 bg-bata text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-indigo transition-all shadow-xl">
                            Hubungi Tim Kami
                        </Link>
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
