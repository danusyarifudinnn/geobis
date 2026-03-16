"use client";

import React from "react";
import { motion } from "framer-motion";
import { Search, Map, ShieldCheck, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
};

const staggerContainer = {
    animate: { transition: { staggerChildren: 0.1 } }
};

export default function SolusiPembeli() {
    return (
        <div className="min-h-screen bg-canvas text-indigo selection:bg-sogan/30 font-sans pb-24">
            <div className="fixed inset-0 pointer-events-none z-[100] opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            {/* Hero Section */}
            <section className="relative pt-48 pb-24 px-6 md:px-12 bg-canvas overflow-hidden flex flex-col items-center text-center">
                <div className="absolute inset-0 pattern-opacity-5 pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-32 bg-gradient-to-b from-sogan/40 to-transparent" />

                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="relative z-10 max-w-4xl mx-auto"
                >
                    <motion.span variants={fadeInUp} className="text-[10px] font-bold tracking-[0.5em] text-rimba uppercase block mb-6">
                        Eksplorasi Autentik
                    </motion.span>
                    <motion.h1 variants={fadeInUp} className="font-serif text-5xl md:text-7xl text-indigo mb-8 italic tracking-tight leading-tight">
                        Karya Asli Nusantara, <br className="hidden md:block" /> Langsung ke Tangan Anda.
                    </motion.h1>
                    <motion.p variants={fadeInUp} className="text-lg text-indigo/60 font-light max-w-2xl mx-auto leading-relaxed mb-12">
                        Peta interaktif 38 provinsi yang memungkinkan Anda menemukan, menelusuri, dan membeli produk lokal secara langsung dari pengrajin tanpa perantara.
                    </motion.p>
                    <motion.div variants={fadeInUp}>
                        <Link href="/explore" className="inline-flex items-center gap-4 bg-bata text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-rimba transition-all duration-300 shadow-xl">
                            Mulai Eksplorasi Sekarang <ArrowRight size={16} />
                        </Link>
                    </motion.div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="py-24 max-w-7xl mx-auto px-6 border-t border-sogan/10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                        {
                            icon: Map,
                            title: "Navigasi Peta Cerdas",
                            desc: "Telusuri katalog berdasarkan demografi provinsi untuk mendapatkan hasil budaya yang khas."
                        },
                        {
                            icon: Search,
                            title: "Pencarian Real-Time",
                            desc: "Temukan produk lokal terverifikasi mulai dari kopi, batik, hingga mebel kayu dalam hitungan detik."
                        },
                        {
                            icon: ShieldCheck,
                            title: "Transaksi Berlapis Keamanan",
                            desc: "Mayar.id melindungi detail transaksi Anda sehingga proses pembayaran selalu aman."
                        },
                        {
                            icon: ShoppingBag,
                            title: "Keranjang Belanja Pintar",
                            desc: "Simpan produk yang Anda minati lintas provinsi dalam satu sesi persisten."
                        }
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: idx * 0.1 }}
                            className="bg-white p-10 rounded-3xl border border-indigo/5 shadow-sm hover:shadow-xl transition-all duration-500 group"
                        >
                            <div className="w-14 h-14 rounded-full bg-indigo/5 text-rimba flex items-center justify-center mb-6 group-hover:bg-rimba group-hover:text-white transition-colors">
                                <feature.icon size={24} />
                            </div>
                            <h3 className="font-serif text-2xl text-indigo mb-3 italic">{feature.title}</h3>
                            <p className="text-sm font-light text-indigo/60 leading-relaxed">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
}
