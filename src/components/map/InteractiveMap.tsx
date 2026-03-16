"use client";

import { indonesianProvinces } from "@/data/mapData";
import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue } from "framer-motion";

/* ══════════════════════════════════════════════════════════════════════════
   TYPES & INTERFACES
   ══════════════════════════════════════════════════════════════════════════ */

export interface ProvinceData {
  id: string;
  name: string;
  description: string;
  sektor: string;
  produk: string;
  industriUtama: string;
}

interface InteractiveMapProps {
  learnedProvinces: string[];
  onSelectProvince: (provinceId: string) => void;
  activeProvinceId?: string | null;
  onReset?: () => void;
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════════════════ */

export function InteractiveMap({
  learnedProvinces,
  onSelectProvince,
  activeProvinceId,
  onReset
}: InteractiveMapProps) {

  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredProvinceId, setHoveredProvinceId] = useState<string | null>(null);

  // --- MOTION VALUES UNTUK KURSOR PRESISI ---
  // Menggunakan useMotionValue agar posisi tooltip sinkron dengan koordinat internal SVG
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Spring physics untuk memberikan inersia halus pada pergerakan tooltip
  const smoothX = useSpring(mouseX, { damping: 25, stiffness: 250 });
  const smoothY = useSpring(mouseY, { damping: 25, stiffness: 250 });

  /**
   * KUNCI PERBAIKAN KURSOR: 
   * Mengonversi koordinat layar (clientX) menjadi koordinat internal SVG (viewBox)
   */
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!svgRef.current) return;

    const svg = svgRef.current;
    const point = svg.createSVGPoint();

    point.x = e.clientX;
    point.y = e.clientY;

    // Menghitung inversi matriks transformasi untuk mendapatkan titik presisi di dalam viewBox 720x400
    const svgPoint = point.matrixTransform(svg.getScreenCTM()?.inverse());

    mouseX.set(svgPoint.x);
    mouseY.set(svgPoint.y);
  }, [mouseX, mouseY]);

  // --- LOGIKA ZOOM & CENTER YANG MULUS ---
  const [viewState, setViewState] = useState({
    scale: 1, x: 0, y: 0, originX: "50%", originY: "50%"
  });

  useEffect(() => {
    if (!activeProvinceId) {
      setViewState({ scale: 1, x: 0, y: 0, originX: "50%", originY: "50%" });
      return;
    }

    const pathEl = svgRef.current?.querySelector(`path[data-id="${activeProvinceId}"]`) as SVGPathElement;
    if (pathEl) {
      const bbox = pathEl.getBBox();
      const svgWidth = 720;
      const svgHeight = 400;
      const padding = 100; // Ruang napas di sekitar provinsi saat di-zoom

      // Menghitung skala optimal
      const scale = Math.min(svgWidth / (bbox.width + padding), svgHeight / (bbox.height + padding), 3.5);

      const centerX = bbox.x + bbox.width / 2;
      const centerY = bbox.y + bbox.height / 2;

      // Menghitung perpindahan agar provinsi tepat di tengah-tengah layar
      const tx = (svgWidth / 2 - centerX) * scale;
      const ty = (svgHeight / 2 - centerY) * scale;

      setViewState({ scale, x: tx, y: ty, originX: `${centerX}px`, originY: `${centerY}px` });
    }
  }, [activeProvinceId]);

  // --- DESIGN SYSTEM ---
  const colors = {
    canvas: "#FDFBF7",
    sage: "#8F9B85",
    sogan: "#C5A880",
    indigo: "#1C3041",
    bata: "#9B4422",
  };

  const hoveredProvince = useMemo(() =>
    indonesianProvinces.find(p => p.id === hoveredProvinceId),
    [hoveredProvinceId]
  );

  // Lebar Tooltip Otomatis berdasarkan panjang teks (Fix tulisan keluar kotak)
  const tooltipWidth = useMemo(() => {
    if (!hoveredProvince) return 140;
    return hoveredProvince.name.length * 9 + 50;
  }, [hoveredProvince]);

  return (
    <div
      className="w-full h-full min-h-[500px] flex items-center justify-center relative overflow-visible p-4 cursor-crosshair"
      onMouseMove={handleMouseMove}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 720 400"
        className="w-full h-auto max-h-[90vh] overflow-visible relative z-10 right-6"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Global Grid Pattern menggunakan sistem Pattern SVG (Fix grid tidak full) */}
          <pattern id="gridPattern" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke={colors.indigo} strokeWidth="0.3" opacity="0.1" />
          </pattern>

          {/* Efek Shadow Pulau (Land Elevation) */}
          <filter id="elevation" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0.5" dy="1" stdDeviation="2" floodOpacity="0.15" />
          </filter>

          {/* Efek Pendaran saat Provinsi Aktif */}
          <filter id="activeGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Background Grid yang mengisi seluruh area viewBox */}
        <rect width="720" height="400" fill="url(#gridPattern)" pointerEvents="none" />

        {/* 2. Group Peta dengan Framer Motion animate (Pindah provinsi mulus bgt) */}
        <motion.g
          animate={{
            scale: viewState.scale,
            x: viewState.x,
            y: viewState.y,
          }}
          transition={{ type: "spring", damping: 22, stiffness: 60 }}
          style={{ transformOrigin: viewState.originX + " " + viewState.originY }}
          filter="url(#elevation)"
        >
          {indonesianProvinces.map((prov) => {
            const isLearned = learnedProvinces.includes(prov.id);
            const isActive = activeProvinceId === prov.id;
            const isHovered = hoveredProvinceId === prov.id;

            return (
              <path
                key={prov.id}
                data-id={prov.id}
                d={prov.path}
                fill={isActive ? colors.bata : isHovered ? colors.sogan : isLearned ? colors.sage : colors.canvas}
                stroke={colors.indigo}
                // Stroke tetap tipis meskipun di-zoom
                strokeWidth={isActive ? 1.2 / viewState.scale : 0.4 / viewState.scale}
                strokeOpacity={isActive ? 1 : 0.25}
                onMouseEnter={() => setHoveredProvinceId(prov.id)}
                onMouseLeave={() => setHoveredProvinceId(null)}
                onClick={() => onSelectProvince(prov.id)}
                className="transition-colors duration-300 cursor-pointer outline-none"
                style={{ filter: isActive ? 'url(#activeGlow)' : 'none' }}
              />
            );
          })}
        </motion.g>

        {/* 3. TOOLTIP HUD MELAYANG (Presisi Mengikuti Kursor) */}
        <AnimatePresence>
          {hoveredProvinceId && !activeProvinceId && (
            <motion.g
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              key="floating-hud-label"
              style={{ x: smoothX, y: smoothY, pointerEvents: 'none' }}
            >
              {/* Garis Penunjuk Dinamis */}
              <line x1="0" y1="0" x2="0" y2="-20" stroke={colors.indigo} strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />

              {/* Kotak Tooltip (Auto-padding) */}
              <rect x={-(tooltipWidth / 2)} y="-55" width={tooltipWidth} height="35" rx="4" fill={colors.indigo} />

              {/* Dekoratif Label Kecil */}
              <text x={-(tooltipWidth / 2) + 8} y="-45" fill={colors.sogan} fontSize="6" fontWeight="900" className="uppercase tracking-widest">Provinsi</text>

              {/* Teks Nama Provinsi (Editorial Serif) */}
              <text y="-32" fill="#FFFFFF" fontSize="12" fontWeight="bold" textAnchor="middle" className="font-serif italic tracking-wide">
                {hoveredProvince?.name}
              </text>
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}