"use client";

import Link from 'next/link';
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { usePathname } from 'next/navigation';

export default function Footer() {
    const pathname = usePathname();

    // Sembunyikan footer di halaman explore map agar map bisa full-screen murni, dan di halaman auth
    if (pathname === '/explore' || pathname?.startsWith('/auth')) {
        return null;
    }

    return (
        <footer className="relative w-full border-t border-sogan/20 bg-canvas pt-24 pb-12 overflow-hidden mt-auto">
            <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">

                {/* Bagian Atas: Branding Besar & Navigasi Utama */}
                <div className="flex flex-col lg:flex-row justify-between items-start gap-16 mb-24">

                    <div className="max-w-sm">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                            className="font-serif text-5xl md:text-6xl italic text-indigo tracking-tighter mb-8"
                        >
                            GeoBis.
                        </motion.div>
                        <p className="text-sm text-indigo/60 leading-relaxed font-light">
                            Digitalisasi UMKM Nusantara, Berkah untuk Semua.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-16 lg:gap-24">
                        {/* Kolom 1 */}
                        <div className="flex flex-col gap-4">
                            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-sogan mb-2">Jelajahi</span>
                            <Link href="/" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Beranda</Link>
                            <Link href="/explore" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Eksplorasi Bisnis</Link>
                            <Link href="/mitra" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Jadi Mitra</Link>
                        </div>

                        {/* Kolom 2: Solusi & Layanan */}
                        <div className="flex flex-col gap-4">
                            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-sogan mb-2">Layanan</span>
                            <Link href="/solusi-umkm" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Solusi UMKM</Link>
                            <Link href="/solusi-pembeli" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Solusi Pembeli</Link>
                            <Link href="/software-pendukung" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Software Pendukung</Link>
                        </div>

                        {/* Kolom 3 */}
                        <div className="flex flex-col gap-4">
                            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-sogan mb-2">Tentang</span>
                            <Link href="/about" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Pembuat</Link>
                            <Link href="/contact" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Kontak</Link>
                        </div>

                        {/* Kolom 4 */}
                        <div className="flex flex-col gap-4">
                            <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-sogan mb-2">Ikuti Kami</span>
                            <a href="#" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Instagram</a>
                            <a href="#" className="text-sm font-medium text-indigo hover:text-bata transition-colors tracking-wide">Twitter / X</a>
                            <a href="https://mayar.id/" className="text-sm font-medium text-rimba hover:text-bata transition-colors tracking-wide flex items-center gap-2 mt-2">
                                <Heart size={14} className="text-rimba" /> Zakat & Sedekah
                            </a>
                        </div>
                    </div>

                </div>

                {/* Garis Dekoratif Asimetris */}
                <div className="relative w-full h-[1px] bg-sogan/10 mb-12">
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: "6rem" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="absolute top-0 left-0 h-[2px] bg-bata"
                    />
                </div>

                {/* Bagian Bawah: Copyright & Meta Info */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-8 h-8 rounded-full border border-sogan/30 flex items-center justify-center text-[10px] font-bold text-sogan">
                            ID
                        </div>
                        <p className="text-[11px] tracking-[0.2em] uppercase text-indigo/40 font-bold">
                            © {new Date().getFullYear()} GeoBis — Proyek GeoBis
                        </p>
                    </div>

                    <div className="flex items-center gap-8 md:gap-12 text-center md:text-right">
                        <p className="hidden sm:block text-[10px] tracking-[0.1em] text-indigo/30 italic">
                            Dibuat dengan bangga di Indonesia.
                        </p>
                        <div className="hidden md:block h-4 w-[1px] bg-sogan/30"></div>
                        <div className="flex gap-6 text-[10px] font-bold tracking-[0.2em] uppercase text-indigo/60">
                            <Link href="/privacy" className="hover:text-bata transition-colors">Privasi</Link>
                            <Link href="/terms" className="hover:text-bata transition-colors">Ketentuan</Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Elemen Dekoratif Latar Belakang - Dikunci agar tidak overflow */}
            <div className="absolute bottom-[-5%] right-[-2%] font-serif italic text-[18vw] text-indigo/[0.02] pointer-events-none select-none leading-none z-0 overflow-hidden whitespace-nowrap">
                Nusantara
            </div>
        </footer>
    );
}