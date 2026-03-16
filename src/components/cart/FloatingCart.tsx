"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import Image from 'next/image';

export default function FloatingCart() {
    const { items, removeItem, updateQuantity, totalAmount, totalItems, clearCart } = useCart();
    const [isOpen, setIsOpen] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);

    // Fetch user role on mount
    React.useEffect(() => {
        const fetchRole = async () => {
            const { createClient } = await import('@/utils/supabase/client');
            const supabase = createClient();
            const { data: { session } } = await supabase.auth.getSession();

            if (session?.user) {
                const { data } = await supabase
                    .from('app_users')
                    .select('role')
                    .eq('id', session.user.id)
                    .single();
                setUserRole(data?.role || 'user');
            }
        };
        fetchRole();
    }, []);

    if (totalItems === 0 && !isOpen) return null;

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleCheckout = () => {
        if (userRole && userRole !== 'user') {
            alert('Hanya akun dengan peran User yang dapat melakukan pembelian.');
            return;
        }

        // Find the first mayarLink as a placeholder for now
        if (items.length > 0) {
            window.location.href = items[0].mayarLink;
        }
    };

    return (
        <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="mb-4 w-full max-w-[400px] h-[600px] max-h-[80vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-indigo/10"
                    >
                        {/* Header */}
                        <div className="bg-indigo p-6 text-white flex justify-between items-center relative overflow-hidden">
                            <div className="absolute inset-0 pattern-opacity-5 opacity-10 pointer-events-none" />
                            <div className="relative z-10 flex items-center gap-3">
                                <ShoppingBag className="text-sogan" size={24} />
                                <h3 className="font-serif text-xl">Keranjang Belanja</h3>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="relative z-10 p-2 hover:bg-white/10 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Items List */}
                        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center text-indigo/40 py-12">
                                    <ShoppingCart size={64} strokeWidth={1} className="mb-4 opacity-20" />
                                    <p className="text-lg">Keranjang kamu masih kosong</p>
                                </div>
                            ) : (
                                items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex gap-4 group"
                                    >
                                        <div className="relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm border border-indigo/5">
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                unoptimized={true}
                                                className="object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between py-1">
                                            <div>
                                                <h4 className="font-medium text-indigo line-clamp-1">{item.name}</h4>
                                                <p className="text-sm text-indigo/50 font-light">{item.vendor}</p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="font-semibold text-bata">{formatPrice(item.price)}</span>
                                                <div className="flex items-center gap-3 bg-indigo/5 rounded-full px-3 py-1 scale-90 origin-right">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                        className="hover:text-bata transition-colors"
                                                    >
                                                        <Minus size={14} />
                                                    </button>
                                                    <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        className="hover:text-bata transition-colors"
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all h-fit self-start opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </motion.div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-6 bg-indigo/5 border-t border-indigo/10 space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-indigo/60">Total Estimasi</span>
                                    <span className="text-2xl font-bold text-indigo">{formatPrice(totalAmount)}</span>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={clearCart}
                                        className="px-4 py-3 text-indigo/50 hover:text-red-500 transition-colors text-sm font-medium"
                                    >
                                        Kosongkan
                                    </button>
                                    <button
                                        onClick={handleCheckout}
                                        className="flex-1 bg-bata text-white py-4 rounded-2xl font-medium tracking-wide flex items-center justify-center gap-3 hover:bg-indigo hover:shadow-xl transition-all group"
                                    >
                                        Bayar Sekarang <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-center text-indigo/30 uppercase tracking-widest font-bold">
                                    Pembayaran Aman Via Mayar.id
                                </p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`relative p-5 rounded-full shadow-2xl transition-all duration-300 ${isOpen ? 'bg-indigo text-white' : 'bg-bata text-white'}`}
            >
                {isOpen ? <X size={28} /> : <ShoppingCart size={28} />}
                {!isOpen && totalItems > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-white text-indigo w-8 h-8 rounded-full border-4 border-bata flex items-center justify-center text-sm font-black"
                    >
                        {totalItems}
                    </motion.span>
                )}
            </motion.button>
        </div>
    );
}
