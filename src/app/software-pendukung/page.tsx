"use client";

import React from "react";
import { motion } from "framer-motion";
import { Code, Database, Plug, LineChart, Server, Zap, ArrowRight, MousePointerClick } from "lucide-react";
import Link from "next/link";

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
};

const staggerContainer = {
    animate: { transition: { staggerChildren: 0.1 } }
};

export default function SoftwarePendukung() {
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
                    <motion.span variants={fadeInUp} className="text-[10px] font-bold tracking-[0.5em] text-indigo uppercase block mb-6">
                        Infrastruktur Teknologi
                    </motion.span>
                    <motion.h1 variants={fadeInUp} className="font-serif text-5xl md:text-7xl text-indigo mb-8 italic tracking-tight leading-tight">
                        Arsitektur yang Membangun <br className="hidden md:block" /> <span className="text-sogan">GeoBis</span>.
                    </motion.h1>
                    <motion.p variants={fadeInUp} className="text-lg text-indigo/60 font-light max-w-2xl mx-auto leading-relaxed mb-12">
                        Dari backend efisien dengan Supabase hingga render frontend performa tinggi melalui Next.js, ini adalah komponen inti yang membuat mesin UMKM berdetak.
                    </motion.p>
                </motion.div>
            </section>

            {/* Grid Tech Stack */}
            <section className="py-24 max-w-7xl mx-auto px-6 border-t border-sogan/10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Plug,
                            title: "Mayar.id Payment API",
                            desc: "Proses transaksi kilat dengan standar enterprise keamanan tanpa harus memikirkan routing manual dari pihak GeoBis."
                        },
                        {
                            icon: Database,
                            title: "Supabase Database & Auth",
                            desc: "Infrastruktur cloud modern dengan Row Level Security yang memastikan manajemen produk setiap mitra selalu privat dan aman."
                        },
                        {
                            icon: Code,
                            title: "Next.js App Router API",
                            desc: "Struktur rendering hibrida mutakhir yang membuat load aplikasi menjadi efisien, serta caching untuk performa maksimal akses peta Nusantara."
                        },
                        {
                            icon: LineChart,
                            title: "Real-Time Dashboard",
                            desc: "Logika analitik kustom dan komputasi per sesi keranjang untuk mengawasi metrik vital kemajuan mitra langsung ketika terjadi."
                        },
                        {
                            icon: MousePointerClick,
                            title: "Framer Motion Animasi",
                            desc: "Kelembutan User Interface melalui physics-based animation, menghubungkan kenyamanan pengalaman pembeli ketika berbelanja."
                        },
                        {
                            icon: Zap,
                            title: "Tailwind CSS Desain",
                            desc: "Kustomisasi palet yang koheren, responsivitas pada segala ukuran viewport dan efisiensi file tanpa gaya sampah terbuang."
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
                            <div className="w-14 h-14 rounded-xl bg-sogan/10 text-sogan flex items-center justify-center mb-6 group-hover:bg-indigo group-hover:text-white transition-colors duration-500">
                                <feature.icon size={24} />
                            </div>
                            <h3 className="font-serif text-2xl text-indigo mb-3">{feature.title}</h3>
                            <p className="text-sm font-light text-indigo/60 leading-relaxed">{feature.desc}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="w-full mt-24 flex justify-center">
                    <Link href="/" className="inline-flex items-center gap-4 bg-bata text-white px-8 py-4 rounded-full font-bold uppercase tracking-widest text-[10px] sm:text-xs hover:bg-indigo transition-all duration-300 shadow-xl">
                        Kembali ke Beranda <ArrowRight size={16} />
                    </Link>
                </div>
            </section>
        </div>
    );
}
