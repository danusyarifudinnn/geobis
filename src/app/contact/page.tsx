"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, ArrowRight } from "lucide-react";

export default function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData(e.currentTarget);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const message = formData.get("message") as string;

        const phoneNumber = "628983908836";

        const text = `Halo Tim GeoBis! Saya ingin berdiskusi terkait kemitraan / layanan UMKM.%0A%0A` +
            `*Nama/Bisnis:* ${name}%0A` +
            `*Email:* ${email}%0A` +
            `*Pesan/Keperluan:* ${message}`;

        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${text}`;

        setTimeout(() => {
            setIsSubmitting(false);
            window.open(whatsappUrl, "_blank");
            (e.target as HTMLFormElement).reset();
        }, 800);
    };

    return (
        <div className="relative w-full min-h-screen bg-[#FDFBF7] text-indigo selection:bg-emerald-800/20 overflow-hidden">
            {/* Texture Overlay */}
            <div className="fixed inset-0 pattern-opacity-5 pointer-events-none z-[100]" />

            <main className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-24 md:pt-40">

                <header className="mb-16 md:mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-4 mb-6"
                    >
                        <span className="w-12 h-[1px] bg-bata"></span>
                        <span className="text-[10px] font-bold tracking-[0.5em] uppercase text-bata">Bermitra dengan Kami</span>
                    </motion.div>

                    <h1 className="font-serif text-6xl md:text-8xl leading-[0.85] tracking-tighter mb-8 italic uppercase text-indigo">
                        Mulai <br />
                        <span className="not-italic ml-0 md:ml-20 text-emerald-900">Kolaborasi.</span>
                    </h1>
                </header>

                <div className="relative max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 bg-white border border-emerald-900/10 rounded-3xl p-8 md:p-16 shadow-[0_20px_50px_-12px_rgba(28,48,65,0.1)]"
                    >
                        {/* Decorative Corner Label */}
                        <div className="absolute top-0 right-0 px-4 py-3 bg-emerald-50 rounded-tr-3xl border-b border-l border-emerald-100 text-[8px] font-bold tracking-widest uppercase text-emerald-800">
                            Pendaftaran Merchant
                        </div>

                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16 mt-4">

                            {/* Input Identitas */}
                            <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="flex flex-col gap-3">
                                    <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700">Nama Bisnis / Perwakilan</label>
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        placeholder="Tuliskan nama Anda"
                                        className="bg-transparent border-b-2 border-indigo/10 py-3 font-serif text-xl focus:outline-none focus:border-emerald-600 transition-colors placeholder:text-indigo/20"
                                    />
                                </div>

                                <div className="flex flex-col gap-3">
                                    <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700">Alamat Email Bisnis</label>
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        placeholder="email@bisnismu.com"
                                        className="bg-transparent border-b-2 border-indigo/10 py-3 font-serif text-xl focus:outline-none focus:border-emerald-600 transition-colors placeholder:text-indigo/20"
                                    />
                                </div>
                            </div>

                            {/* Input Pesan */}
                            <div className="md:col-span-12 flex flex-col gap-3">
                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-700">Detail Produk & Skala B2B/B2C</label>
                                <textarea
                                    name="message"
                                    required
                                    rows={4}
                                    placeholder="Ceritakan tentang produk unggulan, tantangan distribusi, atau potensi kerjasama yang ingin dibangun bersama ekosistem GeoBis."
                                    className="bg-transparent border-b-2 border-indigo/10 py-3 font-serif text-xl focus:outline-none focus:border-emerald-600 transition-colors resize-none placeholder:text-indigo/20"
                                />
                            </div>

                            {/* Tombol & Info */}
                            <div className="md:col-span-12 flex flex-col md:flex-row items-center justify-between gap-8 pt-8 border-t border-sogan/10">
                                <div className="flex items-center gap-4 text-indigo/40 group cursor-default">
                                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                                        <MessageCircle size={18} strokeWidth={1.5} />
                                    </div>
                                    <span className="text-[9px] font-bold tracking-widest uppercase italic max-w-[150px] leading-relaxed text-emerald-800">
                                        Tim Merchant kami akan membalas di WhatsApp
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="group relative overflow-hidden bg-emerald-900 text-emerald-50 px-10 py-5 rounded-full transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-xl shadow-emerald-900/20"
                                >
                                    <span className="relative z-10 flex items-center gap-4 text-[9px] font-black tracking-[0.4em] uppercase">
                                        {isSubmitting ? "Mengirim Profil..." : "Kirim Pengajuan"}
                                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                    </span>
                                    <div className="absolute inset-0 bg-bata translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            </main>

            {/* Label Footer Dekoratif */}
            <div className="absolute bottom-12 left-12 opacity-30 flex items-center gap-4">
                <div className="h-[1px] w-8 bg-emerald-900"></div>
                <p className="font-serif italic text-lg text-emerald-900 tracking-tighter">Danu • GeoBis Hub.</p>
            </div>
        </div>
    );
}
