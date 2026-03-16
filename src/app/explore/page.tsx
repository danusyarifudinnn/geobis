"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { InteractiveMap, ProvinceData } from "@/components/map/InteractiveMap";
import { useProgress } from "@/hooks/useProgress";
import { mockProvinceDetails, getProvinceSlug, indonesianProvinces } from "@/data/mapData";
import {
    Compass,
    ArrowRight,
    X,
    Globe,
    Layers,
    Navigation
} from "lucide-react";

/* ══════════════════════════════════════════════════════════════════════════
   KOMPONEN DEKORATIF SVG (Kartografi Halus)
   ══════════════════════════════════════════════════════════════════════════ */

/** Bentuk awan organik dengan animasi mengapung */
const CloudShape = ({ className = "", width = 200, opacity = 0.12, delay = 0 }) => (
    <motion.svg
        initial={{ x: -30, opacity: 0 }}
        animate={{ x: 0, opacity }}
        transition={{ duration: 4, delay, ease: "easeOut" }}
        viewBox="0 0 200 80"
        fill="currentColor"
        className={className}
        style={{ width }}
        xmlns="http://www.w3.org/2000/svg"
    >
        <path d="M170 60 Q180 60 185 52 Q190 44 182 38 Q184 28 175 24 Q166 20 158 26 Q152 16 140 16 Q128 16 124 26 Q116 18 104 22 Q92 26 94 38 Q80 30 68 36 Q56 42 64 52 Q50 42 38 46 Q26 50 30 60 Q18 54 10 58 Q2 62 8 68 Q4 74 14 76 Q24 78 40 76 Q60 80 90 76 Q120 80 150 76 Q170 78 180 74 Q190 70 184 64 Q178 60 170 60Z" />
    </motion.svg>
);

/** Kompas Mawar / Penanda Arah */
const CompassRose = ({ className = "", rotate = 0 }) => (
    <motion.svg
        animate={{ rotate }}
        viewBox="0 0 200 200"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
    >
        <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="0.1" opacity="0.08" />
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="0.3" opacity="0.12" />
        <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="0.2" opacity="0.08" />
        <circle cx="100" cy="100" r="3" fill="currentColor" opacity="0.1" />

        <polygon points="100,10 106,90 100,85 92,90" fill="currentColor" opacity="0.15" />
        <polygon points="100,190 92,110 100,115 108,110" fill="currentColor" opacity="0.08" />
        <polygon points="190,100 110,92 115,100 110,108" fill="currentColor" opacity="0.08" />
        <polygon points="10,100 90,108 85,100 90,92" fill="currentColor" opacity="0.08" />

        <text x="100" y="8" textAnchor="middle" fontSize="9" fill="currentColor" opacity="0.15" fontFamily="serif" fontStyle="italic">U</text>
    </motion.svg>
);

/** Lapisan garis koordinat */
const Graticules = ({ className = "" }) => (
    <svg viewBox="0 0 800 500" className={className} xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
        {[80, 160, 240, 320, 400].map((y) => (
            <line key={`lat-${y}`} x1="0" y1={y} x2="800" y2={y} stroke="currentColor" strokeWidth={y === 240 ? "0.8" : "0.3"} strokeDasharray={y === 240 ? "8 4" : "3 6"} opacity={y === 240 ? 0.12 : 0.06} />
        ))}
        {[100, 200, 300, 400, 500, 600, 700].map((x) => (
            <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="500" stroke="currentColor" strokeWidth="0.3" strokeDasharray="3 6" opacity="0.06" />
        ))}
        <text x="20" y="235" fontSize="6" fill="currentColor" opacity="0.15" fontFamily="serif" fontStyle="italic">Khatulistiwa 0.0000°</text>
    </svg>
);

/* ══════════════════════════════════════════════════════════════════════════
   HALAMAN JELAJAH
   ══════════════════════════════════════════════════════════════════════════ */

