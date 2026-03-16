"use client";

import { motion } from "framer-motion";
import { Globe, Store, ExternalLink, Leaf, TrendingUp } from "lucide-react";

export default function AboutPage() {
    return (
        <div className="relative w-full min-h-screen bg-canvas text-indigo selection:bg-sogan/30 overflow-hidden">
            {/* Texture Overlay & Ramadhan Vibe Pattern */}
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-0" />

            {/* Decorative Side Text */}
            <div className="absolute top-40 -left-20 font-serif italic text-[15vw] text-sogan/[0.03] rotate-90 pointer-events-none select-none">
                Nusantara
            </div>

            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-24 md:pt-48 md:pb-40">

                {/* HEADER SECTION */}
                <header className="max-w-5xl mb-24 md:mb-40">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4 mb-8"
                    >
                        <span className="w-12 h-[1px] bg-bata"></span>
                        <span className="text-[10px] font-bold tracking-[0.5em] uppercase text-bata">Tentang GeoBis</span>
                    </motion.div>

                    <h1 className="font-serif text-6xl md:text-[100px] leading-[0.85] tracking-[-0.04em] mb-12 italic">
                        Digitalisasi UMKM, <br />
                        <span className="not-italic ml-0 md:ml-32 text-emerald-900">Berkah untuk Semua.</span>
                    </h1>

                    <p className="font-serif text-2xl md:text-4xl font-light text-indigo/80 leading-relaxed max-w-4xl italic">
                        "Membawa produk Nusantara ke level global melalui teknologi pembayaran Mayar."
                    </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-16 items-start">

                    {/* LEFT COLUMN: THE MANIFESTO */}
                    <div className="col-span-1 md:col-span-7 space-y-12 border-t border-sogan/20 pt-12">
                        <section>
                            <h2 className="font-serif text-3xl mb-8 italic text-emerald-800">Visi & Misi</h2>
                            <div className="space-y-6 text-lg text-indigo/70 leading-relaxed font-light text-justify">
                                <p className="first-letter:text-7xl first-letter:font-serif first-letter:text-bata first-letter:mr-4 first-letter:float-left first-letter:leading-[0.8]">
                                    Proyek ini bermula dari visi pemberdayaan: bagaimana kita bisa memberikan panggung digital eksklusif bagi jutaan pelaku UMKM lokal yang selama ini menjadi tulang punggung ekonomi Indonesia.
                                </p>
                                <p>
                                    Platform GeoBis dirancang untuk mempermudah transaksi, menampilkan katalog produk secara elegan, dan membuka peluang donasi (zakat/sedekah) yang diintegrasikan secara seamless melalui ekosistem Mayar.
                                </p>
                            </div>
                        </section>

                        {/* Creative Pillars */}
                        <div className="grid grid-cols-2 gap-8 py-12 border-y border-sogan/10">
                            <div>
                                <Store className="w-8 h-8 text-bata mb-4" strokeWidth={1} />
                                <p className="text-[10px] font-bold tracking-widest uppercase mb-2">Pasar Autentik</p>
                                <p className="font-serif italic text-lg text-indigo">Kurasi produk UMKM asli dari setiap provinsi.</p>
                            </div>
                            <div>
                                <TrendingUp className="w-8 h-8 text-emerald-600 mb-4" strokeWidth={1} />
                                <p className="text-[10px] font-bold tracking-widest uppercase mb-2">Transparansi Bisnis</p>
                                <p className="font-serif italic text-lg text-indigo">Sistem pembayaran yang tepercaya via Mayar.</p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: THE KREATOR */}
                    <aside className="col-span-1 md:col-span-4 md:col-start-9">
                        <div className="sticky top-32 space-y-16">
                            <div>
                                <h3 className="font-serif text-2xl mb-12 text-indigo uppercase tracking-tighter">Pengembang</h3>

                                <div className="space-y-12">
                                    <div className="group">
                                        <div className="aspect-[3/4] bg-indigo/5 mb-6 overflow-hidden relative border border-sogan/10 rounded-3xl">
                                            <div className="absolute inset-0 flex items-center justify-center opacity-10">
                                                <Store className="w-32 h-32 text-indigo" strokeWidth={0.5} />
                                            </div>
                                            <div className="absolute inset-0 bg-indigo/10 mix-blend-multiply transition-all duration-700"></div>
                                        </div>
                                        <h4 className="font-serif text-3xl italic">Danu</h4>
                                        <p className="text-[9px] font-bold tracking-[0.4em] uppercase text-bata mt-3">Principal Engineer</p>

                                        <div className="mt-8 space-y-6">
                                            <p className="text-sm text-indigo/60 font-light leading-relaxed text-justify">
                                                Membangun ekosistem GeoBis untuk kompetisi inovasi digital, mengedepankan desain premium dan skalabilitas B2B/B2C.
                                            </p>

                                            {/* PORTFOLIO LINK */}
                                            <div className="pt-4">
                                                <a
                                                    href="https://mdanu.my.id"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-indigo border-b border-indigo/20 pb-1 hover:text-bata hover:border-bata transition-all duration-300"
                                                >
                                                    Lihat Portofolio <ExternalLink size={12} strokeWidth={3} />
                                                </a>
                                            </div>

                                            <p className="text-sm text-indigo/60 font-light leading-relaxed italic border-l border-sogan/30 pl-4">
                                                "Satu baris kode untuk mendukung kemajuan ekonomi jutaan masyarakat Nusantara."
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Decorative Elements */}
                            <div className="flex justify-center pt-8 opacity-10">
                                <Globe className="w-24 h-24 text-emerald-800 animate-[spin_25s_linear_infinite]" strokeWidth={0.5} />
                            </div>
                        </div>
                    </aside>
                </div>
            </main>

            {/* Closing Statement */}
            <section className="w-full bg-emerald-950 py-32 px-6 overflow-hidden relative">
                <div className="absolute inset-0 opacity-10 pattern-opacity-5" />
                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    <Leaf className="w-12 h-12 text-sogan mx-auto mb-8 opacity-50" />
                    <h2 className="font-serif text-4xl md:text-5xl text-emerald-50 italic font-light mb-12 leading-tight">
                        "Terima kasih telah memberdayakan produk lokal bersama GeoBis."
                    </h2>
                    <div className="w-20 h-[1px] bg-sogan mx-auto mb-12"></div>
                    <p className="text-emerald-100/50 text-[10px] tracking-[0.5em] uppercase font-bold">GeoBis — Dibuat Oleh Danu</p>
                </div>
            </section>
        </div>
    );
}