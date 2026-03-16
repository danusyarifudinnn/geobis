"use client";

import React, { useState, useEffect } from "react";
import Link from 'next/link';
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, LogOut, ChevronDown, User, Store, Shield } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, usePathname } from "next/navigation";

const supabase = createClient();

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [userRole, setUserRole] = useState<'user' | 'mitra' | 'admin'>('user');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isLoadingAuth, setIsLoadingAuth] = useState(true);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 10);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "unset";
    }, [isOpen]);

    useEffect(() => {
        let isMounted = true;

        const getRole = async (session: any) => {
            if (!session?.user) return 'user';

            console.log('[Navbar] Detecting role for:', session.user.email);

            // 1. Metadata check (Fastest)
            const metaRole = session.user.app_metadata?.role;
            if (metaRole === 'mitra' || metaRole === 'admin') {
                console.log('[Navbar] Role found in MetaData:', metaRole);
                return metaRole;
            }

            // 2. DB Fallback (app_users table)
            try {
                console.log('[Navbar] Querying app_users for ID:', session.user.id);
                const { data, error } = await supabase
                    .from('app_users')
                    .select('role')
                    .eq('id', session.user.id)
                    .maybeSingle();

                if (error) {
                    console.warn('[Navbar] DB Role fetch warning (check RLS):', error.message);
                }

                if (data?.role) {
                    console.log('[Navbar] Role found in DB Table:', data.role);
                    return data.role;
                }

                // 3. Last Fallback (partners table)
                const { data: partner, error: partnerError } = await supabase
                    .from('partners')
                    .select('id')
                    .eq('id', session.user.id)
                    .maybeSingle();

                if (partner) {
                    console.log('[Navbar] Role inferred as mitra from Partners table');
                    return 'mitra';
                }
            } catch (e) {
                console.error('[Navbar] Unexpected error in role detection:', e);
            }

            return 'user';
        };

        const updateState = async (session: any) => {
            if (!isMounted) return;

            if (!session) {
                setUser(null);
                setUserRole('user');
                setIsLoadingAuth(false);
                return;
            }

            setUser(session.user);
            const role = await getRole(session);
            if (isMounted) {
                setUserRole(role);
                setIsLoadingAuth(false);
            }
        };

        // Initial check
        supabase.auth.getSession().then(({ data: { session } }) => {
            updateState(session);
        });

        // Listen for changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            updateState(session);
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, [pathname]);

    const handleLogin = () => {
        router.push('/auth/login');
        setIsOpen(false);
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        setShowUserMenu(false);
    };

    if (pathname?.startsWith('/auth')) {
        return null;
    }

    const navLinks = [
        { name: "Beranda", href: "/" },
        { name: "Eksplorasi Bisnis", href: "/explore" },
    ];

    return (
        <nav
            className={`w-full fixed top-0 z-[100] transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] ${isScrolled || isOpen
                ? "bg-canvas/80 backdrop-blur-xl border-b border-sogan/10 py-3 md:py-4"
                : "bg-transparent py-4 md:py-6"
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">

                {/* Logo Branding */}
                <Link href="/" className="group flex flex-col relative z-[110]">
                    <div className="flex items-center gap-2">
                        <span className={`font-serif italic text-indigo tracking-tighter leading-none transition-all duration-500 ${isScrolled ? "text-xl md:text-2xl" : "text-2xl md:text-3xl"}`}>
                            GeoBis
                        </span>
                        <Moon className="w-4 h-4 md:w-5 md:h-5 text-emerald opacity-80" strokeWidth={1.5} />
                    </div>

                    <AnimatePresence>
                        {!isScrolled && !isOpen && (
                            <motion.span
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="text-[7px] md:text-[8px] tracking-[0.4em] uppercase text-sogan font-black mt-1.5 overflow-hidden"
                            >
                                UMKM Hub
                            </motion.span>
                        )}
                    </AnimatePresence>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex gap-10 items-center">
                    <div className="flex gap-8 font-sans text-[10px] font-bold tracking-[0.3em] uppercase text-indigo/80">
                        {navLinks.map((link) => (
                            <Link key={link.name} href={link.href} className="relative group overflow-hidden">
                                <span className="group-hover:text-bata transition-colors">{link.name}</span>
                                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-bata transition-all duration-500 group-hover:w-full" />
                            </Link>
                        ))}
                    </div>

                    {/* Auth Section */}
                    {isLoadingAuth ? (
                        <div className="w-24 h-8 bg-indigo/5 animate-pulse rounded-full" />
                    ) : user ? (
                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className={`flex items-center gap-2 bg-indigo/5 border border-indigo/10 hover:bg-indigo/10 transition-colors rounded-full pl-2 pr-3 py-1.5 md:py-1 ${isScrolled ? "text-[10px]" : "text-xs"}`}
                            >
                                <img src={user.user_metadata?.avatar_url || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'}
                                    alt="Avatar" className="w-6 h-6 rounded-full" />
                                <span className="font-bold text-indigo truncate max-w-[100px]">{user.user_metadata?.full_name || 'User'}</span>
                                <ChevronDown size={14} className="text-indigo/50" />
                            </button>

                            <AnimatePresence>
                                {showUserMenu && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-indigo/10 overflow-hidden z-50 p-2"
                                        >
                                            <div className="px-4 py-3 border-b border-indigo/5 mb-2">
                                                <p className="text-xs text-indigo/50">Masuk sebagai</p>
                                                <p className="text-sm font-bold text-indigo truncate">{user.email}</p>
                                                <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-indigo/5 rounded-full text-[10px] font-bold uppercase tracking-widest text-indigo/60">
                                                    {userRole === 'admin' ? <Shield size={10} /> : userRole === 'mitra' ? <Store size={10} /> : <User size={10} />}
                                                    {userRole}
                                                </div>
                                            </div>

                                            {userRole === 'mitra' && (
                                                <Link href="/mitra/dashboard" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-indigo hover:bg-indigo/5 rounded-xl transition-colors">
                                                    <Store size={14} /> Dashboard Mitra
                                                </Link>
                                            )}
                                            {userRole === 'user' && (
                                                <Link href="/mitra" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-sogan hover:bg-amber-50 rounded-xl transition-colors">
                                                    <Store size={14} /> Daftar Jadi Mitra
                                                </Link>
                                            )}

                                            <button onClick={handleLogout} className="flex items-center gap-2 w-full px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-1">
                                                <LogOut size={14} /> Keluar
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <button
                            onClick={handleLogin}
                            className={`bg-indigo text-canvas font-bold tracking-[0.2em] uppercase hover:bg-bata transition-all duration-300 rounded-sm shadow-lg shadow-indigo/5 flex items-center justify-center ${isScrolled ? "px-4 py-2 text-[8px]" : "px-5 py-2.5 text-[9px]"}`}
                        >
                            Masuk
                        </button>
                    )}
                </div>

                {/* Mobile Hamburger Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="md:hidden relative z-[110] p-2 text-indigo focus:outline-none"
                    aria-label="Toggle Menu"
                >
                    {isOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
                        className="fixed inset-0 h-screen bg-canvas flex flex-col pt-24 px-8 md:hidden z-[100]"
                    >
                        <div className="flex flex-col gap-6 flex-1">
                            {/* Auth Mobile */}
                            {isLoadingAuth ? (
                                <div className="h-12 bg-indigo/5 animate-pulse rounded-xl mb-6" />
                            ) : user ? (
                                <div className="bg-white rounded-2xl p-5 border border-indigo/10 shadow-sm mb-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <img src={user.user_metadata?.avatar_url || 'https://www.gravatar.com/avatar/000?f=y'} className="w-10 h-10 rounded-full" alt="Avatar" />
                                        <div>
                                            <p className="font-bold text-indigo text-sm">{user.user_metadata?.full_name}</p>
                                            <p className="text-xs text-indigo/50">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        {userRole === 'mitra' && (
                                            <Link href="/mitra/dashboard" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 py-3 bg-indigo/5 text-indigo rounded-xl text-xs font-bold uppercase tracking-widest text-center">
                                                <Store size={14} /> Dashboard Mitra
                                            </Link>
                                        )}
                                        {userRole === 'user' && (
                                            <Link href="/mitra" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 py-3 bg-amber-50 text-sogan rounded-xl text-xs font-bold uppercase tracking-widest text-center">
                                                <Store size={14} /> Daftar Jadi Mitra
                                            </Link>
                                        )}
                                        <button onClick={() => { handleLogout(); setIsOpen(false); }} className="py-3 text-red-500 text-xs font-bold uppercase tracking-widest text-center">
                                            Keluar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <button onClick={() => { handleLogin(); setIsOpen(false); }} className="w-full py-4 bg-indigo text-white rounded-xl font-bold tracking-[0.2em] uppercase text-xs mb-6 text-center">
                                    Masuk dengan Google
                                </button>
                            )}

                            {navLinks.map((link, index) => (
                                <motion.div
                                    key={link.name}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 * index }}
                                >
                                    <Link
                                        href={link.href}
                                        onClick={() => setIsOpen(false)}
                                        className="font-serif italic text-3xl text-indigo/80 hover:text-bata transition-colors"
                                    >
                                        {link.name}.
                                    </Link>
                                </motion.div>
                            ))}
                        </div>

                        {/* Mobile Footer Info */}
                        <div className="pb-8 border-l border-sogan/30 pl-4">
                            <p className="text-[10px] tracking-[0.3em] uppercase text-sogan font-bold mb-1">GeoBis</p>
                            <p className="text-[10px] text-indigo/60 uppercase tracking-widest">© 2026 GeoBis</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Border Line Dekoratif */}
            <div className={`absolute bottom-0 left-0 w-full h-[1px] transition-opacity duration-1000 ${isScrolled || isOpen ? "opacity-0" : "opacity-100 bg-gradient-to-r from-transparent via-sogan/10 to-transparent"}`} />
        </nav>
    );
}