export default function ExplorePage() {
    const { learnedProvinces, markAsLearned } = useProgress();
    const [selectedProvince, setSelectedProvince] = useState<ProvinceData | null>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleSelectProvince = useCallback((provinceId: string) => {
        const data = Object.values(mockProvinceDetails).find(p => p.id === provinceId);
        if (data) {
            setSelectedProvince(data);
            markAsLearned(provinceId);
        }
    }, [markAsLearned]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const provinceIndex = useMemo(() =>
        selectedProvince ? indonesianProvinces.findIndex(p => p.id === selectedProvince.id) + 1 : 0
        , [selectedProvince]);

    const nomorBab = provinceIndex.toString().padStart(2, "0");

    return (
        <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative w-full h-screen bg-canvas overflow-hidden flex flex-col pt-[72px] md:pt-[88px] selection:bg-sogan/30"
        >
            {/* Lapisan: Efek Derau Global */}
            <div className="fixed inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] z-[60]" />

            <main className="relative flex-1 flex flex-col md:flex-row overflow-hidden border-t border-sogan/10">

                {/* ═══ AREA PETA (KIRI) ═══ */}
                <section
                    className="relative w-full h-[45vh] md:h-full md:flex-1 bg-canvas overflow-hidden z-10"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    {/* Lapisan 0: Tekstur Radial */}
                    <div className="absolute inset-0 z-0 opacity-[0.04]"
                        style={{ backgroundImage: `repeating-radial-gradient(circle at 50% 50%, var(--color-sogan) 0, var(--color-sogan) 1px, transparent 1px, transparent 50px)` }} />

                    <Graticules className="absolute inset-0 w-full h-full z-[1] text-sogan/40 pointer-events-none" />

                    {/* Lapisan 1: Awan Mengapung (Efek Paralaks) */}
                    <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
                        <motion.div style={{ x: mousePos.x * 0.02, y: mousePos.y * 0.02 }}>
                            <CloudShape className="absolute top-[8%] left-[12%] text-sogan animate-float-slow" width={320} opacity={0.05} />
                            <CloudShape className="absolute top-[20%] right-[10%] text-white animate-float-lazy" width={200} opacity={0.12} />
                        </motion.div>
                        <motion.div style={{ x: mousePos.x * -0.01, y: mousePos.y * -0.01 }}>
                            <CloudShape className="absolute bottom-[25%] left-[8%] text-sogan animate-float-drift" width={260} opacity={0.07} />
                            <CloudShape className="absolute bottom-[15%] right-[25%] text-white animate-float-medium" width={180} opacity={0.10} />
                        </motion.div>
                    </div>

                    {/* Lapisan 2: Kompas */}
                    <div className="absolute top-6 right-6 w-24 h-24 md:w-32 md:h-32 text-sogan z-[1] pointer-events-none opacity-40">
                        <CompassRose
                            className="w-full h-full"
                            rotate={(mousePos.x + mousePos.y) * 0.04}
                        />
                    </div>

                    {/* Lapisan 3: Pendaran Wilayah Aktif */}
                    <AnimatePresence>
                        {selectedProvince && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 z-[3] pointer-events-none"
                                style={{ background: 'radial-gradient(circle at 45% 50%, rgba(197, 168, 128, 0.12) 0%, transparent 70%)' }}
                            />
                        )}
                    </AnimatePresence>

                    {/* Lapisan 4: Komponen Peta Interaktif */}
                    <div className="absolute inset-0 flex items-center justify-center p-6 md:p-16 lg:p-20 z-10">
                        <motion.div
                            className="w-full h-full max-w-7xl max-h-full"
                            style={{ x: mousePos.x * 0.005, y: mousePos.y * 0.005 }}
                        >
                            <InteractiveMap
                                learnedProvinces={learnedProvinces}
                                onSelectProvince={handleSelectProvince}
                                activeProvinceId={selectedProvince?.id || null}
                                onReset={() => setSelectedProvince(null)}
                            />
                        </motion.div>
                    </div>

                    {/* Lapisan 5: Info Koordinat (Hanya Desktop) */}
                    <div className="absolute top-6 left-6 z-20 pointer-events-none hidden lg:flex flex-col gap-3">
                        <div className="flex flex-col border-l border-sogan/30 pl-3">
                            <span className="text-[8px] font-mono text-sogan uppercase tracking-[0.3em] opacity-60">Koordinat</span>
                            <span className="text-[10px] font-mono text-indigo/50 tabular-nums">
                                {Math.abs(mousePos.x).toFixed(0)} x {Math.abs(mousePos.y).toFixed(0)}
                            </span>
                        </div>
                        <div className="flex flex-col border-l border-sogan/30 pl-3 opacity-40 transition-opacity duration-500"
                            style={{ opacity: isHovered ? 1 : 0.4 }}>
                            <span className="text-[8px] font-mono text-sogan uppercase tracking-[0.3em]">Fokus</span>
                            <span className="text-[9px] font-mono text-indigo/50">Zona Ekonomi</span>
                        </div>
                    </div>

                    {/* Lapisan 6: Legenda Peta (Disembunyikan di HP) */}
                    <div className="absolute bottom-6 left-6 z-20 hidden md:block">
                        <div className="bg-white/70 backdrop-blur-xl px-5 py-3 border border-sogan/10 rounded-full shadow-sm flex gap-6 items-center">
                            <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-indigo/40 group cursor-default">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo/5 border border-indigo/20 group-hover:scale-125 transition-transform" />
                                <span>Sentra Industri</span>
                            </div>
                            <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-rimba group cursor-default">
                                <span className="w-1.5 h-1.5 rounded-full bg-rimba shadow-[0_0_8px_rgba(var(--color-rimba-rgb),0.4)]" />
                                <span>Pasar Tradisional</span>
                            </div>
                            <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-bata group cursor-default">
                                <span className="w-1.5 h-1.5 rounded-full bg-bata animate-pulse" />
                                <span>Pusat Oleh-oleh</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ═══ PANEL INFORMASI (KANAN) ═══ */}
                <aside className="relative w-full md:w-[420px] lg:w-[480px] xl:w-[520px] h-[55vh] md:h-full bg-canvas/95 backdrop-blur-2xl z-40 border-l border-sogan/10 shadow-[-20px_0_60px_rgba(0,0,0,0.03)] overflow-hidden">
                    <AnimatePresence mode="wait">
                        {selectedProvince ? (
                            <motion.div
                                key="province-detail"
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: 60, opacity: 0 }}
                                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                                className="h-full flex flex-col relative"
                            >
                                <div className="absolute top-12 -right-6 font-serif font-black text-sogan/[0.04] text-[24rem] select-none pointer-events-none leading-none italic z-0">
                                    {nomorBab}
                                </div>

                                {/* Header Panel: Identitas */}
                                <div className="p-8 pb-6 flex justify-between items-center z-10">
                                    <div className="flex items-center gap-4">
                                        <div className="w-11 h-11 border border-sogan/20 rotate-45 flex items-center justify-center bg-white shadow-sm transition-transform hover:rotate-0 duration-500">
                                            <span className="text-xs font-black text-indigo -rotate-45 group-hover:rotate-0">{nomorBab}</span>
                                        </div>
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-[9px] font-black text-bata uppercase tracking-[0.4em]">Info Provinsi</span>
                                            <span className="text-[7px] font-bold text-indigo/30 uppercase tracking-[0.2em] italic">ID: {selectedProvince.id}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedProvince(null)}
                                        className="p-3 bg-white border border-sogan/10 rounded-full hover:bg-bata hover:text-white transition-all shadow-sm group active:scale-90"
                                    >
                                        <X size={18} className="group-hover:rotate-90 transition-transform duration-500" />
                                    </button>
                                </div>

                                {/* Konten Utama */}
                                <div className="flex-1 overflow-y-auto px-10 md:px-14 pb-10 z-10 custom-scrollbar">
                                    <motion.header
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 }}
                                        className="mb-14"
                                    >
                                        <div className="h-[1px] w-14 bg-bata/40 mb-10" />
                                        <h2 className="font-serif text-5xl lg:text-6xl font-bold text-indigo leading-[1] tracking-tighter italic mb-10">
                                            {selectedProvince.name}
                                        </h2>
                                        <div className="relative pl-7 border-l border-sogan/20">
                                            <p className="font-serif text-[15px] text-indigo/70 leading-relaxed italic">
                                                "{selectedProvince.description}"
                                            </p>
                                        </div>
                                    </motion.header>

                                    <div className="space-y-16">
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.4 }}
                                            className="group"
                                        >
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="w-8 h-8 rounded-lg bg-sogan/5 flex items-center justify-center text-sogan/50 group-hover:bg-sogan/10 transition-colors">
                                                    <Layers size={14} />
                                                </div>
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-sogan">Highlight Produk</h4>
                                            </div>
                                            <p className="font-sans text-[13px] text-indigo/60 leading-[1.9] font-light text-justify pl-12 border-l border-sogan/5 ml-4">
                                                {selectedProvince.produk}
                                            </p>
                                        </motion.div>

                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.5 }}
                                            className="group"
                                        >
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="w-8 h-8 rounded-lg bg-bata/5 flex items-center justify-center text-bata/50 group-hover:bg-bata/10 transition-colors">
                                                    <Globe size={14} />
                                                </div>
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-bata">Sektor Fokus</h4>
                                            </div>
                                            <p className="font-sans text-[13px] text-indigo/60 leading-[1.9] font-light text-justify pl-12 border-l border-bata/5 ml-4">
                                                {selectedProvince.sektor}
                                            </p>
                                        </motion.div>
                                    </div>
                                </div>

                                <div className="p-8 bg-white/50 border-t border-sogan/10 backdrop-blur-sm z-20">
                                    <Link
                                        href={`/explore/${getProvinceSlug(selectedProvince.name)}`}
                                        className="group relative flex items-center justify-between w-full p-5 bg-indigo text-canvas rounded-xl overflow-hidden transition-all hover:bg-[#152535] active:scale-[0.98] shadow-lg"
                                    >
                                        <div className="relative z-10 flex flex-col items-start gap-1">
                                            <span className="text-[8px] font-black uppercase tracking-[0.4em] opacity-40">Katalog UMKM</span>
                                            <span className="font-serif text-lg italic tracking-tight">Katalog Produk Lokal</span>
                                        </div>
                                        <div className="relative z-10 w-11 h-11 rounded-full border border-canvas/10 flex items-center justify-center group-hover:translate-x-2 transition-transform duration-500 group-hover:bg-bata group-hover:border-bata">
                                            <ArrowRight size={20} className="text-canvas" />
                                        </div>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                    </Link>
                                </div>
                            </motion.div>
                        ) : (
                            /* ═══ TAMPILAN DEFAULT: PROTOKOL ATLAS ═══ */
                            <motion.div
                                key="default-panel"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="h-full flex flex-col items-center justify-center text-center px-12 relative overflow-hidden"
                            >
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
                                    className="absolute inset-0 opacity-[0.02] flex items-center justify-center pointer-events-none scale-150"
                                >
                                    <Compass size={800} strokeWidth={0.2} />
                                </motion.div>

                                <div className="relative z-10 flex flex-col items-center">
                                    <motion.div
                                        whileHover={{ rotate: 90 }}
                                        transition={{ duration: 0.8, ease: "anticipate" }}
                                        className="w-24 h-24 border border-sogan/30 rotate-45 flex items-center justify-center mb-14 bg-white shadow-2xl cursor-help"
                                    >
                                        <Navigation size={32} className="-rotate-45 text-sogan/40 animate-pulse" strokeWidth={1} />
                                    </motion.div>

                                    <h2 className="font-serif text-6xl text-indigo mb-8 tracking-tighter italic leading-[0.95] uppercase">Pilih<br />Wilayah.</h2>
                                    <div className="h-[1px] w-14 bg-bata/40 mb-12" />

                                    <p className="font-serif text-[15px] text-indigo/40 max-w-[280px] font-light leading-relaxed italic">
                                        "Klik salah satu provinsi di peta untuk melihat informasi lengkap tentang budaya dan tempat wisatanya."
                                    </p>

                                    <div className="mt-20 flex flex-col items-center gap-4">
                                        <div className="px-5 py-2 border border-sogan/10 rounded-full flex items-center gap-3 bg-white/50">
                                            <span className="w-1.5 h-1.5 bg-rimba rounded-full animate-ping" />
                                            <span className="text-[8px] font-black uppercase tracking-[0.5em] text-sogan/60">Peta Siap</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute right-8 top-1/2 -translate-y-1/2 rotate-90 origin-right hidden xl:block">
                                    <span className="text-[9px] font-black uppercase tracking-[1em] text-sogan/15 whitespace-nowrap">
                                        Info Zona Ekonomi Baru v2.0
                                    </span>
                                </div>

                                <div className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 font-serif italic text-[22vw] text-indigo/[0.01] pointer-events-none select-none z-0">
                                    Indonesia
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </aside>
            </main>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar { width: 2px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(197, 168, 128, 0.2); border-radius: 10px; }
                
                @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .animate-spin-slow { animation: spin-slow 80s linear infinite; }
                
                @keyframes float-lazy { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-15px) rotate(1deg); } }
                @keyframes float-slow { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(30px); } }
                @keyframes float-drift { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(-25px, 15px); } }
                @keyframes float-medium { 0%, 100% { transform: translate(0,0); } 50% { transform: translate(20px, -20px); } }
                
                .animate-float-lazy { animation: float-lazy 12s ease-in-out infinite; }
                .animate-float-slow { animation: float-slow 25s ease-in-out infinite; }
                .animate-float-drift { animation: float-drift 18s ease-in-out infinite; }
                .animate-float-medium { animation: float-medium 15s ease-in-out infinite; }
            `}</style>
        </div>
    );
}