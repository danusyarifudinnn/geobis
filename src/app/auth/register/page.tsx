"use client";

import { useState, Suspense } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, ArrowRight, User as UserIcon, Home, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

function RegisterContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const nextRoute = searchParams.get('next') || '/';

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const getPasswordStrength = (pass: string) => {
        let score = 0;
        if (!pass) return 0;
        if (pass.length >= 8) score += 1;
        if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score += 1;
        if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
        return Math.min(score, 3);
    };

    const strengthScore = getPasswordStrength(password);
    const strengthLabels = ["", "Lemah", "Sedang", "Kuat"];
    const strengthColors = ["bg-gray-200", "bg-red-500", "bg-amber-500", "bg-emerald-500"];

    const supabase = createClient();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(null);

        if (password.length < 8) {
            setError("Katasandi harus terdiri dari minimal 8 karakter.");
            setLoading(false);
            return;
        }

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                    },
                    emailRedirectTo: `${window.location.origin}/auth/v1/callback?next=${nextRoute}`,
                }
            });

            if (signUpError) throw signUpError;

            if (data.user?.identities?.length === 0) {
                setError("Email ini sudah terdaftar. Silakan login.");
                return;
            }

            if (data.session) {
                router.push(nextRoute);
                router.refresh();
            } else {
                setSuccess("Pendaftaran berhasil! Silakan periksa kotak masuk email Anda untuk melakukan verifikasi akun.");
            }

        } catch (err: any) {
            console.error("Register error:", err);
            setError(err.message || "Gagal mendaftar. Silakan coba lagi.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError(null);
        try {
            const { error: googleError } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/v1/callback?next=${nextRoute}`
                }
            });
            if (googleError) throw googleError;
        } catch (err: any) {
            console.error("Google Auth error:", err);
            setError(err.message || "Terjadi kesalahan saat menghubungi Google.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background elements */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo/5 rounded-full blur-3xl mix-blend-multiply" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] bg-bata/5 rounded-full blur-3xl mix-blend-multiply" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-indigo/10 p-8 md:p-10 relative z-10"
            >
                <Link href="/" className="inline-flex items-center gap-2 text-indigo/60 hover:text-indigo mb-8 transition-colors text-sm">
                    <Home size={16} />
                    <span>Kembali ke Beranda</span>
                </Link>

                <div className="mb-8">
                    <h1 className="font-serif text-3xl text-indigo mb-2">Daftar Akun Baru</h1>
                    <p className="text-indigo/60">Bergabunglah dan jelajahi potensi GeoBis.</p>
                </div>

                {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-red-50 text-red-600 outline outline-1 outline-red-200 rounded-xl text-sm">
                        {error}
                    </motion.div>
                )}

                {success && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-4 bg-emerald-50 text-emerald-700 outline outline-1 outline-emerald-200 rounded-xl text-sm">
                        {success}
                    </motion.div>
                )}

                {!success && (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-indigo mb-2">Nama Lengkap</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <UserIcon size={18} className="text-indigo/40" />
                                </div>
                                <input
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-canvas/50 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-indigo focus:border-indigo outline-none transition-all text-indigo"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-indigo mb-2">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail size={18} className="text-indigo/40" />
                                </div>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-canvas/50 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-indigo focus:border-indigo outline-none transition-all text-indigo"
                                    placeholder="nama@email.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-indigo mb-2">Kata Sandi</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Lock size={18} className="text-indigo/40" />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-11 pr-12 py-3 bg-canvas/50 border border-indigo/10 rounded-xl focus:ring-2 focus:ring-indigo focus:border-indigo outline-none transition-all text-indigo"
                                    placeholder="Minimal 8 karakter"
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-indigo/40 hover:text-indigo transition-colors"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {password.length > 0 && (
                                <div className="mt-3">
                                    <div className="flex gap-1.5 mb-1.5">
                                        {[1, 2, 3].map((level) => (
                                            <div
                                                key={level}
                                                className={`h-1.5 w-full rounded-full transition-colors duration-300 ${strengthScore >= level ? strengthColors[strengthScore] : 'bg-indigo/10'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <p className={`text-[10px] uppercase tracking-widest font-bold ${strengthScore === 1 ? 'text-red-500' :
                                            strengthScore === 2 ? 'text-amber-500' :
                                                'text-emerald-500'
                                        }`}>
                                        {strengthLabels[strengthScore]}
                                    </p>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 mt-2 bg-indigo text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo/90 transition-colors disabled:opacity-70"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Buat Akun</span>
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>
                )}

                {!success && (
                    <>
                        <div className="mt-8 relative flex items-center justify-center">
                            <div className="absolute border-t border-indigo/10 w-full" />
                            <span className="bg-white px-4 text-xs tracking-widest text-indigo/40 uppercase relative">Atau</span>
                        </div>

                        <button
                            onClick={handleGoogleLogin}
                            disabled={loading}
                            className="mt-8 w-full py-3.5 bg-white border border-indigo/20 text-indigo rounded-xl font-medium flex items-center justify-center gap-3 hover:bg-canvas transition-colors disabled:opacity-70"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            <span>Daftar dengan Google</span>
                        </button>
                    </>
                )}

                <p className="mt-8 text-center text-sm text-indigo/60">
                    Sudah punya akun?{' '}
                    <Link href={`/auth/login?next=${nextRoute}`} className="text-bata hover:underline font-medium">
                        Masuk di sini
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-canvas flex items-center justify-center"><div className="w-8 h-8 border-2 border-indigo/20 border-t-indigo rounded-full animate-spin" /></div>}>
            <RegisterContent />
        </Suspense>
    );
}
